import asyncio
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for t in (await s.list_tools()).tools:
    if any(k in t.name for k in ['krita_draw','krita_brush','krita_layers','krita_document','krita_save_export','krita_preview','krita_paint_path']):
     print('\\n###',t.name,'\\n',t.inputSchema)
asyncio.run(main())