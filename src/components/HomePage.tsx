import type { CSSProperties } from 'react'
import { DotaGlyph } from './DotaGlyph'

type Props = {
  onNavigate: (page: 'classic' | 'gallery' | 'quotes' | 'abilities' | 'loading' | 'chronicles' | 'comics') => void
}

const modes = [
  { number: '01', title: 'Класика', category: 'ЩОДЕННИЙ ВИКЛИК', description: 'Зіставляй характеристики, відкривай підказки та знаходь трьох героїв дня.', action: 'ГРАТИ', icon: 'swords' as const, page: 'classic' as const, image: '/assets/chronicles/questions/lore-a-001.jpg' },
  { number: '02', title: 'Цитати', category: 'ГОЛОСИ ГЕРОЇВ', description: 'Впізнай персонажа за фразами, які стали частиною світу Dota 2.', action: 'СЛУХАТИ', icon: 'voice' as const, page: 'quotes' as const, image: '/assets/chronicles/questions/lore-a-013.jpg' },
  { number: '03', title: 'Здібності', category: 'ЗНАЙОМІ СИЛИ', description: 'Знайди власника здібності за її іконкою та поступово відкривай підказки.', action: 'ВИПРОБУВАТИ', icon: 'ability' as const, page: 'abilities' as const, image: '/assets/abilities/axe_berserkers_call.png' },
  { number: '04', title: 'Арт героя', category: 'ВІЗУАЛЬНИЙ ВИКЛИК', description: 'Впізнай героя за фрагментом його ілюстрації — без текстових підказок.', action: 'ВІДГАДАТИ', icon: 'artwork' as const, page: 'loading' as const, image: '/assets/chronicles/questions/lore-b-004.jpg' },
  { number: '05', title: 'Лор героїв', category: 'ЗНАННЯ ВСЕСВІТУ', description: 'Перевір, наскільки добре знаєш історії, походження та долі героїв Dota 2.', action: 'ГРАТИ У ВІКТОРИНУ', icon: 'dota' as const, page: 'chronicles' as const, image: '/assets/chronicles/questions/lore-a-001.jpg' },
]

export default function HomePage({ onNavigate }: Props) {
  return (
    <div className="home-page premium-home">
      <section className="home-hero premium-hero">
        <div className="home-hero-copy">
          <span className="premium-eyebrow"><i /> DOTA 2 · THE HERO KNOWLEDGE TRIAL</span>
          <h1>Знай світ Dota.<br /><em>Відчуй майстерність.</em></h1>
          <p>DotaGuess — ігрові випробування для тих, хто знає героїв не лише за здібностями, а й за голосами, образами та історіями.</p>
          <div className="premium-hero-actions">
            <button className="home-primary premium-primary" onClick={() => onNavigate('classic')}>Почати гру <DotaGlyph kind="arrow" size={19} framed={false} /></button>
            <button className="premium-text-action" onClick={() => onNavigate('chronicles')}>Вікторина з лору <span>↗</span></button>
          </div>
          <div className="premium-hero-facts">
            <div><b>05</b><span>РЕЖИМІВ ГРИ</span></div>
            <div><b>01</b><span>ВСЕСВІТ DOTA 2</span></div>
            <div><b>∞</b><span>ЗНАНЬ ДЛЯ ВІДКРИТТЯ</span></div>
          </div>
        </div>
        <button className="home-featured-challenge" onClick={() => onNavigate('loading')} aria-label="Відкрити режим Арт героя">
          <img src="/assets/loading-screens-full/abaddon_endless_night_ls/full.jpg" alt="" />
          <span className="featured-challenge-shade" />
          <span className="featured-challenge-top"><i /> ОБРАНИЙ РЕЖИМ <span>04 / 05</span></span>
          <span className="featured-challenge-bottom">
            <span className="featured-challenge-kicker">ВІЗУАЛЬНЕ РОЗПІЗНАВАННЯ</span>
            <strong>Впізнай героя<br />за його артом</strong>
            <span className="featured-challenge-action">Спробувати режим <DotaGlyph kind="arrow" size={18} framed={false} /></span>
          </span>
          <span className="featured-challenge-corner" aria-hidden="true">DOTA GUESS / ART</span>
        </button>
      </section>
      <section className="home-section premium-modes" id="modes">
        <div className="section-title premium-section-title">
          <div><span className="panel-kicker">ОБИРАЙ СВОЄ ВИПРОБУВАННЯ</span><h2>Режими гри</h2></div>
          <span className="stats-caption">П’ЯТЬ СПОСОБІВ ПЕРЕВІРИТИ СЕБЕ</span>
        </div>
        <div className="home-mode-list premium-mode-grid">
          {modes.map(mode => (
            <button key={mode.number} className="home-mode-card premium-mode-card active" onClick={() => onNavigate(mode.page)}
              style={{ '--mode-art': `url("${mode.image}")` } as CSSProperties}
              aria-label={`${mode.title}. ${mode.description} ${mode.action}`}>
              <span className="premium-mode-art" aria-hidden="true" />
              <span className="premium-mode-head">
                <span className="home-mode-number">{mode.number}</span>
                <span className="premium-mode-category">{mode.category}</span>
                <span className="home-mode-icon"><DotaGlyph kind={mode.icon} size={30} framed={false} /></span>
              </span>
              <span className="home-mode-text"><b>{mode.title}</b><small>{mode.description}</small></span>
              <span className="home-mode-action">{mode.action} <DotaGlyph kind="arrow" size={17} framed={false} /></span>
              <span className="premium-mode-index" aria-hidden="true">{mode.number}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="premium-discovery-grid">
        <button className="premium-discovery-card comics" onClick={() => onNavigate('comics')}>
          <span className="premium-discovery-kicker">ІСТОРІЇ ТА ПОДІЇ</span>
          <span className="premium-discovery-title">Комікси та події</span>
          <span className="premium-discovery-copy">Знайомся з сюжетами, які розширюють всесвіт Dota.</span>
          <span className="premium-discovery-link">ПЕРЕГЛЯНУТИ <DotaGlyph kind="arrow" size={17} framed={false} /></span>
          <DotaGlyph kind="dota" size={104} />
        </button>
        <div className="premium-discovery-card lore premium-archive-promo">
          <span className="premium-discovery-kicker">ТВОЇ ЗДОБУТКИ</span>
          <span className="premium-discovery-title">Архів знань</span>
          <span className="premium-discovery-copy">Збирай відкриті факти та повертайся до вже вивчених історій у режимі лору.</span>
          <span className="premium-discovery-link">ПРОГРЕС ЗБЕРІГАЄТЬСЯ <DotaGlyph kind="spark" size={17} framed={false} /></span>
          <DotaGlyph kind="sigil" size={104} />
        </div>
      </section>
      <section className="home-gallery-promo premium-gallery-promo">
        <div><span className="panel-kicker">ПОГЛЯД З ІНШОГО БОКУ</span><h2>Галерея 3D-моделей</h2><p>Розглядай героїв з усіх боків, досліджуй моделі та відмічай знайдені дефекти.</p></div>
        <button onClick={() => onNavigate('gallery')}>Відкрити галерею <DotaGlyph kind="cube" size={18} framed={false} /></button>
      </section>
    </div>
  )
}
