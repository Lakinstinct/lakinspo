#!/bin/bash
set -e
cd /workspace
python3 build/build_ianneo.py
python3 build/fonts.py
python3 build/finalize_ianneo.py
python3 build/fix_punct.py
python3 build/fix_content.py
python3 - <<'PY'
p='/workspace/lakinspo/public/workspace/showcase/index.html'
t=open(p,encoding='utf-8').read()
if 'gf/inter-full.css' not in t:
    t=t.replace('<link rel="stylesheet" href="/workspace/showcase/styles-ian.css">',
      '<link rel="stylesheet" href="/workspace/assets/fonts/gf/inter-full.css">\n<link rel="stylesheet" href="/workspace/showcase/styles-ian.css">',1)
    open(p,'w',encoding='utf-8').write(t)
print('showcase font ok')
PY
python3 build/shrink.py
cd /workspace/lakinspo/public && rm -f /workspace/lakinspo.zip && zip -qr /workspace/lakinspo.zip . -x '.*'
python3 -c "import os;s=os.path.getsize('/workspace/lakinspo.zip');print('zip',s,round(s/1048576,2),'MiB')"
cp /workspace/lakinspo.zip /downloads/lakinspo-20261224-2226.zip
echo BUILD-OK
