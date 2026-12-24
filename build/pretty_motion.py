"""The four prettydmg motion systems, lifted from their own bundle and page.

Sources, all from prettydmg.com:
- capture/h1.html        the headline markup, lifted from their server HTML
- capture/face-*.svg     the mascot face per mood, captured from their React output
                         (chunk 1seicrn15k2z7.js, HeroCube) by hovering each word
- capture/send.html      the send-one widget markup, lifted from their server HTML
- capture/wp.html        the wallpaper button markup, lifted from their server HTML
- assets/orig.css        their stylesheet (chunk 2rpt58qs691o3.css), scoped to .pd-root;
                         every timing, easing and keyframe below is theirs
Only the glue is mine: which attribute flips on which event, and the wallpaper
sheet's own contents, which their page renders on open.
"""
import os, re, json

CAP = '/workspace/pretty/capture'
MOODS = ['normal', 'hearts', 'window', 'cool', 'install']

def _read(name):
    p = os.path.join(CAP, name)
    return open(p, encoding='utf-8').read() if os.path.exists(p) else ''

def headline_html():
    h1 = _read('h1.html')
    faces = {}
    for i, mood in enumerate(MOODS):
        svg = _read('face-%d.svg' % (i - 1))
        if svg:
            faces[mood] = svg
    # swap their single rendered face for one per mood, all present, one shown
    stack = ''.join(
        '<span class="pd-face" data-mood="%s"%s>%s</span>' % (
            mood, '' if mood == 'normal' else ' hidden', faces.get(mood, ''))
        for mood in MOODS if mood in faces)
    h1 = re.sub(r'<svg[^>]*headline-face[^>]*>.*?</svg>', stack, h1, count=1, flags=re.S)
    if 'pd-face' not in h1:
        h1 = h1.replace('</h1>', stack + '</h1>')
    return h1

def widgets_html():
    return ('<div class="pd-root pd-widgets" aria-hidden="false">'
            + _read('wp.html') + _read('send.html') + '</div>')

CSS = '''
.pd-root{--page:1200px}
.pd-face{display:inline-block;vertical-align:baseline}
.pd-face svg{height:.7em;width:auto;margin-left:.22em;overflow:visible;display:inline-block}
.pd-widgets .wp-sheet{position:fixed;top:62px;right:10px;z-index:40}
.pd-widgets .send-shift{position:fixed;right:14px;bottom:14px;z-index:30}
.pd-wp-sheet{position:absolute;inset:52px 0 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px;overflow:auto}
.pd-wp-sheet[hidden]{display:none}
.pd-wp{appearance:none;border:0;padding:0;border-radius:10px;overflow:hidden;cursor:pointer;aspect-ratio:16/10;background:var(--fill);box-shadow:0 0 0 1px var(--line)}
.pd-wp img{width:100%;height:100%;object-fit:cover;display:block}
.pd-wp[aria-pressed=true]{box-shadow:0 0 0 2px var(--ink)}
.pd-wp-label{position:absolute;left:12px;bottom:12px;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--soft)}
.pd-odo{display:inline-flex;overflow:hidden;height:1em;line-height:1;vertical-align:-0.08em;font-variant-numeric:tabular-nums}
.pd-odo .col{position:relative;display:block;width:.62em;text-align:center;overflow:hidden}
.pd-odo .strip{display:block;transition:transform .52s cubic-bezier(.16,1,.3,1)}
.pd-odo .strip span{display:block;height:1em}
'''

