// Infinity: what the player reads about the build (chapter 22). Real values before and after a card, partners, the constellation.
// No picture and no DOM: only numbers, text and one SVG string.
import { kartenFuer, KARTEN, GESETZE, FLUECHE, FUSIONEN, RAENGE, rechne, karte, opfer, fusionen } from './infinity_karten.js';
import { FENSTER } from './platzspiel.js';
import { heldenAenderung, heldenZahlen } from './infinity_helden.js';
import { innen } from './infinityzeichen.js';

// partners: a card that gets better with the other one. Shown on the offer and as a line in the constellation
export const PAARE = [
  ['rueckprall', 'winkel', 'more bounces, less loss'], ['rueckprall', 'unendlich', 'more bounces, less loss'], ['winkel', 'scherben', 'every bounce throws shards'], ['unendlich', 'scherben', 'every bounce throws shards'],
  ['trick', 'winkel', 'more bounced hits, more embers'], ['trick', 'unendlich', 'more bounced hits, more embers'], ['trick', 'glutherz', 'the flamethrower comes sooner and stays'],
  ['takt', 'glutkern', 'more hits, more heat'], ['takt', 'magazin', 'the magazine lasts longer'], ['takt', 'gewitter', 'more precision hits per second'], ['patronen', 'gewitter', 'extra rounds hit harder, too'], ['patronen', 'scherben', 'shards hit harder, too'], ['verschluss', 'magazin', 'hardly ever empty'],
  ['stichflamme', 'glutherz', 'a longer flame that keeps burning'], ['glutkern', 'restglut', 'hot again at once'], ['restglut', 'spur', 'the slide stays hot'],
  ['reserve', 'splitter', 'two tanks, eight blasts'], ['splitter', 'rakete', 'fly in, burst apart'],
  ['schneide', 'schwung', 'harder and faster'], ['kreis', 'ernte', 'one sweep, many kills'], ['schneide', 'ernte', 'every kill heals'], ['blut', 'ernte', 'axe kills heal twice'],
  ['spur', 'moment', 'more slides, more fire'], ['moment', 'bewegung', 'more slides, more speed'], ['bewegung', 'patronen', 'fast and hard'], ['kette', 'beute', 'long combos, more loot'], ['panzer', 'leben', 'hard to bring down'],
  ['flipper', 'winkel', 'every bounce counts'], ['flipper', 'unendlich', 'four bounces, almost three times the damage'], ['flipper', 'scherben', 'every bounce throws shards'], ['physik', 'winkel', 'more bounces that find somebody'], ['physik', 'rueckprall', 'what comes back hits'],
  ['patrone', 'takt', 'an endless magazine'], ['patrone', 'magazin', 'hardly ever empty'], ['schmelzpunkt', 'glutkern', 'the flamethrower comes sooner'], ['schmelzpunkt', 'stichflamme', 'the longer flame counts here, too'], ['hoellenhund', 'spur', 'the trail lights the fuse'], ['hoellenhund', 'feuerwehr', 'the trail lights the fuse'], ['hoellenhund', 'schmelzpunkt', 'whoever burns, explodes'],
  ['feuersturm', 'glutherz', 'the axes keep circling'], ['feuerwehr', 'moment', 'more slides, more fire'], ['walkuere', 'glutkern', 'a hotter axe flies harder'], ['feuerwehr', 'spur', 'a road of fire'],
  ['g_masse', 'schritt', 'speed turns into damage'], ['g_masse', 'bewegung', 'speed turns into damage'], ['g_resonanz', 'takt', 'the tenth hit comes sooner'], ['g_feuer', 'takt', 'the tenth hit comes sooner'], ['g_feuer', 'hoellenhund', 'the storm lights the fuse'],
  ['g_zeit', 'gewitter', 'slow targets, more precision hits'], ['g_spiegel', 'schneide', 'heavy hits echo'], ['g_leere', 'kreis', 'pulled in, swept away'], ['g_leere', 'splitter', 'pulled into the blasts'], ['g_ewig', 'glutherz', 'White Heat without an end'], ['g_ewig', 'feuersturm', 'the axes keep circling'],
  ['f_glas', 'panzer', 'the armour you need now'], ['f_adrenalin', 'magazin', 'something to shoot with'], ['f_adrenalin', 'patrone', 'the magazine fills itself'], ['f_kamikaze', 'splitter', 'four huge blasts'], ['f_atem', 'panzer', 'survive on the edge'],
];
export const partner = (id, stufen) => PAARE.filter((p) => (p[0] === id && stufen[p[1]]) || (p[1] === id && stufen[p[0]])).map((p) => ({ mit: karte(p[0] === id ? p[1] : p[0]).name, text: p[2] }));

