// Zeichen der Anzeige unten rechts: ein Symbol je Fähigkeit, ein Umriss je Waffe.
// Alles selbst gezeichnet, eine Farbe (currentColor), damit Kachel und Zustand die Farbe bestimmen.
// (bible: no information in colour only – every ability gets its own shape)
const SVG = (inhalt) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inhalt}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="currentColor"';

export const MAUS_RECHTS = `<svg viewBox="0 0 16 20" aria-label="right mouse button"><rect x="1.2" y="1.2" width="13.6" height="17.6" rx="6.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 1.500h1a5.8 5.8 0 0 1 5.8 5.800V9H8z" fill="currentColor"/></svg>`;

export const SYMBOL = {
  beil: '<svg viewBox="0 0 32 32" fill="currentColor"><path d="M20 5l3 3L8 29l-4-2z"/><path d="M15 4q8-3 14 3 1 6-3 11l-5-6-6-1 3-4z"/></svg>',
  visier: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="16" cy="16" r="9"/><path d="M16 3v7M16 22v7M3 16h7M22 16h7"/></svg>',
  // shots, jump, the golden crack (ultimate)
  feuer: SVG(`<path d="M2 12h9M2 7.5h5M2 16.5h5" ${L} stroke-width="2.2"/><path d="M12 8h5l5 4-5 4h-5z" ${F}/>`),
  sprung: SVG(`<path d="M12 17V5M6 10l6-6 6 6" ${L} stroke-width="3"/><path d="M5 21h14" ${L} stroke-width="2.4"/>`),
  riss: SVG(`<path d="M12 12l-3-4 1-6M12 12l5-3 2-5M12 12l6 3 4-1M12 12l-1 5 3 5M12 12l-5 1-5-2M7 13l-3 5M17 9l5 0" ${L} stroke-width="2"/>`),
  heilung: SVG(`<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" ${F}/>`),
  // power slide: a low figure, legs first, dust behind
  slide: SVG(`<circle cx="8.5" cy="6.5" r="2.7" ${F}/><path d="M7.5 11l3 5 5 .5 6 2.5" ${L} stroke-width="3.4"/><path d="M8.5 11.500l5.5.5 2-2.5" ${L} stroke-width="2.2"/><path d="M2 21.500h14M1.5 17.500h4.5" ${L} stroke-width="1.8"/>`),
  // Funke
  flasche: SVG(`<rect x="8" y="7" width="8" height="14" rx="3" ${F}/><rect x="10.5" y="3" width="3" height="4" ${F}/><path d="M8.5 2.5h7" ${L} stroke-width="2"/>`),
  druck: SVG(`<path d="M2.5 12h5" ${L} stroke-width="3"/><path d="M10 12l11-7v14z" ${F}/><path d="M8.5 6.5l2 2M8.5 17.5l2-2" ${L} stroke-width="2"/>`),
  sprint: SVG(`<path d="M9 4l8 8-8 8" ${L} stroke-width="3.4"/><path d="M15.5 4l6 8-6 8" ${L} stroke-width="2.2" opacity=".55"/><path d="M2 8h5M2 12h3.5M2 16h5" ${L} stroke-width="2.2"/>`),
  // Granit
  schild: SVG(`<path d="M12 2.5l8 2.8v6.2c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V5.3z" ${F}/><path d="M12 6v12M8 10.5h8" fill="none" stroke="#10131b" stroke-width="2" stroke-linecap="round"/>`),
  ansturm: SVG(`<path d="M2.5 7h6M2.5 12h4M2.5 17h6" ${L} stroke-width="2.2"/><path d="M10 5h5l6.5 7-6.5 7h-5l5-7z" ${F}/>`),
  erd: SVG(`<path d="M12 2v9" ${L} stroke-width="3.6"/><path d="M6.5 8.5l5.5 6 5.5-6z" ${F}/><path d="M2 17.5h20" ${L} stroke-width="2.4"/><path d="M8 17.5l-1.8 4M12 17.5v4M16 17.5l1.8 4" ${L} stroke-width="1.8"/>`),
  // Volta
  blitz: SVG(`<path d="M13.5 2L5 13.5h5.5L9 22l9.5-12.5H13z" ${F}/><path d="M17.5 3.5h4M19 7.5h3" ${L} stroke-width="1.8"/>`),
  stab: SVG(`<path d="M12 9v12" ${L} stroke-width="3"/><path d="M7.5 21h9" ${L} stroke-width="2.6"/><circle cx="12" cy="6" r="3.2" ${F}/><path d="M4 3.5l2.5 2M20 3.5l-2.5 2M3 9.5h3M21 9.5h-3" ${L} stroke-width="1.8"/>`),
  // die vier Geparkten
  greif: SVG(`<path d="M12 2v10" ${L} stroke-width="2.6"/><path d="M5 12c0 5 3 8 7 8s7-3 7-8" ${L} stroke-width="3"/><path d="M2.5 13.5L5 9.5l2.8 4z M16.2 13.5L19 9.5l2.5 4z" ${F}/>`),
  zug: SVG(`<rect x="2" y="9" width="9" height="6" rx="3" ${L} stroke-width="2.4"/><rect x="8.5" y="9" width="9" height="6" rx="3" ${L} stroke-width="2.4"/><path d="M19 7l3.5 5-3.5 5" ${L} stroke-width="2.4"/>`),
  zapfen: SVG(`<path d="M7 3h10l-5 19z" ${F}/><path d="M3 5l2 2.5M21 5l-2 2.5" ${L} stroke-width="1.8"/>`),
  bahn: SVG(`<path d="M3 20c4-1 5-5 9-6s6-5 9-10" ${L} stroke-width="3.4"/><path d="M4 9l3 0M5.5 7.5v3M16 17l3 0M17.5 15.5v3" ${L} stroke-width="1.6"/>`),
  wand: SVG(`<path d="M3 21V9l3-5 3 4 3-6 3 6 3-4 3 5v12z" ${F}/><path d="M9 21v-7M15 21v-9" fill="none" stroke="#10131b" stroke-width="1.6"/>`),
  geschuetz: SVG(`<rect x="7" y="8" width="10" height="7" rx="1.5" ${F}/><rect x="1.5" y="10" width="7" height="3" ${F}/><path d="M12 15v3M6 21.5l6-3.5 6 3.5" ${L} stroke-width="2.2"/>`),
  mine: SVG(`<circle cx="12" cy="13" r="5.5" ${F}/><path d="M12 3v4M4.2 6.8l2.6 2.6M19.8 6.8l-2.6 2.6M2.5 14h3M21.5 14h-3M6 20.5h12" ${L} stroke-width="2"/>`),
  zoom: SVG(`<circle cx="12" cy="12" r="7.5" ${L} stroke-width="2.4"/><path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6" ${L} stroke-width="2"/><circle cx="12" cy="12" r="1.4" ${F}/>`),
  tarn: SVG(`<path d="M12 3c4 0 6 3 6 7v11l-3-2-3 2-3-2-3 2V10c0-4 2-7 6-7z" ${L} stroke-width="2.2" stroke-dasharray="3.2 2.6"/><circle cx="9.5" cy="10.5" r="1.3" ${F}/><circle cx="14.5" cy="10.5" r="1.3" ${F}/>`),
  // ältere Zeichen (Menü, Karten)
  granate: SVG(`<circle cx="11" cy="14.5" r="6.5" ${F}/><rect x="8.5" y="5" width="5" height="3.5" ${F}/><path d="M14 6.5l5.5-3" ${L} stroke-width="2.2"/><path d="M11 11.5c-2 2-1 4.5 0 5 1-.6 2.2-2.6 0-5z" fill="#10131b"/>`),
  rolle: SVG(`<path d="M18.5 9A7.5 7.5 0 1 0 19 15" ${L} stroke-width="3"/><path d="M21 4.5v6.5h-6.5z" ${F}/>`),
  halligan: SVG(`<path d="M5 20L17.5 7.5" ${L} stroke-width="3"/><path d="M13 5.5l3-2.5 5 1.5-2.5 2.5 2 5-3-1z" ${F}/><path d="M3.5 21.5l3-1.5" ${L} stroke-width="2"/>`),
};

