// FRACTURE: the bosses. Each has a rule of its own that beats it faster than shooting does:
//   schrott    The Scrap King     pulls cars and scrap in as armour – shoot the magnets, then he stands there naked
//   schaffner  The Conductor      sends trains across the arena, the rails glow first – from a train's roof he takes double damage
//   architekt  The Architect      rebuilds the arena: walls grow, the street folds, cover becomes a trap
//   echo       The Echo           Funke with the player's own cards, every attack is announced
// new Kampf(L, name, level): L is InfinityLauf. schritt(dt), anzeige() for the boss bar, weg().
import { karte } from './infinity_karten.js';
import { mauern, zugStoss } from './infinitykoop.js';

export const BOSS = {
  schrott: { name: 'THE SCRAP KING', titel: 'Wears whatever does not run away', art: 'brecher', leben: 2400, ruestung: 300, gross: 1.35, tipp: 'Shoot the magnets' },
  schaffner: { name: 'THE CONDUCTOR', titel: 'Next stop: nowhere', art: 'commander', leben: 8000, ruestung: 400, gross: 1.7, tipp: 'Fight him from a train roof' },
  architekt: { name: 'THE ARCHITECT', titel: 'This street was a draft', art: 'engineer', leben: 13500, ruestung: 600, gross: 1.75, tipp: 'Watch the ground' },
  echo: { name: 'THE ECHO', titel: 'You, if you had never stopped', art: 'trooper', leben: 19000, ruestung: 800, gross: 1.06, tipp: 'It has your own cards' },
};
// Scrap King, am 30. Dezember abgeschwächt („der scrap king ist zu stark“): Werte eigen. nimmt: Schaden durch den Schrott; flickt: Rüstung je Magnet und Sekunde
const SCHROTT = { hieb: 0.85, nimmt: 0.6, magnet: 55, zieht: 9, flickt: 22, voll: 1, wurf: 17, regen: 16, pause: [4.6, 3.8] };
const ROT = [1.5, 0.3, 0.15], GOLD = [1.5, 1.1, 0.3], VIOLETT = [0.9, 0.4, 1.5], ZONEN_MAX = 40, FARBE = new Map([[ROT, 0xff3b20], [GOLD, 0xffb020], [VIOLETT, 0xa45cff]]);
const hyp = Math.hypot;

// what the echo learns from the player: groups of cards → an attack
const KOENNEN = {
  kugeln: { gruppe: 'Rifle', ruf: 'It shoots like you' }, sonne: { gruppe: 'Heat', ruf: 'Your fire is hunting you' }, tanks: { gruppe: 'Tank', ruf: 'Your tanks are falling' },
  axt: { gruppe: 'Axe', ruf: 'It throws your axe' }, sturm: { gruppe: 'Slide', ruf: 'It slides like you' },
};
export function echoKoennen(stufen) {
  const je = {}; for (const id of Object.keys(stufen)) { const k = karte(id); if (k) je[k.gruppe] = (je[k.gruppe] || 0) + (1 + k.rang) * stufen[id]; }
  const L = Object.entries(KOENNEN).filter(([, v]) => je[v.gruppe]).sort((a, b) => je[b[1].gruppe] - je[a[1].gruppe]).map(([k]) => k);
  return L.length ? L.slice(0, 4) : ['kugeln'];
}

