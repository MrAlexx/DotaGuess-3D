import { chromium } from 'playwright-core'
import { resolve } from 'node:path'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const errors = []

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } })
  page.setDefaultTimeout(10000)
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => localStorage.clear())
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' })
  await page.locator('.home-chronicles-cta button').first().click()
  await page.locator('.hero-lore-setup-footer button').click()
  await page.locator('.hero-lore-options button').first().waitFor()

  const tiles = await page.locator('.hero-lore-options button').evaluateAll(buttons =>
    buttons.map(button => ({
      label: button.innerText.trim(),
      image: getComputedStyle(button).backgroundImage,
      position: getComputedStyle(button).backgroundPosition,
      width: Math.round(button.getBoundingClientRect().width),
      height: Math.round(button.getBoundingClientRect().height),
    })),
  )
  if (tiles.length !== 4) throw new Error('Expected exactly four answer tiles')
  if (tiles.some(tile => !tile.image.includes('/assets/loading-screens-full/'))) {
    throw new Error('Question image is not applied to all four tiles')
  }
  if (await page.locator('.hero-lore-question-art').count()) {
    throw new Error('The old standalone question image is still rendered')
  }
  await page.screenshot({
    path: resolve('artifacts/hero-lore-sliced-art-desktop.png'),
    fullPage: true,
  })

  await page.locator('.hero-lore-options button').first().click()
  await page.locator('.hero-lore-feedback').waitFor()

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    deviceScaleFactor: 1,
  })
  mobile.on('pageerror', error => errors.push(error.message))
  await mobile.addInitScript(() => localStorage.clear())
  await mobile.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' })
  await mobile.locator('.home-chronicles-cta button').first().click()
  await mobile.locator('.hero-lore-setup-footer button').click()
  const dimensions = await mobile.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }))
  const mobileTiles = await mobile.locator('.hero-lore-options button').count()
  await mobile.screenshot({
    path: resolve('artifacts/hero-lore-sliced-art-mobile.png'),
    fullPage: true,
  })
  if (dimensions.scroll > dimensions.viewport) {
    throw new Error('Mobile horizontal overflow: ' + JSON.stringify(dimensions))
  }
  if (mobileTiles !== 4) throw new Error('Mobile layout does not render four answer tiles')
  if (errors.length) throw new Error('Browser errors: ' + errors.join('; '))

  console.log(JSON.stringify({
    status: 'PASS',
    desktopTiles: tiles,
    mobile: dimensions,
    mobileTiles,
    pageErrors: errors.length,
  }))
} finally {
  await browser.close()
}
