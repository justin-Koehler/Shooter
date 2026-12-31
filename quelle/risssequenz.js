// The seven seconds: what happens when the sky opens (doku/vorgaben/erste-20-minuten.md, section 07). The timeline is
// here, what one sees of it in risssequenzbild.js.
// A part of the story (offenspiel.js TEILE): ereignisse by name (S: the Offenspiel; still: restoring after a checkpoint),
// and takt(S, dt) every step of the open world.
import { Rissbild, ladeZug } from './risssequenzbild.js';

export const DAUER = 7;

// second 6, all at once (werkzeuge/figuren_liste.mjs records them): [who, line, seconds after the first, loudness]. The first is the clear one.
export const STIMMEN = [
  ['mia', 'Can you hear me?', 0.15, 1],
  ['frau', 'Has anyone seen my daughter?', 0, 0.45],
  ['gast', 'The lights. All the lights went out.', 0.05, 0.4],
  ['junge', 'Mom, wake up.', 0.45, 0.35],
  ['ruiz', 'Keller, do not let go.', 0.7, 0.35],
];

// how fast the world runs at second t (1: as always). The player is not part of the world: he keeps looking around.
export function weltTempo(t) { return t < 0 || t >= DAUER ? 1 : Math.max(0.001, 1 - t / 1.2); }

// the seconds (1..7; second n starts at n-1) that begin after t0, up to t1
export function neueSekunden(t0, t1) { const L = []; for (let n = Math.floor(t0) + 2; n <= Math.min(DAUER, Math.floor(t1) + 1); n++) L.push(n); return L; }

function ende(S, A, bruch) {
  A.bild.ende(bruch); S.rissSpur ||= bruch; S.weltFaktor = 1; S.d.spieler.gesperrt = false; S.riss = null;
}

export const RISSSEQUENZ = {
  ereignisse: {
    sekunden(S, e, still) {
      S.himmel = 'eskalation'; if (still) return;
      const d = S.d; d.lauf.waffen = 'keine';
      if (S.riss) ende(S, S.riss, false);
      S.riss = { t: -1e-6, w: S.w, schritt: d.lauf.kampagne?.s, bild: new Rissbild(S) };
      d.spieler.gesperrt = true; d.eingabe.feuer = false; d.anzeige.taste(null);
    },
  },
  takt(S, dt) {
    if (S.w.s.aktiv === 'first') ladeZug();   // the train is there when it is needed
    if (S.zug && !S.zug.aus) { S.rissZug?.(); S.rissZug = null; }   // the fight on the train needs the line
    const A = S.riss; if (!A) { if (S.rissSpur && !['first', 'sekunden'].includes(S.w.s.aktiv)) { S.bild.raeume('riss'); S.rissSpur = false; } return; }
    const d = S.d, K = d.lauf.kampagne;
    if (A.w !== S.w || d.lauf.art !== 'kampagne' || d.lauf.tot) { ende(S, A, false); return; }   // left, fell or started anew
    const t0 = A.t; A.t = Math.max(0, t0) + dt;
    const weiter = A.schritt && K?.s !== A.schritt;   // skipped with the radio "next" key
    if (weiter || A.t >= DAUER) { ende(S, A, true); return; }
    if (A.schritt?.gesagt) A.schritt.uhr = Math.max(A.schritt.uhr, DAUER - A.t);   // the mission waits for the seven seconds
    for (const n of neueSekunden(t0, A.t)) A.bild.sekunde(n);
    S.weltFaktor = weltTempo(A.t); A.bild.schritt(dt, A.t);
  },
};
