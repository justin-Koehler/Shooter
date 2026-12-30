// Difficulty (Justin, 30 Dec, doku/schwierigkeit.md; since 20:04 three levels: STORY, HERO, GODSLAYER), pure rules, no picture. A level is a set of numbers ("satz") that the fight reads
// from schlacht.schwer and held.schwer. Rule above all others: a harder level makes the enemies smarter, never tougher. No level touches their life.
//   geist: 0 STORY, 3 HERO, 4 GODSLAYER (1 and 2 only on the DIRECTOR's way between two levels), how clever they fight (aegis.js, elite.js, absprache.js, goliath.js read it with klug(S, n))
//   warn / pause: factor on announcements / on the time between two attacks · schuetzen: how many may aim at once · hunde: Hounds leaping at once
//   reaktion: seconds between seeing you and the first attack · streu: spread · anzahl: how many come · boss: factor on a boss's recovery (more = calmer)
//   heilung: hearts dropped · regenAb, regen: rest before you recover, life per second · leben: revivals per mission (Infinity: number + 1 is up to that mode)
//   ausweichen: dodge window · parkour: ledge and coyote help (1 = normal) · hilfe: aim assist angle factor on a computer (0 = none)
const HERO = { geist: 3, schaden: 1, warn: 1, pause: 1, schuetzen: 3, hunde: 2, reaktion: 0, streu: 1, anzahl: 1, boss: 1, heilung: 1, regenAb: 5, regen: 14, leben: Infinity, ausweichen: 1, parkour: 1, hilfe: 0, rast: false, elite: false, abkling: 1, ulti: 1, munition: false, permadeath: false, freund: false };
export const STUFEN = {
  story: { ...HERO, geist: 0, schaden: 0.5, warn: 1.4, pause: 1.5, schuetzen: 2, hunde: 1, reaktion: 0.9, streu: 1.5, anzahl: 0.85, boss: 1.6, heilung: 1.4, regenAb: 2.5, regen: 22, ausweichen: 1.25, parkour: 1.3, hilfe: 0.7, rast: true },
  hero: HERO,
  godslayer: { ...HERO, geist: 4, schaden: 1.5, pause: 0.55, schuetzen: 4, hunde: 3, streu: 0.75, anzahl: 1.2, boss: 0.75, heilung: 0.4, regenAb: 8, regen: 8, leben: 3, elite: true },
};
export const REIHE = ['story', 'hero', 'godslayer'], STANDARD = 'hero';
export const NORMAL = STUFEN.hero;
// Words on the cards (Justin's own lines)
export const TEXTE = {
  story: { name: 'STORY', art: 'Easy', spruch: 'Every hero has a beginning.', fuer: 'For players who want to follow the story and explore', farbe: '#4fc26b', punkte: ['Half the damage, health returns by itself', 'Slow enemies, long boss breaks', 'Aim assist, easier climbing, more checkpoints'] },
  hero: { name: 'HERO', art: 'Normal', spruch: 'Become what the city needs.', fuer: 'The intended experience', farbe: '#f2b632', punkte: ['Standard damage', 'Enemies flank, reposition and combine abilities', 'Balanced resources, regular boss phases'] },
  godslayer: { name: 'GODSLAYER', art: 'Extreme', spruch: 'Even gods can fall.', fuer: 'For those who fear nothing', farbe: '#e0342f', punkte: ['Half again as much damage, more enemies', 'Coordinated squads, elites with special traits', 'Bosses chain attacks. Three revivals per mission'] },
};
export const klug = (S, n) => (S.schwer || NORMAL).geist >= n;
export const gueltig = (id) => (STUFEN[id] || id === 'custom' || id === 'director' ? id : id === 'recruit' ? 'story' : STANDARD);   // old settings: RECRUIT becomes STORY, LEGEND and "Hard" become HERO, never harder than chosen

