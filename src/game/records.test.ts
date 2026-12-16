import { describe, expect, it } from 'vitest'
import { loadRecords, parseRecords } from './records'
import type { StorageLike } from './persistence'

function memoryStorage(initial: Record<string, string> = {}): StorageLike {
  const values = new Map(Object.entries(initial))
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value) },
    removeItem: key => { values.delete(key) },
  }
}

const legacy = {
  '2026-12-14': {
    rounds: [
      { guesses: [1, 2], solved: false },
      { guesses: [3], solved: true, completedAt: '2026-12-14T10:00:00.000Z' },
    ],
  },
}

describe('Classic record migration and persistence', () => {
  it('loads current v5 progress and keeps an empty v5 save authoritative', () => {
    const storage = memoryStorage({
      'dotaguess.classic.v5': JSON.stringify({}),
      'dotaguess.classic.v4': JSON.stringify(legacy),
    })
    expect(loadRecords(storage)).toEqual({})
  })

  it('migrates v4 progress into v5 without deleting the old save', () => {
    const storage = memoryStorage({ 'dotaguess.classic.v4': JSON.stringify(legacy) })
    expect(loadRecords(storage)).toEqual(legacy)
    expect(JSON.parse(storage.getItem('dotaguess.classic.v5')!)).toEqual(legacy)
    expect(storage.getItem('dotaguess.classic.v5.__schema_version')).toBe('1')
    expect(storage.getItem('dotaguess.classic.v4')).toBe(JSON.stringify(legacy))
  })

  it('falls back through older v3/v2 keys when newer legacy data is absent', () => {
    const storage = memoryStorage({ 'dotaguess.classic.v2': JSON.stringify(legacy) })
    expect(loadRecords(storage)).toEqual(legacy)
    expect(storage.getItem('dotaguess.classic.v5.__schema_version')).toBe('1')
    expect(storage.getItem('dotaguess.classic.v2')).toBe(JSON.stringify(legacy))
  })

  it('rejects solved rounds without a recorded winning guess', () => {
    expect(parseRecords(JSON.stringify({ '2026-12-15': { rounds: [{ guesses: [], solved: true }] } }))).toEqual({})
  })

  it('parses only real dates and unique valid hero guesses', () => {
    const parsed = parseRecords(JSON.stringify({
      ...legacy,
      '2026-99-99': { rounds: [] },
      '2026-12-15': { rounds: [{ guesses: [1, 1], solved: false }] },
    }))
    expect(parsed).toEqual(legacy)
  })

  it('does not overwrite a future-schema v5 payload from a legacy key', () => {
    const futurePayload = '{"future":true}'
    const storage = memoryStorage({
      'dotaguess.classic.v5': futurePayload,
      'dotaguess.classic.v5.__schema_version': '9',
      'dotaguess.classic.v4': JSON.stringify(legacy),
    })
    expect(loadRecords(storage)).toEqual({})
    expect(storage.getItem('dotaguess.classic.v5')).toBe(futurePayload)
    expect(storage.getItem('dotaguess.classic.v4')).toBe(JSON.stringify(legacy))
  })
})
