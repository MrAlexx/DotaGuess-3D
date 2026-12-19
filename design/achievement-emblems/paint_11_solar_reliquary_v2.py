import asyncio, json, os
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
ROOT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\krita-work\11-seven-active-days'
os.makedirs(ROOT,exist_ok=True)
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   async def c(n,a):
    r=await s.call_tool(n,a); t='\n'.join(x.text for x in r.content if hasattr(x,'text'))
    if r.isError or t.startswith('Error executing'): raise RuntimeError(n+' '+t)
    try:return json.loads(t)
    except:return {'raw':t}
   d=await c('krita_document',{'action':'create','width':1024,'height':1024,'name':'11 — Звичка перемагати — сонячний календар v2','color_model':'RGBA','color_depth':'U8','profile':'sRGB-elle-V2-srgbtrc.icc','resolution':300})
   doc=d.get('document_id') or d.get('id') or d.get('affected_document_id')
   if not doc: raise RuntimeError('No document id '+str(d))
   await c('krita_document',{'action':'activate','document_id':doc})
   async def L(name):
    q=await c('krita_layers',{'action':'create','document_id':doc,'name':name,'kind':'paintlayer'})
    return q.get('layer_id') or q.get('created_layer_id') or q.get('id')
   bg=await L('01 — Непрозоре темне fantasy-тло')
   shadow=await L('02 — Обʼємна тінь і темна сталь')
   bronze=await L('03 — Кована патинована бронза')
   plate=await L('04 — Рельєфні пластини та оправи')
   markers=await L('05 — Сім окремих календарних жетонів')
   core=await L('06 — Сонячне емалеве ядро')
   patina=await L('07 — Патина, сколи та мікрорельєф')
   highlights=await L('08 — Відблиски та відбите світло')
   async def stroke(layer,pts,preset,size,col,opacity=1.0,flow=.85):
    await c('krita_brush',{'action':'set','document_id':doc,'preset_name':preset,'brush_size':size,'foreground':col,'opacity':opacity,'flow':flow,'disable_pressure':False})
    await c('krita_paint_path',{'document_id':doc,'layer_id':layer,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   # Paint the whole canvas with an opaque base using a large native Krita brush.
   await stroke(bg,[(0,0,1),(1024,0,1)],'b) Basic-1',1000,'#070C12',1,1)
   await stroke(bg,[(0,512,1),(1024,512,1)],'b) Basic-1',1000,'#070C12',1,1)
   await stroke(bg,[(0,1024,1),(1024,1024,1)],'b) Basic-1',1000,'#070C12',1,1)
   await stroke(bg,[(250,250,.1),(510,210,.5),(780,270,.1)],'b) Airbrush Soft',360,'#18252D',.22,.6)
   # Sculptural, asymmetric reliquary shell. Open lower-right, no clock face or pointer.
   await stroke(shadow,[(260,690,.25),(245,625,.65),(255,550,.9),(285,465,1),(345,385,1),(425,320,.95),(510,286,.9),(600,300,.85),(680,355,.8),(735,430,.65),(750,500,.3)],'m) RGBA 04 Impasto',148,'#05090E',1,.95)
   await stroke(shadow,[(260,690,.2),(325,748,.55),(415,760,.8),(500,725,.9),(570,665,.85),(620,585,.65)],'m) RGBA 04 Impasto',118,'#080D12',1,.9)
   await stroke(shadow,[(300,520,.1),(330,440,.7),(395,375,.95),(470,340,.9),(550,350,.8),(620,405,.65),(665,480,.4)],'m) RGBA 02 Thickpaint',80,'#111A20',.95,.9)
   # Patinated bronze body, layered impasto, broad and heavy rather than a narrow rod.
   await stroke(bronze,[(255,675,.2),(252,610,.7),(280,535,1),(320,455,1),(380,390,.95),(455,345,.95),(525,328,.85),(600,350,.75),(660,405,.55)],'m) RGBA 04 Impasto',100,'#70421F',1,.9)
   await stroke(bronze,[(275,675,.15),(340,720,.6),(420,718,.85),(490,680,.9),(550,625,.75),(590,565,.45)],'m) RGBA 02 Thickpaint',76,'#80502A',.95,.9)
   await stroke(bronze,[(285,610,.1),(305,545,.65),(345,475,.9),(400,415,.9),(465,380,.75),(530,374,.5)],'f) Bristles-2 Flat Rough',52,'#A66B35',.9,.85)
   await stroke(bronze,[(315,650,.1),(355,685,.6),(425,690,.8),(490,655,.75),(535,610,.4)],'f) Bristles-2 Flat Rough',42,'#9A5D2C',.9,.85)
   # Overlapping raised ribs and hammered armor plates.
   await stroke(plate,[(300,570,.1),(330,495,.65),(385,430,.9),(450,395,.8)],'m) RGBA 05 Impasto-details',42,'#C18A48',.95,.9)
   await stroke(plate,[(355,700,.1),(420,710,.65),(485,675,.8),(525,635,.35)],'m) RGBA 05 Impasto-details',38,'#C18A48',.9,.85)
   await stroke(plate,[(430,350,.1),(500,330,.65),(565,350,.6),(610,390,.25)],'m) RGBA 05 Impasto-details',34,'#D09A52',.9,.85)
   await stroke(plate,[(280,595,.1),(295,540,.7),(330,490,.6)],'g) Dry Bristles Eroded',25,'#D6A24E',.85,.8)
   await stroke(plate,[(380,425,.1),(435,395,.6),(490,387,.4)],'g) Dry Bristles',19,'#E0AD62',.8,.8)
   # Seven physically separate raised sockets distributed on the inner crescent.
   centers=[(330,535),(365,465),(420,410),(490,390),(560,410),(620,460),(635,535)]
   for x,y in centers:
    await stroke(shadow,[(x-27,y+13,.1),(x-24,y-12,.6),(x-5,y-25,.8),(x+20,y-18,.7),(x+29,y+5,.35)],'m) RGBA 02 Thickpaint',31,'#080C11',1,.9)
    await stroke(plate,[(x-24,y+8,.1),(x-18,y-13,.65),(x-2,y-21,.8),(x+18,y-14,.65),(x+24,y+2,.2)],'f) Bristles-2 Flat Rough',17,'#D6A24E',.95,.85)
    await stroke(plate,[(x-18,y+13,.1),(x-5,y+20,.55),(x+14,y+12,.3)],'h) Chalk Details',6,'#F0C77C',.9,.8)
    await stroke(markers,[(x-13,y+7,.1),(x-13,y-7,.65),(x-2,y-15,.9),(x+11,y-9,.75),(x+14,y+4,.3)],'i) Wet Paint',22,'#285E68',.98,.9)
    await stroke(markers,[(x-7,y-5,.1),(x+1,y-12,.7),(x+9,y-7,.3)],'i) Wet Paint Details',8,'#86B7A7',.95,.9)
    await stroke(markers,[(x-9,y+8,.1),(x-1,y+12,.5),(x+8,y+7,.1)],'g) Dry Textured Creases',4,'#163C45',.9,.8)
   # Central sun cabochon, not a dial: amber glass/enameled stone held in a three-claw cradle.
   await stroke(shadow,[(445,555,.1),(435,505,.65),(455,455,.9),(500,430,1),(550,438,.95),(590,475,.8),(600,520,.55),(575,565,.2)],'m) RGBA 04 Impasto',104,'#03080D',1,.95)
   await stroke(core,[(450,540,.1),(445,500,.65),(465,465,.9),(505,447,1),(548,458,.9),(575,490,.7),(574,525,.4),(548,553,.1)],'i) Wet Paint Plus (mypaint)',78,'#A85D27',1,.9)
   await stroke(core,[(458,510,.1),(470,478,.65),(500,460,.9),(535,466,.8),(557,490,.5)],'m) RGBA 05 Impasto-details',42,'#D88E3D',.95,.9)
   await stroke(core,[(475,493,.1),(492,475,.7),(521,474,.8),(542,488,.4)],'i) Wet Paint Details',23,'#F4C66D',.95,.9)
   await stroke(core,[(490,510,.1),(515,520,.6),(540,510,.4)],'h) Chalk Soft',15,'#FFF0BE',.8,.8)
   # Three forged claws visibly overlap the cabochon edge.
   await stroke(shadow,[(455,470,.1),(438,440,.6),(450,414,.7),(478,402,.1)],'m) RGBA 02 Thickpaint',30,'#080C10',1,.9)
   await stroke(plate,[(455,472,.1),(445,443,.7),(462,418,.8),(480,410,.2)],'m) RGBA 05 Impasto-details',19,'#D6A24E',.95,.85)
   await stroke(shadow,[(552,468,.1),(575,440,.6),(602,448,.7),(612,470,.1)],'m) RGBA 02 Thickpaint',31,'#080C10',1,.9)
   await stroke(plate,[(553,468,.1),(578,447,.7),(598,456,.6),(605,473,.1)],'m) RGBA 05 Impasto-details',19,'#D6A24E',.95,.85)
   await stroke(shadow,[(495,555,.1),(500,585,.6),(530,600,.7),(555,580,.1)],'m) RGBA 02 Thickpaint',28,'#080C10',1,.9)
   await stroke(plate,[(498,553,.1),(510,578,.7),(535,585,.6),(550,570,.1)],'m) RGBA 05 Impasto-details',17,'#D6A24E',.95,.85)
   # Patina, chipped edges, and directional hammer marks.
   await stroke(patina,[(275,625,.1),(300,560,.5),(350,490,.6),(390,455,.2)],'g) Dry Textured Creases',18,'#244D4D',.75,.8)
   await stroke(patina,[(365,700,.1),(420,710,.5),(475,685,.2)],'g) Dry Textured Creases',14,'#315957',.7,.8)
   await stroke(patina,[(430,350,.1),(500,340,.5),(560,365,.2)],'g) Dry Textured Creases',12,'#315957',.7,.8)
   for pts in [
    [(290,610,.1),(305,575,.55),(325,548,.1)],
    [(320,520,.1),(350,480,.55),(375,455,.1)],
    [(380,430,.1),(415,405,.55),(445,395,.1)],
    [(465,365,.1),(505,355,.55),(540,365,.1)],
    [(330,680,.1),(370,695,.55),(405,695,.1)],
    [(440,680,.1),(475,655,.55),(495,635,.1)]]:
    await stroke(patina,pts,'g) Dry Brushing',7,'#3B2418',.85,.75)
   # Crisp warm metal edges and cold reflected highlights.
   await stroke(highlights,[(275,620,.1),(300,550,.55),(345,475,.65),(390,425,.25)],'h) Chalk Details',8,'#F1C77D',.95,.9)
   await stroke(highlights,[(400,400,.1),(455,370,.6),(510,365,.5)],'h) Chalk Details',7,'#F7D99B',.95,.9)
   await stroke(highlights,[(345,690,.1),(405,700,.5),(455,680,.2)],'h) Chalk Details',7,'#E9B66C',.9,.85)
   await stroke(highlights,[(470,475,.1),(490,458,.6),(520,458,.5)],'h) Chalk Details',6,'#FFF1C7',.95,.9)
   await stroke(highlights,[(520,460,.1),(550,480,.4),(562,505,.1)],'h) Chalk Soft',12,'#F2B65C',.65,.7)
   for x,y in centers:
    await stroke(highlights,[(x-19,y+22,.1),(x-4,y+26,.45),(x+11,y+21,.1)],'g) Dry Textured Creases',3,'#E5B86F',.8,.7)
   # Broken outer bronze fin, clearly part of the housing, not a clock hand.
   await stroke(shadow,[(610,610,.1),(660,625,.55),(700,600,.7),(720,555,.1)],'m) RGBA 02 Thickpaint',50,'#060B10',1,.9)
   await stroke(bronze,[(615,603,.1),(660,615,.6),(695,590,.6),(710,560,.1)],'m) RGBA 04 Impasto',29,'#80502A',.9,.85)
   await stroke(highlights,[(640,608,.1),(672,606,.5),(692,582,.1)],'h) Chalk Details',6,'#D6A24E',.85,.8)
   await stroke(highlights,[(470,470,.1),(500,450,.45),(535,460,.3)],'b) Airbrush Soft',46,'#F2A84C',.22,.5)
   kra=os.path.join(ROOT,'11-seven-active-days-solar-calendar-v2.kra')
   png=os.path.join(ROOT,'11-seven-active-days-solar-calendar-v2.png')
   await c('krita_save_export',{'document_id':doc,'kra_path':kra,'png_path':png,'overwrite':True})
   print('SAVED',doc,kra,png)
asyncio.run(main())