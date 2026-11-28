import { chromium } from 'playwright'
import { readFileSync } from 'fs'

const envContent = readFileSync('C:\\Users\\QC\\Desktop\\ecom-business-project\\store\\.env.local', 'utf-8')
const match = envContent.match(/^ADMIN_PASSWORD=(.*)$/m)
const password = match ? match[1].trim() : null
if (!password) {
  console.error('ADMIN_PASSWORD not found in .env.local')
  process.exit(1)
}

const browser = await chromium.launch()
const page = await browser.newPage()

const consoleErrors = []
const pageErrors = []
page.on('console', msg => {
  if (msg.type() === 'error') consoleErrors.push(msg.text())
})
page.on('pageerror', err => {
  pageErrors.push(err.message)
})

await page.goto('http://localhost:3000/admin/login')
await page.fill('input[type="password"]', password)
await page.click('button[type="submit"]')
await page.waitForURL('**/admin', { timeout: 15000 })
await page.waitForTimeout(1000)
console.log('URL after login:', page.url())

// Toggle dark mode to force a re-render of AdminLayout (this is exactly what
// used to trigger the "script tag" warning repeatedly, since the old script
// lived inside the re-rendering client component)
try {
  const darkToggle = page.locator('button[title*="dark mode" i], button[title*="Dark Mode" i]').first()
  await darkToggle.waitFor({ state: 'visible', timeout: 5000 })
  await darkToggle.click({ timeout: 5000 })
  await page.waitForTimeout(500)
  await darkToggle.click({ timeout: 5000 })
  await page.waitForTimeout(500)
} catch (e) {
  console.log('Dark toggle click failed (non-fatal, continuing):', e.message.split('\n')[0])
}

// Navigate around admin to trigger more client re-renders
await page.goto('http://localhost:3000/admin/analytics')
await page.waitForTimeout(1000)
await page.goto('http://localhost:3000/admin/products')
await page.waitForTimeout(1000)

// Verify the html element actually got the dark class before hydration on /admin
const htmlHasDark = await page.evaluate(() => document.documentElement.classList.contains('dark'))

console.log('--- Console errors ---')
console.log(consoleErrors.length === 0 ? '(none)' : consoleErrors.join('\n---\n'))
console.log('--- Page errors ---')
console.log(pageErrors.length === 0 ? '(none)' : pageErrors.join('\n---\n'))
console.log('--- html has dark class on /admin ---')
console.log(htmlHasDark)

const scriptWarningFound = consoleErrors.some(e => e.includes('script tag') || e.includes('Encountered a script'))
console.log('--- SCRIPT TAG WARNING PRESENT ---')
console.log(scriptWarningFound)

// Now check storefront pages don't get dark leaked onto <html>
await page.goto('http://localhost:3000/')
await page.waitForTimeout(500)
const storefrontHtmlHasDark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
console.log('--- html has dark class on storefront (should be false) ---')
console.log(storefrontHtmlHasDark)

await browser.close()