// --- CUSTOM: every slider with its range. geist and parkour in steps, the switches true/false
export const REGLER = [
  { id: 'schaden', name: 'Enemy damage', von: 0.25, bis: 2, takt: 0.25, art: '%' }, { id: 'anzahl', name: 'Enemy count', von: 0.5, bis: 1.5, takt: 0.25, art: '%' },
  { id: 'klug', name: 'Enemy intelligence', von: 0, bis: 2, takt: 1, worte: ['Story', 'Hero', 'Godslayer'] }, { id: 'bosstempo', name: 'Boss speed', von: 0.5, bis: 1.5, takt: 0.25, art: '%' },
  { id: 'heilung', name: 'Healing', von: 0, bis: 2, takt: 0.25, art: '%' }, { id: 'abkling', name: 'Cooldowns', von: 0.25, bis: 2, takt: 0.25, art: '%' }, { id: 'ulti', name: 'Ultimate charge', von: 0.5, bis: 3, takt: 0.25, art: '%' },
  { id: 'parkour', name: 'Parkour', von: 0, bis: 2, takt: 1, worte: ['Easy', 'Normal', 'Hard'] }, { id: 'hilfe', name: 'Aim assist', von: 0, bis: 2, takt: 1, worte: ['Off', 'Light', 'Strong'] },
  { id: 'munition', name: 'Unlimited ammo' }, { id: 'permadeath', name: 'Permadeath' }, { id: 'freund', name: 'Friendly fire', nur: 'Co-op' },
];
export const EIGEN = { schaden: 1, anzahl: 1, klug: 1, bosstempo: 1, heilung: 1, abkling: 1, ulti: 1, parkour: 1, hilfe: 0, munition: false, permadeath: false, freund: false };
export function liesEigen(text) {
  let o = null; try { o = JSON.parse(text || 'null'); } catch (e) { /* broken storage: standard values */ }
  const aus = { ...EIGEN }; if (!o || typeof o !== 'object') return aus;
  if (o.klug === undefined && Number.isFinite(o.geist)) o.klug = Math.floor(o.geist / 2);   // saved with five levels
  for (const R of REGLER) { const w = o[R.id]; if (R.bis === undefined) aus[R.id] = w === true; else if (Number.isFinite(w)) aus[R.id] = Math.min(R.bis, Math.max(R.von, Math.round(w / R.takt) * R.takt)); }
  return aus;
}
export function ausEigen(e) {
  const g = STUFEN[REIHE[e.klug]];
  // intelligence brings its own timing with it; damage, healing and the rest are only what the player has set
  return { ...HERO, geist: g.geist, warn: g.warn, pause: g.pause, schuetzen: g.schuetzen, hunde: g.hunde, reaktion: g.reaktion, streu: g.streu, elite: g.elite,
    schaden: e.schaden, anzahl: e.anzahl, boss: 1 / e.bosstempo, heilung: e.heilung, regen: 14 * e.heilung, abkling: e.abkling, ulti: e.ulti,
    parkour: [1.3, 1, 0.8][e.parkour], hilfe: [0, 0.6, 1.2][e.hilfe], munition: e.munition, permadeath: e.permadeath, leben: e.permadeath ? 0 : Infinity, freund: e.freund };
}

// --- DIRECTOR (voluntary): watches how you cope and moves between the levels, but only while no enemy is on the field
const ZAHLEN = ['schaden', 'warn', 'pause', 'reaktion', 'streu', 'anzahl', 'boss', 'heilung', 'regenAb', 'regen', 'ausweichen', 'parkour', 'hilfe'];
export function mische(t) {   // t 0…4 (0 STORY, 2 HERO, 4 GODSLAYER): the numbers glide, cleverness and limits step
  t = Math.min(4, Math.max(0, t)); const i = t < 2 ? 0 : 1, f = t / 2 - i, A = STUFEN[REIHE[i]], B = STUFEN[REIHE[i + 1]], n = f < 0.5 ? A : B, aus = { ...n, leben: Infinity };
  for (const k of ZAHLEN) aus[k] = A[k] + (B[k] - A[k]) * f;
  aus.geist = Math.round(A.geist + (B.geist - A.geist) * f);
  return aus;
}
export const DIREKTOR = { start: 2, takt: 0.5, ruhe: 2.5, tod: 1.1, gut: 0.35, schlecht: 0.45, von: 0.4, bis: 3.6 };
export class Schwierigkeitsdirektor {
  constructor(t = DIREKTOR.start) { this.t = Number.isFinite(t) ? Math.min(DIREKTOR.bis, Math.max(DIREKTOR.von, t)) : DIREKTOR.start; this.satz = mische(this.t); this._leer(); }
  _leer() { this.kampf = 0; this.verlust = 0; this.tief = 1; this.tode = 0; this.frei = 0; }
  // leben 0…1 now, feinde on the field, tot: just fell. Returns a new set when an encounter is over, else null
  schritt(dt, { leben, feinde, tot }) {
    const vor = this.leben ?? leben; this.leben = leben;
    if (tot && !this.lag) this.tode++; this.lag = tot;
    if (feinde > 0) { this.kampf += dt; this.verlust += Math.max(0, vor - leben); this.tief = Math.min(this.tief, leben); this.frei = 0; return null; }
    if (this.kampf < 4 && !this.tode) return null;
    if (tot || (this.frei += dt) < DIREKTOR.ruhe) return null;
    // lost per minute of fighting: under a fifth of the life is easy, more than all of it is too much
    const jeMin = this.verlust / Math.max(0.5, this.kampf / 60); let d = 0;
    if (this.tode) d = -DIREKTOR.tod * Math.min(2, this.tode); else if (this.tief < 0.2 || jeMin > 1.2) d = -DIREKTOR.schlecht; else if (jeMin < 0.25 && this.tief > 0.6) d = DIREKTOR.gut;
    this._leer(); if (!d) return null;
    this.t = Math.min(DIREKTOR.bis, Math.max(DIREKTOR.von, this.t + d)); return this.satz = mische(this.t);
  }
}

