// Buying and selling in the free city: the counters, the cash machine and the bag (key I). No money on the display: one sees it on
// these pages and for a moment after getting some. Rules in geld.js, goods in waren.js, pages drawn like the map (offenkarte.js).
import { lies, kaufe, kaufeMoebel, verkaufe, belohne, bank, benutze, finde, fundBeiRoboter, gesucht, auslage, erwirb, repariere, GESUCHT_PLUS, WARE, BEUTE } from './geld.js';
import { ERSATZTEIL } from './waren.js';
import { zeigeAuslage } from './fundbild.js';
import { WAREN, MARKEN, LAEDEN } from './waren.js';
import { BANK, REDEN, UNRUHE } from './stadt_bank.js';
import { WOHNUNGEN } from './wohnung.js';
import { KATALOG, LAGER } from './moebel.js';

const SPEICHER = 'geld';
// where one stands: [x, z, reach] on the shop floor, in front of each counter and of RESTWERT's old machine
export const STELLEN = {
  spaetschicht: { ort: [-102.5, 8.5, 2.2], text: 'Shop at Nora’s' },
  restwert: { ort: [-108, 1.6, 2], text: 'Trade at RESTWERT' },
  automat: { ort: [-110, 4, 1.4], text: 'Cash machine' },
  forma: { ort: [-108.4, -8.65, 1.8], text: 'Shop at FORMA' },
  greenhouse: { ort: [-137.1, 20.3, 1.8], y: 2.8, text: 'Shop at GREENHOUSE' },
  ironworks: { ort: [-124.1, 20.6, 1.8], y: 1.85, text: 'Shop at IRONWORKS' },
  volt: { ort: [-134.2, -6.6, 1.7], y: 1.6, text: 'Shop at VOLT' },
  pixel: { ort: [-115.4, -20.8, 2], text: 'Shop at Pixel & Pappe' },
  // the Meridian Bank (stadt_bank.js): its three counter windows and the two cash machines on the front
  schalter1: { ort: [-21.5, -66.4, 1.3], text: 'Bank counter' },
  schalter2: { ort: [-17.8, -66.4, 1.3], text: 'Bank counter' },
  schalter3: { ort: [-14.1, -66.4, 1.3], text: 'Bank counter' },
  bankautomat1: { ort: [-23.3, -55.9, 1.1], text: 'Cash machine' },
  bankautomat2: { ort: [-14.4, -55.9, 1.1], text: 'Cash machine' },
};
export const stelleBei = (x, z, y = 0) => Object.keys(STELLEN).find((id) => { const { ort: [a, b, r], y: boden = 0 } = STELLEN[id]; return y < boden + 2.5 && Math.hypot(x - a, z - b) < r; }) || null;

const c = (n) => `${n} ₵`;
const knopf = (o, w, titel, unter, aus = false) => `<button data-o="${o}" data-w="${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b><small>${unter}</small></span></button>`;
const spalte = (titel, innen) => `<section><h3>${titel}</h3>${innen}</section>`;

// the repair buttons, for RESTWERT's bench and the one at home; o: the data-o of the page
export const reparaturen = (s, o) => Object.keys(s.beute).filter((id) => ERSATZTEIL[id]).map((id) => knopf(o, id, `Repair ${BEUTE[id].name}`, `Uses 1 ${BEUTE[ERSATZTEIL[id]].name}${s.beute[ERSATZTEIL[id]] ? '' : ' (you have none)'} · then worth ${c(BEUTE[`${id}+`].preis)}`, !s.beute[ERSATZTEIL[id]])).join('');

