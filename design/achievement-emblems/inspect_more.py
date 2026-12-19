import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for t in (await s.list_tools()).tools:
    if t.name in ['krita_edit','krita_canvas','krita_paint_path','krita_color']:
     print('\n###',t.name);print(json.dumps(t.inputSchema,ensure_ascii=False))
asyncio.run(main())
