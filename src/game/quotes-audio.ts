export type VoiceClip = { event: string; file: string }

const DATASET_BASE = 'https://huggingface.co/datasets/Sqls1/dota2-sounds/resolve/main/'

export function isValidVoiceClip(value: unknown): value is VoiceClip {
  if (typeof value !== 'object' || value === null) return false
  const clip = value as Record<string, unknown>
  return typeof clip.event === 'string' && clip.event.trim().length > 0 &&
    typeof clip.file === 'string' && /^sounds\/vo\/[a-z0-9_/-]+\.(?:mp3|wav)$/i.test(clip.file) &&
    !clip.file.includes('..')
}

/** Keeps the deterministic daily pick first, then provides unique fallback clips. */
export function orderVoiceClipFallbacks(clips: readonly VoiceClip[], selectedFile: string): VoiceClip[] {
  const unique = new Map<string, VoiceClip>()
  for (const clip of clips) {
    if (isValidVoiceClip(clip) && !unique.has(clip.file)) unique.set(clip.file, clip)
  }
  const selected = unique.get(selectedFile)
  if (!selected) return [...unique.values()].slice(0, 3)
  return [selected, ...[...unique.values()].filter(clip => clip.file !== selectedFile)].slice(0, 3)
}

export function getNextVoiceClipIndex(currentIndex: number, clipCount: number): number | null {
  if (!Number.isInteger(currentIndex) || !Number.isInteger(clipCount) || currentIndex < 0 || clipCount < 0) return null
  return currentIndex + 1 < clipCount ? currentIndex + 1 : null
}

export function getVoiceClipUrl(file: string): string | null {
  if (!isValidVoiceClip({ event: 'validation', file })) return null
  return DATASET_BASE + file.split('/').map(encodeURIComponent).join('/')
}
