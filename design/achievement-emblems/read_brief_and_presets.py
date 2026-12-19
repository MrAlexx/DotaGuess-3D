import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 async with stdio_client(StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for q in ['chalk','texture','paint','oil','wet','dry','bristle','pencil']:
    r=await s.call_tool('krita_brush',{'action':'list_presets','query':q,'limit':25}); print('\n',q,r.content)
asyncio.run(main())
