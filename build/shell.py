import os

NAV = [
    ("Design Inspiration", "/"),
    ("Design Tools", "/tools"),
    ("Design Skills", "/skills"),
    ("Design Vocabulary", "/vocabulary"),
    ("OG Images", "/og-images"),
    ("Pretty DMG", "/pretty/"),
]
SOON = ["Design Components", "Design Prompts"]

if os.environ.get('BUILD_WORKSPACE') == '1':
    NAV.insert(5, ("Workspace", "/workspace/"))

LOGO_SVG = ('<svg viewBox="0 0 24 24" aria-hidden="true" class="site-logo-mark">'
            '<rect width="24" height="24" rx="5.5" fill="var(--color-accent)"></rect>'
            '<path d="M7.7 5.8V18.2H17.4" fill="none" stroke="#fcfcf8" stroke-width="2.6"></path></svg>')

def nav_html(current):
    out = []
    for label, href in NAV:
        cur = ' aria-current="page"' if href == current else ''
        out.append(f'<a href="{href}"{cur} aria-label="{label}">{label}</a>')
    for label in SOON:
        out.append(f'<span class="site-nav-soon" data-tip="Coming soon"><button type="button" disabled aria-label="{label} (Coming soon)">{label}</button></span>')
    return ''.join(out)

def shell(title, description, current, content, head_extra=''):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/brand-icon-96.png" type="image/png">
<link rel="stylesheet" href="/assets/styles-DvrZDW-4-v2.css">
<link rel="stylesheet" href="/assets/lakinspo-shell-c1.css">
<link rel="stylesheet" href="/assets/lakinspo-theme-c3.css">
<link rel="stylesheet" href="/assets/lk-pages.css">
{head_extra}
</head>
<body class="h-[100dvh] overflow-hidden">
<div class="site-app" data-lang="en"><div class="site-shell">
<aside class="site-sidebar" data-header-filters="visible">
<div class="site-identity">
<a class="site-logo" href="/" aria-label="Lakinspo home">{LOGO_SVG}</a>
<div class="site-about">
<p>I\u2019m Lakshan, I build products and tools from Chennai. I collect interfaces, type and motion that solve something real, then remake them properly.</p>
<nav aria-label="Profiles" class="site-about-entries"><a href="https://x.com/irlakshan" target="_blank" rel="noopener noreferrer"><span class="site-about-name">X</span></a><a href="https://github.com/lakshanir8" target="_blank" rel="noopener noreferrer"><span class="site-about-name">GitHub</span></a></nav>
</div></div>
<nav aria-label="Primary navigation" class="site-nav">{nav_html(current)}</nav>
</aside>
<div class="site-mobile-bar"><a class="site-logo" href="/" aria-label="Lakinspo home">{LOGO_SVG}</a><button type="button" class="site-menu-button" aria-label="Open menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"></path></svg></button></div>
<main class="site-main">
<div class="lk-page" id="lk-page">
{content}
</div>
</main>
</div></div>
<nav class="lk-mobile-menu" aria-label="Primary navigation" hidden>{nav_html(current)}</nav>
<script src="/assets/lakinspo-theme-c4.js"></script>
<script src="/assets/lk-shell.js"></script>
</body>
</html>
'''

PAGE_CSS = r'''.lk-page{flex:1;min-width:0;height:100%;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.lk-head{position:sticky;top:0;z-index:20;display:flex;align-items:flex-end;justify-content:space-between;gap:16px;
padding:22px 24px 14px;background:color-mix(in srgb, var(--color-paper) 88%, transparent);backdrop-filter:blur(12px);
border-bottom:.5px solid var(--color-line)}
.lk-head h1{font-size:16px;font-weight:500;letter-spacing:-.015em;color:var(--color-ink);margin:0;line-height:1.3}
.lk-kicker{margin:0 0 3px;font-size:12px;line-height:1.4;color:var(--color-muted)}
.lk-kicker a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.site-nav a{letter-spacing:.01em;text-align:left;width:100%;min-height:38px;color:var(--color-muted);
transition:color var(--duration-fast) var(--ease-out), background-color var(--duration-fast) var(--ease-out);
background:0 0;border:0;border-radius:999px;padding:10px 14px;font-size:14px;font-weight:400;line-height:18px;display:block}
.site-nav a:hover{color:var(--color-ink);background:var(--color-hover)}
.site-nav a[aria-current=page],.site-nav a[aria-current=page]:hover{color:var(--color-ink);background:var(--color-selected);font-weight:500}
.site-sidebar .site-nav a{min-height:32px;padding-block:7px}
.lk-mobile-menu{position:fixed;inset:56px 0 0;z-index:60;background:var(--color-paper);padding:16px 20px 40px;overflow-y:auto}
.lk-mobile-menu .site-nav{display:flex;flex-direction:column;gap:2px}
.lk-mobile-menu a{display:block;padding:12px 14px;border-radius:999px;color:var(--color-ink);font-size:16px}
.lk-mobile-menu a[aria-current=page]{background:var(--color-selected);font-weight:500}
'''

SHELL_JS = r'''(function(){
  var menu = document.querySelector('.lk-mobile-menu');
  var btn = document.querySelector('.site-menu-button');
  if (menu && btn) {
    btn.addEventListener('click', function(){
      var open = menu.hasAttribute('hidden');
      if (open) { menu.removeAttribute('hidden'); } else { menu.setAttribute('hidden',''); }
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function(e){ if (e.target.tagName === 'A') { menu.setAttribute('hidden',''); btn.setAttribute('aria-expanded','false'); } });
  }
})();
'''
