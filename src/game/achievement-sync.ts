import { loadAchievements, saveAchievements, evaluateAchievements, type AchievementStorage } from './achievements'
import { loadProgression, mergeProgressionStates, saveProgression, type ProgressionState } from './progression'
import { loadStats, mergeStatisticsStates, type StatisticsState } from './statistics'

export type AchievementSyncResult = {
  progression: ProgressionState
  newlyUnlocked: ReturnType<typeof evaluateAchievements>['newlyUnlocked']
  persisted: boolean
}

/** Re-evaluates achievements from authoritative statistics and Lore claims.
 * Progression is persisted first; achievement unlocks are committed only after that succeeds.
 * If the second write fails, a later sync safely retries because XP reward IDs are idempotent.
 */
export function syncAchievementProgress(
  progression: ProgressionState,
  _stats: StatisticsState,
  storage?: AchievementStorage | null,
  now = new Date().toISOString(),
): AchievementSyncResult {
  // Never evaluate or commit from a potentially stale mounted-page snapshot.
  const currentProgression = mergeProgressionStates(loadProgression(storage), progression)
  const currentStats = mergeStatisticsStates(loadStats(storage), _stats)
  const achievements = loadAchievements(storage)
  const loreCompletedIds = [...new Set([
    ...currentProgression.claimedRewardIds,
    ...currentProgression.ledger.map(entry => entry.id),
  ].filter(id => id.startsWith('lore:question:')).map(id => id.slice('lore:question:'.length)))]

  const result = evaluateAchievements(achievements, currentProgression, currentStats, loreCompletedIds, now)
  if (result.newlyUnlocked.length === 0) {
    const unchanged = JSON.stringify(currentProgression) === JSON.stringify(progression)
    return { progression: unchanged ? progression : currentProgression, newlyUnlocked: [], persisted: true }
  }

  if (!saveProgression(result.progression, storage)) {
    return { progression, newlyUnlocked: [], persisted: false }
  }
  if (!saveAchievements(result.achievements, storage)) {
    return { progression: result.progression, newlyUnlocked: [], persisted: false }
  }
  return { progression: result.progression, newlyUnlocked: result.newlyUnlocked, persisted: true }
}
