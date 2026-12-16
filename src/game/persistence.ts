export type StorageReader = Pick<Storage, 'getItem'>
export type StorageWriter = Pick<Storage, 'setItem'>
export type StorageRemover = Pick<Storage, 'removeItem'>
export type StorageLike = StorageReader & StorageWriter & StorageRemover
export type DailyRoundSave = {
  guesses: number[]
  solved: boolean
  failed?: boolean
  completedAt?: string
}
export type DailyRoundMap = Record<string, { rounds: DailyRoundSave[] }>

const SCHEMA_VERSION_SUFFIX = '.__schema_version'

export function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export function readStorageValue(key: string, storage?: StorageReader | null): string | null {
  try {
    const target = storage === undefined ? resolveStorage() : storage
    return target?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function writeStorageValue(key: string, value: string, storage?: StorageWriter | null): boolean {
  try {
    const target = storage === undefined ? resolveStorage() : storage
    if (!target) return false
    target.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function removeStorageKey(key: string, storage?: StorageRemover | null): boolean {
  try {
    const target = storage === undefined ? resolveStorage() : storage
    if (!target) return false
    target.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function readJson<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
  storage?: StorageReader | null,
): T {
  const raw = readStorageValue(key, storage)
  if (raw === null) return fallback
  try {
    const parsed: unknown = JSON.parse(raw)
    if (validate && !validate(parsed)) return fallback
    return parsed as T
  } catch {
    return fallback
  }
}

export function writeJson<T>(key: string, value: T, storage?: StorageWriter | null): boolean {
  try {
    return writeStorageValue(key, JSON.stringify(value), storage)
  } catch {
    return false
  }
}

export type JsonMigration = (value: unknown) => unknown
export type VersionedJsonOptions<T> = {
  version: number
  fallback: T
  validate: (value: unknown) => value is T
  migrations?: Record<number, JsonMigration>
}

/** Version metadata is stored beside the payload; transformed data is persisted before its marker. */
export function readVersionedJson<T>(
  key: string,
  options: VersionedJsonOptions<T>,
  storage?: StorageLike | null,
): T {
  if (!Number.isInteger(options.version) || options.version < 1) return options.fallback
  const raw = readStorageValue(key, storage)
  if (raw === null) return options.fallback
  try {
    let value: unknown = JSON.parse(raw)
    const versionRaw = readStorageValue(key + SCHEMA_VERSION_SUFFIX, storage)
    let version = versionRaw === null ? 0 : Number(versionRaw)
    if (!Number.isInteger(version) || version < 0 || version > options.version) return options.fallback
    let transformed = false
    while (version < options.version) {
      const migration = options.migrations?.[version]
      if (!migration) return options.fallback
      const previous = value
      value = migration(value)
      transformed ||= value !== previous
      version += 1
    }
    if (!options.validate(value)) return options.fallback
    if (transformed && !writeJson(key, value, storage)) return value
    writeStorageValue(key + SCHEMA_VERSION_SUFFIX, String(options.version), storage)
    return value
  } catch {
    return options.fallback
  }
}

export function writeVersionedJson<T>(
  key: string,
  value: T,
  version: number,
  storage?: StorageLike | null,
): boolean {
  if (!Number.isInteger(version) || version < 1) return false
  const existingMarker = readStorageValue(key + SCHEMA_VERSION_SUFFIX, storage)
  if (existingMarker !== null) {
    const existingVersion = Number(existingMarker)
    // Never let an older build overwrite data written by a newer schema.
    if (!Number.isInteger(existingVersion) || existingVersion < 0 || existingVersion > version) return false
  }
  if (!writeJson(key, value, storage)) return false
  // The payload is authoritative; if metadata cannot be written, the next read
  // safely treats it as legacy and validates/migrates it again.
  writeStorageValue(key + SCHEMA_VERSION_SUFFIX, String(version), storage)
  return true
}

function isUtcDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00.000Z')
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/** Runtime guard shared by daily modes; keeps old localStorage keys and payloads intact. */
export function isDailyRoundMap(value: unknown): value is DailyRoundMap {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  return Object.entries(value).every(([date, day]) => {
    if (!isUtcDateKey(date) || typeof day !== 'object' || day === null || Array.isArray(day)) return false
    const rounds = (day as { rounds?: unknown }).rounds
    if (!Array.isArray(rounds) || rounds.length > 3) return false
    return rounds.every(round => {
      if (typeof round !== 'object' || round === null || Array.isArray(round)) return false
      const item = round as Record<string, unknown>
      if (typeof item.solved !== 'boolean' || !Array.isArray(item.guesses)) return false
      if (!item.guesses.every(id => Number.isInteger(id) && Number(id) > 0)) return false
      if (new Set(item.guesses).size !== item.guesses.length) return false
      if (item.failed !== undefined && typeof item.failed !== 'boolean') return false
      if (item.completedAt !== undefined && typeof item.completedAt !== 'string') return false
      return true
    })
  })
}
