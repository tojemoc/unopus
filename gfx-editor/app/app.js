/* Original HTML in an iframe; animation defaults can be explicitly saved via the local server. */
const weatherOptions = [
  { value: 'sunny', label: 'Slnečno' },
  { value: 'partly-cloudy', label: 'Polooblačno' },
  { value: 'cloudy', label: 'Zamračené' },
  { value: 'rain', label: 'Dážď' },
  { value: 'snow', label: 'Sneh' },
  { value: 'wind', label: 'Vietor' }
]
const templates = [
  { id: 'l3d-tema', title: 'Téma', fields: { headline: 'Téma', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { headline: 'Slovensko čakajú veľké zmeny', transitionDuration: 600, easeOutDuration: 0, easeOutSlope: 2 } },
  { id: 'l3d-headline', title: 'Headline', fields: { title: 'Hlavný titulok', subtitle: 'Podtitulok', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)', sublineDelay: 'Delay spodného riadku od štartu · ms' }, data: { title: 'Správy 360°', subtitle: 'To najdôležitejšie z domova aj zo sveta', transitionDuration: 600, easeOutDuration: 0, easeOutSlope: 2, sublineDelay: 180 } },
  { id: 'l3d-mod', title: 'Moderátor', fields: { name: 'Meno', title: 'Pozícia', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { name: 'Jana Nováková', title: 'moderátorka', transitionDuration: 1200, easeOutDuration: 600, easeOutSlope: 4 } },
  { id: 'l3d-predstavovak', title: 'Predstavovák', fields: { name: 'Meno', title: 'Pozícia / téma', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { name: 'Peter Novák', title: 'hosť v štúdiu', transitionDuration: 1200, easeOutDuration: 600, easeOutSlope: 4 } },
  { id: 'l3d-syn', title: 'Synchrón', fields: { name: 'Meno', role: 'Funkcia', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { name: 'Jana Nováková', role: 'reportérka', transitionDuration: 1200, easeOutDuration: 600, easeOutSlope: 4 } },
  { id: 'l3d-sjv', title: 'Správy jednou vetou', fields: { kicker: 'Rubrika', headline: 'Titulok', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { kicker: 'SPRÁVY JEDNOU VETOU', headline: 'Dnešné udalosti v krátkom prehľade', transitionDuration: 1200, easeOutDuration: 600, easeOutSlope: 4 } },
  { id: 'l3d-sport', title: 'Šport', fields: { kicker: 'Rubrika', headline: 'Titulok', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { kicker: 'ŠPORT', headline: 'Slovenská reprezentácia oslavuje víťazstvo', transitionDuration: 1200, easeOutDuration: 600, easeOutSlope: 4 } },
  { id: 'l3d-odporucanie', title: 'Odporúčanie', fields: { headline: 'Titulok', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { headline: 'Sledujte nás aj na 360tka.sk', transitionDuration: 1200, easeOutDuration: 600, easeOutSlope: 4 } },
  { id: 'source', title: 'Zdroj', fields: { source: 'Zdroj', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { source: 'TASR', transitionDuration: 500, easeOutDuration: 300, easeOutSlope: 4 } },
  { id: 'pocasie', title: 'Počasie', fields: { BA_temp: 'Bratislava · °C', BA_img: 'Bratislava · ikonka', TT_temp: 'Trnava · °C', TT_img: 'Trnava · ikonka', NR_temp: 'Nitra · °C', NR_img: 'Nitra · ikonka', TN_temp: 'Trenčín · °C', TN_img: 'Trenčín · ikonka', ZA_temp: 'Žilina · °C', ZA_img: 'Žilina · ikonka', BB_temp: 'Banská Bystrica · °C', BB_img: 'Banská Bystrica · ikonka', KE_temp: 'Košice · °C', KE_img: 'Košice · ikonka', PO_temp: 'Prešov · °C', PO_img: 'Prešov · ikonka' }, choices: { BA_img: weatherOptions, TT_img: weatherOptions, NR_img: weatherOptions, TN_img: weatherOptions, ZA_img: weatherOptions, BB_img: weatherOptions, KE_img: weatherOptions, PO_img: weatherOptions }, data: { BA_temp: '14', TT_temp: '13', NR_temp: '12', TN_temp: '11', ZA_temp: '9', BB_temp: '10', KE_temp: '12', PO_temp: '10', BA_img: 'sunny', TT_img: 'partly-cloudy', NR_img: 'sunny', TN_img: 'rain', ZA_img: 'snow', BB_img: 'cloudy', KE_img: 'wind', PO_img: 'rain', grow_duration: 600 } },
  { id: 'outro', title: 'Outro', fields: { headline: 'Titulok', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { headline: 'Ďakujeme, že ste s nami', transitionDuration: 1200, easeOutDuration: 600, easeOutSlope: 4 } },
  { id: 'logo-bug', title: 'Logo bug', fields: { text: 'Zobraziť text (true / false)', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)' }, data: { text: true, transitionDuration: 1200, easeOutDuration: 600, easeOutSlope: 4 } },
  { id: 'logo-counter', title: 'Logo časomiera', fields: { hidden: 'Skryté (true / false)', seconds: 'Sekundy', showCounter: 'Zobraziť časomieru (true / false)', counterWindowSeconds: 'Dĺžka zobrazenia · s', transitionDuration: 'Trvanie animácie · ms', easeOutDuration: 'Spomalenie pred koncom · ms (0 = lineárne)', easeOutSlope: 'Sklon easing-u · 1–8 (vyššie = prudšie)', logoFadeOut: 'Zánik loga · ms', counterFadeIn: 'Príchod čísla · ms', counterFadeOut: 'Zánik čísla · ms', logoFadeIn: 'Návrat loga · ms' }, data: { hidden: false, seconds: 100, showCounter: true, counterWindowSeconds: 5, transitionDuration: 1000, easeOutDuration: 300, easeOutSlope: 4, logoFadeOut: 300, counterFadeIn: 300, counterFadeOut: 300, logoFadeIn: 300 } }
]
const $ = id => document.getElementById(id)
const storageKey = 'sofie-graphics-preview-v1'
let saved = {}
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {} } catch { /* Fresh session. */ }
const payloads = saved.payloads && typeof saved.payloads === 'object' ? saved.payloads : {}
// Keys the user (or a deep-link seed) explicitly set — fetched template defaults
// must never overwrite these, even when they equal a built-in default.
const overrides = saved.overrides && typeof saved.overrides === 'object' ? saved.overrides : {}
const urlParams = new URLSearchParams(location.search)
const requested = urlParams.get('template') || saved.selected
let selected = templates.find(t => t.id === requested) || templates[0]
// External tools (e.g. the Rundown Editor) can deep-link a template with a
// JSON payload: /preview/?template=l3d-syn&data={"name":"Jana"}
try {
  const seed = urlParams.get('data')
  if (seed) {
    const parsed = JSON.parse(seed)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      payloads[selected.id] = parsed
      // The seed IS the explicit payload: replace markers wholesale so settings
      // the seed omits fall back to fetched defaults again.
      const seedOverrides = {}
      for (const key of Object.keys(parsed)) seedOverrides[key] = true
      overrides[selected.id] = seedOverrides
    }
  }
} catch { /* Bad data seed — fall back to saved/default payload. */ }
// Consume the seed once: left in the URL it would re-seed whatever template
// happens to be selected after a refresh.
if (urlParams.has('data')) {
  const url = new URL(location.href)
  url.searchParams.delete('data')
  history.replaceState(null, '', url)
}
let ready = false
let playing = true
let inputTimer
let loadGeneration = 0
let loadTimer
let templateSettings = null
let saving = false
let queuedReload = false
const settingKeys = {
  'l3d-tema': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'l3d-mod': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'l3d-syn': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'l3d-sjv': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'l3d-sport': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'l3d-odporucanie': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'outro': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'logo-bug': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'source': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'l3d-predstavovak': ['transitionDuration', 'easeOutDuration', 'easeOutSlope'],
  'l3d-headline': ['transitionDuration', 'easeOutDuration', 'easeOutSlope', 'sublineDelay'],
  'logo-counter': ['transitionDuration', 'easeOutDuration', 'easeOutSlope', 'logoFadeOut', 'counterFadeIn', 'counterFadeOut', 'logoFadeIn']
}
const frame = $('frame')
const fonts = `
@font-face {font-family:Bauplan;font-weight:900;src:url('/fonts/Bauplan/WOFF2/Bauplan-Heavy.woff2') format('woff2')}
@font-face {font-family:Bauplan;font-weight:400;src:url('/fonts/Bauplan/WOFF2/Bauplan-Regular.woff2') format('woff2')}
@font-face {font-family:Diform;font-weight:700;src:url('/fonts/Diform/WOFF2/Diform-Bold.woff2') format('woff2')}
@font-face {font-family:Diform;font-weight:400;src:url('/fonts/Diform/WOFF2/Diform-Regular.woff2') format('woff2')}
`

function data() {
  const payload = payloads[selected.id] || (payloads[selected.id] = structuredClone(selected.data))
  if (selected.id === 'pocasie') {
    for (const key of Object.keys(selected.choices)) {
      if (payload[key] === undefined) payload[key] = selected.data[key]
    }
  }
  return payload
}
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ selected: selected.id, payloads, overrides, background: $('background').value, guides: $('guides').checked, autoUpdate: $('auto-update').checked })) } catch { /* Preview works without storage. */ }
}
function status(message, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error) }
function updateSaveButton() { $('save-template').disabled = !ready || !templateSettings || saving }
function setReady(value) { ready = value; for (const id of ['play', 'stop', 'update']) $(id).disabled = !value; updateSaveButton() }
function syncJson() { $('json').value = JSON.stringify(data(), null, 2) }
function renderFields() {
  $('fields').replaceChildren()
  for (const [key, labelText] of Object.entries(selected.fields)) {
    const label = document.createElement('label')
    label.textContent = labelText
    const choices = selected.choices && selected.choices[key]
    const input = document.createElement(choices ? 'select' : 'input')
    input.name = key
    const value = data()[key] ?? selected.data[key] ?? ''
    if (choices) {
      for (const choice of choices) {
        const option = document.createElement('option')
        option.value = choice.value
        option.textContent = choice.label
        input.append(option)
      }
      if (!choices.some(choice => choice.value === value)) {
        const custom = document.createElement('option')
        custom.value = value
        custom.textContent = `Vlastná ikona: ${value}`
        input.append(custom)
      }
    }
    input.value = value
    input.addEventListener('input', () => {
      // logo-bug accepts boolean strings, as does the actual Caspar API.
      data()[key] = input.value
      ;(overrides[selected.id] || (overrides[selected.id] = {}))[key] = true
      persist()
      syncJson()
      clearTimeout(inputTimer)
      if ($('auto-update').checked) inputTimer = setTimeout(() => command('update'), 180)
    })
    label.append(input)
    $('fields').append(label)
  }
  syncJson()
}
async function command(action) {
  if (!ready) return
  try {
    const api = frame.contentWindow
    if (action === 'play') {
      await api.update(structuredClone(data()))
      await api.play(structuredClone(data()))
      playing = true
      status('Play · grafika na výstupe')
    } else if (action === 'stop') {
      await api.stop()
      playing = false
      status('Stop · odchodová animácia')
    } else {
      await api.update(structuredClone(data()))
      // Weather's update() starts its animation; preserve a stopped preview.
      if (!playing) await api.stop()
      status(playing ? 'Update · dáta aktualizované' : 'Update · dáta pripravené, stlač Play')
    }
  } catch (error) { status(`Chyba šablóny: ${error.message}`, true) }
}
function reloadFrame() {
  clearTimeout(inputTimer)
  setReady(false)
  status('Načítavam šablónu…')
  const generation = ++loadGeneration
  clearTimeout(loadTimer)
  loadTimer = setTimeout(() => { if (generation === loadGeneration && !ready) status('Šablóna sa nenačítala. Skontroluj terminál a obnov náhľad.', true) }, 10000)
  frame.src = `/template/gfx/${selected.id}.html?v=${Date.now()}`
}
function selectTemplate(template) {
  clearTimeout(inputTimer)
  selected = template
  templateSettings = null
  $('save-settings').hidden = !Object.hasOwn(settingKeys, selected.id)
  $('save-description').textContent = selected.id !== 'l3d-headline'
    ? 'Zapíše trvanie, spomalenie a sklon do HTML ako predvolené hodnoty. Pôvodný súbor sa zálohuje. Testovacie texty sa neukladajú.'
    : 'Zapíše trvanie, spomalenie, sklon a delay do HTML ako predvolené hodnoty. Pôvodný súbor sa zálohuje. Testovacie texty sa neukladajú.'
  $('save-status').textContent = ''
  playing = true
  for (const button of $('templates').children) button.setAttribute('aria-current', String(button.dataset.id === selected.id))
  $('title').textContent = selected.title
  $('source').textContent = `template/gfx/${selected.id}.html`
  const url = new URL(location.href)
  url.searchParams.set('template', selected.id)
  history.replaceState(null, '', url)
  renderFields()
  persist()
  reloadFrame()
}
frame.addEventListener('load', async () => {
  const generation = loadGeneration
  try {
    const api = frame.contentWindow
    if (!['update', 'play', 'stop'].every(key => typeof api[key] === 'function')) throw new Error('HTML neobsahuje Play / Stop / Update API')
    const style = api.document.createElement('style')
    style.textContent = fonts
    api.document.head.append(style)
    await Promise.all([api.document.fonts.load('900 86px Bauplan'), api.document.fonts.load('700 48px Diform')])
    if (generation !== loadGeneration) return
    if (Object.hasOwn(settingKeys, selected.id)) {
      templateSettings = null
      try {
        const response = await fetch(`/api/template-settings?template=${selected.id}`)
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Nepodarilo sa načítať nastavenia.')
        if (generation !== loadGeneration) return
        templateSettings = result
        Object.assign(selected.data, result.values)
        // Fetched defaults fill payload fields not explicitly overridden;
        // user-edited values keep winning over the template defaults.
        const payload = data()
        const templateOverrides = overrides[selected.id] || {}
        for (const [key, value] of Object.entries(result.values)) {
          if (!templateOverrides[key]) payload[key] = value
        }
        renderFields()
      } catch (error) {
        if (generation !== loadGeneration) return
        $('save-status').textContent = `Ukladanie nedostupné: ${error.message}`
      }
    }
    if (generation !== loadGeneration) return
    clearTimeout(loadTimer)
    setReady(true)
    await command(playing ? 'play' : 'update')
  } catch (error) { if (generation === loadGeneration) { clearTimeout(loadTimer); setReady(false); status(`Chyba načítania: ${error.message}`, true) } }
})
for (const template of templates) {
  const button = document.createElement('button')
  button.dataset.id = template.id
  button.textContent = template.title
  const subtitle = document.createElement('span')
  subtitle.textContent = template.id
  button.append(subtitle)
  button.addEventListener('click', () => selectTemplate(template))
  $('templates').append(button)
}
$('count').textContent = String(templates.length).padStart(2, '0')
for (const action of ['play', 'stop', 'update']) $(action).addEventListener('click', () => command(action))
$('reload').addEventListener('click', reloadFrame)
$('save-template').addEventListener('click', async () => {
  if (!ready || !templateSettings || saving) return
  const target = selected.id
  const values = {}
  const form = new FormData($('fields'))
  for (const key of settingKeys[target]) {
    const raw = form.get(key)
    if (raw === null || String(raw).trim() === '' || !Number.isFinite(Number(raw))) {
      $('save-status').textContent = 'Vyplň všetky nastavenia animácie číslami.'
      return
    }
    values[key] = Number(raw)
  }
  saving = true
  updateSaveButton()
  $('save-status').textContent = 'Ukladám do HTML…'
  try {
    const response = await fetch('/api/template-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Sofie-Preview': '1' },
      body: JSON.stringify({ template: target, version: templateSettings.version, values })
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Uloženie zlyhalo.')
    if (selected.id === target) {
      // Apply response values only to fields unchanged since submission, so
      // edits typed while the POST was in flight are not overwritten.
      const currentForm = new FormData($('fields'))
      for (const [key, value] of Object.entries(result.values)) {
        const current = currentForm.get(key)
        if (current !== null && Number(current) !== values[key]) continue
        data()[key] = value
        selected.data[key] = value
      }
      templateSettings = result
      persist()
      syncJson()
      $('save-status').textContent = `Uložené do ${result.file}.${result.backup ? ' Pôvodná verzia je v .preview-backups/.' : ' Súbor už obsahoval tieto hodnoty.'}`
      queuedReload = true
    }
  } catch (error) {
    if (selected.id === target) $('save-status').textContent = `Neuložené: ${error.message}`
  } finally {
    saving = false
    updateSaveButton()
    if (queuedReload) { queuedReload = false; reloadFrame() }
  }
})
$('copy-source').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('source').textContent); status('Cesta skopírovaná · otvor ju v editore projektu') }
  catch { status('Cestu označ a skopíruj pod náhľadom.', true) }
})
$('apply-json').addEventListener('click', () => {
  try {
    const parsed = JSON.parse($('json').value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Dáta musia byť JSON objekt')
    payloads[selected.id] = parsed
    const jsonOverrides = overrides[selected.id] || (overrides[selected.id] = {})
    for (const key of Object.keys(parsed)) jsonOverrides[key] = true
    renderFields()
    persist()
    command('update')
  } catch (error) { status(`Neplatný JSON: ${error.message}`, true) }
})
$('defaults').addEventListener('click', () => {
  payloads[selected.id] = structuredClone(selected.data)
  delete overrides[selected.id]
  renderFields()
  persist()
  command('update')
})
const backgroundSelect = $('background')
const backgroundOption = $('background-image-option')
const backgroundFile = $('background-file')
const chooseBackground = $('choose-background')
const removeBackground = $('remove-background')
const previewBackground = $('preview-background')
const backgroundStatus = $('background-status')

function background() {
  $('viewport').className = `viewport ${backgroundSelect.value}`
  previewBackground.hidden = backgroundSelect.value !== 'image' || !previewBackground.hasAttribute('src')
  persist()
}
function setBackgroundStatus(message, error = false) {
  backgroundStatus.textContent = message
  backgroundStatus.classList.toggle('error', error)
}
function setBackgroundImage(url, name = '', activate = false) {
  if (previewBackground.hasAttribute('src')) URL.revokeObjectURL(previewBackground.src)
  if (url) previewBackground.src = url
  else previewBackground.removeAttribute('src')
  if (!url && backgroundSelect.value === 'image') backgroundSelect.value = 'checker'
  backgroundOption.hidden = backgroundOption.disabled = !url
  if (activate) backgroundSelect.value = 'image'
  removeBackground.hidden = !url
  setBackgroundStatus(name)
  background()
}
const backgroundDatabase = new Promise((resolve, reject) => {
  const request = indexedDB.open('sofie-graphics-preview', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('background')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})
async function accessBackground(mode, operation) {
  const db = await backgroundDatabase
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('background', mode)
    const request = operation(transaction.objectStore('background'))
    transaction.oncomplete = () => resolve(request.result)
    transaction.onabort = () => reject(transaction.error)
  })
}
async function decodeBackgroundUrl(file) {
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url
  try {
    await image.decode()
    return url
  } catch (error) {
    URL.revokeObjectURL(url)
    throw error
  }
}
async function restoreBackground() {
  chooseBackground.disabled = true
  try {
    const file = await accessBackground('readonly', store => store.get('image'))
    setBackgroundImage(file ? await decodeBackgroundUrl(file) : null, file?.name)
  } catch {
    setBackgroundImage(null)
  } finally {
    chooseBackground.disabled = false
  }
}
chooseBackground.addEventListener('click', () => backgroundFile.click())
backgroundFile.addEventListener('change', async () => {
  const [file] = backgroundFile.files
  backgroundFile.value = ''
  if (!file) return
  chooseBackground.disabled = removeBackground.disabled = true
  try {
    const url = await decodeBackgroundUrl(file)
    setBackgroundImage(url, file.name, true)
    try {
      await accessBackground('readwrite', store => store.put(file, 'image'))
    } catch {
      setBackgroundStatus(`${file.name} · Obrázok sa nepodarilo uložiť pre ďalšie otvorenie.`, true)
    }
  } catch {
    setBackgroundStatus('Obrázok sa nepodarilo načítať. Skús použiť PNG alebo JPG.', true)
  } finally {
    chooseBackground.disabled = removeBackground.disabled = false
  }
})
removeBackground.addEventListener('click', async () => {
  chooseBackground.disabled = removeBackground.disabled = true
  setBackgroundImage(null)
  try {
    await accessBackground('readwrite', store => store.delete('image'))
  } catch {
    setBackgroundStatus('Uložený obrázok sa nepodarilo odstrániť z prehliadača.', true)
  } finally {
    chooseBackground.disabled = removeBackground.disabled = false
  }
})
backgroundSelect.value = ['checker', 'dark', 'light', 'image'].includes(saved.background) ? saved.background : 'checker'
if (backgroundSelect.value === 'image') backgroundOption.hidden = backgroundOption.disabled = false
restoreBackground()
$('guides').checked = saved.guides === true
$('safe-area').hidden = !$('guides').checked
$('auto-update').checked = saved.autoUpdate !== false
backgroundSelect.addEventListener('change', background)
$('guides').addEventListener('change', () => { $('safe-area').hidden = !$('guides').checked; persist() })
$('auto-update').addEventListener('change', () => { clearTimeout(inputTimer); persist() })
background()
new ResizeObserver(() => {
  const scale = $('viewport').clientWidth / 1920
  frame.style.transform = `scale(${scale})`
  $('scale').textContent = `${Math.round(scale * 100)} %`
}).observe($('viewport'))
const changes = new EventSource('/events')
changes.onopen = () => { $('connection').textContent = 'Automatické obnovenie aktívne'; $('connection-dot').classList.add('connected') }
changes.onerror = () => { $('connection').textContent = 'Server nedostupný · pripájam znova…'; $('connection-dot').classList.remove('connected') }
changes.onmessage = event => {
  if (saving) { queuedReload = true; return }
  if (JSON.parse(event.data).reloadPage) location.reload(); else reloadFrame()
}
selectTemplate(selected)
