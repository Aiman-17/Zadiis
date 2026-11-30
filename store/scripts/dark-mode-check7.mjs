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

// 1. New Sale — product selection section
await page.goto('http://localhost:3000/admin/sales/new')
await page.waitForTimeout(1500)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/bug-new-sale.png', fullPage: true })
console.log('captured bug-new-sale.png')

// 2. Sales list — badges
await page.goto('http://localhost:3000/admin/sales')
await page.waitForTimeout(1500)
await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/bug-sales-list.png', fullPage: true })
console.log('captured bug-sales-list.png')

// find first "Edit" link to get a real sale id, go to edit page
const editLink = page.locator('a[href*="/admin/sales/"][href*="/edit"]').first()
const href = await editLink.getAttribute('href').catch(() => null)
if (href) {
  await page.goto(`http://localhost:3000${href}`)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/bug-edit-sale.png', fullPage: true })
  console.log('captured bug-edit-sale.png for', href)
} else {
  console.log('no edit link found on sales list')
}

// 3. Invoice print page reload flash + text issue
await page.goto('http://localhost:3000/admin/invoices')
await page.waitForTimeout(1000)
const printLink = page.locator('a[href*="/print"]').first()
const printHref = await printLink.getAttribute('href').catch(() => null)
if (printHref) {
  await page.goto(`http://localhost:3000${printHref}`)
  await page.waitForTimeout(100)
  await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/bug-print-immediate.png', fullPage: true })
  console.log('captured bug-print-immediate.png (right after nav)')
  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'C:/Users/QC/.claude/jobs/7480d77e/tmp/bug-print-settled.png', fullPage: true })
  console.log('captured bug-print-settled.png (settled)')
} else {
  console.log('no print link found on invoices list')
}

await browser.close()
