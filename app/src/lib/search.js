const STOP = new Set(('the a an and or of to in for on with is are was were be been it its as at by from that this these those you your we our i ' +
  'what which who how when where why can could should would do does did have has had not no yes if then than so such into about over under between').split(' '))

function tokenize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w))
}

export function searchKb(docs, query, limit = 6) {
  const q = tokenize(query)
  if (!q.length) return []
  return docs
    .map(d => {
      const titleBoost = tokenize(d.path).join(' ')
      const text = d.text.toLowerCase()
      let score = 0
      const hits = []
      for (const t of q) {
        if (titleBoost.includes(t)) score += 3
        const idx = text.indexOf(t)
        if (idx >= 0) {
          score += 1 + Math.min(3, text.split(t).length - 1)
          const start = Math.max(0, idx - 80)
          hits.push(`…${d.text.slice(start, idx + t.length + 160).replace(/\s+/g, ' ').trim()}…`)
        }
      }
      return { path: d.path, score, hits: hits.slice(0, 3) }
    })
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
