import { ordne } from './audiomixer.js';
// Gegnersignale (doku/sound-und-musik.md, Abschnitt 7): je Art Anwesenheit, Angriffswarnung und Zerstörung, damit man
// Gefahren auch im Rücken erkennt. Alles über das Mischpult aus klang.js, weit in Metern.
// Jede Warnung beginnt mit demselben steigenden Doppelpieps (Alarm), dahinter die Handschrift der Art.
// Waffen fallen in der Tonhöhe, Warnungen steigen.

// Kurzschrift je Klang: t = Ton, s = Rauschstoß, m = Metall; bei = Versatz in s, o = weitere Optionen
const stift = (k, ziel) => ({
  t: (form, a, b, d, l, bei = 0, o) => k._ton(form, a, b, d, l, { ziel, bei, ...o }),
  s: (d, f, l, art = 'bandpass', q = 1, bei = 0, o) => k._stoss(d, f, l, art, q, { ziel, bei, ...o }),
  m: (fs, d, l, bei = 0) => k._metall(fs, d, l, { ziel, bei }),
});

// p = Anwesenheit (leise), w = Ausholen (laut, steigend), z = Zerstörung (kommt zur Explosion dazu)
const ARTEN = {
  trooper: {   // leichte Schritte · Waffe lädt · Blech fällt zusammen
    p: ({ s }) => { s(0.04, 1300, 0.1, 'bandpass', 3); s(0.04, 1100, 0.07, 'bandpass', 3, 0.22); },
    w: ({ t, s }) => { s(0.04, 2200, 0.25, 'bandpass', 6); t('sawtooth', 300, 900, 0.3, 0.07, 0.04); s(0.05, 3000, 0.25, 'bandpass', 6, 0.18); },
    z: ({ s, m }) => { m([520, 830, 1310], 0.35, 0.1, 0.05); s(0.15, 1500, 0.2, 'bandpass', 1, 0.16); m([390, 610], 0.3, 0.08, 0.3); },
  },
  laeufer: {   // unregelmäßige Gelenke · Motor surrt hoch · Servos laufen aus
    p: ({ t, s }) => { s(0.05, 1900, 0.12, 'bandpass', 5); t('square', 420, 300, 0.05, 0.03, 0.07); s(0.03, 2400, 0.08, 'bandpass', 5, 0.19); },
    w: ({ t }) => { t('sawtooth', 160, 760, 0.4, 0.1); t('triangle', 320, 1520, 0.4, 0.05); },
    z: ({ t, s }) => { t('sawtooth', 620, 60, 0.9, 0.09, 0.08); t('triangle', 930, 90, 0.7, 0.05, 0.2); s(0.03, 1800, 0.12, 'bandpass', 5, 0.75); },
  },
  hound: {   // mechanisches Knurren · Beine ziehen ein · elektrisches Aus
    p: ({ t }) => { t('sawtooth', 75, 95, 0.4, 0.07, 0, { tp: 600 }); t('square', 38, 46, 0.4, 0.04); },
    w: ({ t, s }) => { for (let i = 0; i < 3; i++) s(0.025, 2600 + i * 900, 0.3, 'bandpass', 8, i * 0.06); t('sawtooth', 90, 260, 0.35, 0.1); },
    z: ({ t, s }) => { t('square', 1400, 90, 0.25, 0.09); s(0.08, 4500, 0.2, 'highpass', 1, 0.22); t('sine', 60, 40, 0.2, 0.2, 0.28); },
  },
  spaeher: {   // Rotorsummen · dreifacher Zielimpuls · trudelnder Motor
    p: ({ t }) => { t('sawtooth', 180, 186, 0.45, 0.045, 0, { an: 0.08 }); t('sawtooth', 191, 197, 0.45, 0.035, 0, { an: 0.08 }); },
    w: ({ t }) => { for (let i = 0; i < 3; i++) t('sine', 1900 + i * 350, 2100 + i * 350, 0.06, 0.13, 0.16 + i * 0.09); },
    z: ({ t }) => { for (let i = 0; i < 4; i++) t('sawtooth', 700 - i * 140, 420 - i * 90, 0.14, 0.08, i * 0.13); },
  },
  bulwark: {   // schwere Schritte · Schildgenerator lädt · Feld bricht zusammen
    p: ({ t, s }) => { for (let i = 0; i < 2; i++) { s(0.12, 220, 0.3, 'lowpass', 1, i * 0.3); t('square', 90, 60, 0.1, 0.05, i * 0.3); } },
    w: ({ t }) => { t('sine', 110, 440, 0.5, 0.18); t('sine', 113, 452, 0.5, 0.12); t('square', 55, 220, 0.5, 0.05); },
    z: ({ t, s }) => { t('sine', 660, 40, 0.8, 0.18); t('sine', 673, 43, 0.8, 0.12); s(0.6, 3500, 0.2, 'bandpass', 2, 0, { bis: 200 }); },
  },
  engineer: {   // Werkzeug · Gerät wird aktiviert · kleine Kurzschlüsse
    p: ({ s, m }) => { for (let i = 0; i < 3; i++) s(0.015, 2800, 0.09, 'bandpass', 7, i * 0.05); m([1750, 2900], 0.08, 0.04, 0.22); },
    w: ({ t, s }) => { s(0.05, 1600, 0.3, 'bandpass', 5); for (let i = 0; i < 4; i++) t('triangle', 520 + i * 180, 600 + i * 180, 0.07, 0.1, 0.06 + i * 0.08); },
    z: ({ t, s }) => { for (let i = 0; i < 4; i++) { s(0.04, 5200 - i * 500, 0.25, 'highpass', 1, i * 0.14); t('square', 1500 - i * 200, 300, 0.05, 0.05, i * 0.14); } },
  },
  marksman: {   // elektronisches Abtasten · scharfes Laden · Optik zerbricht
    p: ({ t }) => { t('sine', 2400, 2400, 0.05, 0.035); t('sine', 3200, 3200, 0.05, 0.025, 0.14); },
    w: ({ t }) => { t('sine', 900, 3600, 0.8, 0.11); t('square', 450, 1800, 0.8, 0.04); for (let i = 0; i < 4; i++) t('square', 2900, 2900, 0.03, 0.07, 0.35 + i * (0.14 - i * 0.015)); },
    z: ({ t, s }) => { s(0.25, 6500, 0.35, 'highpass'); for (let i = 0; i < 5; i++) t('triangle', 4200 - i * 420, 3000 - i * 300, 0.07, 0.07, 0.04 + i * 0.05); },
  },
  brecher: {   // Kolbenschritte · Druck baut sich auf · Versagen in Stufen
    p: ({ t, s }) => { s(0.18, 140, 0.4, 'lowpass'); t('square', 70, 48, 0.25, 0.1); t('sine', 1040, 1040, 0.22, 0.05); },
    w: ({ t, s }) => { s(0.6, 500, 0.3, 'bandpass', 3, 0, { an: 0.4, bis: 4200 }); t('sawtooth', 55, 165, 0.6, 0.18); },
    z: ({ t, s, m }) => { for (let i = 0; i < 3; i++) { s(0.25, 700 - i * 180, 0.35, 'lowpass', 1, 0.1 + i * 0.32); m([240 - i * 50, 390 - i * 80], 0.3, 0.1, 0.1 + i * 0.32); } t('sine', 90, 30, 0.6, 0.25, 0.75); },
  },
  koloss: {   // Boden bebt · tiefe Resonanz · Zusammenbruch zeitversetzt
    p: ({ t, s }) => { t('sine', 46, 38, 0.8, 0.25); s(0.3, 90, 0.35, 'lowpass'); },
    w: ({ t }) => { t('sawtooth', 48, 144, 0.9, 0.2, 0, { tp: 900 }); t('sine', 96, 288, 0.9, 0.18); t('square', 97, 291, 0.9, 0.05); },
    z: ({ t, s, m }) => { for (let i = 0; i < 5; i++) { const bei = 0.2 + i * 0.4; s(0.5, 500 - i * 70, 0.4, 'lowpass', 1, bei); t('sine', 70 - i * 6, 25, 0.45, 0.25, bei); m([180 - i * 18, 297 - i * 30], 0.5, 0.08, bei + 0.1); } },
  },
  commander: {   // Funkknacken · Befehlssignal · Funk reißt ab
    p: ({ t, s }) => { s(0.08, 1800, 0.08, 'bandpass', 2); t('square', 1175, 1175, 0.07, 0.025, 0.1); },
    w: ({ t }) => { [784, 988, 1319].forEach((f, i) => t('square', f, f, 0.1, 0.09, 0.18 + i * 0.11)); },
    z: ({ t, s }) => { t('square', 990, 990, 0.1, 0.08); t('square', 660, 660, 0.14, 0.08, 0.14); s(0.7, 2200, 0.2, 'bandpass', 3, 0.3); },
  },
  warden: {   // Feldbrummen · Feld wird hochgefahren · Generator stirbt
    p: ({ t }) => { t('sine', 150, 150, 0.5, 0.07, 0, { an: 0.15 }); t('sine', 226, 226, 0.5, 0.04, 0, { an: 0.15 }); },
    w: ({ t }) => { for (let i = 0; i < 3; i++) t('sine', 220 + i * 110, 330 + i * 165, 0.14, 0.15, i * 0.13); },
    z: ({ t, s }) => { t('sine', 300, 35, 1.1, 0.2); s(0.3, 1200, 0.25, 'bandpass', 2, 0.9); t('square', 80, 40, 0.3, 0.1, 0.95); },
  },
  turm: {   // Sucher tickt · Lauf dreht an · Gerät kippt
    p: ({ s }) => { s(0.012, 4000, 0.08, 'bandpass', 8); s(0.012, 3000, 0.06, 'bandpass', 8, 0.2); },
    w: ({ t, s }) => { for (let i = 0; i < 6; i++) s(0.015, 2000 + i * 300, 0.25, 'bandpass', 8, i * (0.07 - i * 0.005)); t('square', 200, 600, 0.35, 0.05); },
    z: ({ t, m }) => { m([950, 1520], 0.2, 0.09); t('square', 500, 120, 0.2, 0.06, 0.1); },
  },
  drifter: {   // schwebendes Wabern · Raum saugt sich zusammen · in sich hineinfallen
    p: ({ t }) => { t('sine', 210, 160, 0.45, 0.06); t('sine', 217, 163, 0.45, 0.04); },
    w: ({ t, s }) => { s(0.55, 700, 0.25, 'bandpass', 5, 0, { an: 0.45, bis: 5000 }); t('sine', 90, 540, 0.55, 0.14); },
    z: ({ t, s }) => { t('sine', 540, 40, 0.6, 0.16); s(0.5, 4000, 0.2, 'bandpass', 4, 0, { bis: 150 }); },
  },
  crawler: {   // Klackern · Zischen vor dem Sprung · Knacken
    p: ({ s }) => { for (let i = 0; i < 3; i++) s(0.02, 5200, 0.07, 'highpass', 1, i * 0.045); },
    w: ({ s }) => { s(0.4, 2500, 0.3, 'bandpass', 3, 0, { an: 0.25, bis: 8000 }); for (let i = 0; i < 4; i++) s(0.015, 6000, 0.2, 'highpass', 1, i * 0.07); },
    z: ({ t, s }) => { s(0.05, 3500, 0.3, 'bandpass', 3); t('square', 900, 200, 0.08, 0.07); s(0.1, 800, 0.15, 'lowpass', 1, 0.05); },
  },
  splinter: {   // Splitterklirren · Kristalle spannen sich · Scherbenregen
    p: ({ t }) => { t('triangle', 2600, 2500, 0.1, 0.04); t('triangle', 3470, 3400, 0.08, 0.03, 0.09); },
    w: ({ t }) => { for (let i = 0; i < 4; i++) t('triangle', 900 * 1.26 ** i, 1100 * 1.26 ** i, 0.2, 0.09, i * 0.09); },
    z: ({ t, s }) => { s(0.3, 5000, 0.3, 'highpass'); for (let i = 0; i < 6; i++) t('triangle', 3600 - i * 380, 2200 - i * 200, 0.09, 0.07, i * 0.07); },
  },
  screamer: {   // klagendes Wimmern · Schrei lädt · Schrei erstickt
    p: ({ t }) => { t('triangle', 620, 760, 0.6, 0.045, 0, { an: 0.2 }); t('triangle', 641, 735, 0.6, 0.03, 0, { an: 0.2 }); },
    w: ({ t }) => { t('sawtooth', 300, 1900, 1.2, 0.09); t('sawtooth', 318, 2010, 1.2, 0.07); },
    z: ({ t, s }) => { t('sawtooth', 1700, 110, 0.7, 0.13); s(0.5, 1800, 0.3, 'bandpass', 2, 0.1, { bis: 200 }); },
  },
  goliath: {   // schwerer Tritt · Sirene · Koloss aus Stahl stürzt
    p: ({ t, s }) => { s(0.25, 90, 0.4, 'lowpass'); t('sine', 52, 40, 0.5, 0.2); },
    w: ({ t }) => { for (let i = 0; i < 2; i++) { t('sawtooth', 130, 390, 0.4, 0.2, i * 0.45, { tp: 1400 }); t('square', 65, 195, 0.4, 0.1, i * 0.45); } },
    z: ({ t, s, m }) => { for (let i = 0; i < 4; i++) { m([110 - i * 12, 187 - i * 20, 301 - i * 30], 0.9, 0.14, i * 0.55); s(0.6, 300, 0.45, 'lowpass', 1, i * 0.55); } t('sawtooth', 200, 25, 2.4, 0.14, 0, { tp: 500 }); },
  },
};
ARTEN.breacher = ARTEN.brecher;   // AEGIS-Brecher und Roboter-Brecher klingen gleich
ARTEN.krabbler = ARTEN.crawler;
export const GEGNER_KLANG_ARTEN = Object.keys(ARTEN);

