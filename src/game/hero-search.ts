import type { Hero } from '../types'
import { searchHeroes } from './classic'

/** Builds the shared autocomplete list and removes heroes already submitted in this round. */
export function getAvailableHeroSuggestions(heroes: Hero[], query: string, excludedIds: readonly number[]): Hero[] {
  if (!query.trim()) return []
  const excluded = new Set(excludedIds)
  return searchHeroes(heroes, query).filter(hero => !excluded.has(hero.id))
}

/** Wraps keyboard navigation through the currently visible hero suggestions. */
export function nextHeroSuggestionIndex(current: number, length: number, direction: 1 | -1): number {
  if (length <= 0) return 0
  return (current + direction + length) % length
}

/** Enter prefers an explicitly selected hero, then the highlighted result, then a sole result. */
export function resolveHeroEnterSelection<T>(
  suggestions: readonly T[],
  activeIndex: number,
  preferred: T | null = null,
): T | null {
  return preferred ?? suggestions[activeIndex] ?? (suggestions.length === 1 ? suggestions[0] : null)
}
