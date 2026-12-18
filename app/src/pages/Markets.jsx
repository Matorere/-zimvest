import { useEffect, useState } from 'react'
import { fetchLiveMarkets, fetchStockIndex, fetchStockCsv, sparkPoints, stockChange, fetchNews } from '../lib/markets'
import { DocView } from './Library'

function fmtDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return isNaN(d) ? iso : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function MarketsPage({ navigate }) {
  const [live, setLive] = useState(null)
  const [stocks, setStocks] = useState([])
  const [news, setNews] = useState(null)

  useEffect(() => {
    fetchLiveMarkets().then(setLive)
    fetchStockIndex().then(async idx => {
      const rows = await Promise.all(idx.map(async s => ({ ...s, csv: await fetchStockCsv(s.file) })))
      setStocks(rows.filter(r => r.csv?.length))
    })
    fetchNews(10).then(n => setNews(n))
  }, [])

  return (
    <div>
      <div className="page-head">
        <span className="kicker">Markets</span>
        <h1>Market board</h1>
        <p className="muted">Live rates where a public feed exists; exchange and index figures are end-of-day from the knowledge base.</p>
      </div>

      <section>
        <h2 className="section-title">FX & commodities</h2>
        <div className="grid cards cols-3">
          <div className="card stat">
            <span className="kicker">USD / ZiG</span>
            <strong className="stat-value">{live?.zig ? live.zig.zigPerUsd.toFixed(2) : '—'}</strong>
            <span className="muted small">{live?.zig ? `live · ${live.zig.source}` : 'loading…'}</span>
          </div>
          <div className="card stat">
            <span className="kicker">Gold spot</span>
            <strong className="stat-value">{live?.gold ? `$${Math.round(live.gold.usdPerOz).toLocaleString()}` : '—'}<span className="unit">/oz</span></strong>
            <span className="muted small">{live?.gold ? `live · ${live.gold.source}` : 'loading…'}</span>
          </div>
          <div className="card stat">
            <span className="kicker">Brent crude</span>
            <strong className="stat-value">{live?.brent ? `$${live.brent.usdPerBbl.toFixed(2)}` : '—'}<span className="unit">/bbl</span></strong>
            <span className="muted small">{live?.brent ? `live · ${live.brent.source}` : 'loading…'}</span>
          </div>
        </div>
        <div className="card dated-note">
          <span className="kicker">Reference</span>
          <p className="small">
            RBZ interbank midpoint was <strong>ZiG 26.40/USD</strong> on 16 Dec 2026 (bid 25.87 / ask 26.92).
            Policy rate <strong>25%</strong>, annual ZiG inflation <strong>4.25%</strong> (Nov 2026),
            FX receipts US$17.2bn Jan–Oct 2026, reserves ~US$2bn.
          </p>
          <button className="ghost small" onClick={() => navigate('market_data')}>Full market data →</button>
        </div>
      </section>

      <section>
        <h2 className="section-title">Stock exchange</h2>
        <div className="card table-wrap">
          <table className="board">
            <thead>
              <tr><th>Instrument</th><th>Sector</th><th>Last</th><th>Trend</th><th>Latest session</th></tr>
            </thead>
            <tbody>
              <tr className="index-row">
                <td><strong>ZSE All Share</strong></td><td>Index</td><td>527.65</td><td>—</td><td>9 Dec 2026</td>
              </tr>
              <tr className="index-row">
                <td><strong>VFEX All Share</strong></td><td>Index (USD)</td><td>259.21</td><td>—</td><td>9 Dec 2026</td>
              </tr>
              {stocks.map(s => {
                const ch = stockChange(s.csv)
                const pts = sparkPoints(s.csv.slice(-40))
                const up = ch && ch.changePct >= 0
                return (
                  <tr key={s.file}>
                    <td><strong>{s.name}</strong></td>
                    <td className="muted small">{s.sector}</td>
                    <td>{ch ? ch.last.toFixed(2) : '—'}</td>
                    <td>
                      {pts && (
                        <svg className={`spark ${up ? 'up' : 'down'}`} viewBox="0 0 120 36" preserveAspectRatio="none">
                          <polyline points={pts} fill="none" strokeWidth="1.5" />
                        </svg>
                      )}
                    </td>
                    <td className="muted small">
                      {ch ? (
                        <span className={up ? 'up' : 'down'}>
                          {up ? '▲' : '▼'} {Math.abs(ch.changePct).toFixed(2)}% · {ch.lastDate}
                        </span>
                      ) : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="muted small">Stock figures are end-of-day closes from price-history files in the data room. ZSE/VFEX turnover is thin — treat as indicative.</p>
      </section>

      <section>
        <h2 className="section-title">Zimbabwe market news</h2>
        {news === null && <p className="muted">Loading news…</p>}
        {news && news.length === 0 && <p className="muted">News feed unavailable right now.</p>}
        {news && news.length > 0 && (
          <div className="news-list">
            {news.map((n, i) => (
              <a key={i} className="news-item" href={n.link} target="_blank" rel="noreferrer">
                <span className="news-title">{n.title}</span>
                <span className="news-meta">{n.source} · {fmtDate(n.pubDate)}</span>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
