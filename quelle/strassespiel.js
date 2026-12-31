// The street events in the game: the figures and things, the sign close by, the hold-[F] handle, the running thief. Only in the
// free city with nothing else going on. Rules in strasse.js.
import * as THREE from 'three';
import { Strasse } from './strasse.js';

const SICHT = 45, FANGEN = 1.7, LOS = 14, TEMPO = 5.4;

export class Strassenspiel extends Strasse {
  // o: the open world (offenspiel.js)
  constructor(o) { super(); this.o = o; this.stand = null; }
  schritt(dt, ort) {
    const o = this.o, was = super.schritt(dt, ort, o.w.offen && !o.alarm.stufe && !o.rennen && !o.ein.jetzt && !o.dash.lauf && !o.second?.lauf), q = this.jetzt;
    if (was === 'weg') this._raeume();
    if (!q) return;
    // a mission or a change of hero clears figures and handles: set them up again
    if (!this.stand || !o.bild.dinge.includes(this.stand)) this._baue(q);
    if (q.art === 'dieb') this._dieb(dt, q, ort);
  }
  schilder(ort) {
    const q = this.jetzt; if (!q || !this.stand) return;
    const p = this.stand.fig?.position || this.stand.o.position, x = q.art === 'dieb' || q.gefunden ? p.x : q.ort[0], z = q.art === 'dieb' || q.gefunden ? p.z : q.ort[1], l = Math.hypot(ort[0] - x, ort[1] - z);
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
    } else if (q.art === 'unfall') {
      this.stand = this._mensch(q.ort, q.nr, 'Give first aid', 2.5); this.stand.fig.userData.hocke && this.stand.fig.userData.hocke(true);
    } else {
      this.stand = B.mensch(x, z, q.nr * 3, { gruppe: 'strasse', farbe: '#2a2438' }); this.los = 0;
    }
  }
  _griff(x, z, knopf, dauer) { this.o.griffe.dazu('reden', x, z, { gruppe: 'strasse', knopf, dauer }); }
  _mensch([x, z], i, knopf, dauer = 0.6) { const B = this.o.bild, d = B.mensch(x, z, i, { gruppe: 'strasse' }); if (knopf) this._griff(x, z, knopf, dauer); return B.steht(d); }
  // the thing to pick up or mend: a small slab with a golden glint above it
  _ding(farbe, x, z, hoch = 0.07) {
    const g = new THREE.Group(), stoff = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.6 });
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.18), stoff), f = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.5) }));
    k.castShadow = true; g.add(k, f); const B = this.o.bild; B.ort(g, x, z, 0.5, hoch);
    const d = B._dazu(g, () => { f.position.y = 0.45 + Math.sin(B.t * 3) * 0.08; f.rotation.y = B.t * 2; }, 'strasse'); d.eigen = true; return d;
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
    const q = this.jetzt, o = this.o; if (!q) return; o.griffe.weg('strasse'); q.dran = true;
    if (q.art === 'brieftasche' && !q.gefunden) { q.gefunden = true; this._raeume(); this.stand = null; o.d.anzeige.hinweis('A wallet. Its owner cannot be far', 3); return; }
    if (q.art === 'brieftasche') { this.stand.gruppe = 'nach'; this._zahle(q, 'My rent was in there! Please, take this.', 'Neighbor'); }
    else if (q.art === 'unfall') { const f = this.stand.fig; f.userData.hocke && f.userData.hocke(false); this.stand.gruppe = 'nach'; o._sage('CIVILIAN_RESCUED', { ziel: `strasse_${q.nr}`, ort: o.d.spieler.k }); this._zahle(q, 'I can stand. Here, for your trouble.', 'Cyclist'); }
    else { o.bild.raeume('strasse'); this._zahle(q, 'It hums again. The kiosk owes you one.', 'Vendor'); }
  }
  _zahle(q, satz, wer) {
    const d = this.o.d;
    d.anzeige.rede(wer, satz, 3.4); d.klang.geschafft();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `strasse_${q.art}_${q.nr}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 2 } });
    this.ende(); this.stand = null; this.o.sichere();
  }
  _raeume() { this.o.griffe.weg('strasse'); this.o.bild.raeume('strasse'); this.stand = null; }
}
