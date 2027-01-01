// HEIST 01 in the free city: the three visits, the team at Station 9, the Meridian Bank under a rift (moving walls, AEGIS,
// trapped customers, a task for each hero, the dial, the vault), the way out on foot and the decision at Moth's table.
// Rules and lines in raubzug.js.
import * as THREE from 'three';
import { Raubzug, BETROFFENE, BETROFFEN, TREFF, HELDENSAETZE, AUFGABEN, ZIVILISTEN, ZIFFERN, RAD, BEUTEORTE, TRUPPS, WAHLEN, NACHRICHT_NACH, inDerBank } from './raubzug.js';
import { BANK, FL, setzeTresor } from './stadt_bank.js';
import { risswand } from './risswand.js';
import { KONTAKT } from './unterwelt.js';
import { Metallspiel } from './schwermetallspiel.js';
import { Gueterspiel } from './gueterzugspiel.js';
import { Sammlerspiel } from './sammlerspiel.js';
import { Blackoutspiel } from './blackoutspiel.js';
import { Galaspiel } from './galaspiel.js';
import { Godspiel } from './godspiel.js';
import { ALARM } from './offenplan.js';

export const SPEICHER = 'raubzug';
const NAH = 2.4, DOOR = [-18.9, -55.5];
const c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '', aus = false) => `<button data-o="r-tu" data-w="${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;
// the walls the rift moves through the hall [x0, x1, z0, z1, phase]; the third one blocks the jammed door until Funke cuts it
const WAENDE = [[-23.6, -20.6, -61.2, -60.8, 0], [-17.2, -14.2, -64.4, -64, 0.5]], TUER = [-24.7, -22.9, -73.55, -73.25];
const fest = new WeakMap();   // collision boxes, once per room: sunk below the ground while nothing stands there

export class Raubzugspiel extends Raubzug {
  // o: the open world (offenspiel.js)
  constructor(o) {
    super(o.d.merk.hol(SPEICHER)); this.o = o; this.figuren = null; this.feinde = []; this.wand = null; this.t = 0; this.nachricht = 0;
    let s = {}; try { s = JSON.parse(o.d.merk.hol(SPEICHER)) || {}; } catch { /* nothing kept yet */ }
    this.metall = new Metallspiel(o, s.metall); this.fracht = new Gueterspiel(o, s.fracht); this.sammler = new Sammlerspiel(o, s.sammler); this.strom = new Blackoutspiel(o, s.strom); this.gala = new Galaspiel(o, s.gala); this.god = new Godspiel(o, s.god);   // heists 02 to 07, kept in the same entry
    // for trying things out on the own machine only (?raub=besuche|team|bank|wahl; metall, fracht, museum, strom, gala, god)
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG) { const s = new URLSearchParams(location.search).get('raub'); if (['besuche', 'team', 'bank', 'wahl'].includes(s)) this.stufe = s; }
  }
  sichere() { this.o.d.merk.setz(SPEICHER, JSON.stringify({ ...this.stand(), metall: this.metall.stand(), fracht: this.fracht.stand(), sammler: this.sammler.stand(), strom: this.strom.stand(), gala: this.gala.stand(), god: this.god.stand() })); }
  // the alarm system stays outside while the fight is in the bank; its chase takes over on the way out
  get haelt() { return this.stufe === 'drin' && this.drin.phase !== 'flucht' || this.metall.haelt || this.fracht.haelt || this.sammler.haelt || this.strom.haelt || this.gala.haelt || this.god.haelt; }
  // one of the jobs is on: no travelling away
  get beschaeftigt() { return this.stufe === 'drin' || this.metall.haelt || this.fracht.haelt || this.sammler.haelt || this.strom.haelt || this.gala.haelt || this.god.haelt; }
  // down in a hall under the city: that spot is not where one was
  get unten() { return this.sammler.haelt || this.strom.haelt || this.gala.haelt || this.god.haelt; }

  // ---------- where to go ----------
  _ziele() { return this._bankZiele().concat(this.metall.ziele(), this.fracht.ziele(), this.sammler.ziele(), this.strom.ziele(), this.gala.ziele(), this.god.ziele()); }
  _bankZiele() {
    if (this.stufe === 'besuche') return BETROFFENE.filter((b) => !this.besucht.includes(b.id)).map((b) => ({ id: `raub-${b.id}`, ort: b.ort, name: `Visit ${b.wer}` }));
    if (this.stufe === 'team') return [{ id: 'raub-team', ort: TREFF, name: 'Gather the team at Station 9' }];
    if (this.stufe === 'bank') return [{ id: 'raub-bank', ort: DOOR, name: 'Meridian Bank' }];
    if (this.stufe === 'wahl') return [{ id: 'raub-moth', ort: KONTAKT.moth.ort, name: 'Bring it to Moth' }];
    return [];
  }
  zeichen() { return this._ziele().map((z) => ({ id: z.id, art: 'neben', x: z.ort[0], z: z.ort[1], name: z.name, zustand: 'aktiv', ziel: this.o.zielZeichen === z.id })); }
  schilder(ort) { for (const z of this._ziele()) { const l = Math.hypot(ort[0] - z.ort[0], ort[1] - z.ort[1]); if (l > 4 && l < 160) this.o.bild.schild(z.id, 'neben', null, z.ort[0], z.ort[1], 3.2); } }
  _weiter(text) {
    const z = this._ziele()[0]; this._frei(); if (z) this.o.zielZeichen = z.id; this.o.marke = null; this.sichere(); if (text) this.o.d.anzeige.hinweis(text, 4);
  }
  _frei() { if (/^raub-/.test(this.o.zielZeichen || '')) { this.o.zielZeichen = null; this.o.marke = null; } }

  // ---------- talking and pressing ----------
  // the [F] prompt where the player stands, or null
  nah(k) {
    if (this.o.d.lauf.art !== 'offen') return null;
    const m = this.metall.nah(k) || this.fracht.nah(k) || this.sammler.nah(k) || this.strom.nah(k) || this.gala.nah(k) || this.god.nah(k); if (m) return m;
    const da = (o, r = NAH) => Math.hypot(k.x - o[0], k.z - o[1]) < r && Math.abs(k.y - this.o.boden(o[0], o[1])) < 2.5;
    if (this.stufe === 'team' && da(TREFF, 3)) return { text: 'Plan the job', tu: () => this.oeffne('team') };
    if (this.stufe === 'wahl' && da(KONTAKT.moth.ort)) return { text: 'Show Moth the bag', tu: () => this.oeffne('wahl') };
    if (this.stufe === 'bank' && inDerBank(k.x, k.z, 3)) return { text: 'Start the job', tu: () => this._hinein() };
    const b = BETROFFENE.find((q) => da(q.ort));
    if (b && this.stufe === 'besuche' && !this.besucht.includes(b.id)) return { text: `Listen to ${b.wer}`, tu: () => this._besuch(b.id) };
    if (b && this.stufe === 'fertig') return { text: `Talk to ${b.wer}`, tu: () => this.o.d.anzeige.rede(b.wer, b.dank[this.wahl], 4.5) };
    if (this.stufe !== 'drin') return null;
    const q = this.drin, d = this.o.d;
    if (q.phase === 'tresor' && da(RAD)) return { text: 'Turn the vault dial', tu: () => this.oeffne('rad') };
    if (q.phase === 'hinten') {
      const a = AUFGABEN.find((x) => !q.getan.includes(x.id) && x.held !== d.spiel.heldId && da(x.ort));
      if (a) return { text: `Switch to ${d.name(a.held)}`, tu: () => { this.o._blende(() => d.waehleHeld(a.held)); } };
    }
    return null;
  }
  _besuch(id) {
    const b = BETROFFEN[id], d = this.o.d; if (!this.besuche(id)) return;
    d.anzeige.rede(b.wer, b.satz[0], 4); this.o._spaeter(4.2, () => d.anzeige.rede(b.wer, b.satz[1], 4.5)); d.klang.marker(true);
    this._weiter(this.stufe === 'team' ? 'That is all three. Meet the others at Station 9' : `${this.besucht.length} of ${BETROFFENE.length} heard`);
  }

  // ---------- pages ----------
  // what Moth says about it on her page (unterweltspiel.js)
  angebot() {
    if (!this.o.w.offen) return '';
    if (!this.stufe) return `<p>“Meridian froze half the street. Security measure, they say. HELIOS moved the money. I want it back.”</p>${knopf('start', 'Heist: The Last Withdrawal', 'Three visits, your team, the bank. 800 to 8,000 ₵')}`;
    if (this.stufe === 'fertig') return `<p>The Last Withdrawal is done.</p>${this.metall.angebot()}`;
    return `<p>The Last Withdrawal is running: ${this._bankZiele()[0]?.name || 'get out of the bank'}.</p>`;
  }
  oeffne(seite) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.seite = seite; this.o.d.klang.tick(); this.zeige(); }
  zeige() {
    const d = this.o.d, blatt = (titel, unter, innen) => this.o.karte._seite('unterwelt', titel, unter, `<div class="spalten"><section style="grid-column:1/-1;max-width:460px">${innen}</section></div>`);
    if (this.seite?.startsWith('h2-')) { this.metall.zeige(this.seite); return; }
    if (this.seite?.startsWith('h3-')) { this.fracht.zeige(this.seite); return; }
    if (this.seite?.startsWith('h4-')) { this.sammler.zeige(this.seite); return; }
    if (this.seite?.startsWith('h5-')) { this.strom.zeige(this.seite); return; }
    if (this.seite?.startsWith('h6-')) { this.gala.zeige(this.seite); return; }
    if (this.seite?.startsWith('h7-')) { this.god.zeige(this.seite); return; }
    if (this.seite === 'team') {
      const L = this.o.helden();
      blatt('The team', 'Everybody comes. Who goes in first?', `<h3>Around the table</h3>${L.map((h) => `<p><b>${d.name(h)}:</b> “${HELDENSAETZE[h] || 'Ready.'}”</p>`).join('')}<h3>Lead</h3>${L.map((h) => knopf(`team:${h}`, d.name(h), 'You start as this hero. Switch inside where the job asks for another')).join('')}`);
    } else if (this.seite === 'rad') {
      const z = this.zahlen();
      blatt('Vault dial', 'Three rings. The founder’s order is in the ledger.', `<p>“First what you saved, then where you sleep, then where you work.”</p><p>Your notes: ${BETROFFENE.map((b) => `${b.wer}: “${b.satz[0]}”`).join(' · ')}</p>${z.map((n, i) => knopf(`dreh:${i}`, `Ring ${i + 1}: ${n}`, 'Turn')).join('')}${knopf('pruefe', 'Pull the handle')}`);
    } else if (this.seite === 'wahl') {
      blatt('Mara “Moth” Velez', '8,000 ₵ and a HELIOS data capsule', `<p>“You did it. Now the part that says who you are.”</p>${WAHLEN.map((w) => knopf(`wahl:${w.id}`, `${w.titel} · ${c(w.lohn)}`, w.unter)).join('')}`);
    }
  }
  tu(w) {
    if (w.startsWith('h2-')) { this.metall.tu(w.slice(3)); return; }
    if (w.startsWith('h3-')) { this.fracht.tu(w.slice(3)); return; }
    if (w.startsWith('h4-')) { this.sammler.tu(w.slice(3)); return; }
    if (w.startsWith('h5-')) { this.strom.tu(w.slice(3)); return; }
    if (w.startsWith('h6-')) { this.gala.tu(w.slice(3)); return; }
    if (w.startsWith('h7-')) { this.god.tu(w.slice(3)); return; }
    const [was, x] = w.split(':'), o = this.o, d = o.d;
    if (was === 'start') { if (!this.starte()) return; o.schliesse(); this._weiter('Three people lost their money. Hear them out'); d.klang.marker(true); return; }
    if (was === 'team') { if (!this.team(x)) return; o.schliesse(); if (x !== d.spiel.heldId) o._blende(() => d.waehleHeld(x)); this._weiter('The team is set. Go to the Meridian Bank'); d.anzeige.rede(d.name(x), HELDENSAETZE[x], 4); return; }
    if (was === 'dreh') { this.drehe(+x); d.klang.tick(); this.zeige(); return; }
    if (was === 'pruefe') { o.schliesse(); if (this.pruefe()) this._auf(); else { d.klang.marker(false); d.anzeige.hinweis('Wrong order. The bank calls AEGIS', 3); this._trupp('alarm'); } return; }
    if (was === 'wahl') this._ende(x);
  }
  _ende(id) {
    const o = this.o, d = o.d, q = this.entscheide(id); if (!q) return;
    o.schliesse(); this._frei(); this.sichere();
    for (const [k, n] of Object.entries(q.trauen)) o.unterwelt.vertraue(k, n); o.unterwelt.sichere();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `raubzug_${id}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 4, ruf: q.ruf } });
    d.anzeige.rede('Moth', q.moth, 4.5); d.klang.geschafft(); this.nachricht = NACHRICHT_NACH; o.sichere();
  }

  // ---------- the break-in ----------
  _hinein() {
    if (!this.hinein()) return;
    const o = this.o, d = o.d; this._frei(); this.sichere(); o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu();
    setzeTresor(true); d.spieler.beben = 1.2; d.bild.schlag(); d.klang.donner(true);
    d.anzeige.rede('Moth', 'The bank is folding in on itself. Get the customers out first!', 4);
    ZIVILISTEN.forEach(([x, z], i) => this._griff(`zivil${i}`, 'mensch', x, z, 'Help them out', 1.4));
    this._trupp('halle');
  }
  _griff(id, was, x, z, taste, dauer) { const h = this.o.griffe.dazu(was, x, z, { gruppe: 'raubzug', knopf: taste, dauer }); h.raub = id; this.o.bild.handgriff(h); }
  _trupp(name) {
    const d = this.o.d;
    for (const [art, x, z] of TRUPPS[name]) { const g = d.gefecht.setze(art, x, z, { y: FL + 0.1 }); g.gereizt = true; this.feinde.push(g); }
    d.klang.warnung(3);
  }
  _lebend() { const L = this.o.d.gefecht.schlacht.gegner; return (this.feinde = this.feinde.filter((g) => g.leben > 0 && L.includes(g))).length; }
  _bildWeg(h) { const p = this.o.bild.zu.get(h.id); if (p) this.o.bild.weg(p); }   // a door has no figure of its own
  // something of the job was held to the end (offenspiel.js _getan)
  getan(h) {
    const o = this.o, d = o.d;
    if (h.raub.startsWith('zivil')) {
      this.gerettet(); const p = o.bild.zu.get(h.id), B = o.bild; d.klang.sammeln();
      d.anzeige.rede('Customer', 'The floor moved. Thank you.', 2.4);
      if (p) { p.gruppe = 'raubzug-raus'; p.fig.userData.hocke?.(false); B.geht(p, [-18.9, -58.4], 2.6, () => B.geht(p, [-18.9, -50], 2.6)); }
      return;
    }
    this._bildWeg(h);
    const a = AUFGABEN.find((x) => x.id === h.raub);
    if (a) { if (!this.aufgabe(a.id)) return; d.anzeige.rede(d.name(a.held), a.fertig, 4); if (this.drin.getan.length === 1) this._trupp('hinten'); if (this.drin.phase === 'tresor') this.o._spaeter(4.5, () => d.anzeige.hinweis('All three done. Open the vault dial', 4)); return; }
    if (!this.nimm(h.raub)) return; d.klang.sammeln(); d.anzeige.hinweis(h.raub === 'geld' ? 'The money is in the bag' : 'A HELIOS data capsule. That is not savings', 3);
    if (this.drin.phase === 'flucht') this._raus();
  }
  _auf() {
    const d = this.o.d; setzeTresor(false); d.klang.geschafft(); d.spieler.beben = 1;
    d.anzeige.rede('Moth', 'It is open. Money and whatever else HELIOS keeps in there.', 4);
    for (const b of BEUTEORTE) this._griff(b.id, 'kasten', b.ort[0], b.ort[1], b.knopf, 1.6);
  }
  _raus() {
    const o = this.o, d = o.d; this._trupp('tresor'); o.alarm.tat(ALARM[3].ab + 6);
    d.anzeige.rede('Moth', 'AEGIS has the whole block. No car. Get out and lose them on foot!', 4.5);
  }

  // ---------- the rift in the building ----------
  _kasten([x0, x1, z0, z1]) { return { x0, x1, z0, z1, y0: -60, y1: -57, art: 'beton' }; }
  _waende(an) {
    const d = this.o.d; let F = fest.get(d.raum);
    if (!F) { if (!an) return null; F = [...WAENDE, TUER].map((w) => this._kasten(w)); F.forEach((b) => d.raum.dazu(b)); fest.set(d.raum, F); }
    return F;
  }
  _setze(b, hoch) { b.y0 = hoch ? FL : -60; b.y1 = hoch ? FL + 2.6 : -57.4; }
  _riss(dt) {
    const o = this.o, k = o.d.spieler.k, F = this._waende(true);
    if (!this.wand || !o.bild.dinge.includes(this.wand)) {
      const g = new THREE.Group();
      g.userData.waende = [...WAENDE, TUER].map(([x0, x1, z0, z1], i) => { const q = risswand(x1 - x0, 2.6, z1 - z0, 11 + i * 4); q.netz.position.set((x0 + x1) / 2, FL, (z0 + z1) / 2); g.add(q.netz); return q; });
      this.wand = o.bild._dazu(g, null, 'raubzug');
    }
    this.t += dt;
    this.wand.o.userData.waende.forEach((q, i) => {
      let hoch;
      if (i < WAENDE.length) {
        hoch = (this.t / 12 + WAENDE[i][4]) % 1 < 0.5 && this.drin.phase !== 'beute';
        // never close on the player
        const [x0, x1, z0, z1] = WAENDE[i]; if (hoch && F[i].y0 < 0 && k.x > x0 - 0.8 && k.x < x1 + 0.8 && k.z > z0 - 0.8 && k.z < z1 + 0.8) hoch = false;
      } else hoch = !this.drin.getan.includes('tuer');
      this._setze(F[i], hoch); q.schritt(dt, hoch);
    });
  }
  _ruhe() {
    const F = this._waende(false); F?.forEach((b) => this._setze(b, false)); setzeTresor(false);
    this.o.griffe.weg('raubzug'); this.o.bild.raeume('raubzug'); this.o.bild.raeume('raubzug-raus'); this.wand = null; this.feinde = [];
  }
  // fell, a mission begins or the city closes: the job starts again at the door
  halt() { const m = [this.metall.halt(), this.fracht.halt(), this.sammler.halt(), this.strom.halt(), this.gala.halt(), this.god.halt()].some(Boolean); if (!this.abbruch()) return m; this._ruhe(); this.sichere(); return true; }

  // ---------- only while the city is free ----------
  _leute() {
    const B = this.o.bild;
    if (this.figuren && B.dinge.includes(this.figuren[0])) return;
    this.figuren = BETROFFENE.map((b) => B.steht(B.mensch(b.ort[0], b.ort[1], b.figur, { gruppe: 'raubzug-leute' })));
  }
  schritt(dt, ort) {
    const o = this.o, d = o.d;
    if (this.stufe) this._leute();
    if (this.nachricht > 0 && (this.nachricht -= dt) <= 0) d.anzeige.rede('Metro 9', WAHLEN.find((w) => w.id === this.wahl).news, 7);
    this.metall.schritt(dt); this.fracht.schritt(dt); this.sammler.schritt(dt); this.strom.schritt(dt); this.gala.schritt(dt); this.god.schritt(dt);
    if (this.stufe !== 'drin') return;
    o.ein.pause = Math.max(o.ein.pause, 40);
    const q = this.drin, k = d.spieler.k;
    this._riss(dt);
    if (q.phase === 'hinten') for (const a of AUFGABEN) {   // the handle appears for the right hero only
      const da = o.griffe.liste.find((h) => h.raub === a.id), soll = !q.getan.includes(a.id) && d.spiel.heldId === a.held;
      if (soll && !da) this._griff(a.id, a.was, a.ort[0], a.ort[1], a.knopf, a.held === this.fuehrt ? 1.2 : 2.5);
      else if (!soll && da && !da.fertig) { this._bildWeg(da); o.griffe.liste.splice(o.griffe.liste.indexOf(da), 1); }
    }
    if (this.halleFrei(this._lebend())) d.anzeige.hinweis(`Hall clear. Funke, Ori and Chalk each have a job in the back`, 5);
    if (this.entkommen(ort[0], ort[1], o.alarm.stufe)) { this._ruhe(); this._weiter('You lost them. Bring the bag to Moth'); d.klang.geschafft(); return; }
    // walked off before the vault was emptied: the job is off
    if (q.phase !== 'flucht' && !inDerBank(k.x, k.z, 25) && this.halt()) this._weiter('You left the bank. Go back in to try again');
  }
}
