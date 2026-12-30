// AEGIS and Hollow (Report.md, chapter 6): Trooper, Bulwark, Hound, Engineer (with its turret) and Drifter as pure rules.
// Every tick: perceive → decide → attack → move. Each attack is announced (g.warn / g.linie / g.riss), then happens, then the
// robot recovers. The picture (aegisbild.js) draws exactly these fields, so what you see is what the rules do.
// Hooked into Schlacht (gegner.js); the old Steel Legion robots do not use any of this. Goliath: goliath.js.
import { naechstesZiel } from './pfad.js';
import { GRENZE } from './plan.js';
import { GEFUEHL } from './gefuehl.js';

const G = 20;   // gravity of kollision.js
// Test values (Report: "Zahlen für Spieltests"): all in one place, times in seconds, distances in metres.
export const AEGIS_ARTEN = {
  // standard rifleman: aims (red line), short burst, then changes cover
  trooper: { leben: 110, ruestung: 30, tempo: 4.2, r: 0.45, h: 1.9, geduckt: 1.25, reichweite: 38, halte: 15, schaden: 6, salve: 4, takt: 0.12, bolzen: 46, streu: 0.016, punkte: 120, kopf: 2,
    zielen: 0.75, fest: 0.2, pause: [1.2, 2.2] },
  // shield bearer: covers a small squad from the front; turns slowly, opens up when it attacks
  bulwark: { leben: 260, ruestung: 80, tempo: 2.7, r: 0.6, h: 2.1, reichweite: 22, halte: 7, schaden: 7, salve: 3, takt: 0.16, bolzen: 42, streu: 0.02, punkte: 220, kopf: 1.6,
    drehen: 1.6, schildWinkel: 0.35, schildDurch: 0.06, haltung: 100, haltungVoll: 25, bruch: 2.8, zielen: 0.85, fest: 0.2, stossen: 0.65, stossWeit: 3.1, stossSchaden: 16, offen: 1.4, pause: [2.0, 3.2], knall: 1.4 },
  // four-legged robot: circles in from the side, crouches, leaps at a marked spot, then has to catch itself
  hound: { leben: 90, tempo: 8.2, r: 0.5, h: 1.05, reichweite: 40, schaden: 14, punkte: 130, kopf: 1, kreis: 6.5, sprungAb: 3, sprungBis: 10.5, ducken: 0.7, fest: 0.14, flug: 0.55, rutschen: 1.0, pause: [1.4, 2.6], zugleich: 2 },
  // technician: repairs damaged units along a visible beam, puts up one turret at a time, carries no gun
  engineer: { leben: 120, ruestung: 20, tempo: 4.0, r: 0.45, h: 1.9, geduckt: 1.25, reichweite: 40, halte: 21, schaden: 0, punkte: 200, kopf: 2, heilt: 45, heilWeit: 14, ansetzen: 0.5, schreck: 28, gestoert: 1.6, aufstellen: 1.6, geraetPause: 14 },
  // the engineer's device: slow, short-lived, falls apart soon after its owner
  turm: { leben: 80, tempo: 0, r: 0.4, h: 1.15, reichweite: 26, schaden: 4, salve: 3, takt: 0.14, bolzen: 40, streu: 0.02, punkte: 60, kopf: 1, zielen: 0.8, fest: 0.2, pause: [1.4, 2.0], dauer: 18, waise: 3, knall: 0.6 },
  // Hollow: steps through a visible rift next to you, pauses on arrival, then strikes
  drifter: { leben: 130, tempo: 4.8, r: 0.42, h: 2.05, reichweite: 40, schaden: 17, punkte: 160, kopf: 1.6, hollow: true, nah: 2.1, hieb: 0.5, erholung: 1.1, riss: 0.9, austritt: 0.5, rissAb: 6, rissBis: 24, rissPause: [4, 6.5] },
  // boss, moved by goliath.js
  goliath: { leben: 4200, tempo: 3, r: 1.7, h: 5, reichweite: 60, schaden: 9, bolzen: 62, streu: 0.004, punkte: 3000, kopf: 1, kern: 1, schwer: true, knall: 5 },
};
for (const a of Object.values(AEGIS_ARTEN)) a.aegis = true;
export const SCHUETZEN = GEFUEHL.schuetzen;   // at most so many aim or fire at once (the turret counts, too)

