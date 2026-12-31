// Shared tools of the AEGIS and Hollow units (aegis.js, elite.js, hollow.js): directions, states, sight, paths, good places, aiming.
import { naechstesZiel } from './pfad.js';
import { GRENZE } from './plan.js';
import { GEFUEHL } from './gefuehl.js';
import { NORMAL } from './schwierigkeit.js';

export const SCHUETZEN = GEFUEHL.schuetzen;   // at most so many aim or fire at once (the turret counts, too), on HERO
export const freiSchuss = (S) => schuetzen(S) < (S.schwer || NORMAL).schuetzen + (S.sturmUhr > 0 ? 1 : 0);   // a joint attack gets one more
export const zufallIn = (r, [a, b]) => a + r() * (b - a);
export const norm = (w) => { while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; return w; };
export const blickZu = (x, z, zx, zz) => Math.atan2(-(zx - x), -(zz - z));   // forward = (−sin, −cos)
// announcements that a softer level stretches (g.warnF, set in aegis.js)
const ANSAGE = new Set(['zielen', 'stossen', 'ducken', 'anlauf', 'anlegen', 'hieb', 'laden', 'riss', 'granate']);
export const zu = (g, az, t) => { if (g.warnF && ANSAGE.has(az)) t *= g.warnF; g.az = az; g.at = t; g.atVoll = t; g.warn = null; g.linie = null; };
export const ton = (S, g, art) => S.e.push({ typ: 'ton', art, g });
export const zieltGerade = (g) => g.az === 'zielen' || g.az === 'salve';

// can a body of this size stand at (x, z)?
export function frei(raum, x, z, a, extra, y = 0.05) {
  const p = { x, y, z, vy: 0, r: a.r, h: a.h, boden: true };
  raum.bewege(p, 0, 0, 1e-4, extra, GRENZE);
  return Math.hypot(p.x - x, p.z - z) < 0.12 && Math.abs(p.y - y) < 0.7;
}
// straight walk from the robot to (x, z) without a wall in between
export const gerade = (raum, k, x, z, extra) => raum.sicht(k.x, k.y + 0.6, k.z, x, k.y + 0.6, z, extra);

export function treffeSpieler(S, g, sp, schaden, art) {
  if (sp.falsch) return;   // a decoy
  S.e.push({ typ: 'spielerTreffer', schaden: schaden * S.staerke * (sp.partner && sp.mass || S.mass), art, x: g.k.x, z: g.k.z, partner: !!sp.partner });
}

// stoss is the direction the hit travels: a ricochet from behind counts as from behind, wherever the player stands.
export function vonVorn(g, stoss, held, grenze) {
  let x = 0, z = 0;
  if (stoss && Math.hypot(stoss.x, stoss.z) > 1e-3) { x = -stoss.x; z = -stoss.z; } else if (held) { x = held.x - g.k.x; z = held.z - g.k.z; } else return false;
  const l = Math.hypot(x, z) || 1;
  return (x * -Math.sin(g.gier) + z * -Math.cos(g.gier)) / l > grenze;
}
// --- how often a unit thinks (seconds between two thoughts), by distance. Its body moves every tick, so it glides on smoothly.
// Whoever announces, attacks, falls, flees or was just hit thinks every tick: warnings and hits stay exact at any range.
export const TAKT = [[10, 0], [25, 1 / 20], [50, 1 / 10], [100, 1 / 5], [Infinity, 1 / 2]];
const EILIG = new Set(['salve', 'sturm', 'sprung', 'wankt', 'staunt', 'seil', 'fallen', 'springen']);
export function denkTakt(g, weit) {
  if (g.boss || g.warn || g.linie || g.landung || g.seil || g.wand || g.decke || g.riss || g.getroffen > 0 || g.zuck || g.furcht > 0 || EILIG.has(g.az)) return 0;
  for (const [bis, t] of TAKT) if (weit < bis) return t;
  return 0;
}
// neighbours on the way to the same place share one answer of the street network (2 m cells, half a second)
export function naechsterWeg(S, von, nach) {
  if (!S.wege || S.zeit - S.wegeAb > 0.5 || S.zeit < S.wegeAb) { S.wege = new Map(); S.wegeAb = S.zeit; }
  const key = (Math.round(von.x / 2) + 2048) * 4096 + Math.round(von.z / 2) + 2048 + ((Math.round(nach.x / 4) + 512) * 1024 + Math.round(nach.z / 4) + 512) * 16777216;
  let z = S.wege.get(key); if (!z) S.wege.set(key, z = naechstesZiel(von, nach)); else S.wegGeteilt = (S.wegGeteilt || 0) + 1;
  return { x: z.x, z: z.z };
}
// --- perceive
export function wahrnehmen(S, g, dt, sp, weit) {
  g.sichtUhr -= dt;
  if (g.sichtUhr <= 0 && (S.blicke > 0 || g.sichtUhr < -0.25 || !g.gesehen)) {   // a few rays per tick for all of them together, far ones look less often
    g.sichtUhr = (weit > 50 ? 0.7 : weit > 25 ? 0.35 : 0.2) + S.r() * 0.12; if (weit < g.a.reichweite + 15) S.blicke--;
    const vorher = g.sieht;
    g.sieht = !sp.such && weit < g.a.reichweite + 15 && S.raum.sicht(g.k.x, g.k.y + g.a.h * 0.85, g.k.z, sp.x, sp.y + sp.h * 0.7, sp.z);
    if (g.sieht && !vorher && (!g.gesehen || g.blind >= GEFUEHL.vorbeiPause)) { g.vorbei = true; if (!g.gesehen) S.e.push({ typ: 'spricht', g }); }
    if (g.sieht) { g.blind = 0; if (!g.gesehen) g.erstmals = true; g.gesehen = true; }
  }
  if (!g.sieht) g.blind = (g.blind || 0) + dt;
  if (g.gemeldet > 0) g.gemeldet -= dt;
}

