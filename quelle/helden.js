// Die Helden als Regelwerk (ohne Grafik). Werte: heldenkonfig.js
import { TRIO, spielbare } from './heldenkonfig.js';
export const HELDEN = { ...TRIO };
export const HELDEN_LISTE = spielbare();
export const HELDEN_WAEHLBAR = spielbare();

// Nahkampf: welche Roboter liegen vor dem Helden im Schlagbereich? (Kegel um die Blickrichtung, flach gemessen)
export function imSchlag(gegner, x, y, z, gier, reichweite, winkel = 0.75, hoch = false) {
  const fx = -Math.sin(gier), fz = -Math.cos(gier), aus = [];
  for (const g of gegner) {
    if (g.leben <= 0) continue;
    const dx = g.k.x - x, dz = g.k.z - z, d = Math.hypot(dx, dz) - g.a.r;
    if (d > reichweite) continue;
    if (g.k.y > y + (hoch ? 9 : 2.2) || g.k.y + g.a.h < y - 1.2) continue;   // zu hoch (Drohne in der Luft) oder zu tief
    const l = Math.hypot(dx, dz) || 1e-3, c = (dx * fx + dz * fz) / l;
    if (d > 0.3 && c < Math.cos(winkel)) continue;
    aus.push({ g, d: Math.max(0, d), nx: dx / l, nz: dz / l });
  }
  return aus.sort((a, b) => a.d - b.d);
}
