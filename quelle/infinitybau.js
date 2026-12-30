// Infinity: what the player reads about the build (chapter 22). Real values before and after a card, partners, the constellation.
// No picture and no DOM: only numbers, text and one SVG string.
import { KARTEN, GESETZE, RAENGE, rechne, karte, opfer } from './infinity_karten.js';
import { FENSTER } from './platzspiel.js';
import { innen } from './infinityzeichen.js';

// partners: a card that gets better with the other one. Shown on the offer and as a line in the constellation
export const PAARE = [
  ['rueckprall', 'winkel', 'more bounces, less loss'], ['rueckprall', 'unendlich', 'more bounces, less loss'], ['winkel', 'scherben', 'every bounce throws shards'], ['unendlich', 'scherben', 'every bounce throws shards'],
  ['trick', 'winkel', 'more bounced hits, more embers'], ['trick', 'unendlich', 'more bounced hits, more embers'], ['trick', 'glutherz', 'White Heat comes sooner and stays'],
  ['takt', 'glutkern', 'more hits, more heat'], ['takt', 'magazin', 'the magazine lasts longer'], ['takt', 'gewitter', 'more precision hits per second'], ['patronen', 'gewitter', 'extra rounds hit harder, too'], ['patronen', 'scherben', 'shards hit harder, too'], ['verschluss', 'magazin', 'hardly ever empty'],
  ['stichflamme', 'glutherz', 'a longer flame that keeps burning'], ['glutkern', 'restglut', 'hot again at once'], ['restglut', 'spur', 'the slide stays hot'],
  ['reserve', 'splitter', 'two tanks, eight blasts'], ['splitter', 'rakete', 'fly in, burst apart'],
  ['schneide', 'schwung', 'harder and faster'], ['kreis', 'ernte', 'one sweep, many kills'], ['schneide', 'ernte', 'every kill heals'], ['blut', 'ernte', 'axe kills heal twice'],
  ['spur', 'moment', 'more slides, more fire'], ['moment', 'bewegung', 'more slides, more speed'], ['bewegung', 'patronen', 'fast and hard'], ['kette', 'beute', 'long combos, more loot'], ['panzer', 'leben', 'hard to bring down'],
  ['g_bewegung', 'schritt', 'speed turns into damage'], ['g_bewegung', 'bewegung', 'speed turns into damage'], ['g_ich', 'moment', 'more slides, more doubles'], ['g_raum', 'takt', 'the sixth hit comes sooner'], ['g_resonanz', 'takt', 'the tenth hit comes sooner'],
  ['g_zeit', 'schneide', 'heavy hits echo'], ['g_schwere', 'kreis', 'pulled in, swept away'], ['g_schwere', 'splitter', 'pulled into the blasts'], ['g_evolution', 'takt', 'the rifle grows faster'], ['g_kontrolle', 'gewitter', 'more kills, more allies'], ['g_halt', 'ernte', 'armour and health up close'],
];
export const partner = (id, stufen) => PAARE.filter((p) => (p[0] === id && stufen[p[1]]) || (p[1] === id && stufen[p[0]])).map((p) => ({ mit: karte(p[0] === id ? p[1] : p[0]).name, text: p[2] }));

// G: the hero without cards { gewehr, takt, magazin, laden, axt, leben, tempo, flamme, weit, tank }
const z = (x) => String(Math.round(x * 10) / 10), pr = (x) => Math.round(x * 100) + '%';
const WERTE = {
  gewehr: ['Rifle damage', (B, G) => z(G.gewehr * (1 + B.gewehr))], feuerrate: ['Rounds per second', (B, G) => z((1 + B.feuerrate) / G.takt)], laden: ['Reload', (B, G) => (G.laden * (1 + B.laden)).toFixed(2) + ' s'], magazin: ['Magazine', (B, G) => z(G.magazin + B.magazin)],
  prall: ['Damage after a steel wall', (B) => pr(Math.min(1, 0.75 * (1 + B.prall)))], winkel: ['Bounces', (B, G) => z(G.prall + B.winkel)], hitze: ['Heat per shot', (B) => pr(1 + B.hitze)],
  flammeWeit: ['Flame reach', (B, G) => z(G.weit + B.flammeWeit) + ' m'], flamme: ['Flame damage', (B, G) => z(G.flamme * (1 + B.flamme)) + ' /s'], restglut: ['Heat after venting', (B) => z(B.restglut)],
  reserve: ['Pressure tanks', (B, G) => z(G.flaschen + B.reserve)], splitter: ['Blasts per tank', (B) => z(1 + B.splitter)], axt: ['Axe damage', (B, G) => z(G.axt * (1 + B.axt))], axtTempo: ['Axe speed', (B) => pr(1 + B.axtTempo)], axtWeit: ['Sweep reach', (B, G) => z(G.axtWeit + B.axtWeit) + ' m'],
  ernte: ['Health per axe kill', (B) => z(B.ernte + B.heilung)], heilung: ['Health per kill', (B) => z(B.heilung)], schutz: ['Damage taken', (B) => pr(1 + B.schutz)], leben: ['Max health', (B, G) => z(G.leben * (1 + B.lebenF) + B.leben)], tempo: ['Sprint', (B, G) => z(G.tempo * (1 + B.tempo)) + ' m/s'],
  kette: ['Combo lasts', (B) => z(FENSTER + B.kette) + ' s'], schwungTakt: ['Fire rate after a slide', (B) => pr(1 + B.schwungTakt)], gewitter: ['Extra rounds', (B) => z(B.gewitter)], scherben: ['Shards per bounce', (B) => z(B.scherben)],
};
// what really changes if this card is taken: [{ name, alt, neu }]
export function aenderung(k, stufen, opferL, G) {
  if (!k || k.vorrat || k.gesetz) return [];
  const O = opferL.map(opfer), a = rechne(stufen, O), b = rechne({ ...stufen, [k.id]: (stufen[k.id] || 0) + 1 }, O);
  return Object.keys(k.b).filter((w) => WERTE[w]).map((w) => ({ name: WERTE[w][0], alt: WERTE[w][1](a, G), neu: WERTE[w][1](b, G) })).filter((x) => x.alt !== x.neu);
}
export function zahlen(stufen, opferL, G) {
  const B = rechne(stufen, opferL.map(opfer)), w = (k) => ({ name: WERTE[k][0], wert: WERTE[k][1](B, G), neu: WERTE[k][1](B, G) !== WERTE[k][1](rechne({}), G) });
  return ['gewehr', 'feuerrate', 'magazin', 'laden', 'winkel', 'prall', 'axt', 'reserve', 'leben', 'schutz', 'heilung', 'ernte', 'tempo'].map(w);
}

