// Everything that drives in the big city and the player among it: cars (stadtverkehr.js), trains (hochbahn.js), traffic lights
// (ampelbild.js), riding along (mitfahrt.js). main.js calls vor() before the player's step, nach() after it; bild() once a picture.
import { Stadtverkehr } from './stadtverkehr.js';
import { Hochbahn } from './hochbahn.js';
import { Mitfahrt } from './mitfahrt.js';
import { Ampelbild } from './ampelbild.js';
import { Tauben } from './stadttauben.js';
import { Volk } from './volk.js';
import { Fahren } from './fahren.js';
import { HB } from './brooklynplan.js';

const DUNKEL = new Set(['abend', 'nacht', 'fest', 'stromlos', 'dunkel']);
export class Unterwegs {
  // W: the city (brooklyn.js), gefecht: its explosions scare the drivers, hinweis(text, seconds): the line in the middle of the screen
  constructor({ W, raum, scene, spieler, klang, gefecht = null, hinweis = () => {}, stufe = 'hoch', leute = null, eingabe = null, gestohlen, rede = () => {} }) {
    Object.assign(this, { W, spieler, klang, hinweis, gefecht }); this.tauben = new Tauben(scene, stufe); this.stoerer = []; this.volk = new Volk(scene, raum, leute, stufe); this.verkehr = new Stadtverkehr({ raum, park: W.ferne.park, stufe, klang }); this.bahn = new Hochbahn({ raum, scene, stufe, klang }); this.mitfahrt = new Mitfahrt(raum, spieler); Object.assign(this, { eingabe, rede }); this.gewittert = new WeakSet();
    this.fahren = eingabe && new Fahren({ raum, spieler, eingabe, klang, liste: W.ferne.park.liste, hinweis, gestohlen });
    if (this.fahren) this.verkehr.hindernis = (x, z, r) => this.fahren.belegt(x, z, r);
    this.ampeln = new Ampelbild(W.welt, W.welt.children.find((o) => o.name.startsWith('b_bau_')).material, this.verkehr); this.auge = { x: 0, y: 0, z: 0, dx: 0, dz: -1 }; this.halt = null; this.steig = null; this.schuss = 0; this.schussUhr = 0;
    if (gefecht) { const B = gefecht.bild, f = B.explosion; B.explosion = (x, y, z, g, ...r) => { this.melde('explosion', { x, y, z, stark: g || 1 }); return f.call(B, x, y, z, g, ...r); }; }
  }
  set stufe(n) { this.verkehr.stufe = this.bahn.stufe = this.tauben.stufe = this.volk.stufe = n; }
  // something frightening: art 'explosion' | 'kampf'
  melde(art, ort) { this.verkehr.melde(art, ort); this.tauben.schwarm.schreck(ort.x, ort.z); this.volk.melde(art, ort); }
  vor(dt, kamera, imMenue, zeit) {
    const s = this.spieler, k = imMenue || s.flug ? null : s.k, A = this.auge, e = kamera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; A.x = kamera.position.x; A.y = kamera.position.y; A.z = kamera.position.z; A.dx = -e[8] / l; A.dz = -e[10] / l;
    const auf = this.mitfahrt.auf;
    const K = this.klang; this.schussUhr -= dt; if (k && K.ctx && K.letzterSchuss && K.letzterSchuss !== this.schuss && this.schussUhr <= 0) { this.schuss = K.letzterSchuss; this.schussUhr = 1.2; this.melde('kampf', k); }
    const G = this.gefecht, L = this.stoerer; L.length = 0; if (G) for (const g of G.schlacht.gegner) if (g.leben > 0) L.push([g.k.x, g.k.z]);
    if (this.fahren) this.fahren.vor(dt, k);
    this._ansprechen(k);
    // animals notice the Hollow before anybody else
    if (G) for (const g of G.schlacht.gegner) if (g.leben > 0 && g.a.hollow && !this.gewittert.has(g)) { this.gewittert.add(g); this.tauben.schwarm.schreck(g.k.x, g.k.z, 45); }
    this.volk.leben.nacht(DUNKEL.has(zeit));
    this.tauben.schritt(dt, k && { x: k.x, z: k.z, vx: s.vx, vz: s.vz }, L);
    for (const [x, z] of L) this.volk.leben.melde('gegner', { x, z });
    this.volk.schritt(dt, k);
    this.verkehr.nacht = DUNKEL.has(zeit); this.verkehr.schritt(dt, k, A); this.bahn.hoere(A, k, auf); this.bahn.schritt(dt, k); if (k) { this.mitfahrt.vor(); this._ansage(k, dt); } else this.mitfahrt.auf = null;
  }
  _ansprechen(k) {
    const e = this.eingabe; if (!e || !k || this.spieler.gesperrt) return; const v = this.volk.leben.ansprechbar(k);
    if (v !== this.vor_ihm) { this.vor_ihm = v; if (v && v.angst <= 0) this.hinweis('F · talk', 1.8); }
    if (v && e.war('schau')) this.rede(...this.volk.leben.sprich(v, k, (this.volk.trauen.station || 0) >= 0.5));
  }
  nach() { this.mitfahrt.nach(); if (this.fahren) this.fahren.nach(); }
  // behind the wheel the camera follows the car; true then
  kamera(kamera, dt) { return !!this.fahren && this.fahren.kamera(kamera, dt); }
  bild(dt) { this.ampeln.schritt(dt); }
  // next stop in the train, next train on the platform
  _ansage(k, dt) {
    const z = this.bahn.fahrt(); this.uhr = (this.uhr || 0) - dt; if (z) { const h = z.halt && z.zustand === 'fahrt' ? z.halt : null; if (h && h !== this.halt) { this.halt = h; this.hinweis(`Line A · next stop ${h.name}`, 3); } return; } this.halt = null; if (this.uhr > 0) return; this.uhr = 1;
    let da = null; if (k.y > HB.geh - 0.3 && k.y < HB.geh + 1.2) for (const h of this.bahn.orte) if (Math.hypot(h.x - k.x, h.z - k.z) < h.l + 3) da = h; if (da === this.steig) return; this.steig = da; const t = da ? this.bahn.wartet(da.name) : Infinity; if (t < 400) this.hinweis(t < 1 ? `${da.name} · Line A is here` : `${da.name} · next train in ${Math.max(5, Math.round(t / 5) * 5)} s`, 3);
  }
  // put the player on the platform and let the next train come soon (call it while the picture is black); false: no trains now
  einsteigen(name) {
    const B = this.bahn, g = B.gleise.find((q) => q.halte.some((h) => h.name === name)); if (!B.dienst || !g) return false; const s = g.halte.find((h) => h.name === name).s, a = g.punkt(s, { x: 0, z: 0 }), b = g.punkt(s + 1, { x: 0, z: 0 }), dx = b.x - a.x, dz = b.z - a.z, K = B.klang;
    B.klang = null; B.hoere(null); B.vorspulen(name, g.seite, 9); B.klang = K; this.spieler.setzeOrt(a.x - dz * 3.5, a.z + dx * 3.5, Math.atan2(-dx * 0.5 - dz, -dz * 0.5 + dx), HB.geh + 1); this.mitfahrt.auf = null; this.steig = B.ort(name); this.hinweis(`${name} · Line A is coming`, 3); return true;
  }
}