// both halves of a fusion: shown on the offer as soon as the other half is there
export const fusionMit = (id, stufen, funde = []) => FUSIONEN.filter((f) => f.aus.includes(id) && !stufen[id] && f.aus.some((x) => x !== id && stufen[x])).map((f) => ({ name: funde.includes(f.id) ? f.name : '???', text: funde.includes(f.id) ? f.text : 'something new will happen', mit: karte(f.aus.find((x) => x !== id)).name }));

// G: the hero without cards { gewehr, takt, magazin, laden, axt, leben, tempo, flamme, weit, tank }
const z = (x) => String(Math.round(x * 10) / 10), pr = (x) => Math.round(x * 100) + '%';
const WERTE = {
  gewehr: ['Rifle damage', (B, G) => z(G.gewehr * (1 + B.gewehr) * (1 + B.wucht))], feuerrate: ['Rounds per second', (B, G) => z((1 + B.feuerrate) * (1 + B.rasend) / G.takt)], laden: ['Reload', (B, G) => (G.laden * (1 + B.laden)).toFixed(2) + ' s'], magazin: ['Magazine', (B, G) => z(Math.round((G.magazin + B.magazin) * (1 + B.magazinF)))],
  prall: ['Damage after a steel wall', (B) => pr(B.flipper ? 1 + B.flipper : Math.min(1, 0.75 * (1 + B.prall)))], winkel: ['Bounces', (B, G) => z(G.prall + B.winkel)], hitze: ['Heat per shot', (B) => pr(1 + B.hitze)],
  flammeWeit: ['Flame reach', (B, G) => z(G.weit + B.flammeWeit) + ' m'], flamme: ['Flame damage', (B, G) => z(G.flamme * (1 + B.flamme)) + ' /s'], restglut: ['Heat lost by venting', (B) => z(B.restglut ? 0 : 1)],
  reserve: ['Pressure tanks', (B, G) => z(G.flaschen + B.reserve)], splitter: ['Blasts per tank', (B) => z(1 + B.splitter)], axt: ['Axe damage', (B, G) => z(G.axt * (1 + B.axt) * (1 + B.wucht))], axtTempo: ['Axe speed', (B) => pr(1 + B.axtTempo)], axtWeit: ['Sweep reach', (B, G) => z(G.axtWeit + B.axtWeit) + ' m'],
  ernte: ['Health per axe kill', (B) => z(B.ernte + B.heilung)], heilung: ['Health per kill', (B) => z(B.heilung)], schutz: ['Damage taken', (B) => pr(1 + B.schutz)], leben: ['Max health', (B, G) => z(G.leben * (1 + B.lebenF) + B.leben)], tempo: ['Sprint', (B, G) => z(G.tempo * (1 + B.tempo)) + ' m/s'],
  wucht: ['Damage of everything', (B) => pr(1 + B.wucht)], rasend: ['Rounds per second', (B, G) => z((1 + B.feuerrate) * (1 + B.rasend) / G.takt)], magazinF: ['Magazine', (B, G) => z(Math.round((G.magazin + B.magazin) * (1 + B.magazinF)))], lebenF: ['Max health', (B, G) => z(G.leben * (1 + B.lebenF) + B.leben)],
  flipper: ['Damage per bounce', (B) => pr(B.flipper ? 1 + B.flipper : 0.75 * (1 + B.prall))], rueck: ['Rounds back', (B) => z(B.rueck)], schmelz: ['Flamethrower burns', (B) => z(7 + B.schmelz) + ' s'], knall: ['Blast damage', (B) => pr(1 + B.knall)], knallWeit: ['Blast radius', (B) => pr(1 + B.knallWeit)], atem: ['Below 30% health', (B) => pr(1 + B.atem)],
  kette: ['Combo lasts', (B) => z(FENSTER + B.kette) + ' s'], schwungTakt: ['Fire rate after a slide', (B) => pr(1 + B.schwungTakt)], gewitter: ['Extra rounds', (B) => z(B.gewitter)], scherben: ['Shards per bounce', (B) => z(B.scherben)],
};
// what really changes if this card is taken: [{ name, alt, neu }]
export function aenderung(k, stufen, opferL, G, plus = {}, besser = false) {   // besser: the Collector's upgrade instead of one more level
  if (!k || k.vorrat || k.gesetz) return [];
  if (k.held) return heldenAenderung(k, stufen, plus, besser);
  const O = opferL.map(opfer), a = rechne(stufen, O, plus), b = besser ? rechne(stufen, O, { ...plus, [k.id]: 1 }) : rechne({ ...stufen, [k.id]: (stufen[k.id] || 0) + 1 }, O, plus);
  return Object.keys(k.b).filter((w) => WERTE[w])
    .filter((w, i, L) => L.findIndex((x) => WERTE[x][0] === WERTE[w][0]) === i).map((w) => ({ name: WERTE[w][0], alt: WERTE[w][1](a, G), neu: WERTE[w][1](b, G) })).filter((x) => x.alt !== x.neu);
}
export function zahlen(stufen, opferL, G, plus = {}, held = 'funke') {
  const B = rechne(stufen, opferL.map(opfer), plus), w = (k) => ({ name: WERTE[k][0], wert: WERTE[k][1](B, G), neu: WERTE[k][1](B, G) !== WERTE[k][1](rechne({}), G) });
  if (held !== 'funke') return [...['leben', 'schutz', 'heilung', 'tempo'].map(w), ...heldenZahlen(held, stufen, plus)];
  return ['gewehr', 'feuerrate', 'magazin', 'laden', 'winkel', 'prall', 'axt', 'reserve', 'leben', 'schutz', 'heilung', 'ernte', 'tempo'].map(w);
}

