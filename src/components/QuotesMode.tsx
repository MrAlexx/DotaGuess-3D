import { useEffect, useMemo, useState } from 'react'
import heroesData from '../data/heroes.json'
import voiceData from '../data/hero-voices.json'
import type { Hero } from '../types'
import { searchHeroes } from '../game/classic'
import { DotaGlyph } from './DotaGlyph'
import heroModelIds from '../data/hero-models.json'
import HeroVictoryModal from './HeroVictoryModal'
import { preloadHeroModel } from './HeroModelView'

type VoiceHero = { id: number; name: string; slug: string; clips: { event: string; file: string }[] }
type GuessRound = { guesses: number[]; solved: boolean; failed?: boolean }
type SavedDay = { rounds: GuessRound[] }
const heroes = heroesData as Hero[]
const heroModelMap = heroModelIds as Record<string, string | null>
const voices = voiceData as VoiceHero[]
const voiceById = new Map(voices.map(v => [v.id, v]))
const todayKey = () => new Date().toISOString().slice(0, 10)
const emptyRound = (): GuessRound => ({ guesses: [], solved: false })
const storageKey = 'dotaguess.quotes.v3'

function hash(value: string) { let h = 2166136261; for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
function dailyTargets(day: string) {
  const available = heroes.filter(h => voiceById.has(h.id))
  let seed = hash(day + '|dotaguess-voices-reroll-02-2026-12-13')
  const next = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
  const pool = [...available]
  const result: { hero: Hero; clip: { event: string; file: string } }[] = []
  while (result.length < 3 && pool.length) {
    const index = Math.floor(next() * pool.length)
    const hero = pool.splice(index, 1)[0]
    const clips = voiceById.get(hero.id)!.clips
    result.push({ hero, clip: clips[Math.floor(next() * clips.length)] })
  }
  return result
}

export default function QuotesMode() {
  const day = todayKey()
  const targets = useMemo(() => dailyTargets(day), [day])
  const [saved, setSaved] = useState<Record<string, SavedDay>>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '{}') } catch { return {} }
  })
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [winDismissed, setWinDismissed] = useState(false)
  const rounds = saved[day]?.rounds ?? [emptyRound(), emptyRound(), emptyRound()]
  const record = rounds[roundIndex] ?? emptyRound()
  const target = targets[roundIndex]
  useEffect(() => { void preloadHeroModel(target?.hero ? heroModelMap[String(target.hero.id)] : null) }, [target?.hero.id])
  const suggestions = useMemo(() => selected ? [] : searchHeroes(heroes, query).filter(hero => !record.guesses.includes(hero.id)), [query, selected, record.guesses])
  const completed = rounds.filter(r => r.solved).length
  const finished = record.solved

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
    if (!guess || finished || !target || record.guesses.includes(guess.id)) return
    const correct = guess.id === target.hero.id
    const nextGuesses = [...record.guesses, guess.id]
    const nextRounds = [0, 1, 2].map(i => i === roundIndex ? { guesses: nextGuesses, solved: correct } : (rounds[i] ?? emptyRound()))
    setSaved(current => ({ ...current, [day]: { rounds: nextRounds } }))
    setFeedback(correct ? 'correct' : 'wrong')
    setSelected(null)
    setQuery('')
    setActiveIndex(0)
  }
  function switchRound(index: number) {
    if (index > 0 && !rounds.slice(0, index).every(r => r.solved)) return
    setRoundIndex(index); setFeedback(null); setSelected(null); setQuery(''); setActiveIndex(0); setWinDismissed(false)
  }
  function nextRound() { if (roundIndex < 2) switchRound(roundIndex + 1) }

  if (!target) return <div className="quotes-page"><h1>Режим голосів</h1><p>Для цього режиму ще не знайдено голосових реплік.</p></div>

  return <div className="quotes-page app-shell">
    <header className="quotes-heading daily-heading">
      <div><span className="panel-kicker">DOTA 2 · VOICE LINES</span><h1>Цитати <em>героїв</em></h1><p>Уважно слухай репліку та визнач, кому вона належить.</p></div>
      <div className="quotes-score"><strong>{completed}/3</strong><span>РАУНДІВ ЗАВЕРШЕНО</span></div>
    </header>
    <div className="quotes-tabs round-selector" role="tablist" aria-label="Щоденні раунди">
      {rounds.map((r, i) => <button key={i} className={`round-tab ${i === roundIndex ? 'active' : ''} ${r.solved ? 'solved' : ''}`}  disabled={i > 0 && !rounds.slice(0, i).every(x => x.solved)} onClick={() => switchRound(i)}><span>{r.solved ? '✓' : '0' + (i + 1)}</span><b>Раунд {i + 1}</b><small>{r.solved ? 'ВГАДАНО' : r.guesses.length + ' СПРОБ'}</small></button>)}
    </div>
    <section className="quotes-game-panel game-panel">
      <div className="quotes-panel-title"><div><span className="panel-kicker">ТАЄМНИЙ ГОЛОС · {roundIndex + 1} / 3</span><h2>Хто це сказав?</h2><p>Прослухай оригінальну репліку з Dota 2.</p></div><div className="quotes-wave">♫</div></div>
      <div className="voice-player">
        <div className="voice-emblem"><DotaGlyph kind="voice" size={35}/></div>
        <div className="voice-track"><b>Невідома репліка</b><span>Оригінальний голос героя · Dota 2</span></div>
        <audio key={target.clip.file} controls preload="metadata" controlsList="nodownload" src={'https://huggingface.co/datasets/Sqls1/dota2-sounds/resolve/main/' + target.clip.file}>Ваш браузер не підтримує аудіо.</audio>
      </div>
      {finished ? <div className="quote-reveal"><img src={target.hero.image} alt=""/><div><small>{record.solved ? 'ПРАВИЛЬНА ВІДПОВІДЬ' : 'ПРАВИЛЬНИЙ ГЕРОЙ'}</small><b>{target.hero.name}</b><span>{record.solved ? 'Голос розпізнано. Чудова робота.' : 'Спроби закінчилися. Слухай наступну репліку.'}</span></div>{roundIndex < 2 && <button onClick={nextRound}>Наступна репліка <DotaGlyph kind="arrow" size={17} framed={false}/></button>}</div> :
      <>
        <div className="quote-search"><label htmlFor="quote-hero-search">ОБЕРИ ГЕРОЯ</label><div className="quote-search-control"><DotaGlyph kind="search" size={21} framed={false}/><input id="quote-hero-search" value={query} onChange={e => { setQuery(e.target.value); setSelected(null); setActiveIndex(0) }} onKeyDown={onSearchKeyDown} placeholder="Введи ім'я героя..." autoComplete="off" aria-autocomplete="list" aria-controls="quote-hero-suggestions" aria-activedescendant={suggestions[activeIndex] ? `quote-hero-option-${suggestions[activeIndex].id}` : undefined} aria-expanded={suggestions.length > 0 && query.length > 0}/>{selected && <button onClick={() => {setSelected(null);setQuery('')}}>×</button>}</div>
          {query && !selected && suggestions.length > 0 && <div className="quote-suggestions" id="quote-hero-suggestions" role="listbox">{suggestions.map((h, index) => <button type="button" key={h.id} id={`quote-hero-option-${h.id}`} role="option" aria-selected={index === activeIndex} className={index === activeIndex ? 'active' : ''} onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(h)}><img src={h.icon} alt=""/><span>{h.name}</span><small>{h.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій'}</small></button>)}</div>}
          {query && !selected && suggestions.length === 0 && <div className="no-results">Героя не знайдено або його вже використано в цьому раунді.</div>}
        </div>
        {feedback === 'wrong' && <div className="quote-feedback wrong">Не той герой. Спробуй ще раз — репліку можна прослухати повторно.</div>}
        {record.guesses.length >= 3 && !record.solved && <div className="quote-hints"><div className="panel-kicker">ПІДКАЗКА 1 · ОСНОВНИЙ АТРИБУТ</div><div className="quote-hint-grid"><div><small>АТРИБУТ ГЕРОЯ</small><b>{({str:'Сила',agi:'Спритність',int:'Інтелект',all:'Універсальний'} as const)[target.hero.attribute]}</b></div></div></div>}{record.guesses.length >= 5 && !record.solved && <div className="quote-hints"><div className="panel-kicker">ПІДКАЗКА 2 · ТИП АТАКИ</div><div className="quote-hint-grid"><div><small>ДИСТАНЦІЯ АТАКИ</small><b>{target.hero.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій'}</b></div></div></div>}{record.guesses.length >= 7 && !record.solved && <div className="quote-hints"><div className="panel-kicker">ПІДКАЗКА 3 · СКЛАДНІСТЬ</div><div className="quote-hint-grid"><div><small>СКЛАДНІСТЬ ГЕРОЯ</small><b>{{Easy:'Легка',Medium:'Середня',Hard:'Висока'}[target.hero.complexity]}</b></div></div></div>}
      </>}
      <div className="quote-attempts"><span>СПРОБИ</span><small>{record.guesses.length} використано · без обмежень</small></div>
    </section>
    <section className="quotes-history"><div className="panel-kicker">ІСТОРІЯ СПРОБ</div><div className="quote-guess-list">{record.guesses.map((id, i) => { const h = heroes.find(x => x.id === id); const correct = id === target.hero.id; return h ? <div key={id} className={correct ? 'quote-guess-correct' : 'quote-guess-wrong'}><span>{String(i + 1).padStart(2, '0')}</span><img src={h.icon} alt=""/><b>{h.name}</b><small>{correct ? 'ВГАДАНО' : 'НЕ ВІРНО'}</small></div> : null })}</div></section>
    {record.solved && !winDismissed && <HeroVictoryModal hero={target.hero} modelId={heroModelMap[String(target.hero.id)] ?? null} roundIndex={roundIndex} attempts={record.guesses.length} mode="ЦИТАТИ" onContinue={() => { if (roundIndex < 2) nextRound(); else setWinDismissed(true) }} />}
    <footer className="quotes-source">ГОЛОСОВІ ФАЙЛИ: DOTA 2 · <a href="https://huggingface.co/datasets/Sqls1/dota2-sounds" target="_blank" rel="noreferrer">DOTA 2 SOUNDS DATASET</a></footer>
  </div>
}
