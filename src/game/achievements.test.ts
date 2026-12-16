import { describe, expect, it } from 'vitest'
import { createInitialStats, recordGuess, type StatsEvent } from './statistics'
import { createInitialProgression, getTotalXp } from './progression'
import {
  ACHIEVEMENTS, createInitialAchievements, evaluateAchievements,
  getAchievementOverview, type AchievementReward,
} from './achievements'

function event(mode: StatsEvent['mode'], date: string, roundIndex: number, guessIndex: number, correct: boolean): StatsEvent {
  const timestamp = new Date(date + 'T12:00:00.000Z').toISOString()
  return { id: [mode, date, roundIndex, guessIndex].join(':'), mode, date, roundIndex, guessIndex, correct, timestamp }
}
function solvedRound(state: ReturnType<typeof createInitialStats>, mode: StatsEvent['mode'], date: string, round: number, attempts = 1) {
  let next = state
  for (let i = 1; i < attempts; i++) next = recordGuess(next, event(mode, date, round, i, false))
  return recordGuess(next, event(mode, date, round, attempts, true))
}

describe('achievement engine', () => {
  it('ships exactly 120 unique achievements with valid thresholds and rewards', () => {
    expect(ACHIEVEMENTS).toHaveLength(120)
    expect(new Set(ACHIEVEMENTS.map(item => item.id)).size).toBe(120)
    expect(ACHIEVEMENTS.every(item => item.target > 0 && item.rewards.length > 0 && item.name.trim() && item.description.trim())).toBe(true)
    expect(ACHIEVEMENTS.filter(item => item.hidden).length).toBeGreaterThanOrEqual(20)
  })

  it('unlocks first win and grants its XP once', () => {
    const stats = solvedRound(createInitialStats(), 'classic', '2026-12-15', 0)
    const result = evaluateAchievements(createInitialAchievements(), createInitialProgression(), stats, [])
    expect(result.achievements.unlocked['first-blood']).toBeDefined()
    expect(getTotalXp(result.progression)).toBe(25) // first blood + first-try bonus
    const repeated = evaluateAchievements(result.achievements, result.progression, stats, [])
    expect(getTotalXp(repeated.progression)).toBe(25)
    expect(repeated.newlyUnlocked).toHaveLength(0)
  })

  it('counts unique rounds, not guesses, as wins', () => {
    let stats = createInitialStats()
    stats = solvedRound(stats, 'classic', '2026-12-15', 0, 4)
    const result = evaluateAchievements(createInitialAchievements(), createInitialProgression(), stats, [])
    expect(result.achievements.unlocked['first-blood']).toBeDefined()
    expect(result.achievements.unlocked['ten-wins']).toBeUndefined()
  })

  it('supports future non-XP reward types without changing the engine contract', () => {
    const reward: AchievementReward = { id: 'ember-frame', type: 'profile-frame', assetId: 'frame-ember', name: 'Попеляста рамка' }
    expect(reward.type).toBe('profile-frame')
    expect(ACHIEVEMENTS.every(item => item.rewards.length > 0)).toBe(true)
  })

  it('counts repeated comeback wins individually for hidden milestones', () => {
    let stats = createInitialStats()
    stats = solvedRound(stats, 'classic', '2026-12-15', 0, 11)
    stats = solvedRound(stats, 'classic', '2026-12-15', 1, 11)
    const result = evaluateAchievements(createInitialAchievements(), createInitialProgression(), stats, [])
    expect(result.achievements.unlocked['secret-secret-comebackCount-2']).toBeDefined()
  })

  it('counts full daily completions within one mode, not across mixed modes', () => {
    let stats = createInitialStats()
    for (let day = 1; day <= 10; day++) {
      const date = '2026-12-' + String(day).padStart(2, '0')
      for (let round = 0; round < 3; round++) stats = solvedRound(stats, 'classic', date, round)
    }
    const result = evaluateAchievements(createInitialAchievements(), createInitialProgression(), stats, [])
    expect(result.achievements.unlocked['consistency-modeCompletionDays-10']).toBeDefined()
  })

  it('persists cosmetic reward grants independently from XP', () => {
    let stats = createInitialStats()
    const modes: StatsEvent['mode'][] = ['classic', 'quotes', 'abilities', 'loading-screens', 'items']
    for (const mode of modes) {
      for (let round = 0; round < 3; round++) stats = solvedRound(stats, mode, '2026-12-15', round)
    }
    const result = evaluateAchievements(createInitialAchievements(), createInitialProgression(), stats, [])
    expect(result.achievements.unlocked['full-day']).toBeDefined()
    expect(result.achievements.rewardGrants.some(grant => grant.reward.type === 'decoration')).toBe(true)
    expect(result.progression.ledger.some(reward => reward.id.startsWith('achievement:full-day:'))).toBe(true)
  })

  it('hides secret metadata until unlocked', () => {
    const overview = getAchievementOverview(createInitialAchievements(), createInitialStats(), [])
    expect(overview.hiddenCount).toBeGreaterThan(0)
    expect(overview.items.some(item => item.id === 'secret-comeback')).toBe(false)
  })

  it('tracks progress toward a threshold', () => {
    let stats = createInitialStats()
    for (let round = 0; round < 4; round++) stats = solvedRound(stats, 'classic', '2026-12-15', round)
    const overview = getAchievementOverview(createInitialAchievements(), stats, [])
    expect(overview.items.find(item => item.id === 'ten-wins')?.progress).toEqual({ current: 3, target: 10 })
  })
})

  it('unlocks the accuracy achievement at 80% only after at least 25 accepted guesses', () => {
    let stats = createInitialStats()
    for (let index = 0; index < 25; index++) {
      const date = new Date(Date.UTC(2026, 11, 1 + Math.floor(index / 3))).toISOString().slice(0, 10)
      stats = recordGuess(stats, event('classic', date, index % 3, 1, index < 20))
    }
    const result = evaluateAchievements(createInitialAchievements(), createInitialProgression(), stats, [])
    expect(result.achievements.unlocked['accuracy-80']).toBeDefined()
  })

  it('requires three consecutive full days in the same mode for the daily streak achievement', () => {
    let stats = createInitialStats()
    for (let day = 1; day <= 3; day++) {
      const date = '2026-12-0' + day
      for (let round = 0; round < 3; round++) stats = solvedRound(stats, 'quotes', date, round)
    }
    const result = evaluateAchievements(createInitialAchievements(), createInitialProgression(), stats, [])
    expect(result.achievements.unlocked['daily-streak-three']).toBeDefined()
  })


