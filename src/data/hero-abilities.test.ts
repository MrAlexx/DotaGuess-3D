import { describe, expect, it } from 'vitest'
import heroes from './heroes.json'
import catalog from './hero-abilities.json'
import { getAbilityHintText } from '../game/ability-description'

type Entry = { heroId: number; heroName: string; heroSlug: string; abilities: { id: string; slot: number; title: string; description: string; icon: string; kind: string }[] }

describe('hero ability catalog', () => {
  const entries = catalog as Entry[]
  it('covers every playable hero exactly once', () => {
    expect(entries).toHaveLength(127)
    expect(new Set(entries.map(entry => entry.heroId)).size).toBe(127)
    expect(new Set(entries.map(entry => entry.heroId))).toEqual(new Set((heroes as { id: number }[]).map(hero => hero.id)))
  })
  it('keeps each catalog entry matched to the exact hero id, name and slug', () => {
    for (const entry of entries) {
      const hero = (heroes as { id: number; name: string; slug: string }[]).find(item => item.id === entry.heroId)
      expect(hero).toBeDefined()
      expect(entry.heroName).toBe(hero?.name)
      expect(entry.heroSlug).toBe(hero?.slug)
    }
  })
  it('contains multiple real abilities for every hero', () => {
    expect(Math.min(...entries.map(entry => entry.abilities.length))).toBeGreaterThanOrEqual(3)
    expect(entries.reduce((sum, entry) => sum + entry.abilities.length, 0)).toBe(677)
  })
  it('never exposes unresolved localization tokens in ability hints', () => {
    for (const entry of entries) for (const ability of entry.abilities) {
      expect(getAbilityHintText(ability.description, ability.kind)).not.toMatch(/%[a-zA-Z0-9_]+%/)
    }
  })
  it('uses localized names and unique bundled icon paths', () => {
    const abilityIds = new Set<string>()
    for (const entry of entries) for (const ability of entry.abilities) {
      expect(ability.title.length).toBeGreaterThan(1)
      expect(ability.kind).toMatch(/Пасивна|Активна/)
      expect(Number.isInteger(ability.slot)).toBe(true)
      expect(ability.slot).toBeGreaterThanOrEqual(0)
      expect(ability.icon).toMatch(/^\/assets\/abilities\/[a-z0-9_]+\.png$/)
      expect(abilityIds.has(ability.id)).toBe(false)
      abilityIds.add(ability.id)
    }
    expect(abilityIds.size).toBe(677)
  })
})
