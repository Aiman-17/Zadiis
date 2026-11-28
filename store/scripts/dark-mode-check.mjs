import { chromium } from '@playwright/test'
import { readFileSync } from 'fs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf-8')
    .split('\n')
    .filter(l => l.includes('='))
    .map(l => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
)
const password = env.ADMIN_PASSWORD
if (!password) throw new Error('ADMIN_PASSWORD missing from .env.local')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } })

await page.goto('http://localhost:3000/admin/login')
await page.getByPlaceholder('Password').fill(password)
await page.getByRole('button', { name: 'Login' }).click()
await page.waitForURL('**/admin', { timeout: 10000 })
await page.getByRole('button', { name: /dark mode/i }).click()
await page.waitForTimeout(500)

// 1. Dashboard — hover the Revenue Trend line to trigger its tooltip
await page.waitForSelector('.recharts-area-area', { timeout: 8000 }).catch(() => {})
const areaChart = page.locator('.recharts-area-area').first()
if (await areaChart.count() > 0) {
  const box = await areaChart.boundingBox()
  if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
}
await page.waitForTimeout(300)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/fix-dashboard-tooltip.png', clip: { x: 780, y: 750, width: 620, height: 350 } })
console.log('captured fix-dashboard-tooltip.png')

// full dashboard for glow check
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/fix-dashboard-full.png', fullPage: true })
console.log('captured fix-dashboard-full.png')

// 2. Analytics — Revenue tab (default), hover donut/line, check glow + tooltip
await page.goto('http://localhost:3000/admin/analytics')
await page.waitForTimeout(600)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/fix-analytics-revenue.png', fullPage: true })
console.log('captured fix-analytics-revenue.png')

const pieSlice = page.locator('.recharts-pie-sector').first()
if (await pieSlice.count() > 0) {
  await pieSlice.hover()
  await page.waitForTimeout(300)
  await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/fix-analytics-donut-tooltip.png', clip: { x: 280, y: 780, width: 550, height: 350 } })
  console.log('captured fix-analytics-donut-tooltip.png')
}

// 3. Analytics — Sales Performance tab, check for the black-color fix
await page.getByRole('button', { name: 'Sales Performance' }).click()
await page.waitForTimeout(600)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/fix-sales-performance.png', fullPage: true })
console.log('captured fix-sales-performance.png')

await browser.close()
