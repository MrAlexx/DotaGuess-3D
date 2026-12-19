import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize(); did='59a2a415-83f2-492d-b3aa-eaac25b7dcfc'; lid='b7b1df65-401a-48ec-a82a-eafe385d6cfc'
   for col in ['#FCFCFD','#D9D9DA']:
    z=await s.call_tool('krita_color',{'action':'replace_color','document_id':did,'layer_id':lid,'from_color':col,'to_color':'#00000000','tolerance':35}); print('\n'.join(c.text for c in z.content if hasattr(c,'text'))[:500])
   z=await s.call_tool('krita_edit',{'action':'deselect','document_id':did,'layer_id':lid});
   z=await s.call_tool('krita_save_export',{'document_id':did,'kra_path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\01-first-blood.kra','png_path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\01-first-blood.png','overwrite':True}); print('\n'.join(c.text for c in z.content if hasattr(c,'text')))
asyncio.run(main())
