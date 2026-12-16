import { describe, expect, it } from 'vitest'
import heroesData from '../data/heroes.json'
import voicesData from '../data/hero-voices.json'
import abilitiesData from '../data/hero-abilities.json'
import loadingData from '../data/loading-screen-pool.json'
import { createSeededRandom, shuffleWithRandom } from './daily'

const day = '2026-12-14'
function legacyHash(value: string): number {
  let hash = 2166136261
  for (const character of value) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}
function legacyRandom(seedText: string, useImul: boolean): () => number {
  let seed = legacyHash(seedText)
  return () => {
    seed = (useImul ? Math.imul(seed, 1664525) + 1013904223 : seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

describe('mode daily target compatibility', () => {
  it('keeps Quotes hero and clip assignments unchanged', () => {
    const heroes = heroesData
    const voices = voicesData
    const voiceById = new Map(voices.map(item => [item.id, item]))
    const available = heroes.filter(hero => voiceById.has(hero.id))
    const oldNext = legacyRandom(day + '|dotaguess-voices-reroll-02-2026-12-13', false)
    const oldPool = [...available]
    const oldTargets: string[] = []
    while (oldTargets.length < 3 && oldPool.length) {
      const hero = oldPool.splice(Math.floor(oldNext() * oldPool.length), 1)[0]
      const clips = voiceById.get(hero.id)!.clips
      oldTargets.push(hero.id + ':' + clips[Math.floor(oldNext() * clips.length)].file)
    }

    const next = createSeededRandom(day + '|dotaguess-voices-reroll-02-2026-12-13', 'number')
    const newPool = [...available]
    const newTargets: string[] = []
    while (newTargets.length < 3 && newPool.length) {
      const hero = newPool.splice(Math.floor(next() * newPool.length), 1)[0]
      const clips = voiceById.get(hero.id)!.clips
      newTargets.push(hero.id + ':' + clips[Math.floor(next() * clips.length)].file)
    }
    expect(newTargets).toEqual(oldTargets)
    expect(new Set(newTargets.map(item => item.split(':')[0])).size).toBe(3)
  })

  it('keeps Abilities hero and ability assignments unchanged', () => {
    const heroes = new Map(heroesData.map(hero => [hero.id, hero]))
    const oldRandom = legacyRandom(day + '|dotaguess-abilities-reroll-02-2026-12-13', true)
    const oldPool = [...abilitiesData]
    const oldTargets: string[] = []
    while (oldTargets.length < 3 && oldPool.length) {
      const entry = oldPool.splice(Math.floor(oldRandom() * oldPool.length), 1)[0]
      if (!heroes.has(entry.heroId) || !entry.abilities.length) continue
      const ability = entry.abilities[Math.floor(oldRandom() * entry.abilities.length)]
      oldTargets.push(entry.heroId + ':' + ability.id)
    }

    const next = createSeededRandom(day + '|dotaguess-abilities-reroll-02-2026-12-13')
    const newPool = [...abilitiesData]
    const newTargets: string[] = []
    while (newTargets.length < 3 && newPool.length) {
      const entry = newPool.splice(Math.floor(next() * newPool.length), 1)[0]
      if (!heroes.has(entry.heroId) || !entry.abilities.length) continue
      const ability = entry.abilities[Math.floor(next() * entry.abilities.length)]
      newTargets.push(entry.heroId + ':' + ability.id)
    }
    expect(newTargets).toEqual(oldTargets)
    expect(new Set(newTargets.map(item => item.split(':')[0])).size).toBe(3)
  })

  it('keeps Loading Screen hero and artwork assignments unchanged', () => {
    const entries = loadingData
    const entriesByHero = new Map<number, typeof entries>()
    for (const entry of entries) entriesByHero.set(entry.heroId, [...(entriesByHero.get(entry.heroId) ?? []), entry])
    const oldRandom = legacyRandom(day + '|dotaguess-loading-screen-reroll-02-2026-12-13', true)
    const oldIds = [...entriesByHero.keys()]
    for (let index = oldIds.length - 1; index > 0; index--) {
      const swap = Math.floor(oldRandom() * (index + 1))
      ;[oldIds[index], oldIds[swap]] = [oldIds[swap], oldIds[index]]
    }
    const oldTargets = oldIds.slice(0, 3).map(id => {
      const options = entriesByHero.get(id)!
      return id + ':' + options[Math.floor(oldRandom() * options.length)].image
    })

    const next = createSeededRandom(day + '|dotaguess-loading-screen-reroll-02-2026-12-13')
    const newIds = shuffleWithRandom([...entriesByHero.keys()], next)
    const newTargets = newIds.slice(0, 3).map(id => {
      const options = entriesByHero.get(id)!
      return id + ':' + options[Math.floor(next() * options.length)].image
    })
    expect(newTargets).toEqual(oldTargets)
    expect(new Set(newTargets.map(item => item.split(':')[0])).size).toBe(3)
  })
})
