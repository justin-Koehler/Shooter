// Die Anzeige im Spiel: Lebensenergie, Trefferzeichen, Auftrag, Funk, Wellen, Endgegner, Karte.
import { GRENZE, PARK, blockRect } from './plan.js';
import { SYMBOL, WAFFENBILD, MAUS_RECHTS, MISSIONSZEICHEN } from './hudzeichen.js';
import { FUNKBILD } from './hudportraet.js';
import { teileFuer, fuellungen } from './hudinstrumente.js';
import { MODUL, bossbild, platten } from './hudboss.js';
import { Ruhe, HITZEFARBE, hitzeStufe, mass, markerOrt } from './hudruhe.js';

// accent of the hero in the HUD (doku/hud.md, section 2)
const AKZENT = { funke: '#ff7628', ballast: '#ffbb27', patch: '#42e8b4', button: '#f2a53c' };
const MODUSWORT = { platz: 'Plaza Waves', wellen: 'Last Stand', infinity: 'Infinity', aegis: 'AEGIS Trial', patrouille: 'AEGIS Patrol', training: 'Training' };
// a radio line in pages of two to three lines, cut between words
export function seiten(text, n = 105) {
  const aus = []; let z = '';
  for (const w of String(text).split(/\s+/)) { if (z && z.length + w.length >= n) { aus.push(z); z = w; } else z = z ? z + ' ' + w : w; }
  if (z) aus.push(z); return aus.length ? aus : [''];
}

const $ = (id) => document.getElementById(id);

const SCHAEDEL = '<svg viewBox="0 0 24 24" fill="currentColor" aria-label="Next boss"><path fill-rule="evenodd" d="M12 2C6.500 2 3 5.700 3 10.300c0 2.900 1.300 5 3.300 6.300L6.700 21h2.400v-2.200h1.700V21h2.400v-2.200h1.700V21h2.400l.4-4.400c2-1.300 3.300-3.400 3.300-6.300C21 5.700 17.500 2 12 2ZM8.300 13.600a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5Zm7.400 0a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5ZM12 13.200l1.300 2.900h-2.600L12 13.200Z"/></svg>';
export class Anzeige {
  constructor() {
    this.hud = $('hud');
    this.e = {};
    for (const id of ['rot', 'woher', 'marker', 'heilung', 'mission', 'auftrag-text', 'mission-nr', 'mission-titel', 'zielmarke', 'welle', 'welle-text', 'welle-rest', 'pult', 'bossleiste', 'boss-name', 'boss-titel', 'boss-haltung', 'sieg', 'sieg-gross', 'sieg-klein', 'gefallen-klein', 'figur', 'l-weg', 'l-leben', 'l-panzer', 'l-schild', 'ausdauer', 'ulti', 'waffe', 'munition', 'rede', 'rede-wer', 'rede-text',
      'banner', 'banner-gross', 'banner-klein', 'leben-zahl', 'punkte', 'funk', 'funk-wer', 'funk-text', 'gefallen', 'hinweis', 'karte', 'combo', 'combo-x', 'combo-n', 'combo-balken', 'inf-lauf', 'inf-zeilen', 'inf-karten', 'inf-uhr']) this.e[id] = $(id);
    this.alt = {};
    this.rot = 0; this.woher = 0; this.markerUhr = 0; this.bannerUhr = 0; this.funkUhr = 0; this.funkVoll = ''; this.funkN = 0; this.hinweisUhr = 0;
    this.zeit = 0; this.redeUhr = 0; this.redeWarten = null; this.auftrittUhr = 0;
    new Image().src = 'zeichen/goliath-auftritt.webp';   // ready before he lands
    this.ruhe = new Ruhe(); this.umfeld = { feind: 1e9, munition: 1, dauernd: false }; this.groesse = 1;
    this._karteBauen(); this.masse();
    addEventListener('resize', () => { this._karteBauen(); this.masse(); });
  }
  // one scale for everything in the HUD: sizes in hud.css are pixels at 1920 × 1080
  masse(groesse = this.groesse) {
    this.groesse = groesse;
    const m = mass(innerWidth, innerHeight, groesse, document.body.classList.contains('handy'));
    this.hud.style.setProperty('--hz', m.zoom.toFixed(4)); this.hud.style.setProperty('--seite', m.seite + 'px');
  }
  // what the settings say: steady HUD or one that steps back
  dauernd(an) { this.umfeld.dauernd = an; }
  // nearest enemy in metres and what is going on (spiel.lage, open world only): decides when the HUD steps back
  lage(feind, lage) { this.umfeld.feind = feind; this.umfeld.lage = lage; }

  // Text nur anfassen, wenn er sich ändert (spart dem Browser Arbeit).
  _text(id, t) { if (this.alt[id] !== t) { this.alt[id] = t; this.e[id].textContent = t; } }
  _an(id, an) { const k = id + '.an'; if (this.alt[k] !== an) { this.alt[k] = an; this.e[id].classList.toggle('an', an); } }

