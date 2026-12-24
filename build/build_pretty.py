import json, os, sys, html as H
sys.path.insert(0,'/workspace/build')
from shell import shell
import pretty_motion as pm
ROOT='/workspace/lakinspo/public/pretty'
d=json.load(open('/workspace/pretty/raw/dmgs.json'))
W=d['windows']
STYLES=['Illustrated','Gradient','Textured','Typographic','Minimal']
def e(s): return H.escape(str(s), quote=True)

CSS = r'''
.pr-wrap{max-width:1240px;margin:0 auto;padding:34px 24px 90px}
.pr-hero h2{font-size:clamp(30px,4.6vw,54px);line-height:1.06;letter-spacing:-.028em;font-weight:550;color:var(--color-ink);max-width:22ch;margin:0 0 14px}
.pr-hero h2 em{font-style:normal;color:var(--color-muted)}
.pr-lede{margin:0;max-width:56ch;font-size:15px;line-height:1.65;color:var(--color-muted)}
.pr-lede a{color:var(--color-ink);text-decoration:underline;text-underline-offset:2px}
.pr-bar{display:flex;flex-wrap:wrap;align-items:baseline;gap:14px;margin:26px 0 10px;border-top:.5px solid var(--color-line);padding-top:20px}
.pr-count{display:flex;align-items:baseline;gap:8px}
.pr-count b{font-size:26px;font-weight:550;letter-spacing:-.02em;color:var(--color-ink);font-variant-numeric:tabular-nums}
.pr-count span{font-size:13px;color:var(--color-muted)}
.pr-chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 26px}
.pr-chip{height:34px;padding:0 15px;border-radius:999px;border:.5px solid var(--color-line);background:transparent;color:var(--color-muted);font-size:13.5px;font-weight:450;cursor:pointer;transition:background-color .15s ease,color .15s ease,border-color .15s ease}
.pr-chip:hover{color:var(--color-ink);background:var(--color-hover)}
.pr-chip[aria-pressed=true]{background:var(--color-ink);color:var(--color-paper);border-color:var(--color-ink)}
.pr-chip i{font-style:normal;opacity:.55;margin-left:6px;font-variant-numeric:tabular-nums}
.pr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:22px 20px}
.pr-card{display:block;color:inherit;text-decoration:none;transition:transform .25s cubic-bezier(.22,1,.36,1)}
.pr-card:hover{transform:translateY(-2px)}
.pr-shot{border-radius:14px;overflow:hidden;background:var(--color-surface);box-shadow:0 1px 2px #0000000f,0 8px 24px #0000000d;border:.5px solid var(--color-line)}
html[data-theme=dark] .pr-shot{box-shadow:0 1px 2px #00000066,0 10px 28px #0000004d}
.pr-shot img{display:block;width:100%;height:auto}
.pr-meta{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-top:9px;padding:0 2px}
.pr-app{font-size:13.5px;font-weight:500;color:var(--color-ink);letter-spacing:-.005em}
.pr-style{font-size:12px;color:var(--color-muted)}
.pr-empty{padding:60px 0;color:var(--color-muted);font-size:14px}
.pr-foot{margin-top:56px;border-top:.5px solid var(--color-line);padding-top:22px;display:flex;flex-wrap:wrap;gap:16px 26px;justify-content:space-between;font-size:13px;color:var(--color-muted)}
.pr-foot a{color:var(--color-ink);text-decoration:underline;text-underline-offset:2px}
.pr-detail{max-width:1000px;margin:0 auto;padding:30px 24px 100px}
.pr-back{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--color-muted);text-decoration:none;margin-bottom:20px}
.pr-back:hover{color:var(--color-ink)}
.pr-detail h2{font-size:clamp(26px,3.6vw,40px);letter-spacing:-.026em;font-weight:550;margin:0 0 10px;color:var(--color-ink)}
.pr-detail .pr-desc{margin:0 0 24px;font-size:15px;line-height:1.7;color:var(--color-muted);max-width:62ch}
.pr-detail .pr-shot{margin-bottom:26px}
.pr-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px 24px;margin:0 0 26px;padding:20px 0;border-top:.5px solid var(--color-line);border-bottom:.5px solid var(--color-line)}
.pr-facts dt{font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--color-faint);margin:0 0 4px}
.pr-facts dd{margin:0;font-size:14px;color:var(--color-ink)}
.pr-links{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 26px}
.pr-links a{display:inline-flex;align-items:center;height:32px;padding:0 13px;border-radius:999px;border:.5px solid var(--color-line);font-size:13px;color:var(--color-ink);text-decoration:none}
.pr-links a:hover{background:var(--color-hover)}
.pr-nav{display:flex;justify-content:space-between;gap:14px;margin-top:34px;font-size:13.5px}
.pr-nav a{color:var(--color-ink);text-decoration:none;display:inline-flex;gap:7px;align-items:center;padding:10px 14px;border:.5px solid var(--color-line);border-radius:12px}
.pr-nav a:hover{background:var(--color-hover)}
.pr-earlier{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;margin:0 0 26px}
.pr-sub{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--color-faint);margin:0 0 10px}
.pr-agents{max-width:760px;margin:0 auto;padding:30px 24px 100px}
.pr-agents h2{font-size:26px;font-weight:550;letter-spacing:-.02em;margin:0 0 12px;color:var(--color-ink)}
.pr-agents h3{font-size:13px;text-transform:uppercase;letter-spacing:.07em;color:var(--color-faint);margin:32px 0 10px}
.pr-agents p{font-size:14.5px;line-height:1.7;color:var(--color-muted);margin:0 0 12px}
.pr-agents a{color:var(--color-ink);text-decoration:underline;text-underline-offset:2px}
.pr-agents ul{margin:0;padding-left:18px;font-size:14.5px;line-height:1.75;color:var(--color-muted)}
.pr-agents code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;background:var(--color-surface);padding:1px 6px;border-radius:5px;color:var(--color-ink)}
@media (max-width:640px){.pr-wrap{padding:22px 16px 70px}.pr-grid{grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px 14px}}
'''

