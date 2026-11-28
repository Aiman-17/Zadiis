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

await page.goto('http://localhost:3000/admin/analytics?range=90d&tab=performance')
await page.waitForTimeout(2500)  // give ResponsiveContainer + bar entrance animation plenty of time

// Toggle dark mode AFTER the page has settled, then wait again
await page.locator('button[title*="dark mode" i]').first().click()
await page.waitForTimeout(2000)

const chart = page.locator('h3:has-text("Sales Over Time")').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]')
await chart.screenshot({ path: OUT + 'glow-salesovertime-retry.png' })

const citiesChart = page.locator('h3:has-text("Cities")').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]')
await citiesChart.screenshot({ path: OUT + 'glow-cities-retry.png' })

console.log('done')
await browser.close()
