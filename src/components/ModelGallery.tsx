import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from '../i18n'
import heroData from '../data/heroes.json'
import modelData from '../data/hero-models.json'
import type { Hero } from '../types'
import HeroModelView, { preloadHeroModel } from './HeroModelView'

const heroes = heroData as Hero[]
const models = modelData as Record<string, string | null>

export default function ModelGallery({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const [query, setQuery] = useState('')
  const hero = heroes[index]
  const modelId = models[String(hero.id)] ?? null

  useEffect(() => { void preloadHeroModel(modelId) }, [modelId])

  const filtered = useMemo(() => {
    const value = query.trim().toLocaleLowerCase()
    return heroes.map((item, heroIndex) => ({ hero: item, index: heroIndex }))
      .filter(({ hero: item }) => !value || item.name.toLocaleLowerCase().includes(value) || item.slug.toLocaleLowerCase().includes(value))
  }, [query])

  function move(delta: number) { setIndex(current => (current + delta + heroes.length) % heroes.length) }
  function selectHero(nextIndex: number) { setIndex(nextIndex) }

  return <main className="model-gallery-shell">
    <header className="model-gallery-top">
      <div className="model-gallery-heading">
        <span className="panel-kicker">HERO COLLECTION · DOTA 2</span>
        <h1>{t('Галерея героїв')}</h1>
        <p>{t('Відкрий знайомих персонажів з нового ракурсу — у тривимірному просторі.')}</p>
      </div>
      <button className="model-gallery-back" onClick={onBack}>← {t('На головну')}</button>
    </header>

    <section className="model-gallery-workspace">
      <aside className="model-gallery-sidebar" aria-label={t('Список героїв')}>
        <div className="model-gallery-list-heading"><b>{t('Персонажі')}</b><span>{filtered.length} / {heroes.length}</span></div>
        <div className="model-gallery-search">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder={t('Знайти героя…')} aria-label={t('Знайти героя')} />
          {query && <button onClick={() => setQuery('')} aria-label={t('Очистити пошук')}>×</button>}
        </div>
        <div className="model-gallery-hero-list">
          {filtered.map(({ hero: item, index: heroIndex }) => <button key={item.id} className={'model-gallery-hero-row ' + (heroIndex === index ? 'selected' : '')} onClick={() => selectHero(heroIndex)} aria-current={heroIndex === index ? 'true' : undefined}>
            <img src={item.image} alt="" loading="lazy" />
            <span>{item.name}</span>
            <i aria-hidden="true">›</i>
          </button>)}
          {!filtered.length && <p className="model-gallery-empty">{t('Героя не знайдено. Спробуй інше ім’я.')}</p>}
        </div>
      </aside>

      <section className="model-gallery-view" aria-label={`${t('3D-модель героя')} ${hero.name}`}>
        <div className="model-gallery-current">
          <div className="model-gallery-hero-identity">
            <span className="panel-kicker">{t('ГЕРОЙ')} {String(index + 1).padStart(2, '0')} <i /> {String(heroes.length).padStart(2, '0')}</span>
            <h2>{hero.name}</h2>
            <p>{t('Тривимірна модель персонажа')}</p>
          </div>
          <div className="model-gallery-portrait"><img src={hero.image} alt={`${hero.name} — портрет`} /></div>
        </div>
        <HeroModelView key={hero.id} hero={hero} modelId={modelId} />
        <div className="model-gallery-controls">
          <button className="model-gallery-nav" onClick={() => move(-1)} aria-label={t('Попередній герой')}>← <span>{t('Попередній')}</span></button>
          <div className="model-gallery-position"><span>{String(index + 1).padStart(2, '0')}</span><i />{String(heroes.length).padStart(2, '0')}</div>
          <button className="model-gallery-nav next" onClick={() => move(1)}><span>{t('Наступний')}</span> →</button>
        </div>
      </section>
    </section>
  </main>
}
