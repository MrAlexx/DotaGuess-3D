import { describe, expect, it } from 'vitest'
import {
  createInitialStats, getStatsSummary, loadStats, recordGuess, saveStats,
  type StatsStorage,
} from './statistics'

function memoryStorage(): StatsStorage {
  const values = new Map<string, string>()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value) },
    removeItem: key => { values.delete(key) },
  }
}

describe('cross-mode player statistics', () => {
  it('counts games, guesses, correct answers, and accuracy across modes', () => {
    let state = createInitialStats()
    state = recordGuess(state, { id: 'classic:2026-12-14:0:1', mode: 'classic', date: '2026-12-14', roundIndex: 0, guessIndex: 1, correct: false, timestamp: '2026-12-14T10:00:00.000Z' })
    state = recordGuess(state, { id: 'classic:2026-12-14:0:2', mode: 'classic', date: '2026-12-14', roundIndex: 0, guessIndex: 2, correct: true, timestamp: '2026-12-14T10:01:00.000Z' })
    state = recordGuess(state, { id: 'quotes:2026-12-14:0:1', mode: 'quotes', date: '2026-12-14', roundIndex: 0, guessIndex: 1, correct: true, timestamp: '2026-12-14T10:02:00.000Z' })
    expect(getStatsSummary(state)).toMatchObject({
      gamesPlayed: 2, roundsSolved: 2, totalGuesses: 3,
      correctGuesses: 2, accuracy: 66.67,
    })
  })

  it('does not double-count a repeated event ID', () => {
    const initial = createInitialStats()
    const event = { id: 'quotes:2026-12-14:1:1', mode: 'quotes' as const, date: '2026-12-14', roundIndex: 1, guessIndex: 1, correct: true, timestamp: '2026-12-14T10:00:00.000Z' }
    const once = recordGuess(initial, event)
    expect(recordGuess(once, event)).toBe(once)
    expect(getStatsSummary(once).totalGuesses).toBe(1)
  })

  it('breaks a streak only when an unsolved round is left behind', () => {
    let state = createInitialStats()
    const add = (mode: 'classic' | 'quotes', roundIndex: number, correct: boolean, minute: number) => {
      state = recordGuess(state, { id: mode + ':' + roundIndex + ':' + minute, mode, date: '2026-12-14', roundIndex, guessIndex: 1, correct, timestamp: '2026-12-14T10:' + String(minute).padStart(2, '0') + ':00.000Z' })
    }
    add('classic', 0, true, 0)
    add('classic', 1, true, 1)
    add('classic', 2, false, 2)
    add('quotes', 0, true, 3)
    expect(getStatsSummary(state)).toMatchObject({ currentWinStreak: 1, bestWinStreak: 2 })
  })

  it('does not break the current streak for a round that is still in progress', () => {
    let state = createInitialStats()
    state = recordGuess(state, { id: 'classic:win', mode: 'classic', date: '2026-12-14', roundIndex: 0, guessIndex: 1, correct: true, timestamp: '2026-12-14T10:00:00.000Z' })
    state = recordGuess(state, { id: 'classic:active', mode: 'classic', date: '2026-12-14', roundIndex: 1, guessIndex: 1, correct: false, timestamp: '2026-12-14T10:01:00.000Z' })
    expect(getStatsSummary(state)).toMatchObject({ currentWinStreak: 1, bestWinStreak: 1 })
  })

  it('counts daily mode completions only when all three rounds are solved', () => {
    let state = createInitialStats()
    for (let index = 0; index < 2; index++) {
      state = recordGuess(state, { id: 'abilities:' + index, mode: 'abilities', date: '2026-12-14', roundIndex: index, guessIndex: 1, correct: true, timestamp: '2026-12-14T10:0' + index + ':00.000Z' })
    }
    expect(getStatsSummary(state).dailyModeCompletions).toBe(0)
    state = recordGuess(state, { id: 'abilities:2', mode: 'abilities', date: '2026-12-14', roundIndex: 2, guessIndex: 1, correct: true, timestamp: '2026-12-14T10:02:00.000Z' })
    expect(getStatsSummary(state)).toMatchObject({ dailyCompletions: 1, dailyModeCompletions: 1, fullyCompletedDays: 0 })
  })

  it('returns a recent round history and per-mode breakdown', () => {
    let state = createInitialStats()
    state = recordGuess(state, { id: 'loading:2026-12-14:0:1', mode: 'loading-screens', date: '2026-12-14', roundIndex: 0, guessIndex: 1, correct: true, timestamp: '2026-12-14T10:00:00.000Z' })
    const summary = getStatsSummary(state)
    expect(summary.history[0]).toMatchObject({ mode: 'loading-screens', solved: true, attempts: 1 })
    expect(summary.byMode['loading-screens']).toMatchObject({ gamesPlayed: 1, roundsSolved: 1, totalGuesses: 1 })
  })

  it('persists and reloads validated statistics without losing events', () => {
    const storage = memoryStorage()
    let state = recordGuess(createInitialStats(), { id: 'classic:save', mode: 'classic', date: '2026-12-14', roundIndex: 0, guessIndex: 1, correct: true, timestamp: '2026-12-14T10:00:00.000Z' })
    expect(saveStats(state, storage)).toBe(true)
    expect(getStatsSummary(loadStats(storage))).toMatchObject({ gamesPlayed: 1, roundsSolved: 1 })
  })

  it('imports existing Classic and daily-mode records once without deleting source saves', () => {
    const storage = memoryStorage()
    storage.setItem('dotaguess.quotes.v3', JSON.stringify({
      '2026-12-14': { rounds: [
        { guesses: [11, 12], solved: true },
        { guesses: [13], solved: true },
        { guesses: [], solved: false },
      ] },
    }))
    const imported = loadStats(storage)
    expect(getStatsSummary(imported)).toMatchObject({
      gamesPlayed: 2, roundsSolved: 2, totalGuesses: 3, correctGuesses: 2,
    })
    expect(storage.getItem('dotaguess.quotes.v3')).not.toBeNull()
    saveStats(imported, storage)
    expect(getStatsSummary(loadStats(storage)).totalGuesses).toBe(3)
  })

  it('imports historical Classic rounds from the existing save key', () => {
    const storage = memoryStorage()
    storage.setItem('dotaguess.classic.v5', JSON.stringify({
      '2026-12-13': { rounds: [
        { guesses: [21, 22], solved: true, completedAt: '2026-12-13T12:00:00.000Z' },
      ] },
    }))
    const summary = getStatsSummary(loadStats(storage))
    expect(summary).toMatchObject({ gamesPlayed: 1, roundsSolved: 1, totalGuesses: 2, correctGuesses: 1 })
  })

  it('merges stale page snapshots with events saved by another mode', () => {
    const storage = memoryStorage()
    const stalePageSnapshot = createInitialStats()
    const quoteEvent = { id: 'quotes:cross-mode', mode: 'quotes' as const, date: '2026-12-14', roundIndex: 0, guessIndex: 1, correct: true, timestamp: '2026-12-14T10:00:00.000Z' }
    const abilityEvent = { id: 'abilities:cross-mode', mode: 'abilities' as const, date: '2026-12-14', roundIndex: 0, guessIndex: 1, correct: false, timestamp: '2026-12-14T10:01:00.000Z' }
    saveStats(recordGuess(stalePageSnapshot, quoteEvent), storage)
    // A different mounted mode still holds the initial snapshot.
    saveStats(recordGuess(stalePageSnapshot, abilityEvent), storage)
    expect(loadStats(storage).events.map(event => event.id).sort()).toEqual(['abilities:cross-mode', 'quotes:cross-mode'])
  })

  it('rejects malformed events and invalid dates', () => {
    const initial = createInitialStats()
    expect(recordGuess(initial, { id: '', mode: 'classic', date: '2026-99-99', roundIndex: 9, guessIndex: 0, correct: true, timestamp: 'bad' })).toBe(initial)
  })
})
