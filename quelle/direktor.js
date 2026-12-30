// The enemy director (Justin, priorities, section 5): watches the fight and decides WHEN the next group comes and WHERE from.
// Pure rules, reproducible with a seeded r. What it never does:
//   – it never adds enemies, life or damage because you play well: the plan of a round is fixed before it starts.
//     Trouble only makes it kinder (longer breaks, a heart, at worst it sends one group home).
//   – it never lets anyone appear behind you or close to you (ortVorn).
// Arc of a round: erkundung → vorbereitung → angriff → eskalation → hoehepunkt → erholung.
import { blickZu, norm } from './aegiskern.js';

export const KOSTEN = { trooper: 1, hound: 1, bulwark: 2.5, engineer: 1.5, turm: 0, drifter: 1.5, marksman: 2, breacher: 3, commander: 3, warden: 3, crawler: 0.7, splitter: 0.5, splinter: 3, screamer: 2, goliath: 12 };
export const kosten = (L) => L.reduce((s, a) => s + (KOSTEN[a] ?? 1), 0);
export const PHASEN = ['erkundung', 'vorbereitung', 'angriff', 'eskalation', 'hoehepunkt', 'erholung'];
export const DIREKTOR = {
  erkunden: 14, erkundenWeg: 25,      // quiet: until you walked this far (m) or this long (s)
  vorbereiten: 4,
  abstand: 5, abstandEng: 9,          // seconds between two groups; when it is tight
  hoechst: 11,                         // cost on the field at once with plenty of room
  eng: 0.65,                          // tension above this: nobody new while anyone is left
  rest: { angriff: 1.6, eskalation: 1, hoehepunkt: 0 },   // so much may be left when the next phase starts
  atem: 3,                            // between two phases
  nachUlti: 4,                        // the ultimate clears the street – and it stays clear for a moment
  lang: 80,                          // a fight longer than this, and tense: one group goes home
  erholen: [12, 28], voll: 0.85,      // recovery: at least, at most; or until so much life is back
  not: 0.35,                          // below this share of life: a heart, once per phase
  winkel: 1.3, minWeit: 20, maxWeit: 46,
};

// Where may a group appear? In front of you (75° to each side), 20 m away or more; out of sight first (they walk in),
// else in the open in front of you (a landing ship brings them). sicht(p) → can you see that place. Null: nowhere fair, wait.
export function ortVorn(plaetze, sp, sicht = null, D = DIREKTOR) {
  let best = null, bw = -Infinity;
  for (const p of plaetze) {
    const d = Math.hypot(p.x - sp.x, p.z - sp.z), w = Math.abs(norm(blickZu(sp.x, sp.z, p.x, p.z) - sp.gier));
    if (d < D.minWeit || d > D.maxWeit || w > D.winkel) continue;
    const verdeckt = sicht ? !sicht(p) : false, q = (verdeckt ? 6 : 0) - Math.abs(d - 28) * 0.12 - w * 1.5;
    if (q > bw) { bw = q; best = { x: p.x, z: p.z, verdeckt }; }
  }
  return best;
}

export class Direktor {
  // plan: { angriff: [[art, …], …], eskalation: [[…]], hoehepunkt: [[…]] }
  constructor(plan, r, opt = {}) {
    this.r = r; this.D = { ...DIREKTOR, ...opt }; this.plan = plan;
    this.druck = 0; this.schmerz = 0; this.ultiUhr = 0; this.kampf = 0; this.erlassen = 0; this.gesendet = []; this.weg = 0; this.ab(opt.phase || 'erkundung');
  }
  ab(phase) { this.phase = phase; this.uhr = 0; this.seit = 0; this.geholfen = false; this.offen = (this.plan[phase] || []).map((L) => L.slice()); this.pause = phase === 'angriff' ? 0 : this.D.atem; }
  // L: { leben 0..1, schaden (taken this tick, 0..1 of full life), aktiv: [art, …] (on the field and still on a ship), platz (free places nearby), ulti: bool, weg (metres walked this tick) }
  // → events: { typ: 'phase', phase }, { typ: 'gruppe', arten }, { typ: 'hilfe' }, { typ: 'erlass', arten }, { typ: 'fertig' }
  schritt(dt, L) {
    const D = this.D, e = [], n = kosten(L.aktiv), alt = this.phase;
    this.uhr += dt; this.seit += dt; this.pause -= dt; this.weg += L.weg || 0;
    this.schmerz = Math.max(0, this.schmerz - dt * 0.06) + (L.schaden || 0);
    const eng = L.platz === undefined ? 1 : 0.55 + 0.45 * Math.min(1, L.platz / 14), grenze = D.hoechst * eng;   // little room: fewer at once
    const ziel = Math.min(1, (1 - L.leben) * 0.5 + Math.min(1, this.schmerz * 1.6) * 0.35 + Math.min(1, n / grenze) * 0.3);
    this.druck += (ziel - this.druck) * Math.min(1, dt * 0.8);
    this.ultiUhr = L.ulti ? D.nachUlti : this.ultiUhr - dt;
    const kaempft = alt === 'angriff' || alt === 'eskalation' || alt === 'hoehepunkt';
    if (kaempft) {
      this.kampf += dt;
      if (L.leben < D.not && L.leben > 0 && !this.geholfen) { this.geholfen = true; e.push({ typ: 'hilfe' }); }
      const not = this.druck > D.eng || L.leben < D.not;
      if (this.kampf > D.lang && not && !this.erlassen && this.offen.length > (alt === 'hoehepunkt' ? 1 : 0)) { this.erlassen++; e.push({ typ: 'erlass', arten: this.offen.pop() }); }
      const g = this.offen[0];
      if (g) {
        const zeit = this.seit > (not ? D.abstandEng : D.abstand) || (n === 0 && this.seit > 2.5), passt = n === 0 || (!not && n + kosten(g) <= grenze);
        if (this.pause <= 0 && zeit && passt && this.ultiUhr <= 0) { this.offen.shift(); this.seit = 0; this.gesendet.push(...g); e.push({ typ: 'gruppe', arten: g, phase: alt }); }
      } else if (this.seit > 1 && n <= D.rest[alt]) this.ab(PHASEN[PHASEN.indexOf(alt) + 1]);
    }
    else if (alt === 'erkundung') { if (this.weg > D.erkundenWeg || this.uhr > D.erkunden) this.ab('vorbereitung'); }
    else if (alt === 'vorbereitung') { if (this.uhr > D.vorbereiten) this.ab('angriff'); }
    else if (alt === 'erholung' && !this.aus && this.uhr > D.erholen[0] && (L.leben >= D.voll || this.uhr > D.erholen[1])) { this.aus = true; e.push({ typ: 'fertig' }); }
    if (this.phase !== alt) e.push({ typ: 'phase', phase: this.phase });
    return e;
  }
  // a group the mode could not place fairly right now: back to the front of the queue
  zurueck(arten) { this.offen.unshift(arten); this.gesendet.splice(-arten.length); this.seit = this.D.abstand - 1; }
}
