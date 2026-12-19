import asyncio
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for name,args in [('krita_document',{'action':'create','width':1024,'height':1024,'name':'First Blood — Krita Native Painting','color_model':'RGBA','color_depth':'U8','resolution':300}),('krita_state',{}),('krita_brush',{'action':'list_presets','query':'Chalk','limit':30}),('krita_brush',{'action':'list_presets','query':'Texture','limit':30}),('krita_brush',{'action':'list_presets','query':'Oil','limit':20})]:
    z=await s.call_tool(name,args); print('\n###',name); print('\n'.join(c.text for c in z.content if hasattr(c,'text')))
asyncio.run(main())
