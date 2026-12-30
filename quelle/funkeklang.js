// Funkes Geräusche (Justin, 30. Dezember: „allein am Klang erkennbar“): Gewehr, Nachladen, Abkühlen, Axtschwung,
// Powerslide, Druckflasche, Laufwind, Kante, Abrollen. Glutzellen, Axtgriff, Schmelzschlag, Druck: gefuehlklang.js. Alles aus den Schichten von klang.js, keine Dateien.
// Ereignisse ruft main.js auf; alles, was man am Zustand ablesen kann, hört schritt() selbst.
import { schwank } from './gefuehl.js';
import { FUNKE } from './funke.js';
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

export class FunkeKlang {
  constructor(klang) { this.klang = klang; this.neu(); }
  neu() { this.stufen = 0; this.flug = 0; this.hoch = 0; this.rolle = 0; this.tanks = new Map(); }
  get an() { return !!this.klang.ctx; }
  _nah(hall = 0.08) { return { ziel: this.klang._kanal(0, 1, hall) }; }

  // --- Gewehr
  // zusätzlich zu klang.schuss(): je heißer, desto mehr zischt jeder Schuss; die letzten sechs klacken hohl (man hört das leere Magazin kommen)
  schuss(hitze, magazin) {
    if (!this.an) return;
    const k = this.klang, o = this._nah(0.05);
    if (hitze > 0.25) k._stoss(0.09, 6800, 0.09 * hitze, 'highpass', 0, { ...o, bei: 0.02 });
    if (hitze > 0.6) k._ton('sawtooth', schwank(520), 180, 0.08, 0.04 * hitze, { ...o, tp: 1800 });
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
  // --- Bewegung und Geräte
  // Powerslide: Stiefel schrammen, Funken knistern
  rutschen(dauer = FUNKE.rutschen.dauer) {
    if (!this.an) return;
    const k = this.klang, o = this._nah(), v = schwank(1, 0.08);
    k._stoss(dauer + 0.12, 1700 * v, 0.24, 'bandpass', 0.9, { ...o, an: 0.04, bis: 650 });
    k._stoss(dauer, 260, 0.22, 'lowpass', 0, { ...o, an: 0.03 });
    k._stoss(dauer, 4600, 0.16, 'highpass', 0, { ...o, puffer: k.knister });
    k._metall([1420 * v, 2270 * v], 0.12, 0.04, o);
  }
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
    const w = Math.max(0, Math.min(1, (spieler.tempo - 7) / 7));
    k._dauer('laufWind', 620, 0.6, 0.1 * w, w > 0, 'bandpass', 0.2);
    if (spieler.hochzieh > this.hoch + 0.1) this.kante();
    if (spieler.hopp > this.flug + 0.1) this.hopp();
    if (spieler.rolle > this.rolle + 0.5) this.rollen();
    this.hoch = spieler.hochzieh || 0; this.flug = spieler.hopp || 0; this.rolle = spieler.rolle || 0;
    // eine Flasche schlägt auf
    for (const f of flaschen) {
      if (this.tanks.get(f.nr) === 'fliegt' && f.zustand === 'liegt') this.flascheLandet(Math.hypot(f.p.x - spieler.k.x, f.p.z - spieler.k.z));
      this.tanks.set(f.nr, f.zustand);
    }
    if (!flaschen.length) this.tanks.clear();
  }
  // Pause, Menü, Tod: die Dauertöne schweigen
  leise() {
    if (!this.an) return;
    for (const n of ['hitzeZisch', 'axtGlut', 'laufWind']) this.klang._dauer(n, 1000, 1, 0, false);
  }
}