def csslink():
    return ('<link rel="stylesheet" href="/pretty/assets/pretty.css">'
            '<link rel="stylesheet" href="/pretty/assets/orig.css">'
            '<link rel="stylesheet" href="/pretty/assets/pretty-motion.css">')

def card(w):
    h=round(760*w['image']['height']/w['image']['width'])
    return ('<a class="pr-card" href="/pretty/dmg/%s/" data-style="%s">'
            '<div class="pr-shot"><img src="/pretty/img/%s.webp" alt="%s macOS DMG install window" loading="lazy" decoding="async" width="760" height="%d"></div>'
            '<div class="pr-meta"><span class="pr-app">%s</span><span class="pr-style">%s</span></div></a>')%(
            w['slug'], e(w['style']), w['slug'], e(w['app']), h, e(w['app']), e(w['style']))

def head_block(kicker, h1):
    return ('<header class="lk-head"><div><p class="lk-kicker">%s</p><h1>%s</h1></div>'
            '<div class="page-header-actions"></div></header>'%(kicker,h1))

counts={s:sum(1 for w in W if w['style']==s) for s in STYLES}
chips=['<button class="pr-chip" type="button" data-filter="all" aria-pressed="true">Everything<i>%d</i></button>'%len(W)]
for s in STYLES:
    chips.append('<button class="pr-chip" type="button" data-filter="%s" aria-pressed="false">%s<i>%d</i></button>'%(s,s,counts[s]))
