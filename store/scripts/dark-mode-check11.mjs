import { chromium } from '@playwright/test'
import { readFileSync } from 'fs'
const env = Object.fromEntries(
  readFileSync('.env.local', 'utf-8').split('\n').filter(l => l.includes('='))
    .map(l => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1400, height: 1200 } })
await page.goto('http://localhost:3000/admin/login')
await page.getByPlaceholder('Password').fill(env.ADMIN_PASSWORD)
await page.getByRole('button', { name: 'Login' }).click()
await page.waitForURL('**/admin', { timeout: 10000 })
await page.getByRole('button', { name: /dark mode/i }).click()
await page.waitForTimeout(400)

// sticky sidebar retest — scroll down a long page, screenshot
await page.goto('http://localhost:3000/admin/analytics')
await page.waitForTimeout(2000)
await page.evaluate(() => window.scrollTo(0, 1500))
await page.waitForTimeout(300)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/sticky-retest.png', clip: { x: 0, y: 0, width: 250, height: 800 } })
console.log('captured sticky-retest.png (scrolled down, sidebar should still be visible)')

// Dashboard — glow intensity + Top Products pills
await page.goto('http://localhost:3000/admin')
await page.waitForTimeout(3000)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/glow-check-dashboard.png', fullPage: true })
console.log('captured glow-check-dashboard.png')

// Analytics Revenue tab — donut + payment pie
await page.goto('http://localhost:3000/admin/analytics')
await page.waitForTimeout(3000)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/pie-check-revenue.png', clip: { x: 230, y: 700, width: 900, height: 550 } })
console.log('captured pie-check-revenue.png')

// Sales Performance tab
await page.getByRole('button', { name: 'Sales Performance' }).click()
await page.waitForTimeout(2500)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/sales-perf-glow.png', clip: { x: 230, y: 90, width: 900, height: 400 } })
console.log('captured sales-perf-glow.png')

await browser.close()
