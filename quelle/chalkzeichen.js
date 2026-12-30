// Chalks Zeichenerkennung: aus der rohen Mausbewegung eines Strichs wird ein Symbol. Nur Rechnen, keine Grafik.
// Weg: Strich gleichmäßig abtasten, auf eine Einheitsgröße bringen, mit Vorlagen vergleichen (Punktwolken, Verfahren „$P“). Startpunkt und
// Richtung sind damit egal. Großzügig: offene Kreise, runde Ecken, schiefe und gestauchte Formen zählen.
const N = 32;
export const ZEICHEN_NAMEN = ['linie', 'kreis', 'dreieck', 'stern', 'hand'];
export const ERKENNUNG = { mindestWeg: 36, geradeAb: 0.86, schmal: 0.2, grenze: 0.16, sternDreh: 7.2 };

export function weglaenge(p) { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); return l; }
// n Punkte in gleichem Abstand
export function abtasten(p, n = N) {
  const I = weglaenge(p) / (n - 1), aus = [{ x: p[0].x, y: p[0].y }]; let rest = I, a = p[0];
  for (let i = 1; i < p.length && aus.length < n;) {
    const b = p[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    if (l >= rest && l > 0) { const f = rest / l; a = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; aus.push(a); rest = I; } else { rest -= l; a = b; i++; }
  }
  while (aus.length < n) aus.push({ x: p[p.length - 1].x, y: p[p.length - 1].y });
  return aus;
}
// Mitte auf 0, Höhe und Breite auf 1; sehr flache Formen werden nur begrenzt gestreckt
function einheit(p) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
  const g = Math.max(x1 - x0, y1 - y0, 1e-6), w = Math.max(x1 - x0, g * 0.45), h = Math.max(y1 - y0, g * 0.45);
  const q = p.map((a) => ({ x: a.x / w, y: a.y / h })); let mx = 0, my = 0; for (const a of q) { mx += a.x / q.length; my += a.y / q.length; }
  return q.map((a) => ({ x: a.x - mx, y: a.y - my }));
}
function wolke(a, b, start, best) {
  const n = a.length, frei = new Uint8Array(n); let s = 0, i = start;
  do { let m = 1e9, k = -1; for (let j = 0; j < n; j++) if (!frei[j]) { const x = a[i].x - b[j].x, y = a[i].y - b[j].y, d = x * x + y * y; if (d < m) { m = d; k = j; } } frei[k] = 1; s += (1 - ((i - start + n) % n) / n) * Math.sqrt(m); if (s >= best) return best; i = (i + 1) % n; } while (i !== start);
  return s;
}
function abstand(a, b) { let m = 1e9; for (let i = 0; i < a.length; i += 5) m = Math.min(m, wolke(a, b, i, m), wolke(b, a, i, m)); return m / (N / 2); }

// ---------- Vorlagen
const bogen = (von, bis, n = 40) => Array.from({ length: n }, (_, i) => { const w = von + (bis - von) * i / (n - 1); return { x: Math.cos(w), y: Math.sin(w) }; });
const ecken = (n, dreh, reihe) => reihe.map((i) => { const w = dreh + i * 2 * Math.PI / n; return { x: Math.cos(w), y: Math.sin(w) }; });
const VORLAGEN = []; const vor = (name, p) => VORLAGEN.push({ name, p: einheit(abtasten(p)) }), H = Math.PI / 2;
vor('kreis', bogen(0, 2 * Math.PI)); for (let i = 0; i < 4; i++) vor('kreis', bogen(i * H, i * H + 1.6 * Math.PI));
for (const d of [0, Math.PI, H, -H, 0.3, -0.3]) { const E = (r) => ecken(3, -H + d, r); vor('dreieck', E([0, 1, 2, 0])); }
for (const i of [0, 1, 2]) { const e = ecken(3, -H, [i, i + 1, i + 2, i]); e[3] = { x: e[2].x + (e[3].x - e[2].x) * 0.7, y: e[2].y + (e[3].y - e[2].y) * 0.7 }; vor('dreieck', e); }
for (const d of [0, Math.PI / 5, 0.25]) vor('stern', ecken(5, -H + d, [0, 2, 4, 6, 8, 10]));   // in einem Zug, wie man ihn malt
for (const z of [5, 4]) vor('stern', Array.from({ length: 2 * z + 1 }, (_, i) => { const w = -H + i * Math.PI / z, r = i % 2 ? 0.42 : 1; return { x: Math.cos(w) * r, y: Math.sin(w) * r }; }));   // als Umriss

