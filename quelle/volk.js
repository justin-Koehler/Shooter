// The residents of the block round Station 9 (Justin, 30 Dec): each one has something to do and a round of places, they look up
// when a hero comes, run from fire and duck, and come back when it is quiet. Rules here (Leben), figures in Volk (leute.glb).
import { zufall } from './zufall.js';
import { TREFF, SITZE } from './treffpunkte.js';
import { BORD } from './brooklynplan.js';
import { figurNetz } from './leute.js';

export const VOLK = { tempo: 1.15, rennen: 3.6, schau: 3.5, schreck: 26, gegner: 14, ruhe: 7, sicht: { hoch: 55, mittel: 40, niedrig: 30, kartoffel: 22 } };
// whose words fit whose face (leute.glb variants: 3 the old woman, 5 the old man with the cap)
const GESICHT = { fuettern: 3, sitzen: 5, musik: 4, kaffee: 1, telefon: 0 };
export const ANZAHL = { hoch: 19, mittel: 9, niedrig: 5, kartoffel: 3 };
const EINGANG = [29.3, 27.4];                      // the subway stairs: commuters go down and come up again
const FARBEN = [0x8a5a3a, 0x4a6a8a, 0x7a3a4a, 0x5a7a4a, 0x6a5a8a, 0x8a7a3a, 0x3f7d7a, 0xb0653f];
// the pavement of Fulton Avenue and the plaza [x, z]
const BUMMEL = [[[-8.6, 58], [-8.6, 40], [-8.6, 18], [-8.6, 2], [-8.6, -18]], [[22, 40], [30, 36], [38, 33], [47, 33]], [[34, 14], [46, 8], [52, 2], [50, -8]]];

const platz = (t) => ({ x: t.x, z: t.z, w: t.w, art: t.art });
const bank = (s) => ({ x: s.x, z: s.z, w: s.w, art: 'sitzen' });
const nimm = (art) => TREFF.filter((t) => t.art === art).map(platz);
// who does what; the order decides who is still there on the low levels
export function rollen() {
  const v = nimm('verkaufen'), w = nimm('warten'), r = nimm('reden'), s = nimm('spielen'), b = SITZE.map(bank);
  const eigen = (n) => ({ tut: n, orte: [EIGEN[n]] }), weg = (i) => ({ tut: 'bummeln', weg: BUMMEL[i] }), fest = (p) => ({ tut: p.art, orte: [p] }), pendel = (p) => ({ tut: 'pendeln', orte: [p] });
  return [
    fest(v[0]), weg(0), eigen('fuettern'), fest(r[0]), fest(r[1]), pendel(w[1] || w[0]), fest(s[0]), fest(b[0]),
    eigen('musik'), eigen('telefon'), eigen('kaffee'),
    weg(1), fest(v[1]), fest(w[0]), fest(b[4] || b[1]), weg(2), pendel(w[2] || w[0]), fest(v[2] || v[0]), weg(0), fest(b[7] || b[2]),
  ];
}

// what somebody does who has no place of their own in treffpunkte.js
const EIGEN = { fuettern: { x: 31.6, z: 31.4, w: -2.3, art: 'fuettern' }, musik: { x: 23.5, z: 33.5, w: 1.6, art: 'musik' }, telefon: { x: 34, z: 36.5, w: -1.2, art: 'telefon' }, kaffee: { x: 26, z: 38.5, w: 2.4, art: 'kaffee' } };
// what they say when you talk to them (nobody here knows anything about the story that the city does not)
export const SAETZE = {
  verkaufen: [['Vendor', 'Coffee is still hot. Heroes pay like everybody else.'], ['Vendor', 'Sold out of pretzels twice since that sky cracked.']],
  warten: [['Commuter', 'Line A is running. Mostly.'], ['Commuter', 'If it floats, I am not getting on it.']],
  reden: [['Neighbor', 'We were just saying: the pigeons knew first.'], ['Neighbor', 'White suits asked about you. We forgot your face.']],
  spielen: [['Kid', 'Can you do the fire thing? Just a small one!'], ['Kid', 'Watch this. Watch. Okay, do not watch that one.']],
  sitzen: [['Old timer', 'Sit a minute. The city will still be broken after.'], ['Old timer', 'I drove that line for thirty years. She sounds tired.']],
  fuettern: [['Pigeon lady', 'Shh. You will scare my regulars.'], ['Pigeon lady', 'When they all go up at once, you go inside. Trust me.']],
  musik: [['Busker', 'Requests are one dollar. Silence is two.']], telefon: [['Caller', 'No, Ma, I am fine. It is a normal Tuesday rift.']],
  kaffee: [['Local', 'Station 9 makes the worst coffee. Do not tell Ruiz.']], bummeln: [['Passer-by', 'Nice morning, if you do not look up.']], pendeln: [['Commuter', 'Cannot talk, train.']],
  angst: [['Neighbor', 'Not now, get down!']], bekannt: [['Neighbor', 'There is our hero. Door is open if you need it.']],
};

