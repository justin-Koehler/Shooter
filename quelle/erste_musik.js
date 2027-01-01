// The music and the handling sounds of the first 20 minutes (doku/vorgaben/erste-20-minuten.md section 21,
// mission-1-first-response.md section 16). It only names the scene; the sound is Musikdirektor's (SZENEN there).
// A part of offenspiel.js TEILE.
import { FIRST } from './erste_first.js';
import { SEKUNDEN } from './erste_sekunden.js';
import { klang } from './erste_klang.js';

const nr = (m, was) => m.schritte.findIndex(was);
const mit = (was) => (s) => s.ereignis?.some((e) => e.was === was);
const LOS = nr(FIRST, (s) => s.unterwegs), FREI = nr(FIRST, (s) => s.cp === 'CP03');           // the run to Fulton Avenue … the driver is free
const LAST = nr(FIRST, (s) => s.szene === 'last'), TRAGE = nr(FIRST, (s) => s.szene === 'trage');   // two knocks, then Daniel
const FIZZ = nr(FIRST, mit('ruhe')), MORGEN = nr(FIRST, mit('morgen')), STUMM = nr(FIRST, mit('sekunden'));   // the calm, the city wakes, the sound goes
const SPIND = nr(FIRST, mit('wache'));
const KAMPF = nr(SEKUNDEN, (s) => s.typ === 'kampf'), KIND = nr(SEKUNDEN, (s) => s.cp === 'CP10');   // the first fight … the end of the train
const RUHIG = 14;   // s of the closing scene that still belong to the child
const GRIFFE = { 'Drink your coffee': 'tasse', 'Look at the can': 'dose', 'Look at the crew photo': 'papier', 'Check the run map': 'papier' };

// q: { intro, film (s into the closing scene or null), riss, mission (id or null), schritt, gegriffen (the weight) } → scene name or null
export function szene({ intro, film, riss, mission, schritt, gegriffen }) {
  if (intro) return 'wache';
  if (film != null) return film < RUHIG ? 'trost' : 'fragil';
  if (riss) return 'stille';
  if (mission === 'first') {
    if (schritt < LOS) return 'wache';
    if (schritt === LOS) return 'weg';
    if (schritt < TRAGE) return schritt === LAST && gegriffen ? 'klopf' : 'unfall';
    if (schritt < MORGEN) return 'daniel';
    // the music leaves layer by layer: 2 while the city wakes, 1 at 8:41, nothing when Jonas hears nothing
    return schritt >= STUMM ? 'daniel0' : schritt < STUMM - 1 ? 'daniel2' : 'daniel1';
  }
  if (mission === 'sekunden') return schritt < KAMPF ? 'fragil' : schritt >= KIND ? 'trost' : null;
  return null;
}
export const STELLEN = { LOS, FREI, LAST, TRAGE, MORGEN, STUMM, KAMPF, KIND };

// the handling sounds: the locker and the can at the end when their step is done, the crane when the boy appears
export function geraeusche(vorher, jetzt) {
  if (vorher == null || jetzt !== vorher + 1) return [];   // loading a save jumps: no sound
  return [vorher === SPIND && 'spind', vorher === FIZZ && 'dose', jetzt === MORGEN && 'kranich'].filter(Boolean);
}

export const MUSIKTEIL = {
  ereignisse: {},
  takt(S) {
    const d = S.d, L = d.lauf, drin = L.art === 'kampagne' && !L.tot, mission = drin ? S.w.s.aktiv : null, film = S.film ? S.film.szene.t : null;
    const schritt = L.kampagne?.schrittNr ?? 0;
    d.musik.szene = szene({ intro: S.intro.an, film, riss: !!S.riss, mission, schritt, gegriffen: !!L.kampagne?.s?.last?.gegriffen });
    if (S.musikFilm && film == null && mission === 'sekunden') d.musik.titel?.();   // the title card comes up
    S.musikFilm = film != null;
    if (mission !== 'first') { S.klangSchritt = null; return; }
    for (const name of geraeusche(S.klangSchritt, schritt)) klang(d.klang, name);
    S.klangSchritt = schritt;
    for (const h of S.griffe.liste) if (h.gruppe === 'wache' && h.fertig && !h.geklungen) { h.geklungen = true; klang(d.klang, GRIFFE[h.knopf]); }
  },
};
