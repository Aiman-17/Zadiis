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
await page.getByRole('button', { name: /dark mode/i }).click()
await page.reload()
await page.waitForTimeout(3000)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/verify-dashboard-full.png', fullPage: true })
console.log('captured verify-dashboard-full.png')

// click replay and confirm it re-triggers (screenshot mid-animation)
await page.getByRole('button', { name: /replay card entrance/i }).click()
await page.waitForTimeout(80)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/verify-replay-midanim.png', clip: { x: 0, y: 0, width: 1400, height: 700 } })
console.log('captured verify-replay-midanim.png')

// Analytics Merchandising tab for badge check
await page.goto('http://localhost:3000/admin/analytics')
await page.waitForTimeout(500)
await page.getByRole('button', { name: 'Merchandising' }).click()
await page.waitForTimeout(2000)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/verify-merchandising.png', fullPage: true })
console.log('captured verify-merchandising.png')

await browser.close()