export class Leben {
  // frei(x1, z1, x2, z2): is the way clear
  constructor(n, frei = () => true, r = zufall(31)) {
    this.frei = frei; this.r = r; this.uhr = 0; this.gemerkt = {};
    this.v = rollen().slice(0, n).map((q, i) => {
      const a = q.weg ? { x: q.weg[i % q.weg.length][0], z: q.weg[i % q.weg.length][1], w: 0 } : q.orte[0];
      return { nr: i, rolle: q, x: a.x, z: a.z, w: a.w, az: q.weg ? 'geht' : q.tut, t: 4 + r() * 20, i: i % (q.weg ? q.weg.length : 1), hin: 1, angst: 0, weg: false, sw: 0 };
    });
  }
  // art 'explosion' | 'kampf' | 'gegner' | 'landung' | 'besiegt'
  melde(art, o) {
    const weit = art === 'explosion' ? VOLK.schreck : art === 'kampf' ? VOLK.schreck * 0.8 : art === 'gegner' ? VOLK.gegner : art === 'landung' ? 8 : 0;
    for (const v of this.v) {
      const d = Math.hypot(v.x - o.x, v.z - o.z); if (d > weit || v.weg) continue;
      if (art === 'landung') { v.schaut = 1.5; v.blick = Math.atan2(o.x - v.x, o.z - v.z); continue; }
      if (v.angst <= 0) { v.az = 'flieht'; v.lauf = 1.2 + this.r() * 1.6; }
      v.angst = VOLK.ruhe + this.r() * 3; v.von = [o.x, o.z];
    }
  }
  // the one you can talk to: close, in front of nothing else
  ansprechbar(k) { let b = null, bw = 2.4; for (const v of this.v) { const d = Math.hypot(v.x - k.x, v.z - k.z); if (!v.weg && !v.fort && d < bw) { b = v; bw = d; } } return b; }
  // → [name, line]; bekannt: the quarter trusts you
  sprich(v, k, bekannt = false) {
    const art = v.angst > 0 ? 'angst' : bekannt && (v.sprach || 0) % 3 === 2 ? 'bekannt' : SAETZE[v.rolle.tut] ? v.rolle.tut : 'bummeln', L = SAETZE[art];
    v.sprach = (v.sprach || 0) + 1; v.schaut = 3; v.blick = Math.atan2(k.x - v.x, k.z - v.z); return L[(v.sprach - 1 + v.nr) % L.length];
  }
  // fewer are out after dark
  nacht(an) { for (const v of this.v) v.fort = an && v.nr % 3 !== 0 && v.rolle.tut !== 'musik'; }
  nah(x, z, r) { return this.v.some((v) => !v.weg && Math.hypot(v.x - x, v.z - z) < r); }
  // held: { x, z } or null
  schritt(dt, held) {
    this.uhr += dt;
    for (const v of this.v) {
      v.sw *= Math.max(0, 1 - 8 * dt);
      if (v.angst > 0) { this._angst(v, dt); continue; }
      v.t -= dt;
      if (v.weg) { if (v.t <= 0) { v.weg = false; v.x = EINGANG[0]; v.z = EINGANG[1]; v.az = 'zurueck'; } continue; }
      const nah = held && Math.hypot(held.x - v.x, held.z - v.z) < VOLK.schau;
      if (v.schaut > 0 || nah) { v.schaut = (v.schaut || 0) - dt; if (v.az !== 'sitzen') this._dreh(v, nah ? Math.atan2(held.x - v.x, held.z - v.z) : v.blick, dt); v.gruss = nah; continue; }
      v.gruss = false;
      const q = v.rolle;
      if (q.weg) {
        const [x, z] = q.weg[v.i]; v.az = v.t > 0 && v.pause ? 'steht' : 'geht';
        if (v.az === 'steht') continue;
        v.pause = false;
        if (this._geh(v, x, z, VOLK.tempo, dt)) { if (v.i + v.hin < 0 || v.i + v.hin >= q.weg.length) v.hin = -v.hin; v.i += v.hin; if (this.r() < 0.45) { v.pause = true; v.t = 2 + this.r() * 5; } }
      } else if (q.tut === 'pendeln') {
        const o = q.orte[0];
        if (v.az === 'pendeln') { if (v.t <= 0) v.az = 'runter'; else this._dreh(v, o.w, dt); }
        else if (v.az === 'runter') { if (this._geh(v, EINGANG[0], EINGANG[1], VOLK.tempo, dt)) { v.weg = true; v.t = 15 + this.r() * 30; } }
        else if (this._geh(v, o.x, o.z, VOLK.tempo, dt)) { v.az = 'pendeln'; v.t = 10 + this.r() * 25; }
      } else {
        const o = q.orte[0];
        if (Math.hypot(o.x - v.x, o.z - v.z) > 0.2) { v.az = 'geht'; this._geh(v, o.x, o.z, VOLK.tempo, dt); }
        else { v.az = q.tut; this._dreh(v, o.w, dt); }
      }
    }
  }
  _angst(v, dt) {
    v.angst -= dt; v.lauf -= dt; v.gruss = false;
    if (v.lauf > 0) {
      // away from it; if something is in the way, try to the sides
      const w = Math.atan2(v.x - v.von[0], v.z - v.von[1]);
      for (const k of [0, 0.9, -0.9, 1.9, -1.9]) { const x = v.x + Math.sin(w + k) * 2, z = v.z + Math.cos(w + k) * 2; if (this.frei(v.x, v.z, x, z)) { v.az = 'flieht'; this._geh(v, x, z, VOLK.rennen, dt); return; } }
    }
    v.az = 'duckt';
    if (v.angst <= 0) { v.az = 'zurueck'; v.t = 0; v.pause = false; }
  }
  // returns true on arrival; a blocked way ends the leg
  _geh(v, x, z, s, dt) {
    const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz); if (d < 0.15) return true;
    const t = Math.min(d, s * dt), nx = v.x + dx / d * t, nz = v.z + dz / d * t;
    if (!this.frei(v.x, v.z, v.x + dx / d * Math.min(d, 0.5), v.z + dz / d * Math.min(d, 0.5))) {
      // step round it
      for (const k of [1.1, -1.1]) { const w = Math.atan2(dx, dz) + k, ax = v.x + Math.sin(w) * 0.6, az = v.z + Math.cos(w) * 0.6; if (this.frei(v.x, v.z, ax, az)) { v.x += Math.sin(w) * t; v.z += Math.cos(w) * t; v.w = w; v.sw = 1; return false; } }
      return true;
    }
    v.x = nx; v.z = nz; this._dreh(v, Math.atan2(dx, dz), dt * 2); v.sw = 1; return false;
  }
  _dreh(v, w, dt) { if (w === undefined) return; v.w += Math.atan2(Math.sin(w - v.w), Math.cos(w - v.w)) * Math.min(1, 5 * dt); }
}

