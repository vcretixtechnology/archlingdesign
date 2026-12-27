// Every page of both studios with its own address. app.js (links and tab titles), worker.js (what Google reads) and
// sitemap.xml all use this one list, so a project added or renamed in the admin panel gets its page by itself.
{
  const WEB = 'https://archlings.in'
  const START = { archlings: '', eniyan: '/eniyan' }

  // What Google shows, in the words customers type into it (from Google's own search suggestions for India, December 2026):
  // [title, description, more searches]. {phone} and {team} are filled in from content.js.
  const SEARCH = {
    archlings: {
      home: ['Home Interior Designers in Chennai',
        'Interior designers in Medavakkam, Chennai, led by architects. Living room, bedroom and dental clinic interior design, TV units and house front design.',
        ['interior designers in Chennai', 'interior designers in Medavakkam', 'interior designers near me', 'architects in Medavakkam', 'home interior design', 'living room interior design', 'living room TV unit design', 'bedroom interior design', 'kitchen interior design', 'clinic interior designers in Chennai', 'dental clinic interior design', 'house front design']],
      projects: ['Home & Clinic Interior Design',
        'Home interior design and clinic interior design by our designers in Medavakkam, Chennai: living rooms, TV units, dining, bedrooms and a dental clinic.',
        ['home interior design ideas', 'home interior design Chennai', 'clinic interior design', 'living room interior design', 'bedroom interior design']],
      sketches: ['House Design Drawings & Sketches',
        'House front design drawings, kitchen and bedroom interior design ideas, garden and gate design and a resort design plan, by a studio in Chennai.',
        ['house front design', 'house front elevation design', 'interior design sketch', 'kitchen interior design ideas', 'gate design for home']],
      about: ['Our Architects & Interior Designers',
        'Meet {team}, the architects and interior designers of Archlings Design Studio in Medavakkam, Chennai.',
        ['architects in Medavakkam', 'interior designers in Medavakkam', 'interior designers in Chennai']],
      contact: ['Contact Interior Designers in Medavakkam',
        'Contact number of our interior designers in Medavakkam, Chennai: call or WhatsApp {phone}. Send an enquiry for your home or clinic interior.',
        ['interior designers in Chennai contact number', 'interior designers near Medavakkam', 'interior designers near me']]
    },
    eniyan: {
      home: ['Residential Architects in Chennai',
        'Architects in Medavakkam, Chennai, for house design: house front elevation design, terracotta jali, exposed brick, old house renovation and clinic fronts.',
        ['architects in Chennai', 'architects in Medavakkam', 'architects near me', 'architects in Chennai for residential', 'house architects in Chennai', 'house design', 'modern house design', 'house front elevation design', 'terracotta jali design', 'exposed brick house', 'old house renovation', 'architecture and interior design']],
      projects: ['House Design & Elevation Projects',
        'House front elevation design, terracotta jali walls, exposed brick and old house renovation by Eniyan Architects in Medavakkam, Chennai.',
        ['house front elevation design', 'house elevation design Chennai', 'modern house design', 'house design photos']],
      about: ['Our Architects in Medavakkam, Chennai',
        'Meet {team}, the team of Eniyan Architects, residential architects in Medavakkam, Chennai.',
        ['architects in Medavakkam', 'residential architects in Chennai', 'house architects in Chennai']],
      contact: ['Contact Architects in Medavakkam',
        'Contact number of our architects in Medavakkam, Chennai: call or WhatsApp {phone}. Send an enquiry for your house design or building.',
        ['architects in Chennai', 'architects near me', 'architects near me for house plans']]
    },
    // projects, by the number of a photo in them, so this stays right when a project is renamed in the panel
    1: ['Living Room Interior Design with TV Unit',
      'Living room interior design with a carved wood TV unit wall, a built-in window seat, wood wall shelves and cove lighting, by designers in Chennai.',
      ['living room interior design ideas', 'living room interior design wooden', 'living room TV unit design', 'window seat design for living room']],
    37: ['Dental Clinic Interior Design in Chennai',
      'Dental clinic interior design in Manapakkam, Chennai: waiting area, reception, consultation room and treatment room. See photos of Dove Dental Clinic.',
      ['dental clinic interior design photos', 'dental clinic interior designer in Chennai', 'clinic interior design ideas', 'clinic interior designers in Chennai']],
    92: ['Colourful Living Room & TV Unit Design',
      'Colourful living room interior design: a bright yellow TV wall, navy sofas, wood shelves and a slatted wood screen. Home interior design ideas from Chennai.',
      ['colourful living room ideas', 'modern living room interior design', 'living room TV unit design', 'living room interior design colour combination']],
    65: ['Dining Room & Bedroom Interior Design',
      'Home interior design photos: a herringbone wood main door, dining room with wood table and bench, living room sofa and bedroom. By designers in Chennai.',
      ['home interior design photos', 'main door design for home', 'dining room interior design', 'bedroom interior design']],
    64: ['Warli Art Wall Painting Design',
      'Warli art wall painting design for a home: a family story in white Warli figures on a terracotta base, drawn by an architect and painted on site.',
      ['wall painting Warli art', 'Warli wall painting design', 'Warli wall painting ideas', 'wall painting design for home']],
    6: ['Resort Design Plan in Yercaud',
      'Resort design plan in Yercaud: two site plan options for home stays around ponds and an infinity pool, by an architecture and interior studio in Chennai.',
      ['resort design plan', 'resort design ideas in India', 'resort design ideas in hills', 'resort architects']],
    12: ['House Front Elevation Design',
      'House front elevation design in two options: a white frame, vertical timber slats and planters on the balconies. Drawn by architects in Chennai.',
      ['house front elevation design', 'house front design', 'modern house front design', 'house elevation design']],
    14: ['Kitchen & Bedroom Interior Design Ideas',
      'Interior design ideas for a full home: kitchen, master bedroom, kids bedroom, study room, dining and a living room with TV and pooja walls.',
      ['kitchen interior design ideas', 'bedroom interior design with wardrobe', 'home interior design ideas', 'study room interior design', 'pooja wall design']],
    28: ['Sparrow Bird House Design',
      'Sparrow bird house design in two shapes: a jharokha for a balcony or entrance porch, and a bamboo bird house with a leaf roof. With detail drawings.',
      ['sparrow bird house design', 'bird house drawing', 'bird house for balcony']],
    33: ['House Front Design Drawings',
      'House front design drawings in stone, timber and brick: modern house front ideas with balconies, round windows and planters, by architects in Chennai.',
      ['house front design', 'modern house design front', 'house elevation design', 'brick house design drawing']],
    42: ['Garden & Gate Design for Home',
      'Garden design for home with a curved path and seating beside the verandah, and an 8 foot wide wooden entrance gate design between two pillars.',
      ['garden design for home', 'garden design for home front', 'gate design for home', 'wooden gate design']],
    45: ['Landscape Drawings from Above',
      'Landscape drawings seen from above: fields, roads and a river, and a courtyard with trees. Illustrations by Archlings Design Studio, Chennai.',
      ['landscape drawing', 'landscape design drawing']],
    8: ['House Front Design with Terracotta Jali',
      'House front design with a full-height terracotta jali screen, a white frame and blue balcony railings. Front elevation by architects in Chennai.',
      ['terracotta jali design for front elevation', 'jali design for elevation', 'house front elevation design', 'jali design for balcony']],
    72: ['Terracotta Jali Wall Design for Home',
      'Terracotta jali wall design for a house entrance porch. It lets in air and soft light and keeps the porch private. See it by day and at night.',
      ['terracotta jali design', 'terracotta jali Chennai', 'jali wall design', 'jali design for exterior']],
    79: ['Exposed Brick House Elevation Design',
      'Exposed brick house elevation design: a curved brick wall on the upper floor, thin roof overhangs and a rounded terrace railing. By architects in Chennai.',
      ['exposed brick house design', 'brick house design in India', 'exposed brick house elevation', 'modern house design']],
    16: ['Modern House Front Elevation Design',
      'Modern house front elevation design: white walls with cut-out patterns over a stone and green ground floor, with a glass balcony. By architects in Chennai.',
      ['modern house front design', 'house front elevation design', 'house elevation design Chennai', 'contemporary house design']],
    10: ['Old Traditional House Renovation',
      'Old house renovation of a pre-independence family house, revitalised in 2022: a two-tier tiled roof, carved roof edge and curved wood slats on the front.',
      ['old house renovation', 'traditional house renovation', 'traditional house design', 'old house renovation ideas']],
    34: ['Dental Clinic Front Design in Chennai',
      'Dental clinic front design in Manapakkam, Chennai: a black signboard across the full width, a clear glass front and steps, easy to spot from the street.',
      ['dental clinic front design', 'clinic front design', 'dental clinic front glass design', 'clinic exterior design']]
  }

  // "Ashok’s Residence" becomes ashoks-residence
  const slug = name => name.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’‘]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'project'
  const cut = (text, most) => text.length <= most ? text : text.slice(0, most - 1).replace(/[\s,.;:]+\S*$/, '') + '…'
  const names = list => list.join(', ').replace(/, ([^,]*)$/, ' and $1')

  // [{ path, view, title, text, words, project }]: project counts through the projects and then the sketches, only on their own pages
  function pagesOf({ STUDIOS, PEOPLE, INFO }, key) {
    const s = STUDIOS[key], base = START[key]
    const fill = text => text.replace('{phone}', s.phone).replace('{team}', names(['sreedevi', 'eniyan', 'nivetha'].map(p => PEOPLE[p].name)))
    const about = ([title, text, words]) => ({ title: `${title} | ${s.name}`, text: fill(text), words: [title.replace(' & ', ' and ').replace(',', ''), ...words.filter(w => w.toLowerCase() !== title.toLowerCase())] })
    const pages = ['home', 'projects', s.sketches?.length && 'sketches', 'about', 'contact'].filter(Boolean)
      .map(view => ({ view, path: view === 'home' ? base || '/' : `${base}/${view}`, ...about(SEARCH[key][view]) }))
    const used = new Set()
    let project = 0
    for (const view of ['projects', 'sketches']) for (const [name, type, ids, more] of s[view] ?? []) {
      let path = `${base}/${view}/${slug(name)}`
      for (let n = 2; used.has(path); n++) path = `${base}/${view}/${slug(name)}-${n}`
      used.add(path)
      const what = [name, type].filter(Boolean).join(', '), known = ids.map(id => SEARCH[id]).find(Boolean)
      pages.push({
        view, path, project: project++, name, ids,
        ...known ? about(known) : { // a project added in the panel: its own name, type and first description
          title: `${what.length + s.name.length < 62 ? what : name} | ${s.name}`,
          text: cut(`${what}${more?.Location ? ' in ' + more.Location : ''}, by ${s.name}. ${INFO[ids[0]]?.[1] ?? ''}`.trim(), 160),
          words: [name, type].filter(Boolean)
        }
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
