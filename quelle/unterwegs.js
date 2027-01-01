// Everything that drives in the big city and the player among it: cars (stadtverkehr.js), trains (hochbahn.js), traffic lights
// (ampelbild.js), riding along (mitfahrt.js). main.js calls vor() before the player's step, nach() after it; bild() once a picture.
import { Stadtverkehr } from './stadtverkehr.js';
import { Hochbahn } from './hochbahn.js';
import { Mitfahrt } from './mitfahrt.js';
import { Ampelbild } from './ampelbild.js';
import { Tauben, Raben } from './stadttauben.js';
import { Zugbeben } from './zugbeben.js';
import { Vierbeiner } from './stadt_vierbeiner.js';
import { Wachtiere } from './stadt_wachtiere.js';
import { Volk, ANTEIL } from './volk.js';
import { baueWege } from './volk_wege.js';
import { verkehrsnetz } from './stadtplan.js';
import { Insassen } from './insassen.js';
import { Nora } from './npc/nora.js';
import { HB } from './brooklynplan.js';

const DUNKEL = new Set(['abend', 'nacht', 'fest', 'stromlos', 'dunkel']);
export class Unterwegs {
  // W: the city (brooklyn.js), gefecht: its explosions scare the drivers, hinweis(text, seconds): the line in the middle of the screen
  constructor({ W, raum, scene, spieler, klang, gefecht = null, hinweis = () => {}, stufe = 'hoch', leute = null, eingabe = null, rede = () => {}, lage = () => ({}), ki = null, bus = null }) {
    Object.assign(this, { W, spieler, klang, hinweis, gefecht, lage }); this.tauben = new Tauben(scene, stufe); this.zugbeben = new Zugbeben(scene); this.raben = new Raben(scene, stufe); this.stoerer = []; this.volk = new Volk(scene, raum, leute, stufe, (frei) => baueWege(verkehrsnetz(), frei)); this.verkehr = new Stadtverkehr({ raum, park: W.ferne.park, stufe, klang }); this.bahn = new Hochbahn({ raum, scene, stufe, klang }); this.mitfahrt = new Mitfahrt(raum, spieler); this.insassen = new Insassen(scene, leute, this.volk.boden); this.vierbeiner = new Vierbeiner(scene, stufe, this.volk.boden, this.volk.frei, klang); this.wachtiere = new Wachtiere(scene, this.volk.boden, this.volk.frei, klang); this.verkehr.sag = (n, t) => rede(n, t); Object.assign(this, { eingabe, rede }); this.gewittert = new WeakSet();
    // the residents use the trains, the cars brake for them, some call the police
    const V = this.volk.leben; V.andere = () => this.verkehr.zuFuss; if (gefecht) gefecht.zivil = () => this.volk.leben; V.tueren = () => this.bahn.offeneTueren('STATION 9'); V.notruf = (v) => { if (this.ort && Math.hypot(v.x - this.ort.x, v.z - this.ort.z) < 18) rede('Neighbor', 'Police? There is fighting on our street!'); };
    V.opfer = (v) => bus?.sende('CIVILIAN_INJURED', { ziel: bus.kennung(v, 'bewohner'), ort: v, taeter: null, verletzte: 1 });   // gunfire or a blast, ours or theirs
    const sonst = this.verkehr.hindernis; this.verkehr.hindernis = (x, z, r) => sonst(x, z, r) || this.volk.leben.aufStrasse(x, z, r);
    // who saw it remembers it and is named as witness (World Event Bus); a resident who is hit is such an event
    bus?.hoere('*', (e) => e.witnesses.push(...this.volk.leben.erinnere(e)), 3);
    V.opfer = (v) => bus?.sende('CIVILIAN_INJURED', { ziel: bus.kennung(v, 'anw'), ort: v, verletzte: 1 });
    this.nora = new Nora({ volk: this.volk, rede, hinweis, lage, url: ki, speicher: globalThis.localStorage });
    this.ampeln = new Ampelbild(W.welt, W.welt.children.find((o) => o.name.startsWith('b_bau_')).material, this.verkehr); this.auge = { x: 0, y: 0, z: 0, dx: 0, dz: -1 }; this.halt = null; this.steig = null; this.schuss = 0; this.schussUhr = 0;
    if (gefecht) { const B = gefecht.bild, f = B.explosion; B.explosion = (x, y, z, g, ...r) => { this.melde('explosion', { x, y, z, stark: g || 1 }); return f.call(B, x, y, z, g, ...r); }; }
  }
  set stufe(n) { this.verkehr.stufe = this.bahn.stufe = this.tauben.stufe = this.raben.stufe = this.vierbeiner.stufe = this.volk.stufe = n; }
  // something frightening: art 'explosion' | 'kampf'
  melde(art, ort) { this.verkehr.melde(art, ort); this.tauben.schwarm.schreck(ort.x, ort.z); this.raben.schwarm.schreck(ort.x, ort.z); this.vierbeiner.schreck(ort.x, ort.z); this.wachtiere.schreck(ort.x, ort.z); this.volk.melde(art, ort); this.nora.melde(art, ort); }
  vor(dt, kamera, imMenue, zeit) {
    const s = this.spieler, k = imMenue || s.flug ? null : s.k, A = this.auge, e = kamera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; A.x = kamera.position.x; A.y = kamera.position.y; A.z = kamera.position.z; A.dx = -e[8] / l; A.dz = -e[10] / l;
    const auf = this.mitfahrt.auf;
    const K = this.klang; this.schussUhr -= dt; if (k && K.ctx && K.letzterSchuss && K.letzterSchuss !== this.schuss && this.schussUhr <= 0) { this.schuss = K.letzterSchuss; this.schussUhr = 1.2; this.melde('kampf', k); }
    const G = this.gefecht, L = this.stoerer; L.length = 0; if (G) for (const g of G.schlacht.gegner) if (g.leben > 0) L.push([g.k.x, g.k.z]);
    const E = this.eingabe; this.nora.schritt(dt, k, zeit, () => !!(E && !s.gesperrt && E.war('schau')), this.volk.sicht);
    this._ansprechen(k);
    // animals notice the Hollow before anybody else
    if (G) for (const g of G.schlacht.gegner) if (g.leben > 0 && g.a.hollow && !this.gewittert.has(g)) { this.gewittert.add(g); this.tauben.schwarm.schreck(g.k.x, g.k.z, 45); this.raben.schwarm.schreck(g.k.x, g.k.z, 45); this.vierbeiner.schreck(g.k.x, g.k.z, true); this.wachtiere.schreck(g.k.x, g.k.z, true); }
    this.volk.leben.autos = this.verkehr.liste; this.ort = k; this.volk.leben.zeit = zeit; this.volk.leben.regen = this.lage().wetter === 'regen'; this.volk.leben.nacht(ANTEIL[zeit] ?? 1);
    const H = k && { x: k.x, z: k.z, vx: s.vx, vz: s.vz }; this.tauben.schritt(dt, H, L); this.raben.schritt(dt, H, L);
    for (const [x, z] of L) this.nora.melde('gegner', { x, z });
    if (G) for (const g of G.schlacht.gegner) if (g.leben > 0 && !g.ruht && !g.friedlich) this.volk.leben.melde('gegner', g.k);   // a patrol at peace frightens nobody
    this.volk.schritt(dt, k, A); const R = { x: e[0] / (Math.hypot(e[0], e[2]) || 1), z: e[2] / (Math.hypot(e[0], e[2]) || 1) }; this.vierbeiner.schritt(dt, this.volk.leben.v, k, R); this.wachtiere.schritt(dt, k, R);
    this.verkehr.nacht = DUNKEL.has(zeit); this.verkehr.leben = this.volk.leben; this.verkehr.schritt(dt, k, A); this.insassen.schritt(dt, this.verkehr); this.bahn.hoere(A, k, auf); this.bahn.schritt(dt, k); this.zugbeben.schritt(dt, { bahn: this.bahn, auge: A, k, mit: auf?.art === 'bahn', spieler: this.spieler, tauben: this.tauben.schwarm, stufe: this.bahn.stufe }); if (k) { this.mitfahrt.vor(); this._ansage(k, dt); } else this.mitfahrt.auf = null;
  }
  _ansprechen(k) {
    const e = this.eingabe; if (!e || !k || this.spieler.gesperrt) return; const v = this.volk.leben.ansprechbar(k);
    if (v !== this.vor_ihm) { this.vor_ihm = v; if (v && v.angst <= 0) this.hinweis('F · talk', 1.8); }
    if (v && e.war('schau')) this.rede(...this.volk.leben.sprich(v, k, (this.volk.trauen.station || 0) >= 0.5));
  }
  nach() { this.mitfahrt.nach(); }
  bild(dt) { this.ampeln.schritt(dt); }
  // next stop in the train, next train on the platform
  _ansage(k, dt) {
    const z = this.bahn.fahrt(); this.uhr = (this.uhr || 0) - dt; if (z) { const h = z.halt && z.zustand === 'fahrt' ? z.halt : null; if (h && h !== this.halt) { this.halt = h; this.hinweis(`Line A · next stop ${h.name}`, 3); } return; } this.halt = null; if (this.uhr > 0) return; this.uhr = 1;
    let da = null; if (k.y > HB.geh - 0.3 && k.y < HB.geh + 1.2) for (const h of this.bahn.orte) if (Math.hypot(h.x - k.x, h.z - k.z) < h.l + 3) da = h; if (da === this.steig) return; this.steig = da; if (da && this.bahn.durch) { this.hinweis(`${da.name} · Line A is not stopping here`, 3); return; } const t = da ? this.bahn.wartet(da.name) : Infinity; if (t < 400) this.hinweis(t < 1 ? `${da.name} · Line A is here` : `${da.name} · next train in ${Math.max(5, Math.round(t / 5) * 5)} s`, 3);
  }
}
