import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import heroData from '../src/data/heroes.json' with { type: 'json' }

const baseURL = process.env.DOTAGUESS_URL ?? 'http://127.0.0.1:5173/'
const output = resolve('artifacts')
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] })
const errors = []
function hashSeed(value) { let hash=2166136261; for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619)} return hash>>>0 }
function dailyAnswers(dateKey) { const first=heroData[hashSeed('dotaguess-classic-v4:2026-12-13:'+dateKey)%heroData.length]; const rest=heroData.filter(hero=>hero.id!==first.id).sort((a,b)=>hashSeed('dotaguess-classic-v4b:2026-12-13:'+dateKey+':'+a.id)-hashSeed('dotaguess-classic-v4b:2026-12-13:'+dateKey+':'+b.id)).slice(0,2); return [first,...rest] }
try {
  const desktop=await browser.newPage({viewport:{width:1440,height:900}})
  desktop.on('pageerror',error=>errors.push(error.message))
  await desktop.goto(baseURL,{waitUntil:'networkidle'})
  await desktop.screenshot({path:resolve(output,'desktop.png'),fullPage:true})
  await desktop.getByRole('button',{name:'КЛАСИКА',exact:true}).click()
  if(!(await desktop.getByRole('heading',{name:'Впізнай героїв.'}).isVisible())) throw new Error('Desktop heading is missing')
  if(!(await desktop.getByText('3 ГЕРОЇ ДЛЯ ВГАДУВАННЯ').isVisible())) throw new Error('Three daily heroes label is missing')
  const today=await desktop.evaluate(()=>new Date().toISOString().slice(0,10))
  const answers=dailyAnswers(today)
  if(new Set(answers.map(hero=>hero.id)).size!==3) throw new Error('Daily answers are not unique')
  if(!(await desktop.getByRole('tab',{name:'Другий герой'}).isDisabled())) throw new Error('Next level must stay locked before level one is solved')
  for(let round=0;round<3;round++){
    if(round>0) {
      await desktop.getByRole('button',{name:new RegExp('Далі — раунд '+(round+1))}).click()
      if(!(await desktop.getByRole('heading',{name:round===1?'Другий герой':'Третій герой'}).isVisible())) throw new Error('Next level transition failed')
    }
    const answer=answers[round]
    const wrong=heroData.filter(hero=>hero.id!==answer.id).slice(round*2,round*2+2)
    const search=desktop.getByRole('searchbox',{name:'Обери героя Dota 2'})
    for(const guess of wrong){
      await search.fill(guess.localized_name??guess.name)
      await desktop.getByRole('option',{name:new RegExp(guess.localized_name??guess.name)}).click()
    }
    if(!(await desktop.getByText('Відкриті підказки').isVisible())) throw new Error('Progressive hint did not unlock after two misses')
    await search.fill(answer.localized_name??answer.name)
    await desktop.getByRole('option',{name:new RegExp(answer.localized_name??answer.name)}).click()
    if(!(await desktop.getByRole('dialog').getByRole('heading',{name:'Перемога!'}).isVisible())) throw new Error('Victory loading state did not appear')
    await desktop.getByRole('dialog').getByRole('heading',{name:'Вітаємо!'}).waitFor({state:'visible',timeout:30000})
    if(round===0) {
      await desktop.locator('.hero-model-stage').waitFor()
      await desktop.waitForTimeout(15000)
      await desktop.screenshot({path:resolve(output,'level-complete.png')})
      const modelState=await desktop.locator('.hero-model-stage').evaluate(el=>({canvas:!!el.querySelector('canvas'),loading:!!el.querySelector('.hero-model-status'),fallback:!!el.querySelector('.hero-model-fallback')}))
      if(modelState.loading) throw new Error('3D model is still loading after 15 seconds')
      if(!modelState.canvas) throw new Error('3D canvas is missing')
      console.log('3D_MODEL_STATE '+JSON.stringify(modelState))
    }
    if(!(await desktop.getByRole('button',{name:round<2?new RegExp('Далі — раунд '+(round+2)):'Завершити щоденний квіз'}).isVisible())) throw new Error('Level continuation button is missing')
  }
  await desktop.getByRole('button',{name:'Завершити щоденний квіз'}).click()
  if(!(await desktop.getByText('Усі три герої знайдені!').isVisible())) throw new Error('Three-round daily completion missing')
  await desktop.screenshot({path:resolve(output,'desktop-after-win.png'),fullPage:true})
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1})
  mobile.on('pageerror',error=>errors.push(error.message))
  await mobile.goto(baseURL,{waitUntil:'networkidle'})
  const dimensions=await mobile.evaluate(()=>({viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth}))
  await mobile.screenshot({path:resolve(output,'mobile.png'),fullPage:true})
  if(dimensions.page>dimensions.viewport) throw new Error('Mobile horizontal overflow: '+JSON.stringify(dimensions))
  if(errors.length) throw new Error('Browser errors: '+errors.join('; '))
  console.log(JSON.stringify({status:'PASS',heroCount:heroData.length,dailyPuzzles:3,progressiveHints:'PASS',allRoundsCompletion:'PASS',mobile:dimensions,pageErrors:errors.length},null,2))
} finally { await browser.close() }
