// What is left of the screen overlay (Justin 30.12.: no HUD). Values are shown on the figure and in the world; here only:
// crosshair and hit marks, a narrow life bar when hurt, radio and talk, short help texts, the task while paused.
import { MISSIONSZEICHEN } from './hudzeichen.js';
import { FUNKBILD } from './hudportraet.js';
import { Ruhe, mass, markerOrt } from './hudruhe.js';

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
    for (const id of ['rot', 'woher', 'marker', 'heilung', 'mission', 'auftrag-text', 'mission-nr', 'mission-titel', 'zielmarke', 'welle', 'welle-text', 'welle-rest', 'pult', 'gefallen-klein', 'figur', 'l-weg', 'l-leben', 'l-panzer', 'l-schild',
      'rede', 'rede-wer', 'rede-text', 'punkte', 'funk', 'funk-wer', 'funk-text', 'gefallen', 'hinweis', 'inf-lauf', 'inf-zeilen', 'inf-karten', 'inf-uhr']) this.e[id] = $(id);
    this.alt = {};
    this.rot = 0; this.woher = 0; this.markerUhr = 0; this.funkUhr = 0; this.funkVoll = ''; this.funkN = 0; this.hinweisUhr = 0;
    this.redeUhr = 0; this.redeWarten = null;
    this.ruhe = new Ruhe(); this.umfeld = { feind: 1e9 }; this.groesse = 1;
    this.masse();
    addEventListener('resize', () => this.masse());
  }
  // one scale for everything in the HUD: sizes in hud.css are pixels at 1920 × 1080
  masse(groesse = this.groesse) {
    this.groesse = groesse;
    const m = mass(innerWidth, innerHeight, groesse, document.body.classList.contains('handy'));
    this.hud.style.setProperty('--hz', m.zoom.toFixed(4)); this.hud.style.setProperty('--seite', m.seite + 'px');
  }
  // nearest enemy in metres and what is going on (spiel.lage, open world only): decides when the crosshair steps back
  lage(feind, lage) { this.umfeld.feind = feind; this.umfeld.lage = lage; }

  // Text nur anfassen, wenn er sich ändert (spart dem Browser Arbeit).
  _text(id, t) { if (this.alt[id] !== t) { this.alt[id] = t; this.e[id].textContent = t; } }
  _an(id, an) { const k = id + '.an'; if (this.alt[k] !== an) { this.alt[k] = an; this.e[id].classList.toggle('an', an); } }

  // the chosen hero: accent colour and the labels of the thumb buttons on a phone
  held(h) {
    this.heldId = h.id;
    this.hud.className = (this.hud.className.replace(/\s*held-\w+/g, '') + ' held-' + h.id).trim();
    this.hud.style.setProperty('--heldfarbe', h.farbe); this.hud.style.setProperty('--akzent', h.farbe);
    const KNOPF = { RMB: 't-schild', C: 't-weg', V: 't-weg', R: 't-laden', E: 't-laden', Shift: 't-weg' };
    for (const id of [...Object.values(KNOPF), 't-kraft']) { const k = $(id); k.classList.remove('chipk', 'aktiv', 'da'); k.style.removeProperty('--fuell'); }
    $('t-laden').textContent = 'RELOAD';
    // Funke rennt von selbst: der Laufknopf wird zum Nahkampf, der Schildknopf zum Zielen
    $('t-rennen').textContent = h.autoRennen ? 'MELEE' : 'RUN'; $('t-rennen').dataset.knopf = h.autoRennen ? 'nahkampf' : 'rennen';
    if (h.autoRennen) { $('t-schild').textContent = 'AIM'; $('t-schild').classList.add('da'); }
    this.faehig = h.chips.map((c) => {
      const knopf = c.touch ? $(c.knopf || KNOPF[c.taste]) : null;
      if (knopf) { knopf.textContent = c.touch; knopf.classList.add('chipk', 'da'); }
      return { knopf, name: c.touch, war: true };
    });
    $('t-super').style.display = h.super.ohneTaste ? 'none' : '';
    this.alt.super = this.alt.zust = this.alt.leben = null; this.ultiBereit = true;
  }
  // abilities: { a: 0..1 (1 = ready), an: running, n: charges } each. A sound when one is ready again; the phone button fills
  chips(liste) {
    (this.faehig || []).forEach((c, i) => {
      const s = liste[i]; if (!s) return;
      const w = Math.round(Math.max(0, Math.min(1, s.a)) * 25) * 4, bereit = w >= 100;
      if (bereit && !c.war && this.beiBereit) this.beiBereit();
      if (c.war && !bereit) this.ruhe.regung();
      c.war = bereit;
      if (c.knopf) { c.knopf.style.setProperty('--fuell', w + '%'); c.knopf.classList.toggle('aktiv', !!s.an); if (s.n !== undefined) c.knopf.textContent = c.name + ' ' + s.n; }
    });
  }
  // ultimate: ladung 0..100; aktiv = share left while it runs. A sound when it is ready; the phone button shows it
  superkraft(ladung, bereit, aktiv) {
    if (bereit && !this.ultiBereit && this.beiUlti) this.beiUlti();
    this.ultiBereit = bereit || aktiv > 0;
    const w = aktiv > 0 ? Math.round(aktiv * 50) * 2 : Math.floor(ladung), key = (aktiv > 0 ? 'a' : bereit ? 'b' : '') + w;
    if (this.alt.super === key) return;
    this.alt.super = key;
    const t = $('t-super'); t.style.setProperty('--fuell', w + '%'); t.classList.toggle('bereit', bereit && !(aktiv > 0));
  }
  // close combat changes the crosshair
  nahkampf(an) { $('kreuz').classList.toggle('nah', an); }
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
    this.hud.className = 'modus-' + art + (this.heldId ? ' held-' + this.heldId : ''); this.alt.zust = null; document.body.classList.remove('zeitlupe');
    this.ziel(''); this.mission('', MODUSWORT[art] || '', art); this.fortschritt(null); this.zielmarke(null); this.redeUhr = 0; this.redeWarten = null; this._an('rede', false); this.ruhe.regung(); this.umfeld.feind = 1e9; this.welle(null); this.lauf(null); this.punkte(null); this.gefallen(false);
    this.alt.still = null; this.funkUhr = 0; this.funkSeiten = []; this._an('funk', false);
    this.rot = 0; this.woher = 0;
  }

  leben(held) {
    const pm = held.panzerMax || 0, voll = held.max + pm, p = Math.max(0, held.panzer || 0), sch = Math.max(0, held.schutz || 0), alles = held.leben + p, f = (w) => (Math.max(0, Math.min(1, w)) * 100).toFixed(1) + '%';
    if (this.alt.alles > 0 && alles - this.alt.alles > voll * 0.04 && !this.alt.war0) { this.geheilt(this.alt.alles / voll, alles / voll); if (this.beiHeil) this.beiHeil(); }
    if (alles < this.alt.alles) this.ruhe.regung();
    this.alt.war0 = held.tot; this.alt.alles = alles;
    // cream health, then golden armour, then turquoise passing shields (held.schutz) in one bar; the lost part stays red for a moment (CSS)
    const key = Math.ceil(alles + sch) + '|' + Math.ceil(p) + '|' + voll;
    if (this.alt.leben === key) return;
    this.alt.leben = key;
    const L = held.leben / voll, S = Math.min(sch / voll, 1);
    this.e['l-leben'].style.width = f(L); this.e['l-panzer'].style.left = f(L); this.e['l-panzer'].style.width = f(p / voll);
    this.e['l-weg'].style.width = f(L + p / voll);
    const sl = Math.min(L + p / voll, 1 - S); this.e['l-schild'].style.left = f(sl); this.e['l-schild'].style.width = f(S);
    this.e.figur.style.setProperty('--teile', Math.round(voll / (voll > 300 ? 50 : 25)));
    this.e.figur.classList.toggle('knapp', held.leben / held.max < 0.25 && !held.tot); this.e.figur.classList.toggle('tot', !!held.tot); this.e.figur.classList.toggle('unverletzt', held.leben >= held.max && !sch);
  }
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
    this.ruhe.regung();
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

  // the task: chapter number, title, sign. Seen while paused; countdowns and warnings show at the top middle
  mission(nr, titel, art = 'mission') {
    this._text('mission-nr', nr ? String(nr).padStart(2, '0') : ''); this._text('mission-titel', titel || '');
    if (this.alt.mz !== art) { this.alt.mz = art; $('mission-zeichen').innerHTML = MISSIONSZEICHEN[art] || MISSIONSZEICHEN.mission; }
  }
  ziel(text) {
    if (text !== this.alt['auftrag-text'] && text && this.beiZiel) this.beiZiel(text);
    this._text('auftrag-text', text); this._an('mission', !!text);
    this.e.mission.classList.toggle('dringend', /\d(\.\d)? s\b|\d m\b|civilian|taking someone|back into|get rid of/i.test(text || ''));   // countdowns and warnings stay on screen (top middle)
  }
  // share of the mission that is done, 0..1, or null
  fortschritt(a) { const w = a === null ? -1 : Math.round(a * 100); if (this.alt.fort === w) return; this.alt.fort = w; const e = $('mission-weg'); e.classList.toggle('an', w >= 0); e.firstChild.style.width = Math.max(0, w) + '%'; }

  // the last enemies of a wave, with the distance; at the edge it points the way. ort { x, y, z } or null. (Goals: the light beam.)
  zielmarke(ort, meter, kamera, v) {
    const an = !!ort; this._an('zielmarke', an);
    if (!an) return;
    v.set(ort.x, ort.y, ort.z).applyMatrix4(kamera.matrixWorldInverse); const hinten = v.z > -0.1; v.applyMatrix4(kamera.projectionMatrix);
    const o = markerOrt(v.x, v.y, hinten, innerWidth, innerHeight, Math.min(innerWidth, innerHeight) * 0.13), e = this.e.zielmarke;
    e.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px)`;
    const w = o.rand ? Math.round(o.winkel * 20) / 20 : 0;
    if (this.alt.zmw !== w) { this.alt.zmw = w; e.firstChild.style.setProperty('--w', w + 'rad'); }
    if (this.alt.zmk !== o.rand) { this.alt.zmk = o.rand; e.classList.add('feind'); e.classList.toggle('rand', o.rand); }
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

  // Balken über Gegnern, die gerade getroffen wurden (Bibel: vorher steht nichts über ihnen). Auch Bosse.
  // Segmente: Leben weiß, Rüstung gelb, Schild hell gestreift. Krabbler (Schwarm) bekommen keinen.
  gegnerBalken(gegner, kamera, v) {
    const box = this._balken || (this._balken = document.getElementById('gegner-balken'));
    if (!box) return;
    const W = innerWidth, H = innerHeight, zeige = [];
    for (const g of gegner) if (g.leben > 0 && (g.ruhe || 0) < 3 && !g.a.schwarm) zeige.push(g);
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

  dunkel(an) { if (this.alt.dunkel !== an) { this.alt.dunkel = an; this.hud.classList.toggle('dunkel', an); } }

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
    if (this.redeUhr > 0) { this.redeUhr -= dt; if (this.redeUhr <= 0) this._an('rede', false); }
    else if (this.redeWarten && this.ruhe.uhr >= 2) { const w = this.redeWarten; this.redeWarten = null; this.rede(...w); }
    const ruhig = this.ruhe.schritt({ dt, ...this.umfeld });
    if (this.alt.still !== ruhig) { this.alt.still = ruhig; this.hud.classList.toggle('still-kreuz', ruhig); }
    if (this.alt.hudArt !== this.ruhe.art) { this.alt.hudArt = this.ruhe.art; document.body.dataset.hud = this.ruhe.art; }   // kampf | ruhig | gespraech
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
}

// Winkel eines Punktes zur Blickrichtung des Helden (0 = vorn, + = rechts).
export function winkelZu(spieler, x, z) {
  const dx = x - spieler.k.x, dz = z - spieler.k.z, sg = Math.sin(spieler.gier), cg = Math.cos(spieler.gier);
  return Math.atan2(dx * cg - dz * sg, -dx * sg - dz * cg);
}
