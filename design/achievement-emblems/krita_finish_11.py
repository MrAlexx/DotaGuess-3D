import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for n,a in [('krita_document',{'action':'list'}),('krita_layers',{'action':'read','response_mode':'full'})]:
    r=await s.call_tool(n,a)
    print(n)
    for c in r.content:
     if hasattr(c,'text'): print(c.text)
asyncio.run(main())