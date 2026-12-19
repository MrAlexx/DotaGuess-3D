import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
P=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe'
FILES=[r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\krita-work\11-seven-active-days\11-seven-active-days-final-study.kra',r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\samples-10-krita\10-three-active-days.png']
async def main():
 async with stdio_client(StdioServerParameters(command=P,args=[])) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for f in FILES:
    r=await s.call_tool('krita_document',{'action':'open','path':f}); print('OPEN',f,r.content)
   r=await s.call_tool('krita_state',{}); print('STATE',r.content)
asyncio.run(main())
