import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
await mkdir('artifacts',{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const errors=[]
try{
 const desktop=await browser.newPage({viewport:{width:1440,height:1000}})
 desktop.on('pageerror',e=>errors.push(e.message))
 desktop.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await desktop.goto('http://127.0.0.1:5174/',{waitUntil:'networkidle'})
 await desktop.screenshot({path:resolve('artifacts/immersive-desktop.png'),fullPage:true})
 const desktopState=await desktop.evaluate(()=>({title:document.querySelector('h1')?.innerText,icons:document.querySelectorAll('.dota-glyph').length,viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth}))
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1})
 mobile.on('pageerror',e=>errors.push(e.message))
 mobile.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await mobile.goto('http://127.0.0.1:5174/',{waitUntil:'networkidle'})
 await mobile.screenshot({path:resolve('artifacts/immersive-mobile.png'),fullPage:true})
 const mobileState=await mobile.evaluate(()=>({viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth,icons:document.querySelectorAll('.dota-glyph').length}))
 console.log(JSON.stringify({desktop:desktopState,mobile:mobileState,errors},null,2))
 if(desktopState.page>desktopState.viewport||mobileState.page>mobileState.viewport||errors.length)process.exitCode=1
}finally{await browser.close()}
