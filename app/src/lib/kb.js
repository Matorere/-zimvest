const BASE = `${import.meta.env.BASE_URL}kb/`

export async function fetchKbIndex() {
  const res = await fetch(`${BASE}index.json`)
  if (!res.ok) throw new Error('KB index not found')
  return res.json()
}

export async function fetchKbFile(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`Could not load ${path}`)
  return res.text()
}

export function kbTitle(path) {
  const name = path.split('/').pop().replace(/\.md$/, '').replace(/_/g, ' ')
  return name.replace(/\b\w/g, c => c.toUpperCase())
}

export function kbSection(path) {
  return path.split('/')[0]
}

export async function fetchAllKb() {
  const files = await fetchKbIndex()
  const docs = await Promise.all(files.map(async f => ({ path: f, text: await fetchKbFile(f) })))
  return docs
}
