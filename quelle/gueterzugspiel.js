// HEIST 03 in the free city: Mint's tip, the freight boarded at Station 9, the fight forward from wagon to wagon on the moving
// train, the strongbox, the brake wheel, the stop at the station and the way out. Rules in gueterzug.js. The train runs on Line A
// (hochbahn.js), which is closed to passengers meanwhile; the hero is carried like in any car (mitfahrt.js), the guards by mitnehmen().
// It hangs in the first heist (raubzugspiel.js) like Heavy Metal.
import * as THREE from 'three';
import { wagenNetz, kollision } from './gueterbild.js';
import { gueterKlang } from './gueterklang.js';
import { Gueterzug, HILFEN, WAGEN, EINSTIEG, WACHEN, wache, DECK, PITCH, TEMPO, KISTE, BREMSE, WAHLEN, platz, bremsTempo, mitnehmen } from './gueterzug.js';
import { Traeger } from './mitfahrt.js';
import { HB } from './brooklynplan.js';
import { PLATTFORM, gleis } from './brooklynoben.js';
import { jagdFigur } from './drohne.js';
import { KONTAKT } from './unterwelt.js';
import { ALARM } from './offenplan.js';
import { NACHRICHT_NACH } from './raubzug.js';

const Y = HB.geh, MITTE = (PLATTFORM.z0 + PLATTFORM.z1) / 2;
const c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '') => `<button data-o="r-tu" data-w="h3-${w}"><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;
// where one waits: on the platform of Station 9
const m = gleis(MITTE), LAUER = [m.x + Math.sin(m.a) * 5.5, m.z + Math.cos(m.a) * 5.5], ANROLLEN = 40;   // ANROLLEN: metres it still rolls after the fade

export class Gueterspiel extends Gueterzug {
  constructor(o, gespeichert) {
    super(gespeichert); this.o = o; this.wagen = null; this.feinde = []; this.nachricht = 0;
    // for trying things out on the own machine only (?raub=fracht)
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG && new URLSearchParams(location.search).get('raub') === 'fracht') { this.stufe = 'lauer'; this.hilfe = 'plan'; }
  }
  get haelt() { return this.drin; }
  get bahn() { return this.o.d.spiel.unterwegs?.bahn; }

  ziele() {
    if (this.stufe === 'tipp') return [{ id: 'raub-mint', ort: KONTAKT.mint.ort, name: 'Buy the timetable from Mint' }];
    if (this.stufe === 'lauer') return [{ id: 'raub-fracht', ort: LAUER, name: 'Wait for the freight on the Station 9 platform' }];
    const q = this.stelle, w = this.wagen && this.wagen[q ? q.wagen : EINSTIEG].k;
    if (this.drin && w) return [{ id: 'raub-zug', ort: [w.x, w.z], name: q ? q.was : 'Fight your way forward' }];
    if (this.stufe === 'wahl') return [{ id: 'raub-moth3', ort: KONTAKT.moth.ort, name: 'Bring it to Moth' }];
    return [];
  }

  // ---------- the [F] prompt ----------
  nah(k) {
    const da = (p, r, y = this.o.boden(p[0], p[1])) => Math.hypot(k.x - p[0], k.z - p[1]) < r && Math.abs(k.y - y) < 2.5;
    if (this.stufe === 'tipp' && da(KONTAKT.mint.ort, 2.6)) return { text: 'Buy the timetable', tu: () => this.oeffne('prep') };
    if (this.stufe === 'wahl' && da(KONTAKT.moth.ort, 2.6)) return { text: 'Open the strongbox haul with Moth', tu: () => this.oeffne('wahl') };
    if (this.stufe === 'lauer' && this.bahn && da(LAUER, 6, Y)) return { text: 'Jump aboard the freight', tu: () => this._los() };
    return null;
  }

  // ---------- pages ----------
  angebot() {
    if (!this.stufe) return `<p>“HELIOS moves what it cannot explain by rail. Tonight, one train. Six cars.”</p>${knopf('start', 'Heist: Dead Freight', 'Fight your way up a moving freight train. 3,500 ₵')}`;
    if (this.stufe === 'fertig') return `<p>Dead Freight is done.</p>${this.o.raubzug.sammler.angebot()}`;
    return `<p>Dead Freight is running: ${this.ziele()[0]?.name || 'get away from it'}.</p>`;
  }
  oeffne(seite) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.o.raubzug.seite = `h3-${seite}`; this.o.d.klang.tick(); this.o.raubzug.zeige(); }
  zeige(seite) {
    const blatt = (titel, unter, innen) => this.o.karte._seite('unterwelt', titel, unter, `<div class="spalten"><section style="grid-column:1/-1;max-width:460px">${innen}</section></div>`);
    if (seite === 'h3-prep') blatt('Silas “Mint” Ward', 'The timetable, and one favour on top', `<p>“It crawls through Station 9 on Line A. Step off the platform onto the last wagon and walk forward. The strongbox is behind the engine.”</p>${Object.entries(HILFEN).map(([id, h]) => knopf(`hilfe:${id}`, h.titel, h.unter)).join('')}`);
    else blatt('Mara “Moth” Velez', 'Medicine, core samples and a lot of HELIOS stamps', `<p>“They called it dead freight. It is very much alive. Who gets it?”</p>${WAHLEN.map((w) => knopf(`wahl:${w.id}`, `${w.titel} · ${c(w.lohn)}`, w.unter)).join('')}`);
  }
  tu(w) {
    const [was, x] = w.split(':'), o = this.o, d = o.d;
    if (was === 'start') { if (!this.starte()) return; o.schliesse(); this._weiter('Mint knows the timetable. Find Mint'); d.klang.marker(true); return; }
    if (was === 'hilfe') { if (!this.vorbereite(x)) return; o.schliesse(); d.anzeige.rede('Mint', HILFEN[x].satz, 4); this._weiter('Wait for the freight on the Station 9 platform'); return; }
    if (was !== 'wahl') return;
    const q = this.entscheide(x); if (!q) return;
    o.schliesse(); o.raubzug._frei(); o.raubzug.sichere();
    for (const [k, n] of Object.entries(q.trauen)) o.unterwelt.vertraue(k, n); o.unterwelt.sichere();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `raubzug_fracht_${x}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 4, ruf: q.ruf } });
    d.anzeige.rede('Moth', q.moth, 4.5); d.klang.geschafft(); this.nachricht = NACHRICHT_NACH; o.sichere();
  }
  _weiter(text) { this.o.raubzug._weiter(text); }

  // ---------- the train ----------
  _los() {
    const o = this.o, d = o.d, B = this.bahn; if (d.lauf.tot || !B || !this.los()) return;
    o.raubzug._frei(); o.raubzug.sichere(); o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu();
    B.setzeDienst(false);
    this.g = B.gleise[0]; this.stop = this.g.halte[0].s;   // the station on this track
    this.s = this.stop + EINSTIEG * PITCH; this.v = TEMPO;   // the last wagon is just at the platform
    this.wagen = WAGEN.map((art) => { const k = new Traeger(kollision(art), { art: 'fracht' }), netz = wagenNetz(art, !['niedrig', 'kartoffel'].includes(d.spiel.stufe)); d.scene.add(netz); return { art, k, netz, wache: null }; });
    // the spot to hold glows
    this.marke = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xffa21f, toneMapped: false, wireframe: true })); d.scene.add(this.marke);
    this._stelle(0);
    const s = d.spieler, k = s.k, w = this.wagen[EINSTIEG].k;
    k.x = w.x; k.z = w.z; k.y = w.y + DECK + 0.05; k.vy = 0; s.vx = s.vz = 0; s.augeY = k.y + s.auge; s.gier = Math.atan2(-Math.cos(w.a), -Math.sin(w.a));
    d.spiel.unterwegs.mitfahrt.auf = w;
    this.ton = gueterKlang(d.klang); this.ton.horn(); d.anzeige.rede('Mint', 'You are on. Walk forward, wagon by wagon. Do not fall off!', 4.5);
  }
  _stelle(dt) {
    const a = {}, b = {};
    this.wagen.forEach((q, i) => {
      const m0 = platz(this.s, i); this.g.punkt(m0 + 2.6, a); this.g.punkt(m0 - 2.6, b);
      const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, w = Math.atan2(a.z - b.z, a.x - b.x);
      q.k.stelle(x, Y, z, w, dt); q.netz.position.set(x, Y, z); q.netz.rotation.y = -w;
    });
    const M = this.o.d.raum.mobil; for (const q of this.wagen) if (!M.includes(q.k)) M.push(q.k);
  }
  // metres still to roll until the strongbox wagon is at the platform
  _rest() { const r = this.g._mod(this.stop + PITCH - this.s); return r > this.g.l - 1 ? 0 : r; }
  // the long way round the city happens behind a fade: put the train just short of the station, the hero stays where he stands on it
  _heran() {
    if (this.stufe !== 'halt' || !this.wagen) return; const s = this.o.d.spieler, k = s.k, i = this._auf(k), q = this.wagen[i < 0 ? BREMSE.wagen : i].k, u = i < 0 ? BREMSE.u : q.u(k), v = i < 0 ? 0 : q.v(k), vorher = q.a;
    this.s = this.g._mod(this.stop + PITCH - ANROLLEN); this._stelle(0);
    k.x = q.x + u * Math.cos(q.a) - v * Math.sin(q.a); k.z = q.z + u * Math.sin(q.a) + v * Math.cos(q.a); k.y = q.y + DECK + 0.05; k.vy = 0; s.augeY = k.y + s.auge; s.vx = s.vz = 0; s.gier -= q.a - vorher; this.o.d.spiel.unterwegs.mitfahrt.auf = q;
  }
  // the wagon a point stands over (index), or -1
  _auf(k) { return this.wagen.findIndex((q) => Math.abs(q.k.u(k)) <= 5.05 && Math.abs(q.k.v(k)) < 1.7 && k.y > q.k.y && k.y < q.k.y + 5); }
  _lebend() { const L = this.o.d.gefecht.schlacht.gegner; return (this.feinde = this.feinde.filter((g) => g.leben > 0 && L.includes(g))).length; }
  _wache(i) {
    const d = this.o.d, q = this.wagen[i]; q.wache = true;
    const co = Math.cos(q.k.a), si = Math.sin(q.k.a);
    for (const [art, u, v] of wache(i, this.hilfe)) {
      const g = d.gefecht.setze(art, q.k.x + u * co - v * si, q.k.z + u * si + v * co, { y: q.k.y + DECK + 0.05 });
      g.gereizt = true; g.k.faehrt = true; g.frachtwagen = i; this.feinde.push(g);
    }
    d.klang.warnung(3);
  }
  _drohnen(n) {
    const d = this.o.d, w = this.wagen[0].k;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, g = d.gefecht.setze('jagddrohne', w.x + Math.cos(a) * 12, w.z + Math.sin(a) * 12, { y: w.y + 5, figur: jagdFigur }); g.k.faehrt = true; this.feinde.push(g); }
  }
  _ruhe() {
    const d = this.o.d; this.feinde.forEach((g) => d.entferneGegner(g)); this.feinde = [];
    if (!this.wagen) return;
    const M = d.raum.mobil; for (const q of this.wagen) { const i = M.indexOf(q.k); if (i >= 0) M.splice(i, 1); q.k.da = false; d.scene.remove(q.netz); q.netz.traverse((n) => n.geometry.dispose()); }
    d.scene.remove(this.marke); this.wagen = null; if (d.spiel.unterwegs) d.spiel.unterwegs.mitfahrt.auf = null;
    this.bahn?.setzeDienst(true);
  }
  halt() { if (!this.abbruch()) return false; this._ruhe(); this.o.raubzug.sichere(); return true; }

  schritt(dt) {
    const o = this.o, d = o.d, k = d.spieler.k;
    if (this.nachricht > 0 && (this.nachricht -= dt) <= 0) d.anzeige.rede('Metro 9', WAHLEN.find((w) => w.id === this.wahl).news, 7);
    if (!this.wagen) return;
    const weit = Math.min(...this.wagen.map((q) => Math.hypot(k.x - q.k.x, k.z - q.k.z)));
    if (this.stufe === 'flucht') {
      this._stelle(dt);
      if (this.entkommen(weit, o.alarm.stufe)) { this._ruhe(); this._weiter('You lost them. Take the haul to Moth'); d.klang.geschafft(); }
      return;
    }
    // fell off the viaduct, or was put somewhere else
    if (k.y < Y - 1.5 || weit > 30) { if (this.halt()) this._weiter('You fell off. Wait for the next freight at Station 9'); return; }
    o.ein.pause = Math.max(o.ein.pause, 40);
    // rolls; once the brake wheel is wound it coasts until the strongbox wagon stands at the platform
    const halt = this.stufe === 'halt', rest = halt ? this._rest() : Infinity, soll = Math.min(TEMPO, this.g.tempo(this.s));
    const ds = Math.min((halt ? bremsTempo(soll, rest) : soll) * dt, rest);
    this.s = this.g._mod(this.s + ds);
    this._stelle(dt);
    const nahe = this._auf(k) < 0 ? weit : 0, lok = Math.hypot(k.x - this.wagen[0].k.x, k.z - this.wagen[0].k.z);
    this.ton.fahrt(dt, dt > 0 ? ds / dt : 0, nahe, lok, halt ? 1 - bremsTempo(soll, rest) / soll + 0.25 : 0);
    // the guards ride along and stay on their wagon
    for (const g of this.feinde) {
      if (g.frachtwagen === undefined) { g.gereizt = true; continue; }
      const q = this.wagen[g.frachtwagen].k; g.gier -= mitnehmen(g.k, q); g.k.faehrt = true; if (g.k.y < q.y + DECK) { g.k.y = q.y + DECK; g.k.vy = 0; } g.gereizt = true;
    }
    const auf = this._auf(k), q = this.stelle;
    this.marke.visible = !!q;
    if (q) { const w = this.wagen[q.wagen].k, co = Math.cos(w.a), si = Math.sin(w.a); this.marke.position.set(w.x + q.u * co - q.v * si, w.y + 1.3, w.z + q.u * si + q.v * co); this.marke.rotation.y += dt * 2; }
    if (this.stufe === 'fahrt') {
      // a wagon's guards come up when the hero reaches the one behind it
      for (const i of Object.keys(WACHEN).map(Number)) if (!this.wagen[i].wache && auf >= 0 && auf <= i + 1) this._wache(i);
      const offen = Object.keys(WACHEN).filter((i) => !this.wagen[i].wache).length;
      if (this.frei(this._lebend(), offen)) { d.anzeige.rede('Mint', 'Wagons are clear. The strongbox is the next one up. Open it.', 4); d.klang.geschafft(); }
    } else if (q) {
      const w = this.wagen[q.wagen].k, da = auf === q.wagen;
      if (this.halte(dt, da ? w.u(k) : null, da ? w.v(k) : null, d.spiel.heldId)) {
        d.funken(k.x, k.y + 1, k.z); d.klang.geschafft(); d.spieler.beben = 0.8; if (this.stufe === 'bremse') this.ton.auf(); else { this.ton.zu(); this.ton.horn(lok); }
        if (this.stufe === 'bremse') { d.anzeige.rede('Mint', 'Got it. Now stop the thing: the brake wheel is on the back of the engine. Drones incoming!', 4.5); this._drohnen(3); } else { d.anzeige.rede('Mint', 'Brakes are on. It will roll into Station 9. Hold tight.', 4.5); if (this._rest() > ANROLLEN + 5) o._blende(() => this._heran()); }
      } else if (this.halten > 0) { this.ton.arbeit(dt, q === BREMSE); const rad = this.wagen[q.wagen].netz.userData.rad; rad.rotation.x += dt * (q === BREMSE ? 4 : 1.5); if (Math.random() < dt * 12) d.funken(k.x, k.y + 0.4, k.z); d.anzeige.hinweis(`${q.was} · ${Math.ceil(this.dauer(d.spiel.heldId) - this.halten)}`, 0.3); }
      else if ((this.sagUhr = (this.sagUhr || 0) - dt) <= 0) { this.sagUhr = 7; d.anzeige.hinweis(`${q.was}: stand at the glowing mark`, 2.5); }
    } else if (halt && this._rest() < 0.1 && this.angekommen()) {
      this.ton.steht(nahe); o.alarm.tat(ALARM[3].ab + 6);
      d.anzeige.rede('Mint', 'Station 9. AEGIS saw the whole thing. Get off and lose them!', 4.5);
    }
  }
}
