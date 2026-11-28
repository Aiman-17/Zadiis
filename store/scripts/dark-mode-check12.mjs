import { chromium } from '@playwright/test'
import { readFileSync } from 'fs'
const env = Object.fromEntries(
  readFileSync('.env.local', 'utf-8').split('\n').filter(l => l.includes('='))
    .map(l => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } })
await page.goto('http://localhost:3000/admin/login')
await page.getByPlaceholder('Password').fill(env.ADMIN_PASSWORD)
await page.getByRole('button', { name: 'Login' }).click()
await page.waitForURL('**/admin', { timeout: 10000 })

// Light mode first
await page.waitForTimeout(2000)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/sale-banner-light.png', clip: { x: 220, y: 80, width: 900, height: 120 } })
console.log('captured sale-banner-light.png')

// Dark mode
await page.getByRole('button', { name: /dark mode/i }).click()
await page.waitForTimeout(2000)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/sale-banner-dark.png', clip: { x: 220, y: 80, width: 900, height: 120 } })
console.log('captured sale-banner-dark.png')

// Also revisit YoY + Badge Effectiveness sections to confirm those fixes
await page.goto('http://localhost:3000/admin/analytics')
await page.waitForTimeout(1000)
await page.evaluate(() => window.scrollTo(0, 900))
await page.waitForTimeout(2000)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/yoy-check.png', clip: { x: 220, y: 0, width: 900, height: 600 } })
console.log('captured yoy-check.png')

await browser.close()
