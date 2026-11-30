import { chromium } from 'playwright'
import { readFileSync } from 'fs'

const password = readFileSync('.env.local', 'utf-8').match(/^ADMIN_PASSWORD=(.*)$/m)[1].trim()
const OUT = 'C:\\Users\\QC\\.claude\\jobs\\7480d77e\\tmp\\'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
await page.goto('http://localhost:3000/admin/login')
await page.fill('input[type="password"]', password)
await page.click('button[type="submit"]')
await page.waitForURL('**/admin', { timeout: 15000 })
await page.locator('button[title*="dark mode" i]').first().click()
await page.waitForTimeout(500)
await page.goto('http://localhost:3000/admin/orders')
await page.waitForTimeout(1500)
await page.screenshot({ path: OUT + 'width-orders-1920.png' })
await browser.close()