  // Der gewählte Held: Name, Waffe, Farbe, Beschriftung der Knöpfe am Handy
  held(h) {
    this.heldId = h.id;
    this.hud.className = (this.hud.className.replace(/\s*held-\w+/g, '') + ' held-' + h.id).trim();
    this.anFigur = !!h.anFigur; this.hud.classList.toggle('an-figur', this.anFigur);   // this hero's displays are on the model (heldenkonfig)
    this.hud.style.setProperty('--heldfarbe', AKZENT[h.id] || h.farbe); this.hud.style.setProperty('--akzent', AKZENT[h.id] || h.farbe);
    $('held-name').textContent = h.name;
    this.e.ausdauer.style.display = h.ausdauer === false ? 'none' : '';   // the trio has no stamina
    this.waffenbild = WAFFENBILD[h.id] || h.waffenbild || WAFFENBILD.funke;
    // Fähigkeiten-Leiste: ein Feld je Fähigkeit; am Handy tragen die Knöpfe Name und Füllstand
    const C = $('faehig'), KNOPF = { RMB: 't-schild', C: 't-weg', V: 't-weg', R: 't-laden', E: 't-laden', Shift: 't-weg' };
    C.textContent = '';
    for (const id of [...Object.values(KNOPF), 't-kraft']) { const k = $(id); k.classList.remove('chipk', 'aktiv', 'da'); k.style.removeProperty('--fuell'); }
    $('t-laden').textContent = 'RELOAD';
    // Funke rennt von selbst: der Laufknopf wird zum Nahkampf, der Schildknopf zum Zielen
    $('t-rennen').textContent = h.autoRennen ? 'MELEE' : 'RUN'; $('t-rennen').dataset.knopf = h.autoRennen ? 'nahkampf' : 'rennen';
    if (h.autoRennen) { $('t-schild').textContent = 'AIM'; $('t-schild').classList.add('da'); }
    const taste = (t) => { const k = document.createElement('kbd'); if (t === 'RMB') k.innerHTML = MAUS_RECHTS; else k.textContent = this.tastenText ? this.tastenText(t) : t; return k; };
    const bild = (c) => { const p = document.createElement('div'); p.className = 'platte'; const z = SYMBOL[c.symbol] || (/^<svg/.test(c.symbol || '') && c.symbol); p.innerHTML = (z || '') + '<i class="fuell"></i><b></b><i class="blitz"></i>'; return p; };
    this.chipEl = h.chips.map((c) => {
      const d = document.createElement('div'), p = bild(c), l = document.createElement('div'), k = taste(c.taste); d.className = 'fk'; l.className = 'ladungen';
      d.title = c.name; d.setAttribute('aria-label', c.name);   // the sign alone; the name for screen readers
      d.append(p, l, k); C.append(d);
      const knopf = c.touch ? $(c.knopf || KNOPF[c.taste]) : null;
      if (knopf) { knopf.textContent = c.touch; knopf.classList.add('chipk', 'da'); }
      return { d, p, l, k, sek: p.querySelector('b'), knopf, taste: c.taste, name: c.touch, alt: '', war: true };
    });
    // small second row: moves without a cooldown (Funke: V and 2)
    this.nebenEl = (h.neben || []).map((c) => { const d = document.createElement('div'), k = taste(c.taste); d.className = 'nb'; d.title = c.name; d.setAttribute('aria-label', c.name); d.append(bild(c), k); return { d, k, taste: c.taste, alt: '' }; });
    $('neben').replaceChildren(...this.nebenEl.map((n) => n.d));
    // the ultimate: a thin line under the life bar, one part per cell
    this.teile = teileFuer(h.id); this.zellenFremd = false; this.alt.zellen = null;
    this.zellenEl = Array.from({ length: this.teile }, () => document.createElement('i')); $('ulti-linie').replaceChildren(...this.zellenEl);
    this.e.ulti.title = h.super.name; this.e.ulti.setAttribute('aria-label', h.super.name); $('ulti-name').textContent = h.super.name; this.e.ulti.className = h.super.ohneTaste ? 'ohne' : ''; delete this.e.ulti.dataset.z;
    $('t-super').style.display = h.super.ohneTaste ? 'none' : '';
    this.alt.super = this.alt.waffe = this.alt.zust = this.alt.leben = null;
  }
  // belegte Tasten auf den Feldern zeigen
  tasten(belegung, name) {
    this.tastenText = (t) => { const a = { R: 'nachladen', E: 'kraft', Shift: 'umschalt', Q: 'super' }[t]; return a ? name(belegung[a]) : t; };
    for (const c of [...(this.chipEl || []), ...(this.nebenEl || [])]) if (c.taste !== 'RMB') c.k.textContent = this.tastenText(c.taste);
    this.e.ulti.querySelector('kbd').textContent = this.tastenText('Q'); $('laden').firstChild.textContent = this.tastenText('R');
  }
  // Stand der Fähigkeiten: je Feld { a: 0..1 (1 = bereit), an: läuft gerade, s: Sekunden bis bereit, n / max: Ladungen, t: Anteil der nächsten }
  chips(liste) {
    if (!this.chipEl) return;
    this.faehigBereit = liste.every((s, i) => i >= this.chipEl.length || s.ruhig || (s.a >= 1 && !s.an && !(s.n < s.max)));
    this.chipEl.forEach((c, i) => {
      const s = liste[i]; if (!s) return;
      const w = Math.round(Math.max(0, Math.min(1, s.a)) * 25) * 4, sek = s.s > 0 && w < 100 ? Math.ceil(s.s) : 0, t = Math.round((s.t || 0) * 20) * 5, key = [w, !!s.an, s.n, sek, t, s.symbol].join();
      if (c.alt === key) return;
      c.alt = key;
      const bereit = w >= 100;
      if (s.symbol && c.symbol !== s.symbol) { c.symbol = s.symbol; const alt = c.p.querySelector('svg'); if (alt) alt.outerHTML = SYMBOL[s.symbol]; }
      c.d.className = 'fk' + (s.an ? ' aktiv' : '') + (bereit ? ' bereit' : sek ? ' kuehlt' : '');
      c.p.style.setProperty('--fuell', w + '%'); c.sek.textContent = sek || '';
      if (s.max > 1) {
        if (c.l.children.length !== s.max) c.l.replaceChildren(...Array.from({ length: s.max }, () => document.createElement('i')));
        [...c.l.children].forEach((b, j) => b.style.setProperty('--f', j < s.n ? '100%' : j === s.n ? t + '%' : '0%'));
      }
      if (bereit && !c.war) { this._neu(c.d, 'frisch', 420); if (this.beiBereit) this.beiBereit(); }
      if (c.war && !bereit) this.ruhe.regung();
      c.war = bereit;
      if (c.knopf) { c.knopf.style.setProperty('--fuell', w + '%'); c.knopf.classList.toggle('aktiv', !!s.an); if (s.n !== undefined) c.knopf.textContent = c.name + ' ' + s.n; }
    });
  }
  // the small signs: an = in hand, heiss = worth using now
  neben(liste) {
    (this.nebenEl || []).forEach((c, i) => { const s = liste[i] || {}, key = (s.an ? 'a' : '') + (s.heiss ? 'h' : ''); if (c.alt !== key) { c.alt = key; c.d.className = 'nb' + (s.an ? ' an' : '') + (s.heiss ? ' heiss' : ''); } });
  }
  // start a short CSS animation once more
  _neu(el, klasse, ms) { el.classList.remove(klasse); void el.offsetWidth; el.classList.add(klasse); setTimeout(() => el.classList.remove(klasse), ms); }
  // the ultimate: stand 0..6 with fraction, zustand 'laden' | 'bereit' | 'aktiv'; f: fill of each part, if they fill independently
  zellen(stand, zustand, eigen = false, f = null) {
    if (!eigen) this.zellenFremd = true;
    if (!this.zellenEl) return;
    f = (f || fuellungen(Math.max(0, Math.min(1, stand / 6)), this.teile)).map((x) => Math.round(x * 20) / 20);
    const key = zustand + f.join(); if (this.alt.zellen === key) return;
    const u = this.e.ulti, warZ = u.dataset.z, erst = this.alt.zellen === null; this.alt.zellen = key;
    u.dataset.z = zustand;
    this.zellenEl.forEach((z, i) => { const ganz = f[i] >= 1; z.style.setProperty('--f', f[i]); if (ganz && !erst && zustand === 'laden' && !z.classList.contains('ganz')) this._neu(z, 'klick', 420); z.classList.toggle('ganz', ganz); });
    if (erst) return;
    if (zustand === 'bereit' && warZ !== 'bereit') { this._neu(u, 'einrasten', 620); if (this.beiUlti) this.beiUlti(); }
    if (zustand !== warZ) this.ruhe.regung();
  }
  // Superkraft: ladung 0..100; aktiv = verbleibender Anteil 0..1, solange sie läuft
  superkraft(ladung, bereit, aktiv, taste, teile = null) {
    const w = aktiv > 0 ? Math.round(aktiv * 50) * 2 : Math.floor(ladung), key = (aktiv > 0 ? 'a' : bereit ? 'b' : '') + w + (teile || []).map((x) => Math.round(x * 20)).join();
    if (this.alt.super === key) return;
    this.alt.super = key;
    const t = $('t-super');
    if (!this.zellenFremd) this.zellen(w * 0.06, aktiv > 0 ? 'aktiv' : bereit ? 'bereit' : 'laden', true, aktiv > 0 ? null : teile);
    t.style.setProperty('--fuell', w + '%');
    t.classList.toggle('bereit', bereit && !(aktiv > 0));
  }
  // Schleier über dem Bild: Zielfernrohr, Tarnung, Zeitlupe, Schneesturm, Kampfanzug
  zustand(o) {
    const key = (o.zoom ? 'z' : '') + (o.getarnt ? 'g' : '') + (o.zeitlupe ? 'l' : '') + (o.sturm ? 's' : '') + (o.mech ? 'm' : '');
    if (this.alt.zust === key) return;
    this.alt.zust = key;
    const L = this.hud.classList;
    L.toggle('z-zoom', !!o.zoom); L.toggle('z-getarnt', !!o.getarnt && !o.zeitlupe); L.toggle('z-zeitlupe', !!o.zeitlupe); L.toggle('z-sturm', !!o.sturm); L.toggle('z-mech', !!o.mech);
    document.body.classList.toggle('zeitlupe', !!o.zeitlupe);
  }

