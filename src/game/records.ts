import type { DailyRecord } from '../types'
import { readStorageValue, readVersionedJson, writeVersionedJson, type StorageLike } from './persistence'

export type DayRecord = { rounds: DailyRecord[] }
export type Records = Record<string, DayRecord>

const CURRENT_KEY = 'dotaguess.classic.v5'
const LEGACY_KEYS = ['dotaguess.classic.v4', 'dotaguess.classic.v3', 'dotaguess.classic.v2'] as const
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function normalizeRound(value: unknown): DailyRecord | null {
  if (!isRecord(value) || !Array.isArray(value.guesses) || typeof value.solved !== 'boolean') return null
  const guesses = value.guesses.filter((id): id is number => Number.isInteger(id) && id > 0)
  if (guesses.length !== value.guesses.length || new Set(guesses).size !== guesses.length) return null
  if (value.solved && guesses.length === 0) return null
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
      const parsedDate = new Date(date + 'T00:00:00.000Z')
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) continue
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

export function isRecords(value: unknown): value is Records {
  if (!isRecord(value)) return false
  const parsed = parseRecords(JSON.stringify(value))
  return Object.keys(parsed).length === Object.keys(value).length &&
    Object.entries(parsed).every(([date, day]) => {
      const source = value[date]
      return isRecord(source) && Array.isArray(source.rounds) && source.rounds.length === day.rounds.length
    })
}

export function loadRecords(storage?: StorageLike | null): Records {
  const current = readVersionedJson(CURRENT_KEY, {
    version: 1,
    fallback: {} as Records,
    validate: isRecords,
    migrations: { 0: value => value },
  }, storage)
  if (readStorageValue(CURRENT_KEY, storage) !== null) return current

  // Older key versions are read-only migration sources. Never delete them;
  // migrate a valid legacy save forward into the current key.
  for (const key of LEGACY_KEYS) {
    const legacy = parseRecords(readStorageValue(key, storage))
    if (Object.keys(legacy).length) {
      writeVersionedJson(CURRENT_KEY, legacy, 1, storage)
      return legacy
    }
  }
  return current
}
