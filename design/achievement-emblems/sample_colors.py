import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize(); z=await s.call_tool('krita_document',{'action':'open','path':r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\reference-11.png'}); did=json.loads('\n'.join(c.text for c in z.content if hasattr(c,'text')))['affected_document_id']
   for x,y in [(515,10),(520,500),(1020,10),(1020,500),(520,250),(1000,490),(530,480),(1010,480)]:
    z=await s.call_tool('krita_canvas',{'action':'sample_color','document_id':did,'x':x,'y':y}); q=json.loads('\n'.join(c.text for c in z.content if hasattr(c,'text'))); print((x,y),q['sample']['hex'])
asyncio.run(main())
