import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for t in (await s.list_tools()).tools:
    if 'document' in t.name or t.name=='krita_state': print(t.name,json.dumps(t.inputSchema))
   for n in ['krita_state','krita_document']:
    try:
     z=await s.call_tool(n,{}); print(n,'\n'.join(c.text for c in z.content if hasattr(c,'text'))[:5000])
    except Exception as e:print(type(e).__name__,e)
asyncio.run(main())
