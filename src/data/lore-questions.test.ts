import { describe, expect, it } from 'vitest'
import { loreQuestions } from './lore-questions'

describe('official lore question bank',()=>{
  it('contains unique, fully keyed questions',()=>{
    expect(loreQuestions.length).toBeGreaterThanOrEqual(6)
    expect(new Set(loreQuestions.map(q=>q.id)).size).toBe(loreQuestions.length)
    for(const q of loreQuestions){
      expect(q.options).toHaveLength(4)
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(q.options.length)
      expect(q.options[q.answer].trim().length).toBeGreaterThan(0)
      expect(q.explanation.trim().length).toBeGreaterThan(0)
    }
  })
  it('uses official Valve sources and explicit image-state references',()=>{
    for(const q of loreQuestions){
      expect(q.source).toMatch(/^https:\/\/www\.dota2\.com\//)
      expect(q.assetState).toMatch(/^\d{3}$/)
    }
  })
})
