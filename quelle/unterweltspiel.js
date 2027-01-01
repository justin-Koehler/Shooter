// The underworld in the free city: its seven people at their corners, their pages, the envelope and its two receivers, June's
// run, Echo's tips, and the GHOST app of the phone (telefonspiel.js). Only in the free city. Rules in unterwelt.js.
import * as THREE from 'three';
import { Unterwelt, KONTAKTE, KONTAKT, STUFEN, STUFENNAME, MINT, RENNEN, TIPP, VERWISCHEN, SPENDE, rennzeit, BAHN } from './unterwelt.js';
import { zahle, finde, verkaufe, BEUTE } from './geld.js';
import { fuss } from './offenkarte.js';
import { Pitspiel } from './pitspiel.js';

export const SPEICHER = 'unterwelt';
// which bystander stands for whom (leute.js)
const FIGUR = { moth: 1, rook: 2, mint: 5, june: 4, bishop: 0, echo: 7, mercy: 3 };
const NAH = 2.4, c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '', aus = false) => `<button data-o="u-tu" data-w="${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;

export class Unterweltspiel extends Unterwelt {
  // o: the open world (offenspiel.js)
  constructor(o) { super(o.d.merk.hol(SPEICHER)); this.o = o; this.leute = []; this.da = null; this.bei = null; this.pit = new Pitspiel(o, this); }
  sichere() { this.o.d.merk.setz(SPEICHER, JSON.stringify(this.stand())); }
  // somebody the underworld takes for a HELIOS lapdog gets soup and nothing else (ansehen.js)
  get gemieden() { return (this.o.ansehen?.stufe('unterwelt') ?? 0) <= -2; }

  // the receivers of the envelope and where Echo's tip lies
  _ziele() {
    const q = this.lauf; if (!q) return [];
    if (q.art === 'brief') { const s = q.b.sonst; return [{ id: 'uw-kunde', art: 'neben', ort: q.b.ort, name: `Deliver: ${q.b.wer}`, text: `Hand over to the ${q.b.wer}` }, { id: 'uw-sonst', art: 'unbekannt', ort: this.sonstOrt(q.b), name: `Or: ${s.kontakt ? KONTAKT[s.kontakt].kurz : s.name}`, text: `Give it to ${s.kontakt ? KONTAKT[s.kontakt].kurz : s.wer.toLowerCase()} instead` }]; }
    if (q.art === 'rennen') return [{ id: 'uw-lauf', art: 'sport', ort: q.punkte[q.i], name: `June: point ${q.i + 1} of ${q.punkte.length}` }];
    return [{ id: 'uw-tipp', art: 'fund', ort: q.ort, name: 'Echo’s tip', text: 'Search the spot' }];
  }
  // for the map and the compass: the people one has met (Moth shows as a rumour before), and the running job
  zeichen() {
    const L = KONTAKTE.filter((k) => this.kennt.includes(k.id) || k.id === 'moth').map((k) => ({ id: `uw-${k.id}`, art: this.kennt.includes(k.id) ? 'neben' : 'unbekannt', x: k.ort[0], z: k.ort[1], name: this.kennt.includes(k.id) ? k.name : 'A light under the tracks' }));
    return [...L, ...this._ziele().map((z) => ({ id: z.id, art: z.art, x: z.ort[0], z: z.ort[1], name: z.name }))].map((q) => ({ ...q, zustand: this.lauf && !KONTAKT[q.id.slice(3)] ? 'aktiv' : 'verfuegbar', ziel: this.o.zielZeichen === q.id }));
  }
  schilder(ort) {
    for (const z of this.zeichen()) { const l = Math.hypot(ort[0] - z.x, ort[1] - z.z); if (l > 4 && l < (z.zustand === 'aktiv' ? 160 : 30)) this.o.bild.schild(z.id, z.art, null, z.x, z.z, 3.2); }
  }
  // the [F] prompt where the player stands, or null
  nah(k) {
    if (this.o.d.lauf.art !== 'offen') return null;
    if (this.pit.drin) return this.pit.nah(k);
    const da = (o) => Math.hypot(k.x - o[0], k.z - o[1]) < NAH && Math.abs(k.y - this.o.boden(o[0], o[1])) < 2.5;
    const z = this._ziele().find((q) => q.text && da(q.ort));
    if (z) return { text: z.text, tu: () => (z.id === 'uw-tipp' ? this._fund() : this._gib(z.id === 'uw-sonst')) };
    const p = KONTAKTE.find((q) => da(q.ort));
    return p ? { text: `Talk to ${p.kurz}`, tu: () => this.oeffne(p.id) } : null;
  }

  oeffne(id) {
    if (this.o.d.lauf.tot || this.o.wechsel?.an) return;
    this.o._halt(true); this.bei = id; if (this.triff(id)) this.sichere(); this.o.d.klang.tick(); this.zeige();
  }
  _angebot(id) {
    const h = this.o.handel, geld = h.s.bar + h.s.konto, st = this.stufe(id), belegt = this.lauf || this.o.second?.lauf ? '<p>Finish what you are doing first.</p>' : null;
    if (id === 'moth') {
      if (this.lauf?.art === 'brief') return `<p>${this.lauf.b.was}. The envelope goes to one of two people. Your choice.</p>${knopf('lass', 'Give it back', 'Moth will remember')}`;
      const b = this.brief();
      return (belegt || (b ? knopf('brief', `One package · ${c(this.briefLohn(b))}`, `${b.was}, for the ${b.wer}`) : '<p>Nothing right now. Come back later.</p>')) + (this.o.raubzug?.angebot() || '');
    }
    if (id === 'rook') { const q = this.bestellung(), hat = h.s.beute[q.teil] || 0; return knopf('teil', `${BEUTE[q.teil].name} × ${q.n} · ${c(q.lohn)}`, `You carry ${hat}`, hat < q.n); }
    if (id === 'mint') { const L = Object.entries(h.s.beute).map(([b, n]) => knopf(`weg:${b}`, `${BEUTE[b].name} × ${n}`, `Mint pays ${c(Math.round(n * BEUTE[b].preis * this._mint()))}`)); return L.join('') || '<p>Bring me something. Beaten AEGIS machines drop parts.</p>'; }
    if (id === 'june') {
      if (this.lauf?.art === 'rennen') return knopf('lass', 'Call it off', 'the fifty stays with June');
      return belegt || knopf('lauf', `Race the watch · in ${c(RENNEN.einsatz)}, out ${c(this.preisgeld())}`, `${BAHN.length + 1} points and back in ${rennzeit([...BAHN, KONTAKT.june.ort])} s. Abilities allowed.`, geld < RENNEN.einsatz);
    }
    if (id === 'echo') {
      const s = this.o.alarm.stufe, preis = s * VERWISCHEN.preis;
      const tipp = this.lauf?.art === 'tipp' ? knopf('zeig:uw-tipp', 'Show the spot on the map') : this.pause.tipp > 0 ? '<p>No fresh tips yet.</p>' : belegt || knopf('tipp', `A tip · ${c(TIPP.preis)}`, 'Something valuable lying around', geld < TIPP.preis);
      const weg = !s ? '' : st < 1 ? '<p>Lose the heat: Echo only does that for people she knows.</p>' : s > VERWISCHEN.bis ? '<p>Too hot. Echo will not touch this.</p>' : knopf('heiss', `Lose the heat · ${c(preis)}`, 'Echo feeds AEGIS a wrong trail', geld < preis);
      return tipp + weg;
    }
    if (id === 'mercy') return knopf('spende', `Give ${c(SPENDE.preis)}`, this.pause.spende > 0 ? 'Later again' : 'For the people behind the door', geld < SPENDE.preis || this.pause.spende > 0) + (st >= 1 ? knopf('suppe', 'A bowl of soup', 'Free. Full health.') : '');
    return this.pit.angebot();
  }
  _mint() { return MINT[this.stufe('mint')] * (this.o.ansehen?.beutefaktor() ?? 1); }
  zeige() {
    const k = KONTAKT[this.bei], st = this.stufe(k.id), meiden = this.gemieden && k.id !== 'mercy';
    const vertrauen = `${STUFENNAME[st]}${st < STUFEN.length - 1 ? ` · ${this.v[k.id] || 0}/${STUFEN[st + 1]} trust` : ''}`;
    const innen = `<section style="grid-column:1/-1;max-width:460px"><h3>${k.rolle}</h3><p>“${meiden ? 'Helios lapdog. Not for you.' : k.geschichte[st]}”</p><p>Looks for: ${k.will}</p>${meiden ? '' : this._angebot(k.id)}</section>`;
    this.o.karte._seite('unterwelt', k.name, vertrauen, `<div class="spalten">${innen}</div>`);
  }
  wahl(a, w) {
    const [was, x] = w.split(':'), o = this.o, d = o.d, h = o.handel;
    if (was === 'pit') { this.pit.tu(x); return; }
    const zu = (text) => { o.schliesse(); d.klang.marker(true); d.anzeige.hinweis(text, 3.5); this.sichere(); };
    if (was === 'brief') { const q = this.nimmBrief(); if (!q) return; o.zielZeichen = 'uw-kunde'; o.marke = null; if (q.b.heiss && o.w.offen) d.spiel.bus.sende('SUSPICIOUS_ACTIVITY', { ort: d.spieler.k }); zu(`For the ${q.b.wer}. You have ${q.soll} seconds`); return; }
    if (was === 'lauf') { if (h.s.bar + h.s.konto < RENNEN.einsatz || !this.starte()) return; zahle(h.s, RENNEN.einsatz, 'Race with June'); h.sichere(); o.zielZeichen = 'uw-lauf'; o.marke = null; zu(`Go! ${this.lauf.soll} seconds`); return; }
    if (was === 'tipp') { if (h.s.bar + h.s.konto < TIPP.preis || !this.tipp()) return; zahle(h.s, TIPP.preis, 'Tip from Echo'); h.sichere(); o.zielZeichen = 'uw-tipp'; o.marke = null; zu('Marked. Follow the marker'); return; }
    if (was === 'zeig') { o.zielZeichen = x; o.marke = null; zu('Marked. Follow the marker'); return; }
    if (was === 'lass') { this.lass(); this._frei(); }
    else if (was === 'teil') { const lohn = this.liefereTeil(h.s.beute); if (lohn) this._verdient(`teil_${this.nr.teil}`, lohn, { unterwelt: 4, haendler: 1 }, 0.5); }
    else if (was === 'weg' && h.s.beute[x]) { verkaufe(h.s, x, this._mint()); h.sichere(); this.vertraue('mint', 1); d.klang.sammeln(); }
    else if (was === 'heiss') { const preis = o.alarm.stufe * VERWISCHEN.preis; if (preis && zahle(h.s, preis, 'Echo, wrong trail')) { o.alarm.hitze = 0; h.sichere(); this.vertraue('echo', 1); d.anzeige.hinweis('AEGIS is looking somewhere else', 2.6); } }
    else if (was === 'spende' && h.s.bar + h.s.konto >= SPENDE.preis && this.spende()) { zahle(h.s, SPENDE.preis, 'Given to Mother Mercy'); h.sichere(); d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `spende_${this.v.mercy}`, ort: d.spieler.k, daten: { ruf: { volk: 1, unterwelt: 1 } } }); d.klang.sammeln(); }
    else if (was === 'suppe') { d.held.heile(999, true); o.toene.kaffee(); }
    this.sichere(); this.zeige();
  }
  // pay for a job, and what the groups think of it
  _verdient(ziel, lohn, ruf, lohnNach) { const d = this.o.d; d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `schwarz_${ziel}`, ort: d.spieler.k, daten: { lohn, lohnNach, ruf } }); d.klang.geschafft(); this.sichere(); this.o.sichere(); }
  _gib(sonst) {
    const q = this.lauf, r = this.gib(sonst); if (!r) return;
    const s = q.b.sonst;
    this.o.d.anzeige.rede(sonst ? (s.kontakt ? KONTAKT[s.kontakt].kurz : s.wer) : q.b.wer, sonst ? s.satz : r.spaet ? 'You are late. Half.' : 'Good. You did not look. I like that.', 3.6);
    this._frei(); this._verdient(this.nr.brief, r.lohn, r.ruf, 2.5);
  }
  _fund() {
    const q = this.lauf; if (q?.art !== 'tipp') return;
    this.lauf = null; this._frei(); const h = this.o.handel; finde(h.s, q.fund); h.sichere(); this.o.d.klang.sammeln(); this.o.d.anzeige.hinweis(`Found: ${BEUTE[q.fund].name}`, 2.6);
  }
  _frei() { if (/^uw-/.test(this.o.zielZeichen || '')) { this.o.zielZeichen = null; this.o.marke = null; } this.o.bild.raeume('unterwelt-ziel'); this.da = null; }

  // the GHOST app of the phone: who one knows and what is running
  ghost() {
    if (!this.kennt.length) return '<p>No contacts. They say a light burns under the tracks west of Station 9.</p>';
    const laeuft = this._ziele().map((z) => knopf(`zeig:${z.id}`, fuss(z.name), 'Show on map')).join('');
    const L = KONTAKTE.filter((k) => this.kennt.includes(k.id)).map((k) => knopf(`zeig:uw-${k.id}`, k.kurz, `${STUFENNAME[this.stufe(k.id)]} · ${k.rolle}`)).join('');
    return `${laeuft ? `<h3>Running</h3>${laeuft}` : ''}<h3>Contacts</h3>${L}`;
  }

  // the corner of a contact: a crate with a lamp on it
  _ecke(k) {
    const g = new THREE.Group(), kiste = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.5), new THREE.MeshStandardMaterial({ color: '#9a6f4a', roughness: 0.9 })), lampe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.2, 10), new THREE.MeshBasicMaterial({ color: '#ffb14a' }));
    const kappe = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.09, 10), new THREE.MeshStandardMaterial({ color: '#22252f', roughness: 0.6 }));
    kiste.position.y = 0.28; kiste.castShadow = true; lampe.position.y = 0.65; kappe.position.y = 0.79; g.add(kiste, lampe, kappe);
    const B = this.o.bild; B.ort(g, k.ort[0] + 0.9, k.ort[1], 0.3); return B._dazu(g, null, 'unterwelt');
  }
  _person(ort, i, gruppe) { const B = this.o.bild; return B.steht(B.mensch(ort[0], ort[1], i, { gruppe })); }
  // only while the city is free
  schritt(dt, ort) {
    super.schritt(dt); this.pit.schritt(dt); const B = this.o.bild, q = this.lauf;
    if (!this.leute.length || !B.dinge.includes(this.leute[0])) this.leute = KONTAKTE.flatMap((k) => [this._person(k.ort, FIGUR[k.id], 'unterwelt'), this._ecke(k)]);   // a mission or a new run clears the figures
    if (q?.art === 'brief' && (!this.da || !B.dinge.includes(this.da[0]))) this.da = [q.b, ...(q.b.sonst.kontakt ? [] : [q.b.sonst])].map((z, i) => this._person(z.ort, i + 5, 'unterwelt-ziel'));
    const r = this.rennschritt(ort);
    if (r === 'weiter') this.o.d.klang.marker(true);
    else if (r === 'gewonnen') { this._frei(); this.o.d.anzeige.rede('June', 'Stopped the watch. Here.', 3); this._verdient(`rennen_${this.v.june}`, this.preisgeld(), { unterwelt: 4 }, 2); }
    else if (r === 'verloren') { this._frei(); this.o.d.klang.marker(false); this.o.d.anzeige.hinweis('Too slow. June keeps the fifty', 3); this.sichere(); }
  }
}
