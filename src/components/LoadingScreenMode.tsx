import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from '../i18n'
import { useHeroSearchKeyboard } from '../game/useHeroSearchKeyboard'
import { getAvailableHeroSuggestions } from '../game/hero-search'
import { createPortal } from 'react-dom'
import heroesData from '../data/heroes.json'
import poolData from '../data/loading-screen-pool.json'
import type { Hero } from '../types'
import { createSeededRandom, shuffleWithRandom } from '../game/daily'
import { useUtcDateKey } from '../game/useUtcDateKey'
import { appendGuess, canOpenRound, createEmptyRound, replaceRoundAt } from '../game/round-engine'
import { readVersionedJson, writeVersionedJson, isDailyRoundMap } from '../game/persistence'
import { grantDailyModeRewards, loadProgression, saveProgression } from '../game/progression'
import { loadStats, recordGuess, saveStats } from '../game/statistics'
import { useAchievementSync } from '../game/useAchievementSync'
import { DotaGlyph } from './DotaGlyph'
import { getLoadingScreenZoom } from '../game/loading-screen'

type LoadingEntry = { heroId: number; heroName: string; slug: string; folder: string; image: string; fullImage: string; safeCropScale: number }
type GuessRound = { guesses: number[]; solved: boolean }
type SavedDay = { rounds: GuessRound[] }
const heroes = heroesData as Hero[]
const pool = poolData as LoadingEntry[]
const heroById = new Map(heroes.map(hero => [hero.id, hero]))
const entriesByHero = new Map<number, LoadingEntry[]>()
for (const entry of pool) entriesByHero.set(entry.heroId, [...(entriesByHero.get(entry.heroId) ?? []), entry])

const storageKey = 'dotaguess.loading-screen.v4'

function dailyTargets(day: string) {
  const random = createSeededRandom(day + '|dotaguess-loading-screen-reroll-02-2026-12-13')
  const ids = shuffleWithRandom([...entriesByHero.keys()], random)
  return ids.slice(0, 3).map(id => {
    const options = entriesByHero.get(id)!
    return { hero: heroById.get(id)!, art: options[Math.floor(random() * options.length)] }
  }).filter(item => Boolean(item.hero))
}

