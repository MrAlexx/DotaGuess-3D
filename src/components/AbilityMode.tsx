import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from '../i18n'
import { useHeroSearchKeyboard } from '../game/useHeroSearchKeyboard'
import { getAvailableHeroSuggestions } from '../game/hero-search'
import heroData from '../data/heroes.json'
import abilityData from '../data/hero-abilities.json'
import abilityEnglishData from '../data/hero-abilities.en.json'
import type { Hero } from '../types'
import { createSeededRandom } from '../game/daily'
import { useUtcDateKey } from '../game/useUtcDateKey'
import { appendGuess, canOpenRound, createEmptyRound, replaceRoundAt } from '../game/round-engine'
import { readVersionedJson, writeVersionedJson, isDailyRoundMap } from '../game/persistence'
import { grantDailyModeRewards, loadProgression, saveProgression } from '../game/progression'
import { loadStats, recordGuess, saveStats } from '../game/statistics'
import { useAchievementSync } from '../game/useAchievementSync'
import { getAbilityHintText } from '../game/ability-description'
import { DotaGlyph } from './DotaGlyph'
import heroModelIds from '../data/hero-models.json'
import HeroVictoryModal from './HeroVictoryModal'
import { preloadHeroModel } from './HeroModelView'

type Ability = { id: string; slot: number; title: string; description: string; icon: string; kind: string }
type AbilityEnglishCatalog = { abilities: Record<string, { title: string; description: string }> }
type HeroAbilities = { heroId: number; heroName: string; heroSlug: string; abilities: Ability[] }
type Round = { guesses: number[]; solved: boolean; failed?: boolean }
type DaySave = { rounds: Round[] }
const heroes = heroData as Hero[]
const heroModelMap = heroModelIds as Record<string, string | null>
const catalog = abilityData as HeroAbilities[]
const englishAbilityCatalog = abilityEnglishData as AbilityEnglishCatalog
const heroById = new Map(heroes.map(hero => [hero.id, hero]))
const storageKey = 'dotaguess.abilities.v3'
const nonPlayableAbilityIds = new Set(['doom_bringer_empty1','doom_bringer_empty2','invoker_empty1','invoker_empty2','rubick_empty1','rubick_empty2','ringmaster_empty_souvenir'])

const attributeNames: Record<Hero['attribute'], string> = { str: 'Сила', agi: 'Спритність', int: 'Інтелект', all: 'Універсальний' }
const rangeNames: Record<Hero['attackType'], string> = { Melee: 'Ближній бій', Ranged: 'Дальній бій' }

