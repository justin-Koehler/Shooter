// Infinity for two (online). One machine runs the world (the host): rooms, robots, bosses, portals. The other one (the guest) sees
// its robots as pictures (koop.js) and keeps a run of its own beside it: same seed, same ways, its own hero, cards and points.
// Everything the two halves tell each other goes through here as 'in' messages { t: 'in', k: kind, … }.
//   ls level starts · ob/ow thing of the room appears/is gone · ot a hit on it · st place of the quiet room · rf done with the quiet
//   room · lg level cleared · be card chosen, ready · as extract? · to portals · tw/tg through portal i · ef a picture or sound of the
//   host's room · bz blow on the ground · wa wall · bs boss · hd display · bo bomb · al alarm · fw fire on the ground
// No knowledge of the network here: d.sende(m) sends, nachricht(m) takes. d.partner() → { x, y, z, tot, liegt, pause } or null.
import { karte } from './infinity_karten.js';

export const KOOP = {
  leben: 1.6,          // robots' life for two (Vorschlag)
  hilfe: { weit: 2.6, dauer: 3 },   // stand this close for this long: your partner gets up again
  ohne: ['zug', 'parkour', 'flucht', 'duell', 'anomalie'],   // rooms built around a single player
};
const TEILT_A = ['banner', 'hinweis', 'ziel'], TEILT_K = ['warnung', 'superkraft', 'marker', 'funk'];
const TEILT_D = ['zone', 'knallBild', 'bossMusik', 'marke'], TEILT_B = ['gefahr', 'portale'];
const DINGE = ['sendemast', 'generator', 'magnet'];
const hyp = Math.hypot, r2 = (v) => Math.round(v * 100) / 100;

// an object whose methods stay bound to it, with some of them replaced
function mit(o, neu) { return new Proxy(o, { get(t, n) { if (n in neu) return neu[n]; const v = t[n]; return typeof v === 'function' ? v.bind(t) : v; } }); }

// Walls that grow out of the ground (the Architect). Whoever stands on one rides up
export function mauern(K, bau, dt, k, falle = null) {
  for (let i = bau.length - 1; i >= 0; i--) {
    const u = bau[i], b = u.b; u.t += dt;
    if (u.t > 0 && u.t < 0.5) { K.hebe(b, u.h * u.t / 0.5); if (k.x > b.x0 - 0.3 && k.x < b.x1 + 0.3 && k.z > b.z0 - 0.3 && k.z < b.z1 + 0.3 && k.y < b.y1) { k.y = b.y1 + 0.02; k.vy = Math.max(k.vy, 5); } }
    else if (u.t > u.dauer) { bau.splice(i, 1); K.weg(b); }
    else if (falle) falle(u, b);
  }
}
// the train runs into the player
export function zugStoss(d, Z, v) {
  const k = d.spieler.k; d.schade(v > 10 ? 38 : 8, k.x, k.z); d.spieler.vy = 0; k.vy = 7;
  if (Z.achse === 'x') k.z += k.z > Z.quer ? 1.6 : -1.6; else k.x += k.x > Z.quer ? 1.6 : -1.6;
}

export class InfinityKoop {
  // L: InfinityLauf. d: { gast, sende(m), partner() }
  constructor(L, d) {
    this.L = L; this.d = d; this.gast = !!d.gast; this.roh = L.d; this.teilen = false; this.dinge = new Map(); this.dabei = this.gast;
    this.bereit = -1; this.partnerBereit = -1; this.ruhig = false; this.partnerRuhig = -1; this.erlaubt = -1; this.wahl = null; this.partnerWahl = null; this.offeneTore = null;
    this.liegt = false; this.hoch = false; this.hilfeUhr = 0; this.uhr = 0; this.bossUhr = 0; this.hd = {}; this.vorher = null; this.zeigt = '';
    if (this.gast) this._gast(); else this._wirt();
  }
  sende(k, m = {}) { this.d.sende({ ...m, k }); }
  // the partner is in the run and can be waited for
  da() { return this.dabei; }
  partner() { return this.dabei ? this.d.partner() : null; }
  get tot() { return !!this.roh.held.tot; }

