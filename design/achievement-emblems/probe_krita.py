import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for name,args in [('krita_state',{}),('krita_document',{'action':'compatibility'}),('krita_brush',{'action':'list_presets','query':'chalk','limit':15}),('krita_brush',{'action':'list_presets','query':'texture','limit':15})]:
    z=await s.call_tool(name,args); print('\n###',name,args); print('\n'.join(c.text for c in z.content if hasattr(c,'text')))
asyncio.run(main())
