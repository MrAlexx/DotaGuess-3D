import { useEffect, useMemo, useState } from 'react'
import heroData from './data/heroes.json'
import { compareGuess, getCurrentStreak, getDailyHero, searchHeroes, utcDateKey, type CellStatus } from './game/classic'
import type { DailyRecord, Hero } from './types'

const heroes = heroData as Hero[]
const storageKey = 'dotaguess.classic.v2'
type Records = Record<string, DailyRecord>

function loadRecords(): Records {
  try {
    const value = localStorage.getItem(storageKey)
    return value ? JSON.parse(value) as Records : {}
  } catch {
    return {}
  }
}

const positionNames: Record<string, string> = { Carry: 'Керрі', Midlane: 'Мід', Offlane: 'Оффлейн', Support: 'Сапорт', 'Hard Support': 'Хард-сапорт' }
const speciesNames: Record<string, string> = { Ancient:'Прадавній', Automaton:'Автоматон', Celestial:'Небожитель', Centaur:'Кентавр', 'Creature of Darkness':'Створіння темряви', Demon:'Демон', Dragon:'Дракон', Druid:'Друїд', Elemental:'Елементаль', Fae:'Фея', Frog:'Жаба', Fundamental:'Фундаментальна сутність', Gargoyle:'Гаргулья', Giant:'Велетень', God:'Бог', Gorgon:'Горгона', Human:'Людина', Kazurai:'Казурай', Keen:'Кін', 'Magically altered':'Магічно змінений', Magicborn:'Народжений магією', Magnoceros:'Магноцерос', 'Masked One':'Носій маски', Meranth:'Мерант', Monkey:'Мавпа', ['Nature\x27s Prophet']:'Пророк природи', 'Nether Being':'Істота з Потобіччя', Oglodi:'Оглоді', Ogre:'Огр', 'Outer Being':'Позамежна істота', Pangolier:'Пангольєр', Revenant:'Привид', Satyr:'Сатир', Scarab:'Скарабей', Skywrath:'Небесний гнів', Spider:'Павук', Star:'Зоряна істота', Titan:'Титан', Treant:'Трент', Troll:'Троль', Tusk:'Морж', Undead:'Нежить', Unknown:'Невідомо', Ursa:'Урса', Venomancer:'Отруйник', Weaver:'Ткач', Wolf:'Вовк', Wraith:'Примара' };
const attributeNames: Record<Hero['attribute'], string> = {
  str: 'Сила', agi: 'Спритність', int: 'Інтелект', all: 'Універсальний',
}
const statusNames: Record<CellStatus, string> = {
  correct: 'Збіг', partial: 'Частковий збіг', incorrect: 'Не збігається', higher: 'Значення більше', lower: 'Значення менше',
}
const statusMarks: Record<CellStatus, string> = {
  correct: '✓', partial: '◐', incorrect: '×', higher: '↑', lower: '↓',
}

