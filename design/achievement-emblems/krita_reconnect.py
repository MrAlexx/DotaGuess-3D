import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for name,args in [
    ('krita_document',{'action':'list'}),
    ('krita_state',{}),
    ('krita_layers',{'action':'read'}),
    ('krita_brush',{'action':'list_presets','query':'chalk','limit':30}),
    ('krita_brush',{'action':'list_presets','query':'texture','limit':30}),
    ('krita_brush',{'action':'list_presets','query':'paint','limit':30})
   ]:
    try:
     r=await s.call_tool(name,args)
     print('\\n###',name,args)
     for c in r.content:
      if hasattr(c,'text'): print(c.text[:16000])
    except Exception as e: print('ERR',repr(e))
asyncio.run(main())