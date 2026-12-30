// What the music consists of (files: musik/*.mp3, composed and rendered by werkzeuge/musik.py). Only data, no sound.
// A piece is a set of stems: same tempo, bars and chords, started together, so any of them can come and go on a bar.
export const STAND = 1;            // raise it when the files change (browsers keep them for days)
export const RAND = 0.1;           // seconds of the neighbouring pass on both sides of a loop: the loop points never touch the mp3 edges
export const THEMA = 'thema';      // "The City That Broke", the main theme (menu)

export const EBENEN = ['flaeche', 'perkussion', 'bass', 'schlagzeug', 'synth', 'held', 'orchester', 'boss'];

// "Run Back In" (Funke): 110 BPM, D minor, 16 bars. schritt = an eighth note in seconds, 8 to a bar
export const RUN = { name: 'run', schritt: 12027 / 44100, schritte: 128 };
export const TAKT = 8 * RUN.schritt;
export const LAENGE = RUN.schritte * RUN.schritt;

// which files play on which machine, and which layers each one carries. Never more tracks than the budget in
// doku/sound-und-musik.md (section 20) allows; the boss track replaces the last one where there is no room.
export const SPUREN = {
  kartoffel: { max: 2, dateien: { grund: ['flaeche', 'perkussion', 'bass'], voll: ['schlagzeug', 'synth', 'held', 'orchester'] } },
  niedrig: { max: 3, dateien: { grund: ['flaeche', 'perkussion', 'bass'], schlagzeug: ['schlagzeug'], oben: ['synth', 'held', 'orchester'], boss: ['boss'] } },
  mittel: { max: 5, dateien: { flaeche: ['flaeche'], rhythmus: ['perkussion', 'bass'], schlagzeug: ['schlagzeug'], synth: ['synth'], bruecke: ['held', 'orchester'], boss: ['boss'] } },
  hoch: { max: 7, dateien: Object.fromEntries(EBENEN.map((e) => [e, [e]])) },
};

// short hits in one file (run_akzente.mp3), one slot of 12 steps each. ende/glut exist for each of the four chords
export const AKZENTE = ['ende0', 'ende1', 'ende2', 'ende3', 'glut0', 'glut1', 'glut2', 'glut3', 'bereit', 'rang'];
export const FACH = 12 * RUN.schritt;
// the chord (0 Dm, 1 Bb, 2 F, 3 C) at a step of the piece; the last half bar of every eight is Dm again
export function akkord(schritt) { const s = ((schritt % 64) + 64) % 64; return s >= 60 ? 0 : Math.floor(s / 8) % 4; }