const zufallIn = (r, [a, b]) => a + r() * (b - a);
const norm = (w) => { while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; return w; };
export const blickZu = (x, z, zx, zz) => Math.atan2(-(zx - x), -(zz - z));   // forward = (−sin, −cos)
const zu = (g, az, t) => { g.az = az; g.at = t; g.atVoll = t; g.warn = null; g.linie = null; };
const ton = (S, g, art) => S.e.push({ typ: 'ton', art, g });
const zieltGerade = (g) => g.az === 'zielen' || g.az === 'salve';

// can a body of this size stand at (x, z)?
export function frei(raum, x, z, a, extra, y = 0.05) {
  const p = { x, y, z, vy: 0, r: a.r, h: a.h, boden: true };
  raum.bewege(p, 0, 0, 1e-4, extra, GRENZE);
  return Math.hypot(p.x - x, p.z - z) < 0.12 && Math.abs(p.y - y) < 0.7;
}
// straight walk from the robot to (x, z) without a wall in between
export const gerade = (raum, k, x, z, extra) => raum.sicht(k.x, k.y + 0.6, k.z, x, k.y + 0.6, z, extra);

function treffeSpieler(S, g, sp, schaden, art) {
  if (sp.falsch) return;   // a decoy
  S.e.push({ typ: 'spielerTreffer', schaden: schaden * S.staerke, art, x: g.k.x, z: g.k.z, partner: !!sp.partner });
}

// --- hits: shield, light pushes. Returns the damage that goes on into Schlacht.treffe, and the push it should apply.
export function schildZu(g) { return g.art === 'bulwark' && g.az !== 'gebrochen' && g.az !== 'offen' && g.az !== 'zielen' && g.az !== 'salve' && !(g.offen > 0) && !(g.starr > 0); }
// stoss is the direction the hit travels: a ricochet from behind counts as from behind, wherever the player stands.
export function vonVorn(g, stoss, held, grenze) {
  let x = 0, z = 0;
  if (stoss && Math.hypot(stoss.x, stoss.z) > 1e-3) { x = -stoss.x; z = -stoss.z; } else if (held) { x = held.x - g.k.x; z = held.z - g.k.z; } else return false;
  const l = Math.hypot(x, z) || 1;
  return (x * -Math.sin(g.gier) + z * -Math.cos(g.gier)) / l > grenze;
}
export function aegisTreffer(S, g, schaden, wucht, stoss) {
  if (g.a.schwer) return { schaden, stoss: null };
  if (schildZu(g) && vonVorn(g, stoss, S._held, g.a.schildWinkel)) {
    // the shield takes it; enough force breaks its stance (axe, fists, blasts – or a lot of bullets)
    g.haltung = (g.haltung ?? g.a.haltung) - schaden * 0.25 * wucht; g.haltungUhr = 2; g.schildBlitz = 0.12;
    S.e.push({ typ: 'schildBlock', g });
    if (g.haltung <= 0) { g.haltung = g.a.haltung; zu(g, 'gebrochen', g.a.bruch); S.e.push({ typ: 'schildBruch', g }); ton(S, g, 'bruch'); }
    return { schaden: schaden * g.a.schildDurch, stoss: null, block: true };
  }
  if (g.art === 'engineer') g.schreck = (g.schreck || 0) + schaden;
  if (g.art === 'turm') return { schaden, stoss: null };
  // a light hit only nudges it; it must not switch the whole robot off (a hard one throws it, see Schlacht)
  if (stoss && Math.hypot(stoss.x, stoss.z) < 4) { g.schub = { x: stoss.x, z: stoss.z, t: 0.2 }; stoss = null; }
  return { schaden, stoss };
}

