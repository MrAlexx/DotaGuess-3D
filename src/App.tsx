import { useEffect, useMemo, useRef, useState } from 'react'
import { HeroViewer } from 'dota-loadout'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import heroData from './data/heroes.json'
import heroModelIds from './data/hero-models.json'
import { compareGuess, getCurrentStreak, getDailyHeroes, searchHeroes, utcDateKey, type CellStatus } from './game/classic'
import type { DailyRecord, Hero } from './types'

const heroes = heroData as Hero[]
const heroModelMap = heroModelIds as Record<string, string | null>
const storageKey = 'dotaguess.classic.v3'
const legacyStorageKey = 'dotaguess.classic.v2'
type RoundRecord = DailyRecord
type DayRecord = { rounds: RoundRecord[] }
type Records = Record<string, DayRecord>
const emptyRound = (): RoundRecord => ({ guesses: [], solved: false })

function loadRecords(): Records {
  try {
    const current = localStorage.getItem(storageKey)
    if (current) return JSON.parse(current) as Records
    const legacy = localStorage.getItem(legacyStorageKey)
    if (legacy) {
      const old = JSON.parse(legacy) as Record<string, DailyRecord>
      return Object.fromEntries(Object.entries(old).map(([date, record]) => [date, { rounds: [record, emptyRound(), emptyRound()] }]))
    }
  } catch { /* start with a clean local record if storage is damaged */ }
  return {}
}
const positionNames: Record<string, string> = { Carry: 'Керрі', Midlane: 'Мід', Offlane: 'Оффлейн', Support: 'Сапорт', 'Hard Support': 'Хард-сапорт' }
const speciesNames: Record<string, string> = { Ancient:'Прадавній', Automaton:'Автоматон', Celestial:'Небожитель', Centaur:'Кентавр', 'Creature of Darkness':'Створіння темряви', Demon:'Демон', Dragon:'Дракон', Druid:'Друїд', Elemental:'Елементаль', Fae:'Фея', Frog:'Жаба', Fundamental:'Фундаментальна сутність', Gargoyle:'Гаргулья', Giant:'Велетень', God:'Бог', Gorgon:'Горгона', Human:'Людина', Kazurai:'Казурай', Keen:'Кін', 'Magically altered':'Магічно змінений', Magicborn:'Народжений магією', Magnoceros:'Магноцерос', 'Masked One':'Носій маски', Meranth:'Мерант', Monkey:'Мавпа', "Nature's Prophet":'Пророк природи', 'Nether Being':'Істота з Потойбіччя', Oglodi:'Оглоді', Ogre:'Огр', 'Outer Being':'Позамежна істота', Pangolier:'Пангольєр', Revenant:'Привид', Satyr:'Сатир', Scarab:'Скарабей', Skywrath:'Небесний гнів', Spider:'Павук', Star:'Зоряна істота', Titan:'Титан', Treant:'Трент', Troll:'Троль', Tusk:'Морж', Undead:'Нежить', Unknown:'Невідомо', Ursa:'Урса', Venomancer:'Отруйник', Weaver:'Ткач', Wolf:'Вовк', Wraith:'Примара' }
const attributeNames: Record<Hero['attribute'], string> = { str:'Сила', agi:'Спритність', int:'Інтелект', all:'Універсальний' }
const statusNames: Record<CellStatus, string> = { correct:'Збіг', partial:'Частковий збіг', incorrect:'Не збігається', higher:'Значення більше', lower:'Значення менше' }
const statusMarks: Record<CellStatus, string> = { correct:'✓', partial:'◐', incorrect:'×', higher:'↑', lower:'↓' }
const roundNames = ['Перший герой','Другий герой','Третій герой']

