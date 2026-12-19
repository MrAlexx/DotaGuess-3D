import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
async def main():
    p = StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe', args=[])
    async with stdio_client(p) as (rd, wr):
        async with ClientSession(rd, wr) as s:
            await s.initialize()
            tools = await s.list_tools()
            for t in tools.tools:
                print("\\nTOOL", t.name, "\\n", t.inputSchema)
            for name in ['krita_document','krita_state']:
                try:
                    args = {'action':'activate','document_id':'5538c21e-e56f-49db-8ef7-7a1403667df2'} if name == 'krita_document' else {'document_id':'5538c21e-e56f-49db-8ef7-7a1403667df2'}
                    r = await s.call_tool(name,args)
                    print('\\nRESULT',name,[(getattr(c,'text',str(c))) for c in r.content])
                except Exception as e: print('ERR',name,repr(e))
asyncio.run(main())