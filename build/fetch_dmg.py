import json, os, urllib.request, io, concurrent.futures as cf
from PIL import Image
d=json.load(open('/workspace/pretty/raw/dmgs.json'))
OUT='/workspace/lakinspo/public/pretty/img'
os.makedirs(OUT, exist_ok=True)
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
def work(item):
    slug=item['slug']; url=item['image']['url']
    fp=os.path.join(OUT, slug+'.webp'); tp=os.path.join(OUT, slug+'-thumb.webp')
    if os.path.exists(fp) and os.path.exists(tp): return slug, os.path.getsize(fp), os.path.getsize(tp)
    req=urllib.request.Request(url, headers={'User-Agent':UA})
    raw=urllib.request.urlopen(req, timeout=90).read()
    im=Image.open(io.BytesIO(raw)).convert('RGB')
    w,h=im.size
    for target, q, out in ((1400,82,fp),(700,78,tp)):
        im2=im.resize((target, round(h*target/w)), Image.LANCZOS) if w>target else im
        im2.save(out, 'WEBP', quality=q, method=5)
    return slug, os.path.getsize(fp), os.path.getsize(tp)
res=[]
with cf.ThreadPoolExecutor(max_workers=6) as ex:
    for r in ex.map(work, d['windows']):
        res.append(r)
print(len(res), 'images; full total', sum(r[1] for r in res)//1024, 'KB; thumbs', sum(r[2] for r in res)//1024,'KB')
print('max', max(res,key=lambda r:r[1]))