// the constellation: every card has its fixed place, taken ones shine, partners are joined
const GRUPPEN = ['Rifle', 'Heat', 'Tank', 'Axe', 'Hero', 'Slide'], DOMAENE = { Rifle: 'Trajectory', Heat: 'Embers', Tank: 'Pressure', Axe: 'Steel', Slide: 'Motion', Hero: 'Endurance' };
const ORT = {};
{
  const n = KARTEN.length; let i = 0;
  for (const g of GRUPPEN) for (const k of KARTEN.filter((x) => x.gruppe === g)) { const w = (i / n) * 2 * Math.PI - Math.PI / 2, r = [205, 165, 235][i % 3]; ORT[k.id] = [300 + Math.cos(w) * r * 1.12, 250 + Math.sin(w) * r * 0.98]; i++; }
  GESETZE.forEach((g, j) => { const w = (j / GESETZE.length) * 2 * Math.PI - Math.PI / 2; ORT[g.id] = [300 + Math.cos(w) * 92, 250 + Math.sin(w) * 82]; });
}
export function sternbild(stufen) {
  const hat = (id) => stufen[id] > 0, linie = PAARE.filter(([a, b]) => hat(a) && hat(b));
  const S = [...KARTEN, ...GESETZE].map((k) => {
    const [x, y] = ORT[k.id].map((v) => Math.round(v)), F = RAENGE[k.rang].farbe;
    if (!hat(k.id)) return k.gesetz ? '' : `<circle cx="${x}" cy="${y}" r="2.500" fill="#8fa3c8" opacity=".45"/>`;
    return `<g color="${F}"><circle cx="${x}" cy="${y}" r="19" fill="#101725" stroke="${F}" stroke-width="2.500"/><svg x="${x - 12}" y="${y - 12}" width="24" height="24" viewBox="0 0 24 24">${innen(k.id)}</svg><text x="${x}" y="${y + 33}" text-anchor="middle">${k.name}${stufen[k.id] > 1 ? ' ×' + stufen[k.id] : ''}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 600 510" role="img" aria-label="Your build">${linie.map(([a, b]) => `<path d="M${ORT[a].map(Math.round).join(' ')}L${ORT[b].map(Math.round).join(' ')}" class="bund"/>`).join('')}${S}</svg>`;
}
export const buende = (stufen) => PAARE.filter(([a, b]) => stufen[a] > 0 && stufen[b] > 0).map(([a, b, t]) => ({ a: karte(a).name, b: karte(b).name, text: t }));
// the domain that leads: a law wins, otherwise the group with most levels
export function domaene(stufen) {
  const G = GESETZE.filter((g) => stufen[g.id]); if (G.length) return G[G.length - 1].name.replace('Law of ', '');
  let b = null, bn = 0;
  for (const g of GRUPPEN) { const n = KARTEN.filter((k) => k.gruppe === g).reduce((s, k) => s + (stufen[k.id] || 0) * (1 + k.rang), 0); if (n > bn) { bn = n; b = g; } }
  return b ? DOMAENE[b] : 'none yet';
}
// the name of the reality behind the portal: the same for the same seed and level
export const realitaet = (seed, ebene) => `NY-${String((seed * 31 + ebene * 197) % 9973).padStart(4, '0')}`;
