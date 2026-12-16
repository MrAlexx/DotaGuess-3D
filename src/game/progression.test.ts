import { describe, expect, it } from 'vitest'
import {
  createInitialProgression, getLevelForXp, getLevelProgress, getTotalXp,
  grantXp, grantDailyModeRewards, loadProgression, saveProgression, type ProgressionStorage,
} from './progression'

function memoryStorage(initial: Record<string, string> = {}): ProgressionStorage {
  const values = new Map(Object.entries(initial))
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value) },
    removeItem: key => { values.delete(key) },
  }
}

describe('progression XP core', () => {
  it('uses the approved level thresholds', () => {
    expect([1, 2, 3, 4, 5, 10, 15, 20].map(level => getLevelForXp(
      [0, 100, 225, 375, 550, 1800, 3675, 6175][[1, 2, 3, 4, 5, 10, 15, 20].indexOf(level)],
    ))).toEqual([1, 2, 3, 4, 5, 10, 15, 20])
  })

  it('calculates progress within the current level', () => {
    expect(getLevelProgress(150)).toEqual({
      level: 2, currentLevelXp: 100, nextLevelXp: 225,
      progressXp: 50, requiredXp: 125, progress: 0.4,
    })
    expect(getLevelProgress(0).progress).toBe(0)
  })

  it('grants XP once per stable reward ID', () => {
    const initial = createInitialProgression()
    const once = grantXp(initial, { id: 'lore:question:q1', amount: 15 })
    const twice = grantXp(once, { id: 'lore:question:q1', amount: 15 })
    expect(getTotalXp(once)).toBe(15)
    expect(twice).toBe(once)
    expect(once.ledger).toHaveLength(1)
  })

  it('rejects invalid rewards without mutating state', () => {
    const initial = createInitialProgression()
    expect(grantXp(initial, { id: '', amount: 10 })).toBe(initial)
    expect(grantXp(initial, { id: 'bad', amount: -1 })).toBe(initial)
    expect(grantXp(initial, { id: 'bad', amount: 0 })).toBe(initial)
  })

  it('persists and reloads the progression record', () => {
    const storage = memoryStorage()
    const updated = grantXp(createInitialProgression(), { id: 'test:one', amount: 25 })
    expect(saveProgression(updated, storage)).toBe(true)
    expect(getTotalXp(loadProgression(storage))).toBe(25)
  })

  it('imports legacy Lore XP and completed question claims exactly once, preserving legacy data', () => {
    const legacy = JSON.stringify({ xp: 35, completed: ['q1', 'q2'] })
    const storage = memoryStorage({ 'dotaguess.hero-lore.v1': legacy })
    const migrated = loadProgression(storage)
    expect(getTotalXp(migrated)).toBe(35)
    expect(migrated.claimedRewardIds).toEqual(['lore:question:q1', 'lore:question:q2'])
    expect(migrated.ledger.map(entry => entry.id)).toContain('migration:hero-lore:v1')
    expect(getTotalXp(grantXp(migrated, { id: 'lore:question:q1', amount: 10 }))).toBe(35)
    expect(storage.getItem('dotaguess.hero-lore.v1')).toBe(legacy)
    expect(getTotalXp(loadProgression(storage))).toBe(35)
  })

  it('does not import legacy data when a central progression record already exists', () => {
    const storage = memoryStorage({
      'dotaguess.hero-lore.v1': JSON.stringify({ xp: 35, completed: ['q1'] }),
    })
    const current = grantXp(createInitialProgression(), { id: 'new:grant', amount: 80 })
    saveProgression(current, storage)
    expect(getTotalXp(loadProgression(storage))).toBe(80)
  })

  it('merges stale page XP snapshots without overwriting rewards from another mode', () => {
    const storage = memoryStorage()
    const stalePageSnapshot = createInitialProgression()
    saveProgression(grantXp(stalePageSnapshot, { id: 'daily:quotes:2026-12-14:round:0', amount: 10 }), storage)
    saveProgression(grantXp(stalePageSnapshot, { id: 'daily:abilities:2026-12-14:round:0', amount: 10 }), storage)
    const latest = loadProgression(storage)
    expect(latest.ledger.map(entry => entry.id).sort()).toEqual([
      'daily:abilities:2026-12-14:round:0',
      'daily:quotes:2026-12-14:round:0',
    ])
    expect(getTotalXp(latest)).toBe(20)
  })

  it('marks migration evaluated even when no legacy save exists', () => {
    const storage = memoryStorage()
    const first = loadProgression(storage)
    expect(first.migrations['hero-lore-v1']).toBe(true)
    expect(getTotalXp(loadProgression(storage))).toBe(0)
  })
})

describe('daily mode progression rewards', () => {
  const empty = [{ solved: false }, { solved: false }, { solved: false }]

  it('grants 10 XP only on an unsolved-to-solved round transition', () => {
    const afterFirst = [{ solved: true }, ...empty.slice(1)]
    const rewarded = grantDailyModeRewards(createInitialProgression(), 'quotes', '2026-12-14', empty, afterFirst)
    expect(getTotalXp(rewarded)).toBe(10)
    expect(rewarded.ledger.map(entry => entry.id)).toEqual(['daily:quotes:2026-12-14:round:0'])
    expect(getTotalXp(grantDailyModeRewards(rewarded, 'quotes', '2026-12-14', afterFirst, afterFirst))).toBe(10)
  })

  it('grants a 15 XP completion bonus exactly when all three rounds become solved', () => {
    const beforeFinal = [{ solved: true }, { solved: true }, { solved: false }]
    const completed = [{ solved: true }, { solved: true }, { solved: true }]
    const state = grantDailyModeRewards(createInitialProgression(), 'classic', '2026-12-14', beforeFinal, completed)
    expect(getTotalXp(state)).toBe(25)
    expect(state.ledger.map(entry => entry.id)).toEqual([
      'daily:classic:2026-12-14:round:2',
      'daily:classic:2026-12-14:completion',
    ])
    expect(getTotalXp(grantDailyModeRewards(state, 'classic', '2026-12-14', completed, completed))).toBe(25)
  })

  it('does not award XP for wrong guesses, previously solved rounds, or incomplete days', () => {
    const oneSolved = [{ solved: true }, ...empty.slice(1)]
    const unchanged = grantDailyModeRewards(createInitialProgression(), 'abilities', '2026-12-14', oneSolved, oneSolved)
    expect(getTotalXp(unchanged)).toBe(0)
    const stillIncomplete = [{ solved: true }, { solved: false }, { solved: false }]
    expect(getTotalXp(grantDailyModeRewards(createInitialProgression(), 'loading-screens', '2026-12-14', empty, stillIncomplete))).toBe(10)
  })

  it('keeps reward IDs isolated by mode, date, and round', () => {
    let state = createInitialProgression()
    const solved = [{ solved: true }, ...empty.slice(1)]
    state = grantDailyModeRewards(state, 'quotes', '2026-12-14', empty, solved)
    state = grantDailyModeRewards(state, 'quotes', '2026-12-15', empty, solved)
    state = grantDailyModeRewards(state, 'abilities', '2026-12-14', empty, solved)
    expect(getTotalXp(state)).toBe(30)
  })
})
