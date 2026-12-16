import { describe, expect, it } from 'vitest'
import { buildClassicShareText, compareGuess, getClassicStats, getCurrentStreak, getDailyHero, getDailyHeroes, normalizeSearch, searchHeroes, utcDateKey } from './classic'
import type { Hero } from '../types'
const hero = (overrides: Partial<Hero> = {}): Hero => ({ id:1,name:'Anti-Mage',slug:'antimage',aliases:['am'],attribute:'agi',attackType:'Melee',roles:['Carry','Escape'],gender:'Male',species:['Human'],positions:['Carry'],rangeTypes:['Melee'],complexity:'Easy',releaseYear:2004,image:'',icon:'',...overrides })
describe('daily puzzle',()=>{it('uses UTC date',()=>expect(utcDateKey(new Date('2026-12-13T23:59:00-02:00'))).toBe('2026-12-14'));it('selects same hero for same day',()=>{const hs=[hero(),hero({id:2,name:'Axe'}),hero({id:3,name:'Bane'})];expect(getDailyHero(hs,'2026-12-13').id).toBe(getDailyHero(hs,'2026-12-13').id)});it('returns three unique stable heroes per day',()=>{const hs=[hero(),hero({id:2,name:'Axe'}),hero({id:3,name:'Bane'}),hero({id:4,name:'Crystal Maiden'})];const a=getDailyHeroes(hs,'2026-12-13');expect(a).toHaveLength(3);expect(new Set(a.map(h=>h.id)).size).toBe(3);expect(a[0].id).toBe(getDailyHero(hs,'2026-12-13').id);expect(a.map(h=>h.id)).toEqual(getDailyHeroes(hs,'2026-12-13').map(h=>h.id))});it('rejects empty dataset',()=>expect(()=>getDailyHero([],'2026-12-13')).toThrow('Hero dataset is empty'))})
describe('Dotadle-style feedback',()=>{it('compares scalar clues and year arrows',()=>{const r=compareGuess(hero({releaseYear:2004}),hero({releaseYear:2012,attribute:'str',gender:'Female'}));expect(r.cells.gender).toBe('incorrect');expect(r.cells.attribute).toBe('incorrect');expect(r.cells.releaseYear).toBe('higher')});it('marks partial overlap in species and positions',()=>{const r=compareGuess(hero({species:['Human','Undead'],positions:['Carry','Support']}),hero({species:['Human'],positions:['Offlane','Support']}));expect(r.cells.species).toBe('partial');expect(r.cells.positions).toBe('partial')});it('marks full set match',()=>expect(compareGuess(hero(),hero()).cells.positions).toBe('correct'))})
describe('hero search and streaks',()=>{it('normalizes punctuation and diacritics',()=>expect(normalizeSearch(' Anti-Mage ')).toBe('antimage'));it('finds aliases',()=>expect(searchHeroes([hero()],'am')[0]?.id).toBe(1));it('matches hero names from the beginning only',()=>{const hs=[hero({id:1,name:'Earthshaker'}),hero({id:2,name:'Zeus'}),hero({id:3,name:'Elder Titan'})];expect(searchHeroes(hs,'e').map(x=>x.name)).toEqual(['Earthshaker','Elder Titan']);expect(searchHeroes(hs,'th')).toEqual([])});it('keeps consecutive streak',()=>expect(getCurrentStreak(['2026-12-11','2026-12-12','2026-12-13'],'2026-12-13')).toBe(3))})


describe('Classic edge cases and sharing', () => {
  it('rejects invalid daily round counts', () => {
    const hs = [hero(), hero({ id: 2, name: 'Axe' }), hero({ id: 3, name: 'Bane' })]
    expect(() => getDailyHeroes(hs, '2026-12-14', 0)).toThrow(RangeError)
    expect(() => getDailyHeroes(hs, '2026-12-14', -1)).toThrow(RangeError)
    expect(() => getDailyHeroes(hs, '2026-12-14', 1.5)).toThrow(RangeError)
    expect(() => getDailyHeroes(hs, '2026-12-14', 4)).toThrow('Not enough heroes')
  })

  it('returns zero streak for malformed or impossible dates', () => {
    expect(getCurrentStreak(['2026-12-13'], 'not-a-date')).toBe(0)
    expect(getCurrentStreak(['2026-12-13'], '2026-02-30')).toBe(0)
    expect(getCurrentStreak(['2026-12-13'], '2026-12-14')).toBe(1)
    expect(getCurrentStreak(['2026-12-13'], '2026-12-15')).toBe(0)
  })

  it('calculates stats from solved rounds and fully completed days only', () => {
    const stats = getClassicStats({
      '2026-12-12': { rounds: [
        { guesses: [1], solved: true },
        { guesses: [2, 3], solved: true },
        { guesses: [4, 5, 6], solved: true },
      ] },
      '2026-12-13': { rounds: [
        { guesses: [7], solved: true },
        { guesses: [8, 9], solved: false },
        { guesses: [], solved: false },
      ] },
    }, '2026-12-13')

    expect(stats).toEqual({
      solvedHeroes: 4,
      completedDays: 1,
      currentStreak: 1,
      averageAttempts: 1.75,
      firstTryRate: 0.5,
    })
  })

  it('returns empty-stat sentinels without completed rounds', () => {
    expect(getClassicStats({}, '2026-12-14')).toEqual({
      solvedHeroes: 0,
      completedDays: 0,
      currentStreak: 0,
      averageAttempts: null,
      firstTryRate: null,
    })
  })

  it('creates a share result without exposing hero answers', () => {
    const text = buildClassicShareText([
      { guesses: [1, 2], solved: true },
      { guesses: [3], solved: false },
      { guesses: [], solved: false },
    ], '2026-12-14', 'https://example.test/classic')

    expect(text).toContain('1/3 героїв знайдено')
    expect(text).toContain('🟩🟩  ⬛  ⬛')
    expect(text).toContain('https://example.test/classic')
    expect(text).not.toContain('Anti-Mage')
  })
})
