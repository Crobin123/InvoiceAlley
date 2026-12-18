// Safety checks run before every deploy (npm test, after npm run build).
// Opens the built site in a real browser and fails if any page breaks, so a broken update never goes live.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const fixtures = path.join(root, 'tests', 'fixtures')

// A small static server that behaves like GitHub Pages: folders serve index.html, unknown paths serve 404.html.
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.xml': 'application/xml' }
const server = http.createServer((req, res) => {
  let file = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (!file.startsWith(dist)) file = dist
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  if (!fs.existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/html' })
    return res.end(fs.readFileSync(path.join(dist, '404.html')))
  }
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' })
  res.end(fs.readFileSync(file))
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`

const browser = await chromium.launch()
const failures = []
let passed = 0
async function check(name, fn) {
  try {
    await fn()
    passed++
    console.log(`  ✓ ${name}`)
  } catch (e) {
    failures.push(name)
    console.log(`  ✗ ${name}\n      ${String(e?.message ?? e).split('\n').slice(0, 4).join('\n      ')}`)
  }
}
function expect(ok, message) {
  if (!ok) throw new Error(message)
}

/** A fresh browser with optional saved data; collects page crashes and console errors. */
async function session(saved) {
  const context = await browser.newContext({ acceptDownloads: true, serviceWorkers: 'block' })
  if (saved) await context.addInitScript((data) => localStorage.setItem('invoicealley', data), JSON.stringify(saved))
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().split('\n')[0])
  })
  return { context, page, errors }
}
async function assertPageWorks(page, errors, url, expectedStatus = 200) {
  const res = await page.goto(base + url)
  expect(res.status() === expectedStatus, `${url} answered ${res.status()}, expected ${expectedStatus}`)
  await page.locator('header').first().waitFor({ timeout: 5000 })
  await page.waitForTimeout(150)
  expect((await page.getByText('Something went wrong').count()) === 0, `${url} shows the error screen`)
  expect(errors.length === 0, `${url} had errors: ${errors.join(' | ')}`)
}

console.log('Every page loads')
{
  const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8')
  const urls = [...sitemap.matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1])
  expect(urls.length > 30, 'sitemap has too few pages')
  const { context, page, errors } = await session()
  for (const url of [...urls, '/documents/', '/clients/', '/settings/']) await check(url, () => assertPageWorks(page, errors, url))
  await check('unknown address shows the not-found page', () => assertPageWorks(page, errors, '/no-such-page/', 404))
  await context.close()
}

console.log('Data saved by older versions still opens')
for (const f of fs.readdirSync(fixtures).filter((f) => f.endsWith('.json')).sort()) {
  const { context, page, errors } = await session(JSON.parse(fs.readFileSync(path.join(fixtures, f), 'utf8')))
  await check(f, async () => {
    for (const url of ['/', '/documents/', '/clients/', '/settings/', '/templates/']) await assertPageWorks(page, errors, url)
    await page.goto(base + '/documents/')
    expect(await page.getByText('Acme Corp').first().isVisible(), 'saved invoice is missing from Documents')
  })
  await context.close()
}

console.log('Making an invoice works')
{
  const { context, page, errors } = await session()
  const preview = page.locator('#print-area')
  await check('fill in an invoice with a deposit', async () => {
    await assertPageWorks(page, errors, '/')
    await page.getByPlaceholder('Your business name').fill('Northwind Studio')
    await page.getByPlaceholder('Client or company name').fill('Acme Corp')
    await page.getByPlaceholder('Item or service description').first().fill('Website design')
    await page.getByLabel('Rate').first().fill('1200')
    await page.getByLabel('Deposit required (%)').fill('50')
    const text = await preview.textContent()
    expect(text.includes('Acme Corp') && text.includes('$1,200.00'), 'preview does not show the client and total')
    expect(text.includes('Deposit required (50%)') && text.includes('$600.00'), 'preview does not show the deposit')
  })
  await check('download the PDF', async () => {
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.getByRole('button', { name: 'Download PDF' }).click()])
    const file = await download.path()
    const bytes = fs.readFileSync(file)
    expect(bytes.subarray(0, 4).toString() === '%PDF' && bytes.length > 10000, 'the download is not a valid PDF')
  })
  await check('Email downloads the PDF and marks the invoice sent', async () => {
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.getByRole('button', { name: 'Email' }).click()])
    expect(download.suggestedFilename().endsWith('.pdf'), 'Email did not download a PDF')
    await page.waitForTimeout(300)
    expect((await page.getByLabel('Status').inputValue()) === 'sent', 'invoice was not marked as sent')
  })
  await check('document language changes the labels', async () => {
    await page.getByLabel('Document language').selectOption('es')
    expect((await preview.textContent()).includes('Anticipo requerido'), 'Spanish labels missing')
    await page.getByLabel('Document language').selectOption('en')
  })
  await check('a partial payment shows as partly paid', async () => {
    await page.getByLabel('Amount already paid').fill('300')
    expect((await preview.textContent()).includes('$900.00'), 'balance due is wrong')
    await page.goto(base + '/documents/')
    expect(await page.getByText('partly paid', { exact: true }).first().isVisible(), 'Documents does not show partly paid')
    expect(errors.length === 0, `errors: ${errors.join(' | ')}`)
  })
  await context.close()
}

await browser.close()
server.close()
console.log(`\n${passed} passed, ${failures.length} failed`)
if (failures.length) {
  console.log('Failed: ' + failures.join(', '))
  process.exit(1)
}
