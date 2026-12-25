// A box of tissues. You pull one, it opens, and there is a GIF on it. What you wrote goes on a tissue of its own first, and then into the basket.
'use strict'
const $ = id => document.getElementById(id), W = 105, H = 150, U = 4, FLOOR = 128
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, dark = matchMedia('(prefers-color-scheme: dark)').matches
const pause = ms => new Promise(r => setTimeout(r, still ? Math.min(ms, 60) : ms)), any = a => a[Math.floor(Math.random() * a.length)]
const mix = (a, b, k) => a + (b - a) * k, clamp = k => Math.min(1, Math.max(0, k)), ease = k => (k = clamp(k), k * k * (3 - 2 * k))
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set: (k, v) => localStorage.setItem(k, JSON.stringify(v)) }

// ---- the paper ----------------------------------------------------------------------------------------
{
  const c = $('paper'), k = devicePixelRatio || 1
  c.width = 420 * k, c.height = 600 * k
  const x = c.getContext('2d')
  x.scale(k, k)
  const art = new Crayon(x, dark ? Crayon.NIGHT : Crayon.DAY), l = Crayon.luck
  art.ground(420, 510, 9)
  if (dark) for (let i = 0; i < 18; i++) art.star(14 + l(i + 1) * 392, 12 + l(i + 40) * 440, 2 + l(i + 70) * 3.4, i)
  const u = $('under'), y = u.getContext('2d') // the line to write on
  u.width = 340 * k, u.height = 12 * k, y.scale(k, k)
  new Crayon(y, art.c).line(Array.from({ length: 24 }, (_, i) => [10 + i * 13.8, 6 + Math.sin(i * .6) * 1.6]), { w: 6, calm: true, c: art.c.gold, seed: 5 })
  document.fonts.load('20px Hand')
}

// ---- the box, the basket, and what flies ----------------------------------------------------------------
const pic = src => Object.assign(new Image(), { src }), art = { box: pic('box.png'), back: pic('basket-back.png'), front: pic('basket.png'), ball: pic('ball.png') }
const FACES = { open: 0, left: 1, right: 2, up: 3, glad: 4, shut: 5, oh: 6 }, BOX = [22, FLOOR - 52], BASKET = [74, FLOOR - 23], SLOT = [BOX[0] + 25, BOX[1] + 27]
const stage = $('stage').getContext('2d'), sheet = $('cloth').getContext('2d', { willReadFrequently: true })
stage.imageSmoothingEnabled = false
let face = 'open', look = 'open', pull = 0, empty = false, sway = 0, squash = 0, frame = 0, gone = store.get('gone', 0)
const flying = []
function drawStage(t) {
  stage.clearRect(0, 0, W, H)
  stage.drawImage(art.back, ...BASKET)
  for (let i = 0; i < Math.min(gone, 6); i++) stage.drawImage(art.ball, BASKET[0] + [3, 10, 6, 1, 12, 7][i], BASKET[1] + [1, 1, -4, -3, -4, -9][i])
  for (const f of flying) if (!f.over) stage.drawImage(art.ball, Math.round(f.x), Math.round(f.y))
  stage.drawImage(art.front, ...BASKET)
  const col = empty ? 0 : pull > 0 ? 4 + Math.min(3, Math.floor(pull / 3.2)) : 2 + sway, blink = face === 'open' && t % 3.7 < .12
  const s = Math.round(squash)
  stage.drawImage(art.box, col * 48, FACES[blink ? 'shut' : face === 'open' ? look : face] * 54, 48, 54, BOX[0], BOX[1] + s, 48, 54 - s)
  for (const f of flying) if (f.over) stage.drawImage(art.ball, Math.round(f.x), Math.round(f.y))
}

