import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from '../i18n'
import { useHeroSearchKeyboard } from '../game/useHeroSearchKeyboard'
import { getAvailableHeroSuggestions } from '../game/hero-search'
import heroesData from '../data/heroes.json'
import voiceData from '../data/hero-voices.json'
import type { Hero } from '../types'
import { createSeededRandom } from '../game/daily'
import { useUtcDateKey } from '../game/useUtcDateKey'
import { appendGuess, canOpenRound, createEmptyRound, replaceRoundAt } from '../game/round-engine'
import { readVersionedJson, writeVersionedJson, isDailyRoundMap } from '../game/persistence'
import { grantDailyModeRewards, loadProgression, saveProgression } from '../game/progression'
import { loadStats, recordGuess, saveStats } from '../game/statistics'
import { useAchievementSync } from '../game/useAchievementSync'
import { DotaGlyph } from './DotaGlyph'
import heroModelIds from '../data/hero-models.json'
import HeroVictoryModal from './HeroVictoryModal'
import { preloadHeroModel } from './HeroModelView'
import { getNextVoiceClipIndex, getVoiceClipUrl, orderVoiceClipFallbacks } from '../game/quotes-audio'

type VoiceHero = { id: number; name: string; slug: string; clips: { event: string; file: string }[] }
type GuessRound = { guesses: number[]; solved: boolean; failed?: boolean }
type SavedDay = { rounds: GuessRound[] }
const heroes = heroesData as Hero[]
const heroModelMap = heroModelIds as Record<string, string | null>
const voices = voiceData as VoiceHero[]
const voiceById = new Map(voices.map(v => [v.id, v]))

const storageKey = 'dotaguess.quotes.v3'

function dailyTargets(day: string) {
  const available = heroes.filter(hero => (voiceById.get(hero.id)?.clips.length ?? 0) > 0)
  const next = createSeededRandom(day + '|dotaguess-voices-reroll-02-2026-12-13', 'number')
  const pool = [...available]
  const result: { hero: Hero; clips: { event: string; file: string }[] }[] = []
  while (result.length < 3 && pool.length) {
    const index = Math.floor(next() * pool.length)
    const hero = pool.splice(index, 1)[0]
    const clips = voiceById.get(hero.id)?.clips ?? []
    if (!clips.length) continue
    const selectedClip = clips[Math.floor(next() * clips.length)]
    result.push({ hero, clips: orderVoiceClipFallbacks(clips, selectedClip.file) })
  }
  return result
}

