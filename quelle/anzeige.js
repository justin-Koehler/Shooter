// Die Anzeige im Spiel: Lebensenergie, Trefferzeichen, Auftrag, Funk, Wellen, Endgegner, Karte.
import { GRENZE, PARK, blockRect } from './plan.js';
import { SYMBOL, WAFFENBILD, MAUS_RECHTS } from './hudzeichen.js';
import { PORTRAET } from './menuebild.js';

const $ = (id) => document.getElementById(id);

export class Anzeige {
  constructor() {
    this.hud = $('hud');
    this.e = {};
    for (const id of ['rot', 'woher', 'marker', 'heilung', 'auftrag', 'auftrag-text', 'auftrag-weg', 'pfeil', 'meter', 'welle', 'welle-text', 'welle-rest', 'bossleiste', 'boss-name', 'boss-titel', 'boss-zahl', 'boss-balken', 'boss-nach', 'boss-haltung', 'boss-haltung-balken', 'sieg', 'sieg-gross', 'sieg-klein', 'gefallen-klein', 'leben-nach', 'ausdauer', 'ausdauer-balken',
      'banner', 'banner-gross', 'banner-klein', 'leben', 'leben-balken', 'leben-zahl', 'punkte', 'funk', 'funk-wer', 'funk-text', 'gefallen', 'hinweis', 'karte', 'combo', 'combo-x', 'combo-n', 'combo-balken', 'inf-lauf', 'inf-zeilen', 'inf-karten']) this.e[id] = $(id);
    this.alt = {};
    this.rot = 0; this.woher = 0; this.markerUhr = 0; this.bannerUhr = 0; this.funkUhr = 0; this.funkVoll = ''; this.funkN = 0; this.hinweisUhr = 0;
    this.zeit = 0; this.kartenUhr = 0;
    this._karteBauen();
    addEventListener('resize', () => this._karteBauen());
  }

  // Text nur anfassen, wenn er sich ändert (spart dem Browser Arbeit).
  _text(id, t) { if (this.alt[id] !== t) { this.alt[id] = t; this.e[id].textContent = t; } }
  _an(id, an) { const k = id + '.an'; if (this.alt[k] !== an) { this.alt[k] = an; this.e[id].classList.toggle('an', an); } }

