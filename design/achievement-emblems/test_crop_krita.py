import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   async def c(n,a):
    z=await s.call_tool(n,a); t='\n'.join(x.text for x in z.content if hasattr(x,'text'))
    if z.isError: raise Exception(t)
    try:return json.loads(t)
    except:print(n,t[:800]);return {}
   doc=await c('krita_document',{'action':'create','width':1024,'height':1024,'name':'First Blood — test crop','color_model':'RGBA','color_depth':'U8'})
   did=doc.get('affected_document_id') or doc.get('document_id')
   print('DOC',did)
   lay=await c('krita_layers',{'action':'create','document_id':did,'name':'Imported dragon head','kind':'paintlayer'})
   print('LAYER',lay)
   lid=lay.get('layer_id') or lay.get('created_layer_id') or lay.get('id')
   print('LID',lid)
   print('PASTE',await c('krita_edit',{'action':'paste','document_id':did,'layer_id':lid}))
   st=await c('krita_state',{}); print('STATE',json.dumps({'doc':st.get('document_id'),'layers':st.get('layers')},ensure_ascii=False)[:3000])
   pr=await c('krita_preview',{'document_id':did,'max_width':600,'max_height':600}); print('PREVIEW',str(pr)[:300])
asyncio.run(main())
