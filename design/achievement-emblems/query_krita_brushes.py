import asyncio
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for q in ['texture','chalk','paint','dry','oil']:
    r=await s.call_tool('krita_brush',{'action':'list_presets','query':q,'limit':30})
    print('\nQUERY',q, str(r)[:6000])
asyncio.run(main())