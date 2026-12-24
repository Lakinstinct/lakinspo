(function () {
  var ITEMS = [["Workspace", "/workspace/"], ["Pretty DMG", "/pretty/"]];
  var CSS = '.site-nav a.lk-nav-link{letter-spacing:.01em;text-align:left;width:100%;min-height:38px;color:var(--color-muted);'
    + 'transition:color var(--duration-fast) var(--ease-out), background-color var(--duration-fast) var(--ease-out);'
    + 'background:0 0;border:0;border-radius:999px;padding:10px 14px;font-size:14px;font-weight:400;line-height:18px;display:block;text-decoration:none}'
    + '.site-nav a.lk-nav-link:hover{color:var(--color-ink);background:var(--color-hover)}'
    + '.site-sidebar .site-nav a.lk-nav-link{min-height:32px;padding-block:7px}';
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
