import { chromium } from 'playwright-core'
import itemData from '../src/data/items.json' with { type: 'json' }
const baseURL = process.env.DOTAGUESS_URL ?? 'http://127.0.0.1:5175/'
const today = new Date().toISOString().slice(0, 10)
const sampleItemId = itemData.items.find(item => item.status !== 'archived')?.id ?? itemData.items[0]?.id
if (!sampleItemId) throw new Error('No item available to seed Secret Shop persistence QA')
const rounds = [{ guesses: [sampleItemId], solved: false }, { guesses: [], solved: false }, { guesses: [], solved: false }]
const dailySave = { [today]: { rounds } }
const progression = { schemaVersion: 1, ledger: [{ id: 'qa:persistence:seed', amount: 20 }], claimedRewardIds: [], migrations: { 'hero-lore-v1': true } }
const cases = [
  { route: '/classic', key: 'dotaguess.classic.v5', payload: dailySave, history: '.guess-table tbody tr', count: 1 },
  { route: '/quotes', key: 'dotaguess.quotes.v3', payload: dailySave, history: '.quote-guess-list > div', count: 1 },
  { route: '/abilities', key: 'dotaguess.abilities.v3', payload: dailySave, history: '.ability-history > div > div', count: 1 },
  { route: '/loading-screen', key: 'dotaguess.loading-screen.v4', payload: dailySave, history: '.loading-screen-history > div > div', count: 1 },
  { route: '/secret-shop', key: 'dotaguess.potayna-lavka.v1', payload: dailySave, history: '.secret-shop-page .ability-history > div > div', count: 1 },
  { route: '/chronicles', key: 'dotaguess.progression.v1', payload: progression },
]
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader'] })
const errors = []
try {
  for (const test of cases) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const firstPage = await context.newPage()
    firstPage.on('pageerror', error => errors.push(test.route + ': ' + error.message))
    await firstPage.addInitScript(({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)), { key: test.key, payload: test.payload })
    const response = await firstPage.goto(new URL(test.route, baseURL).toString(), { waitUntil: 'domcontentloaded' })
    if (!response?.ok()) throw new Error('Route did not load: ' + test.route)
    await firstPage.waitForFunction(key => localStorage.getItem(key + '.__schema_version') === '1', test.key, { timeout: 15000 })
    if (test.history) {
      await firstPage.locator(test.history).first().waitFor({ state: 'attached', timeout: 15000 })
      const rows = await firstPage.locator(test.history).count()
      if (rows !== test.count) throw new Error(test.route + ' did not restore expected history row count: ' + rows)
    }
    await firstPage.close()
    const returnPage = await context.newPage()
    returnPage.on('pageerror', error => errors.push(test.route + ' reload: ' + error.message))
    await returnPage.goto(new URL(test.route, baseURL).toString(), { waitUntil: 'domcontentloaded' })
    await returnPage.waitForFunction(key => localStorage.getItem(key + '.__schema_version') === '1' && localStorage.getItem(key) !== null, test.key, { timeout: 15000 })
    if (test.history) {
      await returnPage.locator(test.history).first().waitFor({ state: 'attached', timeout: 15000 })
      const rows = await returnPage.locator(test.history).count()
      if (rows !== test.count) throw new Error(test.route + ' lost progress after reload: ' + rows)
    }
    const stored = await returnPage.evaluate(key => ({ marker: localStorage.getItem(key + '.__schema_version'), payload: localStorage.getItem(key) }), test.key)
    if (stored.marker !== '1' || !stored.payload) throw new Error(test.route + ' failed persistence marker/payload verification')
    console.log('PERSISTENCE RELOAD PASS ' + test.route)
    await context.close()
  }
  const migrationContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const migrationPage = await migrationContext.newPage()
  migrationPage.on('pageerror', error => errors.push('/chronicles legacy migration: ' + error.message))
  const legacyLore = { xp: 35, completed: ['legacy-q1', 'legacy-q2'] }
  await migrationPage.addInitScript(value => localStorage.setItem('dotaguess.hero-lore.v1', JSON.stringify(value)), legacyLore)
  await migrationPage.goto(new URL('/chronicles', baseURL).toString(), { waitUntil: 'domcontentloaded' })
  await migrationPage.waitForFunction(() => {
    const raw = localStorage.getItem('dotaguess.progression.v1')
    if (!raw || localStorage.getItem('dotaguess.progression.v1.__schema_version') !== '1') return false
    const state = JSON.parse(raw)
    return state.ledger?.some(entry => entry.id === 'migration:hero-lore:v1' && entry.amount === 35) && state.claimedRewardIds?.includes('lore:question:legacy-q1') && state.migrations?.['hero-lore-v1'] === true
  }, null, { timeout: 15000 })
  if (await migrationPage.evaluate(() => localStorage.getItem('dotaguess.hero-lore.v1')) !== JSON.stringify(legacyLore)) throw new Error('Legacy Lore save was modified or removed during migration')
  console.log('CHRONICLES LEGACY MIGRATION/PRESERVATION PASS')
  await migrationContext.close()
  if (errors.length) throw new Error('Browser page errors: ' + errors.join('; '))
  console.log(JSON.stringify({ status: 'PASS', routes: cases.length, dailyHistoryRestored: '5/5', progressionReload: 'PASS', legacyLoreMigration: 'PASS', legacySavePreserved: true, pageErrors: 0 }, null, 2))
} finally { await browser.close() }
