// Copies the knowledge base and prompts into app/public so Vite serves them statically.
// Run automatically via predev/prebuild; safe to run manually.
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const appRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const repoRoot = join(appRoot, '..')
const publicDir = join(appRoot, 'public')

function copyDir(src, dest, prefix) {
  mkdirSync(dest, { recursive: true })
  for (const entry of readdirSync(src)) {
    const s = join(src, entry)
    const d = join(dest, entry)
    if (statSync(s).isDirectory()) copyDir(s, d, prefix)
    else cpSync(s, d)
  }
}

const kbSrc = join(repoRoot, '02_knowledge_base')
const kbDest = join(publicDir, 'kb')
cpSync(kbSrc, kbDest, { recursive: true })

// Build an index of KB files for the app
function walk(dir, base = '') {
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const rel = base ? `${base}/${entry}` : entry
    if (statSync(full).isDirectory()) out.push(...walk(full, rel))
    else if (entry.endsWith('.md')) out.push(rel)
  }
  return out.sort()
}
const kbFiles = walk(kbDest)
writeFileSync(join(kbDest, 'index.json'), JSON.stringify(kbFiles, null, 2))

// Copy stock price history CSVs from 01_sources_from_drive for the Markets page
const sourcesDir = join(repoRoot, '01_sources_from_drive')
const marketsDest = join(publicDir, 'markets')
const stockFiles = []
if (statSync(sourcesDir, { throwIfNoEntry: false })?.isDirectory()) {
  const walkAll = (dir, base = '') => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry)
      const rel = base ? `${base}/${entry}` : entry
      if (statSync(full).isDirectory()) walkAll(full, rel)
      else if (entry.toLowerCase().endsWith('.csv')) stockFiles.push({ src: full, rel })
    }
  }
  walkAll(sourcesDir)
  for (const f of stockFiles) {
    const dest = join(marketsDest, f.rel)
    mkdirSync(dirname(dest), { recursive: true })
    cpSync(f.src, dest)
  }
  const index = stockFiles.map(f => ({
    file: f.rel,
    name: f.rel.split('/').pop().replace(/\.csv$/i, '').replace(/ Stock Price History.*$/i, '').replace(/\s*\(\d+\)\s*$/i, ''),
    sector: f.rel.split('/')[0],
  }))
  writeFileSync(join(marketsDest, 'index.json'), JSON.stringify(index, null, 2))
}

console.log(`Synced ${kbFiles.length} KB files and ${stockFiles.length} stock CSVs into app/public`)
