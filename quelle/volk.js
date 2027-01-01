// The residents (Justin, 30 and 31 Dec: like in GTA). A few have a fixed place (vendor, busker, the old man on his bench), the others
// walk the streets with a goal (volk_wege.js): most of them to the hotspots. They use benches, shops, the subway and Line A, stop for a
// chat, wait at the kerb, jump out of the way of cars and heroes, run from fire and duck, and come back when it is quiet.
// Rules here (Leben), figures in Volk (leute.glb, one instanced mesh per body part and look).
import * as THREE from 'three';
import { zufall } from './zufall.js';
import { TREFF } from './treffpunkte.js';
import { BORD } from './brooklynplan.js';
import { ave, W_AVE } from './stadt_grandavenue.js';
import { UFERBAENKE } from './stadt_ufer.js';
import { hoeheBei } from './stadtplan.js';
import { figurNetz, koerperStoff } from './leute.js';
import { zwinkert } from './lider.js';
import { FERNFIGUR, Fernfiguren } from './fernfigur.js';
import { ziele, route, naechster, TREPPE_HOCH, EINGANG } from './volk_wege.js';
import { steckbrief, zug, taetigkeit, merke, meinung, erzaehlt } from './volk_alltag.js';
import { pose, HOCKT } from './volk_dinge.js';
import { bildeGruppen, folge, wartetAuf, blicke, stolpere, gaffe } from './volk_miteinander.js';

export const VOLK = { tempo: 1.15, rennen: 3.6, schau: 3.5, schreck: 26, gegner: 14, ruhe: 7, sicht: { hoch: 60, mittel: 42, niedrig: 34, kartoffel: 24 } };
// whose words fit whose face (leute.glb variants: 3 the old woman, 5 the old man with the cap)
const GESICHT = { fuettern: 3, sitzen: 5, musik: 4, kaffee: 1, telefon: 0 };
export const ANZAHL = { hoch: 52, mittel: 38, niedrig: 28, kartoffel: 18 };   // by day; how many of them have a fixed place:
export const FEST = { hoch: 16, mittel: 10, niedrig: 6, kartoffel: 3 };
const AUSSEHEN = { hoch: 12, mittel: 8, niedrig: 6, kartoffel: 6 };   // faces and coats (coats are per instance and free)
const NAHKOPF = { hoch: 11, mittel: 7 };   // metres up to which a townsperson wears the painted head; none below: low levels
// share of the walkers who are out at this time of day
export const ANTEIL = { abend: 0.8, nacht: 0.25, dunkel: 0.25, stromlos: 0.25 };
const TEMPO = [0.85, 1.1, 1.2, 1.3, 1.15, 1.4, 1.5, 1.35, 1.8, 2.8];   // old, strolling, walking, in a hurry, jogging
const FARBEN = [0x8a5a3a, 0x4a6a8a, 0x7a3a4a, 0x5a7a4a, 0x6a5a8a, 0x8a7a3a, 0x3f7d7a, 0xb0653f];
// rounds on foot [x, z]: Grand Avenue, the shore promenade, Fulton Avenue south and north
const aufGA = (u, e) => ave(u, -e);                                   // e metres in front of the houses
export const BUMMEL = [[3, 15, 27, 45, 56].map((u) => aufGA(u, 1.8)), [[61, -4], [61, 14], [64, 32], [71.6, 44], [72.4, 56]], [[8.6, 58], [8.6, 40], [8.6, 18], [8.6, 2], [8.6, -18]], [[8.6, -52], [8.6, -68], [8.6, -84], [8.6, -100]]];

const platz = (t) => ({ x: t.x, z: t.z, w: t.w, art: t.art });
const nimm = (art) => TREFF.filter((t) => t.art === art).map(platz);
const hier = ([x, z], w, art) => ({ x, z, w, art });
// a bench by the water, the one nearest to z
const uferbank = (z) => { const [x, bz, w] = UFERBAENKE.filter((b) => b[0] < 90).reduce((a, b) => (Math.abs(b[1] - z) < Math.abs(a[1] - z) ? b : a)); return { x, z: bz, w, art: 'sitzen' }; };
// what somebody does who has no place of their own in treffpunkte.js
const EIGEN = {
  fuettern: { x: 31.6, z: 31.4, w: -2.3, art: 'fuettern' },
  musik: hier([66, 33], -1.2, 'musik'),
  telefon: hier(aufGA(8, 1.4), W_AVE, 'telefon'),
  kaffee: hier(aufGA(38, 1.5), W_AVE, 'kaffee'),
};
// who does what; the order decides who is still there on the low levels, so the first ones are far apart
export function rollen() {
  const v = nimm('verkaufen'), w = nimm('warten'), r = nimm('reden'), s = nimm('spielen');
  const eigen = (n) => ({ tut: n, orte: [EIGEN[n]] }), weg = (i) => ({ tut: 'bummeln', weg: BUMMEL[i] }), fest = (p) => ({ tut: p.art, orte: [p] }), pendel = (p) => ({ tut: 'pendeln', orte: [p] });
  return [
    fest(v[0]), weg(0), weg(1),                                                   // Station 9, Grand Avenue, shore
    weg(2), eigen('fuettern'), fest(hier(aufGA(33, 2.8), W_AVE, 'sitzen')), fest(uferbank(-4)), fest(r[0]), fest(r[1]),
    eigen('telefon'), eigen('musik'), pendel(w[1] || w[0]), weg(3), fest(s[0]), eigen('kaffee'), fest(uferbank(22)),
  ];
}

