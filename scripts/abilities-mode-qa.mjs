import { chromium } from 'playwright-core'
import heroes from '../src/data/heroes.json' with { type: 'json' }
import catalog from '../src/data/hero-abilities.json' with { type: 'json' }
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1600,height:1000}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:5174/abilities',{waitUntil:'networkidle'})
 await page.evaluate(()=>localStorage.removeItem('dotaguess.abilities.v1'));await page.reload({waitUntil:'networkidle'})
 const clue=page.locator('.ability-icon-frame img')
 await clue.waitFor({state:'visible'})
 const clueSrc=await clue.getAttribute('src')
 const imgState=await clue.evaluate(img=>({loaded:img.complete&&img.naturalWidth>0,width:img.naturalWidth}))
 const targetEntry=catalog.find(entry=>entry.abilities.some(a=>a.icon===clueSrc))
 const targetHero=heroes.find(hero=>hero.id===targetEntry.heroId)
 const wrongHeroes=heroes.filter(hero=>hero.id!==targetHero.id).slice(0,6)
 const hintChecks=[]
 for(let i=0;i<6;i++){
   const hero=wrongHeroes[i]
   await page.locator('#ability-hero-search').fill(hero.name)
   await page.locator('.ability-suggestions button').first().click()
   await page.locator('.ability-submit').click()
   await page.waitForTimeout(80)
   if(i===1)hintChecks.push({after2:await page.locator('.ability-clue-copy b').innerText()})
   if(i===3)hintChecks.push({after4:await page.locator('.ability-hint-card p').count()})
   if(i===4)hintChecks.push({after5:await page.locator('.ability-hero-hint').count()})
 }
 const reveal=await page.locator('.ability-reveal').isVisible()
 const answer=await page.locator('.ability-reveal b').innerText()
 const nextEnabled=await page.locator('.ability-tabs button').nth(1).isEnabled()
 await page.screenshot({path:'artifacts/abilities-mode-desktop.png',fullPage:true})
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true})
 await mobile.goto('http://127.0.0.1:5174/abilities',{waitUntil:'networkidle'})
 const mobileState=await mobile.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}))
 await mobile.screenshot({path:'artifacts/abilities-mode-mobile.png',fullPage:true})
 console.log(JSON.stringify({target:targetHero.name,clueSrc,imgState,hintChecks,reveal,answer,nextEnabled,mobileState,errors},null,2))
 if(!imgState.loaded||!reveal||answer!==targetHero.name||!nextEnabled||mobileState.width>mobileState.viewport||errors.length||hintChecks[1].after4!==1||hintChecks[2].after5!==1)process.exitCode=1
}finally{await browser.close()}
