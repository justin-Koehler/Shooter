// Die Anzeige im Spiel: Lebensenergie, Trefferzeichen, Auftrag, Funk, Wellen, Endgegner, Karte.
import { GRENZE, PARK, blockRect } from './plan.js';

const $ = (id) => document.getElementById(id);

// small ability symbols (bible: no information in colour only – every colour gets a shape)
const SVG = (inhalt) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inhalt}</svg>`;
const SYMBOL = {
  flasche: SVG('<rect x="8" y="7" width="8" height="14" rx="3" fill="currentColor"/><rect x="10.5" y="3" width="3" height="4" fill="currentColor"/><path d="M8.5 2.5h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  granate: SVG('<circle cx="11" cy="14.5" r="6.5" fill="currentColor"/><rect x="8.5" y="5" width="5" height="3.5" fill="currentColor"/><path d="M14 6.5l5.5-3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M11 11.5c-2 2-1 4.5 0 5 1-.6 2.2-2.6 0-5z" fill="#10131b"/>'),
  rolle: SVG('<path d="M18.5 9A7.5 7.5 0 1 0 19 15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M21 4.5v6.5h-6.5z" fill="currentColor"/>'),
  halligan: SVG('<path d="M5 20L17.5 7.5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M13 5.5l3-2.5 5 1.5-2.5 2.5 2 5-3-1z" fill="currentColor"/><path d="M3.5 21.5l3-1.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  druck: SVG('<path d="M2.5 12h5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M10 12l11-7v14z" fill="currentColor"/><path d="M8.5 6.5l2 2M8.5 17.5l2-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
};

export class Anzeige {
  constructor() {
    this.hud = $('hud');
    this.e = {};
    for (const id of ['rot', 'woher', 'marker', 'auftrag', 'auftrag-text', 'auftrag-weg', 'pfeil', 'meter', 'welle', 'welle-text', 'welle-rest', 'bossleiste', 'boss-name', 'boss-titel', 'boss-zahl', 'boss-balken', 'boss-nach', 'boss-haltung', 'boss-haltung-balken', 'sieg', 'sieg-gross', 'sieg-klein', 'gefallen-klein', 'leben-nach', 'ausdauer', 'ausdauer-balken',
      'banner', 'banner-gross', 'banner-klein', 'leben', 'leben-balken', 'leben-zahl', 'punkte', 'funk', 'funk-wer', 'funk-text', 'gefallen', 'hinweis', 'karte']) this.e[id] = $(id);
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
    this.hud.style.setProperty('--heldfarbe', h.farbe);
    $('leben-name').textContent = h.name.toUpperCase();
    $('ausdauer').style.display = h.id === 'funke' ? 'none' : '';   // bible v2: Funke has no stamina
    $('waffe-name').textContent = h.waffe;
    // Fähigkeiten-Leiste: ein Feld je Fähigkeit; am Handy tragen die Knöpfe Name und Füllstand
    const C = $('chips'), KNOPF = { RMB: 't-schild', C: 't-weg', V: 't-weg', R: 't-laden', E: 't-laden', Shift: 't-weg' };
    C.textContent = '';
    for (const id of Object.values(KNOPF)) { const k = $(id); k.classList.remove('chipk', 'aktiv', 'da'); k.style.removeProperty('--fuell'); }
    $('t-laden').textContent = 'RELOAD';
    this.chipEl = h.chips.map((c) => {
      const d = document.createElement('div'); d.className = 'chip';
      const i = document.createElement('i'), b = document.createElement('b'), u = document.createElement('u');
      i.textContent = c.taste === 'RMB' ? 'RM' : c.taste; b.textContent = c.name;
      if (SYMBOL[c.symbol]) { const y = document.createElement('span'); y.className = 'sym'; y.innerHTML = SYMBOL[c.symbol]; d.append(y); }
      d.append(i, b, u); C.append(d);
      const knopf = c.touch ? $(KNOPF[c.taste]) : null;
      if (knopf) { knopf.textContent = c.touch; knopf.classList.add('chipk', 'da'); }
      return { d, u, knopf, name: c.touch, alt: '' };
    });
    $('super-name').textContent = h.super.name;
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
  // Superkraft: ladung 0..100; aktiv = verbleibender Anteil 0..1, solange sie läuft
  superkraft(ladung, bereit, aktiv, taste) {
    const w = aktiv > 0 ? Math.round(aktiv * 50) * 2 : Math.floor(ladung), key = (aktiv > 0 ? 'a' : bereit ? 'b' : '') + w;
    if (this.alt.super === key) return;
    this.alt.super = key;
    const el = $('super'), t = $('t-super');
    el.className = aktiv > 0 ? 'aktiv' : bereit ? 'bereit' : '';
    el.style.setProperty('--fuell', w + '%'); t.style.setProperty('--fuell', w + '%');
    $('super-zahl').textContent = aktiv > 0 ? '' : bereit ? taste : w;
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
    this.hud.className = 'modus-' + art + (this.heldId ? ' held-' + this.heldId : ''); this.alt.zust = null; document.body.classList.remove('zeitlupe');
    this.ziel(''); this.weg(null); this.boss(null); this.e.sieg.classList.remove('an'); this.welle(null); this.punkte(null); this.gefallen(false);
    this.funkUhr = 0; this._an('funk', false); this.bannerUhr = 0; this._an('banner', false);
    this.rot = 0; this.woher = 0;
  }

  leben(held) {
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
    if (this.alt.max !== voll) { this.alt.max = voll; this.e['leben-zahl'].dataset.max = Math.round(voll); this.e.leben.style.setProperty('--zellen', Math.max(4, Math.min(30, Math.round(voll / 10)))); }
    this.e.leben.classList.toggle('knapp', a < 0.3);
  }

  // Der Held wurde getroffen. winkel: Richtung des Angreifers zur Blickrichtung (0 = vorn, + = rechts), stark 0..1
  schaden(winkel, stark) {
    this.rot = Math.min(1, this.rot + 0.35 + stark * 0.5);
    this.woher = 1.2;
    this.e.woher.style.transform = `rotate(${winkel.toFixed(2)}rad)`;
  }

  treffer(kopf, tot) {
    this.markerUhr = tot ? 0.32 : 0.14;
    this.e.marker.className = tot ? 'tot an' : kopf ? 'kopf an' : 'an';
  }

  banner(gross, klein = '', dauer = 2.6, art = '') {
    this.e.banner.className = art + ' an'; this.alt['banner.an'] = true;
    this.e['banner-gross'].textContent = gross; this.e['banner-klein'].textContent = klein;
    this.bannerUhr = dauer;
  }

  hinweis(text, dauer = 2) { this._text('hinweis', text); this._an('hinweis', true); this.hinweisUhr = dauer; }

  ziel(text) { this._text('auftrag-text', text); this._an('auftrag', !!text); }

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
    if (this.alt.hitzeW !== w) { this.alt.hitzeW = w; (this._hk || (this._hk = document.querySelector('#hitze circle'))).style.strokeDasharray = w + ' 100'; }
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
    if (this.alt.bossP2 !== b.phase) { this.alt.bossP2 = b.phase; this.e.bossleiste.classList.toggle('p2', b.phase === 2); }
  }

  sieg(name) {
    this.e['sieg-klein'].textContent = name;
    const s = this.e.sieg; s.classList.remove('an'); void s.offsetWidth; s.classList.add('an');
  }

  welle(text, rest = '') { this._an('welle', text !== null); if (text !== null) { this._text('welle-text', text); this._text('welle-rest', rest); } }
  punkte(n) { this._an('punkte', n !== null); if (n !== null) this._text('punkte', n.toLocaleString('de-DE')); }
  gefallen(an, text = '') { if (an) this.e['gefallen-klein'].textContent = text; this._an('gefallen', an); }

  schritt(dt) {
    this.zeit += dt;
    if (this.rot > 0 || this.alt.rotAn) {
      this.rot = Math.max(0, this.rot - dt * 0.9);
      this.e.rot.style.opacity = this.rot.toFixed(2); this.alt.rotAn = this.rot > 0;
    }
    if (this.woher > 0 || this.alt.woherAn) {
      this.woher = Math.max(0, this.woher - dt);
      this.e.woher.style.opacity = Math.min(1, this.woher * 1.5).toFixed(2); this.alt.woherAn = this.woher > 0;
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