  // --- host: what it does to the room is told to the guest
  _wirt() {
    const L = this.L, d = this.roh, G = d.gefecht, ef = (f, a) => { if (this.teilen) this.sende('ef', { f, a }); };
    const neu = {}; for (const f of TEILT_D) if (d[f]) neu[f] = (...a) => { ef(f, a); return d[f](...a); };
    const bild = {}; for (const f of TEILT_B) if (d.bild[f]) bild[f] = (...a) => { ef('b_' + f, a); return d.bild[f](...a); };
    neu.bild = mit(d.bild, bild);
    neu.gefecht = mit(G, {
      objekt: (typ, x, z, leben) => { const id = G.objekt(typ, x, z, leben); if (DINGE.includes(typ)) this._ding(id, typ, x, z); return id; },
      sammler: (art, x, z, ...r) => { const id = G.sammler(art, x, z, ...r); if (art === 'aether') this._ding(id, art, x, z); return id; },
    });
    L.d = Object.create(d, Object.fromEntries(Object.entries(neu).map(([n, value]) => [n, { value }])));
    L.fern = (t, m) => { if (this.teilen && ((t === 'a' && TEILT_A.includes(m.f)) || (t === 'k' && TEILT_K.includes(m.f)))) this.sende('ef', { f: `${t}_${m.f}`, a: m.a || [0] }); };
  }
  // runs f with everything it shows mirrored to the partner
  teile(f) { const alt = this.teilen; this.teilen = !this.gast; try { return f(); } finally { this.teilen = alt; } }
  ohne(f) { const alt = this.teilen; this.teilen = false; try { return f(); } finally { this.teilen = alt; } }
  _ding(id, typ, x, z) { this.dinge.set(id, { typ, x, z }); this.sende('ob', { id, typ, x: r2(x), z: r2(z) }); }
  // the run as the partner has to know it to come in now
  stand() { const R = this.L.P.regeln; return this.vorher && R.phase !== 'ruhe' ? this.vorher : { ebene: R.ebene, bosse: R.bosse, weg: R.weg, was: { ...R.was, da: [...R.was.da] } }; }
  merke() { const R = this.L.P.regeln; this.vorher = { ebene: R.ebene, bosse: R.bosse, weg: R.weg, was: { ...R.was, da: [...R.was.da] } }; }
  // the partner has come in (again): what stands here
  kommt() {
    const P = this.L.P, R = P.regeln; this.dabei = true; this.partnerBereit = -1; this.partnerRuhig = -1; this.partnerWahl = null;
    if (R.phase === 'ruhe') return;
    this.sende('ls', { e: P.welle }); for (const [id, o] of this.dinge) this.sende('ob', { id, ...o });
    const M = P.raum; if (P.plan.ruhig && M && M.x !== undefined) this.sende('st', { x: M.x, z: M.z });
    if (R.phase !== 'aufgabe') this.sende('lg', { e: P.welle, lohn: P.lohn });
  }
  geht() {
    if (!this.dabei) return; this.dabei = false; const P = this.L.P;
    if (this.gast && P && !P.gespeichert) { P.chronik.von = 'A lost connection'; this.L._schluss(false); }
  }

  // the vending machine called for help: the robots come while the quiet room stays as it is
  alarm() {
    const L = this.L; for (const f of [['trooper', 'trooper'], ['hound', 'hound', 'trooper']]) { const q = L._ort(6, 18); this.roh.gefecht.landen(q.x, q.z, f); }
    this.teile(() => { L.A.banner('ALARM', 'The machine called for help', 2.6, 'rot'); L.K.warnung(0); });
  }

  // --- guest
  _gast() {
    const D = this.roh.gefecht.dinge, alt = D.treffe;
    const eigen = Object.prototype.hasOwnProperty.call(D, 'treffe');
    D.treffe = (id, s, art) => {
      for (const [fern, o] of this.dinge) if (o.id === id) { const x = D.alle.get(id); if (x) x.getroffen = 0.15; if (s > 0) this.sende('ot', { id: fern, s, art }); return undefined; }
      return alt.call(D, id, s, art);
    };
    this._zurueck = () => { if (eigen) D.treffe = alt; else delete D.treffe; };
    this.zonen = []; this.bau = []; this.boss = null; this.gleis = '';
  }
  weg() { if (this._zurueck) this._zurueck(); this.leere(); this.L.d = this.roh; this.L.fern = this.L.fern0; }
  leere() { if (this.gast) { for (const o of this.dinge.values()) this.L._dingWeg(o.id); this.zonen.length = this.bau.length = 0; this.boss = null; this.gleis = ''; this.hd = {}; const b = this.roh.bild; b.baender([], null); b.schrott(null, 0); b.feindSonne(null); b.feindAxt(null); } this.dinge.clear(); }

