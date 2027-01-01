// THE PIT in the free city: the hall under Bishop's corner, the ring, the crowd, the lamps, and the fight itself. It hangs in
// the underworld (unterweltspiel.js, Bishop's page). Rules in pit.js. The hall only exists while the player is down there.
import * as THREE from 'three';
import { Kampf, RAENGE, ZAEHLEN } from './pit.js';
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
    return titel + knopf('wellen', 'Survival waves', this.siege ? `Every wave adds to the pot. Walk out between two waves or lose it all.${this.u.nr.wellen ? ` Best: ${this.u.nr.wellen}` : ''}` : 'Opens after your first title fight', !this.siege);
  }
  tu(w) {
    if (!['rang', 'wellen'].includes(w) || this.drin || (w === 'rang' ? !RAENGE[this.siege] : !this.siege)) return;
    const o = this.o; o.schliesse(); o._blende(() => this._hinunter(w === 'rang' ? this.siege : null));
  }

  _hinunter(rang) {
    const o = this.o, d = o.d; if (d.lauf.tot || d.lauf.art !== 'offen') return;
    o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu();
    this.kampf = new Kampf(rang); this._raum();
    d.spieler.setzeOrt(...EINGANG, 0, BODEN + 0.1); d.held.heile(999, true); d.klang.donner(false);
    this._ansage();
  }
  _ansage() {
    const d = this.o.d, r = RAENGE[this.kampf.rang];
    d.anzeige.rede('Bishop', r ? `${r.titel} fight. In the other corner: ${r.champion}!` : 'Waves. I count, you stand. Go.', ZAEHLEN + 1);
  }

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
    const r = RAENGE[K.rang]; d.anzeige.hinweis(r ? r.champion : `Wave ${K.welle}`, 2.5);
  }
  _lebend() { const L = this.o.d.gefecht.schlacht.gegner; return this.feinde.filter((g) => g.leben > 0 && L.includes(g)).length; }
  _jubel(stark) { this.jubel = Math.max(this.jubel, stark); const k = this.o.d.klang; if (k.ctx) k._stoss(0.5 + stark * 0.5, 900, 0.1 + stark * 0.12, 'bandpass', 0.6); }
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
    const was = K.schritt(dt, lebend);
    if (was === 'los') { this.feinde = []; this._auf(); this.vorher = this._lebend(); }
    else if (was === 'welle') {
      this._jubel(1); this.u.nr.wellen = Math.max(this.u.nr.wellen, K.welle - 1); this.u.sichere(); d.held.heile(40);
      d.anzeige.hinweis(`Wave ${K.welle - 1} down. Pot ${c(K.topf)}. Leave at the gate or stay`, 5);
    } else if (was === 'sieg') {
      const r = RAENGE[K.rang]; this._jubel(1); this.u.nr.pit = K.rang + 1; this.u.vertraue('bishop', 2); this.u.sichere();
      d.anzeige.rede('Bishop', RAENGE[K.rang + 1] ? `${r.champion} is down. ${c(r.preis)}, and you move up.` : `${r.champion} is down. Nobody has ever done that.`, 4);
      this._lohn(r.id, r.preis); o.sichere();
    } else if (was === 'raus') o._blende(() => this.halt());
    // the crowd: sways, and jumps at a knockout
    this.jubel = Math.max(0, this.jubel - dt * 0.5);
    this.menge.forEach((f, i) => { f.position.y = BODEN + Math.abs(Math.sin(this.t * 7 + i * 1.7)) * 0.35 * this.jubel; f.rotation.z = Math.sin(this.t * 1.3 + i) * 0.03; });
  }
}
