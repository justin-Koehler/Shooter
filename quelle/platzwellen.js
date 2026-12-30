// Plaza mode in waves (Justin, 10 Dec): the robots always come down in the middle of the plaza, every wave is harder
// (more of them, more life, harder hits) and now and then something new joins – announced in the wave banner.
// Pure rules, no picture. drops: groups a drone (or, for the Colossus, the sky) brings one after another.
//
// What is new when (each stays from then on and keeps growing):
export const NEU = [
  { ab: 3, text: 'Scouts join the Walkers' },
  { ab: 4, text: 'A Breaker tears down your cover' },
  { ab: 6, text: 'Crawler swarm' },
  { ab: 8, text: 'Armoured Walkers', art: 'laeufer', ruestung: 2 },
  { ab: 10, text: 'A Colossus comes down' },
  { ab: 12, text: 'Fast Scouts', art: 'spaeher', tempo: 1.4 },
  { ab: 14, text: 'Two Breakers at once' },
  { ab: 16, text: 'Heavy Walkers – tougher and quicker', art: 'laeufer', leben: 1.5, tempo: 1.2 },
  { ab: 18, text: 'Armoured Breakers', art: 'brecher', ruestung: 1.6 },
  { ab: 20, text: 'Colossus with an escort' },
];

// Wave themes (11 Dec): every wave has a character, every 5th is a boss wave.
export const THEMEN = {
  sturm: { name: 'Assault', text: 'They come down in the middle of the plaza' },
  bake: { name: 'Beacon', text: 'Destroy the beacon – it keeps calling ships' },
  elite: { name: 'Boss wave', text: 'An elite Breaker: the Iron Warden' },
  koloss: { name: 'Boss wave', text: 'A Colossus comes down' },
  landung: { name: 'Drop-ship assault', text: 'Ships land all around the plaza at once' },
  schwarm: { name: 'Swarm', text: 'Crawlers – hundreds of legs, keep moving' },
};
export function thema(n) {
  if (n % 10 === 0) return 'koloss';
  if (n % 5 === 0) return 'elite';
  if (n % 5 === 4) return 'bake';
  if (n >= 7 && n % 5 === 2) return 'landung';
  if (n >= 8 && n % 5 === 3) return 'schwarm';
  return 'sturm';
}
// Modifiers from wave 6 (two at once from wave 13), never on boss waves: announced with the wave.
export const MODS = [
  { id: 'schnell', name: 'Overclocked', text: 'robots 25% faster', tempo: 1.25 },
  { id: 'panzer', name: 'Plated', text: 'robots carry 60% more armour', ruestung: 1.6 },
  { id: 'kopfgeld', name: 'Bounty', text: 'double points this wave', punkte: 2 },
  { id: 'wut', name: 'Hard hitters', text: 'robots hit 25% harder', schaden: 1.25 },
  { id: 'glas', name: 'Glass cannons', text: 'less life, much faster', leben: 0.7, tempo: 1.35 },
  { id: 'zaeh', name: 'Hardened', text: 'robots have 35% more life', leben: 1.35 },
];
export function mods(n) {
  if (n < 6 || n % 5 === 0) return [];
  const a = MODS[(n * 7) % MODS.length];
  if (n < 13) return [a];
  let b = MODS[(n * 3 + 1) % MODS.length];
  if (b === a) b = MODS[(MODS.indexOf(a) + 1) % MODS.length];
  return [a, b];
}
export const ELITE = { name: 'Iron Warden', leben: 3, ruestung: 2, tempo: 1.1 };

// th: another theme than the plaza's own order (Infinity picks its tasks by seed)
export function platzWelle(n, th = thema(n)) {
  let laeufer = Math.round(3 + n * 1.3), spaeher = n >= 3 ? Math.floor((n - 1) / 2) : 0;
  let brecher = n >= 4 && (n % 2 === 0 || n >= 14) ? (n >= 14 ? 2 : 1) + Math.floor(Math.max(0, n - 14) / 6) : 0;
  let krabbler = n >= 6 ? 4 + n : 0;
  const koloss = th === 'koloss' ? 1 + Math.floor(Math.max(0, n - 20) / 20) : 0;
  if (th === 'elite') brecher = 1;                                                   // the elite is the only Breaker
  if (th === 'schwarm') { krabbler = 14 + 3 * n; laeufer = Math.ceil(laeufer / 2); }
  if (th === 'koloss') laeufer = Math.ceil(laeufer / 2);
  const alle = [...Array(brecher).fill('brecher'), ...Array(laeufer).fill('laeufer'), ...Array(spaeher).fill('spaeher')];
  const drops = [];
  for (let i = 0; i < alle.length; i += 4) drops.push(alle.slice(i, i + 4));
  for (let k = krabbler; k > 0; k -= 16) drops.push(Array(Math.min(16, k)).fill('krabbler'));
  for (let k = 0; k < koloss; k++) drops.unshift(['koloss']);
  const ms = mods(n), m = (f) => ms.reduce((p, x) => p * (x[f] || 1), 1);
  // every wave: more life and harder hits for everything
  const leben = (1 + 0.07 * (n - 1)) * m('leben'), schaden = (0.8 + 0.05 * (n - 1)) * m('schaden');
  const je = {};   // per kind: { leben, ruestung, tempo } from the variants reached so far
  for (const v of NEU) if (v.art && n >= v.ab) { const j = je[v.art] || (je[v.art] = { leben: 1, ruestung: 1, tempo: 1 }); j.leben *= v.leben || 1; j.ruestung *= v.ruestung || 1; j.tempo *= v.tempo || 1; }
  const neu = NEU.find((v) => v.ab === n), anzahl = drops.reduce((s, d) => s + d.length, 0);
  const text = neu ? 'NEW: ' + neu.text : THEMEN[th].text;
  return {
    drops, anzahl, text, neu: !!neu, thema: th, name: THEMEN[th].name, boss: th === 'elite' || th === 'koloss', elite: th === 'elite', bake: th === 'bake', mods: ms,
    leben, schaden, je, alle: { tempo: m('tempo'), ruestung: m('ruestung') }, punkte: m('punkte'),
    pause: 4, abstand: th === 'landung' ? 0.5 : Math.max(1.2, 2.6 - n * 0.06),
  };
}

// what a robot of wave w gets when it lands: life and armour scaled, a little faster for some variants; the first Breaker of an elite wave is the elite
export function verstaerke(g, w) {
  const j = w.je[g.art] || { leben: 1, ruestung: 1, tempo: 1 }, A = w.alle || { tempo: 1, ruestung: 1 };
  const E = w.elite && g.art === 'brecher' && !w.eliteDa ? w.eliteWerte || ELITE : null;
  if (E) { w.eliteDa = true; g.elite = E.name; }
  const f = w.leben * j.leben * (E ? E.leben : 1);
  g.leben = Math.round(g.leben * f); g.max = Math.round(g.max * f);
  g.ruestung = Math.round((g.ruestung || 0) * w.leben * j.ruestung * A.ruestung * (E ? E.ruestung : 1));
  const t = j.tempo * A.tempo * (E ? E.tempo : 1);
  if (t !== 1) g.tempoF = (g.tempoF || 1) * t;
  return g;
}