  // --- both: who waits for whom
  // The level (e) may end now. A quiet room ends when both are done with it, everything else when the host says so
  darf() {
    const P = this.L.P, M = P.raum, G = this.roh.gefecht;
    if (this.gast) { if (this.erlaubt === P.welle) return true; if (!P.plan.ruhig) return false; }
    else if (!P.plan.ruhig) return true;
    if (this.ruhig !== P.welle) { this.ruhig = P.welle; if (M) { M.zu = true; this.roh.bild.station(null); this.roh.marke(null); } if (this.gast) this.sende('rf', { e: P.welle }); }
    if (this.gast) return false;
    return (!this.da() || this.partnerRuhig === P.welle) && !G.lebend() && !(G.landungen && G.landungen.schiffe.length);
  }
  zeige(text) { if (this.zeigt !== text) { this.zeigt = text; this.roh.anzeige.ziel(text); } }
  // Between two levels. True: nothing goes on yet
  wartet() {
    const L = this.L, P = L.P, R = P.regeln;
    if (P.laeuft || P.wahl > 0) return false;
    if (R.phase === 'ausstieg') return this.wahl !== null;
    if (!(R.phase === 'ruhe' || (R.phase === 'weg' && !P.tore))) return false;
    if (this.bereit !== P.welle) { this.bereit = P.welle; this.wahl = this.partnerWahl = null; this.sende('be', { e: P.welle }); }
    if (this.gast) {
      const T = this.offeneTore; if (R.phase === 'weg' && T && T.e === P.welle) { P.tore = T.L; this.offeneTore = null; this.roh.bild.portale(P.tore); L.K.superkraft(); return false; }
      P.pause = 1e9; return true;
    }
    if (!this.da() || this.partnerBereit >= P.welle) { if (this.zeigt) { this.zeigt = ''; this.roh.anzeige.ziel(''); } return false; }
    P.pause = Math.max(P.pause, 2.5); return true;
  }
  wartetext() { const p = this.partner(); return !p ? 'Waiting for your partner' : p.pause ? 'Your partner has paused' : 'Your partner is still choosing'; }
  // extract or go on: only together. True: decided
  entscheide(raus) {
    const P = this.L.P; if (raus !== undefined) { this.wahl = raus; this.sende('as', { e: P.welle, raus }); }
    if (this.wahl === null || (this.da() && this.partnerWahl === null)) return null;
    const beide = this.wahl && (!this.da() || this.partnerWahl); if (this.wahl !== beide) this.L.A.hinweis('Your partner goes deeper – you leave together or not at all', 3.5);
    this.wahl = this.partnerWahl = null; return beide;
  }

  // --- down and up again
  // The hero has no life left. null: the run ends the usual way, true: lies there, false: gets up
  gefallen() {
    const P = this.L.P, p = this.partner();
    if (this.hoch) { this.hoch = this.liegt = false; return false; }
    if (P.gespeichert) return true;
    if (!this.liegt) {
      if (!p || p.liegt) return null;
      this.liegt = true; this.hilfeUhr = 0; this.L.A.banner('YOU ARE DOWN', 'Your partner can help you up', 3, 'rot'); return true;
    }
    return !p || (p.liegt && !this.hoch) ? null : true;
  }
  _hilfe(dt) {
    const p = this.partner(), k = this.roh.spieler.k, H = KOOP.hilfe;
    const nah = p && hyp(p.x - k.x, p.z - k.z) < H.weit && Math.abs(p.y - k.y) < 2.5;
    if (this.liegt) {
      this.hilfeUhr = nah && !p.liegt && !p.tot ? this.hilfeUhr + dt : 0; if (this.hilfeUhr >= H.dauer) this.hoch = true;
      this.zeige(this.hilfeUhr ? `Getting up … ${Math.ceil(H.dauer - this.hilfeUhr)}` : 'Your partner can help you up');
    } else if (p && p.liegt) this.zeige(nah ? 'Stay close – helping your partner up' : 'Your partner is down – stand next to them');
    else if (this.zeigt && /partner|Getting up/.test(this.zeigt) && this.L.P.laeuft) { this.zeigt = ''; this.roh.anzeige.ziel(this.zielText || ''); }
  }