  modus(art) {
    this.hud.className = 'modus-' + art + (this.heldId ? ' held-' + this.heldId : '') + (this.hud.classList.contains('ulti-eigen') ? ' ulti-eigen' : '') + (this.anFigur ? ' an-figur' : ''); this.alt.zust = null; document.body.classList.remove('zeitlupe');
    this.ziel(''); this.mission('', MODUSWORT[art] || '', art); this.fortschritt(null); this.zielmarke(null); this.boss(null); this.auftrittUhr = 0; $('auftritt').className = ''; $('auftritt').textContent = ''; this.redeUhr = 0; this.redeWarten = null; this._an('rede', false); this.ruhe.regung(); this.umfeld.feind = 1e9; this.e.sieg.classList.remove('an'); this.welle(null); this.lauf(null); this.punkte(null); this.combo(0); this.gefallen(false);
    this.alt.still = null; this.funkUhr = 0; this.funkSeiten = []; this._an('funk', false); this.bannerUhr = 0; this._an('banner', false);
    this.rot = 0; this.woher = 0;
  }

  leben(held) {
    const pm = held.panzerMax || 0, voll = held.max + pm, p = Math.max(0, held.panzer || 0), sch = Math.max(0, held.schutz || 0), alles = held.leben + p, f = (w) => (Math.max(0, Math.min(1, w)) * 100).toFixed(1) + '%';
    if (this.alt.alles > 0 && alles - this.alt.alles > voll * 0.04 && !this.alt.war0) { this.geheilt(this.alt.alles / voll, alles / voll); if (this.beiHeil) this.beiHeil(); }
    if (alles < this.alt.alles) this.ruhe.regung();
    this.alt.war0 = held.tot; this.alt.alles = alles; this.anteil = alles / voll;
    const au = Math.round(held.ausdauer / held.ausdauerMax * 100);
    if (this.alt.ausdauer !== au) { this.alt.ausdauer = au; this.e.ausdauer.firstChild.style.width = au + '%'; }
    if (this.alt.leer !== held.erschoepft) { this.alt.leer = held.erschoepft; this.e.ausdauer.classList.toggle('leer', held.erschoepft); }
    // cream health, then golden armour, then turquoise passing shields (held.schutz) in one bar; the lost part stays red for a moment (CSS)
    const z = Math.ceil(alles + sch), key = z + '|' + Math.ceil(p) + '|' + voll;
    if (this.alt.leben === key) return;
    this.alt.leben = key;
    const L = held.leben / voll, S = Math.min(sch / voll, 1);
    this.e['l-leben'].style.width = f(L); this.e['l-panzer'].style.left = f(L); this.e['l-panzer'].style.width = f(p / voll);
    this.e['l-weg'].style.width = f(L + p / voll);
    const sl = Math.min(L + p / voll, 1 - S); this.e['l-schild'].style.left = f(sl); this.e['l-schild'].style.width = f(S);
    this.e['leben-zahl'].firstChild.textContent = Math.ceil(held.leben); this._extra(Math.ceil(p), Math.ceil(sch));
    if (this.alt.max !== voll) { this.alt.max = voll; $('leben-max').textContent = '/' + Math.round(held.max); this.e.figur.style.setProperty('--teile', Math.round(voll / (voll > 300 ? 50 : 25))); }
    this.e.figur.classList.toggle('knapp', held.leben / held.max < 0.25 && !held.tot); this.e.figur.classList.toggle('tot', !!held.tot); this.e.figur.classList.toggle('unverletzt', held.leben >= held.max);
  }
  // armour (orange) and shield (turquoise) as numbers of their own beside the health
  _extra(p, s) { for (const [id, n] of [['z-panzer', p], ['z-schild', s]]) if (this.alt[id] !== n) { this.alt[id] = n; const e = $(id); e.hidden = !n; e.lastChild.textContent = n; } }
  // Der Held wurde getroffen. winkel: Richtung des Angreifers zur Blickrichtung (0 = vorn, + = rechts), stark 0..1
  schaden(winkel, stark) {
    // Justin (9 Dec): the red must match the hit – a scratch barely shows, a heavy blow fills the edge
    const k = Math.max(0, Math.min(1, stark));
    this.rot = Math.min(0.85, this.rot + k * 0.5); this._neu(this.e.figur, 'aua', 260); this.ruhe.regung();
    this.woherK = Math.max(this.woher > 0 ? this.woherK || 0 : 0, 0.3 + 0.7 * k);
    this.woher = 0.6 + 0.6 * k;
    this.e.woher.style.transform = `rotate(${winkel.toFixed(2)}rad)`;
  }

