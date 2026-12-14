import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import heroData from './data/heroes.json'
import heroModelIds from './data/hero-models.json'
import { compareGuess, getCurrentStreak, getDailyHeroes, searchHeroes, utcDateKey, type CellStatus } from './game/classic'
import type { DailyRecord, Hero } from './types'
import { loadRecords, type Records } from './game/records'
import { DotaGlyph, type DotaGlyphKind } from './components/DotaGlyph'
import LoreChronicles from './components/LoreChronicles'
import ComicsChronicles from './components/ComicsChronicles'
import ModelGallery from './components/ModelGallery'
import HomePage from './components/HomePage'
import HeroVictoryModal from './components/HeroVictoryModal'
import { preloadHeroModel } from './components/HeroModelView'
const QuotesMode = lazy(() => import('./components/QuotesMode'))
const AbilityMode = lazy(() => import('./components/AbilityMode'))
const LoadingScreenMode = lazy(() => import('./components/LoadingScreenMode'))

const heroes = heroData as Hero[]
const heroModelMap = heroModelIds as Record<string, string | null>
const storageKey = 'dotaguess.classic.v5'
type RoundRecord = DailyRecord
const emptyRound = (): RoundRecord => ({ guesses: [], solved: false })
const positionNames: Record<string, string> = { Carry: 'Керрі', Midlane: 'Мід', Offlane: 'Оффлейн', Support: 'Сапорт', 'Hard Support': 'Хард-сапорт' }
const speciesNames: Record<string, string> = { Ancient:'Прадавній', Automaton:'Автоматон', Celestial:'Небожитель', Centaur:'Кентавр', 'Creature of Darkness':'Створіння темряви', Demon:'Демон', Dragon:'Дракон', Druid:'Друїд', Elemental:'Елементаль', Fae:'Фея', Frog:'Жаба', Fundamental:'Фундаментальна сутність', Gargoyle:'Гаргулья', Giant:'Велетень', God:'Бог', Gorgon:'Горгона', Human:'Людина', Kazurai:'Казурай', Keen:'Кін', 'Magically altered':'Магічно змінений', Magicborn:'Народжений магією', Magnoceros:'Магноцерос', 'Masked One':'Носій маски', Meranth:'Мерант', Monkey:'Мавпа', "Nature's Prophet":'Пророк природи', 'Nether Being':'Істота з Потойбіччя', Oglodi:'Оглоді', Ogre:'Огр', 'Outer Being':'Позамежна істота', Pangolier:'Пангольєр', Revenant:'Привид', Satyr:'Сатир', Scarab:'Скарабей', Skywrath:'Небесний гнів', Spider:'Павук', Star:'Зоряна істота', Titan:'Титан', Treant:'Трент', Troll:'Троль', Tusk:'Морж', Undead:'Нежить', Unknown:'Невідомо', Ursa:'Урса', Venomancer:'Отруйник', Weaver:'Ткач', Wolf:'Вовк', Wraith:'Примара' }
const attributeNames: Record<Hero['attribute'], string> = { str:'Сила', agi:'Спритність', int:'Інтелект', all:'Універсальний' }
const statusNames: Record<CellStatus, string> = { correct:'Збіг', partial:'Частковий збіг', incorrect:'Не збігається', higher:'Значення більше', lower:'Значення менше' }
const roundNames = ['Перший герой','Другий герой','Третій герой']

