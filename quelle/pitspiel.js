// THE PIT in the free city: the hall under Bishop's corner, the ring, the crowd, the lamps, and the fight itself. It hangs in
// the underworld (unterweltspiel.js, Bishop's page). Rules in pit.js. The hall only exists while the player is down there.
import * as THREE from 'three';
import { Kampf, RAENGE, DUOS, TURNIERE, PARTNER, ZAEHLEN } from './pit.js';
import { KONTAKT } from './unterwelt.js';

// the middle of the ring [x, z], its floor, half the ring and half the hall; clear of the streets above
export const MITTE = [-104, -61], BODEN = -30, RING = 6, HALLE = 9, HOCH = 6;
const [X, Z] = MITTE, c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '', aus = false) => `<button data-o="u-tu" data-w="pit:${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;
const EINGANG = [X, Z + RING - 0.8];   // where one stands when one comes down; [F] here leaves

function bild(b, h, male) { const cv = document.createElement('canvas'); cv.width = b; cv.height = h; male(cv.getContext('2d'), b, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// painted surfaces that carry some of their own light: the sun does not reach down here
const flaeche = (t, glut = 0.35) => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glut, roughness: 0.95 });
const ziegel = () => { const t = bild(256, 256, (x, w, h) => { x.fillStyle = '#2a1d25'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { x.fillStyle = ['#7a3b35', '#6a3038', '#85483a', '#5c2d3a'][(i * 7 + j * 5 + 40) % 4]; x.fillRect(i * 34 + (j % 2) * 17 + 2, j * 16 + 2, 30, 12); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2); return t; };
const beton = () => bild(512, 512, (x, w) => { x.fillStyle = '#6d6570'; x.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { x.fillStyle = i % 2 ? '#78707a33' : '#3f374433'; x.fillRect((i * 97) % w, (i * 57 + i * i) % w, 3 + (i % 9), 2 + (i % 5)); } x.strokeStyle = '#d9a441'; x.lineWidth = 9; x.beginPath(); x.arc(w / 2, w / 2, w * 0.3, 0, 7); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(w / 2, w / 2, w * 0.06, 0, 7); x.stroke(); });
const schild = () => bild(512, 128, (x, w, h) => { x.fillStyle = '#1c1620'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb14a'; x.font = 'italic 900 84px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE PIT', w / 2, h / 2 + 4); });

export class Pitspiel {
  // o: the open world (offenspiel.js), u: the underworld (unterweltspiel.js)
  constructor(o, u) { this.o = o; this.u = u; this.kampf = null; this.feinde = []; this.kaesten = []; this.t = 0; this.jubel = 0; }
  get drin() { return !!this.kampf; }
  get siege() { return Math.min(RAENGE.length, this.u.nr.pit); }

  // ---------- Bishop's page ----------
  angebot() {
    if (!this.o.w.offen) return '<p>“Not while the city is like this. Come back when it is yours again.”</p>';   // no weapons before that
    if (this.o.alarm.stufe) return '<p>“Not with AEGIS on your heels. Lose them, then come down.”</p>';
    if (this.u.lauf || this.o.second?.lauf || this.o.raubzug?.beschaeftigt) return '<p>Finish what you are doing first.</p>';
    const r = RAENGE[this.siege];
    const titel = r ? knopf('rang', `${r.titel}: ${r.champion} · ${c(r.preis)}`, r.geschichte) : '<p>“You beat them all. The ring is still open for the waves.”</p>';
    return titel + this._duoKnopf() + this._cupKnopf() + knopf('wellen', 'Survival waves', this.siege ? `Every wave adds to the pot. Walk out between two waves or lose it all.${this.u.nr.wellen ? ` Best: ${this.u.nr.wellen}` : ''}` : 'Opens after your first title fight', !this.siege);
  }
  _duoKnopf() {
    const q = DUOS[this.u.nr.duo];
    if (!q) return '';
    return knopf('duo', `Two on two: ${q.titel} · ${c(q.preis)}`, this.siege ? `${PARTNER.name} fights at your side.` : 'Opens after your first title fight', !this.siege);
  }
  _cupOffen(q) { return this.siege >= q.titelNoetig && this.u.nr.duo >= q.duoNoetig; }
  _cupKnopf() {
    const q = TURNIERE[this.u.nr.turnier];
    if (!q) return '';
    const noetig = `Opens after ${q.titelNoetig} title fights${q.duoNoetig ? ' and one fight two on two' : ''}`;
    return knopf('turnier', `${q.titel} · ${c(q.preis)}`, this._cupOffen(q) ? `${q.runden.length} rounds in a row${q.duo ? `, with ${PARTNER.name}` : ''}. Fall once and you are out.` : noetig, !this._cupOffen(q));
  }
  // the fight behind a button, or null if it is not open
  _kampf(w) {
    if (w === 'rang') return RAENGE[this.siege] ? new Kampf(this.siege) : null;
    if (w === 'wellen') return this.siege ? new Kampf() : null;
    const q = w === 'duo' ? this.siege && DUOS[this.u.nr.duo] : w === 'turnier' && TURNIERE[this.u.nr.turnier];
    return q && (w === 'duo' || this._cupOffen(q)) ? new Kampf(null, q) : null;
  }
  tu(w) {
    const K = !this.drin && this._kampf(w); if (!K) return;
    const o = this.o; o.schliesse(); o._blende(() => this._hinunter(K));
  }

  _hinunter(K) {
    const o = this.o, d = o.d; if (d.lauf.tot || d.lauf.art !== 'offen') return;
    o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu();
    this.kampf = K; this._raum(); if (K.duo) this._partnerHer();
    d.spieler.setzeOrt(...EINGANG, 0, BODEN + 0.1); d.held.heile(999, true); d.klang.donner(false);
    this._ansage();
  }
  _ansage() {
    const d = this.o.d, K = this.kampf, r = RAENGE[K.rang], q = K.karte;
    d.anzeige.rede('Bishop', r ? `${r.titel} fight. In the other corner: ${r.champion}!` : !q ? 'Waves. I count, you stand. Go.' : q.duo ? `${q.titel}. Two in each corner, and one of yours is ${PARTNER.name}.` : `${q.titel}. ${q.runden.length} rounds, no going up in between.`, ZAEHLEN + 1);
  }

  // ---------- the partner (two against two) ----------
  _partnerHer() {
    const B = this.o.bild, p = B.roboter(X - 2.5, Z + 2, Math.PI / 2, 'pit'); p.hoch = BODEN;
    this.partner = { d: p, leben: PARTNER.leben, feuer: 1, ziel: 0, spur: null };
    // what the machines aim at instead of the player; falsch: their hits on it never reach the player
    this.scheinziel = { x: X - 2.5, y: BODEN, z: Z + 2, h: 1.9, r: 0.45, vx: 0, vz: 0, boden: true, falsch: true };
  }
  _partnerWeg() {
    for (const g of this.feinde) if (g.lockt === this.scheinziel) g.lockt = null;
    const s = this.partner?.spur; if (s) { this.o.bild.g.remove(s); s.geometry.dispose(); s.material.dispose(); }
    if (this.partner) this.o.bild.weg(this.partner.d);
    this.partner = null;
  }
  _partnerSchritt(dt) {
    const P = this.partner; if (!P || P.leben <= 0) return;
    const d = this.o.d, p = P.d.o.position, S = this.scheinziel, G = this.feinde.filter((g) => g.leben > 0 && d.gefecht.schlacht.gegner.includes(g));
    if (P.spur && (P.spurZeit -= dt) <= 0) P.spur.visible = false;
    S.x = p.x; S.z = p.z;
    // the second machine goes for the partner, the first stays on the player
    const dran = this.kampf.phase === 'kampf' && G.length > 1 ? G[1] : null;
    for (const g of G) { if (g === dran) g.lockt ||= S; else if (g.lockt === S) g.lockt = null; }
    if (dran?.lockt === S && (P.leben -= PARTNER.druck * dt) <= 0) {
      dran.lockt = null; P.d.ziel = null; P.d.blick = null; P.d.lauf = null; P.d.o.rotation.z = Math.PI / 2; p.y = BODEN + 0.35; if (P.spur) P.spur.visible = false;
      d.klang.blech(2, true); d.anzeige.hinweis(`${PARTNER.name} is down. Finish it alone`, 3); return;
    }
    const g = G[G.length - 1];
    P.d.blick = g ? [g.k.x, g.k.z] : null; P.d.g.az = g ? 'zielen' : 'marsch'; if (!g) return;
    P.d.g.fix = { x: g.k.x, y: g.k.y + g.a.h * 0.6, z: g.k.z };
    if ((P.ziel -= dt) <= 0) {   // a new spot: off to one side of its opponent, inside the ring
      P.ziel = 2.5; const a = Math.atan2(p.x - g.k.x, p.z - g.k.z) + (Math.random() - 0.5) * 1.6, innen = (v, m) => Math.max(m - RING + 1, Math.min(m + RING - 1, v));
      P.d.ziel = [innen(g.k.x + Math.sin(a) * 3.5, X), innen(g.k.z + Math.cos(a) * 3.5, Z)];
    }
    if (this.kampf.phase !== 'kampf' || (P.feuer -= dt) > 0) return;
    P.feuer = PARTNER.takt;
    const von = [p.x, BODEN + 1.45, p.z], nach = [g.k.x, g.k.y + g.a.h * 0.6, g.k.z];
    if (!P.spur) { P.spur = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: new THREE.Color(0.8, 2.2, 3) })); P.spur.frustumCulled = false; this.o.bild.g.add(P.spur); }
    const a = P.spur.geometry.attributes.position; a.array.set([...von, ...nach]); a.needsUpdate = true; P.spur.visible = true; P.spurZeit = 0.09;
    d.klang.roboSchuss(3); d.funken(...nach);
    d.gefecht.schlacht.treffe(g, PARTNER.schaden, false, false, 0);
  }

  // ---------- sound: the crowd, the bell, the count ----------
  _menge(an) { this.o.d.klang._dauer('pitMenge', 380 + this.jubel * 500, 0.7, 0.07 + this.jubel * 0.2, an, 'bandpass', 0.25); }
  _glocke(schlaege) { const k = this.o.d.klang; if (k.ctx) for (let i = 0; i < schlaege; i++) k._metall([880, 1320, 2230], 1.4, 0.16, { bei: i * 0.28 }); }

  // ---------- the hall ----------
  _raum() {
    const raum = this.o.d.raum, B = this.o.bild, kasten = (x0, x1, z0, z1, y0 = BODEN, y1 = BODEN + HOCH) => { const b = { x0, x1, z0, z1, y0, y1, art: 'beton' }; raum.dazu(b); this.kaesten.push(b); };
    this.grube = { x0: X - HALLE, x1: X + HALLE, z0: Z - HALLE, z1: Z + HALLE, tief: -BODEN }; raum.gruben.push(this.grube);
    // the railing keeps everybody in the ring; the ceiling reaches up to the ground above
    const R = RING, D = 0.4;
    kasten(X - R - D, X - R, Z - R, Z + R); kasten(X + R, X + R + D, Z - R, Z + R); kasten(X - R, X + R, Z - R - D, Z - R); kasten(X - R, X + R, Z + R, Z + R + D);
    kasten(X - HALLE, X + HALLE, Z - HALLE, Z + HALLE, BODEN + HOCH, -0.05);

    const g = new THREE.Group(), netz = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.receiveShadow = true; g.add(q); return q; };
    const wand = flaeche(ziegel(), 0.16), stahl = new THREE.MeshStandardMaterial({ color: '#3d4654', roughness: 0.5, metalness: 0.4, emissive: '#141a24' }), birne = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, 0.9) });
    netz(new THREE.PlaneGeometry(HALLE * 2, HALLE * 2), flaeche(beton(), 0.18), X, BODEN + 0.01, Z).rotation.x = -Math.PI / 2;
    netz(new THREE.PlaneGeometry(HALLE * 2, HALLE * 2), flaeche(ziegel(), 0.02), X, BODEN + HOCH, Z).rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, s = Math.sin(a), co = Math.cos(a);
      netz(new THREE.PlaneGeometry(HALLE * 2, HOCH), wand, X - s * HALLE, BODEN + HOCH / 2, Z - co * HALLE).rotation.y = a;
      // two rails and the posts of one side
      for (const y of [0.6, 1.15]) netz(new THREE.BoxGeometry(R * 2 + 0.1, 0.08, 0.08), stahl, X - s * R, BODEN + y, Z - co * R).rotation.y = a;
      for (let p = -R; p <= R; p += 2) netz(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), stahl, X - s * R + co * p, BODEN + 0.6, Z - co * R - s * p);
      // an old work lamp in every corner
      const lx = X + (i < 2 ? 1 : -1) * (HALLE - 1), lz = Z + (i % 3 ? 1 : -1) * (HALLE - 1);
      netz(new THREE.CylinderGeometry(0.05, 0.09, 3.4, 8), stahl, lx, BODEN + 1.7, lz);
      netz(new THREE.BoxGeometry(0.55, 0.38, 0.3), birne, lx, BODEN + 3.5, lz).rotation.y = Math.atan2(X - lx, Z - lz);
      const licht = new THREE.PointLight('#ffc27a', 38, 17, 1.6); licht.position.set(lx + (X - lx) * 0.12, BODEN + 3.5, lz + (Z - lz) * 0.12); g.add(licht);
    }
    netz(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: schild() }), X, BODEN + 4, Z - HALLE + 0.05);
    this.deko = B._dazu(g, null, 'pit');
    this.deko.eigen = true;
    // the crowd behind the railing
    this.menge = [];
    for (let i = 0; i < 22; i++) {
      const seite = i % 4, p = -5.4 + (i >> 2) * 2.1 + (seite % 2) * 0.7, a = seite * Math.PI / 2, s = Math.sin(a), co = Math.cos(a), w = RING + 1.3 + (i % 3) * 0.45;
      if (seite === 0 && Math.abs(p) > HALLE) continue;
      const m = B.mensch(X - s * w + co * p, Z - co * w - s * p, i, { gruppe: 'pit', gier: a });
      m.fig.position.y = BODEN; this.menge.push(m.fig);
    }
  }
  _raumWeg() {
    const raum = this.o.d.raum;
    this._partnerWeg(); this.jubel = 0; this._menge(false);
    for (const b of this.kaesten) raum.raus(b);
    this.kaesten = [];
    const i = raum.gruben.indexOf(this.grube); if (i >= 0) raum.gruben.splice(i, 1);
    this.o.bild.raeume('pit'); this.menge = []; this.deko = null;
  }

  // ---------- the fight ----------
  _auf() {
    const d = this.o.d, K = this.kampf, L = K.aufstellung();
    L.forEach(([art, f], i) => {
      const x = X + (L.length > 1 ? (i - (L.length - 1) / 2) * 2.2 : 0), g = d.gefecht.setze(art, x, Z - RING + 1.5, { y: BODEN + 0.1 });
      g.leben = Math.round(g.leben * f); g.gereizt = true; g.boden0 = BODEN; this.feinde.push(g);   // boden0: the hound counts as a flyer (aegis.js) and would hover at street level
    });
    d.klang.warnung(3);
    const r = RAENGE[K.rang], q = K.karte; this._glocke(1);
    d.anzeige.hinweis(r ? r.champion : !q ? `Wave ${K.welle}` : q.runden.length > 1 ? `Round ${K.runde + 1} of ${q.runden.length}` : q.titel, 2.5);
  }
  _lebend() { const L = this.o.d.gefecht.schlacht.gegner; return this.feinde.filter((g) => g.leben > 0 && L.includes(g)).length; }
  _jubel(stark) {
    this.jubel = Math.max(this.jubel, stark);
    const k = this.o.d.klang; if (!k.ctx) return;
    // a roar of several voices, each a little late and rising
    for (const [f, bei] of [[620, 0], [900, 0.06], [1500, 0.14]]) k._stoss(0.7 + stark * 0.8, f, (0.08 + stark * 0.12), 'bandpass', 1.4, { bei, an: 0.12, bis: f * 1.35 });
  }
  _lohn(ziel, lohn) { const d = this.o.d; d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `pit_${ziel}`, ort: d.spieler.k, daten: { lohn, lohnNach: 1, ruf: { unterwelt: 4 } } }); d.klang.geschafft(); }

  // back up to Bishop → true if one was down there
  halt() {
    if (!this.drin) return false;
    const d = this.o.d;
    this.feinde.forEach((g) => d.entferneGegner(g)); this.feinde = []; this.kampf = null; this._raumWeg();
    const [x, z] = KONTAKT.bishop.ort; d.spieler.setzeOrt(x - 1.2, z, undefined, this.o.boden(x - 1.2, z) + 0.3); d.held.heile(999, true); this.o.alarm.neu();
    return true;
  }

  // the [F] prompt down there, or null
  nah(k) {
    if (!this.drin || this.kampf.phase === 'sieg' || Math.hypot(k.x - EINGANG[0], k.z - EINGANG[1]) > 2) return null;
    const topf = this.kampf.topf;
    return { text: topf ? `Take ${c(topf)} and leave` : 'Give up and leave', tu: () => this.o._blende(() => this._heim()) };
  }
  _heim() {
    const K = this.kampf; if (!K) return;
    const topf = K.topf; this.halt();
    if (topf) { this._lohn(`wellen_${++this.u.nr.fahrt}`, topf); this.u.sichere(); this.o.sichere(); }
  }

  schritt(dt) {
    if (!this.drin) return;
    const o = this.o, d = o.d, K = this.kampf, k = d.spieler.k;
    // carried off from outside (map, phone)
    if (k.y > BODEN + HOCH + 1 || Math.abs(k.x - X) > HALLE || Math.abs(k.z - Z) > HALLE) {
      this.feinde.forEach((g) => d.entferneGegner(g)); this.feinde = []; this.kampf = null; this._raumWeg(); return;
    }
    o.ein.pause = Math.max(o.ein.pause, 40); this.t += dt;
    const lebend = this._lebend();
    if (lebend < this.vorher) this._jubel(this.vorher - lebend > 1 ? 1 : 0.6);
    this.vorher = lebend;
    for (const g of this.feinde) g.gereizt = true;
    this._partnerSchritt(dt); this._menge(true);
    const was = K.schritt(dt, lebend);
    // the count before a round
    const zahl = K.phase === 'zaehlen' && K.t <= 3 ? Math.ceil(K.t) : 0;
    if (zahl && zahl !== this.zahl && d.klang.ctx) d.klang._ton('square', 520, 500, 0.09, 0.07);
    this.zahl = zahl;
    if (was === 'los') { this.feinde = []; this._auf(); this.vorher = this._lebend(); }
    else if (was === 'welle') {
      this._jubel(1); this.u.nr.wellen = Math.max(this.u.nr.wellen, K.welle - 1); this.u.sichere(); d.held.heile(40);
      d.anzeige.hinweis(`Wave ${K.welle - 1} down. Pot ${c(K.topf)}. Leave at the gate or stay`, 5);
    } else if (was === 'runde') {
      this._jubel(1); this._glocke(2); d.held.heile(40); if (K.duo) { this._partnerWeg(); this._partnerHer(); }
      d.anzeige.hinweis(`Round ${K.runde} to you`, 3);
    } else if (was === 'sieg') {
      const r = RAENGE[K.rang], q = K.karte; this._jubel(1); this._glocke(3); this.u.vertraue('bishop', 2);
      if (r) { this.u.nr.pit = K.rang + 1; d.anzeige.rede('Bishop', RAENGE[K.rang + 1] ? `${r.champion} is down. ${c(r.preis)}, and you move up.` : `${r.champion} is down. Nobody has ever done that.`, 4); }
      else { if (DUOS.includes(q)) this.u.nr.duo++; else this.u.nr.turnier++; d.anzeige.rede('Bishop', `${q.titel}: yours. ${c(q.preis)}.`, 4); }
      this.u.sichere(); this._lohn((r || q).id, (r || q).preis); o.sichere();
    } else if (was === 'raus') o._blende(() => this.halt());
    // the crowd: sways, and jumps at a knockout
    this.jubel = Math.max(0, this.jubel - dt * 0.5);
    this.menge.forEach((f, i) => { f.position.y = BODEN + Math.abs(Math.sin(this.t * 7 + i * 1.7)) * 0.35 * this.jubel; f.rotation.z = Math.sin(this.t * 1.3 + i) * 0.03; });
  }
}
