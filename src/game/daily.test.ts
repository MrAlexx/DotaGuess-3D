import { describe, expect, it } from 'vitest'
import { createSeededRandom, hashDailySeed, shuffleWithRandom, utcDateKey } from './daily'
import { utcDateKey as classicUtcDateKey } from './classic'

describe('shared daily helpers', () => {
  it('uses UTC date keys regardless of local timezone', () => {
    expect(utcDateKey(new Date('2026-12-14T23:30:00-05:00'))).toBe('2026-12-15')
    expect(utcDateKey(new Date('2026-12-15T01:30:00+03:00'))).toBe('2026-12-14')
  })

  it('changes the daily key exactly at UTC midnight, not local midnight', () => {
    expect(utcDateKey(new Date('2026-12-14T23:59:59.999Z'))).toBe('2026-12-14')
    expect(utcDateKey(new Date('2026-12-15T00:00:00.000Z'))).toBe('2026-12-15')
    expect(classicUtcDateKey(new Date('2026-12-14T23:59:59.999Z'))).toBe('2026-12-14')
    expect(classicUtcDateKey(new Date('2026-12-15T00:00:00.000Z'))).toBe('2026-12-15')
  })

  it('keeps date keys stable across daylight-saving offset changes', () => {
    expect(utcDateKey(new Date('2026-03-29T00:30:00+01:00'))).toBe('2026-03-28')
    expect(utcDateKey(new Date('2026-03-29T03:30:00+02:00'))).toBe('2026-03-29')
  })

  it('hashes the same seed consistently', () => {
    expect(hashDailySeed('dotaguess-abilities-reroll-02-2026-12-13')).toBe(1372443445)
  })

  it('creates deterministic random streams', () => {
    const first = createSeededRandom('quotes-seed', 'number')
    const second = createSeededRandom('quotes-seed', 'number')
    expect([first(), first(), first()]).toEqual([second(), second(), second()])
  })

  it('preserves existing daily random sequences for both legacy paths', () => {
    const legacy = createSeededRandom('quotes-seed', 'number')
    const integer = createSeededRandom('quotes-seed', 'imul')
    expect([legacy(), legacy(), legacy()]).toEqual([integer(), integer(), integer()])
  })

  it('shuffles without mutating the original collection', () => {
    const original = [1, 2, 3, 4, 5]
    const shuffled = shuffleWithRandom(original, createSeededRandom('shuffle-test'))
    expect(original).toEqual([1, 2, 3, 4, 5])
    expect(shuffled).toHaveLength(5)
    expect([...shuffled].sort()).toEqual(original)
    expect(shuffled).toEqual(shuffleWithRandom(original, createSeededRandom('shuffle-test')))
  })
})
