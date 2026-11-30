import { chromium } from 'playwright'

const OUT = 'C:\\Users\\QC\\.claude\\jobs\\7480d77e\\tmp\\'
const browser = await chromium.launch()

async function freshPage() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await ctx.newPage()
  return { ctx, page }
}

// Scenario A: click a real header nav link while popup is open
{
  const { ctx, page } = await freshPage()
  await page.goto('http://localhost:3000/')
  await page.waitForTimeout(1500)
  const before = await page.locator('[role="dialog"]').count()
  const navLink = page.locator('header a[href="/shop"], nav a[href="/shop"]').first()
  const navCount = await navLink.count()
  console.log('Scenario A — popup open before:', before, '| Shop nav link found:', navCount)
  if (navCount > 0 && before > 0) {
    await navLink.click()
    await page.waitForTimeout(1200)
    console.log('Scenario A — URL after clicking Shop nav link:', page.url())
    const afterCount = await page.locator('[role="dialog"]').count()
    console.log('Scenario A — popup dialogs present after clicking Shop nav link:', afterCount)
    await page.screenshot({ path: OUT + 'popupA-after-navclick.png' })
  }
  await ctx.close()
}

// Scenario B: click a product card while popup is open (no prior outside click)
{
  const { ctx, page } = await freshPage()
  await page.goto('http://localhost:3000/')
  await page.waitForTimeout(1500)
  const before = await page.locator('[role="dialog"]').count()
  const productLink = page.locator('a[href^="/shop/"]').first()
  const prodCount = await productLink.count()
  console.log('Scenario B — popup open before:', before, '| product link found:', prodCount)
  if (prodCount > 0 && before > 0) {
    await productLink.click()
    await page.waitForTimeout(1500)
    console.log('Scenario B — URL after clicking product card:', page.url())
    const afterCount = await page.locator('[role="dialog"]').count()
    console.log('Scenario B — popup dialogs present after clicking product card:', afterCount)
    await page.screenshot({ path: OUT + 'popupB-after-productclick.png' })
  }
  await ctx.close()
}

// Scenario C: just scroll the page while popup is open, does it persist through scroll?
{
  const { ctx, page } = await freshPage()
  await page.goto('http://localhost:3000/')
  await page.waitForTimeout(1500)
  const before = await page.locator('[role="dialog"]').count()
  await page.mouse.wheel(0, 1200)
  await page.waitForTimeout(800)
  const afterScroll = await page.locator('[role="dialog"]').count()
  console.log('Scenario C — popup before scroll:', before, '| after scroll:', afterScroll)
  await page.screenshot({ path: OUT + 'popupC-after-scroll.png' })
  await ctx.close()
}

await browser.close()
console.log('done')
