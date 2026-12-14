from __future__ import annotations
import json, shutil
from pathlib import Path
import cv2
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
MAPPING=ROOT/"tools"/"loading-screen-mapping.json"
SOURCE=ROOT/"tools"/"loading-screen-fullres"/"panorama"/"images"/"loadingscreens"
MODEL=Path("C:/dg-face.onnx")
MODEL_SOURCE=ROOT/"tools"/"face_detection_yunet_2023mar.onnx"
DEST=ROOT/"public"/"assets"/"loading-screens"
FULL_DEST=ROOT/"public"/"assets"/"loading-screens-full"
OUTPUT=ROOT/"src"/"data"/"loading-screen-pool.json"
ZOOMS=(3.4,2.8,2.35,2.0,1.72,1.48,1.27,1.12,1.0)
SCALES=(1.0,0.84,0.68,0.52,0.44,0.36)

def read_image(path):
    return cv2.imdecode(np.fromfile(str(path),dtype=np.uint8),cv2.IMREAD_COLOR)

def face_boxes(detector,image):
    h,w=image.shape[:2]
    detector.setInputSize((w,h))
    _,faces=detector.detect(image)
    return [] if faces is None else faces

def overlap(left,top,cw,ch,faces):
    right,bottom=left+cw,top+ch
    for face in faces:
        x,y,w,h=face[:4]
        px,py=w*.28,h*.30
        if left < x+w+px and right > x-px and top < y+h+py and bottom > y-py:
            return True
    return False

def candidate_windows(image):
    h,w=image.shape[:2]
    for scale in SCALES:
        cw=int(w*scale); ch=int(cw*9/16)
        if ch>h: continue
        maxx,maxy=w-cw,h-ch
        xs=sorted(set(int(maxx*v) for v in (0,.5,1)))
        ys=sorted(set(int(maxy*v) for v in (0,.5,1)))
        for top in ys:
            for left in xs:
                yield scale,left,top,cw,ch

def crop_is_face_free(detector,candidate):
    if len(face_boxes(detector,candidate))>0: return False
    h,w=candidate.shape[:2]
    zoom=ZOOMS[0]
    cw=max(1,int(w/zoom));ch=max(1,int(h/zoom))
    left=(w-cw)//2;top=(h-ch)//2
    if len(face_boxes(detector,candidate[top:top+ch,left:left+cw]))>0: return False
    return True

def visual_score(candidate):
    gray=cv2.cvtColor(candidate,cv2.COLOR_BGR2GRAY)
    sharp=float(cv2.Laplacian(gray,cv2.CV_64F).var())
    entropy=float(cv2.calcHist([gray],[0],None,[32],[0,256]).var())
    h,w=gray.shape
    center=gray[int(h*.2):int(h*.8),int(w*.2):int(w*.8)]
    focus=float(cv2.Laplacian(center,cv2.CV_64F).var())
    return sharp*.55+focus*.35+entropy*.10

def safe_crop(detector,image):
    original_faces=face_boxes(detector,image)
    if len(original_faces)==0 and crop_is_face_free(detector,image): return image,1.0
    best=None;best_score=-1;active_scale=None
    for scale,left,top,cw,ch in candidate_windows(image):
        if active_scale is not None and scale!=active_scale and best is not None:
            return best
        if active_scale is None or scale!=active_scale:
            active_scale=scale;best=None;best_score=-1
        if overlap(left,top,cw,ch,original_faces): continue
        candidate=image[top:top+ch,left:left+cw]
        if not crop_is_face_free(detector,candidate): continue
        score=visual_score(candidate)
        if score>best_score: best,best_score=(candidate,scale),score
    return best if best else (None,None)

def main():
    mapping=json.loads(MAPPING.read_text(encoding="utf-8"))
    if not MODEL.exists(): shutil.copy2(MODEL_SOURCE,MODEL)
    detector=cv2.FaceDetectorYN_create(str(MODEL),"",(320,320),0.35,0.3,5000)
    accepted=[];rejected=[];missing=[]
    for index,entry in enumerate(mapping,1):
        files=sorted((SOURCE/entry["folder"]).glob("loadingscreen*.png"))
        if not files: missing.append(entry["folder"]);continue
        image=read_image(files[0])
        if image is None: missing.append(entry["folder"]);continue
        crop,scale=safe_crop(detector,image)
        if crop is None:
            rejected.append({"folder":entry["folder"],"hero":entry["heroName"]});continue
        outdir=DEST/entry["folder"];outdir.mkdir(parents=True,exist_ok=True)
        crop_path=outdir/"face-free-crop.png"
        ok,encoded=cv2.imencode(".png",crop)
        if not ok: rejected.append({"folder":entry["folder"],"reason":"crop encode"});continue
        encoded.tofile(str(crop_path))
        full_dir=FULL_DEST/entry["folder"];full_dir.mkdir(parents=True,exist_ok=True)
        full_path=full_dir/"full.jpg"
        full=image
        if full.shape[1]>2560:
            nh=int(full.shape[0]*2560/full.shape[1]);full=cv2.resize(full,(2560,nh),interpolation=cv2.INTER_AREA)
        ok,encoded=cv2.imencode(".jpg",full,[cv2.IMWRITE_JPEG_QUALITY,91,cv2.IMWRITE_JPEG_OPTIMIZE,1])
        if not ok: rejected.append({"folder":entry["folder"],"reason":"full encode"});continue
        encoded.tofile(str(full_path))
        accepted.append({"heroId":entry["heroId"],"heroName":entry["heroName"],"slug":entry["slug"],"folder":entry["folder"],"image":"/"+crop_path.relative_to(ROOT/"public").as_posix(),"fullImage":"/"+full_path.relative_to(ROOT/"public").as_posix(),"safeCropScale":scale})
        if index%20==0: print(f"Checked {index}/{len(mapping)}",flush=True)
    OUTPUT.write_text(json.dumps(accepted,ensure_ascii=False,indent=2),encoding="utf-8")
    report={"accepted":accepted,"rejected":rejected,"missing":missing,"zoomsChecked":list(ZOOMS),"candidateScales":list(SCALES),"cropAspectRatio":"16:9","faceMargin":"28% x 30%"}
    (ROOT/"tools"/"loading-screen-face-audit.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"Accepted {len(accepted)} / {len(mapping)} mapped artworks")
    print(f"Rejected: {len(rejected)}; missing full-res: {len(missing)}")
    print(f"Heroes represented: {len({x['heroId'] for x in accepted})}")
if __name__=="__main__": main()
