import { describe, expect, it } from 'vitest'
import { heroLoreQuestions } from './hero-lore-questions'
import { heroLoreCandidateQuestions } from './hero-lore-candidate-questions'
const allQuestions = [...heroLoreQuestions, ...heroLoreCandidateQuestions]
const levels = [0x041d, 0x0417, 0x0415]
describe('hero lore question bank', () => {
 it('contains valid four-choice questions with unique ids and prompts', () => {
  expect(allQuestions).toHaveLength(134)
  expect(heroLoreCandidateQuestions).toHaveLength(107)
  expect(new Set(allQuestions.map(q => q.id)).size).toBe(allQuestions.length)
  expect(new Set(allQuestions.map(q => q.prompt)).size).toBe(allQuestions.length)
  for (const q of allQuestions) {
   expect(q.options).toHaveLength(4)
   expect(new Set(q.options).size).toBe(4)
   expect(q.answer).toBeGreaterThanOrEqual(0)
   expect(q.answer).toBeLessThan(4)
   expect(q.explanation.trim().length).toBeGreaterThan(10)
   expect(q.source).toMatch(/^https:\/\/www\.dota2\.com\/hero\//)
   const sourceSlug = new URL(q.source).pathname.split('/').pop()!.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()
   const heroSlug = q.hero.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()
   expect(sourceSlug).toBe(heroSlug)
   expect(levels).toContain(q.difficulty.charCodeAt(0))
   const normalizedAnswer = q.options[q.answer].toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
   const normalizedAlt = q.imageAlt.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
   if (normalizedAnswer.length > 5) expect(normalizedAlt).not.toContain(normalizedAnswer)
  }
 })
 it('assigns every question a unique local image and descriptive, non-revealing alt text', () => {
  const images = allQuestions.map(q => q.image)
  expect(images.every(Boolean)).toBe(true)
  expect(new Set(images).size).toBe(allQuestions.length)
  for (const q of allQuestions) {
   expect(q.image).toMatch(/^\/assets\/(loading-screens-full\/.+\/full|chronicles\/questions\/.+)\.webp$/)
   expect(q.imageAlt.trim().length).toBeGreaterThan(12)
  }
 })
 it('keeps correct answer positions balanced across the complete bank', () => {
  const counts = [0,1,2,3].map(n => allQuestions.filter(q => q.answer === n).length)
  expect(counts).toEqual([34,35,33,32])
  expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(3)
 })
 it('keeps the three difficulty pools visible and measurable', () => {
  const counts = Object.fromEntries(['Новачок','Знавець','Експерт'].map(level => [level, allQuestions.filter(q => q.difficulty === level).length]))
  expect(counts).toEqual({ 'Новачок': 30, 'Знавець': 66, 'Експерт': 38 })
 })
})
