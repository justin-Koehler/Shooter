// The open world in the game: puts missions, events, alert, trust, safe places and the change of hero together. The rules are in
// offenwelt.js, the data in offenplan.js, the pictures in offenbild.js / offenkarte.js. main.js calls: beginne, zeit, vor, schritt, kamera.
import * as THREE from 'three';
import { Zugkampf } from './offenzug.js';
import { Handel } from './handel.js';
import { Telefon } from './telefonspiel.js';
import { Ansehenspiel, SPEICHER as ANSEHEN } from './ansehenspiel.js';
import { Auftragspiel } from './auftragspiel.js';
import { Dashspiel } from './dashspiel.js';
import { Wandkunstspiel, SPEICHER as WANDKUNST } from './wandkunstspiel.js';
import { SecondAlarmspiel } from './secondalarmspiel.js';
import { Fotospiel, SPEICHER as FOTOS } from './fotospiel.js';
import { Unterweltspiel, SPEICHER as UNTERWELT } from './unterweltspiel.js';
import { Strassenspiel } from './strassespiel.js';
import { Schrottspiel } from './schrottspiel.js';
import { Raubzugspiel, SPEICHER as RAUBZUG } from './raubzugspiel.js';
import { Wohnen } from './wohnungspiel.js';
import { LOHN } from './geld.js';
import { erkennt } from './fahndung.js';
import { Fahndungswelt } from './fahndungswelt.js';
import { Stadtalarm } from './stadtalarm.js';
import { Rolllaeden } from './stadtalarmbild.js';
import { Kameras } from './kameras.js';
import { Kamerabild } from './kamerabild.js';
import { Drohnenjagd, JAGD } from './jagddrohnen.js';
import { jagdFigur } from './drohne.js';
import { Durchsagen } from './stadt_propaganda.js';
import { OffeneWelt, MISSION, liesStand, leererStand, Alarm, Handgriffe, Einsaetze, Rennen, Leine, medaille, vertrauenStufe } from './offenwelt.js';
import { EINSAETZE, FAHNDUNG, RUIZ_WISSEN, RUIZTISCH, LEBEN, HELDENORTE, HALLE, GRUSS, SCHEU, RUIZ, METRO, SICHER, WACHE, SEITEN, VIERTELNAME, VIERTEL_OFFEN, PERSONEN, ALARM } from './offenplan.js';
import { OFFEN_MISSIONEN } from './offenmissionen.js';
import { AUFTRAGTEIL } from './letzterauftragbild.js';
import { ERSTE_FIRST } from './erste_first.js';
import { RUHETEIL } from './erste_ruhe.js';
import { ERSTE_SEKUNDEN } from './erste_sekunden.js';
import { RISSSEQUENZ } from './risssequenz.js';
import { RETTUNGSTEIL } from './rettung.js';
import { HOLLOWTEIL } from './erstes_hollow.js';
import { GRENZTEIL } from './erste_grenze.js';
import { ZUGTEIL } from './erster_zug.js';
import { SCHLUSSTEIL } from './neues_brooklynbild.js';
import { DANACHTEIL } from './wache_danachbild.js';
import { NACHRISSTEIL } from './nach_dem_riss.js';
import { HELIOSTEIL } from './helios_kommt.js';
import { weich, Offenbild, SCHILD_WEIT } from './offenbild.js';
import { Offenkarte } from './offenkarte.js';
import { Heldenwechsel } from './heldenwechsel.js';
import { merke } from './heldenalltag.js';
import { Leben } from './offenleben.js';
import { Streifen } from './streifen.js';
import { Sperren, rollen, abfangpunkt, EINSATZ } from './einsatz.js';
import { Sperrbild } from './einsatzbild.js';
import { Anfahrt, ANFAHRT } from './anfahrt.js';
import { verbinde } from './weltfolgen.js';
import { turm, richte } from './anfahrtbild.js';
import { polizistNetz } from './leute.js';
import { Kampagne, sicherSchritt } from './kampagne.js';
import { Intro } from './intro.js';
import { Introbild } from './introbild.js';
import { SPINDTEIL } from './spindbild.js';
import { viertelBei, hoeheBei, VIERTEL } from './stadtplan.js';
import { REVIERTEIL } from './stadt_revier_lage.js';
import { MUSIKTEIL } from './erste_musik.js';
import { SAMMELTEIL } from './erste_sammelpunkt.js';

const TEILE = [ERSTE_FIRST, ERSTE_SEKUNDEN, RISSSEQUENZ, RETTUNGSTEIL, SPINDTEIL, HOLLOWTEIL, RUHETEIL, NACHRISSTEIL, SAMMELTEIL, HELIOSTEIL, REVIERTEIL, GRENZTEIL, ZUGTEIL, SCHLUSSTEIL, DANACHTEIL, MUSIKTEIL, AUFTRAGTEIL];   // the parts of the first 20 minutes: their events and their own step
const MEDAILLEN = ['bronze', 'silver', 'gold'];
const SPEICHER = 'offen', weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), eins = (L) => L[Math.floor(Math.random() * L.length)];
export const ZEITEN_OFFEN = [['gold', 'Golden hour'], ['tag', 'Midday'], ['abend', 'Dusk'], ['nacht', 'Night']];
// AEGIS only: Hollow do not report to anybody
const vonAegis = (g) => !g.a.hollow && !g.friedlich && !g.defekt;   // defekt: a robot gone wrong (strassespiel.js), nobody's unit
// In the free city AEGIS leaves you alone until you do something to it (Justin, 31 Dec): peaceful while nobody is wanted and you
// have not touched that robot. Missions and arenas are not the free city.
const HOERT = 22;   // metres a unit at peace hears a shot
export function friede(gegner, an) { for (const g of gegner) g.ruht = an && !g.gereizt && !g.boss && !g.a.jagd && vonAegis(g); }

export class Offenspiel {
  // d: everything of the game it needs (see main.js)
  constructor(d) {
    this.d = d; this.karte = new Offenkarte({ GB: d.GB, handy: d.handy, taste: d.taste, klang: d.klang }); this.k = {};
    this.boden = (x, z) => { const s = x.toFixed(1) + '|' + z.toFixed(1); if (s in this.k) return this.k[s]; const q = { x, y: (hoeheBei(x, z) || 0) + 3, z, vy: 0, r: 0.3, h: 1.7, boden: false }; d.raum.bewege(q, 0, 0, 1e-4); for (let i = 0; i < 40 && !q.boden; i++) d.raum.bewege(q, 0, 0, 0.05); return (this.k[s] = q.y); };
    this.jagd = new Drohnenjagd(); this.sperren = new Sperren(); this.sperrbild = new Sperrbild(d.scene, d.raum);
    this.fahndung = new Fahndungswelt(d.scene, this.boden, d.klang); this.stadtalarm = new Stadtalarm(); this.rolllaeden = new Rolllaeden(d.scene);
    this.kameras = new Kameras(); this.kamerabild = new Kamerabild(d.scene, d.raum, this.boden, this.kameras);
    this.bild = new Offenbild(d.scene, { leute: d.leute, helden: d.helden, figurStoff: d.figurStoff, boden: this.boden, funken: d.funken, stufe: () => d.spiel.stufe, kamera: d.kamera || d.spiel.kamera, wirkung: d.bild.wirkung });
    this.wechsel = new Heldenwechsel({ kamera: d.kamera, bild: this.bild, boden: this.boden, raum: d.raum, stand: () => this.w.s, auge: () => this._auge(), da: (h) => this._heldDa(h), ende: (h) => this._heldFrei(h) });
    this.introbild = new Introbild(this); this.intro = new Intro(this.introbild);
    this.leben = new Leben(this); this.toene = this.leben.klang; this.karte.wahl = (a, w) => this._wahl(a, w); this.finger = {}; this.karte.hand = (id, an) => { if (id === 'of-hand') { this.finger.f = an; if (an) this.fDruck = true; } else if (id === 'of-plan') { if (an) this.oeffneKarte(); } else if (id === 'of-wer') { if (an) this.radTipp = true; } else if (id === 'of-rad' && this.rad) { if (an === null) this.radTipp = true; else this.radFinger = an; } };
    addEventListener('keydown', (e) => { if (!this.karte.offen || e.repeat) return; if (['Escape', 'KeyM', 'Tab', 'KeyI', 'KeyJ'].includes(e.code)) { e.preventDefault(); this.schliesse(); } }); this.an = false; this.himmel = null;
  }
  stand() { return liesStand(this.d.merk.hol(SPEICHER)); }
  // one line for the main menu
  static info(json) { if (!json) return null; const w = new OffeneWelt(liesStand(json)), n = w.naechstes(), f = Object.keys(w.s.fertig).length; return n ? `${w.s.aktiv ? 'Checkpoint' : 'Next'}: ${n.titel}${f ? ` · ${f} missions done` : ''}` : 'Brooklyn is yours'; }