function GameApp() {
  const [today, setToday] = useState(() => utcDateKey(new Date()))
  const answers = useMemo(() => getDailyHeroes(heroes, today, 3), [today])
  const [records, setRecords] = useState<Records>(loadRecords)
  const [roundIndex, setRoundIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Hero | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const [completionDismissed, setCompletionDismissed] = useState(false)
  const dayRecord = records[today] ?? { rounds: [emptyRound(),emptyRound(),emptyRound()] }
  const rounds = [0,1,2].map(i => dayRecord.rounds[i] ?? emptyRound())
  const record = rounds[roundIndex]
  const answer = answers[roundIndex]
  useEffect(() => { void preloadHeroModel(heroModelMap[String(answer.id)] ?? null) }, [answer.id])
  const guessedIds = record.guesses
  const guesses = useMemo(() => guessedIds.map(id => heroes.find(hero => hero.id === id)).filter((hero): hero is Hero => Boolean(hero)), [guessedIds])
  const suggestions = useMemo(() => searchHeroes(heroes,query).filter(hero => !guessedIds.includes(hero.id)),[query,guessedIds])
  const solvedDates = Object.entries(records).filter(([,day]) => day.rounds?.length === 3 && day.rounds.every(round => round.solved)).map(([date]) => date)
  const solvedRounds = Object.values(records).reduce((sum,day) => sum + (day.rounds ?? []).filter(round => round.solved).length,0)
  const streak = getCurrentStreak(solvedDates,today)
  const allDone = rounds.every(round => round.solved)
  const averageAttempts = solvedRounds ? (Object.values(records).flatMap(day => day.rounds ?? []).filter(round => round.solved).reduce((sum,round) => sum + round.guesses.length,0) / solvedRounds).toFixed(1) : '—'
  const hintAttribute = record.guesses.length >= 2
  const hintSpecies = record.guesses.length >= 4
  const hintPosition = record.guesses.length >= 6

  useEffect(() => { try { localStorage.removeItem('dotaguess.classic.v2'); localStorage.removeItem('dotaguess.classic.v3'); localStorage.setItem(storageKey,JSON.stringify(records)) } catch { /* keep progress in memory */ } },[records,storageKey])
  useEffect(() => { const refresh=()=>setToday(utcDateKey(new Date())); const timer=window.setInterval(refresh,60000); return()=>window.clearInterval(timer) },[])

  function chooseHero(hero:Hero) { submitGuess(hero) }
  function switchRound(index:number) { if(index>0&&!rounds.slice(0,index).every(round=>round.solved)) return; setRoundIndex(index);setSelected(null);setQuery('');setActiveIndex(0);setCompletionDismissed(false) }
  function continueAfterWin() { if(roundIndex<2){switchRound(roundIndex+1);return} setCompletionDismissed(true);setSelected(null);setQuery(''); }
  function submitGuess(heroOverride?: Hero) {
    const guess = heroOverride ?? selected
    if (!guess || record.solved || guessedIds.includes(guess.id)) return
    const nextGuesses=[...guessedIds,guess.id]
    const won=guess.id===answer.id
    setRecords(current=>({...current,[today]:{rounds:[0,1,2].map(i=>i===roundIndex?{guesses:nextGuesses,solved:won,...(won?{completedAt:new Date().toISOString()}:{})}:(current[today]?.rounds[i]??emptyRound()))}}))
    setSelected(null);setQuery('')
  }
  function shareResult() {
    const grid=rounds.map(round=>round.solved?'🟩'.repeat(Math.min(round.guesses.length,5)):'⬛'.repeat(Math.min(Math.max(round.guesses.length,1),5))).join('  ')
    const text=`DotaGuess Classic · ${today}\n${rounds.filter(round=>round.solved).length}/3 героїв знайдено\n${grid}\n${window.location.href}`
    if(navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(()=>{setCopied(true);window.setTimeout(()=>setCopied(false),2200)}).catch(()=>window.prompt('Скопіюй результат:',text))
    else window.prompt('Скопіюй результат:',text)
  }
  function onSearchKeyDown(event:React.KeyboardEvent<HTMLInputElement>) {
    if(event.key==='ArrowDown'&&suggestions.length){event.preventDefault();setActiveIndex(index=>(index+1)%suggestions.length)}
    else if(event.key==='ArrowUp'&&suggestions.length){event.preventDefault();setActiveIndex(index=>(index-1+suggestions.length)%suggestions.length)}
    else if(event.key==='Enter'){event.preventDefault();const hero=selected??suggestions[activeIndex]??(suggestions.length===1?suggestions[0]:null);if(hero)submitGuess(hero)}
    else if(event.key==='Escape'){setQuery('');setSelected(null)}
  }
  const visibleHints = [
    ...(hintAttribute?[{label:'Основний атрибут',value:attributeNames[answer.attribute],icon:'attribute' as const}]:[]),
    ...(hintSpecies?[{label:'Вид героя',value:answer.species.map(s=>speciesNames[s]??s).join(', '),icon:'species' as const}]:[]),
    ...(hintPosition?[{label:'Одна з позицій',value:positionNames[answer.positions[0]]??answer.positions[0],icon:'position' as const}]:[])
  ]

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="DotaGuess — головна"><span className="brand-emblem"><DotaGlyph kind="sigil" size={38}/></span><span>DOTA<span className="brand-gold">GUESS</span></span></a>
      <nav aria-label="Основна навігація"><a className="nav-active" href="#daily">Щодня</a><a href="#modes">Режими</a><a href="#stats">Статистика</a></nav>
      <div className="top-streak" title="Поточна серія повністю пройдених днів"><DotaGlyph kind="flame" size={23}/><b>{streak}</b><small>серія</small></div>
    </header>

    <section className="daily-heading" id="daily">
      <div className="eyebrow"><span className="live-dot"/> ЩОДЕННИЙ ВИКЛИК <span className="eyebrow-divider">/</span> CLASSIC</div>
      <h1>Впізнай <em>героїв.</em></h1>
      <p>Три загадки щодня. Кожна спроба відкриває нові підказки.</p>
      <div className="date-line"><span>ЩОДЕННИЙ НАБІР</span><b>{new Date(`${today}T12:00:00Z`).toLocaleDateString('uk-UA',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</b><span className="date-separator">·</span><span>3 ГЕРОЇ ДЛЯ ВГАДУВАННЯ</span></div>
    </section>

    <section className="game-panel" aria-label="Гра Classic">
      <div className="game-panel-head"><div><span className="panel-kicker">CLASSIC MODE · 3 РАУНДИ</span><h2>Хто ці герої?</h2><p>У кожному раунді — окремий герой та власна історія спроб.</p></div><div className="attempt-count"><strong>{rounds.filter(r=>r.solved).length}/3</strong><span>ЗНАЙДЕНО</span></div></div>
      <div className="round-selector" role="tablist" aria-label="Вибір загадки">
        {rounds.map((round,i)=><button key={i} type="button" role="tab" aria-selected={roundIndex===i} className={`round-tab ${roundIndex===i?'active':''} ${round.solved?'solved':''} ${i>0&&!rounds.slice(0,i).every(item=>item.solved)?'locked':''}`} onClick={()=>switchRound(i)} disabled={i>0&&!rounds.slice(0,i).every(item=>item.solved)}><span className="round-tab-number">{round.solved?<DotaGlyph kind="check" size={19} framed={false}/>:String(i+1).padStart(2,'0')}</span><span>{roundNames[i]}</span><small>{round.solved?'Розгадано':`${round.guesses.length} спроб`}</small></button>)}
      </div>
      <div className="round-heading"><div><span className="panel-kicker">ЗАГАДКА {roundIndex+1} З 3</span><h3>{roundNames[roundIndex]}</h3></div><div className="attempt-count"><strong>{guesses.length.toString().padStart(2,'0')}</strong><span>СПРОБ</span></div></div>

      {!record.solved&&<div className="guess-form"><div className="search-wrap"><label htmlFor="hero-search">Обери героя Dota 2</label><div className="search-control"><span className="search-symbol"><DotaGlyph kind="search" size={23} framed={false}/></span><input id="hero-search" type="search" autoComplete="off" placeholder="Почни вводити ім’я героя..." value={query} onChange={event=>{setQuery(event.target.value);setSelected(null);setActiveIndex(0)}} onKeyDown={onSearchKeyDown} aria-autocomplete="list" aria-controls="hero-suggestions" aria-activedescendant={suggestions[activeIndex]?"hero-option-"+suggestions[activeIndex].id:undefined} aria-expanded={suggestions.length>0&&query.length>0}/><kbd>ENTER</kbd></div>
        {query&&!selected&&suggestions.length>0&&<ul className="suggestions" id="hero-suggestions" role="listbox" aria-label="Знайдені герої">{suggestions.map((hero,index)=><li key={hero.id}><button type="button" id={"hero-option-"+hero.id} role="option" aria-selected={index===activeIndex} className={index===activeIndex?'suggestion active':'suggestion'} onMouseEnter={()=>setActiveIndex(index)} onClick={()=>chooseHero(hero)}><img src={hero.icon} alt=""/><span>{hero.name}</span><small>{hero.attackType==='Melee'?'Ближній бій':'Дальній бій'}</small></button></li>)}</ul>}
        {query&&!selected&&!suggestions.length&&<div className="no-results">Героя не знайдено або його вже використано в цьому раунді.</div>}</div><button className="guess-submit" type="button" onClick={() => submitGuess()} disabled={!selected}>Зробити спробу <span><DotaGlyph kind="arrow" size={18} framed={false}/></span></button></div>}
      {selected&&!record.solved&&<div className="selected-hero"><img src={selected.image} alt=""/><span>Обрано: <b>{selected.name}</b></span><button type="button" onClick={()=>{setSelected(null);setQuery('')}} aria-label="Скасувати вибір">×</button></div>}

      {visibleHints.length>0&&<div className="hint-reveal"><div className="hint-reveal-title"><DotaGlyph kind="spark" size={27}/><div><b>Відкриті підказки</b><small>Допоміжна інформація з характеристик героя</small></div></div><div className="hint-reveal-grid">{visibleHints.map(h=><div className="hint-reveal-card" key={h.label}><DotaGlyph kind={h.icon} size={28}/><div><small>{h.label}</small><b>{h.value}</b></div></div>)}</div></div>}
      {record.solved && !completionDismissed && <HeroVictoryModal hero={answer} modelId={heroModelMap[String(answer.id)] ?? null} roundIndex={roundIndex} attempts={guesses.length} mode="КЛАСИКА" onContinue={continueAfterWin} onShare={shareResult} copied={copied} />}

      {guesses.length>0&&<div className="results-wrap" aria-live="polite"><div className="table-scroll"><table className="guess-table"><thead><tr><th className="hero-column">ГЕРОЙ</th><th>СТАТЬ</th><th>ВИД</th><th>ПОЗИЦІЇ</th><th>АТРИБУТ</th><th>ТИП АТАКИ</th><th>СКЛАДНІСТЬ</th><th>РІК ВИХОДУ</th></tr></thead><tbody>{[...guesses].reverse().map(guess=>{const result=compareGuess(guess,answer);return <tr key={guess.id}><th className="hero-cell"><img src={guess.image} alt=""/><span>{guess.name}</span></th><td><Feedback status={result.cells.gender} label={guess.gender==='Male'?'Чоловіча':guess.gender==='Female'?'Жіноча':'Інша'}/></td><td><Feedback status={result.cells.species} label={guess.species.map(s=>speciesNames[s]??s).join(', ')}/></td><td><Feedback status={result.cells.positions} label={guess.positions.map(p=>positionNames[p]??p).join(', ')}/></td><td><Feedback status={result.cells.attribute} label={attributeNames[guess.attribute]}/></td><td><Feedback status={result.cells.rangeTypes} label={guess.rangeTypes.map(t=>t==='Melee'?'Ближня':'Дальня').join(', ')}/></td><td><Feedback status={result.cells.complexity} label={guess.complexity==='Easy'?'Легка':guess.complexity==='Medium'?'Середня':'Важка'}/></td><td><Feedback status={result.cells.releaseYear} label={String(guess.releaseYear)}/></td></tr>})}</tbody></table></div><div className="legend"><span><i className="legend-box correct"/> Збіг</span><span><i className="legend-box partial"/> Частковий збіг</span><span><i className="legend-box wrong"/> Немає збігу</span><span>↑ / ↓ — більше або менше</span></div></div>}
      {!record.solved&&guesses.length===0&&<div className="empty-hint"><DotaGlyph kind="eye" size={26}/><p>Зроби першу спробу, щоб відкрити підказки.</p></div>}
      {allDone&&<div className="all-rounds-done"><DotaGlyph kind="trophy" size={34}/><div><b>Усі три герої знайдені!</b><small>Щоденний виклик завершено. Повертайся за новими загадками завтра.</small></div><button type="button" onClick={shareResult}>{copied?'Скопійовано ✓':'Поділитися результатом'}</button></div>}
      {!record.solved&&guesses.length>0&&<div className="progress-note">Підказка відкривається після 2, 4 та 6 невдалих спроб. Усі три раунди мають незалежний прогрес.</div>}
    </section>

    <section className="how-to"><div className="how-heading"><span className="panel-kicker">ЯК ГРАТИ</span><h2>Зчитуй підказки.</h2></div><div className="hint-examples"><div className="hint-example"><span className="hint-swatch green"><DotaGlyph kind="check" size={18} framed={false}/></span><div><b>Зелений</b><small>Характеристика збігається.</small></div></div><div className="hint-example"><span className="hint-swatch amber"><DotaGlyph kind="partial" size={18} framed={false}/></span><div><b>Жовтий</b><small>Частковий збіг виду або позицій.</small></div></div><div className="hint-example"><span className="hint-swatch red"><DotaGlyph kind="up" size={18} framed={false}/></span><div><b>Стрілки</b><small>Показують напрямок різниці року виходу.</small></div></div></div></section>
    <section className="stats-section" id="stats"><div className="section-title"><div><span className="panel-kicker">ТВОЯ ФОРМА</span><h2>Статистика</h2></div><span className="stats-caption">ЗБЕРІГАЄТЬСЯ НА ЦЬОМУ ПРИСТРОЇ</span></div><div className="stats-grid"><Stat value={solvedRounds.toString()} label="РОЗГАДАНО ГЕРОЇВ"/><Stat value={streak.toString()} label="ПОТОЧНА СЕРІЯ ДНІВ"/><Stat value={averageAttempts} label="СЕРЕДНЬО СПРОБ"/><Stat value={solvedRounds?Object.values(records).flatMap(day=>day.rounds??[]).filter(round=>round.solved&&round.guesses.length===1).length/solvedRounds*100+'%':'—'} label="З ПЕРШОЇ СПРОБИ"/></div></section>
    <section className="mode-section" id="modes"><div className="section-title"><div><span className="panel-kicker">БІЛЬШЕ ВИПРОБУВАНЬ</span><h2>Обери свій режим.</h2></div><span className="stats-caption">5 ДОСТУПНИХ РЕЖИМІВ ГРИ</span></div><div className="mode-grid"><ModeCard number="02" title="Цитати" desc="Впізнай героя за його оригінальним голосом." href="/quotes"/><ModeCard number="03" title="Здібності" desc="Знайди власника здібності за іконкою та підказками." href="/abilities"/><ModeCard number="04" title="Арт героя" desc="Впізнай героя за фрагментом оригінальної ілюстрації." href="/loading-screen"/><ModeCard number="05" title="Лор героїв" desc="Перевір знання історій, походження та долі персонажів." href="/chronicles"/></div></section>
    <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-emblem"><DotaGlyph kind="sigil" size={38}/></span><span>DOTA<span className="brand-gold">GUESS</span></span></a><span>Незалежний фан-проєкт. Не пов’язаний із Valve.</span><span>GG WP · {today}</span></footer>
  </main>
}

const feedbackGlyph: Record<CellStatus,DotaGlyphKind> = { correct:'check', partial:'partial', incorrect:'cross', higher:'up', lower:'up' }
function Feedback({status,label}:{status:CellStatus;label:string}) { return <div className={'feedback ' + status} title={statusNames[status]}><span className="feedback-mark"><DotaGlyph kind={feedbackGlyph[status]} size={15} framed={false}/></span><span>{label}</span></div> }
function Stat({value,label}:{value:string;label:string}) { return <div className="stat-card"><strong>{value}</strong><span>{label}</span></div> }
function ModeCard({number,title,desc,href}:{number:string;title:string;desc:string;href?:string}) { const content=<><div className="mode-card-top"><span>{number} / MODE</span><span className="mode-lock"><DotaGlyph kind={href?'arrow':'lock'} size={22}/></span></div><h3>{title}</h3><p>{desc}</p><span className="coming-soon">{href?'ВІДКРИТИ':'СКОРО'}</span></>; return href?<a className="mode-card mode-card-link" href={href}>{content}</a>:<article className="mode-card">{content}</article> }
type Page = 'home' | 'classic' | 'gallery' | 'quotes' | 'abilities' | 'loading' | 'chronicles' | 'comics'
function App() {
  const [page,setPage] = useState<Page>(() => window.location.pathname === '/models' ? 'gallery' : window.location.pathname === '/classic' ? 'classic' : window.location.pathname === '/quotes' ? 'quotes' : window.location.pathname === '/abilities' ? 'abilities' : window.location.pathname === '/loading-screen' ? 'loading' : window.location.pathname === '/chronicles/comics' ? 'comics' : window.location.pathname === '/chronicles' ? 'chronicles' : 'home')
  function navigate(next:Page) { setPage(next); window.history.pushState({},'',next==='home'?'/' : next==='classic'?'/classic':next==='quotes'?'/quotes':next==='abilities'?'/abilities':next==='loading'?'/loading-screen':next==='chronicles'?'/chronicles':next==='comics'?'/chronicles/comics':'/models'); window.scrollTo({top:0,behavior:'instant'}) }
  useEffect(() => { const pop=()=>setPage(window.location.pathname==='/models'?'gallery':window.location.pathname==='/classic'?'classic':window.location.pathname==='/quotes'?'quotes':window.location.pathname==='/abilities'?'abilities':window.location.pathname==='/loading-screen'?'loading':window.location.pathname==='/chronicles/comics'?'comics':window.location.pathname==='/chronicles'?'chronicles':'home'); window.addEventListener('popstate',pop); return()=>window.removeEventListener('popstate',pop) },[])
  return <>
    <div className="ambient-background" aria-hidden="true">
      <video autoPlay muted loop playsInline preload="metadata">
        <source src="/assets/ambient-embers-loop.mp4" type="video/mp4" />
      </video>
    </div>
    <div className="site-layout">
    <header className="dota-topnav">
      <button className="dota-nav-brand" onClick={()=>navigate('home')} aria-label="DotaGuess — головна"><img src="/assets/dota2-mark.svg" alt="Dota 2" /></button>
      <nav className="dota-nav-links" aria-label="Режими гри">
        <button className={page==='home'?'active':''} onClick={()=>navigate('home')}>ГОЛОВНА</button>
        <button className={page==='classic'?'active':''} onClick={()=>navigate('classic')}>КЛАСИКА</button>
        <button className={page==='quotes'?'active':''} onClick={()=>navigate('quotes')}>ЦИТАТИ</button>
        <button className={page==='abilities'?'active':''} onClick={()=>navigate('abilities')}>ЗДІБНОСТІ</button>
        <button className={page==='loading'?'active':''} onClick={()=>navigate('loading')}>АРТ ГЕРОЯ</button>
        <button className={page==='chronicles'?'active':''} onClick={()=>navigate('chronicles')}>ЛОР ГЕРОЇВ</button>
        <button className={page==='gallery'?'active':''} onClick={()=>navigate('gallery')}>ГАЛЕРЕЯ 3D</button>
      </nav>
      <div className="dota-nav-mark"><span>✦</span><b>DOTA 2</b></div>
    </header>
    <main className="site-main">{page==='home'?<HomePage onNavigate={navigate}/>:page==='gallery'?<ModelGallery onBack={()=>navigate('home')}/>:page==='quotes'?<Suspense fallback={<div className="page-loading">Завантаження режиму…</div>}><QuotesMode/></Suspense>:page==='abilities'?<Suspense fallback={<div className="page-loading">Завантаження режиму…</div>}><AbilityMode/></Suspense>:page==='loading'?<Suspense fallback={<div className="page-loading">Завантаження режиму…</div>}><LoadingScreenMode/></Suspense>:page==='chronicles'?<LoreChronicles/>:page==='comics'?<ComicsChronicles/>:<GameApp/>}</main>
    </div>
  </>
}
export default App
