import { RECOVERED_SCENE_SETTINGS } from './data/scene-settings.js';

export function mountSceneEditor(host) { host.dataset.editorReady='1';
  const $=s=>host.querySelector(s);
  const objects=[
    ['Небо / фон','#wt-layer-sky'],['Статуї','#wt-layer-mid'],['Егіда','#wt-layer-aegis'],
    ['Тепло Егіди','.wt-aegis-warmth'],['Бокові скелі','#wt-cave-frame'],['Назва сцени','#wt-title-mark'],
    ['Підлога та перила','#wt-stone-terrace'],['Жаровні — контейнер','#wt-braziers'],
    ['Жаровня ліва','.wt-brazier-left'],['Жаровня права','.wt-brazier-right'],
    ['Стіл','#wt-layer-table'],['Картки — вся група','#wt-cards-arc'],
    ...Array.from(host.querySelectorAll('.wt-card-item')).map((el,i)=>['Картка '+(i+1),'.wt-card-item:nth-child('+(i+1)+')'])
  ];
  const toggle=document.createElement('button'); toggle.id='wt-editor-toggle'; toggle.type='button'; toggle.textContent='⚙ РЕДАКТОР СЦЕНИ';
  const panel=document.createElement('aside'); panel.id='wt-editor-panel'; panel.hidden=true; panel.innerHTML=`
    <h2>Редактор сцени</h2><div class="wt-ed-sub">Зміни застосовуються одразу. Клікни об'єкт у сцені або вибери зі списку.</div>
    <div class="wt-ed-section"><label>Об'єкт сцени</label><select id="wt-ed-object"></select>
    <div class="wt-ed-grid"><div><label>Зміщення X <span class="wt-ed-value" id="vx">0 px</span></label><input id="ex" type="range" min="-600" max="600" value="0"></div><div><label>Зміщення Y <span class="wt-ed-value" id="vy">0 px</span></label><input id="ey" type="range" min="-500" max="500" value="0"></div></div>
    <label>Масштаб <span class="wt-ed-value" id="vs">1.00×</span></label><input id="es" type="range" min=".25" max="2.5" step=".01" value="1">
    <label>Обертання <span class="wt-ed-value" id="vr">0°</span></label><input id="er" type="range" min="-180" max="180" value="0">
    <label>Порядок шару (Z-index) <span class="wt-ed-value" id="vz">авто</span></label><input id="ez" type="range" min="0" max="100" value="0">
    <div class="wt-ed-grid"><div><label>Розмиття <span class="wt-ed-value" id="vblur">0 px</span></label><input id="eblur" type="range" min="0" max="20" step=".1" value="0"></div><div><label>Контраст <span class="wt-ed-value" id="vc">100%</span></label><input id="ec" type="range" min="0" max="2" step=".01" value="1"></div></div>
    <div class="wt-ed-grid"><div><label>Прозорість <span class="wt-ed-value" id="vo">100%</span></label><input id="eo" type="range" min="0" max="1" step=".01" value="1"></div><div><label>Яскравість <span class="wt-ed-value" id="vb">100%</span></label><input id="eb" type="range" min="0" max="2" step=".01" value="1"></div></div>
    <label class="wt-ed-check"><input id="ev" type="checkbox" checked> Об'єкт видимий</label>
    <div class="wt-ed-actions"><button id="wt-ed-reset-object">Скинути об'єкт</button><button id="wt-ed-center">Центрувати</button></div></div>
    <div class="wt-ed-section"><strong>Атмосфера та ефекти</strong>
    <label>Інтенсивність атмосфери <span class="wt-ed-value" id="vfx">82%</span></label><input id="efx" type="range" min="0" max="1" step=".01" value=".82">
    <label>Тепло Егіди <span class="wt-ed-value" id="vwarm">100%</span></label><input id="ewarm" type="range" min="0" max="2" step=".01" value="1">
    <label>Швидкість візуальних ефектів <span class="wt-ed-value" id="vspeed">1.00×</span></label><input id="espeed" type="range" min="0" max="2" step=".05" value="1">
    <label class="wt-ed-check"><input id="eparallax" type="checkbox" checked> Паралакс від курсора</label>
    <label class="wt-ed-check"><input id="efxvisible" type="checkbox" checked> Частинки, туман та іскри</label></div>
    <div class="wt-ed-section"><strong>Конфігурація</strong><div class="wt-ed-actions"><button class="primary" id="wt-ed-save">Зберегти в браузері</button><button id="wt-ed-export">Експорт JSON</button><button id="wt-ed-import">Імпорт JSON</button><button id="wt-ed-reset-all">Скинути все</button></div><input id="wt-ed-file" type="file" accept="application/json" hidden><div class="wt-ed-note" id="wt-ed-status" aria-live="polite">Автозастосування увімкнене. Збереження в браузері — окремою кнопкою.</div></div>
  `;
  const ids=['ex','ey','es','er','eo','eb','efx','ewarm','espeed','ez','eblur','ec'];
  const recovered=RECOVERED_SCENE_SETTINGS.scene;
  let selected=0, config={...recovered,objects:{...(recovered.objects||{})}};
  try { const saved=JSON.parse(localStorage.getItem('wt-scene-editor-v1')||'null'); if(saved&&saved.objects) config={...config,...saved,objects:{...config.objects,...saved.objects}}; } catch {}
  toggle.setAttribute('aria-expanded','false');
  host.append(toggle,panel);
  const resolve=i=>host.querySelector(objects[i][1]);
  const controls=id=>$('#'+id);
  objects.forEach(([name],i)=>{const o=document.createElement('option');o.value=i;o.textContent=name;controls('wt-ed-object').append(o)});
  function readObject(i){const el=resolve(i);if(!el)return {x:0,y:0,s:1,r:0,o:1,b:1,v:true};return {...{x:0,y:0,s:1,r:0,o:1,b:1,z:0,blur:0,c:1,v:true},...(config.objects[i]||{})}}
  function apply(i){const el=resolve(i);if(!el)return;const d=readObject(i);el.style.translate=d.x+'px '+d.y+'px';el.style.scale=String(d.s);el.style.rotate=d.r+'deg';el.style.opacity=d.o;el.style.visibility=d.v?'':'hidden';el.style.zIndex=d.z?String(d.z):'';el.style.filter='brightness('+d.b+') contrast('+d.c+') blur('+d.blur+'px)';}
  function showObject(){const d=readObject(selected);[['ex',d.x],['ey',d.y],['es',d.s],['er',d.r],['eo',d.o],['eb',d.b],['ez',d.z],['eblur',d.blur],['ec',d.c]].forEach(([id,v])=>controls(id).value=v);controls('ev').checked=d.v;updateLabels()}
  function updateLabels(){const vals={vx:controls('ex').value+' px',vy:controls('ey').value+' px',vs:Number(controls('es').value).toFixed(2)+'×',vr:controls('er').value+'°',vo:Math.round(controls('eo').value*100)+'%',vb:Math.round(controls('eb').value*100)+'%',vz:controls('ez').value==='0'?'авто':controls('ez').value,vblur:Number(controls('eblur').value).toFixed(1)+' px',vc:Math.round(controls('ec').value*100)+'%',vfx:Math.round(controls('efx').value*100)+'%',vwarm:Math.round(controls('ewarm').value*100)+'%',vspeed:Number(controls('espeed').value).toFixed(2)+'×'};Object.entries(vals).forEach(([id,v])=>controls(id).textContent=v)}
  function setSelected(i){if(!Number.isInteger(i)||i<0||i>=objects.length)return;const old=resolve(selected);old?.classList.remove('wt-ed-selected');selected=i;controls('wt-ed-object').value=i;resolve(i)?.classList.add('wt-ed-selected');showObject()}
  toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));host.classList.toggle('wt-editor-picking',!panel.hidden);if(!panel.hidden)setSelected(selected);else resolve(selected)?.classList.remove('wt-ed-selected')});
  controls('wt-ed-object').addEventListener('change',e=>setSelected(Number(e.target.value)));
  ids.slice(0,6).concat(['ez','eblur','ec']).forEach((id,n)=>controls(id).addEventListener('input',()=>{const d=readObject(selected);const k=['x','y','s','r','o','b','z','blur','c'][n];d[k]=Number(controls(id).value);config.objects[selected]=d;apply(selected);updateLabels()}));
  controls('ev').addEventListener('change',()=>{const d=readObject(selected);d.v=controls('ev').checked;config.objects[selected]=d;apply(selected)});
  host.addEventListener('click',e=>{if(panel.hidden)return;const found=[...objects.keys()].reverse().find(i=>{try{return e.target.closest(objects[i][1])}catch{return false}});if(found!==undefined && !e.target.closest('#wt-editor-panel')){e.preventDefault();e.stopImmediatePropagation();setSelected(found)}},true);
  controls('efx').addEventListener('input',()=>{config.fx=Number(controls('efx').value);$('#wt-atmosphere').style.opacity=config.fx;updateLabels()});
  controls('ewarm').addEventListener('input',()=>{config.warm=Number(controls('ewarm').value);$('.wt-aegis-warmth').style.filter='blur(20px) brightness('+config.warm+')';updateLabels()});
  controls('espeed').addEventListener('input',()=>{config.speed=Number(controls('espeed').value);host.style.setProperty('--wt-editor-speed',config.speed);updateLabels()});
  controls('eparallax').addEventListener('change',()=>{config.parallax=controls('eparallax').checked;host.dataset.parallax=config.parallax?'on':'off'});
  controls('efxvisible').addEventListener('change',()=>{config.fxvisible=controls('efxvisible').checked;$('#wt-atmosphere').style.display=config.fxvisible?'':'none'});
  function applyAll(){Object.keys(config.objects).forEach(k=>apply(Number(k)));controls('efx').value=config.fx;controls('ewarm').value=config.warm;controls('espeed').value=config.speed;controls('eparallax').checked=config.parallax;controls('efxvisible').checked=config.fxvisible;$('#wt-atmosphere').style.opacity=config.fx;$('.wt-aegis-warmth').style.filter='blur(20px) brightness('+config.warm+')';$('#wt-atmosphere').style.display=config.fxvisible?'':'none';host.dataset.parallax=config.parallax?'on':'off';host.style.setProperty('--wt-editor-speed',config.speed);updateLabels()}
  function save(){localStorage.setItem('wt-scene-editor-v1',JSON.stringify(config));controls('wt-ed-status').textContent='Конфігурацію збережено в цьому браузері.'}
  controls('wt-ed-save').addEventListener('click',save);
  controls('wt-ed-export').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(config,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='dotaguess-scene-config.json';a.click();URL.revokeObjectURL(a.href)});
  controls('wt-ed-import').addEventListener('click',()=>controls('wt-ed-file').click());
  controls('wt-ed-file').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{const next=JSON.parse(await f.text());if(!next||typeof next!=='object'||!next.objects)throw Error();config={...config,...next};applyAll();save();controls('wt-ed-status').textContent='Конфігурацію імпортовано.'}catch{controls('wt-ed-status').textContent='Не вдалося прочитати JSON конфігурацію.'}e.target.value=''});
  controls('wt-ed-reset-object').addEventListener('click',()=>{const base=recovered.objects?.[String(selected)];if(base)config.objects[selected]={...base};else delete config.objects[selected];apply(selected);showObject();save()});
  controls('wt-ed-center').addEventListener('click',()=>{const d=readObject(selected);d.x=0;d.y=0;config.objects[selected]=d;apply(selected);showObject()});
  controls('wt-ed-reset-all').addEventListener('click',()=>{config={...recovered,objects:{...(recovered.objects||{})}};objects.forEach((_,i)=>apply(i));localStorage.setItem('wt-scene-editor-v1',JSON.stringify(config));applyAll();setSelected(0);controls('wt-ed-status').textContent='Повернуто затверджені базові налаштування сцени.'});
  objects.forEach(([,sel])=>{const el=host.querySelector(sel);if(el)el.dataset.wtEditable='1'});applyAll();setSelected(0);
}