// what they say when you talk to them (Story Designer, 30 Dec)
export const SAETZE = {
  verkaufen: [['Vendor', 'Coffee is free today. Nobody has change anyway.'], ['Vendor', 'Eat something, firefighter.']],
  warten: [['Commuter', 'The Nine is not stopping. Not for me.'], ['Commuter', 'My train had six cars this morning.']],
  reden: [['Neighbor', 'Did you see the sky?'], ['Neighbor', 'Her lights are on. She is not home.']],
  spielen: [['Kid', 'My ball went up and never came down.'], ['Kid', 'Are you a real hero?']],
  sitzen: [['Old timer', 'I have sat here forty years. I am not moving.'], ['Old timer', 'Sit a minute.']],
  fuettern: [['Pigeon lady', 'The pigeons knew before we did.']],
  musik: [['Busker', 'Same song. It sounds different now.']], telefon: [['Caller', 'Mom? Can you hear me? Mom?']],
  kaffee: [['Local', 'Cold. I keep forgetting to drink it.']],
  bummeln: [['Passer-by', 'They say HELIOS will fix it.'], ['Passer-by', 'Those white trucks give me a bad feeling.'], ['Passer-by', 'Keep walking. Stay together.']],
  pendeln: [['Commuter', 'My train had six cars this morning.']],
  angst: [['Neighbor', 'Please, not the robots again.']], bekannt: [['Neighbor', 'Station 9 came for us. We remember that.']],
};