// Summe aller Richtungswechsel (rad): Kreis und Dreieck etwa 2π, Stern etwa 4π
function drehung(p) { let s = 0, alt = null; for (let i = 2; i < p.length; i += 2) { const w = Math.atan2(p[i].y - p[i - 2].y, p[i].x - p[i - 2].x); if (alt !== null) s += Math.abs(Math.atan2(Math.sin(w - alt), Math.cos(w - alt))); alt = w; } return s; }
// Wie flach ist die Form? 0 = Strich, 1 = rund (Hauptachsen der Punktwolke)
function flach(p) {
  let mx = 0, my = 0, a = 0, b = 0, c = 0; for (const q of p) { mx += q.x / p.length; my += q.y / p.length; } for (const q of p) { const x = q.x - mx, y = q.y - my; a += x * x; b += y * y; c += x * y; }
  const m = (a + b) / 2, d = Math.hypot((a - b) / 2, c); return { f: Math.sqrt(Math.max(0, m - d) / (m + d || 1)), winkel: 0.5 * Math.atan2(2 * c, a - b) };
}

// Hand: die Finger als Zacken in einem Zug, auf und ab wie ein M oder W. Mindestens vier Züge, die dabei zur Seite wandern; ein Stern kehrt dagegen zum Anfang zurück
function zacken(p) {
  let n = 0, hoch = 0; let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const q of p) { y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); }
  const g = (y1 - y0) * 0.3; let ext = p[0].y; for (const q of p) { if (hoch > 0 && q.y > ext) ext = q.y; else if (hoch < 0 && q.y < ext) ext = q.y; if (hoch >= 0 && ext - q.y > g) { n++; hoch = -1; ext = q.y; } else if (hoch <= 0 && q.y - ext > g) { n++; hoch = 1; ext = q.y; } }
  return n >= 4 && Math.hypot(p[p.length - 1].x - p[0].x, p[p.length - 1].y - p[0].y) > (x1 - x0) * 0.6;
}

// p: [{ x, y }] in Bildpunkten, y nach unten. Liefert { name | null, guete 0..1, winkel } – winkel: Lage einer Linie auf dem Bild (0 = waagerecht)
export function erkenne(p, erlaubt = ZEICHEN_NAMEN) {
  const nichts = { name: null, guete: 0, winkel: 0 }; if (!p || p.length < 2) return nichts;
  const l = weglaenge(p); if (l < ERKENNUNG.mindestWeg) return nichts;
  const q = abtasten(p), A = p[0], B = p[p.length - 1], F = flach(q), gerade = Math.hypot(B.x - A.x, B.y - A.y) / l;
  if (erlaubt.includes('linie') && (gerade > ERKENNUNG.geradeAb || F.f < ERKENNUNG.schmal)) return { name: 'linie', guete: Math.min(1, Math.max(gerade, 1 - F.f)), winkel: F.winkel };
  if (erlaubt.includes('hand') && zacken(q)) return { name: 'hand', guete: 1, winkel: 0 };
  const e = einheit(q), D = drehung(q), best = {};
  for (const v of VORLAGEN) { if (!erlaubt.includes(v.name)) continue; let d = abstand(e, v.p); if (v.name === 'stern' ? D < ERKENNUNG.sternDreh : D > ERKENNUNG.sternDreh + 2.5) d *= 1.35; if (!(best[v.name] <= d)) best[v.name] = d; }
  let name = null, m = ERKENNUNG.grenze; for (const n in best) if (best[n] < m) { m = best[n]; name = n; }
  return { name, guete: name ? 1 - m / ERKENNUNG.grenze : 0, winkel: 0, d: best };
}
