// Was in Brooklyn zerbricht und wo es steht: nur Daten, abgeleitet aus dem Plan der Karte (brooklynplan.js).
// Die Karte lässt diese Dinge beim Zeichnen aus (EIGENE, fensterEigen); vorbereite() nimmt ihre Kästen aus der Kollision und schneidet
// die Schaufenster in die Wände. x/z = Weltort, a = rotation.y, die Vorderseite schaut nach lokal +z.
import { DINGE_B, LAMPEN, HAEUSER, BODEGA, BORD, cafe, lage, biege } from './brooklynplan.js';
import { schraegerKasten } from './kollision.js';

const MASS = { hydrant: [0.5, 0.5, 0.95], marktstand: [2.4, 1.2, 1.2], automat: [1.06, 0.88, 2], loescher: [0.4, 0.32, 1.35], stromkasten: [1.15, 0.53, 1.5], laterne: [0.58, 0.58, 4.6], metalltuer: [1.7, 0.18, 2.4], lager: [3.2, 2.6, 2.7] };
const KARTE = { hydrant: 'hydrant', obststand: 'marktstand' };   // Teile der Karte, die hier zerbrechlich neu entstehen
export const EIGENE = new Set(Object.keys(KARTE));
export const fensterEigen = (h) => !!(h.offen || h.durch);       // nur wo ein Raum dahinter liegt, entsteht ein Durchgang
const SIMS = 0.62, OBEN = 3.05;                                  // bis hierher steigt man ohne Sprung (kollision.js STUFE)

// Fenster und Türen eines Hauses in seiner eigenen Lage: [x0, x1]
function oeffnungen(h) {
  if (h.offen) return { tuer: BODEGA.tuer, fenster: BODEGA.fenster, farbe: '#4a2a20' };
  const w = h.w, E = h.eingang; return { tuer: cafe(h).tuer, fenster: [[0.9, w * 0.44 - 0.7], [w * 0.44 + 2.4, E ? w - 3.2 : w - 0.9]], farbe: '#5a3420' };
}

export function bruchPlan() {
  const L = [], s = (art, x, z, a = 0, y = BORD, extra = {}) => { const [w, d, h] = MASS[art]; L.push({ art, x, y, z, a, w, d, h, ...extra }); };
  for (const [n, x, z, a] of DINGE_B) if (KARTE[n]) s(KARTE[n], x, z, a);
  LAMPEN.forEach(([x, z], licht) => s('laterne', x, z, 0, BORD, { licht }));
  for (const h of HAEUSER) if (fensterEigen(h)) {
    const l = lage(h), O = oeffnungen(h);
    for (const [x0, x1] of O.fenster) { const p = l.welt((x0 + x1) / 2, -0.12); L.push({ art: 'schaufenster', x: p.x, y: SIMS + 0.03, z: p.z, a: l.a, w: x1 - x0 - 0.1, d: 0.13, h: OBEN - SIMS - 0.1, farbe: O.farbe, felder: Math.max(1, Math.round((x1 - x0) / 1.5)) }); }
    const p = l.welt((O.tuer[0] + O.tuer[1]) / 2, -0.2); L.push({ art: 'holztuer', x: p.x, y: BORD, z: p.z, a: l.a, w: O.tuer[1] - O.tuer[0] - 0.2, d: 0.14, h: 2.8 - BORD - 0.06 });
  }
  // der Platz an der Station
  s('hydrant', 28.8, 31.4); s('marktstand', 35.2, 15.6, -Math.PI / 2); s('automat', 32.2, 17.4, Math.PI / 2); s('automat', 32.2, 21.6, Math.PI / 2);
  s('loescher', 32.2, 24.4, Math.PI / 2); s('loescher', 43, 43.4, Math.PI); s('stromkasten', 27.8, 27.2, 0); s('stromkasten', biege(-10.4, 12), 12, Math.PI / 2);
  const q = { x: 25, z: 33.4, a: Math.PI / 2 }; s('lager', q.x, q.z, q.a); s('metalltuer', q.x + Math.sin(q.a) * 1.24, q.z + Math.cos(q.a) * 1.24, q.a, BORD, { lager: true });
  return L;
}