  // Der gewählte Held: Name, Waffe, Farbe, Beschriftung der Knöpfe am Handy
  held(h) {
    this.heldId = h.id;
    this.hud.className = (this.hud.className.replace(/\s*held-\w+/g, '') + ' held-' + h.id).trim();
    this.hud.classList.toggle('ulti-eigen', h.super.ladung === 'eigen');
    this.hud.style.setProperty('--heldfarbe', h.farbe);
    $('leben-name').textContent = h.name.toUpperCase(); $('leben-bild').innerHTML = h.id === 'funke' ? PORTRAET : ''; $('super-name').textContent = h.super.name;
    $('ausdauer').style.display = h.ausdauer === false ? 'none' : '';   // bible v2: Funke has no stamina
    $('waffe-name').textContent = h.waffe;
    $('waffe-bild').innerHTML = h.waffenbild || WAFFENBILD[h.id] || WAFFENBILD.funke; $('waffe-bild').title = h.waffe;
    // Fähigkeiten-Leiste: ein Feld je Fähigkeit; am Handy tragen die Knöpfe Name und Füllstand
    const C = $('chips'), KNOPF = { RMB: 't-schild', C: 't-weg', V: 't-weg', R: 't-laden', E: 't-laden', Shift: 't-weg' };
    C.textContent = '';
    for (const id of [...Object.values(KNOPF), 't-kraft']) { const k = $(id); k.classList.remove('chipk', 'aktiv', 'da'); k.style.removeProperty('--fuell'); }
    $('t-laden').textContent = 'RELOAD';
    // Funke rennt von selbst: der Laufknopf wird zum Nahkampf, der Schildknopf zum Zielen
    $('t-rennen').textContent = h.autoRennen ? 'MELEE' : 'RUN'; $('t-rennen').dataset.knopf = h.autoRennen ? 'nahkampf' : 'rennen';
    if (h.autoRennen) { $('t-schild').textContent = 'AIM'; $('t-schild').classList.add('da'); }
    this.chipEl = h.chips.map((c) => {
      const d = document.createElement('div'); d.className = 'chip';
      const i = document.createElement('i'), b = document.createElement('b'), u = document.createElement('u');
      if (c.taste === 'RMB') i.innerHTML = MAUS_RECHTS; else i.textContent = c.taste;
      // tile shows the symbol; the name stays as a tooltip and for screen readers
      const zeichen = SYMBOL[c.symbol] || (/^<svg/.test(c.symbol || '') && c.symbol); if (zeichen) b.innerHTML = zeichen; else b.textContent = c.name;
      d.title = c.name; d.setAttribute('aria-label', c.name);
      d.append(i, b, u); C.append(d);
      const knopf = c.touch ? $(c.knopf || KNOPF[c.taste]) : null;
      if (knopf) { knopf.textContent = c.touch; knopf.classList.add('chipk', 'da'); }
      return { d, u, knopf, name: c.touch, alt: '' };
    });
    // the ultimate: six energy cells in a tile, as on the rifle
    $('super').title = h.super.name; $('super').setAttribute('aria-label', h.super.name); $('super').classList.toggle('ohne', !!h.super.ohneTaste);
    this.zellenEl = Array.from({ length: 6 }, () => document.createElement('s')); $('super-ring').replaceChildren(...this.zellenEl); this.zellenFremd = false; this.alt.zellen = null;
    $('t-super').style.display = h.super.ohneTaste ? 'none' : '';   // Funke: no Q, his flamethrower is the white heat
    this.alt.super = null; this.alt.munition = null; this.alt.zust = null;
  }
  // Stand der Fähigkeiten: je Feld { a: 0..1 (1 = bereit), an: läuft gerade, n: Stückzahl }
  chips(liste) {
    if (!this.chipEl) return;
    this.chipEl.forEach((c, i) => {
      const s = liste[i]; if (!s) return;
      const w = Math.round(Math.max(0, Math.min(1, s.a)) * 25) * 4, key = w + (s.an ? 'a' : '') + (s.n === undefined ? '' : 'n' + s.n);
      if (c.alt === key) return;
      c.alt = key;
      c.d.className = 'chip' + (s.an ? ' aktiv' : w >= 100 ? ' bereit' : '');
      c.d.style.setProperty('--fuell', w + '%');
      c.u.textContent = s.n === undefined ? '' : s.n;
      if (c.knopf) { c.knopf.style.setProperty('--fuell', w + '%'); c.knopf.classList.toggle('aktiv', !!s.an); if (s.n !== undefined) c.knopf.textContent = c.name + ' ' + s.n; }
    });
  }
  // six cells: stand 0..6 with fraction, zustand 'laden' | 'bereit' | 'aktiv'
  zellen(stand, zustand, eigen = false) {
    if (!eigen) { if (!this.zellenFremd) $('super').classList.remove('ohne'); this.zellenFremd = true; }
    const w = Math.round(Math.max(0, Math.min(6, stand)) * 10), key = zustand + w;
    if (!this.zellenEl || this.alt.zellen === key) return;
    this.alt.zellen = key;
    $('super').className = (zustand === 'laden' ? '' : zustand) + ($('super').classList.contains('ohne') ? ' ohne' : '');
    $('leben-bild').classList.toggle('ulti', zustand === 'aktiv');
    this.zellenEl.forEach((z, i) => { const f = Math.max(0, Math.min(10, w - i * 10)); z.style.setProperty('--f', f * 10 + '%'); z.classList.toggle('ganz', f === 10); });
  }
  // Superkraft: ladung 0..100; aktiv = verbleibender Anteil 0..1, solange sie läuft
  superkraft(ladung, bereit, aktiv, taste) {
    const w = aktiv > 0 ? Math.round(aktiv * 50) * 2 : Math.floor(ladung), key = (aktiv > 0 ? 'a' : bereit ? 'b' : '') + w;
    if (this.alt.super === key) return;
    this.alt.super = key;
    const t = $('t-super');
    if (!this.zellenFremd) this.zellen(w * 0.06, aktiv > 0 ? 'aktiv' : bereit ? 'bereit' : 'laden', true);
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
    this.hud.className = 'modus-' + art + (this.heldId ? ' held-' + this.heldId : '') + (this.hud.classList.contains('ulti-eigen') ? ' ulti-eigen' : ''); this.alt.zust = null; document.body.classList.remove('zeitlupe');
    this.ziel(''); this.weg(null); this.boss(null); this.e.sieg.classList.remove('an'); this.welle(null); this.lauf(null); this.punkte(null); this.combo(0); this.gefallen(false);
    this.funkUhr = 0; this._an('funk', false); this.bannerUhr = 0; this._an('banner', false);
    this.rot = 0; this.woher = 0;
  }

