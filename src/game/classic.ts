import type { Hero } from '../types'

export type CellStatus = 'correct' | 'partial' | 'incorrect' | 'higher' | 'lower'
export type GuessFeedback = { hero: Hero; cells: { gender: CellStatus; species: CellStatus; positions: CellStatus; attribute: CellStatus; rangeTypes: CellStatus; complexity: CellStatus; releaseYear: CellStatus } }

export function utcDateKey(date: Date): string { return date.toISOString().slice(0, 10) }
function hashSeed(value: string): number { let hash = 2166136261; for (let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619)} return hash>>>0 }
export function getDailyHero(heroes: Hero[], dateKey: string): Hero {
  if (!heroes.length) throw new Error('Hero dataset is empty')
  const index = hashSeed('dotaguess-classic-reroll-02:2026-12-13:'+dateKey) % heroes.length
  return heroes[index]
}
export function getDailyHeroes(heroes: Hero[], dateKey: string, count = 3): Hero[] {
  if (heroes.length < count) throw new Error('Not enough heroes for daily puzzles')
  const first = getDailyHero(heroes,dateKey)
  const rest = heroes.filter(hero=>hero.id!==first.id).sort((a,b)=>hashSeed('dotaguess-classic-reroll-02b:2026-12-13:'+dateKey+':'+a.id)-hashSeed('dotaguess-classic-reroll-02b:2026-12-13:'+dateKey+':'+b.id)).slice(0,count-1)
  return [first,...rest]
}
function compareSet(guess: string[], answer: string[]): CellStatus { const matches=guess.filter(x=>answer.includes(x)).length; if(matches===answer.length&&matches===guess.length)return 'correct'; return matches>0?'partial':'incorrect' }
function compareYear(guess:number,answer:number):CellStatus { if(guess===answer)return 'correct'; return guess<answer?'higher':'lower' }
export function compareGuess(guess:Hero,answer:Hero):GuessFeedback { return {hero:guess,cells:{gender:guess.gender===answer.gender?'correct':'incorrect',species:compareSet(guess.species,answer.species),positions:compareSet(guess.positions,answer.positions),attribute:guess.attribute===answer.attribute?'correct':'incorrect',rangeTypes:compareSet(guess.rangeTypes,answer.rangeTypes),complexity:guess.complexity===answer.complexity?'correct':'incorrect',releaseYear:compareYear(guess.releaseYear,answer.releaseYear)}} }
export function normalizeSearch(value:string):string{return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'')}
export function searchHeroes(heroes:Hero[],query:string):Hero[]{const needle=normalizeSearch(query.trim());if(!needle)return[];return heroes.filter(h=>normalizeSearch(h.name).startsWith(needle)||(needle.length>1&&[h.slug,...h.aliases].some(n=>normalizeSearch(n).startsWith(needle)))).sort((a,b)=>{const an=normalizeSearch(a.name),bn=normalizeSearch(b.name);const ap=an.startsWith(needle)?0:1,bp=bn.startsWith(needle)?0:1;return ap-bp||an.localeCompare(bn)}).slice(0,20)}
export function getCurrentStreak(solvedDates:string[],today:string):number{const solved=new Set(solvedDates);const cursor=new Date(today+'T00:00:00.000Z');if(!solved.has(today))cursor.setUTCDate(cursor.getUTCDate()-1);let streak=0;while(solved.has(utcDateKey(cursor))){streak++;cursor.setUTCDate(cursor.getUTCDate()-1)}return streak}