export class Kampf {
  constructor(L, wer, n) {
    this.L = L; this.wer = wer; const d = L.d, B = this.B = BOSS[wer], q = L._ort(12, 20), f = L.P.plan.leben * (n > 30 ? 1.4 : 1);
    const g = this.g = d.gefecht.setze(B.art, q.x, q.z, { figur: d.figur(wer) });
    g.a = { ...g.a, r: g.a.r * Math.min(1.4, B.gross), h: g.a.h * B.gross, ruestung: 0, schaden: g.a.schaden * (wer === 'echo' ? 0.8 : wer === 'schrott' ? SCHROTT.hieb : 1.3), tempo: g.a.tempo * (wer === 'echo' ? 1.5 : 1.1) }; g.k.r = g.a.r; g.k.h = g.a.h;
    Object.assign(g, { welleN: n, geprueft: true, elite: B.name, zurueckGewesen: true, teile: null, gewarnt: true, leben: Math.round(B.leben * f), ruestung: Math.round(B.ruestung * f) }); g.max = g.leben; this.voll = g.ruestung;
    g.regel = (k) => this._regel(k); g.bild = wer; g.zaeh = true;
    this.t = 0; this.uhr = 4; this.nr = 0; this.zonen = []; this.zuletzt = 0; this.alt = g.leben + g.ruestung; this.phase = 1; this.magnete = []; this.bau = []; this.zug = null; this.spaet = [];
    this.offen = 0; this.koennen = wer === 'echo' ? echoKoennen(L.ich.stufen) : [];
    L.A.banner(B.name, B.titel, 4, 'rot'); L.A.ziel(B.tipp); d.bossMusik(true); L.K.warnung(0);
    if (wer === 'echo') L.A.hinweis(`It has learned: ${this.koennen.map((k) => KOENNEN[k].gruppe).join(' · ')}`, 5);
  }
  // k: who hits (online: the partner)
  _regel(k = this.L.d.spieler.k) {
    const g = this.g;
    if (this.wer === 'schrott') return this.magnete.length ? SCHROTT.nimmt : this.offen > 0 ? 1.8 : 1;
    if (this.wer === 'schaffner') return k.y > g.k.y + 1.2 ? 2 : 0.8;
    if (this.wer === 'architekt') return this.offen > 0 ? 1.7 : 1;
    return this.offen > 0 ? 1.5 : 1;
  }
  get kp() { return this.L.kp; }
  // whom this attack is meant for: online the two take turns
  ziel() { return this.kp ? this.kp.ziel(this.nr) : this.L.d.spieler.k; }
  // online: what the partner's machine needs to play the boss's weapons
  stand() {
    const d = this.L.d, Z = d.kulisse.zug, q = (v) => Math.round(v * 100) / 100, p = (o) => (o ? [q(o.x), q(o.z)] : null);
    return { mg: this.magnete.map(p), sch: this.wer === 'schrott' && !this.magnete.length && this.g.leben > 0 ? q(Math.min(1, this.g.ruestung / this.voll)) : 0, so: p(this.sonne), ax: p(this.wurf), sp: this.sprint > 0, gl: this.gleis || null, z: Z ? [Z.achse, q(Z.quer), Z.mitte, Z.richtung, q(Z.s), q(Z.v || 0)] : null };
  }
  anzeige() { const g = this.g; return g.leben > 0 ? { name: this.B.name, titel: this.B.titel, g: { max: g.max, leben: g.leben, ruestung: g.ruestung, a: { ruestung: Math.max(this.voll, g.ruestung) } }, zuletzt: this.zuletzt, zustand: this.offen > 0 ? 'taumelt' : 'kampf', haltung: this.magnete.length ? this.magnete.length * 25 : 0, haltungMax: 100, phase: this.phase } : null; }
  // a warning on the ground, then the blow
  zone(x, z, r, uhr, schaden, farbe = ROT) { if (this.zonen.length >= ZONEN_MAX) return; this.zonen.push({ x, z, r, uhr, schaden }); if (this.kp) this.kp.sende('bz', { x, z, r, u: uhr, s: schaden }); this.L.d.bild.gefahr(x, z, r, uhr, FARBE.get(farbe)); }
  _zonen(dt) {
    const d = this.L.d, k = d.spieler.k;
    for (let i = this.zonen.length - 1; i >= 0; i--) {
      const q = this.zonen[i]; if ((q.uhr -= dt) > 0) continue; this.zonen.splice(i, 1); d.knallBild(q.x, q.z, q.r);
      const w = hyp(k.x - q.x, k.z - q.z); if (w < q.r && k.y < 2.2) d.schade(q.schaden * (1 - 0.35 * w / q.r), q.x, q.z);
    }
    for (let i = this.spaet.length - 1; i >= 0; i--) if ((this.spaet[i].uhr -= dt) <= 0) { const f = this.spaet[i].tu; this.spaet.splice(i, 1); f(); }
  }
  spaeter(uhr, tu) { this.spaet.push({ uhr, tu }); }

  schritt(dt) {
    const g = this.g, jetzt = Math.max(0, g.leben) + g.ruestung; this.t += dt; this._zonen(dt);
    this.zuletzt = Math.max(0, this.zuletzt * (1 - 1.5 * dt) + Math.max(0, this.alt - jetzt)); if (this.zuletzt < 1) this.zuletzt = 0; this.alt = jetzt;
    if (g.leben <= 0) return;
    if (this.phase === 1 && g.leben < g.max / 2) { this.phase = 2; this.L.Z(0.6); this.L.K.warnung(0); this.L.A.hinweis(this.wer === 'echo' ? 'Now it is serious' : 'It changes', 2); }
    this.offen = Math.max(0, this.offen - dt); if ((this.uhr -= dt) <= 0) this.nr++;
    this['_' + this.wer](dt, this.uhr <= 0);
  }

