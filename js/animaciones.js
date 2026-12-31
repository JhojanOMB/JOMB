(() => {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

  function inicializarAnimaciones() {
    if (REDUCED.matches) return;

    const inicio = document.getElementById('inicio');
    if (!inicio) return; // Solo animar en la página de inicio

    anime.remove('.anime-inicio');

    // ── Hero: título principal ──
    anime({
      targets: '#inicio h1.anime-inicio',
      opacity: [0, 1],
      translateY: [40, 0],
      duration: 900,
      easing: 'easeOutExpo',
      delay: 150
    });

    // ── Hero: descripción ──
    anime({
      targets: '#inicio p.anime-inicio',
      opacity: [0, 1],
      translateY: [40, 0],
      duration: 900,
      easing: 'easeOutExpo',
      delay: 350
    });

    // ── Hero: botón Contáctanos ──
    anime({
      targets: '#inicio .btn-neumorph-morado.anime-inicio',
      opacity: [0, 1],
      translateY: [40, 0],
      scale: [0.85, 1],
      duration: 900,
      easing: 'easeOutExpo',
      delay: 550
    });

    // ── Hero: imagen mascota Jomby ──
    anime({
      targets: '#inicio img[alt="Mascota Jomby saludando"].anime-inicio',
      opacity: [0, 1],
      translateX: [60, 0],
      duration: 1100,
      easing: 'easeOutExpo',
      delay: 100
    });

    // ── Servicios: título y descripción ──
    anime({
      targets: '#servicios h2.anime-inicio, #servicios p.anime-inicio',
      opacity: [0, 1],
      translateY: [30, 0],
      duration: 800,
      easing: 'easeOutExpo',
      delay: anime.stagger(250, { start: 200 })
    });

    // ── Servicios: tarjetas (stagger) ──
    anime({
      targets: '#contenedor-servicios article.anime-inicio',
      opacity: [0, 1],
      translateY: [40, 0],
      duration: 800,
      easing: 'easeOutExpo',
      delay: anime.stagger(180, { start: 500 })
    });

    // ── Sobre nosotros: título y texto ──
    anime({
      targets: '#sobre-nosotros h2.anime-inicio, #sobre-nosotros p.anime-inicio',
      opacity: [0, 1],
      translateY: [30, 0],
      duration: 800,
      easing: 'easeOutExpo',
      delay: anime.stagger(250, { start: 200 })
    });

    // ── Sobre nosotros: logo ──
    anime({
      targets: '#sobre-nosotros img[alt="Logo de JOMB"].anime-inicio',
      opacity: [0, 1],
      scale: [0.85, 1],
      duration: 900,
      easing: 'easeOutExpo',
      delay: 700
    });

    // ── Contacto: título y texto ──
    anime({
      targets: '#contacto h2.anime-inicio, #contacto p.anime-inicio',
      opacity: [0, 1],
      translateY: [30, 0],
      duration: 800,
      easing: 'easeOutExpo',
      delay: anime.stagger(250, { start: 200 })
    });

    // ── Contacto: formulario inputs con stagger ──
    anime({
      targets: '#contact-form input.anime-inicio, #contact-form textarea.anime-inicio, #contact-form button.anime-inicio',
      opacity: [0, 1],
      translateY: [25, 0],
      duration: 700,
      easing: 'easeOutExpo',
      delay: anime.stagger(120, { start: 400 })
    });
  }

  window.inicializarAnimaciones = inicializarAnimaciones;
})();
