import json,cv2,numpy as np,os
from pathlib import Path
r=Path(os.environ["PROJECT"]);pool=json.loads((r/"src/data/loading-screen-pool.json").read_text(encoding="utf-8"))
thumbs=[]
for e in pool:
 p=r/"public"/e["image"].lstrip("/");im=cv2.imdecode(np.fromfile(str(p),dtype=np.uint8),cv2.IMREAD_COLOR)
 if im is None:continue
 im=cv2.resize(im,(240,135));cv2.rectangle(im,(0,108),(240,135),(8,15,22),-1);cv2.putText(im,e["heroName"][:26],(5,126),cv2.FONT_HERSHEY_SIMPLEX,.48,(235,220,190),1,cv2.LINE_AA);thumbs.append(im)
cols=5;rows=(len(thumbs)+cols-1)//cols;sheet=np.zeros((rows*145,cols*240,3),np.uint8)
for i,im in enumerate(thumbs):sheet[(i//cols)*145:(i//cols)*145+135,(i%cols)*240:(i%cols+1)*240]=im
out=r/"artifacts/loading-screen-crop-audit.jpg";cv2.imencode(".jpg",sheet,[cv2.IMWRITE_JPEG_QUALITY,85])[1].tofile(str(out));print("CONTACT",out,"count",len(thumbs),"size",sheet.shape)