describe('achievement persistence validation', () => {
  it('rejects malformed nested unlock and reward grant records', async () => {
    const { loadAchievements, ACHIEVEMENTS_STORAGE_KEY } = await import('./achievements')
    const storage = { data: new Map<string,string>(), getItem(key:string){return this.data.get(key)??null}, setItem(key:string,value:string){this.data.set(key,value)}, removeItem(key:string){this.data.delete(key)} }
    storage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify({schemaVersion:1,catalogVersion:1,unlocked:{'first-blood':{id:'first-blood',unlockedAt:'yesterday',rewards:[]}},rewardGrants:[]}))
    storage.setItem(ACHIEVEMENTS_STORAGE_KEY+'.__schema_version','1')
    expect(loadAchievements(storage).unlocked['first-blood']).toBeUndefined()
    storage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify({schemaVersion:1,catalogVersion:1,unlocked:{},rewardGrants:[{id:'x',achievementId:'first-blood',reward:{id:'x',type:'xp',amount:-5},grantedAt:new Date().toISOString()}]}))
    expect(loadAchievements(storage).rewardGrants).toHaveLength(0)
  })

  it('does not count unknown legacy IDs toward completion', () => {
    const state = {...createInitialAchievements(), unlocked: {'not-in-catalog': {id:'not-in-catalog',unlockedAt:new Date().toISOString(),rewards:[]}}} as any
    const overview = getAchievementOverview(state, createInitialStats(), [])
    expect(overview.unlockedCount).toBe(0)
    expect(overview.completionPercent).toBe(0)
  })
})