  beginne({ neu = false } = {}) {
    const d = this.d; if (neu) { d.merk.setz(SPEICHER, ''); d.merk.setz(ANSEHEN, ''); d.merk.setz(UNTERWELT, ''); d.merk.setz(RAUBZUG, ''); d.merk.setz(WANDKUNST, ''); d.merk.setz(FOTOS, ''); } this.w = new OffeneWelt(neu ? leererStand() : this.stand()); const s = this.w.s; this.an = true;
    this.handel = new Handel(this); this.schrott = new Schrottspiel(this); this.auftraege = new Auftragspiel(this); this.wohnen = new Wohnen(this); this.dash = new Dashspiel(this); this.second = new SecondAlarmspiel(this); this.telefon = new Telefon(this); this.strasse = new Strassenspiel(this); this.ansehen = new Ansehenspiel(this); this.unterwelt = new Unterweltspiel(this); this.raubzug = new Raubzugspiel(this); this.kunst = new Wandkunstspiel(this); this.foto?.zu(); this.foto = new Fotospiel(this); this._verbinde();
    Object.assign(this, { alarm: new Alarm(), griffe: new Handgriffe(), ein: new Einsaetze(), leine: new Leine(), rennen: null, marke: null, tempo: 1, uhr: 0, langsam: 0, sag: 6, radio: [], streifen: new Streifen(), anfahrt: null, anrufe: 0, sichtUhr: 0, gesehen: false, sicherHier: null, fUhr: 0, spaeter: [], viertel: null, himmel: null, rad: null, warten: null });
    this.bild.raeume(null); for (const g of ['ruiz', 'halle', 'leute', 'dank', 'mission', 'dauer', 'einsatz', 'heldszene', 'rennen', 'nach', 'drinnen']) this.bild.raeume(g); for (const q of [...this.bild.dinge]) this.bild.weg(q);
    document.body.classList.add('offen'); this.karte.zu();
    const held = this.w.offen && d.waehlbar.includes(s.held) ? s.held : 'funke'; if (d.spiel.heldId !== held) d.waehleHeld(held); d.setzeZeit(s.zeit);
    if (s.ort) d.spieler.setzeOrt(s.ort[0], s.ort[1], s.ort[3] || 0, (s.ort[2] || 0) + 0.3); else d.spieler.setzeOrt(43, 55, 0.42, 0.4);
    this._stadt(); d.lauf.waffen = this.w.offen ? 'alle' : 'keine'; d.verkehr.fuellen();
    if (!d.helden.held_ori || !(d.helden.held_chalk || {}).haut) Promise.all(['ori', 'chalk'].map((n) => d.hole(n))).then((da) => { if (this.an && da.some(Boolean)) this._stadt(); }, () => {});   // the painted figures are files of their own
    // New Game begins First Response right where one wakes up, in the station
    if (neu) { this.w.starte('first'); this.intro.starte(() => { this.starteMission('first', { hier: true }); this._spaeter(2, () => { const e = this.d.eingabe; if (!e.touch && !e.gesperrt) this.d.anzeige.hinweis('Click to look around', 5); }); }); } else if (s.aktiv) this.starteMission(s.aktiv, { hier: s.aktiv === 'first' }); else if (this.w.phase === 'katastrophe') this.starteMission('sekunden'); else this._frei(true);
    if (!neu && !s.gesagt.los) { s.gesagt.los = 1; this._spaeter(5, () => this._funk('ruiz', 'Keller, coffee is ready and the truck is not. Come outside when you are awake.')); this._spaeter(11, () => this.art() && d.anzeige.hinweis(d.handy ? 'Look around, or meet Captain Ruiz outside' : 'Look around, or meet Captain Ruiz outside · M map', 5)); }
    this.sichere();
  }
  art() { return this.an && this.d.lauf.art === 'offen'; }
  // the open world listens to the world events while it runs (weltfolgen.js)
  _verbinde() { const bus = this.d.spiel.bus; this.folgenAus?.(); bus.leere(); this.folgenAus = verbinde(this, bus); }
  _sage(art, was) { if (this.unterwelt?.pit.drin && /^AEGIS_/.test(art)) return; return this.d.spiel.bus.sende(art, was); }   // what happens in the pit stays there (pitspiel.js)
  schluss() { if (!this.an) return; this.d.spiel.W?.engine9?.heim(); this.wohnen?.einrichten.aus(); if (this.wohnen) this.wohnen.einrichten.leiste.hidden = true; this.foto.zu(); this.raubzug.halt(); this.unterwelt.pit.halt(); this.intro.abbrechen(); this.film?.ab(); if (this.d.spiel.volk) this.d.spiel.volk.leben.ruf = 0; this.d.spiel.bus.zustellen(); this.folgenAus?.(); this.d.spiel.bus.leere(); this.zug?.ende(); this.zug = null; this.rissZug?.(); this.rissZug = null; this.sichere(); this.an = false; this.d.spiel.lage = undefined; this.karte.rad(null); this.karte.zu(); document.body.classList.remove('offen', 'of-still', 'film'); this.karte.tafel(null); this.karte.griff(null); this.karte.leine(null); this.fahndung.aus(); this.stadtalarm.neu(); this._stadtalarm(0, false); this._sperrenWeg(); this.anfahrt?.leere(this._anDer); this.d.gefecht.wagen = null; this.tempo = 1; this.bild.g.visible = false; this.wechsel.l = null; this.leben.auf(true); }
  sichere() { const s = this.w.s, k = this.d.spieler.k; if (this.art() && !this.wechsel.an && k.boden && !this.leben.sitz && !this.unterwelt?.pit.drin && !this.raubzug?.unten) { s.ort = [+k.x.toFixed(1), +k.z.toFixed(1), +k.y.toFixed(1), +this.d.spieler.gier.toFixed(2)]; } s.held = this.d.spiel.heldId; this.d.merk.setz(SPEICHER, JSON.stringify(s)); }
  _spaeter(t, tu) { this.spaeter.push({ t, tu }); }
  _funk(wer, text) { this.d.welt.funk(wer, text); }

  // ---------- who and what stands around for good ----------
  _stadt() {
    const B = this.bild; B.g.visible = true; this.wehr = []; for (const g of ['ruiz', 'halle', 'leute']) B.raeume(g);
    // out in front while he needs you there, otherwise at his table with the operations map (city review V3, 5.3)
    this.ruizDrin = this.w.fertig('ausnahme'); this.ruizOrt = this.ruizDrin ? RUIZTISCH.ort : [40.5, 40.4]; const rg = this.ruizDrin ? RUIZTISCH.gier : Math.PI, r = B.steht(B.wehrmann('ruiz', ...this.ruizOrt, { gruppe: 'ruiz', gier: rg, helm: '#f5f1e6' }), rg); if (this.ruizDrin) { const [x, z] = RUIZTISCH.tisch; B.einsatztisch(x, z, 'ruiz'); if (!this.tischfest) { this.tischfest = true; this.d.raum.dazu({ x0: x - 1.18, x1: x + 1.18, z0: z - 0.68, z1: z + 0.68, y0: 0, y1: 1.5 }); } } this.ruiz = r;
    [[38.6, 40.9, 'wehr1', 2.6], [42.5, 41, 'wehr2', 3.6]].forEach(([x, z, wer, g]) => { const f = B.steht(B.wehrmann(wer, x, z, { gruppe: 'ruiz', gier: g, axt: true }), g); this.wehr.push({ d: f, posten: [x, z], gier: g, uhr: 0 }); });
    B.steht(B.wehrmann('wehr3', 36.6, 41.3, { gruppe: 'ruiz', gier: 2.2 }), 2.2);   // the young one keeps an eye on the gate
    const wer = this.d.spiel.heldId, alle = this.w.offen; this.leben.baue(); for (const [h, x, z, g] of this.leben.halle()) if (h !== wer && alle) { const o = B.held(h); if (o) { B.ort(o, x, z, g); B._dazu(o, null, 'halle'); } }
    if (this.w.fertig('ausnahme')) B.steht(B.mensch(284.4, -245, 6, { gruppe: 'ruiz', farbe: 0xe9eef2, gier: 0 }), 0);   // Dr. Lindgren at the laboratory (Weightless)
    // people dare to come out where they trust you
    if (this.w.offen) for (const p of SICHER) { const n = 1 + vertrauenStufe(this.w.s.vertrauen[p.v]); for (let i = 0; i < n; i++) { const a = i * 1.3 + 0.4, f = p.id === 'wache' ? [27 + i * 1.7, 37 + (i % 2) * 1.6] : [p.ort[0] + Math.cos(a) * 3.4, p.ort[1] + Math.sin(a) * 3.4]; B.steht(B.mensch(f[0], f[1], i + p.id.length, { gruppe: 'leute', kind: i % 4 === 3 })); } }
    B.dank(this.w.offen ? Math.min(5, 1 + vertrauenStufe(this.w.s.vertrauen.station)) : 0);
  }
  _frei(leise = false) {   // free again, right where you are
    const d = this.d, L = d.lauf; L.art = 'offen'; L.lockdown = null; L.kampagne = null; L.marke = null; L.siegUhr = 0; L.waffen = this.w.offen ? 'alle' : 'keine';
    d.anzeige.modus('offen'); d.leitAus(); d.gefecht.bossPlan = null; this.himmel = null; this.leine.neu(); this.karte.leine(null); this.griffe.weg('mission'); this.bild.raeume('mission'); this.ein.pause = Math.max(this.ein.pause, 30); if (!leise) d.verkehr.fuellen(); this.sichere();
  }
  himmelsphase() { return this.himmel || { ruhe: 'prolog', katastrophe: 'eskalation', besatzung: 'fulton' }[this.w.phase]; }

