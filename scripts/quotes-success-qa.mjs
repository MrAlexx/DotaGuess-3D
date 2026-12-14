import { chromium } from 'playwright-core'
import heroes from '../src/data/heroes.json' with { type: 'json' }
import voices from '../src/data/hero-voices.json' with { type: 'json' }
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:5174/quotes',{waitUntil:'networkidle'})
 await page.evaluate(()=>localStorage.removeItem('dotaguess.quotes.v1'));await page.reload({waitUntil:'networkidle'})
 const src=await page.locator('audio').getAttribute('src')
 const voice=voices.find(v=>v.clips.some(c=>src.endsWith(c.file)))
 const answer=heroes.find(h=>h.id===voice.id)
 await page.locator('#quote-hero-search').fill(answer.name)
 await page.locator('.quote-suggestions button').first().click()
 await page.locator('.quote-lock-button').click()
 const won=await page.locator('.quote-reveal').isVisible()
 const answerName=await page.locator('.quote-reveal b').innerText()
 await page.reload({waitUntil:'networkidle'})
 const persisted=await page.locator('.quote-reveal').isVisible()
 const roundTwo=await page.locator('.quotes-tabs button').nth(1).isEnabled()
 console.log(JSON.stringify({answer:answer.name,won,answerName,persisted,roundTwo,errors},null,2))
 if(!won||answerName!==answer.name||!persisted||!roundTwo||errors.length)process.exitCode=1
}finally{await browser.close()}
