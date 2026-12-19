import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize(); z=await s.call_tool('krita_document',{'action':'open','path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\reference-11.png'}); print('\n'.join(x.text for x in z.content if hasattr(x,'text'))[:3000]);
   z=await s.call_tool('krita_state',{}); print('\nSTATE\n'+'\n'.join(x.text for x in z.content if hasattr(x,'text'))[:3000])
asyncio.run(main())
