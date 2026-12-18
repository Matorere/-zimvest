import { useEffect, useState } from 'react'
import { fetchAllKb, kbTitle, kbSection } from '../lib/kb'
import { searchKb } from '../lib/search'

export function AskPage() {
  const [docs, setDocs] = useState(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])

  useEffect(() => { fetchAllKb().then(setDocs).catch(() => setDocs([])) }, [])

  const run = () => {
    if (!docs || !query.trim()) { setResults([]); return }
    setResults(searchKb(docs, query))
  }

  const examples = ['exchange control repatriation dividends', 'SEZ tax incentives', 'ZiG exchange rate', 'land tenure lease', 'lithium mining', 'solar IPP', 'VAT rate', 'ZSE liquidity']

  return (
    <div>
      <h1>Ask Zimvest</h1>
      <div className="card ask-box">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && run()}
          placeholder="e.g. How do I repatriate dividends? What are SEZ tax breaks?"
        />
        <button className="primary" onClick={run} disabled={!docs}>Search knowledge base</button>
      </div>
      <p className="muted small">
        Searches {docs ? `${docs.length} knowledge-base documents` : '…'} and returns the most relevant excerpts
        with their sources. Answers are drawn from the knowledge base — always confirm figures against the
        cited source and date.
      </p>

      {!results.length && docs && (
        <div className="card">
          <p className="muted">Try:</p>
          <div className="chips">
            {examples.map(e => <button key={e} className="chip" onClick={() => { setQuery(e); }}>{e}</button>)}
          </div>
        </div>
      )}

      {results.map(r => (
        <div key={r.path} className="card result">
          <div className="result-head">
            <strong>{kbTitle(r.path)}</strong>
            <span className="muted small">{kbSection(r.path)}</span>
          </div>
          {r.hits.map((h, i) => <p key={i} className="hit">{h}</p>)}
        </div>
      ))}

      {results.length > 0 && (
        <p className="notice">
          Answers are excerpts from the knowledge base — confirm figures against the source documents and dates
          shown. This is general information, not financial advice.
        </p>
      )}
    </div>
  )
}
