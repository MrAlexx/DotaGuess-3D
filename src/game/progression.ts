import {
  readStorageValue, readVersionedJson, writeVersionedJson,
  type StorageLike,
} from './persistence'

export type XpReward = { id: string; amount: number }
export type XpLedgerEntry = XpReward
export type ProgressionState = {
  schemaVersion: 1
  ledger: XpLedgerEntry[]
  claimedRewardIds: string[]
  migrations: { 'hero-lore-v1': boolean }
}
export type LevelProgress = {
  level: number
  currentLevelXp: number
  nextLevelXp: number | null
  progressXp: number
  requiredXp: number | null
  progress: number
}
export type ProgressionStorage = StorageLike

export const PROGRESSION_STORAGE_KEY = 'dotaguess.progression.v1'
const LEGACY_LORE_STORAGE_KEY = 'dotaguess.hero-lore.v1'
const PROGRESSION_SCHEMA_VERSION = 1
const MIGRATION_REWARD_ID = 'migration:hero-lore:v1'

export function createInitialProgression(): ProgressionState {
  return {
    schemaVersion: PROGRESSION_SCHEMA_VERSION,
    ledger: [],
    claimedRewardIds: [],
    migrations: { 'hero-lore-v1': false },
  }
}

function isProgressionState(value: unknown): value is ProgressionState {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  if (item.schemaVersion !== PROGRESSION_SCHEMA_VERSION || !Array.isArray(item.ledger) ||
      !Array.isArray(item.claimedRewardIds) || typeof item.migrations !== 'object' ||
      item.migrations === null || Array.isArray(item.migrations)) return false
  if (!item.ledger.every(entry => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) return false
    const reward = entry as Record<string, unknown>
    return typeof reward.id === 'string' && reward.id.length > 0 &&
      Number.isSafeInteger(reward.amount) && Number(reward.amount) > 0
  })) return false
  if (!item.claimedRewardIds.every(id => typeof id === 'string' && id.length > 0)) return false
  return (item.migrations as Record<string, unknown>)['hero-lore-v1'] === true ||
    (item.migrations as Record<string, unknown>)['hero-lore-v1'] === false
}

function isLegacyLoreSave(value: unknown): value is { xp: number; completed: string[] } {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  return typeof item.xp === 'number' && Number.isFinite(item.xp) && item.xp >= 0 &&
    Array.isArray(item.completed) && item.completed.every(id => typeof id === 'string')
}

export function getTotalXp(state: ProgressionState): number {
  return state.ledger.reduce((total, entry) => total + entry.amount, 0)
}

export function getLevelForXp(totalXp: number): number {
  const xp = Number.isFinite(totalXp) ? Math.max(0, totalXp) : 0
  let low = 1
  let high = 2
  const threshold = (level: number) => 12.5 * (level - 1) * (level + 6)
  while (threshold(high) <= xp && high < 1_000_000) high *= 2
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2)
    if (threshold(middle) <= xp) low = middle
    else high = middle
  }
  return low
}

export function getLevelProgress(totalXp: number): LevelProgress {
  const xp = Number.isFinite(totalXp) ? Math.max(0, totalXp) : 0
  const level = getLevelForXp(xp)
  const currentLevelXp = 12.5 * (level - 1) * (level + 6)
  const nextLevelXp = 12.5 * level * (level + 7)
  const requiredXp = nextLevelXp - currentLevelXp
  const progressXp = xp - currentLevelXp
  return {
    level, currentLevelXp, nextLevelXp, progressXp, requiredXp,
    progress: Math.min(1, Math.max(0, progressXp / requiredXp)),
  }
}

export function grantXp(state: ProgressionState, reward: XpReward): ProgressionState {
  if (!reward || typeof reward.id !== 'string' || reward.id.trim().length === 0 ||
      !Number.isSafeInteger(reward.amount) || reward.amount <= 0) return state
  if (state.ledger.some(entry => entry.id === reward.id) ||
      state.claimedRewardIds.includes(reward.id)) return state
  return { ...state, ledger: [...state.ledger, { id: reward.id, amount: reward.amount }] }
}

