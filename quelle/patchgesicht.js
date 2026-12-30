// Patchs Display-Gesicht, auf eine Leinwand gemalt. Dieselben Augen für die Figur, die Geräte und die Anzeige im Spiel.
const MINT = '#5cffd0', ROT = '#ff5a48', GELB = '#ffd24a';
export function maleGesicht(x, b, h, art, t = 0, blick = 0) {
  const e = h / 72, cx = b / 2, cy = h * 0.5, a = b * 0.21, wild = art === 'wut' || art === 'mech', farbe = wild ? ROT : art === 'sterne' ? GELB : MINT;
  x.fillStyle = '#081017'; x.fillRect(0, 0, b, h);
  if ((art === 'angst' || art === 'schaden') && Math.sin(t * 31) > 0.86) return;   // flackert
  x.fillStyle = x.strokeStyle = farbe; x.lineWidth = 8 * e; x.lineCap = x.lineJoin = 'round'; x.shadowColor = farbe; x.shadowBlur = 7 * e;
  const zu = !['freude', 'schlaf', 'sterne', 'schaden', 'mech'].includes(art) && t % 3.7 < 0.12;
  const oval = (X, Y, r, q) => { x.beginPath(); x.ellipse(X, Y, r * e, Math.max(1.5, zu ? 2 : q) * e, 0, 0, 7); x.fill(); };
  const linie = (...P) => { x.beginPath(); P.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.stroke(); };
  for (const s of [-1, 1]) {
    const X = cx + s * a + blick * 7 * e, Y = cy;
    if (art === 'freude') { x.beginPath(); x.arc(X, Y + 8 * e, 13 * e, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
    else if (art === 'trauer') { oval(X, Y + 5 * e, 9, 11); x.fillStyle = '#081017'; x.beginPath(); x.moveTo(X - 14 * e, Y - 12 * e); x.lineTo(X + 14 * e, Y - 12 * e); x.lineTo(X + s * 14 * e, Y + 4 * e); x.fill(); x.fillStyle = farbe; }
    else if (art === 'verwirrt') oval(X, Y, s < 0 ? 7 : 13, s < 0 ? 7 : 16);
    else if (art === 'fokus') oval(X, Y, 14, 4.5);
    else if (art === 'angst') { oval(X, Y, 16, 19); x.fillStyle = '#081017'; x.beginPath(); x.arc(X + Math.sin(t * 23) * 2 * e, Y, 6 * e, 0, 7); x.fill(); x.fillStyle = farbe; }
    else if (wild) { x.beginPath(); x.moveTo(X - s * 15 * e, Y - 1 * e); x.lineTo(X + s * 15 * e, Y - 13 * e); x.lineTo(X + s * 13 * e, Y + 9 * e); x.lineTo(X - s * 11 * e, Y + 9 * e); x.fill(); }
    else if (art === 'schlaf') linie([X - 12 * e, Y + 4 * e], [X, Y + 8 * e], [X + 12 * e, Y + 4 * e]);
    else if (art === 'sterne') { x.beginPath(); for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5 - 1.57 + t * 1.5, r = (i % 2 ? 6 : 16) * e; x.lineTo(X + Math.cos(w) * r, Y + Math.sin(w) * r); } x.fill(); }
    else if (art === 'schaden') { linie([X - 9 * e, Y - 9 * e], [X + 9 * e, Y + 9 * e]); linie([X + 9 * e, Y - 9 * e], [X - 9 * e, Y + 9 * e]); }
    else oval(X, Y, 9, 14);
  }
  x.lineWidth = 4 * e;
  if (art === 'mech') linie([cx - 9 * e, cy + 24 * e], [cx + 9 * e, cy + 24 * e]);
  else if (art === 'freude' || art === 'sterne') { x.beginPath(); x.arc(cx, cy + 14 * e, 7 * e, 0.3, 2.84); x.stroke(); }
  else if (art === 'schlaf') { x.shadowBlur = 0; x.font = `900 ${14 * e}px sans-serif`; x.fillText('z', cx + a * 1.4, cy - (12 + 6 * Math.sin(t * 1.5)) * e); }
  x.shadowBlur = 0;
  if (art === 'schaden') { x.strokeStyle = '#d8f6ff'; x.lineWidth = 1.6 * e; linie([b * 0.62, 0], [b * 0.55, h * 0.3], [b * 0.68, h * 0.5], [b * 0.58, h]); linie([b * 0.55, h * 0.3], [b * 0.3, h * 0.42]); }
}

// Ein Display: eigene Leinwand, neu gemalt nur, wenn sich etwas ändert (höchstens 15-mal je Sekunde)
export class Display {
  constructor(THREE, b = 128, h = 72) {
    this.c = document.createElement('canvas'); this.c.width = b; this.c.height = h; this.x = this.c.getContext('2d'); this.uhr = 0; this.art = '';
    if (THREE) { const t = this.tex = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; this.stoff = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); this.stoff.defines = { COMIC_GLATT: 1 }; }
    this.zeige('normal', 1);
  }
  zeige(art, t, dt = 1, blick = 0) {
    if ((this.uhr -= dt) > 0 && art === this.art) return; this.uhr = 0.066; this.art = art;
    maleGesicht(this.x, this.c.width, this.c.height, art, t, blick); if (this.tex) this.tex.needsUpdate = true;
  }
}
