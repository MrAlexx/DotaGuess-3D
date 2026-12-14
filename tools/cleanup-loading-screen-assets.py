import json
from pathlib import Path
root=Path(r"C:\Users\user\Desktop\Проект\DotaGuess-3D")
pool=json.loads((root/"src/data/loading-screen-pool.json").read_text(encoding="utf-8"))
keep={x["image"].lstrip("/") for x in pool}|{x["fullImage"].lstrip("/") for x in pool}
for folder in ("public/assets/loading-screens","public/assets/loading-screens-full"):
 base=root/folder
 if not base.exists(): continue
 for f in base.rglob("*"):
  if f.is_file() and f.relative_to(root/"public").as_posix() not in keep: f.unlink()
 for d in sorted((x for x in base.rglob("*") if x.is_dir()),key=lambda x:len(x.parts),reverse=True):
  try:d.rmdir()
  except OSError:pass
print("KEPT",len(keep),"ASSETS")
