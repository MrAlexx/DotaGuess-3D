export type RoundLike<TGuess> = {
  guesses: readonly TGuess[]
  solved: boolean
}

export type EmptyRound<TGuess> = {
  guesses: TGuess[]
  solved: false
}

/** Creates a fresh round without mode-specific metadata. */
export function createEmptyRound<TGuess>(): EmptyRound<TGuess> {
  return { guesses: [], solved: false }
}

/** A round is available only after every preceding round has been solved. */
export function canOpenRound<TGuess>(rounds: readonly RoundLike<TGuess>[], index: number): boolean {
  if (!Number.isInteger(index) || index < 0 || index >= rounds.length) return false
  return index === 0 || rounds.slice(0, index).every(round => round.solved)
}

/**
 * Adds a unique guess immutably.
 * Returns null when the round is already solved or the guess was already submitted.
 */
export function appendGuess<TGuess, TRound extends RoundLike<TGuess>>(
  round: TRound,
  guess: TGuess,
  correct: boolean,
): TRound | null {
  if (round.solved || round.guesses.some(existing => Object.is(existing, guess))) return null
  return {
    ...round,
    guesses: [...round.guesses, guess],
    solved: correct,
  }
}

/** Replaces one round immutably while preserving the other round objects. */
export function replaceRoundAt<TRound>(
  rounds: readonly TRound[],
  index: number,
  nextRound: TRound,
): TRound[] {
  if (!Number.isInteger(index) || index < 0 || index >= rounds.length) {
    throw new RangeError('Round index is outside the round list')
  }
  const next = [...rounds]
  next[index] = nextRound
  return next
}

/** Counts solved rounds without changing their state. */
export function countSolvedRounds<TGuess>(rounds: readonly RoundLike<TGuess>[]): number {
  return rounds.reduce((count, round) => count + Number(round.solved), 0)
}
