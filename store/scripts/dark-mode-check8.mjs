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

// FOUC test: navigate fresh (full reload) and screenshot IMMEDIATELY
await page.goto('http://localhost:3000/admin/orders', { waitUntil: 'commit' })
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/fouc-test.png', fullPage: false })
console.log('captured fouc-test.png (right after commit, before full load)')

// Edit sale — slow mover rows
await page.goto('http://localhost:3000/admin/sales')
await page.waitForTimeout(1000)
const editLink = page.locator('a[href*="/admin/sales/"][href*="/edit"]').first()
const href = await editLink.getAttribute('href').catch(() => null)
if (href) {
  await page.goto(`http://localhost:3000${href}`)
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/verify-edit-sale.png', fullPage: true })
  console.log('captured verify-edit-sale.png')
}

// New sale — checkbox rendering
await page.goto('http://localhost:3000/admin/sales/new')
await page.waitForTimeout(1200)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/verify-new-sale.png', fullPage: true })
console.log('captured verify-new-sale.png')

// Print page
await page.goto('http://localhost:3000/admin/invoices')
await page.waitForTimeout(800)
const printLink = page.locator('a[href*="/print"]').first()
const printHref = await printLink.getAttribute('href').catch(() => null)
if (printHref) {
  await page.goto(`http://localhost:3000${printHref}`)
  await page.waitForTimeout(1000)
  await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/verify-print.png', fullPage: true })
  console.log('captured verify-print.png')
}

await browser.close()
