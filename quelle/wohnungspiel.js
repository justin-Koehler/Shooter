// Flats in the free city: the street door, the bed, the plan board and their pages (data and rules: wohnung.js).
import { WOHNUNGEN, stufe, baueAus, terrassenTuer } from './wohnung.js';
import { bauWohnungen, hausVon, trophaeen } from './wohnung_bild.js';
import { BEUTE, WARE, SCHAU, verkaufe, repariere, stelleAus, nimmHerunter } from './geld.js';
import { reparaturen } from './handel.js';
import { amTisch, tischFunde } from './fundbild.js';
import { LAEUFE } from './offenplan.js';
import { medaille, MISSION } from './offenwelt.js';
import { lokalGA } from './stadt_grandavenue.js';
import { Daheim } from './daheimspiel.js';
import { Einrichten } from './einrichten.js';
import { zeigeRenovierung } from './renovierbild.js';
import { renoviere, ARBEITEN } from './renovieren.js';

const welt = (w, [x, z]) => lokalGA(hausVon(w).s, x, z);
const blickt = (von, nach) => Math.atan2(von[0] - nach[0], von[1] - nach[1]);   // the player looks along -z

export class Wohnen {
  // o: the open world (offenspiel.js), after its Handel
  constructor(o) { this.o = o; this.seite = null; this.netz = o.wohnNetz ||= bauWohnungen(o.bild.g, WOHNUNGEN); this.heime = Object.keys(WOHNUNGEN).filter((id) => WOHNUNGEN[id].daheim).map((id) => new Daheim(this, id)); this.einrichten = new Einrichten(this); this.zeigeBild(); }
  schritt(dt) { for (const h of this.heime) h.schritt(dt); this.einrichten.schritt(); }
  get s() { return this.o.handel.s; }
  // for tools and tests: the data, a place in the world, the two heights of a flat
  daten(id) { return WOHNUNGEN[id]; }
  welt(id, p) { return welt(WOHNUNGEN[id], p); }
  hoehe(id) { const h = hausVon(WOHNUNGEN[id]); return { strasse: h.y, raum: h.raum }; }
  zeigeBild() { for (const [id, n] of Object.entries(this.netz)) { const q = stufe(this.s, id); n.stufen.forEach((m, i) => { m.visible = q === i + 1; }); n.schild.visible = !q; zeigeRenovierung(this.o.bild.g, n, WOHNUNGEN[id], this.s, id); } this.zeigeHeld(); this.stelleAus(); for (const h of this.heime || []) h.zeigeBild(); }
  zeigeHeld() { const held = this.o.d.spiel.heldId; for (const [id, n] of Object.entries(this.netz)) { const da = stufe(this.s, id) > 0; for (const [wer, m] of Object.entries(n.helden)) m.visible = da && wer === held; } }
  // the shelf: one cup per race medal, one plaque per finished mission, one piece per collectable
  pokale() {
    const r = this.o.w.s.rekord;
    return [...LAEUFE.filter((d) => r[d.id]).map((d) => ({ art: 'pokal', farbe: medaille(d, r[d.id]) })), ...Object.keys(this.o.w.s.fertig).filter((id) => MISSION[id]).map(() => ({ art: 'tafel', farbe: '#ffcf3e' })),
      ...Object.keys(this.s.besitz).filter((id) => WARE[id]?.wirkung.sammeln).map((_, i) => ({ art: 'ding', farbe: ['#e8468a', '#4ae0e8', '#ffd23e', '#7a4a8c', '#2f8a5a'][i % 5] }))];
  }
  stelleAus() {
    const L = this.pokale();
    for (const [id, n] of Object.entries(this.netz)) {
      tischFunde(this.o.bild.g, n, WOHNUNGEN[id], stufe(this.s, id) ? this.s.schau : []);
      if (n.pokale) { n.pokale.removeFromParent(); n.pokale.geometry.dispose(); n.pokale = null; }
      if (stufe(this.s, id) > 2 && L.length) { n.pokale = trophaeen(WOHNUNGEN[id], L); this.o.bild.g.add(n.pokale); }
    }
  }
  // the thing to do where the player stands, for the [F] prompt
  nah() {
    if (this.o.d.lauf.art !== 'offen' || this.einrichten.an) return null;
    const k = this.o.d.spieler.k; this.zeigeHeld();
    for (const [id, w] of Object.entries(WOHNUNGEN)) {
      if (w.daheim) { const t = this.heime.find((h) => h.id === id).nah(k); if (t) return t; continue; }
      const h = hausVon(w), y = h.raum, da = (p, r) => { const [a, b] = welt(w, p); return Math.hypot(k.x - a, k.z - b) < r; }, q = stufe(this.s, id);
      if (Math.abs(k.y - y) < 1.5) {
        if (w.terrasse) { const T = terrassenTuer(w); if (q && da(T.innen, 0.9)) return { text: 'Step onto the terrace', tu: () => this.tritt(w, T.aussen, 1) }; if (da(T.aussen, 0.9)) return { text: 'Back inside', tu: () => this.tritt(w, T.innen, -1) }; }
        if (da(w.innen, 1.1)) return { text: 'Go outside', tu: () => this.gehe(w, false) };
        if (q > 3 && da([(w.moebel.werkbank[0] + w.moebel.werkbank[1]) / 2, w.moebel.werkbank[2] - 0.4], 0.8)) return { text: 'Workbench', tu: () => this.werk() };
        if (da(w.bett, w.bett[2])) return { text: 'Rest', tu: () => this.o.oeffneSicher({ id: 'wohnung', name: w.name, text: 'Your own four walls.' }) };
        if (da(w.plan, w.plan[2])) return { text: 'Improve your place', tu: () => this.oeffne(id) };
        if (q && amTisch(w, k) < 0.6) return { text: 'Your finds on the table', tu: () => this.tisch() };
      } else if (Math.abs(k.y - h.y) < 2 && da(w.tuer, 1.5)) {
        if (!q) return { text: `${w.name} · for sale`, tu: () => this.oeffne(id) };
        return { text: `Enter ${w.name}`, tu: () => { if (this.o.alarm.stufe) this.o.d.anzeige.hinweis('They are right behind you. Lose them first', 2.5); else { this.stelleAus(); this.gehe(w, true); } } };
      }
    }
    return null;
  }
  // through the terrace door; s: +1 out, -1 in
  tritt(w, p, s) { const a = welt(w, p), b = welt(w, [p[0], p[1] + s * 4]), y = hausVon(w).raum; this.o.toene.holz(); this.o._blende(() => this.o.d.spieler.setzeOrt(a[0], a[1], blickt(a, b), y + 0.3)); }
  gehe(w, rein) {
    const h = hausVon(w), von = welt(w, rein ? w.tuer : w.innen), nach = welt(w, rein ? w.innen : w.tuer), ziel = welt(w, rein ? [w.innen[0], w.raum[2]] : [w.tuer[0], 6]);
    this.o.toene.holz(); this.o._blende(() => this.o.d.spieler.setzeOrt(nach[0], nach[1], blickt(rein ? nach : von, ziel), (rein ? h.raum : h.y) + 0.3));
  }
  oeffne(id) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.seite = id; this.zeige(); }
  zeige() {
    if (this.seite === 'moebel') return this.einrichten.zeigeKatalog();
    if (this.heime.some((h) => h.zeige(this.seite))) return;
    const id = this.seite, w = WOHNUNGEN[id], q = stufe(this.s, id), s = this.s;
    const L = w.stufen.map((t, i) => `<button data-o="w-bau" data-w="${id}"${i !== q || s.bar + s.konto < t.preis ? ' disabled' : ''}><span><b>${i ? t.name : `Buy · ${t.name}`} · ${i < q ? 'yours' : `${t.preis} ₵`}</b><small>${t.text}${i > q ? ' · after the step before' : ''}</small></span></button>`).join('');
    this.o.karte._seite('handel', w.name, `Cash ${s.bar} ₵ · Account ${s.konto} ₵`, `<div class="spalten"><section><h3>${q ? 'Improve' : 'For sale'}</h3>${L}</section></div>`);
  }
  // the finds on the table at home: the same ones in every flat one owns
  tisch() { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.zeigeTisch(); }
  zeigeTisch() {
    const s = this.s, K = (o, w, titel, unter, aus) => `<button data-o="${o}" data-w="${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b><small>${unter}</small></span></button>`;
    const da = (s.schau || []).map((id, i) => K('w-herab', i, BEUTE[id].name, 'Back into the bag')).join('');
    const neu = Object.entries(s.beute).map(([id, n]) => K('w-schau', id, `${BEUTE[id].name} × ${n}`, 'Put it on the table', (s.schau || []).length >= SCHAU)).join('');
    this.o.karte._seite('handel', 'Your finds', `${(s.schau || []).length} of ${SCHAU} on the table`, `<div class="spalten"><section><h3>On the table</h3>${da || '<p>Nothing yet.</p>'}</section><section><h3>In the bag</h3>${neu || '<p>Nothing to show. Salvage in the city or buy at RESTWERT.</p>'}</section></div>`);
  }
  werk() { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.zeigeWerk(); }
  zeigeWerk() {
    const s = this.s, L = Object.entries(s.beute).filter(([id, n]) => BEUTE[id] && n > 0).map(([id, n]) => `<button data-o="w-werk" data-w="${id}"><span><b>${BEUTE[id].name} × ${n} · ${n * BEUTE[id].preis} ₵</b><small>Take apart</small></span></button>`).join(''), R = reparaturen(s, 'w-repa');
    this.o.karte._seite('handel', 'Workbench', `Cash ${s.bar} ₵`, `<div class="spalten"><section><h3>Loot</h3>${L || '<p>Nothing to take apart. Robots drop scrap.</p>'}</section>${R ? `<section><h3>Repair</h3>${R}</section>` : ''}</div>`);
  }
  wahl(a, id) {
    if (a.startsWith('w-m-')) { this.einrichten.wahl(a, id); return; }
    if (!/^w-(repa|schau|herab|werk)$/.test(a) && this.heime.find((h) => h.id === this.seite)?.wahl(a, id)) return;
    if (a === 'w-werk') { if (verkaufe(this.s, id)) { this.o.handel.sichere(); this.o.d.klang.sammeln(); } this.zeigeWerk(); return; }
    if (a === 'w-repa') { if (repariere(this.s, id)) { this.o.handel.sichere(); this.o.d.klang.sammeln(); } this.zeigeWerk(); return; }
    if (a === 'w-schau' || a === 'w-herab') { if (a === 'w-schau' ? stelleAus(this.s, id) : nimmHerunter(this.s, +id)) { this.o.handel.sichere(); this.o.d.klang.sammeln(); this.stelleAus(); } this.zeigeTisch(); return; }
    if (a === 'w-bau') this.kaufe(id);
  }
  // one job of renovating a home one owns (the page: einrichten.js)
  renoviere(id, was) {
    if (!stufe(this.s, id) || renoviere(this.s, id, was) !== 'ok') return;
    const q = ARBEITEN[id][was];
    this.o.handel.sichere(); this.o.toene.holz(); this.o.d.klang.sammeln(); this.zeigeBild(); this.o.d.anzeige.hinweis(q.fund ? `${q.name}: done. You found something` : `${q.name}: done`, 3.5);
  }
  // the next step, bought → the save, the picture and the page follow
  kaufe(id) {
    if (baueAus(this.s, id) !== 'ok') return;
    this.o.handel.sichere(); this.o.d.klang.sammeln(); this.zeigeBild(); this.zeige();
  }
}