function makeTargets(day: string) {
  const random = createSeededRandom(day + '|dotaguess-abilities-reroll-02-2026-12-13')
  const pool = catalog.map(entry => ({ ...entry, abilities: entry.abilities.filter(ability => !nonPlayableAbilityIds.has(ability.id)) })).filter(entry => entry.abilities.length > 0)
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
  const { t, language } = useTranslation()
  const today = useUtcDateKey()
  const targets = useMemo(() => makeTargets(today), [today])
  const [saved, setSaved] = useState<Record<string, DaySave>>(() => readVersionedJson(storageKey, { version: 1, fallback: {}, validate: isDailyRoundMap, migrations: { 0: value => value } }))
  const [progression, setProgression] = useState(() => loadProgression())
  const [stats, setStats] = useState(() => loadStats())
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [grayMode, setGrayMode] = useState(true)
  const [winDismissed, setWinDismissed] = useState(false)
  const rounds = saved[today]?.rounds ?? [createEmptyRound<number>(), createEmptyRound<number>(), createEmptyRound<number>()]
  const record = rounds[roundIndex] ?? createEmptyRound<number>()
  const target = targets[roundIndex]
  useEffect(() => { void preloadHeroModel(target?.hero ? heroModelMap[String(target.hero.id)] : null) }, [target?.hero.id])
  const finished = record.solved
  const englishAbility = englishAbilityCatalog.abilities[target.ability.id]
  const abilityTitle = language === 'en' ? (englishAbility?.title || target.ability.title) : target.ability.title
  const abilityDescription = language === 'en' ? (englishAbility?.description || target.ability.description) : target.ability.description
  const abilityKind = language === 'en' ? (target.ability.kind.includes('Пасивна') ? 'Passive ability' : 'Active ability') : target.ability.kind
  const completed = rounds.filter(round => round.solved).length
  const suggestions = useMemo(() => selected ? [] : getAvailableHeroSuggestions(heroes, query, record.guesses), [query, selected, record.guesses])
  const { activeIndex, setActiveIndex, onKeyDown: onSearchKeyDown } = useHeroSearchKeyboard(suggestions, hero => submit(hero), () => { setQuery(''); setSelected(null) }, () => selected)

  useEffect(() => { writeVersionedJson(storageKey, saved, 1) }, [saved])
  useEffect(() => { saveProgression(progression) }, [progression])
  useEffect(() => { saveStats(stats) }, [stats])
  useAchievementSync(stats, progression, setProgression)

  function choose(hero: Hero) { submit(hero) }
  function submit(heroOverride?: Hero) {
    const guess = heroOverride ?? selected
    if (!guess || !target || finished || record.guesses.includes(guess.id)) return
    const solved = guess.id === target.hero.id
    const nextRound = appendGuess(record, guess.id, solved)
    if (!nextRound) return
    setStats(current => recordGuess(current, { id: 'abilities:' + today + ':' + roundIndex + ':' + (record.guesses.length + 1), mode: 'abilities', date: today, roundIndex, guessIndex: record.guesses.length + 1, correct: solved, timestamp: new Date().toISOString() }))
    const previousRounds = [0, 1, 2].map(index => rounds[index] ?? createEmptyRound<number>())
    const nextRounds = replaceRoundAt(previousRounds, roundIndex, nextRound)
    setProgression(current => grantDailyModeRewards(current, 'abilities', today, previousRounds, nextRounds))
    setSaved(current => {
      const currentRounds = [0, 1, 2].map(index => current[today]?.rounds[index] ?? createEmptyRound<number>())
      return { ...current, [today]: { rounds: replaceRoundAt(currentRounds, roundIndex, nextRound) } }
    })
    setSelected(null)
    setQuery('')
    setActiveIndex(0)
  }
  function switchRound(index: number) {
    if (!canOpenRound(rounds, index)) return
    setRoundIndex(index); setSelected(null); setQuery(''); setActiveIndex(0); setWinDismissed(false)
  }
  if (!target) return <div className="ability-page"><h1>{t('Здібності')}</h1><p>{t('Не вдалося підготувати сьогоднішні загадки.')}</p></div>

  const guesses = record.guesses.map(id => heroById.get(id)).filter((hero): hero is Hero => Boolean(hero))
  const hintName = record.guesses.length >= 3
  const hintDescription = record.guesses.length >= 5
  const hintHero = record.guesses.length >= 7

  return <div className="ability-page app-shell">
    <header className="ability-heading daily-heading">
      <div><span className="panel-kicker">DOTA 2 · {t('ВПІЗНАВАННЯ ЗДІБНОСТЕЙ')}</span><h1>{t('Знайди')} <em>{t('власника.')}</em></h1><p>{t('Впізнай героя за іконкою його здібності. Підказки відкриваються поступово.')}</p></div>
      <div className="ability-score"><strong>{completed}/3</strong><span>{t('РАУНДІВ ЗАВЕРШЕНО')}</span></div>
    </header>
    <div className="ability-tabs round-selector" role="tablist" aria-label={t('Щоденні раунди')}>
      {rounds.map((round, index) => <button key={index} role="tab" aria-selected={roundIndex === index} className={`round-tab ${roundIndex === index ? 'active' : ''} ${round.solved ? 'solved' : ''}`}  disabled={index > 0 && !rounds.slice(0, index).every(item => item.solved)} onClick={() => switchRound(index)}><span>{round.solved ? '✓' : '0' + (index + 1)}</span><b>{t('Раунд')} {index + 1}</b><small>{round.solved ? t('ВГАДАНО') : round.guesses.length + ' ' + t('СПРОБ')}</small></button>)}
    </div>
    <section className="ability-game-panel game-panel">
      <div className="ability-panel-title"><div><span className="panel-kicker">{t('ТАЄМНА ЗДІБНІСТЬ')} · {roundIndex + 1} / 3</span><h2>{t('Кому належить ця здібність?')}</h2><p>{t('Спочатку уважно роздивись іконку. Не поспішай відкривати підказки.')}</p></div><div className="ability-rune"><DotaGlyph kind="ability" size={36}/></div></div>
      <div className="ability-clue">
        <div className="ability-icon-stack"><div className="ability-icon-frame"><span className="ability-slot-label">DOTA 2</span><img src={target.ability.icon} alt={t('Іконка загаданої здібності') } onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = target.hero.icon }} style={{ filter: grayMode ? 'grayscale(100%)' : 'grayscale(0%)' }} /></div><button type="button" className={`ability-gray-toggle ${grayMode ? 'active' : ''}`} aria-pressed={grayMode} onClick={() => setGrayMode(value => !value)} title={t('Увімкнути або вимкнути чорно-білий режим')}>{t(grayMode ? 'B&W ON' : 'B&W OFF')}</button></div>
        <div className="ability-clue-copy"><span>{t('ЗАГАДАНА ЗДІБНІСТЬ')}</span><b>{hintName ? abilityTitle : t('Невідома здібність')}</b><small>{hintName ? t('Підказка 1 · відкрито після 3 неправильних відповідей') : t('Визнач героя за візуальним образом')}</small></div>
      </div>
      {hintDescription && <div className="ability-hint-card"><span className="panel-kicker">{t('ПІДКАЗКА 2 · ДОДАТКОВІ ВІДОМОСТІ')}</span><p>{getAbilityHintText(abilityDescription, abilityKind)}</p></div>}
      {hintHero && <div className="ability-hint-card ability-hero-hint"><span className="panel-kicker">{t('ПІДКАЗКА 3 · ХАРАКТЕРИСТИКИ ГЕРОЯ')}</span><div><span>{t(attributeNames[target.hero.attribute])}</span><span>{t(rangeNames[target.hero.attackType])}</span></div></div>}
      {finished ? <div className="ability-reveal"><img src={target.hero.image} alt=""/><div><small>{record.solved ? t('ПРАВИЛЬНА ВІДПОВІДЬ') : t('ПРАВИЛЬНИЙ ГЕРОЙ')}</small><b>{target.hero.name}</b><span>{record.solved ? t('Здібність упізнано. Чудова робота.') : t('Спроби закінчилися. Запам’ятай цю здібність.')}</span></div>{roundIndex < 2 && <button onClick={() => switchRound(roundIndex + 1)}>{t('Наступна загадка')} <DotaGlyph kind="arrow" size={17} framed={false}/></button>}</div> :
      <>
        <div className="ability-search"><label htmlFor="ability-hero-search">{t('ОБЕРИ ГЕРОЯ')}</label><div className="ability-search-control"><DotaGlyph kind="search" size={21} framed={false}/><input id="ability-hero-search" value={query} onChange={event => { setQuery(event.target.value); setSelected(null); setActiveIndex(0) }} onKeyDown={onSearchKeyDown} placeholder={t('Введи ім’я героя...')} autoComplete="off" aria-autocomplete="list" aria-controls="ability-hero-suggestions" aria-activedescendant={suggestions[activeIndex] ? `ability-hero-option-${suggestions[activeIndex].id}` : undefined} aria-expanded={suggestions.length > 0 && query.length > 0}/>{selected && <button onClick={() => { setSelected(null); setQuery('') }}>×</button>}</div>
          {query && !selected && suggestions.length > 0 && <div className="ability-suggestions" id="ability-hero-suggestions" role="listbox">{suggestions.map((hero, index) => <button type="button" key={hero.id} id={`ability-hero-option-${hero.id}`} role="option" aria-selected={index === activeIndex} className={index === activeIndex ? 'active' : ''} onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(hero)}><img src={hero.icon} alt=""/><span>{hero.name}</span><small>{t(hero.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій')}</small></button>)}</div>}
          {query && !selected && suggestions.length === 0 && <div className="no-results">{t('Героя не знайдено або його вже використано в цьому раунді.')}</div>}
        </div>
      </>}
      <div className="ability-attempts"><span>{t('СПРОБИ')}</span><small>{record.guesses.length} {t('використано · без обмежень')}</small></div>
    </section>
    <section className="ability-history"><div className="panel-kicker">{t('ІСТОРІЯ СПРОБ')}</div><div>{guesses.map((hero, index) => { const correct = hero.id === target.hero.id; return <div key={hero.id} className={correct ? 'ability-guess-correct' : 'ability-guess-wrong'}><span>{String(index + 1).padStart(2, '0')}</span><img src={hero.icon} alt=""/><b>{hero.name}</b><small>{correct ? t('ПРАВИЛЬНО') : t('НЕ ВІРНО')}</small></div> })}</div></section>
    <section className="ability-rules"><span className="panel-kicker">{t('ЯК ГРАТИ')}</span><h2>{t('Розкривай знання поступово.')}</h2><div><p><b>{t('3 неправильні відповіді')}</b><span>{t('Відкривається назва здібності.')}</span></p><p><b>{t('5 неправильних відповідей')}</b><span>{t('Відкривається опис або тип здібності.')}</span></p><p><b>{t('7 неправильних відповідей')}</b><span>{t('Відкриваються атрибут і тип атаки героя.')}</span></p><p><b>{t('Без обмежень')}</b><span>{t('Можеш продовжувати, доки не вгадаєш героя.')}</span></p></div></section>
    {record.solved && !winDismissed && <HeroVictoryModal hero={target.hero} modelId={heroModelMap[String(target.hero.id)] ?? null} roundIndex={roundIndex} attempts={record.guesses.length} mode="ЗДІБНОСТІ" onContinue={() => { if (roundIndex < 2) switchRound(roundIndex + 1); else setWinDismissed(true) }} />}
    <footer className="ability-source">{language === 'en' ? 'ABILITY DATA: 127 HEROES · 677 ICONS · ENGLISH LOCALIZATION' : 'ДАНІ ЗДІБНОСТЕЙ: 127 ГЕРОЇВ · 677 ІКОНОК · ПЕРЕВАЖНО УКРАЇНСЬКІ НАЗВИ · 657 ОПИСІВ'}</footer>
  </div>
}