// the star map: Funke in the centre, laws around him, the cards by what they do; joined by synergies. A fusion is a big star of its own
// between its two cards, an unknown one a question mark. Every star carries data-t, the text for hovering.
const GRUPPEN = ['Rifle', 'Heat', 'Tank', 'Axe', 'Hero', 'Slide'], DOMAENE = { Rifle: 'Trajectory', Heat: 'Embers', Tank: 'Pressure', Axe: 'Steel', Slide: 'Motion', Hero: 'Endurance' };
const ORT = {};
{
  const L = KARTEN.filter((k) => !k.einzig), n = L.length; let i = 0;
  for (const g of GRUPPEN) for (const k of L.filter((x) => x.gruppe === g)) { const w = (i / n) * 2 * Math.PI - Math.PI / 2, r = [200, 158, 236][i % 3]; ORT[k.id] = [300 + Math.cos(w) * r * 1.13, 255 + Math.sin(w) * r * 0.98]; i++; }
  GESETZE.forEach((g, j) => { const w = (j / GESETZE.length) * 2 * Math.PI - Math.PI / 2; ORT[g.id] = [300 + Math.cos(w) * 88, 255 + Math.sin(w) * 80]; });
  FLUECHE.forEach((g, j) => { ORT[g.id] = [36 + j * 40, 528]; }); ORT.befehl = [564, 528];
  FUSIONEN.forEach((f) => { const [a, b] = f.aus.map((id) => ORT[id]); ORT[f.id] = [(a[0] + b[0]) / 2 * 0.72 + 84, (a[1] + b[1]) / 2 * 0.72 + 71]; });
  // fusions never lie on each other
  for (let k = 0; k < 40; k++) for (const f of FUSIONEN) for (const g of FUSIONEN) if (f !== g) { const p = ORT[f.id], q = ORT[g.id], d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; if (d < 74) { p[0] += (p[0] - q[0]) / d * 4 + 0.5; p[1] += (p[1] - q[1]) / d * 4; } }
}
const HELD = '<path d="M-19 5a19 19 0 0 1 38 0zM-26 5h52v5h-52z" fill="#d8352a"/><path d="M-6-17h12v15H-6z" fill="#ffc53d"/><text y="-5" text-anchor="middle" style="font-size:13px;fill:#101725;stroke:none">9</text><path d="M-14 10h28v6q0 11-14 13-14-2-14-13z" fill="#1c2a4a"/><path d="M-11 13h22" stroke="#ff9a3d" stroke-width="4"/>';
const KOPF = { ballast: ['#ffb21f', 'B'], patch: ['#4fe0b0', 'P'], ori: ['#ff6a50', 'O'], chalk: ['#2fd6c8', 'C'], button: ['#f2a53c', 'B'] };
// the other heroes: their own cards on two rings, the general ones among them
function heldenStern(stufen, held) {
  const K = kartenFuer(held).filter((k) => !k.einzig), [farbe, wort] = KOPF[held] || ['#ffffff', '?'], hat = (k) => stufen[k.id] > 0; let l = '', t = '';
  const setz = (k, x, y) => { const f = RAENGE[k.rang].farbe; if (!hat(k)) { if (!k.gesetz && !k.fluch && !k.einzig) t += `<circle cx="${x}" cy="${y}" r="2.500" fill="#8fa3c8" opacity=".45"/>`; return; }
    l += `<path d="M300 250L${x} ${y}" class="bund"/>`; t += `<g color="${f}" data-t="${k.name}: ${k.text}"><circle cx="${x}" cy="${y}" r="19" fill="#101725" stroke="${f}" stroke-width="2.500"/><svg x="${x - 12}" y="${y - 12}" width="24" height="24" viewBox="0 0 24 24">${innen(k.id)}</svg><text x="${x}" y="${y + 34}" text-anchor="middle">${k.name}</text></g>`; };
  K.forEach((k, i) => { const w = i / K.length * 2 * Math.PI - Math.PI / 2, r = i % 2 ? 150 : 215; setz(k, Math.round(300 + Math.cos(w) * r * 1.13), Math.round(255 + Math.sin(w) * r * 0.98)); });
  for (const k of [...GESETZE, ...FLUECHE, karte('befehl')]) if (hat(k)) setz(k, Math.round(ORT[k.id][0]), Math.round(ORT[k.id][1]));
  return `<svg viewBox="0 0 600 560" role="img" aria-label="Your build">${l}${t}<circle cx="300" cy="250" r="30" fill="#101725" stroke="${farbe}" stroke-width="4"/><text x="300" y="262" text-anchor="middle" style="font-size:34px;fill:${farbe};stroke:none">${wort}</text></svg>`;
}
export function sternbild(stufen, funde = [], held = 'funke') {
  if (held !== 'funke') return heldenStern(stufen, held);
  const hat = (id) => stufen[id] > 0, linie = PAARE.filter(([a, b]) => hat(a) && hat(b) && ORT[a] && ORT[b]), F = fusionen(stufen), da = (f) => F.includes(f), P = (id) => ORT[id].map(Math.round).join(' ');
  const S = [...KARTEN, ...GESETZE, ...FLUECHE].map((k) => {
    const [x, y] = ORT[k.id].map((v) => Math.round(v)), f = RAENGE[k.rang].farbe;
    if (!hat(k.id)) return k.gesetz || k.fluch || k.einzig ? '' : `<circle cx="${x}" cy="${y}" r="2.500" fill="#8fa3c8" opacity=".45"/>`;
    return `<g color="${f}" data-t="${k.name}: ${k.text}"><circle cx="${x}" cy="${y}" r="19" fill="#101725" stroke="${f}" stroke-width="2.500"/><svg x="${x - 12}" y="${y - 12}" width="24" height="24" viewBox="0 0 24 24">${innen(k.id)}</svg><text x="${x}" y="${y + 33}" text-anchor="middle">${k.name}${stufen[k.id] > 1 ? ' ×' + stufen[k.id] : ''}</text></g>`;
  }).join('');
  const X = FUSIONEN.map((f) => {
    const [x, y] = ORT[f.id].map(Math.round);
    if (!da(f)) return `<g data-t="${funde.includes(f.id) ? `${f.name}: ${f.aus.map((id) => karte(id).name).join(' + ')}. ${f.text}` : `Unknown fusion. ${f.wink}`}" opacity=".75"><circle cx="${x}" cy="${y}" r="11" fill="#101725" stroke="#8fa3c8" stroke-dasharray="3 3"/><text x="${x}" y="${y + 5}" text-anchor="middle">${funde.includes(f.id) ? '✦' : '?'}</text></g>`;
    return `${f.aus.map((id) => `<path d="M${P(id)}L${x} ${y}" class="fusion"/>`).join('')}<g color="#ffe08a" data-t="${f.name}: ${f.text}" class="gross"><path d="M${x} ${y - 38}L${x + 11} ${y - 11}L${x + 38} ${y}L${x + 11} ${y + 11}L${x} ${y + 38}L${x - 11} ${y + 11}L${x - 38} ${y}L${x - 11} ${y - 11}Z" fill="#3a2a08" stroke="#ffe08a" stroke-width="2.500"/><svg x="${x - 13}" y="${y - 13}" width="26" height="26" viewBox="0 0 24 24">${innen(f.id)}</svg><text x="${x}" y="${y + 53}" text-anchor="middle">${f.name}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 600 560" role="img" aria-label="Your build">${linie.map(([a, b]) => `<path d="M${P(a)}L${P(b)}" class="bund"/>`).join('')}<g transform="translate(300 250)">${HELD}</g>${S}${X}</svg>`;
}
export const buende = (stufen) => PAARE.filter(([a, b]) => stufen[a] > 0 && stufen[b] > 0).map(([a, b, t]) => ({ a: karte(a).name, b: karte(b).name, ia: a, ib: b, text: t }));
// the domain that leads: a law wins, otherwise the group with most levels
export function domaene(stufen, held = 'funke') {
  const G = GESETZE.filter((g) => stufen[g.id]); if (G.length) return G[G.length - 1].name.replace('Law of ', '');
  let b = null, bn = 0;
  if (held !== 'funke') { const S = {}; for (const k of kartenFuer(held)) S[k.gruppe] = (S[k.gruppe] || 0) + (stufen[k.id] || 0) * (1 + k.rang); for (const [g, n] of Object.entries(S)) if (n > bn) { bn = n; b = g; } return b ? DOMAENE[b] || b : 'none yet'; }
  for (const g of GRUPPEN) { const n = KARTEN.filter((k) => k.gruppe === g).reduce((s, k) => s + (stufen[k.id] || 0) * (1 + k.rang), 0); if (n > bn) { bn = n; b = g; } }
  return b ? DOMAENE[b] : 'none yet';
}
// the name of the reality of a level: the same for the same seed and level
export const realitaet = (seed, ebene) => `NY-${String((seed * 31 + ebene * 197) % 9973).padStart(4, '0')}`;
