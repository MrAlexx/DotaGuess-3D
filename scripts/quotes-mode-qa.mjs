import { chromium } from 'playwright-core'
import heroes from '../src/data/heroes.json' with { type: 'json' }
import voices from '../src/data/hero-voices.json' with { type: 'json' }
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const errors=[];const results=[]
try{
 const page=await browser.newPage({viewport:{width:1600,height:1000}})
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:5174/quotes',{waitUntil:'networkidle'})
 await page.evaluate(()=>localStorage.removeItem('dotaguess.quotes.v1'));await page.reload({waitUntil:'networkidle'})
 const src=await page.locator('audio').getAttribute('src')
 const path=src.split('/').slice(-3).join('/')
 const answer=voices.find(v=>v.clips.some(c=>src.endsWith(c.file)))
 const answerHero=heroes.find(h=>h.id===answer.id)
 const audioMeta=await page.evaluate(async()=>{const a=document.querySelector('audio');a.preload='metadata';a.load();await new Promise(resolve=>{a.addEventListener('loadedmetadata',resolve,{once:true});setTimeout(resolve,8000)});return {duration:a.duration,readyState:a.readyState}})
 results.push({url:new URL(page.url()).pathname,voiceHeroes:voices.length,answer:answerHero.name,audioMeta})
 const wrongHeroes=heroes.filter(h=>h.id!==answer.id).slice(0,6)
 for(const wrong of wrongHeroes){
   await page.locator('#quote-hero-search').fill(wrong.name)
   await page.locator('.quote-suggestions button').first().click()
   await page.locator('.quote-lock-button').click()
   await page.waitForTimeout(150)
 }
 const finished=await page.locator('.quote-reveal').isVisible()
 const nextEnabled=await page.locator('.quotes-tabs button').nth(1).isEnabled()
 await page.screenshot({path:'artifacts/quotes-mode-finished.png',fullPage:true})
 results.push({finished,nextEnabled,attempts:await page.locator('.quote-attempts small').innerText()})
 if(!finished||!nextEnabled||audioMeta.readyState<1||voices.length!==127||errors.length)process.exitCode=1
 console.log(JSON.stringify({results,errors},null,2))
}finally{await browser.close()}
