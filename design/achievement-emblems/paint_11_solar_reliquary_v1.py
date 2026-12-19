import asyncio,json,os
from mcp import ClientSession,StdioServerParameters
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
   d=await c('krita_document',{'action':'create','width':1024,'height':1024,'name':'11 — Звичка перемагати — сонячний релікварій v1','color_model':'RGBA','color_depth':'U8','profile':'sRGB-elle-V2-srgbtrc.icc','resolution':300})
   doc=d.get('document_id') or d.get('id')
   async def L(n):
    q=await c('krita_layers',{'action':'create','document_id':doc,'name':n,'kind':'paintlayer'})
    return q.get('layer_id') or q.get('created_layer_id') or q.get('id')
   bg=await L('01 — Непрозоре нічне тло')
   atm=await L('02 — Атмосфера та відбите сяйво')
   shadow=await L('03 — Глибокий силует темної сталі')
   bronze=await L('04 — Кована бронза та обʼєм')
   enamel=await L('05 — Сім окремих емалевих днів')
   core=await L('06 — Сонячне ядро')
   detail=await L('07 — Гравіювання, сколи, конструкція')
   hi=await L('08 — Різкі відблиски та світлові мазки')
   async def brush(preset,size,col,op=1,flow=.8):
    await c('krita_brush',{'action':'set','document_id':doc,'preset_name':preset,'brush_size':size,'foreground':col,'opacity':op,'flow':flow,'disable_pressure':False})
   async def path(ly,pts,preset,size,col,op=1,flow=.8):
    await brush(preset,size,col,op,flow)
    await c('krita_paint_path',{'document_id':doc,'layer_id':ly,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   async def fill(ly,x,y,w,h,col):
    await c('krita_draw',{'shape':'rectangle','document_id':doc,'layer_id':ly,'x':x,'y':y,'width':w,'height':h,'fill_style':'ForegroundColor','stroke_style':'None','foreground':col})
   await fill(bg,0,0,1024,1024,'#080D13')
   # Atmospheric painterly ground: restrained textured sweeps, no decorative rings.
   await path(atm,[(110,800,.1),(260,740,.35),(450,760,.3),(650,710,.25),(910,620,.1)],'v) Texture Impressionism',150,'#14212A',.35,.65)
   await path(atm,[(220,260,.1),(400,180,.3),(610,210,.25),(820,300,.1)],'h) Chalk Soft',105,'#17252B',.28,.65)
   await path(atm,[(550,260,.1),(680,220,.3),(800,270,.15)],'i) Wet Paint',80,'#6C4426',.14,.55)
   # Asymmetric forged relic: a heavy rising, hooked solar-beast crest around a luminous core.
   spine=[(205,790,.15),(278,760,.65),(354,705,.9),(426,638,1),(495,562,1),(555,477,.95),(612,390,.9),(670,315,.8),(742,268,.55),(818,270,.1)]
   await path(shadow,spine,'m) RGBA 02 Thickpaint',142,'#070B10',1,.95)
   await path(shadow,[(245,850,.1),(320,790,.6),(400,720,.8),(470,640,.85),(540,560,.8),(600,475,.7)],'g) Dry Bristles',68,'#101820',.95,.85)
   # Upper claw / crest sweeping over the solar stone.
   await path(shadow,[(540,500,.1),(575,420,.7),(620,345,.9),(700,285,.95),(785,250,.7),(850,278,.1)],'m) RGBA 02 Thickpaint',92,'#090E13',1,.9)
   await path(shadow,[(585,445,.1),(630,370,.8),(700,320,.9),(770,300,.7)],'g) Dry Textured Creases',38,'#26323A',.85,.8)
   # Bronze mass, broad painterly strokes with broken edges.
   await path(bronze,[(210,782,.1),(285,745,.7),(360,690,.95),(432,620,1),(500,545,.95),(560,465,.85),(620,385,.75),(690,320,.6)],'m) RGBA 02 Thickpaint',92,'#70431F',.95,.9)
   await path(bronze,[(235,770,.1),(315,720,.75),(388,655,.95),(455,585,.95),(520,510,.9),(580,430,.75),(638,356,.55)],'g) Dry Bristles',48,'#A66B35',.9,.9)
   await path(bronze,[(260,754,.1),(335,700,.7),(405,635,.9),(470,565,.9),(535,490,.8),(590,420,.6)],'h) Chalk Details',19,'#D6A24E',.88,.85)
   await path(bronze,[(280,780,.1),(355,735,.7),(425,670,.9),(490,600,.8),(555,525,.7)],'g) Dry Textured Creases',27,'#3B281B',.85,.8)
   # A second raised bronze rib, visibly attached to the main forged spine.
   await path(bronze,[(360,710,.1),(390,750,.55),(450,770,.8),(515,740,.8),(570,680,.6)],'m) RGBA 02 Thickpaint',47,'#80502A',.9,.85)
   await path(bronze,[(380,715,.1),(425,744,.7),(480,744,.7),(530,710,.3)],'h) Chalk Details',12,'#E0AC59',.8,.8)
   # Seven separate day-stones, each with its own dark socket and bright enamel body.
   stones=[(286,741),(346,699),(408,650),(469,594),(524,529),(575,459),(624,389)]
   for i,(x,y) in enumerate(stones):
    # socket shadow and raised bronze bezel
    await path(shadow,[(x-24,y+12,.1),(x-12,y-16,.65),(x+10,y-21,.7),(x+25,y-3,.4),(x+18,y+20,.1)],'m) RGBA 02 Thickpaint',31,'#080D12',1,.9)
    await path(bronze,[(x-19,y+9,.1),(x-10,y-13,.7),(x+10,y-16,.7),(x+20,y-1,.4)],'g) Dry Bristles',13,'#D39A4B',.95,.8)
    await path(enamel,[(x-12,y+8,.1),(x-9,y-8,.7),(x+4,y-14,.9),(x+13,y-3,.6),(x+8,y+9,.1)],'i) Wet Paint Details',20,'#286C70',.95,.9)
    await path(enamel,[(x-7,y+2,.1),(x-3,y-8,.8),(x+5,y-10,.6)],'h) Chalk Details',5,'#8BC0AE',.9,.8)
    await path(detail,[(x-18,y+18,.1),(x-6,y+23,.5),(x+13,y+17,.1)],'g) Dry Textured Creases',4,'#4A3020',.8,.8)
   # Solar core is a faceted, organic crystal nested in a claw-like crown, not a dial.
   await path(shadow,[(650,360,.1),(650,300,.7),(690,258,.9),(745,246,.9),(793,278,.8),(807,330,.5),(780,380,.1)],'m) RGBA 02 Thickpaint',112,'#080C11',1,.95)
   await path(core,[(658,350,.1),(660,300,.7),(696,266,.9),(744,258,.9),(782,287,.8),(790,326,.5),(770,360,.1)],'i) Wet Paint',66,'#B56A2B',.95,.9)
   await path(core,[(670,334,.1),(677,295,.7),(710,275,.9),(750,281,.8),(770,308,.4)],'h) Chalk Details',29,'#F0B95B',.9,.85)
   await path(core,[(690,325,.1),(704,294,.7),(735,287,.8),(757,305,.4)],'i) Wet Paint Details',19,'#FFE5A0',.95,.9)
   await path(core,[(690,346,.1),(724,359,.7),(760,343,.6),(775,320,.1)],'g) Dry Bristles',12,'#6F341C',.8,.8)
   # Crown prongs and hammered ridges that physically cradle the crystal.
   await path(bronze,[(630,386,.1),(640,340,.65),(670,300,.8),(700,278,.6)],'m) RGBA 02 Thickpaint',28,'#B47A39',.9,.8)
   await path(bronze,[(760,270,.1),(800,238,.65),(838,225,.8),(868,238,.1)],'m) RGBA 02 Thickpaint',35,'#70431F',.95,.85)
   await path(bronze,[(775,269,.1),(811,246,.7),(843,242,.2)],'h) Chalk Details',10,'#D6A24E',.9,.8)
   await path(shadow,[(700,390,.1),(748,410,.55),(800,395,.6),(850,350,.1)],'g) Dry Bristles',24,'#111A20',.8,.8)
   # Engraved seams, hammer marks, chipped enamel and directional scratches.
   for pts,col,sz in [
    ([(295,766,.1),(350,730,.5),(390,690,.1)],'#E3B66E',5),
    ([(390,665,.1),(445,610,.5),(475,575,.1)],'#E7BE78',4),
    ([(490,565,.1),(535,515,.5),(560,478,.1)],'#E7BE78',4),
    ([(575,452,.1),(615,400,.5),(640,365,.1)],'#E7BE78',4),
    ([(335,780,.1),(365,765,.4),(392,750,.1)],'#2D1E16',7),
    ([(450,695,.1),(480,680,.4),(510,660,.1)],'#2B211A',6),
    ([(570,560,.1),(595,540,.4),(615,515,.1)],'#2B211A',6)]:
    await path(detail,pts,'g) Dry Textured Creases',sz,col,.85,.7)
   # Directional feathered metal texture: broken dry-brush strokes, not random confetti.
   for pts in [
    [(270,744,.1),(310,725,.6),(338,703,.1)],
    [(330,700,.1),(365,670,.6),(395,642,.1)],
    [(410,635,.1),(447,604,.6),(470,576,.1)],
    [(480,560,.1),(515,530,.6),(540,500,.1)],
    [(548,475,.1),(580,438,.6),(603,410,.1)],
    [(625,350,.1),(655,320,.5),(680,305,.1)]]:
    await path(detail,pts,'g) Dry Bristles',8,'#E0A957',.72,.8)
   # Controlled local bloom and reflected gold on nearby metal.
   await path(atm,[(650,350,.1),(685,300,.5),(735,282,.4),(775,305,.1)],'h) Chalk Soft',52,'#E6A34D',.22,.5)
   await path(hi,[(245,776,.1),(315,730,.5),(390,660,.7),(465,580,.6),(535,500,.3)],'h) Chalk Details',9,'#FFD58A',.95,.85)
   await path(hi,[(650,340,.1),(680,292,.6),(720,275,.7),(755,289,.4)],'h) Chalk Details',12,'#FFF0C1',.95,.9)
   await path(hi,[(675,355,.1),(710,368,.5),(752,350,.4)],'h) Chalk Soft',15,'#F8C56C',.7,.7)
   await path(hi,[(290,748,.1),(300,735,.7),(313,730,.1)],'h) Chalk Details',4,'#D5F0D7',.95,.8)
   # A small lower hooked spur gives the relic a unique silhouette and visual weight.
   await path(shadow,[(365,720,.1),(340,785,.6),(355,845,.7),(415,865,.1)],'m) RGBA 02 Thickpaint',43,'#090E13',1,.9)
   await path(bronze,[(365,730,.1),(350,785,.6),(370,830,.5),(405,842,.1)],'g) Dry Bristles',24,'#8A562D',.95,.85)
   await path(hi,[(362,762,.1),(360,796,.6),(380,820,.1)],'h) Chalk Details',7,'#D6A24E',.85,.8)
   kra=os.path.join(ROOT,'11-seven-active-days-solar-reliquary-v1.kra')
   png=os.path.join(ROOT,'11-seven-active-days-solar-reliquary-v1.png')
   await c('krita_save_export',{'document_id':doc,'kra_path':kra,'png_path':png,'overwrite':True})
   print('DOC',doc,'KRA',kra,'PNG',png)
   q=await c('krita_preview',{'document_id':doc,'max_width':1024,'max_height':1024})
   print('PREVIEW',str(q)[:500])
asyncio.run(main())