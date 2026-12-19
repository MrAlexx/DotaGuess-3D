import json, re, base64, time, csv, winreg
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from PIL import Image
BASE = Path(r"D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems")
OUT = BASE / "output" / "all-120"
OUT.mkdir(parents=True, exist_ok=True)
MD = (BASE / "achievement-emblem-prompts-v1.md").read_text(encoding="utf-8")
matches = list(re.finditer(r"(?m)^###\s+(\d{3})\..*?\[([^\]]+)\]\s*$", MD))
if len(matches) != 120:
    raise SystemExit(f"Expected 120 prompt sections, found {len(matches)}")
items=[]
for i,m in enumerate(matches):
    end = matches[i+1].start() if i+1 < len(matches) else len(MD)
    section=MD[m.start():end]
    a=section.find("**Промпт для живопису в Krita:**")
    b=section.find("**Критерій відхилення:**")
    if a<0 or b<=a: raise SystemExit(f"Missing exact prompt block for {m.group(2)}")
    prompt=section[a+len("**Промпт для живопису в Krita:**"):b].strip()
    if len(prompt)<1000: raise SystemExit(f"Prompt too short for {m.group(2)}: {len(prompt)}")
    items.append((int(m.group(1)),m.group(2),prompt))
# Save the exact 120 source prompts, without altering their contents.
for n,aid,prompt in items:
    (OUT/f"{n:03d}-{aid}-prompt.txt").write_text(prompt,encoding="utf-8")
with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Environment") as k:
    token=winreg.QueryValueEx(k,"CLOUDFLARE_API_TOKEN")[0]
    account=winreg.QueryValueEx(k,"CLOUDFLARE_ACCOUNT_ID")[0]
if not token or not account: raise SystemExit("Cloudflare credentials missing from user environment.")
log=OUT/"generation-log.csv"
exists=log.exists()
with log.open("a",newline="",encoding="utf-8-sig") as f:
    w=csv.writer(f)
    if not exists: w.writerow(["index","achievement_id","model","status","width","height","bytes","utc"])
    # First Blood (#001) was already generated and approved. Generate #002-#006 today.
    for n,aid,prompt in items[1:6]:
        png=OUT/f"{n:03d}-{aid}.png"
        jpg=OUT/f"{n:03d}-{aid}-source.jpg"
        if png.exists():
            try:
                im=Image.open(png); im.verify()
                im=Image.open(png)
                if im.size==(1024,1024) and im.mode=="RGB":
                    print(f"SKIP_EXISTING {n:03d} {aid}",flush=True); continue
            except Exception: pass
        import uuid
        boundary="----DotaGuess"+uuid.uuid4().hex
        fields={"prompt":prompt,"width":"1024","height":"1024","guidance":"7.5","seed":str(16012026+n)}
        chunks=[]
        for key,val in fields.items():
            chunks.extend([f"--{boundary}\r\n".encode(),f'Content-Disposition: form-data; name="{key}"\r\n\r\n'.encode(),val.encode("utf-8"),b"\r\n"])
        chunks.append(f"--{boundary}--\r\n".encode())
        payload=b"".join(chunks)
        req=Request(f"https://api.cloudflare.com/client/v4/accounts/{account}/ai/run/@cf/black-forest-labs/flux-2-klein-9b",data=payload,headers={"Authorization":f"Bearer {token}",f"Content-Type":"multipart/form-data; boundary={boundary}"},method="POST")
        try:
            with urlopen(req,timeout=240) as response: data=json.loads(response.read().decode("utf-8"))
        except HTTPError as e:
            body=e.read().decode("utf-8","replace")[:1500]
            w.writerow([n,aid,"FLUX.2 Klein 9B",f"HTTP_{e.code}: {body}","","","",""]); f.flush()
            print(f"STOP_HTTP_{e.code} {n:03d} {aid}: {body}",flush=True); break
        except Exception as e:
            w.writerow([n,aid,"FLUX.2 Klein 9B",f"ERROR: {e}","","","",""]); f.flush()
            print(f"STOP_ERROR {n:03d} {aid}: {e}",flush=True); break
        if not data.get("success") or not data.get("result",{}).get("image"):
            msg=str(data.get("errors",data))[:1500]
            w.writerow([n,aid,"FLUX.2 Klein 9B",f"API_ERROR: {msg}","","","",""]); f.flush()
            print(f"STOP_API_ERROR {n:03d} {aid}: {msg}",flush=True); break
        raw=base64.b64decode(data["result"]["image"])
        jpg.write_bytes(raw)
        with Image.open(jpg) as im:
            im=im.convert("RGB")
            if im.size!=(1024,1024): raise RuntimeError(f"Unexpected image size {im.size} for {aid}")
            im.save(png,"PNG",optimize=True)
        with Image.open(png) as im:
            im.verify()
        w.writerow([n,aid,"FLUX.2 Klein 9B","OK",1024,1024,png.stat().st_size,time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime())]); f.flush()
        print(f"GENERATED {n:03d} {aid} 1024x1024 PNG {png.stat().st_size} bytes",flush=True)
print(f"PROMPTS_READY={len(items)}; BATCH_COMPLETE",flush=True)

