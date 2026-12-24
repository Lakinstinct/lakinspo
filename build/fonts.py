import re, os, urllib.request, hashlib, json
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
OUT='/workspace/lakinspo/public/workspace/assets/fonts/gf'
os.makedirs(OUT, exist_ok=True)
URLS={
 'inter':'https://fonts.googleapis.com/css2?family=Inter:wght@200;300;400;500;600&display=swap',
 'inter2':'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..600&display=swap',
 'jetbrains':'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap',
 'geist':'https://fonts.googleapis.com/css2?family=Geist:wght@400;500&display=swap',
 'geist-mono':'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600;700&display=swap',
 'instrument-sans':'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap',
 'instrument-serif':'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap',
 'newsreader':'https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400;1,6..72,500&display=swap',
 'inter-full':'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap',
}
def get(u, ua=UA):
    r=urllib.request.Request(u, headers={'User-Agent':ua})
    return urllib.request.urlopen(r, timeout=40).read().decode('utf-8')
total=0
for name,u in URLS.items():
    css=get(u)
    # keep only latin and latin-ext blocks
    blocks=re.findall(r'/\*\s*([a-z-]+)\s*\*/\s*(@font-face\s*\{[^}]*\})', css)
    keep=[b for sub,b in blocks if sub=='latin']
    out=[]
    for b in keep:
        m=re.search(r'url\((https://[^)]+)\)', b)
        if not m: continue
        url=m.group(1)
        fn=hashlib.sha1(url.encode()).hexdigest()[:16]+'.woff2'
        path=os.path.join(OUT,fn)
        if not os.path.exists(path):
            data=urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent':UA}), timeout=40).read()
            open(path,'wb').write(data); total+=len(data)
        out.append(b.replace(url, '/workspace/assets/fonts/gf/'+fn))
    open(os.path.join(OUT,name+'.css'),'w',encoding='utf-8').write('\n'.join(out))
    print(name, len(keep), 'faces')
print('downloaded bytes', total)
