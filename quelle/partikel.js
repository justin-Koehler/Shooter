// Partikelbudget und Effektprioritäten (doku/leistung.md, Teil 1 Abschnitt 8, Teil 2 Abschnitt 11): alle Töpfe zusammen halten das
// Limit der Qualitätsstufe ein. Töpfe melden ihre Zahl lebender Partikel, Werfer fragen vorher. Je voller, desto wichtiger muss ein
// Effekt sein. Trefferfeedback fällt nie ganz aus.
export const PRIO = { warnung: 100, treffer: 100, eigene: 95, boss: 90, explosion: 75, zerstoerung: 60, einschuss: 40, huelse: 20, staub: 10, deko: 5 };
const TOEPFE = [];
export const PARTIKEL = { max: 1500, faktor: 1, belegt: 0, abgelehnt: 0 };
export const partikelTopf = (zaehle) => { TOEPFE.push(zaehle); };
// einmal je Bild; dazwischen zählt erlaubt() mit
export function zaehlePartikel() { let n = 0; for (const f of TOEPFE) n += f(); PARTIKEL.belegt = n; return n; }
// n Partikel gewünscht: wie viele dürfen es sein?
export function erlaubt(n, prio) {
  const grenze = PARTIKEL.max * PARTIKEL.faktor;
  // Schmuck (5) darf nur ein Viertel des Budgets füllen, eine Explosion (75) gut 80 %, Treffer und Warnung alles
  const frei = Math.floor(grenze * (0.2 + 0.8 * prio / 100) - PARTIKEL.belegt);
  // kleine Stufen werfen schon bei leerem Bild weniger, sonst füllt eine einzige Explosion alles
  const wunsch = Math.max(1, Math.round(n * Math.min(1, Math.max(0.3, PARTIKEL.max / 750)) * (prio >= 90 ? 1 : PARTIKEL.faktor)));
  let k = Math.max(0, Math.min(wunsch, frei));
  if (prio >= 100) k = Math.max(k, Math.min(n, PARTIKEL.belegt < grenze ? 2 : 1)); else if (prio >= 95 && PARTIKEL.belegt < grenze * 1.3) k = Math.max(k, 1);
  PARTIKEL.belegt += k; PARTIKEL.abgelehnt += n - k; return k;
}
