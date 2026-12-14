import { useEffect, useMemo, useState } from 'react'
import '../chronicles.css'
import { loreQuestions as questions } from '../data/lore-questions'

type Saved = { xp:number; completed:string[]; best:number }
const KEY = 'dotaguess.chronicles.v1'
const initial: Saved = { xp:0, completed:[], best:0 }

export default function ComicsChronicles() {
  const [saved,setSaved] = useState<Saved>(() => {
    try { const raw=localStorage.getItem(KEY); return raw ? {...initial,...JSON.parse(raw)} : initial } catch { return initial }
  })
  const [index,setIndex] = useState(0)
  const [choice,setChoice] = useState<number|null>(null)
  const [showArchive,setShowArchive] = useState(false)
  const [filter,setFilter] = useState('Усі')
  const current = questions[index]
  const completed = saved.completed
  const categories = ['Усі',...Array.from(new Set(questions.map(q=>q.category)))]
  const archive = useMemo(()=>questions.filter(q=>filter==='Усі'||q.category===filter),[filter])

  useEffect(()=>{ try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{} },[saved])

  function answerQuestion(option:number) {
    if(choice!==null) return
    setChoice(option)
    if(option===current.answer&&!completed.includes(current.id)) {
      setSaved(s=>({...s,xp:s.xp+({Новачок:10,Знавець:15,Експерт:20}[current.difficulty]),completed:[...s.completed,current.id],best:Math.max(s.best,s.completed.length+1)}))
    }
  }
  function next() { setChoice(null); setIndex(i => (i + 1) % questions.length) }

  return <div className="chronicles-page">
    <section className="chronicles-hero">
      <div className="chronicles-eyebrow">DOTA 2 · ОФІЦІЙНІ КОМІКСИ · ОКРЕМИЙ АРХІВ</div>
      <div className="chronicles-title-row"><div><h1>Комікси <em>та події</em></h1><p>Окремий режим для тих, хто хоче досліджувати сюжетні комікси та події Dota 2.</p></div><div className="chronicles-xp"><strong>{saved.xp}</strong><span>ДОСВІД</span></div></div>
      <div className="chronicles-progress"><span style={{width:`${completed.length/questions.length*100}%`}}/></div>
      <div className="chronicles-meta"><span>{completed.length} / {questions.length} ФАКТІВ ВІДКРИТО</span><span>ТЕСТОВА КОЛЕКЦІЯ · CROWNFALL</span></div>
    </section>
    <div className="chronicles-tabs"><button className={!showArchive?'active':''} onClick={()=>setShowArchive(false)}>Випробування</button><button className={showArchive?'active':''} onClick={()=>setShowArchive(true)}>Архів знань <span>{completed.length}/{questions.length}</span></button></div>
    {!showArchive ? <section className="chronicles-card">
      <div className="chronicles-card-top"><div><span className="chronicles-kicker">CROWNFALL · ASCENSION DAY</span><h2>Перевір свої знання</h2></div><span className="chronicles-difficulty">{current.difficulty}</span></div>
      <div className="chronicles-question-count">ЗАПИТАННЯ {index+1} / {questions.length}</div>
      <h3 className="chronicles-question">{current.prompt}</h3>
      <div className="chronicles-options">{current.options.map((option,i)=><button key={option} disabled={choice!==null} className={choice===null?'':i===current.answer?'correct':i===choice?'incorrect':'dimmed'} onClick={()=>answerQuestion(i)}><span>{String.fromCharCode(65+i)}</span>{option}{choice!==null&&i===current.answer&&<b>✓</b>}</button>)}</div>
      {choice!==null&&<div className={`chronicles-feedback ${choice===current.answer?'is-correct':'is-wrong'}`}><b>{choice===current.answer?'Вірно. +'+({Новачок:10,Знавець:15,Експерт:20}[current.difficulty])+' XP':'Не зовсім. Правильна відповідь підсвічена.'}</b><p>{current.explanation}</p><div className="chronicles-source"><span>ДЖЕРЕЛО · IMAGE STATE {current.assetState}</span><a href={current.source} target="_blank" rel="noreferrer">Офіційний комікс Valve ↗</a></div><button className="chronicles-next" onClick={next}>{index===questions.length-1?'Почати знову':'Наступне запитання'} →</button></div>}
      <div className="chronicles-card-foot"><span>{current.category}</span><span>ОФІЦІЙНЕ ДЖЕРЕЛО VALVE</span></div>
    </section> : <section className="chronicles-archive">
      <div className="chronicles-archive-head"><div><span className="chronicles-kicker">ЗІБРАНІ ЗНАННЯ</span><h2>Архів лору коміксів</h2></div><select value={filter} onChange={e=>setFilter(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
      {archive.map(q=><article className="chronicles-fact" key={q.id}><div><span>{q.category} · IMAGE STATE {q.assetState}</span><h3>{q.prompt}</h3>{completed.includes(q.id)?<><p>{q.explanation}</p><small>ВІДПОВІДЬ: {q.options[q.answer]}</small></>:<p>Факт ще не відкрито. Дай правильну відповідь у випробуванні, щоб додати його до архіву.</p>}</div><span className={completed.includes(q.id)?'fact-unlocked':'fact-locked'}>{completed.includes(q.id)?'ВІДКРИТО':'ЗАКРИТО'}</span><a href={q.source} target="_blank" rel="noreferrer">ДЖЕРЕЛО ↗</a></article>)}
    </section>}
    <div className="chronicles-note"><b>Про достовірність:</b> ця тестова добірка спирається на офіційний комікс Valve «Ascension Day». Репліки персонажів подані як їхні слова, а не як безумовно підтверджена історична істина.</div>
  </div>
}