  // art: '' | 'panzer' (blue, short) | 'schild' (cyan) | 'bruch' (blue, bursts); prall: the round had bounced – a turquoise angle beside it
  treffer(kopf, tot, art = '', prall = false) {
    this.ruhe.regung(); this.markerNeu = true;   // the hero hit something himself this frame (trefferbild.js)
    if (!tot && this.markerUhr > 0 && this.markerTot) return;   // a kill is not wiped by the next round
    this.markerTot = tot; this.markerUhr = tot ? 0.32 : art === 'bruch' ? 0.24 : 0.14;
    const n = (tot ? 'tot' : art === 'bruch' ? 'bruch' : kopf ? 'kopf' : art) + (prall ? ' prall' : '') + ' an';
    this.e.marker.className = n;
    if ((tot || art === 'bruch') && this.e.marker.animate) this.e.marker.animate([{ transform: 'scale(1.9)' }, { transform: 'scale(1)' }], { duration: 130, easing: 'ease-out' });
  }
  // a real portion of health came back (not the slow regeneration)
  geheilt(von = 0, bis = 0) {
    const s = $('l-heil'); s.style.left = (von * 100).toFixed(1) + '%'; s.style.width = (Math.max(0, bis - von) * 100).toFixed(1) + '%';   // the part that came back, in mint
    if (s.animate) s.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 900, easing: 'ease-out' });
    const h = this.e.heilung; if (h && h.animate) h.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }); }

  banner(gross, klein = '', dauer = 2.6, art = '') {
    this.e.banner.className = art + ' an'; this.alt['banner.an'] = true;
    this.e['banner-gross'].textContent = gross; this.e['banner-klein'].textContent = klein;
    this.bannerUhr = dauer;
  }

  // key prompt (tutorial): [{ k: ['Shift'], t: 'Sprint' }, …] or null; fertig: tick it green, then fade it out
  taste(liste, fertig = false) {
    const el = this._taste || (this._taste = $('taste'));
    if (!el) return;
    clearTimeout(this._tasteAus);
    if (fertig) { if (!el.classList.contains('an')) return; el.classList.add('fertig'); this._tasteAus = setTimeout(() => el.classList.remove('an', 'fertig'), 700); return; }
    if (!liste || !liste.length) { el.classList.remove('an', 'fertig'); return; }
    const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    el.innerHTML = liste.map((p) => `<div class="teil">${[].concat(p.k).map((k) => `<kbd>${esc(k)}</kbd>`).join('')}<span>${esc(p.t)}</span></div>`).join('');
    el.classList.remove('fertig'); el.classList.add('an');
  }

  hinweis(text, dauer = 2) { this._text('hinweis', text); this._an('hinweis', true); this.hinweisUhr = dauer; }

  // the mission, top left: chapter number, title, sign; opens on every change and shrinks to one line after a few seconds
  mission(nr, titel, art = 'mission') {
    this._text('mission-nr', nr ? String(nr).padStart(2, '0') : ''); this._text('mission-titel', titel || '');
    if (this.alt.mz !== art) { this.alt.mz = art; $('mission-zeichen').innerHTML = MISSIONSZEICHEN[art] || MISSIONSZEICHEN.mission; }
    this.ruhe.neuesZiel();
  }
  ziel(text) {
    if (text !== this.alt['auftrag-text']) { if (text && this.beiZiel) this.beiZiel(text); this.ruhe.neuesZiel(); if (text) { this._neu(this.e.mission, 'neu', 500); if (!this.alt['auftrag-text'] || text.split(' – ')[0] !== this.alt['auftrag-text'].split(' – ')[0]) this.zeigeZiel(); } }
    this._text('auftrag-text', text); this._an('mission', !!text);
    this.e.mission.classList.toggle('dringend', /\d(\.\d)? s\b|\d m\b|civilian|taking someone|back into|get rid of/i.test(text || ''));   // countdowns and warnings stay on screen (top middle)
  }
  zeigeZiel() { this.aufgabeUhr = 6; this.e.mission.classList.remove('gesehen'); }
  // share of the mission that is done, 0..1, or null
  fortschritt(a) { const w = a === null ? -1 : Math.round(a * 100); if (this.alt.fort === w) return; this.alt.fort = w; const e = $('mission-weg'); e.classList.toggle('an', w >= 0); e.firstChild.style.width = Math.max(0, w) + '%'; }

  // marker at the goal in the world, with the distance; at the edge it points the way. ort { x, y, z } or null; feind = red
  zielmarke(ort, meter, feind, kamera, v) {
    const an = !!ort && (feind || meter > 3); this._an('zielmarke', an);
    if (!an) return;
    v.set(ort.x, ort.y, ort.z).applyMatrix4(kamera.matrixWorldInverse); const hinten = v.z > -0.1; v.applyMatrix4(kamera.projectionMatrix);
    const o = markerOrt(v.x, v.y, hinten, innerWidth, innerHeight, Math.min(innerWidth, innerHeight) * 0.13), e = this.e.zielmarke;
    e.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px)`;
    const w = o.rand ? Math.round(o.winkel * 20) / 20 : 0;
    if (this.alt.zmw !== w) { this.alt.zmw = w; e.firstChild.style.setProperty('--w', w + 'rad'); }
    const k = (feind ? 'f' : '') + (o.rand ? 'r' : ''); if (this.alt.zmk !== k) { this.alt.zmk = k; e.classList.toggle('feind', feind); e.classList.toggle('rand', o.rand); }
    const t = Math.round(meter) + ' m'; if (this.alt.zmt !== t) { this.alt.zmt = t; e.lastChild.textContent = t; }
  }

  // radio: portrait, faction colour, waves; at most three lines, longer lines turn over like pages. wer: key of the speaker
  funk(sprecher, text, wer = '') {
    const farbe = sprecher.farbe || '#3fd0ff', held = wer === this.heldId, art = held ? 'ohne' : FUNKBILD[wer] ? wer : 'sonst';
    this.e['funk-wer'].textContent = sprecher.name;
    this.e.funk.style.setProperty('--farbe', farbe); this.e.funk.classList.toggle('aegis', wer === 'voss');
    if (this.alt.funkBild !== art + farbe) { this.alt.funkBild = art + farbe; $('funk-bild').innerHTML = held ? '' : FUNKBILD[art](farbe); this.e.funk.classList.toggle('ohne-bild', held); }
    this.funkSeiten = seiten(text); this._funkSeite();
    this._an('funk', true); this._neu(this.e.funk, 'neu', 320);
  }
  _funkSeite() { this.funkVoll = this.funkSeiten.shift(); this.funkN = 0; this.e['funk-text'].textContent = ''; this.funkUhr = Math.max(this.funkSeiten.length ? 1.6 : 2.6, (this.funkSeiten.length ? 0.4 : 1.6) + this.funkVoll.length * 0.065); }

  // somebody speaks close by: bottom centre. optional talk waits while a fight is on
  rede(name, text, dauer = 2.4, farbe = '#ffc857', optional = false) {
    if (optional && text.length > 60 && this.ruhe.uhr < 2) { this.redeWarten = [name, text, dauer, farbe]; return; }
    this._text('rede-wer', name); this._text('rede-text', text); this.e.rede.style.setProperty('--farbe', farbe); this._an('rede', true); this.redeUhr = dauer;
  }

  // Balken über Gegnern, die gerade getroffen wurden (Bibel: vorher steht nichts über ihnen).
  // Segmente: Leben weiß, Rüstung gelb, Schild hell gestreift. Krabbler (Schwarm) und Bosse bekommen keinen.
  gegnerBalken(gegner, kamera, v) {
    const box = this._balken || (this._balken = document.getElementById('gegner-balken'));
    if (!box) return;
    const W = innerWidth, H = innerHeight, zeige = [];
    for (const g of gegner) if (g.leben > 0 && (g.ruhe || 0) < 3 && !g.a.schwarm && !g.boss) zeige.push(g);
    zeige.length = Math.min(zeige.length, 14);
    while (box.children.length < zeige.length) {
      const d = document.createElement('div'); d.className = 'gb';
      d.innerHTML = '<i class="gl"></i><i class="gr"></i><i class="gs"></i>'; box.appendChild(d);
    }
    for (let i = 0; i < box.children.length; i++) {
      const d = box.children[i], g = zeige[i];
      if (!g) { if (d.style.display !== 'none') d.style.display = 'none'; continue; }
      v.set(g.k.x, g.k.y + g.a.h + 0.45, g.k.z).project(kamera);
      if (v.z > 1) { d.style.display = 'none'; continue; }
      const voll = g.max + (g.a.ruestung || 0) + (g.a.schild || 0), b = Math.max(34, Math.min(120, voll / 6));
      d.style.display = ''; d.style.width = b + 'px';
      d.style.transform = `translate(${((v.x + 1) / 2 * W - b / 2).toFixed(0)}px,${((1 - v.y) / 2 * H).toFixed(0)}px)`;
      d.style.opacity = Math.min(1, 3 - (g.ruhe || 0)).toFixed(2);
      const [l, r, s] = d.children;
      l.style.width = (100 * g.leben / voll).toFixed(1) + '%';
      r.style.width = (100 * (g.ruestung || 0) / voll).toFixed(1) + '%';
      s.style.width = (100 * (g.schild || 0) / voll).toFixed(1) + '%';
    }
  }

  // the weapon, bottom right. o: { zahl, max, knapp, laedt 0..1, hitze 0..1 | null, stufe } or { axt: true, kombo 0..3, hitze }; null = none
  waffe(o) {
    const e = this.e.waffe, h = o && o.hitze !== null && o.hitze !== undefined ? Math.round(o.hitze * 50) / 50 : -1, st = o && (o.stufe || hitzeStufe(Math.max(0, h), false, false)), key = !o ? '' : [o.axt ? 'x' + o.kombo : o.zahl + '/' + o.max, o.knapp, Math.round((o.laedt || 0) * 40), h, st].join();
    if (this.alt.waffe === key) return;
    if (this.alt.zahl !== undefined && o && !o.axt && this.alt.zahl !== o.zahl) { this.ruhe.regung(); const n = this.e.munition.firstChild; if (n.animate) n.animate([{ transform: `translateY(${o.zahl > this.alt.zahl ? 9 : -9}px) scale(1.06)` }, { transform: 'none' }], { duration: 90, easing: 'ease-out' }); }
    this.alt.waffe = key; this.alt.zahl = o ? o.zahl : undefined; this.umfeld.munition = o && o.max ? o.zahl / o.max : o && o.zahl === '∞' ? 0 : 1; $('kreuz').classList.toggle('nah', !!(o && o.axt));
    e.className = !o ? 'keine' : (o.axt ? 'axt' : '') + (o.knapp ? ' knapp' : o.max && o.zahl <= o.max / 3 ? ' wenig' : '') + (o.max && o.zahl === 0 ? ' leer' : '') + (o.laedt > 0 ? ' laedt' : '') + (h < 0 ? ' ohne-hitze' : '') + ' h-' + st;
    if (!o) return;
    const b = o.axt ? WAFFENBILD.axt : WAFFENBILD[o.bild] || this.waffenbild; if (this.alt.wbild !== b) { this.alt.wbild = b; $('waffe-bild').innerHTML = b + b; if (this.alt.waffeDa) this._neu(e, 'wechsel', 260); this.alt.waffeDa = true; this.ruhe.regung(); }
    e.style.setProperty('--hitze', Math.max(0, h)); e.style.setProperty('--laedt', o.laedt || 0); e.style.setProperty('--hf', HITZEFARBE[st]);
    if (o.axt) { [...$('kombo').querySelectorAll('s')].forEach((s, i) => s.classList.toggle('an', i < o.kombo)); return; }
    const m = this.e.munition; m.firstChild.textContent = o.zahl; m.lastChild.textContent = o.max ? '/' + o.max : o.einheit || ''; e.style.setProperty('--marke', (o.marke || 0.75) * 100 + '%');
  }

  dunkel(an) { if (this.alt.dunkel !== an) { this.alt.dunkel = an; this.hud.classList.toggle('dunkel', an); } }

  // the title card of a boss: slams in, then tears into pieces and hands over to the bar. kurz: seen before
  bossAuftritt(b, kurz = false) {
    const el = $('auftritt'), esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const karte = `<div class="karte"><div class="strich a"></div><div class="feld"></div><div class="strich b"></div><div class="gestalt">${bossbild(b).gross}</div><b>${esc(b.name)}</b><span>${esc(b.titel)}</span></div>`;
    el.innerHTML = [0, 1, 2, 3, 4, 5].map((i) => `<div class="stueck s${i}">${karte}</div>`).join('');
    el.className = kurz ? 'an kurz' : 'an';
    this.auftrittUhr = kurz ? 0.75 : 1.45;
    return this.auftrittUhr;
  }

  // the bar at the top: b = Boss from boss.js / goliath.js or null. One plate per phase; a lost phase breaks its plate
  boss(b) {
    const an = !!b;
    if (this.alt.bossKampf !== an) { this.alt.bossKampf = an; this.hud.classList.toggle('bosskampf', an); if (!an) this.alt.bossWer = null; }
    this._an('bossleiste', an && this.auftrittUhr <= 0);
    if (!b) return;
    const g = b.g, G = b.grenzen || [0.5], el = $('boss-platten');
    if (this.alt.bossWer !== b) {
      this.alt.bossWer = b; this.alt.bossB = ''; this.alt.bossP = b.phase; this.alt.bossM = '';
      this._text('boss-name', b.name); this._text('boss-titel', b.titel); $('boss-zeichen').innerHTML = bossbild(b).zeichen;
      el.innerHTML = platten(1, 0, G).map((q, i) => `<div class="bp${i + 1 < b.phase ? ' weg' : ''}" style="flex:${q.breite.toFixed(3)}"><u></u><i></i><b></b></div>`).join('');
    }
    if (this.alt.bossPh !== b.phase) { this.alt.bossPh = b.phase; this.e.bossleiste.dataset.phase = b.phase; }
    if (b.phase > this.alt.bossP) { for (let i = this.alt.bossP - 1; i < b.phase - 1; i++) this._plattenbruch(el.children[i]); this.alt.bossP = b.phase; if (this.beiBruch) this.beiBruch(); }
    const L = platten(Math.max(0, g.leben) / g.max, b.zuletzt / g.max, G), key = L.map((q) => q.voll.toFixed(3) + q.nach.toFixed(2)).join();
    if (this.alt.bossB !== key) { this.alt.bossB = key; L.forEach((q, i) => { const [nach, voll] = el.children[i].children; voll.style.transform = `scaleX(${q.voll.toFixed(3)})`; nach.style.transform = `scaleX(${q.nach.toFixed(3)})`; }); }
    if (b.teile) {
      const m = Object.keys(MODUL).filter((k) => k in b.teile).map((k) => k + (b.teile[k] > 0 ? 1 : 0)).join();
      if (this.alt.bossM !== m) { this.alt.bossM = m; $('boss-module').innerHTML = Object.keys(MODUL).filter((k) => k in b.teile).map((k) => `<i class="${b.teile[k] > 0 ? '' : 'weg'}">${MODUL[k]}</i>`).join(''); }
    } else if (this.alt.bossM !== '-') { this.alt.bossM = '-'; $('boss-module').textContent = ''; }
    const bruch = b.zustand === 'taumelt', h = bruch ? 100 : Math.round(b.haltung / b.haltungMax * 100);
    if (this.alt.bossH !== h) { this.alt.bossH = h; this.e['boss-haltung'].firstChild.style.width = h + '%'; }
    if (this.alt.bossVoll !== bruch) { this.alt.bossVoll = bruch; this.e.bossleiste.classList.toggle('offen', bruch); }
  }
  _plattenbruch(el) {
    if (!el) return;
    el.classList.add('weg');
    for (let i = 0; i < 9; i++) {
      const s = document.createElement('em'), x = 4 + i * 11.5; s.style.cssText = `left:${x}%;--x:${((i * 37 % 60) - 30)}px;--r:${(i * 97 % 300) - 150}deg;--d:${(i * 0.03).toFixed(2)}s;--b:${12 + i * 7 % 18}px`; el.append(s); setTimeout(() => s.remove(), 1300);
    }
  }

  sieg(name) {
    this.e['sieg-klein'].textContent = name;
    const s = this.e.sieg; s.classList.remove('an'); void s.offsetWidth; s.classList.add('an');
  }

  // FRACTURE, top right under the score: skull with the level of the next boss, Aether, an anomaly, the build. q.uhr: seconds left or null (large, centre)
  lauf(q, habe = '') {
    this._an('inf-lauf', !!q); this._an('inf-uhr', !!q && q.uhr != null); if (!q) return;
    const t = `${q.boss ? `<span class="boss">${SCHAEDEL}${q.boss}</span>` : ''}<span>◆ ${q.aether}</span>${q.anomalie ? `<em>${q.anomalie}</em>` : ''}`;
    if (this.alt.infZ !== t) { this.alt.infZ = t; this.e['inf-zeilen'].innerHTML = t; }
    if (this.alt.infK !== habe) { this.alt.infK = habe; this.e['inf-karten'].innerHTML = habe; }
    if (q.uhr != null) { const n = Math.ceil(q.uhr), u = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; this._text('inf-uhr', u); this.e['inf-uhr'].classList.toggle('knapp', n <= 10); }
  }
  welle(text, rest = '') { this._an('welle', text !== null); if (text !== null) { if (text !== this.alt['welle-text']) this._neu(this.e.welle, 'frisch', 3500); this._text('welle-text', text); this._text('welle-rest', rest); } }
  punkte(n) { this._an('punkte', n !== null); if (n !== null) this._text('punkte', n.toLocaleString('de-DE')); }
  // plaza combo under the score: multiplier, count and a bar that runs down; Overdrive shows in the same place
  combo(n, mult = 1, rest = 0, kraft = 0) {
    const an = n >= 2 || kraft > 0; this._an('combo', an); if (!an) return;
    this._text('combo-x', kraft > 0 ? `OVERDRIVE ${Math.ceil(kraft)}` : mult > 1 ? `×${mult}` : '');
    this._text('combo-n', n >= 2 ? `${n} combo` : '');
    const w = Math.round((kraft > 0 ? kraft / 10 : rest) * 100);
    if (this.alt.cb !== w) { this.alt.cb = w; this.e['combo-balken'].style.width = w + '%'; }
  }
  gefallen(an, text = '') { if (an) this.e['gefallen-klein'].textContent = text; this._an('gefallen', an); }

  schritt(dt) {
    this.zeit += dt;
    if (this.rot > 0 || this.alt.rotAn || this.randNot > 0) {
      this.rot = Math.max(0, this.rot - dt * 0.9);
      this.e.rot.style.opacity = Math.max(this.rot, this.randNot || 0).toFixed(2); this.alt.rotAn = this.rot > 0 || this.randNot > 0;   // randNot: low health on levels without post-processing
    }
    if (this.woher > 0 || this.alt.woherAn) {
      this.woher = Math.max(0, this.woher - dt);
      this.e.woher.style.opacity = (Math.min(1, this.woher * 2) * (this.woherK || 1)).toFixed(2); this.alt.woherAn = this.woher > 0;
    }
    if (this.markerUhr > 0) { this.markerUhr -= dt; if (this.markerUhr <= 0) this.e.marker.className = ''; }
    if (this.bannerUhr > 0) { this.bannerUhr -= dt; if (this.bannerUhr <= 0) this._an('banner', false); }
    if (this.auftrittUhr > 0 && (this.auftrittUhr -= dt) <= 0) { $('auftritt').className = ''; $('auftritt').textContent = ''; }
    if (this.redeUhr > 0) { this.redeUhr -= dt; if (this.redeUhr <= 0) this._an('rede', false); }
    else if (this.redeWarten && this.ruhe.uhr >= 2) { const w = this.redeWarten; this.redeWarten = null; this.rede(...w); }
    const U = this.umfeld, still = this.ruhe.schritt({ dt, feind: U.feind, lage: U.lage, munition: U.munition, dauernd: U.dauernd, boss: !!this.alt.bossKampf, leben: this.anteil, faehig: this.faehigBereit, ultiAktiv: this.e.ulti.dataset.z === 'aktiv' });
    const sk = Object.keys(still).filter((k) => still[k]).map((k) => 'still-' + k).join(' '); if (this.alt.still !== sk) { this.alt.still = sk; this.e.pult.className = sk; this.hud.classList.toggle('still-kreuz', !!still.kreuz); }
    if (this.alt.hudArt !== this.ruhe.art) { this.alt.hudArt = this.ruhe.art; document.body.dataset.hud = this.ruhe.art; }   // kampf | ruhig | gespraech, for parts outside #pult
    if (this.aufgabeUhr > 0 && (this.aufgabeUhr -= dt) <= 0) this.e.mission.classList.add('gesehen');   // clean display: the task steps off after a moment
    if (this.hinweisUhr > 0) { this.hinweisUhr -= dt; if (this.hinweisUhr <= 0) this._an('hinweis', false); }
    if (this.funkUhr > 0) {
      this.funkUhr -= dt;
      if (this.funkN < this.funkVoll.length) {
        this.funkN = Math.min(this.funkVoll.length, this.funkN + dt * 70);
        this.e['funk-text'].textContent = this.funkVoll.slice(0, Math.floor(this.funkN));
      }
      if (this.funkUhr <= 0) { if (this.funkSeiten && this.funkSeiten.length) this._funkSeite(); else this._an('funk', false); }
    }
  }

  // --- Karte: die ganze Stadt, Norden oben
  _karteBauen() {
    const c = this.e.karte, dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth || 168, h = c.clientHeight || 112;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    this.kx = c.width / (GRENZE.x1 - GRENZE.x0); this.kz = c.height / (GRENZE.z1 - GRENZE.z0);
    const g = document.createElement('canvas'); g.width = c.width; g.height = c.height;
    const x = g.getContext('2d');
    x.fillStyle = 'rgba(10, 13, 20, 0.82)'; x.fillRect(0, 0, g.width, g.height);
    x.fillStyle = 'rgba(96, 108, 132, 0.55)';
    // another city draws its own map: stadtKarte(ctx, X, Z)
    this.dpr = dpr;
    if (this.stadtKarte) { this.stadtKarte(x, (v) => (v - GRENZE.x0) * this.kx, (v) => (v - GRENZE.z0) * this.kz); this.grund = g; this.dpr = dpr; return; }
    for (let i = -1; i <= 4; i++) for (let j = -1; j <= 4; j++) {
      const b = blockRect(i, j);
      x.fillStyle = i === PARK.i && j === PARK.j ? 'rgba(70, 140, 84, 0.75)' : (i < 0 || i > 3 || j < 0 || j > 3) ? 'rgba(70, 80, 100, 0.4)' : 'rgba(96, 108, 132, 0.55)';
      x.fillRect((b.x0 - GRENZE.x0) * this.kx, (b.z0 - GRENZE.z0) * this.kz, (b.x1 - b.x0) * this.kx, (b.z1 - b.z0) * this.kz);
    }
    this.grund = g; this.dpr = dpr;
  }

  // d: { x, z, gier, gegner: [{k, art}], dinge: [{x, z, ziel, art}], marke: [x, z] | null }
  karte(d) {
    const c = this.e.karte, x = c.getContext('2d'), kx = this.kx, kz = this.kz, s = this.dpr;
    const X = (v) => (v - GRENZE.x0) * kx, Z = (v) => (v - GRENZE.z0) * kz;
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(this.grund, 0, 0);
    if (d.marke) {
      const p = 0.5 + 0.5 * Math.sin(this.zeit * 5);
      x.strokeStyle = '#3fd0ff'; x.lineWidth = 1.5 * s;
      x.beginPath(); x.arc(X(d.marke[0]), Z(d.marke[1]), (3.5 + p * 3) * s, 0, 6.283); x.stroke();
      x.fillStyle = '#3fd0ff'; x.beginPath(); x.arc(X(d.marke[0]), Z(d.marke[1]), 2.2 * s, 0, 6.283); x.fill();
    }
    for (const o of d.dinge) {
      x.fillStyle = o.ziel ? '#ff9a2e' : o.art === 'herz' ? '#3dff8a' : '#8fe6ff';
      if (o.ziel) x.fillRect(X(o.x) - 2.5 * s, Z(o.z) - 2.5 * s, 5 * s, 5 * s);
      else { x.beginPath(); x.arc(X(o.x), Z(o.z), 1.8 * s, 0, 6.283); x.fill(); }
    }
    x.fillStyle = '#ff4030';
    for (const g of d.gegner) { x.beginPath(); x.arc(X(g.k.x), Z(g.k.z), (g.art === 'koloss' ? 4 : g.art === 'brecher' ? 2.6 : 1.8) * s, 0, 6.283); x.fill(); }
    // Held: Pfeil in Blickrichtung
    x.save();
    x.translate(X(d.x), Z(d.z)); x.rotate(-d.gier);
    x.fillStyle = '#ffc531'; x.strokeStyle = '#14161c'; x.lineWidth = 1 * s;
    x.beginPath(); x.moveTo(0, -6 * s); x.lineTo(4 * s, 4.5 * s); x.lineTo(0, 2.4 * s); x.lineTo(-4 * s, 4.5 * s); x.closePath(); x.fill(); x.stroke();
    x.restore();
  }
}

// Winkel eines Punktes zur Blickrichtung des Helden (0 = vorn, + = rechts).
export function winkelZu(spieler, x, z) {
  const dx = x - spieler.k.x, dz = z - spieler.k.z, sg = Math.sin(spieler.gier), cg = Math.cos(spieler.gier);
  return Math.atan2(dx * cg - dz * sg, -dx * sg - dz * cg);
}