// where to walk: straight when it sees you, else to the last known spot (taktik.js), along the streets when that is far
export function wegZiel(S, g, dt, sp) {
  g.wegUhr -= dt;
  if (g.wegUhr > 0) return g.ziel;
  g.wegUhr = 0.35 + S.r() * 0.2;
  const k = g.k, hin = g.sieht || g.gemeldet > 0 || sp.falsch || sp.partner ? sp : S.trupp.suchOrt(g) || sp;
  const drinnen = S._innenZiel(g, k, sp);
  g.ziel = drinnen || (Math.hypot(hin.x - k.x, hin.z - k.z) < 25 && gerade(S.raum, k, hin.x, hin.z, null) ? { x: hin.x, z: hin.z } : naechsterWeg(S, k, hin));
  return g.ziel;
}
export const hinzu = (k, x, z, tempo) => { const dx = x - k.x, dz = z - k.z, l = Math.hypot(dx, dz); return l < 0.05 ? { vx: 0, vz: 0, l } : { vx: dx / l * tempo, vz: dz / l * tempo, l }; };

// --- decide: a good place to fight from. Cover (the player cannot hit the low body, but the head can look over) comes first,
// then the space behind a Bulwark, then anything at the right distance; allies spread out and do not take the same place.
export function deckungsPlatz(S, g, sp, extra) {
  const k = g.k, raum = S.raum, r = S.r, L = [];
  for (let i = 0; i < 14; i++) { const w = i / 14 * 6.283 + r() * 0.4, d = 3.5 + r() * 8; L.push({ x: k.x + Math.sin(w) * d, z: k.z + Math.cos(w) * d, plus: 0 }); }
  if (extra) for (const b of extra) {   // cars and boxes: the side away from the player
    if (b.y1 < 0.9 || b.robot) continue;
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    if (Math.hypot(cx - k.x, cz - k.z) > 13) continue;
    const dx = cx - sp.x, dz = cz - sp.z, l = Math.hypot(dx, dz) || 1, ab = Math.min(3.2, Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2) + g.a.r + 0.25;
    L.push({ x: cx + dx / l * ab, z: cz + dz / l * ab, plus: 1 });
  }
  for (const o of S.gegner) if (o.art === 'bulwark' && o.leben > 0 && Math.hypot(o.k.x - k.x, o.k.z - k.z) < 16) {
    const l = Math.hypot(o.k.x - sp.x, o.k.z - sp.z) || 1, q = (g.nr % 3 - 1) * 1.1, dx = (o.k.x - sp.x) / l, dz = (o.k.z - sp.z) / l;
    L.push({ x: o.k.x + dx * 2.4 - dz * q, z: o.k.z + dz * 2.4 + dx * q, plus: 5, hinter: true });
  }
  // encircling: away from the side the others already hold
  let mx = 0, mz = 0;
  if (g.umgeht) for (const o of S.gegner) if (o !== g && o.leben > 0 && o.a.aegis && o.art !== 'turm') { const l = Math.hypot(o.k.x - sp.x, o.k.z - sp.z) || 1; mx += (o.k.x - sp.x) / l; mz += (o.k.z - sp.z) / l; }
  const ml = Math.hypot(mx, mz), los = g.befehl && g.befehl.art === 'verteilen' ? 6 : 2.2;   // ordered to spread out: more room between them
  const halte = Math.min(g.a.reichweite - 4, g.a.halte + (g.furcht > 0 || (g.befehl && g.befehl.art === 'zurueck') ? 9 : g.befehl && g.befehl.art === 'verteilen' && g.art === 'engineer' ? 6 : 0));
  let best = null, bw = -Infinity;
  for (const c of L) {
    const zs = Math.hypot(c.x - sp.x, c.z - sp.z), weg = Math.hypot(c.x - k.x, c.z - k.z);
    if (zs < 6 || zs > g.a.reichweite) continue;
    let w = c.plus - Math.abs(zs - halte) * 0.28 - weg * 0.12 + r() * 0.8;
    if (ml > 0.1) w += g.umgeht * (1 - ((c.x - sp.x) * mx + (c.z - sp.z) * mz) / (zs * ml));
    for (const o of S.gegner) if (o !== g && o.leben > 0) { const p = o.stelle || o.k, d = Math.hypot(p.x - c.x, p.z - c.z); if (d < los) w -= (los - d) * (los > 3 ? 2.2 : 3); }
    if (w + 9 <= bw) continue;   // cannot win any more: save the rays
    if (!gerade(raum, k, c.x, c.z, extra) || !frei(raum, c.x, c.z, g.a, extra, k.y + 0.05)) continue;
    const tief = !raum.sicht(sp.x, sp.y + 1.5, sp.z, c.x, k.y + 0.7, c.z, extra), hoch = raum.sicht(sp.x, sp.y + 1.5, sp.z, c.x, k.y + 1.7, c.z, extra);
    if (hoch) w += 3; if (tief && hoch) w += 6;
    if (w > bw) { bw = w; best = { x: c.x, z: c.z, deckung: (tief && hoch) || !!c.hinter }; }
  }
  return best;
}
export const schuetzen = (S) => { let n = 0; for (const o of S.gegner) if (o.leben > 0 && (o.a.aegis ? zieltGerade(o) && !o.boss : o.salve > 0)) n++; return n; };

