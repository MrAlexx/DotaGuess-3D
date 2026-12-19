import asyncio, os
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
ROOT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for name,args in [('krita_document',{'action':'list'}),('krita_brush',{'action':'list_presets','query':'chalk','limit':20}),('krita_brush',{'action':'list_presets','query':'texture','limit':20}),('krita_brush',{'action':'list_presets','query':'paint','limit':20})]:
    r=await s.call_tool(name,args); print('\n###',name,args,'\n',r.content)
 print('\nFILES:')
 for f in os.listdir(os.path.join(ROOT,'krita-work','11-seven-active-days')): print(f)
 print('\nREFS:')
 for f in os.listdir(os.path.join(ROOT,'samples-10-krita')): print(f)
asyncio.run(main())