import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { createRealmWorld } from '../game/realmWorld'
import HomeHeroScene from './HomeHeroScene'
import { useTranslation } from '../i18n'

type Page = 'classic' | 'gallery' | 'quotes' | 'abilities' | 'loading' | 'chronicles' | 'items'
type Props = { onNavigate: (page: Page) => void }
type Mode = { id: string; number: string; title: string; subtitle: string; description: string; action: string; page: Page; color: number; symbol: string }

const modes: Mode[] = [
  { id: 'classic', number: '01', title: 'Дедукція', subtitle: 'TRIAL OF KNOWLEDGE', description: 'Перевір знання героїв Dota 2: знаходь правильні відповіді та відкривай нові випробування.', action: 'Увійти у випробування', page: 'classic', color: 0xd8a45d, symbol: '⚔' },
  { id: 'quotes', number: '02', title: 'Цитати', subtitle: 'VOICES OF THE REALM', description: 'Впізнавай героїв за культовими фразами та голосами світу Dota.', action: 'Впізнати героя', page: 'quotes', color: 0x80b6d0, symbol: '❝' },
  { id: 'abilities', number: '03', title: 'Здібності', subtitle: 'ARCANE FORGE', description: 'Розпізнавай здібності, їхні ефекти та власників серед героїв Dota 2.', action: 'Відкрити аркану', page: 'abilities', color: 0x9d8ce0, symbol: '✧' },
  { id: 'art', number: '04', title: 'Арт героя', subtitle: 'THE REVEALED CANVAS', description: 'Відкривай ілюстрації та визначай героїв за деталями їхнього образу.', action: 'Дослідити галерею', page: 'loading', color: 0xd6ad68, symbol: '▧' },
  { id: 'lore', number: '05', title: 'Лор героїв', subtitle: 'CHRONICLES OF THE ANCIENTS', description: 'Досліджуй історії, зв’язки та таємниці героїв всесвіту Dota.', action: 'Читати хроніки', page: 'chronicles', color: 0x8eb58b, symbol: '✥' },
  { id: 'items', number: '06', title: 'Потайна лавка', subtitle: 'THE SECRET SHOP', description: 'Впізнавай предмети Dota 2 за іконками та перевіряй знання арсеналу.', action: 'Відкрити крамницю', page: 'items', color: 0xc99b58, symbol: '✦' },
]

function SecretShopSigil() {
  return <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path d="M13 16.5h22l3.2 23H9.8l3.2-23Z" fill="#30271c" stroke="currentColor" strokeWidth="1.6"/>
    <path d="M17 17c.5-6.1 3-9.2 7-9.2s6.5 3.1 7 9.2" fill="none" stroke="currentColor" strokeWidth="2"/>
    <path d="M14 21h20M12 35h24" stroke="#e7c17d" strokeWidth="1" opacity=".7"/>
    <path d="m24 19 7 7-7 8-7-8 7-7Z" fill="#c58d43" stroke="#f4d99d" strokeWidth="1.5"/>
    <path d="m24 22 3.8 4-3.8 4-3.8-4 3.8-4Z" fill="#f4e2b9"/>
    <path d="M8 12h5m22 0h5M24 2v4M7 28l-3 2m37-2 3 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity=".8"/>
  </svg>
}