  // --- the Scrap King
  _schrott(dt, dran) {
    const L = this.L, d = L.d, g = this.g, G = d.gefecht, k = this.ziel();
    if (this.magnete.length) {
      this.magnete = this.magnete.filter((m) => G.dinge.lebt(m.id)); g.starr = Math.max(g.starr || 0, 0.2);
      g.ruestung = Math.min(this.voll * SCHROTT.voll, g.ruestung + SCHROTT.flickt * this.magnete.length * dt); d.bild.baender(this.magnete, g);
      if (!this.magnete.length) { d.bild.baender([], g); this.offen = 6; g.ruestung = 0; g.starr = 3.5; L.K.superkraft(); L.Z(0.5); L.A.banner('ARMOUR GONE', 'Hit him now', 1.8, 'blau'); this.uhr = 6; d.knallBild(g.k.x, g.k.z, 5); }
      else if (dran) { d.bild.baender([], g); for (const m of this.magnete) { L._dingWeg(m.id); } this.magnete = []; for (let i = 0; i < 6; i++) this.zone(k.x + Math.cos(i) * (i ? 5 : 0), k.z + Math.sin(i) * (i ? 5 : 0), 3, 1.4 + i * 0.15, SCHROTT.wurf); this.uhr = 5; }
      return;
    }
    d.bild.schrott(g, Math.min(1, g.ruestung / this.voll));
    if (!dran) return;
    if (this.nr % 3 === 1) {   // pulls scrap in
      const n = this.phase + 1; for (let i = 0; i < n; i++) { const w = i / n * 6.283 + this.t, r = 6, x = g.k.x + Math.cos(w) * r, z = g.k.z + Math.sin(w) * r; this.magnete.push({ id: G.objekt('magnet', x, z, Math.round(SCHROTT.magnet * L.P.plan.leben)), x, z }); }
      L.A.hinweis('He pulls scrap in – shoot the magnets!', 2.4); L.K.warnung(0); this.uhr = SCHROTT.zieht;
    } else { for (let i = 0; i < 2 + this.phase; i++) this.zone(k.x + (Math.random() - 0.5) * i * 7, k.z + (Math.random() - 0.5) * i * 7, 3, 1.3 + i * 0.25, SCHROTT.regen); this.uhr = SCHROTT.pause[this.phase - 1]; }
  }

  // --- the Conductor
  _schaffner(dt, dran) {
    const L = this.L, d = L.d, K = d.kulisse, k = d.spieler.k, Z = K.zug;
    if (Z) {
      const da = Math.abs(Z.s - this.halt), langsam = this.haelt && da < 14; const v = langsam ? (this.haltUhr > 0 ? Math.max(4, da * 2) : 34) : 34; Z.v = v;
      if (langsam) this.haltUhr -= dt;
      if (K.zugSchritt(dt, v, k) && !(this.stossUhr > 0)) { this.stossUhr = 1; zugStoss(d, Z, v); }
      for (const g of d.gefecht.schlacht.gegner) if (g !== this.g && g.leben > 0 && v > 10) for (const { b } of Z.wagen) if (g.k.x > b.x0 && g.k.x < b.x1 && g.k.z > b.z0 && g.k.z < b.z1) d.gefecht.schlacht.treffe(g, 400, false, false, 3);
      if (Math.abs(Z.s - Z.mitte) > 105) { K.zugWeg(); K.gleise('x', 0, 0, false); this.gleis = null; }
    }
    this.stossUhr = Math.max(0, (this.stossUhr || 0) - dt);
    if (!dran || Z) return;
    const achse = this.nr % 2 ? 'x' : 'z', M = d.mitte, mitte = achse === 'x' ? M[0] : M[1], z0 = this.ziel(), quer = achse === 'x' ? z0.z : z0.x, r = Math.random() < 0.5 ? 1 : -1;
    this.haelt = this.nr % 2 === 0 || this.phase === 2 && this.nr % 3 === 0; this.gleis = [achse, quer, mitte, this.haelt ? 0x3ddc84 : 0xff3b30]; K.gleise(...this.gleis.slice(0, 3), true, this.gleis[3]); L.K.warnung(0); L.A.hinweis(this.haelt ? 'This train stops – get on!' : 'Off the rails!', 1.7);
    this.spaeter(1.7, () => { if (this.g.leben <= 0) return; const z = K.zugAn(achse, quer, mitte, r); z.mitte = mitte; this.halt = achse === 'x' ? z0.x + 14 * r : z0.z + 14 * r; this.haltUhr = 6; d.klang.donner && d.klang.donner(0.4); });
    for (let i = -4; i <= 4; i++) d.bild.gefahr(achse === 'x' ? mitte + i * 9 : quer, achse === 'x' ? quer : mitte + i * 9, 2, 1.7, this.haelt ? 0x3ddc84 : 0xff3b20);
    if (this.phase === 2) for (let i = 0; i < 3; i++) this.zone(z0.x + (Math.random() - 0.5) * 12, z0.z + (Math.random() - 0.5) * 12, 2.6, 2.2 + i * 0.4, 20);
    this.uhr = this.phase === 2 ? 4.5 : 6;
  }

