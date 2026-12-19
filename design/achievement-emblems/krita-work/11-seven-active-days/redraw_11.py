from PIL import Image, ImageDraw, ImageFilter
import math, random, os
S=1536; random.seed(23); out=os.path.dirname(__file__)
im=Image.new("RGB",(S,S),(7,13,18)); px=im.load()
for y in range(S):
 for x in range(S):
  r=math.hypot(x-768,y-760); v=max(0,1-r/1100); n=random.uniform(-1.5,1.5)
  px[x,y]=(int(7+8*v+n),int(13+14*v+n),int(18+18*v+n))
im=im.convert("RGBA")
def layer(): return Image.new("RGBA",(S,S),(0,0,0,0))
def glow(box,col,blur):
 a=layer(); ImageDraw.Draw(a).ellipse(box,fill=col); return a.filter(ImageFilter.GaussianBlur(blur))
im=Image.alpha_composite(im,glow((300,220,1250,1280),(22,105,95,50),110))
cx,cy=768,760
# Main artifact: an upright, slightly broken solar-calendar reliquary, not a clock.
a=layer(); d=ImageDraw.Draw(a)
# sculpted asymmetric stone/bronze backing
outer=[(768,170),(1000,235),(1190,420),(1280,680),(1210,930),(1040,1150),(790,1300),(520,1190),(330,980),(250,710),(340,440),(540,245)]
inner=[(768,235),(970,290),(1130,455),(1200,690),(1135,900),(990,1080),(790,1205),(555,1110),(390,930),(320,710),(400,485),(560,310)]
d.polygon([(x+18,y+24) for x,y in outer],fill=(0,0,0,190))
d.polygon(outer,fill=(31,28,22,255),outline=(12,10,9,255))
d.line(outer+[outer[0]],fill=(206,151,78,255),width=24,joint="curve")
d.polygon(inner,fill=(65,69,54,255),outline=(27,20,15,255))
d.line(inner+[inner[0]],fill=(133,111,70,255),width=11,joint="curve")
# Inset dark field behind the seven day tokens
field=[(768,300),(950,345),(1090,495),(1140,690),(1080,870),(930,1030),(770,1115),(600,1030),(450,875),(390,690),(450,500),(600,355)]
d.polygon(field,fill=(12,28,29,255),outline=(177,129,68,255),width=9)
im=Image.alpha_composite(im,a)
# Seven calendar tablets in an arch, each in a consistent socket.
a=layer(); d=ImageDraw.Draw(a)
angles=[-90,-60,-30,0,30,60,90]
for i,deg in enumerate(angles):
 t=math.radians(deg); r=405
 x=cx+r*math.sin(t); y=cy-35-r*math.cos(t)
 # socket
 d.ellipse((x-65,y-65+12,x+65,y+65+12),fill=(0,0,0,175))
 d.ellipse((x-63,y-63,x+63,y+63),fill=(25,19,14,255),outline=(220,166,88,255),width=12)
 d.ellipse((x-49,y-49,x+49,y+49),fill=(20,52,48,255),outline=(99,132,98,255),width=6)
 # tablet with a small engraved sun/day mark, not clock numerals
 d.rounded_rectangle((x-28,y-33,x+28,y+34),radius=13,fill=(120,82,42,255),outline=(239,192,112,255),width=5)
 d.ellipse((x-12,y-12,x+12,y+12),fill=(240,183,94,255),outline=(255,225,153,255),width=3)
 d.line((x-18,y+24,x+18,y+24),fill=(27,34,29,255),width=4)
im=Image.alpha_composite(im,a)
# Central solar emblem: sun disc, layered corona, no hands, no dial.
a=layer(); d=ImageDraw.Draw(a)
d.ellipse((cx-220,cy-220,cx+220,cy+220),fill=(22,20,16,255),outline=(222,165,83,255),width=20)
d.ellipse((cx-188,cy-188,cx+188,cy+188),fill=(105,66,34,255),outline=(245,195,113,255),width=10)
d.ellipse((cx-160,cy-160,cx+160,cy+160),fill=(210,135,55,255),outline=(255,215,143,255),width=8)
# carved sun face abstracted as a radiant core
d.ellipse((cx-112,cy-112,cx+112,cy+112),fill=(244,190,94,255),outline=(117,69,32,255),width=9)
d.ellipse((cx-73,cy-73,cx+73,cy+73),fill=(255,222,143,255),outline=(188,117,47,255),width=7)
# seven broad rays around the sun, integrated into medallion
for i in range(7):
 ang=math.radians(-90+i*360/7)
 x1,y1=cx+175*math.cos(ang),cy+175*math.sin(ang)
 x2,y2=cx+248*math.cos(ang),cy+248*math.sin(ang)
 d.line((x1,y1,x2,y2),fill=(30,20,13,255),width=30)
 d.line((x1,y1,x2,y2),fill=(230,173,88,255),width=16)
im=Image.alpha_composite(im,a)
# Lower crescent: day-to-night transition, clearly subordinate.
a=layer(); d=ImageDraw.Draw(a)
d.arc((cx-300,cy+155,cx+300,cy+660),5,175,fill=(18,16,15,255),width=50)
d.arc((cx-300,cy+155,cx+300,cy+660),5,175,fill=(175,132,75,255),width=22)
d.arc((cx-260,cy+195,cx+260,cy+620),8,172,fill=(62,126,119,255),width=10)
# small moon tucked at base of the calendar, not a second focal point
mx,my=cx,cy+425
d.ellipse((mx-45,my-45,mx+45,my+45),fill=(202,210,181,255),outline=(231,194,125,255),width=7)
d.ellipse((mx-18,my-56,mx+62,my+24),fill=(12,28,29,255))
im=Image.alpha_composite(im,a)
# Restrained structural rivets at actual joints only.
a=layer(); d=ImageDraw.Draw(a)
for x,y in [(768,205),(1168,690),(768,1255),(365,690)]:
 d.ellipse((x-15,y-15,x+15,y+15),fill=(30,21,15,255),outline=(234,183,103,255),width=6)
 d.ellipse((x-4,y-4,x+4,y+4),fill=(255,218,145,255))
im=Image.alpha_composite(im,a)
# Surface grain clipped to artifact silhouette.
mask=Image.new("L",(S,S),0); ImageDraw.Draw(mask).polygon(outer,fill=26)
noise=Image.effect_noise((S,S),28).convert("L").filter(ImageFilter.GaussianBlur(.6))
noise=Image.composite(noise,Image.new("L",(S,S),0),mask)
tex=Image.new("RGBA",(S,S),(183,145,91,0)); tex.putalpha(noise)
im=Image.alpha_composite(im,tex)
im=Image.alpha_composite(im,glow((330,230,980,900),(255,169,76,35),85))
im=Image.alpha_composite(im,glow((800,520,1320,1210),(28,172,159,22),80))
im=im.convert("RGB").resize((1024,1024),Image.Resampling.LANCZOS)
png=os.path.join(out,"11-seven-active-days-redraw-wip.png"); im.save(png)
print(png,im.size,im.mode)
