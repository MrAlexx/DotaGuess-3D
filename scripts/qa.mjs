import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import heroData from '../src/data/heroes.json' with { type: 'json' }

const baseURL = process.env.DOTAGUESS_URL ?? 'http://127.0.0.1:5173/'
const output = resolve('artifacts')
await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const errors = []
function dailyAnswer(dateKey) {
  let hash = 2166136261
  const seed = `dotaguess-classic-v2:${dateKey}`
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return heroData[(hash >>> 0) % heroData.length]
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  desktop.on('pageerror', (error) => errors.push(error.message))
  await desktop.goto(baseURL, { waitUntil: 'networkidle' })
  await desktop.screenshot({ path: resolve(output, 'desktop.png'), fullPage: true })
  if (!(await desktop.getByRole('heading', { name: 'Впізнай героя.' }).isVisible())) throw new Error('Desktop heading is missing')
  if (!(await desktop.getByText('127 ГЕРОЇВ У БАЗІ').isVisible())) throw new Error('Hero roster count is missing')

  const dateKey = await desktop.locator('.date-line b').textContent()
  const today = await desktop.evaluate(() => new Date().toISOString().slice(0, 10))
  const answer = dailyAnswer(today)
  const firstGuess = heroData.find((hero) => hero.id !== answer.id)
  const search = desktop.getByRole('searchbox', { name: 'Обери героя Dota 2' })
  await search.fill(firstGuess.name)
  await desktop.getByRole('option', { name: new RegExp(firstGuess.name) }).click()
  await desktop.getByRole('button', { name: /Зробити спробу/ }).click()
  if (await desktop.locator('.guess-table tbody tr').count() !== 1) throw new Error('First guess did not render')

  await search.fill(answer.localized_name ?? answer.name)
  await desktop.getByRole('option', { name: new RegExp(answer.localized_name ?? answer.name) }).click()
  await desktop.getByRole('button', { name: /Зробити спробу/ }).click()
  if (!(await desktop.getByText('ВИКЛИК ПРОЙДЕНО').isVisible())) throw new Error('Correct guess did not complete the daily game')
  await desktop.screenshot({ path: resolve(output, 'desktop-after-win.png'), fullPage: true })

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1 })
  mobile.on('pageerror', (error) => errors.push(error.message))
  await mobile.goto(baseURL, { waitUntil: 'networkidle' })
  const dimensions = await mobile.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }))
  await mobile.screenshot({ path: resolve(output, 'mobile.png'), fullPage: true })
  if (dimensions.page > dimensions.viewport) throw new Error(`Mobile horizontal overflow: ${JSON.stringify(dimensions)}`)
  if (errors.length) throw new Error(`Browser errors: ${errors.join('; ')}`)
  console.log(JSON.stringify({ status: 'PASS', heroCount: heroData.length, guesses: 2, dailyCompletion: 'PASS', mobile: dimensions, pageErrors: errors.length, displayedDate: dateKey }, null, 2))
} finally {
  await browser.close()
}
