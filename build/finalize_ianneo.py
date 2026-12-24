import re, os, glob
OUT='/workspace/lakinspo/public/workspace'
FAM={'Inter':'inter','JetBrains+Mono':'jetbrains','Geist+Mono':'geist-mono','Geist':'geist',
     'Instrument+Sans':'instrument-sans','Instrument+Serif':'instrument-serif','Newsreader':'newsreader'}
def local_links(q):
    fams=re.findall(r'family=([A-Za-z+]+)', q)
    links=[]
    for f in fams:
        name=FAM.get(f)
        if not name:
            base=f.split('+')[0]
            name=FAM.get(base, base.lower())
        links.append('<link rel="stylesheet" href="/workspace/assets/fonts/gf/%s.css">'%name)
    return ''.join(links)

for f in glob.glob(OUT+'/showcase/works/*/index.html'):
    t=open(f,encoding='utf-8').read()
    m=re.search(r'<link[^>]+href="(https://fonts\.googleapis\.com/css2\?[^"]+)"[^>]*>', t)
    if m:
        q=m.group(1).replace('&amp;','&')
        t=t.replace(m.group(0), local_links(q))
    t=re.sub(r'<link rel="preconnect"[^>]*>','',t)
    t=re.sub(r'<link[^>]*href="https://fonts\.gstatic\.com"[^>]*>','',t)
    t=t.replace('<html lang="zh-CN"','<html lang="en"')
    open(f,'w',encoding='utf-8').write(t)

p=OUT+'/ib/app-ian.js'
t=open(p,encoding='utf-8').read()
t=t.replace("'请复制微信号：' + text", "'Copy the WeChat ID: ' + text")
open(p,'w',encoding='utf-8').write(t)

kill=['site.js','theme.js','site.css',
      'ib/app.js','ib/theme.js','ib/styles.css','ib/highlight.js',
      'portfolio/app.js','portfolio/theme.js','portfolio/styles.css','portfolio/highlight.js',
      'ux-case/app.js','ux-case/theme.js','ux-case/styles.css','ux-case/highlight.js',
      'showcase/app.js','showcase/styles.css','showcase/data/works.js']
for k in kill:
    fp=os.path.join(OUT,k)
    if os.path.exists(fp): os.remove(fp)

bad=[]
for f in glob.glob(OUT+'/**/*.html',recursive=True)+glob.glob(OUT+'/**/*.css',recursive=True):
    t=open(f,encoding='utf-8',errors='replace').read()
    for m in re.finditer(r'(?:src|href)="(https?://[^"]+)"',t):
        u=m.group(1)
        if 'ianneo.xyz' in u: continue
        bad.append((f.replace(OUT,''),u))
print('external refs:',len(bad))
for b in sorted(set(bad))[:30]: print(b)
