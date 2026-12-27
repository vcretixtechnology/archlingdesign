// Every page of both studios with its own address. app.js (links and tab titles), worker.js (what Google reads) and
// sitemap.xml all use this one list, so a project added or renamed in the admin panel gets its page by itself.
{
  const WEB = 'https://archlings.in'
  const START = {
    archlings: ['', 'Archlings Design Studio | Interior Designers in Chennai'],
    eniyan: ['/eniyan', 'Eniyan Architects | Architects in Chennai']
  }

  // "Ashok’s Residence" becomes ashoks-residence
  const slug = name => name.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’‘]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'project'
  const cut = (text, most) => text.length <= most ? text : text.slice(0, most - 1).replace(/[\s,.;:]+\S*$/, '') + '…'
  const names = list => list.join(', ').replace(/, ([^,]*)$/, ' and $1')

  // [{ path, view, title, text, project }]: project counts through the projects and then the sketches, only on their own pages
  function pagesOf({ STUDIOS, PEOPLE, INFO }, key) {
    const s = STUDIOS[key], [base, title] = START[key], place = `${s.name} in ${s.location}`
    const pages = [
      { view: 'home', path: base || '/', title },
      { view: 'projects', title: `${s.listTitle}: ${s.field}`, text: `${s.field} projects by ${place}: ${names(s.projects.map(p => p[0]))}.` },
      s.sketches?.length && { view: 'sketches', title: 'Design Sketches', text: `Design sketches by ${place}: ${names(s.sketches.map(p => p[0]))}.` },
      { view: 'about', title: 'Meet the Team', text: `Meet ${names(['sreedevi', 'eniyan', 'nivetha'].map(p => PEOPLE[p].name))}, the team of ${place}.` },
      { view: 'contact', title: 'Contact', text: `Contact ${place}. Phone and WhatsApp ${s.phone}, email ${s.email}. Send us an enquiry online.` }
    ].filter(Boolean)
    for (const p of pages.slice(1)) Object.assign(p, { path: `${base}/${p.view}`, title: `${p.title} | ${s.name}`, text: cut(p.text, 160) })
    const used = new Set()
    let project = 0
    for (const view of ['projects', 'sketches']) for (const [name, type, ids, more] of s[view] ?? []) {
      let path = `${base}/${view}/${slug(name)}`
      for (let n = 2; used.has(path); n++) path = `${base}/${view}/${slug(name)}-${n}`
      used.add(path)
      const what = [name, type].filter(Boolean).join(', ')
      pages.push({
        view, path, project: project++, name, ids,
        title: `${what.length + s.name.length < 62 ? what : name} | ${s.name}`,
        text: cut(`${what}${more?.Location ? ' in ' + more.Location : ''}, by ${s.name}. ${INFO[ids[0]]?.[1] ?? ''}`.trim(), 160)
      })
    }
    return pages
  }

  // content saved before there was a Sketches page has no sketches yet: it gets those of content.js
  function withSketches(data, content = CONTENT) {
    for (const key in content.STUDIOS) {
      const { sketches, sketchTiles } = content.STUDIOS[key], s = data.STUDIOS[key]
      if (!sketches || s.sketches) continue
      Object.assign(s, structuredClone({ sketches, sketchTiles }))
      for (const id of sketches.flatMap(p => p[2])) { data.INFO[id] = content.INFO[id]; data.SIZE[id] = content.SIZE[id] }
    }
    return data
  }

  // the panel edits photos and projects; people, contact details and other words always come from content.js
  function useSaved(content, data) {
    const { PEOPLE, STUDIOS, ...photos } = withSketches(data, content)
    Object.assign(content, photos)
    for (const key in content.STUDIOS) for (const part of ['home', 'tiles', 'projects', 'sketches', 'sketchTiles', 'cover'])
      if (part in STUDIOS[key]) content.STUDIOS[key][part] = STUDIOS[key][part]
  }

  // photo(id) gives the full address of a photo, day is when the photos and projects were last saved
  function sitemapOf(content, photo, day) {
    const x = text => text.replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
    const pages = Object.keys(content.STUDIOS).flatMap(key => pagesOf(content, key).map(p => ({ ...p, home: content.STUDIOS[key].home.flat() })))
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(({ path, view, ids, home }) => `  <url>
    <loc>${x(encodeURI(WEB + path))}</loc>${day && !/about|contact/.test(view) ? `
    <lastmod>${day}</lastmod>` : ''}${(ids ?? (view === 'home' ? home : [])).map(id => `
    <image:image><image:loc>${x(photo(id))}</image:loc></image:image>`).join('')}
  </url>`).join('\n')}
</urlset>
`
  }

  Object.assign(globalThis, { WEB, pagesOf, withSketches, useSaved, sitemapOf })
}