export function mergeProgressionStates(...states: readonly ProgressionState[]): ProgressionState {
  const ledger = new Map<string, XpLedgerEntry>()
  const claimed = new Set<string>()
  let loreMigrated = false
  for (const state of states) {
    for (const entry of state.ledger) if (!ledger.has(entry.id)) ledger.set(entry.id, entry)
    for (const id of state.claimedRewardIds) claimed.add(id)
    loreMigrated ||= state.migrations['hero-lore-v1']
  }
  return {
    schemaVersion: PROGRESSION_SCHEMA_VERSION,
    ledger: [...ledger.values()],
    claimedRewardIds: [...claimed],
    migrations: { 'hero-lore-v1': loreMigrated },
  }
}

export function saveProgression(state: ProgressionState, storage?: ProgressionStorage | null): boolean {
  if (!isProgressionState(state)) return false
  // XP is an append-only ledger: union by reward ID, never replace a newer
  // persisted ledger with a stale component snapshot.
  const latest = readStorageValue(PROGRESSION_STORAGE_KEY, storage) === null ? createInitialProgression() : loadProgression(storage)
  const merged = mergeProgressionStates(latest, state)
  const changed = merged.ledger.length !== latest.ledger.length || merged.claimedRewardIds.length !== latest.claimedRewardIds.length || merged.migrations['hero-lore-v1'] !== latest.migrations['hero-lore-v1']
  const saved = changed ? writeVersionedJson(PROGRESSION_STORAGE_KEY, merged, PROGRESSION_SCHEMA_VERSION, storage) : true
  if (saved && changed && typeof window !== 'undefined' && storage == null) {
    window.dispatchEvent(new CustomEvent('dotaguess:progression-updated'))
  }
  return saved
}

export function loadProgression(storage?: ProgressionStorage | null): ProgressionState {
  const existing = readStorageValue(PROGRESSION_STORAGE_KEY, storage)
  if (existing !== null) {
    return readVersionedJson(PROGRESSION_STORAGE_KEY, {
      version: PROGRESSION_SCHEMA_VERSION,
      fallback: createInitialProgression(),
      validate: isProgressionState,
      migrations: { 0: value => value },
    }, storage)
  }

  const state = createInitialProgression()
  const rawLegacy = readStorageValue(LEGACY_LORE_STORAGE_KEY, storage)
  if (rawLegacy !== null) {
    try {
      const legacy: unknown = JSON.parse(rawLegacy)
      if (isLegacyLoreSave(legacy)) {
        if (legacy.xp > 0) state.ledger.push({ id: MIGRATION_REWARD_ID, amount: Math.floor(legacy.xp) })
        state.claimedRewardIds = [...new Set(legacy.completed.map(id => `lore:question:${id}`))]
      }
    } catch {
      // A malformed legacy save is retained untouched; the new profile starts cleanly.
    }
  }
  state.migrations['hero-lore-v1'] = true
  saveProgression(state, storage)
  return state
}

export type DailyProgressionMode = 'classic' | 'quotes' | 'abilities' | 'loading-screens' | 'items'
export type SolvedRoundState = { solved: boolean }

/** Rewards only newly solved rounds and the first completion of all three daily rounds. */
export function grantDailyModeRewards(
  state: ProgressionState,
  mode: DailyProgressionMode,
  utcDate: string,
  previousRounds: readonly SolvedRoundState[],
  nextRounds: readonly SolvedRoundState[],
): ProgressionState {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(utcDate)) return state
  const parsedDate = new Date(utcDate + 'T00:00:00.000Z')
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== utcDate) return state
  let nextState = state
  for (let index = 0; index < Math.min(3, nextRounds.length); index++) {
    if (previousRounds[index]?.solved !== true && nextRounds[index]?.solved === true) {
      nextState = grantXp(nextState, { id: 'daily:' + mode + ':' + utcDate + ':round:' + index, amount: 10 })
    }
  }
  const completedBefore = previousRounds.length >= 3 && previousRounds.slice(0, 3).every(round => round.solved)
  const completedAfter = nextRounds.length >= 3 && nextRounds.slice(0, 3).every(round => round.solved)
  if (!completedBefore && completedAfter) {
    nextState = grantXp(nextState, { id: 'daily:' + mode + ':' + utcDate + ':completion', amount: 15 })
  }
  return nextState
}
