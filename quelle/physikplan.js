// Wo in der Stadt lose Dinge stehen (ohne Grafik): Sprengfässer, Kisten, Mülltonnen, Hütchen und Paletten an den
// Gehweg-Ecken der Kreuzungen. Immer dieselben Plätze (fester Zufall), damit man die Stadt kennenlernt.
import { P, avX, stZ } from './plan.js';
import { DINGE } from './physik.js';

// Gruppen: [art, längs zur Avenue weg (m), längs zur Straße weg (m), Höhe über dem Boden, Drehung]
export const GRUPPEN = {
  sprengecke: [['fass', 0, 0, 0, 0], ['fass', 0.78, 0.08, 0, 1.1], ['fass', 0.36, 0.72, 0, 2.3], ['palette', 1.5, 0.9, 0, 0.3]],
  lieferung: [['kiste', 0, 0, 0, 0.1], ['kiste', 0.98, 0.04, 0, -0.2], ['karton', 0.02, 0, 0.86, 0.5], ['karton', 0.5, 0.95, 0, 1.2], ['fass', 1.9, 0.5, 0, 0]],
  muell: [['tonne', 0, 0, 0, 0], ['tonne', 0.76, 0, 0, 0.7], ['karton', 0.3, 0.8, 0, 0.4], ['karton', 1.05, 0.75, 0, 2.0]],
  baustelle: [['huetchen', 0, 0, 0, 0], ['huetchen', 1.1, 0, 0, 0], ['huetchen', 2.2, 0, 0, 0], ['huetchen', 0, 1.1, 0, 0], ['fass', 1.2, 1.0, 0, 0]],
  stapel: [['palette', 0, 0, 0, 0], ['palette', 0, 0, 0.15, 0.06], ['kiste', 0, 0, 0.3, 0.2], ['tonne', 1.25, 0.2, 0, 0]],
};
const WAHL = ['sprengecke', 'sprengecke', 'lieferung', 'lieferung', 'muell', 'muell', 'muell', 'baustelle', 'baustelle', 'stapel', 'stapel'];

// frei(x, z) -> Höhe des Bodens dort, oder null, wenn etwas im Weg steht. r: Zufall 0..1. anteil: so viele Ecken bekommen etwas.
// Liefert [{ art, x, y, z, gier }] (y = Unterkante).
export function strassendinge(frei, r, anteil = 0.5) {
  const aus = [];
  for (let k = 0; k < 5; k++) for (let l = 0; l < 5; l++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wuerfel = r(), welche = WAHL[Math.floor(r() * WAHL.length)];
    if (wuerfel > anteil) continue;
    const ax = avX(k) + sx * (P.AV_W / 2 + 2.5), az = stZ(l) + sz * (P.ST_W / 2 + 2.1);
    const boden = new Map();
    for (const [art, du, dv, hoch, gier] of GRUPPEN[welche]) {
      const x = ax + sx * du, z = az + sz * dv, key = `${du}|${dv}`;
      // Gestapeltes steht auf dem, was darunter schon steht
      let y = boden.has(key) ? boden.get(key) : frei(x, z);
      if (y === null || y === undefined) { boden.set(key, null); continue; }
      if (!boden.has(key)) boden.set(key, y);
      const d = DINGE[art];
      aus.push({ art, x, y: y + hoch + 0.01, z, gier: gier + (sx + sz) * 0.4, hoehe: d.form === 'zyl' ? d.h : d.hy * 2 });
    }
  }
  return aus;
}

// frei-Funktion aus einem Raum (kollision.js): lässt einen kleinen Körper fallen; rutscht er weg oder landet er hoch, steht etwas im Weg.
export function freiIm(raum, grenze) {
  return (x, z) => {
    if (grenze && (x < grenze.x0 + 1 || x > grenze.x1 - 1 || z < grenze.z0 + 1 || z > grenze.z1 - 1)) return null;
    const k = { x, y: 0.6, z, vy: 0, r: 0.42, h: 1, boden: false };
    raum.bewege(k, 0, 0, 0.4);
    return Math.hypot(k.x - x, k.z - z) > 0.01 || k.y > 0.4 ? null : k.y;
  };
}
