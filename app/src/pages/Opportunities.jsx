import { useState } from 'react'
import { OPPORTUNITIES, CRITERIA } from '../data/opportunities'
import { DocView } from './Library'

const RATING_COLOR = { High: 'good', Medium: 'warn', Low: 'bad', 'Low-Medium': 'warn' }
const CONF_COLOR = { High: 'good', Medium: 'warn', Low: 'bad' }

function ScoreBar({ value }) {
  return (
    <span className="score-bar" title={`${value}/5`}>
      {[1, 2, 3, 4, 5].map(n => (
        <i key={n} className={n <= value ? 'on' : ''} />
      ))}
    </span>
  )
}

export function OpportunitiesPage({ select }) {
  return (
    <div>
      <h1>Opportunities</h1>
      <p className="muted">
        Each opportunity is scored 1–5 across eight criteria. Scores reflect the evidence currently in the
        knowledge base — lower confidence means thinner sourcing, not necessarily a worse deal.
      </p>
      <div className="grid cards">
        {OPPORTUNITIES.map(o => (
          <button key={o.id} className="card link-card" onClick={() => select(o.id)}>
            <h3>{o.name}</h3>
            <p className="muted">{o.short} · {o.sector}</p>
            <div className="opp-meta">
              <span className={`pill ${RATING_COLOR[o.attractiveness]}`}>Attractiveness: {o.attractiveness}</span>
              <span className={`pill ${CONF_COLOR[o.confidence]}`}>Confidence: {o.confidence}</span>
            </div>
            <p className="muted small">Min. investment: {o.minInvestment}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

export function OpportunityDetail({ id, back, compare }) {
  const o = OPPORTUNITIES.find(x => x.id === id)
  if (!o) return <p className="error">Unknown opportunity.</p>
  const avg = Object.values(o.scores).reduce((a, b) => a + b, 0) / CRITERIA.length

  return (
    <div>
      <button className="ghost" onClick={back}>← All opportunities</button>
      <h1>{o.name}</h1>
      <p className="muted">{o.short} · {o.sector} · {o.location} · {o.stage}</p>

      <div className="grid two">
        <div className="card">
          <h3>Snapshot</h3>
          <table className="kv">
            <tbody>
              <tr><td>Investment type</td><td>{o.type}</td></tr>
              <tr><td>Minimum investment</td><td>{o.minInvestment}</td></tr>
              <tr><td>Time horizon</td><td>{o.horizon}</td></tr>
              <tr><td>Attractiveness</td><td><span className={`pill ${RATING_COLOR[o.attractiveness]}`}>{o.attractiveness}</span></td></tr>
              <tr><td>Confidence</td><td><span className={`pill ${CONF_COLOR[o.confidence]}`}>{o.confidence}</span></td></tr>
              <tr><td>Average score</td><td>{avg.toFixed(1)} / 5</td></tr>
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3>Top risks & mitigations</h3>
          <ul>
            {o.topRisks.map((r, i) => <li key={r}><strong>{r}</strong> — {o.mitigations[i]}</li>)}
          </ul>
          <p className="muted small">Verify with: {o.verifyWith.join(', ')}</p>
        </div>
      </div>

      <h2>Scorecard</h2>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Criterion</th><th>Score</th><th>Justification</th></tr></thead>
          <tbody>
            {CRITERIA.map(([key, label]) => (
              <tr key={key}>
                <td>{label}</td>
                <td><ScoreBar value={o.scores[key]} /> <strong>{o.scores[key]}</strong></td>
                <td className="small">{o.justifications[key]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Knowledge-base profile</h2>
      <div className="card"><DocView path={o.kbFile} /></div>

      <p className="muted small">Sources: {o.sources}. Scores follow the Zimvest scoring rubric (1–5 per criterion).</p>
      <button className="primary" onClick={() => compare(o.id)}>Add to comparison</button>
    </div>
  )
}
