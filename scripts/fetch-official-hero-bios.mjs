import { mkdirSync, writeFileSync } from 'node:fs'
import heroes from '../src/data/heroes.json' with { type: 'json' }

const outputDir = '.work-cache'
mkdirSync(outputDir, { recursive: true })
const results = []
let nextIndex = 0
const failures = []

async function worker() {
  while (nextIndex < heroes.length) {
    const hero = heroes[nextIndex++]
    const url = `https://www.dota2.com/datafeed/herodata?language=ukrainian&hero_id=${hero.id}`
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
      if (!response.ok) throw new Error('HTTP ' + response.status)
      const json = await response.json()
      const data = json?.result?.data?.heroes?.[0]
      if (!data || data.id !== hero.id || !data.bio_loc) throw new Error('Missing localized biography')
      results.push({
        id: hero.id,
        name: hero.name,
        officialName: data.name_loc,
        bio: data.bio_loc,
        source: `https://www.dota2.com/hero/${hero.slug}`,
      })
    } catch (error) {
      failures.push({ id: hero.id, hero: hero.name, error: error.message })
    }
  }
}

await Promise.all(Array.from({ length: 8 }, worker))
results.sort((a, b) => a.id - b.id)
writeFileSync(`${outputDir}/official-hero-bios-uk.json`, JSON.stringify(results, null, 2), 'utf8')
console.log(JSON.stringify({
  requested: heroes.length,
  fetched: results.length,
  failures: failures.length,
  failures,
  output: `${outputDir}/official-hero-bios-uk.json`,
}, null, 2))
if (failures.length) process.exitCode = 1
