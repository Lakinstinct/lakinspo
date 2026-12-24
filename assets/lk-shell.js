(function(){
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
