// Traffic of the big city: cars, taxis, vans, buses, now and then an ambulance or police with blue lights. Only simulated round the
// player, on the lanes of strassennetz.js; drawn by the Wagenpark of the parked cars (fahrzeuge.js), so most kinds cost no extra draw call.
// Everyone holds at the red light, lets the others out of a crossing first, keeps distance and never drives through a person.
import * as THREE from 'three';
import { FAHRZEUGE, LACKE, wagenFuer } from './fahrzeuge.js';
import { FESTES } from './fahrzeugkasten.js';
import { baueNetz, licht } from './strassennetz.js';
import { strassenHoehe } from './gelaende.js';
import { verkehrsnetz, viertelBei } from './stadtplan.js';
import { STRASSE_GA } from './stadt_grandavenue.js';
import { Traeger } from './mitfahrt.js';
import { lcg } from './zufallsfolge.js';
import { fahrerDenkt, zuFussSchritt, steigAus, mut } from './fahrer.js';

export const ANZAHL = { kartoffel: 7, niedrig: 14, mittel: 24, hoch: 34 };
const WEIT = 150, WEG = 175, FEST = 45, FAHRER = 35, BREMS = 2.7, NOT = 9, ABSTAND = 1.9;
// one spawned car in so many of a kind; the rest comes from the mix of the quarter
const SELTEN = [['bus', 0.075], ['kastenwagen', 0.07], ['taxi', 0.1], ['muellwagen', 0.018], ['aegis', 0.012]];
const RAD = [['fahrrad', 0.06], ['motorrad', 0.03]];
const ANZUG = { bus: 1.1, muellwagen: 1.0, kastenwagen: 1.35, krankenwagen: 2.4, polizei: 2.9, motorrad: 3, fahrrad: 1 };
// where people sit [x, y, z] (y: hips stand 0.45 m over it), first the driver (left), then who may ride along
const PKW = (x, y, h) => [[x, y, -0.38], [x, y, 0.38], ...(h ? [[x - 0.95, y, -0.36], [x - 0.95, y, 0.36]] : [])];
export const SITZHOEHE = 0.45, SITZE = {
  limousine: PKW(-0.14, 0.08, 1), taxi: PKW(-0.14, 0.08, 1), polizei: PKW(-0.14, 0.08, 1), taxi_offen: PKW(-0.14, 0.08, 1), polizei_offen: PKW(-0.14, 0.08, 1), kleinwagen: PKW(-0.28, 0.06, 1), kombi: PKW(-0.08, 0.19, 1), helios: PKW(0.14, 0.03, 1), lieferwagen: PKW(0.78, 0.15), kastenwagen: PKW(1.18, 0.33), krankenwagen: PKW(1.18, 0.33),
  muellwagen: [[2.46, 0.8, -0.55], [2.46, 0.8, 0.55]], bus: [[4.72, 0.52, -0.62], ...[-3.88, -3.02, -2.16, -1.3, 1.28, 2.14, 3.0].flatMap((x) => [[x, 0.37, -0.95], [x, 0.37, 0.95], [x, 0.37, -0.53]])], aegis: [], fahrrad: [[-0.28, 0.52, 0]], motorrad: [[-0.22, 0.4, 0]],
};
const o1 = { x: 0, z: 0, dx: 1, dz: 0 }, o2 = { x: 0, z: 0, dx: 1, dz: 0 }, o3 = { x: 0, z: 0, dx: 1, dz: 0 }, _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), klemm = (v, a, b) => (v < a ? a : v > b ? b : v);

