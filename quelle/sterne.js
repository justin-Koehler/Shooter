import { MEHR_AUFGABEN } from './schritte2.js';
// Stars per mission (Justin, 10 Dec): three challenges for replay value. Pure rules.
//   ★ Time: done under par (par grows with the number of tasks in the mission)
//   ★ Combo: a finisher, or five robots down within eight seconds
//   ★ Saved: nobody lost (no civilian taken, Oskar never lost) and never fallen; a rescued person counts as well
export const AUFGABEN = ['geh', 'kampf', 'halte', 'zerstoere', 'sammle', 'boss', 'begleite', 'schleiche', ...MEHR_AUFGABEN];   // sneaking takes time too (The Depot)
export function par(m) { return 60 + m.schritte.filter((s) => AUFGABEN.includes(s.typ)).length * 55 + m.schritte.filter((s) => s.typ === 'halte').reduce((a, s) => a + (s.sekunden || 0), 0); }
export function serie(zeiten, fenster = 8) { let best = 0; for (let i = 0; i < zeiten.length; i++) { let n = 0; for (let j = i; j < zeiten.length && zeiten[j] - zeiten[i] <= fenster; j++) n++; best = Math.max(best, n); } return best; }
export function sterne(m, l) {
  const zeit = l.dauer <= par(m), kombo = (l.finisher || 0) >= 1 || serie(l.abschuesse || []) >= 5, gerettet = !l.verloren && (!l.gefallen || (l.gerettet || 0) > 0);
  return { zeit, kombo, gerettet, n: zeit + kombo + gerettet };
}
export const sternText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
