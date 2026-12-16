import { useCallback, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { nextHeroSuggestionIndex, resolveHeroEnterSelection } from './hero-search'

/** Shared keyboard behavior for every hero autocomplete field. */
export function useHeroSearchKeyboard<T>(
  suggestions: readonly T[],
  onSubmit: (hero: T) => void,
  onEscape: () => void,
  getPreferred?: () => T | null,
) {
  const [activeIndex, setActiveIndex] = useState(0)

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault()
      setActiveIndex(index => nextHeroSuggestionIndex(index, suggestions.length, 1))
    } else if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault()
      setActiveIndex(index => nextHeroSuggestionIndex(index, suggestions.length, -1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const hero = resolveHeroEnterSelection(suggestions, activeIndex, getPreferred?.() ?? null)
      if (hero) onSubmit(hero)
    } else if (event.key === 'Escape') {
      onEscape()
      setActiveIndex(0)
    }
  }, [suggestions, activeIndex, onSubmit, onEscape, getPreferred])

  return { activeIndex, setActiveIndex, onKeyDown }
}
