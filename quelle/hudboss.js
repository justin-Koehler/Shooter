// Drawings and rules for the boss display and the title card (Justin's HUD design, sections 7 and 8).
const HELL = '#e6e8ea', GRAU = '#98a2ba', DUNKEL = '#222c46', TINTE = '#101627';
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
export const BOSSBILD = {
  goliath: {
    gross: '<img src="zeichen/goliath-auftritt.webp" alt="">',   // the game's own model, rendered (werkzeuge/gegnerbilder.mjs) and cut out as a comic sticker
    // shoulders, small head with the visor, round reactor: the same marks as on the model
    zeichen: `<svg viewBox="0 0 100 100" aria-hidden="true">${p('M2 34L10 22 32 18 36 6 50 2 64 6 68 18 90 22 98 34 95 60 80 64 72 92 50 99 28 92 20 64 5 60Z', TINTE)}${p('M7 35L13 27 31 23 34 38 30 56 9 55Z', HELL)}${p('M93 35L87 27 69 23 66 38 70 56 91 55Z', GRAU)}${p('M9 47H31L30 56 9 55ZM91 47H69L70 56 91 55Z', '#ff7628')}${p('M40 10L50 7 60 10 63 27H37Z', HELL)}${p('M50 7L60 10 63 27H50Z', GRAU)}${p('M36 15H64V22H36Z', TINTE)}<path class="auge" d="M40 16.5H60V20.5H40Z"/>${p('M35 34H65L70 60 64 86 50 93 36 86 30 60Z', HELL)}${p('M50 34H65L70 60 64 86 50 93Z', GRAU)}<circle cx="50" cy="57" r="14" fill="${TINTE}"/><circle cx="50" cy="57" r="10.5" fill="none" stroke="#ff7628" stroke-width="3"/><circle class="auge" cx="50" cy="57" r="5"/>${p('M42 78H58V81H42ZM44 84H56V87H44Z', TINTE)}</svg>`,
  },
  sonst: {
    zeichen: `<svg viewBox="0 0 100 100" aria-hidden="true">${p('M50 4L90 24 94 66 66 96H34L6 66 10 24Z', TINTE)}${p('M50 11L84 28 87 63 63 89H37L13 63 16 28Z', GRAU)}${p('M50 11L84 28 87 63 63 89H50Z', HELL)}${p('M22 40L46 50V60L25 55ZM78 40L54 50V60L75 55Z', TINTE)}<path class="auge" d="M27 45L42 51.5V56L29 52ZM73 45L58 51.5V56L71 52Z"/>${p('M38 72H62V77H38Z', TINTE)}</svg>`,
  },
};
BOSSBILD.sonst.gross = BOSSBILD.sonst.zeichen;
export const bossbild = (b) => BOSSBILD[b.g && b.g.art] || BOSSBILD[String(b.name || '').toLowerCase()] || BOSSBILD.sonst;

// armour modules that can still be shot off: signs for the bar
const m = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
export const MODUL = { schild: m('M3 4L12 1 21 4 20 15 12 23 4 15Z'), antrieb: m('M5 1H15L13 9 19 12 17 18 22 23H4L6 13 3 9Z'), kuehlung: m('M2 3H22V7H2ZM4 10H20V14H4ZM6 17H18V22H6Z') };

// life of the boss → one plate per phase. grenzen: falling shares of life where a phase ends, e.g. [0.7, 0.32]
// returns [{ breite, voll, nach }] from the first phase to the last; nach = with the damage just dealt
export function platten(leben, zuletzt, grenzen = []) {
  const g = [1, ...grenzen, 0], f = (w, lo, hi) => Math.max(0, Math.min(1, (w - lo) / (hi - lo)));
  return g.slice(1).map((lo, i) => ({ breite: g[i] - lo, voll: f(leben, lo, g[i]), nach: f(leben + zuletzt, lo, g[i]) }));
}
