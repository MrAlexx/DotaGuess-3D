import fs from 'node:fs/promises'
const heroes = JSON.parse(await fs.readFile('src/data/heroes.json', 'utf8'))
const result = {}
let cursor = 0
const failures = []
async function worker() {
  while (cursor < heroes.length) {
    const hero = heroes[cursor++]
    const url = `https://www.dota2.com/datafeed/herodata?language=english&hero_id=${hero.id}`
    let data
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await fetch(url, { headers: { 'user-agent': 'DotaGuess-3.0 localization sync' } })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        data = await response.json()
        break
      } catch (error) {
        if (attempt === 3) failures.push({ heroId: hero.id, name: hero.name, error: String(error) })
        else await new Promise(resolve => setTimeout(resolve, attempt * 900))
      }
    }
    const entry = data?.result?.data?.heroes?.[0]
    for (const ability of entry?.abilities ?? []) {
      if (!ability.name) continue
      result[ability.name] = {
        title: ability.name_loc || ability.name,
        description: ability.desc_loc || '',
        heroId: hero.id,
        source: 'Valve Dota 2 datafeed'
      }
    }
    process.stdout.write(`Fetched ${hero.id}/${heroes.length}: ${hero.name}\n`)
  }
}
await Promise.all(Array.from({ length: 6 }, worker))
const output = { schemaVersion: 1, language: 'en', source: 'Valve Dota 2 official datafeed', generatedAt: new Date().toISOString(), abilityCount: Object.keys(result).length, failures, abilities: result }
await fs.writeFile('src/data/hero-abilities.en.json', JSON.stringify(output, null, 2) + '\n', 'utf8')
console.log(JSON.stringify({ heroes: heroes.length, abilityCount: output.abilityCount, failures }, null, 2))
if (failures.length) process.exitCode = 1