  // ---------- missions ----------
  starteMission(id, { hier = false } = {}) {
    const d = this.d, m = OFFEN_MISSIONEN[id]; if (!m || !(this.w.starte(id) || this.w.fertig(id))) return false; const L = d.lauf, S = this.w.s;
    this.raubzug.halt(); this.unterwelt.pit.halt();
    if (this.w.s.aktiv !== id) this.w.s.aktiv = id;   // a finished one, once more from the wall
    this.nochmal = this.w.fertig(id); this.spaeter = []; this.leben.auf(true); this.ein.ende(); this.griffe = new Handgriffe(); for (const g of ['einsatz', 'rennen', 'dauer', 'mission', 'drinnen', 'relief']) this.bild.raeume(g); this.rennen = null; this.alarm.neu(); this.fahndung.aus(); this._sperrenWeg(); this.anfahrt?.leere(this._anDer); d.leere(); this.karte.tafel(null); this.karte.griff(null);
    if (d.spiel.heldId !== 'funke') d.waehleHeld('funke');   // these are Funke's
    if (S.sicher) S.sicher.schritt = sicherSchritt(m.schritte, S.sicher.schritt);
    const K0 = S.sicher ? { schritt: S.sicher.schritt, ort: S.sicher.ort } : {}; this.himmel = m.himmel; d.held.neu();
    Object.assign(L, { art: 'kampagne', lockdown: { ...m, sieg: { titel: m.titel, text: '' } }, missionUhr: 0, roboter: 0, tode: 0, waffen: 'alle', marke: null }); d.schw.beginne(S.sicher ? { tode: S.sicher.tode } : null); d.anzeige.modus('kampagne');
    if (weg([d.spieler.k.x, d.spieler.k.z], m.start) > 14 && !S.sicher && !hier) d.welt.versetze(m.start[0], m.start[1], m.blick ? Math.atan2(m.start[0] - m.blick[0], m.start[1] - m.blick[1]) : undefined);
    // the props of the steps before the checkpoint stand there again
    if (S.sicher) for (const q of m.schritte.slice(0, S.sicher.schritt + 1)) for (const e of [].concat(q.ereignis || [])) this.ereignis(e, true);
    const K = L.kampagne = new Kampagne([{ ...m, startNah: 1e9 }], d.welt, K0); K.freiUhr = 0; this.leine.neu(); d.verkehr.raeumen = true; return true;
  }
  gesichert() { const K = this.d.lauf.kampagne; if (K && K.sicherOrt && this.w.s.aktiv) { this.w.sichere(K.sicherNr, K.sicherOrt); this.w.s.sicher.tode = this.d.lauf.verbraucht || 0; this.d.held.heile(60); this.sichere(); } }
  // the last step is done: rewards, what is open now, and on with it (no menu, no jump)
  missionFertig() {
    const d = this.d, m = d.lauf.lockdown, r = this.w.beende(m.id); this.bild.raeume('mission'); d.schw.geschafft(m.id);
    this._sage('MISSION_COMPLETED', { ziel: m.id, ort: d.spieler.k, daten: { lohn: r.erst ? (MISSION[m.id]?.art === 'neben' ? LOHN.neben : LOHN.haupt) : 0, lohnNach: m.folgt ? null : m.stadtfrei ? 14 : 3, nachricht: !m.folgt && !this.nochmal ? m.id : null } });
    if (m.folgt && !this.nochmal) { this.sichere(); this.starteMission(m.folgt); return; }
    this._frei(); this.bild.raeume('dauer'); this._stadt(); if (m.id === 'sekunden') { this.alarm.neu(); this.ein.pause = 70; }
    if (m.stadtfrei && !this.nochmal) { d.musik.schnitt && d.musik.schnitt(2); this._spaeter(7, () => d.anzeige.hinweis(d.handy ? 'MAP: the city · HERO: change hero' : 'M: the city map · hold Tab: change hero', 6)); }
    else { if (r.neu.length) this._spaeter(4.5, () => { const n = r.neu.find((q) => q.gebaut); if (n) d.anzeige.hinweis(`New on the map: ${n.titel}`, 4); }); if (r.vertrauen) this._vertrauen(r.vertrauen, 7); }
    this.sichere();
  }
  abbrechen() { this.w.verlasse(); this.d.leere(); this._sperrenWeg(); this.bild.raeume('dauer'); this._frei(); this._stadt(); this.d.anzeige.hinweis('Mission left. It waits where you found it.', 3.5); if (this.w.phase === 'katastrophe') this.w.s.fertig = {}; }
  aufgestanden() {   // fell in the free city: back at the nearest safe place that is known
    if (this.unterwelt.pit.halt()) { this.leben.auf(true); this.d.anzeige.hinweis('Bishop counted you out. Come back when you are ready.', 4); return; }
    this.raubzug.halt();
    this.leben.auf(true);
    const d = this.d, k = d.spieler.k, L = SICHER.filter((p) => p.id === 'wache' || (this.w.fertig('sekunden') && this.w.s.entdeckt.includes(p.id))).sort((a, b) => weg(a.ort, [k.x, k.z]) - weg(b.ort, [k.x, k.z])), p = L[0]; this.ein.ende(); this._raeumEinsatz(); this.second?.weg(); d.leere(); this._sperrenWeg(); this.alarm.neu(); d.spieler.setzeOrt(p.ort[0], p.ort[1], undefined, this.boden(...p.ort) + 0.3); d.anzeige.hinweis(`${p.name}. Somebody carried you here.`, 4); this.rennen = null; this.bild.raeume('rennen');
  }
  // Mission 2: while the station is defended the other firefighters go at the Hollow with their axes (Justin, 30 Dec)
  _wehr(dt) {
    const d = this.d, L = d.lauf, K = L.kampagne, kampf = L.art === 'kampagne' && this.w.s.aktiv === 'sekunden' && K && K.s && K.s.d.typ === 'kampf' && !L.tot;
    const vergeben = new Set();
    for (const w of this.wehr || []) {
      const f = w.d.fig, p = f.position, arm = f.children[0].teil && f.children[0].teil.arm_r;
      let ziel = null, l = Infinity; if (kampf) for (const g of d.gefecht.schlacht.gegner) { if (g.leben <= 0 || g.friedlich || weg([g.k.x, g.k.z], [32, 34]) > 24) continue; const a = weg([p.x, p.z], [g.k.x, g.k.z]) + (vergeben.has(g) ? 8 : 0); if (a < l) { l = a; ziel = g; } }
      if (ziel) vergeben.add(ziel);   // not both at the same one
      const nach = ziel ? [ziel.k.x, ziel.k.z] : w.posten, ab = weg([p.x, p.z], nach);
      if (!ziel && !w.weg) continue;
      if (!w.weg) { w.weg = true; w.steh = w.d.lauf; w.d.lauf = null; }
      const nah = ziel ? 1.8 : 0.3; let sw = 0;
      if (ab > nah) { const s = Math.min(ab - nah * 0.8, (ziel ? 3.6 : 2.1) * dt), k = { x: p.x, y: p.y + 0.05, z: p.z, vy: 0, r: 0.35, h: 1.8, boden: true }; d.raum.bewege(k, (nach[0] - p.x) / ab * s, (nach[1] - p.z) / ab * s, dt); p.x = k.x; p.z = k.z; p.y = this.bild.boden(p.x, p.z); w.schritt = (w.schritt || 0) + dt * 9; sw = Math.sin(w.schritt) * 0.55; }
      f.userData.gehe && f.userData.gehe(sw); if (ab > 0.2) f.rotation.y = Math.atan2(nach[0] - p.x, nach[1] - p.z);
      if (ziel && ab <= 2.5) {   // lift, strike, lift
        const vor = w.uhr; w.uhr = (w.uhr + dt) % 1.15; const t = w.uhr; if (arm) { arm.rotation.x = t < 0.6 ? 2.7 * weich(t / 0.6) : t < 0.75 ? 2.7 - (t - 0.6) / 0.15 * 2.2 : 0.5 * (1 - (t - 0.75) / 0.4); f.userData.beuge(t < 0.6 ? 0.7 : t < 0.75 ? 0.7 - (t - 0.6) / 0.15 * 0.65 : 0.05 + (t - 0.75) / 0.4 * 0.65); }
        if (vor < 0.75 && t >= 0.75) d.gefecht.schlacht.treffe(ziel, 16, false, false, 2, { x: (ziel.k.x - p.x) * 2, z: (ziel.k.z - p.z) * 2 });
      } else { if (w.uhr) f.userData.beuge(0.7); w.uhr = 0; if (arm) arm.rotation.x = ziel ? 1.1 : -sw * 0.3; }
      if (!ziel && ab <= nah) { w.weg = false; w.d.lauf = w.steh; }
    }
  }
  // the campaign machine asks for things to do
  setzeGriffe(orte, nach) { this.griffe.weg('mission'); this.bild.raeume('mission'); this.nach = nach || null; for (const [was, x, z, knopf, y] of orte) this.bild.handgriff(this.griffe.dazu(was, x, z, { gruppe: 'mission', knopf, y })); }
  griffeOffen() { return this.griffe.liste.filter((h) => h.gruppe === 'mission' && !h.fertig); }
  raeumeMission() { this.griffe.weg('mission'); this.bild.raeume('mission'); }
  // → true: it was one of mine
  ereignis(e, still = false) {
    if (e.was === 'zugkampf') { this.zug?.ende(); if (this.d.bahn) this.zug = new Zugkampf(this.d, this.bild); return true; }
    const teil = TEILE.find((t) => Object.hasOwn(t.ereignisse, e.was)); if (!teil) return false; teil.ereignisse[e.was](this, e, still); return true;
  }

  // 'szene' steps (kampagne.js) and axe blows (main.js) go to the parts
  szeneAn(d, s) { for (const t of TEILE) t.szeneAn?.(this, d, s); }
  szene(d, s, dt) { return TEILE.every((t) => t.szene?.(this, d, s, dt) !== false); }
  hieb(k, gier, schwer) { if (this.art()) this.second?.hieb(k, gier, schwer); for (const t of TEILE) t.hieb?.(this, k, gier, schwer); }

