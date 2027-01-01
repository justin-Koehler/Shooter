// Money, bag and loot (Justin, 31.12.): pure rules. One purse for all heroes. Cash and account are credits (₵); loot has to be sold
// first. `besitz` is what stays for good (looks, collectables; later flats with their level). The pages and counters: handel.js.
import { WAREN, ANKAUF } from './waren.js';

export const STARTGELD = 40;
// what legal work pays (proposals after Justin's table)
export const LOHN = { haupt: 500, neben: 300, einsatz: [50, 90, 150], rennen: { bronze: 150, silver: 250, gold: 400 }, rennenNochmal: 40 };
export const WARE = Object.fromEntries(WAREN.map((w) => [w.id, w]));
export const BEUTE = Object.fromEntries(ANKAUF.map((a) => [a.id, a]));
// once a week RESTWERT pays more for one kind (the calendar week; our reading, the game has no days yet)
export const GESUCHT_PLUS = 1.5;
const WOECHENTLICH = ['uhr', 'sensor', 'elektro', 'servo', 'schrott', 'heliosteil'];
export const gesucht = (ms = Date.now()) => WOECHENTLICH[Math.floor(ms / 6048e5) % WOECHENTLICH.length];
export const verbrauch = (w) => !w.wirkung.kosmetik && !w.wirkung.sammeln;   // eaten and drunk; everything else is kept

// the last movements of money, newest first: [what, amount, on the account] (the VAULT app of the phone)
export const BUCH = 12;
const buche = (s, was, n, konto = false) => { if (n) s.buch = [[was, n, konto ? 1 : 0], ...(s.buch || [])].slice(0, BUCH); };

export const leer = () => ({ bar: STARTGELD, konto: 0, tasche: {}, beute: {}, besitz: {} });
const zahl = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
const liste = (o, gibt) => Object.fromEntries(Object.entries(o || {}).filter(([id, n]) => gibt(id) && zahl(n)).map(([id, n]) => [id, zahl(n)]));
export function lies(json) {
  try {
    const s = JSON.parse(json);
    return { bar: zahl(s.bar), konto: zahl(s.konto), tasche: liste(s.tasche, (i) => WARE[i]), beute: liste(s.beute, (i) => BEUTE[i]), besitz: liste(s.besitz, () => true), ...(Array.isArray(s.buch) && { buch: s.buch.filter((e) => Array.isArray(e) && typeof e[0] === 'string' && Number.isFinite(e[1])).slice(0, BUCH) }), ...(s.kuehl && { kuehl: liste(s.kuehl, (i) => WARE[i] && verbrauch(WARE[i])) }) };
  } catch { return leer(); }
}

// cash first, the rest by card from the account → false: not enough, nothing taken
export function zahle(s, preis, was = 'Purchase') {
  if (s.bar + s.konto < preis) return false;
  const bar = Math.min(s.bar, preis); s.bar -= bar; s.konto -= preis - bar;
  buche(s, was, -bar); buche(s, was, bar - preis, true); return true;
}
// → 'ok' | 'teuer' | 'schon' (a look is only bought once)
export function kaufe(s, id, preis = WARE[id].preis) {
  const w = WARE[id]; if (w.wirkung.kosmetik && s.besitz[id]) return 'schon';
  if (!zahle(s, preis, w.name)) return 'teuer';
  const wo = verbrauch(w) ? s.tasche : s.besitz; wo[id] = (wo[id] || 0) + 1; return 'ok';
}
export function finde(s, id) { s.beute[id] = (s.beute[id] || 0) + 1; return BEUTE[id]; }
// all pieces of one kind → what was paid, in cash
export function verkaufe(s, id, faktor = 1) { const n = s.beute[id] || 0, c = Math.round(n * (BEUTE[id]?.preis || 0) * faktor); delete s.beute[id]; s.bar += c; buche(s, `Sold ${BEUTE[id]?.name}`, c); return c; }
export function belohne(s, c) { s.bar += zahl(c); buche(s, 'Payment received', zahl(c)); return zahl(c); }
// positive: pay in, negative: take out; never more than is there
export function bank(s, betrag) { const n = betrag > 0 ? Math.min(betrag, s.bar) : -Math.min(-betrag, s.konto); s.bar -= n; s.konto += n; buche(s, n > 0 ? 'Paid in' : 'Taken out', n, true); return n; }
// one out of the bag → its effect, or null (not there, or only when it is quiet)
export function benutze(s, id, ruhe = true) {
  const w = WARE[id]; if (!s.tasche[id] || (w.wirkung.nurRuhe && !ruhe)) return null;
  if (!--s.tasche[id]) delete s.tasche[id]; return w.wirkung;
}
// one piece between the bag and the fridge at home (hinein: into it) → false: none there
export function lagere(s, id, hinein) {
  const k = (s.kuehl ||= {}), von = hinein ? s.tasche : k, nach = hinein ? k : s.tasche; if (!von[id]) return false;
  if (!--von[id]) delete von[id]; nach[id] = (nach[id] || 0) + 1; return true;
}
// what a beaten AEGIS machine leaves behind; r: a random number 0..1
export const fundBeiRoboter = (r, boss = false) => (boss ? 'heliosteil' : r < 0.2 ? 'schrott' : r < 0.3 ? 'elektro' : r < 0.34 ? 'heliosteil' : r < 0.4 ? 'sensor' : r < 0.43 ? 'servo' : null);
