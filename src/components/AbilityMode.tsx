import { useEffect, useMemo, useState } from 'react'
import heroData from '../data/heroes.json'
import abilityData from '../data/hero-abilities.json'
import type { Hero } from '../types'
import { searchHeroes } from '../game/classic'
import { getAbilityHintText } from '../game/ability-description'
import { DotaGlyph } from './DotaGlyph'
import heroModelIds from '../data/hero-models.json'
import HeroVictoryModal from './HeroVictoryModal'
import { preloadHeroModel } from './HeroModelView'

type Ability = { id: string; slot: number; title: string; description: string; icon: string; kind: string }
type HeroAbilities = { heroId: number; heroName: string; heroSlug: string; abilities: Ability[] }
type Round = { guesses: number[]; solved: boolean; failed?: boolean }
type DaySave = { rounds: Round[] }
const heroes = heroData as Hero[]
const heroModelMap = heroModelIds as Record<string, string | null>
const catalog = abilityData as HeroAbilities[]
const heroById = new Map(heroes.map(hero => [hero.id, hero]))
const storageKey = 'dotaguess.abilities.v3'
const emptyRound = (): Round => ({ guesses: [], solved: false })
const dayKey = () => new Date().toISOString().slice(0, 10)
const attributeNames: Record<Hero['attribute'], string> = { str: 'Сила', agi: 'Спритність', int: 'Інтелект', all: 'Універсальний' }
const rangeNames: Record<Hero['attackType'], string> = { Melee: 'Ближній бій', Ranged: 'Дальній бій' }

function hash(value: string) { let h = 2166136261; for (const char of value) h = Math.imul(h ^ char.charCodeAt(0), 16777619); return h >>> 0 }
function makeTargets(day: string) {
  let seed = hash(day + '|dotaguess-abilities-reroll-02-2026-12-13')
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
  const pool = [...catalog]
  const targets: { hero: Hero; ability: Ability }[] = []
  while (targets.length < 3 && pool.length) {
    const entry = pool.splice(Math.floor(random() * pool.length), 1)[0]
    const hero = heroById.get(entry.heroId)
    if (!hero || !entry.abilities.length) continue
    const ability = entry.abilities[Math.floor(random() * entry.abilities.length)]
    targets.push({ hero, ability })
  }
  return targets
}