// ---- a tissue: a net of 9 x 8 knots, and every knot hurries to its place ------------------------------------
const C = 9, R = 8, WIDE = 84, TALL = 74, MID = 52.5, TOP = 8
let cloth = null
function newCloth() {
  cloth = { t: 0, phase: 'rise', knots: [] }
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) cloth.knots.push({ u: i / (C - 1), v: j / (R - 1), x: SLOT[0] + (i - 4) * 1.4, y: SLOT[1] - 6 + j * .8, vx: 0, vy: 0, a: Math.random() * 6.3, r: Math.sqrt(Math.random()) })
}
function moveCloth(dt) {
  const c = cloth
  c.t += dt
  for (const k of c.knots) {
    let x, y, hard, damp
    const flat = [MID + (k.u - .5) * WIDE, TOP + k.v * TALL]
    if (c.phase === 'rise') { // the middle of the top goes first, and the rest hangs on it. Then it opens
      const lead = ease((c.t - k.v * .16) / .42), open = ease((c.t - .2 - Math.abs(k.u - .5) * .16 - k.v * .1) / .36)
      const head = [mix(SLOT[0], MID, lead), mix(SLOT[1] - 6, TOP - 2, lead)]
      x = mix(head[0] + (k.u - .5) * 15 + Math.sin(c.t * 14 + k.v * 4) * 3 * k.v, flat[0], open), y = mix(head[1] + k.v * mix(4, 58, lead) + Math.abs(k.u - .5) * 11, flat[1], open)
      hard = 340, damp = 21
    } else if (c.phase === 'flat') {
      x = flat[0] + Math.sin(c.t * 1.7 + k.v * 4) * .9 * k.v, y = flat[1] + Math.sin(c.t * 2.1 + k.u * 5) * 1.1 * (Math.abs(k.u - .5) + k.v * .4), hard = 210, damp = 11
    } else { // crumple
      x = MID + Math.cos(k.a) * 5.4 * k.r, y = TOP + TALL * .5 + Math.sin(k.a) * 5 * k.r, hard = 260, damp = 19
    }
    k.vx += ((x - k.x) * hard - k.vx * damp) * dt, k.vy += ((y - k.y) * hard - k.vy * damp) * dt
    k.x += k.vx * dt, k.y += k.vy * dt
  }
}
const SHADE = [[106, 98, 132], [207, 203, 230], [246, 244, 255], [255, 255, 255]]
function drawCloth() {
  sheet.clearRect(0, 0, W, H)
  if (!cloth) return
  const at = (i, j) => cloth.knots[j * C + i]
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < C - 1; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1)
    const wide = (b.x - a.x + c.x - d.x) / 2 / (WIDE / (C - 1)), lean = (d.x - a.x + c.x - b.x) / 2 / (TALL / (R - 1)), light = wide < .45 ? 1 + (i % 2) : lean > .16 || wide < .8 ? 2 : 3
    sheet.fillStyle = sheet.strokeStyle = `rgb(${SHADE[light]})`, sheet.lineWidth = .8
    sheet.beginPath(), sheet.moveTo(a.x, a.y), sheet.lineTo(b.x, b.y), sheet.lineTo(c.x, c.y), sheet.lineTo(d.x, d.y), sheet.closePath(), sheet.fill(), sheet.stroke()
  }
  if (cloth.phase === 'rise') sheet.clearRect(0, SLOT[1] - 1, W, H) // what is still in the box
  // whole pixels in four colours, and a line round them
  const im = sheet.getImageData(0, 0, W, H), p = im.data, on = new Uint8Array(W * H)
  for (let i = 0; i < on.length; i++) on[i] = p[i * 4 + 3] > 127
  for (let i = 0; i < on.length; i++) {
    const x = i % W, q = i * 4
    if (!on[i]) { p[q + 3] = 0; continue }
    const rim = !on[i - 1] || !on[i + 1] || !on[i - W] || !on[i + W] || x === 0 || x === W - 1, c = rim ? SHADE[0] : p[q] > 250 ? SHADE[3] : p[q] > 228 ? SHADE[2] : SHADE[1]
    p[q] = c[0], p[q + 1] = c[1], p[q + 2] = c[2], p[q + 3] = 255
  }
  sheet.putImageData(im, 0, 0)
}

let last = 0
function live(ms) {
  const dt = Math.min(.05, (ms - last) / 1000)
  last = ms
  if (cloth) for (let i = 0; i < 3; i++) moveCloth(dt / 3)
  for (const f of [...flying]) {
    f.t += dt
    const k = clamp(f.t / f.long)
    f.x = mix(f.from[0], f.to[0], k), f.y = mix(f.from[1], f.to[1], k) - 4 * f.high * k * (1 - k), f.over = k < .8
    if (k === 1) flying.splice(flying.indexOf(f), 1), f.done()
  }
  if (++frame % 5 === 0 || pull || cloth?.phase !== 'flat' || flying.length) sway = pull || cloth ? 0 : Math.round(Math.sin(ms / 650)), drawStage(ms / 1000), drawCloth()
  requestAnimationFrame(live)
}

