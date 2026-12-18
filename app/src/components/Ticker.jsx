import { useEffect, useState } from 'react'
import { fetchLiveMarkets } from '../lib/markets'

// Slim market ticker under the masthead. Live where a free feed exists,
// otherwise falls back to the dated knowledge-base figures.
export function Ticker() {
  const [m, setM] = useState(null)

  useEffect(() => {
    let alive = true
    fetchLiveMarkets().then(r => { if (alive) setM(r) })
    return () => { alive = false }
  }, [])

  const items = []
  if (m?.zig) items.push({ label: 'USD/ZiG', value: m.zig.zigPerUsd.toFixed(2), sub: 'live' })
  else items.push({ label: 'USD/ZiG', value: '26.40', sub: '16 Dec' })
  if (m?.gold) items.push({ label: 'Gold', value: `$${Math.round(m.gold.usdPerOz).toLocaleString()}/oz`, sub: 'live' })
  else items.push({ label: 'Gold', value: '$3,781/oz', sub: '9 Dec' })
  if (m?.brent) items.push({ label: 'Brent', value: `$${m.brent.usdPerBbl.toFixed(2)}/bbl`, sub: 'live' })
  items.push({ label: 'ZSE ASI', value: '527.65', sub: '9 Dec' })
  items.push({ label: 'VFEX ASI', value: '259.21', sub: '9 Dec' })
  items.push({ label: 'Policy rate', value: '25.0%', sub: 'Nov' })
  items.push({ label: 'ZiG inflation', value: '4.25%', sub: 'Nov' })

  const row = [...items, ...items]
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {row.map((it, i) => (
          <span key={i} className="ticker-item">
            {it.label} <strong>{it.value}</strong> <em>{it.sub}</em>
          </span>
        ))}
      </div>
    </div>
  )
}