  // --- once a frame
  schritt(dt) {
    const L = this.L, P = L.P, d = this.roh; this._hilfe(dt);
    if (this.gast) { this._fernboss(dt); return; }
    const D = d.gefecht.dinge;
    for (const [id] of this.dinge) { const o = D.alle.get(id); if (o && !o.weg && (o.leben === undefined || o.leben > 0)) continue; this.dinge.delete(id); this.sende('ow', { id, b: !!o && o.ziel && o.leben <= 0 }); }
    if (!this.da()) return;
    const M = P.raum, K = M && M.kampf;
    if (K && (this.bossUhr += dt) > 1 / 15) { this.bossUhr = 0; this.sende('bs', K.stand()); }
    if (P.laeuft && (this.uhr += dt) > 0.25) { this.uhr = 0; this.sende('hd', { e: P.welle, r: L.rest || '', u: M ? L._uhr(M, P.plan) : null, b: K ? K.anzeige() : null }); }
  }
  // the nearest target for a boss: the players take turns
  ziel(nr) { const p = this.partner(), k = this.roh.spieler.k; if (!p || p.tot || p.liegt || p.pause) return k; return this.tot || nr % 2 ? p : k; }
  nah(x, z, r) { const p = this.partner(); return !!p && !p.tot && !p.liegt && hyp(p.x - x, p.z - z) <= r; }

  // guest: the boss's weapons as far as they concern this player
  _fernboss(dt) {
    const L = this.L, d = this.roh, k = d.spieler.k, K = d.kulisse, B = this.boss;
    for (let i = this.zonen.length - 1; i >= 0; i--) { const q = this.zonen[i]; if ((q.uhr -= dt) > 0) continue; this.zonen.splice(i, 1); const w = hyp(k.x - q.x, k.z - q.z); if (w < q.r && k.y < 2.2) d.schade(q.schaden * (1 - 0.35 * w / q.r), q.x, q.z); }
    if (this.bau.length) mauern(K, this.bau, dt, k);
    this.stossUhr = Math.max(0, (this.stossUhr || 0) - dt);
    if (!B) return;
    const g = d.gefecht.schlacht.gegner.find((o) => o.zaeh && o.leben > 0) || null;
    d.bild.baender(g ? B.mg.map(([x, z]) => ({ x, z })) : [], g); d.bild.schrott(g && B.sch > 0 ? g : null, B.sch);
    const gl = JSON.stringify(B.gl || 0); if (gl !== this.gleis) { this.gleis = gl; if (B.gl) K.gleise(B.gl[0], B.gl[1], B.gl[2], true, B.gl[3]); else K.gleise('x', 0, 0, false); }
    if (B.z) {
      const [achse, quer, mitte, richtung, s, v] = B.z; if (!K.zug) { K.zugAn(achse, quer, mitte, richtung); K.zug.s = s; }
      if (K.zugSchritt(dt, Math.max(0, v + (s - K.zug.s) * richtung * 4), k) && !(this.stossUhr > 0)) { this.stossUhr = 1; zugStoss(d, K.zug, v); }
      B.z[4] += v * dt * richtung;
    } else if (K.zug) K.zugWeg();
    const lauf = (a, b) => (a && b ? { x: a.x + (b[0] - a.x) * Math.min(1, dt * 12), z: a.z + (b[1] - a.z) * Math.min(1, dt * 12) } : b ? { x: b[0], z: b[1] } : null);
    this.so = lauf(this.so, B.so); this.ax = lauf(this.ax, B.ax); d.bild.feindSonne(this.so); d.bild.feindAxt(this.ax);
    this.takt = Math.max(0, (this.takt || 0) - dt); this.axPause = Math.max(0, (this.axPause || 0) - dt);
    if (this.so && !this.takt && k.y < 3 && hyp(k.x - this.so.x, k.z - this.so.z) < 2.6) { this.takt = 0.4; d.schade(5, this.so.x, this.so.z); }
    if (this.ax && !this.axPause && k.y < 2 && hyp(k.x - this.ax.x, k.z - this.ax.z) < 1.3) { this.axPause = 0.8; d.schade(20, this.ax.x, this.ax.z); }
    if (B.sp && g && !(this.stossUhr > 0) && hyp(k.x - g.k.x, k.z - g.k.z) < 1.6) { this.stossUhr = 1; d.schade(28, g.k.x, g.k.z); }
  }