export class Volk {
  constructor(scene, raum, leute, stufe = 'hoch') {
    this.scene = scene; this.leute = leute; this.fest = new Map(); this.trauen = {};
    this.frei = raum ? (x1, z1, x2, z2) => raum.sicht(x1, BORD + 0.5, z1, x2, BORD + 0.5, z2) : () => true;
    this.figuren = []; this.uhr = 0; this.stufe = stufe;
  }
  set stufe(n) {
    this.sicht = VOLK.sicht[n] || VOLK.sicht.hoch;
    const anzahl = ANZAHL[n] || ANZAHL.hoch; if (this.leben && this.leben.v.length === anzahl) return;
    for (const g of this.figuren) this.scene.remove(g);
    this.leben = new Leben(anzahl, this.frei);
    this.figuren = this.leben.v.map((v) => { const g = figurNetz(FARBEN[v.nr % FARBEN.length], this.leute, null, GESICHT[v.rolle.tut] ?? v.nr); g.name = 'bewohner'; g.scale.setScalar(v.rolle.tut === 'spielen' ? 0.72 : 0.95 + (v.nr % 3) * 0.04); this.scene.add(g); return g; });
  }
  melde(art, o) { this.leben.melde(art, o); }
  nah(x, z, r) { return this.leben.nah(x, z, r); }
  vertrauen(viertel, w) { this.trauen[viertel] = w; }
  // a named person of the story at a place: { wer, x, z, w, farbe, hocken }; without x it goes away
  stelle(q) {
    let e = this.fest.get(q.wer);
    if (q.x === undefined) { if (e) { this.scene.remove(e); this.fest.delete(q.wer); } return null; }
    if (!e) { e = figurNetz(q.farbe ?? 0x2f4a7a, this.leute, q.art || null, [...q.wer].reduce((a, c) => a + c.charCodeAt(0), 0)); e.name = q.wer; this.fest.set(q.wer, e); this.scene.add(e); }
    e.position.set(q.x, BORD, q.z); e.rotation.y = q.w || 0; e.userData.hocke(!!q.hocken); return e;
  }
  schritt(dt, held) {
    this.uhr += dt; this.leben.schritt(dt, held);
    this.leben.v.forEach((v, i) => {
      const g = this.figuren[i], u = g.userData;
      g.visible = !v.weg && !v.fort && (!held || Math.hypot(held.x - v.x, held.z - v.z) < this.sicht); if (!g.visible) return;
      const sitzt = v.az === 'sitzen', tief = v.az === 'duckt';
      g.position.set(v.x, BORD - (sitzt ? 0.42 : 0), v.z); g.rotation.y = v.w;
      if (u.tief !== tief) u.hocke((u.tief = tief));
      u.gehe(Math.sin(this.uhr * (v.az === 'flieht' ? 13 : 7) + v.nr) * v.sw * (v.az === 'flieht' ? 0.8 : 0.45));
      const T = g.children[0] && g.children[0].teil; if (!T || !T.arm_r || tief) return;
      if (sitzt) { T.bein_l.rotation.x = T.bein_r.rotation.x = 1.45; T.arm_l.rotation.x = T.arm_r.rotation.x = 0.35; }
      T.arm_r.rotation.z = v.gruss && !sitzt && v.nr % 3 === 0 ? 2.5 + Math.sin(this.uhr * 8) * 0.25 : 0;
      if (v.az === 'reden') T.arm_r.rotation.x = Math.max(0, Math.sin(this.uhr * 2.3 + v.nr * 2)) * 0.9;
      if (v.az === 'verkaufen') T.arm_l.rotation.x = 0.5 + Math.sin(this.uhr * 1.4 + v.nr) * 0.3;
      if (v.az === 'fuettern') { T.arm_r.rotation.x = 0.5 + Math.max(0, Math.sin(this.uhr * 2.1)) * 1.1; }
      if (v.az === 'musik') { T.arm_l.rotation.x = 1.0; T.arm_r.rotation.x = 0.9 + Math.sin(this.uhr * 7) * 0.22; }
      if (v.az === 'telefon') { T.arm_r.rotation.x = 2.35; T.arm_r.rotation.z = 0.35; }
      if (v.az === 'kaffee') T.arm_r.rotation.x = 0.7 + Math.max(0, Math.sin(this.uhr * 0.8 + v.nr) - 0.6) * 3.6;
      if (v.az === 'spielen') { T.arm_l.rotation.x = T.arm_r.rotation.x = 1.1 + Math.abs(Math.sin(this.uhr * 4)) * 0.8; }
    });
  }
}
