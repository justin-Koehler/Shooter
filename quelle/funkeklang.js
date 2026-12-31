// Funkes Geräusche (Justin, 30. Dezember: „allein am Klang erkennbar“): Gewehr, Nachladen, Abkühlen, Axtschwung,
// Powerslide, Druckflasche, Laufwind, Kante, Abrollen. Glutzellen, Axtgriff, Schmelzschlag, Druck: gefuehlklang.js. Alles aus den Schichten von klang.js, keine Dateien.
// Ereignisse ruft main.js auf; alles, was man am Zustand ablesen kann, hört schritt() selbst.
import { schwank } from './gefuehl.js';
import { FUNKE } from './funke.js';
import { ordne } from './audiomixer.js';
import { BAEUME, STRASSE_B } from './brooklynplan.js';

// Untergrund unter den Füßen für klang.schritt. brooklyn: der Straßenblock (sonst Stein); nass: Regen.
export function bodenArt(k, { brooklyn = false, nass = false, steg = false } = {}) {
  if (steg) return 'holz';
  if (nass) return 'nass';
  if (!brooklyn) return 'stein';
  if (k.y > 1.4) return 'metall';   // Autodächer, Gerüste, Bahnsteg
  if (BAEUME.some(([x, z]) => Math.hypot(k.x - x, k.z - z) < 3.2)) return 'laub';
  if (Math.abs(k.x) < 6 || (k.z > STRASSE_B.querNord && k.z < STRASSE_B.querSued)) return 'asphalt';
  return 'stein';
}

// [Anschlag Hz, Nachklang Hz, Tonhöhe]: acht Schüsse, keiner wie der davor
const VARIANTEN = [[2500, 1900, 1], [2900, 2150, 0.96], [2300, 1750, 1.04], [3100, 2300, 0.98], [2700, 1820, 1.06], [2150, 2050, 0.94], [3300, 1950, 1.02], [2600, 2420, 0.99]];

export class FunkeKlang {
  constructor(klang) {
    this.klang = klang; this.neu(); this.nr = 0; this.prallNr = 0; this.prallT = -9;
    if (klang.als) {   // im Mischpult: Waffe und Axt ganz oben, Bewegung darunter
      ordne(klang, this, 'waffen', 100, ['schuss', 'nachladen', 'kuehlt', 'glutInKlinge', 'axtSchlag', 'axtTreffer', 'wurf', 'flascheLandet', 'drucksprung', 'knall', 'weissglutAn', 'weissglutAus', 'pfiff', 'ventil']);
      ordne(klang, this, 'treffer', 95, ['querschlag']);
      ordne(klang, this, 'bewegung', 80, ['rutschen', 'aufstehen', 'kante', 'rollen', 'hopp', 'brandschritt']);
    }
  }
  neu() { this.stufen = 0; this.flug = 0; this.hoch = 0; this.rolle = 0; this.rutschte = false; this.uhr = 0; this.tanks = new Map(); }
  get an() { return !!this.klang.ctx; }
  _nah(hall = 0.08) { return { ziel: this.klang._kanal(0, 1, hall) }; }

