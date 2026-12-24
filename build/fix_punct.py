import re, os
OUT='/workspace/lakinspo/public/workspace'
PUNCT_FIX={
 'index.html':[", ", ", and ", ".", ", ", ", ", "", "", "", "", ""],
 'ib/index.html':[", ", ", ", ".", ", ", ", ", ", ", ", "],
 'portfolio/index.html':[".", ", ", ", ", ", ", ", "],
 'ux-case/index.html':[".", ".", ", ", ", ", ", ", ", "],
}
CJK=re.compile(r'[\u3001\u3002\uFF0C\uFF1B\uFF1A\uFF01\uFF1F\uFF08\uFF09\u300C\u300D]')
for rel,repl in PUNCT_FIX.items():
    fp=os.path.join(OUT,rel); t=open(fp,encoding='utf-8').read()
    idx=[0]
    def sub(m):
        s=m.group(1)
        if re.search(r'[\u4e00-\u9fff]', s) or not CJK.search(s): return m.group(0)
        i=idx[0]; idx[0]+=1
        return '>'+(repl[i] if i<len(repl) else '')+'<'
    t=re.sub(r'>([^<>]+)<', sub, t)
    t=t.replace('data-copy-label="微信号"','data-copy-label="WeChat ID"').replace('data-copy-label="邮箱"','data-copy-label="email"')
    open(fp,'w',encoding='utf-8').write(t)
    print('fixed', rel, idx[0], 'nodes')
# showcase: generic
fp=os.path.join(OUT,'showcase/index.html'); t=open(fp,encoding='utf-8').read()
t=re.sub(r'>([^<>]*[\u3001][^<>]*)<', lambda m: '>, <', t)
t=re.sub(r'>([^<>]*[\u3002][^<>]*)<', lambda m: '>.<', t)
t=re.sub(r'>([^<>]*[\uFF0C][^<>]*)<', lambda m: '>, <', t)
open(fp,'w',encoding='utf-8').write(t)
left=[]
for f in ['index.html','ib/index.html','portfolio/index.html','ux-case/index.html','showcase/index.html']:
    s=open(os.path.join(OUT,f),encoding='utf-8').read()
    s=re.sub(r'<script.*?</script>','',s,flags=re.S)
    n=len(re.findall(r'[\u4e00-\u9fff\u3001\u3002\uff0c\uff1b\uff1a]',s))
    if n: left.append((f,n))
print('remaining:', left)
