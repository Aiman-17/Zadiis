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
await page.waitForTimeout(300)

async function checkOverflow(label) {
  const result = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }))
  console.log(label, JSON.stringify(result), result.scrollWidth > result.clientWidth ? '=> HORIZONTAL OVERFLOW' : '=> OK, no overflow')
}

await checkOverflow('expanded sidebar:')

await page.getByRole('button', { name: /collapse sidebar/i }).click()
await page.waitForTimeout(350)
await checkOverflow('collapsed sidebar:')

// hover a nav icon to trigger the tooltip and check again
const firstIcon = page.locator('aside.hidden.md\:flex a').nth(3) // Payments, a longer label
await firstIcon.hover()
await page.waitForTimeout(250)
await checkOverflow('collapsed sidebar, tooltip hovering:')

await browser.close()
