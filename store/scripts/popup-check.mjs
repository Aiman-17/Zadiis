import { chromium } from 'playwright'

const OUT = 'C:\\Users\\QC\\.claude\\jobs\\7480d77e\\tmp\\'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })

await page.goto('http://localhost:3000/')
await page.waitForTimeout(1500)
await page.screenshot({ path: OUT + 'popup-01-home-initial.png' })

// Is a popup visible?
const popupVisible = await page.locator('[role="dialog"]').count()
console.log('popup dialogs present on home:', popupVisible)

// Try clicking somewhere clearly outside the popup (top-left of page, header area)
await page.mouse.click(50, 50)
await page.waitForTimeout(800)
const stillOpenAfterOutsideClick = await page.locator('[role="dialog"]').count()
console.log('dialogs present after clicking outside (50,50):', stillOpenAfterOutsideClick)
await page.screenshot({ path: OUT + 'popup-02-after-outside-click.png' })

// Try pressing Escape
await page.keyboard.press('Escape')
await page.waitForTimeout(800)
const afterEscape = await page.locator('[role="dialog"]').count()
console.log('dialogs present after Escape:', afterEscape)
await page.screenshot({ path: OUT + 'popup-03-after-escape.png' })

// Navigate to /shop WITHOUT dismissing, see if popup reappears (should still be
// the sale popup if not dismissed by any of the above)
await page.goto('http://localhost:3000/shop')
await page.waitForTimeout(1500)
const onShop = await page.locator('[role="dialog"]').count()
console.log('dialogs present on /shop after navigating without dismissing:', onShop)
await page.screenshot({ path: OUT + 'popup-04-on-shop-page.png' })

// Click a product card / something unrelated on shop page to navigate away
const productLink = page.locator('a[href^="/shop/"]').first()
if (await productLink.count() > 0) {
  await productLink.click()
  await page.waitForTimeout(1500)
  const onProduct = await page.locator('[role="dialog"]').count()
  console.log('dialogs present on product page after navigating via product card:', onProduct)
  await page.screenshot({ path: OUT + 'popup-05-on-product-page.png' })
}

await browser.close()
