// Genera la pagina /progetti/ a partire da PROJECTS e IMAGES (data/images.js).
(function () {
  'use strict';

  var index = document.getElementById('project-index');
  var list = document.getElementById('project-list');
  var projects = window.PROJECTS || [];
  var images = window.IMAGES || [];
  if (!list) return;

  function h(tag, attrs, text) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (text != null) el.textContent = text;
    return el;
  }

  function format(img) {
    var r = img.width / img.height;
    return r > 1.1 ? 'landscape' : r < 0.9 ? 'portrait' : 'square';
  }

  projects.forEach(function (p) {
    var photos = images.filter(function (img) { return img.project === p.id; });

    if (index) {
      var a = h('a', { href: '#' + p.id });
      a.appendChild(h('span', {}, p.title));
      a.appendChild(h('span', { class: 'year' }, String(p.year)));
      var li = h('li');
      li.appendChild(a);
      index.appendChild(li);
    }

    var section = h('section', { class: 'project', id: p.id, 'aria-labelledby': p.id + '-title' });
    var head = h('header', { class: 'project-head' });
    var title = h('h2', { id: p.id + '-title' }, p.title);
    title.appendChild(h('span', { class: 'year' }, String(p.year)));
    head.appendChild(title);
    if (p.description) head.appendChild(h('p', {}, p.description));
    section.appendChild(head);

    // Due verticali di seguito stanno affiancate; una verticale rimasta sola va a sinistra o a destra, a turno.
    var gallery = h('div', { class: 'gallery' });
    var classes = [];
    var alone = 0;
    for (var n = 0; n < photos.length; n++) {
      var f = format(photos[n]);
      if (f === 'portrait' && photos[n + 1] && format(photos[n + 1]) === 'portrait') {
        classes[n] = f;
        classes[++n] = f + ' is-right';
      } else {
        classes[n] = f === 'portrait' ? f + ' is-alone' + (alone++ % 2 ? ' is-right' : '') : f;
      }
    }
    photos.forEach(function (img, i) {
      var pair = /portrait/.test(classes[i]) && !/is-alone/.test(classes[i]);
      var fig = h('figure', { class: classes[i] });
      var btn = h('button', { type: 'button', 'aria-label': 'Ingrandisci: ' + (img.alt || img.caption || 'immagine') });
      var el = h('img', {
        src: window.MB.resolve(img.mid || img.src),
        srcset: window.MB.srcset(img),
        sizes: '(max-width: 760px) 100vw, ' + (pair ? '430px' : /portrait/.test(classes[i]) ? '560px' : '920px'),
        width: img.width,
        height: img.height,
        alt: img.alt || img.caption || '',
        loading: 'lazy',
        decoding: 'async'
      });
      btn.appendChild(el);
      btn.addEventListener('click', function () { window.Lightbox.open(photos, i); });
      fig.appendChild(btn);
      if (img.caption) fig.appendChild(h('figcaption', {}, img.caption));
      gallery.appendChild(fig);
    });
    section.appendChild(gallery);
    section.appendChild(h('a', { class: 'to-index', href: '#project-index' }, '↑ Tutti i progetti'));
    list.appendChild(section);
  });

  // L'ancora nell'URL (es. /progetti/#interni) esiste solo dopo il rendering.
  if (location.hash) {
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
})();
