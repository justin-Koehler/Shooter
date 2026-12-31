// Töne der Rückmeldung (Sprung, Sprint, Aufheben, Rüstung, Serie, Überhitzen, Menü, Auftrag) – gebaut aus den
// Schichten von klang.js (_ton, _stoss, _metall). Jede Wiederholung streut Tonhöhe und Lautstärke ein wenig.
// UI-Töne gehen trocken auf klang.ui (nie geduckt, nie gekappt); Körpertöne über einen nahen Kanal mit etwas Hall.
import { schwank } from './gefuehl.js';

const ZELLEN = [587.3, 698.5, 784, 880, 1046.5, 1174.7];
// Gruppe und Priorität im Mischpult (audiomixer.js); was hier fehlt, ist Oberfläche
export const TON_KLASSE = Object.fromEntries([
  ['bewegung', 80, 'sprung sprint ausruestung'], ['waffen', 95, 'zelle druck axtgriff axtvoll'], ['waffen', 70, 'knacks'],
  ['treffer', 95, 'panzer bruch schild ping schmelz schwach schildbruch elite immun parade serie kombo wucht'],
].flatMap(([g, p, namen]) => namen.split(' ').map((n) => [n, [g, p]])));
const nah = (k) => ({ ziel: k._kanal(0, 1, 0.06) });

