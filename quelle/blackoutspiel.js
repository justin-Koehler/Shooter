// HEIST 05 in the free city: Rook's price, the gate of the power plant, three breakers under arcs and a live floor, the city
// going dark, the reserve cell and the emergency crew, the way out on foot and Moth's table. Rules in blackout.js, the hall in
// blackoutbild.js. It hangs in the first heist (raubzugspiel.js) like the other jobs.
import { sage } from './raubsprache.js';
import { Blackout, HILFEN, STELLEN, BOGEN, BODENPLATTE, WAHLEN, bogenZ, bogenTrifft, platte, platteTrifft } from './blackout.js';
import { halle, torNetz, markenOrt, BREIT, TIEF, HOCH } from './blackoutbild.js';
import { KONTAKT } from './unterwelt.js';
import { ALARM } from './offenplan.js';
import { NACHRICHT_NACH } from './raubzug.js';

export const MITTE = [-130, -90], BODEN = -30;
const [X, Z] = MITTE, EINGANG = [X, Z + TIEF - 2];
// the gate in the street [x, z] and where its face looks: the back wall of the warehouses on the courtyard, facing east
export const TOR = [-45.85, -6], TORDREH = Math.PI / 2;
const c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '') => `<button data-o="r-tu" data-w="h5-${w}"><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;

export class Blackoutspiel extends Blackout {
  constructor(o, gespeichert) {
    super(gespeichert); this.o = o; this.raum = null; this.feinde = []; this.kaesten = []; this.nachricht = 0; this.tor = null;
    // for trying things out on the own machine only (?raub=strom)
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG && new URLSearchParams(location.search).get('raub') === 'strom') { this.stufe = 'tor'; this.hilfe = 'stiefel'; }
  }
  get haelt() { return this.stufe === 'drin'; }

  ziele() {
    if (this.stufe === 'tipp') return [{ id: 'raub-rook', ort: KONTAKT.rook.ort, name: 'Ask Rook about the power plant' }];
    if (this.stufe === 'tor') return [{ id: 'raub-kraftwerk', ort: TOR, name: 'Brooklyn Power Plant' }];
    if (this.stufe === 'wahl') return [{ id: 'raub-moth5', ort: KONTAKT.moth.ort, name: 'Bring the reserve cell to Moth' }];
    return [];
  }

  // ---------- the [F] prompt ----------
  nah(k) {
    const da = (p, r) => Math.hypot(k.x - p[0], k.z - p[1]) < r && Math.abs(k.y - this.o.boden(p[0], p[1])) < 2.5;
    if (this.stufe === 'tipp' && da(KONTAKT.rook.ort, 2.6)) return { text: 'Pay Rook for the way in', tu: () => this.oeffne('prep') };
    if (this.stufe === 'wahl' && da(KONTAKT.moth.ort, 2.6)) return { text: 'Put the reserve cell on the table', tu: () => this.oeffne('wahl') };
    if (this.stufe === 'tor' && da(TOR, 2.6)) return { text: 'Lift the gate', tu: () => this.o._blende(() => this._hinein()) };
    if (this.stufe === 'drin' && this.phase === 'raus' && Math.hypot(k.x - EINGANG[0], k.z - EINGANG[1]) < 2.6) return { text: 'Get out', tu: () => this.o._blende(() => this._hinaus()) };
    return null;
  }

  // ---------- pages ----------
  angebot() {
    if (!this.stufe) return `<p>“HELIOS throttles the poor blocks and keeps a reserve cell charged at the plant. Pull the plug. All of it.”</p>${knopf('start', 'Heist: Blackout', 'A power plant, and the whole city goes dark. 6,500 ₵')}`;
    if (this.stufe === 'fertig') return `<p>Blackout is done.</p>${this.o.raubzug.gala.angebot()}`;
    return `<p>Blackout is running: ${this.ziele()[0]?.name || 'get out of the plant'}.</p>`;
  }
  oeffne(seite) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.o.raubzug.seite = `h5-${seite}`; this.o.d.klang.tick(); this.o.raubzug.zeige(); }
  zeige(seite) {
    const blatt = (titel, unter, innen) => this.o.karte._seite('unterwelt', titel, unter, `<div class="spalten"><section style="grid-column:1/-1;max-width:460px">${innen}</section></div>`);
    if (seite === 'h5-prep') blatt('Rook', 'The gate, and one favour on top', `<p>“I built half that switch room. Two breakers, then the main. The cell is by the gate and it will not unlock while the grid is up.”</p>${Object.entries(HILFEN).map(([id, h]) => knopf(`hilfe:${id}`, h.titel, h.unter)).join('')}`);
    else blatt('Mara “Moth” Velez', 'Enough power for a whole winter, in a barrel', `<p>“The city is black and you are glowing. Where does it go?”</p>${WAHLEN.map((w) => knopf(`wahl:${w.id}`, `${w.titel} · ${c(w.lohn)}`, w.unter)).join('')}`);
  }
  tu(w) {
    const [was, x] = w.split(':'), o = this.o, d = o.d;
    if (was === 'start') { if (!this.starte()) return; o.schliesse(); this._weiter('Rook knows the grid. Find Rook'); d.klang.marker(true); return; }
    if (was === 'hilfe') { if (!this.vorbereite(x)) return; o.schliesse(); sage(d, 'Rook', HILFEN[x].satz, 4); this._weiter('Go to the Brooklyn Power Plant'); return; }
    if (was !== 'wahl') return;
    const q = this.entscheide(x); if (!q) return;
    o.schliesse(); this._licht(); o.raubzug._frei(); o.raubzug.sichere();
    for (const [k, n] of Object.entries(q.trauen)) o.unterwelt.vertraue(k, n); o.unterwelt.sichere();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `raubzug_strom_${x}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 4, ruf: q.ruf } });
    sage(d, 'Moth', q.moth, 4.5); d.klang.geschafft(); this.nachricht = NACHRICHT_NACH; o.sichere();
  }
  _weiter(text) { this.o.raubzug._weiter(text); }

  // the city's power follows the job: dark from the main switch to the decision, afterwards the time of day it had before
  _licht() {
    const d = this.o.d;
    if (this.dunkel) { if (d.spiel.zeit !== 'stromlos') { this.vorher = d.spiel.zeit; d.setzeZeit('stromlos'); this.o.raubzug.sichere(); } return; }
    if (!this.vorher) return;
    if (d.spiel.zeit === 'stromlos') d.setzeZeit(this.vorher);
    this.vorher = null; this.o.raubzug.sichere();
  }

  // ---------- in and out ----------
  _hinein() {
    const o = this.o, d = o.d; if (d.lauf.tot || d.lauf.art !== 'offen' || !this.hinein()) return;
    o.raubzug._frei(); o.raubzug.sichere(); o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu();
    this._raumAuf();
    d.spieler.setzeOrt(...EINGANG, 0, BODEN + 0.1); d.klang.donner(false);
    sage(d, 'Rook', STELLEN.west.satz, 5);
  }
  _raumAuf() {
    const d = this.o.d, raum = d.raum, kasten = (x0, x1, z0, z1, y0 = BODEN, y1 = BODEN + HOCH) => { const b = { x0, x1, z0, z1, y0, y1, art: 'beton' }; raum.dazu(b); this.kaesten.push(b); };
    this.grube = { x0: X - BREIT - 1, x1: X + BREIT + 1, z0: Z - TIEF - 1, z1: Z + TIEF + 1, tief: -BODEN }; raum.gruben.push(this.grube);
    for (const s of [-1, 1]) { kasten(X + s * BREIT - (s < 0 ? 1 : 0), X + s * BREIT + (s > 0 ? 1 : 0), Z - TIEF, Z + TIEF); kasten(X - BREIT, X + BREIT, Z + s * TIEF - (s < 0 ? 1 : 0), Z + s * TIEF + (s > 0 ? 1 : 0)); }
    kasten(X - BREIT - 1, X + BREIT + 1, Z - TIEF - 1, Z + TIEF + 1, BODEN + HOCH, -0.05);   // the ceiling reaches up to the ground above
    for (const s of [-1, 1]) kasten(X + s * 3.4 - 1.25, X + s * 3.4 + 1.25, Z - 10.1, Z - 2.9, BODEN, BODEN + 2.4);   // the turbines
    kasten(X - 0.65, X + 0.65, Z + 7.95, Z + 9.25, BODEN, BODEN + 1.2);                                                  // the cell
    this.raum = halle(X, BODEN, Z, !['niedrig', 'kartoffel'].includes(d.spiel.stufe));
    this.deko = this.o.bild._dazu(this.raum.g, null, 'kraftwerk'); this.deko.eigen = true;
    this.bogenZeit = 0; this.plattenZeit = 0; this.welle = 0;
  }
  _raumZu() {
    const d = this.o.d, raum = d.raum;
    this.feinde.forEach((g) => d.entferneGegner(g)); this.feinde = [];
    for (const b of this.kaesten) raum.raus(b); this.kaesten = [];
    const i = raum.gruben.indexOf(this.grube); if (i >= 0) raum.gruben.splice(i, 1);
    this.o.bild.raeume('kraftwerk'); this.raum = null;
  }
  // back up into the street in front of the gate
  _vorDasTor() { const x = TOR[0] + Math.sin(TORDREH) * 1.6, z = TOR[1] + Math.cos(TORDREH) * 1.6; this.o.d.spieler.setzeOrt(x, z, TORDREH + Math.PI, this.o.boden(x, z) + 0.3); }
  _hinaus() {
    if (!this.hinaus()) return;
    const o = this.o, d = o.d; this._raumZu(); this._vorDasTor(); o.alarm.tat(ALARM[3].ab + 6);
    sage(d, 'Rook', 'Every window in Brooklyn is black. AEGIS is not. Lose them on foot!', 4.5);
  }
  halt() {
    const drin = this.stufe === 'drin', ab = this.abbruch();
    if (drin) { this._raumZu(); this._vorDasTor(); }
    // a mission or the menu takes over: its own sky, not ours
    const dunkel = !!this.vorher; if (dunkel) { if (this.o.d.spiel.zeit === 'stromlos') this.o.d.setzeZeit(this.vorher); this.vorher = null; }
    if (ab || dunkel) this.o.raubzug.sichere(); return ab;
  }

  // ---------- the hall, step by step ----------
  _setze(art, x, z) { const d = this.o.d, g = d.gefecht.setze(art, x, z, { y: BODEN + 0.1 }); g.gereizt = true; g.boden0 = BODEN; this.feinde.push(g); return g; }
  _lebend() { const L = this.o.d.gefecht.schlacht.gegner; return (this.feinde = this.feinde.filter((g) => g.leben > 0 && L.includes(g))).length; }
  _weh(schaden, x, z) { const d = this.o.d; d.gefecht.eigenAua.push({ typ: 'spielerTreffer', schaden: this.schutz(schaden), x, z, art: 'schlag' }); d.spieler.beben = 0.6; d.klang._stoss?.(0.25, 2400, 0.12, 'highpass', 1); }
  // what begins with the next phase
  _naechste() {
    const d = this.o.d, q = STELLEN[this.phase];
    d.klang.geschafft(); this.bogenZeit = 0; this.plattenZeit = 0;
    if (q && this.phase !== 'zelle') sage(d, 'Rook', q.satz, 5);
    if (this.phase === 'ost') { this._setze('hound', X - 2, Z - 13); this._setze('trooper', X + 2, Z - 13); d.klang.warnung(2); }
    if (this.phase === 'zelle') { d.klang.donner(true); d.spieler.beben = 1.2; sage(d, 'Rook', `Lights out. All of them. ${q.satz}`, 6); }
    if (this.phase === 'notdienst') this._welle();
  }
  // the emergency crew: two waves, then it is over
  _welle() {
    const d = this.o.d, wenig = this.hilfe === 'plan';
    const wer = this.welle++ ? [['warden', 0, -12], ...(wenig ? [] : [['trooper', 5, -12]])] : [['trooper', -3, -12], ['trooper', 3, -12], ['hound', -5, 0], ...(wenig ? [] : [['hound', 5, 0]])];
    for (const [art, x, z] of wer) this._setze(art, X + x, Z + z);
    d.klang.warnung(3); sage(d, 'Rook', this.welle > 1 ? 'The shift boss. Big one. Put it down!' : 'Emergency crew. They see in the dark, you do not need to. Hold them off!', 4);
  }
  _gefahren(dt) {
    const d = this.o.d, k = d.spieler.k, R = this.raum, p = this.phase, x = k.x - X, z = k.z - Z, hoch = k.y - BODEN;
    const bogen = p === 'west' || p === 'haupt', boden = p === 'ost' || p === 'haupt';
    R.bogen.visible = bogen;
    if (bogen) {
      this.bogenZeit += dt; R.bogen.position.set(X, BODEN, Z + bogenZ(this.bogenZeit, TIEF)); R.bogen.scale.y = 0.7 + Math.random() * 0.6;
      if ((this.bogenRuhe = (this.bogenRuhe || 0) - dt) <= 0 && this.bogenZeit > 1.5 && bogenTrifft(this.bogenZeit, TIEF, z, hoch)) { this.bogenRuhe = 1; this.halten = 0; this._weh(BOGEN.schaden, k.x, R.bogen.position.z); }
    }
    let an = { warnt: 0, scharf: 0 };
    if (boden) {
      this.plattenZeit += dt; an = platte(this.plattenZeit);
      if ((this.plattenRuhe = (this.plattenRuhe || 0) - dt) <= 0 && platteTrifft(this.plattenZeit, x, hoch)) { this.plattenRuhe = BODENPLATTE.takt / 2; this.halten = 0; this._weh(BODENPLATTE.schaden, X, k.z); }
    }
    R.platten.forEach((q, i) => { const s = i ? 1 : -1; q.visible = an.warnt === s || an.scharf === s; q.material.opacity = an.scharf === s ? 0.4 + Math.random() * 0.2 : 0.08 + 0.08 * Math.sin(this.plattenZeit * 18); });
  }

  schritt(dt) {
    const o = this.o, d = o.d, k = d.spieler.k;
    if (this.nachricht > 0 && (this.nachricht -= dt) <= 0) sage(d, 'Metro 9', WAHLEN.find((w) => w.id === this.wahl).news, 7);
    this._licht();
    // the gate stands in the street once Rook has named it
    if (this.stufe && this.stufe !== 'tipp' && !o.bild.dinge.includes(this.tor)) {
      const t = torNetz(); t.position.set(TOR[0], o.boden(...TOR), TOR[1]); t.rotation.y = TORDREH; this.tor = o.bild._dazu(t, null, 'kraftwerk-tor'); this.tor.eigen = true;
    }
    if (this.stufe === 'flucht') { if (this.entkommen(Math.hypot(k.x - TOR[0], k.z - TOR[1]), o.alarm.stufe)) this._weiter('You lost them. Take the cell to Moth'); return; }
    if (this.stufe !== 'drin') return;
    // carried off from outside (map, phone)
    if (k.y > BODEN + HOCH + 1 || Math.abs(k.x - X) > BREIT + 1 || Math.abs(k.z - Z) > TIEF + 1) { this.abbruch(); this._raumZu(); this._licht(); return; }
    o.ein.pause = Math.max(o.ein.pause, 40);
    const lebend = this._lebend(); for (const g of this.feinde) g.gereizt = true;
    const R = this.raum, q = this.stelle, ort = markenOrt(this.phase, X, Z);
    R.licht(this.dunkel);
    for (const [id, h] of Object.entries(R.hebel)) h.rotation.x = STELLEN[this.phase] && ['west', 'ost', 'haupt'].indexOf(id) >= ['west', 'ost', 'haupt'].indexOf(this.phase) && this.phase !== 'zelle' ? 0.35 : 2.4;
    R.zelle.visible = !['notdienst', 'raus'].includes(this.phase); R.zelle.rotation.y += dt;
    R.marke.visible = !!ort; if (ort) { R.marke.position.set(ort[0], BODEN + 0.05, ort[1]); R.marke.rotation.z += dt; }
    this._gefahren(dt);
    if (this.phase === 'notdienst' && lebend === 0) { if (this.welle < 2) { this._welle(); return; } if (this.besiegt(0)) { d.klang.geschafft(); sage(d, 'Rook', 'Clear. Back to the gate, now.', 4); } return; }
    if (!q) return;
    if (this.halte(dt, k.x - X, k.z - Z, d.spiel.heldId)) { d.funken(k.x, k.y + 1, k.z); this._naechste(); }
    else if (this.halten > 0) { d.anzeige.hinweis(`${q.was} · ${Math.ceil(this.dauer(d.spiel.heldId) - this.halten)}`, 0.3); if (Math.random() < dt * 10) d.funken(k.x, k.y + 0.4, k.z); }
    else if ((this.sagUhr = (this.sagUhr || 0) - dt) <= 0) { this.sagUhr = 8; d.anzeige.hinweis(`${q.was}: stand in the glowing circle`, 2.5); }
  }
}