function App() {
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

  useEffect(() => { try { localStorage.setItem(storageKey,JSON.stringify(records)) } catch { /* keep progress in memory */ } },[records])
  useEffect(() => { const refresh=()=>setToday(utcDateKey(new Date())); const timer=window.setInterval(refresh,60000); return()=>window.clearInterval(timer) },[])

  function chooseHero(hero:Hero) { setSelected(hero);setQuery(hero.name);setActiveIndex(0) }
  function switchRound(index:number) { if(index>0&&!rounds.slice(0,index).every(round=>round.solved)) return; setRoundIndex(index);setSelected(null);setQuery('');setActiveIndex(0);setCompletionDismissed(false) }
  function continueAfterWin() { if(roundIndex<2){switchRound(roundIndex+1);return} setCompletionDismissed(true);setSelected(null);setQuery(''); }
  function submitGuess() {
    if (!selected || record.solved || guessedIds.includes(selected.id)) return
    const nextGuesses=[...guessedIds,selected.id]
    const won=selected.id===answer.id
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
    else if(event.key==='Enter'){event.preventDefault();if(suggestions[activeIndex])chooseHero(suggestions[activeIndex]);else if(suggestions.length===1)chooseHero(suggestions[0])}
    else if(event.key==='Escape'){setQuery('');setSelected(null)}
  }
  const visibleHints = [
    ...(hintAttribute?[{label:'Основний атрибут',value:attributeNames[answer.attribute],icon:'✦'}]:[]),
    ...(hintSpecies?[{label:'Вид героя',value:answer.species.map(s=>speciesNames[s]??s).join(', '),icon:'◈'}]:[]),
    ...(hintPosition?[{label:'Одна з позицій',value:positionNames[answer.positions[0]]??answer.positions[0],icon:'⌖'}]:[])
  ]

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="DotaGuess — головна"><span className="brand-emblem">D</span><span>DOTA<span className="brand-gold">GUESS</span></span></a>
      <nav aria-label="Основна навігація"><a className="nav-active" href="#daily">Щодня</a><a href="#modes">Режими</a><a href="#stats">Статистика</a></nav>
      <div className="top-streak" title="Поточна серія повністю пройдених днів"><span>🔥</span><b>{streak}</b><small>серія</small></div>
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
        {rounds.map((round,i)=><button key={i} type="button" role="tab" aria-selected={roundIndex===i} className={`round-tab ${roundIndex===i?'active':''} ${round.solved?'solved':''} ${i>0&&!rounds.slice(0,i).every(item=>item.solved)?'locked':''}`} onClick={()=>switchRound(i)} disabled={i>0&&!rounds.slice(0,i).every(item=>item.solved)}><span className="round-tab-number">{round.solved?'✓':String(i+1).padStart(2,'0')}</span><span>{roundNames[i]}</span><small>{round.solved?'Розгадано':`${round.guesses.length} спроб`}</small></button>)}
      </div>
      <div className="round-heading"><div><span className="panel-kicker">ЗАГАДКА {roundIndex+1} З 3</span><h3>{roundNames[roundIndex]}</h3></div><div className="attempt-count"><strong>{guesses.length.toString().padStart(2,'0')}</strong><span>СПРОБ</span></div></div>

      {!record.solved&&<div className="guess-form"><div className="search-wrap"><label htmlFor="hero-search">Обери героя Dota 2</label><div className="search-control"><span className="search-symbol">⌕</span><input id="hero-search" type="search" autoComplete="off" placeholder="Почни вводити ім’я героя..." value={query} onChange={event=>{setQuery(event.target.value);setSelected(null);setActiveIndex(0)}} onKeyDown={onSearchKeyDown} aria-autocomplete="list" aria-controls="hero-suggestions" aria-activedescendant={suggestions[activeIndex]?"hero-option-"+suggestions[activeIndex].id:undefined} aria-expanded={suggestions.length>0&&query.length>0}/><kbd>ENTER</kbd></div>
        {query&&!selected&&suggestions.length>0&&<ul className="suggestions" id="hero-suggestions" role="listbox" aria-label="Знайдені герої">{suggestions.map((hero,index)=><li key={hero.id}><button type="button" id={"hero-option-"+hero.id} role="option" aria-selected={index===activeIndex} className={index===activeIndex?'suggestion active':'suggestion'} onMouseEnter={()=>setActiveIndex(index)} onClick={()=>chooseHero(hero)}><img src={hero.icon} alt=""/><span>{hero.name}</span><small>{hero.attackType==='Melee'?'Ближній бій':'Дальній бій'}</small></button></li>)}</ul>}
        {query&&!selected&&!suggestions.length&&<div className="no-results">Героя не знайдено або його вже використано в цьому раунді.</div>}</div><button className="guess-submit" type="button" onClick={submitGuess} disabled={!selected}>Зробити спробу <span>↗</span></button></div>}
      {selected&&!record.solved&&<div className="selected-hero"><img src={selected.image} alt=""/><span>Обрано: <b>{selected.name}</b></span><button type="button" onClick={()=>{setSelected(null);setQuery('')}} aria-label="Скасувати вибір">×</button></div>}

      {visibleHints.length>0&&<div className="hint-reveal"><div className="hint-reveal-title"><span>✧</span><div><b>Відкриті підказки</b><small>Допоміжна інформація з характеристик героя</small></div></div><div className="hint-reveal-grid">{visibleHints.map(h=><div className="hint-reveal-card" key={h.label}><span>{h.icon}</span><div><small>{h.label}</small><b>{h.value}</b></div></div>)}</div></div>}
      {record.solved&&!completionDismissed&&<div className="level-overlay" role="dialog" aria-modal="true" aria-labelledby="level-win-title"><div className="level-win-card"><div className="level-win-glow"/><div className="level-win-medal">✦</div><span className="panel-kicker">РІВЕНЬ {roundIndex+1} ПРОЙДЕНО</span><h2 id="level-win-title">Вітаємо!</h2><p className="level-win-subtitle">Ти правильно визначив героя</p><HeroModelView hero={answer} modelId={heroModelMap[String(answer.id)]??null}/><div className="level-win-hero"><img src={answer.image} alt=""/><div><small>ЗАГАДАНИЙ ГЕРОЙ</small><strong>{answer.name}</strong><span>{guesses.length} {guesses.length===1?'спроба':guesses.length<5?'спроби':'спроб'}</span></div></div><div className="level-win-progress"><span className="done"/><span className={roundIndex>=1?'done':''}/><span className={roundIndex>=2?'done':''}/></div><div className="level-win-progress-label">{roundIndex+1} з 3 рівнів завершено</div><button className="level-next-button" type="button" onClick={continueAfterWin}>{roundIndex<2?<>Далі — рівень {roundIndex+2} <span>→</span></>:'Завершити щоденний виклик ✓'}</button>{roundIndex===2&&<button className="level-share-button" type="button" onClick={shareResult}>{copied?'Скопійовано ✓':'Поділитися результатом'}</button>}</div></div>}

      {guesses.length>0&&<div className="results-wrap" aria-live="polite"><div className="table-scroll"><table className="guess-table"><thead><tr><th className="hero-column">ГЕРОЙ</th><th>СТАТЬ</th><th>ВИД</th><th>ПОЗИЦІЇ</th><th>АТРИБУТ</th><th>ТИП АТАКИ</th><th>СКЛАДНІСТЬ</th><th>РІК ВИХОДУ</th></tr></thead><tbody>{[...guesses].reverse().map(guess=>{const result=compareGuess(guess,answer);return <tr key={guess.id}><th className="hero-cell"><img src={guess.image} alt=""/><span>{guess.name}</span></th><td><Feedback status={result.cells.gender} label={guess.gender==='Male'?'Чоловіча':guess.gender==='Female'?'Жіноча':'Інша'}/></td><td><Feedback status={result.cells.species} label={guess.species.map(s=>speciesNames[s]??s).join(', ')}/></td><td><Feedback status={result.cells.positions} label={guess.positions.map(p=>positionNames[p]??p).join(', ')}/></td><td><Feedback status={result.cells.attribute} label={attributeNames[guess.attribute]}/></td><td><Feedback status={result.cells.rangeTypes} label={guess.rangeTypes.map(t=>t==='Melee'?'Ближня':'Дальня').join(', ')}/></td><td><Feedback status={result.cells.complexity} label={guess.complexity==='Easy'?'Легка':guess.complexity==='Medium'?'Середня':'Важка'}/></td><td><Feedback status={result.cells.releaseYear} label={String(guess.releaseYear)}/></td></tr>})}</tbody></table></div><div className="legend"><span><i className="legend-box correct"/> Збіг</span><span><i className="legend-box partial"/> Частковий збіг</span><span><i className="legend-box wrong"/> Немає збігу</span><span>↑ / ↓ — більше або менше</span></div></div>}
      {!record.solved&&guesses.length===0&&<div className="empty-hint"><span>◈</span><p>Зроби першу спробу, щоб відкрити підказки.</p></div>}
      {allDone&&<div className="all-rounds-done"><span>🏆</span><div><b>Усі три герої знайдені!</b><small>Щоденний виклик завершено. Повертайся за новими загадками завтра.</small></div><button type="button" onClick={shareResult}>{copied?'Скопійовано ✓':'Поділитися результатом'}</button></div>}
      {!record.solved&&guesses.length>0&&<div className="progress-note">Підказка відкривається після 2, 4 та 6 невдалих спроб. Усі три раунди мають незалежний прогрес.</div>}
    </section>

    <section className="how-to"><div className="how-heading"><span className="panel-kicker">ЯК ГРАТИ</span><h2>Зчитуй підказки.</h2></div><div className="hint-examples"><div className="hint-example"><span className="hint-swatch green">✓</span><div><b>Зелений</b><small>Характеристика збігається.</small></div></div><div className="hint-example"><span className="hint-swatch amber">◐</span><div><b>Жовтий</b><small>Частковий збіг виду або позицій.</small></div></div><div className="hint-example"><span className="hint-swatch red">↑</span><div><b>Стрілки</b><small>Показують напрямок різниці року виходу.</small></div></div></div></section>
    <section className="stats-section" id="stats"><div className="section-title"><div><span className="panel-kicker">ТВОЯ ФОРМА</span><h2>Статистика</h2></div><span className="stats-caption">ЗБЕРІГАЄТЬСЯ НА ЦЬОМУ ПРИСТРОЇ</span></div><div className="stats-grid"><Stat value={solvedRounds.toString()} label="РОЗГАДАНО ГЕРОЇВ"/><Stat value={streak.toString()} label="ПОТОЧНА СЕРІЯ ДНІВ"/><Stat value={averageAttempts} label="СЕРЕДНЬО СПРОБ"/><Stat value={solvedRounds?Object.values(records).flatMap(day=>day.rounds??[]).filter(round=>round.solved&&round.guesses.length===1).length/solvedRounds*100+'%':'—'} label="З ПЕРШОЇ СПРОБИ"/></div></section>
    <section className="mode-section" id="modes"><div className="section-title"><div><span className="panel-kicker">БІЛЬШЕ ВИПРОБУВАНЬ</span><h2>Обери свій режим.</h2></div><span className="stats-caption">ЩЕ 3 РЕЖИМИ В РОЗРОБЦІ</span></div><div className="mode-grid"><ModeCard number="02" title="Quote" desc="Впізнай героя за його фразою."/><ModeCard number="03" title="Ability" desc="Знайди власника здібності."/><ModeCard number="04" title="Loading Screen" desc="Відкрий героя за фрагментом арту."/></div></section>
    <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-emblem">D</span><span>DOTA<span className="brand-gold">GUESS</span></span></a><span>Незалежний фан-проєкт. Не пов’язаний із Valve.</span><span>GG WP · {today}</span></footer>
  </main>
}

