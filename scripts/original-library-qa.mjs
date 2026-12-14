import { chromium } from 'playwright-core'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const results=[]; const errors=[]
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:5174/models',{waitUntil:'domcontentloaded'})
 for (const name of ['Anti-Mage','Juggernaut','Axe']) {
   await page.locator('.model-gallery-hero-row').filter({hasText:name}).first().click()
   await page.waitForTimeout(name==='Axe'?1000:9000)
   results.push(await page.evaluate(()=>({title:document.querySelector('.model-gallery-current h2')?.textContent,loading:!!document.querySelector('.hero-model-status'),fallback:!!document.querySelector('.hero-model-fallback'),canvas:!!document.querySelector('.hero-model-stage canvas')})))
 }
 console.log(JSON.stringify({results,errors},null,2))
 if(results[0].loading||results[0].fallback||!results[0].canvas||results[1].loading||results[1].fallback||!results[1].canvas||!results[2].fallback||errors.length)process.exitCode=1
} finally {await browser.close()}
