import { describe, expect, it } from 'vitest'
import { compareGuess, getCurrentStreak, getDailyHero, normalizeSearch, searchHeroes, utcDateKey } from './classic'
import type { Hero } from '../types'

const hero = (overrides: Partial<Hero> = {}): Hero => ({
  id: 1, name: 'Anti-Mage', slug: 'antimage', aliases: ['am'], attribute: 'agi',
  attackType: 'Melee', attackRange: 150, roles: ['Carry', 'Escape'], legs: 2,
  moveSpeed: 315, armor: 2, image: '', icon: '', ...overrides,
})

describe('daily puzzle', () => {
  it('uses UTC date rather than local calendar date', () => {
    expect(utcDateKey(new Date('2026-12-13T23:59:00-02:00'))).toBe('2026-12-14')
  })
  it('selects the same hero for the same day', () => {
    const heroes = [hero(), hero({ id: 2, name: 'Axe' }), hero({ id: 3, name: 'Bane' })]
    expect(getDailyHero(heroes, '2026-12-13').id).toBe(getDailyHero(heroes, '2026-12-13').id)
  })
  it('rejects an empty dataset', () => {
    expect(() => getDailyHero([], '2026-12-13')).toThrow('Hero dataset is empty')
  })
})

describe('classic feedback', () => {
  it('marks exact scalar matches and higher/lower numeric clues', () => {
    const answer = hero({ attackRange: 600, moveSpeed: 300, armor: 5 })
    const guess = hero({ attackRange: 150, moveSpeed: 350, armor: 2 })
    const result = compareGuess(guess, answer)
    expect(result.cells.attribute).toBe('correct')
    expect(result.cells.attackRange).toBe('higher')
    expect(result.cells.moveSpeed).toBe('lower')
    expect(result.cells.armor).toBe('higher')
  })
  it('marks role overlap as partial and no overlap as incorrect', () => {
    const answer = hero({ roles: ['Carry', 'Escape'] })
    expect(compareGuess(hero({ roles: ['Carry', 'Nuker'] }), answer).cells.roles).toBe('partial')
    expect(compareGuess(hero({ roles: ['Support'] }), answer).cells.roles).toBe('incorrect')
  })
  it('marks a full role-set match as correct', () => {
    expect(compareGuess(hero(), hero()).cells.roles).toBe('correct')
  })
})

describe('hero search and streaks', () => {
  it('normalizes punctuation and diacritics', () => {
    expect(normalizeSearch('  Anti-Mäge ')).toBe('antimage')
  })
  it('finds heroes by aliases', () => {
    expect(searchHeroes([hero()], 'am')[0]?.id).toBe(1)
  })
  it('keeps a streak across consecutive solved UTC days', () => {
    expect(getCurrentStreak(['2026-12-11', '2026-12-12', '2026-12-13'], '2026-12-13')).toBe(3)
    expect(getCurrentStreak(['2026-12-11'], '2026-12-13')).toBe(0)
  })
})
