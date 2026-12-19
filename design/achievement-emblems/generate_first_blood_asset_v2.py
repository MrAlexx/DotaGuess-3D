from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
import math,random,os
R=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'; src=Image.open(os.path.join(R,'assets','unmerge-preview.png')).convert('RGB')
c=src.crop((8,185,190,725)).convert('RGBA'); p=c.load()
for y in range(c.height):
 for x in range(c.width):
  r,g,b,a=p[x,y]; w=min(r,g,b)
  # pure white studio backdrop; retain most near-white facets on the blade
  if r>249 and g>249 and b>249: al=0
  elif r>238 and g>238 and b>238: al=int(255*(250-min(r,g,b))/12)
  else: al=255
  p[x,y]=(r,g,b,al)
alpha=c.getchannel('A'); box=alpha.getbbox(); c=c.crop(box)
# remove white fringe from partially transparent boundary
p=c.load()
for y in range(c.height):
 for x in range(c.width):
  r,g,b,a=p[x,y]
  if 0<a<255:
   k=a/255; p[x,y]=(int(max(0,(r-255*(1-k)) / max(k,.01))),int(max(0,(g-255*(1-k))/max(k,.01))),int(max(0,(b-255*(1-k))/max(k,.01))),a)
# Scale sword with enough space for a strong silhouette
h=770; w=int(c.width*h/c.height); sword=c.resize((w,h),Image.Resampling.LANCZOS).rotate(7,Image.Resampling.BICUBIC,expand=True)
sword=ImageEnhance.Contrast(sword).enhance(1.12)
S=1024; out=Image.new('RGBA',(S,S)); x=(S-sword.width)//2+5; y=(S-sword.height)//2-5
# restrained red backlight tightly following the cutout
al=sword.getchannel('A'); glow=Image.new('RGBA',sword.size,(145,12,25,0)); glow.putalpha(al.filter(ImageFilter.GaussianBlur(22)).point(lambda v:int(v*.30))); out.alpha_composite(glow,(x,y))
shadow=Image.new('RGBA',sword.size,(0,0,0,0)); shadow.putalpha(al.filter(ImageFilter.GaussianBlur(13)).point(lambda v:int(v*.45))); out.alpha_composite(shadow,(x+12,y+17)); out.alpha_composite(sword,(x,y))
# Blood ribbon, thinner and irregular, following blade edge rather than filling the canvas
ribbon=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(ribbon)
for width,col in [(42,(94,7,20,35)),(19,(178,18,32,65)),(6,(239,51,47,90))]:
 d.line([(315,735),(397,615),(465,480),(535,340),(615,185)],fill=col,width=width,joint='curve')
ribbon=ribbon.filter(ImageFilter.GaussianBlur(13)); out=Image.alpha_composite(ribbon,out)
# scattered tapered flecks around lower third, not round confetti
flecks=Image.new('RGBA',(S,S)); fd=ImageDraw.Draw(flecks); random.seed(42)
for i in range(28):
 xx=random.randint(340,710); yy=random.randint(420,790); ln=random.randint(5,17); wd=random.randint(2,5)
 fd.line((xx,yy,xx+ln,yy-random.randint(3,15)),fill=(156,15,27,random.randint(110,210)),width=wd)
# blood drops beneath the guard
for xx,yy,rr in [(375,710,7),(648,690,5),(420,780,4),(690,585,4),(345,620,3)]:
 fd.ellipse((xx-rr,yy-rr,xx+rr,yy+rr),fill=(150,13,26,200)); fd.polygon([(xx-rr,yy),(xx,yy+rr*2),(xx+rr,yy)],fill=(150,13,26,190))
out=Image.alpha_composite(out,flecks)
# crimson glint on the blade, narrow streaks, retain original gem/hilt details
shine=Image.new('RGBA',(S,S)); sd=ImageDraw.Draw(shine)
sd.line([(445,225),(472,335),(500,445)],fill=(255,95,77,120),width=5)
sd.line([(483,430),(501,480),(518,525)],fill=(255,190,150,75),width=3)
out=Image.alpha_composite(out,shine.filter(ImageFilter.GaussianBlur(4)))
out=Image.alpha_composite(out,shine)
out=out.filter(ImageFilter.UnsharpMask(1.8,120,2))
out.save(os.path.join(R,'first-blood-asset-composite-v2.png'))
print('crop',box,'cutout',c.size,'scaled',sword.size,'alpha',out.getchannel('A').getextrema())