function HeroModelView({hero,modelId}:{hero:Hero;modelId:string|null}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [loading,setLoading] = useState(true)
  const [progress,setProgress] = useState(0)
  const [error,setError] = useState(false)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (!modelId) { setLoading(false); setError(true); return }
    let alive = true
    let viewer: HeroViewer | undefined
    let renderer: THREE.WebGLRenderer | undefined
    let controls: OrbitControls | undefined
    let frame = 0
    let animationFrame = 0
    let mixer: THREE.AnimationMixer | undefined
    const abort = new AbortController()
    setLoading(true); setError(false); setProgress(0)
    if (modelId.startsWith('hf:')) {
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(34,1,0.01,1000)
      camera.position.set(0,1.25,4.2)
      try {
        renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
        renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5))
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.25
        scene.add(new THREE.HemisphereLight(0xe5efff,0x3a2630,2.1))
        const key = new THREE.DirectionalLight(0xffe5c2,3.2); key.position.set(3,5,4); scene.add(key)
        const fill = new THREE.DirectionalLight(0x7da8ff,1.6); fill.position.set(-4,2,-3); scene.add(fill)
        controls = new OrbitControls(camera,canvas)
        controls.enableDamping = true; controls.dampingFactor = 0.06; controls.enablePan = false; controls.minDistance = 1.5; controls.maxDistance = 9; controls.target.set(0,1,0)
        const resize = () => { const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight); renderer?.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix() }
        const observer = new ResizeObserver(resize); observer.observe(canvas); resize()
        const render = () => { if(!alive)return; frame=requestAnimationFrame(render); controls?.update(); renderer?.render(scene,camera) }; render()
        const path = modelId.slice(3)
        fetch(`https://huggingface.co/datasets/Sqls1/dota2-models/resolve/main/${path}`,{signal:abort.signal}).then(async response=>{if(!response.ok)throw new Error(`Model request failed: ${response.status}`);const compressed=await response.arrayBuffer();const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));return await new Response(stream).arrayBuffer()}).then(buffer=>new GLTFLoader().parseAsync(buffer,'')).then(gltf=>{
          if(!alive)return
          const model=gltf.scene; scene.add(model)
          const bounds=new THREE.Box3().setFromObject(model); const size=bounds.getSize(new THREE.Vector3()); const center=bounds.getCenter(new THREE.Vector3()); const maxDim=Math.max(size.x,size.y,size.z)||1
          const modelScale=2.35/maxDim; model.scale.setScalar(modelScale); model.position.set(-center.x*modelScale,-center.y*modelScale,-center.z*modelScale)
          const sphere=new THREE.Sphere(); new THREE.Box3().setFromObject(model).getBoundingSphere(sphere); camera.position.set(sphere.center.x,sphere.center.y+ sphere.radius*0.18,sphere.center.z+sphere.radius*2.8); camera.near=Math.max(0.01,sphere.radius/100); camera.far=sphere.radius*30; camera.updateProjectionMatrix(); controls?.target.copy(sphere.center); controls?.update()
          if(gltf.animations.length){mixer=new THREE.AnimationMixer(model);const idle=gltf.animations.find(clip=>/idle/i.test(clip.name))??gltf.animations[0];mixer.clipAction(idle).play()}
          setProgress(1);setLoading(false)
          const clock=new THREE.Clock(); const animate=()=>{if(!alive)return; if(mixer)mixer.update(Math.min(clock.getDelta(),0.05)); animationFrame=requestAnimationFrame(animate)}; animate()
        }).catch(error=>{if(alive&&!abort.signal.aborted){setLoading(false);setError(true);console.warn('3D model load failed',error)}})
        return () => {alive=false;abort.abort();cancelAnimationFrame(frame);cancelAnimationFrame(animationFrame);observer.disconnect();controls?.dispose();renderer?.dispose();scene.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(mat=>mat.dispose())}})}
      } catch { setLoading(false);setError(true);return }
    }
    try {
      viewer = new HeroViewer(canvas,{controls:true,wheel:'zoom',framing:'hero',pixelRatio:1.25,textureScale:0.5,bloom:0.22,onProgress:(loaded,total)=>{if(alive&&total>0)setProgress(loaded/total)}})
      viewer.load(modelId).then(result => { if (alive) { setLoading(false); if (!result) setError(true) } }).catch(() => { if (alive) { setLoading(false); setError(true) } })
    } catch { setLoading(false); setError(true) }
    return () => { alive=false;abort.abort();viewer?.dispose() }
  },[modelId])
  return <div className="hero-model-stage">
    <canvas ref={canvasRef} aria-label={`3D модель героя ${hero.name}`} />
    {loading&&!error&&<div className="hero-model-status"><span className="model-spinner"/><b>Завантаження 3D-моделі</b><small>{progress>0?`${Math.round(progress*100)}%`:'Підключення до бібліотеки моделей…'}</small></div>}
    {error&&<div className="hero-model-fallback"><img src={hero.image} alt=""/><b>{modelId?'3D-модель тимчасово недоступна':'3D-модель ще не додана до бібліотеки'}</b><small>{modelId?'Перевір підключення до інтернету.':'Для цього героя поки немає готових 3D-асетів.'}</small></div>}
    <div className="hero-model-hint">Перетягуй мишкою — обертання · Коліщатко — масштаб</div>
  </div>
}

function Feedback({status,label}:{status:CellStatus;label:string}) { return <div className={`feedback ${status}`} title={statusNames[status]}><span className="feedback-mark">{statusMarks[status]}</span><span>{label}</span></div> }
function Stat({value,label}:{value:string;label:string}) { return <div className="stat-card"><strong>{value}</strong><span>{label}</span></div> }
function ModeCard({number,title,desc}:{number:string;title:string;desc:string}) { return <article className="mode-card"><div className="mode-card-top"><span>{number} / MODE</span><span className="mode-lock">◈</span></div><h3>{title}</h3><p>{desc}</p><span className="coming-soon">СКОРО</span></article> }
export default App
