import { useEffect, useMemo, useState } from 'react'
import '../hero-lore.css'
import { heroLoreQuestions } from '../data/hero-lore-questions'
import { heroLoreCandidateQuestions } from '../data/hero-lore-candidate-questions'
import { DotaGlyph } from './DotaGlyph'

const questions = [...heroLoreQuestions, ...heroLoreCandidateQuestions]
type Saved = { xp: number; completed: string[] }
const KEY = 'dotaguess.hero-lore.v1'
const initial: Saved = { xp: 0, completed: [] }
const levels = ['Новачок', 'Знавець', 'Експерт'] as const
const levelDetails = {
  Новачок: { icon: 'spark' as const, subtitle: 'Знайомство зі світом героїв', reward: '10 XP за факт' },
  Знавець: { icon: 'dota' as const, subtitle: 'Глибші знання та деталі біографій', reward: '15 XP за факт' },
  Експерт: { icon: 'trophy' as const, subtitle: 'Випробування для справжніх знавців лору', reward: '20 XP за факт' },
}
const xpFor = (difficulty: string) => difficulty === 'Новачок' ? 10 : difficulty === 'Знавець' ? 15 : 20

export default function LoreChronicles() {
  const [saved, setSaved] = useState<Saved>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? { ...initial, ...JSON.parse(raw) } : initial
    } catch { return initial }
  })
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [showArchive, setShowArchive] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const [selected, setSelected] = useState<string[]>([...levels])
  const [heroFilter, setHeroFilter] = useState('Усі герої')

  const active = useMemo(() => questions.filter(q => selected.includes(q.difficulty)), [selected])
  const current = active[index] ?? active[0] ?? questions[0]
  const completed = saved.completed
  const heroes = ['Усі герої', ...Array.from(new Set(questions.map(q => q.hero)))]
  const archive = useMemo(() => questions.filter(q => heroFilter === 'Усі герої' || q.hero === heroFilter), [heroFilter])
  const progress = questions.length ? completed.length / questions.length * 100 : 0
  const sessionProgress = active.length ? (index + (choice !== null ? 1 : 0)) / active.length * 100 : 0
  const unlockedInSelection = active.filter(q => completed.includes(q.id)).length

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* keep progress in memory */ }
  }, [saved])

  function answer(n: number) {
    if (choice !== null || !current) return
    setChoice(n)
    if (n === current.answer && !completed.includes(current.id)) {
      setSaved(s => ({ ...s, xp: s.xp + xpFor(current.difficulty), completed: [...s.completed, current.id] }))
    }
  }

  function toggle(level: string) {
    setSelected(items => items.includes(level) ? items.filter(x => x !== level) : [...items, level])
  }

  function startGame() {
    if (!active.length) return
    setIndex(0)
    setChoice(null)
    setGameStarted(true)
  }

  function nextQuestion() {
    setChoice(null)
    setIndex(i => (i + 1) % active.length)
  }

  return (
    <div className="hero-lore-page premium-lore">
      <section className="hero-lore-hero premium-lore-hero">
        <div className="premium-lore-ornament" aria-hidden="true"><DotaGlyph kind="sigil" size={150} /></div>
        <div className="hero-lore-eyebrow">DOTA 2 · HERO LORE ARCHIVE · ОФІЦІЙНІ БІОГРАФІЇ</div>
        <div className="hero-lore-title-row">
          <div><h1>Архів <em>героїв</em></h1><p>Минуле, походження, мотиви та долі персонажів світу Dota.</p></div>
          <div className="hero-lore-xp"><strong>{saved.xp.toLocaleString('uk-UA')}</strong><span>ДОСВІД XP</span></div>
        </div>
        <div className="hero-lore-progress" role="progressbar" aria-label="Відкриті факти лору" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={completed.length}>
          <span style={{ width: progress + '%' }} />
        </div>
        <div className="hero-lore-meta"><span>{completed.length} / {questions.length} ФАКТІВ ВІДКРИТО</span><span>КОЛЕКЦІЯ ЗНАНЬ · DOTA 2</span></div>
      </section>

      <div className="hero-lore-tabs premium-lore-tabs" role="tablist" aria-label="Розділи архіву">
        <button role="tab" aria-selected={!showArchive} className={!showArchive ? 'active' : ''} onClick={() => setShowArchive(false)}>
          <DotaGlyph kind="spark" size={17} /> Вікторина
        </button>
        <button role="tab" aria-selected={showArchive} className={showArchive ? 'active' : ''} onClick={() => setShowArchive(true)}>
          <DotaGlyph kind="dota" size={17} /> Архів знань <span>{completed.length}/{questions.length}</span>
        </button>
      </div>

      {!showArchive ? (
        !gameStarted ? (
          <section className="hero-lore-setup premium-lore-setup">
            <div className="premium-lore-setup-head">
              <div><span className="hero-lore-kicker">ОБЕРИ СВОЄ ВИПРОБУВАННЯ</span><h2>Наскільки добре ти знаєш лор?</h2><p>Обери одну складність або поєднай усі три. Кожен правильний факт поповнює твою колекцію знань.</p></div>
              <div className="premium-lore-setup-stat"><b>{unlockedInSelection}<small> / {active.length}</small></b><span>ВЖЕ ВІДКРИТО</span></div>
            </div>
            <div className="hero-lore-difficulty-picks premium-difficulty-grid">
              {levels.map((level, i) => {
                const detail = levelDetails[level]
                const count = questions.filter(q => q.difficulty === level).length
                const unlocked = questions.filter(q => q.difficulty === level && completed.includes(q.id)).length
                return (
                  <button key={level} className={selected.includes(level) ? 'selected' : ''} onClick={() => toggle(level)} aria-pressed={selected.includes(level)}>
                    <span className="premium-difficulty-index">0{i + 1}</span>
                    <span className="premium-difficulty-icon"><DotaGlyph kind={detail.icon} size={27} framed={false} /></span>
                    <span className="premium-difficulty-name">{level}</span>
                    <small>{detail.subtitle}</small>
                    <span className="premium-difficulty-bottom"><b>{count} питань</b><i>{detail.reward}</i></span>
                    <span className="premium-difficulty-progress"><i style={{ width: count ? unlocked / count * 100 + '%' : '0%' }} /></span>
                    <span className="premium-difficulty-check" aria-hidden="true">{selected.includes(level) ? '✓' : '+'}</span>
                  </button>
                )
              })}
            </div>
            <div className="hero-lore-setup-footer premium-lore-setup-footer">
              <div><b>{active.length} питань у добірці</b><small>{unlockedInSelection} фактів уже відкрито · прогрес зберігається</small></div>
              <button disabled={!active.length} onClick={startGame}>Почати випробування <DotaGlyph kind="arrow" size={18} framed={false} /></button>
            </div>
          </section>
        ) : (
          <section className="hero-lore-card premium-lore-game">
            <div className="premium-question-progress">
              <div><span className="hero-lore-kicker">ВИПРОБУВАННЯ · {current.difficulty.toUpperCase()}</span><b>ЗАПИТАННЯ {index + 1} <i>/ {active.length}</i></b></div>
              <div className="premium-question-progress-track"><span style={{ width: sessionProgress + '%' }} /></div>
            </div>
            <div className="hero-lore-card-top"><div><span className="hero-lore-kicker">ІСТОРІЯ ПЕРСОНАЖА</span><h2>{current.hero}</h2></div><span className="hero-lore-difficulty">{current.difficulty}</span></div>
            <h3 className="hero-lore-question">{current.prompt}</h3>
            <div className="hero-lore-options" aria-label="Варіанти відповіді">
              {current.options.map((option, i) => (
                <button key={option} disabled={choice !== null} className={choice === null ? '' : i === current.answer ? 'correct' : i === choice ? 'incorrect' : 'dimmed'} style={{ backgroundImage: `url("${current.image}")` }} onClick={() => answer(i)}>
                  <span>{String.fromCharCode(65 + i)}</span>{option}{choice !== null && i === current.answer && <b>✓</b>}
                </button>
              ))}
            </div>
            {choice !== null && (
              <div className={'hero-lore-feedback premium-lore-feedback ' + (choice === current.answer ? 'is-correct' : 'is-wrong')} aria-live="polite">
                <b>{choice === current.answer ? 'Правильно. +' + xpFor(current.difficulty) + ' XP' : 'Не зовсім. Правильна відповідь підсвічена.'}</b>
                <p>{current.explanation}</p>
                <div className="hero-lore-source"><span>ДЖЕРЕЛО · ОФІЦІЙНА БІОГРАФІЯ VALVE</span><a href={current.source} target="_blank" rel="noreferrer">Відкрити історію героя ↗</a></div>
                <button className="hero-lore-next" onClick={nextQuestion}>Наступне запитання <DotaGlyph kind="arrow" size={17} framed={false} /></button>
              </div>
            )}
            <div className="hero-lore-card-foot"><span>{current.hero}</span><button onClick={() => { setGameStarted(false); setChoice(null); setIndex(0) }}>Змінити складність</button><span>АРХІВ ЗБЕРІГАЄ ВІДКРИТІ ФАКТИ</span></div>
          </section>
        )
      ) : (
        <section className="hero-lore-archive premium-lore-archive">
          <div className="hero-lore-archive-head"><div><span className="hero-lore-kicker">ЗІБРАНІ ЗНАННЯ</span><h2>Колекція відкритих фактів</h2></div><select value={heroFilter} onChange={e => setHeroFilter(e.target.value)} aria-label="Фільтр за героєм">{heroes.map(hero => <option key={hero}>{hero}</option>)}</select></div>
          {archive.map(question => (
            <article className="hero-lore-fact" key={question.id}>
              <img className="hero-lore-fact-image" src={question.image} alt={question.imageAlt} loading="lazy" />
              <div><span>{question.hero} · {question.difficulty}</span><h3>{question.prompt}</h3>{completed.includes(question.id) ? <><p>{question.explanation}</p><small>ВІДПОВІДЬ: {question.options[question.answer]}</small></> : <p>Відповідай правильно у вікторині, щоб відкрити цей факт.</p>}</div>
              <span className={completed.includes(question.id) ? 'fact-unlocked' : 'fact-locked'}>{completed.includes(question.id) ? 'ВІДКРИТО' : 'ЗАКРИТО'}</span>
              <a href={question.source} target="_blank" rel="noreferrer">ДЖЕРЕЛО ↗</a>
            </article>
          ))}
        </section>
      )}

      <div className="hero-lore-note premium-lore-note"><b>Джерела та достовірність.</b> Факти базуються на офіційних біографіях героїв Valve. Чутки й невідомі деталі не подаються як підтверджені факти.</div>
      <div className="hero-lore-secondary premium-lore-secondary"><span>БІЛЬШЕ СЮЖЕТНИХ ДЕТАЛЕЙ</span><a href="/chronicles/comics" onClick={e => { e.preventDefault(); window.history.pushState({}, '', '/chronicles/comics'); window.dispatchEvent(new PopStateEvent('popstate')); window.scrollTo({ top: 0, behavior: 'instant' }) }}>Комікси та події <DotaGlyph kind="arrow" size={16} framed={false} /></a></div>
    </div>
  )
}
