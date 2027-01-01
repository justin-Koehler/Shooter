// Finds one can look at: this week's pieces on RESTWERT's counter and one's own on the table at home. Rules in geld.js.
import * as THREE from 'three';
import { auslage } from './geld.js';
import { stueck } from './schrottspiel.js';
import { HAUS_GA, lokalGA } from './stadt_grandavenue.js';
import { MOEBEL_LAEDEN } from './stadt_laeden.js';
import { hausVon } from './wohnung_bild.js';

const leere = (g) => { g.removeFromParent(); g.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); };
// pieces side by side on the top of a box [x0, x1, z0, z1, h] in the frame of a house side s whose floor lies at y
function reihe(s, y, [x0, x1], z, h, ids, gross) {
  const g = new THREE.Group();
  ids.forEach((id, i) => { const m = stueck(id), [wx, wz] = lokalGA(s, x0 + (x1 - x0) * (i + 0.5) / ids.length, z); m.position.set(wx, y + h, wz); m.rotation.y = s.w + (i % 2 ? -0.25 : 0.25); m.scale.setScalar(gross); g.add(m); });
  return g;
}

// o: the open world; rebuilt only when what lies there changes
export function zeigeAuslage(o, s) {
  const ids = auslage(s).map((f) => f.id), alt = o.auslageNetz;
  if (alt?.parent && alt.name === ids.join()) return;
  if (alt) leere(alt);
  const h = HAUS_GA.restwert, [x0, x1, , z1, hoch] = MOEBEL_LAEDEN.restwert.theke;
  o.auslageNetz = reihe(h.S[0], h.y, [x0 + 0.45, x1 - 0.85], z1 - 0.14, hoch + 0.008, ids, 0.9);
  o.auslageNetz.name = ids.join(); o.bild.g.add(o.auslageNetz);
}

// n: the cached nets of one flat (wohnung_bild.js), w: its data, ids: what stands on its table
export function tischFunde(gruppe, n, w, ids = []) {
  if (n.schau) { leere(n.schau); n.schau = null; }
  if (!ids.length) return;
  const h = hausVon(w);
  const [x0, x1, z0, z1, hoch] = w.moebel.tisch;   // along the front edge: the middle has the cup and the books
  n.schau = reihe(h.s, h.raum, [x0 + 0.03, x1 - 0.03], (z0 + z1) / 2 + Math.min(0.31, (z1 - z0) / 2 - 0.05), hoch, ids, 0.7); gruppe.add(n.schau);
}
// how far the player stands from the table of a flat
export function amTisch(w, k) {
  const { a, dx, dz, nx, nz } = hausVon(w).s, [x0, x1, z0, z1] = w.moebel.tisch, u = k.x - a[0], v = k.z - a[1], x = u * dx + v * dz, z = u * nx + v * nz;
  return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
}