  leben(held) {
    const alles = held.leben + held.panzer;
    if (this.alt.alles > 0 && alles - this.alt.alles > (held.max + held.panzerMax) * 0.04 && !this.alt.war0) { this.geheilt(this.alt.alles / (held.max + held.panzerMax), alles / (held.max + held.panzerMax)); if (this.beiHeil) this.beiHeil(); }
    this.alt.war0 = held.tot; this.alt.alles = alles;
    const au = Math.round(held.ausdauer / held.ausdauerMax * 100);
    if (this.alt.ausdauer !== au) { this.alt.ausdauer = au; this.e['ausdauer-balken'].style.width = au + '%'; }
    if (this.alt.leer !== held.erschoepft) { this.alt.leer = held.erschoepft; this.e.ausdauer.classList.toggle('leer', held.erschoepft); }
    // armour (yellow) sits after the green health in the same bar
    const pm = held.panzerMax || 0, voll = held.max + pm, p = Math.max(0, held.panzer || 0);
    const a = Math.max(0, held.leben / held.max), z = Math.ceil(held.leben + p), zp = Math.ceil(p);
    if (this.alt.leben === z && this.alt.panzer === zp) return;
    this.alt.leben = z; this.alt.panzer = zp;
    const gl = Math.max(0, held.leben / voll) * 100;
    this.e['leben-balken'].style.width = gl.toFixed(1) + '%';
    this.e['leben-nach'].style.width = (gl + p / voll * 100).toFixed(1) + '%';
    const lp = this._lp || (this._lp = document.getElementById('leben-panzer'));
    if (lp) { lp.style.left = gl.toFixed(1) + '%'; lp.style.width = (p / voll * 100).toFixed(1) + '%'; }
    this.e['leben-zahl'].textContent = z;
    if (this.alt.max !== voll) { this.alt.max = voll; this.e['leben-zahl'].dataset.max = Math.round(voll); this.e.leben.style.setProperty('--zellen', Math.max(4, Math.min(14, Math.round(voll / 35)))); }
    this.e.leben.classList.toggle('knapp', a < 0.3 && !held.tot); this.e.leben.classList.toggle('tot', !!held.tot);
  }

  // Der Held wurde getroffen. winkel: Richtung des Angreifers zur Blickrichtung (0 = vorn, + = rechts), stark 0..1
  schaden(winkel, stark) {
    // Justin (9 Dec): the red must match the hit – a scratch barely shows, a heavy blow fills the edge
    const k = Math.max(0, Math.min(1, stark));
    this.rot = Math.min(0.85, this.rot + k * 0.5); this.miene('aua', 380);
    this.woherK = Math.max(this.woher > 0 ? this.woherK || 0 : 0, 0.3 + 0.7 * k);
    this.woher = 0.6 + 0.6 * k;
    this.e.woher.style.transform = `rotate(${winkel.toFixed(2)}rad)`;
  }