  // ---------- pages ----------
  _halt(an) { const d = this.d; d.lauf.pause = an; d.eingabe.aktiv = !an; d.eingabe.feuer = false; d.eingabe.einmal.clear(); if (an) { d.eingabe.freigeben(); d.leise(); } else d.eingabe.sperren(); }
  schliesse() { this.karte.zu(); this._halt(false); }
  _zeichen() { const ziel = this.zielZeichen; return this.w.zeichen().map((q) => ({ ...q, ziel: ziel === q.id })).concat(this.kunst?.zeichen() || [], this.ein.jetzt ? [this._einsatzZeichen()] : [], this.rennen && this.rennen.ziel ? [{ id: 'ring', art: 'sport', x: this.rennen.ziel[0], z: this.rennen.ziel[1], name: 'Ring', ziel: true }] : [], this.auftraege?.zeichen() || [], this.dash?.zeichen() || [], this.unterwelt?.zeichen() || [], (this.w.offen && this.second?.zeichen()) || [], this.raubzug?.zeichen() || []); }
  _einsatzZeichen() { const J = this.ein.jetzt, e = J.e, fremd = !J.da && !e.eilig && !e.gesucht && weg([this.d.spieler.k.x, this.d.spieler.k.z], e.ort) > 120; return { id: e.id, art: fremd ? 'unbekannt' : e.art, x: e.ort[0], z: e.ort[1], name: fremd ? 'Something is going on here' : e.titel, zustand: 'aktiv', ziel: this.zielZeichen === e.id }; }
  oeffneKarte(reise = false) { if (this.karte.offen || this.wechsel.an || this.d.lauf.tot) return; const k = this.d.spieler.k; this._halt(true); this.toene.karte(); this.karte.karte({ welt: this.w, k: { x: k.x, z: k.z }, gier: this.d.spieler.gier, Z: this._zeichen(), marke: this.marke, reise }); }
  oeffneSicher(p) { this._halt(true); this.w.s.zeit = this.d.spiel.zeit; this.sichere(); const da = SICHER.filter((q) => q.id === 'wache' || (this.w.fertig('sekunden') && this.w.s.entdeckt.includes(q.id))); this.hier = p; this.karte.sicher(p, { dorthin: da, helden: this.helden(), held: this.d.spiel.heldId, zeiten: ZEITEN_OFFEN, zeit: this.d.spiel.zeit }); }
  // Captain Ruiz at his table: what is next, who is wanted, what he knows
  oeffneRuiz(wissen = null) { this._halt(true); const fertig = (id) => !id || this.w.fertig(id); this.karte.ruiz({ welt: this.w, haupt: this.w.zeichen().filter((q) => ['haupt', 'neben'].includes(q.art)), gesucht: FAHNDUNG.filter((e) => this.w.fertig(e.nach)).map((e) => ({ ...e, erledigt: !!this.w.s.gesagt[e.id], jetzt: this.ein.jetzt?.e.id === e.id })), fragen: RUIZ_WISSEN.filter((q) => fertig(q.nach)), wissen, spruch: RUIZ.besatzung[(this.ruizNr = (this.ruizNr || 0) + 1) % RUIZ.besatzung.length] }); }
  // what kind of moment this is; the display and the weapon follow it (spiel.lage)
  lage(dt) {
    const d = this.d, k = d.spieler.k, L = d.lauf; if (!['offen', 'kampagne'].includes(L.art)) return undefined; const leben = d.held.leben; if (d.eingabe.feuer && !d.spieler.gesperrt || leben < (this.lebenAlt ?? leben) - 0.5) this.kampfUhr = 6; else this.kampfUhr = (this.kampfUhr || 0) - dt; this.lebenAlt = leben;
    if ((this.lageUhr = (this.lageUhr || 0) - dt) <= 0) { this.lageUhr = 0.25; let n = Infinity; for (const g of d.gefecht.schlacht.gegner) if (g.leben > 0 && !g.friedlich && !g.ruht) n = Math.min(n, Math.hypot(g.k.x - k.x, g.k.z - k.z) + (g.wacht ? 18 : 0)); this.feindNah = n; }
    if (this.leben.sitz || this.redeUhr > 0) { this.redeUhr -= dt; if (this.kampfUhr <= 0) return 'gespraech'; } if (this.kampfUhr > 0 || this.feindNah < 26 || d.gefecht.bosse.length) return 'kampf'; if (this.griffe.liste.some((h) => h.stand > 0 && !h.fertig)) return 'interaktion';
    if (this.feindNah < 60 || this.alarm.stufe > 0) return 'gefahr'; return this.sicherHier || (k.x > 30 && k.x < 56 && k.z > 44 && k.z < 72) ? 'innen' : 'erkunden';
  }
  helden() { return this.w.offen ? this.d.waehlbar : ['funke']; }
  _wahl(a, w) {
    const d = this.d;
    if (a === 'zu') this.schliesse();
    else if (a.startsWith('g-')) this.handel.wahl(a, w);
    else if (a.startsWith('w-')) this.wohnen.wahl(a, w);
    else if (a.startsWith('d-')) this.dash.wahl(a, w);
    else if (a.startsWith('t-')) this.telefon.wahl(a, w);
    else if (a.startsWith('f-')) this.second.wahl(a);
    else if (a.startsWith('u-')) this.unterwelt.wahl(a, w);
    else if (a.startsWith('r-')) this.raubzug.tu(w);
    else if (a === 'marke') { if (typeof w === 'string') { const q = this._zeichen().find((x) => x.id === w); this.zielZeichen = this.zielZeichen === w ? null : w; this.marke = this.zielZeichen && q ? [q.x, q.z] : null; if (this.karte.S.reise && q && q.art === 'sicher') { this.reise(w); return; } } else { this.zielZeichen = null; this.marke = this.marke && weg(this.marke, w) < 12 ? null : w; } this.karte.S.marke = this.marke; this.karte.S.Z = this._zeichen(); this.karte._male(document.querySelector('#of-blatt canvas')); }
    else if (a === 'karte') { this.karte.zu(); d.lauf.pause = false; this.oeffneKarte(true); }
    else if (a === 'reise') this.reise(w);
    else if (a === 'zeit') { this._blende(() => { d.setzeZeit(w); this.w.s.zeit = w; d.held.heile(999); d.anzeige.hinweis('You slept. The city did not.', 3); }); this.schliesse(); }
    else if (a === 'held') { this.schliesse(); if (w !== d.spiel.heldId) this._rufe(w); }
    else if (a === 'frage') this.oeffneRuiz(+w);
    else if (a === 'zeige') { this.zielZeichen = w; this.marke = null; const q = this._zeichen().find((x) => x.id === w); if (q) this.marke = [q.x, q.z]; this.schliesse(); }
    else if (a === 'gesucht') { const e = FAHNDUNG.find((q) => q.id === w); this.schliesse(); if (this.ein.jetzt?.da) { d.anzeige.hinweis('Finish what you started first', 2.4); return; } this.ein.ende(); this._raeumEinsatz(); this.ein.nimm(e); this.zielZeichen = e.id; this.marke = null; this._funk('ruiz', e.text); }
    else if (a === 'nochmal') { this.schliesse(); this._blende(() => { this.w.s.sicher = null; this.starteMission(w); }); }
  }
  _blende(tu) { this.d.blende(1, 0.3); this._spaeter(0.4, () => { tu(); this.d.blende(0, 0.6); this.sichere(); }); }
  reise(id) { const p = SICHER.find((q) => q.id === id); this.schliesse(); if (p) this._blende(() => { this.d.leere(); this._sperrenWeg(); this.alarm.neu(); this.d.spieler.setzeOrt(p.ort[0], p.ort[1], undefined, this.boden(...p.ort) + 0.3); this.d.anzeige.hinweis(p.name, 2.5); }); }
  // by radio in a safe place: the other one simply walks in
  _rufe(h) { this._blende(() => { this.d.waehleHeld(h); this._stadt(); this._gruss(h); }); }
  _gruss(h) { const q = HALLE.find((x) => x[0] === h); if (q) this.d.anzeige.rede(this.d.name(h), q[4], 3.2); }

