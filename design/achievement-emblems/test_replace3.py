import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize(); z=await s.call_tool('krita_document',{'action':'open','path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\03-twenty-five-wins.kra'}); did=json.loads('\n'.join(c.text for c in z.content if hasattr(c,'text')))['affected_document_id'];
   st=json.loads('\n'.join(c.text for c in (await s.call_tool('krita_state',{})).content if hasattr(c,'text'))); lid=st['layers'][4]['id'];
   for col in ['#F0F0F0','#D9D9D9']:
    z=await s.call_tool('krita_color',{'action':'replace_color','document_id':did,'layer_id':lid,'from_color':col,'to_color':'#0B0E15','tolerance':15}); print('\n'.join(c.text for c in z.content if hasattr(c,'text'))[:300])
   await s.call_tool('krita_edit',{'action':'deselect','document_id':did,'layer_id':lid});
   await s.call_tool('krita_save_export',{'document_id':did,'kra_path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\03-twenty-five-wins.kra','png_path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\03-twenty-five-wins.png','overwrite':True})
asyncio.run(main())