// ---- what is on it ------------------------------------------------------------------------------------------
let ours = [], seen = store.get('seen', []), now = null, busy = false, turn = 0
const FEEL = ['cute', 'sleepy', 'happy', 'silly', 'tiny', 'fluffy', 'dancing', 'hugging'], BEAST = ['kitten', 'puppy', 'bunny', 'panda', 'red panda', 'koala', 'alpaca', 'raccoon', 'arctic fox', 'hamster', 'samoyed', 'golden retriever', 'penguin', 'hedgehog', 'otter', 'dolphin', 'duckling', 'chick', 'capybara', 'quokka', 'baby seal', 'baby elephant']
function fromBox(kinds) {
  const right = ours.filter(t => !kinds || kinds.includes(t.kind)), good = right.length ? right : ours, fresh = good.filter(t => !seen.includes(t.file)), t = any(fresh.length ? fresh : good)
  seen = [...seen, t.file].slice(-40), store.set('seen', seen)
  return { src: `tissues/${t.file}`, words: t.words, name: t.file }
}
async function fromKlipy() {
  const wish = `${any(FEEL)} ${any(BEAST)}`, q = new URLSearchParams({ q: wish, page: 1, per_page: 24, customer_id: store.get('me') ?? (store.set('me', crypto.randomUUID()), store.get('me')), content_filter: 'high', format_filter: 'gif' })
  const r = await fetch(`https://api.klipy.com/api/v1/${encodeURIComponent(store.get('key', ''))}/gifs/search?${q}`, { signal: AbortSignal.timeout(6000) })
  if (!r.ok) throw new Error(`KLIPY answered ${r.status}`)
  const all = ((await r.json())?.data?.data ?? []).filter(e => !e.type || e.type === 'gif').map(e => e.file?.md?.gif ?? e.file?.sm?.gif).filter(f => f?.url?.startsWith('https://static.klipy.com/') && (f.size ?? 0) < 4e6)
  if (!all.length) throw new Error('nothing found')
  return { src: any(all).url, words: `a ${wish}, from KLIPY`, name: `${wish.replaceAll(' ', '-')}.gif`, far: true }
}
async function nextOne(kinds) {
  let one = null
  if (store.get('key', '') && !kinds && turn++ % 2 === 0) one = await fromKlipy().catch(() => null) // no luck, no message: the box is never empty
  one ??= fromBox(kinds)
  const im = new Image()
  im.src = one.src
  try { await im.decode() } catch { if (one.far) return nextOne(['joy', 'glad', 'hi']) }
  return one
}

// ---- pull, read, throw away ----------------------------------------------------------------------------------
const clean = () => { $('print').hidden = $('written').hidden = true, $('save').disabled = $('toss').disabled = true }
async function out() { // a tissue leaves the box, and opens
  for (; pull < 12; pull += still ? 12 : 2.4) face = 'oh', await pause(16)
  newCloth(), pull = 0, empty = true, squash = 3
  if (still) for (let i = 0; i < 90; i++) moveCloth(1 / 60)
  setTimeout(() => squash = 0, 110)
  await pause(430)
  empty = false, face = 'glad' // there is always another one
  await pause(330)
  cloth.phase = 'flat'
}
async function toss() { // into a ball, and into the basket
  clean()
  if (!cloth) return
  cloth.phase = 'crumple', cloth.t = 0
  await pause(300)
  cloth = null
  await new Promise(done => flying.push({ t: 0, long: still ? .01 : .55, high: 26, from: [MID - 6, TOP + TALL * .5 - 6], to: [BASKET[0] + 7, BASKET[1] + 2], x: 0, y: 0, done }))
  gone++, store.set('gone', gone), basket()
}
const basket = () => { $('gone').hidden = !gone, $('gone').textContent = `${gone} gone` }
async function go() {
  if (busy) return
  busy = true, face = 'open'
  const sorrow = $('sorrow').value.trim()
  $('ask').classList.add('away'), $('sorrow').blur(), $('sorrow').disabled = true
  const wanted = nextOne(sorrow ? ['hug', 'care'] : now ? null : ['hi', 'glad', 'hug'])
  if (cloth) await toss()
  if (sorrow) { // first this one has to go
    await out()
    face = 'up', $('written').textContent = sorrow, $('written').hidden = false, $('sorrow').value = ''
    await pause(1300 + sorrow.length * 22)
    await toss()
    await pause(160)
  }
  now = await wanted
  await out()
  $('gif').classList.toggle('far', Boolean(now.far)), $('gif').src = now.src, $('gif').alt = now.words, $('words').textContent = now.words
  $('print').hidden = false, $('save').disabled = $('toss').disabled = false, $('pull').textContent = 'one more'
  busy = false
}
async function away() { // only this, and the question is back
  if (busy || !cloth) return
  busy = true, face = 'open'
  await toss()
  $('ask').classList.remove('away'), $('sorrow').disabled = false, $('sorrow').placeholder = 'anything else?', $('pull').textContent = 'pull one', face = 'glad', now = null, busy = false
  setTimeout(() => { if (!busy) face = 'open' }, 1200)
}
async function save() {
  if (!now) return
  try {
    const url = URL.createObjectURL(await (await fetch(now.src)).blob())
    Object.assign(document.createElement('a'), { href: url, download: `gysa-${now.name}` }).click()
    setTimeout(() => URL.revokeObjectURL(url), 9000)
    $('save').textContent = 'saved!'
  } catch { $('save').textContent = 'no luck' }
  setTimeout(() => $('save').textContent = 'save it', 1500)
}