  // --- Gewehr
  // Zusätzlich zu klang.schuss() (Knall, tiefer Impuls, Fauchen, Echo): Anschlag und Nachklang in acht Varianten, dazu die Hitze.
  // kalt sauber · ab 25 % knistert es · ab 50 % tieferer Metallimpuls und Fauchen · ab 75 % pfeifen die Ventile
  // · ganz heiß klopft das Ventil im Takt · Weißglut: ein fast durchgehender Energiestrom
  schuss(hitze, magazin, weiss = false) {
    if (!this.an) return;
    const k = this.klang, o = this._nah(0.05), [anschlag, ring, v] = VARIANTEN[this.nr++ % VARIANTEN.length];
    k._stoss(0.008, anschlag, 0.2, 'bandpass', 3, o);
    k._metall([ring, ring * 1.62], 0.07, 0.028, { ...o, bei: 0.012 });
    if (weiss) {
      k._stoss(0.16, 1500 * v, 0.2, 'bandpass', 0.8, { ...o, an: 0.02 }); k._ton('sawtooth', 146.8 * v, 146.8, 0.14, 0.07, { ...o, tp: 1400, an: 0.02 });
      return;
    }
    if (hitze > 0.25) k._stoss(0.09, 3600 * v, 0.09 + 0.08 * hitze, 'highpass', 0, { ...o, puffer: k.knister, bei: 0.015 });
    if (hitze > 0.5) { k._ton('square', 132 * v, 66, 0.07, 0.09, { ...o, tp: 900 }); k._stoss(0.1, 6800, 0.07 * hitze, 'highpass', 0, { ...o, bei: 0.02 }); }
    if (hitze > 0.75) k._ton('sine', 2350 * v, 2900, 0.09, 0.03, { ...o, an: 0.02 });
    if (hitze > 0.95 && this.nr % 3 === 0) k._stoss(0.06, 1100, 0.2, 'bandpass', 6, { ...o, bei: 0.04 });
    if (magazin <= 6) k._metall([1650 + (6 - magazin) * 130], 0.05, 0.05, { ziel: k.ui, bei: 0.03 });
  }
  // Magazin raus, neues rein, Verschluss – über die ganze Ladezeit verteilt
  nachladen(dauer = 1.4) {
    if (!this.an) return;
    const k = this.klang, o = this._nah(), bei = (f) => ({ ...o, bei: dauer * f });
    k._stoss(0.025, 3000, 0.3, 'bandpass', 4, o); k._metall([760, 1240], 0.07, 0.06, o);                 // Riegel
    k._stoss(0.14, 1500, 0.16, 'bandpass', 1.5, { ...bei(0.08), bis: 700 });                              // Magazin rutscht raus
    k._stoss(0.05, 700, 0.34, 'lowpass', 0, bei(0.58)); k._ton('sine', 190, 90, 0.07, 0.18, bei(0.58));   // neues sitzt
    k._stoss(0.02, 2600, 0.3, 'bandpass', 5, bei(0.62));
    k._stoss(0.04, 2100, 0.34, 'bandpass', 4, bei(0.82)); k._stoss(0.04, 3400, 0.3, 'bandpass', 4, bei(0.9)); k._metall([980, 1570, 2510], 0.12, 0.05, bei(0.9));   // Verschluss vor und zurück
  }
  // das Gewehr kühlt von selbst unter die Ablass-Schwelle: ein kurzes Entweichen und zwei Metallticks
  kuehlt() {
    if (!this.an) return;
    const k = this.klang, o = this._nah();
    k._stoss(0.5, 3800, 0.09, 'bandpass', 0.8, { ...o, an: 0.04, bis: 1400 });
    k._metall([2900], 0.05, 0.04, { ...o, bei: 0.28 }); k._metall([2350], 0.05, 0.03, { ...o, bei: 0.46 });
  }
  // die Hitze läuft in die Klinge: tiefes Auflodern
  glutInKlinge() {
    if (!this.an) return;
    const k = this.klang, o = this._nah(0.12);
    k._stoss(0.55, 300, 0.34, 'lowpass', 0, { ...o, an: 0.12, bis: 1300 }); k._ton('sine', 60, 130, 0.45, 0.2, { ...o, an: 0.1 });
    k._stoss(0.45, 3000, 0.14, 'highpass', 0, { ...o, puffer: k.knister, bei: 0.08 });
  }
  // Schlag: schwerer Luftzug, mit Glut faucht er
  axtSchlag(schwer, glut = 0) {
    if (!this.an) return;
    const k = this.klang, o = this._nah(), d = schwer ? 0.34 : 0.2, v = schwank(1, 0.07);
    k._stoss(d, (schwer ? 320 : 480) * v, schwer ? 0.34 : 0.24, 'bandpass', 1.1, { ...o, an: d * 0.45, bis: (schwer ? 1100 : 1600) * v });
    if (glut > 0.05) { k._stoss(d + 0.15, 900, 0.3 * glut, 'lowpass', 0, { ...o, an: d * 0.4, bis: 300 }); k._stoss(d + 0.2, 3200, 0.14 * glut, 'highpass', 0, { ...o, puffer: k.knister }); }
  }
  // die Klinge sitzt: Einschlag, das Blech gibt nach; heiß zischt es; der dritte Kombo-Schlag ist deutlich schwerer
  axtTreffer({ heiss = false, schwer = false, bruch = false } = {}) {
    if (!this.an) return;
    const k = this.klang, o = this._nah(0.1), v = schwank(1, 0.06), g = schwer ? 1.35 : 1;
    k._stoss(0.012, 2800, 0.4 * g, 'highpass', 0, o); k._ton('sine', 115 * v, 42, 0.2 * g, 0.36 * g, o);
    k._ton('sawtooth', 310 * v, 140, 0.14, 0.05, { ...o, bei: 0.02, tp: 1100 });   // verbogenes Blech
    k._metall([430 * v, 690 * v, 1110 * v], schwer ? 0.45 : 0.22, 0.08 * g, o);
    if (heiss) k._stoss(0.5, 5600, 0.14, 'highpass', 0, { ...o, an: 0.02, bei: 0.02 });
    if (bruch) k._metall([780 * v, 1260 * v], 0.3, 0.06, { ...o, bei: 0.28 });   // die Platte fällt
  }
  // Querschläger je Stoff, jeder weitere kurz hintereinander eine Stufe höher (Arcade-Akzent)
  querschlag(stoff = 'stahl') {
    if (!this.an) return;
    const k = this.klang, t = k.ctx.currentTime || 0, o = { ziel: k.ui }, v = schwank(1, 0.05);
    this.prallNr = t - this.prallT < 1.2 ? Math.min(6, this.prallNr + 1) : 0; this.prallT = t;
    if (stoff === 'glas') { k._stoss(0.18, 6500, 0.22, 'highpass', 0, o); k._metall([4100 * v, 5600 * v], 0.2, 0.04, o); }
    else if (stoff === 'holz') { k._stoss(0.09, 900 * v, 0.3, 'bandpass', 2, o); k._stoss(0.12, 2400, 0.14, 'highpass', 0, { ...o, puffer: k.knister }); }
    else if (stoff === 'beton') { k._stoss(0.05, 1300 * v, 0.34, 'lowpass', 0, o); k._stoss(0.1, 2000, 0.14, 'bandpass', 1, { ...o, puffer: k.knister, bei: 0.01 }); }
    else { k._ton('sine', 2750 * v, 3400 * v, 0.34, 0.08, o); k._ton('triangle', 1830 * v, 2450 * v, 0.12, 0.04, o); }   // Stahl (und Äther): langes Pfeifen
    const f = 1174.7 * 2 ** (this.prallNr / 6);
    k._ton('square', f, f, 0.05, 0.025, { ...o, bei: 0.05, tp: 4000 });
  }
  // eigene Flasche: Druck entweicht, während sie liegt; beim Knall ein scharfer Luftstoß; beim Drucksprung steigt die Luft
  pfiff() { if (this.an) this.klang._ton('sine', 1500, 2300, 0.35, 0.035, { ...this._nah(0.15), an: 0.08 }); }
  ventil(weit = 0) { if (!this.an) return; const z = this.klang._kanal(weit, 45, 0.1); if (z) this.klang._stoss(0.5, 5000, 0.12, 'highpass', 0, { ziel: z, an: 0.05 }); }
  knall(weit = 0) {
    if (!this.an) return;
    const k = this.klang, z = k._kanal(weit, 90, 0.25); if (!z) return;
    k._stoss(0.07, 3000, 0.42, 'highpass', 0, { ziel: z }); k._stoss(0.55, 1800, 0.22, 'bandpass', 0.6, { ziel: z, bis: 300, bei: 0.04 });
  }
  drucksprung() { if (this.an) this.klang._stoss(0.55, 500, 0.22, 'bandpass', 1.2, { ...this._nah(), an: 0.12, bis: 3200 }); }

