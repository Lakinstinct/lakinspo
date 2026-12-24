"""Write the nav-injection script the React pages load, and point them at it.

The file lives under /assets/, which the site serves immutable for a year, so a
changed file must get a new name. Renaming is the version bump: bump NAV_FILE
and every page picks the new one up.
"""
import os, re, glob
NAV_FILE = 'lk-nav-c2.js'
PUB = '/workspace/lakinspo/public'
ITEMS = [["Pretty DMG", "/pretty/"]]

CSS = ('.site-nav a.lk-nav-link{letter-spacing:.01em;text-align:left;width:100%;min-height:38px;color:var(--color-muted);'
       'transition:color var(--duration-fast) var(--ease-out), background-color var(--duration-fast) var(--ease-out);'
       'background:0 0;border:0;border-radius:999px;padding:10px 14px;font-size:14px;font-weight:400;line-height:18px;display:block;text-decoration:none}'
       '.site-nav a.lk-nav-link:hover{color:var(--color-ink);background:var(--color-hover)}'
       '.site-sidebar .site-nav a.lk-nav-link{min-height:32px;padding-block:7px}')

JS = '''(function () {
  var ITEMS = %s;
  var CSS = %s;
  function ensureStyle() {
    if (document.getElementById('lk-nav-style')) return;
    var s = document.createElement('style');
    s.id = 'lk-nav-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function inject() {
    ensureStyle();
    var navs = document.querySelectorAll('.site-nav');
    for (var i = 0; i < navs.length; i++) {
      var nav = navs[i];
      for (var j = 0; j < ITEMS.length; j++) {
        var href = ITEMS[j][1];
        if (nav.querySelector('a[href="' + href + '"]')) continue;
        var a = document.createElement('a');
        a.className = 'lk-nav-link';
        a.href = href;
        a.textContent = ITEMS[j][0];
        a.setAttribute('aria-label', ITEMS[j][0]);
        if (location.pathname.indexOf(href) === 0 && href !== '/') a.setAttribute('aria-current', 'page');
        var soon = nav.querySelector('.site-nav-soon');
        if (soon) nav.insertBefore(a, soon); else nav.appendChild(a);
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
  new MutationObserver(inject).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(inject, 1200);
})();
''' % (repr(ITEMS).replace("'", '"'), repr(CSS).replace("'", '"').replace('\\"', "'"))

path = os.path.join(PUB, 'assets', NAV_FILE)
open(path, 'w', encoding='utf-8').write(JS)

for f in glob.glob(os.path.join(PUB, '*.html')):
    t = open(f, encoding='utf-8').read()
    t2 = re.sub(r'/assets/lk-nav-c\d+\.js', '/assets/' + NAV_FILE, t)
    if t2 != t:
        open(f, 'w', encoding='utf-8').write(t2)
        print('repointed', os.path.basename(f))

for old in glob.glob(os.path.join(PUB, 'assets', 'lk-nav-c*.js')):
    if os.path.basename(old) != NAV_FILE:
        os.remove(old)
        print('removed', os.path.basename(old))
print('nav script:', NAV_FILE)