gallery = head_block('Replica of prettydmg.com \u00b7 a passion project by @sethihq','Pretty DMG') + f'''
<div class="pr-wrap">
<div class="pd-root pd-hero">
{pm.headline_html()}
</div>
<p class="pr-lede">Every window macOS shows when you open an app\u2019s .dmg installer, the one where you drag the app into the Applications folder. Each one is captured from the app\u2019s official DMG, or taken from a screenshot its maker posted, and described by its tone, style, arrow and layout. <a href="/pretty/agents/">For agents</a>.</p>
<div class="pr-bar"><div class="pr-count"><b id="pr-count">{len(W)}</b><span class="pd-odo" id="pd-odo" aria-hidden="true"></span><span>windows</span></div></div>
<div class="pr-chips" role="group" aria-label="Filter by style">{''.join(chips)}</div>
<div class="pr-grid" id="pr-grid">{''.join(card(w) for w in W)}</div>
<p class="pr-empty" id="pr-empty" hidden>No windows in this style yet.</p>
<div class="pr-foot"><span>A passion project by <a href="https://x.com/sethihq" target="_blank" rel="noopener noreferrer">@sethihq</a>, and to every maker here for sweating a screen most people see once.</span><span><a href="https://prettydmg.com/" target="_blank" rel="noopener noreferrer">Original site</a></span></div>
</div>
{pm.widgets_html()}
<script src="/pretty/assets/pretty.js" defer></script>
<script src="/pretty/assets/pretty-motion.js" defer></script>'''
open(os.path.join(ROOT,'index.html'),'w',encoding='utf-8').write(
  shell('Pretty DMG \u2014 Lakinspo','A library of well designed macOS DMG install windows: 87 captured windows, filterable by style.',
        '/pretty/', gallery, csslink()))

for i,w in enumerate(W):
    prevw=W[i-1] if i>0 else W[-1]
    nextw=W[i+1] if i+1<len(W) else W[0]
    links=''.join('<a href="%s" target="_blank" rel="noopener noreferrer">%s</a>'%(e(l['url']),e(l['label'])) for l in (w.get('links') or []))
    earlier=', '.join(str(x) for x in (w.get('earlier') or []))
    src=w['source']
    facts=[('Tone',w['tone']),('Style',w['style']),('Arrow',w['arrow']),('Layout',w['layout']),
           ('Source','Official DMG' if src.get('kind')=='official-dmg' else str(src.get('kind','')).replace('-',' ').title()),
           ('Version',src.get('version') or '\u2014'),('Captured',src.get('captured') or '\u2014')]
    factshtml=''.join('<div><dt>%s</dt><dd>%s</dd></div>'%(e(k),e(v)) for k,v in facts)
    iw=min(760,w['image']['width']); ih=round(iw*w['image']['height']/w['image']['width'])
    detail = head_block('Replica of prettydmg.com \u00b7 window %d of %d'%(i+1,len(W)),'Pretty DMG') + f'''
<div class="pr-detail">
<a class="pr-back" href="/pretty/">&larr; Every window</a>
<h2>{e(w['app'])}</h2>
<p class="pr-desc">{e(w['description'])}</p>
<div class="pr-shot"><img src="/pretty/img/{w['slug']}.webp" alt="{e(w['app'])} macOS DMG install window" width="{iw}" height="{ih}"></div>
<dl class="pr-facts">{factshtml}</dl>
{'<div class="pr-links">'+links+'</div>' if links else ''}
{'<h3 class="pr-sub">Earlier versions</h3><p class="pr-desc">'+e(earlier)+'</p>' if earlier else ''}
<nav class="pr-nav"><a href="/pretty/dmg/{prevw['slug']}/">&larr; {e(prevw['app'])}</a><a href="/pretty/dmg/{nextw['slug']}/">{e(nextw['app'])} &rarr;</a></nav>
</div>'''
    outdir=os.path.join(ROOT,'dmg',w['slug'])
    os.makedirs(outdir, exist_ok=True)
    open(os.path.join(outdir,'index.html'),'w',encoding='utf-8').write(
      shell('%s \u2014 Pretty DMG \u2014 Lakinspo'%w['app'], w['description'][:180], '/pretty/', detail, csslink()))