JS = r'''(function () {
  // 1. Mascot moods: their face per mood, swapped on the event their React uses
  var faces = {};
  [].forEach.call(document.querySelectorAll('.pd-face'), function (el) { faces[el.dataset.mood] = el; });
  function setMood(mood) {
    var next = faces[mood] || faces.normal;
    Object.keys(faces).forEach(function (k) { faces[k].hidden = faces[k] !== next; });
  }
  [].forEach.call(document.querySelectorAll('.mood-hl'), function (b) {
    var mood = b.getAttribute('data-intent') || 'normal';
    ['mouseenter', 'focus'].forEach(function (e) { b.addEventListener(e, function () { setMood(mood); }); });
    ['mouseleave', 'blur'].forEach(function (e) { b.addEventListener(e, function () { setMood('normal'); }); });
  });

  // 2. Wallpaper switcher: their sheet clip-path opens on [data-open]
  var sheet = document.querySelector('.wp-sheet');
  var wpBtn = sheet && sheet.querySelector('button');
  var wpImg = wpBtn && wpBtn.querySelector('img');
  var names = ['cube-mono','rc-blob','rc-blob-red','rc-chromatic-dark-1','rc-chromatic-dark-2','rc-cube-prod','rc-glaze-1','rc-glaze-2','rc-loupe','rc-loupe-mono-dark','rc-mono-dark-distortion-1','rc-pedro','rc-pedro-red'];
  var current = 0;
  function paintWallpaper(i) {
    current = i;
    if (wpImg) wpImg.style.backgroundImage = 'url("/pretty/img/wallpapers/' + names[i] + '.avif")';
    var sheetBox = sheet && sheet.querySelector('.pd-wp-sheet');
    if (sheetBox) [].forEach.call(sheetBox.querySelectorAll('.pd-wp'), function (b, k) {
      b.setAttribute('aria-pressed', String(k === i));
    });
  }
  if (sheet && wpBtn) {
    var box = document.createElement('div');
    box.className = 'pd-wp-sheet';
    box.hidden = true;
    names.forEach(function (n, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pd-wp'; b.setAttribute('aria-label', n.replace(/-/g, ' '));
      b.innerHTML = '<img alt="" loading="lazy" src="/pretty/img/wallpapers/' + n + '.avif">';
      b.addEventListener('click', function () { paintWallpaper(i); sheet.removeAttribute('data-open'); box.hidden = true; });
      box.appendChild(b);
    });
    sheet.appendChild(box);
    wpBtn.addEventListener('click', function () {
      var open = !sheet.hasAttribute('data-open');
      if (open) { sheet.setAttribute('data-open', ''); box.hidden = false; } else { sheet.removeAttribute('data-open'); box.hidden = true; }
    });
    paintWallpaper(0);
  }

  // 3. Send-one widget: their squircle opens on [data-open]
  var surface = document.querySelector('.send-surface');
  var pill = surface && surface.querySelector('.send-pill');
  if (surface && pill) {
    pill.addEventListener('click', function () {
      surface.setAttribute('data-open', '');
      pill.setAttribute('aria-expanded', 'true');
      var card = surface.querySelector('.send-card');
      if (card) card.removeAttribute('hidden');
    });
    surface.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('button');
      if (!t || t === pill) return;
      if (t.getAttribute('aria-label') === null && t.querySelector('svg') && !t.classList.contains('send-pill')) {
        surface.removeAttribute('data-open');
        pill.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && surface.hasAttribute('data-open')) {
        surface.removeAttribute('data-open');
        pill.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 4. Odometer: digits roll, same idea as their number-flow count
  var count = document.getElementById('pr-count');
  var odo = document.getElementById('pd-odo');
  function renderOdo(n) {
    if (!odo) return;
    var s = String(n), out = '';
    for (var i = 0; i < s.length; i++) {
      var d = +s[i], strip = '';
      for (var k = 0; k <= 9; k++) strip += '<span>' + k + '</span>';
      out += '<span class="col"><span class="strip" data-digit="' + d + '">' + strip + '</span></span>';
    }
    odo.innerHTML = out;
    [].forEach.call(odo.querySelectorAll('.strip'), function (st) {
      st.style.transform = 'translateY(-' + st.dataset.digit + 'em)';
    });
  }
  if (count && odo) {
    count.style.display = 'none';
    renderOdo(+count.textContent || 0);
    new MutationObserver(function () { renderOdo(+count.textContent || 0); })
      .observe(count, { childList: true, characterData: true, subtree: true });
  }
})();
'''