// Lose Dinge für die Physik: [art, x, z, Höhe über dem Boden, Drehung]
export const LOSE_B = [
  ['tonne', 31.6, 31.8], ['tonne', 32.4, 32, 0, 0.7], ['karton', 32, 32.8, 0, 0.4], ['tonne', 24.2, 36.6], ['kiste', 27.6, 36.2, 0, 0.2], ['kiste', 28.55, 36.3, 0, -0.1], ['karton', 28, 36.2, 0.86, 0.5],
  ['tonne', biege(-9.6, 39.2), 39.2], ['tonne', biege(-9.6, 38.3), 38.3, 0, 0.5], ['karton', biege(-9.6, 37.4), 37.4, 0, 1.2], ['tonne', biege(-9.6, 6.4), 6.4], ['kiste', 48.2, 36.6, 0, 0.3], ['karton', 48.2, 36.6, 0.86, 0.9], ['tonne', -10, 65.4],
  ['huetchen', 22, 25.2], ['huetchen', 21.8, 26.6], ['huetchen', 22.2, 27.8],
];

// Kästen der Karte anpassen (vor dem Raum und der Physik): eigene Dinge heraus, Fenster als Löcher in die Wand. Ändert die Liste an Ort und Stelle.
export function vorbereite(kaesten) {
  const weg = [...DINGE_B.filter(([n]) => KARTE[n]).map(([, x, z]) => [x, z]), ...LAMPEN];
  const mitte = (b) => (b.dreh === undefined ? [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2] : [b.cx, b.cz]);
  for (let i = kaesten.length - 1; i >= 0; i--) { const b = kaesten[i]; if (!(b.laterne || b.ding === true)) continue; const [x, z] = mitte(b); if (weg.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.05)) kaesten.splice(i, 1); }
  let n = 0;
  for (const h of HAEUSER) if (fensterEigen(h)) for (const [x0, x1] of oeffnungen(h).fenster) {
    const p = lage(h).welt((x0 + x1) / 2, -0.2), halb = (x1 - x0) / 2;
    const i = kaesten.findIndex((b) => {
      if (!b.haus || b.y0 > 1 || b.y1 < 3 || b.y1 > 5) return false;
      if (b.dreh === undefined) return p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1;
      const rx = p.x - b.cx, rz = p.z - b.cz; return Math.abs(rx * b.c + rz * b.s) < b.hw && Math.abs(-rx * b.s + rz * b.c) < b.hd;
    });
    if (i < 0) continue;
    const b = kaesten[i], fest = b.dreh === undefined, laengsZ = fest && b.z1 - b.z0 > b.x1 - b.x0, L = fest ? (laengsZ ? b.z1 - b.z0 : b.x1 - b.x0) / 2 : b.hw;
    const [cx, cz] = mitte(b), u = fest ? (laengsZ ? p.z - cz : p.x - cx) : (p.x - cx) * b.c + (p.z - cz) * b.s, extra = { haus: true, art: b.art };
    const stueck = (a, e, y0, y1) => { if (e - a < 0.02 || y1 - y0 < 0.02) return; const m = (a + e) / 2, l = e - a; kaesten.push(fest ? { x0: laengsZ ? b.x0 : cx + a, x1: laengsZ ? b.x1 : cx + e, z0: laengsZ ? cz + a : b.z0, z1: laengsZ ? cz + e : b.z1, y0, y1, ...extra } : schraegerKasten(cx + m * b.c, cz + m * b.s, l, b.hd * 2, b.dreh, y0, y1, extra)); };
    kaesten.splice(i, 1); stueck(-L, u - halb, b.y0, b.y1); stueck(u + halb, L, b.y0, b.y1); stueck(u - halb, u + halb, b.y0, SIMS); stueck(u - halb, u + halb, OBEN, b.y1); n++;
  }
  return n;
}
