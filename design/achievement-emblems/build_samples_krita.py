import asyncio,json,os,traceback
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
ROOT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'
OUT=os.path.join(ROOT,'samples-10-krita')
SRC=os.path.join(ROOT,'reference-11.png')
SPECS=[
 ('01-first-blood','First Blood',(512,0),'#7D2028','#E34B3D','blood'),
 ('02-ten-wins','Ten Wins',(0,0),'#8B6935','#E7BD67','crown'),
 ('03-twenty-five-wins','Twenty-Five Wins',(1024,0),'#1F665D','#62D4B5','serpent'),
 ('04-fifty-wins','Fifty Wins',(0,512),'#9A3B20','#F18A3D','fire'),
 ('05-hundred-wins','Hundred Wins',(1024,512),'#49306E','#B18AFF','arcane'),
 ('06-first-try','First Try',(512,512),'#244E78','#83D8F5','frost'),
 ('07-five-first-try','Five First Tries',(0,0),'#6D4A28','#F1C36C','crownstars'),
 ('08-twenty-five-first-try','Twenty-Five First Tries',(512,0),'#702A2A','#FF8B54','dragonice'),
 ('09-accuracy-80','80 Percent Accuracy',(1024,512),'#49306E','#D5A9FF','precision'),
 ('10-three-active-days','Three Active Days',(1024,0),'#1E5C50','#80D9A6','trinity'),
]
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   async def call(n,a):
    z=await s.call_tool(n,a)
    tx='\n'.join(c.text for c in z.content if hasattr(c,'text'))
    if z.isError: raise RuntimeError(n+' '+tx)
    try:return json.loads(tx)
    except:return {'raw':tx}
   opened=await call('krita_document',{'action':'open','path':SRC})
   sid=opened.get('affected_document_id')
   if not sid:
    docs=opened.get('documents',[]); sid=next(d['document_id'] for d in docs if d.get('file_name','').lower().endswith('reference-11.png'))
   await call('krita_document',{'action':'activate','document_id':sid})
   st=await call('krita_state',{})
   sl=st.get('active_layer_id')
   print('SOURCE',sid,'LAYER',sl,flush=True)
   for idx,(slug,title,(x0,y0),base,accent,kind) in enumerate(SPECS,1):
    print('START',idx,slug,flush=True)
    await call('krita_edit',{'action':'select_rect','document_id':sid,'layer_id':sl,'x':x0,'y':y0,'width':512,'height':512})
    await call('krita_edit',{'action':'copy','document_id':sid,'layer_id':sl})
    d=await call('krita_document',{'action':'create','width':1536,'height':1024,'name':title+' — Achievement Emblem','color_model':'RGBA','color_depth':'U8','resolution':300})
    did=d.get('affected_document_id') or d.get('document_id')
    if not did: raise RuntimeError('No document id: '+str(d))
    bg=await call('krita_layers',{'action':'create','document_id':did,'name':'01 — Atmospheric painted backdrop','kind':'paintlayer'})
    bgid=bg['affected_layer']['id']
    # Dark, opaque base and colored atmospheric center, all painted natively in Krita.
    await call('krita_draw',{'shape':'rectangle','document_id':did,'layer_id':bgid,'x':x0,'y':y0,'width':512,'height':512,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#080B12'})
    await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':bgid,'x':x0+26,'y':y0+26,'width':460,'height':460,'fill_style':'ForegroundColor','stroke_style':'None','foreground':base})
    await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':bgid,'x':x0+58,'y':y0+58,'width':396,'height':396,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#10141D'})
    # Edge falloff and painterly scumble.
    for j in range(10):
     xx=x0+24+(j*47)%450; yy=y0+28+(j*73)%450
     await call('krita_draw',{'shape':'path','document_id':did,'layer_id':bgid,'points':[{'x':xx,'y':yy,'pressure':0.25},{'x':xx+22,'y':yy-14,'pressure':0.65},{'x':xx+48,'y':yy+6,'pressure':0.15}],'stroke_style':'ForegroundColor','fill_style':'None','foreground':accent,'preset_name':'h) Chalk Grainy','brush_size':7+(j%3)*3})
    # Distinct framing language per achievement; no universal medal ring.
    frame=await call('krita_layers',{'action':'create','document_id':did,'name':'02 — Engraved frame, runes & fractures','kind':'paintlayer'})
    fid=frame['affected_layer']['id']; cx=x0+256; cy=y0+256
    if kind in ('blood','dragonice'):
     pts=[(cx-232,cy-145),(cx-170,cy-225),(cx-78,cy-195),(cx,cy-248),(cx+92,cy-196),(cx+218,cy-145),(cx+182,cy-20),(cx+235,cy+92),(cx+120,cy+220),(cx,cy+188),(cx-124,cy+228),(cx-224,cy+90),(cx-176,cy-20)]
     await call('krita_draw',{'shape':'polygon','document_id':did,'layer_id':fid,'points':[{'x':a,'y':b} for a,b in pts],'closed':True,'fill_style':'None','stroke_style':'ForegroundColor','foreground':accent,'brush_size':8})
     for j in range(8):
      px=cx-205+j*58; py=y0+58+(j%2)*26
      await call('krita_draw',{'shape':'line','document_id':did,'layer_id':fid,'points':[{'x':px,'y':py},{'x':px+30,'y':py-42}],'stroke_style':'ForegroundColor','foreground':accent,'brush_size':3})
    elif kind in ('crown','crownstars'):
     pts=[(cx-228,cy+145),(cx-206,cy-50),(cx-108,cy+25),(cx-30,cy-220),(cx+36,cy+16),(cx+154,cy-110),(cx+228,cy+145),(cx+164,cy+218),(cx-160,cy+218)]
     await call('krita_draw',{'shape':'polygon','document_id':did,'layer_id':fid,'points':[{'x':a,'y':b} for a,b in pts],'closed':True,'fill_style':'None','stroke_style':'ForegroundColor','foreground':accent,'brush_size':9})
     for j in range(5):
      await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':fid,'x':cx-145+j*72,'y':cy+160,'width':14,'height':14,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#F4D98C'})
    elif kind in ('serpent','trinity'):
     await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':fid,'x':cx-230,'y':cy-230,'width':460,'height':460,'fill_style':'None','stroke_style':'ForegroundColor','foreground':accent,'brush_size':8})
     await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':fid,'x':cx-204,'y':cy-204,'width':408,'height':408,'fill_style':'None','stroke_style':'ForegroundColor','foreground':'#8C7549','brush_size':3})
     for j in range(12):
      import math
      a=math.radians(j*30); px=cx+220*math.cos(a); py=cy+220*math.sin(a)
      await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':fid,'x':px-6,'y':py-6,'width':12,'height':12,'fill_style':'ForegroundColor','stroke_style':'None','foreground':accent})
    elif kind=='fire':
     pts=[(cx-220,cy+210),(cx-180,cy+65),(cx-110,cy+130),(cx-35,cy-220),(cx+40,cy+95),(cx+132,cy-100),(cx+220,cy+210)]
     await call('krita_draw',{'shape':'polygon','document_id':did,'layer_id':fid,'points':[{'x':a,'y':b} for a,b in pts],'closed':False,'fill_style':'None','stroke_style':'ForegroundColor','foreground':accent,'brush_size':12})
     await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':fid,'x':cx-226,'y':cy+125,'width':452,'height':170,'fill_style':'None','stroke_style':'ForegroundColor','foreground':'#D8A45C','brush_size':6})
    elif kind in ('arcane','precision'):
     for a in [-38,38]:
      await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':fid,'x':cx-228,'y':cy-115,'width':456,'height':230,'fill_style':'None','stroke_style':'ForegroundColor','foreground':accent,'brush_size':8})
      await call('krita_draw',{'shape':'line','document_id':did,'layer_id':fid,'points':[{'x':cx-225,'y':cy+a},{'x':cx+225,'y':cy-a}],'stroke_style':'ForegroundColor','foreground':'#B99A70','brush_size':3})
     if kind=='precision':
      await call('krita_draw',{'shape':'line','document_id':did,'layer_id':fid,'points':[{'x':cx-225,'y':cy},{'x':cx+225,'y':cy}],'stroke_style':'ForegroundColor','foreground':accent,'brush_size':4})
      await call('krita_draw',{'shape':'line','document_id':did,'layer_id':fid,'points':[{'x':cx,'y':cy-225},{'x':cx,'y':cy+225}],'stroke_style':'ForegroundColor','foreground':accent,'brush_size':4})
    elif kind=='frost':
     for j in range(12):
      import math
      a=math.radians(j*30); r1=185; r2=242
      p1=(cx+r1*math.cos(a),cy+r1*math.sin(a)); p2=(cx+r2*math.cos(a+0.07),cy+r2*math.sin(a+0.07)); p3=(cx+r1*math.cos(a+0.14),cy+r1*math.sin(a+0.14))
      await call('krita_draw',{'shape':'polygon','document_id':did,'layer_id':fid,'points':[{'x':v[0],'y':v[1]} for v in [p1,p2,p3]],'closed':False,'fill_style':'None','stroke_style':'ForegroundColor','foreground':accent,'brush_size':6})
    # Copy the detailed source artwork into its own native paint layer.
    art=await call('krita_layers',{'action':'create','document_id':did,'name':'03 — High-detail fantasy artifact','kind':'paintlayer'})
    aid=art['affected_layer']['id']
    await call('krita_edit',{'action':'paste','document_id':did,'layer_id':aid})
    # Foreground accents: tiny sparks / rune points; tailored per concept.
    top=await call('krita_layers',{'action':'create','document_id':did,'name':'04 — Sparks, etched glints & finish','kind':'paintlayer'})
    tid=top['affected_layer']['id']
    for j in range(18):
     import math
     a=math.radians(j*20+idx*7); rr=215+(j%3)*13
     px=cx+rr*math.cos(a); py=cy+rr*math.sin(a)
     sz=4+(j%4)*2
     await call('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':tid,'x':px-sz/2,'y':py-sz/2,'width':sz,'height':sz,'fill_style':'ForegroundColor','stroke_style':'None','foreground':accent})
    # Crop the composed artwork to the square source region and upscale inside Krita.
    await call('krita_canvas',{'action':'crop','document_id':did,'x':x0,'y':y0,'width':512,'height':512,'anchor':'top_left'})
    await call('krita_canvas',{'action':'scale','document_id':did,'width':1024,'height':1024,'strategy':'Bicubic'})
    kra=os.path.join(OUT,slug+'.kra'); png=os.path.join(OUT,slug+'.png')
    await call('krita_save_export',{'document_id':did,'kra_path':kra,'png_path':png,'overwrite':True})
    print('SAVED',slug,flush=True)
   print('BATCH_DONE',len(SPECS),OUT,flush=True)
asyncio.run(main())
