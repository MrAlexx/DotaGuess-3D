import asyncio,json,os
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
DOC='d0cc2e98-32cb-4aca-bdbd-5c6fe18d4654'
ROOT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\krita-work\11-seven-active-days'
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   async def call(n,a):
    r=await s.call_tool(n,a); tx='\n'.join(c.text for c in r.content if hasattr(c,'text'))
    if r.isError or tx.startswith('Error executing'): raise RuntimeError(tx)
    try:return json.loads(tx)
    except:return {'raw':tx}
   st=await call('krita_state',{'document_id':DOC})
   ids=[x['id'] for x in st['layers']]
   # Opaque full-canvas underpainting fixes the transparent perimeter.
   await call('krita_draw',{'shape':'rectangle','document_id':DOC,'layer_id':ids[0],'x':0,'y':0,'width':1024,'height':1024,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#090D13'})
   # Add dedicated finish layers and retrieve their actual IDs.
   await call('krita_layers',{'action':'create','document_id':DOC,'name':'08 — Живописне світло та відбиття','kind':'paintlayer'})
   await call('krita_layers',{'action':'create','document_id':DOC,'name':'09 — Фактура каменю та бронзи','kind':'paintlayer'})
   st=await call('krita_state',{'document_id':DOC})
   layers=st['layers']; light=layers[-1]['id']; texture=layers[-2]['id']
   async def brush(preset,size,col,op=1):
    await call('krita_brush',{'action':'set','document_id':DOC,'preset_name':preset,'brush_size':size,'foreground':col,'opacity':op,'flow':0.85,'disable_pressure':False})
   async def path(ly,pts,preset,size,col,op=1):
    await brush(preset,size,col,op)
    await call('krita_paint_path',{'document_id':DOC,'layer_id':ly,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   # warm reflected light on each of the seven separate day tablets
   centers=[(310,570),(365,455),(435,375),(512,340),(589,375),(659,455),(714,570)]
   for i,(x,y) in enumerate(centers):
    await path(light,[(x-25,y-39,.12),(x-12,y-46,.72),(x+7,y-43,.18)],'h) Chalk Soft',16,'#F7C878',.8)
    await path(light,[(x-23,y+31,.1),(x-7,y+39,.45),(x+14,y+32,.1)],'g) Dry Textured Creases',7,'#B78A4F',.6)
   # directional glazes around the central sunstone
   await path(light,[(440,476,.12),(461,447,.55),(488,434,.12)],'i) Wet Textured Soft',24,'#EBAE58',.48)
   await path(light,[(536,438,.1),(563,456,.48),(573,482,.1)],'h) Chalk Soft',17,'#FFE3A0',.65)
   await path(light,[(465,551,.1),(486,568,.55),(512,574,.1)],'h) Chalk Soft',12,'#F5B65C',.6)
   # layered dry-brush surface grain: short directional marks, no random confetti
   for j in range(26):
    x=276+(j*23)%470; y=300+(j*37)%390
    await path(texture,[(x,y,.12),(x+9,y-4,.5),(x+19,y-2,.1)],'g) Dry Textured Creases',5+(j%3)*2,'#A18C70',.34)
   # chips and edge-catching strokes along the stone bevel
   for pts in [[(353,195),(383,181),(412,174)],[(665,201),(690,220),(707,246)],[(778,350),(789,382),(794,412)],[(746,675),(725,704),(701,725)],[(374,803),(345,778),(323,750)],[(226,510),(234,481),(246,457)]]:
    await path(texture,[(x,y,.18 if i==0 else .7) for i,(x,y) in enumerate(pts)],'h) Chalk Details',7,'#C3A06B',.75)
   # subtle engraved striations on the seven individual markers
   for x,y in centers:
    for k in range(3):
     xx=x-19+k*13; yy=y+5-k*6
     await path(texture,[(xx,yy,.1),(xx+5,yy-9,.45),(xx+12,yy-12,.08)],'g) Dry Textured Creases',4,'#C2A06B',.45)
   kra=os.path.join(ROOT,'11-seven-active-days-painterly-wip.kra')
   png=os.path.join(ROOT,'11-seven-active-days-painterly-wip.png')
   res=await call('krita_save_export',{'document_id':DOC,'kra_path':kra,'png_path':png,'overwrite':True})
   print('SAVED',json.dumps(res,ensure_ascii=False))
   print('FINAL_LAYERS',[(l['name'],l['bounds']) for l in layers])
asyncio.run(main())