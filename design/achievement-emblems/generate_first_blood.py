from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageEnhance
import math, random, os
ROOT=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'
AS=os.path.join(ROOT,'assets','fantasy_rpg_icons')
SRC=Image.open(os.path.join(AS,'icon_swordblood.png')).convert('RGBA')
S=1024; random.seed(14)
def grad_bg(c1,c2):
 im=Image.new('RGB',(S,S)); p=im.load()
 for y in range(S):
  for x in range(S):
   r=math.sqrt(((x-S/2)*.92)**2+((y-S/2)*1.08)**2)/(S*.72); t=max(0,min(1,r))
   v=random.uniform(-4,4)
   p[x,y]=tuple(max(0,min(255,int(c1[k]*(1-t)+c2[k]*t+v))) for k in range(3))
 return im.convert('RGBA')
def metal_ring(draw,box,outer,inner,accent):
 draw.ellipse(box,fill=outer,outline=(8,10,13,255),width=20)
 x0,y0,x1,y1=box; pad=24
 draw.ellipse((x0+pad,y0+pad,x1-pad,y1-pad),fill=inner,outline=accent,width=10)
 # segmented radial rivets and radial engravings
 cx=(x0+x1)/2; cy=(y0+y1)/2; rr=(x1-x0)/2-18
 for i in range(48):
  a=2*math.pi*i/48; x=cx+rr*math.cos(a); y=cy+rr*math.sin(a)
  r=7 if i%4 else 10
  col=(230,190,123,255) if i%4==0 else (76,54,43,255)
  draw.ellipse((x-r,y-r,x+r,y+r),fill=col,outline=(20,17,16,255),width=2)
  if i%2==0:
   x2=cx+(rr-30)*math.cos(a); y2=cy+(rr-30)*math.sin(a)
   draw.line((x,y,x2,y2),fill=(160,119,73,130),width=3)
