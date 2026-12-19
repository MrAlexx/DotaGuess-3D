import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import heroData from '../src/data/heroes.json' with { type: 'json' }
import loadingPool from '../src/data/loading-screen-pool.json' with { type: 'json' }
import itemData from '../src/data/items.json' with { type: 'json' }

const baseURL = process.env.DOTAGUESS_URL ?? 'http://127.0.0.1:5175/'
const output = resolve('artifacts')
await mkdir(output, { recursive: true })

function hashSeed(value) {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}
function dailyAnswers(dateKey) {
  const first = heroData[hashSeed('dotaguess-classic-reroll-02:2026-12-13:' + dateKey) % heroData.length]
  const rest = heroData
    .filter(hero => hero.id !== first.id)
    .sort((a, b) =>
      hashSeed('dotaguess-classic-reroll-02b:2026-12-13:' + dateKey + ':' + a.id) -
      hashSeed('dotaguess-classic-reroll-02b:2026-12-13:' + dateKey + ':' + b.id))
    .slice(0, 2)
  return [first, ...rest]
}
function loadingScreenAnswers(dateKey) {
  let seed = hashSeed(dateKey + '|dotaguess-loading-screen-reroll-02-2026-12-13')
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
  const entriesByHero = new Map()
  for (const entry of loadingPool) entriesByHero.set(entry.heroId, [...(entriesByHero.get(entry.heroId) ?? []), entry])
  const ids = [...entriesByHero.keys()]
  for (let index = ids.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1))
    ;[ids[index], ids[swap]] = [ids[swap], ids[index]]
  }
  return ids.slice(0, 3).map(id => ({
    hero: heroData.find(hero => hero.id === id),
    art: entriesByHero.get(id)[Math.floor(random() * entriesByHero.get(id).length)],
  }))
}

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const errors = []
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  context.setDefaultTimeout(10000)

  // Route smoke tests: every supported route must mount its own page root without JS exceptions.
  const routes = [
    ['/', '.home-reset'],
    ['/classic', '#hero-search'],
    ['/quotes', '#quote-hero-search'],
    ['/abilities', '#ability-hero-search'],
    ['/loading-screen', '#loading-screen-hero-search'],
    ['/chronicles', '.hero-lore-page'],
    ['/secret-shop', '#secret-shop-search'],
    ['/models', '.model-gallery-shell'],
  ]
  for (const [route, selector] of routes) {
    console.log('ROUTE CHECK ' + route)
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(route + ': ' + error.message))
    const response = await page.goto(new URL(route, baseURL).toString(), { waitUntil: 'domcontentloaded' })
    if (!response || !response.ok()) throw new Error('Route returned a non-OK response: ' + route)
    await page.locator(selector).waitFor({ state: 'attached', timeout: 10000 })
    const pageText = await page.evaluate(() => document.body?.innerText ?? '')
    if (!pageText.trim()) throw new Error('Empty page at ' + route)
    console.log('ROUTE PASS ' + route)
    await page.close()
  }

  // Quotes audio controls and automatic fallback when the chosen clip is unavailable.
  const quotePage = await context.newPage()
  let resolveFailedAudio
  const failedAudioRequest = new Promise(resolve => { resolveFailedAudio = resolve })
  let didFailAudio = false
  await quotePage.route('https://huggingface.co/datasets/Sqls1/dota2-sounds/resolve/main/**', async route => {
    if (!didFailAudio && route.request().resourceType() === 'media') {
      didFailAudio = true
      resolveFailedAudio(route.request().url())
      await route.abort()
      return
    }
    await route.continue()
  })
  quotePage.on('pageerror', error => errors.push('/quotes audio: ' + error.message))
  await quotePage.goto(new URL('/quotes', baseURL).toString(), { waitUntil: 'domcontentloaded' })
  await quotePage.locator('audio').waitFor({ state: 'attached' })
  await quotePage.locator('.quote-replay-button').waitFor({ state: 'visible' })
  await quotePage.locator('.quote-replay-button').click()
  const failedAudioUrl = await Promise.race([
    failedAudioRequest,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Quotes audio request was not triggered')), 15000)),
  ])
  // Dispatch the media error explicitly as well: headless Chromium may keep a failed preload pending.
  await quotePage.locator('audio').evaluate(audio => audio.dispatchEvent(new Event('error')))
  await quotePage.waitForFunction(failed => {
    const audio = document.querySelector('audio')
    return Boolean(audio && audio.src && audio.src !== failed)
  }, failedAudioUrl, { timeout: 15000 })
  await quotePage.locator('.quote-replay-button').click()
  console.log('QUOTES REPLAY/FALLBACK PASS')
  await quotePage.close()

  // Ability icon fallback: simulate a missing bundled icon and ensure the hero portrait is used.
  const abilityPage = await context.newPage()
  await abilityPage.route('**/assets/abilities/**', route => route.abort())
  abilityPage.on('pageerror', error => errors.push('/abilities icon fallback: ' + error.message))
  await abilityPage.goto(new URL('/abilities', baseURL).toString(), { waitUntil: 'domcontentloaded' })
  await abilityPage.locator('.ability-icon-frame img').waitFor({ state: 'visible' })
  await abilityPage.waitForFunction(() => {
    const image = document.querySelector('.ability-icon-frame img')
    return Boolean(image && !image.src.includes('/assets/abilities/'))
  }, null, { timeout: 10000 })
  console.log('ABILITIES ICON FALLBACK PASS')
  await abilityPage.close()

  // Loading Screens: unlimited attempts, progressive crop reveal and full-art victory.
  const loadingPage = await context.newPage({ viewport: { width: 1440, height: 900 } })
  await loadingPage.addInitScript(() => { try { localStorage.removeItem('dotaguess.loading-screen.v4') } catch {} })
  loadingPage.on('pageerror', error => errors.push('/loading-screen flow: ' + error.message))
  await loadingPage.goto(new URL('/loading-screen', baseURL).toString(), { waitUntil: 'domcontentloaded' })
  const loadingToday = new Date().toISOString().slice(0, 10)
  const loadingAnswers = loadingScreenAnswers(loadingToday)
  if (loadingAnswers.length !== 3 || new Set(loadingAnswers.map(item => item.hero?.id)).size !== 3) {
    throw new Error('Loading Screen daily targets are not three unique heroes')
  }
  const loadingAnswer = loadingAnswers[0]
  const loadingSearch = loadingPage.locator('#loading-screen-hero-search')
  await loadingSearch.waitFor({ state: 'visible' })
  const loadingWrongHeroes = heroData.filter(hero => hero.id !== loadingAnswer.hero.id).slice(0, 9)
  for (let index = 0; index < loadingWrongHeroes.length; index++) {
    await loadingSearch.fill(loadingWrongHeroes[index].name)
    await loadingPage.locator('.loading-screen-suggestions [role="option"]').first().waitFor({ state: 'visible' })
    await loadingPage.locator('.loading-screen-suggestions [role="option"]').first().click()
    const rows = await loadingPage.locator('.loading-screen-history > div > div').count()
    if (rows !== index + 1) throw new Error('Loading Screen rejected attempt ' + (index + 1))
  }
  const finalZoom = await loadingPage.locator('.loading-screen-art-crop').getAttribute('style')
  if (!finalZoom?.includes('scale(1)')) throw new Error('Loading Screen crop did not reach its safe full-crop scale')
  await loadingSearch.fill(loadingAnswer.hero.name)
  await loadingPage.locator('.loading-screen-suggestions [role="option"]').filter({ hasText: loadingAnswer.hero.name }).first().click()
  await loadingPage.locator('.loading-screen-victory').waitFor({ state: 'visible', timeout: 10000 })
  const fullArt = loadingPage.locator('.loading-screen-victory-art')
  await fullArt.waitFor({ state: 'visible' })
  if (await fullArt.getAttribute('src') !== loadingAnswer.art.fullImage) {
    throw new Error('Loading Screen victory did not reveal the matching full artwork')
  }
  await fullArt.evaluate(image => image.decode())
  const loadingHistoryCount = await loadingPage.locator('.loading-screen-history > div > div').count()
  if (loadingHistoryCount !== 10) throw new Error('Loading Screen did not preserve all 10 attempts')
  console.log('LOADING SCREEN UNLIMITED ATTEMPTS/FULL REVEAL PASS')
  await loadingPage.close()

  // Full Classic daily flow, isolated from existing player progress.
  const page = await context.newPage({ viewport: { width: 1440, height: 900 } })
  await page.addInitScript(() => {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('dotaguess.')) localStorage.removeItem(key)
      }
    } catch {}
  })
  page.on('pageerror', error => errors.push('/classic flow: ' + error.message))
  await page.goto(new URL('/classic', baseURL).toString(), { waitUntil: 'domcontentloaded' })
  const today = await page.evaluate(() => new Date().toISOString().slice(0, 10))
  const answers = dailyAnswers(today)
  if (new Set(answers.map(hero => hero.id)).size !== 3) throw new Error('Daily targets are not unique')
  const search = page.locator('#hero-search')
  await search.waitFor({ state: 'visible' })

  for (let round = 0; round < 3; round++) {
    const answer = answers[round]
    const wrongHeroes = round === 0 ? heroData.filter(hero => hero.id !== answer.id).slice(0, 6) : []
    if (round === 0 && wrongHeroes.length !== 6) throw new Error('Not enough distinct wrong heroes for no-hints check')

    for (let i = 0; i < wrongHeroes.length; i++) {
      const wrong = wrongHeroes[i]
      await search.fill(wrong.name)
      await page.locator('#hero-suggestions [role="option"]').first().waitFor({ state: 'visible' })
      if (round === 0 && i === 0) {
        await search.press('Enter')
      } else {
        await page.locator('#hero-suggestions [role="option"]').first().click()
      }
      const expectedRows = i + 1
      await page.locator('.guess-table tbody tr').first().waitFor({ state: 'attached' })
      const rows = await page.locator('.guess-table tbody tr').count()
      if (rows !== expectedRows) throw new Error('Guess did not submit in round ' + (round + 1) + ', attempt ' + expectedRows)
      if (await page.locator('.hint-reveal, .progress-note').count()) {
        throw new Error('Classic must not reveal hints (round ' + (round + 1) + ', attempt ' + expectedRows + ')')
      }
    }

    await search.fill(answer.name)
    await page.locator('#hero-suggestions [role="option"]').filter({ hasText: answer.name }).first().click()
    await page.locator('.unified-victory-overlay').waitFor({ state: 'visible', timeout: 10000 })
    console.log('CLASSIC ROUND PASS ' + (round + 1) + ' (' + (wrongHeroes.length + 1) + ' attempts)')
    if (round < 2) {
      await page.locator('.level-next-button').click()
      await search.waitFor({ state: 'visible' })
    }
  }

  await page.locator('.level-next-button').click()
  await page.locator('.all-rounds-done').waitFor({ state: 'visible' })
  const classicStats = await page.locator('.stats-grid .stat-card strong').allTextContents()
  const expectedStats = ['3', '1', '3.0', '67%']
  if (JSON.stringify(classicStats) !== JSON.stringify(expectedStats)) {
    throw new Error('Classic statistics mismatch: ' + JSON.stringify(classicStats))
  }
  console.log('CLASSIC STATS PASS ' + JSON.stringify(classicStats))
  await page.screenshot({ path: resolve(output, 'classic-after-three-rounds.png'), fullPage: true })

  // Secret Shop: deterministic item targets, prior guesses and a successful solve.
  const shopItems = itemData.items.filter(item => item.status !== 'archived' && item.image && item.displayName).slice(0, 3)
  if (shopItems.length !== 3) throw new Error('Secret Shop QA requires three active catalog items')
  const shopTargets = shopItems.map(item => ({ id: item.id, name: item.name, displayName: item.displayName, image: item.image, category: item.category, neutralTier: item.neutralTier ?? null }))
  const shopPage = await context.newPage({ viewport: { width: 1440, height: 900 } })
  await shopPage.addInitScript(({ today, targets, wrongId }) => {
    localStorage.setItem('dotaguess.potayna-lavka.v1', JSON.stringify({ [today]: { rounds: [{ guesses: [wrongId], solved: false }, { guesses: [], solved: false }, { guesses: [], solved: false }], targets } }))
  }, { today: new Date().toISOString().slice(0, 10), targets: shopTargets, wrongId: shopTargets[1].id })
  shopPage.on('pageerror', error => errors.push('/secret-shop flow: ' + error.message))
  await shopPage.goto(new URL('/secret-shop', baseURL).toString(), { waitUntil: 'domcontentloaded' })
  const shopSearch = shopPage.locator('#secret-shop-search')
  await shopSearch.waitFor({ state: 'visible' })
  await shopSearch.fill(shopTargets[0].displayName)
  await shopPage.locator('.ability-suggestions [role="option"]').filter({ hasText: shopTargets[0].displayName }).first().click()
  await shopPage.locator('.secret-shop-success').waitFor({ state: 'visible', timeout: 10000 })
  if (!(await shopPage.locator('.ability-history .ability-guess-correct').count())) throw new Error('Secret Shop did not mark the correct item in its guess history')
  console.log('SECRET SHOP TARGET/WRONG GUESS/SOLVE PASS')
  await shopPage.close()

  // Chronicles: answer the first known question correctly and verify XP survives a reload.
  const lorePage = await context.newPage({ viewport: { width: 1440, height: 900 } })
  await lorePage.addInitScript(() => {
    if (sessionStorage.getItem('__dotaguess_qa_lore_reset')) return
    sessionStorage.setItem('__dotaguess_qa_lore_reset', '1')
    for (const key of ['dotaguess.progression.v1', 'dotaguess.progression.v1.__schema_version', 'dotaguess.achievements.v1', 'dotaguess.achievements.v1.__schema_version', 'dotaguess.statistics.v1', 'dotaguess.statistics.v1.__schema_version']) localStorage.removeItem(key)
  })
  lorePage.on('pageerror', error => errors.push('/chronicles flow: ' + error.message))
  await lorePage.goto(new URL('/chronicles', baseURL).toString(), { waitUntil: 'domcontentloaded' })
  await lorePage.locator('.premium-lore-setup-footer button:not([disabled])').click()
  let loreOptions = lorePage.locator('.hero-lore-options button')
  await loreOptions.first().click()
  await lorePage.locator('.premium-lore-feedback').waitFor({ state: 'visible', timeout: 10000 })
  const correctIndex = await lorePage.locator('.hero-lore-options button').evaluateAll(buttons => buttons.findIndex(button => button.classList.contains('correct')))
  if (correctIndex < 0) throw new Error('Chronicles did not mark a correct answer option')
  if (!(await lorePage.locator('.premium-lore-feedback.is-correct').count())) {
    await lorePage.reload({ waitUntil: 'domcontentloaded' })
    await lorePage.locator('.premium-lore-setup-footer button:not([disabled])').click()
    loreOptions = lorePage.locator('.hero-lore-options button')
    await loreOptions.nth(correctIndex).click()
  }
  await lorePage.locator('.premium-lore-feedback.is-correct').waitFor({ state: 'visible', timeout: 10000 })
  const earnedXp = await lorePage.locator('.hero-lore-xp strong').innerText()
  if (Number(earnedXp.replace(/[^0-9]/g, '')) <= 0) throw new Error('Chronicles did not award XP for a correct answer')
  await lorePage.reload({ waitUntil: 'domcontentloaded' })
  await lorePage.locator('.premium-lore-setup-footer button:not([disabled])').waitFor({ state: 'visible', timeout: 10000 })
  await lorePage.locator('.premium-lore-setup-footer button:not([disabled])').click()
  const restoredXp = lorePage.locator('.hero-lore-xp strong')
  await restoredXp.waitFor({ state: 'visible', timeout: 10000 })
  if ((await restoredXp.innerText()).trim() !== earnedXp.trim()) throw new Error('Chronicles XP changed after reload: ' + await restoredXp.innerText() + ' vs ' + earnedXp.trim())
  if (await lorePage.locator('.hero-lore-progress').getAttribute('aria-valuenow') !== '1') throw new Error('Chronicles did not persist the completed question')
  console.log('CHRONICLES CORRECT ANSWER/XP/RELOAD PASS')
  await lorePage.close()

  if (errors.length) throw new Error('Browser errors: ' + errors.join('; '))

  console.log(JSON.stringify({
    status: 'PASS',
    routes: routes.length,
    quotesAudioFallback: 'PASS',
    abilityIconFallback: 'PASS',
    secretShopSolve: 'PASS',
    chroniclesXpPersistence: 'PASS',
    loadingScreenUnlimitedAttempts: 10,
    loadingScreenFullReveal: 'PASS',
    classicDailyRounds: 3,
    classicNoHintsAfterSixMisses: true,
    enterSubmission: 'PASS',
    pageErrors: errors.length,
  }, null, 2))
} finally {
  await browser.close()
}

