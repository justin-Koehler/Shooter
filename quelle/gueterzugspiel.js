// HEIST 03 in the free city: Mint's tip, the freight boarded at Station 9, the fight forward from wagon to wagon on the moving
// train, the strongbox, the brake wheel, the stop at the station and the way out. Rules in gueterzug.js. The train runs on Line A
// (hochbahn.js), which is closed to passengers meanwhile; the hero is carried like in any car (mitfahrt.js), the guards by mitnehmen().
// It hangs in the first heist (raubzugspiel.js) like Heavy Metal.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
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

// ---------- the cars: [x0, x1, y0, y1, z0, z1, colour, kind of collision or nothing] in car space, x forward, y over the rails ----------
const STAHL = '#3a3550', BODEN = '#7a5a48', TUERKIS = '#1d6f73', GOLD = '#ffb02e', KISTEN = '#a8733f', DUNKEL = '#221d33', ROT = '#b8433a';
const flach = [
  [-4.9, 4.9, 0.25, DECK, -1.45, 1.45, BODEN, 'boden'], [-4.6, 4.6, 0.1, 0.35, -1.2, 1.2, STAHL],
  ...[-1, 1].flatMap((s) => [[-4.4, 4.4, 1.15, 1.3, s * 1.45 - 0.05, s * 1.45 + 0.05, STAHL, 'wand'], ...[-4.4, -2.2, 0, 2.2, 4.4].map((x) => [x - 0.07, x + 0.07, DECK, 1.15, s * 1.45 - 0.05, s * 1.45 + 0.05, STAHL])]),
  [-5.1, -4.9, 0.35, DECK, -0.5, 0.5, GOLD, 'boden'], [4.9, 5.1, 0.35, DECK, -0.5, 0.5, GOLD, 'boden'],
  ...[-3.6, -2.4, 2.4, 3.6].flatMap((x) => [-1, 1].map((s) => [x - 0.4, x + 0.4, -0.05, 0.45, s * 0.9 - 0.1, s * 0.9 + 0.1, DUNKEL])),
];
const kiste = (x, z, h = 0.9, w = 1) => [[x - w / 2, x + w / 2, DECK, DECK + h, z - w / 2, z + w / 2, KISTEN, 'wand'], [x - w / 2 - 0.02, x + w / 2 + 0.02, DECK + h * 0.4, DECK + h * 0.55, z - w / 2 - 0.02, z + w / 2 + 0.02, STAHL]];
const AUFBAU = {
  lok: [[-3.2, 3.4, DECK, 2.7, -1.25, 1.25, TUERKIS, 'wand'], [3.4, 4.8, DECK, 2.0, -1.1, 1.1, TUERKIS, 'wand'], [-3.25, 3.45, 2.7, 2.9, -1.35, 1.35, DUNKEL], [-3.22, 3.42, 1.7, 1.9, -1.27, 1.27, GOLD], [3.42, 3.5, 2.05, 2.55, -0.9, 0.9, GOLD], [-3.5, -3.2, 1.2, 1.9, -0.4, 0.4, ROT, 'wand']],
  tresor: [[-3.6, 3.8, DECK, 2.5, -1.35, 0.15, STAHL, 'wand'], [-3.65, 3.85, 2.5, 2.65, -1.4, 0.2, DUNKEL], [-3.72, -3.6, 0.9, 2.2, -1, -0.2, GOLD], [-3.62, 3.82, 1.9, 2.05, -1.37, 0.17, GOLD]],
  waechter: [...kiste(-2, -0.75), ...kiste(2.5, 0.8), ...kiste(-2, 0.8, 0.7)],
  kisten: [...kiste(-1.8, 0.7, 1.1, 1.2), ...kiste(1.6, -0.7, 0.9, 1.1), ...kiste(3, -0.75, 0.6, 0.8)],
  ende: [...kiste(2.8, 0.85, 0.7, 0.8), [-4.7, -4.4, DECK, 1.6, -0.15, 0.15, ROT]],
};
const teile = (art) => [...flach, ...AUFBAU[art]];

export function wagenNetz(art) {
  const L = teile(art).map(([x0, x1, y0, y1, z0, z1, farbe]) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed(); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const f = new THREE.Color(farbe), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = f.r; a[i + 1] = f.g; a[i + 2] = f.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
  });
  const n = new THREE.Mesh(mergeGeometries(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.1, flatShading: true }));
  n.castShadow = n.receiveShadow = true; n.name = `gueterwagen_${art}`; return n;
}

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
    if (this.stufe === 'fertig') return '<p>Dead Freight is done.</p>';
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
    this.wagen = WAGEN.map((art) => { const k = new Traeger(teile(art).filter((t) => t[7]).map((t) => [...t.slice(0, 6), t[7]]), { art: 'fracht' }), netz = wagenNetz(art); d.scene.add(netz); return { art, k, netz, wache: null }; });
    // the spot to hold glows
    this.marke = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xffa21f, toneMapped: false, wireframe: true })); d.scene.add(this.marke);
    this._stelle(0);
    const s = d.spieler, k = s.k, w = this.wagen[EINSTIEG].k;
    k.x = w.x; k.z = w.z; k.y = w.y + DECK + 0.05; k.vy = 0; s.vx = s.vz = 0; s.augeY = k.y + s.auge; s.gier = Math.atan2(-Math.cos(w.a), -Math.sin(w.a));
    d.spiel.unterwegs.mitfahrt.auf = w;
    d.klang.warnung(3); d.anzeige.rede('Mint', 'You are on. Walk forward, wagon by wagon. Do not fall off!', 4.5);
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
    const M = d.raum.mobil; for (const q of this.wagen) { const i = M.indexOf(q.k); if (i >= 0) M.splice(i, 1); q.k.da = false; d.scene.remove(q.netz); q.netz.geometry.dispose(); }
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
    this.s = this.g._mod(this.s + Math.min((halt ? bremsTempo(soll, rest) : soll) * dt, rest));
    this._stelle(dt);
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
        d.funken(k.x, k.y + 1, k.z); d.klang.blech(1, false); d.klang.geschafft(); d.spieler.beben = 0.8;
        if (this.stufe === 'bremse') { d.anzeige.rede('Mint', 'Got it. Now stop the thing: the brake wheel is on the back of the engine. Drones incoming!', 4.5); this._drohnen(3); } else { d.anzeige.rede('Mint', 'Brakes are on. It will roll into Station 9. Hold tight.', 4.5); if (this._rest() > ANROLLEN + 5) o._blende(() => this._heran()); }
      } else if (this.halten > 0) { if (Math.random() < dt * 12) d.funken(k.x, k.y + 0.4, k.z); d.anzeige.hinweis(`${q.was} · ${Math.ceil(this.dauer(d.spiel.heldId) - this.halten)}`, 0.3); }
      else if ((this.sagUhr = (this.sagUhr || 0) - dt) <= 0) { this.sagUhr = 7; d.anzeige.hinweis(`${q.was}: stand at the glowing mark`, 2.5); }
    } else if (halt && this._rest() < 0.1 && this.angekommen()) {
      d.klang.blech(1, false); o.alarm.tat(ALARM[3].ab + 6);
      d.anzeige.rede('Mint', 'Station 9. AEGIS saw the whole thing. Get off and lose them!', 4.5);
    }
  }
}
