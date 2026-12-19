import asyncio,json,os
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
R=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'; O=os.path.join(R,'samples-10-krita')
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   async def c(n,a):
    z=await s.call_tool(n,a); t='\n'.join(x.text for x in z.content if hasattr(x,'text'))
    if z.isError: raise Exception(n+' '+t)
    try:return json.loads(t)
    except:return {}
   src=await c('krita_document',{'action':'open','path':os.path.join(R,'reference-11.png')}); sid=src['affected_document_id']; await c('krita_document',{'action':'activate','document_id':sid}); st=await c('krita_state',{}); sl=st['active_layer_id']
   await c('krita_edit',{'action':'select_rect','document_id':sid,'layer_id':sl,'x':512,'y':0,'width':512,'height':512}); await c('krita_edit',{'action':'copy','document_id':sid,'layer_id':sl})
   d=await c('krita_document',{'action':'create','width':1536,'height':1024,'name':'First Blood — Krita Final Test','color_model':'RGBA','color_depth':'U8'}); did=d['affected_document_id']
   bg=await c('krita_layers',{'action':'create','document_id':did,'name':'01 — Obsidian atmospheric ground','kind':'paintlayer'}); bgid=bg['affected_layer']['id']
   await c('krita_edit',{'action':'select_all','document_id':did,'layer_id':bgid}); await c('krita_edit',{'action':'fill','document_id':did,'layer_id':bgid,'color':'#0B0D14'}); await c('krita_edit',{'action':'deselect','document_id':did,'layer_id':bgid})
   # background light pools and stone rings
   await c('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':bgid,'x':540,'y':28,'width':456,'height':456,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#35191D'})
   await c('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':bgid,'x':566,'y':54,'width':404,'height':404,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#10141D'})
   fr=await c('krita_layers',{'action':'create','document_id':did,'name':'02 — Cracked rune frame','kind':'paintlayer'}); fid=fr['affected_layer']['id']
   pts=[(540,150),(610,30),(700,65),(770,8),(850,65),(970,150),(940,270),(980,390),(850,480),(760,455),(650,490),(540,390),(575,270)]
   await c('krita_draw',{'shape':'polygon','document_id':did,'layer_id':fid,'points':[{'x':x,'y':y} for x,y in pts],'closed':True,'fill_style':'None','stroke_style':'ForegroundColor','foreground':'#B34A3C','brush_size':7})
   art=await c('krita_layers',{'action':'create','document_id':did,'name':'03 — Dragon artifact source','kind':'paintlayer'}); aid=art['affected_layer']['id']; await c('krita_edit',{'action':'paste','document_id':did,'layer_id':aid})
   st=await c('krita_state',{}); pasted=st['active_layer_id']; print('PASTED',pasted)
   for col in ['#F0F0F0','#D9D9D9']:
    q=await c('krita_color',{'action':'replace_color','document_id':did,'layer_id':pasted,'from_color':col,'to_color':'#00000000','tolerance':15}); print('REPLACE',col,q.get('replaced_pixels'))
   await c('krita_edit',{'action':'deselect','document_id':did,'layer_id':pasted})
   top=await c('krita_layers',{'action':'create','document_id':did,'name':'04 — Ember accents','kind':'paintlayer'}); tid=top['affected_layer']['id']
   for x,y in [(560,50),(960,80),(950,450),(540,450),(760,20),(760,490)]: await c('krita_draw',{'shape':'ellipse','document_id':did,'layer_id':tid,'x':x,'y':y,'width':9,'height':9,'fill_style':'ForegroundColor','stroke_style':'None','foreground':'#E45B43'})
   await c('krita_canvas',{'action':'crop','document_id':did,'x':512,'y':0,'width':512,'height':512,'anchor':'top_left'}); await c('krita_canvas',{'action':'scale','document_id':did,'width':1024,'height':1024,'strategy':'Bicubic'})
   await c('krita_save_export',{'document_id':did,'kra_path':os.path.join(O,'01-first-blood.kra'),'png_path':os.path.join(O,'01-first-blood.png'),'overwrite':True}); print('SAVED')
asyncio.run(main())