export function bestimme(id, eigene, direktor) { return id === 'custom' ? ausEigen(eigene || EIGEN) : id === 'director' ? (direktor ? direktor.satz : NORMAL) : STUFEN[id] || NORMAL; }
// how many of a list come: rounded, at least one, bosses always
export const mehr = (n, f) => (n > 0 ? Math.max(1, Math.round(n * f)) : 0);

// --- GODSLAYER: elites with a trait of their own. Behaviour, not life points. The colour is the ring at their feet
export const MERKMALE = {
  swift: { farbe: 0x39e0e0, name: 'SWIFT', text: 'moves faster' }, unshaken: { farbe: 0xf2f2f2, name: 'UNSHAKEN', text: 'never staggers, never panics' },
  relentless: { farbe: 0xff7a1f, name: 'RELENTLESS', text: 'hardly pauses between attacks' }, vengeful: { farbe: 0xff3b3b, name: 'VENGEFUL', text: 'its fall sets the others off' },
};
export const ELITEN = new Set(['bulwark', 'breacher', 'commander', 'warden', 'marksman']);
const M_REIHE = Object.keys(MERKMALE);
export function merkmal(S, g) {
  if (!(S.schwer || NORMAL).elite || !ELITEN.has(g.art) || g.boss) return;
  const m = g.merkmal = M_REIHE[(S.merkNr = (S.merkNr ?? 0) + 1) % M_REIHE.length];
  if (m === 'swift') g.tempoF = (g.tempoF || 1) * 1.25; else if (m === 'unshaken') { g.wankte = true; g.nacktAngst = true; }
}
// combined attacks (HERO up): a Hound's leap, a charge or a laser pins you, and somebody uses it
export function kombi(S, g) {
  if (!klug(S, 3) || S.zeit - (S.kombiZeit ?? -9) < 2.5) return; S.kombiZeit = S.zeit;
  let n = klug(S, 4) ? 2 : 1;
  for (const o of S.gegner) if (n && o !== g && o.leben > 0 && o.sieht && (o.art === 'trooper' || (o.art === 'hound' && g.art !== 'hound')) && !o.warn && !o.linie && o.feuerUhr > 0.3) { o.feuerUhr = 0.3; o.kombi = true; n--; }
}

// --- rewards for a finished campaign or mission run on a level (`stufe`); a harder level brings those of the softer ones too
export const LOHN = {
  story: { stufe: 'story', id: 'cover', name: 'Comic covers', text: 'The cover of every story you finished' }, recruit: { stufe: 'story', id: 'spray', name: 'Hero sprays', text: 'A set of sprays for the collection' },
  hero: { stufe: 'hero', id: 'lack', name: 'City’s Finest', text: 'Exclusive weapon finish' }, legend: { stufe: 'godslayer', id: 'narben', name: 'Battle-worn', text: 'Damaged field uniforms' },
  godslayer: { stufe: 'godslayer', id: 'gold', name: 'Golden Dimension', text: 'Golden dimension skins' }, fracture10: { id: 'kollaps', name: 'Reality Collapse', text: 'Animated skins, FRACTURE instability 10' },
};
export function liesLohn(text) { try { const o = JSON.parse(text || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
// what: id of the mission or campaign. Returns { stand, neu: [ids] }; CUSTOM and DIRECTOR earn the story cover only
export function belohne(stand, stufe, was) {
  const s = { ...stand }, neu = [], ids = stufe === 'fracture10' ? ['fracture10'] : !STUFEN[stufe] ? ['story'] : Object.keys(LOHN).filter((k) => LOHN[k].stufe && REIHE.indexOf(LOHN[k].stufe) <= REIHE.indexOf(stufe));   // CUSTOM, DIRECTOR: only the cover
  for (const id of ids) { const L = s[id] || []; if (!L.includes(was)) { if (!L.length || id === 'story') neu.push(id); s[id] = [...L, was]; } }
  return { stand: s, neu };
}
