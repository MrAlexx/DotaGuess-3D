/** Shared deterministic helpers for mode-specific daily target selection. */
export function utcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

export function hashDailySeed(value: string): number {
  let hash = 2166136261
  for (const character of value) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/**
 * Creates the legacy LCG stream used by daily modes.
 * "number" preserves Quotes' original JS multiplication behavior;
 * "imul" preserves Abilities and Loading Screens' original integer behavior.
 */
export function createSeededRandom(seedText: string, multiplication: 'number' | 'imul' = 'imul'): () => number {
  let seed = hashDailySeed(seedText)
  return () => {
    seed = (multiplication === 'imul'
      ? Math.imul(seed, 1664525) + 1013904223
      : seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function shuffleWithRandom<T>(items: readonly T[], random: () => number): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}
