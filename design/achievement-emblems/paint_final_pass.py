import asyncio,json,math,os
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
D='26bc8610-e9ea-44a8-ac34-7b8af37d7aed'; OUT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize(); await s.call_tool('krita_document',{'action':'activate','document_id':D})
   async def C(n,a):
    z=await s.call_tool(n,a); t='\n'.join(c.text for c in z.content if hasattr(c,'text'))
    if z.isError: raise RuntimeError(n+': '+t)
    try:return json.loads(t)
    except:return {'raw':t}
   async def L(n):return (await C('krita_layers',{'action':'create','document_id':D,'name':n,'kind':'paintlayer'}))['affected_layer_id']
   shade=await L('17 — Sculpted shadows & reflected steel')
   paint=await L('18 — Thick paint, hammered gold & enamel')
   light=await L('19 — Final edge lights & blood glints')
   async def B(col,pre,sz,op=.8,fl=.7):await C('krita_brush',{'action':'set','document_id':D,'preset_name':pre,'brush_size':sz,'opacity':op,'flow':fl,'foreground':col,'disable_pressure':False})
   async def S(ly,pts,pre,sz):await C('krita_paint_path',{'document_id':D,'layer_id':ly,'points':[{'x':x,'y':y,'pressure':pr} for x,y,pr in pts],'preset_name':pre,'brush_size':sz})
   # Deep cool shadows and reflected ambient light break up the flat steel planes.
   await B('#263442','i) Wet Knife',28,.56,.52)
   for pts in [[(334,764),(385,714),(436,658),(475,618)],[(493,597),(544,539),(588,488),(631,430)],[(650,405),(683,354),(714,300),(739,249)],[(300,558),(335,576),(379,602),(420,628)],[(430,644),(478,671),(526,701),(566,725)],[(248,775),(273,796),(300,813)]]:
    await S(shade,[(x,y,.1 if i==0 else .7 if i==1 else .18) for i,(x,y) in enumerate(pts)],'i) Wet Knife',25)
   await B('#B9C5C8','i) Wet Bristles',22,.66,.58)
   for pts in [[(337,758),(380,718),(415,680)],[(443,649),(484,602),(521,561)],[(551,523),(592,477),(626,432)],[(649,405),(684,357),(711,315)],[(305,552),(343,570),(376,590)],[(474,660),(514,686),(551,708)]]:
    await S(paint,[(x,y,.1 if i==0 else .75 if i==1 else .12) for i,(x,y) in enumerate(pts)],'i) Wet Bristles',14)
   # Hammered and worn gold on guard, pommel and rim: irregular flecks and tiny nicks.
   await B('#8C603B','g) Dry Brushing',17,.72,.55)
   for i in range(27):
    t=i/26; x=302+320*t; y=551+191*t
    await S(paint,[(x-10,y-4,.1),(x+2,y+1,.7),(x+15,y+7,.12)],'g) Dry Brushing',11+(i%4)*3)
   await B('#F2D5A0','i) Wet Knife',8,.9,.8)
   for pts in [[(286,548),(305,548),(329,560)],[(345,571),(378,589),(405,607)],[(434,625),(469,646),(497,662)],[(522,677),(555,698),(584,716)],[(606,729),(625,744),(637,753)],[(227,760),(244,748),(260,749)]]:
    await S(light,[(x,y,.1 if i==0 else .7) for i,(x,y) in enumerate(pts)],'i) Wet Knife',6)
   # Small engraved motifs on the dark iron plate, kept asymmetrical and hand-drawn.
   await B('#9B7955','h) Chalk Details',5,.7,.65)
   for pts in [[(276,325),(298,309),(319,311),(330,326),(319,340)],[(744,326),(723,309),(702,315),(696,331)],[(769,655),(748,672),(730,669),(720,653)],[(281,659),(301,680),(322,676),(334,658)],[(430,825),(447,807),(465,812)],[(584,824),(605,808),(624,812)]]:
    await S(paint,[(x,y,.12 if i==0 else .75 if i==1 else .1) for i,(x,y) in enumerate(pts)],'h) Chalk Details',5)
   # Textured red enamel, blood droplets and sharp wet highlights.
   await B('#5A1822','i) Wet Paint',34,.6,.5)
   for pts in [[(365,445),(390,426),(418,421),(437,430)],[(588,377),(611,392),(624,413)],[(663,494),(677,518),(679,544)],[(370,580),(384,557),(401,550)],[(566,655),(588,669),(609,667)],[(444,695),(465,710),(486,713)]]:
    await S(shade,[(x,y,.1 if i==0 else .7 if i==1 else .1) for i,(x,y) in enumerate(pts)],'i) Wet Paint',22)
   await B('#FF7658','i) Wet Paint Details',10,.82,.7)
   for pts in [[(401,411),(417,401),(430,402)],[(557,369),(571,378),(581,389)],[(652,475),(660,492),(660,506)],[(365,564),(376,551),(387,546)],[(580,661),(595,670),(609,667)],[(461,704),(478,713),(490,713)]]:
    await S(light,[(x,y,.1 if i==0 else .8) for i,(x,y) in enumerate(pts)],'i) Wet Paint Details',8)
   # Final crisp glints on blade bevel, jewel and gold frame.
   await B('#FFF0D6','h) Chalk Details',5,.95,.85)
   for pts in [[(364,742),(392,710),(415,684)],[(439,656),(466,626),(486,605)],[(514,573),(544,540),(565,514)],[(588,483),(614,449),(637,419)],[(665,379),(690,344),(709,315)],[(727,276),(742,244),(753,219)],[(454,649),(461,644),(468,648)]]:
    await S(light,[(x,y,.08 if i==0 else .72 if i==1 else .1) for i,(x,y) in enumerate(pts)],'h) Chalk Details',4)
   # Fine blood pinpricks, not a cartoon splatter.
   await B('#E64A42','y) Texture Splat',12,.62,.5)
   for x,y in [(328,335),(690,356),(707,605),(347,699),(611,287),(455,292),(390,648),(686,689),(530,736)]:
    await S(light,[(x-4,y+3,.1),(x,y,.7),(x+6,y-5,.08)],'y) Texture Splat',10)
   kra=os.path.join(OUT,'first-blood-krita-test.kra'); png=os.path.join(OUT,'first-blood-krita-test.png')
   print('SAVE',json.dumps(await C('krita_save_export',{'document_id':D,'kra_path':kra,'png_path':png,'overwrite':True}),ensure_ascii=False))
   st=await C('krita_state',{'document_id':D}); print('LAYER_COUNT',len(st.get('layers',[])),'MODIFIED',st.get('document',{}).get('modified'))
asyncio.run(main())
