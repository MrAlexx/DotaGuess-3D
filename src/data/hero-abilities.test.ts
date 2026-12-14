import { describe, expect, it } from 'vitest'
import heroes from './heroes.json'
import catalog from './hero-abilities.json'

type Entry = { heroId: number; abilities: { id: string; title: string; description: string; icon: string; kind: string }[] }

describe('hero ability catalog', () => {
  const entries = catalog as Entry[]
  it('covers every playable hero exactly once', () => {
    expect(entries).toHaveLength(127)
    expect(new Set(entries.map(entry => entry.heroId)).size).toBe(127)
    expect(new Set(entries.map(entry => entry.heroId))).toEqual(new Set((heroes as { id: number }[]).map(hero => hero.id)))
  })
  it('contains multiple real abilities for every hero', () => {
    expect(Math.min(...entries.map(entry => entry.abilities.length))).toBeGreaterThanOrEqual(3)
    expect(entries.reduce((sum, entry) => sum + entry.abilities.length, 0)).toBe(677)
  })
  it('uses localized ability names and bundled icon files', () => {
    for (const entry of entries) for (const ability of entry.abilities) {
      expect(ability.title.length).toBeGreaterThan(1)
      expect(ability.kind).toMatch(/Пасивна|Активна/)
      expect(ability.icon.startsWith('/assets/abilities/')).toBe(true)
      expect(ability.icon).toMatch(/^\/assets\/abilities\/[a-z0-9_]+\.png$/)
    }
  })
})
