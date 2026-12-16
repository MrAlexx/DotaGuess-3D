import {
  isDailyRoundMap, readStorageValue, readVersionedJson, writeVersionedJson, type StorageLike,
} from './persistence'
import { loadRecords } from './records'

export type StatsMode = 'classic' | 'quotes' | 'abilities' | 'loading-screens' | 'items'
export type StatsEvent = {
  id: string
  mode: StatsMode
  date: string
  roundIndex: number
  guessIndex: number
  correct: boolean
  timestamp: string
}
export type StatisticsState = { version: 1; events: StatsEvent[] }
export type StatsStorage = StorageLike

export type ModeStats = {
  gamesPlayed: number
  roundsSolved: number
  totalGuesses: number
  correctGuesses: number
  accuracy: number
}
export type RoundHistoryEntry = {
  id: string
  mode: StatsMode
  date: string
  roundIndex: number
  attempts: number
  solved: boolean
  startedAt: string
  completedAt: string | null
}
export type StatsSummary = ModeStats & {
  currentWinStreak: number
  bestWinStreak: number
  dailyCompletions: number
  dailyModeCompletions: number
  fullyCompletedDays: number
  byMode: Record<StatsMode, ModeStats>
  history: RoundHistoryEntry[]
}

export const STATS_STORAGE_KEY = 'dotaguess.statistics.v1'
const MODES: readonly StatsMode[] = ['classic', 'quotes', 'abilities', 'loading-screens', 'items']

export function createInitialStats(): StatisticsState {
  return { version: 1, events: [] }
}

function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const parsed = new Date(date + 'T00:00:00.000Z')
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
}

function isStatsMode(value: unknown): value is StatsMode {
  return typeof value === 'string' && MODES.includes(value as StatsMode)
}

function isStatsEvent(value: unknown): value is StatsEvent {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const event = value as Record<string, unknown>
  return typeof event.id === 'string' && event.id.length > 0 && event.id.length <= 200 &&
    isStatsMode(event.mode) && typeof event.date === 'string' && isValidDate(event.date) &&
    Number.isInteger(event.roundIndex) && Number(event.roundIndex) >= 0 && Number(event.roundIndex) < 3 &&
    Number.isInteger(event.guessIndex) && Number(event.guessIndex) >= 1 && Number(event.guessIndex) <= 1000 &&
    typeof event.correct === 'boolean' && typeof event.timestamp === 'string' &&
    Number.isFinite(Date.parse(event.timestamp)) && new Date(event.timestamp).toISOString() === event.timestamp
}

export function isStatisticsState(value: unknown): value is StatisticsState {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const state = value as Record<string, unknown>
  if (state.version !== 1 || !Array.isArray(state.events)) return false
  const seen = new Set<string>()
  for (const event of state.events) {
    if (!isStatsEvent(event) || seen.has(event.id)) return false
    seen.add(event.id)
  }
  return true
}

export function recordGuess(state: StatisticsState, event: StatsEvent): StatisticsState {
  if (!isStatsEvent(event) || state.events.some(existing => existing.id === event.id)) return state
  return { version: 1, events: [...state.events, event] }
}

function importLegacyModeEvents(
  state: StatisticsState,
  mode: StatsMode,
  records: Record<string, { rounds: { guesses: number[]; solved: boolean; completedAt?: string }[] }>,
): StatisticsState {
  let imported = state
  const modeOrder = MODES.indexOf(mode)
  for (const [date, day] of Object.entries(records)) {
    if (!isValidDate(date)) continue
    day.rounds.slice(0, 3).forEach((round, roundIndex) => {
      const guesses = round.guesses.slice(0, 1000)
      guesses.forEach((_guess, index) => {
        const guessIndex = index + 1
        const isFinalCorrectGuess = round.solved && guessIndex === guesses.length
        const fallbackTime = new Date(date + 'T00:00:00.000Z').getTime() +
          (modeOrder * 3 + roundIndex) * 60 * 60 * 1000 + guessIndex * 1000
        const completedAt = round.completedAt && Number.isFinite(Date.parse(round.completedAt))
          ? Date.parse(round.completedAt)
          : fallbackTime
        const timestamp = isFinalCorrectGuess
          ? new Date(completedAt).toISOString()
          : new Date(Math.min(fallbackTime, completedAt - (guesses.length - guessIndex) * 1000)).toISOString()
        imported = recordGuess(imported, {
          id: 'import:' + mode + ':' + date + ':' + roundIndex + ':' + guessIndex,
          mode, date, roundIndex, guessIndex,
          correct: isFinalCorrectGuess,
          timestamp,
        })
      })
    })
  }
  return imported
}

function importLegacyStatistics(storage?: StatsStorage | null): StatisticsState {
  let state = importLegacyModeEvents(createInitialStats(), 'classic', loadRecords(storage))
  const keys: Record<Exclude<StatsMode, 'classic'>, string> = {
    quotes: 'dotaguess.quotes.v3',
    abilities: 'dotaguess.abilities.v3',
    'loading-screens': 'dotaguess.loading-screen.v4',
    items: 'dotaguess.potayna-lavka.v1',
  }
  for (const mode of ['quotes', 'abilities', 'loading-screens', 'items'] as const) {
    const records = readVersionedJson(keys[mode], {
      version: 1,
      fallback: {},
      validate: isDailyRoundMap,
      migrations: { 0: value => value },
    }, storage)
    state = importLegacyModeEvents(state, mode, records)
  }
  return state
}

