import { chromium } from 'playwright-core'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:5174/',{waitUntil:'networkidle'})
 const results={}
 const modes=[
  {name:'classic',nav:'Класика',input:'#hero-search',list:'#hero-suggestions'},
  {name:'quotes',nav:'Цитати',input:'#quote-hero-search',list:'#quote-hero-suggestions'},
  {name:'abilities',nav:'Здібності',input:'#ability-hero-search',list:'#ability-hero-suggestions'}
 ]
 for(const mode of modes){
  await page.locator('.site-nav-item').filter({hasText:mode.nav}).click()
  await page.locator(mode.input).waitFor()
  await page.locator(mode.input).fill('a')
  await page.locator(mode.list).waitFor()
  const names=await page.locator(mode.list+' [role="option"]').evaluateAll(nodes=>nodes.map(n=>n.innerText.trim().split('\n')[0]))
  await page.locator(mode.input).press('ArrowDown')
  await page.locator(mode.input).press('Enter')
  const value=await page.locator(mode.input).inputValue()
  const selected=value===names[1] // ArrowDown moves from first active result to second
  results[mode.name]={firstResults:names.slice(0,5),keyboardSelected:value,selectedSecond:selected}
 }
 console.log(JSON.stringify({results,errors},null,2))
 if(Object.values(results).some(x=>!x.selectedSecond)||new Set(Object.values(results).map(x=>JSON.stringify(x.firstResults))).size!==1||errors.length)process.exitCode=1
}finally{await browser.close()}
