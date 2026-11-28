import { chromium } from 'playwright'
import { readFileSync } from 'fs'

const envContent = readFileSync('.env.local', 'utf-8')
const password = envContent.match(/^ADMIN_PASSWORD=(.*)$/m)[1].trim()

const OUT = 'C:\\Users\\QC\\.claude\\jobs\\7480d77e\\tmp\\'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })

await page.goto('http://localhost:3000/admin/login')
await page.fill('input[type="password"]', password)
await page.click('button[type="submit"]')
await page.waitForURL('**/admin', { timeout: 15000 })

// Toggle to dark mode
await page.locator('button[title*="dark mode" i]').first().click()
await page.waitForTimeout(600)

// Dashboard — Top Products + Sales Trend
await page.goto('http://localhost:3000/admin')
await page.waitForTimeout(2200)
await page.screenshot({ path: OUT + 'glow-dashboard-dark.png', fullPage: true })

// Analytics — Revenue tab
await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=revenue')
await page.waitForTimeout(2200)
await page.screenshot({ path: OUT + 'glow-revenue-dark.png', fullPage: true })

// Analytics — Sales Performance tab (Sales Over Time is the risky one)
await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=performance')
await page.waitForTimeout(2200)
await page.screenshot({ path: OUT + 'glow-performance-dark.png', fullPage: true })

// Analytics — Merchandising tab
await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=products')
await page.waitForTimeout(2200)
await page.screenshot({ path: OUT + 'glow-merchandising-dark.png', fullPage: true })

// Analytics — Inventory tab
await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=inventory')
await page.waitForTimeout(2200)
await page.screenshot({ path: OUT + 'glow-inventory-dark.png', fullPage: true })

// Analytics — Orders tab
await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=orders')
await page.waitForTimeout(2200)
await page.screenshot({ path: OUT + 'glow-orders-dark.png', fullPage: true })

// A sale's analytics page
const salesRes = await page.evaluate(() => fetch('/api/admin/sales').then(r => r.json()))
if (Array.isArray(salesRes) && salesRes.length > 0) {
  const saleId = salesRes[0].id
  await page.goto(`http://localhost:3000/admin/sales/${saleId}/analytics`)
  await page.waitForTimeout(2200)
  await page.screenshot({ path: OUT + 'glow-sale-detail-dark.png', fullPage: true })
  console.log('captured sale detail page for sale', saleId)
} else {
  console.log('no sales found — skipped sale detail screenshot')
}

console.log('done')
await browser.close()
