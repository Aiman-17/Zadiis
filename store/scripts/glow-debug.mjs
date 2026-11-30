import { chromium } from 'playwright'
import { readFileSync } from 'fs'

const envContent = readFileSync('.env.local', 'utf-8')
const password = envContent.match(/^ADMIN_PASSWORD=(.*)$/m)[1].trim()

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })

const errors = []
page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
page.on('pageerror', err => errors.push('PAGEERROR: ' + err.message))

await page.goto('http://localhost:3000/admin/login')
await page.fill('input[type="password"]', password)
await page.click('button[type="submit"]')
await page.waitForURL('**/admin', { timeout: 15000 })

await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=performance')
await page.waitForTimeout(1200)

console.log('--- console/page errors ---')
console.log(errors.length ? errors.join('\n---\n') : '(none)')

// Inspect the actual rendered bar rects in the Sales Over Time chart
const barInfo = await page.evaluate(() => {
  const svgs = Array.from(document.querySelectorAll('.recharts-wrapper svg'))
  const first = svgs[0]
  if (!first) return 'no svg found'
  const rects = Array.from(first.querySelectorAll('.recharts-bar-rectangle rect, .recharts-bar-rectangle path'))
  return rects.map(r => ({
    tag: r.tagName,
    fill: r.getAttribute('fill'),
    height: r.getAttribute('height'),
    width: r.getAttribute('width'),
    d: r.getAttribute('d')?.slice(0, 60),
  }))
})
console.log('--- bar rects in first chart ---')
console.log(JSON.stringify(barInfo, null, 2))

await browser.close()
