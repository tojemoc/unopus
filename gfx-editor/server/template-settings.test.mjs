import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { readSettings, saveSettings } from './template-settings.mjs'

const values = { transitionDuration: 1500, easeOutDuration: 1400, easeOutSlope: 3, sublineDelay: 180 }

function templateSource(template) {
	const sublineDelay = template === 'l3d-headline' ? '  --subline-delay: 120ms;\n' : ''
	const counterFades = template === 'logo-counter'
		? '  --logo-fade-out: 300ms;\n  --counter-fade-in: 300ms;\n  --counter-fade-out: 300ms;\n  --logo-fade-in: 300ms;\n'
		: ''
	return `<!doctype html>
<html><head><style>
:root {
  --transition-duration: 600ms;
  --ease-out-duration: 0ms;
  --ease-out-slope: 2;
${sublineDelay}${counterFades}}
</style></head><body><div>layout must stay intact</div><script>window.play = () => {}</script></body></html>
`
}

async function fixture(t, template = 'l3d-headline') {
	const root = await mkdtemp(resolve(tmpdir(), 'sofie-settings-'))
	t.after(() => rm(root, { recursive: true, force: true }))
	await mkdir(resolve(root, 'template/gfx'), { recursive: true })
	const file = resolve(root, `template/gfx/${template}.html`)
	const source = templateSource(template)
	await writeFile(file, source)
	return { root, file, source, initial: await readSettings(root, template) }
}

test('saves defaults in the actual HTML, preserves markup/scripts and backs up original', async t => {
	const { root, file, source, initial } = await fixture(t)
	const saved = await saveSettings(root, { template: 'l3d-headline', version: initial.version, values })
	assert.deepEqual((await readSettings(root, 'l3d-headline')).values, values)
	const updated = await readFile(file, 'utf8')
	assert.equal(updated.replace(/:root\s*\{[^}]*\}/, ''), source.replace(/:root\s*\{[^}]*\}/, ''))
	if (saved.backup) assert.equal(await readFile(resolve(root, saved.backup), 'utf8'), source)
	const same = await saveSettings(root, { template: 'l3d-headline', version: saved.version, values })
	assert.equal(same.backup, null)
})

test('rejects text fields, invalid ranges and arbitrary template paths without changing HTML', async t => {
	const { root, file, source, initial } = await fixture(t)
	for (const bad of [{ ...values, title: 'Must not persist' }, { ...values, easeOutSlope: 9 }, { ...values, sublineDelay: -1 }, { ...values, transitionDuration: '600' }, { ...values, easeOutDuration: null }, { ...values, transitionDuration: 0.0000001 }]) {
		await assert.rejects(saveSettings(root, { template: 'l3d-headline', version: initial.version, values: bad }), { status: 400 })
	}
	await assert.rejects(saveSettings(root, { template: '../../package', version: initial.version, values }), { status: 404 })
	assert.equal(await readFile(file, 'utf8'), source)
	assert.deepEqual(await readdir(root), ['template'])
})

test('refuses a stale preview after external edits', async t => {
	const { root, file, source, initial } = await fixture(t)
	const edited = source + '\n<!-- Edited independently -->\n'
	await writeFile(file, edited)
	await assert.rejects(saveSettings(root, { template: 'l3d-headline', version: initial.version, values }), { status: 409 })
	assert.equal(await readFile(file, 'utf8'), edited)
})

test('two tabs saving the same source version cannot overwrite each other', async t => {
	const { root, initial } = await fixture(t)
	const different = { ...values, transitionDuration: values.transitionDuration + 17 }
	// Make the first save a real change, regardless of current production defaults.
	const firstValues = { ...values, transitionDuration: initial.values.transitionDuration + 1 }
	const result = await Promise.allSettled([
		saveSettings(root, { template: 'l3d-headline', version: initial.version, values: firstValues }),
		saveSettings(root, { template: 'l3d-headline', version: initial.version, values: different })
	])
	assert.equal(result[0].status, 'fulfilled')
	assert.equal(result[1].status, 'rejected')
	assert.equal(result[1].reason.status, 409)
	assert.deepEqual((await readSettings(root, 'l3d-headline')).values, firstValues)
})

for (const template of ['l3d-tema', 'l3d-mod', 'l3d-predstavovak', 'l3d-syn', 'l3d-sjv', 'l3d-sport', 'l3d-odporucanie', 'outro', 'logo-bug', 'source']) test(`${template} saves only its three motion defaults, keeps layout intact and refuses a row delay`, async t => {
	const { root, file, source, initial } = await fixture(t, template)
	const temaValues = { transitionDuration: initial.values.transitionDuration + 1, easeOutDuration: 250, easeOutSlope: 4 }
	const saved = await saveSettings(root, { template, version: initial.version, values: temaValues })
	assert.deepEqual((await readSettings(root, template)).values, temaValues)
	assert.equal(await readFile(resolve(root, saved.backup), 'utf8'), source)
	const updated = await readFile(file, 'utf8')
	assert.equal(updated.replace(/:root\s*\{[^}]*\}/, ''), source.replace(/:root\s*\{[^}]*\}/, ''))
	await assert.rejects(saveSettings(root, { template, version: saved.version, values: { ...temaValues, sublineDelay: 180 } }), { status: 400 })
	assert.equal(await readFile(file, 'utf8'), updated)
})

test('logo-counter saves motion and counter fade defaults without refusing its extra settings', async t => {
	const { root, file, source, initial } = await fixture(t, 'logo-counter')
	const values = Object.fromEntries(Object.entries(initial.values).map(([key, value]) => [key, value + (key === 'easeOutSlope' ? 1 : 10)]))
	const saved = await saveSettings(root, { template: 'logo-counter', version: initial.version, values })
	assert.deepEqual((await readSettings(root, 'logo-counter')).values, values)
	assert.equal(await readFile(resolve(root, saved.backup), 'utf8'), source)
	const updated = await readFile(file, 'utf8')
	assert.equal(updated.replace(/:root\s*\{[^}]*\}/, ''), source.replace(/:root\s*\{[^}]*\}/, ''))
})
