import { RECOVERED_SCENE_SETTINGS } from './data/scene-settings.js';
export function mountWarTableEffects(host) {
  if(!host||host.dataset.effectsRuntimeReady)return;host.dataset.effectsRuntimeReady='1';
  const key='wt-effects-editor-v2';
  const targets=[['Егіда','#wt-layer-aegis'],['Статуї','#wt-layer-mid'],['Небо / фон','#wt-layer-sky'],['Тепло Егіди','.wt-aegis-warmth'],['Бокові скелі','#wt-cave-frame'],['Назва сцени','#wt-title-mark'],['Підлога та перила','#wt-stone-terrace'],['Жаровні — контейнер','#wt-braziers'],['Жаровня ліва','.wt-brazier-left'],['Жаровня права','.wt-brazier-right'],['Стіл','#wt-layer-table'],['Усі картки','#wt-cards-arc'],...[...host.querySelectorAll('.wt-card-item')].map((e,i)=>['Картка '+(i+1),'.wt-card-item:nth-child('+(i+1)+')'])];
  const types=[['glow','М’яке світіння'],['pulse','Пульсуюча аура'],['sparks','Іскри'],['embers','Жаринки'],['motes','Магічні частинки'],['fireflies','Світлячки'],['smoke','Дим / туман'],['rain','Падаючі частинки'],['flame','Полум’я']];
  const defaults={type:'glow',color:'#ffbd62',intensity:1,speed:1,radius:100,count:24,opacity:.8,enabled:true,offsetX:0,offsetY:0,areaW:100,areaH:100};
  let effects = RECOVERED_SCENE_SETTINGS.effectsV2 || [];
  try {
    const v2 = JSON.parse(localStorage.getItem(key) || 'null');
    const v1 = JSON.parse(localStorage.getItem('wt-effects-editor-v1') || 'null');
    if (Array.isArray(v2) && v2.length) effects = v2;
    else if (Array.isArray(v1) && v1.length) effects = v1;
  } catch { /* Keep the approved recovered effect set. */ }
  effects = effects.map(e => ({ ...defaults, ...e, type: types.some(t => t[0] === e.type) ? e.type : ({ flicker: 'embers', shimmer: 'motes', breathe: 'pulse', fire: 'flame' }[e.type] || 'glow') }));
  const activeEffects=effects.filter(e=>e.enabled);
  const targetElements=new Map(targets.map(([name,selector])=>[name,host.querySelector(selector)]));
  const canvas=document.createElement('canvas');canvas.className='wt-effects-canvas';canvas.setAttribute('aria-hidden','true');host.append(canvas);
  const ctx=canvas.getContext('2d');let w=1,h=1,dpr=1,last=0;
  function resize(){const r=host.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.max(1,Math.floor(w*dpr));canvas.height=Math.max(1,Math.floor(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0)}
  resize();addEventListener('resize',resize);
  const rgbOf=c=>{const m=/^#([0-9a-f]{6})$/i.exec(c||'');return m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:[255,189,98]};
  const rand=(a,b)=>a+Math.random()*(b-a);
  function bounds(e,cache){const el=targetElements.get(e.target);if(!el)return null;let base=cache.get(e.target);if(!base){const a=host.getBoundingClientRect(),b=el.getBoundingClientRect();base={x:b.left-a.left,y:b.top-a.top,w:b.width,h:b.height};cache.set(e.target,base)}const aw=Math.max(8,base.w*(Number(e.areaW)||100)/100),ah=Math.max(8,base.h*(Number(e.areaH)||100)/100),cx=base.x+base.w/2+base.w*(Number(e.offsetX)||0)/100,cy=base.y+base.h/2+base.h*(Number(e.offsetY)||0)/100;return{x:cx-aw/2,y:cy-ah/2,w:aw,h:ah,cx,cy}}
  function particle(e,b){return{x:rand(b.x,b.x+b.w),y:e.type==='flame'?rand(b.y+b.h*.45,b.y+b.h):rand(b.y,b.y+b.h),life:rand(.35,1),size:rand(2,Math.max(3,e.radius/18)),vx:rand(-.35,.35),vy:e.type==='rain'?rand(1,3):rand(-.45,.45),phase:rand(0,6.28)}}
  const pools=new Map();
  function drawFlame(p,e,b,now,fade){const flicker=.72+.28*Math.sin(now*.012*e.speed+p.phase),height=p.size*(3.5+e.intensity*1.7)*flicker,width=p.size*(.85+.2*Math.sin(now*.009+p.phase));const grad=ctx.createLinearGradient(p.x,p.y+height,p.x,p.y-height);grad.addColorStop(0,'rgba(255,45,5,0)');grad.addColorStop(.28,'rgba(255,75,8,'+(.9*fade)+')');grad.addColorStop(.68,'rgba(255,174,35,'+(.82*fade)+')');grad.addColorStop(1,'rgba(255,244,170,0)');ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(p.x,p.y+height*.45);ctx.bezierCurveTo(p.x-width*1.7,p.y-height*.15,p.x+width*.9,p.y-height*.48,p.x+Math.sin(now*.01+p.phase)*width*.35,p.y-height);ctx.bezierCurveTo(p.x+width*1.5,p.y-height*.35,p.x+width*1.2,p.y+height*.15,p.x,p.y+height*.45);ctx.fill()}
  let animationFrameId=0;
  function draw(now){if(document.hidden){animationFrameId=requestAnimationFrame(draw);return}if(now-last<1000/30){animationFrameId=requestAnimationFrame(draw);return}const dt=Math.min(.04,(now-last)/1000||.016);last=now;ctx.clearRect(0,0,w,h);const boundsCache=new Map();
    activeEffects.forEach(e=>{const b=bounds(e,boundsCache);if(!b||!b.w||!b.h)return;const [r,g,bl]=rgbOf(e.color),rgb=a=>'rgba('+r+','+g+','+bl+','+a+')',power=Math.max(0,Math.min(3,Number(e.intensity)||0)),speed=Math.max(.1,Math.min(5,Number(e.speed)||1)),radius=Math.max(1,Math.min(300,Number(e.radius)||1)),alpha=Math.max(0,Math.min(1,Number(e.opacity)||0));
      if(e.type==='glow'||e.type==='pulse'){const wave=e.type==='pulse'?.58+.42*Math.sin(now*.001*speed*2.2):1,rad=Math.max(b.w,b.h)*.55+radius,gr=ctx.createRadialGradient(b.cx,b.cy,Math.min(b.w,b.h)*.08,b.cx,b.cy,rad);gr.addColorStop(0,rgb(alpha*power*.28*wave));gr.addColorStop(.55,rgb(alpha*power*.12*wave));gr.addColorStop(1,rgb(0));ctx.globalCompositeOperation='screen';ctx.fillStyle=gr;ctx.fillRect(b.x-radius,b.y-radius,b.w+radius*2,b.h+radius*2);ctx.globalCompositeOperation='source-over';return}
      const count=Math.max(1,Math.min(180,Math.round(Number(e.count)||24)));let arr=pools.get(e.id);if(!arr||arr.length!==count){arr=Array.from({length:count},()=>particle(e,b));pools.set(e.id,arr)}
      ctx.save();ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();
      if(e.type==='flame'){const glow=ctx.createRadialGradient(b.cx,b.y+b.h*.88,1,b.cx,b.y+b.h*.72,b.w*.65);glow.addColorStop(0,'rgba(255,82,8,'+(.24*alpha*power)+')');glow.addColorStop(1,'rgba(255,60,0,0)');ctx.fillStyle=glow;ctx.fillRect(b.x,b.y,b.w,b.h)}
      arr.forEach(p=>{p.life-=dt*(.12+speed*.24);p.x+=p.vx*speed*35*dt;p.y+=p.vy*speed*35*dt;
        if(['sparks','embers','motes','fireflies','flame'].includes(e.type))p.y-=dt*speed*(e.type==='sparks'?42:e.type==='embers'?24:e.type==='flame'?rand(25,58):12);
        if(e.type==='rain')p.y+=dt*speed*100;if(e.type==='smoke'){p.y-=dt*speed*18;p.x+=Math.sin(now*.001+p.phase)*dt*12;p.size+=dt*speed*2}
        if(p.life<=0||p.y<b.y-12||p.y>b.y+b.h+12||p.x<b.x-12||p.x>b.x+b.w+12)Object.assign(p,particle(e,b));
        const fade=Math.min(1,p.life*2)*alpha*power;ctx.globalAlpha=Math.max(0,Math.min(1,fade));
        if(e.type==='flame')drawFlame(p,e,b,now,fade);
        else if(e.type==='smoke'){const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size*5);gr.addColorStop(0,'rgba(190,198,205,'+(.22*fade)+')');gr.addColorStop(1,'rgba(190,198,205,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y,p.size*5,0,Math.PI*2);ctx.fill()}
        else if(e.type==='rain'){ctx.strokeStyle=rgb(.75);ctx.lineWidth=Math.max(1,p.size*.5);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-2,p.y+9);ctx.stroke()}
        else{ctx.fillStyle=rgb(.9);ctx.shadowColor=e.color;ctx.shadowBlur=e.type==='fireflies'?radius*.22:radius*.08;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(e.type==='fireflies'?1.35:1),0,Math.PI*2);ctx.fill()}
      });ctx.restore();ctx.globalAlpha=1;ctx.shadowBlur=0;
    });animationFrameId=requestAnimationFrame(draw)}
  animationFrameId=requestAnimationFrame(draw);
  return () => { cancelAnimationFrame(animationFrameId); removeEventListener('resize',resize); canvas.remove(); };
}