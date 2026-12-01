(function () {
  'use strict';

  // Percorso verso la radice del sito ("" in home, "../" nelle pagine interne),
  // così i percorsi relativi in data/images.js funzionano da qualunque pagina.
  var root = document.body.getAttribute('data-root') || '';
  window.MB = {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)'),
    resolve: function (src) {
      if (!src || /^(https?:)?\/\//.test(src) || src.charAt(0) === '/' || src.indexOf('data:') === 0) return src;
      return root + src;
    },
    // srcset da src (~900px lato lungo), mid (~1800px) e full (dimensioni width/height):
    // il browser scarica la versione più leggera che resta nitida sullo schermo.
    srcset: function (item) {
      if (!item.mid && !item.full) return '';
      var long = Math.max(item.width, item.height);
      var out = [this.resolve(item.src) + ' ' + Math.round(item.width * Math.min(1, 900 / long)) + 'w'];
      if (item.mid) out.push(this.resolve(item.mid) + ' ' + Math.round(item.width * Math.min(1, 1800 / long)) + 'w');
      if (item.full) out.push(this.resolve(item.full) + ' ' + item.width + 'w');
      return out.join(', ');
    }
  };

  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('overlay-menu');
  if (!toggle || !menu) return;

  var links = menu.querySelectorAll('a');

  function setLinksFocusable(on) {
    for (var i = 0; i < links.length; i++) links[i].tabIndex = on ? 0 : -1;
  }

  function open() {
    document.documentElement.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Chiudi il menu');
    setLinksFocusable(true);
    links[0].focus({ preventScroll: true });
  }

  function close(returnFocus) {
    document.documentElement.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Apri il menu');
    setLinksFocusable(false);
    if (returnFocus) toggle.focus({ preventScroll: true });
  }

  function isOpen() { return document.documentElement.classList.contains('menu-open'); }

  setLinksFocusable(false);

  toggle.addEventListener('click', function () {
    isOpen() ? close(false) : open();
  });

  // Chiude il menu anche quando il link punta a un'ancora della pagina corrente.
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) close(false);
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
    } else if (e.key === 'Tab') {
      // Focus trap: hamburger + voci del menu.
      var items = [toggle].concat(Array.prototype.slice.call(links));
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