export class Handel {
  // o: the open world (offenspiel.js)
  constructor(o) { this.o = o; this.tempoF = 1; this.rest = 0; this.s = lies(o.d.merk.hol(SPEICHER)); this.seite = null;
    // for trying things out on the own machine only (?geld=5000), never on the website
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG) { const g = +new URLSearchParams(location.search).get('geld'); if (g > 0) this.s.bar = Math.floor(g); }
    // on the phone the bag has its own button
    if (o.d.handy && !document.getElementById('of-beutel')) { const b = document.createElement('button'); b.id = 'of-beutel'; b.innerHTML = '<b>BAG</b>'; document.getElementById('hud').append(b); b.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); o.d.eingabe._druck('beutel'); }, { passive: false }); }
    zeigeAuslage(o, this.s);
  }
  // traders and the underworld have their own opinion (ansehen.js); a rescued shop owner gives friend prices (secondalarm.js)
  preis(id) { return Math.round(WARE[id].preis * (this.o.ansehen?.preisfaktor() ?? 1) * (this.o.second?.rabatt(WARE[id].laden) ?? 1)); }
  faktor(b) { return (this.o.ansehen?.beutefaktor() ?? 1) * (b.replace('+', '') === gesucht() ? GESUCHT_PLUS : 1); }
  moebelPreis(id) { const q = KATALOG[id]; return Math.round(q.preis * (this.o.ansehen?.preisfaktor() ?? 1) * (this.o.second?.rabatt(q.laden) ?? 1)); }
  fundPreis(f) { return Math.round(f.kauf * (this.o.ansehen?.preisfaktor() ?? 1)); }
  beute(b, n) { return Math.round(n * BEUTE[b].preis * this.faktor(b)); }
  sichere() { this.o.d.merk.setz(SPEICHER, JSON.stringify(this.s)); }
  get ruhe() { return !(this.o.kampfUhr > 0) && !this.o.alarm?.stufe; }
  schritt(dt) { zeigeAuslage(this.o, this.s); if (this.rest > 0 && (this.rest -= dt) <= 0) this.tempoF = 1; this._bank(dt); }
  // the people in the Meridian Bank say something when one comes by, each not again for a while
  _bank(dt) {
    BANK.alarm = !this.ruhe;
    const k = this.o.d.spieler?.k; this.redePause = (this.redePause || 0) - dt;
    if (!k || k.x < BANK.x0 || k.x > BANK.x1 || k.z < BANK.z0 || k.z > BANK.z1 || this.redePause > 0) return;
    const i = REDEN.findIndex(([x, z, r, y]) => Math.abs(k.y - y) < 1 && Math.hypot(k.x - x, k.z - z) < r), jetzt = performance.now() / 1000;
    this.gesagt ||= {};
    if (i < 0 || jetzt - (this.gesagt[i + (BANK.alarm ? 'a' : '')] ?? -1e9) < 60) return;
    const [wer, was] = BANK.alarm ? UNRUHE[i % 2] : REDEN[i].slice(4);
    this.gesagt[i + (BANK.alarm ? 'a' : '')] = jetzt; this.redePause = 6; this.o.d.anzeige.rede(wer, was, 3.6);
  }

  // the thing to do where the player stands, for the [F] prompt
  nah(k) {
    const id = stelleBei(k.x, k.z, k.y); if (!id) return id;
    if (id.startsWith('schalter') && !this.ruhe) return { text: 'Counter closed', tu: () => this.o.d.anzeige.hinweis('The counter is closed while the alarm is on', 2.2) };
    return { text: STELLEN[id].text, tu: () => this.oeffne(id) };
  }
  oeffne(seite) {
    if (this.o.d.lauf.tot || this.o.wechsel?.an) return;
    this.o._halt(true); this.seite = seite;
    if (this.o.ansehen?.begruesst(seite)) { this.s.tasche.kaffee = (this.s.tasche.kaffee || 0) + 1; this.sichere(); this.o.d.anzeige.rede('Nora', 'Coffee is on me today.', 3); }
    const dank = this.o.second?.gruss(seite); if (dank) this.o.d.anzeige.rede(...dank, 3.2);
    this.zeige();
  }
  zeige() {
    const s = this.s, id = this.seite, geld = `Cash ${c(s.bar)} · Account ${c(s.konto)}`;
    let titel = LAEDEN[id], innen = '';
    if (LAEDEN[id]) {
      const L = WAREN.filter((w) => w.laden === id).map((w) => {
        const hat = w.wirkung.kosmetik && s.besitz[w.id], n = s.tasche[w.id] || s.besitz[w.id];
        return knopf('g-kauf', w.id, `${w.name} · ${c(this.preis(w.id))}`, `${MARKEN[w.marke].name} · ${w.text}${hat ? ' · yours' : n ? ` · you have ${n}` : ''}`, hat || s.bar + s.konto < this.preis(w.id));
      });
      const h = Math.ceil(L.length / (id === 'restwert' ? 2 : 3));
      for (let i = 0; i < L.length; i += h) innen += spalte(i ? '&nbsp;' : 'Buy', L.slice(i, i + h).join(''));
      // furniture on sale: into storage, placed at home with X (einrichten.js); two columns where it is all a shop sells
      const M = Object.entries(KATALOG).filter(([, q]) => q.laden === id).map(([i, q]) => {
        const n = (s.moebel || []).filter((p) => p.id === i).length;
        return knopf('g-moebel', i, `${q.name} · ${c(this.moebelPreis(i))}`, `Delivered to your storage${n ? ` · you have ${n}` : ''}`, s.bar + s.konto < this.moebelPreis(i) || (s.moebel?.length || 0) >= LAGER);
      });
      if (id === 'greenhouse') innen += spalte('Plants and garden', '<p>At home, press X to place it.</p>' + M.slice(0, 6).join('')) + spalte('&nbsp;', M.slice(6).join(''));
      if (id === 'volt') innen += spalte('Electronics and light', '<p>At home, press X to place it.</p>' + M.slice(0, 6).join('')) + spalte('&nbsp;', M.slice(6).join(''));
      if (id === 'ironworks') innen += spalte('Workshop fittings', '<p>At home, press X to place it.</p>' + M.slice(0, 6).join('')) + spalte('&nbsp;', M.slice(6).join(''));
      if (id === 'pixel') innen += spalte('Collectibles for your home', '<p>At home, press X to place it.</p>' + M.slice(0, 6).join('')) + spalte('&nbsp;', M.slice(6).join(''));
      if (id === 'forma') innen += spalte('Designer furniture', '<p>At home, press X to place it.</p>' + M.slice(0, 6).join('')) + spalte('&nbsp;', M.slice(6).join(''));
      if (id === 'restwert') {
        innen = spalte('Used furniture', '<p>At home, press X to place it.</p>' + M.join('')) + innen;
        const B = Object.entries(s.beute).map(([b, n]) => knopf('g-weg', b, `${BEUTE[b].name} × ${n}`, `Sell for ${c(this.beute(b, n))}${b.replace('+', '') === gesucht() ? ' · wanted this week' : ''}`));
        const A = auslage(s).map((f) => knopf('g-fund', f.id, `${f.name} · ${c(this.fundPreis(f))}`, ERSATZTEIL[f.id] ? 'Broken. Repair it here or at home' : 'Keep it, show it at home or sell it', s.bar + s.konto < this.fundPreis(f))).join('');
        const R = reparaturen(s, 'g-repa');
        innen = spalte('On the counter this week', A || '<p>All gone. New finds next week.</p>') + (R ? spalte('Repair bench', R) : '') + innen;
        innen = spalte('Sell', `<p>Wanted this week: ${BEUTE[gesucht()].name}, ${c(this.beute(gesucht(), 1))} each.</p>` + (B.join('') || '<p>Nothing to sell. Salvage what lies around the city; beaten AEGIS machines leave parts too.</p>')) + innen;
      }
      innen = (this.o.auftraege?.spalte(id) || '') + innen;
    } else if (/automat|schalter/.test(id)) {
      titel = id.startsWith('schalter') ? 'Meridian Bank' : 'Cash machine';
      innen = spalte('Pay in', [10, 100, 1e9].map((n) => knopf('g-bank', n, n > 1e8 ? 'Everything' : c(n), 'cash to account', !s.bar)).join(''))
        + spalte('Take out', [10, 100, 1e9].map((n) => knopf('g-bank', -n, n > 1e8 ? 'Everything' : c(n), 'account to cash', !s.konto)).join(''));
    } else {
      titel = 'Your bag';
      const T = Object.entries(s.tasche).map(([i, n]) => knopf('g-nimm', i, `${WARE[i].name} × ${n}`, WARE[i].wirkung.nurRuhe && !this.ruhe ? 'Not in the middle of a fight' : WARE[i].text, WARE[i].wirkung.nurRuhe && !this.ruhe));
      const B = Object.entries(s.beute).map(([b, n]) => `<p>${BEUTE[b].name} × ${n} · RESTWERT pays ${c(this.beute(b, n))}</p>`);
      const H = Object.entries(s.besitz).map(([i, n]) => `<p>${WARE[i]?.name || WOHNUNGEN[i]?.name || i}${n > 1 && !WOHNUNGEN[i] ? ` × ${n}` : ''}</p>`);
      innen = spalte('Food and drink', T.join('') || '<p>Empty. Nora has something.</p>') + spalte('Loot', B.join('') || '<p>No loot.</p>') + spalte('Yours', H.join('') || '<p>Nothing yet.</p>');
    }
    const blatt = this.o.karte, roll = document.querySelector('#of-blatt .spalten')?.scrollTop || 0;
    blatt._seite('handel', titel, geld, `<div class="spalten">${innen}</div>`);
    const neu = document.querySelector('#of-blatt .spalten'); if (neu) neu.scrollTop = roll;
  }
  // a click on one of the pages
  wahl(a, w) {
    const s = this.s, d = this.o.d;
    if (a === 'g-kauf') { if (kaufe(s, w, this.preis(w)) === 'ok') { d.klang.sammeln(); d.spiel?.bus.sende('ITEM_PURCHASED', { ort: d.spieler?.k, daten: { ware: w } }); } }
    else if (a === 'g-fund') { const f = auslage(s).find((q) => q.id === w); if (f && erwirb(s, w, this.fundPreis(f))) d.klang.sammeln(); }
    else if (a === 'g-moebel') { if (kaufeMoebel(s, w, this.moebelPreis(w))) d.klang.sammeln(); }
    else if (a === 'g-repa') { if (repariere(s, w)) d.klang.sammeln(); }
    else if (a === 'g-weg') { if (verkaufe(s, w, this.faktor(w))) d.klang.sammeln(); }
    else if (a === 'g-bank') bank(s, +w);
    else if (a === 'g-nimm') this.nimm(w);
    else if (a === 'g-job') { this.o.auftraege.wahl(w); if (w.startsWith('nimm')) return; }
    this.sichere(); this.zeige();
  }
  nimm(id) {
    const w = benutze(this.s, id, this.ruhe), held = this.o.d.held; if (!w) return;
    if (w.leben) held.heile(w.leben, true);
    if (w.schild) held.panzer = Math.max(held.panzer, w.schild);
    if (w.tempo) { this.tempoF = w.tempo; this.rest = w.dauer; }
    this.o.toene.kaffee();
  }
  // money for legal work; the amount shows after whatever the game says first
  lohn(n, spaeter = 3) { if (!belohne(this.s, n)) return; this.sichere(); if (spaeter !== null) this.o._spaeter(spaeter, () => { this.o.d.anzeige.hinweis(this.o.d.handy ? `+${c(n)}` : `+${c(n)} · J: phone · I: bag`, 2.6); this.o.d.klang.sammeln(); }); }
  abschuss(g) {
    const id = fundBeiRoboter(Math.random(), !!g.boss); if (!id) return;
    finde(this.s, id); this.sichere(); this.o.d.anzeige.hinweis(`Loot: ${BEUTE[id].name}`, 1.6);
  }
}