function App() {
  const [today, setToday] = useState(() => utcDateKey(new Date()))
  const answer = useMemo(() => getDailyHero(heroes, today), [today])
  const [records, setRecords] = useState<Records>(loadRecords)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const record = records[today] ?? { guesses: [], solved: false }
  const guessedIds = record.guesses
  const guesses = useMemo(() => guessedIds.map((id) => heroes.find((hero) => hero.id === id)).filter((hero): hero is Hero => Boolean(hero)), [guessedIds])
  const suggestions = useMemo(() => searchHeroes(heroes, query).filter((hero) => !guessedIds.includes(hero.id)), [query, guessedIds])
  const solvedDates = Object.entries(records).filter(([, item]) => item.solved).map(([date]) => date)
  const streak = getCurrentStreak(solvedDates, today)
  const completed = record.solved
  const average = solvedDates.length
    ? (solvedDates.reduce((sum, date) => sum + (records[date]?.guesses.length ?? 0), 0) / solvedDates.length).toFixed(1)
    : '—'

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(records)) } catch { /* local progress remains in memory */ }
  }, [records])

  useEffect(() => {
    const refreshDay = () => setToday(utcDateKey(new Date()))
    const timer = window.setInterval(refreshDay, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  function chooseHero(hero: Hero) {
    setSelected(hero)
    setQuery(hero.name)
    setActiveIndex(0)
  }

  function submitGuess() {
    if (!selected || completed || guessedIds.includes(selected.id)) return
    const nextGuesses = [...guessedIds, selected.id]
    const won = selected.id === answer.id
    setRecords((current) => ({
      ...current,
      [today]: { guesses: nextGuesses, solved: won, ...(won ? { completedAt: new Date().toISOString() } : {}) },
    }))
    setSelected(null)
    setQuery('')
  }

  function shareResult() {
    const grid = guesses.map((guess) => guess.id === answer.id ? '🟩' : '⬛').join('')
    const text = `DotaGuess Classic · ${today}\n${record.solved ? `Вгадав за ${guesses.length} спроб(и)!` : 'Мій щоденний результат'}\n${grid}\n${window.location.href}`
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2200)
      }).catch(() => window.prompt('Скопіюй результат:', text))
    } else {
      window.prompt('Скопіюй результат:', text)
    }
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (suggestions[activeIndex]) chooseHero(suggestions[activeIndex])
      else if (suggestions.length === 1) chooseHero(suggestions[0])
    } else if (event.key === 'Escape') {
      setQuery('')
      setSelected(null)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="DotaGuess — головна"><span className="brand-emblem">D</span><span>DOTA<span className="brand-gold">GUESS</span></span></a>
        <nav aria-label="Основна навігація"><a className="nav-active" href="#daily">Щодня</a><a href="#modes">Режими</a><a href="#stats">Статистика</a></nav>
        <div className="top-streak" title="Поточна серія перемог"><span>🔥</span><b>{streak}</b><small>серія</small></div>
      </header>

      <section className="daily-heading" id="daily">
        <div className="eyebrow"><span className="live-dot" /> ЩОДЕННИЙ ВИКЛИК <span className="eyebrow-divider">/</span> CLASSIC</div>
        <h1>Впізнай <em>героя.</em></h1>
        <p>Одна загадка на день. Кожна спроба відкриває нові підказки.</p>
        <div className="date-line"><span>ЩОДЕННИЙ НАБІР</span><b>{new Date(`${today}T12:00:00Z`).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</b><span className="date-separator">·</span><span>{heroes.length} ГЕРОЇВ У БАЗІ</span></div>
      </section>

      <section className="game-panel" aria-label="Гра Classic">
        <div className="game-panel-head">
          <div><span className="panel-kicker">01 / CLASSIC MODE</span><h2>Хто цей герой?</h2><p>Введи ім’я героя, щоб порівняти його характеристики.</p></div>
          <div className="attempt-count"><strong>{guesses.length.toString().padStart(2, '0')}</strong><span>СПРОБ</span></div>
        </div>

        {!completed && (
          <div className="guess-form">
            <div className="search-wrap">
              <label htmlFor="hero-search">Обери героя Dota 2</label>
              <div className="search-control">
                <span className="search-symbol">⌕</span>
                <input id="hero-search" type="search" autoComplete="off" placeholder="Почни вводити ім’я героя..." value={query} onChange={(event) => { setQuery(event.target.value); setSelected(null); setActiveIndex(0) }} onKeyDown={onSearchKeyDown} aria-autocomplete="list" aria-controls="hero-suggestions" aria-activedescendant={suggestions[activeIndex] ? "hero-option-" + suggestions[activeIndex].id : undefined} aria-expanded={suggestions.length > 0 && query.length > 0} />
                <kbd>ENTER</kbd>
              </div>
              {query && !selected && suggestions.length > 0 && (
                <ul className="suggestions" id="hero-suggestions" role="listbox" aria-label="Знайдені герої">
                  {suggestions.map((hero, index) => (
                    <li key={hero.id}>
                      <button type="button" id={"hero-option-" + hero.id} role="option" aria-selected={index === activeIndex} className={index === activeIndex ? 'suggestion active' : 'suggestion'} onMouseEnter={() => setActiveIndex(index)} onClick={() => chooseHero(hero)}>
                        <img src={hero.icon} alt="" onError={(event) => { event.currentTarget.style.visibility = 'hidden' }} />
                        <span>{hero.name}</span><small>{hero.attackType === 'Melee' ? 'Ближній бій' : 'Дальній бій'}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {query && !selected && suggestions.length === 0 && <div className="no-results">Героя не знайдено або його вже використано.</div>}
            </div>
            <button className="guess-submit" type="button" onClick={submitGuess} disabled={!selected}>Зробити спробу <span>↗</span></button>
          </div>
        )}

        {selected && !completed && <div className="selected-hero"><img src={selected.image} alt="" /><span>Обрано: <b>{selected.name}</b></span><button type="button" onClick={() => { setSelected(null); setQuery('') }} aria-label="Скасувати вибір">×</button></div>}

        {guesses.length > 0 && (
          <div className="results-wrap" aria-live="polite">
            <div className="table-scroll">
              <table className="guess-table">
                <thead><tr><th className="hero-column">ГЕРОЙ</th><th>СТАТЬ</th><th>ВИД</th><th>ПОЗИЦІЇ</th><th>АТРИБУТ</th><th>ТИП АТАКИ</th><th>СКЛАДНІСТЬ</th><th>РІК ВИХОДУ</th></tr></thead>
                <tbody>
                  {[...guesses].reverse().map((guess) => { const result = compareGuess(guess, answer); return <tr key={guess.id}>
                    <th className="hero-cell"><img src={guess.image} alt="" onError={(event) => { event.currentTarget.style.visibility = 'hidden' }} /><span>{guess.name}</span></th>
                    <td><Feedback status={result.cells.gender} label={guess.gender === 'Male' ? 'Чоловіча' : guess.gender === 'Female' ? 'Жіноча' : 'Інша'} /></td>
                    <td><Feedback status={result.cells.species} label={guess.species.map((species) => speciesNames[species] ?? species).join(', ')} /></td>
                    <td><Feedback status={result.cells.positions} label={guess.positions.map((position) => positionNames[position] ?? position).join(', ')} /></td>
                    <td><Feedback status={result.cells.attribute} label={attributeNames[guess.attribute]} /></td>
                    <td><Feedback status={result.cells.rangeTypes} label={guess.rangeTypes.map((type) => type === 'Melee' ? 'Ближня' : 'Дальня').join(', ')} /></td>
                    <td><Feedback status={result.cells.complexity} label={guess.complexity === 'Easy' ? 'Легка' : guess.complexity === 'Medium' ? 'Середня' : 'Важка'} /></td>
                    <td><Feedback status={result.cells.releaseYear} label={String(guess.releaseYear)} /></td>
                  </tr> })}
                </tbody>
              </table>
            </div>
            <div className="legend"><span><i className="legend-box correct" /> Збіг</span><span><i className="legend-box partial" /> Частковий збіг</span><span><i className="legend-box wrong" /> Немає збігу</span><span>↑ / ↓ — більше або менше</span></div>
          </div>
        )}

        {completed && <div className="win-banner"><div className="win-icon">✦</div><div><span className="panel-kicker">ВИКЛИК ПРОЙДЕНО</span><h3>Чудова робота!</h3><p>Ти знайшов героя за {guesses.length} {guesses.length === 1 ? 'спробу' : 'спроб(и)'}.</p></div><button type="button" onClick={shareResult}>{copied ? 'Скопійовано ✓' : 'Поділитися результатом ↗'}</button></div>}
        {!completed && guesses.length > 0 && <div className="progress-note">Підказки відкриваються після кожної спроби. Продовжуй — ти близько.</div>}
        {guesses.length === 0 && <div className="empty-hint"><span>◈</span><p>Твоя історія спроб з’явиться тут.</p></div>}
      </section>

      <section className="how-to">
        <div className="how-heading"><span className="panel-kicker">ЯК ГРАТИ</span><h2>Зчитуй підказки.</h2></div>
        <div className="hint-examples">
          <div className="hint-example"><span className="hint-swatch green">✓</span><div><b>Зелений</b><small>Характеристика збігається.</small></div></div>
          <div className="hint-example"><span className="hint-swatch amber">?</span><div><b>Жовтий</b><small>Є частковий збіг виду або позицій</small></div></div>
          <div className="hint-example"><span className="hint-swatch red">?</span><div><b>Стрілки</b><small>Показують, чи рік виходу раніший або пізніший</small></div></div>
        </div>
      </section>

      <section className="stats-section" id="stats">
        <div className="section-title"><div><span className="panel-kicker">ТВОЯ ФОРМА</span><h2>Статистика</h2></div><span className="stats-caption">ЗБЕРІГАЄТЬСЯ НА ЦЬОМУ ПРИСТРОЇ</span></div>
        <div className="stats-grid">
          <Stat value={solvedDates.length.toString()} label="РОЗГАДАНО" />
          <Stat value={streak.toString()} label="ПОТОЧНА СЕРІЯ" />
          <Stat value={solvedDates.length ? average : '—'} label="СЕРЕДНЬО СПРОБ" />
          <Stat value={solvedDates.length ? (solvedDates.filter((date) => records[date]?.guesses.length === 1).length / solvedDates.length * 100).toFixed(0) + '%' : '—'} label="З ПЕРШОЇ СПРОБИ" />
        </div>
      </section>

      <section className="mode-section" id="modes">
        <div className="section-title"><div><span className="panel-kicker">БІЛЬШЕ ВИПРОБУВАНЬ</span><h2>Обери свій режим.</h2></div><span className="stats-caption">ЩЕ 3 РЕЖИМИ В РОЗРОБЦІ</span></div>
        <div className="mode-grid">
          <ModeCard number="02" title="Quote" desc="Впізнай героя за його фразою." />
          <ModeCard number="03" title="Ability" desc="Знайди власника здібності." />
          <ModeCard number="04" title="Loading Screen" desc="Відкрий героя за фрагментом арту." />
        </div>
      </section>

      <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-emblem">D</span><span>DOTA<span className="brand-gold">GUESS</span></span></a><span>Незалежний фан-проєкт. Не пов’язаний із Valve.</span><span>GG WP · {today}</span></footer>
    </main>
  )
}

function Feedback({ status, label }: { status: CellStatus; label: string }) {
  return <div className={`feedback ${status}`} title={statusNames[status]}><span className="feedback-mark">{statusMarks[status]}</span><span>{label}</span></div>
}

function Stat({ value, label }: { value: string; label: string }) {
  return <div className="stat-card"><strong>{value}</strong><span>{label}</span></div>
}

function ModeCard({ number, title, desc }: { number: string; title: string; desc: string }) {
  return <article className="mode-card"><div className="mode-card-top"><span>{number} / MODE</span><span className="mode-lock">◈</span></div><h3>{title}</h3><p>{desc}</p><span className="coming-soon">СКОРО</span></article>
}

export default App
