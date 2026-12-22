/*
  Tela infinita.

  Le foto sono distribuite in un "blocco" di colonne largo TILE_W. Il blocco si
  ripete all'infinito in orizzontale; ogni colonna si ripete all'infinito in
  verticale con il proprio periodo, quindi non ci sono bordi visibili.
  A ogni frame si calcolano solo le foto che cadono nella viewport (più un
  margine) e si riutilizzano i nodi DOM da un pool.
*/
(function () {
  'use strict';

  var canvas = document.getElementById('canvas');
  var layer = canvas && canvas.querySelector('.canvas-layer');
  var images = window.IMAGES || [];
  if (!canvas || !layer || !images.length) return;

  var reduced = window.MB.reducedMotion;
  var hint = document.querySelector('.canvas-hint');

  // ---------- Layout ----------

  var MARGIN = 300;           // px renderizzati fuori schermo
  var FRICTION = 0.94;        // decelerazione per frame a 60fps
  var DRAG_THRESHOLD = 6;     // px oltre i quali un click diventa drag
  var KEY_SPEED = 0.9;        // px/ms con le frecce

  var columns = [];
  var tileW = 0;
  var layoutKey = '';

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function buildLayout() {
    var mobile = window.innerWidth < 760;
    var key = mobile ? 'm' : 'd';
    if (key === layoutKey) return false;
    layoutKey = key;

    var minW = mobile ? 120 : 180;
    var maxW = mobile ? 160 : 260;
    var k = mobile ? 0.6 : 1;
    var rnd = mulberry32(20261201);

    var n = images.length;
    var colCount = Math.max(5, Math.min(9, Math.round(Math.sqrt(n * 2))));
    var perCol = Math.max(4, Math.ceil(n / colCount));
    var slots = colCount * perCol;

    // Ordine casuale ma stabile delle foto, ripetute se non bastano.
    var order = [];
    for (var s = 0; s < slots; s++) order.push(s % n);
    for (var j = order.length - 1; j > 0; j--) {
      var r = Math.floor(rnd() * (j + 1));
      var tmp = order[j]; order[j] = order[r]; order[r] = tmp;
    }

    columns = [];
    var x = 0;
    for (var c = 0; c < colCount; c++) {
      var slotW = maxW + 40 * k;
      var col = {
        x: x,
        w: slotW,
        speed: 0.86 + rnd() * 0.28,        // fattore di parallasse verticale
        offset: -rnd() * 400 * k,
        items: [],
        period: 0
      };
      var y = 0;
      for (var i = 0; i < perCol; i++) {
        var img = images[order[c * perCol + i]];
        var w = Math.round(minW + rnd() * (maxW - minW));
        var h = Math.round(w * img.height / img.width);
        col.items.push({
          index: order[c * perCol + i],
          x: Math.round(rnd() * (slotW - w)),
          y: y,
          w: w,
          h: h
        });
        y += h + Math.round((60 + rnd() * 110) * k);
      }
      col.period = y;
      columns.push(col);
      x += slotW + Math.round((50 + rnd() * 70) * k);
    }
    tileW = x;
    return true;
  }

  // ---------- Pool di nodi ----------

  var active = new Map();   // chiave -> nodo
  var pool = [];

  function onImgLoad() { this.classList.add('is-loaded'); }

  function createNode() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile';
    var inner = document.createElement('span');
    inner.className = 'tile-inner';
    var img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    img.addEventListener('load', onImgLoad);
    inner.appendChild(img);
    btn.appendChild(inner);
    btn._img = img;
    layer.appendChild(btn);
    return btn;
  }

  function acquire(item) {
    var node = pool.pop() || createNode();
    var data = images[item.index];
    var img = node._img;
    var src = window.MB.resolve(data.src);
    node.style.width = item.w + 'px';
    node.style.height = item.h + 'px';
    node.dataset.index = item.index;
    node.setAttribute('aria-label', 'Apri: ' + (data.alt || data.caption || 'immagine'));
    img.sizes = item.w + 'px';
    if (img.getAttribute('src') !== src) {
      img.classList.remove('is-loaded');
      img.width = data.width;
      img.height = data.height;
      img.alt = data.alt || data.caption || '';
      img.srcset = window.MB.srcset(data);
      img.src = src;
      if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
    }
    node.hidden = false;
    node._item = item;
    return node;
  }

  function release(node) {
    if (document.activeElement === node) node.blur();
    node.hidden = true;
    pool.push(node);
  }

  // ---------- Camera e movimento ----------

  var cam = { x: 0, y: 0 };
  var vel = { x: 0, y: 0 };          // px/ms
  var target = null;                 // animazione verso un punto (focus da tastiera)
  var keys = { x: 0, y: 0 };
  var held = {};
  var dirty = true;
  var vw = window.innerWidth;
  var vh = window.innerHeight;

  function frac(v) { return v - Math.floor(v); }

  function render() {
    var seen = new Set();
    var parallax = !reduced.matches;
    var t0 = Math.floor((cam.x - MARGIN) / tileW);
    var t1 = Math.floor((cam.x + vw + MARGIN) / tileW);

    for (var t = t0; t <= t1; t++) {
      for (var c = 0; c < columns.length; c++) {
        var col = columns[c];
        var cx = t * tileW + col.x - cam.x;
        if (cx > vw + MARGIN || cx + col.w < -MARGIN) continue;

        var speed = parallax ? col.speed : 1;
        // Ogni ripetizione orizzontale del blocco è sfasata in verticale,
        // così la stessa colonna non appare allineata a sé stessa.
        var off = col.offset + frac(t * 0.382) * col.period - cam.y * speed;
        var k0 = Math.floor((-MARGIN - off) / col.period) - 1;

        for (var k = k0; ; k++) {
          var base = off + k * col.period;
          if (base > vh + MARGIN) break;
          for (var i = 0; i < col.items.length; i++) {
            var it = col.items[i];
            var y = base + it.y;
            if (y > vh + MARGIN || y + it.h < -MARGIN) continue;
            var key = t + ',' + c + ',' + k + ',' + i;
            seen.add(key);
            var node = active.get(key);
            if (!node) { node = acquire(it); active.set(key, node); }
            node._sx = cx + it.x;
            node._sy = y;
            node.style.transform = 'translate3d(' + node._sx.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
          }
        }
      }
    }

    active.forEach(function (node, key) {
      if (!seen.has(key)) { release(node); active.delete(key); }
    });
  }

  function moveBy(dx, dy) {
    cam.x += dx;
    cam.y += dy;
    dirty = true;
    wake();
  }

  // Il ciclo gira solo quando qualcosa si muove: a tela ferma il telefono non consuma batteria.
  var last = 0;
  var frame = 0;
  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }

  function loop(now) {
    frame = 0;
    var dt = Math.max(0, Math.min(48, now - last));
    last = now;

    if (keys.x || keys.y) {
      vel.x = keys.x * KEY_SPEED;
      vel.y = keys.y * KEY_SPEED;
      moveBy(vel.x * dt, vel.y * dt);
    } else if (target) {
      var ex = target.x - cam.x, ey = target.y - cam.y;
      var ease = reduced.matches ? 1 : 1 - Math.pow(0.88, dt / 16.67);
      moveBy(ex * ease, ey * ease);
      if (Math.abs(ex) < 0.5 && Math.abs(ey) < 0.5) target = null;
    } else if (!dragging && (vel.x || vel.y)) {
      if (reduced.matches) {
        vel.x = vel.y = 0;
      } else {
        moveBy(vel.x * dt, vel.y * dt);
        var f = Math.pow(FRICTION, dt / 16.67);
        vel.x *= f; vel.y *= f;
        if (Math.abs(vel.x) < 0.01 && Math.abs(vel.y) < 0.01) vel.x = vel.y = 0;
      }
    }

    var moving = dragging || vel.x || vel.y || target;
    canvas.classList.toggle('is-moving', !!(dragging && moved));

    if (dirty) { render(); dirty = false; }
    if (moving && hint && !hint.classList.contains('is-hidden') && moved) hint.classList.add('is-hidden');
    if (!frame && (dirty || keys.x || keys.y || target || (!dragging && (vel.x || vel.y)))) frame = requestAnimationFrame(loop);
  }

  // ---------- Drag (mouse + touch) ----------

  var dragging = false;
  var moved = false;
  var pointerId = null;
  var start = { x: 0, y: 0 };
  var prev = { x: 0, y: 0 };
  var samples = [];
  var suppressClick = false;

  canvas.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || pointerId !== null) return;
    pointerId = e.pointerId;
    dragging = true;
    moved = false;
    suppressClick = false;
    target = null;
    vel.x = vel.y = 0;
    start.x = prev.x = e.clientX;
    start.y = prev.y = e.clientY;
    samples = [{ t: e.timeStamp, x: e.clientX, y: e.clientY }];
  });

  window.addEventListener('pointermove', function (e) {
    if (e.pointerId !== pointerId) return;
    if (!moved) {
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < DRAG_THRESHOLD) return;
      moved = true;
      document.documentElement.classList.add('is-dragging');
    }
    moveBy(prev.x - e.clientX, prev.y - e.clientY);
    prev.x = e.clientX;
    prev.y = e.clientY;
    samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    while (samples.length > 2 && e.timeStamp - samples[0].t > 100) samples.shift();
  });

  function endDrag(e) {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    dragging = false;
    document.documentElement.classList.remove('is-dragging');
    wake();
    if (!moved) return;
    suppressClick = true;
    var a = samples[0], b = samples[samples.length - 1];
    var dt = b.t - a.t;
    // Se il puntatore è rimasto fermo prima del rilascio, niente inerzia.
    if (dt > 0 && e.timeStamp - b.t < 80 && !reduced.matches) {
      var max = 4;
      vel.x = Math.max(-max, Math.min(max, (a.x - b.x) / dt));
      vel.y = Math.max(-max, Math.min(max, (a.y - b.y) / dt));
    }
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // ---------- Click / apertura lightbox ----------

  canvas.addEventListener('click', function (e) {
    if (suppressClick) { suppressClick = false; e.preventDefault(); return; }
    var tile = e.target.closest('.tile');
    if (!tile || !window.Lightbox) return;
    window.Lightbox.open(images, Number(tile.dataset.index));
  });

  // ---------- Rotella / trackpad ----------

  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    var unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh : 1;
    var dx = e.deltaX * unit, dy = e.deltaY * unit;
    if (e.shiftKey && !dx) { dx = dy; dy = 0; }
    target = null;
    vel.x = vel.y = 0;
    moveBy(dx, dy);
    if (hint) hint.classList.add('is-hidden');
  }, { passive: false });

  // ---------- Tastiera ----------

  var KEYMAP = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  function updateKeys() {
    keys.x = (held.ArrowRight ? 1 : 0) - (held.ArrowLeft ? 1 : 0);
    keys.y = (held.ArrowDown ? 1 : 0) - (held.ArrowUp ? 1 : 0);
    if (keys.x || keys.y) wake();
  }

  function canUseArrows() {
    var html = document.documentElement;
    return !html.classList.contains('menu-open') && !html.classList.contains('lightbox-open');
  }

  document.addEventListener('keydown', function (e) {
    if (!KEYMAP[e.key] || !canUseArrows() || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    target = null;
    if (reduced.matches) {
      var d = KEYMAP[e.key];
      moveBy(d[0] * 160, d[1] * 160);
      return;
    }
    held[e.key] = true;
    updateKeys();
  });

  document.addEventListener('keyup', function (e) {
    if (!KEYMAP[e.key]) return;
    held[e.key] = false;
    updateKeys();
  });

  window.addEventListener('blur', function () { held = {}; updateKeys(); });

  // Tab su una foto: la tela si sposta per centrarla.
  canvas.addEventListener('focusin', function (e) {
    var tile = e.target.closest('.tile');
    if (!tile || !tile.matches(':focus-visible') || dragging || !canUseArrows()) return;
    var item = tile._item;
    var col = null;
    for (var c = 0; c < columns.length; c++) if (columns[c].items.indexOf(item) !== -1) col = columns[c];
    var speed = reduced.matches || !col ? 1 : col.speed;
    var dx = tile._sx + item.w / 2 - vw / 2;
    var dy = tile._sy + item.h / 2 - vh / 2;
    vel.x = vel.y = 0;
    target = { x: cam.x + dx, y: cam.y + dy / speed };
    wake();
  });

  // Il focus su una foto ai bordi non deve far scorrere il contenitore.
  canvas.addEventListener('scroll', function () { canvas.scrollTop = 0; canvas.scrollLeft = 0; });

  // ---------- Avvio ----------

  window.addEventListener('resize', function () {
    vw = window.innerWidth;
    vh = window.innerHeight;
    if (buildLayout()) {
      active.forEach(release);
      active.clear();
    }
    dirty = true;
    wake();
  });

  buildLayout();
  // Parte da un punto qualunque del blocco, non dall'angolo.
  cam.x = tileW * 0.37 - vw / 2;
  cam.y = 0;
  wake();
})();