export default function HomePage({ onNavigate }: Props) {
  const { t } = useTranslation()
  const host = useRef<HTMLDivElement>(null)
  const api = useRef<ReturnType<typeof createRealmWorld> | null>(null)
  const [activeId, setActiveId] = useState('classic')
  const [webgl, setWebgl] = useState(true)
  const [secret, setSecret] = useState(false)
  const active = modes.find(mode => mode.id === activeId) ?? modes[0]

  useEffect(() => {
    if (!host.current) return
    try {
      api.current = createRealmWorld(host.current, modes, setActiveId, onNavigate, () => setSecret(value => !value))
    } catch (error) {
      console.error('Не вдалося створити 3D-сцену DotaGuess:', error)
      setWebgl(false)
    }
    return () => { api.current?.cleanup(); api.current = null }
  }, [onNavigate])

  useEffect(() => { api.current?.setHover(activeId) }, [activeId])

  return <div className="realm-home">
    <section className="realm-hero">
      <div className="realm-atmosphere" aria-hidden="true"><span /><span /><span /></div>
      <div className="realm-title">
        <div>
          <div className="realm-eyebrow"><i /> THE ANCIENTS' KNOWLEDGE TRIALS <i /></div>
          <h1>{t('Випробуй себе.')}<br /><em>{t('Пізнай світ Dota.')}</em></h1>
          <p>{t('Шість порталів. Шість шляхів до майстерності. Обери своє випробування та вирушай назустріч таємницям Древніх.')}</p>
        </div>
        <span className="realm-title-side"><i /> 06 PORTALS <b>✦</b> ONE REALM</span>
      </div>
      <div className="realm-world-wrap">
        <div className="realm-world" ref={host}>
          {!webgl && <div className="realm-fallback"><b>✦</b><span>THE KNOWLEDGE REALM</span></div>}
        </div>
        <HomeHeroScene />
        <div className="realm-world-vignette" />
        <div className="realm-world-hint">{t('НАВЕДИ НА ПОРТАЛ, ЩОБ ОБРАТИ ВИПРОБУВАННЯ')}</div>
      </div>
      <div className="realm-selection">
        <div className="realm-selection-head"><span>{t('ОБЕРИ СВІЙ ШЛЯХ')}</span><small>SELECT A TRIAL · 0{modes.findIndex(mode => mode.id === activeId) + 1}/06</small></div>
        <div className="realm-portals">{modes.map(mode => <button key={mode.id} className={activeId === mode.id ? 'realm-portal-choice active' : 'realm-portal-choice'} onMouseEnter={() => setActiveId(mode.id)} onFocus={() => setActiveId(mode.id)} onClick={() => onNavigate(mode.page)} style={{ '--portal-color': `#${mode.color.toString(16).padStart(6, '0')}` } as CSSProperties}>
          <span className="realm-choice-number">{mode.number}</span><span className="realm-choice-symbol">{mode.id === 'items' ? <SecretShopSigil /> : mode.symbol}</span><span className="realm-choice-copy"><b>{t(mode.title)}</b><small>{mode.subtitle}</small></span><span className="realm-choice-state">{activeId === mode.id ? t('ОБРАНО') : t('УВІЙТИ')}</span>
        </button>)}</div>
        <div className="realm-active-trial"><span className="realm-active-index">TRIAL / {active.number}</span><div className="realm-active-copy"><small>{t(active.subtitle)}</small><h2>{t(active.title)}</h2><p>{t(active.description)}</p></div><button className="realm-enter" onClick={() => onNavigate(active.page)}>{t(active.action)}<b>→</b></button></div>
      </div>
      <div className="realm-bottom-mark">MOVE THROUGH THE PORTALS <i /> DISCOVER · LEARN · MASTER</div>
    </section>
    <section className="realm-archives" id="realm-archives">
      <div className="realm-archives-head"><div><small>BEYOND THE TRIALS</small><h2>{t('За межами')} <em>{t('випробувань')}</em></h2><p>{t('Історії, образи та приховані світи, що доповнюють подорож крізь DotaGuess.')}</p></div><span>02 / THE ARCHIVES</span></div>
      <div className="realm-archive-grid">
        <button className="realm-archive-card gallery" onClick={() => onNavigate('gallery')}><span /><div><small>HERO EXHIBITION</small><b>{t('3D-галерея')}</b><i>{t('Дослідити героїв →')}</i></div></button>
        <button className="realm-secret-card" onClick={() => setSecret(value => !value)}><b>✧</b><small>THE HIDDEN CHAMBER</small><strong>{t(secret ? 'Таємницю відкрито' : 'Тут приховано дещо особливе')}</strong><p>{t(secret ? 'Ти знайшов приховану залу. Досліджуй світ уважно — не всі секрети лежать на поверхні.' : 'Знайди кристал у центрі острова та відкрий приховану таємницю.')}</p><i>{secret ? 'SECRET DISCOVERED ✦' : 'REVEAL SECRET →'}</i></button>
      </div>
    </section>
    <footer className="realm-footer"><b>DOTA<span>GUESS</span></b><small>{t('Фанатський проєкт. Не пов’язаний з Valve.')}</small><small>GG WP</small></footer>
  </div>
}