export default function AbilityMode() {
  const today = dayKey()
  const targets = useMemo(() => makeTargets(today), [today])
  const [saved, setSaved] = useState<Record<string, DaySave>>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '{}') } catch { return {} }
  })
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [grayMode, setGrayMode] = useState(true)
  const [winDismissed, setWinDismissed] = useState(false)
  const rounds = saved[today]?.rounds ?? [emptyRound(), emptyRound(), emptyRound()]
  const record = rounds[roundIndex] ?? emptyRound()
  const target = targets[roundIndex]
  useEffect(() => { void preloadHeroModel(target?.hero ? heroModelMap[String(target.hero.id)] : null) }, [target?.hero.id])
  const finished = record.solved
  const completed = rounds.filter(round => round.solved).length
  const suggestions = useMemo(() => selected ? [] : searchHeroes(heroes, query).filter(hero => !record.guesses.includes(hero.id)), [query, selected, record.guesses])

  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(saved)) } catch { /* local progress only */ } }, [saved])

  function choose(hero: Hero) { submit(hero) }
  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && suggestions.length) { event.preventDefault(); setActiveIndex(index => (index + 1) % suggestions.length) }
    else if (event.key === 'ArrowUp' && suggestions.length) { event.preventDefault(); setActiveIndex(index => (index - 1 + suggestions.length) % suggestions.length) }
    else if (event.key === 'Enter') { event.preventDefault(); const hero = selected ?? suggestions[activeIndex] ?? (suggestions.length === 1 ? suggestions[0] : null); if (hero) submit(hero) }
    else if (event.key === 'Escape') { setQuery(''); setSelected(null); setActiveIndex(0) }
  }
  function submit(heroOverride?: Hero) {
    const guess = heroOverride ?? selected
    if (!guess || !target || finished || record.guesses.includes(guess.id)) return
    const guesses = [...record.guesses, guess.id]
    const solved = guess.id === target.hero.id
    const nextRounds = [0, 1, 2].map(index => index === roundIndex ? { guesses, solved } : (rounds[index] ?? emptyRound()))
    setSaved(current => ({ ...current, [today]: { rounds: nextRounds } }))
    setSelected(null)
    setQuery('')
  }
  function switchRound(index: number) {
    if (index > 0 && !rounds.slice(0, index).every(round => round.solved)) return
    setRoundIndex(index); setSelected(null); setQuery(''); setActiveIndex(0); setWinDismissed(false)
  }
  if (!target) return <div className="ability-page"><h1>Здібності</h1><p>Не вдалося підготувати сьогоднішні загадки.</p></div>

  const guesses = record.guesses.map(id => heroById.get(id)).filter((hero): hero is Hero => Boolean(hero))
  const hintName = record.guesses.length >= 3
  const hintDescription = record.guesses.length >= 5
  const hintHero = record.guesses.length >= 7

  return <div className="ability-page app-shell">
    <header className="ability-heading daily-heading">
      <div><span className="panel-kicker">DOTA 2 · ВПІЗНАВАННЯ ЗДІБНОСТЕЙ</span><h1>Знайди <em>власника.</em></h1><p>Впізнай героя за іконкою його здібності. Підказки відкриваються поступово.</p></div>
      <div className="ability-score"><strong>{completed}/3</strong><span>РАУНДІВ ЗАВЕРШЕНО</span></div>
    </header>
    <div className="ability-tabs round-selector" role="tablist" aria-label="Щоденні раунди">
      {rounds.map((round, index) => <button key={index} role="tab" aria-selected={roundIndex === index} className={`round-tab ${roundIndex === index ? 'active' : ''} ${round.solved ? 'solved' : ''}`}  disabled={index > 0 && !rounds.slice(0, index).every(item => item.solved)} onClick={() => switchRound(index)}><span>{round.solved ? '✓' : '0' + (index + 1)}</span><b>Раунд {index + 1}</b><small>{round.solved ? 'ВГАДАНО' : round.guesses.length + ' СПРОБ'}</small></button>)}
    </div>
    <section className="ability-game-panel game-panel">
      <div className="ability-panel-title"><div><span className="panel-kicker">ТАЄМНА ЗДІБНІСТЬ · {roundIndex + 1} / 3</span><h2>Кому належить ця здібність?</h2><p>Спочатку уважно роздивись іконку. Не поспішай відкривати підказки.</p></div><div className="ability-rune"><DotaGlyph kind="ability" size={36}/></div></div>
      <div className="ability-clue">
        <div className="ability-icon-stack"><div className="ability-icon-frame"><span className="ability-slot-label">DOTA 2</span><img src={target.ability.icon} alt="Іконка загаданої здібності" style={{ filter: grayMode ? 'grayscale(100%)' : 'grayscale(0%)' }} /></div><button type="button" className={`ability-gray-toggle ${grayMode ? 'active' : ''}`} aria-pressed={grayMode} onClick={() => setGrayMode(value => !value)} title="Увімкнути або вимкнути чорно-білий режим">Ч/Б {grayMode ? 'УВІМК.' : 'ВИМК.'}</button></div>
        <div className="ability-clue-copy"><span>ЗАГАДАНА ЗДІБНІСТЬ</span><b>{hintName ? target.ability.title : 'Невідома здібність'}</b><small>{hintName ? 'Підказка 1 · відкрито після 3 неправильних відповідей' : 'Визнач героя за візуальним образом'}</small></div>
      </div>
      {hintDescription && <div className="ability-hint-card"><span className="panel-kicker">ПІДКАЗКА 2 · ДОДАТКОВІ ВІДОМОСТІ</span><p>{getAbilityHintText(target.ability.description, target.ability.kind)}</p></div>}
      {hintHero && <div className="ability-hint-card ability-hero-hint"><span className="panel-kicker">ПІДКАЗКА 3 · ХАРАКТЕРИСТИКИ ГЕРОЯ</span><div><span>{attributeNames[target.hero.attribute]}</span><span>{rangeNames[target.hero.attackType]}</span></div></div>}
      {finished ? <div className="ability-reveal"><img src={target.hero.image} alt=""/><div><small>{record.solved ? 'ПРАВИЛЬНА ВІДПОВІДЬ' : 'ПРАВИЛЬНИЙ ГЕРОЙ'}</small><b>{target.hero.name}</b><span>{record.solved ? 'Здібність упізнано. Чудова робота.' : 'Спроби закінчилися. Запам’ятай цю здібність.'}</span></div>{roundIndex < 2 && <button onClick={() => switchRound(roundIndex + 1)}>Наступна загадка <DotaGlyph kind="arrow" size={17} framed={false}/></button>}</div> :
      <>
        <div className="ability-search"><label htmlFor="ability-hero-search">ОБЕРИ ГЕРОЯ</label><div className="ability-search-control"><DotaGlyph kind="search" size={21} framed={false}/><input id="ability-hero-search" value={query} onChange={event => { setQuery(event.target.value); setSelected(null); setActiveIndex(0) }} onKeyDown={onSearchKeyDown} placeholder="Введи ім’я героя..." autoComplete="off" aria-autocomplete="list" aria-controls="ability-hero-suggestions" aria-activedescendant={suggestions[activeIndex] ? `ability-hero-option-${suggestions[activeIndex].id}` : undefined} aria-expanded={suggestions.length > 0 && query.length > 0}/>{selected && <button onClick={() => { setSelected(null); setQuery('') }}>×</button>}</div>
          {query && !selected && suggestions.length > 0 && <div className="ability-suggestions" id="ability-hero-suggestions" role="listbox">{suggestions.map((hero, index) => <button type="button" key={hero.id} id={`ability-hero-option-${hero.id}`} role="option" aria-selected={index === activeIndex} className={index === activeIndex ? 'active' : ''} onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(hero)}><img src={hero.icon} alt=""/><span>{hero.name}</span><small>{hero.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій'}</small></button>)}</div>}
          {query && !selected && suggestions.length === 0 && <div className="no-results">Героя не знайдено або його вже використано в цьому раунді.</div>}
        </div>
      </>}
      <div className="ability-attempts"><span>СПРОБИ</span><small>{record.guesses.length} використано · без обмежень</small></div>
    </section>
    <section className="ability-history"><div className="panel-kicker">ІСТОРІЯ СПРОБ</div><div>{guesses.map((hero, index) => { const correct = hero.id === target.hero.id; return <div key={hero.id} className={correct ? 'ability-guess-correct' : 'ability-guess-wrong'}><span>{String(index + 1).padStart(2, '0')}</span><img src={hero.icon} alt=""/><b>{hero.name}</b><small>{correct ? 'ПРАВИЛЬНО' : 'НЕ ВІРНО'}</small></div> })}</div></section>
    <section className="ability-rules"><span className="panel-kicker">ЯК ГРАТИ</span><h2>Розкривай знання поступово.</h2><div><p><b>3 неправильні відповіді</b><span>Відкривається назва здібності.</span></p><p><b>5 неправильних відповідей</b><span>Відкривається опис або тип здібності.</span></p><p><b>7 неправильних відповідей</b><span>Відкриваються атрибут і тип атаки героя.</span></p><p><b>Без обмежень</b><span>Можеш продовжувати, доки не вгадаєш героя.</span></p></div></section>
    {record.solved && !winDismissed && <HeroVictoryModal hero={target.hero} modelId={heroModelMap[String(target.hero.id)] ?? null} roundIndex={roundIndex} attempts={record.guesses.length} mode="ЗДІБНОСТІ" onContinue={() => { if (roundIndex < 2) switchRound(roundIndex + 1); else setWinDismissed(true) }} />}
    <footer className="ability-source">ДАНІ ЗДІБНОСТЕЙ: 127 ГЕРОЇВ · 677 ІКОНОК · ПЕРЕВАЖНО УКРАЇНСЬКІ НАЗВИ · 657 ОПИСІВ</footer>
  </div>
}
