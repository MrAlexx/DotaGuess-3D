import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize(); z=await s.call_tool('krita_preview',{'document_id':'9edfa60a-7b6c-43f0-919c-72adb31efb34','max_width':900,'max_height':900})
   for c in z.content:
    if hasattr(c,'text'): print(c.text[:1000])
asyncio.run(main())
