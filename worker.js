// Runs at Cloudflare. The files of the site are sent as they are; this answers only for addresses that are no file:
// the sections and projects (/projects, /projects/dove-dental-clinic …) and sitemap.xml. Each page is index.html or
// eniyan.html with its own title, description and picture for Google; app.js then draws it as usual.
import './pages.js'

// the same content as the site shows: content.js, brought up to date with what was last saved in the admin panel
async function load(env) {
  const [words, cloud] = await Promise.all(['content.js', 'cloud.js'].map(async f => (await env.ASSETS.fetch(`${WEB}/${f}`)).text()))
  const content = JSON.parse(words.slice(words.indexOf('{', words.indexOf('const CONTENT'))))
  const [url, key] = [/url: '(.+?)'/, /key: '(.+?)'/].map(find => cloud.match(find)[1])
  let day
  try {
    const answer = await fetch(`${url}/rest/v1/site_content?select=data,updated_at`,
      { headers: { apikey: key }, signal: AbortSignal.timeout(3000), cf: { cacheTtl: 15, cacheEverything: true } })
    const [row] = await answer.json()
    if (row?.data.layout === content.layout) { useSaved(content, row.data); day = row.updated_at?.slice(0, 10) }
  } catch {} // Supabase does not answer: content.js alone
  const photo = (id, small) => `${id >= content.cloudFrom ? `${url}/storage/v1/object/public/site-photos` : `${WEB}/images`}/${small ? 'thumb/' : ''}${id}.jpg`
  return { content, day, photo }
}

const NAMES = { sketches: 'Sketches', about: 'About', contact: 'Contact' }
const safe = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)

async function draw(env, { content, photo }, key, page, pages) {
  const s = content.STUDIOS[key], address = p => encodeURI(WEB + p.path), here = address(page), first = page.ids?.[0]
  const [wide, high] = content.SIZE[first] ?? [], scale = Math.min(1, 1000 / Math.max(wide, high)) // the small copy, for link previews
  const above = page.ids ? [pages[0], pages.find(p => p.view === page.view), page] : [pages[0], page]
  const facts = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: above.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: i ? p.name ?? NAMES[p.view] ?? s.listTitle : s.name, item: address(p) }))
      },
      ...page.ids ? [{
        '@type': 'CreativeWork', name: page.name, description: page.text, keywords: page.words.join(', '), url: here,
        image: page.ids.map(id => ({ '@type': 'ImageObject', contentUrl: photo(id), name: content.INFO[id][0], description: content.INFO[id][1] })),
        creator: { '@type': 'HomeAndConstructionBusiness', '@id': address(pages[0]) + '#studio', name: s.name, url: address(pages[0]) }
      }] : []
    ]
  }
  // the same words and links for readers without JavaScript
  const plain = `<noscript><h1>${safe(page.title)}</h1><p>${safe(page.text)}</p>
    ${(page.ids ?? []).map(id => `<h2>${safe(content.INFO[id][0])}</h2><p>${safe(content.INFO[id][1])}</p><img src="${safe(photo(id))}" alt="${safe(`${page.name}, ${content.INFO[id][0]}`)}" width="600">`).join('')}
    <ul>${pages.map(p => `<li><a href="${safe(encodeURI(p.path))}">${safe(p.name ? `${p.name}: ${p.title.split(' | ')[0]}` : p.title.split(' | ')[0])}</a></li>`).join('')}</ul></noscript>`

  const put = (name, value) => ({ element: e => { e.setAttribute(name, String(value)) } })
  const shell = await env.ASSETS.fetch(WEB + pages[0].path)
  const html = new HTMLRewriter()
    .on('head', { element: e => { e.prepend('<base href="/">', { html: true }) } })
    .on('title', { element: e => { e.setInnerContent(page.title) } })
    .on('meta[name="description"], meta[property="og:description"]', put('content', page.text))
    .on('meta[name="keywords"]', put('content', [...page.words, `${s.field} Chennai`, s.name].join(', ')))
    .on('meta[property="og:title"]', put('content', page.title))
    .on('meta[property="og:url"]', put('content', here))
    .on('link[rel="canonical"]', put('href', here))
    .on('script[type="application/ld+json"]', { element: e => { e.setInnerContent(JSON.stringify(facts).replace(/</g, '\\u003c'), { html: true }) } })
    .on('main', { element: e => { e.setInnerContent(plain, { html: true }) } })
  if (page.ids) html
    .on('meta[property="og:image"]', put('content', photo(first, true)))
    .on('meta[property="og:image:width"]', put('content', Math.round(wide * scale)))
    .on('meta[property="og:image:height"]', put('content', Math.round(high * scale)))
    .on('meta[property="og:image:alt"]', put('content', `${page.name}, ${content.INFO[first][0]}`))
  return html.transform(new Response(shell.body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' } }))
}

const missing = () => new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>Page not found</title><p>This page does not exist. <a href="/">Go to Archlings Design Studio</a></p>',
  { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } })

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname === '/sitemap.xml') {
      try {
        const { content, photo, day } = await load(env)
        return new Response(sitemapOf(content, id => photo(id), day), { headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=0, must-revalidate' } })
      } catch { return env.ASSETS.fetch(request) } // the copy in the repo
    }
    let path
    try { path = decodeURI(url.pathname) } catch { return missing() }
    if (path.includes('.')) return missing() // a file that is not there
    if (path.endsWith('/')) return Response.redirect(url.origin + (url.pathname.replace(/\/+$/, '') || '/') + url.search, 301)
    const site = await load(env)
    for (const key in site.content.STUDIOS) {
      const pages = pagesOf(site.content, key), page = pages.find(p => p.path === path)
      if (page) return draw(env, site, key, page, pages)
      // a project that was renamed or deleted: show the list it was in
      const list = pages.find(p => !p.ids && p.view !== 'home' && path.startsWith(p.path + '/') && /projects|sketches/.test(p.view))
      if (list) return Response.redirect(url.origin + list.path, 302)
    }
    return missing()
  }
}
