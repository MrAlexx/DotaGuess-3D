from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
from collections import deque
import random,os
R=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems'; src=Image.open(os.path.join(R,'assets','unmerge-preview.png')).convert('RGB')
c=src.crop((8,185,190,725)).convert('RGBA'); w,h=c.size; pix=c.load(); seen=bytearray(w*h); q=deque()
# Flood-fill only near-white background connected to crop boundary; interior silver blade facets remain intact.
for x in range(w): q.append((x,0)); q.append((x,h-1))
for y in range(h): q.append((0,y)); q.append((w-1,y))
while q:
 x,y=q.popleft(); idx=y*w+x
 if seen[idx]: continue
 seen[idx]=1; r,g,b,a=pix[x,y]
 if min(r,g,b)>232 and max(r,g,b)-min(r,g,b)<18:
  pix[x,y]=(r,g,b,0)
  if x>0:q.append((x-1,y))
  if x<w-1:q.append((x+1,y))
  if y>0:q.append((x,y-1))
  if y<h-1:q.append((x,y+1))
# edge anti-alias: slight feather only alpha boundary
alpha=c.getchannel('A'); alpha=alpha.filter(ImageFilter.GaussianBlur(.45)); c.putalpha(alpha)
box=alpha.getbbox(); c=c.crop(box)
# Remove pale matte at partially transparent pixels
p=c.load()
for y in range(c.height):
 for x in range(c.width):
  r,g,b,a=p[x,y]
  if 0<a<255:
   k=a/255; p[x,y]=(max(0,min(255,int((r-255*(1-k))/max(k,.01)))),max(0,min(255,int((g-255*(1-k))/max(k,.01)))),max(0,min(255,int((b-255*(1-k))/max(k,.01)))),a)
# sword upscale, slight dynamic tilt
h2=760; sword=c.resize((int(c.width*h2/c.height),h2),Image.Resampling.LANCZOS).rotate(8,Image.Resampling.BICUBIC,expand=True)
sword=ImageEnhance.Contrast(sword).enhance(1.12); S=1024; out=Image.new('RGBA',(S,S)); x=(S-sword.width)//2+10; y=(S-sword.height)//2-8
al=sword.getchannel('A'); glow=Image.new('RGBA',sword.size,(142,10,24,0)); glow.putalpha(al.filter(ImageFilter.GaussianBlur(18)).point(lambda v:int(v*.17))); out.alpha_composite(glow,(x,y))
out.alpha_composite(sword,(x,y))
# subtle blood ribbon behind, separated from sword silhouette
ribbon=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(ribbon)
d.line([(320,790),(390,660),(465,510),(540,350),(625,185)],fill=(128,10,25,80),width=18,joint='curve')
d.line([(332,780),(402,650),(477,500),(552,340),(637,175)],fill=(220,35,40,75),width=5,joint='curve')
ribbon=ribbon.filter(ImageFilter.GaussianBlur(11)); out=Image.alpha_composite(ribbon,out)
# small painterly blood droplets and flecks
spl=Image.new('RGBA',(S,S)); sd=ImageDraw.Draw(spl); random.seed(12)
for i in range(32):
 xx=random.randint(345,690); yy=random.randint(410,810); rr=random.choice([2,3,4,6]); sd.ellipse((xx-rr,yy-rr,xx+rr,yy+rr),fill=(160,14,26,random.randint(100,205)))
for pts in [[(395,610),(388,646),(378,675)],[(505,550),(510,585),(506,610)],[(585,440),(599,466),(600,490)]]: sd.line(pts,fill=(145,12,25,200),width=4)
out=Image.alpha_composite(out,spl)
out=out.filter(ImageFilter.UnsharpMask(1.5,115,2)); out.save(os.path.join(R,'first-blood-asset-composite-v3.png'))
print('bbox',box,'cutout',c.size,'scaled',sword.size,'alpha',out.getchannel('A').getextrema())