export class Leben {
  // frei(x1, z1, x2, z2): is the way clear; wege: baueWege() of volk_wege.js (without it only those with a fixed place)
  constructor(n, frei = () => true, r = zufall(31), wege = null, fest = n) {
    this.frei = frei; this.r = r; this.uhr = 0; this.gemerkt = {}; this.W = wege; this.treffUhr = 0;
    this.autos = []; this.tueren = () => []; this.notruf = null; this.andere = () => []; this.opfer = null;   // opfer(v): somebody was hit (wanted level, reputation)   // set by unterwegs.js: the traffic, open train doors, a call to the police
    this.zeit = 'tag';
    this.evakuiert = false;                                        // highest wanted levels (stadtalarm.js): everybody gets indoors
    this.ruf = 0;                                                  // the hero's name in town: -1 feared … 1 loved (for the reputation system)
    this.v = rollen().slice(0, wege ? Math.min(fest, n) : n).map((q, i) => {
      const a = q.weg ? { x: q.weg[i % q.weg.length][0], z: q.weg[i % q.weg.length][1], w: 0 } : q.orte[0];
      return { nr: i, p: steckbrief(i), rolle: q, x: a.x, z: a.z, w: a.w, az: q.weg ? 'geht' : q.tut, t: 4 + r() * 20, i: i % (q.weg ? q.weg.length : 1), hin: 1, angst: 0, weg: false, sw: 0 };
    });
    if (!wege) return;
    this.ziele = ziele(); this.stiege = naechster(wege, TREPPE_HOCH[0][0], TREPPE_HOCH[0][1]);
    for (let i = this.v.length; i < n; i++) this.v.push(this._ankommt(i));
    bildeGruppen(this);
  }
  // a walker who is already somewhere when the game starts: at a goal, or on the way to one
  _ankommt(nr) {
    const v = { nr, p: steckbrief(nr), unterwegs: true, rolle: { tut: 'bummeln' }, x: 0, z: 0, w: 0, az: 'geht', t: 0, angst: 0, weg: false, sw: 0, ziel: null, route: [], cool: this.r() * 20, tempo: TEMPO[nr % TEMPO.length] };
    const z = this._waehle(v), drin = z.tut === 'laden' || z.tut === 'ubahn';
    if (!drin && this.r() < 0.55) { this._belege(v, z); v.x = z.x; v.z = z.z; this._da(v); v.t *= this.r(); return v; }
    const K = this.W.K, frei = this.W.dabei; let a; do a = Math.floor(this.r() * K.length); while (!frei[a]);
    v.x = K[a][0]; v.z = K[a][1]; this._los(v, z); return v;
  }
  // a goal that nobody else has: the hotspots draw most, near ones more than far ones
  _waehle(v) {
    const Z = this.ziele, g = Z.map((z) => (z === v.ziel || (z.wer && z.wer !== v && !z.offen) || (z.vorne && !z.vorne.wer) ? 0 : v.nr % TEMPO.length === 9 && z.ort !== 'ufer' ? 0 : z.g * zug(v.p, this.zeit, z) * (this.regen && z.tut === 'sitzen' ? 0.1 : 1) / (1 + Math.hypot(z.x - v.x, z.z - v.z) / (v.ziel ? 45 : 1e4))));
    let s = this.r() * g.reduce((a, b) => a + b, 0); for (let i = 0; i < Z.length; i++) if ((s -= g[i]) <= 0 && g[i]) return Z[i]; return Z[g.findIndex((x) => x > 0)];
  }
  _belege(v, z) { if (v.ziel && v.ziel.wer === v) v.ziel.wer = null; v.ziel = z; z.wer = v; }
  // plan the way to a goal: down the stairs if up there, along the pavements, then the last steps
  _los(v, z) {
    this._belege(v, z); const W = this.W, L = [];
    let ab = null; if (v.y !== undefined) { for (let i = TREPPE_HOCH.length - 1; i >= 0; i--) { const [x, zz, y] = TREPPE_HOCH[i]; L.push({ x, z: zz, y }); } ab = this.stiege; }
    const a = ab ?? naechster(W, v.x, v.z), b = z.hoch ? this.stiege : naechster(W, z.x, z.z);
    if (ab === null) L.push({ x: W.K[a][0], z: W.K[a][1] });
    L.push(...route(W, a, b));
    if (z.hoch) { for (const [x, zz, y] of TREPPE_HOCH) L.push({ x, z: zz, y }); L.push({ x: z.x, z: z.z, y: z.y }); }
    else L.push(z.tut === 'sitzen' ? { x: z.x + Math.sin(z.w) * 0.8, z: z.z + Math.cos(z.w) * 0.8 } : { x: z.x, z: z.z });
    v.route = L; v.az = 'geht'; v.wartet = 0; v.steck = 0;
  }
  // arrived: do what one came for
  _da(v) {
    if (v.ziel.tut === 'anstehen') { const z = v.ziel; v.route = []; v.az = 'wartet'; v.macht = 'anstehen'; v.w = z.w; v.t = z.vorne ? 90 : 8 + this.r() * 8; v.y = undefined; return; }
    const z = v.ziel, [a, b] = z.dauer; v.route = []; v.az = z.tut; v.macht = taetigkeit(v.p, z.tut, this.r); v.t = a + this.r() * (b - a); v.w = z.w;
    if (z.hoch) { v.y = z.y; v.az = 'bahnsteig'; v.t = 90; } else v.y = undefined;
    if (z.tut === 'sitzen') { v.x = z.x; v.z = z.z; }
    if (z.tut === 'laden' || z.tut === 'ubahn') v.weg = true;
  }
  // art 'explosion' | 'kampf' | 'gegner' | 'landung' | 'besiegt'
  melde(art, o) {
    const weit = art === 'explosion' ? VOLK.schreck : art === 'kampf' ? VOLK.schreck * 0.8 : art === 'gegner' ? VOLK.gegner : art === 'landung' ? 8 : 0;
    if (art === 'explosion' || art === 'kampf') this.vorfall = { x: o.x, z: o.z, uhr: this.uhr };
    for (const v of this.v) {
      const d = Math.hypot(v.x - o.x, v.z - o.z); if (v.weg || v.sturz > 0) continue;
      if (d > weit) { if (d < weit * 2.2 && art !== 'gegner') { v.laerm = { x: o.x, z: o.z }; v.hoert = 1.5 + (v.nr % 5) * 0.4; } continue; }
      if (art === 'landung') { v.schaut = 1.5; v.blick = Math.atan2(o.x - v.x, o.z - v.z); continue; }
      const c = v.p || {};
      if (art === 'gegner' && c.mutig && d > 6 && v.angst <= 0) { v.schaut = 2; v.blick = Math.atan2(o.x - v.x, o.z - v.z); v.macht = 'foto'; continue; }   // the brave ones film it
      v.hilfe = null;
      if (v.angst <= 0) { v.az = 'flieht'; v.lauf = 1.2 + this.r() * 1.6; v.gerufen = false; v.schreck = 0.2 + this.r() * 0.7; }   // nobody starts at the same moment
      v.angst = (VOLK.ruhe + this.r() * 3) * (c.furcht || 1); v.von = [o.x, o.z];
    }
  }
  // Who saw a world event (weltbus.js) keeps it in mind → their ids, the witnesses
  erinnere(e) {
    const o = e.position, L = []; if (!o || e.actorId !== 'player') return L;
    for (const v of this.v) { if (v.weg || v.fort || !v.p || Math.hypot(v.x - o.x, v.z - o.z) > 25 || !this.frei(v.x, v.z, o.x, o.z)) continue; if (merke(v.p, e, this.uhr)) L.push(v.p.id); }
    return L;
  }
  // Who can be hit (Justin, 31 Dec): the residents and whoever got out of a car; children and the people of the story (Volk.stelle) never
  _treffbar() { return [...this.v, ...this.andere()].filter((v) => !v.weg && !v.fort && v.rolle?.tut !== 'spielen' && !v.kind); }
  // a shot from o along d (normed): { v, t } of the first one within max metres, or null
  strahl(o, d, max) {
    let b = null; const h2 = d.x * d.x + d.z * d.z; if (h2 < 1e-6) return null;
    for (const v of this._treffbar()) {
      const liegt = v.sturz > 0, r = liegt ? 0.6 : 0.32, dx = v.x - o.x, dz = v.z - o.z, m = (dx * d.x + dz * d.z) / h2, q = (d.x * m - dx) ** 2 + (d.z * m - dz) ** 2; if (q > r * r) continue;
      const t = m - Math.sqrt((r * r - q) / h2); if (t < 0 || t > max || (b && t >= b.t)) continue;
      const y = o.y + d.y * t - (v.y ?? this.boden(v.x, v.z)) + (v.az === 'sitzen' ? 0.42 : 0); if (y > 0 && y < (liegt ? 0.45 : 1.8)) b = { v, t };
    }
    return b;
  }
  // everybody within R of (x, y, z); d, winkel: only in this cone (half opening angle)
  umkreis(x, y, z, R, d = null, winkel = 0) {
    return this._treffbar().filter((v) => { const dx = v.x - x, dy = (v.y ?? this.boden(v.x, v.z)) + 1 - y, dz = v.z - z, l = Math.hypot(dx, dy, dz); return l < R && (!d || l < 0.8 || (dx * d.x + dy * d.y + dz * d.z) / l > Math.cos(winkel)); });
  }
  // hit from (von.x, von.z): flinches, limps away; a hard one (or the third) throws them down. Nobody dies. → false: the same burst
  verletze(v, von, schwer = false) {
    if (this.uhr - v.hit < 0.35 && !(schwer && !(v.sturz > 0))) return false; v.hit = this.uhr; v.vorn = false; v.stolper = 0;
    v.wunden = (v.hinkt > 0 ? v.wunden || 0 : 0) + 1; v.hinkt = 45; v.zuck = 0.25; v.schaut = 0; v.gruss = false; v.sprung = 0;
    if (!(v.sturz > 0) && (schwer || v.wunden >= 3 || this.r() < 0.2)) { v.sturz = v.liegen = 4 + this.r() * 4; v.az = 'liegt'; }
    v.angst = VOLK.ruhe + this.r() * 3; v.lauf = 2.5; v.von = [von.x, von.z]; v.gerufen = false; if (v.az !== 'liegt') v.az = 'flieht'; if (v.art) v.art = 'flieht';
    // the others run, and one who saw it calls the police
    this.melde('kampf', v); const zeuge = this.v.find((q) => q !== v && q.unterwegs && !q.kind && !q.weg && !q.fort && !q.sturz && Math.hypot(q.x - v.x, q.z - v.z) < 20); if (zeuge) zeuge.zeuge = true;
    // somebody who helps does not run away
    if (v.sturz > 0) { const h = this.v.filter((q) => q !== v && q.unterwegs && !q.kind && !q.weg && !q.fort && !(q.sturz > 0) && q.y === undefined && (q === v.partner || q.p.hilft || q.p.mutig) && Math.hypot(q.x - v.x, q.z - v.z) < 15).sort((a, b) => (b === v.partner) - (a === v.partner) || Math.hypot(a.x - v.x, a.z - v.z) - Math.hypot(b.x - v.x, b.z - v.z))[0]; if (h) { h.hilfe = v; h.angst = 0; h.az = 'geht'; v.sturz = v.liegen = Math.max(v.sturz, 9); } }
    this.opfer?.(v); return true;
  }
  // the one you can talk to: close, in front of nothing else
  ansprechbar(k) { let b = null, bw = 2.4; for (const v of this.v) { const d = Math.hypot(v.x - k.x, v.z - k.z); if (!v.weg && !v.fort && d < bw) { b = v; bw = d; } } return b; }
  // → [name, line]; bekannt: the quarter trusts you
  sprich(v, k, bekannt = false) {
    const weiss = v.angst <= 0 && v.p && (v.sprach || 0) % 2 === 0 && erzaehlt(v.p);
    if (weiss) { v.sprach = (v.sprach || 0) + 1; v.schaut = 3; v.blick = Math.atan2(k.x - v.x, k.z - v.z); return [(SAETZE[v.rolle.tut] || SAETZE.bummeln)[0][0], weiss]; }
    const art = v.angst > 0 ? 'angst' : bekannt && (v.sprach || 0) % 3 === 2 ? 'bekannt' : SAETZE[v.rolle.tut] ? v.rolle.tut : 'bummeln', L = SAETZE[art];
    v.sprach = (v.sprach || 0) + 1; v.schaut = 3; v.blick = Math.atan2(k.x - v.x, k.z - v.z); return L[(v.sprach - 1 + v.nr) % L.length];
  }
  // fewer are out after dark: true, false or the share of the walkers who are out
  nacht(an) {
    const teil = typeof an === 'number' ? an : an ? ANTEIL.nacht : 1;
    for (const v of this.v) v.fort = v.unterwegs ? (v.nr * 0.618) % 1 >= teil : teil < 0.5 && v.nr % 3 !== 0 && v.rolle.tut !== 'musik';
    // who is together stays together; no child is out after dark
    for (const v of this.v) if (v.mit) { if (v.kind && teil < 0.5) v.mit.fort = true; v.fort = v.mit.fort; }
  }
  // somebody is on the road there (the cars brake)
  aufStrasse(x, z, r) { return this.v.some((v) => v.strasse && !v.weg && !v.fort && Math.hypot(v.x - x, v.z - z) < r + 0.3); }
  nah(x, z, r) { return this.v.some((v) => !v.weg && Math.hypot(v.x - x, v.z - z) < r); }
  // held: { x, z } or null
  schritt(dt, held) {
    this.uhr += dt; const h = this.held, eile = held && h && dt > 0 ? Math.hypot(held.x - h.x, held.z - h.z) / dt : 0; this.held = held && { x: held.x, z: held.z };
    if (this.W && (this.treffUhr -= dt) <= 0) { this.treffUhr = 0.4; this._treffen(); }
    for (const v of this.v) {
      v.an = v.sw > 0.5 ? Math.min(1, (v.an || 0) + 2.5 * dt) : Math.max(0, (v.an || 0) - 5 * dt);   // gets going, not at full speed at once
      v.sw *= Math.max(0, 1 - 8 * dt); v.zuck -= dt; v.hinkt -= dt;
      if (v.fort) continue;
      v.strasse = !!this.W && !v.weg && v.y === undefined && this.W.strasse(v.x, v.z);
      if (!v.weg) blicke(this, v, held, dt);
      if (held && !v.weg && !(v.sturz > 0)) this._held(v, held, eile);
      if (v.angst > 0 || v.sturz > 0) { if (v.y !== undefined && !(v.sturz > 0)) { v.angst -= dt; v.az = 'duckt'; if (v.angst <= 0) v.az = 'zurueck'; } else this.flucht(v, dt); this._notruf(v); continue; }
      if (v.sprung > 0) { this._spring(v, dt); continue; }
      if (v.hilfe) { this._hilf(v, dt); continue; }
      if (v.strasse) this._autos(v);
      if (v.mit) { folge(this, v, dt); continue; }
      if (v.unterwegs && v.az === 'geht' && wartetAuf(v)) { this._dreh(v, Math.atan2(v.partner.x - v.x, v.partner.z - v.z), dt); v.az = 'steht'; continue; }
      if (v.unterwegs && v.az === 'steht') v.az = 'geht';
      v.t -= dt;
      if (this.evakuiert) { if (this._rein(v, dt)) continue; }
      else if (v.eil) this._raus(v);
      if (v.unterwegs) { this._unterwegs(v, dt, held); continue; }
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
  // evacuation: run to the nearest door and stay behind it; true: nothing else to do for this one
  _rein(v, dt) {
    if (v.weg) { v.t = Math.max(v.t, 1 + (v.nr % 9) * 2); return true; }
    const T = (this.tueren_ ||= this.W ? this.ziele.filter((z) => z.tut === 'laden' || z.tut === 'ubahn') : []);
    let z = null, d = Infinity; for (const q of T) { const e = Math.hypot(q.x - v.x, q.z - v.z); if (e < d) { d = e; z = q; } }
    if (!v.unterwegs || !z) {   // those with a fixed place: straight to the door, or gone if that is far
      v.eil = true; v.az = 'flieht'; if (!z || d > 25 || this._geh(v, z.x, z.z, VOLK.rennen, dt)) v.weg = true; return true;
    }
    if (!v.eil) { v.eil = true; v.partner = null; v.macht = null; v.schaut = 0; this._los(v, { ...z, wer: null, tut: 'laden' }); }   // a copy: many may use one door
    return false;
  }
  _raus(v) {
    v.eil = false; if (v.unterwegs) { if (!v.weg) this._los(v, this._waehle(v)); return; }
    const o = v.rolle.orte?.[0] || (v.rolle.weg && { x: v.rolle.weg[v.i][0], z: v.rolle.weg[v.i][1] }); if (v.weg && o) { v.x = o.x; v.z = o.z; v.weg = false; v.az = 'zurueck'; }
  }
  // to the one lying there, kneel, help them up
  _hilf(v, dt) {
    const q = v.hilfe;
    if (!(q.sturz > 0)) { v.hilfe = null; v.az = 'zurueck'; return; }
    if (Math.hypot(q.x - v.x, q.z - v.z) > 0.9) { v.az = 'geht'; if (this._geh(v, q.x, q.z, 2.4, dt) && Math.hypot(q.x - v.x, q.z - v.z) > 1.5) { v.hilfe = null; v.az = 'zurueck'; } return; }
    v.az = 'hilft'; this._dreh(v, Math.atan2(q.x - v.x, q.z - v.z), dt); q.sturz -= dt * 1.5; if (q.sturz <= 0) q.sturz = 0.01;
  }
  _unterwegs(v, dt, held) {
    if (v.weg) {
      if (v.t > 0) return;
      if (v.zug) { const T = this.tueren(); if (T.length) { const d = T[v.nr % T.length]; v.x = d.x; v.z = d.z; v.y = d.y; d.aus?.(); } else if (v.t > -40) return; else { v.x = TREPPE_HOCH[0][0]; v.z = TREPPE_HOCH[0][1]; v.y = undefined; } v.zug = false; }
      v.weg = false; this._los(v, this._waehle(v)); return;
    }
    if (v.az === 'ruft') { if (v.t > 0) return; v.az = 'zurueck'; }
    // back after the danger
    if (v.az === 'zurueck' || v.az === 'flieht' || v.az === 'duckt') { if (v.y === undefined) this._los(v, v.ziel); else v.az = v.route.length ? 'geht' : 'bahnsteig'; return; }
    if (v.az === 'plaudert') { if (v.t > 0) return; v.az = 'geht'; v.gruss = false; }
    if (v.az === 'staunt') { v.schaut -= dt; this._dreh(v, v.blick, dt); if (v.schaut <= 0) v.az = 'geht'; return; }
    const nah = held && v.az !== 'geht' && v.az !== 'sitzen' && Math.hypot(held.x - v.x, held.z - v.z) < VOLK.schau;
    if (v.schaut > 0 || nah) { v.schaut = (v.schaut || 0) - dt; if (v.az !== 'sitzen' && v.az !== 'geht') { this._dreh(v, nah ? Math.atan2(held.x - v.x, held.z - v.z) : v.blick, dt); return; } }
    // the queue moves up
    if (v.az === 'wartet' && v.macht === 'anstehen' && v.ziel.vorne && !v.ziel.vorne.wer) { const z = v.ziel.vorne; v.ziel.wer = null; this._belege(v, z); v.route = [{ x: z.x, z: z.z }]; v.az = 'geht'; return; }
    if (v.az === 'wartet' && v.macht === 'anstehen') { if (v.t > 0) { this._dreh(v, v.ziel.w, dt); return; } v.macht = null; }
    if (v.az === 'bahnsteig') {
      const d = this.tueren().find((d) => Math.hypot(d.x - v.x, d.z - v.z) < 12);
      if (d) { v.route = [{ x: d.x, z: d.z, y: d.y, tuer: d }]; v.az = 'geht'; } else if (v.t <= 0) this._los(v, this._waehle(v)); else this._dreh(v, v.ziel.w, dt); return;
    }
    if (!v.route.length) { if (v.t <= 0) this._los(v, this._waehle(v)); else this._dreh(v, v.ziel.w, dt); return; }
    const p = v.route[0], d = Math.hypot(p.x - v.x, p.z - v.z);
    if (d < 0.3) {
      v.route.shift(); v.steck = 0; v.drueber = false; if (p.y !== undefined) v.y = p.y > 1 ? p.y : undefined;
      if (p.tuer) { if (this.tueren().some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 1)) { p.tuer.ein?.(); v.weg = true; v.zug = true; v.t = 25 + this.r() * 50; } else { v.az = 'bahnsteig'; v.route = []; } return; }
      if (!v.route.length) this._da(v); return;
    }
    // at the kerb: look first
    if (p.quer && !v.drueber) { if (v.wartet < 6 && this._kommt((v.x + p.x) / 2, (v.z + p.z) / 2)) { v.wartet += dt; v.az = 'wartet'; this._dreh(v, Math.atan2(p.x - v.x, p.z - v.z), dt); return; } v.drueber = true; v.wartet = 0; }
    v.az = 'geht'; const s = (v.hinkt > 0 ? 0.55 : v.eil ? VOLK.rennen : v.tempo) * (this.regen ? 1.35 : 1) * (p.quer ? 1.25 : 1) * (v.route.length === 1 ? Math.max(0.4, Math.min(1, d / 0.9)) : 1);   // slows down at the goal
    if (p.y !== undefined) { const t = Math.min(d, s * dt); v.y = (v.y ?? this.boden(v.x, v.z)) + (p.y - (v.y ?? this.boden(v.x, v.z))) * t / d; this._direkt(v, p, t, dt); return; }
    // round small things in the way; whoever is stuck for good slips past
    if (v.steck > 1.2 || (this._geh(v, p.x, p.z, s, dt) && d >= 0.3)) { v.steck += dt; this._direkt(v, p, Math.min(d, s * dt), dt); if (v.steck > 2.4) v.steck = 0; }
  }
  _direkt(v, p, t, dt) { const d = Math.hypot(p.x - v.x, p.z - v.z) || 1; v.x += (p.x - v.x) / d * t; v.z += (p.z - v.z) / d * t; this._dreh(v, Math.atan2(p.x - v.x, p.z - v.z), dt * 2); v.sw = 1; }
  boden() { return 0.14; }
  // is a car about to come past this spot
  _kommt(x, z) { return this.autos.some((w) => { const dx = x - w.x, dz = z - w.z; return w.v > 2 && Math.hypot(dx, dz) < 13 && dx * Math.cos(w.k.a) + dz * Math.sin(w.k.a) > -2; }); }
  // a car coming fast at somebody on the road: jump aside
  _autos(v) {
    for (const w of this.autos) { if (w.v < 3.5) continue; const dx = v.x - w.x, dz = v.z - w.z, c = Math.cos(w.k.a), s = Math.sin(w.k.a), vor = dx * c + dz * s, quer = dz * c - dx * s;
      if (vor > 0 && vor < w.v * 0.7 + 2.5 && Math.abs(quer) < 1.5) { const seite = quer < 0 ? -1 : 1; this._weiche(v, -s * seite, c * seite); return; } }
  }
  _weiche(v, dx, dz) { v.sprung = 0.45; v.sx = dx; v.sz = dz; v.schaut = 1.2; v.blick = Math.atan2(-dx, -dz); if (v.az === 'sitzen') v.sprung = 0; }
  _spring(v, dt) { v.sprung -= dt; const x = v.x + v.sx * 3.4 * dt, z = v.z + v.sz * 3.4 * dt; if (v.y !== undefined || this.frei(v.x, v.z, x + v.sx * 0.3, z + v.sz * 0.3)) { v.x = x; v.z = z; } this._dreh(v, v.blick, dt); v.sw = 1; }
  // nobody walks through the hero; one who storms past makes them jump; a feared hero is avoided
  _held(v, held, eile) {
    const dx = v.x - held.x, dz = v.z - held.z, d = Math.hypot(dx, dz); if (d > 7) return;
    if (this.ruf < -0.4 && d < 5 && v.angst <= 0 && v.y === undefined) { v.angst = 3; v.lauf = 1.5; v.az = 'flieht'; v.von = [held.x, held.z]; return; }
    const m = v.p ? meinung(v.p) : 0;
    if (m <= -3 && d < 4 && v.angst <= 0 && v.y === undefined && v.az !== 'sitzen') { v.angst = 2.5; v.lauf = 1.2; v.az = 'flieht'; v.von = [held.x, held.z]; return; }
    if (this.ruf > 0.4 || m >= 3) v.gruss = true;
    // a fan stops to take a picture, the curious turn to look, the wary give room; not every time
    if (v.p && v.unterwegs && v.az === 'geht' && v.y === undefined && !v.strasse && d < 6 && this.uhr > (v.held || 0)) {
      v.held = this.uhr + 25;
      if (this.r() < v.p.neugier) { v.schaut = v.p.fan ? 4 : 2; v.blick = Math.atan2(-dx, -dz); v.az = 'staunt'; v.macht = v.p.fan ? 'foto' : 'stehen'; }
      else if (v.p.scheu && d < 4) return this._weiche(v, dx / (d || 1), dz / (d || 1));
    }
    if (v.az === 'sitzen' || v.y !== undefined) return;
    if (eile > 5 && eile < 40 && d < 2.2 && !(v.sprung > 0)) return this._weiche(v, dx / (d || 1), dz / (d || 1));
    if (d < 0.7 && d > 0.01) { const x = held.x + dx / d * 0.7, z = held.z + dz / d * 0.7; if (this.frei(v.x, v.z, x, z)) { v.x = x; v.z = z; } }
  }
  // some of those who were just running call the police
  _notruf(v) { if (v.az === 'zurueck' && v.unterwegs && !v.kind && (v.zeuge || v.nr % 4 === 1) && !v.gerufen) { v.gerufen = true; v.zeuge = false; v.az = 'ruft'; v.t = 4; this.notruf?.(v); } }
  // two who meet on the pavement sometimes stop for a word
  _treffen() {
    const f = this.vorfall; if (f) for (const v of this.v) if (v.unterwegs && !v.fort && !v.weg && v.az === 'geht' && !v.strasse && !(v.angst > 0) && Math.hypot(v.x - f.x, v.z - f.z) < 40) gaffe(this, v);
    const L = this.regen ? [] : this.v.filter((v) => v.unterwegs && !v.partner && !v.fort && !v.weg && v.az === 'geht' && v.y === undefined && !v.strasse && v.angst <= 0 && this.uhr > v.cool);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; if (a.az !== 'geht' || b.az !== 'geht' || Math.hypot(a.x - b.x, a.z - b.z) > 1.8) continue; a.cool = b.cool = this.uhr + 30; if (this.r() > 0.5) continue;
      a.az = b.az = 'plaudert'; a.t = b.t = 3 + this.r() * 5; a.w = Math.atan2(b.x - a.x, b.z - a.z); b.w = a.w + Math.PI; a.gruss = true;
    }
  }
  // run from v.von, then duck; also for who gets out of a car (fahrer.js)
  flucht(v, dt) {
    if (v.sturz > 0) { v.sturz -= dt; v.az = 'liegt'; if (v.sturz <= 0) { v.az = 'flieht'; v.angst = 4; v.lauf = 4; v.vorn = false; } return; }
    if (v.schreck > 0) { v.schreck -= dt; return; }
    v.angst -= dt; v.lauf -= dt; v.gruss = false;
    // a child runs to who they are with
    if (v.mit && !v.mit.weg && !(v.mit.sturz > 0) && v.kind && Math.hypot(v.mit.x - v.x, v.mit.z - v.z) > 1.2) { v.az = 'flieht'; this._geh(v, v.mit.x, v.mit.z, VOLK.rennen, dt); return; }
    if (v.lauf > 0) {
      // away from it; if something is in the way, try to the sides
      const w = Math.atan2(v.x - v.von[0], v.z - v.von[1]);
      for (const k of [0, 0.9, -0.9, 1.9, -1.9]) { const x = v.x + Math.sin(w + k) * 2, z = v.z + Math.cos(w + k) * 2; if (this.frei(v.x, v.z, x, z)) { v.az = 'flieht'; stolpere(this, v, dt); if (!(v.sturz > 0)) this._geh(v, x, z, v.hinkt > 0 || v.stolper > 0 ? 1.4 : VOLK.rennen, dt); return; } }
    }
    v.az = 'duckt';
    if (v.angst <= 0) { v.az = 'zurueck'; v.t = 0; v.pause = false; }
  }
  // returns true on arrival; a blocked way ends the leg
  _geh(v, x, z, s, dt) {
    const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz); if (d < 0.15) return true;
    const t = Math.min(d, s * (0.35 + 0.65 * (v.an || 0)) * dt), nx = v.x + dx / d * t, nz = v.z + dz / d * t;
    if (!this.frei(v.x, v.z, v.x + dx / d * Math.min(d, 0.5), v.z + dz / d * Math.min(d, 0.5))) {
      // step round it
      for (const k of [1.1, -1.1]) { const w = Math.atan2(dx, dz) + k, ax = v.x + Math.sin(w) * 0.6, az = v.z + Math.cos(w) * 0.6; if (this.frei(v.x, v.z, ax, az)) { v.x += Math.sin(w) * t; v.z += Math.cos(w) * t; v.w = w; v.sw = 1; return false; } }
      return true;
    }
    v.x = nx; v.z = nz; this._dreh(v, Math.atan2(dx, dz), dt * 2); v.sw = 1; return false;
  }
  _dreh(v, w, dt) { if (w === undefined) return; v.w += Math.atan2(Math.sin(w - v.w), Math.cos(w - v.w)) * Math.min(1, 5 * dt); }
}

