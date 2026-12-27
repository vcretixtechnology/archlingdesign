// Admin panel for both studios. Text and photo lists are one row in Supabase, uploaded photos are in its storage.
// Supabase itself checks every change: only people listed in site_admins can save (see supabase-setup.sql).
// Every photo and project has one Edit window, and its Save button puts the change on the site at once.

const $ = s => document.querySelector(s)
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)

let data                 // the content as it is on the site
let version              // its number in Supabase, to notice when someone else saved in between
const urls = new Map()   // previews of photos added in this visit
let studio = 'archlings', tab = 'home', busy = false

// ---- Supabase ----

const CHANGED = 'Someone else saved changes after you opened this page, so this was not saved. Copy any text you need, then reload the page.'
const KEY = 'site-session'
localStorage.removeItem(KEY) // earlier versions could stay signed in
let session = JSON.parse(sessionStorage.getItem(KEY) || 'null') // lasts until the tab is closed

function remember(s) {
  session = s && { access: s.access_token, refresh: s.refresh_token, until: Date.now() + s.expires_in * 1000 }
  if (session) sessionStorage.setItem(KEY, JSON.stringify(session))
  else sessionStorage.removeItem(KEY)
}

async function request(path, method = 'GET', body, headers = {}) {
  const r = await fetch(CLOUD.url + path, {
    method, cache: 'no-store',
    headers: { apikey: CLOUD.key, ...!(body instanceof Blob) && { 'Content-Type': 'application/json' }, ...headers },
    body: body instanceof Blob ? body : body && JSON.stringify(body)
  }).catch(() => { throw Error('Supabase could not be reached. Check the internet connection, and that the project is not paused.') })
  const answer = await r.json().catch(() => null)
  if (!r.ok) throw Object.assign(Error(`Supabase could not finish this (error ${r.status}). ${answer?.message || answer?.msg || ''}`), { status: r.status, code: answer?.error_code || answer?.code })
  return answer
}

async function signIn(email, password) {
  try { remember(await request('/auth/v1/token?grant_type=password', 'POST', { email, password })) }
  catch (e) {
    if (e.code === 'invalid_credentials') throw Error('Wrong email or password.')
    if (e.code === 'email_not_confirmed') throw Error('This email is not confirmed yet. Confirm it in Supabase, under Authentication, Users.')
    if (e.status === 429) throw Error('Too many tries. Wait a few minutes, then try again.')
    if (e.status === 401) throw Error('The key in cloud.js is not correct. Copy the publishable key from Supabase again.')
    throw e
  }
}

