import { useEffect, type Dispatch, type SetStateAction } from 'react'
import { syncAchievementProgress } from './achievement-sync'
import type { ProgressionState } from './progression'
import type { StatisticsState } from './statistics'

/** Keeps achievement unlocks synchronized with the saved account-wide game records. */
export function useAchievementSync(
  stats: StatisticsState,
  progression: ProgressionState,
  setProgression: Dispatch<SetStateAction<ProgressionState>>,
): void {
  useEffect(() => {
    const result = syncAchievementProgress(progression, stats)
    if (result.progression !== progression) {
      setProgression(result.progression)
    }
  }, [stats, progression, setProgression])
}
