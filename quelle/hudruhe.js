// When the HUD steps back (Justin's HUD design, section 12). Rules only, no page: hud.css fades what is not needed.
export const RUHE = { nach: 5, erkunden: 1.6, nah: 40, mission: 6 };   // seconds without a fight; the same while exploring; metres to an enemy that count as one; seconds the mission stays open

export class Ruhe {
  constructor() { this.uhr = 0; this.missionUhr = 0; }
  regung() { this.uhr = 0; }                 // damage, a shot, an ability, a weapon change
  neuesZiel() { this.missionUhr = 0; }
  // o: { dt, feind (metres to the nearest enemy), boss, dauernd (setting), leben 0..1, munition 0..1, faehig: all ready, ulti: 0..1, ultiAktiv }
  // lage: what the open world says is going on ('erkunden' 'innen' 'gespraech' 'interaktion' 'gefahr' 'kampf'), undefined elsewhere
  // → { leben, faehig, waffe, ulti, mission, kreuz }: true = quiet. this.art: 'kampf' | 'ruhig' | 'gespraech'
  schritt(o) {
    const L = o.lage, heiss = o.boss || (L ? L === 'kampf' || L === 'gefahr' : o.feind < RUHE.nah), wort = L === 'gespraech' && !o.boss;
    this.uhr = heiss ? 0 : this.uhr + o.dt;
    this.missionUhr += o.dt;
    const still = !o.dauernd && this.uhr >= (L ? RUHE.erkunden : RUHE.nach);
    this.art = wort ? 'gespraech' : still ? 'ruhig' : 'kampf';
    if (wort) return { leben: true, faehig: true, waffe: true, ulti: true, mission: true, kreuz: true };
    return {
      leben: still && o.leben >= 0.999, faehig: still && !!o.faehig, waffe: still && (!!L || o.munition >= 0.999),
      ulti: still && !o.ultiAktiv, kreuz: still, mission: !o.dauernd && this.missionUhr >= RUHE.mission,
    };
  }
}

// colour of the rifle's heat 0..1 (section 6): cool turquoise, amber, orange, red, white gold
export const HITZEFARBE = { kalt: '#4fd8e6', warm: '#ffb43c', heiss: '#ff7628', voll: '#ff4059', weiss: '#fff0b0' };
export const hitzeStufe = (h, weiss, ueberhitzt) => (weiss ? 'weiss' : ueberhitzt || h >= 0.9 ? 'voll' : h >= 0.6 ? 'heiss' : h >= 0.25 ? 'warm' : 'kalt');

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
