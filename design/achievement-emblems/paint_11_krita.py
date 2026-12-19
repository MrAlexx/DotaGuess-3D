import asyncio,json,os,math
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
ROOT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\krita-work\11-seven-active-days'
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   async def call(n,a):
    r=await s.call_tool(n,a); tx='\n'.join(c.text for c in r.content if hasattr(c,'text'))
    if r.isError or tx.startswith('Error executing'): raise RuntimeError(n+': '+tx)
    try:return json.loads(tx)
    except:return {'raw':tx}
   d=await call('krita_document',{'action':'create','width':1024,'height':1024,'name':'11 — Звичка перемагати','color_model':'RGBA','color_depth':'U8','profile':'sRGB-elle-V2-srgbtrc.icc','resolution':300})
   doc=d.get('document_id') or d.get('id')
   print('DOC',doc,d)
   async def layer(name):
    q=await call('krita_layers',{'action':'create','document_id':doc,'name':name,'kind':'paintlayer'})
    lid=q.get('layer_id') or q.get('created_layer_id') or q.get('id')
    print('LAYER',name,lid)
    return lid
   async def brush(preset,size,fg,opacity=1,flow=1):
    await call('krita_brush',{'action':'set','document_id':doc,'preset_name':preset,'brush_size':size,'foreground':fg,'opacity':opacity,'flow':flow,'disable_pressure':False})
   async def poly(ly,coords,col):
    await call('krita_draw',{'shape':'polygon','document_id':doc,'layer_id':ly,'points':[{'x':x,'y':y} for x,y in coords],'closed':True,'fill_style':'ForegroundColor','stroke_style':'None','foreground':col})
   async def ell(ly,x,y,w,h,col):
    await call('krita_draw',{'shape':'ellipse','document_id':doc,'layer_id':ly,'x':x,'y':y,'width':w,'height':h,'fill_style':'ForegroundColor','stroke_style':'None','foreground':col})
   async def stroke(ly,pts,preset,size,col,op=1):
    await brush(preset,size,col,op,0.85)
    await call('krita_paint_path',{'document_id':doc,'layer_id':ly,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   bg=await layer('01 — Атмосфера та темний камінь')
   plate=await layer('02 — Релікварій семи днів')
   gold=await layer('03 — Латунні ребра та інкрустація')
   marks=await layer('04 — Сім календарних знаків')
   sun=await layer('05 — Сонячне ядро')
   paint=await layer('06 — Живописні тіні та фактура')
   light=await layer('07 — Світіння, відблиски та пил')
   # Opaque field and atmospheric brushwork
   await ell(bg,48,48,928,928,'#10141B')
   await ell(bg,75,75,874,874,'#171B22')
   await stroke(bg,[(120,760,.2),(260,850,.7),(520,900,.3),(780,830,.6),(900,700,.1)],'y) Texture Noise',115,'#25232A',.5)
   await stroke(bg,[(120,270,.2),(290,180,.6),(510,145,.2)],'v) Texture Impressionism',80,'#26303A',.35)
   # Monumental seven-day reliquary: angular stone crest, not a clock/dial
   await poly(plate,[(512,112),(690,174),(824,326),(858,516),(790,708),(650,846),(512,910),(374,846),(234,708),(166,516),(200,326),(334,174)],'#090D13')
   await poly(plate,[(512,132),(678,190),(800,334),(830,514),(768,690),(638,824),(512,880),(386,824),(256,690),(194,514),(224,334),(346,190)],'#4B4034')
   await poly(plate,[(512,154),(662,208),(778,348),(804,514),(746,674),(626,802),(512,850),(398,802),(278,674),(220,514),(246,348),(362,208)],'#1B2028')
   await poly(plate,[(512,178),(650,228),(752,360),(776,514),(722,658),(614,778),(512,820),(410,778),(302,658),(248,514),(272,360),(374,228)],'#30333A')
   await poly(plate,[(512,198),(638,246),(730,370),(750,514),(700,642),(602,750),(512,788),(422,750),(324,642),(274,514),(294,370),(386,246)],'#171C24')
   # Brass bevels on outer shoulders, broken painterly rather than clock rings
   for a,b in [([(512,142),(668,198),(790,340),(817,505)],'#B18B54'), ([(817,505),(752,680),(630,820),(512,870)],'#6F573A'), ([(512,870),(394,820),(272,680),(207,505)],'#9A7849'), ([(207,505),(234,340),(356,198),(512,142)],'#5D4A36')]:
    await stroke(gold,[(x,y,.35 if i==0 else .75) for i,(x,y) in enumerate(a)],'h) Chalk Details',9,b,.9)
   # Seven separate day tablets, rising across the center in a gentle arc.
   centers=[(310,570),(365,455),(435,375),(512,340),(589,375),(659,455),(714,570)]
   for i,(cx,cy) in enumerate(centers):
    w=78 if i not in (0,6) else 72; h=104 if i not in (0,6) else 96
    # each tablet has individual angled shoulders and bevels
    coords=[(cx-w*.45,cy-h*.50),(cx+w*.32,cy-h*.52),(cx+w*.50,cy-h*.28),(cx+w*.45,cy+h*.42),(cx,cy+h*.55),(cx-w*.48,cy+h*.34),(cx-w*.52,cy-h*.24)]
    await poly(marks,[(x+7,y+9) for x,y in coords],'#090D12')
    await poly(marks,coords,'#7C6547')
    inner=[(cx-w*.34,cy-h*.38),(cx+w*.25,cy-h*.39),(cx+w*.34,cy-h*.20),(cx+w*.31,cy+h*.30),(cx,cy+h*.39),(cx-w*.34,cy+h*.24),(cx-w*.37,cy-h*.18)]
    await poly(marks,inner,'#262B31')
    # inset day glyph, different hand-cut rune per tablet
    if i%3==0: pts=[(cx-15,cy+19),(cx-4,cy-19),(cx+5,cy+4),(cx+17,cy-22)]
    elif i%3==1: pts=[(cx-18,cy-12),(cx,cy-24),(cx+17,cy-4),(cx+4,cy+23)]
    else: pts=[(cx-18,cy+14),(cx-2,cy-20),(cx+17,cy+11)]
    await stroke(marks,[(x,y,.3 if j==0 else .8) for j,(x,y) in enumerate(pts)],'h) Chalk Details',8,'#D6A85F',.95)
    await stroke(marks,[(cx-w*.24,cy-h*.39,.4),(cx,cy-h*.44,.75),(cx+w*.19,cy-h*.36,.3)],'h) Chalk Grainy',5,'#F0D18B',.8)
   # central solar seal, not a dial: radiant sunstone set into stone
   await poly(sun,[(512,410),(556,434),(584,478),(580,532),(548,574),(512,590),(476,574),(444,532),(440,478),(468,434)],'#100F12')
   await poly(sun,[(512,422),(548,442),(570,480),(566,526),(540,558),(512,572),(484,558),(458,526),(454,480),(476,442)],'#8C5D35')
   await poly(sun,[(512,438),(540,454),(556,484),(552,520),(532,544),(512,554),(492,544),(472,520),(468,484),(484,454)],'#D49A4E')
   await ell(sun,482,464,60,60,'#F5C76E')
   await ell(sun,495,477,34,34,'#FFF0B5')
   # sun rays are organic tapered brush strokes, radiating irregularly from the sunstone
   rays=[[(512,398),(510,374),(517,355)],[(574,445),(596,429),(610,427)],[(590,512),(612,522),(622,540)],[(512,596),(504,617),(510,636)],[(434,548),(416,566),(399,568)],[(432,464),(411,450),(399,432)],[(474,418),(466,397),(470,380)]]
   for r in rays: await stroke(sun,[(x,y,.25 if j==0 else .75) for j,(x,y) in enumerate(r)],'h) Chalk Details',10,'#E9B968',.9)
   # painterly material passes: dry-brush edge wear, stone grain, bronze glazes
   for j in range(18):
    x=235+(j*31)%560; y=270+(j*47)%440
    await stroke(paint,[(x,y,.15),(x+13,y-8,.55),(x+28,y-5,.12)],'g) Dry Textured Creases',8+(j%3)*3,'#8A7965',.42)
   for j in range(12):
    x=280+j*39; y=710-(j%4)*13
    await stroke(paint,[(x,y,.12),(x+16,y-18,.5),(x+32,y-23,.08)],'v) Texture Impressionism',11,'#4A5360',.5)
   # seven warm light strokes and airborne sparks
   for i,(cx,cy) in enumerate(centers):
    await stroke(light,[(cx-22,cy-36,.1),(cx-9,cy-48,.65),(cx+11,cy-45,.1)],'h) Chalk Soft',14,'#F2B75E',.55)
    await ell(light,cx+24,cy-28,5,5,'#FFD98D')
   for pts in [[(300,310),(318,292),(337,285)],[(700,315),(718,333),(727,351)],[(240,610),(258,626),(279,630)],[(744,630),(762,615),(775,590)],[(512,250),(523,230),(520,212)]]:
    await stroke(light,[(x,y,.2 if i==0 else .7) for i,(x,y) in enumerate(pts)],'h) Chalk Details',6,'#F5C878',.8)
   await stroke(light,[(410,475,.2),(435,450,.7),(454,445,.2)],'h) Chalk Soft',18,'#FFD78B',.35)
   kra=os.path.join(ROOT,'11-seven-active-days-painterly-wip.kra')
   png=os.path.join(ROOT,'11-seven-active-days-painterly-wip.png')
   res=await call('krita_save_export',{'document_id':doc,'kra_path':kra,'png_path':png,'overwrite':True})
   print('SAVED',json.dumps(res,ensure_ascii=False))
   state=await call('krita_state',{'document_id':doc})
   print('LAYERS',[(x['name'],x['type']) for x in state.get('layers',[])])
asyncio.run(main())