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

export function platzWelle(n) {
  const laeufer = Math.round(1 + n * 1.4), spaeher = n >= 3 ? Math.floor((n - 1) / 2) : 0;
  const brecher = n >= 4 && (n % 2 === 0 || n >= 14) ? (n >= 14 ? 2 : 1) + Math.floor(Math.max(0, n - 14) / 6) : 0;
  const krabbler = n >= 6 ? 4 + n : 0, koloss = n % 10 === 0 ? 1 + Math.floor(Math.max(0, n - 20) / 20) : 0;
  const alle = [...Array(brecher).fill('brecher'), ...Array(laeufer).fill('laeufer'), ...Array(spaeher).fill('spaeher')];
  const drops = [];
  for (let i = 0; i < alle.length; i += 4) drops.push(alle.slice(i, i + 4));
  if (krabbler) drops.push(Array(krabbler).fill('krabbler'));
  for (let k = 0; k < koloss; k++) drops.unshift(['koloss']);
  // every wave: more life and harder hits for everything
  const leben = 1 + 0.07 * (n - 1), schaden = 0.8 + 0.05 * (n - 1);
  const je = {};   // per kind: { leben, ruestung, tempo } from the variants reached so far
  for (const v of NEU) if (v.art && n >= v.ab) { const j = je[v.art] || (je[v.art] = { leben: 1, ruestung: 1, tempo: 1 }); j.leben *= v.leben || 1; j.ruestung *= v.ruestung || 1; j.tempo *= v.tempo || 1; }
  const neu = NEU.find((v) => v.ab === n);
  const text = neu ? 'NEW: ' + neu.text : n % 10 === 0 ? 'A Colossus comes down' : `${drops.reduce((s, d) => s + d.length, 0)} robots – harder than the last`;
  return { drops, anzahl: drops.reduce((s, d) => s + d.length, 0), text, neu: !!neu, leben, schaden, je, pause: Math.min(10, 5 + n * 0.3), abstand: Math.max(1.2, 2.6 - n * 0.06) };
}

// what a robot of wave w gets when it lands: life and armour scaled, a little faster for some variants
export function verstaerke(g, w) {
  const j = w.je[g.art] || { leben: 1, ruestung: 1, tempo: 1 };
  const f = w.leben * j.leben;
  g.leben = Math.round(g.leben * f); g.max = Math.round(g.max * f);
  g.ruestung = Math.round((g.ruestung || 0) * w.leben * j.ruestung);
  if (j.tempo !== 1) g.tempoF = (g.tempoF || 1) * j.tempo;
  return g;
}
