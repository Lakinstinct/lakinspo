(function () {
  var KEY = 'lakinspo:theme';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.6"/><path d="M12 2.6v2.2M12 19.2v2.2M4.4 12H2.2M21.8 12h-2.2M6.3 6.3 4.8 4.8M19.2 19.2l-1.5-1.5M17.7 6.3l1.5-1.5M4.8 19.2l1.5-1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var AUTO = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7.2" stroke="currentColor" stroke-width="1.6"/><path d="M12 4.8a7.2 7.2 0 0 1 0 14.4Z" fill="currentColor"/></svg>';
  var ICON = { light: SUN, dark: MOON, system: AUTO };

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function systemDark() { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); }
  function mode() { var s = stored(); return (s === 'light' || s === 'dark') ? s : 'system'; }
  function resolved(m) { return m === 'system' ? (systemDark() ? 'dark' : 'light') : m; }

  function paint() {
    var m = mode(), r = resolved(m);
    document.documentElement.setAttribute('data-theme', r);
    document.documentElement.setAttribute('data-theme-mode', m);
    var btns = document.querySelectorAll('.lakinspo-toggle');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].dataset.mode !== m) { btns[i].innerHTML = ICON[m]; btns[i].dataset.mode = m; }
      btns[i].setAttribute('aria-label', 'Theme: ' + m + '. Change');
      btns[i].setAttribute('title', m === 'system' ? 'Following the system' : (m === 'dark' ? 'Dark' : 'Light'));
    }
  }

  function toggle(btn) {
    var m = mode();
    var next = m === 'system' ? 'light' : (m === 'light' ? 'dark' : 'system');
    try { if (next === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, next); } catch (e) {}
    if (btn) { btn.classList.add('is-spin'); setTimeout(function () { btn.classList.remove('is-spin'); }, 420); }
    paint();
  }

  function place() {
    var host = document.querySelector('.page-header-actions');
    if (host && !host.querySelector('.lakinspo-toggle')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lakinspo-toggle';
      b.addEventListener('click', function () { toggle(b); });
      host.insertBefore(b, host.firstChild);
      paint();
    }
  }

  // The site reads English everywhere: drop any stored language choice.
  try { localStorage.removeItem('lakinspo:lang'); localStorage.removeItem('lakinspo:vocab-lang'); } catch (e) {}

  paint();
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystem = function () { if (mode() === 'system') paint(); };
    if (mq.addEventListener) mq.addEventListener('change', onSystem); else if (mq.addListener) mq.addListener(onSystem);
  }
  function dropLang(){var b=document.querySelectorAll('.lang-switch');for(var i=0;i<b.length;i++){b[i].remove()}}
  document.addEventListener('DOMContentLoaded', function () {
    dropLang(); place(); paint();
    new MutationObserver(function () { dropLang(); place(); }).observe(document.body, { childList: true, subtree: true });
  });
  setInterval(function () { dropLang(); place(); paint(); }, 900);
})();
