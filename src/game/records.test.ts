import { describe, expect, it } from 'vitest'
import { loadRecords, parseRecords } from './records'

const day = { rounds: [{ guesses: [1, 2], solved: false }, { guesses: [3], solved: true, completedAt: '2026-12-14T08:00:00.000Z' }, { guesses: [], solved: false }] }

describe('Classic records persistence', () => {
  it('restores valid current-version progress', () => {
    const storage = { getItem: (key: string) => key.endsWith('.v5') ? JSON.stringify({ '2026-12-14': day }) : null }
    expect(loadRecords(storage)).toEqual({ '2026-12-14': day })
  })

  it('migrates valid v4 progress when v5 is empty', () => {
    const storage = { getItem: (key: string) => key.endsWith('.v4') ? JSON.stringify({ '2026-12-14': day }) : null }
    expect(loadRecords(storage)).toEqual({ '2026-12-14': day })
  })

  it('prefers v5 over v4', () => {
    const current = { '2026-12-14': day }
    const storage = { getItem: (key: string) => key.endsWith('.v5') ? JSON.stringify(current) : JSON.stringify({}) }
    expect(loadRecords(storage)).toEqual(current)
  })

  it('returns empty progress for malformed JSON', () => {
    expect(parseRecords('{broken')).toEqual({})
  })

  it('ignores invalid dates and malformed rounds without throwing', () => {
    expect(parseRecords(JSON.stringify({
      'not-a-date': day,
      '2026-12-14': { rounds: [{ guesses: ['wrong'], solved: false }] },
    }))).toEqual({})
  })

  it('does not access storage when unavailable', () => {
    expect(loadRecords(null)).toEqual({})
  })
})
