import { describe, expect, it } from 'vitest'
import { getLoadingScreenZoom } from './loading-screen'

describe('loading screen crop zoom', () => {
  it('starts tightly cropped and reveals progressively', () => {
    expect(getLoadingScreenZoom(0)).toBe(3.4)
    expect(getLoadingScreenZoom(1)).toBe(2.8)
    expect(getLoadingScreenZoom(2)).toBe(2.35)
    expect(getLoadingScreenZoom(3)).toBe(2.0)
    expect(getLoadingScreenZoom(4)).toBe(1.72)
    expect(getLoadingScreenZoom(5)).toBe(1.48)
    expect(getLoadingScreenZoom(6)).toBe(1.27)
    expect(getLoadingScreenZoom(7)).toBe(1.12)
    expect(getLoadingScreenZoom(8)).toBe(1.0)
  })

  it('stays at the fully revealed safe crop after unlimited attempts', () => {
    expect(getLoadingScreenZoom(9)).toBe(1.0)
    expect(getLoadingScreenZoom(100)).toBe(1.0)
    expect(getLoadingScreenZoom(100000)).toBe(1.0)
  })

  it('handles invalid counts safely', () => {
    expect(getLoadingScreenZoom(-1)).toBe(3.4)
    expect(getLoadingScreenZoom(Number.NaN)).toBe(3.4)
    expect(getLoadingScreenZoom(Number.POSITIVE_INFINITY)).toBe(3.4)
  })
})
