// Hand-drawn marker behind key phrases: two loose strokes per line, drawn once in view.
(() => {
  'use strict';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PAD_X = 4;
  const JITTER = 2;
  const STROKE_RATIO = 0.7;
  // The two passes sit a little above and below centre so the edges stay uneven.
  const PASS_OFFSET = 0.12;
  const DURATION = 700;
  const TRAILING_PUNCTUATION = /[。，、；：！？]$/;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Seeded so a phrase keeps the same strokes when it is redrawn on resize.
  function random(seed) {
    let value = seed;
    return () => {
      value = (value * 16807) % 2147483647;
      return value / 2147483647;
    };
  }

  function strokePath(from, to, y, rand) {
    const wobble = () => (rand() - 0.5) * 2 * JITTER;
    const span = to - from;
    return `M${from + wobble()} ${y + wobble()} C${from + span * 0.3} ${y + wobble()}, ` +
      `${from + span * 0.6} ${y + wobble()}, ${to + wobble()} ${y + wobble()}`;
  }

  function draw(marker, animate) {
    marker.querySelector('svg')?.remove();
    const text = marker.querySelector('.marker-text');
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('marker-svg');
    marker.prepend(svg);
    marker.classList.add('is-drawn');
    const origin = svg.getBoundingClientRect();
    const rand = random(Number(marker.dataset.seed) || 7);
    const paths = [];
    const rects = [...text.getClientRects()];
    // Full-width punctuation carries blank space on its right; stop at the glyph, not the box.
    const trim = TRAILING_PUNCTUATION.test(text.textContent.trim()) ?
      parseFloat(getComputedStyle(text).fontSize) * 0.5 : 0;
    rects.forEach((rect, index) => {
      const left = rect.left - origin.left - PAD_X;
      const right = rect.right - origin.left + PAD_X - (index === rects.length - 1 ? trim : 0);
      const y = rect.top - origin.top + rect.height / 2;
      const offset = rect.height * PASS_OFFSET;
      const width = String(rect.height * STROKE_RATIO);
      [[left, right, -offset], [right, left, offset]].forEach(([from, to, shift]) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', strokePath(from, to, y + shift, rand));
        path.setAttribute('stroke-width', width);
        svg.append(path);
        paths.push(path);
      });
    });
    if (!animate || reduceMotion.matches) return;
    const lengths = paths.map(path => path.getTotalLength());
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let delay = 0;
    paths.forEach((path, index) => {
      const duration = DURATION * lengths[index] / total;
      path.style.strokeDasharray = lengths[index];
      path.animate(
        [{ strokeDashoffset: lengths[index] }, { strokeDashoffset: 0 }],
        { duration, delay, easing: 'ease-out', fill: 'backwards' }
      );
      delay += duration;
    });
  }

  const markers = [...document.querySelectorAll('[data-marker]')];
  if (!markers.length) return;
  const drawn = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      drawn.add(entry.target);
      draw(entry.target, true);
    });
  }, { threshold: 0.5 });

  document.fonts.ready.then(() => {
    markers.forEach(marker => observer.observe(marker));
    let frame = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        markers.filter(marker => drawn.has(marker)).forEach(marker => draw(marker, false));
      });
    });
  });
})();
