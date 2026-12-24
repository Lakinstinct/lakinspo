(function () {
  var MAP = window.__LAKINSPO_VIDEOS__ || {};

  function visible(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    return r.bottom > -160 && r.top < vh + 200 && r.width > 0;
  }

  function play(v, url, withControls) {
    if (v.dataset.lakinspoPlaying) return;
    v.dataset.lakinspoPlaying = '1';
    v.muted = !withControls;
    v.loop = !withControls;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    if (withControls) { v.controls = true; v.setAttribute('controls', ''); }
    v.setAttribute('preload', 'metadata');
    v.addEventListener('error', function () {
      v.removeAttribute('src');
      v.dataset.lakinspoFailed = '1';
      delete v.dataset.lakinspoPlaying;
      try { v.load(); } catch (e) {}
    }, { once: true });
    v.setAttribute('src', '/api/video?u=' + encodeURIComponent(url));
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }

  function pause(v) {
    if (!v.dataset.lakinspoPlaying) return;
    try { v.pause(); } catch (e) {}
    if (!v.controls) { delete v.dataset.lakinspoPlaying; }
  }

  function prep(v) {
    var src = v.getAttribute('src');
    if (src && src.indexOf('/media/') === 0) {
      v.setAttribute('data-lakinspo-src', src);
      v.removeAttribute('src');
      v.setAttribute('preload', 'none');
    }
  }

  function urlFor(v) {
    var key = v.getAttribute('data-lakinspo-src') || v.getAttribute('src') || '';
    return MAP[key] || null;
  }

  function inCard(v) { return v.closest ? v.closest('.inspiration-card') : null; }

  function scan() {
    var vids = document.querySelectorAll('video');
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      prep(v);
      if (v.dataset.lakinspoFailed) continue;
      var url = urlFor(v);
      if (!url) continue;
      var card = inCard(v);
      if (card) {
        if (card.matches(':hover') && visible(v)) play(v, url, false); else pause(v);
      } else if (visible(v)) {
        play(v, url, true);
      } else {
        pause(v);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  });
  window.addEventListener('scroll', scan, { passive: true });
  document.addEventListener('mouseover', function (e) {
    var card = e.target && e.target.closest ? e.target.closest('.inspiration-card') : null;
    if (card) { var v = card.querySelector('video'); if (v) { var u = urlFor(v); if (u && !v.dataset.lakinspoFailed) play(v, u, false); } }
  }, { passive: true });
  document.addEventListener('mouseout', function (e) {
    var card = e.target && e.target.closest ? e.target.closest('.inspiration-card') : null;
    if (card && (!e.relatedTarget || !card.contains(e.relatedTarget))) {
      var v = card.querySelector('video'); if (v) pause(v);
    }
  }, { passive: true });
  setInterval(scan, 800);
})();
