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

await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=products')
await page.waitForTimeout(2500)

const charts = ['Product Performance', 'Best Sellers', 'Category Performance', 'Top Colors', 'Top Sizes']
for (const name of charts) {
  const el = page.locator(`h3:has-text("${name}")`).first().locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]')
  await el.scrollIntoViewIfNeeded()
  await page.waitForTimeout(200)
  await el.screenshot({ path: OUT + `merch-zoom-${name.replace(/\s+/g, '')}.png` })
}

console.log('done')
await browser.close()
