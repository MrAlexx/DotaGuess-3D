import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import heroes from '../src/data/heroes.json' with { type: 'json' }
import catalog from '../src/data/hero-abilities.json' with { type: 'json' }

const heroById = new Map(heroes.map(hero => [hero.id, hero]))
const ids = new Set()
const missing = []
const invalidPng = []
const mismatchedHeroes = []
let total = 0

for (const entry of catalog) {
  const hero = heroById.get(entry.heroId)
  if (!hero || hero.name !== entry.heroName || hero.slug !== entry.heroSlug) {
    mismatchedHeroes.push({ heroId: entry.heroId, heroName: entry.heroName })
  }

  for (const ability of entry.abilities) {
    total++
    if (ids.has(ability.id)) throw new Error('Duplicate ability id: ' + ability.id)
    ids.add(ability.id)

    const assetPath = resolve('public', ability.icon.replace(/^\//, ''))
    if (!existsSync(assetPath)) {
      missing.push({ hero: entry.heroName, ability: ability.id, icon: ability.icon })
      continue
    }

    const bytes = readFileSync(assetPath)
    const validSignature = bytes.length >= 24 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
    const width = validSignature ? bytes.readUInt32BE(16) : 0
    const height = validSignature ? bytes.readUInt32BE(20) : 0
    if (!validSignature || width < 1 || height < 1) {
      invalidPng.push({ hero: entry.heroName, ability: ability.id, icon: ability.icon })
    }
  }
}

const report = {
  heroes: heroes.length,
  catalogEntries: catalog.length,
  abilities: total,
  uniqueAbilityIds: ids.size,
  missingIcons: missing.length,
  invalidPng: invalidPng.length,
  mismatchedHeroes: mismatchedHeroes.length,
}

console.log(JSON.stringify(report, null, 2))
if (missing.length || invalidPng.length || mismatchedHeroes.length || total !== 677 || catalog.length !== heroes.length) {
  console.error(JSON.stringify({ missing: missing.slice(0, 10), invalidPng: invalidPng.slice(0, 10), mismatchedHeroes: mismatchedHeroes.slice(0, 10) }, null, 2))
  process.exitCode = 1
}
