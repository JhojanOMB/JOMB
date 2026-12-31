document.addEventListener('DOMContentLoaded', () => {
  const buttons = [
    document.getElementById('toggle-theme'),
    document.getElementById('toggle-theme-mobile')
  ].filter(Boolean);
  const root = document.documentElement;

  // ── Overlay de expansión (efecto agua) ──
  const overlay = document.createElement('div');
  overlay.id = 'theme-reveal-overlay';
  overlay.className = 'theme-reveal-overlay';
  overlay.style.display = 'none';
  document.body.insertBefore(overlay, document.body.firstChild);

  // ── Contenedor de anillos de onda (ripple) ──
  const rippleContainer = document.createElement('div');
  rippleContainer.className = 'theme-ripple-container';
  document.body.insertBefore(rippleContainer, document.body.firstChild);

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

  function crearOnda(x, y, radius, delay = 0, duration = 700, opacity = 0.35, width = 2) {
    const ring = document.createElement('div');
    ring.className = 'theme-ripple-ring';
    ring.style.left = `${x - radius / 2}px`;
    ring.style.top = `${y - radius / 2}px`;
    ring.style.width = `${radius}px`;
    ring.style.height = `${radius}px`;
    ring.style.borderWidth = `${width}px`;
    ring.style.opacity = opacity;
    rippleContainer.appendChild(ring);

    anime({
      targets: ring,
      scale: [0, 1],
      opacity: [opacity, 0],
      left: [x, x - radius / 2],
      top: [y, y - radius / 2],
      width: [0, radius],
      height: [0, radius],
      borderWidth: [width, width],
      delay,
      duration,
      easing: 'easeOutQuad',
      complete: () => {
        ring.remove();
      }
    });
  }

  function expandirDesdeBoton(button, nextTheme, onComplete) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bounds = button.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    root.style.setProperty('--theme-origin-x', `${x}px`);
    root.style.setProperty('--theme-origin-y', `${y}px`);
    root.style.setProperty('--theme-reveal-radius', `${radius}px`);

    if (reducedMotion) {
      applyTheme(nextTheme);
      onComplete?.();
      return;
    }

    // Inicia la distorsión de agua del SVG (si existe)
    const distortion = document.getElementById('theme-water-distortion');
    distortion?.beginElement?.();

    // Animar el filtro de turbulencia para efecto de agua en movimiento
    const turbulence = document.querySelector('#theme-water-ripple feTurbulence');
    if (turbulence) {
      anime({
        targets: turbulence,
        baseFrequency: [0.018, 0.035, 0.018],
        duration: 600,
        easing: 'easeInOutQuad',
        update: (anim) => {
          turbulence.setAttribute('baseFrequency', anim.animations[0].currentValue);
        }
      });
    }

    // Muestra el overlay en el origen con radio 0
    overlay.style.display = 'block';
    overlay.style.clipPath = `circle(0 at ${x}px ${y}px)`;

    // Aplica el tema para que el overlay herede el nuevo color de fondo
    applyTheme(nextTheme);

    // Crea múltiples ondas concéntricas (ripple effect)
    crearOnda(x, y, radius, 0, 700, 0.4, 2.5);   // Onda principal
    crearOnda(x, y, radius * 0.6, 80, 500, 0.25, 2); // Onda secundaria
    crearOnda(x, y, radius * 0.3, 160, 400, 0.2, 1.5); // Onda terciaria

    // Anime.js: expande el círculo de máscara desde el botón hasta los bordes
    anime({
      targets: { r: 0 },
      r: radius,
      duration: 600,
      easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)',
      update: (anim) => {
        const currentR = anim.animations[0].currentValue;
        overlay.style.clipPath = `circle(${currentR}px at ${x}px ${y}px)`;
      },
      complete: () => {
        overlay.style.display = 'none';
        overlay.style.clipPath = `circle(0 at ${x}px ${y}px)`;
        onComplete?.();
      }
    });
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextTheme = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && document.startViewTransition) {
        document.startViewTransition(() => {
          expandirDesdeBoton(button, nextTheme);
        });
      } else {
        expandirDesdeBoton(button, nextTheme);
      }
    });
  });
});