  // --- Weißglut: Zellen entriegeln, Ventil, ein Atemzug Spannung, dann der Feuerstoß auf D
  weissglutAn() {
    if (!this.an) return;
    const k = this.klang, o = this._nah(0.2), spaet = { ...o, bei: 0.5 };
    for (let i = 0; i < 6; i++) k._stoss(0.015, 2400 + i * 260, 0.22, 'bandpass', 5, { ...o, bei: i * 0.035 });
    k._stoss(0.28, 4200, 0.2, 'highpass', 0, { ...o, bei: 0.2, an: 0.05 });
    k._ton('sine', 73.4, 36.7, 0.8, 0.45, spaet); k._stoss(0.8, 600, 0.4, 'lowpass', 0, { ...spaet, bis: 2600 });
    k._ton('sawtooth', 146.8, 293.7, 0.6, 0.1, { ...spaet, tp: 2200 }); k._stoss(0.7, 3000, 0.2, 'highpass', 0, { ...spaet, puffer: k.knister });
  }
  // Ende: Dampf, die Zellen erlöschen nacheinander, der Verschluss rastet ein
  weissglutAus() {
    if (!this.an) return;
    const k = this.klang, o = this._nah(0.15);
    k._stoss(1.1, 4800, 0.26, 'highpass', 0, { ...o, an: 0.02, bis: 1500 });
    for (let i = 0; i < 6; i++) k._ton('triangle', 1174.7 * 2 ** (-i / 4), 500, 0.08, 0.05, { ...o, bei: 0.2 + i * 0.09 });
    k._stoss(0.03, 1800, 0.34, 'bandpass', 4, { ...o, bei: 0.85 }); k._metall([620, 990], 0.14, 0.07, { ...o, bei: 0.87 });
  }
  brandschritt() { if (this.an) this.klang._stoss(0.16, 900, 0.09, 'lowpass', 0, { ...this._nah(0), puffer: this.klang.knister }); }
  // --- Bewegung und Geräte
  // Powerslide: Stiefel schrammen, Funken knistern
  rutschen(dauer = FUNKE.rutschen.dauer, boden = 'stein', heiss = false) {
    if (!this.an) return;
    const k = this.klang, o = this._nah(), v = schwank(1, 0.08);
    if (boden === 'metall') k._metall([640 * v, 1030 * v, 1660 * v], dauer, 0.05, o);
    if (boden === 'holz') k._stoss(dauer, 520, 0.2, 'bandpass', 3, o);
    if (boden === 'laub' || boden === 'nass') k._stoss(dauer, boden === 'nass' ? 2600 : 3600, 0.16, 'highpass', 0, { ...o, an: 0.04 });
    if (heiss) k._stoss(dauer + 0.3, 700, 0.24, 'lowpass', 0, { ...o, an: 0.08, bis: 250 });
    k._stoss(dauer + 0.12, 1700 * v, 0.24, 'bandpass', 0.9, { ...o, an: 0.04, bis: 650 });
    k._stoss(dauer, 260, 0.22, 'lowpass', 0, { ...o, an: 0.03 });
    k._stoss(dauer, 4600, 0.16, 'highpass', 0, { ...o, puffer: k.knister });
    k._metall([1420 * v, 2270 * v], 0.12, 0.04, o);
  }
  aufstehen() { if (!this.an) return; const k = this.klang, o = this._nah(); k._stoss(0.03, 1500, 0.2, 'bandpass', 4, o); k._metall([540, 870], 0.08, 0.04, { ...o, bei: 0.03 }); }
  // Druckflasche werfen: Ventilstift, Schwung, hohler Stahl
  wurf() {
    if (!this.an) return;
    const k = this.klang, o = this._nah();
    k._stoss(0.012, 3800, 0.2, 'bandpass', 4, o); k._stoss(0.2, 700, 0.18, 'bandpass', 1, { ...o, an: 0.06, bis: 1900 });
    k._metall([520, 830], 0.18, 0.07, { ...o, bei: 0.03 });
  }
  flascheLandet(weit) {
    if (!this.an) return;
    const k = this.klang, z = k._kanal(weit, 60, 0.2); if (!z) return;
    const o = { ziel: z };
    k._metall([470, 760, 1220], 0.4, 0.11, o); k._stoss(0.03, 1500, 0.2, 'lowpass', 0, o); k._metall([505, 815], 0.2, 0.05, { ...o, bei: 0.17 });
  }
  // an einer Kante hochziehen (Handschuhe, Ächzen der Flaschen) bzw. über Niedriges hinweg (Hand klatscht auf)
  kante() {
    if (!this.an) return;
    const k = this.klang, o = this._nah();
    k._stoss(0.06, 800, 0.24, 'lowpass', 0, o); k._stoss(0.25, 1400, 0.1, 'bandpass', 0.8, { ...o, bei: 0.08, an: 0.05 }); k._metall([640, 1030], 0.15, 0.035, { ...o, bei: 0.14 });
  }
  // Abrollen nach einem tiefen Fall
  rollen() {
    if (!this.an) return;
    const k = this.klang, o = this._nah();
    k._stoss(0.34, 700, 0.22, 'lowpass', 0, { ...o, an: 0.08, bis: 1300 }); k._metall([760, 1210], 0.1, 0.035, { ...o, bei: 0.14 });
  }
  hopp() {
    if (!this.an) return;
    const k = this.klang, o = this._nah();
    k._stoss(0.04, 950, 0.28, 'bandpass', 2, o); k._stoss(0.22, 1100, 0.1, 'bandpass', 0.9, { ...o, bei: 0.04, an: 0.06 });
  }
  // jedes Bild. z: { dt, brenner, axt (in der Hand), glut 0..1, spieler, flaschen (Liste) }
  schritt({ dt, brenner, axt, glut, spieler, flaschen = [] }) {
    if (!this.an) return;
    const k = this.klang, S = FUNKE.ueberhitzen.stufen, h = brenner.stufen / S;
    const ab = FUNKE.ablassen.ab;
    if (!brenner.weiss && this.stufen >= ab && brenner.stufen < ab && this.stufen - brenner.stufen < 0.5) this.kuehlt();
    this.stufen = brenner.stufen;
    // die glühende Axt knackt und knistert, solange sie in der Hand ist
    const g = axt ? glut : 0;
    k._dauer('axtGlut', 750, 0.6, 0.07 * g, g > 0.05, 'bandpass', 0.2);
    // Laufwind über Sprinttempo
    const fall = spieler.k.boden === false ? -(spieler.k.vy || 0) : 0;   // schneller Fall: die Luft rauscht
    const w = Math.max(0, Math.min(1, Math.max((spieler.tempo - 11) / 7, (fall - 8) / 10)));
    if (this.rutschte && !spieler.slide) this.aufstehen();
    this.rutschte = !!spieler.slide;
    if (brenner.weiss && (this.uhr -= dt) <= 0) {   // brennende Schritte; in den letzten Sekunden entlüftet es immer öfter
      this.uhr = brenner.weissUhr < 2.5 ? 0.12 + brenner.weissUhr * 0.14 : 0.33;
      if (brenner.weissUhr < 2.5) this.ventil(); else if (spieler.tempo > 2) this.brandschritt();
    }
    k._dauer('laufWind', 620, 0.6, 0.1 * w, w > 0, 'bandpass', 0.2);
    if (spieler.hochzieh > this.hoch + 0.1) this.kante();
    if (spieler.hopp > this.flug + 0.1) this.hopp();
    if (spieler.rolle > this.rolle + 0.5) this.rollen();
    this.hoch = spieler.hochzieh || 0; this.flug = spieler.hopp || 0; this.rolle = spieler.rolle || 0;
    // alle sechs Zellen voll: ein dezentes Summen bleibt
    k._dauer('bereitSumm', 147, 9, 0.05, brenner.stufen >= 8.5 && !brenner.weiss, 'bandpass', 0.3);
    // eine Flasche schlägt auf
    for (const f of flaschen) {
      const weit = Math.hypot(f.p.x - spieler.k.x, f.p.z - spieler.k.z), alt = this.tanks.get(f.nr);
      if (!alt && f.zustand === 'fliegt') this.pfiff();
      if (alt === 'fliegt' && f.zustand === 'liegt') { this.flascheLandet(weit); this.ventil(weit); }
      this.tanks.set(f.nr, f.zustand);
    }
    if (!flaschen.length) this.tanks.clear();
  }
  // Pause, Menü, Tod: die Dauertöne schweigen
  leise() {
    if (!this.an) return;
    for (const n of ['hitzeZisch', 'axtGlut', 'laufWind', 'bereitSumm']) this.klang._dauer(n, 1000, 1, 0, false);
  }
}