agents = head_block('Replica of prettydmg.com/agents','For agents') + f'''
<div class="pr-agents">
<h2>This is the side of Pretty DMG that agents read.</h2>
<p>Pretty DMG is happy for AI agents and tools to read the site\u2019s pages and its data files. It asks that the site not be used to train AI models, which its robots.txt says too.</p>
<p>Every window on the site is published as data as well as a page, built from the same list as the gallery, so the two never drift apart.</p>
<h3>Files on the original site</h3>
<ul>
<li><code>/llms.txt</code>: the overview, its styles, and every window with a link to its own file.</li>
<li><code>/llms-full.txt</code>: every window in full, all {len(W)} in one Markdown file.</li>
<li><code>/dmgs.json</code>: the collection as data, with app, maker, style, image and source for each window.</li>
<li><code>/dmg/&lt;slug&gt;.md</code>: one window as Markdown, at its address plus <code>.md</code>.</li>
<li><code>/sitemap.xml</code> and <code>/robots.txt</code>.</li>
</ul>
<h3>How this copy answers</h3>
<ul>
<li>The gallery, every window page and this page are static HTML in the lakinspo codebase, with no call to prettydmg.com or any third party from your browser.</li>
<li>Each window page carries the same facts as the original: tone, style, arrow, layout, source, version and capture date.</li>
<li>The images are the site\u2019s own, resized to WebP and served from here.</li>
</ul>
<h3>Credit</h3>
<p>Pretty DMG is a passion project by <a href="https://x.com/sethihq" target="_blank" rel="noopener noreferrer">@sethihq</a>. This is a working replica kept for reference; read the original at <a href="https://prettydmg.com/" target="_blank" rel="noopener noreferrer">prettydmg.com</a>.</p>
</div>'''
os.makedirs(os.path.join(ROOT,'agents'), exist_ok=True)
open(os.path.join(ROOT,'agents','index.html'),'w',encoding='utf-8').write(
  shell('For agents \u2014 Pretty DMG \u2014 Lakinspo','The side of Pretty DMG that agents read: files, data and how the copy answers.','/pretty/', agents, csslink()))

os.makedirs(os.path.join(ROOT,'assets'), exist_ok=True)
open(os.path.join(ROOT,'assets','pretty.css'),'w',encoding='utf-8').write(CSS)
JS = r'''(function(){
  var grid=document.getElementById('pr-grid');
  if(!grid) return;
  var cards=[].slice.call(grid.querySelectorAll('.pr-card'));
  var chips=[].slice.call(document.querySelectorAll('.pr-chip'));
  var count=document.getElementById('pr-count');
  var empty=document.getElementById('pr-empty');
  var target=cards.length, shown=cards.length, raf=null;
  function animate(to){
    target=to;
    if(raf) cancelAnimationFrame(raf);
    var from=shown, start=performance.now(), dur=380;
    function step(t){
      var p=Math.min(1,(t-start)/dur), k=1-Math.pow(1-p,3);
      shown=Math.round(from+(target-from)*k);
      count.textContent=shown;
      if(p<1) raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);
  }
  function apply(filter, push){
    var n=0;
    cards.forEach(function(c){
      var on = filter==='all' || c.dataset.style===filter;
      c.hidden = !on; if(on) n++;
    });
    chips.forEach(function(c){ c.setAttribute('aria-pressed', String(c.dataset.filter===filter)); });
    empty.hidden = n!==0;
    animate(n);
    if(push){
      var u=new URL(location.href);
      if(filter==='all') u.searchParams.delete('style'); else u.searchParams.set('style', filter.toLowerCase());
      history.replaceState(null,'',u);
    }
  }
  chips.forEach(function(c){ c.addEventListener('click', function(){ apply(c.dataset.filter, true); }); });
  var initial=new URLSearchParams(location.search).get('style');
  if(initial){
    var match=chips.filter(function(c){ return c.dataset.filter.toLowerCase()===initial.toLowerCase(); })[0];
    if(match) apply(match.dataset.filter, false);
  }
})();
'''
open(os.path.join(ROOT,'assets','pretty.js'),'w',encoding='utf-8').write(JS)
open(os.path.join(ROOT,'assets','pretty-motion.css'),'w',encoding='utf-8').write(pm.CSS)
open(os.path.join(ROOT,'assets','pretty-motion.js'),'w',encoding='utf-8').write(pm.JS)
print('pretty pages:', 1+len(W)+1)
