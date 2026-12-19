import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize(); z=await s.call_tool('krita_document',{'action':'open','path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\01-first-blood.kra'}); did=json.loads('\n'.join(c.text for c in z.content if hasattr(c,'text')))['affected_document_id']; st=json.loads('\n'.join(c.text for c in (await s.call_tool('krita_state',{})).content if hasattr(c,'text'))); print([(i,l['name'],l['id']) for i,l in enumerate(st['layers'])]); lid=st['layers'][0]['id'];
   for n,a in [('select_all',{}),('fill',{'color':'#19111A'}),('deselect',{})]:
    q=await s.call_tool('krita_edit',{'action':n,'document_id':did,'layer_id':lid,**a}); print(n,'\n'.join(c.text for c in q.content if hasattr(c,'text'))[:400])
   q=await s.call_tool('krita_save_export',{'document_id':did,'kra_path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\01-first-blood.kra','png_path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\01-first-blood.png','overwrite':True}); print('\n'.join(c.text for c in q.content if hasattr(c,'text')))
asyncio.run(main())
