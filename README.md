# Marvin Bonazzo — portfolio

Sito statico (HTML, CSS, JavaScript vanilla): nessun framework, nessun build step.

```
index.html            home con la tela infinita
progetti/index.html   elenco progetti (generato da data/images.js)
about/index.html      bio, CV, contatti
css/style.css
js/canvas.js          tela trascinabile, inerzia, parallasse, virtualizzazione
js/lightbox.js        lightbox a schermo intero
js/menu.js            menu hamburger + utility condivise
js/projects.js        costruisce la pagina Progetti
data/images.js        TUTTE le foto e i progetti
images/               le tue foto
```

## Provarlo in locale

Serve un piccolo server (aprendo `index.html` con doppio clic alcune cose non funzionano). Dalla cartella del sito:

```bash
python3 -m http.server 8000
```

poi apri <http://localhost:8000>.

## Sostituire le immagini

Ogni foto è salvata in tre versioni WebP (senza metadati EXIF/GPS) e il browser sceglie la più leggera che resta nitida:
`-s` 900 px di lato lungo (griglia), `-m` 1800 px (schermi retina, pagina Progetti), `-l` 2800 px (lightbox).

1. Per crearle da un JPEG (serve `cwebp`: `brew install webp`), es. per una foto orizzontale:

   ```bash
   cwebp -q 80 -metadata none -resize 900 0 foto.jpg -o images/foto-s.webp
   cwebp -q 82 -metadata none -resize 1800 0 foto.jpg -o images/foto-m.webp
   cwebp -q 85 -metadata none -resize 2800 0 foto.jpg -o images/foto-l.webp
   ```

   Per una verticale usa `-resize 0 900`, `0 1800`, `0 2800`.
2. Apri `data/images.js` e sostituisci gli oggetti di `IMAGES`:

   ```js
   { src: "images/foto-s.webp", mid: "images/foto-m.webp", full: "images/foto-l.webp", width: 2800, height: 1863, caption: "Titolo, 2025", project: "autunno-2024" },
   ```

   - `width` e `height` sono le dimensioni del file più grande (`-l`).
   - Basta anche solo `src` (un JPEG qualsiasi): in quel caso viene usato ovunque.

   - `width` e `height` sono le dimensioni reali del file (servono per le proporzioni).
   - `caption` è anche il testo alternativo.
   - `project` deve corrispondere a un `id` in `PROJECTS`.
   - Facoltativo: `full: "images/foto-grande.jpg"` per una versione più grande nel lightbox.
3. Modifica `PROJECTS` (titolo, anno, descrizione) nello stesso file.

Il ritratto, la bio, il CV, l'indirizzo email e il link Instagram sono direttamente nell'HTML: cerca `ciao@marvinbonazzo.it` e `instagram.com/` in `index.html`, `progetti/index.html` e `about/index.html`.

## Pubblicare su GitHub Pages

1. Crea un repository su GitHub (per avere l'indirizzo `tuonome.github.io` chiamalo esattamente così; con qualsiasi altro nome il sito sarà su `tuonome.github.io/nome-repo/` e funziona lo stesso, perché i percorsi sono relativi).
2. Carica i file:

   ```bash
   git init
   git add .
   git commit -m "Primo commit"
   git branch -M main
   git remote add origin https://github.com/TUONOME/NOME-REPO.git
   git push -u origin main
   ```

3. Su GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, cartella `/ (root)`, **Save**. Dopo un minuto il sito è online.

Gli originali `.jpg` nella cartella principale sono esclusi da `.gitignore`: non vengono pubblicati.
