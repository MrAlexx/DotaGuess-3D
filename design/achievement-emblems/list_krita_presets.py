import asyncio
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   r=await s.call_tool('krita_brush',{'action':'list_presets','limit':300})
   out='\n'.join(x.text for x in r.content if hasattr(x,'text'))
   open(r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\krita-work\11-seven-active-days\presets.txt','w',encoding='utf-8').write(out)
asyncio.run(main())