import re, glob, os, base64, io, sys
from PIL import Image
targets = sys.argv[1:] or ['workspace','pretty']

def shrink_workspace():
    tot_before=tot_after=0
    for f in glob.glob('/workspace/lakinspo/public/workspace/showcase/works/*/index.html'):
        t=open(f,encoding='utf-8').read(); before=len(t)
        def rep(m):
            data=m.group(2)
            try:
                raw=base64.b64decode(data)
                im=Image.open(io.BytesIO(raw)); im.load()
                has_alpha = im.mode in ('RGBA','LA') or (im.mode=='P' and 'transparency' in im.info)
                im2=im.convert('RGBA' if has_alpha else 'RGB')
                buf=io.BytesIO(); im2.save(buf,'WEBP',quality=80,method=5); new=buf.getvalue()
                if len(new) < len(raw)*0.92:
                    return 'data:image/webp;base64,'+base64.b64encode(new).decode()
            except Exception as e:
                print('skip', e)
            return m.group(0)
        t2=re.sub(r'data:image/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]{200,})', rep, t)
        if len(t2)!=before: open(f,'w',encoding='utf-8').write(t2)
        tot_before+=before; tot_after+=len(t2)
    print('demos', tot_before//1024,'->',tot_after//1024,'KB')
    for d in ['/workspace/lakinspo/public/workspace/portfolio/assets','/workspace/lakinspo/public/workspace/ux-case/assets']:
        for f in glob.glob(d+'/*.webp'):
            im=Image.open(f); w,h=im.size
            if w>1000:
                im.resize((1000, round(h*1000/w)), Image.LANCZOS).save(f,'WEBP',quality=72,method=6)
    print('case images done')

def shrink_pretty():
    for f in glob.glob('/workspace/lakinspo/public/pretty/img/*.webp'):
        if f.endswith('-thumb.webp'):
            os.remove(f); continue
        im=Image.open(f); w,h=im.size
        if w>760:
            im.resize((760, round(h*760/w)), Image.LANCZOS).save(f,'WEBP',quality=70,method=6)
    print('pretty images done')

if 'workspace' in targets: shrink_workspace()
if 'pretty' in targets: shrink_pretty()
