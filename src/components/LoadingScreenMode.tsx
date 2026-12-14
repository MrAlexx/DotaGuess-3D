import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import heroesData from '../data/heroes.json'
import poolData from '../data/loading-screen-pool.json'
import type { Hero } from '../types'
import { searchHeroes } from '../game/classic'
import { DotaGlyph } from './DotaGlyph'

type LoadingEntry = { heroId: number; heroName: string; slug: string; folder: string; image: string; fullImage: string; safeCropScale: number }
type GuessRound = { guesses: number[]; solved: boolean }
type SavedDay = { rounds: GuessRound[] }
const heroes = heroesData as Hero[]
const pool = poolData as LoadingEntry[]
const heroById = new Map(heroes.map(hero => [hero.id, hero]))
const entriesByHero = new Map<number, LoadingEntry[]>()
for (const entry of pool) entriesByHero.set(entry.heroId, [...(entriesByHero.get(entry.heroId) ?? []), entry])
const todayKey = () => new Date().toISOString().slice(0, 10)
const emptyRound = (): GuessRound => ({ guesses: [], solved: false })
const storageKey = 'dotaguess.loading-screen.v4'
const zoomLevels = [3.4, 2.8, 2.35, 2.0, 1.72, 1.48, 1.27, 1.12, 1.0]

function hash(value: string) { let h = 2166136261; for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
function dailyTargets(day: string) {
  let seed = hash(day + '|dotaguess-loading-screen-reroll-02-2026-12-13')
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
  const ids = [...entriesByHero.keys()]
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]] }
  return ids.slice(0, 3).map(id => {
    const options = entriesByHero.get(id)!
    return { hero: heroById.get(id)!, art: options[Math.floor(random() * options.length)] }
  }).filter(item => Boolean(item.hero))
}

