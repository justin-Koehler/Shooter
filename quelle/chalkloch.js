// Chalks Radierer: ein Loch in die Welt (Justin, 30. Dezember, 18:46). In einer Wand oder einem Auto ein Gang, durch den man schießt und läuft; im Boden ein Schacht,
// in den Gegner fallen. Nach ein paar Sekunden zeichnet es sich wieder zu. Reine Regeln ohne Grafik; die Kollision rechnet damit in kollision.js (loecher).
import { CHALK } from './chalk.js';

// Loch in der Fläche mit der Normale n am Punkt p. grenze: der Gang endet nie außerhalb der Karte
export function bohre(raum, p, n, extra = null, grenze = null, R = CHALK.radierer) {   // R: Maße; Funkes Breach bringt eigene mit
  const l = Math.hypot(n.x, n.z) || 1, nx = n.x / l, nz = n.z / l, unten = raum.strahl(p.x + nx * 0.4, p.y, p.z + nz * 0.4, 0, -1, 0, 6, extra), fuss = unten ? p.y - unten.t : raum.grund(p.x + nx * 0.4, p.z + nz * 0.4);
  const y0 = p.y - R.hoch / 2 < fuss + 0.6 ? fuss : p.y - R.hoch / 2, L = { x: p.x, z: p.z, y0, y1: y0 + R.hoch, nx, nz, w: R.breit / 2, l: R.nische, zu: true, rest: R.dauer, t: 0 };
  // niedriges Ding (Auto, Kiste): das gemalte Loch ist nur so hoch wie es selbst
  L.hoch = R.hoch; for (let h = p.y - y0 + 0.05; h < R.hoch; h += 0.1) if (!raum.innen(p.x - nx * 0.15, y0 + h, p.z - nz * 0.15, extra)) { L.hoch = Math.max(0.6, h); break; }
  // bis dahin, wo es auf der anderen Seite frei ist
  const tx = -nz, tz = nx, voll = (a) => [-0.7, 0, 0.7].some((q) => [0.5, 1.2, 1.9].some((h) => raum.innen(p.x - nx * a + tx * q, y0 + h, p.z - nz * a + tz * q, extra)));
  for (let a = 0.1; a <= R.tief; a += 0.2) { if ([0, 0.09, 0.18, 0.27, 0.36, 0.45].some((d) => voll(a + d)) || !weitGenug(raum, p.x - nx * (a + 0.4), y0, p.z - nz * (a + 0.4), extra)) continue; const x = p.x - nx * (a + 1), z = p.z - nz * (a + 1); if ((!grenze || (x > grenze.x0 + 1 && x < grenze.x1 - 1 && z > grenze.z0 + 1 && z < grenze.z1 - 1)) && !amRand(raum, p, x, z)) { L.l = a; L.zu = false; } break; }
  return L;
}
// Führt der Gang durch eine Randmauer der Karte? Dahinter ist nichts, dort bleibt jede Wand zu
function amRand(raum, p, x, z) {
  return raum.rand.some((b) => b.x1 > Math.min(p.x, x) - 0.5 && b.x0 < Math.max(p.x, x) + 0.5 && b.z1 > Math.min(p.z, z) - 0.5 && b.z0 < Math.max(p.z, z) + 0.5);
}
// so breit wie ein Körper und so eng gesetzt, dass zwischen zwei Rasterpunkten auch keine dünne Trennwand durchrutscht
const KREUZ = [[0, 0]].concat(...[0.1, 0.19, 0.28].map((r) => [[r, 0], [-r, 0], [0, r], [0, -r]]));
// Kommt man von hier ohne neues Loch weiter? Ein zugebauter Winkel zwischen Häusern zählt nicht als andere Seite
function weitGenug(raum, x, y, z, extra) {
  const G = 0.36, W = CHALK.radierer.frei, zu = (a, b) => [0.6, 1.3].some((h) => KREUZ.some(([p, q]) => raum.innen(x + a * G + p, y + h, z + b * G + q, extra))), schon = new Set(['0|0']), Q = [[0, 0]];
  for (let i = 0; i < Q.length; i++) {
    const [u, v] = Q[i]; if (Math.hypot(u, v) * G >= W) return true;
    for (const [s, t] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = u + s, b = v + t, n = a + '|' + b; if (schon.has(n)) continue; schon.add(n); if (!zu(a, b)) Q.push([a, b]); }
  }
  return false;
}
// Kann man da wirklich hindurchgehen? Nicht bei einer Nische, nicht hoch oben in der Wand und nicht, wo dahinter der Hang höher liegt (dann liefe er unter die Welt)
export function sauber(raum, L, extra = null) {
  if (L.zu) return false;
  for (let a = 0; a <= L.l + 0.8; a += 0.4) if (raum.grund(L.x - L.nx * a, L.z - L.nz * a) > L.y0 + 0.5) return false;
  // davor und dahinter: ein Boden, den er ohne Sprung erreicht (hinten darf es eine Stufe hinab gehen), und Platz für ihn
  return [[-0.6, 0.5], [L.l + 0.7, 1.2]].every(([a, tief]) => { const x = L.x - L.nx * a, z = L.z - L.nz * a, u = raum.strahl(x, L.y0 + 0.7, z, 0, -1, 0, 3, extra), boden = u ? L.y0 + 0.7 - u.t : raum.grund(x, z); return boden < L.y0 + 0.55 && boden > L.y0 - tief && !raum.innen(x, boden + 0.6, z, extra) && !raum.innen(x, boden + 1.6, z, extra); });
}
export const schacht = (p) => ({ boden: true, x: p.x, y: p.y, z: p.z, r: CHALK.radierer.boden.radius, rest: CHALK.radierer.dauer, t: 0 });
// Steckt der Körper k gerade im Gang?
export function drin(L, k) { const x = k.x - L.x, z = k.z - L.z, a = -(x * L.nx + z * L.nz), q = -x * L.nz + z * L.nx; return a > -k.r * 0.5 && a < L.l + k.r * 0.5 && Math.abs(q) < L.w + 0.3 && k.y < L.y1 && k.y + k.h > L.y0; }
// aus dem Gang hinaus, zur näheren Öffnung
export function hinaus(L, k) { const a = -((k.x - L.x) * L.nx + (k.z - L.z) * L.nz), b = L.zu || a < L.l / 2 ? -k.r - 0.15 : L.l + k.r + 0.15; k.x = L.x - L.nx * b; k.z = L.z - L.nz * b; }
