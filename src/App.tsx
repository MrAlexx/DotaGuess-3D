import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useHeroSearchKeyboard } from './game/useHeroSearchKeyboard'
import { getAvailableHeroSuggestions } from './game/hero-search'
import heroData from './data/heroes.json'
import heroModelIds from './data/hero-models.json'
import { buildClassicShareText, compareGuess, getClassicStats, getDailyHeroes, utcDateKey, type CellStatus } from './game/classic'
import type { DailyRecord, Hero } from './types'
import { loadRecords, type Records } from './game/records'
import { appendGuess, canOpenRound, createEmptyRound, replaceRoundAt } from './game/round-engine'
import { writeVersionedJson } from './game/persistence'
import { grantDailyModeRewards, loadProgression, saveProgression } from './game/progression'
import { loadStats, recordGuess, saveStats } from './game/statistics'
import { useAchievementSync } from './game/useAchievementSync'
import { DotaGlyph, type DotaGlyphKind } from './components/DotaGlyph'
import HeroVictoryModal from './components/HeroVictoryModal'
import { preloadHeroModel } from './components/HeroModelView'
import { useTranslation } from './i18n'
const HomePage = lazy(() => import('./components/HomePage'))
const LoreChronicles = lazy(() => import('./components/LoreChronicles'))
const ModelGallery = lazy(() => import('./components/ModelGallery'))
const QuotesMode = lazy(() => import('./components/QuotesMode'))
const AbilityMode = lazy(() => import('./components/AbilityMode'))
const LoadingScreenMode = lazy(() => import('./components/LoadingScreenMode'))
const SecretShopMode = lazy(() => import('./components/SecretShopMode'))
const AchievementsPage = lazy(() => import('./components/AchievementsPage'))
const ProfilePage = lazy(() => import('./components/ProfilePage'))

const heroes = heroData as Hero[]
const heroModelMap = heroModelIds as Record<string, string | null>
const storageKey = 'dotaguess.classic.v5'
type RoundRecord = DailyRecord
const positionNames: Record<string, string> = { Carry: 'Керрі', Midlane: 'Мід', Offlane: 'Оффлейн', Support: 'Сапорт', 'Hard Support': 'Хард-сапорт' }
const speciesNames: Record<string, string> = { Ancient:'Прадавній', Automaton:'Автоматон', Celestial:'Небожитель', Centaur:'Кентавр', 'Creature of Darkness':'Створіння темряви', Demon:'Демон', Dragon:'Дракон', Druid:'Друїд', Elemental:'Елементаль', Fae:'Фея', Frog:'Жаба', Fundamental:'Фундаментальна сутність', Gargoyle:'Гаргулья', Giant:'Велетень', God:'Бог', Gorgon:'Горгона', Human:'Людина', Kazurai:'Казурай', Keen:'Кін', 'Magically altered':'Магічно змінений', Magicborn:'Народжений магією', Magnoceros:'Магноцерос', 'Masked One':'Носій маски', Meranth:'Мерант', Monkey:'Мавпа', "Nature's Prophet":'Пророк природи', 'Nether Being':'Істота з Потойбіччя', Oglodi:'Оглоді', Ogre:'Огр', 'Outer Being':'Позамежна істота', Pangolier:'Пангольєр', Revenant:'Привид', Satyr:'Сатир', Scarab:'Скарабей', Skywrath:'Небесний гнів', Spider:'Павук', Star:'Зоряна істота', Titan:'Титан', Treant:'Трент', Troll:'Троль', Tusk:'Морж', Undead:'Нежить', Unknown:'Невідомо', Ursa:'Урса', Venomancer:'Отруйник', Weaver:'Ткач', Wolf:'Вовк', Wraith:'Примара' }
const attributeNames: Record<Hero['attribute'], string> = { str:'Сила', agi:'Спритність', int:'Інтелект', all:'Універсальний' }
const statusNames: Record<CellStatus, string> = { correct:'Збіг', partial:'Частковий збіг', incorrect:'Не збігається', higher:'Значення більше', lower:'Значення менше' }
const roundNames = ['Перший герой','Другий герой','Третій герой']