def compose(style):
 if style==0:
  bg=grad_bg((32,26,27),(5,8,13)); gold=(197,145,79,255); dark=(52,39,34,255); red=(132,25,33,255)
 elif style==1:
  bg=grad_bg((38,21,24),(8,7,12)); gold=(219,173,99,255); dark=(40,35,37,255); red=(162,28,38,255)
 else:
  bg=grad_bg((19,28,34),(5,7,12)); gold=(177,143,98,255); dark=(35,43,48,255); red=(120,23,35,255)
 # noise texture and vignette in background
 px=bg.load()
 for y in range(S):
  for x in range(S):
   r=math.sqrt((x-512)**2+(y-512)**2)/720; v=int(16*max(0,1-r))
   if v: 
    R,G,B,A=px[x,y]; px[x,y]=(min(255,R+v),min(255,G+v//2),min(255,B+v//3),A)
 # aura behind emblem
 aura=Image.new('RGBA',(S,S)); ad=ImageDraw.Draw(aura)
 for rad,alpha in [(450,14),(400,18),(350,22),(300,28)]: ad.ellipse((512-rad,512-rad,512+rad,512+rad),fill=(*red[:3],alpha))
 aura=aura.filter(ImageFilter.GaussianBlur(48)); bg=Image.alpha_composite(bg,aura)
 d=ImageDraw.Draw(bg)
 # outer silhouette: ornate medallion
 if style==1:
  # shield silhouette built as layered polygon
  pts=[(512,92),(820,220),(790,600),(512,902),(234,600),(204,220)]
  d.polygon([(x+15,y+24) for x,y in pts],fill=(0,0,0,210))
  d.polygon(pts,fill=dark,outline=(9,9,11,255),width=16)
  d.line(pts+[pts[0]],fill=gold,width=12,joint='curve')
  d.line([(512,125),(780,242),(754,583),(512,855),(270,583),(244,242),(512,125)],fill=(94,64,45,255),width=9,joint='curve')
  d.ellipse((250,230,774,754),fill=(8,13,20,255),outline=gold,width=20)
  box=(242,222,782,762)
 else:
  d.ellipse((114,114,914,914),fill=(0,0,0,190))
  box=(112,102,912,902)
  metal_ring(d,box,dark,(19,22,29,255),gold)
  d.ellipse((180,180,844,844),outline=(10,10,13,255),width=18)
  d.ellipse((198,198,826,826),outline=red,width=8)
 # central art window: upscale original, clipped to circular mask
 art=SRC.resize((650,650),Image.Resampling.LANCZOS)
 # increase contrast/sharpness subtly
 art=ImageEnhance.Contrast(art).enhance(1.18); art=ImageEnhance.Color(art).enhance(1.22)
 mask=Image.new('L',(650,650)); md=ImageDraw.Draw(mask); md.ellipse((0,0,649,649),fill=255)
 art.putalpha(mask)
 bg.alpha_composite(art,(187,187))
 d=ImageDraw.Draw(bg)
 # inset gold lip and broken red arc around sword
 d.ellipse((180,180,844,844),outline=(12,10,10,255),width=20)
 d.ellipse((190,190,834,834),outline=gold,width=8)
 d.arc((205,205,819,819),198,326,fill=(255,91,66,255),width=11)
 d.arc((205,205,819,819),18,143,fill=(105,31,36,255),width=9)
 # blood rune / first-strike mark near impact point
 d.line([(708,650),(770,700),(730,772)],fill=(83,12,22,255),width=22,joint='curve')
 d.line([(704,644),(765,695),(726,765)],fill=(239,66,54,255),width=8,joint='curve')
 # engraved radial ticks and corner rivets
 for i in range(24):
  a=2*math.pi*i/24; cx=512+405*math.cos(a); cy=512+405*math.sin(a)
  r=8 if i%3 else 13
  d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=gold,outline=(30,20,17,255),width=3)
 # blood flecks clustered to the lower right, with blur glow behind
 flecks=Image.new('RGBA',(S,S)); fd=ImageDraw.Draw(flecks)
 for i in range(45):
  x=random.gauss(700,90); y=random.gauss(680,105); rr=random.choice([2,3,4,6,8])
  fd.ellipse((x-rr,y-rr,x+rr,y+rr),fill=(230,43,43,random.randint(100,220)))
 bg=Image.alpha_composite(bg,flecks.filter(ImageFilter.GaussianBlur(9)))
 bg=Image.alpha_composite(bg,flecks)
 # final vignette and sharpness
 vign=Image.new('L',(S,S)); vp=vign.load()
 for y in range(S):
  for x in range(S):
   r=math.sqrt((x-512)**2+(y-512)**2)/(S*.72); vp[x,y]=int(255*max(.25,1-.72*r**2))
 shade=Image.new('RGBA',(S,S),(0,0,0,0)); shade.putalpha(ImageChops.invert(vign).point(lambda v:int(v*.35)))
 bg=Image.alpha_composite(bg,shade).filter(ImageFilter.UnsharpMask(2,130,3))
 out=os.path.join(ROOT,f'first-blood-concept-{style+1}.png'); bg.save(out)
 return bg
ims=[compose(i) for i in range(3)]
# comparison sheet
sheet=Image.new('RGB',(1536,600),(14,15,19)); dr=ImageDraw.Draw(sheet)
for i,im in enumerate(ims):
 thumb=im.resize((480,480),Image.Resampling.LANCZOS); x=24+i*512; sheet.paste(thumb,(x,20)); dr.text((x+8,520),f'CONCEPT {i+1}',fill=(230,210,180))
sheet.save(os.path.join(ROOT,'first-blood-concepts-review.jpg'),quality=94)
print('CREATED',*[os.path.join(ROOT,f'first-blood-concept-{i+1}.png') for i in range(3)],os.path.join(ROOT,'first-blood-concepts-review.jpg'))
