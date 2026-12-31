// When the crosshair steps back to its dot: a few calm seconds without damage, shot or ability.
export const RUHE = { nach: 5, erkunden: 1.6, nah: 40 };   // seconds without a fight; the same while exploring; metres to an enemy that count as one

export class Ruhe {
  constructor() { this.uhr = 0; this.art = 'kampf'; }
  regung() { this.uhr = 0; }                 // damage, a shot, an ability, a weapon change
  // o: { dt, feind (metres to the nearest enemy), lage: what the open world says ('erkunden' 'gespraech' 'gefahr' 'kampf' …) or undefined }
  // → true = calm. this.art: 'kampf' | 'ruhig' | 'gespraech'
  schritt(o) {
    const L = o.lage, heiss = L ? L === 'kampf' || L === 'gefahr' : o.feind < RUHE.nah;
    this.uhr = heiss ? 0 : this.uhr + o.dt;
    const still = this.uhr >= (L ? RUHE.erkunden : RUHE.nach);
    this.art = L === 'gespraech' ? 'gespraech' : still ? 'ruhig' : 'kampf';
    return still || L === 'gespraech';
  }
}

// one scale for the whole HUD: sizes are written for 1920 × 1080; wide screens keep the groups near the middle
export function mass(w, h, groesse = 1, handy = false) {
  const m = Math.min(w / 1920, h / 1080);
  const zoom = Math.max(handy ? 0.5 : 0.62, m) * groesse;
  return { zoom, seite: Math.round(Math.max(0, w - h * 2.1) / 2 / zoom) };   // seite: extra margin beyond 2.1 : 1, in HUD pixels
}
// world point already projected (-1..1, z > 1 or behind = true) → place of the marker in px and whether it sits on the edge
export function markerOrt(x, y, hinten, w, h, rand) {
  let px = x, py = y;
  if (hinten) { px = -px; py = -1; }
  const gx = 1 - 2 * rand / w, gy = 1 - 2 * rand / h, u = Math.max(Math.abs(px) / gx, Math.abs(py) / gy), am = hinten || u > 1;
  if (am) { const k = 1 / Math.max(u, 1e-6); px *= k; py *= k; }
  return { x: (px + 1) / 2 * w, y: (1 - py) / 2 * h, rand: am, winkel: Math.atan2(px, py) };
}
