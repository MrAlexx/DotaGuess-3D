import { chromium } from 'playwright-core'
import heroes from '../src/data/heroes.json' with {type:'json'}
const hash=v=>{let h=2166136261;for(const c of v)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
const day=new Date().toISOString().slice(0,10)
const target=heroes[hash('dotaguess-classic-v4:2026-12-13:'+day)%heroes.length]
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:5174/classic',{waitUntil:'networkidle'})
 await page.locator('#hero-search').fill(target.name)
 await page.getByRole('option').first().click()
 await page.locator('.unified-victory-overlay').waitFor()
 await page.waitForTimeout(25000)
 const state=await page.locator('.hero-model-stage').evaluate(e=>({status:!!e.querySelector('.hero-model-status'),fallback:!!e.querySelector('.hero-model-fallback'),canvas:!!e.querySelector('canvas'),width:e.querySelector('canvas')?.width,height:e.querySelector('canvas')?.height}))
 await page.screenshot({path:'artifacts/model-load-check.png'})
 console.log(JSON.stringify({target:target.name,...state,errors},null,2))
}finally{await browser.close()}
