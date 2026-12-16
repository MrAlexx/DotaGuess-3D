import { describe, expect, it } from 'vitest'
import {
  isDailyRoundMap, readJson, readStorageValue, readVersionedJson, removeStorageKey,
  writeJson, writeStorageValue, writeVersionedJson, type StorageLike,
} from './persistence'

function memoryStorage(initial: Record<string, string> = {}): StorageLike {
  const values = new Map(Object.entries(initial))
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value) },
    removeItem: key => { values.delete(key) },
  }
}

describe('safe persistence adapter', () => {
  it('reads valid JSON and validates its shape', () => {
    const storage = memoryStorage({ profile: JSON.stringify({ xp: 12 }) })
    const valid = (value: unknown): value is { xp: number } =>
      typeof value === 'object' && value !== null && 'xp' in value && typeof value.xp === 'number'
    const invalid = (_value: unknown): _value is { xp: number } => false
    expect(readJson('profile', { xp: 0 }, valid, storage)).toEqual({ xp: 12 })
    expect(readJson('profile', { xp: 0 }, invalid, storage)).toEqual({ xp: 0 })
  })

  it('returns fallback for missing or malformed JSON', () => {
    const storage = memoryStorage({ broken: '{' })
    expect(readJson('missing', [], undefined, storage)).toEqual([])
    expect(readJson('broken', [], undefined, storage)).toEqual([])
  })

  it('writes and removes JSON without throwing', () => {
    const storage = memoryStorage()
    expect(writeJson('progress', { rounds: 3 }, storage)).toBe(true)
    expect(readJson('progress', {}, undefined, storage)).toEqual({ rounds: 3 })
    expect(removeStorageKey('progress', storage)).toBe(true)
    expect(readStorageValue('progress', storage)).toBeNull()
  })

  it('handles unavailable storage and quota/security exceptions', () => {
    const unavailable: StorageLike = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('quota') },
      removeItem: () => { throw new Error('blocked') },
    }
    expect(readStorageValue('x', unavailable)).toBeNull()
    expect(writeStorageValue('x', 'y', unavailable)).toBe(false)
    expect(writeJson('x', { value: 1 }, unavailable)).toBe(false)
    expect(removeStorageKey('x', unavailable)).toBe(false)
    expect(readJson('x', 'fallback', undefined, null)).toBe('fallback')
  })

  it('accepts valid daily progress payloads', () => {
    expect(isDailyRoundMap({
      '2026-12-14': { rounds: [{ guesses: [1, 2], solved: false }, { guesses: [3], solved: true }] },
    })).toBe(true)
  })

  it('rejects malformed dates, duplicate guesses and invalid rounds', () => {
    expect(isDailyRoundMap({ yesterday: { rounds: [] } })).toBe(false)
    expect(isDailyRoundMap({ '2026-99-99': { rounds: [] } })).toBe(false)
    expect(isDailyRoundMap({ '2026-12-14': { rounds: [{ guesses: [1, 1], solved: false }] } })).toBe(false)
    expect(isDailyRoundMap({ '2026-12-14': { rounds: [{ guesses: [], solved: 'yes' }] } })).toBe(false)
    expect(isDailyRoundMap({ '2026-12-14': { rounds: Array(4).fill({ guesses: [], solved: false }) } })).toBe(false)
  })

  it('migrates a legacy unversioned payload without changing its data', () => {
    const original = { xp: 35, completed: ['q1', 'q2'] }
    const storage = memoryStorage({ progress: JSON.stringify(original) })
    const isProgress = (value: unknown): value is typeof original =>
      typeof value === 'object' && value !== null && 'xp' in value && typeof value.xp === 'number' &&
      'completed' in value && Array.isArray(value.completed)
    const result = readVersionedJson('progress', {
      version: 1, fallback: { xp: 0, completed: [] }, validate: isProgress,
      migrations: { 0: value => value },
    }, storage)
    expect(result).toEqual(original)
    expect(readStorageValue('progress', storage)).toBe(JSON.stringify(original))
    expect(readStorageValue('progress.__schema_version', storage)).toBe('1')
  })

  it('persists transformed data before advancing the schema marker', () => {
    const storage = memoryStorage({ save: JSON.stringify({ score: 4 }) })
    const isCurrent = (value: unknown): value is { score: number; completed: boolean } =>
      typeof value === 'object' && value !== null && 'score' in value &&
      typeof value.score === 'number' && 'completed' in value && typeof value.completed === 'boolean'
    const result = readVersionedJson('save', {
      version: 2, fallback: { score: 0, completed: false }, validate: isCurrent,
      migrations: {
        0: value => ({ ...(value as object), completed: false }),
        1: value => value,
      },
    }, storage)
    expect(result).toEqual({ score: 4, completed: false })
    expect(readStorageValue('save', storage)).toBe('{"score":4,"completed":false}')
    expect(readStorageValue('save.__schema_version', storage)).toBe('2')
  })

  it('rejects future schema versions and missing migration steps without overwriting data', () => {
    const future = memoryStorage({ save: '{"score":9}', 'save.__schema_version': '9' })
    const noStep = memoryStorage({ save: '{"score":9}' })
    const options = { version: 2, fallback: { score: 0 }, validate: (v: unknown): v is { score: number } =>
      typeof v === 'object' && v !== null && 'score' in v && typeof v.score === 'number' }
    expect(readVersionedJson('save', options, future)).toEqual({ score: 0 })
    expect(readVersionedJson('save', options, noStep)).toEqual({ score: 0 })
    expect(readStorageValue('save', future)).toBe('{"score":9}')
    expect(readStorageValue('save.__schema_version', future)).toBe('9')
    expect(readStorageValue('save', noStep)).toBe('{"score":9}')
    expect(readStorageValue('save.__schema_version', noStep)).toBeNull()
    expect(writeVersionedJson('save', { score: 0 }, 2, future)).toBe(false)
    expect(readStorageValue('save', future)).toBe('{"score":9}')
  })

  it('writes payload before recording its schema version', () => {
    const storage = memoryStorage()
    expect(writeVersionedJson('save', { score: 7 }, 1, storage)).toBe(true)
    expect(readStorageValue('save', storage)).toBe('{"score":7}')
    expect(readStorageValue('save.__schema_version', storage)).toBe('1')
    expect(writeVersionedJson('bad-version', {}, 0, storage)).toBe(false)
  })
})
