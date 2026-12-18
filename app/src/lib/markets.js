import { fetchAllKb } from './kb'

// Live market data helpers. Public no-key endpoints with CORS enabled;
// every fetcher degrades gracefully to null/[] so the UI can fall back
// to the dated figures stored in the knowledge base.

const TIMEOUT = 8000

async function getJson(url) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), TIMEOUT)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

// USD -> ZiG (ZWG) via open.er-api.com (free, CORS-enabled)
export async function fetchZigRate() {
  const data = await getJson('https://open.er-api.com/v6/latest/USD')
  const rate = data?.rates?.ZWG
  if (!rate) return null
  return { zigPerUsd: rate, date: data.time_last_update_utc, source: 'open.er-api.com' }
}

// Gold spot (USD/oz) via gold-api.com
export async function fetchGold() {
  const data = await getJson('https://api.gold-api.com/price/XAU')
  const price = data?.price
  if (!price) return null
  return { usdPerOz: price, source: 'gold-api.com' }
}

// Brent crude via gold-api.com (XBR) – may 404; treated as optional
export async function fetchBrent() {
  const data = await getJson('https://api.gold-api.com/price/XBR')
  const price = data?.price
  if (!price) return null
  return { usdPerBbl: price, source: 'gold-api.com' }
}

export async function fetchLiveMarkets() {
  const [zig, gold, brent] = await Promise.all([fetchZigRate(), fetchGold(), fetchBrent()])
  return { zig, gold, brent }
}

// --- Stock CSVs -----------------------------------------------------------

const MARKETS_BASE = `${import.meta.env.BASE_URL}markets/`

export async function fetchStockIndex() {
  try {
    const res = await fetch(`${MARKETS_BASE}index.json`)
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

export async function fetchStockCsv(relPath) {
  try {
    const res = await fetch(`${MARKETS_BASE}${relPath}`)
    if (!res.ok) return null
    const text = await res.text()
    return parsePriceCsv(text)
  } catch {
    return null
  }
}

// CSV is newest-first: "Date","Price","Open","High","Low","Vol.","Change %"
function parsePriceCsv(text) {
  const lines = text.trim().split(/\r?\n/)
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const m = lines[i].match(/^"([^"]+)","([\d.]+)"/)
    if (!m) continue
    const [, dateStr, priceStr] = m
    const price = parseFloat(priceStr)
    if (isNaN(price)) continue
    const [mm, dd, yyyy] = dateStr.split('/')
    const date = `${yyyy}-${mm}-${dd}`
    rows.push({ date, price })
  }
  // chronological order for sparkline
  return rows.reverse()
}

export function sparkPoints(rows, width = 120, height = 36) {
  if (!rows || rows.length < 2) return ''
  const prices = rows.map(r => r.price)
  const min = Math.min(...prices), max = Math.max(...prices)
  const span = max - min || 1
  const step = width / (rows.length - 1)
  return rows.map((r, i) => {
    const x = (i * step).toFixed(1)
    const y = (height - 3 - ((r.price - min) / span) * (height - 6)).toFixed(1)
    return `${x},${y}`
  }).join(' ')
}

export function stockChange(rows) {
  if (!rows || rows.length < 2) return null
  const last = rows[rows.length - 1].price
  const prev = rows[rows.length - 2].price
  if (!prev) return null
  return { last, changePct: ((last - prev) / prev) * 100, lastDate: rows[rows.length - 1].date }
}

// --- News (Google News RSS via CORS proxy) ---------------------------------

const NEWS_QUERY = encodeURIComponent('Zimbabwe economy OR ZSE OR ZiG OR mining OR agriculture')
const NEWS_RSS = `https://news.google.com/rss/search?q=${NEWS_QUERY}&hl=en-US&gl=US&ceid=US:en`

export async function fetchNews(limit = 12) {
  const proxy = `https://api.allorigins.win/raw?url=${encodeURIComponent(NEWS_RSS)}`
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 12000)
    const res = await fetch(proxy, { signal: ctrl.signal })
    clearTimeout(t)
    if (!res.ok) return []
    const xml = await res.text()
    const doc = new DOMParser().parseFromString(xml, 'text/xml')
    const items = [...doc.querySelectorAll('item')].slice(0, limit).map(item => ({
      title: item.querySelector('title')?.textContent || '',
      link: item.querySelector('link')?.textContent || '',
      pubDate: item.querySelector('pubDate')?.textContent || '',
      source: item.querySelector('source')?.textContent || '',
    }))
    return items
  } catch {
    return []
  }
}

// --- Knowledge base cache for search --------------------------------------

let kbPromise = null
export function getKbDocs() {
  if (!kbPromise) kbPromise = fetchAllKb().catch(() => [])
  return kbPromise
}