export class Stadtverkehr {
  // raum: Raum with the city; park: Parkplatz that draws (optional); zufall: () => 0..1
  constructor({ raum, park = null, stufe = 'hoch', klang = null, zufall = lcg(90210), netz = null } = {}) {
    Object.assign(this, { raum, park, stufe, klang, r: zufall }); this.uhr = 0; this.nr = 0; this.liste = []; this.lager = []; this.fahrer = []; this._sitz = []; this.an = true; this.radler = false; this.einsatzUhr = 45; this.einsatz = null; this.ort = null;
    this.zuFuss = []; this.dienst = []; this.sperren = []; this.leben = null; this.sag = null; this.rufBis = 0;   // who is out of the car, the residents' rules (volk.js), the line on screen
    this.hindernis = (x, z, r) => this.zuFuss.some((p) => Math.hypot(p.x - x, p.z - z) < r + 0.3) || this.dienst.some((w) => Math.hypot(w.x - x, w.z - z) < r + 3) || this.sperren.some((s) => s.bild && Math.abs(s.ax === 'x' ? z - s.z : x - s.x) < 1.5 && Math.abs(s.ax === 'x' ? x - s.x : z - s.z) < s.h);   // (x, z, r) → somebody stands there
    this.netz = netz || baueNetz(verkehrsnetz(), { frei: (x, z, r, y) => this._frei(x, z, r, y), ampeln: STRASSE_GA.ampeln }); this.stellen = [];
    for (const k of this.netz.kanten) for (let s = 6; s < k.l - 4; s += 9) { k.bei(s, o1); this.stellen.push([k, s, o1.x, o1.z]); }
    this._nah = []; if (park) park.mobil = this.liste;
  }
  // is a lane clear of everything built? (only for laying out the net)
  _frei(x, z, r, y) {
    const R = this.raum, m = ++R.marke, q = R.z, p = { x, y: 0, z, r, h: 1, vy: 0 }; for (let i = Math.floor((x - r) / q); i <= Math.floor((x + r) / q); i++) for (let j = Math.floor((z - r) / q); j <= Math.floor((z + r) / q); j++) for (const b of R.gitter.get(i * 4096 + j) || []) { if (b._m === m || b.aus || b.y1 < y + 0.45 || b.y0 > y + 2.9) continue; b._m = m; R._stoss(p, { ...b, y0: -1e3, y1: 1e3 }); if (p.x !== x || p.z !== z) return false; } return true;
  }