export default function LoadingScreenMode() {
  const day = todayKey()
  const targets = useMemo(() => dailyTargets(day), [day])
  const [saved, setSaved] = useState<Record<string, SavedDay>>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '{}') } catch { return {} }
  })
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [winDismissed, setWinDismissed] = useState(false)
  const rounds = saved[day]?.rounds ?? [emptyRound(), emptyRound(), emptyRound()]
  const record = rounds[roundIndex] ?? emptyRound()
  const target = targets[roundIndex]
  const finished = record.solved
  const completed = rounds.filter(round => round.solved).length
  const suggestions = useMemo(() => selected ? [] : searchHeroes(heroes, query).filter(hero => !record.guesses.includes(hero.id)), [query, selected, record.guesses])
  const zoom = zoomLevels[Math.min(record.guesses.length, 8)]
  const guesses = record.guesses.map(id => heroById.get(id)).filter((hero): hero is Hero => Boolean(hero))

  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(saved)) } catch { /* local progress only */ } }, [saved])

  function switchRound(index: number) {
    if (index > 0 && !rounds.slice(0, index).every(round => round.solved)) return
    setRoundIndex(index); setSelected(null); setQuery(''); setActiveIndex(0); setWinDismissed(false)
  }
  function nextRound() { if (roundIndex < 2) switchRound(roundIndex + 1); else setWinDismissed(true) }
  function submit(heroOverride?: Hero) {
    const guess = heroOverride ?? selected
    if (!guess || !target || finished || record.guesses.includes(guess.id)) return
    const nextGuesses = [...record.guesses, guess.id]
    const correct = guess.id === target.hero.id
    const nextRounds = [0, 1, 2].map(index => index === roundIndex ? { guesses: nextGuesses, solved: correct } : (rounds[index] ?? emptyRound()))
    setSaved(current => ({ ...current, [day]: { rounds: nextRounds } }))
    setSelected(null); setQuery(''); setActiveIndex(0)
  }
  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && suggestions.length) { event.preventDefault(); setActiveIndex(index => (index + 1) % suggestions.length) }
    else if (event.key === 'ArrowUp' && suggestions.length) { event.preventDefault(); setActiveIndex(index => (index - 1 + suggestions.length) % suggestions.length) }
    else if (event.key === 'Enter') { event.preventDefault(); const hero = selected ?? suggestions[activeIndex] ?? (suggestions.length === 1 ? suggestions[0] : null); if (hero) submit(hero) }
    else if (event.key === 'Escape') { setQuery(''); setSelected(null); setActiveIndex(0) }
  }
  if (!target) return <div className="loading-screen-page"><h1>Завантажувальний екран</h1><p>Пул безпечних зображень ще формується.</p></div>

  return <div className="loading-screen-page">
    <header className="loading-screen-heading">
      <div><span className="panel-kicker">DOTA 2 · ART RECOGNITION</span><h1>Завантажувальний <em>екран</em></h1><p>Впізнай героя за фрагментом оригінальної ілюстрації. Кожна помилка відкриває більше зображення.</p></div>
      <div className="loading-screen-score"><strong>{completed}/3</strong><span>РАУНДІВ ЗАВЕРШЕНО</span></div>
    </header>
    <div className="loading-screen-tabs" role="tablist" aria-label="Щоденні раунди">
      {rounds.map((round, index) => <button key={index} role="tab" aria-selected={roundIndex === index} className={roundIndex === index ? 'active' : ''} disabled={index > 0 && !rounds.slice(0, index).every(item => item.solved)} onClick={() => switchRound(index)}>
        <span>{round.solved ? '✓' : '0' + (index + 1)}</span><b>Раунд {index + 1}</b><small>{round.solved ? 'ВГАДАНО' : round.guesses.length + ' спроб'}</small>
      </button>)}
    </div>
    <section className="loading-screen-game">
      <div className="loading-screen-panel-head"><div><span className="panel-kicker">ЗАГАДКА {roundIndex + 1} / 3</span><h2>Хто з героїв зображений?</h2><p>Без текстових підказок. Уважно розглядай ілюстрацію.</p></div><div className="loading-screen-round-count">{String(record.guesses.length).padStart(2, '0')} <small>СПРОБ</small></div></div>
      {finished ? <div className="loading-screen-reveal correct">
        <img className="loading-screen-full-art" src={target.art.fullImage} alt="Повна ілюстрація Dota 2" />
        <img src={target.hero.image} alt="" />
        <div><small>ПРАВИЛЬНА ВІДПОВІДЬ</small><b>{target.hero.name}</b><span>Героя впізнано!</span></div>
        <button type="button" onClick={nextRound}>{roundIndex < 2 ? 'Наступний раунд' : 'Завершити'} <DotaGlyph kind="arrow" size={17} framed={false}/></button>
      </div> : <>
        <div className="loading-screen-art-frame">
          <img className="loading-screen-art-crop" src={target.art.image} alt="Фрагмент ілюстрації героя" style={{ transform: 'scale(' + zoom + ')' }} />
          <span className="loading-screen-art-label">ФРАГМЕНТ · {record.guesses.length + 1}</span>
        </div>
        <div className="loading-screen-search">
          <label htmlFor="loading-screen-hero-search">Введи ім'я героя</label>
          <div className="loading-screen-search-control"><DotaGlyph kind="search" size={21} framed={false}/><input id="loading-screen-hero-search" value={query} onChange={event => { setQuery(event.target.value); setSelected(null); setActiveIndex(0) }} onKeyDown={onSearchKeyDown} placeholder="Почни вводити ім'я..." autoComplete="off" aria-autocomplete="list" aria-controls="loading-screen-hero-suggestions" aria-activedescendant={suggestions[activeIndex] ? 'loading-screen-option-' + suggestions[activeIndex].id : undefined} aria-expanded={suggestions.length > 0 && query.length > 0}/>{selected && <button type="button" onClick={() => { setSelected(null); setQuery('') }}>×</button>}</div>
          {query && !selected && suggestions.length > 0 && <div className="loading-screen-suggestions" id="loading-screen-hero-suggestions" role="listbox">{suggestions.map((hero, index) => <button type="button" key={hero.id} id={'loading-screen-option-' + hero.id} role="option" aria-selected={index === activeIndex} className={index === activeIndex ? 'active' : ''} onMouseEnter={() => setActiveIndex(index)} onClick={() => submit(hero)}><img src={hero.icon} alt=""/><span>{hero.name}</span><small>{hero.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій'}</small></button>)}</div>}
          {query && !selected && suggestions.length === 0 && <div className="loading-screen-no-results">Героя не знайдено. Спробуй інше ім'я.</div>}
        </div>
      </>}
      <div className="loading-screen-attempts"><span>СПРОБИ</span><small>{record.guesses.length} неправильних відповідей</small></div>
    </section>
    <section className="loading-screen-history"><div className="panel-kicker">ІСТОРІЯ СПРОБ</div><div>{guesses.map((hero, index) => <div key={hero.id} className={hero.id === target.hero.id ? 'correct' : 'wrong'}><span>{String(index + 1).padStart(2, '0')}</span><img src={hero.icon} alt=""/><b>{hero.name}</b><small>{hero.id === target.hero.id ? 'ВГАДАНО' : 'НЕВІРНО'}</small></div>)}</div></section>
    {record.solved && !winDismissed && createPortal(<div className="loading-screen-victory" role="dialog" aria-modal="true" aria-label="Перемога — повна ілюстрація Dota 2"><img className="loading-screen-victory-art" src={target.art.fullImage} alt={`Повна ілюстрація Dota 2 — ${target.hero.name}`} /><div className="loading-screen-victory-shade"/><div className="loading-screen-victory-content"><span className="panel-kicker">DOTA 2 · ART REVEALED</span><h2>Вітаємо!</h2><p>Ти впізнав героя за його ілюстрацією.</p><div className="loading-screen-victory-hero"><img src={target.hero.image} alt=""/><div><small>ПРАВИЛЬНА ВІДПОВІДЬ</small><strong>{target.hero.name}</strong><span>{record.guesses.length} {record.guesses.length === 1 ? 'спроба' : record.guesses.length < 5 ? 'спроби' : 'спроб'}</span></div></div><div className="loading-screen-victory-progress">{roundIndex + 1} / 3 РАУНДИ</div><button type="button" onClick={nextRound}>{roundIndex < 2 ? 'Наступний раунд' : 'Завершити квіз'} <DotaGlyph kind="arrow" size={18} framed={false}/></button></div></div>, document.body)}
  </div>
}