export function loadStats(storage?: StatsStorage | null): StatisticsState {
  const existing = readStorageValue(STATS_STORAGE_KEY, storage)
  if (existing === null) return importLegacyStatistics(storage)
  return readVersionedJson(STATS_STORAGE_KEY, {
    version: 1,
    fallback: createInitialStats(),
    validate: isStatisticsState,
    migrations: { 0: value => value },
  }, storage)
}

export function mergeStatisticsStates(...states: readonly StatisticsState[]): StatisticsState {
  const byId = new Map<string, StatsEvent>()
  for (const state of states) for (const event of state.events) {
    if (!byId.has(event.id)) byId.set(event.id, event)
  }
  return { version: 1, events: [...byId.values()].sort((a, b) => a.timestamp.localeCompare(b.timestamp) || a.id.localeCompare(b.id)) }
}

export function saveStats(state: StatisticsState, storage?: StatsStorage | null): boolean {
  // Merge against the latest persisted snapshot so a mounted page cannot erase
  // events written by another game mode from an older React snapshot.
  const latest = loadStats(storage)
  const merged = mergeStatisticsStates(latest, state)
  const changed = merged.events.length !== latest.events.length
  const saved = changed ? writeVersionedJson(STATS_STORAGE_KEY, merged, 1, storage) : true
  if (saved && changed && typeof window !== 'undefined' && storage == null) {
    window.dispatchEvent(new CustomEvent('dotaguess:stats-updated'))
  }
  return saved
}

function emptyModeStats(): ModeStats {
  return { gamesPlayed: 0, roundsSolved: 0, totalGuesses: 0, correctGuesses: 0, accuracy: 0 }
}

function summarizeEvents(events: readonly StatsEvent[]): StatsSummary {
  const byMode = Object.fromEntries(MODES.map(mode => [mode, emptyModeStats()])) as Record<StatsMode, ModeStats>
  const rounds = new Map<string, RoundHistoryEntry & { lastAttemptAt: string }>()
  const dailyRounds = new Map<string, Set<number>>()
  let totalGuesses = 0
  let correctGuesses = 0

  const ordered = [...events].sort((a, b) => a.timestamp.localeCompare(b.timestamp) || a.id.localeCompare(b.id))
  for (const event of ordered) {
    totalGuesses++
    if (event.correct) correctGuesses++
    const modeStats = byMode[event.mode]
    modeStats.totalGuesses++
    if (event.correct) modeStats.correctGuesses++

    const roundId = event.mode + ':' + event.date + ':' + event.roundIndex
    let round = rounds.get(roundId)
    if (!round) {
      round = {
        id: roundId, mode: event.mode, date: event.date, roundIndex: event.roundIndex,
        attempts: 0, solved: false, startedAt: event.timestamp, completedAt: null, lastAttemptAt: event.timestamp,
      }
      rounds.set(roundId, round)
    }
    round.attempts++
    round.lastAttemptAt = event.timestamp
    if (event.correct && !round.solved) {
      round.solved = true
      round.completedAt = event.timestamp
    }
    if (round.solved) {
      const dayId = event.mode + ':' + event.date
      const solved = dailyRounds.get(dayId) ?? new Set<number>()
      solved.add(event.roundIndex)
      dailyRounds.set(dayId, solved)
    }
  }

  for (const round of rounds.values()) {
    const modeStats = byMode[round.mode]
    modeStats.gamesPlayed++
    if (round.solved) modeStats.roundsSolved++
  }
  for (const stats of Object.values(byMode)) {
    stats.accuracy = stats.totalGuesses ? Math.round(stats.correctGuesses / stats.totalGuesses * 10000) / 100 : 0
  }

  const chronologicalRounds = [...rounds.values()]
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt) || a.id.localeCompare(b.id))
  let currentWinStreak = 0
  let bestWinStreak = 0
  for (let index = 0; index < chronologicalRounds.length; index++) {
    const round = chronologicalRounds[index]
    if (round.solved) {
      currentWinStreak++
      bestWinStreak = Math.max(bestWinStreak, currentWinStreak)
      continue
    }
    // An unsolved round is considered abandoned only after another round begins.
    // This avoids breaking a streak while the player is still working on a round.
    const nextRound = chronologicalRounds.slice(index + 1).find(candidate => candidate.startedAt >= round.lastAttemptAt)
    if (nextRound) currentWinStreak = 0
  }

  const completedModeDays = [...dailyRounds.entries()].filter(([, indices]) => indices.size === 3).map(([id]) => id)
  const completedModesByDate = new Map<string, number>()
  for (const id of completedModeDays) {
    const date = id.slice(id.indexOf(':') + 1)
    completedModesByDate.set(date, (completedModesByDate.get(date) ?? 0) + 1)
  }
  const dailyModeCompletions = completedModeDays.length
  const fullyCompletedDays = [...completedModesByDate.values()].filter(count => count === MODES.length).length
  const history = [...rounds.values()]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt) || b.id.localeCompare(a.id))
    .slice(0, 50)

  return {
    gamesPlayed: rounds.size,
    roundsSolved: chronologicalRounds.filter(round => round.solved).length,
    totalGuesses,
    correctGuesses,
    accuracy: totalGuesses ? Math.round(correctGuesses / totalGuesses * 10000) / 100 : 0,
    currentWinStreak,
    bestWinStreak,
    dailyCompletions: dailyModeCompletions,
    dailyModeCompletions,
    fullyCompletedDays,
    byMode,
    history,
  }
}

export function getStatsSummary(state: StatisticsState): StatsSummary {
  return summarizeEvents(state.events)
}