  // --- a message from the other half
  nachricht(m) { const L = this.L; if (L.P && m && typeof m.k === 'string' && Object.prototype.hasOwnProperty.call(this.gast ? GAST : WIRT, m.k)) { this.dabei = true; (this.gast ? GAST : WIRT)[m.k].call(this, m, L, L.P); } }
}

const gemeinsam = {
  as(m, L, P) { if (m.e !== P.welle) return; this.partnerWahl = !!m.raus; L.ausstieg(); },
};
const WIRT = {
  ...gemeinsam,
  be(m, L, P) { this.partnerBereit = m.e; if (P.tore && m.e === P.welle) this.sende('to', { e: m.e, L: P.tore }); },
  rf(m) { this.partnerRuhig = m.e; },
  ot(m) { if (this.dinge.has(m.id) && m.s > 0) this.roh.gefecht.dinge.treffe(m.id, Math.min(+m.s, 5000), m.art || ''); },
  tw(m, L, P) { if (P.tore && m.e === P.welle) L._durch(m.i); },
  al() { this.alarm(); },
};
const GAST = {
  ...gemeinsam,
  ls(m, L, P) {
    const R = P.regeln; if (m.e <= P.welle && P.laeuft) return;
    if (P.laeuft) L._raumWeg();
    R.phase = 'ruhe'; R.ebene = P.welle = m.e - 1; P.laeuft = false; P.wahl = 0; P.tore = null; P.stand = null; this.offeneTore = null; this.roh.bild.portale([]); this.leere(); L._start();
  },
  ob(m) {
    const G = this.roh.gefecht, art = String(m.typ); if (this.dinge.has(m.id) || !(DINGE.includes(art) || art === 'aether')) return;
    const id = art === 'aether' ? G.sammler(art, +m.x, +m.z, 0) : G.objekt(art, +m.x, +m.z, 1e9); this.dinge.set(m.id, { typ: art, id });
  },
  ow(m) { const o = this.dinge.get(m.id); if (!o) return; this.dinge.delete(m.id); const x = this.roh.gefecht.dinge.alle.get(o.id); this.L._dingWeg(o.id); if (m.b && x) this.roh.knallBild(x.x, x.z, 4); },
  st(m, L, P) { const M = P.raum; if (!M || M.zu || !P.plan.ruhig) return; M.x = +m.x; M.z = +m.z; this.roh.bild.station(P.plan.aufgabe, M.x, M.z); this.roh.marke([M.x, M.z]); },
  lg(m, L, P) { if (m.e !== P.welle || !P.laeuft) return; this.erlaubt = m.e; P.lohn = m.lohn || {}; P.stand = null; L._geschafft(); },
  to(m, L, P) { if (Array.isArray(m.L)) this.offeneTore = { e: m.e, L: m.L }; },
  tg(m, L, P) { if (m.e !== P.welle) return; if (!P.tore) { P.tore = (this.offeneTore && this.offeneTore.L) || []; } L._durch(m.i, true); },
  ef(m, L) {
    const f = String(m.f), a = Array.isArray(m.a) ? m.a : [], d = this.roh, n = f.slice(2);
    if (f.startsWith('a_') && TEILT_A.includes(n)) { if (n === 'ziel') this.zielText = a[0]; d.anzeige[n](...a); }
    else if (f.startsWith('k_') && TEILT_K.includes(n)) d.klang[n](0);
    else if (f.startsWith('b_') && TEILT_B.includes(n)) d.bild[n](...a);
    else if (TEILT_D.includes(f)) d[f](...a);
  },
  ka(m) { this.roh.kulisse.kasten(...m.a); },
  bz(m) { if (this.zonen.length < 60) this.zonen.push({ x: +m.x, z: +m.z, r: +m.r, uhr: +m.u, schaden: Math.min(60, +m.s || 0) }); },
  wa(m) { const K = this.roh.kulisse, b = K.kasten(+m.x, 0, +m.z, +m.w, 0.05, +m.d, { farbe: 0x7a6bd0, rand: 0xffc53d, art: 'beton' }); K.hebe(b, 0.02); this.bau.push({ b, h: +m.h, t: -0.8, dauer: +m.u }); },
  bs(m) { this.boss = m; },
  hd(m, L, P) { if (m.e === P.welle) this.hd = m; },
  bo(m, L, P) { P.wunder.bombe(+m.x, +m.z, +m.u, true); },
};
