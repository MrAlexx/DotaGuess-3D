import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import heroes from '../src/data/heroes.json' with { type: 'json' }
import { heroLoreQuestions } from '../src/data/hero-lore-questions.ts'
import { heroLoreCandidateQuestions } from '../src/data/hero-lore-candidate-questions.ts'
import { loreQuestions as comicQuestions } from '../src/data/lore-questions.ts'

const questions = [...heroLoreQuestions, ...heroLoreCandidateQuestions]
const heroNames = new Set(heroes.map(hero => hero.name))
const ids = new Set()
const prompts = new Set()
const images = new Set()
const sources = new Set()
const issues = []
const difficulty = { Новачок: 0, Знавець: 0, Експерт: 0 }
const answers = [0, 0, 0, 0]
const normalize = value => String(value).toLocaleLowerCase('uk-UA').replace(/[^\p{L}\p{N}]/gu, '')

for (const question of questions) {
  if (ids.has(question.id)) issues.push('Duplicate question id: ' + question.id)
  ids.add(question.id)
  if (prompts.has(question.prompt)) issues.push('Duplicate prompt: ' + question.id)
  prompts.add(question.prompt)
  if (!Array.isArray(question.options) || question.options.length !== 4 ||
      new Set(question.options).size !== 4 || !Number.isInteger(question.answer) ||
      question.answer < 0 || question.answer > 3) issues.push('Invalid options/answer: ' + question.id)
  if (!difficulty.hasOwnProperty(question.difficulty)) issues.push('Unknown difficulty: ' + question.id)
  else difficulty[question.difficulty]++
  if (Number.isInteger(question.answer)) answers[question.answer]++

  const source = new URL(question.source)
  const sourceSlug = normalize(source.pathname.split('/').filter(Boolean).pop())
  if (source.hostname !== 'www.dota2.com' || !source.pathname.startsWith('/hero/')) issues.push('Non-hero official source: ' + question.id)
  if (sourceSlug !== normalize(question.hero)) issues.push('Source/hero mismatch: ' + question.id)

  const normalizedAnswer = normalize(question.options[question.answer])
  if (normalizedAnswer.length > 5 && normalize(question.imageAlt).includes(normalizedAnswer)) {
    issues.push('Image alt reveals answer: ' + question.id)
  }

  if (images.has(question.image)) issues.push('Duplicate image: ' + question.image)
  images.add(question.image)
  const imagePath = resolve('public', question.image.replace(/^\//, ''))
  if (!existsSync(imagePath)) issues.push('Missing image: ' + question.image)
  else {
    const bytes = readFileSync(imagePath)
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9
    const png = bytes.length >= 24 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
    if (!jpeg && !png) issues.push('Invalid image file: ' + question.image)
  }
  sources.add(question.source)
}

const sourceList = [...sources]
const sourceResults = []
let sourceIndex = 0
async function sourceWorker() {
  while (sourceIndex < sourceList.length) {
    const url = sourceList[sourceIndex++]
    try {
      const response = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(12000) })
      sourceResults.push({ url, status: response.status })
    } catch (error) {
      sourceResults.push({ url, error: error.message })
    }
  }
}
await Promise.all(Array.from({ length: 8 }, sourceWorker))

const report = {
  mainQuestions: questions.length,
  baseQuestions: heroLoreQuestions.length,
  candidateQuestions: heroLoreCandidateQuestions.length,
  uniqueHeroes: new Set(questions.map(question => question.hero)).size,
  difficulty,
  meets100QuestionOverallTarget: questions.length >= 100,
  correctAnswerPositions: answers,
  uniqueImages: images.size,
  uniqueOfficialSources: sourceList.length,
  sourceHttpStatuses: sourceResults.reduce((counts, result) => {
    const key = result.status ?? 'ERROR'
    counts[key] = (counts[key] ?? 0) + 1
    return counts
  }, {}),
  localHeroCatalogNameMismatches: [...new Set(questions.map(question => question.hero).filter(name => !heroNames.has(name)))],
  separateComicQuestions: comicQuestions.length,
  integrityIssues: issues.length,
  sourceFailures: sourceResults.filter(result => !result.status || result.status >= 400),
}

console.log(JSON.stringify(report, null, 2))
if (issues.length || report.sourceFailures.length) {
  console.error(JSON.stringify(issues.slice(0, 40), null, 2))
  process.exitCode = 1
}
