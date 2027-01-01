// HEIST 02 in the free city: Echo's route, the ambush on Fulton Avenue, the ride on the roof of the driving transporter (the
// hero goes with it, mitfahrt.js), drones, the stop with its guards, the crate and the way out. Rules in schwermetall.js.
// It hangs in the first heist (raubzugspiel.js), which passes on the marks, the [F] prompt and the pages.
import * as THREE from 'three';
import { Schwermetall, LAUER, HILFEN, SCHLOESSER, DAUER, TEMPO, DROHNEN_HOECHSTENS, WACHE, WAHLEN, route, MOTH } from './schwermetall.js';
import { Anfahrt } from './anfahrt.js';
import { jagdFigur } from './drohne.js';
import { KONTAKT } from './unterwelt.js';
import { ALARM } from './offenplan.js';
import { NACHRICHT_NACH } from './raubzug.js';

const DACH = 2.67, AUF = 4.5;   // roof of the transporter, how close one climbs on from
const c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '') => `<button data-o="r-tu" data-w="h2-${w}"><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;

export class Metallspiel extends Schwermetall {
  constructor(o, gespeichert) {
    super(gespeichert); this.o = o; this.wagen = null; this.feinde = []; this.nachricht = 0;
    // for trying things out on the own machine only (?raub=metall)
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG && new URLSearchParams(location.search).get('raub') === 'metall') { this.stufe = 'lauer'; this.hilfe = 'rohr'; }
  }
  get haelt() { return this.drin; }

  ziele() {
    const w = this.wagen;
    if (this.stufe === 'tipp') return [{ id: 'raub-echo', ort: KONTAKT.echo.ort, name: 'Buy the route from Echo' }];
    if (this.stufe === 'lauer') return [{ id: 'raub-lauer', ort: LAUER, name: 'Wait for the transporter' }];
    if (this.drin && w) return [{ id: 'raub-metall', ort: [w.x, w.z], name: 'The transporter' }];
    if (this.stufe === 'wahl') return [{ id: 'raub-moth2', ort: KONTAKT.moth.ort, name: 'Bring it to Moth' }];
    return [];
  }

  // ---------- the [F] prompt ----------
  nah(k) {
    const d = this.o.d, da = (p, r = 2.6) => Math.hypot(k.x - p[0], k.z - p[1]) < r && Math.abs(k.y - this.o.boden(p[0], p[1])) < 2.5;
    if (this.stufe === 'tipp' && da(KONTAKT.echo.ort)) return { text: 'Buy the route', tu: () => this.oeffne('prep') };
    if (this.stufe === 'wahl' && da(KONTAKT.moth.ort)) return { text: 'Open the crate with Moth', tu: () => this.oeffne('wahl') };
    if (this.stufe === 'lauer' && da(LAUER, 4)) return { text: 'Give the signal', tu: () => this._los() };
    const w = this.wagen; if (!w) return null;
    const weit = Math.hypot(k.x - w.x, k.z - w.z);
    if (this.stufe === 'fahrt' && k.y < w.y + DACH - 0.4 && weit < AUF) return { text: 'Climb aboard', tu: () => this._hoch() };
    if (this.stufe === 'ladung' && weit < 6) return { text: 'Take the crate', tu: () => this._kiste() };
    return null;
  }
  _hoch() {
    const s = this.o.d.spieler, k = s.k, w = this.wagen, a = w.k.a;
    k.x = w.x - Math.cos(a); k.z = w.z - Math.sin(a); k.y = w.y + DACH + 0.05; k.vy = 0; s.vx = s.vz = 0; s.augeY = k.y + s.auge; this.o.d.klang.tick();
  }

  // ---------- pages ----------
  angebot() {
    if (!this.stufe) return `<p>“AEGIS hauls off whatever it calls evidence. Every Friday, one armoured box on wheels.”</p>${knopf('start', 'Heist: Heavy Metal', 'Stop an AEGIS transporter on the move. 1,800 ₵')}`;
    if (this.stufe === 'fertig') return `<p>Heavy Metal is done.</p>${this.o.raubzug.fracht.angebot()}`;
    return `<p>Heavy Metal is running: ${this.ziele()[0]?.name || 'get away from it'}.</p>`;
  }
  oeffne(seite) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.o.raubzug.seite = `h2-${seite}`; this.o.d.klang.tick(); this.o.raubzug.zeige(); }
  zeige(seite) {
    const blatt = (titel, unter, innen) => this.o.karte._seite('unterwelt', titel, unter, `<div class="spalten"><section style="grid-column:1/-1;max-width:460px">${innen}</section></div>`);
    if (seite === 'h2-prep') blatt('Echo', 'The route, and one favour on top', `<p>“Water, Fulton, Myrtle, Station, then round again until the depot opens. Stand on the south side of Water Street and wave. Pick your favour.”</p>${Object.entries(HILFEN).map(([id, h]) => knopf(`hilfe:${id}`, h.titel, h.unter)).join('')}`);
    else blatt('Mara “Moth” Velez', 'A crate of confiscated things, cash and one manifest', `<p>“Somebody’s whole life in a box. What do we do with it?”</p>${WAHLEN.map((w) => knopf(`wahl:${w.id}`, `${w.titel} · ${c(w.lohn)}`, w.unter)).join('')}`);
  }
  tu(w) {
    const [was, x] = w.split(':'), o = this.o, d = o.d;
    if (was === 'start') { if (!this.starte()) return; o.schliesse(); this._weiter('Echo knows the route. Find Echo'); d.klang.marker(true); return; }
    if (was === 'hilfe') { if (!this.vorbereite(x)) return; o.schliesse(); d.anzeige.rede('Echo', HILFEN[x].satz, 4); d.sprich('echo', HILFEN[x].satz); this._weiter('Wait for the transporter on Water Street'); return; }
    if (was !== 'wahl') return;
    const q = this.entscheide(x); if (!q) return;
    o.schliesse(); o.raubzug._frei(); o.raubzug.sichere();
    for (const [k, n] of Object.entries(q.trauen)) o.unterwelt.vertraue(k, n); o.unterwelt.sichere();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `raubzug_metall_${x}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 4, ruf: q.ruf } });
    d.anzeige.rede('Moth', q.moth, 4.5); d.sprich('moth', q.moth); d.klang.geschafft(); this.nachricht = NACHRICHT_NACH; o.sichere();
  }
  _weiter(text) { this.o.raubzug._weiter(text); }

  // ---------- the ride ----------
  _setze() {
    const o = this.o, V = o.d.spiel.unterwegs?.verkehr; if (!V?.ort) return false;
    this.V = V; this.A = new Anfahrt(V); this.weg ||= route(this.A); if (!this.weg) return false; this.s = this.weg.l - 35;   // it comes round the corner
    const w = V._wagen('aegis');
    Object.assign(w, { dienst: true, b: { autos: [] }, res: null, her: null, v: 0, a: 0, angst: 0, flucht: 0, leer: false, einsatz: true, willRaus: null, mensch: 99, auf: 0, im: 0, wart: 0, steht: 0, quer: 0, ds: 0, weg: 0, lenk: 0, bremse: 0, licht: 0, blinker: 0, blaulicht: 0.01, saat: 7, nr: ++V.nr });
    w.farbe.set('#ffffff'); w.k.da = false; w.k.wagen = w; V.liste.push(w); V.dienst.push(w); this.wagen = this.w = w; this.nr = w.nr;
    // the lock to cut next glows on the roof
    this.schlossbild = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.55), new THREE.MeshBasicMaterial({ color: 0xffa21f, toneMapped: false })); o.d.scene.add(this.schlossbild);
    this._raeumen(); this.A._stelle(this, 0); return true;
  }
  // AEGIS closes its route: no ordinary traffic on the loop
  _raeumen() {
    const V = this.V, P = this.weg.P;
    for (let i = V.liste.length - 1; i >= 0; i--) { const w = V.liste[i]; if (!w.dienst && P.some((p) => Math.abs(p[0] - w.x) < 5 && Math.abs(p[1] - w.z) < 5)) V._weg(w); }
  }
  _los() {
    const o = this.o, d = o.d; if (d.lauf.tot || !this._setze()) return; this.los();
    o.raubzug._frei(); o.raubzug.sichere(); o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu(); d.klang.warnung(3);
    d.anzeige.rede('Moth', MOTH.da, 4.5); d.sprich('moth', MOTH.da);
    this._drohnen();
  }
  _drohnen() {
    const d = this.o.d, w = this.wagen;
    const n = Math.min(this.welle, DROHNEN_HOECHSTENS - (this._lebend() || 0));
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832; this.feinde.push(d.gefecht.setze('jagddrohne', w.x + Math.cos(a) * 25, w.z + Math.sin(a) * 25, { y: w.y + 12, figur: jagdFigur })); }
  }
  _wache() {
    const d = this.o.d, w = this.wagen, a = w.k.a, co = Math.cos(a), si = Math.sin(a);
    for (const [art, hinten, quer] of WACHE) {
      const x = w.x - co * hinten - si * quer, z = w.z - si * hinten + co * quer, g = d.gefecht.setze(art, x, z, { y: this.o.boden(x, z) + 0.1 });
      g.gereizt = true; this.feinde.push(g);
    }
    d.klang.warnung(4);
  }
  _lebend() { const L = this.o.d.gefecht.schlacht.gegner; return (this.feinde = this.feinde.filter((g) => g.leben > 0 && L.includes(g))).length; }
  _kiste() {
    const o = this.o, d = o.d; if (!this.nimm()) return;
    d.klang.sammeln(); o.raubzug.sichere(); o.alarm.tat(ALARM[3].ab + 6);
    d.anzeige.rede('Moth', MOTH.weg, 4.5); d.sprich('moth', MOTH.weg);
  }
  _ruhe() {
    const V = this.V, w = this.wagen; if (this.kanone?.turm) { this.kanone.turm.weg(); this.kanone = null; } this.feinde.forEach((g) => this.o.d.entferneGegner(g)); this.feinde = []; this.wagen = null; this.kanone = null;
    if (this.schlossbild) { this.o.d.scene.remove(this.schlossbild); this.schlossbild = null; }
    if (!w || w.nr !== this.nr) return;
    const i = V.dienst.indexOf(w); if (i >= 0) V.dienst.splice(i, 1); if (V.liste.includes(w)) V._weg(w);
  }
  halt() { if (!this.abbruch()) return false; this._ruhe(); this.o.raubzug.sichere(); return true; }

  schritt(dt) {
    const o = this.o, d = o.d, k = d.spieler.k;
    if (this.nachricht > 0 && (this.nachricht -= dt) <= 0) { const news = WAHLEN.find((w) => w.id === this.wahl).news; d.anzeige.rede('Metro 9', news, 7); d.sprich('reyes', news); }
    const w = this.wagen; if (!w) return;
    // cleared away from outside (a jump across the map)
    if (!this.V.liste.includes(w) || w.nr !== this.nr) { if (this.halt()) this._weiter('You lost the transporter. Give the signal again'); else this._ruhe(); return; }
    w.panzer = -1e9;   // it is armoured beyond anything the heroes carry: shooting it neither wrecks it nor calls the city
    const weit = Math.hypot(k.x - w.x, k.z - w.z);
    if (this.stufe === 'flucht') {
      if (this.entkommen(weit, o.alarm.stufe)) { this._ruhe(); this._weiter('You lost them. Open the crate with Moth'); d.klang.geschafft(); return; }
      this.A._stelle(this, dt); return;
    }
    o.ein.pause = Math.max(o.ein.pause, 40); this._raeumen();
    // drives the loop; brakes to a stand once the third lock has given
    const soll = this.stufe === 'fahrt' ? TEMPO[this.schloss] : 0;
    w.v = soll > w.v ? Math.min(soll, w.v + 2 * dt) : Math.max(soll, w.v - 6 * dt); w.bremse = soll ? 0 : 1;
    this.s = (this.s + w.v * dt) % this.weg.l; this.A._stelle(this, dt);
    for (const g of this.feinde) g.gereizt = true;
    const L = SCHLOESSER[this.schloss], co = Math.cos(w.k.a), si = Math.sin(w.k.a);
    this.schlossbild.visible = this.stufe === 'fahrt';
    if (L) { this.schlossbild.position.set(w.x + L.u * co - L.v * si, w.y + DACH + 0.1, w.z + L.u * si + L.v * co); this.schlossbild.rotation.y = -w.k.a; }
    if (this.stufe === 'fahrt') {
      const oben = weit < 6 && Math.abs(k.y - w.y - DACH) < 0.5, n = this.schloss, q = SCHLOESSER[n];
      const u = oben ? w.k.u(k) : null, v = oben ? w.k.v(k) : null;
      if (this.knacke(dt, u, v, d.spiel.heldId)) {
        d.anzeige.rede('Moth', q.satz, 3.5); d.sprich('moth', q.satz); d.funken(w.x, w.y + DACH, w.z); d.klang.blech(1, false); d.klang.geschafft(); d.spieler.beben = 0.6;
        if (this.schloss < SCHLOESSER.length) this._drohnen(); else this._wache();
      } else if (this.halten > 0) { if (Math.random() < dt * 12) d.funken(k.x, k.y + 0.2, k.z); d.anzeige.hinweis(`${q.was} · ${Math.ceil((d.spiel.heldId === q.schnell ? DAUER / 2 : DAUER) - this.halten)}`, 0.3); }
      else if ((this.sagUhr = (this.sagUhr || 0) - dt) <= 0) { this.sagUhr = 6; d.anzeige.hinweis(oben ? `${q.was}: stand at the ${['rear', 'left side', 'front'][n]}` : 'Get on the roof of the transporter', 2.5); }
    } else if (this.stufe === 'halt') {
      // the cannon wakes up when it stands, unless Echo spiked it
      if (this.hilfe !== 'rohr') this.A._kanone(this.kanone ||= { w }, dt, k, o._anDer, weit);
      if (this.frei(this._lebend())) d.anzeige.hinweis('Clear. The crate is in the back', 4);
    }
    if (weit > 150 && this.halt()) this._weiter('You lost the transporter. Give the signal again');
  }
}
