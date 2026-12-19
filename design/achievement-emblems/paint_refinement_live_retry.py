import asyncio,json,math,os
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
D='26bc8610-e9ea-44a8-ac34-7b8af37d7aed'; OUT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   await s.call_tool('krita_document',{'action':'activate','document_id':D})
   async def C(n,a):
    z=await s.call_tool(n,a); t='\n'.join(c.text for c in z.content if hasattr(c,'text'))
    if z.isError: raise RuntimeError(n+': '+t)
    try:return json.loads(t)
    except:return {'raw':t}
   # Remove the default white base so the exported emblem has true transparency.
   # White base already removed in the previous pass.
   def newlayer(name): return C('krita_layers',{'action':'create','document_id':D,'name':name,'kind':'paintlayer'})
   glow=(await newlayer('13 — Ember light & soft reflected glow'))['affected_layer_id']
   ornament=(await newlayer('14 — Hand-engraved ornament'))['affected_layer_id']
   patina=(await newlayer('15 — Hammered metal & pigment patina'))['affected_layer_id']
   blood=(await newlayer('16 — Blood spatters and edge accents'))['affected_layer_id']
   async def brush(color,preset,size,op=.8,flow=.75):
    await C('krita_brush',{'action':'set','document_id':D,'preset_name':preset,'brush_size':size,'opacity':op,'flow':flow,'foreground':color,'disable_pressure':False})
   async def stroke(ly,pts,preset,size):
    await C('krita_paint_path',{'document_id':D,'layer_id':ly,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   # Warm, soft reflected light inside the red seal and along the sword's cutting edge.
   await brush('#D94335','b) Airbrush Soft',150,.22,.35)
   for x,y in [(485,480),(540,520),(600,440),(390,590)]:
    await stroke(glow,[(x-35,y+20,.08),(x,y,.85),(x+38,y-18,.08)],'b) Airbrush Soft',145)
   await brush('#F2B77C','b) Airbrush Soft',54,.25,.4)
   await stroke(glow,[(356,730,.1),(505,558,.7),(638,390,.1)],'b) Airbrush Soft',48)
   # Sculptural, hand-drawn engraved scrollwork on the outer forged rim.
   await brush('#C7A16B','i) Wet Knife',8,.82,.75)
   curves=[[(280,278),(296,253),(323,245),(342,254),(345,272),(328,284),(312,278)],[(734,273),(712,251),(690,251),(678,268),(690,283),(710,278)],[(790,628),(775,650),(751,659),(735,649),(742,632),(760,630)],[(288,659),(307,680),(330,681),(345,664),(335,648),(318,652)],[(402,814),(422,798),(444,800),(456,815)],[(622,805),(643,789),(662,789),(676,804)]]
   for pts in curves:
    await stroke(ornament,[(x,y,.12 if i==0 else .65 if i==len(pts)//2 else .18) for i,(x,y) in enumerate(pts)],'i) Wet Knife',7)
   await brush('#5D4737','i) Wet Paint Details',11,.75,.6)
   for pts in [[(284,291),(303,267),(325,263),(332,273)],[(741,287),(721,268),(700,270)],[(780,617),(761,643),(744,645)],[(300,646),(319,665),(337,662)],[(414,800),(432,788),(448,795)],[(613,792),(635,778),(654,782)]]:
    await stroke(ornament,[(x,y,.12 if i==0 else .7) for i,(x,y) in enumerate(pts)],'i) Wet Paint Details',6)
   # Tiny gold hammered marks: broken, irregular, tapered, not a clean vector outline.
   await brush('#E7C78E','g) Dry Bristles',18,.68,.58)
   for i in range(52):
    a=2*math.pi*i/52; rr=332+(i%4)*4
    x=512+rr*math.cos(a); y=510+rr*math.sin(a)
    tx=-math.sin(a); ty=math.cos(a); L=8+(i%5)*3
    await stroke(patina,[(x-L*tx,y-L*ty,.08),(x+2*tx,y+2*ty,.72),(x+L*tx,y+L*ty,.1)],'g) Dry Bristles',4+(i%3)*2)
   # Forged mottling over the broad steel face with a mix of warm/cool broken brush strokes.
   for color,preset,count,size in [('#566879','g) Dry Bristles Eroded',28,16),('#D9D1C2','i) Wet Bristles Rough',22,11),('#A77C5B','m) RGBA 02 Thickpaint',15,9)]:
    await brush(color,preset,size,.58,.5)
    for i in range(count):
     t=(i+.5)/count; x=345+350*t; y=754-405*t
     off=((i%5)-2)*9
     await stroke(patina,[(x-13,y+off+9,.1),(x+off,y+off,.7),(x+19,y+off-13,.12)],preset,size)
   # Blood-red painterly scumble, pooling around the inner rune and lower rim.
   await brush('#A52B32','v) Texture Impressionism',35,.56,.48)
   for i in range(44):
    a=2*math.pi*i/44; rr=150+(i%6)*6
    x=512+rr*math.cos(a); y=510+rr*math.sin(a)
    tx=-math.sin(a); ty=math.cos(a); L=7+(i%6)*2
    await stroke(blood,[(x-L*tx,y-L*ty,.08),(x,y,.7),(x+L*tx,y+L*ty,.08)],'v) Texture Impressionism',10+(i%3)*4)
   await brush('#EF5A48','i) Wet Paint',18,.76,.7)
   for pts in [[(420,421),(435,407),(451,402),(464,405)],[(553,383),(568,392),(578,406)],[(620,446),(632,461),(637,478)],[(384,566),(398,550),(410,544)],[(548,654),(560,666),(579,670)],[(653,574),(666,588),(670,602)],[(470,700),(486,712),(502,715)]]:
    await stroke(blood,[(x,y,.12 if k==0 else .7 if k==1 else .15) for k,(x,y) in enumerate(pts)],'i) Wet Paint',8)
   # Controlled spatters, deliberately concentrated near the blade impact point.
   await brush('#C83A36','y) Texture Large Splat',25,.52,.45)
   for x,y in [(379,550),(397,535),(666,616),(642,640),(355,624),(690,400),(431,338),(589,300)]:
    await stroke(blood,[(x-9,y+5,.1),(x,y,.7),(x+12,y-9,.08)],'y) Texture Large Splat',17)
   # A few bright molten glints on ruby, guard and bevel; restrained highlights.
   await brush('#FFD19A','i) Wet Knife',6,.9,.85)
   for pts in [[(449,646),(456,638),(466,641)],[(469,647),(474,655),(468,665)],[(302,553),(323,560),(339,570)],[(593,700),(618,719),(628,739)],[(717,267),(735,233),(749,215)],[(367,743),(398,708),(421,686)]]:
    await stroke(ornament,[(x,y,.1 if i==0 else .7) for i,(x,y) in enumerate(pts)],'i) Wet Knife',5)
   kra=os.path.join(OUT,'first-blood-krita-test.kra'); png=os.path.join(OUT,'first-blood-krita-test.png')
   print('SAVE',json.dumps(await C('krita_save_export',{'document_id':D,'kra_path':kra,'png_path':png,'overwrite':True}),ensure_ascii=False))
   st=await C('krita_state',{'document_id':D}); print('DOC',json.dumps(st.get('document'),ensure_ascii=False)); print('LAYERS',len(st.get('layers',[])))
asyncio.run(main())




