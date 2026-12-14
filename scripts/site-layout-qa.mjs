import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
await mkdir('artifacts',{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const errors=[]
try {
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:5174/',{waitUntil:'networkidle'})
 await page.screenshot({path:'artifacts/site-home.png',fullPage:true})
 const home=await page.evaluate(()=>({title:document.querySelector('h1')?.innerText,sidebar:getComputedStyle(document.querySelector('.site-sidebar')).position,layout:getComputedStyle(document.querySelector('.site-layout')).display,css:getComputedStyle(document.querySelector('.site-sidebar')).backgroundColor}))
 await page.getByRole('button',{name:/Класика/}).first().click()
 await page.waitForTimeout(500)
 const classic=await page.evaluate(()=>({url:location.pathname,classic:!!document.querySelector('.game-shell, .app-shell, main'),body:document.body.innerText.slice(0,180)}))
 await page.getByRole('button',{name:/Галерея 3D/}).click()
 await page.waitForTimeout(500)
 const gallery=await page.evaluate(()=>({url:location.pathname,gallery:!!document.querySelector('.model-gallery-shell')}))
 await page.screenshot({path:'artifacts/site-gallery.png',fullPage:true})
 console.log(JSON.stringify({home,classic,gallery,errors},null,2))
 if(home.layout!=='grid'||!gallery.gallery||errors.length)process.exitCode=1
} finally {await browser.close()}
