// The street events in the game: the figures and things, the sign close by, the hold-[F] handle, the running thief. Only in the
// free city with nothing else going on. Rules in strasse.js.
import * as THREE from 'three';
import { Strasse, ARTEN } from './strasse.js';
import { einTier } from './stadt_vierbeiner.js';
import { zahle, WARE } from './geld.js';
import { KONTAKTE } from './unterwelt.js';

const SICHT = 45, FANGEN = 1.7, LOS = 14, TEMPO = 5.4;
const FOLGT = 5.5, ABSTAND = 1.5, VERLIERT = 18;   // a dog or child behind the player: speed, gap, farther than this it waits
export const GEBOT = ['anhaenger', 'walkman', 'lack', 'dose'], PAKET = ['bolt', 'fizz', 'donut'], PAKETPREIS = 14, MUENZE = 3;

export class Strassenspiel extends Strasse {
  static ORTE = ARTEN;   // for the tools that set one up in the browser
  // o: the open world (offenspiel.js)
  constructor(o) {
    super(); this.o = o; this.stand = null;
    // for trying one out on the own machine only (?ereignis=hund), never on the website
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG) { const a = new URLSearchParams(location.search).get('ereignis'); if (a) { this.nur = a; this.pause = 1; } }
  }
  schritt(dt, ort) {
    const o = this.o, was = super.schritt(dt, ort, o.w.offen && !o.alarm.stufe && !o.rennen && !o.ein.jetzt && !o.dash.lauf && !o.second?.lauf), q = this.jetzt;
    if (was === 'weg') this._raeume();
    if (!q) return;
    // a mission or a change of hero clears figures and handles: set them up again
    if (!this.stand || !o.bild.dinge.includes(this.stand)) this._baue(q);
    if (q.art === 'dieb') this._dieb(dt, q, ort);
    else if (q.gefunden && (q.art === 'hund' || q.art === 'kind')) this._folgt(dt, q, ort);
    else if (q.art === 'roboter') this._roboter(q, ort);
  }
  schilder(ort) {
    const q = this.jetzt; if (!q || !this.stand) return;
    // the sign stands where there is something to do: at the thing or figure, later at whoever waits for it
    const p = this.g?.leben > 0 ? this.g.k : q.art === 'dieb' ? this.stand.fig.position : null;
    const [x, z] = p ? [p.x, p.z] : q.art === 'brieftasche' && q.gefunden ? q.besitzer : q.art === 'kind' && q.gefragt && !q.gefunden ? q.wo : q.art === 'hund' && !q.gefunden ? q.wo : q.ort, l = Math.hypot(ort[0] - x, ort[1] - z);
    if (l > 4 && l < SICHT) this.o.bild.schild('strasse', 'unbekannt', null, Math.round(x * 2) / 2, Math.round(z * 2) / 2, 2.6);
  }
  _baue(q) {
    const B = this.o.bild, [x, z] = q.ort;
    this._raeume();
    if (q.art === 'brieftasche') {
      if (q.gefunden) { this.stand = this._mensch(q.besitzer, q.nr, 'Hand back the wallet'); return; }
      this.stand = this._ding('#7a4526', x, z); this._griff(x, z, 'Pick up the wallet', 0.6);
    } else if (q.art === 'automat') {
      this.stand = this._ding('#ffd23a', x, z, 1.35); this._griff(x, z, 'Repair the drinks machine', 2.5);
    } else if (q.art === 'unfall' || q.art === 'aegis') {
      this.stand = this._mensch(q.ort, q.nr, 'Give first aid', 2.5, q.art === 'aegis' ? { farbe: '#dfe5ee' } : {}); this.stand.fig.userData.hocke && this.stand.fig.userData.hocke(true);
    } else if (q.art === 'hund') {
      // the owner waits, the dog is somewhere else
      const [hx, hz] = q.gefunden ? q.ich : q.wo, t = einTier('terrier'); B.ort(t, hx, hz);
      this.stand = B._dazu(t, (d) => { if (!q.gefunden) t.userData.gang(0, 0, B.t * 9, 1); }, 'strasse'); this.stand.eigen = true; this.stand.ende = () => t.material.map?.dispose();
      this._mensch(q.ort, q.nr, q.gefunden ? 'Give the dog back' : null);
      if (!q.gefunden) this._griff(hx, hz, 'Take the leash', 0.6);
    } else if (q.art === 'kind') {
      this.stand = this._mensch(q.ort, q.nr, q.gefunden ? 'Bring them together' : q.gefragt ? null : 'Ask what is wrong');
      if (q.gefragt) this._kind(q);
    } else if (q.art === 'foto') {
      const t = einTier('fuchs'); B.ort(t, x, z, Math.PI / 2); this.stand = B._dazu(t, () => t.userData.gang(0, 0, B.t * 2, 1), 'strasse'); this.stand.eigen = true; this.stand.ende = () => t.material.map?.dispose();
      this._griff(x, z, 'Take a photo', 1.2);
    } else if (q.art === 'musiker') {
      this.stand = this._mensch(q.ort, q.nr, `Toss a coin · ${MUENZE} ₵`); this._gitarre(this.stand.fig);
    } else if (q.art === 'wagen') {
      this.stand = B.auto(x, z, 0, 'strasse', '#3f7fc4'); this._mensch([x + 2, z + 1.5], q.nr); this._griff(x, z + 2.6, 'Push the car free', 3);
    } else if (q.art === 'riss') {
      this.stand = this._ding('#8a4fe0', x, z, 0.3); this._griff(x, z, 'Take the rift fragment', 1.5);
    } else if (q.art === 'roboter') {
      this.stand = this._ding('#ff5040', x, z);
    } else if (q.art === 'auktion') {
      this.stand = this._mensch(q.ort, q.nr, `Bid ${this._gebot().preis} ₵`);
      for (const [dx, dz, i] of [[1.4, 0.9, 2], [-1.3, 1.1, 4]]) this._mensch([x + dx, z + dz], q.nr + i);
    } else if (q.art === 'haendler') {
      this.stand = this._mensch(q.ort, q.nr, `Buy a street pack · ${PAKETPREIS} ₵`, 0.6, { farbe: '#3a3144' });
    } else {
      this.stand = B.mensch(x, z, q.nr * 3, { gruppe: 'strasse', farbe: '#2a2438' }); this.los = 0;
    }
  }
  _griff(x, z, knopf, dauer) { this.o.griffe.dazu('reden', x, z, { gruppe: 'strasse', knopf, dauer }); }
  _mensch([x, z], i, knopf, dauer = 0.6, mehr = {}) { const B = this.o.bild, d = B.mensch(x, z, i, { gruppe: 'strasse', ...mehr }); if (knopf) this._griff(x, z, knopf, dauer); return B.steht(d); }
  _kind(q) {
    const B = this.o.bild, [x, z] = q.gefunden ? q.ich : q.wo, d = B.mensch(x, z, q.nr + 5, { kind: true, gruppe: 'strasse' });
    this.kind = B.steht(d); if (!q.gefunden) this._griff(x, z, 'Take their hand', 0.6);
  }
  // a guitar held across the body (the figure looks along +z)
  _gitarre(f) {
    const holz = new THREE.MeshStandardMaterial({ color: '#b5652c', roughness: 0.5 }), dunkel = new THREE.MeshStandardMaterial({ color: '#2a1a14', roughness: 0.7 }), g = new THREE.Group();
    const bauch = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 18).rotateX(Math.PI / 2), holz), oben = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 18).rotateX(Math.PI / 2), holz), hals = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.05), dunkel), loch = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), dunkel);
    oben.position.y = 0.2; hals.position.y = 0.5; loch.position.set(0, 0.04, 0.047); g.add(bauch, oben, hals, loch); g.scale.setScalar(0.85); g.rotation.z = -1.05; g.position.set(-0.04, 1.0, 0.24); f.add(g);
    f.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  }
  // the thing to pick up or mend: a small slab with a golden glint above it
  _ding(farbe, x, z, hoch = 0.07) {
    const g = new THREE.Group(), stoff = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.6 });
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.18), stoff), f = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.5) }));
    k.castShadow = true; g.add(k, f); const B = this.o.bild; B.ort(g, x, z, 0.5, hoch);
    const d = B._dazu(g, () => { f.position.y = 0.45 + Math.sin(B.t * 3) * 0.08; f.rotation.y = B.t * 2; }, 'strasse'); d.eigen = true; return d;
  }
  // the dog or the child walks along the player's own steps, so never through a wall; left behind, it waits
  _folgt(dt, q, ort) {
    const B = this.o.bild, d = q.art === 'hund' ? this.stand : this.kind, o = d.o, p = o.position, k = this.o.d.spieler.k, S = this.spur;
    const l = Math.hypot(ort[0] - p.x, ort[1] - p.z), letzt = S[S.length - 1] || [p.x, p.z];
    // no steps are remembered from roofs or from far away
    if (l < VERLIERT && k.y < B.boden(k.x, k.z) + 1.5 && Math.hypot(ort[0] - letzt[0], ort[1] - letzt[1]) > 0.8 && Math.hypot(ort[0] - letzt[0], ort[1] - letzt[1]) < 6) S.push([ort[0], ort[1]]);
    let geht = 0;
    if (l > ABSTAND && S.length) {
      const [x, z] = S[0], dx = x - p.x, dz = z - p.z, w = Math.hypot(dx, dz), s = Math.min(w, FOLGT * dt);
      if (w > 1e-3) { p.x += dx / w * s; p.z += dz / w * s; p.y = B.boden(p.x, p.z); o.rotation.y = Math.atan2(dx, dz); geht = 1; }
      if (w - s < 0.1) S.shift();
    } else if (l <= ABSTAND) S.length = 0;
    q.ich = [p.x, p.z]; this.schritte = (this.schritte || 0) + dt * geht * 11;
    if (q.art === 'hund') o.userData.gang(this.schritte, 0.5 * geht, B.t * 12, 0);
    else { d.lauf = null; o.userData.gehe?.(Math.sin(this.schritte) * 0.5 * geht); }
  }
  // a robot gone wrong: it belongs to nobody (vonAegis in offenspiel.js), so beating it costs no standing
  _roboter(q, ort) {
    const G = this.o.d.gefecht;
    if (this.g && this.g.leben <= 0) { this.g = null; this._zahle(q, 'It just went for people. Thank you!', 'Neighbor'); return; }
    if (this.g && !G.schlacht.gegner.includes(this.g)) this.g = null;   // cleared away: it comes back
    if (!this.g && Math.hypot(ort[0] - q.ort[0], ort[1] - q.ort[1]) < 40) { this.g = G.setze('hound', q.ort[0], q.ort[1]); this.g.defekt = true; this.stand.o.visible = false; q.dran = true; this.o.d.anzeige.rede('Neighbor', 'That robot has gone mad! Help!', 2.8); }
  }
  // what the auction has under the cloth: the first collectable the player does not own yet
  _gebot() {
    const s = this.o.handel.s, id = GEBOT.find((i) => !s.besitz[i]);
    return id ? { id, name: WARE[id].name, preis: Math.round(WARE[id].preis * 0.6) } : { id: null, name: 'Jewellery', preis: 100 };
  }
  // waits until the player is close, then runs; touching stops him
  _dieb(dt, q, ort) {
    const B = this.o.bild, f = this.stand.fig, p = f.position, l = Math.hypot(ort[0] - p.x, ort[1] - p.z), d = this.o.d;
    if (!q.dran) {
      if (l > LOS) return;
      q.dran = true; d.anzeige.rede('Somebody', 'Stop! That is my wallet!', 2.8);
      const lauf = (i) => { if (i >= q.weg.length) { this._entkommen(); return; } B.geht(this.stand, q.weg[i], TEMPO, () => lauf(i + 1)); };
      lauf(0); return;
    }
    if (l < FANGEN) { f.userData.gehe && f.userData.gehe(0); B.steht(this.stand); this.stand.gruppe = 'nach'; this._zahle(q, 'All right, all right! Take it.', 'Pickpocket'); }
  }
  _entkommen() { this.o.d.anzeige.hinweis('The pickpocket got away', 2.4); this.ende(); this._raeume(); }
  // a handle of group 'strasse' was held to the end
  getan() {
    const q = this.jetzt, o = this.o, d = o.d; if (!q) return; o.griffe.weg('strasse'); q.dran = true;
    if (q.art === 'brieftasche' && !q.gefunden) { q.gefunden = true; this._raeume(); d.anzeige.hinweis('A wallet. Its owner cannot be far', 3); return; }
    if (q.art === 'brieftasche') { this.stand.gruppe = 'nach'; this._zahle(q, 'My rent was in there! Please, take this.', 'Neighbor'); }
    else if (q.art === 'unfall') { const f = this.stand.fig; f.userData.hocke && f.userData.hocke(false); this.stand.gruppe = 'nach'; o._sage('CIVILIAN_RESCUED', { ziel: `strasse_${q.nr}`, ort: d.spieler.k }); this._zahle(q, 'I can stand. Here, for your trouble.', 'Cyclist'); }
    else if (q.art === 'automat') { o.bild.raeume('strasse'); this._zahle(q, 'It hums again. The kiosk owes you one.', 'Vendor'); }
    else if (q.art === 'aegis') { this.stand.fig.userData.hocke?.(false); this.stand.gruppe = 'nach'; this._zahle(q, 'AEGIS will hear who patched me up. Thank you.', 'AEGIS clerk', { aegis: 8, helios: 3, unterwelt: -3 }); }
    else if ((q.art === 'hund' || q.art === 'kind') && !q.gefunden) {
      // first the parent says what is wrong, then the lost one is taken along
      if (q.art === 'kind' && !q.gefragt) { q.gefragt = true; this._kind(q); d.anzeige.rede('Parent', 'My kid was right here. Please, help me look!', 3.4); return; }
      q.gefunden = true; this.spur = [[d.spieler.k.x, d.spieler.k.z]];
      const t = q.art === 'hund' ? this.stand : this.kind; q.ich = [t.o.position.x, t.o.position.z];
      this._griff(q.ort[0], q.ort[1], q.art === 'hund' ? 'Give the dog back' : 'Bring them together', 0.6);
      d.anzeige.hinweis(q.art === 'hund' ? 'The dog follows you' : 'The child follows you', 2.6);
    } else if (q.art === 'hund' || q.art === 'kind') {
      const t = q.art === 'hund' ? this.stand : this.kind, p = t.o.position;
      if (Math.hypot(p.x - q.ort[0], p.z - q.ort[1]) > 4) { this._griff(q.ort[0], q.ort[1], q.art === 'hund' ? 'Give the dog back' : 'Bring them together', 0.6); d.anzeige.hinweis(q.art === 'hund' ? 'The dog is not here yet' : 'The child is not here yet', 2.4); return; }
      for (const e of o.bild.dinge) if (e.gruppe === 'strasse') e.gruppe = 'nach';
      t.lauf = null;
      if (q.art === 'hund') { t.o.userData.gang(0, 0, 0, 1); this._zahle(q, 'There you are, you runaway! Here, please.', 'Dog owner'); }
      else this._zahle(q, 'Oh, thank goodness! Please, take this.', 'Parent');
    } else if (q.art === 'foto') { this.stand.gruppe = 'nach'; d.klang.tick(); this._zahle(q, 'A fox, in Brooklyn? The Daily Pulse buys that picture.', 'Daily Pulse', { forscher: 4, kuenstler: 2 }); }
    else if (q.art === 'riss') { o.bild.raeume('strasse'); this._zahle(q, 'A rift fragment! The lab pays well for those.', 'Researcher', { forscher: 6 }); }
    else if (q.art === 'wagen') {
      const a = this.stand, z0 = a.o.position.z; let t = 0;
      a.lauf = (e, dt) => { t = Math.min(1, t + dt / 1.2); a.o.position.z = z0 - 2.4 * t * t * (3 - 2 * t); };
      for (const e of o.bild.dinge) if (e.gruppe === 'strasse') e.gruppe = 'nach';
      this._zahle(q, 'She is loose! You saved my whole morning.', 'Driver');
    } else if (q.art === 'musiker') this._musik(q);
    else this._handel(q);
  }
  _musik(q) {
    const o = this.o, d = o.d, H = o.handel;
    if (!zahle(H.s, MUENZE, 'Coin for a musician')) { this._nochmal(q, `Toss a coin · ${MUENZE} ₵`); return; }
    H.sichere();
    // a contact for the phone (GHOST), as long as there is one the player has not met
    const k = KONTAKTE.find((c) => !o.unterwelt.kennt.includes(c.id));
    if (k) { o.unterwelt.triff(k.id); o.unterwelt.sichere(); }
    for (const e of o.bild.dinge) if (e.gruppe === 'strasse') e.gruppe = 'nach';
    this._zahle(q, k ? `Kind of you. Ask for ${k.kurz}. ${k.rolle}. Say I sent you.` : 'Kind of you. This next one is for you.', 'Musician', { kuenstler: 4, unterwelt: 1 });
    if (k) o._spaeter(3.6, () => d.anzeige.hinweis(`New contact: ${k.name}`, 3));
  }
  // the auction and the dealer: pay, take, gone
  _handel(q) {
    const o = this.o, H = o.handel, G = q.art === 'auktion' ? this._gebot() : null, preis = G ? G.preis : PAKETPREIS;
    if (!zahle(H.s, preis, G ? G.name : 'Street pack')) { this._nochmal(q, G ? `Bid ${preis} ₵` : `Buy a street pack · ${preis} ₵`); return; }
    if (!G) for (const id of PAKET) H.s.tasche[id] = (H.s.tasche[id] || 0) + 1;
    else if (G.id) H.s.besitz[G.id] = 1;
    else H.s.beute.schmuck = (H.s.beute.schmuck || 0) + 1;
    H.sichere();
    for (const e of o.bild.dinge) if (e.gruppe === 'strasse') e.gruppe = 'nach';
    this._zahle(q, G ? `Sold! The ${G.name} is yours.` : 'Energy, soda, donut. In your bag. You never saw me.', G ? 'Auctioneer' : 'Dealer', { unterwelt: 2, haendler: 1 });
  }
  _nochmal(q, knopf) { this._griff(q.ort[0], q.ort[1], knopf, 0.6); this.o.d.anzeige.hinweis('Not enough money', 2.2); }
  _zahle(q, satz, wer, ruf) {
    const d = this.o.d;
    d.anzeige.rede(wer, satz, 3.4); d.klang.geschafft();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `strasse_${q.art}_${q.nr}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 2, ...(ruf && { ruf }) } });
    this.ende(); this.stand = null; this.o.sichere();
  }
  _raeume() {
    this.o.griffe.weg('strasse'); this.o.bild.raeume('strasse'); this.stand = this.kind = null; this.spur = [];
    if (this.g) { if (this.g.leben > 0) this.o.d.entferneGegner(this.g); this.g = null; }
  }
}
