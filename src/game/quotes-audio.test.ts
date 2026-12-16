import { describe, expect, it } from 'vitest'
import { getNextVoiceClipIndex, getVoiceClipUrl, isValidVoiceClip, orderVoiceClipFallbacks } from './quotes-audio'
import voiceData from '../data/hero-voices.json'
import heroesData from '../data/heroes.json'

type VoiceHero = { id: number; clips: { event: string; file: string }[] }

describe('voice dataset integrity', () => {
  const voices = voiceData as VoiceHero[]
  const heroIds = new Set(heroesData.map(hero => hero.id))

  it('covers every current hero with a non-empty voice clip pool', () => {
    expect(voices).toHaveLength(heroesData.length)
    expect(new Set(voices.map(voice => voice.id)).size).toBe(voices.length)
    expect(voices.every(voice => heroIds.has(voice.id) && voice.clips.length > 0)).toBe(true)
  })

  it('contains only valid unique audio paths', () => {
    const clips = voices.flatMap(voice => voice.clips)
    expect(clips.length).toBe(2367)
    expect(clips.every(isValidVoiceClip)).toBe(true)
    expect(new Set(clips.map(clip => clip.file)).size).toBe(clips.length)
  })
})

describe('voice clip fallback', () => {
  const clips = [
    { event: 'first', file: 'sounds/vo/test/first.mp3' },
    { event: 'second', file: 'sounds/vo/test/second.wav' },
    { event: 'third', file: 'sounds/vo/test/third.mp3' },
  ]

  it('keeps the deterministic daily pick first and orders alternatives after it', () => {
    expect(orderVoiceClipFallbacks(clips, 'sounds/vo/test/second.wav').map(clip => clip.event))
      .toEqual(['second', 'first', 'third'])
  })

  it('removes duplicate and malformed paths from fallback candidates', () => {
    const result = orderVoiceClipFallbacks([
      ...clips,
      clips[0],
      { event: 'bad', file: '../private.mp3' },
    ], clips[0].file)
    expect(result).toHaveLength(3)
    expect(result.every(isValidVoiceClip)).toBe(true)
  })

  it('returns the next index only while a fallback remains', () => {
    expect(getNextVoiceClipIndex(0, 3)).toBe(1)
    expect(getNextVoiceClipIndex(1, 3)).toBe(2)
    expect(getNextVoiceClipIndex(2, 3)).toBeNull()
    expect(getNextVoiceClipIndex(-1, 3)).toBeNull()
  })

  it('builds safe URLs for MP3 and WAV and rejects unsafe paths', () => {
    expect(getVoiceClipUrl(clips[0].file)).toBe('https://huggingface.co/datasets/Sqls1/dota2-sounds/resolve/main/sounds/vo/test/first.mp3')
    expect(getVoiceClipUrl(clips[1].file)).toContain('/second.wav')
    expect(getVoiceClipUrl('../private.mp3')).toBeNull()
  })
})
