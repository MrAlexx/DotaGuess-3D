import type { Hero } from '../types'

export type CellStatus = 'correct' | 'partial' | 'incorrect' | 'higher' | 'lower'
export type GuessFeedback = {
  hero: Hero
  cells: {
    attribute: CellStatus
    attackType: CellStatus
    attackRange: CellStatus
    roles: CellStatus
    legs: CellStatus
    moveSpeed: CellStatus
    armor: CellStatus
  }
}

export function utcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function hashSeed(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function getDailyHero(heroes: Hero[], dateKey: string): Hero {
  if (heroes.length === 0) throw new Error('Hero dataset is empty')
  const index = hashSeed(`dotaguess-classic-v1:${dateKey}`) % heroes.length
  return heroes[index]
}

function compareNumber(guess: number, answer: number): CellStatus {
  if (guess === answer) return 'correct'
  return guess < answer ? 'higher' : 'lower'
}

function compareSet(guess: string[], answer: string[]): CellStatus {
  const matches = guess.filter((item) => answer.includes(item)).length
  if (matches === answer.length && matches === guess.length) return 'correct'
  return matches > 0 ? 'partial' : 'incorrect'
}

export function compareGuess(guess: Hero, answer: Hero): GuessFeedback {
  return {
    hero: guess,
    cells: {
      attribute: guess.attribute === answer.attribute ? 'correct' : 'incorrect',
      attackType: guess.attackType === answer.attackType ? 'correct' : 'incorrect',
      attackRange: compareNumber(guess.attackRange, answer.attackRange),
      roles: compareSet(guess.roles, answer.roles),
      legs: guess.legs === answer.legs ? 'correct' : 'incorrect',
      moveSpeed: compareNumber(guess.moveSpeed, answer.moveSpeed),
      armor: compareNumber(guess.armor, answer.armor),
    },
  }
}

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '')
}

export function searchHeroes(heroes: Hero[], query: string): Hero[] {
  const needle = normalizeSearch(query.trim())
  if (!needle) return []
  return heroes
    .filter((hero) => [hero.name, hero.slug, ...hero.aliases].some((name) => normalizeSearch(name).includes(needle)))
    .slice(0, 8)
}

export function getCurrentStreak(solvedDates: string[], today: string): number {
  const solved = new Set(solvedDates)
  const cursor = new Date(`${today}T00:00:00.000Z`)
  if (!solved.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1)
  let streak = 0
  while (solved.has(utcDateKey(cursor))) {
    streak += 1
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return streak
}