  // ---- the crowd: who comes, who goes
  _typ(k, x, z) {
    let q = this.r(); if (this.radler) for (const [t, w] of RAD) if ((q -= w) < 0) return t; for (const [t, w] of SELTEN) if ((q -= w) < 0) return t === 'aegis' && this.r() < 0.5 ? 'kombi' : t === 'muellwagen' || t === 'bus' ? (k.l > 22 ? t : 'taxi') : t;
    const t = wagenFuer(viertelBei(x, z), this.r() * 999, this.r() * 999).typ; return t;
  }
  _wagen(typ) {
    const i = this.lager.findIndex((w) => w.typ === typ); if (i >= 0) return this.lager.splice(i, 1)[0]; const p = FAHRZEUGE[typ], f = FESTES[typ], X = p.rad.map((q) => q[0]), b = f[0], T = f.slice(1).map(([x0, x1, h], j) => [x0, x1, j ? f[1][2] - 0.1 : 0.12, h, -b, b]);
    const w = { typ, m: new THREE.Matrix4(), farbe: new THREE.Color(), bremse: 0, licht: 0, blinker: 0, blaulicht: 0, weg: 0, lenk: 0, va: Math.max(...X), ha: Math.min(...X), r: p.r, vorn: Math.max(...f.slice(1).map((q) => q[1])), hinten: -Math.min(...f.slice(1).map((q) => q[0])), breit: b, lang: f[1][1] - f[1][0] > 6.8, k: new Traeger(T, { art: 'auto' }), zug: ANZUG[typ] || 1.9 }; w.R = [{ w, g: null }, { w, g: null }]; for (const t of w.k.teile) t.wagen = w; return w;
  }
  setze(typ, b, s, v = null) {
    const w = this._wagen(typ), r = this.r; Object.assign(w, { b, vor: null, n1: null, n2: null, s, a: 0, quer: 0, querZiel: 0, res: null, wart: 0, belegt: false, eng: false, vorher: false, angst: 0, flucht: 0, weiche: 0, ruck: 0, hupUhr: 0, leer: false, im: 0, auf: 0, schuettel: 0, knapp: false, willRaus: null, nr: ++this.nr, steht: 0, einsatz: false, dienst: false, panzer: 0, weg: r() * 3, saat: Math.floor(r() * 1e6), eile: 0.86 + r() * 0.24, her: null, probe: 0, mensch: 99, blinker: 0, bremse: 0, blaulicht: 0, licht: 0, alt: 0, x: 0, z: 0, y: 0 });
    w.farbe.set(LACKE[Math.floor(r() * LACKE.length)]); if (FAHRZEUGE[typ] && /taxi|polizei|bus|kranken|muell|aegis/.test(typ)) w.farbe.set('#ffffff'); w.k.da = false; w.k.wagen = w; w.n1 = this._wahl(w, b); w.n2 = w.n1.nach; b.autos.push(w); w.v = v === null ? b.vmax * 0.6 : v; this.liste.push(w); this._stelle(w, 0); return w;
  }
  _weg(w) { const L = this.liste, i = L.indexOf(w); if (i >= 0) { L[i] = L[L.length - 1]; L.length--; } this._raus(w.b, w); this._loslassen(w); this._frei2(w); w.k.da = false; if (this.einsatz === w) { this.einsatz = null; if (this.klang && this.klang.polizei) this.klang.polizei(false); } this.lager.push(w); }
  _raus(b, w) { const L = b.autos, i = L.indexOf(w); if (i >= 0) { L[i] = L[L.length - 1]; L.length--; } }
  _streiche(q) { const D = q.g.k.drin, i = D.indexOf(q); if (i >= 0) { D[i] = D[D.length - 1]; D.length--; } }
  _loslassen(w) { if (w.res) { this._streiche(w.res); w.res = null; } }   // w.res: the crossing he may enter or is in, w.her: the one his tail still leaves
  _frei2(w) { if (w.her) { this._streiche(w.her); w.her = null; } }
  leere() { while (this.liste.length) this._weg(this.liste[0]); }
  sichtbar(x, z) {
    const a = this.auge; if (!a) return false; const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz); if (d < 26) return true; if ((dx * a.dx + dz * a.dz) / d < 0.35) return false; if (d > 145) return false;
    const y = strassenHoehe(x, z) + 1.3 - a.y, l = Math.hypot(d, y); return !this.raum.strahl(a.x, a.y, a.z, dx / l, y / l, dz / l, l - 2);
  }
  _platz(b, s, l) { for (const w of b.autos) if (Math.abs(w.s - s) < l + 7 + w.v * 0.8) return false; if (s < 12) for (const g of b.rein) if (g.autos.length) return false; return true; }
  _komme(anfang) {
    const S = this.stellen, p = this.ort; for (let i = 0; i < (anfang ? 900 : 5); i++) {
      if (this.liste.length >= this.soll) return; const [b, s, x, z] = S[Math.floor(this.r() * S.length)], d = Math.hypot(x - p.x, z - p.z); if (d > WEIT || d < (anfang ? 9 : 45) || (d > 95 && anfang && this.r() < 0.5) || (b.halb < 8 && this.r() < 0.3)) continue; if (!anfang && (s > b.l - 20 || this.sichtbar(x, z))) continue; const t = this._typ(b, x, z); if (s + 6.5 > b.l && FESTES[t].length < 3) continue; if (this._platz(b, s, 6)) this.setze(t, b, s);
    }
  }
  // an ambulance or a police car on its way through; ruf() brings one now
  ruf(typ = this.r() < 0.5 ? 'krankenwagen' : 'polizei') { if (this.einsatz) return this.einsatz; const S = this.stellen, p = this.ort; for (let i = 0; i < 400; i++) { const [b, s, x, z] = S[Math.floor(this.r() * S.length)], d = Math.hypot(x - p.x, z - p.z); if (d < 70 || d > WEIT || this.sichtbar(x, z) || s > b.l - 20 || !this._platz(b, s, 6)) continue; const w = this.setze(typ, b, s); w.einsatz = true; w.blaulicht = 0.01; return (this.einsatz = w); } return null; }

  // ---- rules
  // where to at the next crossing: mostly on along the big streets, long ones only round wide corners, and rather where there is room
  _wahl(w, b, voll = null) {
    const L = b.raus, lang = w.lang || w.vorn > 3.6; let sum = 0, best = L[0]; const G = (g) => (g === voll ? 0.02 : 1) * (g.art === 0 ? 3 : lang && g.R < 13 ? 0.0005 * g.R : lang ? 0.4 : 1) * (g.nach.halb >= 6 ? (lang ? 3 : 1.5) : 1);
    for (const g of L) { sum += G(g); if (g.R > best.R) best = g; } let q = this.r() * sum; for (const g of L) if ((q -= G(g)) <= 0) return g; return best;
  }
  licht(b) { const k = b.nach; if (!k.ampel) return 'gruen'; if (k.vorrang !== undefined && k.vorrang >= 0) return b.phase === k.vorrang ? 'gruen' : 'rot'; return licht(k, b.phase, this.uhr); }
  // may w drive into the crossing now? → true and the curve is his
  _nimm(w, L, D) {
    const g = w.n1, k = g.k; w.belegt = w.eng = false; if (L === 'rot' && !w.flucht && !w.einsatz) return false; if (L === 'gelb' && !(w.v > 1.5 && w.v * w.v / (2 * 3.2) > D || (g.art < 0 && w.wart > 2 && D < 2)) && !w.einsatz) return false;
    // room behind the crossing, also for those who are on their way there
    let frei = Infinity; for (const q of g.nach.autos) frei = Math.min(frei, q.s - q.hinten + (q.v > 4 ? 6 : 0)); for (const { w: q, g: h } of k.drin) if (h.nach === g.nach && q.b !== g.nach) frei -= q.vorn + q.hinten + ABSTAND + 0.5; if (frei < w.vorn + w.hinten + ABSTAND + 0.6) return false;
    const T = w.lang ? k.konfliktLang : k.konflikt; for (const { w: q, g: h } of k.drin) { const c = (q.lang ? k.konfliktLang : T)[h.i][g.i]; if (c < 0 || q === w) continue; const heck = q.b === h ? q.s - q.hinten : q.vor === h ? h.l + q.s - q.hinten : -1; if (heck < c + 0.4) { w.belegt = true; return false; } }
    if (w.lang && g.art && g.nach.gegen) for (const q of g.nach.gegen.autos) if (g.nach.gegen.l - q.s - q.vorn < (q.res ? 24 : 6.3 + q.v * q.v / 4)) { w.eng = true; return false; }
    // turning left waits for who comes towards; at a crossing without light the longest waiting goes first
    for (const e of k.rein) if (e !== w.b) for (const q of e.autos) { const d = e.l - q.s - q.vorn; if (d > 30 || q.res) continue; if (T[q.n1.i][g.i] < 0) continue; if (k.ampel ? g.art < 0 && q.n1.art >= 0 && e.phase === w.b.phase && q.v > 2 && L === 'gruen' && d < 8 + q.v * 2.2 : d < 3 && q.belegt && q.wart > w.wart + 1.5) { w.belegt = true; return false; } }
    const R = w.R[0].g && k.drin.includes(w.R[0]) || w.her === w.R[0] ? w.R[1] : w.R[0]; R.g = g; w.res = R; k.drin.push(R); return true;
  }
  // 1: a long vehicle comes round the corner into the lane beside, 2: it has waited for that long enough
  _langKommt(b) {
    if (!b.gegen) return 0; let n = 0; for (const q of b.nach.drin) if (q.w.lang && q.g.nach === b.gegen) n = 1;
    for (const e of b.nach.rein) if (e !== b) for (const q of e.autos) if (q.lang && q.n1.art && q.n1.nach === b.gegen && e.l - q.s < 40) n = Math.max(n, q.eng && q.wart > 5 ? 2 : 1); return n;
  }
  _hupe(w) { if (w.hupUhr > 0) return; w.hupUhr = 3.5 + this.r() * 4; const p = this.ort; if (this.klang && this.klang.hupe) this.klang.hupe(Math.hypot(w.x - p.x, w.z - p.z), w.typ === 'bus' || w.typ === 'muellwagen' || w.typ === 'kastenwagen' ? 'tief' : 'hell'); this.gehupt = (this.gehupt || 0) + 1; }
  // something happened: art 'explosion' | 'kampf'. Who has it before him brakes, who has it behind drives off, both flinch
  melde(art, { x, z, stark = 1 }) {
    const R = art === 'explosion' ? 55 * Math.min(1.6, stark) : 24;
    for (const p of this.zuFuss) if (Math.hypot(x - p.x, z - p.z) < R) { p.angst = Math.max(p.angst, 6); p.lauf = 2; p.von = [x, z]; p.art = p.az = 'flieht'; }
    for (const w of this.liste) { const dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz); if (d > R || w.einsatz) continue; const vor = (dx * Math.cos(w.k.a) + dz * Math.sin(w.k.a)) > -2; if (w.angst > 0.5 || w.flucht > 0.5) { if (vor && w.angst > 0) w.angst = Math.max(w.angst, 2.5); continue; }
      if (d < (art === 'explosion' ? 20 : 12) && (mut(w) === 'angst' || art === 'explosion')) w.willRaus = { x, z };
      if (vor && d < R * 0.8) w.angst = 3 + this.r() * 3; else w.flucht = 4 + this.r() * 4; w.ruck = 0.9 + this.r() * 0.6; w.querZiel = (this.r() < 0.5 ? -1 : 1) * 0.24; if (this.r() < 0.6) { w.hupUhr = 0; this._hupe(w); } }
  }

  // ---- every picture. auge: { x, y, z, dx, dz } camera with its level direction; k: the player's body or null
  schritt(dt, k, auge) {
    if (!this.an || !k && !auge) return; const p = k || auge; this.auge = auge || null; const sprung = !this.ort || Math.hypot(p.x - this.ort.x, p.z - this.ort.z) > 70; this.ort = this.ort || { x: 0, z: 0 }; this.ort.x = p.x; this.ort.z = p.z; this.soll = ANZAHL[this.stufe] || ANZAHL.mittel; this.uhr += dt;
    if (sprung) { for (let i = this.liste.length - 1; i >= 0; i--) { const w = this.liste[i]; if (Math.hypot(w.x - p.x, w.z - p.z) > WEIT) this._weg(w); } this._komme(true); } else if (this.liste.length < this.soll) this._komme(false);
    if (!this.einsatz && (this.einsatzUhr -= dt) < 0) { this.einsatzUhr = 70 + this.r() * 90; if (this.stufe !== 'kartoffel') this.ruf(); }
    for (const q of this.netz.kreuzungen) q.vorrang = undefined; const E = this.einsatz; if (E) this._vorrang(E, dt);
    for (const w of this.liste) if (!w.dienst) this._denke(w, dt, k); for (const w of this.liste) if (!w.dienst) this._fahre(w, dt);   // the backup drives itself (anfahrt.js)
    if (this.zuFuss.length) zuFussSchritt(this, dt, k);
    for (let i = this.liste.length - 1; i >= 0; i--) { const w = this.liste[i], d = Math.hypot(w.x - p.x, w.z - p.z); if (w.dienst) continue; if (d > WEG + 40 || (d > WEG && !this.sichtbar(w.x, w.z)) || (w.steht > 45 && d > 25 && !this.sichtbar(w.x, w.z)) || (this.liste.length > this.soll + 1 && d > 40 && !w.einsatz && !this.sichtbar(w.x, w.z))) this._weg(w); }
    this._mobil(); this._fahrer(auge || p);
  }
  _vorrang(E, dt) {
    const b = E.b.kante ? E.b : E.n1, k = b.nach; if (k && (E.b.kante ? b.l - E.s : b.l + 10) < 70) k.vorrang = b.phase; const eng = E.b.halb < 6;
    if (this.klang && this.klang.polizei) this.klang.polizei(true, klemm(Math.hypot(E.x - this.ort.x, E.z - this.ort.z) / 120, 0, 1));
    E.steckt = E.v < 1 ? (E.steckt || 0) + dt : Math.max(0, Math.min(E.steckt || 0, 6) - dt); if (E.steckt > 16) E.steckt = 0;   // nobody can make room: let them drive on
    if (!eng && E.steckt < 6) for (const w of this.liste) { if (w === E || !w.b.kante) continue; const gleich = w.b === E.b || (w.b === E.n1 || w.b === E.n2), gegen = w.b === E.b.gegen || (E.n2 && w.b === E.n2.gegen) || w.b === E.n1.gegen; if ((gleich || gegen) && Math.hypot(w.x - E.x, w.z - E.z) < 48 && (gegen || w.s > E.s || w.b !== E.b)) w.weiche = 1.2; }
  }
  _denke(w, dt, k) {
    const b = w.b; w.hupUhr -= dt; w.angst = Math.max(0, w.angst - dt); w.flucht = Math.max(0, w.flucht - dt); w.weiche = Math.max(0, w.weiche - dt); w.ruck = Math.max(0, w.ruck - dt);
    let soll = Math.min(14, b.vmax * w.eile * (w.flucht ? 1.55 : 1) * (w.einsatz ? 1.45 : 1) * (w.typ === 'fahrrad' ? 0.55 : 1)), hart = Infinity; const bis = (d, v, c = BREMS) => { const q = Math.sqrt(v * v + 2 * c * Math.max(0, d)); if (q < soll) soll = q; };   // speed at which one still comes down to v within d
    const rest = b.l - w.s; if (b.kante) bis(rest - w.vorn, w.n1.vmax * (w.flucht || w.einsatz ? 1.15 : 1)); else if (w.n2 && w.n2.bogen) bis(rest + w.n1.l, w.n2.vmax);
    // the one in front, on this piece and the next two
    let gap = Infinity, lv = 0, l = null; const sieh = (P, d) => { for (const q of P.autos) { if (q === w || (d === 0 && q.s <= w.s)) continue; const g = d + q.s - q.hinten - w.s - w.vorn; if (g < gap && !(w.einsatz && P.kante && Math.abs(q.quer - w.quer) > q.breit + w.breit + 0.12)) { gap = g; lv = q.v; l = q; } } }; sieh(b, 0); if (rest < 34) { sieh(w.n1, b.l); if (rest + w.n1.l < 34) sieh(w.n2, b.l + w.n1.l); }
    if (l) { bis(gap - ABSTAND, lv); hart = Math.min(hart, gap - 0.5); }
    // the stop line
    w.rot = false; if (b.kante) { let D = rest - w.vorn - 0.25; const L = this.licht(b), lang = w.res || w.einsatz ? 0 : this._langKommt(b); w.vorher = lang > 0 && (w.vorher || D > 6.5); if (w.vorher) D -= 6.5;   // room for the bus that comes round the corner
      if (w.res && (L === 'rot' || L === 'gelb') && !w.einsatz && !w.flucht && (D > 1 && w.v * w.v / (2 * 3) < D - 0.4 || L === 'rot' && D > -0.2 && w.v < 2.5 && w.v * w.v / 12 < D + 0.2)) this._loslassen(w); if (!w.res && (lang < 2 || D < -3) && D < w.v * w.v / (2 * BREMS) + 7 && !(l && l.b === b && !l.res)) this._nimm(w, L, D); if (!w.res) { if (w.wart > 16 && w.wart - dt <= Math.floor(w.wart / 16) * 16 && rest < w.vorn + 9) { w.n1 = this._wahl(w, b, w.n1); w.n2 = w.n1.nach; } bis(D, 0); hart = Math.min(hart, Math.max(0, D + 0.2)); w.rot = true; } }
    // people: the player and whoever the street reports
    w.probe -= dt; const nah = k && Math.hypot(k.x - w.x, k.z - w.z) < 26 && k.y < w.y + 2.6 && k.y > w.y - 1.2; if (nah || w.probe <= 0) { w.mensch = this._mensch(w, nah ? k : null, w.probe <= 0); if (w.probe <= 0) w.probe = 0.12; } if (w.mensch < 90) { bis(w.mensch - 1.3, 0, 4); hart = Math.min(hart, Math.max(0, w.mensch - 0.35)); }
    const drauf = k && k.traeger === w.k && k.boden; const F = fahrerDenkt(this, w, dt, k, !!drauf); if (F.tempo !== null) soll = Math.min(soll, F.tempo); if (F.halt) soll = 0; if ((w.mensch < 6 || drauf && F.halt && !w.leer) && w.v < 0.4) { w.gern = (w.gern || 0) + dt; if (w.gern > 2.2) { w.gern = -3; this._hupe(w); } } else w.gern = 0;
    if (w.angst > 0) soll = 0; if (w.weiche > 0 && b.kante) soll = Math.min(soll, w.quer > 0.45 ? 0 : 3);
    // aside: make room for blue lights, flinch, or drive in the middle of the street with them on
    const platz = Math.max(0, w.b.halb - 2.3 - (b.m || 2) - w.breit); if (w.einsatz) { let mitte = b.kante && b.halb >= 6 && rest > 14 && w.s > 6, wer = false; if (mitte) { for (const q of b.autos) if (q !== w && q.s > w.s && q.s < w.s + 40) { wer = true; if (q.quer < 0.45) mitte = false; } if (b.gegen) for (const q of b.gegen.autos) if (b.gegen.l - q.s > w.s - 8 && q.quer < 0.45) mitte = false; } let neben = false; if (w.quer < -0.3) for (let n = 0; n < 2; n++) { const P = n ? w.n1 : b, d = n ? b.l : 0; for (const q of P.autos) if (q !== w && d + q.s - q.hinten < w.s + w.vorn + 2 && d + q.s + q.vorn > w.s - w.hinten - 1) neben = true; } w.querZiel = neben ? w.quer : mitte && wer ? -b.m : 0; } else if (w.weiche > 0 && b.kante && rest > 9) w.querZiel = Math.min(0.95, platz); else if (w.ruck <= 0) w.querZiel = w.schuettel > 0 && b.kante && rest > 9 ? Math.sin(this.uhr * 4.2 + w.saat) * 0.35 : 0; if (!b.kante && w.ruck <= 0 && !w.einsatz) w.querZiel = 0;
    // speed: gently up, down as hard as needed
    let a = (soll - w.v) / Math.max(dt, 1e-3); a = klemm(a, -NOT, w.zug * (w.flucht ? 1.6 : 1) * (0.55 + 0.45 * Math.min(1, w.v / 3))); w.v = Math.max(0, w.v + a * dt); w.a += (klemm(a, -6, 4) - w.a) * Math.min(1, dt * 9); w.ds = Math.min(w.v * dt, Math.max(0, hart)); if (w.ds < w.v * dt - 1e-6) w.v = Math.min(w.v, Math.max(0, w.ds / Math.max(dt, 1e-3))); if (w.v < 0.03 && soll < 0.1) { w.v = 0; w.ds = 0; }
    w.wart = w.v < 0.5 && w.rot ? w.wart + dt : 0; w.steht = w.v < 0.3 && !w.rot ? w.steht + dt : w.v < 0.3 ? w.steht + dt * 0.4 : 0;
    const br = w.v < 0.2 || a < -0.9 ? 1 : 0; w.bremse += (br - w.bremse) * Math.min(1, dt * 14); const art = b.kante ? (rest < 38 ? w.n1.art : 0) : b.art; w.blinker = (art || w.weiche > 0) && (this.uhr * 1.45 + w.saat % 7 * 0.13) % 1 < 0.52 ? 1 : 0; w.licht = this.nacht ? 1 : 0; w.blaulicht = w.einsatz ? w.blaulicht + dt * 2.3 : 0;
  }
  // free metres in front of the bumper before a person stands in the way (99: nobody)
  _mensch(w, k, alle) {
    const weit = Math.min(20, w.v * w.v / 7 + 3.2); let b = w.b, d0 = 0; if (alle) w.fremd = 99; for (let d = 0.2; d < weit; d += 0.9) { let s = w.s + w.vorn + d - d0; while (s > b.l) { s -= b.l; d0 += b.l; b = b === w.b ? w.n1 : b === w.n1 ? w.n2 : b; if (b === w.n2 && s > b.l) break; } b.bei(s, o1); const x = o1.x - o1.dz * w.quer, z = o1.z + o1.dx * w.quer; if (k) { const u = (k.x - x) * o1.dx + (k.z - z) * o1.dz, v = Math.abs(-(k.x - x) * o1.dz + (k.z - z) * o1.dx); if (v < w.breit + k.r + 0.22 && u > -0.75 && u < 0.75 + k.r) return Math.max(0, d + u - k.r); } if (alle && w.fremd > 90 && this.hindernis(x, z, w.breit + 0.1)) w.fremd = Math.max(0, d - 0.3); } return w.fremd;
  }
  _fahre(w, dt) {
    w.s += w.ds; w.weg += w.ds; w.quer += klemm(w.querZiel - w.quer, -1.1 * dt, 1.1 * dt) * Math.min(1, w.v / 1.5 + (w.ruck > 0 ? 0.5 : 0));
    while (w.s >= w.b.l) { const alt = w.b; w.s -= alt.l; this._raus(alt, w); w.vor = alt; w.b = w.n1; w.b.autos.push(w); w.n1 = w.n2; w.n2 = w.n1.bogen ? w.n1.nach : this._wahl(w, w.n1); }
    if (w.res && w.b === w.res.g.nach) { this._frei2(w); w.her = w.res; w.res = null; } if (w.her && (w.s - w.hinten > 5 || w.b !== w.her.g.nach)) this._frei2(w); this._stelle(w, dt);
  }
  _bei(w, s, o) { if (s < 0) { if (w.vor) return w.vor.bei(w.vor.l + s, o); return w.b.bei(s, o); } return s > w.b.l ? w.n1.bei(s - w.b.l, o) : w.b.bei(s, o); }
  // both axles on the lane, the body between them, on the slope of the street
  _stelle(w, dt) {
    const f = this._bei(w, w.s + w.va, o2), h = this._bei(w, w.s + w.ha, o3), q = w.quer; const fx = f.x - f.dz * q, fz = f.z + f.dx * q, hx = h.x - h.dz * q, hz = h.z + h.dx * q, dx = fx - hx, dz = fz - hz, l = Math.hypot(dx, dz) || 1, a = Math.atan2(dz, dx), yv = strassenHoehe(fx, fz), yh = strassenHoehe(hx, hz), u = -w.ha / (w.va - w.ha), y = yh + (yv - yh) * u; w.x = hx + dx * u; w.z = hz + dz * u; w.y = y;
    const e = w.m.elements, st = Math.atan2(yv - yh, l) + klemm(w.a, -6, 3) * 0.0042, cn = Math.cos(st), sn = Math.sin(st), c = dx / l, s = dz / l;   // the nose dips when braking
    e[0] = c * cn; e[1] = sn; e[2] = s * cn; e[4] = -c * sn; e[5] = cn; e[6] = -s * sn; e[8] = -s; e[9] = 0; e[10] = c; e[12] = w.x; e[13] = y; e[14] = w.z; const lk = Math.atan2(f.dz * c - f.dx * s, f.dx * c + f.dz * s); w.lenk += (klemm(-lk * 1.25, -0.6, 0.6) - w.lenk) * (dt ? Math.min(1, dt * 12) : 1);
    const p = this.ort, nah = p && Math.hypot(w.x - p.x, w.z - p.z) < FEST; w.nah = nah; w.k.stelle(w.x, y, w.z, a, dt, nah);
  }
  _mobil() { const M = this.raum.mobil; let n = 0; for (let i = 0; i < M.length; i++) if (M[i].art !== 'auto') M[n++] = M[i]; M.length = n; for (const w of this.liste) if (w.nah) M.push(w.k); }
  // who sits in the cars near the camera: { m, saat, typ, gast }
  _fahrer(a) {
    let n = 0; for (const w of this.liste) { if (Math.hypot(w.x - a.x, w.z - a.z) > FAHRER) continue; const S = SITZE[w.typ]; for (let i = w.leer ? 1 : 0; i < S.length; i++) { if (i && ((w.saat >> i) & 7) > (w.typ === 'bus' ? 2 : i === 1 ? 2 : 0)) continue; if (w.typ === 'polizei' && i > 1) continue; const q = this._sitz[n] || (this._sitz[n] = { m: new THREE.Matrix4(), saat: 0, typ: '', gast: false }); // ducks when frightened, shakes when angry
        const duckt = w.angst > 0 || w.flucht > 0, tobt = !i && mut(w) === 'wut' && (w.im > 1 || w.auf > 0);
        q.m.multiplyMatrices(w.m, _m.makeTranslation(S[i][0] + (duckt ? 0.12 : 0), S[i][1] - (duckt ? 0.16 : 0), S[i][2]).multiply(_r.makeRotationY(Math.PI / 2 + (tobt ? Math.sin(this.uhr * 11) * 0.1 : 0)))); q.saat = (w.saat + i * 7919) % 1e6; q.typ = w.typ; q.gast = i > 0; q.wagen = w; this.fahrer[n++] = q; } } this.fahrer.length = n;
  }
}
