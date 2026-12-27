// Text, photo lists and contact details are edited in admin.html (see cloud.js and content.js)
// home:     the photos that take turns in each home frame: a wide and a square one for Archlings, three columns for Eniyan.
//           A photo that is in no project, such as a drawing, shows only there
// tiles:    the Projects page: [photo, left, top, width, height] on a sheet 1280 wide
// projects: [name, type, photos, facts], counted from 0
// sketches: the same for the Sketches page, with sketchTiles for its photo wall. A studio without them has no such page
// INFO:     photo number: [title, description, [details], 'photo', '3d' or 'drawing']
// SIZE:     width and height of each photo, so the layout does not jump while loading

// typed text is made safe once here, because the pages below are built as HTML
const safe = v => typeof v === 'string' ? v.replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
  : Array.isArray(v) ? v.map(safe)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, safe(x)])) : v
const { PEOPLE, STUDIOS, SIZE, INFO } = safe(CONTENT)

const key = document.body.className
const S = STUDIOS[key]
const RAW = CONTENT.STUDIOS[key] // the same, for places that take plain text
const $ = s => document.querySelector(s)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const phone = matchMedia('(max-width:720px)') // phones get their own layout
let timer

const img = (id, alt, full, cls = '') =>
  `<img class="${cls}" src="${photoOf(id, !full)}" width="${SIZE[id][0]}" height="${SIZE[id][1]}" alt="${alt}" loading="lazy">`
const KIND = { photo: 'Site photo', '3d': '3D design view', drawing: 'Design drawing' }
const SKETCHES = S.sketches ?? []
const all = s => [...s.projects, ...s.sketches ?? []] // projects are counted on into the sketches
const projectOf = id => all(S).findIndex(p => p[2].includes(id)) // -1: shown only on the home page
const pageOf = i => i < S.projects.length ? 'projects' : 'sketches'
const TITLE = { projects: S.listTitle, sketches: 'Sketches' }
// Each section and project has its own address (see pages.js). Opened as a file, index.html, there is no server
// to answer for them, so there they stay behind a #
const PAGES = pagesOf(CONTENT, key), real = location.protocol !== 'file:' && !location.pathname.endsWith('.html')
// photos and other files are always looked for from the top of the site, also on /projects/… (worker.js does the same)
if (real && !$('base')) document.head.prepend(Object.assign(document.createElement('base'), { href: '/' }))
const to = view => real ? PAGES.find(p => p.view === view).path : '#' + view
const toProject = i => real ? PAGES.find(p => p.project === i).path : '#project-' + i
const toPhoto = id => (!real ? '' : projectOf(id) < 0 ? to('home') : toProject(projectOf(id))) + '#photo-' + id
const nameOf = (id, s = S, info = INFO) => all(s)[projectOf(id)]?.[0] ?? info[id][0]
// drawings are shown whole in their frame, unless they fill it anyway
const whole = id => INFO[id][3] === 'drawing' && Math.abs(Math.log(SIZE[id][0] / SIZE[id][1])) > .1 ? 'whole' : ''

// icons for the phone tab bar
const ICON = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  projects: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
  sketches: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',
  about: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6',
  contact: 'M3 6h18v12H3zM3 7l9 7 9-7'
}

