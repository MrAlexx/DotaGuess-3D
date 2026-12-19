import asyncio,json
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   for t in (await s.list_tools()).tools:
    if t.name in ['krita_layers','krita_brush','krita_draw','krita_paint_path','krita_save_export','krita_preview']:
     print('\n###',t.name,json.dumps(t.inputSchema,ensure_ascii=False))
   for q in ['Airbrush','Oil','Wet','Texture','Watercolor','Dry','Charcoal','Paint']: 
    z=await s.call_tool('krita_brush',{'action':'list_presets','query':q,'limit':20})
    print('\nPRESETS',q, '\n'.join(c.text for c in z.content if hasattr(c,'text'))[:3500])
asyncio.run(main())
