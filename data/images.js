/*
  Unico file da modificare per cambiare le foto.

  IMAGES: ogni oggetto è una foto.
    src      percorso dell'immagine. Per le tue foto usa un percorso relativo alla
             radice del sito, es. "images/tramonto.jpg" (funziona da ogni pagina).
    mid      (opzionale) versione media, usata sugli schermi ad alta densità
             e nella pagina Progetti.
    full     (opzionale) versione grande, usata nel lightbox.
             Il browser sceglie da solo la più adatta tra src / mid / full.
    width    larghezza reale in pixel (serve solo per le proporzioni).
    height   altezza reale in pixel.
    caption  didascalia, usata anche come testo alternativo (alt).
    project  id del progetto a cui appartiene (vedi PROJECTS).

  PROJECTS: i progetti mostrati nella pagina /progetti/, nell'ordine indicato.
*/

window.PROJECTS = [
  { id: "appunti-2025-2026", title: "Appunti 2025–2026", year: 2026, description: "Descrizione del progetto: da scrivere." },
  { id: "autunno-2024", title: "Autunno 2024", year: 2024, description: "Descrizione del progetto: da scrivere." },
  { id: "estate-2022", title: "Estate 2022", year: 2022, description: "Descrizione del progetto: da scrivere." },
];

window.IMAGES = [
  { src: "images/p8280234-s.webp", mid: "images/p8280234-m.webp", full: "images/p8280234-l.webp", width: 2133, height: 1600, caption: "Senza titolo, 2022", project: "estate-2022" },
  { src: "images/dsc_0357-s.webp", mid: "images/dsc_0357-m.webp", full: "images/dsc_0357-l.webp", width: 2800, height: 1863, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/ric_5705-s.webp", mid: "images/ric_5705-m.webp", full: "images/ric_5705-l.webp", width: 1864, height: 2800, caption: "Senza titolo, 2025", project: "appunti-2025-2026" },
  { src: "images/p8280192-s.webp", mid: "images/p8280192-m.webp", full: "images/p8280192-l.webp", width: 2133, height: 1600, caption: "Senza titolo, 2022", project: "estate-2022" },
  { src: "images/dsc_0451-2-s.webp", mid: "images/dsc_0451-2-m.webp", full: "images/dsc_0451-2-l.webp", width: 1864, height: 2800, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/ric_6082-s.webp", mid: "images/ric_6082-m.webp", full: "images/ric_6082-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2026", project: "appunti-2025-2026" },
  { src: "images/ric_1530-s.webp", mid: "images/ric_1530-m.webp", full: "images/ric_1530-l.webp", width: 2800, height: 1863, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/ric_5246-s.webp", mid: "images/ric_5246-m.webp", full: "images/ric_5246-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2025", project: "appunti-2025-2026" },
  { src: "images/ric_9322-s.webp", mid: "images/ric_9322-m.webp", full: "images/ric_9322-l.webp", width: 2800, height: 1864, caption: "Senza titolo, 2026", project: "appunti-2025-2026" },
  { src: "images/ric_5636-s.webp", mid: "images/ric_5636-m.webp", full: "images/ric_5636-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2025", project: "appunti-2025-2026" },
  { src: "images/ric_1445-s.webp", mid: "images/ric_1445-m.webp", full: "images/ric_1445-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/ric_6074-s.webp", mid: "images/ric_6074-m.webp", full: "images/ric_6074-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2025", project: "appunti-2025-2026" },
  { src: "images/ric_1543-s.webp", mid: "images/ric_1543-m.webp", full: "images/ric_1543-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/ric_5938-s.webp", mid: "images/ric_5938-m.webp", full: "images/ric_5938-l.webp", width: 2800, height: 1863, caption: "Senza titolo, 2025", project: "appunti-2025-2026" },
  { src: "images/dscf2059-s.webp", mid: "images/dscf2059-m.webp", full: "images/dscf2059-l.webp", width: 2800, height: 1870, caption: "Senza titolo, 2025", project: "appunti-2025-2026" },
  { src: "images/dsc_0387-2-s.webp", mid: "images/dsc_0387-2-m.webp", full: "images/dsc_0387-2-l.webp", width: 2800, height: 1864, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/ric_1721-s.webp", mid: "images/ric_1721-m.webp", full: "images/ric_1721-l.webp", width: 2800, height: 1863, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/ric_5763-s.webp", mid: "images/ric_5763-m.webp", full: "images/ric_5763-l.webp", width: 1864, height: 2800, caption: "Senza titolo, 2025", project: "appunti-2025-2026" },
  { src: "images/ric_1359-s.webp", mid: "images/ric_1359-m.webp", full: "images/ric_1359-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/dscf2327-s.webp", mid: "images/dscf2327-m.webp", full: "images/dscf2327-l.webp", width: 1867, height: 2800, caption: "Senza titolo, 2026", project: "appunti-2025-2026" },
  { src: "images/ric_1932-s.webp", mid: "images/ric_1932-m.webp", full: "images/ric_1932-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/dscf2321-s.webp", mid: "images/dscf2321-m.webp", full: "images/dscf2321-l.webp", width: 1867, height: 2800, caption: "Senza titolo, 2026", project: "appunti-2025-2026" },
  { src: "images/dscf2302-s.webp", mid: "images/dscf2302-m.webp", full: "images/dscf2302-l.webp", width: 2800, height: 1867, caption: "Senza titolo, 2026", project: "appunti-2025-2026" },
  { src: "images/ric_5644-s.webp", mid: "images/ric_5644-m.webp", full: "images/ric_5644-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2025", project: "appunti-2025-2026" },
  { src: "images/ric_1427-s.webp", mid: "images/ric_1427-m.webp", full: "images/ric_1427-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/dsc_0347-s.webp", mid: "images/dsc_0347-m.webp", full: "images/dsc_0347-l.webp", width: 2800, height: 1863, caption: "Senza titolo, 2024", project: "autunno-2024" },
  { src: "images/ric_1165-s.webp", mid: "images/ric_1165-m.webp", full: "images/ric_1165-l.webp", width: 1863, height: 2800, caption: "Senza titolo, 2024", project: "autunno-2024" },
];