// a sign-in lasts about an hour, so renew it when it is close to ending
const ENDED = 'Your sign-in has ended.'
async function signed(path, method, body, headers) {
  if (!session) throw Error(ENDED)
  if (session.until - Date.now() < 60000) {
    try { remember(await request('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: session.refresh })) }
    catch (e) { if (e.status >= 400 && e.status < 500) { remember(null); throw Error(ENDED) } throw e }
  }
  return request(path, method, body, { ...headers, Authorization: `Bearer ${session.access}` })
}

async function load() {
  let allowed
  try { allowed = await signed('/rest/v1/rpc/is_site_admin', 'POST', {}) }
  catch (e) { throw e.status === 404 ? Error('The database is not set up yet. Run supabase-setup.sql in the Supabase SQL Editor first.') : e }
  if (!allowed) { remember(null); throw Error('This account may not edit the site. Add it with supabase-add-admin.sql.') }
  const [row] = await signed('/rest/v1/site_content?select=version,data')
  version = row?.version ?? 0
  data = row?.data.layout === CONTENT.layout ? withSketches(row.data) : structuredClone(CONTENT) // nothing saved in this layout yet: start from content.js
}

async function store(content, files, gone) {
  const [now] = await signed('/rest/v1/site_content?select=version')
  if ((now?.version ?? 0) !== version) throw Error(CHANGED)
  // photos first and deletions last, so the site never points at a missing photo
  for (const [path, blob] of files) await signed(`/storage/v1/object/site-photos/${path.slice(6)}`, 'POST', blob, { 'Content-Type': 'image/jpeg', 'x-upsert': 'true', 'cache-control': 'max-age=31536000' })
  const row = { version: version + 1, data: content, updated_at: new Date().toISOString() }, back = { Prefer: 'return=representation' }
  const rows = await (version
    ? signed(`/rest/v1/site_content?id=eq.1&version=eq.${version}&select=version`, 'PATCH', row, back)
    : signed('/rest/v1/site_content?select=version', 'POST', { id: 1, ...row }, back)
  ).catch(e => { throw e.status === 409 ? Error(CHANGED) : e })
  if (!rows.length) throw Error(CHANGED)
  version = row.version
  if (gone.length) await signed('/storage/v1/object/site-photos', 'DELETE', { prefixes: gone.map(p => p.slice(6)) })
}

// Every change is made on a copy. The panel only takes it over once Supabase has saved it, so a failed save changes nothing.
async function change(edit, files = new Map()) {
  const draft = structuredClone(data), gone = []
  edit(draft, gone)
  for (;;) {
    try { await store(draft, files, gone); break }
    catch (e) { if (e.message !== ENDED) throw e; await signInAgain() }
  }
  for (const [path, blob] of files) urls.set(path, URL.createObjectURL(blob))
  data = draft
}

// ---- Photos and lists (d is the content being changed) ----

const S = (d = data) => d.STUDIOS[studio]
// a studio's lists of projects, each with the photo wall made from it: projects, and sketches if it has them
const WALL = { projects: 'tiles', sketches: 'sketchTiles' }
const lists = (s = S()) => Object.keys(WALL).filter(k => s[k])
const titleOf = list => list === 'sketches' ? 'Sketches' : S().listTitle
const one = list => list === 'sketches' ? 'sketch project' : S().listTitle.replace(/s$/, '').toLowerCase() // "design project"
const all = (s = S()) => lists(s).flatMap(k => s[k])
const listWith = (test, s = S()) => lists(s).find(k => s[k].some(test))
const src = path => urls.get(path) || photoUrl(path)
const thumb = id => src(photoPath(id, true))
const projectOf = (id, s = S()) => all(s).find(p => p[2].includes(id)) // nothing: shown only on the home page
const SPOTS = { cover: 'Link on the other studio’s pages' }

async function shrink(bitmap, longest, quality) {
  const k = Math.min(1, longest / Math.max(bitmap.width, bitmap.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bitmap.width * k)
  c.height = Math.round(bitmap.height * k)
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, c.width, c.height)
  g.imageSmoothingQuality = 'high'
  g.drawImage(bitmap, 0, 0, c.width, c.height)
  return { blob: await new Promise(ok => c.toBlob(ok, 'image/jpeg', quality)), size: [c.width, c.height] }
}
async function prepare(file) {
  const bitmap = await createImageBitmap(file).catch(() => { throw Error(`“${file.name}” could not be opened. Use a JPG, PNG or WebP photo.`) })
  return { big: await shrink(bitmap, 2200, .86), small: await shrink(bitmap, 1000, .82) }
}

// the first photos are part of the site itself, so they only leave the pages; uploaded ones are deleted.
// A photo that the other studio also shows is kept there.
function erase(d, id, gone) {
  if (Object.values(d.STUDIOS).some(s => s.home.flat().includes(id) || projectOf(id, s))) return
  gone.push(...[photoPath(id), photoPath(id, true)].filter(p => p.startsWith('cloud/')))
  delete d.SIZE[id]
  delete d.INFO[id]
}
// a new image gets a new number everywhere the old one was used, so browsers never show an old copy
function swap(d, old, id, gone) {
  const s = S(d), at = x => x === old ? id : x
  s.home = s.home.map(list => list.map(at))
  all(s).forEach(p => { p[2] = p[2].map(at) })
  for (const k of lists(s)) if (s[WALL[k]].some(t => t[0] === old)) arrange(d, k, s[WALL[k]].map(t => at(t[0])))
  for (const k in SPOTS) if (s[k] === old) s[k] = id
  erase(d, old, gone)
}
// remove photos completely; places that would be left empty get another photo of the same studio
function remove(d, ids, gone) {
  const s = S(d), lost = x => ids.includes(x)
  all(s).forEach(p => { p[2] = p[2].filter(x => !lost(x)) })
  s.home = s.home.map(list => list.filter(x => !lost(x)))
  const left = s.projects.flatMap(p => p[2])
  s.home.forEach(list => { if (!list.length) list.push(left.find(x => !s.home.flat().includes(x)) ?? left[0]) })
  for (const k in SPOTS) if (lost(s[k])) s[k] = left[0]
  for (const k of lists(s)) {
    const shown = s[WALL[k]].map(t => t[0]), kept = shown.filter(x => !lost(x))
    if (kept.length < shown.length) arrange(d, k, kept.length ? kept : [s[k].flatMap(p => p[2])[0]])
  }
  ids.forEach(id => erase(d, id, gone))
}
// Lay the page of one list out again: a wall of photos on a sheet 1280 wide, with equal gaps, straight outer edges and nothing cropped.
// A photo's height grows with its width, and so does a row or a stack of them (height = a * width + b),
// so any nesting of rows and stacks can be made to fit exactly. Many nestings are tried, the most even one is kept.
function arrange(d, k, ids) {
  const GAP = 10, WIDTH = 1280, s = S(d), sum = (list, f) => list.reduce((t, x) => t + f(x), 0)
  ids = s[k].flatMap(p => p[2]).filter(id => ids.includes(id)) // always the same order, so the same photos give the same wall
  let seed = 31683
  const chance = n => (seed = seed * 16807 % 2147483647) % n
  const leaf = id => ({ id, a: d.SIZE[id][1] / d.SIZE[id][0], b: 0 })
  const stack = list => ({ list, a: sum(list, n => n.a), b: sum(list, n => n.b) + GAP * (list.length - 1) })
  const row = list => {
    const k = sum(list, n => 1 / n.a)
    return { list, across: true, a: 1 / k, b: (sum(list, n => n.b / n.a) - GAP * (list.length - 1)) / k }
  }
  const boxes = (n, x, y, w, out = []) => {
    const h = n.a * w + n.b
    if (!n.list) out.push([n.id, x, y, w, h])
    else for (const c of n.list) {
      const cw = n.across ? (h - c.b) / c.a : w
      boxes(c, x, y, cw, out)
      if (n.across) x += cw + GAP; else y += c.a * w + c.b + GAP
    }
    return out
  }
  const bands = list => {
    const out = []
    for (let rest = [...list]; rest.length;) {
      const part = rest.splice(0, 1 + chance(3)).map(leaf)
      out.push(part.length < 3 ? row(part) : chance(2) ? row([part[0], stack(part.slice(1))]) : row([stack(part.slice(0, 2)), part[2]]))
    }
    return stack(out)
  }
  const owner = new Map(ids.map(id => [id, projectOf(id, s)]))
  const uneven = tiles => {
    const mean = sum(tiles, t => t[3] * t[4]) / tiles.length
    return sum(tiles, ([id, x, y, w, h], i) => Math.log(w * h / mean) ** 2 + (w < 200 ? 4 : 0) + (w > 560 ? 1 : 0) +
      sum(tiles.slice(i + 1), t => owner.get(t[0]) === owner.get(id) && x < t[1] + t[3] + 12 && t[1] < x + w + 12 && y < t[2] + t[4] + 12 && t[2] < y + h + 12 ? .5 : 0))
  }
  let best, least = Infinity
  for (let tries = ids.length < 4 ? 1 : 15000; tries--;) {
    const list = [...ids]
    if (ids.length > 3) for (let i = list.length; i--;) list.push(...list.splice(chance(i + 1), 1))
    const half = Math.round(list.length / 2) + chance(3) - 1
    const all = ids.length < 4 ? row(list.map(leaf)) : row([bands(list.slice(0, half)), bands(list.slice(half))])
    const tiles = boxes(all, 0, 0, ids.length < 4 ? Math.min(WIDTH, (720 - all.b) / all.a) : WIDTH), score = uneven(tiles)
    if (tiles.every(t => t[3] > 0 && t[4] > 0) && score < least) { best = tiles; least = score }
  }
  s[WALL[k]] = best.map(([id, ...box]) => [id, ...box.map(n => +n.toFixed(1))])
}
const put = (list, item, place) => { list.splice(list.indexOf(item), 1); list.splice(place - 1, 0, item) }

// ---- Pages ----

const act = (name, label, args = {}, cls = '', more = '') =>
  `<button type="button" class="${cls}" data-act="${name}" ${Object.entries(args).map(([k, v]) => `data-${k}="${v}"`).join(' ')} ${more}>${label}</button>`
const card = (id, title, under, button) => `<article class="card"><img src="${thumb(id)}" alt="" loading="lazy">
  <div><h3>${title}</h3><p>${under}</p></div>${button}</article>`
// one part of a page: its name and buttons, then all of its photos in the same grid
const part = (title, under, buttons, cards, cls = '') => `<section class="part ${cls}"><div class="top"><div><h2>${title}</h2><p>${under}</p></div>
  <div class="row">${buttons}</div></div><div class="cards">${cards.join('')}</div></section>`
const count = n => `${n} photo${n === 1 ? '' : 's'}`
const say = text => { $('#status').textContent = text }

function frame() {
  $('#bar').hidden = $('#tabs').hidden = false
  $('#bar').innerHTML = `<label><span>Now editing</span><select id="studio">
      ${Object.entries(data.STUDIOS).map(([k, s]) => `<option value="${k}" ${k === studio ? 'selected' : ''}>${esc(s.word)}: ${esc(s.listTitle)}</option>`).join('')}
    </select></label>
    <span id="status" role="status"></span><a class="btn" id="view" target="_blank">View site</a>${act('leave', 'Sign out')}`
  draw()
}

function draw() {
  $('#view').href = S().page
  const s = S()
  if (tab !== 'home' && !s[tab]) tab = 'projects'
  $('#tabs').innerHTML = [['home', `Home page (${s.home.flat().length})`], ...lists().map(k => [k, `${titleOf(k)} (${s[k].flatMap(p => p[2]).length})`])]
    .map(([k, label]) => `<button type="button" role="tab" data-act="tab" data-tab="${k}" aria-selected="${k === tab}">${esc(label)}</button>`).join('')
  $('main').innerHTML = tab === 'home' ? home() : projects()
}

function home() {
  const s = S(), under = id => esc(projectOf(id)?.[0] ?? 'Only on the home page')
  return `<div class="head"><h1>Home page</h1></div>${s.home.map((list, c) =>
    part(FRAMES[studio][c], `${count(list.length)}, shown one after another in this order`, act('add', 'Add photo', { col: c }),
      list.map(id => card(id, esc(data.INFO[id][0]), under(id), act('edit', 'Edit', { id }))), 'numbered')).join('')}
    ${part('Link to this studio', 'One photo, at the bottom of the other studio’s pages', '', Object.entries(SPOTS).filter(([k]) => s[k] !== undefined).map(([k, label]) =>
      card(s[k], label, esc(data.INFO[s[k]][0]), act('spot', 'Edit', { spot: k }))))}`
}
const FRAMES = { archlings: ['Wide photo', 'Square photo'], eniyan: ['Left column', 'Middle column', 'Right column'] }
const KIND = { photo: 'Site photo', '3d': '3D design view', drawing: 'Design drawing' }

function projects() {
  const s = S(), home = s.home.flat()
  return `<div class="head"><h1>${esc(titleOf(tab))}</h1>${act('add', `Add ${esc(one(tab))}`, { fresh: 1 }, 'main')}</div>${s[tab].map(([name, type, ids], i) =>
    part(esc(name), [esc(type), count(ids.length)].filter(Boolean).join(', '), act('project', 'Edit project', { i }) + act('add', 'Add photo', { project: i }),
      ids.map(id => card(id, esc(data.INFO[id][0]), KIND[data.INFO[id][3]] + (home.includes(id) ? ', also on the home page' : ''), act('edit', 'Edit', { id }))), 'numbered')).join('')}`
}

const field = (label, name, value, cls = '', more = '') =>
  `<label class="${cls}"><span>${label}</span><input name="${name}" value="${esc(value)}" ${more}></label>`
const projectFields = (name = '', type = '', facts = {}) => field('Project name', 'name', name, 'full', 'required') +
  field('Type', 'type', type, '', 'placeholder="Residence"') + field('Location', 'Location', facts.Location) +
  field('Year', 'Year', facts.Year) + field('Area', 'Area', facts.Area, '', 'placeholder="1,800 sq ft"')

// ---- The window for one photo: add or edit ----

const box = $('#window')
let shot // what the window is about: a photo { id } or project { edit } to edit, or { col }, { project }, { fresh }, { spot } to add a photo; list: 'projects' or 'sketches'
const pick = (name, options, value) => `<div class="pick">${options.map(([v, label]) =>
  `<label><input type="radio" name="${name}" value="${v}" ${String(v) === String(value) ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div>`

function photoWindow(about) {
  const s = S(), { id } = about, edit = id !== undefined
  const list = (edit ? listWith(p => p[2].includes(id)) : s[tab] && tab !== 'home' && tab) || 'projects'
  shot = { ...about, list }
  const [title, text, lines, kind] = edit ? data.INFO[id] : ['', '', [], list === 'sketches' ? 'drawing' : 'photo']
  const p = edit ? projectOf(id) : s[list][shot.project], n = p?.[2].length ?? 0
  const alone = edit && !p, free = shot.col !== undefined // only on the home page; or it may be, if no project is typed
  const col = edit ? s.home.findIndex(list => list.includes(id)) : shot.col ?? -1
  const place = col < 0 ? 1 : edit ? s.home[col].indexOf(id) + 1 : s.home[col].length + 1
  box.innerHTML = `<form id="photo"><header><h2 tabindex="-1" autofocus>${edit ? 'Edit photo' : shot.fresh ? `Add ${esc(one(list))}` : 'Add photo'}</h2></header>
    <div class="body">
      <div class="image"><img id="preview" src="${edit ? thumb(id) : ''}" alt="" ${edit ? '' : 'hidden'}>
        ${edit ? '' : '<p class="blank" id="blank">No image chosen</p>'}
        <label class="btn"><span id="choose">${edit ? 'Replace image' : 'Choose image'}</span><input type="file" name="image" accept="image/*"></label></div>
      <div class="fields">
        ${shot.fresh ? projectFields() + '<h3 class="full">First photo</h3>' : ''}
        ${field('Title', 'title', title, 'full', 'required')}
        ${edit || shot.fresh || shot.project !== undefined ? '' : `<div class="full">${field(free ? 'Project name, if it belongs to a project' : 'Project name', 'name', '', '', `${free ? '' : 'required '}autocomplete="off"`)}<p class="dim" id="hint">${hint('')}</p></div>`}
        <label class="full"><span>Description</span><textarea name="text" rows="3">${esc(text)}</textarea></label>
        <label class="full"><span>Details, one on each line</span><textarea name="lines" rows="3">${esc(lines.join('\n'))}</textarea></label>
        <fieldset class="full"><legend>Kind of image</legend>${pick('kind', Object.entries(KIND), kind)}</fieldset>
        <fieldset class="full"><legend>Home page</legend>${pick('home', [...alone ? [] : [[-1, 'Not shown']], ...FRAMES[studio].map((name, i) => [i, name])], col)}</fieldset>
        <div class="full" id="place" ${col < 0 ? 'hidden' : ''}>${field('Place in that part, 1 shows first', 'spot', place, '', 'type="number" min="1" required')}</div>
        <label class="full tick" id="tile" ${alone || free ? 'hidden' : ''}><input type="checkbox" name="tile" ${!edit || s[WALL[list]].some(t => t[0] === id) ? 'checked' : ''}> <span>Show on the ${esc(titleOf(list))} page</span></label>
        ${edit && n > 1 ? `<div class="full">${field(`Place in ${esc(p[0])}, 1 to ${n}`, 'order', p[2].indexOf(id) + 1, '', `type="number" min="1" max="${n}" required`)}</div>` : ''}
      </div></div>
    <div class="end"><p class="fail" role="alert" hidden></p>
      <div class="foot">${edit ? act('delphoto', 'Delete photo') : '<span></span>'}<span class="row">${act('close', 'Cancel')}<button class="main">Save</button></span></div></div></form>`
  if (!box.open) box.showModal()
  box.scrollTop = 0
}

// the window for a project: its name and details
function projectWindow(i) {
  shot = { edit: i, list: tab }
  const list = S()[tab], [name, type, , facts] = list[i], n = list.length
  box.innerHTML = `<form id="project"><header><h2 tabindex="-1" autofocus>Edit project</h2></header>
    <div class="body one"><div class="fields">${projectFields(name, type, facts)}
      ${n > 1 ? field(`Place in the list, 1 to ${n}`, 'place', i + 1, '', `type="number" min="1" max="${n}" required`) : ''}</div></div>
    <div class="end"><p class="fail" role="alert" hidden></p>
      <div class="foot">${n > 1 ? act('delproject', 'Delete project') : '<span></span>'}<span class="row">${act('close', 'Cancel')}<button class="main">Save</button></span></div></div></form>`
  box.showModal()
}

// choose which of the studio's photos is used in a single place, such as the link to this studio
function spotWindow(spot) {
  const s = S()
  box.innerHTML = `<header><h2 tabindex="-1" autofocus>${SPOTS[spot]}: choose a photo</h2>${act('close', 'Cancel')}</header><div class="body one"><p class="fail" role="alert" hidden></p>
    ${act('add', 'Add a new photo', { spot })}
    <div class="grid">${s.projects.flatMap(p => p[2]).map(id => `<button type="button" data-act="use" data-spot="${spot}" data-id="${id}" ${s[spot] === id ? 'aria-current="true"' : ''}>
      <img src="${thumb(id)}" alt="" loading="lazy"><span>${esc(data.INFO[id][0])}${s[spot] === id ? '<b>Shown now</b>' : ''}</span></button>`).join('')}</div></div>`
  box.showModal()
}

// what happens with the project name typed for a new photo
function hint(name) {
  const p = all().find(p => same(p[0], name))
  return p ? `The photo is added to ${esc(p[0])}.` : name.trim() ? 'This starts a new project with this name.'
    : shot.col !== undefined ? 'Leave this empty to show the photo only on the home page.' : 'Type the name of a project. A new name starts a new project.'
}
const typedLines = text => text.split('\n').map(x => x.trim()).filter(Boolean)
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
const FACTS = ['Location', 'Year', 'Area']
function setFacts(facts, v) {
  for (const k of FACTS) if (v[k]?.trim()) facts[k] = v[k].trim(); else delete facts[k]
}

async function savePhoto(form) {
  const v = Object.fromEntries(new FormData(form)), { id: old, made, spot } = shot, edit = old !== undefined, files = new Map()
  if (!v.title.trim()) throw Error('Give the photo a title.')
  if (!edit && !made) throw Error('Choose an image first.')
  const alone = edit ? !projectOf(old) : v.name !== undefined && !v.name.trim() // only on the home page
  if (alone && !edit && shot.col === undefined) throw Error('Type the project name.')
  if (alone && v.home < 0) throw Error('Type a project name, or choose where the photo shows on the home page.')
  if (shot.fresh && all().some(p => same(p[0], v.name))) throw Error('There is already a project with this name. Open it and use Add photo.')
  if (made) {
    files.set(photoPath(data.next), made.big.blob)
    files.set(photoPath(data.next, true), made.small.blob)
  }
  let into
  await change((d, gone) => {
    const s = S(d), typed = !edit && !shot.fresh && shot.project === undefined
    const at = typed && listWith(p => same(p[0], v.name), s) || shot.list, list = s[at]
    let id = old
    if (made) {
      id = d.next++
      d.SIZE[id] = made.big.size
      if (edit) swap(d, old, id, gone)
    }
    d.INFO[id] = [v.title.trim(), v.text.trim(), typedLines(v.lines), v.kind]
    if (!edit && !alone) {
      into = shot.project ?? list.findIndex(p => same(p[0], v.name))
      if (into < 0) {
        const facts = {}
        setFacts(facts, v)
        into = list.push([v.name.trim(), v.type?.trim() ?? '', [], facts]) - 1
      }
      list[into][2].push(id)
      if (spot) s[spot] = id
    } else if (edit && v.order) put(projectOf(id, s)[2], id, +v.order)
    s.home = s.home.map(list => list.filter(x => x !== id))
    if (v.home >= 0) s.home[v.home].splice(v.spot - 1, 0, id)
    const empty = s.home.findIndex(list => !list.length)
    if (empty >= 0) throw Error(`“${FRAMES[studio][empty]}” on the home page needs at least one photo. Add another one there first.`)
    const shown = s[WALL[at]].map(t => t[0]), tile = 'tile' in v && !alone
    if (shown.includes(id) !== tile) {
      if (shown.length === 1 && !tile) throw Error(`The ${titleOf(at)} page needs at least one photo.`)
      arrange(d, at, tile ? [...shown, id] : shown.filter(x => x !== id))
    }
  }, files)
}

async function saveProject(form) {
  const v = Object.fromEntries(new FormData(form)), { edit: at, list: where } = shot, self = S()[where][at]
  if (!v.name.trim()) throw Error('Give the project a name.')
  if (all().some(p => p !== self && same(p[0], v.name))) throw Error('Another project already has this name.')
  await change(d => {
    const list = S(d)[where], p = list[at]
    p[0] = v.name.trim()
    p[1] = v.type.trim()
    setFacts(p[3], v)
    if (v.place) put(list, p, +v.place)
  })
}

// ---- Buttons and forms ----

// run one save: lock the form, show what went wrong next to its button
async function run(holder, job, done) {
  if (busy) return
  const fail = holder.querySelector('.fail'), button = holder.querySelector('button.main'), label = button?.textContent
  const tell = text => { if (fail) { fail.hidden = !text; fail.textContent = text; if (text) fail.scrollIntoView({ block: 'nearest' }) } else if (text) alert(text) }
  busy = holder.inert = true
  tell('')
  if (button) button.textContent = 'Saving…'
  say('Saving…')
  try {
    await job()
    delete holder.dataset.touched
    say('Saved. Visitors see it now.')
    done()
  } catch (e) {
    say('')
    tell(e.message)
  } finally {
    busy = holder.inert = false
    if (button) button.textContent = label
  }
}
// typed text is only lost if the person says so
const mayLeave = form => !form?.dataset.touched || confirm('Close without saving what you typed?')
const closeWindow = () => { box.close(); box.innerHTML = '' }

const ACTIONS = {
  tab: d => { tab = d.tab; draw(); scrollTo(0, 0) },
  project: d => projectWindow(+d.i),
  edit: d => photoWindow({ id: +d.id }),
  add: d => photoWindow({ col: d.col && +d.col, project: d.project && +d.project, fresh: d.fresh, spot: d.spot }),
  spot: d => spotWindow(d.spot),
  use: d => run(box, () => change(c => { S(c)[d.spot] = +d.id }), () => { closeWindow(); draw() }),
  close: () => { if (mayLeave($('#window form'))) closeWindow() },
  delphoto() {
    const { id } = shot, s = S(), p = projectOf(id)
    if (p?.[2].length === 1) return alert(`This is the only photo of ${p[0]}. Replace the image, or delete the whole project.`)
    const home = p && s.home.flat().includes(id) ? ' It is also on the home page.' : ''
    if (confirm(`Delete “${data.INFO[id][0]}” from the site?${home} It cannot be brought back.`)) run($('#photo'), () => change((d, gone) => remove(d, [id], gone)), () => { closeWindow(); draw() })
  },
  delproject() {
    const { edit: at, list } = shot, [name, , ids] = S()[list][at]
    if (confirm(`Delete ${name} and its ${count(ids.length)} from the site? They cannot be brought back.`)) run($('#project'), () => change((d, gone) => { S(d)[list].splice(at, 1); remove(d, ids, gone) }), () => { closeWindow(); draw() })
  },
  leave() {
    signed('/auth/v1/logout?scope=local', 'POST').catch(() => {}) // also ends it on the server
    remember(null)
    welcome()
  }
}

// ---- Signing in ----

const signInForm = `<form class="signin"><p class="fail" role="alert" hidden></p>
  <label><span>Email</span><input name="email" type="email" autocomplete="username" required></label>
  <label><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label>
  <label class="tick"><input type="checkbox" data-show> Show password</label>
  <button class="main">Sign in</button></form>`
const refuse = (form, text) => { const p = form.querySelector('.fail'); p.hidden = !text; p.textContent = text }

function welcome(problem = '') {
  data = undefined
  $('#bar').hidden = $('#tabs').hidden = true
  $('main').innerHTML = `<div class="enter"><h1>Admin panel</h1><p class="dim">Archlings Design Studio and Eniyan Architects</p>${signInForm}</div>`
  // a secret key would let anyone who opens the site change the whole database
  let secret = CLOUD.key.startsWith('sb_secret_')
  try { secret ||= JSON.parse(atob(CLOUD.key.split('.')[1])).role === 'service_role' } catch {}
  const form = $('main .signin')
  refuse(form, secret ? 'cloud.js contains the secret key. Replace it with the publishable key, and make a new secret key in Supabase.'
    : !CLOUD.key ? 'Not connected yet: the publishable key from Supabase is missing in cloud.js.' : problem)
  form.querySelector('button').disabled = secret || !CLOUD.key
}

// the sign-in ran out during a save: ask again on top of the open window, then the save goes on
const again = $('#again')
let resume
const signInAgain = () => new Promise((ok, no) => {
  again.innerHTML = `<header><h2>Sign in again to save</h2><button type="button" id="notnow">Cancel</button></header><div class="body one">${signInForm}</div>`
  resume = ok
  $('#notnow').onclick = () => again.close()
  again.onclose = () => no(Error('Not saved, because you are signed out. Press Save to try again.'))
  again.showModal()
})

addEventListener('submit', async e => {
  e.preventDefault()
  const form = e.target
  if (form.id === 'photo') return run(form, () => savePhoto(form), () => { const { fresh } = shot; closeWindow(); draw(); if (fresh) $('main').lastElementChild.scrollIntoView() })
  if (form.id === 'project') return run(form, () => saveProject(form), () => { closeWindow(); draw() })
  const { email, password } = form.elements, button = form.querySelector('button')
  button.disabled = true
  refuse(form, '')
  try {
    await signIn(email.value.trim(), password.value)
    if (again.open) { resume(); again.close() }
    else { await load(); frame() }
  } catch (x) { refuse(form, x.message) }
  button.disabled = false
})
addEventListener('click', e => {
  const b = e.target.closest('[data-act]')
  if (b && !busy) ACTIONS[b.dataset.act](b.dataset)
})
addEventListener('input', e => {
  const form = e.target.form
  if (form?.id !== 'photo' && form?.id !== 'project') return
  form.dataset.touched = 1
  if (e.target.name === 'name' && $('#hint')) {
    $('#hint').innerHTML = hint(e.target.value)
    $('#tile').hidden = !e.target.value.trim()
    $('#tile span').textContent = `Show on the ${titleOf(listWith(p => same(p[0], e.target.value)) ?? 'projects')} page`
  }
  if (e.target.name === 'home') {
    const col = +e.target.value, list = S().home[col] ?? [], at = list.indexOf(shot.id)
    $('#place').hidden = col < 0
    form.elements.spot.value = at < 0 ? list.length + 1 : at + 1
  }
})
addEventListener('change', async e => {
  const el = e.target
  if ('show' in el.dataset) el.form.elements.password.type = el.checked ? 'text' : 'password'
  if (el.id === 'studio') {
    studio = el.value
    say('')
    draw()
    scrollTo(0, 0)
  }
  if (el.name === 'image' && el.files[0]) {
    const fail = el.form.querySelector('.fail')
    fail.hidden = true
    $('#choose').textContent = 'Preparing image…'
    try {
      const about = shot, made = await prepare(el.files[0])
      if (about !== shot || !$('#preview')) return
      shot.made = made
      $('#preview').src = URL.createObjectURL(made.small.blob)
      $('#preview').hidden = false
      $('#blank')?.remove()
    } catch (x) { fail.textContent = x.message; fail.hidden = false; el.value = '' }
    $('#choose').textContent = shot.made || shot.id !== undefined ? 'Replace image' : 'Choose image'
  }
})
// Escape closes a window only when nothing typed would be lost
box.addEventListener('cancel', e => { e.preventDefault(); if (!busy) ACTIONS.close() })
addEventListener('beforeunload', e => { if (busy || document.querySelector('form[data-touched]')) e.preventDefault() })

welcome()
if (session && CLOUD.key) load().then(frame).catch(e => welcome(e.message === ENDED ? '' : e.message))