// Instagram and WhatsApp, at the bottom left of every page
const SOCIAL = {
  Instagram: ['https://www.instagram.com/' + S.instagram + '/', 'M7 0h10a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7zm0 2.2A4.8 4.8 0 0 0 2.2 7v10A4.8 4.8 0 0 0 7 21.8h10a4.8 4.8 0 0 0 4.8-4.8V7A4.8 4.8 0 0 0 17 2.2zM12 5.8a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4zm0 2.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm6.4-3.9a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z'],
  WhatsApp: ['https://wa.me/' + S.phone.replace(/\D/g, ''), 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z']
}
const social = () => `<div class="social">${Object.entries(SOCIAL).map(([name, [href, path]]) =>
  `<a href="${href}" target="_blank" rel="noopener" aria-label="${S.name} on ${name}" title="${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${path}"/></svg></a>`).join('')}</div>`

// Archlings background: layers of white board with wavy cut edges and shadows between them, moving slowly.
// field() is a hilly landscape; every step up in it is one layer, so the edges run like the lines on a map.
const WAVES = `precision highp float;
uniform vec2 size; uniform float time, unit;
float field(vec2 p) {
  return 3.3 * (p.y * .55 - p.x * .35 + .75 * sin(p.x * 1.15 + p.y * .35 + time)
    + .42 * sin(p.y * 1.25 - p.x * .75 - time * .7) + .12 * sin(p.x * 2.6 + p.y * 1.1));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / unit;
  float e = 1. / unit, layer = field(p), t = fract(layer), px = unit / 330.;
  vec2 slope = vec2(field(p + vec2(e, 0)), field(p + vec2(0, e))) - layer;
  float steep = max(length(slope), 1e-4);
  float light = .5 + .5 * dot(slope / steep, vec2(.566, .824)); // 1 where the edge faces the light
  float low = t / steep / px, high = (1. - t) / steep / px; // how far the lower and the upper edge are
  float rim = min(mix(9., 21., light), .38 / steep / px); // width of the cut edge
  float shadow = .2 * exp(-high / 26.) * mix(1., .55, light) + .08 * exp(-high / 90.);
  float face = .885 - .03 * sin(p.x * .8 + p.y * .6) - shadow;
  float c = mix(mix(.93, 1., light), face + .04 * exp((rim - low) / 30.), smoothstep(-.8, .8, (low - rim) * px));
  c = mix(face - .16 * mix(1., .55, light), c, smoothstep(0., 1.4, low * px)); // thin shadow line under each edge
  float side = abs(gl_FragCoord.x / size.x * 2. - 1.);
  c = mix(1., c, mix(.42, 1., smoothstep(.35, .95, side))); // paler in the middle, full strength at both sides
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; // no visible steps between shades
  gl_FragColor = vec4(vec3(c) + grain / 160., 1);
}`
function waves() {
  const canvas = Object.assign(document.createElement('canvas'), { className: 'waves', ariaHidden: 'true' })
  document.body.prepend(canvas)
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return // the plain shades in style.css stay
  const program = gl.createProgram()
  for (const [type, code] of [[gl.VERTEX_SHADER, 'attribute vec2 at; void main() { gl_Position = vec4(at, 0, 1); }'], [gl.FRAGMENT_SHADER, WAVES]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, 'at')
  gl.linkProgram(program)
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const [size, time, unit] = ['size', 'time', 'unit'].map(n => gl.getUniformLocation(program, n))
  const still = matchMedia('(prefers-reduced-motion:reduce)')
  let last = -99
  const draw = now => {
    requestAnimationFrame(draw)
    // sharp edges on fine screens, but never more than 2.5 million dots to draw
    const wide = canvas.clientWidth, high = canvas.clientHeight, sharp = Math.min(devicePixelRatio, 2, Math.sqrt(2.5e6 / (wide * high || 1)))
    const w = Math.round(wide * sharp), h = Math.round(high * sharp), resized = canvas.width !== w || canvas.height !== h
    if (!resized && (still.matches || now - last < 32)) return // about 30 pictures a second are enough
    if (resized) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
    last = now
    gl.uniform2f(size, w, h)
    gl.uniform1f(unit, (wide < 720 ? 215 : 330) * sharp)
    gl.uniform1f(time, still.matches ? 0 : now / 11000)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  draw(0)
}

function chrome() {
  if (key === 'archlings') waves()
  else document.body.insertAdjacentHTML('afterbegin', '<span class="flow" aria-hidden="true"><i></i><b><s><i></i></s></b></span>')
  const link = (label, view) => `<a href="${to(view)}" data-view="${view}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[view]}"/></svg>${label}</a>`
  $('header').innerHTML = `
    <a class="logo" href="${to('home')}"><img src="images/${key}-logo.svg" alt="${S.name}, home"></a>
    <nav>
      ${link('Home', 'home')}
      ${link(S.listTitle.replace(/^\w+ /, '<span class="wide">$&</span>'), 'projects')}
      ${SKETCHES.length ? link(TITLE.sketches, 'sketches') : ''}
      ${link('About', 'about')}
      ${link('Contact', 'contact')}
    </nav>`
  const others = key === 'eniyan' ? 'archlings' : 'eniyan', other = STUDIOS[others]
  $('footer').innerHTML = `
    ${social()}
    <p>© ${new Date().getFullYear()} ${S.name}</p>
    <a class="partner" href="${real ? pagesOf(CONTENT, others)[0].path : other.page}">
      <img src="${photoOf(other.cover, true)}" alt="" width="94" height="64">
      <span><small>${other.field}</small>${other.name}</span><b aria-hidden="true">↗</b>
    </a>`
}

function home() {
  const slot = (list, i) => {
    const id = list[0], title = nameOf(id)
    return `<a class="slot" data-slot="${i}" href="${toPhoto(id)}">
      <span class="pic">${img(id, title, true, whole(id))}</span><span class="name">${title}</span></a>`
  }
  const title = `<h1 class="sr">${S.name}: ${S.field}</h1>`
  if (S.home.length === 2) return `${title}<div class="mosaic pair">${S.home.map(slot).join('')}
    <a class="all" href="${to('projects')}">${S.listTitle}<b aria-hidden="true">→</b></a></div>`
  if (!phone.matches) return `${title}<div class="mosaic">${S.home.map(slot).join('')}</div>`
  // Eniyan on a phone: every home photo in one row to swipe through
  const ids = [...Array(Math.max(...S.home.map(list => list.length))).keys()].flatMap(k => S.home.map(list => list[k])).filter(id => id !== undefined)
  return `${title}<div class="mosaic">${ids.map((id, i) => slot([id], i)).join('')}</div>
    <p class="count" aria-hidden="true"><b>1</b> / ${ids.length}<span>Swipe →</span></p>`
}

// Eniyan: the next photo is laid over the old one brick by brick, from the ground up
function lay(pic, next) {
  const cols = 6, w = pic.clientWidth, h = pic.clientHeight, rows = Math.max(2, Math.round(h / (w / cols)))
  const scale = Math[next.className ? 'min' : 'max'](w / next.naturalWidth, h / next.naturalHeight)
  const bw = next.naturalWidth * scale, bh = next.naturalHeight * scale
  const wall = document.createElement('span')
  wall.className = 'wall'
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const brick = document.createElement('i')
    const x = Math.floor(c * w / cols), y = Math.floor(r * h / rows)
    brick.style.cssText = `left:${x}px;top:${y}px;width:${Math.ceil(w / cols) + 1}px;height:${Math.ceil(h / rows) + 1}px;
      background:url(${next.src}) ${(w - bw) / 2 - x}px ${(h - bh) / 2 - y}px/${bw}px ${bh}px no-repeat #fff;
      animation-delay:${(rows - 1 - r) * 300 / rows + (r % 2 ? c : cols - 1 - c) * 25}ms`
    wall.append(brick)
  }
  pic.append(wall)
}

// change one photo at a time, in turn. The next photo is loaded while the others are on show, so nobody waits for it.
const PACE = 1500
function rotate() {
  if ($('.count')) {
    const row = $('.mosaic')
    row.onscroll = () => {
      const step = row.children[1].offsetLeft - row.children[0].offsetLeft
      const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4
      $('.count b').textContent = end ? row.children.length : Math.round(row.scrollLeft / step) + 1
    }
    return
  }
  if (still) return
  let step = 0
  const load = () => {
    const i = step % S.home.length, list = S.home[i], id = list[(Math.floor(step / S.home.length) + 1) % list.length]
    const { clientWidth: w, clientHeight: h } = $(`[data-slot="${i}"] .pic`), [W, H] = SIZE[id]
    const enough = Math.max(w / W, h / H) * Math.max(W, H) * devicePixelRatio <= 1000 // the small copy is 1000 on its long side
    const pic = new Image()
    if (list.length > 1) pic.src = photoOf(id, enough)
    return { i, id, pic }
  }
  let coming = load()
  timer = setInterval(() => {
    const { i, id, pic: next } = coming
    if (!next.complete) return
    step++
    coming = load()
    if (!next.naturalWidth) return
    const a = $(`[data-slot="${i}"]`), pic = a.querySelector('.pic'), old = pic.querySelector('img')
    const title = nameOf(id, RAW, CONTENT.INFO)
    next.alt = title
    next.className = whole(id)
    a.href = toPhoto(id)
    a.querySelector('.name').textContent = title
    if (key === 'eniyan') {
      lay(pic, next)
      setTimeout(() => { old.replaceWith(next); pic.querySelector('.wall').remove() }, 850)
    } else {
      next.classList.add('rising')
      pic.append(next)
      setTimeout(() => { old.remove(); next.classList.remove('rising') }, 850)
    }
  }, PACE)
}

// the Projects page and the Sketches page
function projects(page) {
  const word = page === 'sketches' ? ['sketch', 'sketches'] : ['photo', 'photos'], tiles = page === 'sketches' ? S.sketchTiles : S.tiles
  if (phone.matches) return `<h1>${TITLE[page]}</h1>${S[page].map(([name, type, ids]) => `
    <section class="shelf"><h2>${name}</h2><p>${type && type + " · "}${ids.length} ${word[+(ids.length > 1)]}</p>
      <div class="strip">${ids.map(id => `<a href="${toPhoto(id)}" style="--r:${(SIZE[id][0] / SIZE[id][1]).toFixed(4)}">
        ${img(id, `${name}, ${INFO[id][0]}`)}<span>${INFO[id][0]}</span></a>`).join('')}</div></section>`).join('')}`
  const height = Math.max(...tiles.map(t => t[2] + t[4]))
  const pc = (n, of) => (n / of * 100).toFixed(3) + '%'
  return `<h1 class="sr">${TITLE[page]}</h1>
    <div class="scatter" style="--ratio:1280/${height}">${tiles.map(([id, x, y, w, h]) => {
      const name = nameOf(id)
      return `
      <a class="card" href="${toPhoto(id)}" style="--x:${pc(x, 1280)};--y:${pc(y, height)};--w:${pc(w, 1280)};--h:${pc(h, height)};">
        ${img(id, `${name}, ${INFO[id][0]}`)}<span>${name}</span></a>`
    }).join('')}
    </div>`
}

// one photo with its information, then the rest of that project
function photo(id) {
  const [title, text, details, kind] = INFO[id]
  const i = projectOf(id), alone = i < 0
  const [name, type, ids, more] = all(S)[i] ?? [KIND[kind], '', S.home.find(list => list.includes(id)).filter(x => projectOf(x) < 0)]
  const page = pageOf(i), first = page === 'sketches' ? S.projects.length : 0, n = S[page].length, at = ids.indexOf(id)
  const facts = alone ? {} : { Project: name, Type: type, ...more, Image: KIND[kind] }
  const step = d => ids[(at + d + ids.length) % ids.length]
  const near = d => first + (i - first + d + n) % n
  return `<p class="crumb"><a href="${to(alone ? 'home' : page)}">← ${alone ? 'Home' : TITLE[page]}</a></p>
    <div class="photo">
      <img class="${kind}" src="${photoOf(id)}" width="${SIZE[id][0]}" height="${SIZE[id][1]}" alt="${name}, ${title}">
      <div class="info">
        <small>${name}</small><h1>${title}</h1>
        ${text && `<p>${text}</p>`}
        ${details.length ? `<ul>${details.map(d => `<li>${d}</li>`).join('')}</ul>` : ''}
        <dl>${Object.entries(facts).filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        ${ids.length > 1 ? `<div class="step"><a id="prev" href="${toPhoto(step(-1))}" aria-label="Previous photo">←</a><span>${at + 1} / ${ids.length}</span><a id="next" href="${toPhoto(step(1))}" aria-label="Next photo">→</a></div>` : ''}
      </div>
    </div>
    ${ids.length > 1 ? `<h2 class="more">More from ${alone ? S.name : name}</h2>
    <div class="gallery">${ids.filter(x => x !== id).map(x =>
      `<a href="${toPhoto(x)}" style="--r:${(SIZE[x][0] / SIZE[x][1]).toFixed(4)}">${img(x, `${name}, ${INFO[x][0]}`)}<span>${INFO[x][0]}</span></a>`).join('')}
    </div>` : ''}
    ${alone ? '' : `<div class="pager">
      <a href="${toProject(near(-1))}">← ${all(S)[near(-1)][0]}</a>
      <a href="${toProject(near(1))}">${all(S)[near(1)][0]} →</a>
    </div>`}`
}

// the studio's team sheet, the same on both sites: the two founders and their words, then Nivetha below.
// It is the whole About page.
const person = id => {
  const p = PEOPLE[id]
  return `<figure><img src="${p.square}" alt="${p.name}" width="860" height="860">
      <figcaption><b>${p.name.replace(/^Ar\. /, '<i>$&</i>')}</b><em>${p.role}</em><span>${STUDIOS.archlings.name}</span></figcaption></figure>`
}
const about = () => `<section class="meet">
    <div class="sheet"><h1>Meet the team</h1>
      <div class="team">${person('sreedevi')}${person('eniyan')}</div>
      <blockquote>“Architecture for us not just about buildings, but about creating experiences.<br>
        Our strength lies in our collective creativity – architecture is never a solo act.”</blockquote></div>
    ${person('nivetha')}
  </section>`

// Contact has the same form for both studios, each with its own words
const mail = () => `<a href="mailto:${S.email}?subject=${encodeURIComponent(RAW.name + ' enquiry')}">${S.email}</a>`
const details = () => {
  const tel = S.phone && `<a href="tel:${S.phone.replace(/\s/g, '')}">${S.phone}</a>`
  return Object.entries({ Architect: PEOPLE[S.architect].name, Phone: tel, Email: mail(), Address: S.address, Location: S.location })
    .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')
}

const form = (question, button) => `<form class="enquiry">
    <label><span>Name *</span><input name="Name" autocomplete="name" required></label>
    <label><span>Phone *</span><input name="Phone" type="tel" autocomplete="tel" required pattern="[0-9+ \\(\\)\\-]{7,20}" title="Use digits, for example +91 98765 43210"></label>
    <label><span>Email *</span><input name="Email" type="email" autocomplete="email" required></label>
    <label><span>Location</span><input name="Location" placeholder="Area or city"></label>
    <label><span>Address</span><textarea name="Address" autocomplete="street-address"></textarea></label>
    <label><span>${question}</span><textarea name="Message"></textarea></label>
    <div class="full send"><button>${button}</button><p role="status">Opens your email app with these details filled in.</p></div>
  </form>`

// There is no server behind this site, so the enquiry is handed to the visitor's own email app
addEventListener('submit', e => {
  e.preventDefault()
  const lines = [...new FormData(e.target)].filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`)
  const subject = `${RAW.name} enquiry from ${e.target.elements.Name.value.trim()}`
  location.href = `mailto:${RAW.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`
  e.target.querySelector('[role=status]').innerHTML = `Your email app should now be open. Press Send there to finish. If it did not open, write to ${mail()}.`
})

const CONTACT = {
  archlings: ["Let's plan your interior", 'Tell us about your home or clinic, and the rooms you want to change.', 'What would you like?', 'Send enquiry'],
  eniyan: ['Build with Eniyan', 'Tell us about your plot or building, and what you want to build.', 'What do you want to build?', 'Send to Eniyan']
}
const contact = ([title, text, question, button]) => `<div class="site">
    <div><h1>${title}</h1><p class="lead">${text}</p>
      ${form(question, button)}</div>
    <dl class="details">${details()}</dl>
  </div>`

// what the address asks for: home, projects, sketches, about, contact, project-3 or photo-43
function asked() {
  if (location.hash.length > 1 || !real) return location.hash.slice(1) || 'home'
  const path = decodeURI(location.pathname), page = PAGES.find(p => p.path === path)
  if (!page) return path.match(/\/(projects|sketches)\//)?.[1] ?? 'home' // renamed or deleted in the panel
  return page.ids ? 'project-' + page.project : page.view
}

function render() {
  clearInterval(timer)
  const route = asked()
  const [, kind, number] = route.match(/^(project|photo)-(\d+)$/) || []
  const id = kind === 'project' ? all(S)[number]?.[2][0] : +number
  const found = projectOf(id) >= 0 || S.home.flat().includes(id)
  let view = 'home', html
  if (found) { view = 'project'; html = photo(id) }
  else if (route === 'projects' || route === 'sketches' && SKETCHES.length) { view = route; html = projects(route) }
  else if (route === 'about') { view = 'about'; html = about() }
  else if (route === 'contact') { view = 'contact'; html = contact(CONTACT[key]) }
  else html = home()
  const main = $('main')
  main.className = view
  document.body.dataset.view = view
  document.title = (found ? PAGES.find(p => p.project === projectOf(id)) : PAGES.find(p => p.view === view))?.title ?? PAGES[0].title
  main.innerHTML = html
  const active = view !== 'project' ? view : projectOf(id) < 0 ? 'home' : pageOf(projectOf(id))
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.view === active))
  scrollTo(0, 0)
  if (view === 'home') rotate()
}

chrome()
render()
// redraw when the window changes between phone and computer size; Contact is left alone so typed text is kept
phone.addEventListener('change', () => { if (/^(home|projects|sketches)$/.test(document.body.dataset.view)) render() })
// links inside this studio change the page without loading it again; Back and Forward work as usual
let shown = location.href
const go = () => { if (location.href !== shown) { shown = location.href; render() } }
addEventListener('hashchange', go)
addEventListener('popstate', go)
addEventListener('click', e => {
  const a = e.target.closest('a')
  if (!real || !a || a.target || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.origin !== location.origin
    || !PAGES.some(p => p.path === decodeURI(a.pathname))) return
  e.preventDefault()
  if (a.href !== location.href) history.pushState(null, '', a.href)
  go()
})
addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') $('#prev')?.click()
  if (e.key === 'ArrowRight') $('#next')?.click()
  if (e.key === 'Escape') $('.crumb a')?.click()
})

// phone: swipe the large photo to move through its project
let from
addEventListener('touchstart', e => { from = e.touches.length === 1 && e.target.closest('.photo>img') ? e.touches[0] : null }, { passive: true })
addEventListener('touchend', e => {
  if (!from) return
  const to = e.changedTouches[0], x = to.clientX - from.clientX, y = to.clientY - from.clientY
  if (Math.abs(x) > 45 && Math.abs(x) > 1.5 * Math.abs(y)) $(x < 0 ? '#next' : '#prev')?.click()
}, { passive: true })
