
(function(){
  var KEY='lakinspo:theme';
  function stored(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function system(){return window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
  function apply(t){document.documentElement.setAttribute('data-theme',t);
    var b=document.querySelectorAll('.lakinspo-toggle');
    for(var i=0;i<b.length;i++){var d=t==='dark';
      b[i].setAttribute('aria-label',d?'Switch to light theme':'Switch to dark theme');
      b[i].setAttribute('title',d?'Light':'Dark');
      b[i].setAttribute('aria-pressed',d?'true':'false');
      b[i].innerHTML=d?SUN:MOON}}
  var MOON='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var SUN='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.6"/><path d="M12 2.6v2.2M12 19.2v2.2M4.4 12H2.2M21.8 12h-2.2M6.3 6.3 4.8 4.8M19.2 19.2l-1.5-1.5M17.7 6.3l1.5-1.5M4.8 19.2l1.5-1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  window.__lakinspoTheme=apply;
  apply(stored()||system());
  if(window.matchMedia){var mq=window.matchMedia('(prefers-color-scheme: dark)');
    var onChange=function(){if(!stored())apply(system())};
    if(mq.addEventListener)mq.addEventListener('change',onChange);else if(mq.addListener)mq.addListener(onChange)}
  function make(){
    var b=document.createElement('button');b.type='button';b.className='lakinspo-toggle';
    b.addEventListener('click',function(){var next=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
      try{localStorage.setItem(KEY,next)}catch(e){}apply(next)});
    return b}
  function place(){
    var host=document.querySelector('.page-header-actions');
    if(host&&!host.querySelector('.lakinspo-toggle')){host.insertBefore(make(),host.firstChild);apply(document.documentElement.getAttribute('data-theme')||system())}
    var bar=document.querySelector('.site-mobile-bar');
    if(bar&&!bar.querySelector('.lakinspo-toggle')){bar.appendChild(make());apply(document.documentElement.getAttribute('data-theme')||system())}
  }
  function syncLang(){
    var zh=document.documentElement.getAttribute('data-lang')==='zh'||document.querySelector('.site-app')&&document.querySelector('.site-app').getAttribute('data-lang')==='zh';
    var btns=document.querySelectorAll('.lang-switch');
    for(var i=0;i<btns.length;i++){var b=btns[i];
      var want=zh?'EN':'中';
      if(b.textContent.trim()!==want)b.textContent=want;
      b.setAttribute('aria-label',zh?'Translate to English':'Show Chinese');
      b.setAttribute('title',zh?'Translate to English':'Show Chinese')}
  }
  function tick(){place();syncLang()}
  var mo=new MutationObserver(tick);
  document.addEventListener('DOMContentLoaded',function(){tick();mo.observe(document.body,{childList:true,subtree:true})});
  setInterval(tick,1200);
})();
