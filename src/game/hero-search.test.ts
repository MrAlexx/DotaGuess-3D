import { describe, expect, it } from 'vitest'
import heroesData from '../data/heroes.json'
import type { Hero } from '../types'
import { getAvailableHeroSuggestions, nextHeroSuggestionIndex, resolveHeroEnterSelection } from './hero-search'

const heroes = heroesData as Hero[]

describe('hero autocomplete helpers', () => {
  it('returns no suggestions for an empty query', () => {
    expect(getAvailableHeroSuggestions(heroes, '', [])).toEqual([])
  })

  it('filters out heroes already used in the current round', () => {
    const first = getAvailableHeroSuggestions(heroes, 'Axe', [])
    expect(first.some(hero => hero.name === 'Axe')).toBe(true)
    const excluded = getAvailableHeroSuggestions(heroes, 'Axe', [first[0].id])
    expect(excluded.some(hero => hero.id === first[0].id)).toBe(false)
  })

  it('wraps navigation in both directions', () => {
    expect(nextHeroSuggestionIndex(0, 3, -1)).toBe(2)
    expect(nextHeroSuggestionIndex(2, 3, 1)).toBe(0)
    expect(nextHeroSuggestionIndex(0, 0, 1)).toBe(0)
  })

  it('submits the highlighted suggestion on Enter', () => {
    const candidates = ['Axe', 'Drow', 'Lina']
    expect(resolveHeroEnterSelection(candidates, 1)).toBe('Drow')
  })

  it('prefers an explicitly selected hero', () => {
    expect(resolveHeroEnterSelection(['Axe', 'Drow'], 0, 'Drow')).toBe('Drow')
  })

  it('uses the only result when no explicit selection exists', () => {
    expect(resolveHeroEnterSelection(['Axe'], 8)).toBe('Axe')
  })

  it('does not guess when multiple results exist and no active item is available', () => {
    expect(resolveHeroEnterSelection(['Axe', 'Drow'], 8)).toBeNull()
  })
})
