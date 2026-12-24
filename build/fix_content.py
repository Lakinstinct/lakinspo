import re, os
OUT='/workspace/lakinspo/public/workspace'
fp=os.path.join(OUT,'ib/index.html')
t=open(fp,encoding='utf-8').read()
t=re.sub(r'<p class="payment-method">[\s\S]*?</p>\s*','',t)
t=re.sub(r'<div class="payment-sheet">[\s\S]*?</div>\s*','',t)
t=re.sub(r'<li><span>02</span>[\s\S]*?</li>\s*','',t)
t=t.replace('<span>03</span>','<span>02</span>')
open(fp,'w',encoding='utf-8').write(t)
for f in ['ib/assets/wx-pay.png','ib/assets/ali-pay.png']:
    p=os.path.join(OUT,f)
    if os.path.exists(p): os.remove(p)
print('payment block removed:', 'payment-sheet' not in t, '| qr img left:', 'wx-pay' in t)
