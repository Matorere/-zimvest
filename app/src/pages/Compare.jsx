import { useState } from 'react'
import { OPPORTUNITIES, CRITERIA } from '../data/opportunities'

export function ComparePage({ preselect }) {
  const [ids, setIds] = useState(preselect && preselect.length ? preselect : OPPORTUNITIES.slice(0, 3).map(o => o.id))
  const selected = ids.map(id => OPPORTUNITIES.find(o => o.id === id)).filter(Boolean)

  const toggle = id => {
    setIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 4 ? [...prev, id] : prev)
  }

  return (
    <div>
      <h1>Compare opportunities</h1>
      <p className="muted">Select 2–4 opportunities (max 4). Scores per the project rubric.</p>

      <div className="compare-picker">
        {OPPORTUNITIES.map(o => (
          <label key={o.id} className={`chip ${ids.includes(o.id) ? 'on' : ''}`}>
            <input type="checkbox" checked={ids.includes(o.id)} onChange={() => toggle(o.id)} />
            {o.name}
          </label>
        ))}
      </div>

      {selected.length >= 2 ? (
        <div className="card table-wrap">
          <table className="compare">
            <thead>
              <tr>
                <th>Criterion</th>
                {selected.map(o => <th key={o.id}>{o.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {CRITERIA.map(([key, label]) => (
                <tr key={key}>
                  <td>{label}</td>
                  {selected.map(o => <td key={o.id} className="score-cell">{o.scores[key]}/5</td>)}
                </tr>
              ))}
              <tr>
                <td><strong>Attractiveness</strong></td>
                {selected.map(o => <td key={o.id}><span className={`pill ${o.attractiveness.includes('Low') ? 'warn' : 'good'}`}>{o.attractiveness}</span></td>)}
              </tr>
              <tr>
                <td><strong>Confidence</strong></td>
                {selected.map(o => <td key={o.id}><span className={`pill ${o.confidence === 'Low' ? 'bad' : o.confidence === 'Medium' ? 'warn' : 'good'}`}>{o.confidence}</span></td>)}
              </tr>
              <tr>
                <td><strong>Min. investment</strong></td>
                {selected.map(o => <td key={o.id} className="small">{o.minInvestment}</td>)}
              </tr>
              <tr>
                <td><strong>Exit liquidity</strong></td>
                {selected.map(o => <td key={o.id} className="small">{o.justifications.exit}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">Select at least 2 opportunities to compare.</p>
      )}

      {selected.length >= 2 && (
        <>
          <h2>Trade-offs</h2>
          <div className="card">
            <p>
              Listed equities (BATZ, Ecocash, Seed Co) offer the lowest tickets and a regulated exit route, but thin
              ZSE/VFEX liquidity means exits can take weeks and prices can gap. They also carry ZiG/USD mismatch
              depending on venue.
            </p>
            <p>
              Private projects (solar, horticulture, lithium) can offer higher returns but demand large USD tickets,
              multi-year horizons and active management in Zimbabwe — or a trustworthy local partner. Confidence is
              low because project-specific data is not yet in the knowledge base.
            </p>
            <p className="muted">
              For a USD 500k passive investor, listed shares + money-market instruments are typically more accessible
              than direct project equity. For an active investor based in Zimbabwe, behind-the-meter solar and
              contract-farming horticulture have shorter paybacks but need operational involvement.
            </p>
          </div>
        </>
      )}

      <p className="notice">
        This is general information to support your own research, not financial, legal, or tax advice.
        Verify all details with official sources and qualified professionals before investing.
      </p>
    </div>
  )
}
