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

await page.locator('button[title*="dark mode" i]').first().click()
await page.waitForTimeout(600)

// Sales Over Time — the exact chart from the user's screenshot
await page.goto('http://localhost:3000/admin/analytics?range=30d&tab=performance')
await page.waitForTimeout(2200)
const salesOverTime = page.locator('h3:has-text("Sales Over Time")').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]')
await salesOverTime.screenshot({ path: OUT + 'recheck-salesovertime.png' })

// Merchandising — Top Colors + Top Sizes
await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=products')
await page.waitForTimeout(2200)
const topSizesRow = page.locator('h3:has-text("Top Sizes")').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]')
await topSizesRow.screenshot({ path: OUT + 'recheck-topsizes.png' })

// Sale detail — margin preview banner (pick a sale with no orders if possible, else first sale)
const salesRes = await page.evaluate(() => fetch('/api/admin/sales').then(r => r.json()))
if (Array.isArray(salesRes) && salesRes.length > 0) {
  for (const s of salesRes) {
    await page.goto(`http://localhost:3000/admin/sales/${s.id}/analytics`)
    await page.waitForTimeout(1200)
    const hasBanner = await page.locator('text=No orders through this sale yet').count()
    if (hasBanner > 0) {
      await page.screenshot({ path: OUT + 'recheck-margin-banner.png', fullPage: false })
      console.log('captured margin banner for sale', s.id)
      break
    }
  }
}

// Orders — Returns tab
await page.goto('http://localhost:3000/admin/orders')
await page.waitForTimeout(800)
await page.getByRole('button', { name: /Returns/i }).click().catch(() => {})
await page.waitForTimeout(1000)
await page.screenshot({ path: OUT + 'recheck-orders-returns.png', fullPage: true })

console.log('done')
await browser.close()
