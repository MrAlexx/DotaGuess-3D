import json
from pathlib import Path
import cv2,numpy as np
ROOT=Path(__file__).resolve().parents[1]
POOL=ROOT/"src/data/loading-screen-pool.json"
MODEL=Path("C:/dg-face.onnx")
ZOOMS=(3.4,2.8,2.35,2.0,1.72,1.48,1.27,1.12,1.0)
def read(p): return cv2.imdecode(np.fromfile(str(p),dtype=np.uint8),cv2.IMREAD_COLOR)
def faces(det,im):
 h,w=im.shape[:2];det.setInputSize((w,h));_,f=det.detect(im);return [] if f is None else f
def main():
 entries=json.loads(POOL.read_text(encoding="utf-8"));det=cv2.FaceDetectorYN_create(str(MODEL),"",(320,320),0.35,0.3,5000)
 good=[];bad=[]
 for i,e in enumerate(entries,1):
  crop=read(ROOT/"public"/e["image"].lstrip("/")); full=ROOT/"public"/e["fullImage"].lstrip("/")
  reason=None
  if crop is None or not full.exists(): reason="missing image"
  else:
   if len(faces(det,crop)): reason="face in crop"
   h,w=crop.shape[:2]
   for z in ZOOMS:
    if reason: break
    cw=max(1,int(w/z));ch=max(1,int(h/z));x=(w-cw)//2;y=(h-ch)//2
    if len(faces(det,crop[y:y+ch,x:x+cw])): reason="face at zoom "+str(z)
  if reason: bad.append({"hero":e["heroName"],"folder":e["folder"],"reason":reason})
  else: good.append(e)
  if i%30==0: print(f"Audited {i}/{len(entries)}",flush=True)
 POOL.write_text(json.dumps(good,ensure_ascii=False,indent=2),encoding="utf-8")
 (ROOT/"tools/loading-screen-final-audit.json").write_text(json.dumps({"accepted":len(good),"rejected":bad,"zooms":list(ZOOMS)},ensure_ascii=False,indent=2),encoding="utf-8")
 print("FACE_FREE_ALL_ZOOMS",len(good),"REJECTED",len(bad),"HEROES",len({e["heroId"] for e in good}))
 print("REJECTED_DETAILS",bad[:20])
if __name__=="__main__": main()
