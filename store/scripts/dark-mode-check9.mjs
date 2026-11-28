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
await page.waitForTimeout(400)

// Sidebar expanded — full left column, focus on bottom (dark mode toggle + logout)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/sidebar-expanded-full.png', clip: { x: 0, y: 0, width: 224, height: 1000 } })
console.log('captured sidebar-expanded-full.png')

// Collapse it
await page.getByRole('button', { name: /collapse sidebar/i }).click()
await page.waitForTimeout(350)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/sidebar-collapsed-full.png', clip: { x: 0, y: 0, width: 100, height: 1000 } })
console.log('captured sidebar-collapsed-full.png')

// Analytics revenue tab — gateway fee banner check
await page.goto('http://localhost:3000/admin/analytics')
await page.waitForTimeout(1200)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/verify-gateway-fee.png', clip: { x: 230, y: 400, width: 900, height: 250 } })
console.log('captured verify-gateway-fee.png')

await browser.close()
