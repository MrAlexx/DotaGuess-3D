from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
import math, random, os
R=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'; src=Image.open(os.path.join(R,'assets','unmerge-preview.png')).convert('RGB')
# isolate the high-resolution longsword from the CC0 preview; white backdrop is removed with a soft edge matte.
crop=src.crop((10,190,190,720)).convert('RGBA'); pix=crop.load()
for y in range(crop.height):
 for x in range(crop.width):
  r,g,b,a=pix[x,y]; m=min(r,g,b); spread=max(r,g,b)-m
  # near-white backdrop only; retain white steel facets by requiring low saturation and high brightness with edge-aware softness
  if r>242 and g>242 and b>242: alpha=0
  elif r>225 and g>225 and b>225: alpha=int(255*(242-min(r,g,b))/17)
  else: alpha=255
  pix[x,y]=(r,g,b,alpha)
# trim only transparent border
bbox=crop.getbbox(); crop=crop.crop(bbox)
# clean white fringe by slightly reducing RGB toward darker steel only on semi-transparent edge pixels
p=crop.load()
for y in range(crop.height):
 for x in range(crop.width):
  r,g,b,a=p[x,y]
  if 0<a<255: p[x,y]=(max(0,int(r*.72)),max(0,int(g*.72)),max(0,int(b*.72)),a)
# final cutout sharpen and scale
sword=crop.resize((int(crop.width*1.34),int(crop.height*1.34)),Image.Resampling.LANCZOS)
sword=ImageEnhance.Contrast(sword).enhance(1.16); sword=ImageEnhance.Color(sword).enhance(1.08)
# rotate so it sweeps upward-right, dynamic diagonal
sword=sword.rotate(12,Image.Resampling.BICUBIC,expand=True)
S=1024; cx,cy=515,475
# transparent working canvas
out=Image.new('RGBA',(S,S),(0,0,0,0))
# deep crimson slash aura behind blade, with painterly tapered arcs
trail=Image.new('RGBA',(S,S)); td=ImageDraw.Draw(trail)
# layered tapered blood ribbon, following sword diagonal
for width,col in [(92,(74,8,18,38)),(54,(150,20,29,75)),(22,(235,48,42,105))]:
 td.line([(230,735),(360,590),(490,440),(625,270),(735,130)],fill=col,width=width,joint='curve')
trail=trail.filter(ImageFilter.GaussianBlur(22)); out=Image.alpha_composite(out,trail)
# sword shadow and crimson rim light
x=cx-sword.width//2; y=cy-sword.height//2
alpha=sword.getchannel('A')
shadow=Image.new('RGBA',sword.size,(4,4,8,230)); shadow.putalpha(alpha.filter(ImageFilter.GaussianBlur(24)).point(lambda v:int(v*.75)))
out.alpha_composite(shadow,(x+22,y+28))
redrim=Image.new('RGBA',sword.size,(177,22,31,255)); redrim.putalpha(alpha.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(14)).point(lambda v:int(v*.45)))
out.alpha_composite(redrim,(x,y))
out.alpha_composite(sword,(x,y))
# blood glow clustered around blade midpoint and tip
bloom=Image.new('RGBA',(S,S)); bd=ImageDraw.Draw(bloom)
for i in range(42):
 random.seed(i+11); xx=random.gauss(492,110); yy=random.gauss(450,160); rr=random.choice([3,5,8,12,17])
 bd.ellipse((xx-rr,yy-rr,xx+rr,yy+rr),fill=(214,25,35,random.randint(55,150)))
bloom=bloom.filter(ImageFilter.GaussianBlur(18)); out=Image.alpha_composite(out,bloom)
# actual crisp droplets and splashes
spl=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(spl)
random.seed(77)
for i in range(36):
 xx=random.gauss(480,135); yy=random.gauss(480,170); rr=random.choice([2,3,4,6,8])
 d.ellipse((xx-rr,yy-rr,xx+rr,yy+rr),fill=(177,17,29,random.randint(120,225)))
# blood streaks descending from lower blade edge
for pts,w in [([(412,590),(402,642),(391,683)],7), ([(473,550),(482,598),(476,628)],5), ([(540,475),(558,515),(556,548)],4)]:
 d.line(pts,fill=(119,12,24,220),width=w,joint='curve')
 for xx,yy in [pts[-1]]: d.ellipse((xx-w//2,yy-2,xx+w//2,yy+10),fill=(147,13,25,230))
out=Image.alpha_composite(out,spl)
# ruby flare at guard: small polished crimson jewel, not a flat badge
j=Image.new('RGBA',(S,S)); jd=ImageDraw.Draw(j)
jd.polygon([(515,633),(540,650),(538,681),(512,700),(486,680),(488,650)],fill=(69,8,19,245),outline=(221,161,94,255),width=5)
jd.polygon([(515,641),(533,655),(530,676),(512,690),(494,675),(496,655)],fill=(183,24,39,255))
jd.polygon([(515,644),(528,657),(512,661),(498,654)],fill=(255,111,90,230))
jd.line([(500,671),(512,685),(527,671)],fill=(95,8,22,220),width=3)
out=Image.alpha_composite(out,j)
# subtle edge glints and ember flecks around the tip
embers=Image.new('RGBA',(S,S)); ed=ImageDraw.Draw(embers)
for i in range(22):
 random.seed(200+i); xx=random.randint(640,790); yy=random.randint(100,310); rr=random.choice([2,3,4])
 ed.ellipse((xx-rr,yy-rr,xx+rr,yy+rr),fill=(255,132,76,random.randint(90,220)))
out=Image.alpha_composite(out,embers.filter(ImageFilter.GaussianBlur(2)))
out=Image.alpha_composite(out,embers)
# soft cast glow; retain transparency around silhouette
out=out.filter(ImageFilter.UnsharpMask(2,145,3))
out.save(os.path.join(R,'first-blood-asset-composite.png'))
# transparent shadow-free alternate crop preview
print('saved',out.size,'alpha extrema',out.getchannel('A').getextrema(),'sword source',crop.size)
