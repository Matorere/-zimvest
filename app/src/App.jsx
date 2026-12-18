import { useEffect, useState } from 'react'
import { HomePage, LibraryPage } from './pages/Library'
import { OpportunitiesPage, OpportunityDetail } from './pages/Opportunities'
import { ComparePage } from './pages/Compare'
import { AskPage } from './pages/Ask'
import { MarketsPage } from './pages/Markets'
import { Ticker } from './components/Ticker'
import { Assistant } from './components/Assistant'

const NAV = [
  ['home', 'Home'],
  ['sectors', 'Sectors'],
  ['regulations', 'Regulations'],
  ['market_data', 'Market Data'],
  ['markets', 'Markets'],
  ['opportunities', 'Opportunities'],
  ['compare', 'Compare'],
  ['ask', 'Ask Zimvest'],
]

function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '')
  const [page, ...rest] = h.split('/')
  return { page: page || 'home', arg: rest.join('/') }
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  const [compareIds, setCompareIds] = useState([])

  const navigate = (page, arg) => {
    window.location.hash = arg ? `#/${page}/${arg}` : `#/${page}`
    setRoute({ page, arg })
  }

  // keep state in sync with back/forward
  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const { page, arg } = route

  let content
  if (page === 'sectors' || page === 'regulations' || page === 'market_data') {
    const titles = { sectors: 'Sectors', regulations: 'Regulations', market_data: 'Market Data' }
    content = <LibraryPage section={page} title={titles[page]} />
  } else if (page === 'opportunities' && arg) {
    content = <OpportunityDetail id={arg} back={() => navigate('opportunities')} compare={id => { setCompareIds([id]); navigate('compare') }} />
  } else if (page === 'opportunities') {
    content = <OpportunitiesPage select={id => navigate('opportunities', id)} />
  } else if (page === 'compare') {
    content = <ComparePage preselect={compareIds} />
  } else if (page === 'markets') {
    content = <MarketsPage navigate={navigate} />
  } else if (page === 'ask') {
    content = <AskPage />
  } else {
    content = <HomePage navigate={navigate} />
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('home')}>Zimvest</button>
        <nav>
          {NAV.map(([key, label]) => (
            <button key={key} className={page === key || (key === 'opportunities' && page === 'opportunities') ? 'active' : ''}
              onClick={() => navigate(key)}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <Ticker />
      <main>{content}</main>
      <Assistant navigate={navigate} />
      <footer>
        <p>Zimvest — general information to support your own research, not financial, legal, or tax advice.</p>
      </footer>
    </div>
  )
}