  // art: '' | 'panzer' (blue, short) | 'schild' (cyan) | 'bruch' (blue, bursts); prall: the round had bounced – a turquoise angle beside it
  treffer(kopf, tot, art = '', prall = false) {
    if (!tot && this.markerUhr > 0 && this.markerTot) return;   // a kill is not wiped by the next round
    this.markerTot = tot; this.markerUhr = tot ? 0.32 : art === 'bruch' ? 0.24 : 0.14;
    const n = (tot ? 'tot' : art === 'bruch' ? 'bruch' : kopf ? 'kopf' : art) + (prall ? ' prall' : '') + ' an';
    this.e.marker.className = n;
    if ((tot || art === 'bruch') && this.e.marker.animate) this.e.marker.animate([{ transform: 'scale(1.9)' }, { transform: 'scale(1)' }], { duration: 130, easing: 'ease-out' });
  }
  // a real portion of health came back (not the slow regeneration)
  // the portrait reacts for a moment: 'aua' or 'heil'
  miene(art, ms) { const b = $('leben-bild'); clearTimeout(this._miene); b.classList.remove('aua', 'heil'); b.classList.add(art); this._miene = setTimeout(() => b.classList.remove(art), ms); }
  geheilt(von = 0, bis = 0) {
    this.miene('heil', 900);
    const s = $('leben-heil'); s.style.left = (von * 100).toFixed(1) + '%'; s.style.width = (Math.max(0, bis - von) * 100).toFixed(1) + '%';   // the part that came back, in mint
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

  ziel(text) { if (text && text !== this.alt['auftrag-text'] && this.beiZiel) this.beiZiel(text); this._text('auftrag-text', text); this._an('auftrag', !!text); }

  // Pfeil zum Ziel: winkel zur Blickrichtung, Entfernung in Metern; null = kein Pfeil. feind = roter Pfeil
  weg(winkel, meter, feind = false) {
    this._an('auftrag-weg', winkel !== null);
    if (winkel === null) return;
    const w = Math.round(winkel * 20) / 20;
    if (this.alt.pfeil !== w) { this.alt.pfeil = w; this.e.pfeil.style.transform = `rotate(${w}rad)`; }
    this._text('meter', Math.round(meter) + ' m');
    if (this.alt.feind !== feind) { this.alt.feind = feind; this.e['auftrag-weg'].classList.toggle('feind', feind); }
  }

  funk(sprecher, text) {
    this.e['funk-wer'].textContent = sprecher.name;
    this.e.funk.style.setProperty('--farbe', sprecher.farbe || '#3fd0ff');
    this.funkVoll = text; this.funkN = 0; this.e['funk-text'].textContent = '';
    this.funkUhr = Math.max(2.6, 1.6 + text.length * 0.065);
    this._an('funk', true);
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

  // Funke: Hitzebogen (0…1, zustand '', 'glut', 'voll', 'kalt') und Lagebild (Roboter und Bürger im Umkreis)
  funke(an, hitze, zustand, roboter, buerger) {
    if (this.alt.funkeAn !== an) { this.alt.funkeAn = an; this.hud.classList.toggle('bogen', an); }
    const lage = an && roboter !== null;
    if (this.alt.lageAn !== lage) { this.alt.lageAn = lage; this.hud.classList.toggle('lage', lage); }
    if (!an) return;
    const w = Math.round(hitze * 72);   // 72 von 100: offener Bogen
    if (this.alt.hitzeW !== w) { this.alt.hitzeW = w; (this._hk || (this._hk = document.querySelector('#hitze circle.wert'))).style.strokeDasharray = w + ' 100'; }
    if (this.alt.hitzeZ !== zustand) { this.alt.hitzeZ = zustand; $('hitze').className = zustand; }
    if (!lage) return;
    const t = `<b>${roboter}</b> ROBOTS · <i>${buerger}</i> CIVILIANS`;
    if (this.alt.lage !== t) { this.alt.lage = t; $('lagebild').innerHTML = t; }
  }

  dunkel(an) { if (this.alt.dunkel !== an) { this.alt.dunkel = an; this.hud.classList.toggle('dunkel', an); } }

  // Boss-Balken unten: b = Boss aus boss.js oder null
  boss(b) {
    const an = !!b;
    this._an('bossleiste', an);
    if (this.alt.bossKampf !== an) { this.alt.bossKampf = an; this.hud.classList.toggle('bosskampf', an); }
    if (!b) return;
    this._text('boss-name', b.name); this._text('boss-titel', b.titel);
    const g = b.g, voll = g.max + (g.a.ruestung || 0) + (g.a.schild || 0), jetzt = Math.max(0, g.leben) + (g.ruestung || 0) + (g.schild || 0);
    const l = jetzt / voll, n = Math.min(1, (jetzt + b.zuletzt) / voll);
    const bw = (l * 100).toFixed(1), nw = (n * 100).toFixed(1);
    if (this.alt.bossB !== bw) { this.alt.bossB = bw; this.e['boss-balken'].style.width = bw + '%'; }
    if (this.alt.bossN !== nw) { this.alt.bossN = nw; this.e['boss-nach'].style.width = nw + '%'; }
    const z = Math.round(b.zuletzt);
    this._an('boss-zahl', z > 0);
    if (z > 0) this._text('boss-zahl', String(z));
    const h = b.zustand === 'taumelt' ? 100 : Math.round(b.haltung / b.haltungMax * 100);
    if (this.alt.bossH !== h) { this.alt.bossH = h; this.e['boss-haltung-balken'].style.width = h + '%'; }
    const bruch = b.zustand === 'taumelt';
    if (this.alt.bossVoll !== bruch) { this.alt.bossVoll = bruch; this.e['boss-haltung'].classList.toggle('gebrochen', bruch); }
    if (this.alt.bossP2 !== b.phase) { this.alt.bossP2 = b.phase; this.e.bossleiste.classList.toggle('p2', b.phase >= 2); }
  }

  sieg(name) {
    this.e['sieg-klein'].textContent = name;
    const s = this.e.sieg; s.classList.remove('an'); void s.offsetWidth; s.classList.add('an');
  }

  // Infinity: small panel on the right. zeilen: [[label, value]], habe: signs of the build (HTML of our own) or null
  lauf(zeilen, habe = '') {
    this._an('inf-lauf', !!zeilen); if (!zeilen) return;
    const t = zeilen.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('');
    if (this.alt.infZ !== t) { this.alt.infZ = t; this.e['inf-zeilen'].innerHTML = t; }
    if (this.alt.infK !== habe) { this.alt.infK = habe; this.e['inf-karten'].innerHTML = habe; }
  }
  welle(text, rest = '') { this._an('welle', text !== null); if (text !== null) { this._text('welle-text', text); this._text('welle-rest', rest); } }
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
    if (this.hinweisUhr > 0) { this.hinweisUhr -= dt; if (this.hinweisUhr <= 0) this._an('hinweis', false); }
    if (this.funkUhr > 0) {
      this.funkUhr -= dt;
      if (this.funkN < this.funkVoll.length) {
        this.funkN = Math.min(this.funkVoll.length, this.funkN + dt * 70);
        this.e['funk-text'].textContent = this.funkVoll.slice(0, Math.floor(this.funkN));
      }
      if (this.funkUhr <= 0) this._an('funk', false);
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
