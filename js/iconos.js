(() => {
  // Registro único de iconos: cambia aquí el nombre Hugeicons asociado a cada uso.
  const ICONOS = Object.freeze({
    agregar: 'hgi-add-01',
    api: 'hgi-api',
    abrir: 'hgi-link-square-01',
    alerta: 'hgi-alert-02',
    flechaAbajo: 'hgi-arrow-down-01',
    flechaDerecha: 'hgi-arrow-right-01',
    flechaArriba: 'hgi-arrow-up-01',
    flechaDiagonalArriba: 'hgi-arrow-up-right-01',
    premio: 'hgi-award-01',
    bolsa: 'hgi-shopping-bag-01',
    bombillo: 'hgi-bulb',
    edificio: 'hgi-building-03',
    grafico: 'hgi-chart-up',
    graficoLinea: 'hgi-chart-line-data-01',
    cerrar: 'hgi-cancel-01',
    brujula: 'hgi-compass',
    eliminar: 'hgi-delete-02',
    envio: 'hgi-delivery-truck-01',
    vista: 'hgi-eye',
    facebook: 'hgi-facebook-01',
    favorito: 'hgi-favourite',
    filtrar: 'hgi-filter',
    github: 'hgi-github',
    cuadricula: 'hgi-grid',
    alianza: 'hgi-handshake',
    ayuda: 'hgi-help-circle',
    inicio: 'hgi-home-01',
    instagram: 'hgi-instagram',
    rayo: 'hgi-lightning-01',
    ubicacion: 'hgi-location-01',
    candado: 'hgi-lock',
    correo: 'hgi-mail-01',
    menu: 'hgi-menu-01',
    mensaje: 'hgi-message-01',
    luna: 'hgi-moon-02',
    paleta: 'hgi-paint-board',
    telefono: 'hgi-call',
    portafolio: 'hgi-briefcase-01',
    actualizar: 'hgi-refresh',
    recibo: 'hgi-receipt',
    cohete: 'hgi-rocket-01',
    buscar: 'hgi-search-01',
    enviar: 'hgi-sent-01',
    ajustes: 'hgi-settings-01',
    licencias: 'hgi-software-license',
    mantenimiento: 'hgi-computer-activity',
    celular: 'hgi-smart-phone-02',
    sitioWeb: 'hgi-web-design-01',
    responsive: 'hgi-monitor-smartphone',
    seguridad: 'hgi-shield-01',
    seguridadVerificada: 'hgi-shield-check',
    destello: 'hgi-sparkles',
    destacado: 'hgi-star',
    sol: 'hgi-sun-03',
    tocar: 'hgi-cursor-pointer-01',
    usuario: 'hgi-user-circle',
    usuarioVerificado: 'hgi-user-check-01',
    equipo: 'hgi-user-group',
    whatsapp: 'hgi-whatsapp',
    cookie: 'hgi-biscuit',

    // Nuevos para Youtube-JOMB y navegación
    descargar: 'hgi-download-01',
    video: 'hgi-video-01',
    audio: 'hgi-music-note-01',
    carpeta: 'hgi-folder-01',
    listo: 'hgi-checkmark-circle-02',
    volver: 'hgi-arrow-left-01',
  });

  function hydrate(root = document) {
    const icons = [];
    if (root instanceof Element && root.matches('[data-icon]')) icons.push(root);
    if (root.querySelectorAll) icons.push(...root.querySelectorAll('[data-icon]'));

    icons.forEach((element) => {
      const icon = ICONOS[element.dataset.icon];
      if (!icon) {
        console.warn(`No hay un icono registrado para "${element.dataset.icon}".`);
        return;
      }
      const extraClasses = [...element.classList].filter((name) => !name.startsWith('hgi-'));
      element.className = ['hgi-stroke', icon, ...extraClasses].join(' ');
      element.setAttribute('aria-hidden', 'true');
    });
  }

  function html(name, extraClasses = '') {
    const icon = ICONOS[name];
    if (!icon) throw new Error(`No hay un icono registrado para "${name}".`);
    const classes = extraClasses ? ` ${extraClasses}` : '';
    return `<i class="hgi-stroke ${icon}${classes}" aria-hidden="true"></i>`;
  }

  window.jombIcons = Object.freeze({ ICONOS, hydrate, html });
  hydrate(document);
})();
