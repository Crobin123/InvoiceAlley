// Run in CI after "npm run build", before deploying. Compares the new build's page fingerprints with the live
// site's and writes the IndexNow request body for the pages that are new or changed (none: no body).
// Usage: node scripts/indexnow.mjs <output-file> [--all]
import fs from 'node:fs'

const SITE = 'https://invoicealley.com'
const KEY = '68d9606a2fada45665da11aeb9474826'
const [out, flag] = process.argv.slice(2)

const next = JSON.parse(fs.readFileSync('dist/indexnow-state.json', 'utf8'))
let live = {}
if (flag !== '--all') {
  try {
    const res = await fetch(SITE + '/indexnow-state.json', { cache: 'no-store' })
    if (res.ok) live = await res.json()
  } catch {
    // Live state unreadable: treat every page as new.
  }
}
const changed = Object.keys(next).filter((p) => live[p] !== next[p]).map((p) => SITE + p)
console.log(changed.length ? `IndexNow: ${changed.length} new or changed page(s)\n${changed.join('\n')}` : 'IndexNow: no page changed')
if (changed.length) {
  fs.writeFileSync(out, JSON.stringify({ host: 'invoicealley.com', key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: changed }))
}