// --- perceive
function wahrnehmen(S, g, dt, sp, weit) {
  g.sichtUhr -= dt;
  if (g.sichtUhr <= 0) {
    g.sichtUhr = 0.2 + S.r() * 0.12;
    const vorher = g.sieht;
    g.sieht = weit < g.a.reichweite + 15 && S.raum.sicht(g.k.x, g.k.y + g.a.h * 0.85, g.k.z, sp.x, sp.y + sp.h * 0.7, sp.z);
    if (g.sieht && !vorher && (!g.gesehen || g.blind >= GEFUEHL.vorbeiPause)) { g.vorbei = true; if (!g.gesehen) S.e.push({ typ: 'spricht', g }); }
    if (g.sieht) { g.blind = 0; g.gesehen = true; }
  }
  if (!g.sieht) g.blind = (g.blind || 0) + dt;
  if (g.gemeldet > 0) g.gemeldet -= dt;
}

// where to walk: straight when it sees you, else to the last known spot (taktik.js), along the streets when that is far
function wegZiel(S, g, dt, sp) {
  g.wegUhr -= dt;
  if (g.wegUhr > 0) return g.ziel;
  g.wegUhr = 0.35 + S.r() * 0.2;
  const k = g.k, hin = g.sieht || g.gemeldet > 0 || sp.falsch || sp.partner ? sp : S.trupp.suchOrt(g) || sp;
  const drinnen = S._innenZiel(g, k, sp);
  g.ziel = drinnen || (Math.hypot(hin.x - k.x, hin.z - k.z) < 25 && gerade(S.raum, k, hin.x, hin.z, null) ? { x: hin.x, z: hin.z } : naechstesZiel(k, hin));
  return g.ziel;
}
const hinzu = (k, x, z, tempo) => { const dx = x - k.x, dz = z - k.z, l = Math.hypot(dx, dz); return l < 0.05 ? { vx: 0, vz: 0, l } : { vx: dx / l * tempo, vz: dz / l * tempo, l }; };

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
  let best = null, bw = -Infinity;
  for (const c of L) {
    const zs = Math.hypot(c.x - sp.x, c.z - sp.z), weg = Math.hypot(c.x - k.x, c.z - k.z);
    if (zs < 6 || zs > g.a.reichweite) continue;
    let w = c.plus - Math.abs(zs - g.a.halte) * 0.28 - weg * 0.12 + r() * 0.8;
    for (const o of S.gegner) if (o !== g && o.leben > 0) { const p = o.stelle || o.k, d = Math.hypot(p.x - c.x, p.z - c.z); if (d < 2.2) w -= (2.2 - d) * 3; }
    if (w + 9 <= bw) continue;   // cannot win any more: save the rays
    if (!gerade(raum, k, c.x, c.z, extra) || !frei(raum, c.x, c.z, g.a, extra, k.y + 0.05)) continue;
    const tief = !raum.sicht(sp.x, sp.y + 1.5, sp.z, c.x, k.y + 0.7, c.z, extra), hoch = raum.sicht(sp.x, sp.y + 1.5, sp.z, c.x, k.y + 1.7, c.z, extra);
    if (hoch) w += 3; if (tief && hoch) w += 6;
    if (w > bw) { bw = w; best = { x: c.x, z: c.z, deckung: (tief && hoch) || !!c.hinter }; }
  }
  return best;
}
const schuetzen = (S) => { let n = 0; for (const o of S.gegner) if (o.leben > 0 && (o.a.aegis ? zieltGerade(o) && !o.boss : o.salve > 0)) n++; return n; };

