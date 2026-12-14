import { useEffect, useMemo, useState } from 'react'
import heroData from '../data/heroes.json'
import modelData from '../data/hero-models.json'
import type { Hero } from '../types'
import HeroModelView, { preloadHeroModel } from './HeroModelView'

type Review = 'good' | 'issue' | 'later'
const heroes = heroData as Hero[]
const models = modelData as Record<string, string | null>
const reviewKey = 'dotaguess.model-review.v1'
function readReviews(): Record<string, Review> {
  try { return JSON.parse(localStorage.getItem(reviewKey) || '{}') as Record<string, Review> } catch { return {} }
}

export default function ModelGallery({ onBack }: { onBack: () => void }) {
  const [index, setIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'unreviewed' | 'good' | 'issue' | 'missing'>('all')
  const [reviews, setReviews] = useState<Record<string, Review>>(readReviews)
  const hero = heroes[index]
  const review = reviews[String(hero.id)]
  const modelId = models[String(hero.id)] ?? null
  useEffect(() => { void preloadHeroModel(modelId) }, [modelId])
  const counts = useMemo(() => ({
    good: Object.values(reviews).filter(v => v === 'good').length,
    issue: Object.values(reviews).filter(v => v === 'issue').length,
    later: Object.values(reviews).filter(v => v === 'later').length,
  }), [reviews])
  const filtered = useMemo(() => heroes.map((h, i) => ({ hero: h, index: i })).filter(({ hero: h }) => {
    const q = query.trim().toLowerCase()
    if (q && !h.name.toLowerCase().includes(q) && !h.slug.toLowerCase().includes(q)) return false
    const r = reviews[String(h.id)]
    if (filter === 'unreviewed') return !r
    if (filter === 'good' || filter === 'issue') return r === filter
    if (filter === 'missing') return !models[String(h.id)]
    return true
  }), [query, filter, reviews])
  function setReview(value: Review) {
    const next = { ...reviews, [String(hero.id)]: value }
    setReviews(next)
    try { localStorage.setItem(reviewKey, JSON.stringify(next)) } catch { /* keep current session state */ }
  }
  function move(delta: number) { setIndex(current => (current + delta + heroes.length) % heroes.length) }
  function selectHero(i: number) { setIndex(i) }

  return <main className="model-gallery-shell">
    <header className="model-gallery-top">
      <a className="brand" href="/"><span className="brand-emblem">◈</span><span>DOTA<span className="brand-gold">GUESS</span></span></a>
      <div className="model-gallery-title"><span className="panel-kicker">ВНУТРІШНІЙ ІНСТРУМЕНТ QA</span><h1>Галерея 3D-моделей</h1><p>Перевір усіх героїв, відмічай дефекти — прогрес зберігається в цьому браузері.</p></div>
      <button className="model-gallery-back" onClick={onBack}>← На головну</button>
    </header>
    <section className="model-gallery-stats">
      <div><strong>{heroes.length}</strong><span>ГЕРОЇВ У КАТАЛОЗІ</span></div>
      <div><strong>{counts.good}</strong><span>ПЕРЕВІРЕНО · ДОБРЕ</span></div>
      <div><strong>{counts.issue}</strong><span>Є ДЕФЕКТИ</span></div>
      <div><strong>{heroes.length - counts.good - counts.issue - counts.later}</strong><span>ЩЕ НЕ ПЕРЕВІРЕНО</span></div>
    </section>
    <section className="model-gallery-workspace">
      <aside className="model-gallery-sidebar">
        <div className="model-gallery-search"><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Знайти героя..." aria-label="Знайти героя"/></div>
        <div className="model-gallery-filters">
          {([['all','Усі'],['unreviewed','Не перевірені'],['good','Добре'],['issue','Дефекти'],['missing','Без 3D']] as const).map(([value,label]) => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{label}</button>)}
        </div>
        <div className="model-gallery-hero-list">
          {filtered.map(({ hero: h, index: i }) => <button key={h.id} className={'model-gallery-hero-row ' + (i === index ? 'selected' : '')} onClick={() => selectHero(i)}>
            <img src={h.image} alt=""/><span>{h.name}</span><small>{!models[String(h.id)] ? '—' : reviews[String(h.id)] === 'good' ? '✓' : reviews[String(h.id)] === 'issue' ? '!' : reviews[String(h.id)] === 'later' ? '…' : '•'}</small>
          </button>)}
          {!filtered.length && <p className="model-gallery-empty">Нічого не знайдено.</p>}
        </div>
      </aside>
      <div className="model-gallery-view">
        <div className="model-gallery-current">
          <div><span className="panel-kicker">ГЕРОЙ {index + 1} / {heroes.length}</span><h2>{hero.name}</h2><p>{modelId ? (modelId.startsWith('hf:') ? 'Hugging Face · додаткова модель' : 'Оригінальна бібліотека dota-loadout') : '3D-модель для цього героя не знайдена'}</p></div>
          <div className={'model-gallery-status ' + (review || 'pending')}>{review === 'good' ? 'ПЕРЕВІРЕНО' : review === 'issue' ? 'Є ДЕФЕКТИ' : review === 'later' ? 'ПОВЕРНУТИСЯ ПІЗНІШЕ' : 'НЕ ПЕРЕВІРЕНО'}</div>
        </div>
        <HeroModelView key={hero.id} hero={hero} modelId={modelId}/>
        <div className="model-gallery-controls">
          <button className="model-gallery-nav" onClick={() => move(-1)}>← Попередній</button>
          <div className="model-gallery-review">
            <button className="review-good" onClick={() => setReview('good')}>✓ Виглядає добре</button>
            <button className="review-issue" onClick={() => setReview('issue')}>! Є дефекти</button>
            <button className="review-later" onClick={() => setReview('later')}>↻ Пізніше</button>
          </div>
          <button className="model-gallery-nav next" onClick={() => move(1)}>Наступний →</button>
        </div>
        <div className="model-gallery-tip">Оглянь героя спереду, збоку та ззаду. Перевір цілісність геометрії, текстури, пропорції, позу й прикріплення зброї. Статус можна змінити будь-коли.</div>
      </div>
    </section>
  </main>
}
