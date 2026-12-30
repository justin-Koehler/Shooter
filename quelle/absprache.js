// How an AEGIS squad talks and feels (Justin, priorities, section 6), as pure rules. Three parts:
//   sharing   – whoever sees you tells the ones near him; with a Commander alive the word carries farther
//   orders    – only a Commander gives them, and he reads what you do: closing in, sitting still, burning white-hot
//   feelings  – surprise (you caught one unaware) and fear (comrades fall, armour breaks): both are openings for you
// None of this adds damage or shooters: SCHUETZEN still limits how many may aim at once.
import { klug } from './schwierigkeit.js';
import { zu, ton, zieltGerade, hinzu, blickZu, deckungsPlatz } from './aegiskern.js';

export const ABSPRACHE = {
  melden: 16, meldenMit: 28, takt: 0.5,          // metres the word carries, without and with a Commander; how often they pass it on
  nah: 9, lagern: 2.5, befehlHaelt: 7, eilig: 5,  // when he reads "closing in" / "dug in"; how long an order holds; earliest next one
  staunen: 0.7, staunWeit: 13,
  tod: 0.45, nackt: 0.35, glut: 0.35, abbau: 0.07, fuehrung: 0.45, flucht: 2.4, fluchtPause: 14, zugleich: 2,
};
const MUT = { trooper: 1, engineer: 0.8, marksman: 0.95, commander: 1.7, warden: 1.5, breacher: 2.4, bulwark: 2 };   // who has feelings at all, and how much it takes
export const fuehlt = (g) => MUT[g.art] !== undefined;
const RUF = {
  kontakt: ['Contact!', 'Eyes on him!', 'There he is!'], staunen: ['What the—', 'Behind us!', 'Where did he come from?'],
  flanke: ['Going round!', 'Cover me, flanking!'], hollow: ['Hollow on us!', 'Burn that thing!'],
  angst: ['I need cover!', 'He’s tearing us apart!', 'Fall back, fall back!'], gefallen: ['Man down!', 'We lost one!'],
};
export const BEFEHLE = {
  zurueck: 'He’s burning up! Fall back!', verteilen: 'He’s closing in! Spread out!', umgehen: 'He’s dug in. Flank him!', druck: 'Hold the line. Move up!', markieren: 'Mark him! Focus fire!', angriff: 'All units, on my mark. Now!',
};

