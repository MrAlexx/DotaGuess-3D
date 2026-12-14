import { describe, expect, it } from 'vitest'
import { heroLoreQuestions } from './hero-lore-questions'
import { heroLoreCandidateQuestions } from './hero-lore-candidate-questions'
const allQuestions = [...heroLoreQuestions, ...heroLoreCandidateQuestions]
const levels = [0x041d, 0x0417, 0x0415]
describe('hero lore question bank', () => {
 it('contains 27+ valid four-choice questions', () => {
  expect(allQuestions).toHaveLength(134)
  expect(heroLoreCandidateQuestions).toHaveLength(107)
  expect(new Set(heroLoreQuestions.map(q => q.hero)).size).toBeGreaterThanOrEqual(21)
  expect(new Set(allQuestions.map(q => q.id)).size).toBe(allQuestions.length)
  for (const q of allQuestions) {
   expect(q.options).toHaveLength(4)
   expect(q.answer).toBeGreaterThanOrEqual(0)
   expect(q.answer).toBeLessThan(4)
   expect(q.explanation.trim().length).toBeGreaterThan(10)
   expect(q.source).toMatch(/^https:\/\/www\.dota2\.com\//)
   expect(levels).toContain(q.difficulty.charCodeAt(0))
  }
 })
 it('assigns each question a unique local image and descriptive alt text', () => {
  const images = heroLoreQuestions.map(q => q.image)
  expect(images.every(Boolean)).toBe(true)
  expect(new Set(images).size).toBe(heroLoreQuestions.length)
  for (const q of allQuestions) {
   expect(q.image).toMatch(/^\/assets\/(loading-screens-full\/.+\/full|chronicles\/questions\/.+)\.jpg$/)
   expect(q.imageAlt.trim().length).toBeGreaterThan(12)
  }
 })
 it('balances correct answer positions across the 107-question expansion', () => {
  const counts = [0,1,2,3].map(n => heroLoreCandidateQuestions.filter(q => q.answer === n).length)
  expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1)
 })
})
