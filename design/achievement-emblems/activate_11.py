import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 async with stdio_client(StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   r=await s.call_tool('krita_document',{'action':'activate','document_id':'031a7f22-d42b-43c4-be75-6b3f07382d10'}); print(r.content)
   r=await s.call_tool('krita_state',{}); print(r.content)
asyncio.run(main())
