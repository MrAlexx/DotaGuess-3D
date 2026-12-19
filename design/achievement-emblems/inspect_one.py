import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize(); z=await s.call_tool('krita_document',{'action':'open','path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\01-first-blood.kra'}); q=json.loads('\n'.join(c.text for c in z.content if hasattr(c,'text'))); did=q['affected_document_id'];
   z=await s.call_tool('krita_state',{}); st=json.loads('\n'.join(c.text for c in z.content if hasattr(c,'text'))); print('DOC',did); print([(l['name'],l['id'],l['bounds']) for l in st['layers']]);
asyncio.run(main())