// by hand: take the paper and pull. A click does it too.
let hold = null
$('box').onpointerdown = e => { if (!busy) hold = e.clientY, $('box').setPointerCapture(e.pointerId) }
$('box').onpointermove = e => { if (hold !== null && !busy) { pull = Math.max(0, Math.min(12, (hold - e.clientY) / 9)), face = pull > 1 ? 'oh' : 'open'; if (pull >= 12) hold = null, go() } }
$('box').onpointerup = $('box').onpointercancel = () => { if (hold !== null && pull > 1) pull = 0, face = 'open', skip = true; hold = null }
let skip = false
$('box').onclick = () => { if (skip) skip = false; else go() }
$('pull').onclick = go, $('toss').onclick = away, $('save').onclick = save
$('ask').onsubmit = e => { e.preventDefault(), go() }
document.onpointermove = e => { const d = e.clientX - (BOX[0] + 24) * U; look = e.clientY < 250 ? 'up' : d < -60 ? 'left' : d > 60 ? 'right' : 'open' }
document.onkeydown = e => {
  if (e.target.matches('input, button, a') || e.ctrlKey || e.metaKey || e.altKey || !$('note').hidden && e.key !== 'Escape') return
  if (e.key === ' ' || e.key === 'Enter') e.preventDefault(), go()
  else if (e.key === 's') save()
  else if (e.key === 'x') away()
}

// ---- the note: what is in the box, and the key -------------------------------------------------------------------
const KLIPY = { origins: ['https://api.klipy.com/*', 'https://static.klipy.com/*'] }, web = globalThis.browser ?? globalThis.chrome
const note = open => { $('note').hidden = !open, $('more').setAttribute('aria-expanded', open); if (open) $('key').value = store.get('key', ''), $('said').textContent = '' ; else $('more').focus() }
$('more').onclick = () => note($('note').hidden), $('close').onclick = () => note(false)
$('note').onkeydown = e => { if (e.key === 'Escape') e.preventDefault(), note(false) }
$('keys').onsubmit = async e => {
  e.preventDefault()
  const key = $('key').value.trim()
  if (!key) { store.set('key', ''), await web?.permissions?.remove(KLIPY).catch(() => {}), $('said').textContent = 'No key. The box has its own.'; return }
  if (web?.permissions && !await web.permissions.request(KLIPY)) { $('said').textContent = 'I may not talk to KLIPY, so I stay with our own.'; return }
  store.set('key', key), $('said').textContent = 'Let me try...'
  try { await fromKlipy(), turn = 0, $('said').textContent = 'It works. The box never ends now.' } catch (err) { store.set('key', ''), $('said').textContent = /40[013]/.test(err.message) ? 'KLIPY does not know this key.' : 'KLIPY does not answer. Try it later.' }
}

fetch('tissues/tissues.json').then(r => r.json()).then(async t => {
  ours = t, $('count').textContent = `${t.length} tissues with ten small animals. They are drawn for you, and they need no internet.`
  await Promise.all(Object.values(art).map(i => i.decode()))
  basket(), requestAnimationFrame(live), $('sorrow').focus()
})
