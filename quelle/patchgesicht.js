// Patchs Display-Gesicht, auf eine Leinwand gemalt. Dieselben Augen für die Figur, die Geräte und die Anzeige im Spiel.
const MINT = '#5cffd0', ROT = '#ff5a48', GELB = '#ffd24a', ROSA = '#ff86a4';
export function maleGesicht(x, b, h, art, t = 0, blick = 0) {
  const e = h / 72, cx = b / 2, cy = h * 0.47, a = b * 0.23, wild = art === 'wut' || art === 'mech', farbe = wild || art === 'fehler' ? ROT : art === 'sterne' || art === 'stolz' ? GELB : art === 'herz' ? ROSA : MINT, DUNKEL = '#081017';
  x.fillStyle = DUNKEL; x.fillRect(0, 0, b, h);
  if ((art === 'angst' || art === 'schaden' || art === 'fehler') && Math.sin(t * 31) > 0.9) return;   // flackert
  x.fillStyle = x.strokeStyle = farbe; x.lineWidth = 8.5 * e; x.lineCap = x.lineJoin = 'round'; x.shadowColor = farbe; x.shadowBlur = 7 * e;
  const zu = !['freude', 'schlaf', 'sterne', 'schaden', 'mech', 'herz', 'fehler', 'stolz'].includes(art) && t % 3.7 < 0.12;
  const oval = (X, Y, r, q) => { x.beginPath(); x.ellipse(X, Y, r * e, Math.max(1.5, zu ? 2 : q) * e, 0, 0, 7); x.fill(); };
  const linie = (...P) => { x.beginPath(); P.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.stroke(); };
  const glanz = (X, Y, g = 1) => { if (zu) return; const s = x.shadowBlur; x.shadowBlur = 0; x.fillStyle = '#f2fffb'; x.beginPath(); x.ellipse(X - 4.5 * e * g, Y - 7 * e * g, 4 * e * g, 5 * e * g, 0, 0, 7); x.fill(); x.fillStyle = farbe; x.shadowBlur = s; };
  const deckel = (X, Y, l, r) => { const s = x.shadowBlur; x.shadowBlur = 0; x.fillStyle = DUNKEL; x.beginPath(); x.moveTo(X - 20 * e, Y - 30 * e); x.lineTo(X + 20 * e, Y - 30 * e); x.lineTo(X + 20 * e, Y + r * e); x.lineTo(X - 20 * e, Y + l * e); x.fill(); x.fillStyle = farbe; x.shadowBlur = s; };
  for (const s of [-1, 1]) {
    const X = cx + s * a + blick * 8 * e, Y = cy;
    if (art === 'freude') { x.beginPath(); x.arc(X, Y + 9 * e, 15 * e, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); }
    else if (art === 'trauer') { oval(X, Y + 3 * e, 14, 17); deckel(X, Y, s < 0 ? 2 : -14, s < 0 ? -14 : 2); glanz(X, Y + 12 * e, 0.8); if (s < 0) { const q = t % 1.8 / 1.8; x.fillStyle = '#8fd8ff'; x.beginPath(); x.ellipse(X - 4 * e, Y + (20 + 18 * q) * e, 3 * e, 5 * e, 0, 0, 7); x.fill(); x.fillStyle = farbe; } }
    else if (art === 'frage') { oval(X, Y, s < 0 ? 12 : 15, s < 0 ? 14 : 20); glanz(X, Y); }
    else if (art === 'neugier') { const g = s > 0 ? 1.18 : 0.86; oval(X, Y, 14 * g, 19 * g); glanz(X + 5 * e * Math.sin(t * 1.3), Y, g); if (s > 0) linie([X - 13 * e, Y - 27 * e], [X + 2 * e, Y - 31 * e], [X + 14 * e, Y - 27 * e]); }
    else if (art === 'verwirrt') { oval(X, Y, s < 0 ? 9 : 16, s < 0 ? 9 : 20); }
    else if (art === 'ueberfordert') { x.lineWidth = 4.5 * e; x.beginPath(); for (let i = 0; i < 40; i++) { const w = i * 0.42 + t * 5 * s, r = i * 0.42 * e; x.lineTo(X + Math.cos(w) * r, Y + Math.sin(w) * r); } x.stroke(); x.lineWidth = 8.5 * e; }
    else if (art === 'fokus') { oval(X, Y, 16, 17); deckel(X, Y, -4, -4); x.shadowBlur = 0; x.fillStyle = DUNKEL; x.fillRect(X - 24 * e, Y + 9 * e, 48 * e, 18 * e); x.fillStyle = farbe; x.shadowBlur = 7 * e; }
    else if (art === 'angst') { oval(X, Y, 19, 23); x.shadowBlur = 0; x.fillStyle = DUNKEL; x.beginPath(); x.arc(X + Math.sin(t * 23) * 2.5 * e, Y + Math.cos(t * 19) * 1.5 * e, 7 * e, 0, 7); x.fill(); x.fillStyle = farbe; x.shadowBlur = 7 * e; }
    else if (art === 'frech') { oval(X, Y, 14, 17); if (s > 0) deckel(X, Y, -4, -4); else deckel(X, Y, -20, -9); glanz(X + 3 * e, Y + 5 * e, 0.8); }
    else if (art === 'stolz') { x.beginPath(); x.arc(X, Y - 6 * e, 15 * e, Math.PI * 0.10, Math.PI * 0.90); x.stroke(); linie([X - 13 * e, Y - 20 * e], [X + 13 * e, Y - 20 * e - s * 0]); }
    else if (art === 'herz') { const p = 1 + 0.14 * Math.sin(t * 7), q = 17 * e * p; x.beginPath(); x.moveTo(X, Y + q); x.bezierCurveTo(X - q * 1.9, Y - q * 0.15, X - q * 0.9, Y - q * 1.35, X, Y - q * 0.42); x.bezierCurveTo(X + q * 0.9, Y - q * 1.35, X + q * 1.9, Y - q * 0.15, X, Y + q); x.fill(); }
    else if (art === 'lieb') { oval(X, Y, 16, 20); glanz(X, Y, 1.25); x.shadowBlur = 0; x.fillStyle = 'rgba(255,140,165,0.75)'; x.beginPath(); x.ellipse(X + s * 9 * e, Y + 25 * e, 7 * e, 3.6 * e, 0, 0, 7); x.fill(); x.fillStyle = farbe; x.shadowBlur = 7 * e; }
    else if (art === 'fehler') { x.shadowBlur = 0; const z = Math.floor(t * 9); for (let i = 0; i < 6; i++) { const q = Math.abs(Math.sin(i * 12.9 + z * 7.3 + s)); x.fillRect(X - 17 * e + (q - 0.5) * 12 * e, Y - 18 * e + i * 6 * e, (18 + 16 * q) * e, 3.6 * e); } }
    else if (wild) { x.beginPath(); x.moveTo(X - s * 18 * e, Y + 1 * e); x.lineTo(X + s * 18 * e, Y - 16 * e); x.lineTo(X + s * 16 * e, Y + 12 * e); x.lineTo(X - s * 13 * e, Y + 12 * e); x.fill(); }
    else if (art === 'schlaf') linie([X - 14 * e, Y + 4 * e], [X, Y + 9 * e], [X + 14 * e, Y + 4 * e]);
    else if (art === 'sterne') { x.beginPath(); for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5 - 1.57 + t * 1.5, r = (i % 2 ? 8 : 20) * e; x.lineTo(X + Math.cos(w) * r, Y + Math.sin(w) * r); } x.fill(); }
    else if (art === 'schaden') { linie([X - 11 * e, Y - 11 * e], [X + 11 * e, Y + 11 * e]); linie([X + 11 * e, Y - 11 * e], [X - 11 * e, Y + 11 * e]); }
    else { oval(X, Y, 14, 19); glanz(X, Y); }
  }
  x.lineWidth = 4 * e; const Y = cy + 23 * e, bogen = (r, p, q, o = 0) => { x.beginPath(); x.arc(cx, Y - r * 0.6 * e + o * e, r * e, p, q); x.stroke(); };
  if (art === 'mech') linie([cx - 10 * e, Y + 2 * e], [cx + 10 * e, Y + 2 * e]);
  else if (art === 'wut') linie([cx - 10 * e, Y + 5 * e], [cx - 4 * e, Y], [cx + 3 * e, Y + 5 * e], [cx + 10 * e, Y]);
  else if (art === 'freude' || art === 'sterne' || art === 'herz') { x.beginPath(); x.arc(cx, Y - 3 * e, 9 * e, 0, Math.PI); x.closePath(); x.fill(); }
  else if (art === 'normal' || art === 'lieb' || art === 'stolz') bogen(8, 0.35, 2.79);
  else if (art === 'frech') { x.beginPath(); x.moveTo(cx - 8 * e, Y + 3 * e); x.quadraticCurveTo(cx + 5 * e, Y + 7 * e, cx + 12 * e, Y - 4 * e); x.stroke(); }
  else if (art === 'trauer') bogen(8, Math.PI + 0.45, Math.PI * 2 - 0.45, 10);
  else if (art === 'angst' || art === 'neugier') { x.beginPath(); x.ellipse(cx, Y + 2 * e, (art === 'angst' ? 7 : 4) * e, (art === 'angst' ? 6 : 4) * e, 0, 0, 7); x.stroke(); }
  else if (art === 'ueberfordert') { x.beginPath(); for (let i = -4; i <= 4; i++) x.lineTo(cx + i * 3.4 * e, Y + 2 * e + (i % 2 ? 3 : -3) * e); x.stroke(); }
  else if (art === 'fokus') linie([cx - 5 * e, Y + 1 * e], [cx + 6 * e, Y - 1 * e]);
  else if (art === 'fehler') { x.font = `900 ${13 * e}px monospace`; x.textAlign = 'center'; if (t % 0.7 < 0.45) x.fillText('ERROR', cx, h - 4 * e); x.textAlign = 'left'; }
  else if (art === 'frage') { x.font = `900 ${34 * e}px "Arial Black", sans-serif`; x.textAlign = 'center'; x.fillText('?', b * 0.9, h * 0.42); x.textAlign = 'left'; linie([cx - 6 * e, Y + 3 * e], [cx + 6 * e, Y]); }
  else if (art === 'schlaf') { x.shadowBlur = 0; x.font = `900 ${14 * e}px sans-serif`; x.fillText('z', cx + a * 1.4, cy - (12 + 6 * Math.sin(t * 1.5)) * e); }
  x.shadowBlur = 0;
  if (art === 'schaden' || art === 'fehler') { x.strokeStyle = '#d8f6ff'; x.lineWidth = 1.6 * e; linie([b * 0.62, 0], [b * 0.55, h * 0.3], [b * 0.68, h * 0.5], [b * 0.58, h]); linie([b * 0.55, h * 0.3], [b * 0.3, h * 0.42]); }
}
// Alle Gesichter, für Prüfbilder und Menü
export const GESICHTER = ['normal', 'neugier', 'freude', 'fokus', 'ueberfordert', 'angst', 'wut', 'trauer', 'stolz', 'frech', 'fehler', 'verwirrt', 'sterne', 'schlaf', 'schaden', 'mech', 'lieb', 'herz'];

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