// --- attack: aim along a red line that follows you, stands still for the last moment, then fires along it
export function zielpunkt(sp) { return { x: sp.x, y: sp.y + sp.h * 0.6, z: sp.z }; }
export function zieleAn(S, g) { zu(g, 'zielen', g.a.zielen * (S.markiert > 0 ? 0.75 : 1)); g.fix = null;   // the Commander marked you: they are faster
  S.e.push({ typ: 'anlegen', g }); }
export function zieleUndFeuere(S, g, dt, sp) {   // returns true when the burst is over
  const a = g.a, p = zielpunkt(sp);
  if (g.az === 'zielen') {
    if (!g.fix || g.at > a.fest) g.fix = p;
    g.linie = { x: g.fix.x, y: g.fix.y, z: g.fix.z, f: 1 - Math.max(0, g.at) / g.atVoll, fest: g.at <= a.fest };
    if (g.at <= 0) { const fix = g.fix; zu(g, 'salve', 9); g.fix = fix; g.salve = a.salve; g.salveUhr = 0; }
    return false;
  }
  // the burst follows slowly: who keeps moving gets out of it
  const f = Math.min(1, 2.2 * dt); g.fix.x += (p.x - g.fix.x) * f; g.fix.y += (p.y - g.fix.y) * f; g.fix.z += (p.z - g.fix.z) * f;
  g.salveUhr -= dt;
  if (g.salveUhr <= 0) {
    g.salveUhr = a.takt; g.salve--;
    S._feuer(g, { x: g.fix.x, y: g.fix.y - sp.h * 0.6, z: g.fix.z, h: sp.h, falsch: sp.falsch, partner: sp.partner }, a.bolzen, a.schaden);
  }
  return g.salve <= 0;
}