export class Absprache {
  constructor(r) { this.r = r; this.uhr = 0; this.rufUhr = {}; this.kontakt = false; }
  sag(S, g, art) {   // a shout, not a choir: each kind at most every 6 s
    if (g.regel) return;   // the bosses of the Infinity mode do not chatter
    if (S.zeit < (this.rufUhr[art] ?? -1)) return;
    this.rufUhr[art] = S.zeit + 6; const L = RUF[art]; S.e.push({ typ: 'ruft', g, text: L[Math.floor(this.r() * L.length)] });
  }
  // every half second: pass on where you are
  plane(dt, S) {
    if ((this.uhr -= dt) > 0) return; this.uhr = ABSPRACHE.takt;
    const T = S.gegner.filter((g) => g.a.aegis && !g.a.hollow && !g.boss && g.leben > 0 && g.zustand === 'jagt' && !(g.verwirrt > 0));
    if (!T.length) { this.kontakt = false; return; }
    const chef = T.some((g) => g.art === 'commander'), weit = chef ? ABSPRACHE.meldenMit : ABSPRACHE.melden;
    for (const g of T) if (g.sieht && !(g.staunt > 0)) {
      if (!this.kontakt && T.length > 1 && fuehlt(g)) { this.kontakt = true; this.sag(S, g, 'kontakt'); }
      for (const o of T) if (o !== g && !o.sieht && Math.hypot(o.k.x - g.k.x, o.k.z - g.k.z) < weit) { o.gewarnt = true; o.gemeldet = Math.max(o.gemeldet || 0, 1); }
    }
  }
  // GODSLAYER: everybody at once, from everywhere. Troopers and Marksmen fire on the same beat, Hounds and Breachers follow in the gap
  angriff(S, trupp) {
    S.sturmUhr = 3.2;
    trupp.forEach((o, i) => {
      if (zieltGerade(o) || o.az === 'reparieren') return; o.angst = 0;
      if (o.art === 'trooper' || o.art === 'marksman') o.feuerUhr = 1.1; else if (o.art === 'hound') { o.seit = i % 2 ? 1 : -1; o.feuerUhr = 1.7 + (i % 3) * 0.3; } else if (o.art === 'breacher') o.feuerUhr = 2;
    });
  }
  // what the Commander reads from you, most urgent first; null: nothing special
  lese(S, trupp, sp) {
    if (S.heldGlut) return 'zurueck';
    if (trupp.some((o) => Math.hypot(o.k.x - sp.x, o.k.z - sp.z) < ABSPRACHE.nah && o.art !== 'hound' && o.art !== 'breacher')) return 'verteilen';
    if (S.lager > ABSPRACHE.lagern) return 'umgehen';
    return null;
  }
  // a new situation makes him speak up early, but never the same order twice in a row that way
  eilt(S, g, trupp, sp) { const n = trupp.length && this.lese(S, trupp, sp); return !!n && n !== g.letzter && S.zeit - (g.befahl ?? -9) > ABSPRACHE.eilig; }
  befehl(S, g, trupp, sp) {
    let art = this.lese(S, trupp, sp);
    if (art === 'umgehen' && g.letzter === art) art = null;   // flanking did not get you out: something else
    if (!art) { g.befehlNr = (g.befehlNr || 0) + 1; art = klug(S, 4) && trupp.length > 1 && g.befehlNr % 2 ? 'angriff' : (klug(S, 4) ? g.befehlNr % 4 : g.befehlNr % 2) && g.sieht ? 'markieren' : 'druck'; }
    g.letzter = art; g.befahl = S.zeit;
    S.e.push({ typ: 'ruft', g, text: BEFEHLE[art], befehl: art });
    if (art === 'markieren') { S.markiert = g.a.markiert; S.e.push({ typ: 'markiert', g, t: g.a.markiert }); return art; }
    if (art === 'angriff') { for (const o of trupp) { o.befehl = { art, t: ABSPRACHE.befehlHaelt }; o.gewarnt = true; } this.angriff(S, trupp); return art; }
    trupp.forEach((o, i) => {
      o.befehl = { art, t: ABSPRACHE.befehlHaelt }; o.gewarnt = true;
      if (o.art === 'hound') { o.seit = i % 2 ? 1 : -1; if (art === 'zurueck') o.feuerUhr = Math.max(o.feuerUhr, 1.5); return; }
      if (o.art === 'marksman') { if (!zieltGerade(o)) { o.umzug = true; o.hochUhr = 0; } return; }      // up to a high place
      if (o.art === 'trooper' || o.art === 'engineer') { if (art === 'umgehen' && o.art === 'trooper') o.umUhr2 = 6; o.stelle = null; o.stelleUhr = i * 0.2; }   // they leave one after another
    });
    return art;
  }
}
// --- feelings
export function angst(S, g, wieviel) {
  if (!fuehlt(g) || g.boss) return;
  const gefuehrt = S.gegner.some((o) => o !== g && o.art === 'commander' && o.leben > 0 && Math.hypot(o.k.x - g.k.x, o.k.z - g.k.z) < ABSPRACHE.meldenMit);
  g.angst = (g.angst || 0) + wieviel * (gefuehrt ? ABSPRACHE.fuehrung : 1) / MUT[g.art];
}
// hit before it ever saw you: that is a surprise, too
export function ueberrascht(S, g) {
  if (!fuehlt(g) || g.gesehen || g.gewarnt || g.staunte || g.zustand !== 'jagt') return;
  g.staunte = true; g.gesehen = true; g.staunt = ABSPRACHE.staunen; zu(g, 'staunt', ABSPRACHE.staunen); S.absprache.sag(S, g, 'staunen'); ton(S, g, 'wanken');
}
// one tick; returns the movement while a feeling has the upper hand, else null
export function gefuehl(S, g, dt, sp, extra, weit) {
  if (g.befehl && (g.befehl.t -= dt) <= 0) g.befehl = null;
  if (!fuehlt(g)) return null;
  const A = ABSPRACHE, zuDir = blickZu(g.k.x, g.k.z, sp.x, sp.z);
  if (g.erstmals) { g.erstmals = false; if (weit < A.staunWeit && !g.gewarnt) { g.gesehen = false; ueberrascht(S, g); g.gesehen = true; } }
  if (g.staunt > 0) {   // a step back, weapon not up yet
    g.staunt -= dt; if (g.staunt <= 0) { zu(g, 'erholt', 0); g.feuerUhr = Math.max(g.feuerUhr, 0.5); }
    const h = hinzu(g.k, sp.x, sp.z, -1.4); return { vx: h.vx, vz: h.vz, schaut: zuDir };
  }
  if (g.nackt && !g.nacktAngst) { g.nacktAngst = true; angst(S, g, A.nackt); }
  if (S.heldGlut && g.sieht && weit < 11) angst(S, g, A.glut * dt);
  g.angst = Math.max(0, (g.angst || 0) - A.abbau * dt); g.fluchtUhr = (g.fluchtUhr || 0) - dt;
  if (g.furcht > 0) {
    g.furcht -= dt; g.fluchtSchritt = (g.fluchtSchritt || 0) - dt;
    if (g.furcht <= 0) { g.angst = 0; g.fluchtUhr = A.fluchtPause; g.stelle = null; zu(g, 'erholt', 0); g.feuerUhr = Math.max(g.feuerUhr, 0.8); return null; }
    if (!g.stelle && g.fluchtSchritt <= 0) { g.fluchtSchritt = 0.5; g.stelle = deckungsPlatz(S, g, sp, extra); }
    const h = g.stelle ? hinzu(g.k, g.stelle.x, g.stelle.z, g.a.tempo * 1.35) : hinzu(g.k, sp.x, sp.z, -g.a.tempo * 1.35);
    if (g.stelle && h.l < 0.6) { g.duckt = true; return { vx: 0, vz: 0, schaut: zuDir }; }   // made it: head down until it has calmed
    g.duckt = false; return { vx: h.vx, vz: h.vz, schaut: blickZu(0, 0, h.vx, h.vz) };
  }
  if (g.angst >= 1 && g.fluchtUhr <= 0 && !zieltGerade(g) && !g.fest && !g.seil && (g.at <= 0 || g.az === 'erholt') && S.gegner.filter((o) => o.furcht > 0).length < A.zugleich) {
    g.furcht = A.flucht; g.stelle = null; g.strahl = null; g.heilZiel = null; zu(g, 'flieht', A.flucht); S.absprache.sag(S, g, 'angst');
  }
  return null;
}