const _weg = new THREE.Vector3();
// lying after a fall, the flinch of a hit, the lurch of a limp; g stands at its feet, front +z
export function koerperlage(g, v, uhr) {
  if (v.sturz > 0) { const f = Math.min(1, (v.liegen - v.sturz) / 0.3, v.sturz / 0.5); g.rotation.x = (v.vorn ? 1 : -1) * Math.PI / 2 * f; g.position.y += 0.14 * f; return; }
  if (v.zuck > 0) g.rotation.x = -v.zuck * 1.2;
  if (v.stolper > 0) g.rotation.x = Math.sin((1 - v.stolper / 0.7) * Math.PI) * 0.5;
  if (v.hinkt > 0 && v.sw) g.rotation.z = Math.abs(Math.sin(uhr * 4 + v.nr)) * 0.13;
}
const _farbe = new THREE.Color();
export class Volk {
  // wege: baueWege() of volk_wege.js, so that they walk the city with a goal
  constructor(scene, raum, leute, stufe = 'hoch', wege = null) {
    this.scene = scene; this.leute = leute; this.fest = new Map(); this.trauen = {}; this.netze = new Map();
    const k = new Map();
    this.boden = raum ? (x, z) => { const id = Math.round(x * 4) + '|' + Math.round(z * 4); let y = k.get(id); if (y === undefined) { const q = { x, y: (hoeheBei(x, z) || 0) + 1, z, vy: 0, r: 0.2, h: 1.7, boden: false }; for (let i = 0; i < 20 && !q.boden; i++) raum.bewege(q, 0, 0, 0.05); k.set(id, (y = q.y)); } return y; } : () => BORD;
    this.frei = raum ? (x1, z1, x2, z2) => raum.sicht(x1, this.boden(x1, z1) + 0.5, z1, x2, this.boden(x2, z2) + 0.5, z2) : () => true;
    this.wege = typeof wege === 'function' ? wege(this.frei) : wege;
    this.figuren = []; this.uhr = 0; this.stufe = stufe;
  }
  set stufe(n) {
    this.sicht = VOLK.sicht[n] || VOLK.sicht.hoch;
    const anzahl = ANZAHL[n] || ANZAHL.hoch, da = this.wege ? anzahl : Math.min(anzahl, rollen().length); if (this.leben && this.leben.v.length === da) return;
    const alt = this.leben;
    this.leben = new Leben(anzahl, this.frei, zufall(31), this.wege, FEST[n] || FEST.hoch); this.leben.boden = this.boden;
    if (alt) for (const k of ['autos', 'tueren', 'notruf', 'andere', 'opfer', 'ruf', 'zeit', 'regen', 'evakuiert']) this.leben[k] = alt[k];
    // the figures are only posed here; schritt() draws them as instances
    const looks = AUSSEHEN[n] || AUSSEHEN.hoch;
    this.figuren = this.leben.v.map((v) => { const i = v.kind ? [0, 1, 2, 4][v.nr % 4] : v.nr % looks, g = figurNetz(FARBEN[i % FARBEN.length], this.leute, null, v.unterwegs ? i : GESICHT[v.rolle.tut] ?? i, null, { fein: !!NAHKOPF[n], menge: true });
      const h = v.rolle.tut === 'spielen' ? 0.72 : v.kind ? 0.66 : 0.95 + (v.nr % 3) * 0.04, b = h * (0.93 + ((v.nr * 7) % 5) * 0.04);   // slim and broad
      g.scale.set(b, h, b); return g; });
    this.nah_ = NAHKOPF[n] || 0;
    for (const m of this.netze.values()) { this.scene.remove(m); m.dispose(); } this.netze.clear();
    this.fern?.weg(); const f = FERNFIGUR[n]; this.fernAb = f?.ab; this.fern = f ? new Fernfiguren(this.scene, f.raster, ANZAHL.hoch, koerperStoff()) : null;
  }
  melde(art, o) { this.leben.melde(art, o); }
  nah(x, z, r) { return this.leben.nah(x, z, r); }
  vertrauen(viertel, w) { this.trauen[viertel] = w; }
  // a named person of the story at a place: { wer, x, z, w, farbe, hocken }; without x it goes away
  stelle(q) {
    let e = this.fest.get(q.wer);
    if (q.x === undefined) { if (e) { this.scene.remove(e); this.fest.delete(q.wer); } return null; }
    if (!e) { e = figurNetz(q.farbe ?? 0x2f4a7a, this.leute, q.art || null, [...q.wer].reduce((a, c) => a + c.charCodeAt(0), 0)); e.name = q.wer; this.fest.set(q.wer, e); this.scene.add(e); }
    e.position.set(q.x, this.boden(q.x, q.z), q.z); e.rotation.y = q.w || 0; e.userData.hocke(!!q.hocken); return e;
  }
  _lege(o) {
    if (!o.isMesh) return; let m = this.netze.get(o.geometry);
    if (!m) { m = new THREE.InstancedMesh(o.geometry, o.material, ANZAHL.hoch); m.name = 'bewohner'; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.netze.set(o.geometry, m); this.scene.add(m); }
    if (o.userData.ton !== undefined) m.setColorAt(m.count, _farbe.setHex(o.userData.ton));
    m.setMatrixAt(m.count++, o.matrixWorld);
  }
  // auge: the camera { x, z, dx, dz }; who stands behind it is not drawn
  schritt(dt, held, auge = null) {
    this.uhr += dt; this.leben.schritt(dt, held); for (const m of this.netze.values()) m.count = 0;
    this.fern?.leere();
    this.leben.v.forEach((v, i) => {
      const g = this.figuren[i], u = g.userData;
      if (v.weg || v.fort || (held && Math.hypot(held.x - v.x, held.z - v.z) >= this.sicht)) return;
      if (auge) { _weg.set(v.x - auge.x, 0, v.z - auge.z); if (_weg.x * auge.dx + _weg.z * auge.dz < -0.3 * _weg.length() && _weg.length() > 8) return; }
      const sitzt = v.az === 'sitzen', az = this._zeigt(v), tief = HOCKT.has(az), rennt = v.az === 'flieht' || (v.eil && v.az === 'geht');
      // who sits is on the bench: the ground is the one in front of it
      const vor = sitzt ? 0.9 : 0;
      u.sitz = (u.sitz ?? +sitzt) + (sitzt - (u.sitz ?? +sitzt)) * Math.min(1, dt * 6);   // sits down and gets up, no jump
      g.position.set(v.x, (v.y ?? this.boden(v.x + Math.sin(v.w) * vor, v.z + Math.cos(v.w) * vor)) - 0.42 * u.sitz, v.z); g.rotation.set(0, v.w, 0, 'YXZ'); koerperlage(g, v, this.uhr);
      if (u.tief !== tief) u.hocke((u.tief = tief));
      // the stride grows and dies away; the legs only step as fast as the figure really moves
      const lauf = rennt || v.tempo > 2;
      u.weite = (u.weite || 0) + (v.sw - (u.weite || 0)) * Math.min(1, dt * 7);
      u.phase = (u.phase ?? v.nr) + dt * (lauf ? 13 : 7 * Math.min(1.3, v.tempo || 1)) * (0.45 + 0.55 * (v.an ?? 1));
      u.gehe(Math.sin(u.phase) * u.weite * (lauf ? 0.8 : 0.45));
      const T = g.children[0] && g.children[0].teil; pose(g, v, az, this.uhr, dt);
      const kopf = T && T.kopf && T.kopf.userData;
      if (kopf && kopf.nah) { const nah = !!auge && Math.hypot(v.x - auge.x, v.z - auge.z) < this.nah_; kopf.nah.visible = nah; kopf.fern.visible = !nah; }
      if (kopf && kopf.lider) kopf.lider.visible = zwinkert(this.uhr, v.nr) || v.sturz > 0;   // eyes also shut while lying there
      if (v.hinkt > 0 && v.sw && T && T.bein_r) T.bein_r.rotation.x *= 0.25;
      g.updateMatrixWorld(true);
      // far off on the low levels: one coarse piece (crouching has parts of its own and stays as it is)
      if (this.fern && !tief && auge && Math.hypot(v.x - auge.x, v.z - auge.z) > this.fernAb && T && T.rumpf) this.fern.lege(g.children[0]);
      else g.traverseVisible((o) => this._lege(o));
    });
    for (const m of this.netze.values()) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    this.fern?.zeige();
  }
  // what is to be seen: what somebody does at their goal, on the way now and then the phone
  _zeigt(v) {
    if (v.az === 'geht') return v.unterwegs && v.nr % 11 === 3 ? 'tippen' : v.az;
    if (v.schaut > 0 && v.macht === 'foto') return 'foto';
    if (!v.unterwegs || v.angst > 0 || v.gruss || !v.macht) return v.az;
    return v.az === 'sitzen' || v.ziel?.tut === v.az || v.az === 'bahnsteig' || v.az === 'staunt' ? v.macht : v.az;
  }
}
