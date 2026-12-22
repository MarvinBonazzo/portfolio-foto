(function () {
  'use strict';

  var ICONS = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>'
  };

  var el = document.createElement('div');
  el.className = 'lightbox';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Immagine ingrandita');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="lightbox-stage">' +
      '<p class="lightbox-count" aria-live="polite"></p>' +
      '<img class="lightbox-img" alt="">' +
      '<button class="lightbox-btn lightbox-prev" type="button" aria-label="Immagine precedente">' + ICONS.prev + '</button>' +
      '<button class="lightbox-btn lightbox-next" type="button" aria-label="Immagine successiva">' + ICONS.next + '</button>' +
    '</div>' +
    '<p class="lightbox-caption"></p>' +
    '<button class="lightbox-btn lightbox-close" type="button" aria-label="Chiudi">' + ICONS.close + '</button>';
  document.body.appendChild(el);

  var stage = el.querySelector('.lightbox-stage');
  var img = el.querySelector('.lightbox-img');
  var caption = el.querySelector('.lightbox-caption');
  var count = el.querySelector('.lightbox-count');
  var btnPrev = el.querySelector('.lightbox-prev');
  var btnNext = el.querySelector('.lightbox-next');
  var btnClose = el.querySelector('.lightbox-close');

  var list = [];
  var index = 0;
  var lastFocus = null;

  // Riquadro che la foto occuperà. Serve prima che arrivi il file grande: così si vede subito la versione
  // piccola già scaricata, nella misura giusta, e si chiede al server solo la grandezza che serve.
  function box(item) {
    var cs = getComputedStyle(stage);
    var w = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var h = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var k = Math.min(w / item.width, h / item.height, 1);
    return { w: Math.max(1, Math.round(item.width * k)), h: Math.max(1, Math.round(item.height * k)) };
  }

  function fit() {
    if (!list[index]) return;
    var b = box(list[index]);
    img.style.width = b.w + 'px';
    img.style.height = b.h + 'px';
  }

  function srcOf(item) { return window.MB.resolve(item.full || item.src); }

  function preload(i) {
    var item = list[(i + list.length) % list.length];
    if (!item) return;
    var im = new Image();
    im.sizes = box(item).w + 'px';
    im.srcset = window.MB.srcset(item);
    im.src = srcOf(item);
  }

  function show(i) {
    index = (i + list.length) % list.length;
    var item = list[index];
    img.removeAttribute('srcset');
    img.removeAttribute('src');
    img.alt = item.alt || item.caption || '';
    img.style.backgroundImage = 'url("' + window.MB.resolve(item.src) + '")';
    fit();
    img.sizes = box(item).w + 'px';
    img.srcset = window.MB.srcset(item);
    img.src = srcOf(item);

    caption.textContent = item.caption || '';
    caption.hidden = !item.caption;

    count.textContent = (index + 1) + ' / ' + list.length;
    var multi = list.length > 1;
    btnPrev.hidden = btnNext.hidden = !multi;
    if (multi) { preload(index + 1); preload(index - 1); }
  }

  function open(items, i) {
    if (!items || !items.length) return;
    list = items;
    lastFocus = document.activeElement;
    show(i || 0);
    // Una voce in più nella cronologia: il tasto indietro del telefono chiude la foto, non il sito.
    history.pushState({ lightbox: true }, '');
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('lightbox-open');
    document.documentElement.style.overflow = 'hidden';
    btnClose.focus({ preventScroll: true });
  }

  function close(fromHistory) {
    if (!isOpen()) return;
    if (fromHistory !== true) history.back();
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    // Il focus torna all'elemento di partenza prima di togliere la classe,
    // così la tela non lo interpreta come navigazione da tastiera.
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    document.documentElement.classList.remove('lightbox-open');
    document.documentElement.style.overflow = '';
  }

  function isOpen() { return el.classList.contains('is-open'); }

  btnPrev.addEventListener('click', function () { show(index - 1); });
  btnNext.addEventListener('click', function () { show(index + 1); });
  btnClose.addEventListener('click', close);
  window.addEventListener('popstate', function () { close(true); });
  window.addEventListener('resize', function () { if (isOpen()) fit(); });

  // Click sullo sfondo vuoto chiude.
  stage.addEventListener('click', function (e) { if (e.target === stage) close(); });

  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'Tab') {
      var items = [btnPrev, btnNext, btnClose].filter(function (b) { return !b.hidden; });
      var pos = items.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? pos - 1 : pos + 1;
      items[(next + items.length) % items.length].focus();
    }
  });

  // Swipe orizzontale su touch.
  var sx = null, sy = 0;
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; }
  });
  stage.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && list.length > 1) show(index + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', function () { sx = null; });

  window.Lightbox = { open: open, close: close, isOpen: isOpen };
})();
