import { describe, expect, it } from 'vitest'
import { appendGuess, canOpenRound, countSolvedRounds, createEmptyRound, replaceRoundAt } from './round-engine'

describe('shared round engine', () => {
  it('creates independent empty rounds', () => {
    const first = createEmptyRound<number>()
    const second = createEmptyRound<number>()
    first.guesses.push(7)
    expect(second).toEqual({ guesses: [], solved: false })
  })

  it('blocks later rounds until all previous rounds are solved', () => {
    const rounds = [
      { guesses: [1], solved: true },
      { guesses: [], solved: false },
      { guesses: [], solved: false },
    ]
    expect(canOpenRound(rounds, 0)).toBe(true)
    expect(canOpenRound(rounds, 1)).toBe(true)
    expect(canOpenRound(rounds, 2)).toBe(false)
    expect(canOpenRound(rounds, -1)).toBe(false)
    expect(canOpenRound(rounds, 3)).toBe(false)
  })

  it('appends a wrong guess immutably without solving the round', () => {
    const round = { guesses: [1], solved: false, note: 'preserve metadata' }
    const next = appendGuess(round, 2, false)
    expect(next).toEqual({ guesses: [1, 2], solved: false, note: 'preserve metadata' })
    expect(round.guesses).toEqual([1])
  })

  it('marks a correct guess as solved', () => {
    expect(appendGuess({ guesses: [1], solved: false }, 2, true))
      .toEqual({ guesses: [1, 2], solved: true })
  })

  it('keeps accepting distinct guesses beyond the old eight-attempt limit', () => {
    let round = createEmptyRound<number>()
    for (let guess = 1; guess <= 20; guess++) {
      const next = appendGuess(round, guess, false)
      expect(next).not.toBeNull()
      round = next!
    }
    expect(round.guesses).toHaveLength(20)
    expect(round.solved).toBe(false)
  })

  it('rejects duplicate guesses and guesses after victory', () => {
    const round = { guesses: [1, 2], solved: false }
    expect(appendGuess(round, 2, false)).toBeNull()
    expect(appendGuess({ ...round, solved: true }, 3, true)).toBeNull()
  })

  it('replaces only the selected round', () => {
    const rounds = [
      { guesses: [1], solved: false },
      { guesses: [2], solved: false },
      { guesses: [], solved: false },
    ]
    const nextRound = { guesses: [2, 3], solved: true }
    const next = replaceRoundAt(rounds, 1, nextRound)
    expect(next).toEqual([rounds[0], nextRound, rounds[2]])
    expect(rounds[1].guesses).toEqual([2])
  })

  it('throws on an invalid round index', () => {
    expect(() => replaceRoundAt([], 0, { guesses: [], solved: false })).toThrow(RangeError)
  })

  it('counts completed rounds', () => {
    expect(countSolvedRounds([
      { guesses: [1], solved: true },
      { guesses: [], solved: false },
      { guesses: [3], solved: true },
    ])).toBe(2)
  })
})
