// What the music consists of (files: musik/*.mp3, composed and rendered by werkzeuge/musik.py). Only data, no sound.
// A piece is a set of stems: same tempo, bars and chords, started together, so any of them can come and go on a bar.
export const STAND = 5;            // raise it when the files change (browsers keep them for days)
export const RAND = 0.1;           // seconds of the neighbouring pass on both sides of a loop: the loop points never touch the mp3 edges
export const RATE = 32000;         // Hz the loops are decoded at: mp3 at 128 kbit/s carries nothing above 16 kHz, and it saves a quarter of the memory
export const THEMA = 'thema';      // "The City That Broke", the main theme (2:20): the first visit to the menu
export const MENUE = { datei: 'thema_menue', laenge: 256 * 13781 / 44100 };   // then its quiet version goes round (32 bars at 96 BPM)

// the story of the first 20 minutes (erste_musik.js): a quiet piano over the broken street, and the theme's great entry for the title
export const FRAGIL = { datei: 'fragil', laenge: 128 * 13781 / 44100 };   // 16 bars at 96 BPM, looped
export const TITELSTUECK = 'titel';   // 15 s of the main theme from bar 34 on, played once

// First Response (werkzeuge/musik_first.py): loops of 16 bars at 96 BPM. DANIEL is three layers (piano, guitar, strings)
const SECHZEHN = 128 * 13781 / 44100;
export const WACHE = { datei: 'wache', laenge: SECHZEHN }, WEG = { datei: 'weg', laenge: SECHZEHN }, UNFALL = { datei: 'unfall', laenge: SECHZEHN };
export const DANIEL = { datei: 'daniel', lagen: ['daniel_1', 'daniel_2', 'daniel_3'], laenge: SECHZEHN };

export const EBENEN = ['flaeche', 'perkussion', 'bass', 'schlagzeug', 'gitarre', 'held', 'orchester', 'glut', 'boss', 'not'];   // not: hardly any health left

// "Run Back In" (Funke): 110 BPM, D minor, 16 bars. schritt = an eighth note in seconds, 8 to a bar
export const RUN = { name: 'run', schritt: 12027 / 44100, schritte: 128 };
export const TAKT = 8 * RUN.schritt;
export const LAENGE = RUN.schritte * RUN.schritt;
export const ABSCHNITT = 8 * TAKT;   // the chords repeat after eight bars: here a stem may change to its other take (<file>_b)

// which files play on which machine, and which layers each one carries. Never more tracks than the budget in
// doku/sound-und-musik.md (section 20) allows; the boss track replaces the last one where there is no room.
// zwei: files that exist in two takes. The two weakest settings have no White Heat track, only its hit; the weakest
// has no track for low health, there the band only gets muffled
export const SPUREN = {
  kartoffel: { max: 2, zwei: [], dateien: { grund: ['flaeche', 'perkussion', 'bass'], voll: ['schlagzeug', 'gitarre', 'held', 'orchester'] } },
  niedrig: { max: 3, zwei: [], dateien: { grund: ['flaeche', 'perkussion', 'bass'], schlagzeug: ['schlagzeug'], oben: ['gitarre', 'held', 'orchester'], boss: ['boss'], not: ['not'] } },
  mittel: { max: 5, zwei: ['schlagzeug'], dateien: { flaeche: ['flaeche'], rhythmus: ['perkussion', 'bass'], schlagzeug: ['schlagzeug'], gitarre: ['gitarre'], bruecke: ['held', 'orchester'], glut: ['glut'], boss: ['boss'], not: ['not'] } },
  hoch: { max: 7, zwei: ['bass', 'schlagzeug', 'gitarre', 'held', 'orchester'], dateien: Object.fromEntries(EBENEN.map((e) => [e, [e]])) },
};

// short hits in one file (run_akzente.mp3), one slot of 12 steps each. ende/glut/kampf exist for each of the four chords
export const AKZENTE = ['ende0', 'ende1', 'ende2', 'ende3', 'glut0', 'glut1', 'glut2', 'glut3', 'bereit', 'rang', 'kampf0', 'kampf1', 'kampf2', 'kampf3', 'not', 'heil'];
export const FACH = 12 * RUN.schritt;
// the chord (0 Dm, 1 Bb, 2 F, 3 C) at a step of the piece; the last half bar of every eight is Dm again
export function akkord(schritt) { const s = ((schritt % 64) + 64) % 64; return s >= 60 ? 0 : Math.floor(s / 8) % 4; }
