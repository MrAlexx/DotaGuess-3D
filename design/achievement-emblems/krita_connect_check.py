import asyncio
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   r=await s.call_tool('krita_document',{'action':'activate','document_id':'5538c21e-e56f-49db-8ef7-7a1403667df2'})
   print('ACTIVATE','\\n'.join(c.text for c in r.content if hasattr(c,'text')),r.isError)
   r=await s.call_tool('krita_state',{'document_id':'5538c21e-e56f-49db-8ef7-7a1403667df2'})
   print('STATE','\\n'.join(c.text for c in r.content if hasattr(c,'text')),r.isError)
asyncio.run(main())