import asyncio,json,os
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
ROOT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\krita-work\11-seven-active-days'
DOC='2ea57b96-e056-4bcb-bb33-848bf796e72d'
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
   await c('krita_document',{'action':'activate','document_id':DOC})
   def dummy(): pass
   async def L(n):
    q=await c('krita_layers',{'action':'create','document_id':DOC,'name':n,'kind':'paintlayer'})
    return q.get('layer_id') or q.get('created_layer_id') or q.get('id')
   gem=await L('09 — Поліроване сонячне ядро')
   metal=await L('10 — Фінальні металеві фаски')
   async def st(layer,pts,preset,size,col,op=1,flow=.85):
    await c('krita_brush',{'action':'set','document_id':DOC,'preset_name':preset,'brush_size':size,'foreground':col,'opacity':op,'flow':flow,'disable_pressure':False})
    await c('krita_paint_path',{'document_id':DOC,'layer_id':layer,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':preset,'brush_size':size})
   # Rebuild the central sun as a polished, convex cabochon with a clear light-to-shadow gradient.
   await st(gem,[(516,502,1),(518,503,1)],'b) Basic-1',176,'#29170F',1,1)
   await st(gem,[(502,488,1),(504,489,1)],'i) Wet Circle',148,'#7C3F1E',1,.95)
   await st(gem,[(492,477,1),(494,478,1)],'i) Wet Circle',112,'#B9682D',1,.95)
   await st(gem,[(478,465,1),(480,466,1)],'i) Wet Circle',76,'#D99542',.98,.9)
   await st(gem,[(466,455,1),(468,456,1)],'i) Wet Circle',38,'#F5C878',.98,.9)
   await st(gem,[(458,450,1),(459,451,1)],'h) Chalk Soft',20,'#FFF0C5',.9,.85)
   await st(gem,[(515,525,.1),(535,532,.6),(550,520,.1)],'g) Dry Brushing',9,'#6C351B',.85,.8)
   await st(gem,[(480,500,.1),(500,510,.5),(520,507,.1)],'i) Wet Paint Details',7,'#F6D58E',.85,.8)
   # Metal: long, broken edge glints follow the curved shell; no ornamental clock ticks.
   for pts in [
    [(270,625,.1),(286,575,.55),(310,525,.65),(340,480,.25)],
    [(350,465,.1),(385,420,.55),(420,395,.6),(452,382,.2)],
    [(468,360,.1),(505,355,.55),(540,365,.3)],
    [(300,670,.1),(340,695,.55),(380,704,.2)],
    [(410,700,.1),(450,680,.55),(480,655,.2)],
    [(590,360,.1),(625,390,.55),(650,425,.2)]]:
    await st(metal,pts,'h) Chalk Details',6,'#E9B86E',.92,.85)
   # Chipped dark-steel edges and cold rim-light make the construction read as thick metal.
   for pts in [
    [(255,590,.1),(270,535,.5),(300,485,.1)],
    [(330,445,.1),(370,405,.5),(410,380,.1)],
    [(455,330,.1),(510,315,.5),(565,330,.1)],
    [(640,390,.1),(675,430,.5),(690,470,.1)]]:
    await st(metal,pts,'g) Dry Textured Creases',5,'#6D8587',.82,.8)
   # Deep enamel glints on all seven day tokens.
   for x,y in [(330,535),(365,465),(420,410),(490,390),(560,410),(620,460),(635,535)]:
    await st(metal,[(x-7,y-7,.1),(x-2,y-13,.65),(x+5,y-9,.2)],'h) Chalk Details',4,'#C4E0CE',.95,.85)
   kra=os.path.join(ROOT,'11-seven-active-days-solar-calendar-v2.kra')
   png=os.path.join(ROOT,'11-seven-active-days-solar-calendar-v2.png')
   await c('krita_save_export',{'document_id':DOC,'kra_path':kra,'png_path':png,'overwrite':True})
   print('UPDATED',png)
asyncio.run(main())