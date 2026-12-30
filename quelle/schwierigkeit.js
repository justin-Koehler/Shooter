// Difficulty (Justin, 30 Dec, doku/schwierigkeit.md), pure rules, no picture. A level is a set of numbers ("satz") that the fight reads
// from schlacht.schwer and held.schwer. Rule above all others: a harder level makes the enemies smarter, never tougher. No level touches their life.
//   geist: 0 STORY … 4 GODSLAYER, how clever they fight (aegis.js, elite.js, absprache.js, goliath.js read it with klug(S, n))
//   warn / pause: factor on announcements / on the time between two attacks · schuetzen: how many may aim at once · hunde: Hounds leaping at once
//   reaktion: seconds between seeing you and the first attack · streu: spread · anzahl: how many come · boss: factor on a boss's recovery (more = calmer)
//   heilung: hearts dropped · regenAb, regen: rest before you recover, life per second · leben: revivals per mission (Infinity: number + 1 is up to that mode)
//   ausweichen: dodge window · parkour: ledge and coyote help (1 = normal) · hilfe: aim assist angle factor on a computer (0 = none)
const HERO = { geist: 2, schaden: 1, warn: 1, pause: 1, schuetzen: 3, hunde: 2, reaktion: 0, streu: 1, anzahl: 1, boss: 1, heilung: 1, regenAb: 5, regen: 14, leben: Infinity, ausweichen: 1, parkour: 1, hilfe: 0, rast: false, elite: false, abkling: 1, ulti: 1, munition: false, permadeath: false, freund: false };
export const STUFEN = {
  story: { ...HERO, geist: 0, schaden: 0.5, warn: 1.4, pause: 1.5, schuetzen: 2, hunde: 1, reaktion: 0.9, streu: 1.5, anzahl: 0.85, boss: 1.6, heilung: 1.4, regenAb: 2.5, regen: 22, ausweichen: 1.25, parkour: 1.3, hilfe: 0.7, rast: true },
  recruit: { ...HERO, geist: 1, schaden: 0.75, warn: 1.25, pause: 1.2, schuetzen: 2, hunde: 1, reaktion: 0.45, streu: 1.2, boss: 1.2, heilung: 1.7, regenAb: 4, regen: 16, ausweichen: 1.4, parkour: 1.1 },
  hero: HERO,
  legend: { ...HERO, geist: 3, schaden: 1.25, pause: 0.85, streu: 0.85, boss: 0.9, heilung: 0.6, regenAb: 6.5, regen: 11 },
  godslayer: { ...HERO, geist: 4, schaden: 1.5, pause: 0.65, schuetzen: 4, hunde: 3, streu: 0.75, anzahl: 1.1, boss: 0.75, heilung: 0.4, regenAb: 8, regen: 8, leben: 3, elite: true },
};
export const REIHE = ['story', 'recruit', 'hero', 'legend', 'godslayer'], STANDARD = 'hero';
export const NORMAL = STUFEN.hero;
// Words on the cards (Justin's own lines)
export const TEXTE = {
  story: { name: 'STORY', art: 'Very easy', spruch: 'Every hero has a beginning.', fuer: 'For players who want to follow the story and explore', farbe: '#4fc26b', punkte: ['Half the damage, health returns by itself', 'Slow enemies, long boss breaks', 'Aim assist, easier climbing, more checkpoints'] },
  recruit: { name: 'RECRUIT', art: 'Easy', spruch: 'Learn what you’re capable of.', fuer: 'For newcomers', farbe: '#3f8fe8', punkte: ['A quarter less damage', 'Fewer attackers at once, longer warnings', 'More healing, a wider dodge window'] },
  hero: { name: 'HERO', art: 'Normal', spruch: 'Become what the city needs.', fuer: 'The intended experience', farbe: '#f2b632', punkte: ['Standard damage', 'Every enemy uses its full skill set', 'Balanced resources, regular boss phases'] },
  legend: { name: 'LEGEND', art: 'Hard', spruch: 'The city will remember you.', fuer: 'For experienced players', farbe: '#f0772b', punkte: ['A quarter more damage, less healing', 'They flank, reposition and combine abilities', 'Engineers save their elites first'] },
  godslayer: { name: 'GODSLAYER', art: 'Extreme', spruch: 'Even gods can fall.', fuer: 'For those who fear nothing', farbe: '#e0342f', punkte: ['Half again as much damage', 'Coordinated squads, elites with special traits', 'Bosses chain attacks. Three revivals per mission'] },
};
export const klug = (S, n) => (S.schwer || NORMAL).geist >= n;
export const gueltig = (id) => (STUFEN[id] || id === 'custom' || id === 'director' ? id : id === 'schwer' ? 'legend' : STANDARD);   // 'schwer': the old setting "Hard"

