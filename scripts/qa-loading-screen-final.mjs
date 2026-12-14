import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import heroes from '../src/data/heroes.json' with { type: 'json' }
import pool from '../src/data/loading-screen-pool.json' with { type: 'json' }
const baseURL=process.env.DOTAGUESS_URL??'http://127.0.0.1:5174/'
const out=resolve('artifacts');await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
function hash(v){let h=2166136261;for(const c of v)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function loadTarget(day){
 let seed=hash(day+'|dotaguess-loading-screen-pool-refresh-2026-12-13-v3')
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const byHero=new Map();for(const e of pool)byHero.set(e.heroId,[...(byHero.get(e.heroId)??[]),e])
 const ids=[...byHero.keys()]
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 const id=ids[0],opts=byHero.get(id)
 return {hero:heroes.find(h=>h.id===id),art:opts[Math.floor(random()*opts.length)]}
}
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(baseURL+'loading-screen',{waitUntil:'networkidle'})
 const day=await page.evaluate(()=>new Date().toISOString().slice(0,10))
 const target=loadTarget(day)
 const img=page.locator('.loading-screen-art-frame img');await img.waitFor();await img.evaluate(e=>e.decode())
 const initial=await img.evaluate(e=>({path:new URL(e.src).pathname,width:e.naturalWidth,transform:getComputedStyle(e).transform}))
 if(initial.path!==target.art.image)throw Error('Daily loading artwork mismatch')
 if(initial.width<700)throw Error('Crop resolution too low')
 if(!initial.transform.includes('3.4'))throw Error('Initial crop is not zoomed')
 if(await page.locator('.loading-screen-game').getByText(/РїС–РґРєР°Р·РєР°/i).count())throw Error('Unexpected textual hint')
 const wrong=heroes.filter(h=>h.id!==target.hero.id).slice(0,10)
 const input=page.locator('#loading-screen-hero-search')
 for(let i=0;i<9;i++){
  await input.fill(wrong[i].name);await page.getByRole('option').first().click()
 }
 if(!(await input.isVisible()))throw Error('Round ended after nine incorrect guesses')
 if(!(await page.locator('.loading-screen-attempts').isVisible()))throw Error('Attempt counter missing')
 await input.fill(target.hero.name);await page.getByRole('option').first().click()
 const full=page.locator('.loading-screen-full-art')
 await full.waitFor();await full.evaluate(e=>e.decode())
 const reveal=await full.evaluate(e=>({path:new URL(e.src).pathname,width:e.naturalWidth,height:e.naturalHeight,visible:!!(e.offsetWidth||e.offsetHeight)}))
 if(reveal.path!==target.art.fullImage||reveal.width<1000||!reveal.visible)throw Error('Full original loading artwork not revealed')
 const portal=await page.locator('.unified-victory-overlay').evaluate(e=>({inBody:e.parentElement===document.body,z:getComputedStyle(e).zIndex}))
 if(!portal.inBody)throw Error('Loading win overlay not portaled to body')
 await page.screenshot({path:resolve(out,'loading-screen-final-reveal.png'),fullPage:true})
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true})
 mobile.on('pageerror',e=>errors.push(e.message));await mobile.goto(baseURL+'loading-screen',{waitUntil:'networkidle'})
 const dims=await mobile.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}))
 if(dims.width!==dims.scroll)throw Error('Mobile overflow '+JSON.stringify(dims))
 if(errors.length)throw Error(errors.join('; '))
 console.log(JSON.stringify({status:'PASS',pool:pool.length,heroes:new Set(pool.map(x=>x.heroId)).size,wrongGuessesBeforeCorrect:9,unlimitedAttempts:'PASS',fullOriginalImage:reveal,portal,noHints:'PASS',mobile:dims,pageErrors:errors.length},null,2))
}finally{await browser.close()}


