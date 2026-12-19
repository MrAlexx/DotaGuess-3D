import asyncio,json,os,math
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
ROOT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\krita-work\11-seven-active-days'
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
   d=await c('krita_document',{'action':'create','width':1024,'height':1024,'name':'11 — Звичка перемагати — painterly study','color_model':'RGBA','color_depth':'U8','profile':'sRGB-elle-V2-srgbtrc.icc','resolution':300})
   doc=d.get('document_id') or d.get('id')
   async def layer(name):
    x=await c('krita_layers',{'action':'create','document_id':doc,'name':name,'kind':'paintlayer'})
    return x.get('layer_id') or x.get('created_layer_id') or x.get('id')
   bg=await layer('01 — Глибокий фон')
   body=await layer('02 — Органічна основа та рельєф')
   bronze=await layer('03 — Патинована бронза')
   enamel=await layer('04 — Смарагдова емаль')
   days=await layer('05 — Сім вогнів днів')
   glaze=await layer('06 — Живописні лессирування')
   sparks=await layer('07 — Контрове світло та іскри')
   async def brush(preset,size,col,op=1,flow=.85):
    await c('krita_brush',{'action':'set','document_id':doc,'preset_name':preset,'brush_size':size,'foreground':col,'opacity':op,'flow':flow,'disable_pressure':False})
   async def stroke(ly,pts,preset,size,col,op=1):
    await brush(preset,size,col,op)
    await c('krita_paint_path',{'document_id':doc,'layer_id':ly,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   async def rect(ly):
    await c('krita_draw',{'shape':'rectangle','document_id':doc,'layer_id':ly,'x':0,'y':0,'width':1024,'height':1024,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#090D12'})
   await rect(bg)
   # The visual idea is a sculpted solar branch, not a clock, dial, or repeated medal.
   # Main twisted bough: thick shadow mass, then broken bronze and green enamel strokes.
   spine=[(172,720,.15),(220,635,.5),(292,565,.85),(380,510,.9),(472,468,.8),(560,432,.8),(650,380,.85),(728,310,.75),(788,225,.1)]
   await stroke(body,spine,'h) Chalk Grainy',118,'#111A1B',1)
   await stroke(body,spine,'g) Dry Textured Creases',91,'#31534A',.9)
   await stroke(enamel,[(180,696,.1),(244,621,.7),(315,560,.9),(404,510,.85),(495,466,.8),(590,421,.8),(675,360,.75),(744,285,.6),(777,240,.1)],'v) Texture Impressionism',58,'#16766A',.82)
   await stroke(enamel,[(198,665,.1),(263,601,.65),(341,540,.9),(427,493,.8),(517,451,.8),(609,405,.75),(690,344,.6)],'h) Chalk Soft',24,'#55B6A0',.75)
   # Interwoven antique-gold tendril, with dark occlusion beneath and sharp lit edge.
   tendril=[(205,748,.15),(260,685,.65),(330,630,.8),(410,590,.85),(500,552,.85),(595,510,.8),(680,450,.75),(750,380,.6),(802,300,.1)]
   await stroke(body,tendril,'h) Chalk Grainy',68,'#160F0C',1)
   await stroke(bronze,tendril,'g) Dry Textured Creases',43,'#80552E',.95)
   await stroke(bronze,[(213,729,.1),(276,671,.65),(349,618,.85),(431,577,.8),(520,539,.8),(610,496,.75),(694,436,.7),(758,367,.5)],'h) Chalk Details',12,'#E5B86B',.92)
   await stroke(bronze,[(230,744,.1),(290,693,.5),(365,647,.65),(448,608,.6),(538,571,.55),(622,529,.5)],'h) Chalk Soft',19,'#C58A48',.65)
   # Seven distinct day-seals are small leaf-like flames growing from the branch.
   nodes=[(258,618,-1),(338,557,-.7),(424,510,-.35),(515,466,0),(605,416,.3),(688,350,.7),(748,275,1)]
   for i,(x,y,tilt) in enumerate(nodes):
    # shadow socket, metallic outer flame, jewel heart
    a=[(x-23,y+18),(x-28,y-7),(x-8,y-36),(x+5,y-48),(x+14,y-19),(x+25,y+5),(x+5,y+29)]
    await stroke(days,[(xx,yy,.2 if j in (0,6) else .8) for j,(xx,yy) in enumerate(a+[a[0]])],'h) Chalk Grainy',27,'#21140F',.95)
    await stroke(days,[(x-17,y+13,.2),(x-20,y-8,.7),(x-4,y-30,.8),(x+5,y-38,.6),(x+13,y-12,.7),(x+17,y+4,.2)],'g) Dry Textured Creases',17,'#B77C3C',.95)
    await stroke(days,[(x-7,y+8,.15),(x-8,y-7,.7),(x+2,y-22,.9),(x+8,y-7,.6),(x+8,y+5,.1)],'h) Chalk Soft',12,'#F5C56D',.9)
    await stroke(days,[(x-4,y-17,.1),(x+2,y-24,.7),(x+6,y-16,.1)],'h) Chalk Details',4,'#FFF0B2',1)
   # A warm dawn flare behind the seven tokens, made of layered bristle strokes.
   for i in range(13):
    ang=-2.75+i*.22
    x=510+math.cos(ang)*120; y=500+math.sin(ang)*110
    x2=510+math.cos(ang)*185; y2=500+math.sin(ang)*175
    await stroke(glaze,[(x,y,.08),( (x+x2)/2,(y+y2)/2,.38),(x2,y2,.04)],'h) Chalk Soft',8+(i%3)*3,'#D88E45',.32)
   # Surface scumble and edge glints; directional marks follow the organic flow.
   for j in range(34):
    t=j/33
    x=220+550*t; y=690-430*t+math.sin(t*8)*18
    await stroke(glaze,[(x-10,y+8,.08),(x,y,.55),(x+13,y-9,.08)],'g) Dry Textured Creases',5+(j%3)*2,'#A5C2A4' if j%2 else '#D5A66B',.38)
   await stroke(sparks,[(180,752,.05),(192,727,.7),(218,707,.05)],'h) Chalk Soft',18,'#F4C477',.55)
   await stroke(sparks,[(736,300,.05),(762,265,.75),(775,236,.05)],'h) Chalk Soft',17,'#F9D58C',.7)
   for x,y in [(245,548),(374,465),(493,405),(624,343),(704,250),(292,704),(812,412),(155,590)]:
    await c('krita_draw',{'shape':'ellipse','document_id':doc,'layer_id':sparks,'x':x,'y':y,'width':5,'height':5,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#F6C77B'})
   kra=os.path.join(ROOT,'11-seven-active-days-organic-study.kra')
   png=os.path.join(ROOT,'11-seven-active-days-organic-study.png')
   z=await c('krita_save_export',{'document_id':doc,'kra_path':kra,'png_path':png,'overwrite':True})
   print('SAVED',json.dumps(z,ensure_ascii=False))
asyncio.run(main())