// Waffen-Umrisse: Blick von der Seite, Mündung links, 120 × 40.
const BILD = (inhalt) => `<svg viewBox="0 0 120 40" aria-hidden="true">${inhalt}</svg>`;
export const WAFFENBILD = {
  // Funkes Strahlrohr-Gewehr: Düse, Kühlschlitze, Druckflasche unten, Schlauch zum Kolben
  funke: BILD(`<path d="M3 8l12 4v10L3 26z" ${F}/><rect x="16.5" y="13" width="3" height="8" ${F}/><rect x="21" y="13" width="3" height="8" ${F}/><rect x="25.5" y="13" width="3" height="8" ${F}/><rect x="30" y="13" width="3" height="8" ${F}/>
    <path d="M35 11h50l5-4h24v13l-9 3H92l-4 3H35z" ${F}/><rect x="48" y="4.5" width="26" height="4" rx="1" ${F}/><rect x="52" y="8" width="4" height="4" ${F}/><rect x="66" y="8" width="4" height="4" ${F}/>
    <rect x="44" y="27.5" width="30" height="10" rx="5" ${F}/><rect x="56" y="24" width="6" height="5" ${F}/><path d="M88 24l8 0 4 13h-8z" ${F}/><path d="M74 33c8 0 9-5 14-7" ${L} stroke-width="2.4"/>`),
  // Feuerwehraxt: Klinge links, Dorn hinten, langer Stiel mit Griffband
  axt: BILD(`<path d="M15 17L11 3Q23-1 35 3L31 17z" ${F}/><rect x="13" y="16" width="20" height="10" rx="1.5" ${F}/><path d="M17 26l6 13 6-13z" ${F}/>
    <rect x="33" y="18" width="82" height="6" rx="3" ${F}/><path d="M94 17.5v7M100 17.5v7M106 17.5v7" fill="none" stroke="#10131b" stroke-width="2"/>`),
  // Granits Steinfäuste: Handschuh mit Knöchelplatten
  granit: BILD(`<path d="M24 9h34l6 4v15l-6 5H26l-8-6V15z" ${F}/><path d="M64 13h30l8 2v14l-8 2H64z" ${F}/><rect x="104" y="12" width="9" height="20" rx="2" ${F}/>
    <path d="M30 9v8M39 9v9M48 9v9M26 23h30" fill="none" stroke="#10131b" stroke-width="2.2" stroke-linecap="round"/><path d="M6 14l8 3M4 21h9M6 28l8-3" ${L} stroke-width="2.4"/>`),
  // Voltas Kettenblitz: Spule am Handgelenk, Blitz nach vorn
  volta: BILD(`<path d="M2 21l22-9-5 8 17-5-6 9 16-5v6l-24 9 6-9-17 5 5-8z" ${F}/><rect x="52" y="9" width="6" height="22" rx="2" ${F}/><rect x="61" y="7" width="6" height="26" rx="2" ${F}/><rect x="70" y="9" width="6" height="22" rx="2" ${F}/>
    <path d="M78 13h26l10 4v6l-10 4H78z" ${F}/>`),
  haken: BILD(`<rect x="4" y="11" width="62" height="4" ${F}/><rect x="4" y="17" width="54" height="4" ${F}/><rect x="34" y="20" width="22" height="7" rx="2" ${F}/><path d="M62 9h26l4 4 24 3v12l-22-4h-6l-4 12h-8l2-12H62z" ${F}/>`),
  frost: BILD(`<path d="M3 20l14-9v18z" ${F}/><rect x="19" y="14" width="22" height="12" ${F}/><path d="M43 10h44l6 4h20v12H93l-4 4H43z" ${F}/><rect x="54" y="30" width="20" height="8" rx="4" ${F}/><path d="M92 26l8 0 3 12h-8z" ${F}/><path d="M24 5v6M21 8h6M33 4v6M30 7h6" ${L} stroke-width="1.8"/>`),
  kurbel: BILD(`<rect x="6" y="13" width="26" height="6" ${F}/><path d="M32 7h46l6 5v14H32z" ${F}/><rect x="40" y="26" width="16" height="12" rx="1.5" ${F}/><path d="M66 26l12 0 5 12H72z" ${F}/><circle cx="96" cy="16" r="9" ${L} stroke-width="3"/><path d="M96 16l10-8" ${L} stroke-width="3"/>`),
  schatten: BILD(`<rect x="2" y="15" width="48" height="3.4" ${F}/><rect x="2" y="13" width="8" height="7.4" ${F}/><path d="M50 12h34l6 3 26 2v10l-20-3H88l-3 11h-8l2-11H50z" ${F}/><rect x="52" y="3.5" width="30" height="6" rx="3" ${F}/><rect x="58" y="9" width="3" height="4" ${F}/><rect x="74" y="9" width="3" height="4" ${F}/>`),
};
