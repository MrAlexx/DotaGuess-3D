import asyncio,json,os
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
OUT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'
DOC='9a573416-486c-42f5-87d1-1da8585f4301'
async def main():
 p=StdioServerParameters(command=r'C:\Users\user\AppData\Local\uv\cache\archive-v0\bvLhqebiAhzmjQNq\Scripts\krita-codex-mcp.exe',args=[])
 async with stdio_client(p) as (rd,wr):
  async with ClientSession(rd,wr) as s:
   await s.initialize()
   async def call(n,a):
    z=await s.call_tool(n,a)
    tx='\n'.join(c.text for c in z.content if hasattr(c,'text'))
    if z.isError: raise RuntimeError(n+': '+tx)
    try:return json.loads(tx)
    except:return {'raw':tx}
   async def layer(name):
    q=await call('krita_layers',{'action':'create','document_id':DOC,'name':name,'kind':'paintlayer'})
    # bridge responses include layer id in returned structure
    print('LAYER',name,json.dumps(q,ensure_ascii=False))
    return q.get('layer_id') or q.get('created_layer_id') or q.get('id')
   async def shape(sh,pts=None,x=None,y=None,w=None,h=None,fill='None',stroke='ForegroundColor',color='#FFFFFF',size=4,closed=False,ly=None):
    a={'shape':sh,'document_id':DOC,'layer_id':ly,'stroke_style':stroke,'fill_style':fill,'foreground':color,'brush_size':size,'closed':closed}
    if pts is not None:a['points']=pts
    if x is not None:a.update(x=x,y=y,width=w,height=h)
    return await call('krita_draw',a)
   async def ellipse(x,y,w,h,color,ly,fill='ForegroundColor',stroke='None',size=1):
    return await shape('ellipse',x=x,y=y,w=w,h=h,fill=fill,stroke=stroke,color=color,size=size,ly=ly)
   async def poly(coords,color,ly,fill='ForegroundColor',stroke='None',size=2):
    return await shape('polygon',pts=[{'x':x,'y':y} for x,y in coords],fill=fill,stroke=stroke,color=color,size=size,closed=True,ly=ly)
   async def path(coords,color,ly,preset='h) Chalk Details',size=8):
    pts=[{'x':x,'y':y,'pressure':pr} for x,y,pr in coords]
    return await call('krita_paint_path',{'document_id':DOC,'layer_id':ly,'points':pts,'preset_name':preset,'brush_size':size})
   # Build layered Dota-like forged medallion, kept transparent beyond silhouette.
   back=await layer('01 — Obsidian medallion')
   ring=await layer('02 — Blood seal & gold filigree')
   blade=await layer('03 — Forged sword')
   detail=await layer('04 — Steel engravings & ruby')
   glint=await layer('05 — Painterly highlights')
   # backing: angular blackened steel plaque and concentric raised rim
   await poly([(512,92),(760,180),(884,405),(842,700),(630,890),(390,890),(180,700),(140,405),(264,180)],'#171D28',back)
   await poly([(512,112),(742,196),(858,414),(818,680),(620,858),(404,858),(206,680),(166,414),(282,196)],'#4B3A2D',back)
   await poly([(512,132),(728,211),(837,421),(798,666),(612,837),(412,837),(227,666),(187,421),(296,211)],'#171C27',back)
   await poly([(512,153),(710,226),(815,430),(778,651),(600,815),(424,815),(245,651),(209,430),(314,226)],'#303847',back)
   # blood seal rings
   await ellipse(278,276,468,468,'#4B171E',ring,'ForegroundColor')
   await ellipse(302,300,420,420,'#A52B31',ring,'ForegroundColor')
   await ellipse(324,322,376,376,'#541820',ring,'ForegroundColor')
   await ellipse(344,342,336,336,'#8B2029',ring,'ForegroundColor')
   await ellipse(365,363,294,294,'#281820',ring,'ForegroundColor')
   await ellipse(382,380,260,260,'#B22E34',ring,'ForegroundColor')
   await ellipse(399,397,226,226,'#641B25',ring,'ForegroundColor')
   await ellipse(421,419,182,182,'#321923',ring,'ForegroundColor')
   # blood slash / rune core
   await poly([(442,600),(477,498),(501,526),(540,418),(562,450),(598,365),(615,488),(579,576),(548,545),(510,657),(486,621)],'#D34A42',ring)
   await poly([(476,590),(512,508),(531,538),(570,444),(581,494),(552,576),(526,555),(499,632)],'#F08A62',ring)
   # outer brass ornament ticks
   for i in range(12):
    import math
    a=math.radians(i*30-90); cx=512+224*math.cos(a); cy=510+224*math.sin(a)
    ex=512+249*math.cos(a); ey=510+249*math.sin(a)
    await shape('line',pts=[{'x':cx,'y':cy},{'x':ex,'y':ey}],color='#C49A58',ly=ring,stroke='ForegroundColor',size=7)
   # sword blade running NE, broad forged silhouette
   await poly([(248,790),(282,751),(592,393),(713,227),(777,156),(752,254),(675,457),(353,820),(310,839)],'#101722',blade)
   await poly([(278,782),(313,747),(601,404),(716,245),(759,190),(735,278),(654,464),(344,811),(316,816)],'#8795A5',blade)
   await poly([(313,747),(601,404),(716,245),(759,190),(735,278),(646,461),(344,811),(329,790)],'#D0D4D2',blade)
   await poly([(330,785),(646,461),(735,278),(759,190),(700,303),(611,450),(356,783)],'#647586',blade)
   await poly([(355,783),(611,450),(700,303),(759,190),(672,363),(584,501),(380,760)],'#AEBBC2',blade)
   await poly([(390,754),(611,450),(700,303),(759,190),(680,395),(581,539),(425,711)],'#E2DDD0',blade)
   # fuller, etched central groove
   await shape('path',pts=[{'x':365,'y':758},{'x':618,'y':472},{'x':717,'y':300},{'x':754,'y':205}],color='#3C4B5C',ly=detail,stroke='ForegroundColor',size=13)
   await shape('path',pts=[{'x':378,'y':745},{'x':620,'y':473},{'x':714,'y':302}],color='#E8E0CB',ly=detail,stroke='ForegroundColor',size=3)
   # ornate crossguard perpendicular to blade, ruby-set
   await poly([(260,554),(286,522),(340,543),(467,627),(624,720),(672,753),(648,790),(607,778),(448,684),(318,603)],'#111722',blade)
   await poly([(275,548),(300,529),(349,550),(469,625),(620,713),(651,751),(637,766),(605,753),(449,661),(326,586)],'#9A794B',blade)
   await poly([(289,550),(308,542),(354,561),(472,638),(611,720),(633,749),(613,743),(450,648),(334,575)],'#D1B078',blade)
   await poly([(299,550),(320,549),(358,568),(470,638),(595,712),(612,731),(590,723),(450,640),(339,568)],'#465363',blade)
   # grip and pommel at lower-left
   await poly([(233,763),(268,733),(337,797),(305,837),(278,842),(218,793)],'#141A24',blade)
   await poly([(244,765),(271,746),(326,800),(303,823),(285,826)],'#713D31',blade)
   for j in range(5):
    x=250+j*13;y=764+j*12
    await shape('line',pts=[{'x':x,'y':y},{'x':x+24,'y':y+10}],color='#C18A58',ly=detail,stroke='ForegroundColor',size=5)
   await ellipse(205,744,76,76,'#171D27',blade,'ForegroundColor')
   await ellipse(217,756,52,52,'#B18A50',blade,'ForegroundColor')
   await ellipse(229,768,28,28,'#7E2028',detail,'ForegroundColor')
   # guard jewel + tiny filigree
   await ellipse(438,632,50,50,'#281923',detail,'ForegroundColor')
   await ellipse(447,641,32,32,'#C83C3E',detail,'ForegroundColor')
   await poly([(463,644),(470,654),(463,669),(454,656)],'#FFB17A',detail)
   # brushwork texture on blade, metal, ring and red seal
   for i in range(16):
    x=390+i*16; y=700-i*19
    await path([(x,y,0.25),(x+20,y-28,0.65),(x+39,y-53,0.12)],'#F0E7D2',glint,'h) Chalk Details',5+(i%3)*2)
   for i in range(14):
    x=350+i*18; y=390+(i%4)*21
    await path([(x,y,0.15),(x+25,y-10,0.55),(x+45,y-25,0.1)],'#E46B54',glint,'h) Chalk Grainy',6)
   # painterly rim glints / chips
   for coords in [[(190,414),(205,392),(222,386)],[(270,220),(294,207),(318,204)],[(700,210),(723,224),(736,244)],[(812,420),(798,445),(794,468)],[(770,680),(748,700),(727,706)],[(405,835),(428,822),(449,819)]]:
    await path([(x,y,0.2 if k==0 else 0.55) for k,(x,y) in enumerate(coords)],'#E1B878',glint,'h) Chalk Details',6)
   # small red sparks around the seal
   for x,y,sz in [(334,315,10),(701,352,8),(682,665,9),(350,685,7),(600,270,6),(450,270,7)]:
    await ellipse(x,y,sz,sz,'#F16A51',glint,'ForegroundColor')
   kra=os.path.join(OUT,'first-blood-krita-test.kra'); png=os.path.join(OUT,'first-blood-krita-test.png')
   res=await call('krita_save_export',{'document_id':DOC,'kra_path':kra,'png_path':png,'overwrite':True})
   print('SAVE',json.dumps(res,ensure_ascii=False))
   prev=await call('krita_preview',{'document_id':DOC,'max_width':900,'max_height':900})
   print('PREVIEW',json.dumps(prev,ensure_ascii=False)[:1500])
asyncio.run(main())
