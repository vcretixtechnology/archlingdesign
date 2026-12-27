// Connects the site to Supabase. The key here must be the PUBLISHABLE (or "anon") key: it is made to be public.
// Never put the secret or service_role key in this file, because every visitor can read it.
const CLOUD = {
  url: 'https://wlaggruulofpmxdejqdf.supabase.co',
  key: 'sb_publishable_0pxmck3O1zWTFHt__ygNVQ_t1WqMWNO'
}

// photos uploaded in the admin panel are in Supabase, the first ones are in /images
const photoUrl = path => path.startsWith('cloud/') ? `${CLOUD.url}/storage/v1/object/public/site-photos/${path.slice(6)}` : path
const photoPath = (id, small) => `${id >= CONTENT.cloudFrom ? 'cloud/' : 'images/'}${small ? 'thumb/' : ''}${id}.jpg`
const photoOf = (id, small) => photoUrl(photoPath(id, small))

// Before a public page is drawn, bring content.js up to date with what was last saved in the admin panel
// (if it has the same layout as content.js). The first visit waits for Supabase, at most 4 seconds.
// After that the browser remembers the content, so pages open at once; when something new was saved,
// it is remembered and the page is loaded again.
const PAGE = document.currentScript.dataset.then
if (PAGE) {
  const NAME = 'site-content', layout = CONTENT.layout
  const draw = () => document.body.append(Object.assign(document.createElement('script'), { src: PAGE }))
  let kept
  try { kept = JSON.parse(localStorage.getItem(NAME)) } catch {}
  if (kept?.layout !== layout) kept = null
  const use = data => { if (data) useSaved(CONTENT, data) }
  if (kept) { use(kept.data); draw() }
  fetch(`${CLOUD.url}/rest/v1/site_content?select=version,data`, { headers: { apikey: CLOUD.key }, signal: AbortSignal.timeout(4000) })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(([row]) => {
      const now = { layout, version: row?.version, data: row?.data.layout === layout ? row.data : null }
      if (!kept) use(now.data)
      if (kept && kept.version === now.version) return
      localStorage.setItem(NAME, JSON.stringify(now))
      if (kept) location.reload()
    })
    .catch(() => {})
    .then(() => { if (!kept) draw() })
}
