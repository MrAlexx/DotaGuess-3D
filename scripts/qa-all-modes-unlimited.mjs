import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import heroes from '../src/data/heroes.json' with {type:'json'}
import voices from '../src/data/hero-voices.json' with {type:'json'}
import abilities from '../src/data/hero-abilities.json' with {type:'json'}
function hash(v){let h=2166136261;for(const c of v)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function lcg(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function targets(day){
 const classic=heroes[hash('dotaguess-classic-v4:2026-12-13:'+day)%heroes.length]
 const av=heroes.filter(h=>voices.some(v=>v.id===h.id));let r=lcg(hash(day+'|dotaguess-voices-reset-2026-12-13'));let vp=[...av];const q=vp.splice(Math.floor(r()*vp.length),1)[0]
 const ap=[...abilities];r=lcg(hash(day+'|dotaguess-abilities-reset-2026-12-13'));const ae=ap.splice(Math.floor(r()*ap.length),1)[0];const ability=heroes.find(h=>h.id===ae.heroId)
 return {classic,quote:q,ability}
}
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>errors.push(e.message))
 const day=await page.evaluate(()=>new Date().toISOString().slice(0,10));const t=targets(day)
 async function wrongThenCorrect(url,inputId,answer,modalSelector){
  await page.goto('http://127.0.0.1:5174'+url,{waitUntil:'networkidle'})
  const input=page.locator(inputId);const wrong=heroes.filter(h=>h.id!==answer.id).slice(0,9)
  for(const h of wrong){await input.fill(h.name);await page.getByRole('option').first().click()}
  if(!await input.isVisible())throw Error(url+' stopped after 9 wrong answers')
  await input.fill(answer.name);await page.getByRole('option').first().click()
  if(modalSelector){const modal=page.locator(modalSelector);await modal.waitFor();const info=await modal.evaluate(e=>({portal:e.parentElement===document.body,z:getComputedStyle(e).zIndex}));if(!info.portal)throw Error(url+' victory overlay is not portaled');return info}
  if(!await page.locator('.ability-reveal').isVisible())throw Error('Ability answer reveal missing')
  return {inlineReveal:true}
 }
 const classic=await wrongThenCorrect('/classic','#hero-search',t.classic,'.level-overlay')
 await page.screenshot({path:resolve('artifacts','classic-win-modal-final.png'),fullPage:true})
 const quote=await wrongThenCorrect('/quotes','#quote-hero-search',t.quote,'.unified-victory-overlay')
 const ability=await wrongThenCorrect('/abilities','#ability-hero-search',t.ability,'.unified-victory-overlay')
 if(errors.length)throw Error(errors.join('; '))
 console.log(JSON.stringify({status:'PASS',unlimitedAttemptsAfterNineWrong:'classic/quotes/abilities PASS',classicOverlay:classic,quotesOverlay:quote,abilityReveal:ability,pageErrors:errors.length},null,2))
}finally{await browser.close()}

