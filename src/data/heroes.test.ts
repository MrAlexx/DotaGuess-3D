import { describe, expect, it } from 'vitest'
import heroes from './heroes.json'

describe('OpenDota hero dataset', () => {
  it('contains a useful complete roster with unique stable IDs', () => {
    expect(heroes.length).toBeGreaterThan(100)
    expect(new Set(heroes.map((hero) => hero.id)).size).toBe(heroes.length)
  })

  it('has the required fields for every hero', () => {
    for (const hero of heroes) {
      expect(hero.name.length).toBeGreaterThan(0)
      expect(['str', 'agi', 'int', 'all']).toContain(hero.attribute)
      expect(['Melee', 'Ranged']).toContain(hero.attackType)
      expect(Array.isArray(hero.roles)).toBe(true)
      expect(hero.attackRange).toBeGreaterThanOrEqual(0)
      expect(hero.moveSpeed).toBeGreaterThan(0)
    }
  })
})
