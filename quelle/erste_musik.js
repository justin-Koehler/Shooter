// The music of the first 20 minutes (doku/vorgaben/erste-20-minuten.md, section 21). It only names the scene; the sound is
// Musikdirektor's (SZENEN there). A part of offenspiel.js TEILE.
import { FIRST } from './erste_first.js';
import { SEKUNDEN } from './erste_sekunden.js';

const nr = (m, was) => m.schritte.findIndex(was);
const LOS = nr(FIRST, (s) => s.unterwegs), FREI = nr(FIRST, (s) => s.cp === 'CP03');           // the run to Fulton Avenue … the driver is free
const KAMPF = nr(SEKUNDEN, (s) => s.typ === 'kampf'), KIND = nr(SEKUNDEN, (s) => s.cp === 'CP10');   // the first fight … the end of the train
const RUHIG = 14;   // s of the closing scene that still belong to the child

// q: { intro, film (s into the closing scene or null), riss, mission (id or null), schritt } → scene name or null
export function szene({ intro, film, riss, mission, schritt }) {
  if (intro) return 'ruhe';
  if (film != null) return film < RUHIG ? 'trost' : 'fragil';
  if (riss) return 'stille';
  if (mission === 'first') return schritt >= LOS && schritt < FREI ? 'einsatz' : 'ruhe';
  if (mission === 'sekunden') return schritt < KAMPF ? 'fragil' : schritt >= KIND ? 'trost' : null;
  return null;
}
export const STELLEN = { LOS, FREI, KAMPF, KIND };

export const MUSIKTEIL = {
  ereignisse: {},
  takt(S) {
    const d = S.d, L = d.lauf, drin = L.art === 'kampagne' && !L.tot, mission = drin ? S.w.s.aktiv : null, film = S.film ? S.film.szene.t : null;
    d.musik.szene = szene({ intro: S.intro.an, film, riss: !!S.riss, mission, schritt: L.kampagne?.schrittNr ?? 0 });
    if (S.musikFilm && film == null && mission === 'sekunden') d.musik.titel?.();   // the title card comes up
    S.musikFilm = film != null;
  },
};
