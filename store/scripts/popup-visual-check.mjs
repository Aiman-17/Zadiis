import { chromium } from 'playwright'

const OUT = 'C:\\Users\\QC\\.claude\\jobs\\7480d77e\\tmp\\'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })

await page.goto('http://localhost:3000/')
await page.waitForTimeout(1500)
const dialog = page.locator('[role="dialog"]')
if (await dialog.count() > 0) {
  await dialog.screenshot({ path: OUT + 'popup-redesign-desktop.png' })
  console.log('captured desktop popup')
}

const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } })
await mobilePage.goto('http://localhost:3000/')
await mobilePage.waitForTimeout(1500)
const mDialog = mobilePage.locator('[role="dialog"]')
if (await mDialog.count() > 0) {
  await mobilePage.screenshot({ path: OUT + 'popup-redesign-mobile-full.png' })
  console.log('captured mobile popup')
}

await browser.close()
