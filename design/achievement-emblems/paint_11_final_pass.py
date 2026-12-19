import asyncio, math
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
OUT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\krita-work\11-seven-active-days'
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   r=await s.call_tool('krita_document',{'action':'create','width':1024,'height':1024,'name':'11 - Seven Days Solar Reliquary - Final Study','color_model':'RGBA','color_depth':'U8','profile':'sRGB-elle-V2-srgbtrc.icc','resolution':300})
   print('CREATE',r.content)
   import json
   d=(json.loads(r.content[0].text).get('document_id') or json.loads(r.content[0].text)['affected_document_id'])
   async def layer(name):
    z=await s.call_tool('krita_layers',{'action':'create','document_id':d,'name':name,'kind':'paintlayer'})
    print('LAYER',name,z.content)
    return json.loads(z.content[0].text)['affected_layer_id']
   async def brush(layer_id,preset,size,color,opacity=1,flow=.8):
    await s.call_tool('krita_brush',{'action':'set','document_id':d,'preset_name':preset,'brush_size':size,'foreground':color,'opacity':opacity,'flow':flow,'disable_pressure':False})
    return layer_id
   async def stroke(ly,preset,size,color,pts,op=1,flow=.8):
    await brush(ly,preset,size,color,op,flow)
    await s.call_tool('krita_paint_path',{'document_id':d,'layer_id':ly,'preset_name':preset,'brush_size':size,'points':[{'x':int(x),'y':int(y),'pressure':pr} for x,y,pr in pts]})
   bg=await layer('01 - Opaque midnight atmosphere')
   await s.call_tool('krita_draw',{'shape':'rectangle','document_id':d,'layer_id':bg,'x':0,'y':0,'width':1024,'height':1024,'fill_style':'ForegroundColor','foreground':'#10151b','stroke_style':'None'})
   # atmospheric painterly backdrop, no decorative clock rings
   await stroke(bg,'h) Chalk Soft',330,'#1b2932',[(500,520,.4),(540,500,.3),(570,470,.2)],.45,.45)
   await stroke(bg,'y) Texture Noise',220,'#33404a',[(480,530,.25),(560,490,.2)],.22,.3)
   body=await layer('02 - Sculpted bronze reliquary body')
   # broad organic S-shaped body: heavy crescent spine, not a pointer or dial
   spine=[(240,770,.55),(300,700,.8),(355,620,.95),(410,545,1),(470,470,1),(540,405,.95),(620,350,.85),(690,315,.65)]
   await stroke(body,'i) Wet Paint Plus (mypaint)',150,'#3b2920',spine,.95,.85)
   await stroke(body,'h) Chalk Grainy',118,'#80502c',[(250,760,.5),(315,680,.8),(380,590,.95),(450,505,1),(520,435,.95),(600,375,.8),(680,330,.55)],.95,.8)
   await stroke(body,'g) Dry Textured Creases',82,'#c18a48',[(260,745,.35),(330,665,.65),(395,575,.8),(465,490,.85),(535,420,.8),(615,365,.65),(675,335,.35)],.9,.7)
   await stroke(body,'h) Chalk Details',24,'#e0b66c',[(275,730,.4),(342,650,.7),(405,560,.8),(478,480,.8),(548,415,.7),(620,370,.5)],.8,.65)
   # shadowed lower edge and hammered bronze grain
   await stroke(body,'i) Wet Paint',52,'#171b20',[(250,795,.55),(325,725,.8),(395,640,.85),(465,555,.9),(540,480,.85),(615,420,.7),(685,385,.45)],.9,.7)
   await stroke(body,'y) Texture Noise',66,'#d29a52',[(280,710,.5),(350,625,.6),(420,535,.7),(495,455,.7),(570,395,.6),(635,355,.4)],.35,.5)
   # Seven separate day reliquary sockets: individually painted bronze collars + enamel centers
   gems=[(285,685),(350,610),(418,535),(487,463),(558,402),(625,355),(682,326)]
   settings=await layer('03 - Seven raised day settings')
   for i,(x,y) in enumerate(gems):
    # socket shadow / bronze collar painted with layered textured dabs
    await stroke(settings,'i) Wet Paint',76,'#171b20',[(x+7,y+12,.7),(x+3,y+6,.8)],.95,.85)
    await stroke(settings,'h) Chalk Grainy',66,'#5c3925',[(x,y,.8),(x+2,y-2,.8)],1,.85)
    await stroke(settings,'g) Dry Textured Creases',47,'#d29a52',[(x-9,y-10,.5),(x-2,y-14,.8),(x+9,y-7,.6)],.95,.75)
    await stroke(settings,'i) Wet Paint Plus (mypaint)',35,'#174354',[(x,y,.9),(x+2,y-2,.8)],1,.9)
    await stroke(settings,'h) Chalk Details',15,'#78b4c0',[(x-7,y-8,.5),(x-1,y-11,.8),(x+5,y-5,.4)],.95,.8)
    await stroke(settings,'h) Chalk Details',7,'#f1d49a',[(x-8,y-9,.6)],.9,.8)
   # central sun core set between the seven day tokens, physically integrated into body
   core=await layer('04 - Solar heart and reflected light')
   await stroke(core,'i) Wet Paint Plus (mypaint)',112,'#33241d',[(480,500,.7),(500,470,.8),(530,448,.8)],.95,.9)
   await stroke(core,'h) Chalk Grainy',84,'#a66b35',[(480,490,.65),(500,463,.9),(530,445,.7)],1,.9)
   await stroke(core,'i) Wet Paint',59,'#d6a24e',[(490,480,.65),(508,458,.9),(526,447,.5)],1,.85)
   await stroke(core,'h) Chalk Soft',44,'#f5d28a',[(500,470,.8),(516,454,.65)],.9,.75)
   await stroke(core,'h) Chalk Details',16,'#fff0c6',[(510,459,.8),(519,452,.55)],.95,.85)
   # controlled reflected warmth on adjacent bronze and cool steel on the underside
   await stroke(body,'h) Chalk Soft',38,'#e5ad57',[(455,510,.3),(485,475,.45),(520,440,.35)],.55,.45)
   await stroke(body,'g) Dry Textured Creases',34,'#477181',[(340,720,.3),(405,635,.45),(470,550,.45),(550,470,.3)],.55,.5)
   # engraved seams and carefully placed structural rivets
   detail=await layer('05 - Engraving, rivets and surface wear')
   for x,y in [(305,720),(375,645),(445,565),(515,495),(585,430),(650,380)]:
    await stroke(detail,'h) Chalk Details',10,'#e2b96f',[(x-4,y-4,.5),(x+3,y+2,.6)],.9,.7)
   await stroke(detail,'g) Dry Textured Creases',18,'#241c19',[(260,770,.3),(325,700,.5),(390,620,.55),(455,540,.55),(520,465,.5),(590,405,.35)],.8,.65)
   await stroke(detail,'y) Texture Crackles',32,'#ad7540',[(280,700,.35),(365,610,.5),(455,515,.55),(550,430,.45),(640,365,.3)],.28,.35)
   # asymmetric fin-like bronze clasp at upper end; not a blade, no long taper
   await stroke(body,'i) Wet Paint Plus (mypaint)',62,'#493024',[(655,350,.55),(700,315,.7),(735,300,.45),(720,340,.4)],.95,.8)
   await stroke(body,'g) Dry Textured Creases',29,'#c18a48',[(665,340,.5),(700,320,.6),(724,309,.3)],.95,.75)
   # background vignette and atmospheric embers kept sparse
   await stroke(bg,'h) Chalk Soft',190,'#070b10',[(90,920,.5),(150,900,.35),(870,150,.35)],.45,.35)
   await s.call_tool('krita_save_export',{'document_id':d,'kra_path':OUT+r'\11-seven-active-days-final-study.kra','png_path':OUT+r'\11-seven-active-days-final-study.png','overwrite':True})
   print('SAVED',d)
asyncio.run(main())