  // --- the Architect
  _wand(x, z, w, d, h, dauer) {
    const K = this.L.d.kulisse, b = K.kasten(x, 0, z, w, 0.05, d, { farbe: 0x7a6bd0, rand: 0xffc53d, art: 'beton' }); K.hebe(b, 0.02); this.bau.push({ b, h, t: -0.8, dauer }); if (this.kp) this.kp.sende('wa', { x, z, w, d, h, u: dauer }); this.L.d.bild.gefahr(x, z, Math.max(w, d) / 2 + 0.3, 0.8, 0xa45cff);
  }
  _architekt(dt, dran) {
    const L = this.L, d = L.d, k = this.ziel(), g = this.g, K = d.kulisse;
    mauern(K, this.bau, dt, d.spieler.k, (u, b) => { if (u.falle && u.t > u.dauer - 1.3 && !u.scharf) { u.scharf = true; this.zone(b.x, b.z, 4, 1.3, 30, GOLD); } });   // cover becomes a trap
    if (!dran) return;
    const w0 = Math.atan2(g.k.z - k.z, g.k.x - k.x), art = this.nr % 4;
    if (art === 1) {   // a wall between you and him, that blows up later
      for (let i = -2; i <= 2; i++) { const x = k.x + Math.cos(w0) * 7 - Math.sin(w0) * i * 3, z = k.z + Math.sin(w0) * 7 + Math.cos(w0) * i * 3; this._wand(x, z, 2.8, 2.8, 2 + (i & 1) * 1.2, 7); this.bau[this.bau.length - 1].falle = true; }
      L.A.hinweis('Do not trust this cover', 1.8);
    } else if (art === 2) {   // the street folds: stripes run towards you
      for (let r = 0; r < 6; r++) for (let i = -2; i <= 2; i++) this.zone(g.k.x - Math.cos(w0) * (3 + r * 4.4) - Math.sin(w0) * i * 4, g.k.z - Math.sin(w0) * (3 + r * 4.4) + Math.cos(w0) * i * 4, 2.3, 0.9 + r * 0.28, 24, VIOLETT);
      L.A.hinweis('The street folds – step between the stripes', 1.8);
    } else if (art === 3) {   // a cage with one gap
      const x = k.x, z = k.z, luecke = Math.floor(Math.random() * 8); for (let i = 0; i < 8; i++) { if (i === luecke) continue; const w = i / 8 * 6.283; this._wand(x + Math.cos(w) * 7, z + Math.sin(w) * 7, 4.6, 4.6, 3.2, 4.5); }
      this.zone(x, z, 5.6, 3.4, 40, GOLD); L.A.hinweis('A cage – find the gap, or jump the rising walls', 2.2);
    } else {   // he moves: a tower grows under him, then he is open
      const q = L._ort(6, 20); g.k.x = q.x; g.k.z = q.z; this._wand(q.x, q.z, 3, 3, 2.6, 6); this.offen = 5; d.zone(q.x, q.z, 4, GOLD, 1); L.A.hinweis('His plans lie open – hit him', 1.6);
    }
    this.uhr = this.phase === 2 ? 4 : 5.5;
  }

