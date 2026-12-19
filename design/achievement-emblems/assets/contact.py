from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
p=Path(r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems')
files=sorted((p/'assets/fantasy_rpg_icons').glob('*.png'))
thumbs=[]
for f in files:
 im=Image.open(f).convert('RGBA')
 print(f.name,im.size)
 bg=Image.new('RGBA',(180,205),(25,25,30,255))
 im.thumbnail((160,160),Image.Resampling.LANCZOS)
 bg.alpha_composite(im,((180-im.width)//2,0))
 d=ImageDraw.Draw(bg);d.text((6,170),f.stem,fill='white')
 thumbs.append(bg.convert('RGB'))
cols=5; rows=(len(thumbs)+cols-1)//cols
out=Image.new('RGB',(cols*180,rows*205),(10,10,10))
for i,im in enumerate(thumbs):out.paste(im,((i%cols)*180,(i//cols)*205))
out.save(p/'assets'/'fantasy-assets-review.jpg',quality=92)