// --- attack: aim along a red line that follows you, stands still for the last moment, then fires along it
function zielpunkt(sp) { return { x: sp.x, y: sp.y + sp.h * 0.6, z: sp.z }; }
function zieleAn(S, g) { zu(g, 'zielen', g.a.zielen); g.fix = null; S.e.push({ typ: 'anlegen', g }); }
function zieleUndFeuere(S, g, dt, sp) {   // returns true when the burst is over
  const a = g.a, p = zielpunkt(sp);
  if (g.az === 'zielen') {
    if (!g.fix || g.at > a.fest) g.fix = p;
    g.linie = { x: g.fix.x, y: g.fix.y, z: g.fix.z, f: 1 - Math.max(0, g.at) / a.zielen, fest: g.at <= a.fest };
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

const DENKEN = {
  trooper(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    g.duckt = false;
    if (zieltGerade(g)) {
      if (zieleUndFeuere(S, g, dt, sp)) { g.feuerUhr = zufallIn(S.r, a.pause) * (S.klug ? 0.8 : 1); g.stelle = null; zu(g, 'wechsel', 0); }   // never twice from the same spot
      return m;
    }
    g.feuerUhr -= dt; g.stelleUhr = (g.stelleUhr || 0) - dt;
    if (!g.sieht && !(g.stelle && g.blind < 3)) { g.stelle = null; const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    if (!g.stelle && g.stelleUhr <= 0) { g.stelle = deckungsPlatz(S, g, sp, extra); g.stelleUhr = 0.6; g.dort = 0; g.wegAlt = 4; }
    if (g.stelle) {
      const h = hinzu(k, g.stelle.x, g.stelle.z, a.tempo * 1.15);
      g.wegAlt -= dt;
      if (h.l > 0.5 && g.wegAlt > 0) { m.vx = h.vx; m.vz = h.vz; if (h.l > 2.5) m.schaut = blickZu(k.x, k.z, g.stelle.x, g.stelle.z); return m; }
      g.dort += dt; g.duckt = g.stelle.deckung && g.feuerUhr > 0;
      if (weit < 5.5 || g.dort > 5) { g.stelle = null; g.stelleUhr = 0; }   // too close, or no shot from here
    } else if (weit > a.halte) { const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); m.vx = h.vx; m.vz = h.vz; }
    if (g.feuerUhr <= 0 && g.sieht && weit < a.reichweite && !g.still) { if (schuetzen(S) < SCHUETZEN) zieleAn(S, g); else g.feuerUhr = 0.25 + S.r() * 0.4; }
    return m;
  },

  bulwark(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    if (g.haltung === undefined) g.haltung = a.haltung;
    if (g.haltungUhr > 0) g.haltungUhr -= dt; else g.haltung = Math.min(a.haltung, g.haltung + a.haltungVoll * dt);
    if (g.az === 'gebrochen' || g.az === 'offen') { m.schaut = g.gier; if (g.at <= 0) { zu(g, 'schirm', 0); g.feuerUhr = zufallIn(S.r, a.pause); } return m; }
    if (g.az === 'stossen') {
      // shield bash: the arc in front is marked; step back or to the side
      if (g.at < 0.15) m.schaut = g.gier;   // stops turning for the last moment
      g.warn = { art: 'bogen', x: k.x, z: k.z, r: a.stossWeit, winkel: g.gier, f: 1 - Math.max(0, g.at) / a.stossen };
      if (g.at <= 0) {
        const dg = Math.abs(norm(blickZu(k.x, k.z, sp.x, sp.z) - g.gier));
        ton(S, g, 'stoss');
        if (weit < a.stossWeit + sp.r && dg < 1.0 && Math.abs(sp.y - k.y) < 1.8) treffeSpieler(S, g, sp, a.stossSchaden, 'schlag');
        zu(g, 'offen', a.offen);
      }
      return m;
    }
    if (zieltGerade(g)) { if (zieleUndFeuere(S, g, dt, sp)) { zu(g, 'schirm', 0); g.feuerUhr = zufallIn(S.r, a.pause); } return m; }
    // walk: between the player and the squad it covers; alone it closes in, step by step
    g.feuerUhr -= dt;
    let n = 0, mx = 0, mz = 0;
    for (const o of S.gegner) if (o !== g && o.leben > 0 && (o.art === 'trooper' || o.art === 'engineer') && Math.hypot(o.k.x - k.x, o.k.z - k.z) < 16) { n++; mx += o.k.x; mz += o.k.z; }
    if (!g.sieht) { const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    if (n) {
      mx /= n; mz /= n;
      const l = Math.hypot(sp.x - mx, sp.z - mz) || 1, vor = Math.min(3.5, l * 0.45), h = hinzu(k, mx + (sp.x - mx) / l * vor, mz + (sp.z - mz) / l * vor, a.tempo);
      if (h.l > 0.8) { m.vx = h.vx; m.vz = h.vz; }
    } else if (weit > a.halte) { const h = hinzu(k, sp.x, sp.z, a.tempo * 0.8); m.vx = h.vx; m.vz = h.vz; }
    if (g.feuerUhr <= 0 && !g.still && Math.abs(norm(m.schaut - g.gier)) < 0.3) {
      if (weit < a.stossWeit) { zu(g, 'stossen', a.stossen); ton(S, g, 'ausholen'); }
      else if (weit < a.reichweite) { if (schuetzen(S) < SCHUETZEN) zieleAn(S, g); else g.feuerUhr = 0.4; }
    } else if (weit < 2.4 && g.feuerUhr > 0.5) g.feuerUhr = 0.5;   // standing in its face does not buy time
    return m;
  },

  hound(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k;
    if (g.az === 'ducken') {
      if (!g.landung || g.at > a.fest) {   // where it will come down; stands still for the last moment
        const x = sp.x + (sp.vx || 0) * 0.2, z = sp.z + (sp.vz || 0) * 0.2, l = Math.hypot(x - k.x, z - k.z) || 1, d = Math.min(l, a.sprungBis);
        g.landung = { x: k.x + (x - k.x) / l * d, z: k.z + (z - k.z) / l * d };
      }
      g.warn = { art: 'kreis', x: g.landung.x, z: g.landung.z, r: 1.35, f: 1 - Math.max(0, g.at) / a.ducken };
      if (g.at <= 0) {
        const L = g.landung; g.landung = null; zu(g, 'sprung', a.flug); g.traf = false;
        g.flug = { vx: (L.x - k.x) / a.flug, vz: (L.z - k.z) / a.flug, x: L.x, z: L.z }; k.vy = G * a.flug / 2; k.boden = false; ton(S, g, 'sprung');
      }
      return { vx: 0, vz: 0, schaut: g.landung ? blickZu(k.x, k.z, g.landung.x, g.landung.z) : g.gier };
    }
    if (g.az === 'sprung') {
      g.warn = { art: 'kreis', x: g.flug.x, z: g.flug.z, r: 1.35, f: 1 };
      if (!g.traf && weit < a.r + sp.r + 0.45 && sp.y < k.y + a.h && sp.y + sp.h > k.y) { g.traf = true; treffeSpieler(S, g, sp, a.schaden, 'schlag'); }
      if (g.at <= 0 || (k.boden && g.at < a.flug - 0.2)) { zu(g, 'rutschen', a.rutschen); g.feuerUhr = zufallIn(S.r, a.pause) * (S.lager > 2.5 ? 0.5 : 1); g.seit = -g.seit; return { vx: 0, vz: 0, schaut: g.gier }; }
      return { vx: g.flug.vx, vz: g.flug.vz, schaut: g.gier, luft: true };
    }
    if (g.az === 'rutschen') { const f = Math.max(0, g.at / a.rutschen - 0.5) * 1.2; if (g.at <= 0) zu(g, 'kreisen', 0); return { vx: (g.flug ? g.flug.vx : 0) * f, vz: (g.flug ? g.flug.vz : 0) * f, schaut: g.gier }; }
    g.feuerUhr -= dt;
    if (!g.sieht || weit > 24) { const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    // circle in from the side, never straight at the muzzle
    const w = Math.atan2(k.x - sp.x, k.z - sp.z) + g.seit * 0.75, h = hinzu(k, sp.x + Math.sin(w) * a.kreis, sp.z + Math.cos(w) * a.kreis, a.tempo * (weit < 9 ? 0.72 : 1));
    if (g.feuerUhr <= 0 && !g.still && weit > a.sprungAb && weit < a.sprungBis && Math.abs(sp.y - k.y) < 1.4) {
      let n = 0; for (const o of S.gegner) if (o.art === 'hound' && (o.az === 'ducken' || o.az === 'sprung')) n++;
      if (n < a.zugleich && gerade(S.raum, k, sp.x, sp.z, extra)) { zu(g, 'ducken', a.ducken); g.landung = null; ton(S, g, 'knurren'); return { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) }; }
      g.feuerUhr = 0.25;
    }
    return { ...h, schaut: blickZu(0, 0, h.vx, h.vz) };
  },

  engineer(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    g.duckt = false; g.strahl = null; g.schreck = Math.max(0, (g.schreck || 0) - 12 * dt);
    if (g.geraet && (g.geraet.leben <= 0 || g.geraet.zustand === 'weg')) g.geraet = null;
    if (g.az === 'gestoert') { if (g.at <= 0) zu(g, 'folgen', 0); return m; }
    if (g.az === 'aufstellen') {
      const fx = -Math.sin(g.gier), fz = -Math.cos(g.gier), x = k.x + fx * 1.3, z = k.z + fz * 1.3;
      g.warn = { art: 'kreis', x, z, r: 0.8, f: 1 - Math.max(0, g.at) / a.aufstellen, still: true };
      if (g.schreck > a.schreck) { zu(g, 'gestoert', a.gestoert); g.schreck = 0; g.geraetUhr = 4; return m; }
      if (g.at <= 0) {
        if (frei(S.raum, x, z, AEGIS_ARTEN.turm, extra, k.y + 0.05)) {
          const t = S.setze('turm', x, z); t.k.y = k.y + 0.05; t.gier = g.gier; t.zustand = 'jagt'; t.besitzer = g; t.rest = t.a.dauer; t.fest = true; t.feuerUhr = 0.8; g.geraet = t;
          S.e.push({ typ: 'aufgestellt', g: t }); ton(S, t, 'aufbau');
        }
        g.geraetUhr = a.geraetPause; zu(g, 'folgen', 0);
      }
      m.schaut = g.gier; return m;
    }
    // repair: the most damaged unit in reach with a free line – a wall, a car or you standing in the beam stops it
    const reicht = (o) => o && o.leben > 0 && Math.hypot(o.k.x - k.x, o.k.z - k.z) < a.heilWeit && !imStrahl(k, o.k, sp) && S.raum.sicht(k.x, k.y + 1.2, k.z, o.k.x, o.k.y + o.a.h * 0.6, o.k.z, extra);
    const fehlt = (o) => 1 - (o.leben + (o.ruestung || 0)) / ((o.max || o.a.leben) + (o.a.ruestung || 0));
    if (g.az === 'reparieren') {
      const o = g.heilZiel;
      if (g.schreck > a.schreck || !reicht(o)) { const weg = o && o.leben > 0; zu(g, 'gestoert', weg ? a.gestoert : 0.4); g.schreck = 0; g.heilZiel = null; if (weg) S.e.push({ typ: 'heilungAus', g }); return m; }
      m.schaut = blickZu(k.x, k.z, o.k.x, o.k.z);
      g.strahl = { g: o, f: Math.min(1, 1 + -Math.max(0, g.at) / a.ansetzen) };
      if (g.at <= 0) {
        const w = a.heilt * dt, l = Math.min(o.max - o.leben, w); o.leben += l; o.ruestung = Math.min(o.a.ruestung || 0, (o.ruestung || 0) + w - l);
        if (fehlt(o) < 0.01) { zu(g, 'folgen', 0); g.heilZiel = null; }
      }
      return m;
    }
    g.heilUhr = (g.heilUhr || 0) - dt; g.geraetUhr = (g.geraetUhr ?? 3) - dt;
    if (g.heilUhr <= 0) {
      g.heilUhr = 0.4; let best = null, bw = 0.12;
      for (const o of S.gegner) if (o !== g && !o.boss && !o.a.schwarm && !o.a.hollow && fehlt(o) > bw && reicht(o)) { best = o; bw = fehlt(o); }
      if (best) { g.heilZiel = best; zu(g, 'reparieren', a.ansetzen); ton(S, g, 'reparatur'); return m; }
    }
    if (!g.geraet && g.geraetUhr <= 0 && g.sieht && weit < 30 && !g.still) { zu(g, 'aufstellen', a.aufstellen); ton(S, g, 'ausholen'); return m; }
    // keep back, in cover, near the others
    if (!g.sieht && !(g.stelle && g.blind < 6)) { g.stelle = null; const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    g.stelleUhr = (g.stelleUhr || 0) - dt;
    if (g.stelleUhr <= 0 && (!g.stelle || weit < 9 || g.dort > 7)) { g.stelle = deckungsPlatz(S, g, sp, extra); g.stelleUhr = 1; g.dort = 0; g.wegAlt = 4; }
    if (g.stelle) { const h = hinzu(k, g.stelle.x, g.stelle.z, a.tempo * 1.1); g.wegAlt -= dt; if (h.l > 0.5 && g.wegAlt > 0) { m.vx = h.vx; m.vz = h.vz; } else { g.dort += dt; g.duckt = g.stelle.deckung; } }
    else if (weit < 9) { const h = hinzu(k, sp.x, sp.z, -a.tempo); m.vx = h.vx; m.vz = h.vz; }
    return m;
  },

  turm(S, g, dt, sp, extra, weit) {
    g.rest -= dt;
    if (g.besitzer && g.besitzer.leben <= 0) { g.besitzer = null; g.rest = Math.min(g.rest, g.a.waise); }
    if (g.rest <= 0) { g.zustand = 'weg'; return { vx: 0, vz: 0, schaut: g.gier }; }
    const m = { vx: 0, vz: 0, schaut: g.sieht ? blickZu(g.k.x, g.k.z, sp.x, sp.z) : g.gier };
    if (zieltGerade(g)) { if (zieleUndFeuere(S, g, dt, sp)) { zu(g, 'wacht', 0); g.feuerUhr = zufallIn(S.r, g.a.pause); } return m; }
    g.feuerUhr -= dt;
    if (g.feuerUhr <= 0 && g.sieht && weit < g.a.reichweite) { if (schuetzen(S) < SCHUETZEN) zieleAn(S, g); else g.feuerUhr = 0.4; }
    return m;
  },

  drifter(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    if (g.az === 'riss') {
      g.riss.f = 1 - Math.max(0, g.at) / a.riss;
      g.warn = { art: 'riss', x: g.riss.x, z: g.riss.z, r: 1.1, f: g.riss.f };
      m.schaut = blickZu(k.x, k.z, g.riss.x, g.riss.z);
      if (g.at <= 0) {
        const R = g.riss;
        if (frei(S.raum, R.x, R.z, a, extra, k.y + 0.05)) { k.x = R.x; k.z = R.z; k.vy = 0; g.gier = blickZu(k.x, k.z, sp.x, sp.z); S.e.push({ typ: 'rissAustritt', g, x: k.x, z: k.z }); ton(S, g, 'rissAus'); }
        g.riss = null; g.rissUhr = zufallIn(S.r, a.rissPause); zu(g, 'austritt', a.austritt);
      }
      return m;
    }
    if (g.az === 'austritt' || g.az === 'erholung') { if (g.at <= 0) zu(g, 'jagen', 0); if (g.az === 'erholung') m.schaut = g.gier; return m; }
    if (g.az === 'hieb') {
      if (g.at < 0.15) m.schaut = g.gier;
      g.warn = { art: 'bogen', x: k.x, z: k.z, r: a.nah + 0.3, winkel: g.gier, f: 1 - Math.max(0, g.at) / a.hieb };
      if (g.at <= 0) {
        ton(S, g, 'hieb');
        if (weit < a.nah + sp.r + 0.2 && Math.abs(norm(blickZu(k.x, k.z, sp.x, sp.z) - g.gier)) < 1.1 && Math.abs(sp.y - k.y) < 1.7) treffeSpieler(S, g, sp, a.schaden, 'schlag');
        zu(g, 'erholung', a.erholung);
      }
      return m;
    }
    g.rissUhr = (g.rissUhr ?? 1.5) - dt;
    if (weit < a.nah && g.sieht && Math.abs(sp.y - k.y) < 1.7 && !g.still) { zu(g, 'hieb', a.hieb); ton(S, g, 'ausholen'); return m; }
    if (g.rissUhr <= 0 && g.sieht && weit > a.rissAb && weit < a.rissBis && !g.still) {
      const o = rissOrt(S, g, sp, extra);
      if (o) { g.riss = { x0: k.x, z0: k.z, x: o.x, z: o.z, f: 0 }; zu(g, 'riss', a.riss); ton(S, g, 'riss'); return m; }
      g.rissUhr = 0.6;
    }
    const z = g.sieht ? sp : wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo);
    return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) };
  },
};

// does the player stand in the repair beam?
export function imStrahl(a, b, sp) {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, u = ((sp.x - a.x) * dx + (sp.z - a.z) * dz) / l2;
  return u > 0.05 && u < 0.95 && Math.hypot(a.x + dx * u - sp.x, a.z + dz * u - sp.z) < sp.r + 0.35;
}
// the far end of a rift: beside the player and in view, never straight behind – the way back stays free
export function rissOrt(S, g, sp, extra) {
  const vor = sp.dx !== undefined ? Math.atan2(sp.dx, sp.dz) : Math.atan2(g.k.x - sp.x, g.k.z - sp.z);
  for (let i = 0; i < 8; i++) {
    const seite = (i + g.nr) % 2 ? 1 : -1, w = vor + seite * (0.6 + S.r() * 0.9), d = 3.8 + S.r() * 1.4, x = sp.x + Math.sin(w) * d, z = sp.z + Math.cos(w) * d;
    if (frei(S.raum, x, z, g.a, extra, g.k.y + 0.05) && S.raum.sicht(sp.x, sp.y + 1.2, sp.z, x, g.k.y + 0.9, z, extra)) return { x, z };
  }
  return null;
}

// --- one tick of one robot. Schlacht has already handled landing, stun, throws, fire and death.
export function aegisSchritt(S, g, dt, sp, extra) {
  const a = g.a, k = g.k;
  if (g.az === undefined) { zu(g, 'neu', 0); g.feuerUhr = 0.8 + S.r() * 1.4; }
  else if (S.tick - g.tickAlt > 1) { if (g.az !== 'gebrochen') zu(g, g.art === 'bulwark' ? 'offen' : 'erholt', 0.4); g.riss = null; g.landung = null; g.salve = 0; g.feuerUhr = Math.max(g.feuerUhr, 0.6); }   // stunned or thrown: the attack is off
  g.tickAlt = S.tick; g.at -= dt;
  if (g.schildBlitz > 0) g.schildBlitz -= dt;
  const weit = Math.hypot(sp.x - k.x, sp.z - k.z) || 0.001;
  wahrnehmen(S, g, dt, sp, weit);
  const m = DENKEN[g.art](S, g, dt, sp, extra, weit);
  if (!zieltGerade(g)) g.salve = 0;
  g.hoch = g.duckt ? a.geduckt : 0;
  // --- move
  let { vx, vz } = m;
  const f = (g.tempoF || 1) * (S.klug ? 1.12 : 1) * (1 - 0.6 * (g.eis || 0));
  if (!m.luft) {
    vx *= f; vz *= f;
    if (g.flieht && g.az !== 'ducken') { vx = g.flieht.x * a.tempo * 1.2; vz = g.flieht.z * a.tempo * 1.2; }
    // stuck on a corner: a moment sideways
    const will = Math.hypot(vx, vz);
    if (will > 1 && g.tempo < will * 0.25) g.klemmt = (g.klemmt || 0) + dt; else g.klemmt = 0;
    if (g.klemmt > 0.35) { g.klemmt = 0; g.umUhr = 0.7; g.um = S.r() < 0.5 ? 1 : -1; if (g.stelle && (g.fehlweg = (g.fehlweg || 0) + 1) > 2) { g.stelle = null; g.fehlweg = 0; } }
    if (g.umUhr > 0 && will > 0.1) { g.umUhr -= dt; const x = vx; vx = vx * 0.3 - vz * g.um; vz = vz * 0.3 + x * g.um; }
    for (const o of S.gegner) {
      if (o === g || o.a.flug || o.a.schwarm || g.fest) continue;
      const ax = k.x - o.k.x, az = k.z - o.k.z, d = Math.hypot(ax, az), soll = a.r + o.a.r + 0.25;
      if (d < soll) { const q = (soll - d) / soll * 5; if (d > 1e-4) { vx += ax / d * q; vz += az / d * q; } else { vx += Math.cos(g.nr) * 2; vz += Math.sin(g.nr) * 2; } }
    }
    if (g.schub) { vx += g.schub.x; vz += g.schub.z; if ((g.schub.t -= dt) <= 0) g.schub = null; }
    if (g.fest) vx = vz = 0;
  }
  const dg = norm(m.schaut - g.gier), max = a.drehen ? a.drehen * dt : Infinity;
  g.gier += a.drehen ? Math.max(-max, Math.min(max, dg)) : dg * Math.min(1, 9 * dt);
  const x0 = k.x, z0 = k.z;
  S.raum.bewege(k, vx * dt, vz * dt, dt, extra, GRENZE);
  g.tempo = Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4);
  g.gang += g.tempo * dt;
}
