import { createHash, randomUUID } from 'node:crypto'
import { readFile, realpath, mkdir, writeFile, rename, unlink, stat } from 'node:fs/promises'
import { resolve, sep } from 'node:path'

const commonSchema = {
  transitionDuration: { css: '--transition-duration', unit: 'ms', min: 0, max: 600000 },
  easeOutDuration: { css: '--ease-out-duration', unit: 'ms', min: 0, max: 600000 },
  easeOutSlope: { css: '--ease-out-slope', unit: '', min: 1, max: 8 }
}
const schemas = {
  'l3d-tema': commonSchema,
  'l3d-mod': commonSchema,
  'l3d-syn': commonSchema,
  'l3d-sjv': commonSchema,
  'l3d-sport': commonSchema,
  'l3d-odporucanie': commonSchema,
  'outro': commonSchema,
  'logo-bug': commonSchema,
  'source': commonSchema,
  'l3d-predstavovak': commonSchema,
  'l3d-headline': { ...commonSchema, sublineDelay: { css: '--subline-delay', unit: 'ms', min: 0, max: 600000 } },
  'logo-counter': {
    ...commonSchema,
    logoFadeOut: { css: '--logo-fade-out', unit: 'ms', min: 0, max: 600000 },
    counterFadeIn: { css: '--counter-fade-in', unit: 'ms', min: 0, max: 600000 },
    counterFadeOut: { css: '--counter-fade-out', unit: 'ms', min: 0, max: 600000 },
    logoFadeIn: { css: '--logo-fade-in', unit: 'ms', min: 0, max: 600000 }
  }
}
const fail = (message, status = 400) => Object.assign(new Error(message), { status })
const hash = source => createHash('sha256').update(source).digest('hex')

async function readSource(root, template) {
  if (!Object.hasOwn(schemas, template)) throw fail('Táto šablóna zatiaľ nemá ukladateľné nastavenia.', 404)

  const base = await realpath(resolve(root, 'template/gfx'))
  const file = await realpath(resolve(base, `${template}.html`))
  if (!file.startsWith(base + sep)) throw fail('Neplatný súbor šablóny.', 403)
  const source = await readFile(file, 'utf8')
  const rootBlock = source.match(/:root\s*\{[^}]*\}/)
  if (!rootBlock) throw fail('V HTML chýbajú predvolené CSS nastavenia.', 409)
  return { source, file, rootBlock: rootBlock[0] }
}

export async function readSettings(root, template) {
  const { source, rootBlock } = await readSource(root, template)
  const schema = schemas[template]
  const values = {}
  for (const [key, rule] of Object.entries(schema)) {
    const match = rootBlock.match(new RegExp(`${rule.css}:\\s*([\\d.]+)${rule.unit}\\s*;`))
    if (!match || !Number.isFinite(Number(match[1]))) throw fail(`V HTML chýba ${rule.css}.`, 409)
    values[key] = Number(match[1])
  }
  return { template, values, version: hash(source) }
}

// Serialize writes so two tabs cannot save over the same source version.
let writeQueue = Promise.resolve()
export function saveSettings(root, request) {
  const operation = writeQueue.then(() => save(root, request))
  writeQueue = operation.catch(() => {})
  return operation
}

async function save(root, request) {
  const { template, values, version } = request || {}
  if (!Object.hasOwn(schemas, template)) throw fail('Táto šablóna zatiaľ nemá ukladateľné nastavenia.', 404)
  const schema = schemas[template]
  if (!values || typeof values !== 'object' || Array.isArray(values) ||
      Object.keys(values).length !== Object.keys(schema).length ||
      Object.keys(values).some(key => !Object.hasOwn(schema, key))) {
    throw fail('Odoslať treba presne podporované nastavenia animácie danej šablóny.')
  }
  for (const [key, rule] of Object.entries(schema)) {
    if (typeof values[key] !== 'number' || !Number.isFinite(values[key]) || values[key] < rule.min || values[key] > rule.max) {
      throw fail(`Neplatná hodnota ${key}: rozsah ${rule.min} až ${rule.max}.`)
    }
    // The read pattern only accepts plain decimal notation — exponential
    // stringification (e.g. 0.0000001 → "1e-7") would save an unreadable file.
    if (!/^[\d.]+$/.test(String(values[key]))) {
      throw fail(`Neplatná hodnota ${key}: príliš malá alebo nepodporovaná presnosť.`)
    }
  }
  const { source, file, rootBlock } = await readSource(root, template)
  if (version !== hash(source)) throw fail('HTML sa medzičasom zmenilo. Obnov náhľad, skontroluj hodnoty a ulož znova.', 409)
  let nextBlock = rootBlock
  for (const [key, rule] of Object.entries(schema)) {
    const pattern = new RegExp(`(${rule.css}:\\s*)[^;]+;`)
    if (!pattern.test(nextBlock)) throw fail(`V HTML chýba ${rule.css}.`, 409)
    nextBlock = nextBlock.replace(pattern, (_, prefix) => `${prefix}${values[key]}${rule.unit};`)
  }
  const updated = source.replace(rootBlock, () => nextBlock)
  let backup = null
  if (updated !== source) {
    await mkdir(resolve(root, '.preview-backups'), { recursive: true })
    backup = `.preview-backups/${template}-${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID()}.html`
    await writeFile(resolve(root, backup), source, { flag: 'wx' })
    const temporary = `${file}.${randomUUID()}.tmp`
    try {
      await writeFile(temporary, updated, { flag: 'wx', mode: (await stat(file)).mode })
      // Catch an editor save that happened while the backup was being written.
      if (hash(await readFile(file, 'utf8')) !== version) throw fail('HTML sa medzičasom zmenilo. Obnov náhľad a ulož znova.', 409)
      await rename(temporary, file)
    } finally { await unlink(temporary).catch(() => {}) }
  }
  return { template, values, version: hash(updated), backup, file: `template/gfx/${template}.html` }
}