  // --- the Echo
  _echo(dt, dran) {
    const L = this.L, d = L.d, k = d.spieler.k, g = this.g, S = d.gefecht.schlacht, E = this, o = this.ziel();
    if (this.sonne) {   // the hunting sun
      const s = this.sonne, p = this.kp ? this.kp.ziel(s.nr) : k, l0 = hyp(p.x - s.x, p.z - s.z) || 1, v = Math.min(l0, 4.6 * dt); s.x += (p.x - s.x) / l0 * v; s.z += (p.z - s.z) / l0 * v; const l = hyp(k.x - s.x, k.z - s.z); d.bild.feindSonne(s);
      if (l < 2.6 && k.y < 3 && (s.takt = (s.takt || 0) - dt) <= 0) { s.takt = 0.4; d.schade(5, s.x, s.z); } if ((s.uhr -= dt) <= 0) { this.sonne = null; d.bild.feindSonne(null); }
    }
    if (this.wurf) {   // your axe, out and back
      const w = this.wurf, zx = w.heim ? g.k.x : w.zx, zz = w.heim ? g.k.z : w.zz, l = hyp(zx - w.x, zz - w.z) || 1, v = Math.min(l, 19 * dt); w.x += (zx - w.x) / l * v; w.z += (zz - w.z) / l * v; d.bild.feindAxt(w);
      if (hyp(k.x - w.x, k.z - w.z) < 1.3 && k.y < 2 && !(w.pause > 0)) { w.pause = 0.8; d.schade(20, w.x, w.z); } w.pause = (w.pause || 0) - dt;
      if (l < 0.6) { if (w.heim) { this.wurf = null; d.bild.feindAxt(null); } else w.heim = true; }
    }
    if (this.sprint > 0) { this.sprint -= dt; const s = this.richtung; g.tempo = 15; d.raum.bewege(g.k, s.x * 15 * dt, s.z * 15 * dt, dt, d.gefecht.extra); if ((this.feuerWeg = (this.feuerWeg || 0) - dt) <= 0) { this.feuerWeg = 0.08; const f = S.feuerfeld(g.k.x, g.k.z, 1.1, 4, 0, true); L.P.wunder.feuer.push(f); } if (hyp(k.x - g.k.x, k.z - g.k.z) < 1.6 && !(this.stossUhr > 0)) { this.stossUhr = 1; d.schade(28, g.k.x, g.k.z); } if (this.sprint <= 0) g.gesteuert = false; }
    this.stossUhr = Math.max(0, (this.stossUhr || 0) - dt);
    if (!dran) return;
    const was = this.koennen[this.nr % this.koennen.length], l = hyp(o.x - g.k.x, o.z - g.k.z) || 1, dx = (o.x - g.k.x) / l, dz = (o.z - g.k.z) / l;
    L.A.hinweis(KOENNEN[was].ruf, 1.5); d.zone(g.k.x, g.k.z, 2.4, VIOLETT, 0.8); L.K.warnung(0);
    if (was === 'kugeln') for (let w = 0; w < 2 + E.phase; w++) this.spaeter(0.8 + w * 0.45, () => { if (g.leben <= 0) return; const a0 = Math.atan2(o.z - g.k.z, o.x - g.k.x); for (let i = -3; i <= 3; i++) S.schiesse({ x: g.k.x, y: g.k.y + 1.35, z: g.k.z, vx: Math.cos(a0 + i * 0.13) * 26, vy: (o.y + 1 - g.k.y - 1.35) / l * 26, vz: Math.sin(a0 + i * 0.13) * 26, schaden: 8 * S.staerke, art: 'bolzen', rest: 2.4, farbe: 1 }); });
    if (was === 'sonne') { this.sonne = { x: g.k.x, z: g.k.z, uhr: 7, nr: this.nr }; }
    if (was === 'tanks') for (let i = 0; i < 4 + 2 * E.phase; i++) { const w = i * 1.7; this.zone(o.x + Math.cos(w) * (i ? 4.5 : 0), o.z + Math.sin(w) * (i ? 4.5 : 0), 3.1, 1.3 + i * 0.18, 20, GOLD); }
    if (was === 'axt') this.spaeter(0.7, () => { if (g.leben > 0) this.wurf = { x: g.k.x, z: g.k.z, y: 1.2, zx: o.x + dx * 6, zz: o.z + dz * 6 }; });
    if (was === 'sturm') this.spaeter(0.8, () => { if (g.leben <= 0) return; const m = hyp(o.x - g.k.x, o.z - g.k.z) || 1; this.richtung = { x: (o.x - g.k.x) / m, z: (o.z - g.k.z) / m }; this.sprint = Math.min(1.4, (m + 5) / 15); g.gesteuert = true; });
    this.offen = 2.2;   // while it copies you it is open
    this.uhr = this.phase === 2 ? 4.2 : 5.2;
  }
  weg() { const d = this.L.d; for (const m of this.magnete) this.L._dingWeg(m.id); this.magnete = []; d.bild.baender([], this.g); d.bild.schrott(null, 0); d.bild.feindSonne(null); d.bild.feindAxt(null); d.kulisse.leeren(); }
}
