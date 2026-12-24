(() => {
  const storageKey = 'indie-builders-theme';
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const colorScheme = document.querySelector('meta[name="color-scheme"]');
  const validTheme = (value) => value === 'light' || value === 'dark';
  let preference = null;
  let toggle;

  try {
    const saved = localStorage.getItem(storageKey);
    if (validTheme(saved)) preference = saved;
  } catch {
    // The control still works when the browser disallows storage.
  }

  function applyTheme() {
    const theme = preference || (systemTheme.matches ? 'dark' : 'light');
    if (toggle) {
      // Swap theme colors together; keep existing movement and icon transitions.
      root.classList.add('theme-changing');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        root.classList.remove('theme-changing');
      }));
    }
    root.dataset.theme = theme;
    colorScheme.content = theme;
    if (toggle) {
      const label = theme === 'dark' ? '切换到浅色模式' : '切换到暗色模式';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }
  }

  // Run before the stylesheet loads so the first paint uses the chosen theme.
  applyTheme();

  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;
    applyTheme();
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the manual choice for this visit even without persistent storage.
      }
    });
  });

  systemTheme.addEventListener('change', () => {
    if (!preference) applyTheme();
  });

  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) {
      preference = validTheme(event.newValue) ? event.newValue : null;
      applyTheme();
    }
  });
})();
