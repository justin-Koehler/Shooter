// Wege durchs Straßennetz (ohne Grafik): Roboter laufen auf Avenues und Straßen und biegen an Kreuzungen ab.
import { P, avX, stZ, GRENZE } from './plan.js';

const HA = P.AV_W / 2 + P.GW_AV - 0.6;   // halbe begehbare Breite einer Avenue (bis kurz vor die Hauswand)
const HS = P.ST_W / 2 + P.GW_ST - 0.6;
const N = 5;                             // Avenues 0..4, Straßen 0..4

// Another city (Lichthafen) can hand over its own path network; then these functions ask it instead of the grid.
let NETZ = null, NETZPUNKTE = null;
export function nutzeNetz(netz, punkte) { NETZ = netz; NETZPUNKTE = punkte; }
export const netzAn = () => !!NETZ;   // ist das Straßennetz von Lichthafen aktiv?

const avenue = (x) => { for (let k = 0; k < N; k++) if (Math.abs(x - avX(k)) <= HA) return k; return -1; };
const strasse = (z) => { for (let l = 0; l < N; l++) if (Math.abs(z - stZ(l)) <= HS) return l; return -1; };

export function aufStrasse(x, z) {
  if (NETZ) return NETZ.begehbar(x, z);
  if (x < GRENZE.x0 || x > GRENZE.x1 || z < GRENZE.z0 || z > GRENZE.z1) return false;
  return avenue(x) >= 0 || strasse(z) >= 0;
}

// Kreuzungen, die von p aus geradewegs erreichbar sind: [{ k, l, d }]
function anschluesse(p) {
  const a = avenue(p.x), s = strasse(p.z), out = [];
  if (a >= 0) for (let l = 0; l < N; l++) out.push({ k: a, l, d: Math.abs(p.z - stZ(l)) + Math.abs(p.x - avX(a)) });
  if (s >= 0) for (let k = 0; k < N; k++) out.push({ k, l: s, d: Math.abs(p.x - avX(k)) + Math.abs(p.z - stZ(s)) });
  return out;
}

// Der Punkt, auf den man von 'von' aus zulaufen muss, um (auf Straßen) nach 'nach' zu kommen.
export function naechstesZiel(von, nach) {
  if (NETZ) return NETZ.naechstesZiel(von, nach);
  const a = avenue(von.x), s = strasse(von.z);
  if (a < 0 && s < 0) {
    // im Block: zur nächsten Straße
    let best = null, bd = Infinity;
    for (let k = 0; k < N; k++) { const d = Math.abs(von.x - avX(k)); if (d < bd) { bd = d; best = { x: avX(k) + Math.sign(von.x - avX(k)) * (HA - 2), z: von.z }; } }
    for (let l = 0; l < N; l++) { const d = Math.abs(von.z - stZ(l)); if (d < bd) { bd = d; best = { x: von.x, z: stZ(l) + Math.sign(von.z - stZ(l)) * (HS - 2) }; } }
    return best;
  }
  const za = avenue(nach.x), zs = strasse(nach.z);
  if ((a >= 0 && a === za) || (s >= 0 && s === zs)) return { x: nach.x, z: nach.z };
  // Kürzester Weg über Kreuzungen: Abstand zwischen Kreuzungen ist der Häuserblock-Abstand (Manhattan).
  const start = anschluesse(von), ende = za >= 0 || zs >= 0 ? anschluesse(nach) : anschluesse({ x: avX(Math.round(nach.x / P.TX) + 2 < 0 ? 0 : Math.min(N - 1, Math.round(nach.x / P.TX) + 2)), z: nach.z });
  let best = null, bd = Infinity;
  for (const e of start) for (const f of ende) {
    const d = e.d + Math.abs(avX(e.k) - avX(f.k)) + Math.abs(stZ(e.l) - stZ(f.l)) + f.d;
    if (d < bd - 1e-6) { bd = d; best = e; }
  }
  if (!best) return { x: nach.x, z: nach.z };
  const ziel = { x: avX(best.k), z: stZ(best.l) };
  // Schon in der Kreuzung: zur nächsten Kreuzung in Richtung Ziel weiter
  if (Math.abs(von.x - ziel.x) <= HA && Math.abs(von.z - ziel.z) <= HS) {
    let b2 = null, d2 = Infinity;
    for (const f of ende) {
      // erst entlang der Avenue oder erst entlang der Straße – beides gleich lang; nimm die Achse mit dem längeren Rest
      const d = Math.abs(avX(best.k) - avX(f.k)) + Math.abs(stZ(best.l) - stZ(f.l)) + f.d;
      if (d < d2 - 1e-6) { d2 = d; b2 = f; }
    }
    if (b2) {
      if (b2.k !== best.k) return { x: avX(best.k + Math.sign(b2.k - best.k)), z: stZ(best.l) };
      if (b2.l !== best.l) return { x: avX(best.k), z: stZ(best.l + Math.sign(b2.l - best.l)) };
    }
    return { x: nach.x, z: nach.z };
  }
  return ziel;
}

// Punkte auf den Fahrbahnen im Spielfeld (für Startplätze der Roboter), etwa alle 'abstand' Meter.
export function strassenPunkte(abstand) {
  if (NETZPUNKTE) return NETZPUNKTE;
  const out = [];
  for (let k = 0; k < N; k++) for (let z = GRENZE.z0 + 6; z <= GRENZE.z1 - 6; z += abstand) for (const o of [-4, 4]) out.push({ x: avX(k) + o, z });
  for (let l = 0; l < N; l++) for (let x = GRENZE.x0 + 6; x <= GRENZE.x1 - 6; x += abstand) { if (avenue(x) >= 0) continue; for (const o of [-3, 3]) out.push({ x, z: stZ(l) + o }); }
  return out;
}
