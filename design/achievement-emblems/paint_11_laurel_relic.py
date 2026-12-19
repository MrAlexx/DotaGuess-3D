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
   d=await c('krita_document',{'action':'create','width':1024,'height':1024,'name':'11 — Звичка перемагати — laurel relic','color_model':'RGBA','color_depth':'U8','profile':'sRGB-elle-V2-srgbtrc.icc','resolution':300})
   doc=d.get('document_id') or d.get('id')
   async def L(name):
    q=await c('krita_layers',{'action':'create','document_id':doc,'name':name,'kind':'paintlayer'})
    return q.get('layer_id') or q.get('created_layer_id') or q.get('id')
   bg=await L('01 — Темне тло')
   shadow=await L('02 — Глибокі тіні та силует')
   metal=await L('03 — Стара золота бронза')
   leaf=await L('04 — Смарагдова емаль семи листків')
   engrave=await L('05 — Прожилки, гравіювання та сколи')
   light=await L('06 — Світлові лессирування')
   async def brush(preset,size,col,op=1,flow=.85):
    await c('krita_brush',{'action':'set','document_id':doc,'preset_name':preset,'brush_size':size,'foreground':col,'opacity':op,'flow':flow,'disable_pressure':False})
   async def path(ly,pts,preset,size,col,op=1):
    await brush(preset,size,col,op)
    await c('krita_paint_path',{'document_id':doc,'layer_id':ly,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   async def poly(ly,pts,col):
    await c('krita_draw',{'shape':'polygon','document_id':doc,'layer_id':ly,'points':[{'x':x,'y':y} for x,y in pts],'closed':True,'fill_style':'ForegroundColor','stroke_style':'None','foreground':col})
   async def ell(ly,x,y,w,h,col):
    await c('krita_draw',{'shape':'ellipse','document_id':doc,'layer_id':ly,'x':x,'y':y,'width':w,'height':h,'fill_style':'ForegroundColor','stroke_style':'None','foreground':col})
   # opaque ground
   await c('krita_draw',{'shape':'rectangle','document_id':doc,'layer_id':bg,'x':0,'y':0,'width':1024,'height':1024,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#080D13'})
   await path(bg,[(70,790,.1),(230,700,.3),(440,670,.2),(660,720,.25),(930,600,.1)],'v) Texture Impressionism',170,'#111B24',.35)
   await path(bg,[(170,250,.1),(370,170,.25),(650,190,.2),(850,300,.1)],'h) Chalk Soft',110,'#101E24',.25)
   # Sculpted branch: heavy dark bronze core with a rising, asymmetric laurel silhouette.
   spine=[(260,810,.1),(320,720,.55),(390,620,.8),(455,510,.9),(530,405,.85),(610,300,.8),(705,205,.65),(770,155,.1)]
   await path(shadow,spine,'h) Chalk Grainy',105,'#08090B',1)
   await path(metal,spine,'g) Dry Textured Creases',76,'#70451F',.95)
   await path(metal,[(274,791,.1),(339,699,.65),(407,595,.9),(473,490,.9),(548,386,.85),(624,286,.8),(710,203,.6)],'h) Chalk Details',23,'#C18A43',.9)
   await path(metal,[(280,770,.1),(348,681,.65),(418,576,.85),(484,471,.85),(558,368,.8),(635,271,.65)],'h) Chalk Soft',12,'#F0C77B',.8)
   # Stem fork and seven sculpted leaves, alternating like a victory laurel.
   leaves=[
    ((350,690),(-1,-.25),92,142),
    ((420,592),(1,-.45),88,137),
    ((475,500),(-1,-.35),86,132),
    ((548,407),(1,-.48),84,130),
    ((615,315),(-1,-.4),82,126),
    ((690,235),(1,-.45),78,118),
    ((754,170),(-1,-.35),72,108)]
   for i,((cx,cy),(side,slant),w,h) in enumerate(leaves):
    # blade-like organic leaf contour, with a raised dark socket
    tip=(cx+side*w*.72,cy-h*.56)
    pts=[(cx-5,cy+8),(cx-side*w*.28,cy-h*.18),(cx+side*w*.20,cy-h*.46),tip,(cx+side*w*.18,cy-h*.16),(cx+5,cy+8)]
    await poly(shadow,[(x+9,y+12) for x,y in pts],'#07090B')
    await poly(metal,pts,'#4D341F')
    inner=[(cx-2,cy+1),(cx-side*w*.22,cy-h*.18),(cx+side*w*.17,cy-h*.42),(tip[0]-side*8,tip[1]+10),(cx+side*w*.10,cy-h*.12)]
    await poly(leaf,inner,'#07564D')
    # layered enamel glazes and sculptural edge highlights
    await path(leaf,[(cx,cy+1,.12),(cx+side*w*.12,cy-h*.19,.65),(tip[0]-side*7,tip[1]+15,.08)],'v) Texture Impressionism',21,'#138C78',.82)
    await path(leaf,[(cx-2,cy-2,.08),(cx+side*w*.08,cy-h*.18,.75),(tip[0]-side*12,tip[1]+24,.06)],'h) Chalk Soft',8,'#69C5A2',.75)
    # gold midrib and fine side veins
    await path(engrave,[(cx,cy+3,.1),(cx+side*w*.08,cy-h*.19,.7),(tip[0]-side*7,tip[1]+12,.08)],'h) Chalk Details',5,'#D8AC62',.9)
    for k in range(3):
     t=.22+k*.18
     bx=cx+side*w*.08*t; by=cy-h*.19*t
     ex=bx-side*(13+k*2); ey=by-h*.12
     await path(engrave,[(bx,by,.1),(ex,ey,.45),(ex-side*5,ey-4,.08)],'g) Dry Textured Creases',4,'#A7C8A0',.62)
    # bright golden collar at leaf base
    await path(metal,[(cx-10,cy+5,.1),(cx,cy-3,.7),(cx+13,cy-13,.1)],'h) Chalk Details',8,'#F0C77B',.8)
   # Seven small raised sun-gold studs, one on each leaf base, distinct count cue.
   for (cx,cy),_,w,h in leaves:
    await ell(metal,cx-5,cy-8,13,13,'#E7B765')
    await ell(light,cx-2,cy-5,6,6,'#FFF0B5')
   # Lower root clasp: sculpted, angular bronze knot, not a round medal.
   clasp=[(205,790),(240,752),(285,755),(322,788),(315,834),(276,866),(231,845)]
   await poly(shadow,[(x+8,y+10) for x,y in clasp],'#05080C')
   await poly(metal,clasp,'#714821')
   await poly(metal,[(218,791),(245,765),(282,767),(306,790),(301,827),(274,850),(239,834)],'#B27A39')
   await poly(engrave,[(235,792),(253,779),(278,781),(291,797),(286,820),(270,835),(246,824)],'#22282A')
   await path(engrave,[(239,800,.1),(258,788,.7),(278,792,.1)],'h) Chalk Details',5,'#F0C77B',.9)
   # dramatic warm/cool reflected lighting on edges and enamel
   await path(light,[(315,708,.08),(350,661,.5),(390,612,.08)],'h) Chalk Soft',28,'#F0B45E',.42)
   await path(light,[(449,535,.08),(477,488,.5),(516,439,.08)],'h) Chalk Soft',24,'#F6C978',.45)
   await path(light,[(610,315,.08),(652,269,.5),(690,228,.08)],'h) Chalk Soft',20,'#F7C978',.42)
   await path(light,[(330,737,.08),(405,634,.45),(472,531,.08)],'g) Dry Textured Creases',9,'#4BA99B',.45)
   # tiny controlled floating embers, kept subordinate to the silhouette
   for x,y,r in [(188,630,5),(286,500,4),(550,250,4),(830,345,5),(780,540,3),(430,280,3),(190,880,3)]:
    await ell(light,x,y,r,r,'#E9A85A')
   kra=os.path.join(ROOT,'11-seven-active-days-laurel-relic.kra')
   png=os.path.join(ROOT,'11-seven-active-days-laurel-relic.png')
   z=await c('krita_save_export',{'document_id':doc,'kra_path':kra,'png_path':png,'overwrite':True})
   print('SAVED',json.dumps(z,ensure_ascii=False))
asyncio.run(main())