export default function LoadingScreenMode() {
  const { t } = useTranslation()
  const day = useUtcDateKey()
  const targets = useMemo(() => dailyTargets(day), [day])
  const [saved, setSaved] = useState<Record<string, SavedDay>>(() => readVersionedJson(storageKey, { version: 1, fallback: {}, validate: isDailyRoundMap, migrations: { 0: value => value } }))
  const [progression, setProgression] = useState(() => loadProgression())
  const [stats, setStats] = useState(() => loadStats())
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [winDismissed, setWinDismissed] = useState(false)
  const rounds = saved[day]?.rounds ?? [createEmptyRound<number>(), createEmptyRound<number>(), createEmptyRound<number>()]
  const record = rounds[roundIndex] ?? createEmptyRound<number>()
  const target = targets[roundIndex]
  const finished = record.solved
  const completed = rounds.filter(round => round.solved).length
  const suggestions = useMemo(() => selected ? [] : getAvailableHeroSuggestions(heroes, query, record.guesses), [query, selected, record.guesses])
  const { activeIndex, setActiveIndex, onKeyDown: onSearchKeyDown } = useHeroSearchKeyboard(suggestions, hero => submit(hero), () => { setQuery(''); setSelected(null) }, () => selected)
  const zoom = getLoadingScreenZoom(record.guesses.length)
  const guesses = record.guesses.map(id => heroById.get(id)).filter((hero): hero is Hero => Boolean(hero))

  useEffect(() => { writeVersionedJson(storageKey, saved, 1) }, [saved])
  useEffect(() => { saveProgression(progression) }, [progression])
  useEffect(() => { saveStats(stats) }, [stats])
  useAchievementSync(stats, progression, setProgression)

  function switchRound(index: number) {
    if (!canOpenRound(rounds, index)) return
    setRoundIndex(index); setSelected(null); setQuery(''); setActiveIndex(0); setWinDismissed(false)
  }
  function nextRound() { if (roundIndex < 2) switchRound(roundIndex + 1); else setWinDismissed(true) }
  function submit(heroOverride?: Hero) {
    const guess = heroOverride ?? selected
    if (!guess || !target || finished || record.guesses.includes(guess.id)) return
    const correct = guess.id === target.hero.id
    const nextRound = appendGuess(record, guess.id, correct)
    if (!nextRound) return
    setStats(current => recordGuess(current, { id: 'loading-screens:' + day + ':' + roundIndex + ':' + (record.guesses.length + 1), mode: 'loading-screens', date: day, roundIndex, guessIndex: record.guesses.length + 1, correct: correct, timestamp: new Date().toISOString() }))
    const previousRounds = [0, 1, 2].map(index => rounds[index] ?? createEmptyRound<number>())
    const nextRounds = replaceRoundAt(previousRounds, roundIndex, nextRound)
    setProgression(current => grantDailyModeRewards(current, 'loading-screens', day, previousRounds, nextRounds))
    setSaved(current => {
      const currentRounds = [0, 1, 2].map(index => current[day]?.rounds[index] ?? createEmptyRound<number>())
      return { ...current, [day]: { rounds: replaceRoundAt(currentRounds, roundIndex, nextRound) } }
    })
    setSelected(null); setQuery(''); setActiveIndex(0)
  }
  if (!target) return <div className="loading-screen-page"><h1>{t('Арт героя')}</h1><p>Пул безпечних зображень ще формується.</p></div>

  return <div className="loading-screen-page">
    <header className="loading-screen-heading">
      <div><span className="panel-kicker">DOTA 2 · ART RECOGNITION</span><h1>{t('Арт')} <em>{t('героя')}</em></h1><p>{t('Впізнай героя за фрагментом ілюстрації. Кожна помилка відкриває більше зображення.')}</p></div>
      <div className="loading-screen-score"><strong>{completed}/3</strong><span>{t('РАУНДІВ ЗАВЕРШЕНО')}</span></div>
    </header>
    <div className="loading-screen-tabs" role="tablist" aria-label={t('Щоденні раунди')}>
      {rounds.map((round, index) => <button key={index} role="tab" aria-selected={roundIndex === index} className={roundIndex === index ? 'active' : ''} disabled={index > 0 && !rounds.slice(0, index).every(item => item.solved)} onClick={() => switchRound(index)}>
        <span>{round.solved ? '✓' : '0' + (index + 1)}</span><b>{t('Раунд')} {index + 1}</b><small>{round.solved ? t('ВГАДАНО') : round.guesses.length + ' ' + t('спроб')}</small>
      </button>)}
    </div>
    <section className="loading-screen-game">
      <div className="loading-screen-panel-head"><div><span className="panel-kicker">{t('ЗАГАДКА')} {roundIndex + 1} / 3</span><h2>{t('Хто з героїв зображений?')}</h2><p>{t('Без текстових підказок. Уважно розглядай ілюстрацію.')}</p></div><div className="loading-screen-round-count">{String(record.guesses.length).padStart(2, '0')} <small>{t('СПРОБ')}</small></div></div>
      {finished ? <div className="loading-screen-reveal correct">
        <img className="loading-screen-full-art" src={target.art.fullImage} alt={t('Повна ілюстрація Dota 2')} />
        <img src={target.hero.image} alt="" />
        <div><small>{t('ПРАВИЛЬНА ВІДПОВІДЬ')}</small><b>{target.hero.name}</b><span>{t('Героя впізнано!')}</span></div>
        <button type="button" onClick={nextRound}>{roundIndex < 2 ? t('Наступний раунд') : t('Завершити')} <DotaGlyph kind="arrow" size={17} framed={false}/></button>
      </div> : <>
        <div className="loading-screen-art-frame">
          <img className="loading-screen-art-crop" src={target.art.image} alt={t('Фрагмент ілюстрації героя')} style={{ transform: 'scale(' + zoom + ')' }} />
          <span className="loading-screen-art-label">{t('ФРАГМЕНТ')} · {record.guesses.length + 1}</span>
        </div>
        <div className="loading-screen-search">
          <label htmlFor="loading-screen-hero-search">{t('Введи ім\'я героя')}</label>
          <div className="loading-screen-search-control"><DotaGlyph kind="search" size={21} framed={false}/><input id="loading-screen-hero-search" value={query} onChange={event => { setQuery(event.target.value); setSelected(null); setActiveIndex(0) }} onKeyDown={onSearchKeyDown} placeholder={t("Почни вводити ім'я...")} autoComplete="off" aria-autocomplete="list" aria-controls="loading-screen-hero-suggestions" aria-activedescendant={suggestions[activeIndex] ? 'loading-screen-option-' + suggestions[activeIndex].id : undefined} aria-expanded={suggestions.length > 0 && query.length > 0}/>{selected && <button type="button" onClick={() => { setSelected(null); setQuery('') }}>×</button>}</div>
          {query && !selected && suggestions.length > 0 && <div className="loading-screen-suggestions" id="loading-screen-hero-suggestions" role="listbox">{suggestions.map((hero, index) => <button type="button" key={hero.id} id={'loading-screen-option-' + hero.id} role="option" aria-selected={index === activeIndex} className={index === activeIndex ? 'active' : ''} onMouseEnter={() => setActiveIndex(index)} onClick={() => submit(hero)}><img src={hero.icon} alt=""/><span>{hero.name}</span><small>{t(hero.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій')}</small></button>)}</div>}
          {query && !selected && suggestions.length === 0 && <div className="loading-screen-no-results">{t("Героя не знайдено. Спробуй інше ім'я.")}</div>}
        </div>
      </>}
      <div className="loading-screen-attempts"><span>{t('СПРОБИ')}</span><small>{record.guesses.length} {t('неправильних відповідей')}</small></div>
    </section>
    <section className="loading-screen-history"><div className="panel-kicker">{t('ІСТОРІЯ СПРОБ')}</div><div>{guesses.map((hero, index) => <div key={hero.id} className={hero.id === target.hero.id ? 'correct' : 'wrong'}><span>{String(index + 1).padStart(2, '0')}</span><img src={hero.icon} alt=""/><b>{hero.name}</b><small>{hero.id === target.hero.id ? t('ВГАДАНО') : t('НЕВІРНО')}</small></div>)}</div></section>
    {record.solved && !winDismissed && createPortal(<div className="loading-screen-victory" role="dialog" aria-modal="true" aria-label={t('Перемога — повна ілюстрація Dota 2')}><img className="loading-screen-victory-art" src={target.art.fullImage} alt={`Повна ілюстрація Dota 2 — ${target.hero.name}`} /><div className="loading-screen-victory-shade"/><div className="loading-screen-victory-content"><span className="panel-kicker">DOTA 2 · {t('ART REVEALED')}</span><h2>{t('Вітаємо!')}</h2><p>{t('Ти впізнав героя за його ілюстрацією.')}</p><div className="loading-screen-victory-hero"><img src={target.hero.image} alt=""/><div><small>{t('ПРАВИЛЬНА ВІДПОВІДЬ')}</small><strong>{target.hero.name}</strong><span>{record.guesses.length} {t(record.guesses.length === 1 ? 'спроба' : record.guesses.length < 5 ? 'спроби' : 'спроб')}</span></div></div><div className="loading-screen-victory-progress">{roundIndex + 1} / 3 РАУНДИ</div><button type="button" onClick={nextRound}>{roundIndex < 2 ? t('Наступний раунд') : t('Завершити квіз')} <DotaGlyph kind="arrow" size={18} framed={false}/></button></div></div>, document.body)}
  </div>
}
