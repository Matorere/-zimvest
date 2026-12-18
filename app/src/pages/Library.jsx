import { useEffect, useState } from 'react'
import { fetchKbIndex, kbTitle, kbSection } from '../lib/kb'
import { OPPORTUNITIES } from '../data/opportunities'
import { Markdown } from '../lib/markdown'

export function useKbDoc(path) {
  const [doc, setDoc] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    setDoc(null); setError(null)
    if (!path) return
    fetch(`${import.meta.env.BASE_URL}kb/${path}`)
      .then(r => (r.ok ? r.text() : Promise.reject(new Error(`Could not load ${path}`))))
      .then(setDoc)
      .catch(e => setError(e.message))
  }, [path])
  return { doc, error }
}

export function DocView({ path }) {
  const { doc, error } = useKbDoc(path)
  if (error) return <p className="error">{error}</p>
  if (!doc) return <p className="muted">Loading…</p>
  return <Markdown text={doc} />
}

export function LibraryPage({ section, title }) {
  const [files, setFiles] = useState(null)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    fetchKbIndex().then(all => {
      const filtered = all.filter(f => f.startsWith(section + '/'))
      setFiles(filtered)
      setSelected(filtered[0] || null)
    })
  }, [section])

  if (!files) return <p className="muted">Loading knowledge base…</p>
  if (!files.length) return <p className="muted">No files in this section yet.</p>

  return (
    <div className="library">
      <aside className="library-nav">
        {files.map(f => (
          <button key={f} className={f === selected ? 'active' : ''} onClick={() => setSelected(f)}>
            {kbTitle(f)}
          </button>
        ))}
      </aside>
      <article className="library-doc card">
        {selected ? <DocView path={selected} /> : <p className="muted">Select a document.</p>}
      </article>
    </div>
  )
}

export function HomePage({ navigate }) {
  const [counts, setCounts] = useState(null)
  useEffect(() => {
    fetchKbIndex().then(files => {
      const by = {}
      files.forEach(f => { const s = kbSection(f); by[s] = (by[s] || 0) + 1 })
      setCounts(by)
    })
  }, [])

  const sections = [
    ['sectors', 'Sectors', 'Mining, agriculture, energy, property, ICT, tourism, manufacturing, financial services'],
    ['regulations', 'Regulations', 'ZIDA, ZIMRA tax, RBZ exchange control, land tenure, SEZs'],
    ['market_data', 'Market data', 'Currency, interest rates, inflation, ZSE/VFEX, commodities – always dated'],
    ['opportunities', 'Opportunities', 'Structured profiles of investment opportunities using the project template'],
  ]

  return (
    <div>
      <section className="hero">
        <h1>Zimvest</h1>
        <p className="lede">
          An investment information assistant for Zimbabwe. Explore sectors, regulations and market data,
          compare opportunities, and run due-diligence checklists — every figure carries a source and date.
        </p>
        <p className="muted">
          Every figure in the knowledge base carries a source and an "as of" date. Where data is missing, the
          app says so and tells you what to verify and with whom.
        </p>
        <div className="hero-actions">
          <button className="primary" onClick={() => navigate('opportunities')}>Explore opportunities</button>
          <button onClick={() => navigate('ask')}>Ask Zimvest</button>
        </div>
      </section>

      <h2>Knowledge base coverage</h2>
      <div className="grid cards">
        {sections.map(([key, label, desc]) => (
          <button key={key} className="card link-card" onClick={() => navigate(key)}>
            <h3>{label}</h3>
            <p>{desc}</p>
            <span className="badge">{counts ? `${counts[key] || 0} files` : '…'}</span>
          </button>
        ))}
        <button className="card link-card" onClick={() => navigate('markets')}>
          <h3>Markets</h3>
          <p>Live FX & commodities, exchange board, and Zimbabwe market news.</p>
          <span className="badge">live data</span>
        </button>
        <button className="card link-card" onClick={() => navigate('compare')}>
          <h3>Compare</h3>
          <p>Side-by-side scorecard of up to 4 opportunities.</p>
          <span className="badge">{OPPORTUNITIES.length} opportunities</span>
        </button>
      </div>

      <h2>Investor checklist (Zimbabwe-specific)</h2>
      <div className="card">
        <ul className="checklist">
          <li>Currency of every figure — USD vs ZiG, and the exchange rate/date used</li>
          <li>ZIDA investment licence + sector licences (mines, POTRAZ, EMA as applicable)</li>
          <li>Tax: ~25.75% effective CIT, VAT 15.5%, withholding taxes, SEZ/export tiers</li>
          <li>Exchange control: repatriation of profits needs RBZ approval + ZIMRA tax clearance</li>
          <li>Land tenure: 99-year lease vs title deed — verify at Deeds Registry</li>
          <li>Exit route: ZSE/VFEX liquidity is thin; have a plan B</li>
          <li>Fraud check: Registrar of Companies, Deeds Registry, mining cadastre, SECZ/IPEC</li>
        </ul>
      </div>
    </div>
  )
}
