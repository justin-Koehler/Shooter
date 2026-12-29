// The campaign in Lighthaven (stopgap until the missions are rebuilt in Phase 4/5).
// The missions were written for the old grid city: every place there is an avenue/street crossing with a name.
// Here each crossing gets its Lighthaven place of the same name; points between crossings are blended between them,
// and the result is snapped onto a free street point of the greybox so robots, markers and pickups stay reachable.
import { LICHTHAFEN as L, ort } from './lichthafen.js';
// sets (buehnen.js) stand out over the sea: no street, no cover needed there
const imSatz = ([x, z]) => Math.abs(x + 300) < 40 && z > 262;

const AV = [-232, -116, 0, 116, 232];   // old avenues 3 AV … 7 AV (x)
const ST = [-154, -77, 0, 77, 154];     // old streets W 40 ST … W 44 ST (z)

const park = (dx, dz) => { const p = ort('lindenpark'); return { x: p.x + dx, z: p.z + dz }; };
const mitte = (a, b) => { const p = ort(a), q = ort(b); return { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }; };
const bei = (key, dx = 0, dz = 0) => { const p = ort(key); return { x: p.x + dx, z: p.z + dz }; };

// [street][avenue] → anchor in Lighthaven (same names as the radio lines in kampagne_daten.js)
export function anker() {
  return [
    [mitte('zentralstation', 'sternentheater'), bei('markthalle'), bei('zentralstation'), bei('funkhaus'), bei('brask')],   // W 40 ST: Tech Museum … Brask Tower
    [bei('umspannwerk'), bei('wache9'), bei('rathaus'), park(-60, -45), park(45, -50)],                                  // W 41 ST: Substation, Station 9, City Hall, park corners
    [bei('klinikum'), bei('sternentheater'), bei('platz'), park(0, 55), bei('muenzplatz')],                               // W 42 ST: Hospital, Star Theater, Plaza, park south, Mint Square
    [mitte('zollhof', 'umspannwerk'), bei('sternentheater', 10, 55), bei('glockenhof'), bei('praesidium'), bei('boerse')], // W 43 ST: Lock Gate, Theater District, Bell Court, Police HQ, Exchange
    [bei('werft'), mitte('werft', 'fischmarkt'), bei('fischmarkt'), bei('zollhof'), bei('containerhof')],                 // W 44 ST: Shipyard, Pier 3, Fish Market, Customs Yard, Container Yard
  ];
}

// cell index i with L_[i] <= v <= L_[i+1] (edge cells extend outwards) and the fraction t inside it
const zelle = (L_, v) => { let i = 0; while (i < L_.length - 2 && v > L_[i + 1]) i++; return [i, (v - L_[i]) / (L_[i + 1] - L_[i])]; };

// One old point [x, z] → Lighthaven point [x, z]: blended between the four surrounding crossings' places,
// then put on the nearest free street point (punkte from baueGraubox()).
export function umrechner(punkte) {
  const A = anker();
  return ([x, z]) => {
    const [k, t] = zelle(AV, x), [l, u] = zelle(ST, z);
    const p00 = A[l][k], p10 = A[l][k + 1], p01 = A[l + 1][k], p11 = A[l + 1][k + 1];
    const ziel = { x: (p00.x * (1 - t) + p10.x * t) * (1 - u) + (p01.x * (1 - t) + p11.x * t) * u, z: (p00.z * (1 - t) + p10.z * t) * (1 - u) + (p01.z * (1 - t) + p11.z * t) * u };
    if (!punkte) return [ziel.x, ziel.z];
    let best = punkte[0], bd = Infinity;
    for (const p of punkte) { const d = (p.x - ziel.x) ** 2 + (p.z - ziel.z) ** 2; if (d < bd) { bd = d; best = p; } }
    return [Math.round(best.x * 10) / 10, Math.round(best.z * 10) / 10];
  };
}

// Puts a Lighthaven point on the nearest free street point.
export const einrasten = (punkte) => ([x, z]) => {
  if (!punkte || !punkte.length) return [x, z];
  let best = punkte[0], bd = Infinity;
  for (const p of punkte) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = p; } }
  return [Math.round(best.x * 10) / 10, Math.round(best.z * 10) / 10];
};

// The places of the step kinds of chapters 2 to 6 (schritte2.js) and of the director's events: [x, z] snaps, [x, z, y] stays
function neueFelder(s, um) {
  for (const p of s.punkte || []) p.ort = um(p.ort);
  for (const f of ['masten', 'laternen', 'halden', 'retten']) if (Array.isArray(s[f])) s[f] = s[f].map((o) => (Array.isArray(o) ? um(o) : o));
  if (s.typ === 'streife') for (const w of s.wachen) w.weg = w.weg.map(um);
}

// Rewrites all places of the missions in place (start, ort, orte). Call once, after the greybox exists.
export function kampagneNachLichthafen(missionen, punkte) {
  const alt = umrechner(punkte), snap = einrasten(punkte);
  for (const m of missionen) {
    const um0 = m.lichthafen ? snap : alt;   // lichthafen: true – schon in Metern von Lichthafen, nur auf die Straße setzen
    // points with a height [x, z, y, …] are inside a building (residents, the cat, the stairwell): they stay exactly where they are
    const um = (o) => (Array.isArray(o) && o.length >= 3 ? o : um0(o));
    if (!m.innen) m.start = um(m.start);
    for (const a of m.andenken || []) a.ort = um(a.ort);
    for (const s of m.schritte) {
      if (s.ort) s.ort = um(s.ort);
      if (s.orte) s.orte = s.orte.map(um);
      if (m.lichthafen) neueFelder(s, um);
      // police on an old-map mission: their target and entry points move with the map too
      if (!m.lichthafen) for (const e of s.ereignis || []) if (e.was === 'polizei') { e.ziel = um(e.ziel); e.von = (e.von || []).map(um); }
    }
  }
  return missionen;
}

// Where the campaign fights (kampf, halte, boss), before snapping, merged within 25 m.
// The greybox puts cover and a ramp up high next to each (bible: every fight place has both).
export function kampfAnker(missionen) {
  const alt = umrechner(null), out = [];
  for (const m of missionen) for (const s of m.schritte) {
    if (!['kampf', 'halte', 'boss', 'endkampf'].includes(s.typ) || !s.ort || s.ort[0] === undefined || imSatz(s.ort)) continue;
    const [x, z] = m.lichthafen ? s.ort : alt(s.ort);
    if (!out.some((o) => Math.hypot(o.x - x, o.z - z) < 25)) out.push({ x, z });
  }
  return out;
}

export const LIGHTHAVEN_NAME = L.name;