function GameApp() {
  const { language, t } = useTranslation()
  const [today, setToday] = useState(() => utcDateKey(new Date()))
  const answers = useMemo(() => getDailyHeroes(heroes, today, 3), [today])
  const [records, setRecords] = useState<Records>(loadRecords)
  const [progression, setProgression] = useState(() => loadProgression())
  const [statsState, setStats] = useState(() => loadStats())
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [copied, setCopied] = useState(false)
  const [completionDismissed, setCompletionDismissed] = useState(false)
  const dayRecord = records[today] ?? { rounds: [createEmptyRound<number>(),createEmptyRound<number>(),createEmptyRound<number>()] }
  const rounds = [0,1,2].map(i => dayRecord.rounds[i] ?? createEmptyRound<number>())
  const record = rounds[roundIndex]
  const answer = answers[roundIndex]
  useEffect(() => { void preloadHeroModel(heroModelMap[String(answer.id)] ?? null) }, [answer.id])
  const guessedIds = record.guesses
  const guesses = useMemo(() => guessedIds.map(id => heroes.find(hero => hero.id === id)).filter((hero): hero is Hero => Boolean(hero)), [guessedIds])
  const suggestions = useMemo(() => getAvailableHeroSuggestions(heroes, query, guessedIds), [query, guessedIds])
  const { activeIndex, setActiveIndex, onKeyDown: onSearchKeyDown } = useHeroSearchKeyboard(suggestions, hero => submitGuess(hero), () => { setQuery(''); setSelected(null) }, () => selected)
  const stats = getClassicStats(records, today)
  const solvedRounds = stats.solvedHeroes
  const streak = stats.currentStreak
  const allDone = rounds.every(round => round.solved)
  const averageAttempts = stats.averageAttempts === null ? '—' : stats.averageAttempts.toFixed(1)
  const firstTryRate = stats.firstTryRate === null ? '—' : `${Math.round(stats.firstTryRate * 100)}%`
  useEffect(() => { writeVersionedJson(storageKey, records, 1) },[records])
  useEffect(() => { saveProgression(progression) }, [progression])
  useEffect(() => { saveStats(statsState) }, [statsState])
  useEffect(() => {
    const refreshStats = () => setStats(loadStats())
    const refreshProgression = () => setProgression(loadProgression())
    window.addEventListener('dotaguess:stats-updated', refreshStats)
    window.addEventListener('dotaguess:progression-updated', refreshProgression)
    return () => {
      window.removeEventListener('dotaguess:stats-updated', refreshStats)
      window.removeEventListener('dotaguess:progression-updated', refreshProgression)
    }
  }, [])
  useAchievementSync(statsState, progression, setProgression)
  useEffect(() => { const refresh=()=>setToday(utcDateKey(new Date())); const timer=window.setInterval(refresh,60000); return()=>window.clearInterval(timer) },[])

  function chooseHero(hero:Hero) { submitGuess(hero) }
  function switchRound(index:number) { if(!canOpenRound(rounds,index)) return; setRoundIndex(index);setSelected(null);setQuery('');setActiveIndex(0);setCompletionDismissed(false) }
  function continueAfterWin() { if(roundIndex<2){switchRound(roundIndex+1);return} setCompletionDismissed(true);setSelected(null);setQuery(''); }
  function submitGuess(heroOverride?: Hero) {
    const guess = heroOverride ?? selected
    if (!guess) return
    const won = guess.id === answer.id
    const updated = appendGuess(record, guess.id, won)
    if (!updated) return
    const nextRound: RoundRecord = won ? { ...updated, completedAt: new Date().toISOString() } : updated
    setStats(current => recordGuess(current, { id: 'classic:' + today + ':' + roundIndex + ':' + (record.guesses.length + 1), mode: 'classic', date: today, roundIndex, guessIndex: record.guesses.length + 1, correct: won, timestamp: new Date().toISOString() }))
    const previousRounds = [0, 1, 2].map(i => rounds[i] ?? createEmptyRound<number>())
    const nextRounds = replaceRoundAt(previousRounds, roundIndex, nextRound)
    setProgression(current => grantDailyModeRewards(current, 'classic', today, previousRounds, nextRounds))
    setRecords(current => {
      const currentRounds = [0,1,2].map(i => current[today]?.rounds[i] ?? createEmptyRound<number>())
      return { ...current, [today]: { rounds: replaceRoundAt(currentRounds, roundIndex, nextRound) } }
    })
    setSelected(null);setQuery('')
  }
  async function shareResult() {
    const text = buildClassicShareText(rounds, today, window.location.href)
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable')
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt('Скопіюй результат:', text)
    }
  }
  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="DotaGuess — головна"><span className="brand-emblem"><DotaGlyph kind="sigil" size={38}/></span><span>DOTA<span className="brand-gold">GUESS</span></span></a>
      <nav aria-label="Основна навігація"><a className="nav-active" href="#daily">{t('Щодня')}</a><a href="#modes">{t('Режими')}</a><a href="#stats">{t('Статистика')}</a></nav>
      <div className="top-streak" title="Поточна серія повністю пройдених днів"><DotaGlyph kind="flame" size={23}/><b>{streak}</b><small>{t('серія')}</small></div>
    </header>

    <section className="daily-heading" id="daily">
      <div className="eyebrow"><span className="live-dot"/> {t('ЩОДЕННИЙ ВИКЛИК')} <span className="eyebrow-divider">/</span> DEDUCTION</div>
      <h1>{t('Впізнай')} <em>{t('героїв.')}</em></h1>
      <p>{t('Три загадки щодня. Порівнюй характеристики героїв після кожної спроби.')}</p>
      <div className="date-line"><span>{t('ЩОДЕННИЙ НАБІР')}</span><b>{new Date(`${today}T12:00:00Z`).toLocaleDateString(language === 'en' ? 'en-US' : 'uk-UA',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</b><span className="date-separator">·</span><span>{t('3 ГЕРОЇ ДЛЯ ВГАДУВАННЯ')}</span></div>
    </section>

    <section className="game-panel" aria-label="Гра Дедукція">
      <div className="game-panel-head"><div><span className="panel-kicker">{t('DEDUCTION · 3 РАУНДИ')}</span><h2>{t('Хто ці герої?')}</h2><p>{t('У кожному раунді — окремий герой та власна історія спроб.')}</p></div><div className="attempt-count"><strong>{rounds.filter(r=>r.solved).length}/3</strong><span>{t('ЗНАЙДЕНО')}</span></div></div>
      <div className="round-selector" role="tablist" aria-label={t('Вибір загадки')}>
        {rounds.map((round,i)=><button key={i} type="button" role="tab" aria-selected={roundIndex===i} className={`round-tab ${roundIndex===i?'active':''} ${round.solved?'solved':''} ${i>0&&!rounds.slice(0,i).every(item=>item.solved)?'locked':''}`} onClick={()=>switchRound(i)} disabled={i>0&&!rounds.slice(0,i).every(item=>item.solved)}><span className="round-tab-number">{round.solved?<DotaGlyph kind="check" size={19} framed={false}/>:String(i+1).padStart(2,'0')}</span><span>{t(roundNames[i])}</span><small>{round.solved?t('Розгадано'):`${round.guesses.length} ${t('спроб')}`}</small></button>)}
      </div>
      <div className="round-heading"><div><span className="panel-kicker">{t('ЗАГАДКА')} {roundIndex+1} {t('З 3')}</span><h3>{t(roundNames[roundIndex])}</h3></div><div className="attempt-count"><strong>{guesses.length.toString().padStart(2,'0')}</strong><span>{t('СПРОБ')}</span></div></div>

      {!record.solved&&<div className="guess-form"><div className="search-wrap"><label htmlFor="hero-search">{t('Обери героя Dota 2')}</label><div className="search-control"><span className="search-symbol"><DotaGlyph kind="search" size={23} framed={false}/></span><input id="hero-search" type="search" autoComplete="off" placeholder={t('Почни вводити ім’я героя...')} value={query} onChange={event=>{setQuery(event.target.value);setSelected(null);setActiveIndex(0)}} onKeyDown={onSearchKeyDown} aria-autocomplete="list" aria-controls="hero-suggestions" aria-activedescendant={suggestions[activeIndex]?"hero-option-"+suggestions[activeIndex].id:undefined} aria-expanded={suggestions.length>0&&query.length>0}/><kbd>ENTER</kbd></div>
        {query&&!selected&&suggestions.length>0&&<ul className="suggestions" id="hero-suggestions" role="listbox" aria-label={t('Знайдені герої')}>{suggestions.map((hero,index)=><li key={hero.id}><button type="button" id={"hero-option-"+hero.id} role="option" aria-selected={index===activeIndex} className={index===activeIndex?'suggestion active':'suggestion'} onMouseEnter={()=>setActiveIndex(index)} onClick={()=>chooseHero(hero)}><img src={hero.icon} alt=""/><span>{hero.name}</span><small>{hero.attackType==='Melee'?'Ближній бій':'Дальній бій'}</small></button></li>)}</ul>}
        {query&&!selected&&!suggestions.length&&<div className="no-results">{t('Героя не знайдено або його вже використано в цьому раунді.')}</div>}</div><button className="guess-submit" type="button" onClick={() => submitGuess()} disabled={!selected}>{t('Зробити спробу')} <span><DotaGlyph kind="arrow" size={18} framed={false}/></span></button></div>}
      {selected&&!record.solved&&<div className="selected-hero"><img src={selected.image} alt=""/><span>{t('Обрано:')} <b>{selected.name}</b></span><button type="button" onClick={()=>{setSelected(null);setQuery('')}} aria-label="Скасувати вибір">×</button></div>}

      {record.solved && !completionDismissed && <HeroVictoryModal hero={answer} modelId={heroModelMap[String(answer.id)] ?? null} roundIndex={roundIndex} attempts={guesses.length} mode="ДЕДУКЦІЯ" onContinue={continueAfterWin} onShare={shareResult} copied={copied} />}

      {guesses.length>0&&<div className="results-wrap" aria-live="polite"><div className="table-scroll"><table className="guess-table"><thead><tr><th className="hero-column">ГЕРОЙ</th><th>СТАТЬ</th><th>ВИД</th><th>ПОЗИЦІЇ</th><th>АТРИБУТ</th><th>ТИП АТАКИ</th><th>СКЛАДНІСТЬ</th><th>РІК ВИХОДУ</th></tr></thead><tbody>{[...guesses].reverse().map(guess=>{const result=compareGuess(guess,answer);return <tr key={guess.id}><th className="hero-cell"><img src={guess.image} alt=""/><span>{guess.name}</span></th><td><Feedback status={result.cells.gender} label={guess.gender==='Male'?'Чоловіча':guess.gender==='Female'?'Жіноча':'Інша'}/></td><td><Feedback status={result.cells.species} label={guess.species.map(s=>speciesNames[s]??s).join(', ')}/></td><td><Feedback status={result.cells.positions} label={guess.positions.map(p=>positionNames[p]??p).join(', ')}/></td><td><Feedback status={result.cells.attribute} label={attributeNames[guess.attribute]}/></td><td><Feedback status={result.cells.rangeTypes} label={guess.rangeTypes.map(t=>t==='Melee'?'Ближня':'Дальня').join(', ')}/></td><td><Feedback status={result.cells.complexity} label={guess.complexity==='Easy'?'Легка':guess.complexity==='Medium'?'Середня':'Важка'}/></td><td><Feedback status={result.cells.releaseYear} label={String(guess.releaseYear)}/></td></tr>})}</tbody></table></div><div className="legend"><span><i className="legend-box correct"/> Збіг</span><span><i className="legend-box partial"/> Частковий збіг</span><span><i className="legend-box wrong"/> Немає збігу</span><span>{t('↑ / ↓ — більше або менше')}</span></div></div>}
      {!record.solved&&guesses.length===0&&<div className="empty-hint"><DotaGlyph kind="eye" size={26}/><p>{t('Зроби першу спробу та звір характеристики героя.')}</p></div>}
      {allDone&&<div className="all-rounds-done"><DotaGlyph kind="trophy" size={34}/><div><b>{t('Усі три герої знайдені!')}</b><small>{t('Щоденний виклик завершено. Повертайся за новими загадками завтра.')}</small></div><button type="button" onClick={shareResult}>{copied?'Скопійовано ✓':'Поділитися результатом'}</button></div>}
    </section>

    <section className="how-to"><div className="how-heading"><span className="panel-kicker">{t('ЯК ГРАТИ')}</span><h2>{t('Порівнюй характеристики.')}</h2></div><div className="hint-examples"><div className="hint-example"><span className="hint-swatch green"><DotaGlyph kind="check" size={18} framed={false}/></span><div><b>{t('Зелений')}</b><small>{t('Характеристика збігається.')}</small></div></div><div className="hint-example"><span className="hint-swatch amber"><DotaGlyph kind="partial" size={18} framed={false}/></span><div><b>{t('Жовтий')}</b><small>{t('Частковий збіг виду або позицій.')}</small></div></div><div className="hint-example"><span className="hint-swatch red"><DotaGlyph kind="up" size={18} framed={false}/></span><div><b>{t('Стрілки')}</b><small>{t('Показують напрямок різниці року виходу.')}</small></div></div></div></section>
    <section className="stats-section" id="stats"><div className="section-title"><div><span className="panel-kicker">{t('ТВОЯ ФОРМА')}</span><h2>{t('Статистика')}</h2></div><span className="stats-caption">{t('ЗБЕРІГАЄТЬСЯ НА ЦЬОМУ ПРИСТРОЇ')}</span></div><div className="stats-grid"><Stat value={solvedRounds.toString()} label="РОЗГАДАНО ГЕРОЇВ"/><Stat value={streak.toString()} label="ПОТОЧНА СЕРІЯ ДНІВ"/><Stat value={averageAttempts} label="СЕРЕДНЬО СПРОБ"/><Stat value={firstTryRate} label="З ПЕРШОЇ СПРОБИ"/></div></section>
    <section className="mode-section" id="modes"><div className="section-title"><div><span className="panel-kicker">{t('БІЛЬШЕ ВИПРОБУВАНЬ')}</span><h2>{t('Обери свій режим.')}</h2></div><span className="stats-caption">{t('6 ДОСТУПНИХ РЕЖИМІВ ГРИ')}</span></div><div className="mode-grid"><ModeCard number="02" title="Цитати" desc="Впізнай героя за його оригінальним голосом." href="/quotes"/><ModeCard number="03" title="Здібності" desc="Знайди власника здібності за іконкою та підказками." href="/abilities"/><ModeCard number="04" title="Арт героя" desc="Впізнай героя за фрагментом оригінальної ілюстрації." href="/loading-screen"/><ModeCard number="05" title="Лор героїв" desc="Перевір знання історій, походження та долі персонажів." href="/chronicles"/><ModeCard number="06" title="Потайна лавка" desc="Впізнай предмет Dota 2 за його іконкою." href="/secret-shop"/></div></section>
    <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-emblem"><DotaGlyph kind="sigil" size={38}/></span><span>DOTA<span className="brand-gold">GUESS</span></span></a><span>{t('Незалежний фан-проєкт. Не пов’язаний із Valve.')}</span><span>GG WP · {today}</span></footer>
  </main>
}

const feedbackGlyph: Record<CellStatus,DotaGlyphKind> = { correct:'check', partial:'partial', incorrect:'cross', higher:'up', lower:'up' }
function Feedback({status,label}:{status:CellStatus;label:string}) { const { t } = useTranslation(); return <div className={'feedback ' + status} title={t(statusNames[status])}><span className="feedback-mark"><DotaGlyph kind={feedbackGlyph[status]} size={15} framed={false}/></span><span>{t(label)}</span></div> }
function Stat({value,label}:{value:string;label:string}) { const { t } = useTranslation(); return <div className="stat-card"><strong>{value}</strong><span>{t(label)}</span></div> }
function ModeCard({number,title,desc,href}:{number:string;title:string;desc:string;href?:string}) { const { t } = useTranslation(); const content=<><div className="mode-card-top"><span>{number} / MODE</span><span className="mode-lock"><DotaGlyph kind={href?'arrow':'lock'} size={22}/></span></div><h3>{t(title)}</h3><p>{t(desc)}</p><span className="coming-soon">{href?t('ВІДКРИТИ'):t('СКОРО')}</span></>; return href?<a className="mode-card mode-card-link" href={href}>{content}</a>:<article className="mode-card">{content}</article> }
type Page = 'home' | 'classic' | 'gallery' | 'quotes' | 'abilities' | 'loading' | 'chronicles' | 'items' | 'achievements' | 'profile'
function App() {
  const { language, setLanguage, t } = useTranslation()
  const [modesOpen, setModesOpen] = useState(false)
  const [profileAvatar, setProfileAvatar] = useState<string | undefined>(() => {
    try { const value = JSON.parse(localStorage.getItem('dotaguess.profile.v1') || '{}'); return typeof value.avatar === 'string' ? value.avatar : undefined } catch { return undefined }
  })
  useEffect(() => {
    const update = (event: Event) => {
      const avatar = (event as CustomEvent<{ avatar?: string }>).detail?.avatar
      setProfileAvatar(typeof avatar === 'string' ? avatar : undefined)
    }
    window.addEventListener('dotaguess:profile-updated', update)
    return () => window.removeEventListener('dotaguess:profile-updated', update)
  }, [])
  const profileAvatarPresets: Record<string, string> = { axe:'/assets/loading-screens-full/artgerm_axe/full.webp', antimage:'/assets/loading-screens-full/anti_mage_dragon_fury_loading_screen/full.webp', 'crystal-maiden':'/assets/loading-screens-full/crystalline_comet_loading_screen/full.webp', drow:'/assets/loading-screens-full/drow_runic_archer_ls/full.webp', invoker:'/assets/loading-screens-full/artgerm_invoker/full.webp', pudge:'/assets/loading-screens-full/arlekino_pudge_ls/full.webp', 'queen-of-pain':'/assets/loading-screens-full/envisioning_queen_of_pain_loading_screen/full.webp', ursa:'/assets/loading-screens-full/circus_ursa_ls/full.webp' }
  const profileAvatarSrc = profileAvatar?.startsWith('data:image/') ? profileAvatar : profileAvatar ? profileAvatarPresets[profileAvatar] : undefined
  useEffect(() => { try { window.localStorage.removeItem('dotaguess.chronicles.v1') } catch { /* storage may be unavailable */ } }, [])
  const [page,setPage] = useState<Page>(() => window.location.pathname === '/models' ? 'gallery' : window.location.pathname === '/classic' ? 'classic' : window.location.pathname === '/quotes' ? 'quotes' : window.location.pathname === '/abilities' ? 'abilities' : window.location.pathname === '/loading-screen' ? 'loading' : window.location.pathname === '/chronicles' ? 'chronicles' : window.location.pathname === '/secret-shop' ? 'items' : window.location.pathname === '/achievements' ? 'achievements' : window.location.pathname === '/profile' ? 'profile' : 'home')
  const navigate = useCallback((next:Page) => { setPage(next); window.history.pushState({},'',next==='home'?'/' : next==='classic'?'/classic':next==='quotes'?'/quotes':next==='abilities'?'/abilities':next==='loading'?'/loading-screen':next==='chronicles'?'/chronicles':next==='items'?'/secret-shop':next==='achievements'?'/achievements':next==='profile'?'/profile':'/models'); setModesOpen(false); window.scrollTo({top:0,behavior:'instant'}) }, [])
  useEffect(() => { const pop=()=>setPage(window.location.pathname==='/models'?'gallery':window.location.pathname==='/classic'?'classic':window.location.pathname==='/quotes'?'quotes':window.location.pathname==='/abilities'?'abilities':window.location.pathname==='/loading-screen'?'loading':window.location.pathname==='/chronicles'?'chronicles':window.location.pathname==='/secret-shop'?'items':window.location.pathname==='/achievements'?'achievements':window.location.pathname==='/profile'?'profile':'home'); window.addEventListener('popstate',pop); return()=>window.removeEventListener('popstate',pop) },[])
  return <>
    {page !== 'home' && <div className="ambient-background" aria-hidden="true">
      <video autoPlay muted loop playsInline preload="metadata">
        <source src="/assets/ambient-embers-loop.mp4" type="video/mp4" />
      </video>
    </div>}
    <div className="site-layout">
    <header className="dota-topnav">
      <button className="dota-nav-brand" onClick={()=>navigate('home')} aria-label="DotaGuess — головна"><img src="/assets/dota2-mark.svg" alt="" /><span className="dota-brand-wordmark"><b>DOTA<span>GUESS</span></b><small>HERO KNOWLEDGE ARENA</small></span></button>
      <nav className="dg-primary-nav" aria-label={t('Головна навігація')}>
        <div className="dg-modes-wrap" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setModesOpen(false)}}>
          <button type="button" className={['dg-modes-trigger',(['classic','quotes','abilities','loading','chronicles','items'] as Page[]).includes(page)?'active':''].join(' ')} aria-haspopup="true" aria-expanded={modesOpen} onClick={()=>setModesOpen(value=>!value)} onKeyDown={event=>{if(event.key==='Escape')setModesOpen(false)}}>{t('Режими гри')}<span className={modesOpen?'dg-chevron open':'dg-chevron'}>⌄</span></button>
          {modesOpen&&<div className="dg-modes-menu" role="menu"><div className="dg-menu-heading"><span>{t('ОБЕРИ ВИПРОБУВАННЯ')}</span><small>{t('ШІСТЬ ШЛЯХІВ ДО ПЕРЕМОГИ')}</small></div>
            {([['classic','Дедукція','swords'],['quotes','Цитати','voice'],['abilities','Здібності','ability'],['loading','Арт героя','artwork'],['chronicles','Хроніки Доти','trophy'],['items','Потайна лавка','cube']] as const).map(([target,label,icon],index)=><button role="menuitem" key={target} className={page===target?'selected':''} onClick={()=>navigate(target)}><span className="dg-menu-icon"><DotaGlyph kind={icon} size={21}/></span><span><b>{t(label)}</b><small>{t(['Відшукай героя за характеристиками','Упізнай знайомий голос','Знайди власника здібності','Відкрий героя крізь ілюстрацію','Перевір знання історій світу','Відгадай предмет за іконкою'][index])}</small></span><i>↗</i></button>)}
            <div className="dg-menu-gallery"><DotaGlyph kind="cube" size={16}/><span>{t('Окремо')}</span><button type="button" onClick={()=>navigate('gallery')}>{t('Галерея 3D-моделей')} ↗</button></div>
          </div>}
        </div>
        <button type="button" className={page==='achievements'?'active':''} onClick={()=>navigate('achievements')}><DotaGlyph kind="trophy" size={16}/>{t('Досягнення')}</button>
        <button type="button" className={`dg-profile-nav-button ${page==='profile'?'active':''}`} onClick={()=>navigate('profile')}><span className="dg-nav-avatar">{profileAvatarSrc?<img src={profileAvatarSrc} alt=""/>:<DotaGlyph kind="shield" size={16}/>}</span><span className="dg-profile-nav-label">{t("Профіль")}</span></button>
      </nav>
      <div className="dota-nav-tools"><button type="button" className={`language-switch ${language === "en" ? "is-en" : "is-uk"}`} role="switch" aria-checked={language === "en"} aria-label={language === "uk" ? "Мова сайту: українська. Перемкнути на англійську" : "Site language: English. Switch to Ukrainian"} onClick={() => setLanguage(language === "uk" ? "en" : "uk")}><span className="language-switch-thumb" aria-hidden="true"/><span className="language-switch-label language-switch-uk" aria-hidden="true">УКР</span><span className="language-switch-label language-switch-en" aria-hidden="true">ENG</span></button></div>
    </header>
    <main className="site-main">{page==='achievements'?<Suspense fallback={<div className="page-loading">{t('Завантаження…')}</div>}><AchievementsPage/></Suspense>:page==='profile'?<Suspense fallback={<div className="page-loading">{t('Завантаження…')}</div>}><ProfilePage/></Suspense>:page==='home'?<Suspense fallback={<div className="page-loading">???????????? ?????...</div>}><HomePage onNavigate={navigate} /></Suspense>:page==='gallery'?<Suspense fallback={<div className="page-loading">{t('???????????? ???????')}...</div>}><ModelGallery onBack={()=>navigate('home')}/></Suspense>:page==='quotes'?<Suspense fallback={<div className="page-loading">{t('Завантаження режиму…')}</div>}><QuotesMode/></Suspense>:page==='abilities'?<Suspense fallback={<div className="page-loading">{t('Завантаження режиму…')}</div>}><AbilityMode/></Suspense>:page==='loading'?<Suspense fallback={<div className="page-loading">{t('Завантаження режиму…')}</div>}><LoadingScreenMode/></Suspense>:page==='chronicles'?<Suspense fallback={<div className="page-loading">???????????? ??????...</div>}><LoreChronicles/></Suspense>:page==='items'?<Suspense fallback={<div className="page-loading">{t('Завантаження потайної лавки…')}</div>}><SecretShopMode/></Suspense>:<GameApp/>}</main>
    </div>
  </>
}
export default App
