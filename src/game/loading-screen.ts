const ZOOM_LEVELS = [3.4, 2.8, 2.35, 2.0, 1.72, 1.48, 1.27, 1.12, 1.0] as const

/** Reveal the crop gradually, then keep it at its full safe-crop bounds indefinitely. */
export function getLoadingScreenZoom(guessCount: number): number {
  const safeCount = Number.isFinite(guessCount) ? Math.max(0, Math.floor(guessCount)) : 0
  return ZOOM_LEVELS[Math.min(safeCount, ZOOM_LEVELS.length - 1)]
}
