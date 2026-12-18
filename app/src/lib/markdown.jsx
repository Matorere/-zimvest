import { useMemo } from 'react'

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function inline(s) {
  let out = escapeHtml(s)
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
  return out
}

// Minimal markdown -> HTML: headings, tables, lists, blockquotes, hr, paragraphs.
export function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const html = []
  let i = 0
  let inList = null // 'ul' | 'ol'
  const closeList = () => { if (inList) { html.push(`</${inList}>`); inList = null } }

  while (i < lines.length) {
    const line = lines[i]

    // table block
    if (line.trim().startsWith('|') && lines[i + 1] && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
      closeList()
      const rows = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i].trim())
        i++
      }
      const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim())
      const head = cells(rows[0])
      const body = rows.slice(2).map(cells)
      html.push('<table><thead><tr>' + head.map(c => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>' +
        body.map(r => '<tr>' + r.map(c => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>')
      continue
    }

    const h = line.match(/^(#{1,4})\s+(.*)/)
    if (h) { closeList(); html.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`); i++; continue }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { closeList(); html.push('<hr/>'); i++; continue }

    if (/^>\s?/.test(line)) {
      closeList()
      const quote = []
      while (i < lines.length && /^>\s?/.test(lines[i])) { quote.push(lines[i].replace(/^>\s?/, '')); i++ }
      html.push(`<blockquote>${renderMarkdown(quote.join('\n'))}</blockquote>`)
      continue
    }

    const ul = line.match(/^\s*[-*]\s+(.*)/)
    const ol = line.match(/^\s*\d+[.)]\s+(.*)/)
    if (ul || ol) {
      const tag = ul ? 'ul' : 'ol'
      if (inList !== tag) { closeList(); html.push(`<${tag}>`); inList = tag }
      html.push(`<li>${inline((ul || ol)[1])}</li>`)
      i++; continue
    }

    if (line.trim() === '') { closeList(); i++; continue }

    // paragraph: gather until blank or block start
    closeList()
    const para = []
    while (i < lines.length && lines[i].trim() !== '' &&
      !/^(#{1,4}\s|>|\s*[-*]\s|\s*\d+[.)]\s|\s*\||-{3,})/.test(lines[i])) {
      para.push(lines[i]); i++
    }
    if (para.length) html.push(`<p>${inline(para.join(' '))}</p>`)
  }
  closeList()
  return html.join('\n')
}

export function Markdown({ text }) {
  const html = useMemo(() => renderMarkdown(text), [text])
  return <div className="md" dangerouslySetInnerHTML={{ __html: html }} />
}