export default function QuotesMode() {
  const { t } = useTranslation()
  const day = useUtcDateKey()
  const targets = useMemo(() => dailyTargets(day), [day])
  const [saved, setSaved] = useState<Record<string, SavedDay>>(() => readVersionedJson(storageKey, { version: 1, fallback: {}, validate: isDailyRoundMap, migrations: { 0: value => value } }))
  const [progression, setProgression] = useState(() => loadProgression())
  const [stats, setStats] = useState(() => loadStats())
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [winDismissed, setWinDismissed] = useState(false)
  const [clipIndex, setClipIndex] = useState(0)
  const [audioRetryKey, setAudioRetryKey] = useState(0)
  const [audioStatus, setAudioStatus] = useState<'loading' | 'ready' | 'fallback' | 'unavailable' | 'playback-error'>('loading')
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const rounds = saved[day]?.rounds ?? [createEmptyRound<number>(), createEmptyRound<number>(), createEmptyRound<number>()]
  const record = rounds[roundIndex] ?? createEmptyRound<number>()
  const target = targets[roundIndex]
  const currentClip = target?.clips[clipIndex]
  useEffect(() => { void preloadHeroModel(target?.hero ? heroModelMap[String(target.hero.id)] : null) }, [target?.hero.id])
  useEffect(() => { setClipIndex(0); setAudioStatus('loading') }, [day, roundIndex])
  const suggestions = useMemo(() => selected ? [] : getAvailableHeroSuggestions(heroes, query, record.guesses), [query, selected, record.guesses])
  const { activeIndex, setActiveIndex, onKeyDown: onSearchKeyDown } = useHeroSearchKeyboard(suggestions, hero => submit(hero), () => { setQuery(''); setSelected(null) }, () => selected)
  const completed = rounds.filter(r => r.solved).length
  const finished = record.solved

  useEffect(() => { writeVersionedJson(storageKey, saved, 1) }, [saved])
  useEffect(() => { saveProgression(progression) }, [progression])
  useEffect(() => { saveStats(stats) }, [stats])
  useAchievementSync(stats, progression, setProgression)

  function choose(hero: Hero) { submit(hero) }
  function submit(heroOverride?: Hero) {
    const guess = heroOverride ?? selected
    if (!guess || finished || !target || record.guesses.includes(guess.id)) return
    const correct = guess.id === target.hero.id
    const nextRound = appendGuess(record, guess.id, correct)
    if (!nextRound) return
    setStats(current => recordGuess(current, { id: 'quotes:' + day + ':' + roundIndex + ':' + (record.guesses.length + 1), mode: 'quotes', date: day, roundIndex, guessIndex: record.guesses.length + 1, correct: correct, timestamp: new Date().toISOString() }))
    const previousRounds = [0, 1, 2].map(i => rounds[i] ?? createEmptyRound<number>())
    const nextRounds = replaceRoundAt(previousRounds, roundIndex, nextRound)
    setProgression(current => grantDailyModeRewards(current, 'quotes', day, previousRounds, nextRounds))
    setSaved(current => {
      const currentRounds = [0, 1, 2].map(i => current[day]?.rounds[i] ?? createEmptyRound<number>())
      return { ...current, [day]: { rounds: replaceRoundAt(currentRounds, roundIndex, nextRound) } }
    })
    setFeedback(correct ? 'correct' : 'wrong')
    setSelected(null)
    setQuery('')
    setActiveIndex(0)
  }
  function switchRound(index: number) {
    if (!canOpenRound(rounds, index)) return
    setRoundIndex(index); setFeedback(null); setSelected(null); setQuery(''); setActiveIndex(0); setWinDismissed(false)
  }
  function nextRound() { if (roundIndex < 2) switchRound(roundIndex + 1) }
  function handleAudioError() {
    if (!target) return
    const nextIndex = getNextVoiceClipIndex(clipIndex, target.clips.length)
    if (nextIndex !== null) {
      setAudioStatus('fallback')
      setClipIndex(nextIndex)
    } else {
      setAudioStatus('unavailable')
    }
  }
  async function replayAudio() {
    const audio = audioRef.current
    if (!audio) return
    try {
      audio.currentTime = 0
      await audio.play()
      setAudioStatus('ready')
    } catch {
      setAudioStatus('playback-error')
    }
  }
  function retryAudio() {
    setClipIndex(0)
    setAudioStatus('loading')
    setAudioRetryKey(value => value + 1)
  }

  if (!target) return <div className="quotes-page"><h1>Режим голосів</h1><p>Для цього режиму ще не знайдено голосових реплік.</p></div>

  return <div className="quotes-page app-shell">
    <header className="quotes-heading daily-heading">
      <div><span className="panel-kicker">DOTA 2 · VOICE LINES</span><h1>{t('Цитати')} <em>{t('героїв')}</em></h1><p>{t('Уважно слухай репліку та визнач, кому вона належить.')}</p></div>
      <div className="quotes-score"><strong>{completed}/3</strong><span>{t('РАУНДІВ ЗАВЕРШЕНО')}</span></div>
    </header>
    <div className="quotes-tabs round-selector" role="tablist" aria-label={t('Щоденні раунди')}>
      {rounds.map((r, i) => <button key={i} className={`round-tab ${i === roundIndex ? 'active' : ''} ${r.solved ? 'solved' : ''}`}  disabled={i > 0 && !rounds.slice(0, i).every(x => x.solved)} onClick={() => switchRound(i)}><span>{r.solved ? '✓' : '0' + (i + 1)}</span><b>{t('Раунд')} {i + 1}</b><small>{r.solved ? t('ВГАДАНО') : r.guesses.length + ' ' + t('СПРОБ')}</small></button>)}
    </div>
    <section className="quotes-game-panel game-panel">
      <div className="quotes-panel-title"><div><span className="panel-kicker">{t('ТАЄМНИЙ ГОЛОС')} · {roundIndex + 1} / 3</span><h2>{t('Хто це сказав?')}</h2><p>{t('Прослухай оригінальну репліку з Dota 2.')}</p></div><div className="quotes-wave">♫</div></div>
      <div className="voice-player">
        <div className="voice-emblem"><DotaGlyph kind="voice" size={35}/></div>
        <div className="voice-track"><b>{t('Невідома репліка')}</b><span>{t('Оригінальний голос героя · Dota 2')}</span></div>
        <audio ref={audioRef} key={`${currentClip?.file ?? 'missing'}-${audioRetryKey}`} controls preload="metadata" controlsList="nodownload" src={currentClip ? getVoiceClipUrl(currentClip.file) ?? undefined : undefined} onCanPlay={() => setAudioStatus('ready')} onError={handleAudioError}>{t('Ваш браузер не підтримує аудіо.')}</audio>
        <button type="button" className="guess-submit quote-replay-button" onClick={replayAudio} disabled={!currentClip || audioStatus === 'unavailable'}>{t('Повторити репліку')}</button>
      </div>
      {audioStatus === 'fallback' && <p className="quote-feedback" role="status">{t('Попередній аудіофайл недоступний. Завантажуємо резервну репліку.')}</p>}
      {audioStatus === 'unavailable' && <div className="quote-feedback wrong" role="alert">Не вдалося завантажити жодну репліку для цього героя. <button type="button" onClick={retryAudio}>{t('Спробувати знову')}</button></div>}
      {audioStatus === 'playback-error' && <p className="quote-feedback wrong" role="alert">{t('Браузер не дозволив відтворити аудіо. Натисни Play у вбудованому плеєрі.')}</p>}
      {finished ? <div className="quote-reveal"><img src={target.hero.image} alt=""/><div><small>{record.solved ? 'ПРАВИЛЬНА ВІДПОВІДЬ' : 'ПРАВИЛЬНИЙ ГЕРОЙ'}</small><b>{target.hero.name}</b><span>{record.solved ? 'Голос розпізнано. Чудова робота.' : 'Спроби закінчилися. Слухай наступну репліку.'}</span></div>{roundIndex < 2 && <button onClick={nextRound}>{t('Наступна репліка')} <DotaGlyph kind="arrow" size={17} framed={false}/></button>}</div> :
      <>
        <div className="quote-search"><label htmlFor="quote-hero-search">{t('ОБЕРИ ГЕРОЯ')}</label><div className="quote-search-control"><DotaGlyph kind="search" size={21} framed={false}/><input id="quote-hero-search" value={query} onChange={e => { setQuery(e.target.value); setSelected(null); setActiveIndex(0) }} onKeyDown={onSearchKeyDown} placeholder={t("Введи ім'я героя...")} autoComplete="off" aria-autocomplete="list" aria-controls="quote-hero-suggestions" aria-activedescendant={suggestions[activeIndex] ? `quote-hero-option-${suggestions[activeIndex].id}` : undefined} aria-expanded={suggestions.length > 0 && query.length > 0}/>{selected && <button onClick={() => {setSelected(null);setQuery('')}}>×</button>}</div>
          {query && !selected && suggestions.length > 0 && <div className="quote-suggestions" id="quote-hero-suggestions" role="listbox">{suggestions.map((h, index) => <button type="button" key={h.id} id={`quote-hero-option-${h.id}`} role="option" aria-selected={index === activeIndex} className={index === activeIndex ? 'active' : ''} onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(h)}><img src={h.icon} alt=""/><span>{h.name}</span><small>{t(h.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій')}</small></button>)}</div>}
          {query && !selected && suggestions.length === 0 && <div className="no-results">{t('Героя не знайдено або його вже використано в цьому раунді.')}</div>}
        </div>
        {feedback === 'wrong' && <div className="quote-feedback wrong">{t('Не той герой. Спробуй ще раз — репліку можна прослухати повторно.')}</div>}
        {record.guesses.length >= 3 && !record.solved && <div className="quote-hints"><div className="panel-kicker">{t('ПІДКАЗКА 1 · ОСНОВНИЙ АТРИБУТ')}</div><div className="quote-hint-grid"><div><small>{t('АТРИБУТ ГЕРОЯ')}</small><b>{t(({str:'Сила',agi:'Спритність',int:'Інтелект',all:'Універсальний'} as const)[target.hero.attribute])}</b></div></div></div>}{record.guesses.length >= 5 && !record.solved && <div className="quote-hints"><div className="panel-kicker">{t('ПІДКАЗКА 2 · ТИП АТАКИ')}</div><div className="quote-hint-grid"><div><small>{t('ДИСТАНЦІЯ АТАКИ')}</small><b>{t(target.hero.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій')}</b></div></div></div>}{record.guesses.length >= 7 && !record.solved && <div className="quote-hints"><div className="panel-kicker">{t('ПІДКАЗКА 3 · СКЛАДНІСТЬ')}</div><div className="quote-hint-grid"><div><small>{t('СКЛАДНІСТЬ ГЕРОЯ')}</small><b>{t(({Easy:'Легка',Medium:'Середня',Hard:'Висока'} as const)[target.hero.complexity])}</b></div></div></div>}
      </>}
      <div className="quote-attempts"><span>{t('СПРОБИ')}</span><small>{record.guesses.length} {t('використано · без обмежень')}</small></div>
    </section>
    <section className="quotes-history"><div className="panel-kicker">{t('ІСТОРІЯ СПРОБ')}</div><div className="quote-guess-list">{record.guesses.map((id, i) => { const h = heroes.find(x => x.id === id); const correct = id === target.hero.id; return h ? <div key={id} className={correct ? 'quote-guess-correct' : 'quote-guess-wrong'}><span>{String(i + 1).padStart(2, '0')}</span><img src={h.icon} alt=""/><b>{h.name}</b><small>{correct ? t('ВГАДАНО') : t('НЕ ВІРНО')}</small></div> : null })}</div></section>
    {record.solved && !winDismissed && <HeroVictoryModal hero={target.hero} modelId={heroModelMap[String(target.hero.id)] ?? null} roundIndex={roundIndex} attempts={record.guesses.length} mode="ЦИТАТИ" onContinue={() => { if (roundIndex < 2) nextRound(); else setWinDismissed(true) }} />}
    <footer className="quotes-source">{t('ГОЛОСОВІ ФАЙЛИ: DOTA 2 ·')} <a href="https://huggingface.co/datasets/Sqls1/dota2-sounds" target="_blank" rel="noreferrer">DOTA 2 SOUNDS DATASET</a></footer>
  </div>
}
