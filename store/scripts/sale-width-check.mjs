import { chromium } from 'playwright'
import { readFileSync } from 'fs'

const envContent = readFileSync('.env.local', 'utf-8')
const password = envContent.match(/^ADMIN_PASSWORD=(.*)$/m)[1].trim()
const OUT = 'C:\\Users\\QC\\.claude\\jobs\\7480d77e\\tmp\\'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })

await page.goto('http://localhost:3000/admin/login')
await page.fill('input[type="password"]', password)
await page.click('button[type="submit"]')
await page.waitForURL('**/admin', { timeout: 15000 })

await page.locator('button[title*="dark mode" i]').first().click()
await page.waitForTimeout(600)

const salesRes = await page.evaluate(() => fetch('/api/admin/sales').then(r => r.json()))
const saleId = salesRes[0]?.id

await page.goto(`http://localhost:3000/admin/sales/${saleId}/analytics`)
await page.waitForTimeout(2000)
await page.screenshot({ path: OUT + 'width-analytics-1920.png' })

// Click Edit Sale to follow the actual navigation flow the user described
const editLink = page.getByRole('link', { name: /Edit Sale/i })
if (await editLink.count() > 0) {
  await editLink.click()
  await page.waitForTimeout(1500)
  await page.screenshot({ path: OUT + 'width-edit-1920.png' })
} else {
  await page.goto(`http://localhost:3000/admin/sales/${saleId}/edit`)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: OUT + 'width-edit-1920.png' })
}

console.log('done, saleId:', saleId)
await browser.close()