  // ---------- the wheel ----------
  _radGeht() {
    if (this.d.lauf.art !== 'offen') return 'Not during a mission'; if (!this.w.offen) return null; if (this.d.netz()) return 'In co-op everybody keeps their own hero';
    if (this.d.gefecht.bosse.length) return 'Not now'; if (this.raubzug.beschaeftigt) return 'Finish the job first'; if (this.unterwelt.pit.drin) return 'Finish the fight first'; if (this.alarm.stufe >= 3) return 'AEGIS is on you. Lose them first'; if (this.rennen) return 'Finish the race first'; return true;
  }
  _radSchritt(dt) {
    const e = this.d.eingabe, L = this.helden();
    if (!this.rad) {
      if (!(e.tasten.has('Tab') || this.radTipp) || this.tabZu) { if (!e.tasten.has('Tab')) this.tabZu = false; return; } this.radTipp = false; const g = this._radGeht();
      if (g !== true) { this.tabZu = true; if (g) this.d.anzeige.hinweis(g, 2); return; } this.rad = { L, x: 0, y: 0, i: null, t: 0 }; this.tempo = 0.2; this.d.klang.zeitlupe(true);
    }
    const R = this.rad; R.t += dt; R.x += e.bx / (0.0022 * e.empf); R.y += e.by / (0.0022 * e.empf); e.bx = e.by = 0; e.feuer = false; const l = Math.hypot(R.x, R.y); if (l > 140) { R.x *= 140 / l; R.y *= 140 / l; }
    if (e.pad && e.pad.rx !== undefined && Math.hypot(e.pad.rx, e.pad.ry) > 0.4) { R.x = e.pad.rx * 100; R.y = e.pad.ry * 100; } R.i = this.karte.radWahl(R.x, R.y, L.length); this.karte.rad(L, this.d.spiel.heldId, R.i);
    if (this.radFinger !== undefined && this.radFinger !== null) R.i = this.radFinger; else if (e.tasten.has('Tab') || (this.d.handy && !this.radTipp)) return; this.radTipp = false; this.radFinger = null;
    this.rad = null; this.tempo = 1; this.d.klang.zeitlupe(false); this.karte.rad(null); const h = R.i === null ? null : L[R.i]; if (h && h !== this.d.spiel.heldId) this.wechsle(h);
  }
  wechsle(h, wo = null) {
    const d = this.d; this._raeumEinsatz(); this.ein.ende(); d.leere(); this._sperrenWeg(); this.alarm.neu(); d.eingabe.einmal.clear(); this.karte.griff(null); this.karte.tafel(null);
    if (d.lauf.art === 'offen' && !this.leben.sitz && !this.unterwelt?.pit.drin) merke(this.w.s, d.spiel.heldId, d.spieler.k);   // he stays here
    this.leben.fort(); this.bild.raeume('halle');
    if (!this.wechsel.starte(h, [d.spieler.k.x, d.spieler.k.z], wo)) return false; document.body.classList.add('film'); d.spieler.gesperrt = true; d.eingabe.feuer = false; d.klang.schwung(true); return true;
  }
  _heldDa(h) { const d = this.d; d.waehleHeld(h.held); const gier = h.frei ? h.dreh + Math.PI : h.szene === 'wand' ? this._freierBlick(h.ort) : Math.PI; d.spieler.setzeOrt(h.ort[0], h.ort[1], gier, (h.hoehe ?? this.boden(...h.ort)) + 0.1); d.spieler.nick = 0; d.anzeige.rede(d.name(h.held), h.satz, 3.6); d.sprich(h.held, h.satz); }
  // where the eyes of the new hero are: the scene's camera ends there
  _auge() { const S = this.d.spieler, k = S.k, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, S.gier, 0, 'YXZ')); return { p: new THREE.Vector3(k.x, k.y + S.auge, k.z), q }; }
  // after painting Chalk must not stare at a wall: the longest open line of sight, away from the painted board (+z)
  _freierBlick([x, z]) { const y = this.boden(x, z) + 1.4; let best = 0, weit = -1; for (let i = -3; i <= 3; i++) { const g = i * Math.PI / 8, t = this.d.raum.strahl(x, y, z, -Math.sin(g), 0, -Math.cos(g), 40)?.t ?? 40; if (t > weit) { weit = t; best = g; } } return best; }
  _heldFrei(h) { const d = this.d; if (['kaffee', 'schlauch', 'falten', 'drache'].includes(h?.szene)) this.bild.raeume('heldszene');   // nothing of it may hang in the air
    document.body.classList.remove('film'); d.spieler.gesperrt = false; d.eingabe.einmal.clear(); d.held.neu(); this._stadt(); this.spaeter.push({ t: 12, tu: () => this.bild.raeume('heldszene') }); this.sichere(); }
  kamera(dt) { if (this.intro.an) this.intro.schritt(dt); else if (this.film) this.film.kamera(dt); else if (this.wechsel.an) this.wechsel.schritt(dt); else this.leben.kamera(dt); for (const t of TEILE) t.kamera?.(this, dt); }

  // ---------- every picture ----------
  zeit(dt) { return dt * this.tempo; }
  get __orte() { return HELDENORTE; }   // for the browser checks
  get __e() { return EINSAETZE; }
  get ohneHaende() { return this.intro.an || !!this.film || this.wechsel.an || !!this.leben.sitz || !!this.foto?.an; }
  // before the player moves: [F], the wheel, the map
  vor(dt) {
    this.amZeichen = null;
    if (this.intro.an || this.film) { this.d.eingabe.einmal.clear(); return; }
    const d = this.d, e = d.eingabe, k = d.spieler.k, ort = [k.x, k.z], druck = this.fDruck || e.einmal.has('schau'), haelt = !!this.finger.f || e.haelt('schau'); this.fDruck = false;
    if (this.wechsel.an) { if (druck || e.war('weiter')) this.wechsel.weiter(); e.einmal.clear(); return; }
    if (this.leben.vor(dt, druck)) return;
    if (d.lauf.tot) { this.karte.griff(null); this.karte.tafel(null); return; }
    if (this.foto.an) { this.foto.vor(druck); this.karte.griff(null); this.karte.tafel(null); return; }
    this._radSchritt(dt); if (this.rad) return; if (e.war('karte')) { this.oeffneKarte(); return; } if (e.war('beutel')) { this.handel.oeffne('beutel'); return; } if (e.war('telefon')) { this.telefon.oeffne(); return; } this.handel.schritt(dt); if (e.war('wo')) { this.woFrage = true; } if (e.war('hudaus')) { this.stillAn = !this.stillAn; this.karte.still(this.stillAn); d.anzeige.hinweis(this.stillAn ? 'Display off · H' : 'Display on', 1.4); }
    const nimm = () => e.einmal.delete('schau');
    // 1. things to do with the key held
    if (this._sperre()) for (const h of this.griffe.liste) h.sperre = h.gruppe === 'einsatz'; else for (const h of this.griffe.liste) h.sperre = false;
    const r = this.griffe.schritt(dt, [k.x, k.z, k.y], haelt && Math.abs(k.vy || 0) < 9); for (const h of this.griffe.liste) this.bild.stand(h);
    if (r.h) { nimm(); this.karte.tafel(null); this.karte.griff(r.fertig ? null : r.h.knopf, r.h.stand); if (haelt && !r.fertig) this._wirkt(r.h, dt); if (r.fertig) this._getan(r.fertig); return; }
    if (TEILE.some((t) => t.vor?.(this, dt, druck, haelt))) { nimm(); this.karte.tafel(null); return; }
    // 2. leaving a mission from far outside
    if (d.lauf.art === 'kampagne') { this.karte.tafel(null); if (this.fern) { this.karte.griff('Leave the mission', this.fUhr / 1.4); this.fUhr = haelt ? this.fUhr + dt : 0; nimm(); if (this.fUhr > 1.4) { this.fUhr = 0; this.fern = false; this.abbrechen(); } } else this.karte.griff(null); return; }
    if (d.lauf.art !== 'offen' || this.rennen) { this.karte.griff(null); this.karte.tafel(null); return; }
    // 3. somebody or something here
    const q = this.w.greifbar(ort), w = this._wacheBei(ort), nahW = w && weg(ort, w.ort) < 2.2, frei = !q || (q.art === 'sicher' && nahW);
    if (!frei && !(this.alarm.stufe && q.art !== 'sicher')) {
      this.karte.griff(null); this.amZeichen = q.art === 'sicher' ? null : q.id;
      this.karte.tafel(q.art === 'sicher' || d.handy ? { ...q, rekord: this.w.s.rekord[q.id] } : null); /* missions and races say it on their sign */ if (druck) { nimm(); d.klang.marker(true); this.karte.tafel(null); if (q.art === 'sicher') { if (this.alarm.stufe > 1) d.anzeige.hinweis('They are right behind you. Lose them first', 2.5); else this.oeffneSicher(q.d); } else if (q.art === 'sport') this._rennen(q.d); else this.starteMission(q.id); }
      return;
    }
    this.karte.tafel(null); const l = this.ruizDrin && weg(ort, this.ruizOrt) < Math.min(2.8, nahW ? weg(ort, w.ort) : 9) ? this._reden(ort) : nahW ? { text: w.knopf, tu: () => this._wache(w) } : this._reden(ort); this.karte.griff(l && l.text); if (l && druck) { nimm(); d.klang.tick(); this.redeUhr = 3; l.tu(); }
  }
  _wacheBei(ort) { let b = null, w = 3; for (const q of WACHE) { if ((q.id === 'labor' || q.id === 'spind') && !this.w.offen) continue; const d = weg(ort, q.ort); if (d < w) { w = d; b = q; } } return b; }
  _wache(w) {
    const d = this.d;
    if (w.id === 'kaffee') { d.held.heile(30); d.anzeige.hinweis('Hot, black, too sweet. Ruiz made it.', 3); this.toene.kaffee(); }
    else if (w.id === 'karte') this.oeffneKarte(true);
    else if (w.id === 'spind' || w.id === 'dach') this.oeffneSicher(SICHER[0]);
    else if (w.id === 'wand') { this.toene.zettel(); this._halt(true); this.karte.wand({ welt: this.w }); }
    else if (w.id === 'labor') this._blende(() => { this.schluss(); d.fracture(); });
  }
  _reden(ort) {
    const laden = this.raubzug?.nah(this.d.spieler.k) || this.dash?.nah(this.d.spieler.k) || (this.w.offen && this.second?.nah(this.d.spieler.k)) || this.handel.nah(this.d.spieler.k) || this.wohnen?.nah() || this.unterwelt?.nah(this.d.spieler.k) || this.kunst?.nah(this.d.spieler.k); if (laden) return laden;
    const l = this.leben.nah(ort); if (l) return l; const h = this.leben.halle().find((q) => q[0] !== this.d.spiel.heldId && this.w.offen && weg(ort, [q[1], q[2]]) < 2.3), k = this.d.spieler.k;
    if (h) return { text: `Talk to ${this.d.name(h[0])}`, tu: () => this.d.anzeige.rede(this.d.name(h[0]), h[4], 3.4) };
    if (this.ruizDrin && weg(ort, this.ruizOrt) < 2.8) return { text: 'Report to Captain Ruiz', tu: () => this.oeffneRuiz() };
    if (this.ruiz && this.w.phase !== 'katastrophe' && weg(ort, this.ruizOrt) < 2.6) return { text: 'Talk to Captain Ruiz', tu: () => this._funk('ruiz', eins(RUIZ[this.w.phase] || RUIZ.besatzung)) };
    if (this.w.offen) { const m = this.bild.dinge.find((q) => q.gruppe === 'leute' && weg(ort, [q.o.position.x, q.o.position.z]) < 2.2); if (m) return { text: 'Talk', tu: () => this._rufen() }; }
    return null;
  }
  _rufen() { const v = VIERTEL_OFFEN.includes(this.viertel) ? this.viertel : 'station', L = this.w.s.vertrauen[v] < 20 && v !== 'station' ? SCHEU : GRUSS[this.d.spiel.heldId] || GRUSS.funke, [wer, satz] = eins(L.filter((q) => q !== this.letzter)); this.letzter = L.find((q) => q[1] === satz); this.d.anzeige.rede(wer, satz, 3.4); }
  _wirkt(h, dt) { const d = this.d; if (Math.random() < dt * 14) { const y = this.boden(h.x, h.z); if (h.was === 'feuer' || h.was === 'hitze') { d.funken(h.x, y + 0.8, h.z); if (Math.random() < 0.3) d.klang.zischen(1); } else if (['kasten', 'tuer', 'truemmer'].includes(h.was)) { d.funken(h.x, y + 0.9, h.z); if (Math.random() < 0.2) d.klang.blech(1, false); } } }
  _getan(h) {
    const d = this.d; d.klang.marker(true); if (['mensch', 'kind', 'schweber'].includes(h.was)) { d.lauf.gerettet = (d.lauf.gerettet || 0) + 1; d.klang.sammeln(); this._sage('CIVILIAN_RESCUED', { ziel: `rettung_${h.id}_${h.x}_${h.z}`, ort: h }); }
    if (h.was === 'tuer') this.toene.holz(); if (h.was === 'truemmer') this.toene.stein(); if (h.was === 'kasten') this.toene.strom();
    if (h.was === 'feuer') d.klang.zischen(1); if (h.was === 'riss') { d.bild.schlag(); d.klang.donner(true); d.spieler.beben = 1; }
    if (h.was === 'hitze') { d.glut(); this.karte.weiss(); d.klang.zuendflamme(); d.bild.schlag(); d.spieler.beben = 1.4; }
    if (h.gruppe === 'raubzug') { this.raubzug.getan(h); return; }
    if (h.gruppe === 'auftrag') { this.auftraege.getan(); return; }
    if (h.gruppe === 'strasse') { this.strasse.getan(); return; }
    if (h.gruppe?.startsWith('schrott')) { this.schrott.getan(h); return; }
    if (h.gruppe === 'wehrruf') { this.second.getan(h); return; }
    if (h.gruppe === 'einsatz') { const n = this.ein.jetzt; this.bild.fertig(h, this._zuflucht([h.x, h.z])); if (n && !this.griffe.offen('einsatz')) this._einsatzFertig(n.e); } else this.bild.fertig(h, this.nach);
  }
  _zuflucht(o) { const p = SICHER.slice().sort((a, b) => weg(a.ort, o) - weg(b.ort, o))[0].ort, l = weg(p, o) || 1, f = Math.min(1, 26 / l); return [o[0] + (p[0] - o[0]) * f, o[1] + (p[1] - o[1]) * f]; }
  // highest wanted levels: shutters, residents indoors, trains run through (stadtalarm.js); only in the free city
  _stadtalarm(dt, frei) {
    const S = this.stadtalarm, war = S.evak; if (frei) S.schritt(dt, this.alarm.stufe); else S.neu();
    this.rolllaeden.schritt(dt, S.laeden, !frei);
    const leben = this.d.spiel.volk?.leben, bahn = this.d.spiel.unterwegs?.bahn; if (leben) leben.evakuiert = S.evak; if (bahn) bahn.durch = S.zuege;
    if (S.evak && !war) this._spaeter(6, () => { if (this.stadtalarm.evak) this._funk('aegis', 'Evacuation order. Residents, get indoors. Line A is not stopping at Station 9.'); });
  }
  _sperre() { return this.wacht && this.wacht.some((g) => g.leben > 0); }

  // after everything moved
  schritt(dt) {
    const d = this.d, k = d.spieler.k, ort = [k.x, k.z], L = d.lauf, W = this.w; this.uhr += dt; this.bild.schritt(dt * (this.weltFaktor ?? 1), k); const A = this.alarm, L0 = A.suche.letzte; this.fahndung.schritt(dt, A.stufe, d.spiel.heldId, VIERTEL[viertelBei((L0 || k).x, (L0 || k).z)].name, L0); this._wehr(dt);
    for (const t of TEILE) t.takt?.(this, dt);
    if (this.zug) { if (L.art !== 'kampagne' || L.kampagne?.s?.d.typ !== 'zug') this.zug.ende(); else this.zug.schritt(dt); if (this.zug.aus) this.zug = null; }
    for (const q of [...this.spaeter]) if (this.spaeter.includes(q) && (q.t -= dt) <= 0) { this.spaeter.splice(this.spaeter.indexOf(q), 1); q.tu(); if (!this.an) return; }
    friede(d.gefecht.schlacht.gegner, L.art === 'offen' && W.offen && this.alarm.stufe < 2); this._streifen(dt); this._einsatztrupps(dt); this._kameras(dt); this._anfahrt(dt);   // at Suspicion the weapons stay down
    d.gefecht.schlacht.suche = L.art === 'offen' && W.offen ? this._suchZiel ||= (g) => this.alarm.stufe && (g.a.aegis || g.a.jagd) && !g.a.hollow && !g.ruht ? (g.fahndet = true, this._abfang(g) || this.alarm.suche.ziel(g, ALARM[this.alarm.stufe].radius)) : null : null;
    d.spiel.lage = this.lage(dt); if (this.wechsel.an) return; const frei = L.art === 'offen'; this.leben.schritt(dt, ort); this._melde(dt);
    // signs over heads
    if (frei) this._schilder(ort);
    this.bild.schilderEnde(d.kamera);
    // mission area
    if (L.art === 'kampagne') { const s = !L.tot ? this.leine.schritt(dt, L.marke ? weg(ort, L.marke) : null) : 'gut'; this.fern = s !== 'gut'; this.karte.leine(this.fern ? `<b>You are leaving the mission</b><span>Go back to the marker, or hold <kbd>${d.taste('schau')}</kbd> to leave it</span>` : null); }
    if ((this.langsam -= dt) <= 0) { this.langsam = 0.25; this._selten(0.25, ort, frei); }
    this.wohnen?.schritt(dt);
    if (!frei) this.second?.weg();
    this._stadtalarm(dt, frei && W.offen);
    if (frei) { if (W.offen) this.second?.schritt(dt, ort); this.ansehen?.schritt(dt); this.auftraege?.schritt(dt, ort); this.dash?.schritt(dt); this.unterwelt?.schritt(dt, ort); this.strasse?.schritt(dt, ort); this.schrott?.schritt(dt, ort); this.raubzug.schritt(dt, ort); this.kunst?.schritt(); this.foto.schritt(dt); if (!this.raubzug.haelt && !this.unterwelt.pit.drin) { this._einsatz(dt, ort); this._alarm(dt, ort); } this._laufen(dt, ort); this._stimmen(dt, ort); this._ansage(dt, ort); if ((this.sicherUhr = (this.sicherUhr || 0) + dt) > 20) { this.sicherUhr = 0; this.sichere(); } }
    this._flach(ort);
  }
  // the signs of missions, races and rescues in the world
  _schilder(ort) {
    const W = this.w, taste = this.d.handy ? 'USE' : this.d.taste('schau');
    for (const q of W.zeichen()) {
      if (q.zustand === 'spaeter' || ['fund', 'sicher'].includes(q.art) || weg(ort, [q.x, q.z]) > SCHILD_WEIT || (this.rennen && q.art === 'sport')) continue;
      const beiRuiz = q.wer === 'ruiz' && weg([q.x, q.z], [40.5, 38]) < 4, d = q.d, rekord = W.s.rekord[q.id];
      const nah = this.amZeichen !== q.id ? null : { name: q.name, taste, tun: q.art === 'sport' ? 'Start race' : ['aktiv', 'checkpoint'].includes(q.zustand) ? 'Continue' : 'Start mission',
        info: q.art === 'sport' ? `${d.zeit} seconds${rekord ? ` · your best ${rekord.toFixed(1)} s` : ''}` : [d.geber || PERSONEN[d.wer], d.minuten && `about ${d.minuten} min`].filter(Boolean).join(' · ') };
      this.bild.schild(q.id, q.art, q.wer, beiRuiz ? 40.5 : q.x, beiRuiz ? 40.4 : q.z, 2.35, nah);
    }
    // a call from the city starts by walking there, so it has no key
    if (this.ein.jetzt) { const z = this._einsatzZeichen(); if (weg(ort, [z.x, z.z]) > 8 && weg(ort, [z.x, z.z]) < SCHILD_WEIT) this.bild.schild('einsatz', z.art, null, z.x, z.z, 3.2); }
    this.auftraege?.schilder(ort); this.dash?.schilder(ort); this.unterwelt?.schilder(ort); this.raubzug?.schilder(ort); this.kunst?.schilder(ort); if (this.w.offen) this.second?.schilder(ort); this.strasse?.schilder(ort);
  }
  // what the residents can notice (their own reactions: spiel.volk)
  _melde(dt) {
    const V = this.d.spiel.volk, d = this.d, k = d.spieler.k; if (!V || !V.melde) return; const m = (art, stark = 1, o = k) => V.melde(art, { x: o.x, y: o.y, z: o.z, stark }), hoch = k.y - this.boden(k.x, k.z);
    if (!k.boden) this.gipfel = Math.max(this.gipfel ?? k.y, k.y); else { const h = (this.gipfel ?? k.y) - k.y; this.gipfel = undefined; if (h > 1.4) m('landung', Math.min(1, h / 7)); }
    if ((this.meldUhr = (this.meldUhr || 0) - dt) > 0) return; this.meldUhr = 0.5; if (!k.boden && hoch > 5) m('flug', Math.min(1, hoch / 15)); if (d.eingabe.feuer || d.gefecht.schlacht.gegner.some((g) => g.leben > 0 && !g.friedlich && !g.ruht && !g.wacht && weg([g.k.x, g.k.z], [k.x, k.z]) < 40)) m('kampf');
    if (V.vertrauen) for (const v of VIERTEL_OFFEN) V.vertrauen(v, (this.w.s.vertrauen[v] || 0) / 100);
  }
  _selten(dt, ort, frei) {
    const d = this.d; if (!frei) return;
    for (const q of this.w.entdecke(ort)) { d.anzeige.hinweis(`Discovered: ${q.name}`, 2.6); this.toene.entdeckt(); this.sichere(); }
    const p = this.w.sammle(ort); if (p) { this.bild.raeume('seite' + p.id); this.toene.seite(); d.anzeige.hinweis(`Comic page ${this.w.s.seiten.length} of ${SEITEN.length}`, 3); this.sichere(); }
    if (this.w.offen) for (const q of SEITEN) { const da = this.bild.dinge.some((x) => x.gruppe === 'seite' + q.id), nah = !this.w.s.seiten.includes(q.id) && weg(ort, q.ort) < 40; if (nah && !da) this.bild.seite(q); else if (!nah && da) this.bild.raeume('seite' + q.id); }
    const v = viertelBei(...ort); if (v && v !== this.viertel) { const erst = this.viertel === null; this.viertel = v; if (!erst && VIERTELNAME[v]) d.anzeige.hinweis(VIERTELNAME[v], 2.2); }
    this.sicherHier = this.w.zeichen().find((q) => q.art === 'sicher' && weg(ort, [q.x, q.z]) < 13) || null; if (this.sicherHier) d.held.heile(1.5);
    if (this.marke && weg(ort, this.marke) < 6) { this.marke = null; this.zielZeichen = null; }
    for (const g of [...d.gefecht.schlacht.gegner]) if (!g.streife && weg(ort, [g.k.x, g.k.z]) > 135 && g.leben > 0) { g.weit = (g.weit || 0) + dt; if (g.weit > 4) d.entferneGegner(g); } else g.weit = 0;
  }
  // clean display: beam and cracks instead of compass and minimap
  _fuehrung(k, ort, z) {
    const ziel = z && !(this.zug && !this.zug.aus) ? [z.x, z.z] : null;   // no beam during the fight on the train
    const geht = this.vorOrt ? weg(ort, this.vorOrt) > 0.04 : false; this.vorOrt = ort;
    if (geht) this.still = 0; else this.still = (this.still ?? 9) + 0.033;
    const neu = !!ziel && ('' + ziel) !== this.zielAlt, los = geht && this.stillVor > 3; this.stillVor = this.still;
    this.zielAlt = '' + ziel; const R = this.d.raum, y = k.y + 0.5; this.bild.fuehrung(k, ziel, neu || los || !!this.woFrage, (a, b) => R.sicht(a[0], y, a[2], b[0], y, b[2])); this.woFrage = false;
  }
  // events
  _einsatz(dt, ort) {
    const d = this.d; for (const e of this.ein.schritt(dt, ort, this.w, { an: this.w.offen && !this.alarm.stufe && !this.rennen && !this.sicherHier && !this.second?.lauf, zeit: d.spiel.zeit })) {
      if (e.typ === 'ruf') { this._funk('zentrale', e.e.text); this.zielZeichen = e.e.id; this.marke = null; }
      else if (e.typ === 'da') { this._baueEinsatz(e.e); d.anzeige.hinweis(e.e.titel, 3); }
      else { this._raeumEinsatz(); if (e.typ === 'zeit') d.anzeige.hinweis('Too late. Neighbors got the last ones out.', 3.5); this.zielZeichen = null; }
    }
    const J = this.ein.jetzt; if (J && J.da) { const n = this.griffe.offen('einsatz'), s = this._sperre(); d.anzeige.ziel(s ? 'Get rid of the guards first' : `${J.e.titel} – ${n} left${J.rest !== null ? ` · ${Math.max(0, Math.ceil(J.rest))} s` : ''}`); this.zielAn = true; } else if (this.zielAn) { this.zielAn = false; d.anzeige.ziel(''); }
  }
  _baueEinsatz(e) { this._raeumEinsatz(); for (const [was, x, z, knopf, flamme] of e.aufgaben) this.bild.handgriff(Object.assign(this.griffe.dazu(was, x, z, { gruppe: 'einsatz', knopf }), { flamme })); for (const [x, z, g] of e.autos || []) this.bild.auto(x, z, g, 'einsatz', x > 0 ? '#d6a23c' : '#8a3f4a', x > 0); this.wacht = (e.wacht || []).map(([a, x, z]) => this.d.gefecht.setze(a, x, z, { wache: true })).filter(Boolean); }
  _raeumEinsatz() { this.griffe.weg('einsatz'); this.bild.raeume('einsatz'); this.wacht = null; }
  probe(id) { this.ein.nimm(EINSAETZE.find((e) => e.id === id)); } // for tests and pictures
  _einsatzFertig(e) { const d = this.d; this._sage('MISSION_COMPLETED', { ziel: e.id, ort: d.spieler.k, daten: { lohn: LOHN.einsatz[(e.groesse || 2) - 1] || LOHN.einsatz[1], vertrauen: { v: e.v, n: e.lohn, nach: 3.4 }, nachricht: e.id } }); this.ein.ende(); this.zielZeichen = null; this.w.s.gesagt[e.id] = 1; if (e.danach === 'karussell') this.leben.sperre(); d.klang.geschafft(); this._spaeter(20, () => { if (!this.ein.jetzt || !this.ein.jetzt.da) this._raeumEinsatz(); }); this._stadtLeute = true; this.sichere(); }
  _vertrauen(r, nach) { if (!r || r.von === r.bis) return; this._spaeter(nach, () => { this.d.anzeige.hinweis(`${VIERTELNAME[r.v]}: trust ${Math.round(r.bis)}${r.stufe ? `. ${r.stufe.text}` : ''}`, r.stufe ? 5 : 3); if (r.stufe) this._stadt(); }); }
  // AEGIS
  _alarm(dt, ort) {
    if (!this.w.offen) return; const d = this.d, G = d.gefecht.schlacht.gegner, k = d.spieler.k, A = this.alarm;
    if ((this.sichtUhr -= dt) <= 0) {
      this.sichtUhr = 0.35; const vor = this.gesehen, S = d.gefecht.schlacht, sicht = (ax, ay, az, bx, by, bz) => d.raum.sicht(ax, ay, az, bx, by, bz) && !S.verdeckt?.(ax, ay, az, bx, by, bz);
      this.gesehen = !d.gefecht.blind && (this.gefilmt || G.some((g) => !g.wacht && !g.ruht && vonAegis(g) && erkennt(g, k, sicht)));
      if (this.gesehen && !vor && A.stufe === 0) this._sage('PLAYER_IDENTIFIED', { ort: k });
    }
    if (A.stufe < 2) {
      this._horchen(k); const g = G.find((q) => q.gereizt && vonAegis(q));   // you touched one of them
      if (g) this._sage('AEGIS_ATTACKED', { ziel: d.spiel.bus.kennung(g, 'aegis'), ort: k });
    }
    this._drohnen(dt, k);
    for (const e of A.schritt(dt, { gesehen: this.gesehen, sicher: !!this.sicherHier && !this.gesehen, unten: k.y < -1.5 || k.y > this.boden(k.x, k.z) + 5 || k.y > 6.5, held: k })) {
      if (e.typ === 'stufe') { if (e.hoch) { d.klang.warnung(4); if (e.stufe === 3) this._sage('DISTRICT_LOCKDOWN', { ort: k }); if (e.stufe === 1) this._funk('aegis', 'Unregistered activity. A unit has been sent to verify.'); else if (e.stufe === 5) this._funk('aegis', 'Extermination protocol. All units. No more questions.'); else if (e.stufe === 6) this._funk('aegis', 'Attention. Security protocol activated. All residents are requested to leave the streets.'); } else if (e.stufe === 0) { this._sage('PLAYER_ESCAPED', { ort: k }); for (const g of G) g.gereizt = false; A.suche.neu(); d.anzeige.hinweis('They lost you', 2.4); this._funk('aegis', 'Security area cleared. Regular city operation resumes.'); } }
      else if (this._truppen() + (this.anfahrt?.wartet() || 0) - G.filter((g) => g.ruht).length + e.arten.length <= 10) this._trupp(e.arten);
    }
    this._warden(dt, G);
    if (!A.stufe) this._abzug(k);
  }
  // Helios protocol: a Warden is on you, set down by carrier; shoot it and the next one takes a while (ALARM.warden)
  _warden(dt, G) {
    const q = ALARM[this.alarm.stufe];
    if (!q.warden) { this.wardenUhr = 0; return; }
    if (G.some((g) => g.art === 'warden' && g.leben > 0 && !g.streife && !g.wacht)) { this.wardenUhr = q.warden; return; }
    if ((this.wardenUhr = (this.wardenUhr || 0) - dt) > 0) return; this.wardenUhr = q.warden;   // also the flight in
    this._carrier(['warden', 'trooper']);
  }
  // the cameras on the corners (kameras.js): only while AEGIS holds the free city
  _kameras(dt) {
    const d = this.d, an = this.w.offen && d.lauf.art === 'offen';
    this.kamerabild.zeig(an); this.gefilmt = false; if (!an) return;
    const S = d.gefecht.schlacht, stufe = this.alarm.stufe;
    this.gefilmt = this.kameras.schritt(dt, { stufe, held: d.spieler.k, sicht: (ax, ay, az, bx, by, bz) => !d.gefecht.blind && d.raum.sicht(ax, ay, az, bx, by, bz) && !S.verdeckt?.(ax, ay, az, bx, by, bz) });
    this.kamerabild.schritt(stufe);
  }
  // a camera is HELIOS property: breaking one is looked into like a shot near a patrol
  _kameraGetroffen(c, schaden) {
    const e = this.kameras.treffer(c, schaden); if (!e) return;
    const d = this.d, ort = { x: c.x, y: c.y, z: c.z };
    if (e.neu) this._sage('SUSPICIOUS_ACTIVITY', { ort });
    if (!e.tot) return;
    d.gefecht.bild.explosion(c.x, c.y + 4.5, c.z, 0.6); d.klang.explosion?.(Math.hypot(c.x - d.spieler.k.x, c.z - d.spieler.k.z), 0.6);
    this.alarm.suche.melde(ort);
  }
  // the pursuit drones (jagddrohnen.js): they fly in one after the other, and shooting them all and getting away loses them
  _drohnen(dt, k) {
    const d = this.d, A = this.alarm, q = ALARM[A.stufe], ort = A.suche.letzte || k, fern = (g) => Math.hypot(g.k.x - k.x, g.k.z - k.z);
    const D = d.gefecht.schlacht.gegner.filter((g) => g.a.jagd && g.leben > 0);
    for (const g of D) {
      g.heim = q.drohnen ? 0 : (g.heim || 0) + dt;   // called off: it climbs away
      g.irrt = fern(g) > 90 ? (g.irrt || 0) + dt : 0;
      if (g.heim > 4 || g.irrt > 5) d.entferneGegner(g);
    }
    const e = this.jagd.schritt(dt, { soll: q.drohnen || 0, nach: q.nachschub, leben: D.length, nah: D.filter((g) => fern(g) < JAGD.nah).length, gesehen: this.gesehen, abstand: Math.hypot(k.x - ort.x, k.z - ort.z) });
    if (e.verloren) A.hitze = 0;
    if (!e.eine) return;
    const w = Math.random() * 6.2832, x = ort.x + Math.cos(w) * JAGD.fern, z = ort.z + Math.sin(w) * JAGD.fern;
    d.gefecht.setze('jagddrohne', x, z, { y: k.y + 14, figur: jagdFigur });
  }
  // ground units on the field (the drones have their own count)
  _truppen() { return this.d.gefecht.lebend() - this.d.gefecht.schlacht.gegner.filter((g) => g.a.jagd).length; }
  // Suspicion: a shot near a unit at peace – the two nearest go and look, weapons down (chalk drawing never counts)
  _horchen(k) {
    const d = this.d; if (!d.eingabe.feuer || d.spiel.heldId === 'chalk' || (this.horchUhr || 0) > this.uhr) return;
    const L = d.gefecht.schlacht.gegner.filter((g) => g.leben > 0 && g.ruht && vonAegis(g)).map((g) => [Math.hypot(g.k.x - k.x, g.k.z - k.z), g]).filter(([w]) => w < HOERT).sort((a, b) => a[0] - b[0]).slice(0, 2);
    if (!L.length) return; this.horchUhr = this.uhr + 4;
    for (const [, g] of L) g.horch = { x: k.x, z: k.z, abstand: 4, blick: null, t: 9 };
    d.klang.warnung(1); this._sage('SUSPICIOUS_ACTIVITY', { ort: k });
  }
  // lost them: whoever was sent after you pulls out once you cannot see it go; the squads of the city stay (streifen.js)
  _abzug(k) {
    const d = this.d;
    for (const g of [...d.gefecht.schlacht.gegner]) if (g.fahndet && !g.streife && !g.wacht && g.leben > 0 && Math.hypot(g.k.x - k.x, g.k.z - k.z) > 55 && !d.raum.sicht(k.x, k.y + 1.6, k.z, g.k.x, g.k.y + 1.4, g.k.z)) d.entferneGegner(g);
  }
  // Nobody appears out of thin air (Justin, 31 Dec): every other squad drives up in an AEGIS transporter, the rest (and any
  // squad no road leads to) comes by carrier; the police send a car of their own along
  _trupp(arten) {
    const k = this.alarm.suche.letzte || this.d.spieler.k, A = this._fuhrpark();   // they head for where you were last seen
    if (A && !A.hat('polizei')) A.ruf('polizei', [], k);
    if (!(++this.anrufe % 2 && A && A.zahl('aegis') < ANFAHRT.hoechstens && A.ruf('aegis', arten, k))) this._carrier(arten);
  }
  _carrier(arten) { const d = this.d, k = this.alarm.suche.letzte || d.spieler.k, o = d.gefecht.ortFuerGruppe([k.x, k.z], 3) || d.gefecht.plaetze(1, [k.x, k.z], 14, 30)[0]; if (o) d.gefecht.landen(o.x, o.z, arten); }
  _fuhrpark() { const V = this.d.spiel.unterwegs?.verkehr; if (V && !this.anfahrt) this.anfahrt = new Anfahrt(V); return this.anfahrt; }
  // a transporter was hit: shooting at one gets you wanted, and a wreck is a loud thing
  _wagenGetroffen(e) {
    if (!e) return; const d = this.d, k = d.spieler.k;
    const ziel = this.d.spiel.bus.kennung(e.wagen, 'transporter');
    if (e.neu) this._sage('AEGIS_ATTACKED', { ziel, ort: e });
    if (!e.tot) return; const fern = Math.hypot(e.x - k.x, e.z - k.z);
    d.gefecht.bild.explosion(e.x, e.y + 1.2, e.z, 3.5); d.klang.explosion?.(fern, 3); d.anzeige.hinweis('Transporter down', 1.6); this._sage('VEHICLE_DESTROYED', { ziel, ort: e });
    d.gefecht.wucht(e.x, e.y + 1, e.z, 6, 60, 6, 2);
  }
  _anfahrt(dt) {
    const d = this.d, A = this._fuhrpark(), an = A && d.lauf.art === 'offen' && this.w.offen;
    d.gefecht.wagen = an ? this._ziele ||= {
      treffer: (w, s) => (w.kamera ? this._kameraGetroffen(w, s) : this._wagenGetroffen(this.anfahrt.treffer(w, s))),
      knall: (x, y, z, r, s) => { this.anfahrt.knall(x, y, z, r, s).forEach((e) => this._wagenGetroffen(e)); for (const c of this.kameras.knall(x, z, r)) if (Math.abs(c.y + 4.5 - y) < r + 1) this._kameraGetroffen(c, s); },
    } : null;
    if (!A) return; const k = d.spieler.k;
    // a transporter on patrol near somebody wanted turns on them (Justin, 31 Dec)
    if (an && this.alarm.stufe && A.zahl('aegis') < ANFAHRT.hoechstens) { const w = A.V.liste.find((q) => q.typ === 'aegis' && !q.dienst && Math.hypot(q.x - k.x, q.z - k.z) < 45); if (w) A.uebernimm(w, this._truppen() + A.wartet() + ANFAHRT.besatzung.length <= 10 ? ANFAHRT.besatzung : [], k); }
    this._anDer ||= {
      setze: (art, x, z) => { const p = { x, y: this.boden(x, z) + 0.3, z, vy: 0, r: 0.6, h: 2, boden: false }; d.raum.bewege(p, 0, 0, 1e-4); d.gefecht.setze(art, p.x, p.z); },
      aussteigen: (x, z, blick) => { const f = polizistNetz(d.leute); f.position.set(x, this.boden(x, z), z); f.rotation.y = blick + Math.PI; d.scene.add(f); return f; },   // the officer looks along −z
      einsteigen: (f) => d.scene.remove(f),
      ersatz: (fracht) => this._carrier(fracht),
      sicht: (x, y, z, tx, ty, tz) => d.raum.sicht(x, y, z, tx, ty, tz),
      turm: () => turm(d.scene), richte, turmWeg: (t) => t.weg(),
      // the shell lands where it was aimed: whoever stayed there is hit
      schuss: (von, ziel, radius, schaden) => {
        const h = d.spieler.k, fern = Math.hypot(ziel.x - h.x, ziel.z - h.z);
        d.gefecht.bild.explosion(ziel.x, ziel.y + 0.4, ziel.z, 1.6); d.klang.explosion?.(fern, 1.5);
        if (fern < radius && Math.abs(ziel.y - h.y) < 2.5) d.gefecht.eigenAua.push({ typ: 'spielerTreffer', schaden: schaden * d.gefecht.schlacht.staerke, x: von.x, z: von.z, art: 'feuer' });
      },
    };
    if (d.lauf.art !== 'offen') this.anfahrt.leere(this._anDer); else this.anfahrt.schritt(dt, d.spieler.k, this._anDer, this.alarm.stufe > 0);
  }
  // the squads that are always out (streifen.js): only in the free city once AEGIS holds it
  _streifen(dt) {
    const d = this.d, k = d.spieler.k; if (this.story || !this.w.offen || d.lauf.art !== 'offen') return;
    this.streifen.schritt(dt, k, { gegner: () => d.gefecht.schlacht.gegner, setze: (a, x, z) => d.gefecht.setze(a, x, z), entferne: (g) => d.entferneGegner(g), sieht: (x, z) => d.raum.sicht(k.x, k.y + 1.6, k.z, x, this.boden(x, z) + 1.4, z) });
  }
  // checkpoints, road blocks and the roles in the chase (einsatz.js); at Suspicion the robots turn and watch you
  _einsatztrupps(dt) {
    const d = this.d, A = this.alarm, k = d.spieler.k, G = d.gefecht.schlacht.gegner;
    if (!this.w.offen || d.lauf.art !== 'offen') return this._sperrenWeg();
    const neu = this.sperren.schritt(dt, { stufe: A.stufe, mitte: A.suche.letzte, flucht: A.suche.flucht, held: k }, this._anSperre ||= {
      setze: (a, x, z) => d.gefecht.setze(a, x, z), auf: (s) => this.sperrbild.auf(s), ab: (s) => this.sperrbild.ab(s),
      frei: (g) => { g.streife = g.runde = null; g.ruht = false; g.fahndet = true; },
      sieht: (x, z) => d.raum.sicht(d.spieler.k.x, d.spieler.k.y + 1.6, d.spieler.k.z, x, this.boden(x, z) + 1.4, z),
    });
    if (neu) { if (!ALARM[A.stufe].warden) this._funk('aegis', neu.zu ? `Road block on ${neu.name}. Nobody passes.` : `Checkpoint on ${neu.name}. Hold it.`); const V = d.spiel.unterwegs?.verkehr; if (V) V.sperren = this.sperren.L; }
    this.sperrbild.schritt(dt);
    if ((this.rollenUhr = (this.rollenUhr || 0) - dt) > 0) return; this.rollenUhr = 1;
    rollen(G.filter((g) => g.leben > 0 && !g.ruht && !g.streife && !g.wacht && vonAegis(g) && !g.a.jagd), k);
    if (A.stufe >= 2) for (const g of G) if (g.einsatzRolle === 'flanke' && !g.ruht) g.umUhr2 = 6;
    // Suspicion: whoever is at peace and can see you stops and looks (Justin's table, level 1: robots watch you)
    // somebody AEGIS or HELIOS does not like gets scanned even when nothing is going on (ansehen.js)
    const nah = A.stufe === 1 ? 30 : A.stufe ? 0 : this.ansehen?.argwohn() || 0;
    for (const g of G) if (vonAegis(g)) g.mustert = g.ruht && Math.hypot(g.k.x - k.x, g.k.z - k.z) < nah && d.raum.sicht(g.k.x, g.k.y + 1.5, g.k.z, k.x, k.y + 1.4, k.z) ? k : null;
  }
  // a unit told to cut you off runs to the crossing ahead; close to you or once there it fights like the others
  _abfang(g) {
    const A = this.alarm, S = A.suche; if (g.einsatzRolle !== 'abfangen' || A.stufe < EINSATZ.abfangAb || !S.letzte) return null;
    const k = this.d.spieler.k; if (Math.hypot(g.k.x - k.x, g.k.z - k.z) < 16) return null;
    if (g.abfang?.nr !== S.nr) { const p = abfangpunkt(S.letzte, S.flucht); g.abfang = { nr: S.nr, z: p && S._punkt(p[0], S.letzte.y, p[1]) }; }
    const z = g.abfang.z; return z && Math.hypot(z.x - g.k.x, z.z - g.k.z) > 4 ? z : null;
  }
  _sperrenWeg() { if (!this.sperren.L.length) return; this.sperren.leere({ ab: (s) => this.sperrbild.ab(s) }); }
  abschuss(g) {
    const V = this.d.spiel.volk; if (V && V.melde && g.k) V.melde('besiegt', { x: g.k.x, y: g.k.y, z: g.k.z, stark: g.boss ? 1 : 0.5 });
    if (vonAegis(g) && !g.a.jagd) this._sage('AEGIS_DESTROYED', { ziel: this.d.spiel.bus.kennung(g, 'aegis'), ort: g.k, daten: { boss: !!g.boss, wache: !!this.wacht?.includes(g), frei: !!this.w.offen && this.d.lauf.art === 'offen' } });
  }
  // races
  _rennen(q) { this.bild.erfolgWeg(); this.rennen = new Rennen(q); this.ein.ende(); this._raeumEinsatz(); this._ring(); }
  _ring() { this.bild.raeume('rennen'); const p = this.rennen && this.rennen.ziel; if (p) this.bild.ring(p[0], p[1], 'rennen'); }
  _laufen(dt, ort) {
    const R = this.rennen, d = this.d; if (!R) return; const r = R.schritt(dt, ort); if (r) this._ring(); if (r === 'ring') d.klang.sammeln();
    if (r === 'geschafft' || r === 'zeit') { this.rennen = null; d.anzeige.ziel(''); this._rennEnde(R, r === 'geschafft'); }
    else d.anzeige.ziel(`${R.d.titel} – ${R.nr} of ${R.d.punkte.length} · ${Math.max(0, R.d.zeit - R.t).toFixed(1)} s`);
  }
  _rennEnde(R, da) {
    const d = this.d, id = R.d.id;
    if (!da) { this.bild.erfolg({ kopf: 'OUT OF TIME', titel: R.d.titel, zeit: `${R.nr} / ${R.d.punkte.length}`, unten: 'Try again at the start' }); return; }
    const vor = this.w.s.rekord[id], neu = this.w.renne(id, R.t), best = this.w.s.rekord[id], m = medaille(R.d, R.t);
    // the medal's money the first time one reaches it, a little for every other finish
    const geld = !vor || MEDAILLEN.indexOf(m) > MEDAILLEN.indexOf(medaille(R.d, vor)) ? LOHN.rennen[m] : LOHN.rennenNochmal; this._sage('MISSION_COMPLETED', { ziel: id, ort: d.spieler.k, daten: { lohn: geld, vertrauen: neu ? { v: R.d.v, n: 5, nach: 3 } : null } });
    this.bild.erfolg({ kopf: 'FINISH!', titel: R.d.titel, zeit: `${R.t.toFixed(1)} s`, medaille: m, neu, unten: `${neu ? 'NEW BEST TIME' : `Best ${best.toFixed(1)} s`} · +${geld} ₵` });
    d.klang.geschafft(); this.sichere();
  }
  // AEGIS talks over the street while it holds the city; never over a fight, a call or a mission
  _ansage(dt, ort) {
    const text = (this.durchsagen ||= new Durchsagen()).schritt(dt, ort[0], ort[1], this.d.stadtBesetzt?.() && !this.alarm.stufe && !this.ein.jetzt?.da);
    if (text) this.d.welt.funk('aegis', text, 'leise');
  }
  // people call after a hero they know; METRO 9 talks about what really happened
  _stimmen(dt, ort) {
    if (!this.w.offen || this.alarm.stufe || this.ein.jetzt?.da) return; this.sag -= dt; if (this.sag > 0) return;
    if (this.radio.length) { this.sag = 26; const id = this.radio.shift(); this.w.s.gesagt.news = id; this.leben.nachricht(); this._funk('reyes', METRO[id]); return; }
    const nah = this.bild.dinge.some((q) => q.gruppe === 'leute' && weg(ort, [q.o.position.x, q.o.position.z]) < 7) || this.d.leuteNah(ort); if (!nah) { this.sag = 1; return; }
    this.sag = 34 + Math.random() * 20; this._rufen();
  }
  _flach(ort) {
    if ((this.bildNr = (this.bildNr || 0) + 1) % 2) return; const d = this.d, k = d.spieler.k, frei = d.lauf.art === 'offen'; let Z;
    if (frei) { Z = this._zeichen().filter((q) => q.zustand !== 'spaeter' || q.ziel); const n = this.w.naechstes(); if (!this.zielZeichen && !this.marke && !this.rennen && n) for (const q of Z) if (q.id === n.id) q.ziel = true; if (this.marke && !this.zielZeichen) Z.push({ id: 'marke', art: 'haupt', x: this.marke[0], z: this.marke[1], ziel: true }); }
    else Z = d.lauf.marke ? [{ id: 'm', art: 'haupt', x: d.lauf.marke[0], z: d.lauf.marke[1], ziel: true }] : [];
    for (const q of Z) q.d = weg(ort, [q.x, q.z]);
    this._fuehrung(k, ort, Z.find((q) => q.ziel && q.id !== 'ring'));
  }
}