export class GegnerAudio {
  constructor(klang) {
    if (klang.als) { ordne(klang, this, 'gegner', 100, ['warnung']); ordne(klang, this, 'gegner', 45, ['praesenz']); ordne(klang, this, 'gegner', 85, ['zerstoert']); } this.klang = klang; }

  praesenz(art, weit) { this._spiele('p', art, weit, 45, 0.35, 0.05); }
  zerstoert(art, weit) { this._spiele('z', art, weit, 90, 0.15, 0.04); }
  // Koloss und Schütze hört man weiter. Höchstens eine Warnung je Art alle 0,5 s, insgesamt alle 0,12 s.
  warnung(art, weit) { this._spiele('w', art, weit, art === 'marksman' || art === 'koloss' || art === 'goliath' ? 110 : 70, 0.5, 0.12); }

  // jeArt / alle: Mindestabstand in s (eine deutlich nähere Quelle kommt trotzdem durch, siehe _frei)
  _spiele(was, art, weit, R, jeArt, alle) {
    const k = this.klang, a = ARTEN[art === 'jagddrohne' ? 'spaeher' : art]   /* pursuit drones sound like scouts */;
    if (!k.ctx || !a || !(weit < R * 0.9)) return;
    const l = 1 - weit / R;
    if (!k._frei(`gegner_${was}_${art}`, jeArt, l) || !k._frei(`gegner_${was}`, alle, l)) return;
    const ziel = k._kanal(weit, R, was === 'w' ? 0.08 : 0.12);
    if (!ziel) return;
    const h = stift(k, ziel);
    if (was === 'w') k.ducke?.('warnung', 0.6);
    if (was === 'w') { h.t('square', 740, 760, 0.07, 0.1); h.t('square', 1110, 1140, 0.1, 0.1, 0.09); }
    a[was](h);
  }
}
