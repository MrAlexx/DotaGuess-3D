import { describe, expect, it } from 'vitest'
import heroes from './heroes.json'
import modelIds from './hero-models.json'

const modelMap = modelIds as Record<string, string | null>

describe('3D hero model catalog', () => {
  it('maps every available Dota 2 model to the matching stable hero ID', () => {
    const mapped = heroes.filter((hero) => modelMap[String(hero.id)])
    expect(mapped.length).toBe(120)
    expect(new Set(mapped.map((hero) => modelMap[String(hero.id)])).size).toBe(120)
  })

  it('keeps unavailable models explicit instead of requesting a wrong hero', () => {
    const unavailable = heroes.filter((hero) => !modelMap[String(hero.id)]).map((hero) => hero.id)
    expect(unavailable).toEqual([2, 21, 29, 54, 104, 111, 131])
  })
})
