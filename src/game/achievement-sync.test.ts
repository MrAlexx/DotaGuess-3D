import { describe, expect, it } from 'vitest'
import { createInitialProgression, getTotalXp, loadProgression } from './progression'
import { createInitialStats, recordGuess, type StatsEvent } from './statistics'
import { loadAchievements } from './achievements'
import { syncAchievementProgress } from './achievement-sync'

function makeEvent(correct: boolean): StatsEvent {
  return {
    id: 'classic:2026-12-15:0:1', mode: 'classic', date: '2026-12-15',
    roundIndex: 0, guessIndex: 1, correct, timestamp: '2026-12-15T12:00:00.000Z',
  }
}
function memoryStorage(failKey?: string) {
  const values = new Map<string, string>()
  let shouldFail = Boolean(failKey)
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (key === failKey && shouldFail) { shouldFail = false; throw new Error('simulated storage failure') }
      values.set(key, value)
    },
    removeItem: (key: string) => { values.delete(key) },
  }
}

describe('achievement sync orchestration', () => {
  it('unlocks and persists achievements from the latest statistics', () => {
    const storage = memoryStorage()
    const stats = recordGuess(createInitialStats(), makeEvent(true))
    const result = syncAchievementProgress(createInitialProgression(), stats, storage, '2026-12-15T12:01:00.000Z')

    expect(result.persisted).toBe(true)
    expect(result.newlyUnlocked.map(item => item.id)).toContain('first-blood')
    expect(getTotalXp(loadProgression(storage))).toBe(25)
    expect(loadAchievements(storage).unlocked['first-blood']).toBeDefined()
  })

  it('uses completed Lore question IDs from the central progression ledger', () => {
    const storage = memoryStorage()
    const progression = {
      ...createInitialProgression(),
      ledger: [{ id: 'lore:question:oracle-origin', amount: 10 }],
    }
    const result = syncAchievementProgress(progression, createInitialStats(), storage, '2026-12-15T12:01:00.000Z')

    expect(result.newlyUnlocked.map(item => item.id)).toContain('lore-first')
    expect(getTotalXp(result.progression)).toBe(20)
  })

  it('does not grant the same achievement or XP twice', () => {
    const storage = memoryStorage()
    const stats = recordGuess(createInitialStats(), makeEvent(true))
    const first = syncAchievementProgress(createInitialProgression(), stats, storage, '2026-12-15T12:01:00.000Z')
    const second = syncAchievementProgress(first.progression, stats, storage, '2026-12-15T12:02:00.000Z')

    expect(second.newlyUnlocked).toHaveLength(0)
    expect(getTotalXp(second.progression)).toBe(25)
  })

  it('recovers safely if achievement persistence fails after XP was saved', () => {
    const storage = memoryStorage('dotaguess.achievements.v1')
    const stats = recordGuess(createInitialStats(), makeEvent(true))
    const first = syncAchievementProgress(createInitialProgression(), stats, storage, '2026-12-15T12:01:00.000Z')

    expect(first.persisted).toBe(false)
    expect(getTotalXp(first.progression)).toBe(25)
    expect(loadAchievements(storage).unlocked['first-blood']).toBeUndefined()

    const retry = syncAchievementProgress(first.progression, stats, storage, '2026-12-15T12:02:00.000Z')
    expect(retry.persisted).toBe(true)
    expect(retry.newlyUnlocked.map(item => item.id)).toContain('first-blood')
    expect(getTotalXp(retry.progression)).toBe(25)
  })
})