export const TOENE = {
  // Absprung: Stoff und Luft, ein kurzer Tritt
  sprung(k) {
    const o = nah(k), v = schwank(1, 0.08);
    k._stoss(0.16, 800 * v, schwank(0.12, 0.15), 'bandpass', 0.9, { ...o, an: 0.02, bis: 1900 * v });
    k._ton('sine', 150 * v, 85, 0.07, 0.09, o);
  },
  // Sprint-Ansatz: ein Luftzug
  sprint(k) { k._stoss(0.4, schwank(650), 0.08, 'bandpass', 0.7, { ...nah(k), an: 0.09, bis: 1700 }); },
  // Aufheben: Leben (warm, steigend), Fund (helles Glockenspiel), Waffe (schwer, Metall), Gerettet (zwei warme Töne)
  heil(k) {
    if (!k._frei('heil', 0.7)) return;
    const o = { ziel: k.ui }, v = schwank(1, 0.02);
    [523, 659, 784].forEach((f, i) => k._ton('sine', f * v, f * v * 1.01, 0.22, 0.09, { ...o, bei: i * 0.055 }));
    k._stoss(0.35, 5200, 0.05, 'highpass', 0, { ...o, an: 0.05, bei: 0.05 });
  },
  fund(k) {
    const o = { ziel: k.ui }, v = schwank(1, 0.02);
    k._ton('triangle', 1047 * v, 1052 * v, 0.14, 0.1, o); k._ton('triangle', 1568 * v, 1575 * v, 0.3, 0.08, { ...o, bei: 0.07 });
    k._metall([3140 * v, 4700 * v], 0.25, 0.025, { ...o, bei: 0.07 });
  },
  waffe(k) {
    const o = nah(k);
    k._stoss(0.12, 420, 0.3, 'lowpass', 0, o); k._metall([620, 1480, 2390, 3710], 0.5, 0.07, o);
    TOENE.fund(k);
  },
  gerettet(k) { const o = { ziel: k.ui }; k._ton('sine', 440, 442, 0.18, 0.09, o); k._ton('sine', 660, 662, 0.35, 0.09, { ...o, bei: 0.11 }); },
  // Gewicht: ein tiefer Körperschlag unter dem Trefferton, schwere Schläge mit langem Grollen
  wucht(k, s) {
    if (!k._frei('wucht', 0.08, s)) return;
    const o = nah(k), v = schwank(1, 0.07);
    k._ton('sine', 125 * v, 44, 0.09 + 0.16 * s, 0.1 + 0.34 * s, o); k._stoss(0.05 + 0.14 * s, 280 * v, 0.1 + 0.36 * s, 'lowpass', 0, o);
    if (s >= 0.6) { k._ton('sine', 62 * v, 27, 0.3 + 0.35 * s, 0.4 * s, o); k._stoss(0.3, 130, 0.3 * s, 'lowpass', 0, { ...o, bei: 0.04 }); }
  },
  // Treffer auf Rüstung: dumpfer, kürzer als Blech – man hört, dass weniger durchgeht
  panzer(k) {
    if (!k._frei('panzer', 0.05)) return;
    const o = { ziel: k.ui }, v = schwank(1, 0.06);
    k._ton('square', 230 * v, 130, 0.05, 0.035, { ...o, tp: 1400 }); k._stoss(0.04, 900 * v, 0.09, 'lowpass', 0, o);
  },
  // Rüstung oder Schild bricht: markantes Knacken, Splitter fallen
  bruch(k) {
    if (!k._frei('bruch', 0.08)) return;
    const o = { ziel: k.ui }, v = schwank(1, 0.05);
    k._stoss(0.012, 5200, 0.34, 'highpass', 0, o); k._stoss(0.07, 1500 * v, 0.34, 'bandpass', 2.5, o); k._ton('square', 420 * v, 90, 0.09, 0.09, { ...o, tp: 2200 });
    k._stoss(0.03, 3600 * v, 0.2, 'bandpass', 4, { ...o, bei: 0.05 }); k._metall([1870 * v, 2960 * v, 4210 * v], 0.22, 0.05, { ...o, bei: 0.06 });
  },
  // Treffer auf einen Schild: elektrisches Summen
  schild(k) {
    if (!k._frei('schild', 0.06)) return;
    const o = { ziel: k.ui }, v = schwank(1, 0.05);
    k._ton('sawtooth', 118 * v, 96, 0.13, 0.09, { ...o, tp: 1500 }); k._ton('square', 236 * v, 210, 0.1, 0.035, { ...o, tp: 2600 }); k._stoss(0.09, 3100 * v, 0.06, 'bandpass', 5, o);
  },
  // Querschläger: heller Ping, der wegzieht
  ping(k) {
    if (!k._frei('ping', 0.05)) return;
    const o = { ziel: k.ui }, v = schwank(1, 0.06);
    k._ton('sine', 2750 * v, 3300 * v, 0.2, 0.09, o); k._ton('triangle', 1830 * v, 2450 * v, 0.09, 0.05, o);
  },
  // Mehrfachabschuss: so viele steigende Töne wie Abschüsse (höchstens 5)
  serie(k, n) {
    const o = { ziel: k.ui };
    for (let i = 0; i < Math.min(n, 5); i++) k._ton('triangle', 880 * 2 ** (i / 4), 900 * 2 ** (i / 4), 0.12, 0.07, { ...o, bei: i * 0.06 });
    k._stoss(0.25, 4800, 0.05, 'highpass', 0, { ...o, bei: 0.03 });
  },
  // Kombo: jede Stufe ein Schritt höher, kurz und trocken
  kombo(k, n) { const o = { ziel: k.ui }, f = [587, 698, 880, 1175][Math.min(3, n - 1)]; k._stoss(0.02, 2400, 0.16, 'bandpass', 3, o); for (let i = 0; i <= Math.min(3, n); i++) k._ton('triangle', f * 2 ** (i / 4), f * 2 ** (i / 4) * 1.01, 0.1, 0.075, { ...o, bei: i * 0.05 }); },
  // Überhitzt: Zischen und zwei Warnpiepser
  heiss(k) {
    const o = { ziel: k.ui };
    k._stoss(0.6, 4300, 0.14, 'highpass', 0, { ...nah(k), an: 0.04 });
    k._ton('square', 1250, 1240, 0.06, 0.035, { ...o, tp: 3000 }); k._ton('square', 1250, 1240, 0.06, 0.035, { ...o, tp: 3000, bei: 0.12 });
  },
  // --- Anzeige: Ultimate rastet ein (schwer, mechanisch), Fähigkeit wieder bereit (leise), Panzerplatte der Bossleiste bricht
  einrasten(k) {
    const o = { ziel: k.ui };
    k._stoss(0.018, 2600, 0.4, 'bandpass', 3, o); k._ton('sine', 96, 44, 0.2, 0.32, { ...o, bei: 0.07 }); k._stoss(0.05, 900, 0.42, 'bandpass', 1.6, { ...o, bei: 0.07 }); k._metall([410, 1130, 1870, 2960], 0.7, 0.075, { ...o, bei: 0.08 }); k._stoss(0.5, 3800, 0.06, 'highpass', 0, { ...o, an: 0.05, bei: 0.12 });
  },
  bereit(k) { if (!k._frei('bereit', 0.12)) return; const o = { ziel: k.ui }, v = schwank(1, 0.02); k._ton('triangle', 1175 * v, 1180 * v, 0.07, 0.04, o); k._stoss(0.012, 4600, 0.05, 'bandpass', 5, o); },
  platte(k) { const o = { ziel: k.ui }; k._stoss(0.03, 1900, 0.4, 'bandpass', 2, o); k._ton('square', 210, 70, 0.14, 0.07, { ...o, tp: 1500 }); k._metall([520, 1390, 2210, 3480], 0.9, 0.07, { ...o, bei: 0.02 }); for (let i = 0; i < 4; i++) k._metall([2400 + i * 530], 0.12, 0.03, { ...o, bei: 0.18 + i * 0.07 }); },
  // --- Funke: allein an diesen Geräuschen soll man ihn erkennen
  // Die sechs Glutzellen: ein Motiv in d-Moll (D F G A C D, wie die Musik), jede Zelle legt etwas dazu
  // 1 Einrasten · 2 Glasimpuls · 3 Resonanz · 4 Energie · 5 Druckaufbau · 6 Bereit mit Bassimpuls
  zelle(k, n = 1) {
    n = Math.min(6, Math.max(1, n));
    const o = { ziel: k.ui }, f = ZELLEN[n - 1];
    k._stoss(0.012, 4200, 0.2, 'bandpass', 5, o); k._stoss(0.02, 2300, 0.2, 'bandpass', 4, { ...o, bei: 0.05 });
    k._ton('triangle', f, f, 0.22, 0.09, { ...o, bei: 0.05 });
    if (n >= 2) k._metall([f * 2, f * 3.01], 0.25, 0.04, { ...o, bei: 0.05 });
    if (n >= 3) k._ton('sine', f * 1.005, f * 1.005, 0.5, 0.05, { ...o, bei: 0.05, an: 0.04 });
    if (n >= 4) k._ton('sawtooth', f / 2, f, 0.16, 0.04, { ...o, tp: 2600 });
    if (n >= 5) k._stoss(0.35, 900, 0.09, 'bandpass', 1.2, { ...o, an: 0.2, bis: 4200 });
    if (n === 6) {
      k._ton('sine', 73.4, 55, 0.5, 0.34, { ...o, bei: 0.12 });
      for (const [i, m] of ZELLEN.entries()) k._ton('triangle', m * 2, m * 2, i < 5 ? 0.07 : 0.5, 0.045, { ...o, bei: 0.16 + i * 0.05 });
    }
  },
  // Treffer: Schwachstelle klar und gläsern, Schildbruch breit, Elite-Abschuss schwer, Immunität dumpf, Parade hell
  schwach(k) { if (!k._frei('schwach', 0.04)) return; const o = { ziel: k.ui }, v = schwank(1, 0.03); k._metall([3520 * v, 4700 * v, 6270 * v], 0.16, 0.06, o); k._stoss(0.01, 7000, 0.12, 'highpass', 0, o); },
  schildbruch(k) { if (!k._frei('schildbruch', 0.1)) return; const o = { ziel: k.ui }; k._stoss(0.45, 5200, 0.3, 'bandpass', 0.7, { ...o, bis: 700 }); k._ton('sawtooth', 620, 70, 0.4, 0.1, { ...o, tp: 3000 }); k._metall([1310, 2090, 3330, 4480], 0.5, 0.06, { ...o, bei: 0.02 }); },
  elite(k) { if (!k._frei('elite', 0.1)) return; const o = { ziel: k.ui }; k._ton('sine', 110, 40, 0.5, 0.4, o); k._metall([294, 440, 587, 880], 0.7, 0.09, { ...o, bei: 0.03 }); k._stoss(0.3, 700, 0.25, 'lowpass', 0, o); },
  immun(k) { if (!k._frei('immun', 0.12)) return; const o = { ziel: k.ui }; k._ton('square', 150, 120, 0.07, 0.07, { ...o, tp: 600 }); k._ton('square', 112, 90, 0.09, 0.07, { ...o, tp: 500, bei: 0.07 }); },
  parade(k) { const o = { ziel: k.ui }; k._stoss(0.01, 6000, 0.3, 'highpass', 0, o); k._metall([2349, 3520, 4699], 0.6, 0.11, o); },
  // Griff über die Schulter: Leder, dann Stahl aus der Halterung
  axtgriff(k) { const o = nah(k), v = schwank(1, 0.06); k._stoss(0.06, 620 * v, 0.16, 'bandpass', 1.2, o); k._metall([1450 * v, 2310 * v, 3600 * v], 0.16, 0.05, { ...o, bei: 0.03 }); },
  // der Schmelzschlag ist voll: Fauchen und ein heller Ton
  axtvoll(k) { const o = nah(k); k._stoss(0.4, 1700, 0.26, 'bandpass', 0.8, { ...o, an: 0.05, bis: 4200 }); k._ton('triangle', 620, 930, 0.22, 0.09, o); },
  // heiße Klinge: einzelne Knackser
  knacks(k) { const o = nah(k), v = schwank(1, 0.3); k._stoss(0.008, 2600 * v, schwank(0.13, 0.3), 'bandpass', 6, o); },
  // heißer Schlag trifft: dumpfer Stahl, dann Zischen
  schmelz(k) { const o = nah(k); k._stoss(0.12, 240, 0.6, 'lowpass', 0, o); k._ton('sine', 95, 38, 0.3, 0.3, o); k._metall([520, 830, 1290], 0.3, 0.08, o); k._stoss(0.8, 4800, 0.16, 'highpass', 0, { ...o, an: 0.03, bei: 0.04 }); },
  // Entlüften: Ventil auf, der Druck fährt aus
  druck(k) {
    const o = nah(k);
    k._stoss(0.02, 1900, 0.4, 'bandpass', 3, o); k._stoss(0.9, 5200, 0.3, 'highpass', 0, { ...o, an: 0.01, bis: 1800 }); k._ton('sine', 130, 55, 0.35, 0.2, o);
    k._stoss(0.5, 700, 0.3, 'lowpass', 0, { ...o, bis: 200 }); k._stoss(0.6, 2600, 0.12, 'highpass', 0, { ...o, puffer: k.knister, bei: 0.08 }); k._metall([310, 495, 790], 0.5, 0.045, { ...o, bei: 0.1 });
  },
  // Rennen: Druckflaschen und Karabiner klappern leise mit
  ausruestung(k) { const o = nah(k), v = schwank(1, 0.12); k._stoss(0.07, 900 * v, 0.025, 'bandpass', 0.8, o); if (Math.random() < 0.6) k._metall([2100 * v, 3350 * v], 0.06, 0.009, { ...o, bei: 0.03 }); },
  // neues Auftragsziel: zwei leise Töne
  ziel(k) { const o = { ziel: k.ui }; k._ton('triangle', 784, 786, 0.12, 0.06, o); k._ton('triangle', 1175, 1178, 0.25, 0.06, { ...o, bei: 0.09 }); },
  // Menü: Klick und (leiser) Überfahren
  klick(k) { const o = { ziel: k.ui }, v = schwank(1, 0.05); k._stoss(0.012, 3000 * v, 0.07, 'bandpass', 2, o); k._ton('triangle', 1400 * v, 1300 * v, 0.035, 0.05, o); },
  ueber(k) { if (k._frei('ueber', 0.04)) k._ton('sine', schwank(2200, 0.04), 2150, 0.025, 0.018, { ziel: k.ui }); },
};
