import { chromium, devices } from 'playwright'

const OUT = 'C:\\Users\\QC\\.claude\\jobs\\7480d77e\\tmp\\'
const browser = await chromium.launch()
const iPhone = devices['iPhone 13']

// Scenario: tap outside the popup on a touch/mobile emulated context
{
  const ctx = await browser.newContext({ ...iPhone })
  const page = await ctx.newPage()
  await page.goto('http://localhost:3000/')
  await page.waitForTimeout(1500)
  const before = await page.locator('[role="dialog"]').count()
  console.log('Mobile — popup open before:', before)
  await page.screenshot({ path: OUT + 'popup-mobile-01-open.png' })

  // Tap somewhere clearly outside the popup card (top area of the page)
  await page.touchscreen.tap(50, 100)
  await page.waitForTimeout(800)
  const afterTap = await page.locator('[role="dialog"]').count()
  console.log('Mobile — popup dialogs after tapping outside (50,100):', afterTap)
  await page.screenshot({ path: OUT + 'popup-mobile-02-after-tap.png' })

  await ctx.close()
}

// Scenario: tap a nav link on mobile (hamburger menu / shop link) while popup open
{
  const ctx = await browser.newContext({ ...iPhone })
  const page = await ctx.newPage()
  await page.goto('http://localhost:3000/')
  await page.waitForTimeout(1500)
  const before = await page.locator('[role="dialog"]').count()
  console.log('Mobile scenario 2 — popup open before:', before)

  // Try tapping a product card directly (common real customer action)
  const productLink = page.locator('a[href^="/shop/"]').first()
  const prodCount = await productLink.count()
  console.log('Mobile scenario 2 — product link found:', prodCount)
  if (prodCount > 0) {
    await productLink.tap()
    await page.waitForTimeout(1200)
    console.log('Mobile scenario 2 — URL after tap:', page.url())
    const after = await page.locator('[role="dialog"]').count()
    console.log('Mobile scenario 2 — popup dialogs after tapping product card:', after)
    await page.screenshot({ path: OUT + 'popup-mobile-03-after-productclick.png' })
  }
  await ctx.close()
}

await browser.close()
console.log('done')
