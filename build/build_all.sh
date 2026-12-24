#!/bin/bash
# Build the two third-party replicas inside the lakinspo site.
#
# BUILD_WORKSPACE=1 turns the ianneo.xyz replica (the /workspace/ route) on.
# It is off by default and hidden deliberately: the page is complete and working
# but it is kept out of the live site, so a plain build REMOVES it and nothing
# links to it. To bring it back: BUILD_WORKSPACE=1 bash build/build_all.sh
set -e
cd /workspace
WORKSPACE_ON="${BUILD_WORKSPACE:-0}"

if [ "$WORKSPACE_ON" = "1" ]; then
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
  python3 build/shrink.py workspace
else
  echo "BUILD_WORKSPACE is off: removing the /workspace/ route from the build"
  rm -rf /workspace/lakinspo/public/workspace
fi

python3 build/emit_nav.py
python3 build/build_pretty.py
python3 build/shrink.py pretty

cd /workspace/lakinspo/public && rm -f /workspace/lakinspo.zip && zip -qr /workspace/lakinspo.zip . -x '.*'
python3 -c "import os;s=os.path.getsize('/workspace/lakinspo.zip');print('zip',s,round(s/1048576,2),'MiB')"
echo BUILD-OK
