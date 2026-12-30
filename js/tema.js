document.addEventListener('DOMContentLoaded', () => {
  const buttons = [
    document.getElementById('toggle-theme'),
    document.getElementById('toggle-theme-mobile')
  ].filter(Boolean);
  const root = document.documentElement;

  function updateButton(button, theme) {
    const icon = button.querySelector('i');
    if (icon) {
      icon.dataset.icon = theme === 'dark' ? 'sol' : 'luna';
      window.jombIcons?.hydrate(icon);
    }
    button.setAttribute('aria-label', theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  function applyTheme(theme, persist = true) {
    root.setAttribute('data-bs-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    document.body.classList.toggle('dark', theme === 'dark');
    if (persist) {
      try {
        localStorage.setItem('theme', theme);
      } catch (error) {
        console.warn('No se pudo guardar la preferencia de tema:', error);
      }
    }
    buttons.forEach((button) => updateButton(button, theme));
  }

  const initialTheme = root.getAttribute('data-bs-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme, false);
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextTheme = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const bounds = button.getBoundingClientRect();
      const x = bounds.left + bounds.width / 2;
      const y = bounds.top + bounds.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

      root.style.setProperty('--theme-origin-x', `${x}px`);
      root.style.setProperty('--theme-origin-y', `${y}px`);
      root.style.setProperty('--theme-reveal-radius', `${radius}px`);

      if (!reducedMotion && document.startViewTransition) {
        document.getElementById('theme-water-distortion')?.beginElement?.();
        document.startViewTransition(() => applyTheme(nextTheme));
      } else if (!reducedMotion) {
        root.classList.add('theme-color-transition');
        applyTheme(nextTheme);
        window.setTimeout(() => root.classList.remove('theme-color-transition'), 520);
      } else {
        applyTheme(nextTheme);
      }
    });
  });
});
