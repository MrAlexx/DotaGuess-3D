import asyncio,json,os,math
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
OUT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'; DOC='9a573416-486c-42f5-87d1-1da8585f4301'
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   async def call(n,a):
    z=await s.call_tool(n,a); tx='\n'.join(c.text for c in z.content if hasattr(c,'text'))
    if z.isError: raise RuntimeError(n+': '+tx)
    try:return json.loads(tx)
    except:return {'raw':tx}
   async def layer(name):
    q=await call('krita_layers',{'action':'create','document_id':DOC,'name':name,'kind':'paintlayer'}); return q['affected_layer_id']
   metal=await layer('06 — Hand-painted steel grain')
   blood=await layer('07 — Vermilion pigment & sparks')
   gold=await layer('08 — Edge wear and warm reflected light')
   async def brush(color,preset,size,opacity=0.8,flow=0.8):
    await call('krita_brush',{'action':'set','document_id':DOC,'preset_name':preset,'brush_size':size,'opacity':opacity,'flow':flow,'foreground':color,'disable_pressure':False})
   async def stroke(ly,pts,preset,size):
    await call('krita_paint_path',{'document_id':DOC,'layer_id':ly,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   # broken, directional dry-brush marks on blade: cool reflected steel and bright bevels
   await brush('#E8E3D5','g) Dry Textured Creases',17,0.72,0.62)
   for i in range(24):
    t=i/23; x=365+300*t; y=720-360*t
    await stroke(metal,[(x-12,y+18,0.1),(x+5,y-2,0.8),(x+23,y-30,0.35)],'g) Dry Textured Creases',12+(i%4)*3)
   await brush('#8799A8','h) Chalk Grainy',23,0.65,0.55)
   for i in range(19):
    t=i/18; x=350+285*t; y=750-340*t
    await stroke(metal,[(x-10,y+12,0.1),(x+10,y-8,0.65),(x+26,y-28,0.12)],'h) Chalk Grainy',13+(i%3)*4)
   await brush('#F8EAD0','h) Chalk Details',8,0.9,0.85)
   for pts in [[(350,758),(380,718),(412,687)],[(420,681),(455,640),(480,612)],[(500,600),(540,552),(566,524)],[(590,495),(620,456),(644,425)],[(652,410),(680,365),(700,334)],[(708,320),(728,279),(744,245)]]:
    await stroke(metal,[(x,y,0.15 if k==0 else 0.75 if k==1 else 0.25) for k,(x,y) in enumerate(pts)],'h) Chalk Details',5)
   # fine dark forged scratches, chipped metal at blade edges
   await brush('#344252','g) Dry Textured Creases',11,0.65,0.6)
   for i in range(17):
    t=i/16; x=395+260*t; y=685-315*t
    await stroke(metal,[(x,y,0.1),(x+17,y-17,0.65),(x+30,y-38,0.1)],'g) Dry Textured Creases',7+(i%3)*3)
   # crimson paint scumble around the seal and core, irregular short strokes
   await brush('#E65A4B','v) Texture Impressionism',26,0.68,0.6)
   for i in range(32):
    a=2*math.pi*i/32; rr=188+(i%4)*8; x=512+rr*math.cos(a); y=510+rr*math.sin(a)
    tx=-math.sin(a); ty=math.cos(a)
    await stroke(blood,[(x-13*tx,y-13*ty,0.12),(x+4*tx,y+4*ty,0.75),(x+20*tx,y+20*ty,0.18)],'v) Texture Impressionism',12+(i%4)*4)
   await brush('#8D252C','y) Texture Crackles',28,0.48,0.5)
   for i in range(22):
    a=2*math.pi*i/22; rr=150+(i%3)*12; x=512+rr*math.cos(a); y=510+rr*math.sin(a)
    await stroke(blood,[(x-8,y-8,0.12),(x+3,y+4,0.7),(x+15,y+13,0.1)],'y) Texture Crackles',10+(i%3)*5)
   # hot scarlet flecks and molten edge lights
   await brush('#FF9A6B','h) Chalk Details',9,0.9,0.8)
   for pts in [[(408,392),(424,382),(437,381)],[(464,359),(480,350),(496,352)],[(558,350),(573,357),(584,365)],[(630,394),(646,407),(654,420)],[(669,568),(681,579),(686,594)],[(365,606),(377,591),(388,586)],[(521,693),(535,704),(550,708)]]:
    await stroke(blood,[(x,y,0.15 if k==0 else 0.65) for k,(x,y) in enumerate(pts)],'h) Chalk Details',6)
   # gold edge wear and reflected warmth along raised frame and guard
   await brush('#E6C58A','h) Chalk Grainy',16,0.72,0.6)
   for pts in [[(206,418),(222,382),(243,351)],[(280,255),(309,235),(338,225)],[(699,217),(727,237),(746,267)],[(819,426),(803,456),(798,481)],[(777,674),(748,700),(723,714)],[(611,830),(581,846),(551,849)],[(406,843),(376,825),(350,803)]]:
    await stroke(gold,[(x,y,0.12 if k==0 else 0.6) for k,(x,y) in enumerate(pts)],'h) Chalk Grainy',12)
   # fine decorative rune-like scoring on crossguard
   await brush('#F1D4A0','h) Chalk Details',5,0.9,0.9)
   for i in range(7):
    x=340+i*39; y=574+i*23
    await stroke(gold,[(x,y,0.2),(x+18,y+12,0.75),(x+28,y+18,0.1)],'h) Chalk Details',4)
   kra=os.path.join(OUT,'first-blood-krita-test.kra'); png=os.path.join(OUT,'first-blood-krita-test.png')
   print('SAVE',json.dumps(await call('krita_save_export',{'document_id':DOC,'kra_path':kra,'png_path':png,'overwrite':True}),ensure_ascii=False))
   print('STATE',json.dumps(await call('krita_state',{'document_id':DOC}),ensure_ascii=False)[:5000])
asyncio.run(main())
