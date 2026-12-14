import { DotaGlyph } from './DotaGlyph'

type Props = { onNavigate: (page: 'classic' | 'gallery' | 'quotes' | 'abilities' | 'loading' | 'chronicles' | 'comics') => void }

export default function HomePage({ onNavigate }: Props) {
  return <div className="home-page">
    <section className="home-hero">
      <div className="home-hero-art"><div className="home-sigil"><DotaGlyph kind="sigil" size={112}/></div><span className="home-orbit orbit-one"/><span className="home-orbit orbit-two"/></div>
      <div className="home-hero-copy">
        <span className="panel-kicker">DOTA 2 · HERO KNOWLEDGE</span>
        <h1>Відгадай героя.<br/><em>Доведи майстерність.</em></h1>
        <p>DotaGuess — випробування для тих, хто знає світ Dota 2 не лише за іконками здібностей.</p>
        <button className="home-primary" onClick={() => onNavigate('classic')}>Почати гру <DotaGlyph kind="arrow" size={19} framed={false}/></button>
      </div>
    </section>
    <section className="home-section">
      <div className="section-title"><div><span className="panel-kicker">ОБИРАЙ ВИПРОБУВАННЯ</span><h2>Режими гри</h2></div><span className="stats-caption">НОВІ РЕЖИМИ З'ЯВЛЯТИМУТЬСЯ З ЧАСОМ</span></div>
      <div className="home-mode-list">
        <button className="home-mode-card active" onClick={() => onNavigate('classic')}><span className="home-mode-number">01</span><span className="home-mode-icon"><DotaGlyph kind="swords" size={34} framed={false}/></span><span className="home-mode-text"><b>Класика</b><small>Вгадай героя за характеристиками та підказками. Три щоденні загадки.</small></span><span className="home-mode-action">ГРАТИ <DotaGlyph kind="arrow" size={17} framed={false}/></span></button>
        <button className="home-mode-card active" onClick={() => onNavigate('quotes')}><span className="home-mode-number">02</span><span className="home-mode-icon"><DotaGlyph kind="voice" size={34} framed={false}/></span><span className="home-mode-text"><b>Цитати</b><small>Впізнай героя за його оригінальним голосом із Dota 2.</small></span><span className="home-mode-action">ГРАТИ <DotaGlyph kind="arrow" size={17} framed={false}/></span></button>
        <button className="home-mode-card active" onClick={() => onNavigate('abilities')}><span className="home-mode-number">03</span><span className="home-mode-icon"><DotaGlyph kind="ability" size={34} framed={false}/></span><span className="home-mode-text"><b>Здібності</b><small>Впізнай героя за іконкою його здібності та відкривай підказки.</small></span><span className="home-mode-action">ГРАТИ <DotaGlyph kind="arrow" size={17} framed={false}/></span></button>
        <button className="home-mode-card active" onClick={() => onNavigate('loading')}><span className="home-mode-number">04</span><span className="home-mode-icon"><DotaGlyph kind="artwork" size={34} framed={false}/></span><span className="home-mode-text"><b>Завантажувальний екран</b><small>Впізнай героя за фрагментом оригінального арту. Без текстових підказок.</small></span><span className="home-mode-action">ГРАТИ <DotaGlyph kind="arrow" size={17} framed={false}/></span></button>
      </div>
      <div className="home-chronicles-cta">
        <button className="home-primary" onClick={() => onNavigate('chronicles')}>Лор героїв <DotaGlyph kind="arrow" size={19} framed={false}/></button>
        <button className="home-primary home-comics-link" onClick={() => onNavigate('comics')}>Комікси та події <DotaGlyph kind="arrow" size={19} framed={false}/></button>
      </div>
    </section>
    <section className="home-gallery-promo"><div><span className="panel-kicker">ЗА ЛАШТУНКАМИ ГЕРОЇВ</span><h2>Галерея 3D-моделей</h2><p>Розглядай героїв з усіх боків, перевіряй моделі та відмічай знайдені дефекти.</p></div><button onClick={() => onNavigate('gallery')}>Відкрити галерею <DotaGlyph kind="cube" size={18} framed={false}/></button></section>
  </div>
}
