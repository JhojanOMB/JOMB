(() => {
  // Deriva la raíz del sitio desde este script para que los assets funcionen
  // también cuando GitHub Pages publica el proyecto bajo /JOMB/.
  const siteRoot = new URL('../', document.currentScript.src);
  const assetPath = (path) => new URL(path, siteRoot).href;

  const proyectos = [
    { nombre: 'Tienda JOMB', descripcion: 'E-commerce con carrito dinamico y pasarela de pagos en linea.', imagen: assetPath('img/Tienda_jomb/Dashboard.png'), detalle: 'paginas/portafolio/tienda-online.html', category: 'web', tech: ['Django', 'Wompi', 'Tailwind', 'Angular'] },
    { nombre: 'Masivos OLE! Logistics', descripcion: 'Plataforma para centralizar cotizaciones de transporte y consultar indicadores de fletes.', imagen: assetPath('img/ole_logistics/camion.webp'), detalle: 'paginas/portafolio/masivos-ole-logistics.html', category: 'web', tech: ['Django', 'Bootstrap', 'Chart.js'] },
    { nombre: 'Finanworld', descripcion: 'Sistema de creditos de libranza para pensionados.', imagen: assetPath('img/Logos/JOMB.webp'), detalle: 'paginas/portafolio/finanworld.html', category: 'web', tech: ['Django', 'Tailwind'] },
    { nombre: 'Youtube-JOMB', descripcion: 'Aplicativo para descargar videos y audios en Windows y Linux.', imagen: assetPath('img/jomb_youtube/principal.webp'), detalle: 'paginas/portafolio/youtube-jomb.html', category: 'desktop', tech: ['Python', 'Tkinter', 'Pytube'] }
  ];

  const diseños = [
    { nombre: 'Bojack Horseman', subtitle: 'Ilustración personalizada', descripcion: 'Bojack en una versión de dibujo de Snoppy, para que veas uno de nuestros diseños para tu website.', imagen: assetPath('img/diseños/Bojack.webp'), alt: 'Ilustración de Bojack Horseman' }
  ];

  let screenshotTrigger = null;

  function closeScreenshot() {
    const lightbox = document.getElementById('tienda-screenshot-lightbox');
    if (!lightbox) return;
    lightbox.remove();
    document.body.classList.remove('preview-open');
    screenshotTrigger?.focus();
    screenshotTrigger = null;
  }

  function openScreenshot(image) {
    if (document.getElementById('tienda-screenshot-lightbox')) return;
    const lightbox = document.createElement('div');
    lightbox.id = 'tienda-screenshot-lightbox';
    lightbox.className = 'fixed inset-0 z-[2100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Imagen ampliada');
    screenshotTrigger = image;
    lightbox.innerHTML = '<button type="button" class="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-300" aria-label="Cerrar imagen ampliada">&times;</button><img class="max-h-[90vh] max-h-[90dvh] max-w-[94vw] object-contain" alt="">';
    const enlarged = lightbox.querySelector('img');
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt;
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox || event.target.closest('button')) closeScreenshot(); });
    document.body.appendChild(lightbox);
    document.body.classList.add('preview-open');
    lightbox.querySelector('button').focus();
  }

  document.addEventListener('click', (event) => {
    const image = event.target instanceof Element ? event.target.closest('#tienda-online figure img, #masivos-ole-logistics figure img') : null;
    if (image) openScreenshot(image);
  });

  document.addEventListener('keydown', (event) => {
    const lightbox = document.getElementById('tienda-screenshot-lightbox');
    if (lightbox && event.key === 'Escape') { event.preventDefault(); closeScreenshot(); return; }
    if (!lightbox && event.target instanceof HTMLImageElement && event.target.matches('#tienda-online figure img, #masivos-ole-logistics figure img') && ['Enter', ' '].includes(event.key)) {
      event.preventDefault(); openScreenshot(event.target);
    }
  });

  document.addEventListener('error', (event) => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.matches('#tienda-online img[data-optional-icon], #masivos-ole-logistics img[data-optional-icon]')) {
      image.hidden = true;
    }
  }, true);

  function renderPortafolio(items = proyectos) {
    const grid = document.getElementById('portafolio-grid');
    const template = document.getElementById('portafolio-card-template');
    if (!grid || !template) return;
    const { create } = window.appDom || {};
    grid.replaceChildren();
    if (!items.length) {
      const emptyState = create?.('p', { class: 'col-span-full rounded-2xl neumorph-inset p-8 text-center text-gray-700 dark:text-gray-200', text: 'No encontramos proyectos que coincidan con tu busqueda.' });
      if (emptyState) grid.appendChild(emptyState);
      return;
    }
    items.forEach((proyecto) => {
      const card = template.content.cloneNode(true);
      const cardRoot = card.querySelector('[data-role="card"]');
      const image = card.querySelector('img');
      const title = card.querySelector('[data-role="title"]');
      const description = card.querySelector('[data-role="desc"]');
      const tags = card.querySelector('[data-role="tags"]');
      if (image) { image.src = proyecto.imagen; image.alt = proyecto.nombre; image.onerror = () => { image.onerror = null; image.src = assetPath('img/Logos/JOMB.webp'); }; }
      if (title) title.textContent = proyecto.nombre;
      if (description) description.textContent = proyecto.descripcion;
      if (tags && create) tags.replaceChildren(...proyecto.tech.map((tecnologia) => create('span', { class: 'rounded-full border px-3 py-1 text-xs font-semibold', text: tecnologia })));
      if (cardRoot) {
        cardRoot.href = proyecto.detalle;
        cardRoot.dataset.load = proyecto.detalle;
        cardRoot.setAttribute('aria-label', `Ver detalles de ${proyecto.nombre}`);
      }
      grid.appendChild(card);
    });
    window.jombIcons?.hydrate(grid);
  }

  function renderDisenos() {
    const grid = document.getElementById('portafolio-designs-grid');
    const template = document.getElementById('portafolio-design-card-template');
    if (!grid || !template) return;

    grid.replaceChildren();
    diseños.forEach((diseño) => {
      const card = template.content.cloneNode(true);
      const cardRoot = card.querySelector('article');
      const image = card.querySelector('[data-role="image"]');
      const title = card.querySelector('[data-role="title"]');
      const subtitle = card.querySelector('[data-role="subtitle"]');
      const description = card.querySelector('[data-role="description"]');
      if (!cardRoot || !image) return;

      cardRoot.tabIndex = 0;
      cardRoot.setAttribute('aria-label', `Diseño: ${diseño.nombre}`);
      cardRoot.classList.add('focus-visible:outline', 'focus-visible:outline-2', 'focus-visible:outline-offset-4', 'focus-visible:outline-violet-500');
      image.src = diseño.imagen.replace(/ /g, '%20').replace(/ñ/g, '%C3%B1');
      image.alt = diseño.alt || `Vista previa de ${diseño.nombre}`;
      image.onerror = () => cardRoot.remove();
      if (title) title.textContent = diseño.nombre;
      if (subtitle) subtitle.textContent = diseño.subtitle || 'Diseño adaptable';
      if (description) description.textContent = diseño.descripcion;
      grid.appendChild(card);
    });
  }

  function setupPortafolioControls() {
    renderDisenos();
    const input = document.getElementById('portafolio-search');
    const buttons = [...document.querySelectorAll('#portafolio .btn-neumorph[data-cat]')];
    const grid = document.getElementById('portafolio-grid');
    const debounce = window.appDom?.debounce;
    if (!input || !buttons.length) return;

    let category = 'all';
    const filter = () => {
      const query = input.value.trim().toLowerCase();
      if (grid) grid.hidden = false;
      renderPortafolio(proyectos.filter((proyecto) => {
        const searchableText = [proyecto.nombre, proyecto.descripcion, ...proyecto.tech].join(' ').toLowerCase();
        return (category === 'all' || proyecto.category === category) && searchableText.includes(query);
      }));
    };

    input.oninput = debounce ? debounce(filter) : filter;
    buttons.forEach((button) => { button.onclick = () => {
      buttons.forEach((item) => { item.classList.remove('is-selected'); item.setAttribute('aria-pressed', 'false'); });
      button.classList.add('is-selected');
      button.setAttribute('aria-pressed', 'true');
      category = button.dataset.cat || 'all';
      filter();
    }; });
    filter();
  }

  window.appPortafolio = { renderPortafolio, renderDisenos, setupPortafolioControls };
})();
