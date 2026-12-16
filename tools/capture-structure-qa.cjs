const {chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1});
 p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
 p.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await p.goto('http://127.0.0.1:5175/dota-map-preview.html?structureqa='+Date.now(),{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__mapRoot&&window.__mapCamera&&window.__mapControls,{timeout:120000});
 await p.waitForTimeout(1500);
 const targets=[
  ['radiant-base',[-136,8,-150]],
  ['dire-base',[127,8,140]],
  ['radiant-mid-tower',[-123,8,-145]],
  ['dire-mid-tower',[112,8,134]],
  ['river-center',[0,4,0]]
 ];
 for(const [name,t] of targets){
  await p.evaluate((t)=>{
   const c=window.__mapCamera,ctl=window.__mapControls;
   ctl.target.set(t[0],t[1],t[2]);
   c.position.set(t[0]+48,t[1]+42,t[2]+58);
   c.up.set(0,1,0);c.lookAt(ctl.target);c.updateProjectionMatrix();ctl.update();
  },t);
  await p.waitForTimeout(600);
  await p.screenshot({path:'D:/DotaGuess-Workspace/map-research/transformfix-'+name+'.png'});
 }
 console.log('INFO',await p.locator('#info').innerText());
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
