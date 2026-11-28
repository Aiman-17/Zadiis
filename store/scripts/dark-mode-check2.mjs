import { chromium } from '@playwright/test'
import { readFileSync } from 'fs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf-8')
    .split('\n')
    .filter(l => l.includes('='))
    .map(l => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
)
const password = env.ADMIN_PASSWORD

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } })
await page.goto('http://localhost:3000/admin/login')
await page.getByPlaceholder('Password').fill(password)
await page.getByRole('button', { name: 'Login' }).click()
await page.waitForURL('**/admin', { timeout: 10000 })
await page.getByRole('button', { name: /dark mode/i }).click()
await page.waitForTimeout(1500)

const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })

await page.reload()
await page.waitForTimeout(1500)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/clean-dashboard.png', fullPage: true })
console.log('captured clean-dashboard.png')
console.log('console/page errors:', JSON.stringify(errors))

await browser.close()