// --- CUSTOM: every slider with its range. geist and parkour in steps, the switches true/false
export const REGLER = [
  { id: 'schaden', name: 'Enemy damage', von: 0.25, bis: 2, takt: 0.25, art: '%' }, { id: 'anzahl', name: 'Enemy count', von: 0.5, bis: 1.5, takt: 0.25, art: '%' },
  { id: 'geist', name: 'Enemy intelligence', von: 0, bis: 4, takt: 1, worte: ['Story', 'Recruit', 'Hero', 'Legend', 'Godslayer'] }, { id: 'bosstempo', name: 'Boss speed', von: 0.5, bis: 1.5, takt: 0.25, art: '%' },
  { id: 'heilung', name: 'Healing', von: 0, bis: 2, takt: 0.25, art: '%' }, { id: 'abkling', name: 'Cooldowns', von: 0.25, bis: 2, takt: 0.25, art: '%' }, { id: 'ulti', name: 'Ultimate charge', von: 0.5, bis: 3, takt: 0.25, art: '%' },
  { id: 'parkour', name: 'Parkour', von: 0, bis: 2, takt: 1, worte: ['Easy', 'Normal', 'Hard'] }, { id: 'hilfe', name: 'Aim assist', von: 0, bis: 2, takt: 1, worte: ['Off', 'Light', 'Strong'] },
  { id: 'munition', name: 'Unlimited ammo' }, { id: 'permadeath', name: 'Permadeath' }, { id: 'freund', name: 'Friendly fire', nur: 'Co-op' },
];
export const EIGEN = { schaden: 1, anzahl: 1, geist: 2, bosstempo: 1, heilung: 1, abkling: 1, ulti: 1, parkour: 1, hilfe: 0, munition: false, permadeath: false, freund: false };
export function liesEigen(text) {
  let o = null; try { o = JSON.parse(text || 'null'); } catch (e) { /* broken storage: standard values */ }
  const aus = { ...EIGEN }; if (!o || typeof o !== 'object') return aus;
  for (const R of REGLER) { const w = o[R.id]; if (R.bis === undefined) aus[R.id] = w === true; else if (Number.isFinite(w)) aus[R.id] = Math.min(R.bis, Math.max(R.von, Math.round(w / R.takt) * R.takt)); }
  return aus;
}
export function ausEigen(e) {
  const g = STUFEN[REIHE[e.geist]];
  // intelligence brings its own timing with it; damage, healing and the rest are only what the player has set
  return { ...HERO, geist: e.geist, warn: g.warn, pause: g.pause, schuetzen: g.schuetzen, hunde: g.hunde, reaktion: g.reaktion, streu: g.streu, elite: g.elite,
    schaden: e.schaden, anzahl: e.anzahl, boss: 1 / e.bosstempo, heilung: e.heilung, regen: 14 * e.heilung, abkling: e.abkling, ulti: e.ulti,
    parkour: [1.3, 1, 0.8][e.parkour], hilfe: [0, 0.6, 1.2][e.hilfe], munition: e.munition, permadeath: e.permadeath, leben: e.permadeath ? 0 : Infinity, freund: e.freund };
}

// --- DIRECTOR (voluntary): watches how you cope and moves between the levels, but only while no enemy is on the field
const ZAHLEN = ['schaden', 'warn', 'pause', 'reaktion', 'streu', 'anzahl', 'boss', 'heilung', 'regenAb', 'regen', 'ausweichen', 'parkour', 'hilfe'];
export function mische(t) {   // t 0…4: the numbers glide, cleverness and limits step
  t = Math.min(4, Math.max(0, t)); const i = Math.min(3, Math.floor(t)), f = t - i, A = STUFEN[REIHE[i]], B = STUFEN[REIHE[i + 1]], n = STUFEN[REIHE[Math.round(t)]], aus = { ...n, leben: Infinity };
  for (const k of ZAHLEN) aus[k] = A[k] + (B[k] - A[k]) * f;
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
// combined attacks (LEGEND up): a Hound's leap, a charge or a laser pins you, and somebody uses it
export function kombi(S, g) {
  if (!klug(S, 3) || S.zeit - (S.kombiZeit ?? -9) < 2.5) return; S.kombiZeit = S.zeit;
  let n = klug(S, 4) ? 2 : 1;
  for (const o of S.gegner) if (n && o !== g && o.leben > 0 && o.sieht && (o.art === 'trooper' || (o.art === 'hound' && g.art !== 'hound')) && !o.warn && !o.linie && o.feuerUhr > 0.3) { o.feuerUhr = 0.3; o.kombi = true; n--; }
}

// --- rewards for a finished campaign or mission run on a level; owning a harder one never locks a softer one
export const LOHN = {
  story: { id: 'cover', name: 'Comic covers', text: 'The cover of every story you finished' }, recruit: { id: 'spray', name: 'Hero sprays', text: 'A set of sprays for the collection' },
  hero: { id: 'lack', name: 'City’s Finest', text: 'Exclusive weapon finish' }, legend: { id: 'narben', name: 'Battle-worn', text: 'Damaged field uniforms' },
  godslayer: { id: 'gold', name: 'Golden Dimension', text: 'Golden dimension skins' }, fracture10: { id: 'kollaps', name: 'Reality Collapse', text: 'Animated skins, FRACTURE instability 10' },
};
export function liesLohn(text) { try { const o = JSON.parse(text || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
// what: id of the mission or campaign. Returns { stand, neu: [ids] }; CUSTOM and DIRECTOR earn the story cover only
export function belohne(stand, stufe, was) {
  const s = { ...stand }, neu = [], ids = stufe === 'fracture10' ? ['fracture10'] : stufe === 'custom' || stufe === 'director' || !STUFEN[stufe] ? ['story'] : stufe === 'story' ? ['story'] : ['story', stufe];
  for (const id of ids) { const L = s[id] || []; if (!L.includes(was)) { if (!L.length || id === 'story') neu.push(id); s[id] = [...L, was]; } }
  return { stand: s, neu };
}
