import { chromium } from 'playwright-core'
import heroes from '../src/data/heroes.json' with { type: 'json' }
import catalog from '../src/data/hero-abilities.json' with { type: 'json' }
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:5174/',{waitUntil:'networkidle'})
 await page.getByRole('button',{name:/Здібності/}).first().click()
 await page.waitForURL('**/abilities')
 await page.evaluate(()=>localStorage.removeItem('dotaguess.abilities.v1'));await page.reload({waitUntil:'networkidle'})
 const src=await page.locator('.ability-icon-frame img').getAttribute('src')
 const entry=catalog.find(row=>row.abilities.some(a=>a.icon===src))
 const target=heroes.find(h=>h.id===entry.heroId)
 await page.locator('#ability-hero-search').fill(target.name)
 await page.locator('.ability-suggestions button').first().click()
 await page.locator('.ability-submit').click()
 const reveal=await page.locator('.ability-reveal').isVisible()
 const name=await page.locator('.ability-reveal b').innerText()
 await page.reload({waitUntil:'networkidle'})
 const persisted=await page.locator('.ability-reveal').isVisible()
 const route=await page.evaluate(()=>location.pathname)
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true})
 await mobile.goto('http://127.0.0.1:5174/abilities',{waitUntil:'networkidle'})
 const mobileWidth=await mobile.evaluate(()=>document.documentElement.scrollWidth)
 console.log(JSON.stringify({route,target:target.name,reveal,name,persisted,mobileWidth,errors},null,2))
 if(route!=='/abilities'||!reveal||name!==target.name||!persisted||mobileWidth>390||errors.length)process.exitCode=1
}finally{await browser.close()}
