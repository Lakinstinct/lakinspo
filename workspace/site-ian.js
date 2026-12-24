(() => {
  'use strict';
  const dialog = document.querySelector('#join-dialog');
  let returnFocus = null;
  let previousOverflow = '';
  let scrollLocked = false;
  let panelAnimation = null;
  let fadeAnimation = null;
  let closing = false;

  function releaseDialog() {
    if (!scrollLocked || dialog.open) return;
    scrollLocked = false;
    closing = false;
    dialog.classList.remove('is-closing');
    document.body.classList.remove('has-join-dialog');
    document.body.style.overflow = previousOverflow;
    returnFocus?.focus({ preventScroll: true });
  }
  function closeDialog() {
    if (!dialog.open || closing) return;
    closing = true;
    const currentStyle = getComputedStyle(dialog);
    const currentOpacity = currentStyle.opacity;
    const currentTransform = currentStyle.transform;
    panelAnimation?.cancel();
    // Restore the footer while the panel recedes, rather than after it vanishes.
    document.body.classList.remove('has-join-dialog');
    dialog.classList.add('is-closing');
    const finish = () => {
      dialog.close();
      releaseDialog();
      panelAnimation?.cancel();
      panelAnimation = null;
      fadeAnimation?.cancel();
      fadeAnimation = null;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    fadeAnimation = dialog.animate([
      { opacity: currentOpacity },
      { opacity: 0 }
    ], { duration: 200, easing: 'ease', fill: 'forwards' });
    panelAnimation = dialog.animate([
      { transform: currentTransform },
      { transform: 'translateY(10px) scale(.94)' }
    ], { duration: 420, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'forwards' });
    panelAnimation.finished.then(finish, finish);
  }

  document.querySelectorAll('[data-join]').forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      if (dialog.open) return;
      returnFocus = button;
      previousOverflow = document.body.style.overflow;
      scrollLocked = true;
      document.body.style.overflow = 'hidden';
      document.body.classList.add('has-join-dialog');
      const status = document.querySelector('#copy-status');
      status.textContent = '';
      status.classList.add('sr-only');
      document.querySelectorAll('[data-copy]').forEach(copy => copy.classList.remove('is-copied'));
      dialog.showModal();
      // showModal focuses the close button, which phones draw with a focus ring; start on the panel instead.
      dialog.focus({ preventScroll: true });
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        panelAnimation = dialog.animate([
          { opacity: 0, transform: 'translateY(10px) scale(.94)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' }
        ], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      }
    });
  });
  document.querySelector('[data-close]').addEventListener('click', closeDialog);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeDialog();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button, input, a[href]')].filter(element =>
      !element.disabled && (element.type !== 'radio' || element.checked) && !element.closest('[inert]'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  // Track both ends of the pointer action: dragging from inside the panel
  // onto the backdrop should not dismiss it by accident.
  let pointerStartedOnBackdrop = false;
  dialog.addEventListener('pointerdown', event => {
    const rect = dialog.getBoundingClientRect();
    pointerStartedOnBackdrop = event.target === dialog &&
      (event.clientX < rect.left || event.clientX > rect.right ||
       event.clientY < rect.top || event.clientY > rect.bottom);
  });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    if (pointerStartedOnBackdrop && event.target === dialog && outside) closeDialog();
    pointerStartedOnBackdrop = false;
  });
  dialog.addEventListener('close', releaseDialog);
  document.querySelector('.contact-methods').addEventListener('change', event => {
    if (!event.target.matches('input[name="contact-method"]')) return;
    document.querySelectorAll('[data-contact-channel]').forEach(channel => {
      const active = channel.dataset.contactChannel === event.target.value;
      channel.classList.toggle('is-active', active);
      channel.inert = !active;
    });
  });
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const text = button.dataset.copy;
    const label = button.dataset.copyLabel;
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = label + ' copied';
      status.classList.add('sr-only');
      button.classList.add('is-copied');
    } catch {
      // Keep the real identifier selectable if clipboard access is denied.
      status.textContent = 'Copy the ' + label + ': ' + text;
      status.classList.remove('sr-only');
    }
  }));
})();

(() => {
  'use strict';
  const prose = document.querySelector('.home-prose');
  if (!prose) return;
  const chips = [...prose.querySelectorAll('.chip')];
  function isLineStart(chip) {
    const block = chip.closest('p');
    const contentLeft = block.getBoundingClientRect().left + parseFloat(getComputedStyle(block).paddingLeft);
    return chip.getBoundingClientRect().left - parseFloat(getComputedStyle(chip).marginLeft) - contentLeft < 1;
  }
  function alignChips() {
    chips.forEach(chip => chip.classList.remove('is-line-start'));
    const starts = chips.filter(isLineStart);
    starts.forEach(chip => chip.classList.add('is-line-start'));
    // Losing the margin can let a chip fit back on the line above; that one keeps its margin.
    starts.filter(chip => !isLineStart(chip)).forEach(chip => chip.classList.remove('is-line-start'));
  }
  let width = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    alignChips();
  }).observe(prose);
  document.fonts?.ready.then(alignChips);
})();
