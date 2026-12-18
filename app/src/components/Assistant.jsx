import { useEffect, useRef, useState } from 'react'
import { getKbDocs } from '../lib/markets'
import { searchKb } from '../lib/search'
import { kbTitle, kbSection } from '../lib/kb'

const SUGGESTIONS = [
  'SEZ tax incentives',
  'USD/ZiG exchange rate',
  'land tenure rules',
  'repatriate dividends',
  'lithium mining risks',
]

export function Assistant({ navigate }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello — I can search the Zimvest knowledge base for regulations, market data, sectors and opportunities. What would you like to know?' },
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, open])

  const ask = async (q) => {
    const query = (q ?? input).trim()
    if (!query || busy) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text: query }])
    setBusy(true)
    const docs = await getKbDocs()
    const results = searchKb(docs, query, 3)
    setBusy(false)
    if (!results.length) {
      setMessages(m => [...m, { role: 'assistant', text: 'I could not find anything on that in the knowledge base. Try rephrasing, or browse the Sectors and Regulations sections.' }])
      return
    }
    const answer = results.map(r =>
      `**${kbTitle(r.path)}** — ${r.hits[0] || ''}`
    ).join('\n\n')
    setMessages(m => [...m, { role: 'assistant', text: answer, refs: results.map(r => r.path) }])
  }

  return (
    <>
      {!open && (
        <button className="assistant-fab" onClick={() => setOpen(true)} aria-label="Open assistant">
          <span className="fab-dot" /> Ask Zimvest
        </button>
      )}
      {open && (
        <div className="assistant-panel card">
          <div className="assistant-head">
            <div>
              <strong>Zimvest Assistant</strong>
              <span className="muted small">Knowledge-base search</span>
            </div>
            <button className="ghost" onClick={() => setOpen(false)}>Close</button>
          </div>
          <div className="assistant-body">
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                <div className="msg-text" dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }} />
                {m.refs && (
                  <div className="msg-refs">
                    {m.refs.map(r => (
                      <button key={r} className="ref" onClick={() => navigate(kbSection(r) === 'opportunities' ? 'opportunities' : kbSection(r))}>
                        {kbTitle(r)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="msg assistant"><div className="msg-text muted">Searching…</div></div>}
            <div ref={endRef} />
          </div>
          {messages.length <= 1 && (
            <div className="assistant-suggest">
              {SUGGESTIONS.map(s => <button key={s} className="chip" onClick={() => ask(s)}>{s}</button>)}
            </div>
          )}
          <form className="assistant-input" onSubmit={e => { e.preventDefault(); ask() }}>
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about regulations, markets, opportunities…" />
            <button type="submit" className="primary" disabled={busy}>Send</button>
          </form>
          <p className="muted small assistant-note">
            Answers are excerpts from the knowledge base with sources — verify before relying on them.
          </p>
        </div>
      )}
    </>
  )
}
