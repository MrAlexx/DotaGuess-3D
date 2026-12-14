import type { DailyRecord } from '../types'

export type DayRecord = { rounds: DailyRecord[] }
export type Records = Record<string, DayRecord>

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function normalizeRound(value: unknown): DailyRecord | null {
  if (!isRecord(value) || !Array.isArray(value.guesses) || typeof value.solved !== 'boolean') return null
  const guesses = value.guesses.filter((id): id is number => Number.isInteger(id) && id > 0)
  if (guesses.length !== value.guesses.length) return null
  if (new Set(guesses).size !== guesses.length) return null
  if (value.completedAt !== undefined && typeof value.completedAt !== 'string') return null
  return {
    guesses,
    solved: value.solved,
    ...(typeof value.completedAt === 'string' ? { completedAt: value.completedAt } : {}),
  }
}

export function parseRecords(raw: string | null): Records {
  if (!raw) return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return {}
    const records: Records = {}
    for (const [date, day] of Object.entries(parsed)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRecord(day) || !Array.isArray(day.rounds)) continue
      if (day.rounds.length > 3) continue
      const rounds = day.rounds.map(normalizeRound)
      if (rounds.some(round => round === null)) continue
      records[date] = { rounds: rounds as DailyRecord[] }
    }
    return records
  } catch {
    return {}
  }
}

export function loadRecords(storage?: Pick<Storage, 'getItem'> | null): Records {
  try {
    const source = storage === undefined
      ? (typeof window === 'undefined' ? null : window.localStorage)
      : storage
    if (!source) return {}
    const current = parseRecords(source.getItem('dotaguess.classic.v5'))
    if (Object.keys(current).length) return current
    return parseRecords(source.getItem('dotaguess.classic.v4'))
  } catch {
    return {}
  }
}
