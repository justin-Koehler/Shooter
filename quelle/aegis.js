// AEGIS and Hollow (Report.md, chapter 6): Trooper, Bulwark, Hound, Engineer (with its turret) and Drifter as pure rules.
// Every tick: perceive → decide → attack → move. Each attack is announced (g.warn / g.linie / g.riss), then happens, then the
// robot recovers. The picture (aegisbild.js) draws exactly these fields, so what you see is what the rules do.
// Hooked into Schlacht (gegner.js); the old Steel Legion robots do not use any of this. Goliath: goliath.js.
import { GRENZE } from './plan.js';
import { SCHUETZEN, freiSchuss, zufallIn, norm, blickZu, zu, ton, zieltGerade, frei, gerade, treffeSpieler, vonVorn, wahrnehmen, denkTakt, wegZiel, hinzu, deckungsPlatz, schuetzen, zieleAn, zieleUndFeuere } from './aegiskern.js';
import { ELITE_ARTEN, ELITE_DENKEN, eliteTreffer, gedaempft } from './elite.js';
import { angst, ueberrascht, gefuehl, ABSPRACHE } from './absprache.js';
import { HOLLOW_ARTEN, HOLLOW_DENKEN, hollowTreffer, hollowTod } from './hollow.js';
import { klug, kombi, ELITEN } from './schwierigkeit.js';
export { gedaempft, SCHUETZEN, blickZu, frei, gerade, vonVorn, deckungsPlatz };

const G = 20;   // gravity of kollision.js
// lager: seconds you stand still before a Trooper throws · flug: warning time · pause: between two grenades of the whole squad
export const GRANATE = { lager: 4, flug: 1.5, r: 3, schaden: 18, pause: 9 };
// Test values (Report: "Zahlen für Spieltests"): all in one place, times in seconds, distances in metres.
export const AEGIS_ARTEN = {
  // standard rifleman: aims (red line), short burst, then changes cover
  trooper: { leben: 120, salven: 2, vorsicht: 1.5, ruestung: 30, tempo: 4.2, r: 0.45, h: 1.9, geduckt: 1.25, reichweite: 38, halte: 15, schaden: 6, salve: 4, takt: 0.12, bolzen: 46, streu: 0.016, punkte: 120, kopf: 2,
    zielen: 0.75, fest: 0.2, pause: [1.2, 2.2] },
  // shield bearer: covers a small squad from the front; turns slowly, opens up when it attacks
  bulwark: { leben: 300, schirm: 450, ruestung: 80, tempo: 2.7, r: 0.6, h: 2.1, reichweite: 22, halte: 7, schaden: 7, salve: 3, takt: 0.16, bolzen: 42, streu: 0.02, punkte: 220, kopf: 1.6,
    drehen: 1.6, schildWinkel: 0.35, schildDurch: 0.06, haltung: 100, haltungVoll: 25, bruch: 2.8, zielen: 0.85, fest: 0.2, stossen: 0.65, stossWeit: 3.1, stossSchaden: 16, offen: 1.4, pause: [2.0, 3.2], knall: 1.4 },
  // four-legged robot: circles in from the side, crouches, leaps at a marked spot, then has to catch itself
  hound: { leben: 80, versatz: 0.45, huepfen: 7.6, tempo: 8.2, r: 0.5, h: 1.05, reichweite: 40, schaden: 14, punkte: 130, kopf: 1, kreis: 6.5, sprungAb: 3, sprungBis: 10.5, ducken: 0.7, fest: 0.14, flug: 0.55, rutschen: 1.0, pause: [1.4, 2.6], zugleich: 2 },
  // technician: repairs damaged units along a visible beam, puts up one turret at a time, carries no gun
  engineer: { leben: 175, wecken: 2.4, weckPause: 14, weckWeit: 12, ruestung: 20, tempo: 4.0, r: 0.45, h: 1.75, geduckt: 1.25, reichweite: 40, halte: 21, schaden: 0, punkte: 200, kopf: 2, heilt: 45, heilWeit: 14, ansetzen: 0.5, schreck: 28, gestoert: 1.6, aufstellen: 1.6, geraetPause: 14 },
  // the engineer's device: slow, short-lived, falls apart soon after its owner
  turm: { leben: 80, tempo: 0, r: 0.4, h: 1.15, reichweite: 26, schaden: 4, salve: 3, takt: 0.14, bolzen: 40, streu: 0.02, punkte: 60, kopf: 1, zielen: 0.8, fest: 0.2, pause: [1.4, 2.0], dauer: 18, waise: 3, knall: 0.6 },
  // Hollow: steps through a visible rift next to you, pauses on arrival, then strikes
  drifter: { leben: 90, tempo: 3.3, r: 0.42, h: 2.25, reichweite: 40, schaden: 17, punkte: 160, kopf: 1.6, hollow: true, nah: 2.1, hieb: 0.5, erholung: 1.1, riss: 0.9, austritt: 0.5, rissAb: 6, rissBis: 24, rissPause: [4, 6.5] },
  ...ELITE_ARTEN, ...HOLLOW_ARTEN,
  goliath: { leben: 4200, tempo: 3, r: 1.7, h: 5.4, reichweite: 60, schaden: 9, bolzen: 62, streu: 0.004, punkte: 3000, kopf: 1, kern: 1, schwer: true, knall: 5 },
};
for (const a of Object.values(AEGIS_ARTEN)) a.aegis = true;

// --- hits: shield, light pushes. Returns the damage that goes on into Schlacht.treffe, and the push it should apply.
// teamwork (Justin: enemies work together): one goes round you when you dig in, and AEGIS shoots the Hollow that come too close
export const FLANKE = { lager: 2.5, pause: 12, dauer: 6, weit: 30 };
export const FEHDE = { weit: 9, heldAb: 9, dauer: 1.8, pause: 7, anteil: 0.3, rest: 0.25 };   // they wear each other down, the kill stays yours
function flanke(S, g) {
  if (!(S.lager > FLANKE.lager) || g.umUhr2 > 0 || S.zeit - (S.flankZeit ?? -99) < FLANKE.pause) return;
  const T = S.gegner.filter((o) => o.art === 'trooper' && o.leben > 0 && o.zustand === 'jagt'); if (T.length < 2 || T[T.length - 1] !== g) return;
  S.flankZeit = S.zeit; g.umUhr2 = FLANKE.dauer; g.stelle = null; g.stelleUhr = 0; S.absprache.sag(S, g, 'flanke');
}
const beisst = (o, max) => { const w = Math.min((o.max || o.a.leben) * FEHDE.anteil, o.leben - (o.max || o.a.leben) * FEHDE.rest); if (w > 0) { o.leben -= w; o.zuck = { t: 0.22, teil: null, s: 1, f: 1 }; } };
// true while it is busy with a Hollow
function fehde(S, g, m, weit) {
  const k = g.k;
  if (g.az !== 'fehde') {
    if (weit < FEHDE.heldAb || g.still || S.zeit - (g.fehdeZeit ?? -99) < FEHDE.pause) return false;
    const o = S.gegner.find((q) => q.a.hollow && !q.boss && q.leben > (q.max || q.a.leben) * FEHDE.rest && q.zustand === 'jagt' && Math.hypot(q.k.x - k.x, q.k.z - k.z) < FEHDE.weit && S.raum.sicht(k.x, k.y + 1.5, k.z, q.k.x, q.k.y + q.a.h * 0.6, q.k.z));
    if (!o) return false;
    g.fehdeZeit = S.zeit; zu(g, 'fehde', FEHDE.dauer); g.fehde = o; g.stelle = null; S.absprache.sag(S, g, 'hollow'); ton(S, g, 'laden');
  }
  const o = g.fehde; m.vx = m.vz = 0;
  if (!o || o.leben <= 0) { g.fehde = null; zu(g, 'wechsel', 0); return false; }
  m.schaut = blickZu(k.x, k.z, o.k.x, o.k.z); g.linie = { x: o.k.x, y: o.k.y + o.a.h * 0.6, z: o.k.z, f: 1, fest: true };
  if (g.at <= 0) { beisst(o); beisst(g); g.fehde = null; g.linie = null; zu(g, 'wechsel', 0); }
  return true;
}
export function schildZu(g) { return g.art === 'bulwark' && g.schirm !== 0 && g.az !== 'gebrochen' && g.az !== 'offen' && g.az !== 'zielen' && g.az !== 'salve' && !(g.offen > 0) && !(g.starr > 0); }
export function aegisTreffer(S, g, schaden, wucht, stoss, teil) {
  if (g.a.schwer) return { schaden, stoss: null };
  ueberrascht(S, g);
  // a Warden's field: blasts and powers from outside arrive at half strength (rifle rounds and close blows do not care)
  if (wucht >= 2 && S._held && Math.hypot(S._held.x - g.k.x, S._held.z - g.k.z) > 4) { const d = gedaempft(S, g.k.x, g.k.z); if (d < 1) { schaden *= d; if (stoss) stoss = { x: stoss.x * d, z: stoss.z * d, y: (stoss.y || 0) * d }; S.e.push({ typ: 'gedaempft', g }); } }
  if (schildZu(g) && vonVorn(g, stoss, S._held, g.a.schildWinkel)) {
    // the shield takes it; enough force breaks its stance (axe, fists, blasts), bullets wear down the shield itself
    g.haltung = (g.haltung ?? g.a.haltung) - schaden * (wucht >= 2 ? 0.25 : 0.1) * wucht; g.haltungUhr = 2; g.schildBlitz = 0.12;
    if (g.schirm === undefined) g.schirm = g.a.schirm;
    g.schirm = Math.max(0, g.schirm - schaden);
    S.e.push({ typ: 'schildBlock', g });
    if (g.schirm <= 0) { zu(g, 'gebrochen', 1.2); S.e.push({ typ: 'schildWeg', g }); ton(S, g, 'bruch'); return { schaden: schaden * g.a.schildDurch, stoss: null, block: true }; }   // shot to pieces: from now on it fights without
    if (g.haltung <= 0) { g.haltung = g.a.haltung; zu(g, 'gebrochen', g.a.bruch); S.e.push({ typ: 'schildBruch', g }); ton(S, g, 'bruch'); }
    return { schaden: schaden * g.a.schildDurch, stoss: null, block: true };
  }
  const e = eliteTreffer(S, g, schaden, wucht, stoss, teil) || hollowTreffer(S, g, schaden, wucht, teil), kern = !!(e && e.kern);
  if (e) schaden = e.schaden;
  // counter moves: hit a leaper in the air and it drops; put enough into an open rift and it collapses
  if (schaden > 0 && g.az === 'sprung' && (g.art === 'hound' || g.art === 'crawler' || g.art === 'splitter')) kontern(S, g, 1.2, 'abgefangen');
  else if (g.az === 'riss' && g.art === 'drifter' && (g.rissSchaden = (g.rissSchaden || 0) + schaden) >= 25) { kontern(S, g, 1.6, 'rissBruch'); g.rissUhr = 5; }
  // it flinches where it was hit (picture: aegisfigur.js)
  if (schaden > 3) { const s = stoss ? Math.sign(stoss.x * Math.cos(g.gier) - stoss.z * Math.sin(g.gier)) || 1 : 1; g.zuck = { t: 0.22, teil, s, f: Math.min(1, schaden / 45) }; }
  if (g.art === 'engineer') g.schreck = (g.schreck || 0) + schaden;
  if (g.art === 'turm') return { schaden, stoss: null };
  if (g.art === 'breacher' && g.az === 'sturm') return { schaden, stoss: null, kern };   // nothing light stops a charge
  // a light hit only nudges it; it must not switch the whole robot off (a hard one throws it, see Schlacht)
  if (stoss && Math.hypot(stoss.x, stoss.z) < 4) { g.schub = { x: stoss.x, z: stoss.z, t: 0.2 }; stoss = null; }
  return { schaden, stoss, kern };
}

function kontern(S, g, t, typ) {
  zu(g, 'wankt', t); g.offen = t; g.flug = g.landung = g.riss = g.schritt = null; g.feuerUhr = t + 0.6;
  S.e.push({ typ, g }); ton(S, g, 'wanken');
}

// one of them fell (called by Schlacht): what that does to the others
export function aegisTod(S, g) {
  hollowTod(S, g);
  if (g.art === 'hound' && !g.geweckt) { S.wracks.push({ art: 'hound', x: g.k.x, y: g.k.y, z: g.k.z, t: 14 }); if (S.wracks.length > 6) S.wracks.shift(); }   // an Engineer can bring it back once
  if (g.a.hollow || g.art === 'turm') return;
  let n = 0;
  for (const o of S.gegner) {
    if (o === g || o.leben <= 0 || !o.a.aegis || o.a.hollow || o.boss || Math.hypot(o.k.x - g.k.x, o.k.z - g.k.z) > (g.a.weit || 12)) continue;
    if (g.art === 'commander') { o.verwirrt = g.a.verwirrt; o.umgeht = 0; o.umUhr2 = 0; o.befehl = null; o.stelle = null; n++; }   // the order dies with him
    else if (o.art === 'trooper' && o.az !== 'zielen' && o.az !== 'salve') { o.schock = 0.9 + S.r() * 0.5; o.stelle = null; }   // a comrade falls: head down, then a new place
  }
  if (!g.boss) { let ruf = null; for (const o of S.gegner) if (o !== g && o.leben > 0 && o.a.aegis && !o.a.hollow && Math.hypot(o.k.x - g.k.x, o.k.z - g.k.z) < 14) { angst(S, o, ABSPRACHE.tod); if (o.art === 'trooper') ruf = o; } if (ruf) S.absprache.sag(S, ruf, 'gefallen'); }
  if (g.merkmal === 'vengeful') for (const o of S.gegner) if (o !== g && o.leben > 0 && o.a.aegis && !o.boss && Math.hypot(o.k.x - g.k.x, o.k.z - g.k.z) < 16) { o.angst = 0; o.schock = 0; o.feuerUhr = Math.min(o.feuerUhr, 0.4); }
  if (g.art === 'commander') { S.markiert = 0; if (n) S.e.push({ typ: 'verwirrt', g, n }); }
}

// GODSLAYER: Troopers work in two halves that swap every six seconds: one moves around you, the other keeps your head down
const amZug = (S, g) => (g.nr + Math.floor(S.zeit / 6)) % 2 === 0;

const DENKEN = {
  trooper(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    g.duckt = false; g.umgeht = g.umUhr2 > 0 ? 5 : klug(S, 4) ? (amZug(S, g) ? 6 : 0) : klug(S, 3) ? (g.nr % 2 ? 4 : 1.5) : 0;   // up to HERO only on order, then on their own
    const paar = klug(S, 4) && S.gegner.some((o) => o !== g && o.art === 'trooper' && o.leben > 0), laeuft = paar && amZug(S, g);
    if (paar && g.haelfte !== laeuft) { g.haelfte = laeuft; if (laeuft && !zieltGerade(g)) { g.stelle = null; g.stelleUhr = 0; } else g.feuerUhr = Math.min(g.feuerUhr, 0.4); }
    const nackt = a.ruestung && !(g.ruestung > 0);   // without its armour it gets careful: longer pauses, farther away, close to the others
    if (zieltGerade(g)) {
      if (zieleUndFeuere(S, g, dt, sp)) {
        g.feuerUhr = zufallIn(S.r, a.pause) * (nackt ? a.vorsicht : 1);
        if (nackt || (g.salvenZahl = (g.salvenZahl || 0) + 1) >= a.salven) { g.salvenZahl = 0; g.gewechselt = true; if (!paar || laeuft) g.stelle = null; } else g.feuerUhr *= 0.6;
        if (paar && !laeuft) g.feuerUhr *= 0.6;   // covering fire while the others move   // two bursts, then a new place
        zu(g, 'wechsel', 0);
      }
      return m;
    }
    if (g.az === 'granate') {   // thrown at the spot where you have been standing: get out of the ring
      const Z = g.wurf; g.warn = { art: 'kreis', x: Z.x, z: Z.z, y: Z.y, r: GRANATE.r, f: 1 - Math.max(0, g.at) / g.atVoll };
      if (g.at <= 0) {
        S.e.push({ typ: 'explosion', x: Z.x, y: Z.y + 0.4, z: Z.z, radius: GRANATE.r });
        if (Math.hypot(sp.x - Z.x, sp.z - Z.z) < GRANATE.r && Math.abs(sp.y - Z.y) < 2 && S.raum.sicht(Z.x, Z.y + 0.4, Z.z, sp.x, sp.y + sp.h * 0.6, sp.z, extra)) treffeSpieler(S, g, sp, GRANATE.schaden, 'explosion');
        g.wurf = null; g.feuerUhr = 1; zu(g, 'wechsel', 0);
      }
      return m;
    }
    if (g.schock > 0) { g.schock -= dt; g.duckt = true; return m; }
    if (fehde(S, g, m, weit)) return m;
    flanke(S, g);
    if (klug(S, 1) && S.lager > GRANATE.lager && weit > 7 && weit < 26 && g.sieht && g.gewechselt && g.stelle && g.dort > 1.2 && !g.still && S.zeit - (S.granatZeit ?? -99) > GRANATE.pause) {
      S.granatZeit = S.zeit; g.wurf = { x: sp.x, y: sp.y, z: sp.z }; zu(g, 'granate', GRANATE.flug); ton(S, g, 'laden'); return m;
    }
    g.feuerUhr -= dt; g.stelleUhr = (g.stelleUhr || 0) - dt;
    if (!g.sieht && !(g.stelle && g.blind < 3)) { g.stelle = null; const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    if (!g.stelle && g.stelleUhr <= 0) { g.stelle = deckungsPlatz(S, g, sp, extra); g.stelleUhr = 0.6; g.dort = 0; g.wegAlt = 4; }
    if (g.stelle) {
      const h = hinzu(k, g.stelle.x, g.stelle.z, a.tempo * 1.15);
      g.wegAlt -= dt;
      if (h.l > 0.5 && g.wegAlt > 0) { m.vx = h.vx; m.vz = h.vz; if (h.l > 2.5) m.schaut = blickZu(k.x, k.z, g.stelle.x, g.stelle.z); return m; }
      g.dort += dt; g.duckt = g.stelle.deckung && g.feuerUhr > 0;
      if (weit < (nackt ? 8 : 5.5) || g.dort > 5) { g.stelle = null; g.stelleUhr = 0; }   // too close, or no shot from here
    } else if (weit > a.halte) { const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); m.vx = h.vx; m.vz = h.vz; }
    if (g.feuerUhr <= 0 && g.sieht && weit < a.reichweite && !g.still) { if (freiSchuss(S)) zieleAn(S, g); else g.feuerUhr = 0.25 + S.r() * 0.4; }
    return m;
  },

  bulwark(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    if (g.haltung === undefined) g.haltung = a.haltung;
    if (g.haltungUhr > 0) g.haltungUhr -= dt; else g.haltung = Math.min(a.haltung, g.haltung + a.haltungVoll * dt);
    if (g.az === 'gebrochen' || g.az === 'offen') { m.schaut = g.gier; if (g.at <= 0) { zu(g, 'schirm', 0); g.feuerUhr = zufallIn(S.r, a.pause); } return m; }
    if (g.az === 'stossen') {
      // shield bash: the arc in front is marked; step back or to the side
      if (g.at < 0.15) m.schaut = g.gier;   // stops turning for the last moment
      g.warn = { art: 'bogen', x: k.x, z: k.z, r: a.stossWeit, winkel: g.gier, f: 1 - Math.max(0, g.at) / g.atVoll };
      if (g.at <= 0) {
        const dg = Math.abs(norm(blickZu(k.x, k.z, sp.x, sp.z) - g.gier));
        ton(S, g, 'stoss');
        if (weit < a.stossWeit + sp.r && dg < 1.0 && Math.abs(sp.y - k.y) < 1.8) treffeSpieler(S, g, sp, a.stossSchaden, 'schlag');
        zu(g, 'offen', a.offen);
      }
      return m;
    }
    if (zieltGerade(g)) { if (zieleUndFeuere(S, g, dt, sp)) { zu(g, 'schirm', 0); g.feuerUhr = zufallIn(S.r, a.pause); } return m; }
    // walk: between the player and the squad it covers; alone it closes in, step by step
    g.feuerUhr -= dt;
    let n = 0, mx = 0, mz = 0; const reihe = S.gegner.filter((o) => o.art === 'bulwark' && o.leben > 0 && Math.hypot(o.k.x - k.x, o.k.z - k.z) < 14), q = (reihe.indexOf(g) - (reihe.length - 1) / 2) * 1.9;   // several of them stand shield to shield
    // up to HERO it covers itself (others may still hide behind it), LEGEND puts it in front of the squad, GODSLAYER in front of whoever matters most
    const wert = klug(S, 4) ? { engineer: 1, marksman: 1 } : { trooper: 1, engineer: 1 };
    const zaehle = (W) => { for (const o of S.gegner) if (o !== g && o.leben > 0 && W[o.art] && Math.hypot(o.k.x - k.x, o.k.z - k.z) < (klug(S, 4) ? 24 : 16) && Math.abs(o.k.y - k.y) < 3) { n++; mx += o.k.x; mz += o.k.z; } };
    if (klug(S, 3)) { zaehle(wert); if (!n && klug(S, 4)) zaehle({ trooper: 1 }); } g.deckt = n;
    if (!g.sieht) { const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    if (n) {
      mx /= n; mz /= n;
      const l = Math.hypot(sp.x - mx, sp.z - mz) || 1, vor = Math.min(3.5, l * 0.45), h = hinzu(k, mx + (sp.x - mx) / l * vor - (sp.z - mz) / l * q, mz + (sp.z - mz) / l * vor + (sp.x - mx) / l * q, a.tempo);
      if (h.l > (reihe.length > 1 ? 0.4 : 0.8)) { m.vx = h.vx; m.vz = h.vz; }
    } else if (weit > a.halte) { const h = hinzu(k, sp.x, sp.z, a.tempo * 0.8); m.vx = h.vx; m.vz = h.vz; }
    if (g.feuerUhr <= 0 && !g.still && Math.abs(norm(m.schaut - g.gier)) < 0.3) {
      if (weit < a.stossWeit) { zu(g, 'stossen', a.stossen); ton(S, g, 'ausholen'); }
      else if (weit < a.reichweite) { if (freiSchuss(S)) zieleAn(S, g); else g.feuerUhr = 0.4; }
    } else if (weit < 2.4 && g.feuerUhr > 0.5) g.feuerUhr = 0.5;   // standing in its face does not buy time
    return m;
  },

  hound(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k;
    if (g.az === 'ducken') {
      if (!g.landung || g.at > a.fest) {   // where it will come down; stands still for the last moment
        const x = sp.x + (sp.vx || 0) * 0.2, z = sp.z + (sp.vz || 0) * 0.2, l = Math.hypot(x - k.x, z - k.z) || 1, d = Math.min(l, a.sprungBis);
        g.landung = { x: k.x + (x - k.x) / l * d, z: k.z + (z - k.z) / l * d };
      }
      g.warn = { art: 'kreis', x: g.landung.x, z: g.landung.z, r: 1.35, f: 1 - Math.max(0, g.at) / g.atVoll };
      if (g.at <= 0) {
        const L = g.landung; g.landung = null; zu(g, 'sprung', a.flug); g.traf = false;
        g.flug = { vx: (L.x - k.x) / a.flug, vz: (L.z - k.z) / a.flug, x: L.x, z: L.z }; k.vy = G * a.flug / 2; k.boden = false; ton(S, g, 'sprung');
      }
      return { vx: 0, vz: 0, schaut: g.landung ? blickZu(k.x, k.z, g.landung.x, g.landung.z) : g.gier };
    }
    if (g.az === 'sprung') {
      g.warn = { art: 'kreis', x: g.flug.x, z: g.flug.z, r: 1.35, f: 1 };
      if (!g.traf && weit < a.r + sp.r + 0.45 && sp.y < k.y + a.h && sp.y + sp.h > k.y) { g.traf = true; treffeSpieler(S, g, sp, a.schaden, 'schlag'); }
      if (g.at <= 0 || (k.boden && g.at < a.flug - 0.2)) { zu(g, 'rutschen', a.rutschen); g.feuerUhr = zufallIn(S.r, a.pause) * (S.lager > 2.5 ? 0.5 : 1); g.seit = -g.seit; return { vx: 0, vz: 0, schaut: g.gier }; }
      return { vx: g.flug.vx, vz: g.flug.vz, schaut: g.gier, luft: true };
    }
    if (g.az === 'rutschen') { const f = Math.max(0, g.at / a.rutschen - 0.5) * 1.2; if (g.at <= 0) { zu(g, 'kreisen', 0); if (S.lager < 2.5 && S.r() < 0.35 && (g.stelle = deckungsPlatz(S, g, sp, extra))) { if (g.stelle.deckung) zu(g, 'lauern', 2.6); else g.stelle = null; } } return { vx: (g.flug ? g.flug.vx : 0) * f, vz: (g.flug ? g.flug.vz : 0) * f, schaut: g.gier }; }
    g.feuerUhr -= dt;
    // now and then it breaks off and hides for a moment before it comes from another side
    if (g.az === 'lauern') {
      if (g.at <= 0 || weit < 4 || !g.stelle) { g.stelle = null; g.feuerUhr = Math.min(g.feuerUhr, 0.3); zu(g, 'kreisen', 0); }
      else { const h = hinzu(k, g.stelle.x, g.stelle.z, a.tempo); return h.l > 0.5 ? { ...h, schaut: blickZu(0, 0, h.vx, h.vz) } : { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) }; }
    }
    // a car or a low wall in the way: over it
    if (g.klemmt > 0.12 && k.boden && g.sieht) { k.vy = a.huepfen; k.boden = false; g.klemmt = 0; ton(S, g, 'huepfen'); }
    if (!g.sieht || weit > 24) { const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    // up to HERO it comes from the front, LEGEND circles in from the side, GODSLAYER shares out the directions around you
    let w = Math.atan2(k.x - sp.x, k.z - sp.z) + g.seit * (klug(S, 3) ? 0.75 : 0.3);
    if (klug(S, 4)) { const R = S.gegner.filter((o) => o.art === 'hound' && o.leben > 0); if (R.length > 1) { const w0 = Math.atan2(R[0].k.x - sp.x, R[0].k.z - sp.z), soll = w0 + R.indexOf(g) / R.length * 6.283; w += Math.max(-0.9, Math.min(0.9, norm(soll - w))); } }
    const h = hinzu(k, sp.x + Math.sin(w) * a.kreis, sp.z + Math.cos(w) * a.kreis, a.tempo * (weit < 9 ? 0.72 : 1));
    if (g.feuerUhr <= 0 && !g.still && weit > a.sprungAb && weit < a.sprungBis && Math.abs(sp.y - k.y) < 1.4) {
      let n = 0; for (const o of S.gegner) if (o.art === 'hound' && (o.az === 'ducken' || o.az === 'sprung')) n++;
      if (n < S.schwer.hunde && S.zeit - (S.houndZeit ?? -9) > a.versatz && gerade(S.raum, k, sp.x, sp.z, extra)) { S.houndZeit = S.zeit; zu(g, 'ducken', a.ducken); g.landung = null; ton(S, g, 'knurren'); kombi(S, g); return { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) }; }
      g.feuerUhr = 0.25;
    }
    return { ...h, schaut: blickZu(0, 0, h.vx, h.vz) };
  },

  engineer(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    g.duckt = false; g.strahl = null; g.schreck = Math.max(0, (g.schreck || 0) - 12 * dt);
    if (g.geraet && (g.geraet.leben <= 0 || g.geraet.zustand === 'weg')) g.geraet = null;
    if (g.az === 'gestoert') { if (g.at <= 0) zu(g, 'folgen', 0); return m; }
    if (g.az === 'aufstellen') {
      const fx = -Math.sin(g.gier), fz = -Math.cos(g.gier), x = k.x + fx * 1.3, z = k.z + fz * 1.3;
      g.warn = { art: 'kreis', x, z, r: 0.8, f: 1 - Math.max(0, g.at) / g.atVoll, still: true };
      if (g.schreck > a.schreck) { zu(g, 'gestoert', a.gestoert); g.schreck = 0; g.geraetUhr = 4; return m; }
      if (g.at <= 0) {
        if (frei(S.raum, x, z, AEGIS_ARTEN.turm, extra, k.y + 0.05)) {
          const t = S.setze('turm', x, z); t.k.y = k.y + 0.05; t.gier = g.gier; t.zustand = 'jagt'; t.besitzer = g; t.rest = t.a.dauer; t.fest = true; t.feuerUhr = 0.8; g.geraet = t;
          S.e.push({ typ: 'aufgestellt', g: t }); ton(S, t, 'aufbau');
        }
        g.geraetUhr = a.geraetPause; zu(g, 'folgen', 0);
      }
      m.schaut = g.gier; return m;
    }
    // a fallen Hound nearby: it can be started again, once – the beam to the wreck shows it
    if (g.az === 'wecken') {
      const w = g.wrack; m.schaut = blickZu(k.x, k.z, w.x, w.z);
      if (g.schreck > a.schreck || imStrahl(k, w, sp)) { zu(g, 'gestoert', a.gestoert); g.schreck = 0; g.weckUhr = 5; S.e.push({ typ: 'heilungAus', g }); return m; }
      g.strahl = { ort: { x: w.x, y: w.y + 0.4, z: w.z }, f: 0.5 + 0.5 * (1 - Math.max(0, g.at) / g.atVoll) };
      g.warn = { art: 'kreis', x: w.x, z: w.z, r: 0.9, f: 1 - Math.max(0, g.at) / g.atVoll, still: true };
      if (g.at <= 0) {
        const o = S.setze(w.art, w.x, w.z); o.k.y = w.y + 0.05; o.zustand = 'jagt'; o.leben = Math.round(o.max * 0.6); o.geweckt = true; o.feuerUhr = 1.5; S.e.push({ typ: 'aufgestellt', g: o }); ton(S, o, 'aufbau');
        S.wracks = S.wracks.filter((q) => q !== w); g.weckUhr = a.weckPause; zu(g, 'folgen', 0);
      }
      return m;
    }
    // repair: the most damaged unit in reach with a free line – a wall, a car or you standing in the beam stops it
    const reicht = (o) => o && o.leben > 0 && Math.hypot(o.k.x - k.x, o.k.z - k.z) < a.heilWeit && !imStrahl(k, o.k, sp) && S.raum.sicht(k.x, k.y + 1.2, k.z, o.k.x, o.k.y + o.a.h * 0.6, o.k.z, extra);
    const schildFehlt = (o) => (o.art === 'bulwark' && o.schirm !== undefined ? 1 - o.schirm / o.a.schirm : 0);
    const fehlt = (o) => Math.max(1 - (o.leben + (o.ruestung || 0)) / ((o.max || o.a.leben) + (o.a.ruestung || 0)), schildFehlt(o));
    if (g.az === 'reparieren') {
      const o = g.heilZiel;
      if (g.schreck > a.schreck || !reicht(o)) { const weg = o && o.leben > 0; zu(g, 'gestoert', weg ? a.gestoert : 0.4); g.schreck = 0; g.heilZiel = null; if (weg) S.e.push({ typ: 'heilungAus', g }); return m; }
      m.schaut = blickZu(k.x, k.z, o.k.x, o.k.z);
      g.strahl = { g: o, f: Math.min(1, 1 + -Math.max(0, g.at) / g.atVoll) };
      if (g.at <= 0) {
        const w = a.heilt * dt, l = Math.min(o.max - o.leben, w); o.leben += l; o.ruestung = Math.min(o.a.ruestung || 0, (o.ruestung || 0) + w - l);
        if (schildFehlt(o) > 0) { o.aufbau = (o.aufbau || 0) + w * 3; if (o.aufbau >= o.a.schirm * 0.5) { o.schirm = Math.min(o.a.schirm, o.schirm + o.aufbau); o.aufbau = 0; } }   // the shield comes back in one piece
        if (fehlt(o) < 0.01) { zu(g, 'folgen', 0); g.heilZiel = null; if (klug(S, 4)) { g.stelle = null; g.stelleUhr = 0; } }
      }
      return m;
    }
    g.heilUhr = (g.heilUhr || 0) - dt; g.geraetUhr = (g.geraetUhr ?? 3) - dt;
    if (g.heilUhr <= 0) {
      g.heilUhr = 0.4; let best = null, bw = 0.12;
      for (const o of S.gegner) if (o !== g && !o.boss && !o.a.schwarm && !o.a.hollow && fehlt(o) > 0.12) { const w = fehlt(o) + (klug(S, 3) && ELITEN.has(o.art) ? 1 : 0); if (w > bw && reicht(o)) { best = o; bw = w; } }   // LEGEND: wounded elites first
      if (best) { g.heilZiel = best; zu(g, 'reparieren', a.ansetzen); ton(S, g, 'reparatur'); return m; }
    }
    g.weckUhr = (g.weckUhr ?? 1) - dt;
    if (g.weckUhr <= 0 && !g.still && weit > 7) {
      g.weckUhr = 0.6; const w = S.wracks.find((q) => q.t < 13 && Math.hypot(q.x - k.x, q.z - k.z) < a.weckWeit && !S.gegner.some((o) => o.wrack === q && o.az === 'wecken') && S.raum.sicht(k.x, k.y + 1.2, k.z, q.x, q.y + 0.5, q.z, extra));
      if (w) { g.wrack = w; zu(g, 'wecken', a.wecken); ton(S, g, 'reparatur'); return m; }
    }
    if (weit < 5) { const h = hinzu(k, sp.x, sp.z, -a.tempo * 1.25); g.stelle = null; g.stelleUhr = 0.8; return { ...h, schaut: blickZu(0, 0, h.vx, h.vz) }; }   // no weapon: it runs
    if (!g.geraet && g.geraetUhr <= 0 && g.sieht && weit < 30 && !g.still) { zu(g, 'aufstellen', a.aufstellen); ton(S, g, 'ausholen'); return m; }
    // keep back, in cover, near the others
    if (!g.sieht && !(g.stelle && g.blind < 6)) { g.stelle = null; const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    g.stelleUhr = (g.stelleUhr || 0) - dt;
    if (g.stelleUhr <= 0 && (!g.stelle || weit < 9 || g.dort > (klug(S, 4) ? 2.2 : 7))) { g.stelle = deckungsPlatz(S, g, sp, extra); g.stelleUhr = 1; g.dort = 0; g.wegAlt = 4; }
    if (g.stelle) { const h = hinzu(k, g.stelle.x, g.stelle.z, a.tempo * 1.1); g.wegAlt -= dt; if (h.l > 0.5 && g.wegAlt > 0) { m.vx = h.vx; m.vz = h.vz; } else { g.dort += dt; g.duckt = g.stelle.deckung; } }
    else if (weit < 9) { const h = hinzu(k, sp.x, sp.z, -a.tempo); m.vx = h.vx; m.vz = h.vz; }
    return m;
  },

  turm(S, g, dt, sp, extra, weit) {
    g.rest -= dt;
    if (g.besitzer && g.besitzer.leben <= 0) { g.besitzer = null; g.rest = Math.min(g.rest, g.a.waise); }
    if (g.rest <= 0) { g.zustand = 'weg'; return { vx: 0, vz: 0, schaut: g.gier }; }
    const m = { vx: 0, vz: 0, schaut: g.sieht ? blickZu(g.k.x, g.k.z, sp.x, sp.z) : g.gier };
    if (zieltGerade(g)) { if (zieleUndFeuere(S, g, dt, sp)) { zu(g, 'wacht', 0); g.feuerUhr = zufallIn(S.r, g.a.pause); } return m; }
    g.feuerUhr -= dt;
    if (g.feuerUhr <= 0 && g.sieht && weit < g.a.reichweite) { if (freiSchuss(S)) zieleAn(S, g); else g.feuerUhr = 0.4; }
    return m;
  },

  drifter(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    if (g.az === 'riss') {
      g.riss.f = 1 - Math.max(0, g.at) / g.atVoll;
      g.warn = { art: 'riss', x: g.riss.x, z: g.riss.z, r: 1.1, f: g.riss.f };
      m.schaut = blickZu(k.x, k.z, g.riss.x, g.riss.z);
      if (g.at <= 0) {
        const R = g.riss;
        if (frei(S.raum, R.x, R.z, a, extra, k.y + 0.05)) { k.x = R.x; k.z = R.z; k.vy = 0; g.gier = blickZu(k.x, k.z, sp.x, sp.z); S.e.push({ typ: 'rissAustritt', g, x: k.x, z: k.z }); ton(S, g, 'rissAus'); }
        g.riss = null; g.rissUhr = zufallIn(S.r, a.rissPause); zu(g, 'austritt', a.austritt);
      }
      return m;
    }
    if (g.az === 'austritt' || g.az === 'erholung') { if (g.at <= 0) zu(g, 'jagen', 0); if (g.az === 'erholung') m.schaut = g.gier; return m; }
    if (g.az === 'hieb') {
      if (g.at < 0.15) m.schaut = g.gier;
      g.warn = { art: 'bogen', x: k.x, z: k.z, r: a.nah + 0.3, winkel: g.gier, f: 1 - Math.max(0, g.at) / g.atVoll };
      if (g.at <= 0) {
        ton(S, g, 'hieb');
        if (weit < a.nah + sp.r + 0.2 && Math.abs(norm(blickZu(k.x, k.z, sp.x, sp.z) - g.gier)) < 1.1 && Math.abs(sp.y - k.y) < 1.7) treffeSpieler(S, g, sp, a.schaden, 'schlag');
        zu(g, 'erholung', a.erholung);
      }
      return m;
    }
    g.rissUhr = (g.rissUhr ?? 1.5) - dt;
    if (weit < a.nah && g.sieht && Math.abs(sp.y - k.y) < 1.7 && !g.still) { zu(g, 'hieb', a.hieb); ton(S, g, 'ausholen'); return m; }
    if (g.rissUhr <= 0 && g.sieht && weit > a.rissAb && weit < a.rissBis && !g.still) {
      const o = rissOrt(S, g, sp, extra);
      if (o) { g.riss = { x0: k.x, z0: k.z, x: o.x, z: o.z, f: 0 }; zu(g, 'riss', a.riss); g.rissSchaden = 0; ton(S, g, 'riss'); return m; }
      g.rissUhr = 0.6;
    }
    const z = g.sieht ? sp : wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo);
    return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) };
  },
  ...ELITE_DENKEN, ...HOLLOW_DENKEN,
};

// does the player stand in the repair beam?
export function imStrahl(a, b, sp) {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, u = ((sp.x - a.x) * dx + (sp.z - a.z) * dz) / l2;
  return u > 0.05 && u < 0.95 && Math.hypot(a.x + dx * u - sp.x, a.z + dz * u - sp.z) < sp.r + 0.35;
}
// the far end of a rift: beside the player and in view, never straight behind – the way back stays free
export function rissOrt(S, g, sp, extra) {
  const vor = sp.dx !== undefined ? Math.atan2(sp.dx, sp.dz) : Math.atan2(g.k.x - sp.x, g.k.z - sp.z);
  for (let i = 0; i < 8; i++) {
    const seite = (i + g.nr) % 2 ? 1 : -1, w = vor + seite * (0.6 + S.r() * 0.9), d = 3.8 + S.r() * 1.4, x = sp.x + Math.sin(w) * d, z = sp.z + Math.cos(w) * d;
    if (frei(S.raum, x, z, g.a, extra, g.k.y + 0.05) && S.raum.sicht(sp.x, sp.y + 1.2, sp.z, x, g.k.y + 0.9, z, extra)) return { x, z };
  }
  return null;
}

// --- one tick of one robot. Schlacht has already handled landing, stun, throws, fire and death.
// Two parts: denke (perceive, decide, attack) runs less often the farther away it is; the body moves every tick.
export function aegisSchritt(S, g, dt, sp, extra) {
  const a = g.a, k = g.k, weit = Math.hypot(sp.x - k.x, sp.z - k.z) || 0.001;
  g.denkUhr = (g.denkUhr ?? (g.nr % 7) * 0.013) + dt;
  let m = g.schritt;
  if (!m || g.az === undefined || S.tick - g.tickAlt > 1 || g.denkUhr >= denkTakt(g, weit) - 1e-4) { m = g.schritt = denke(S, g, Math.min(0.5, g.denkUhr), sp, extra, weit); g.denkUhr = 0; }
  g.tickAlt = S.tick;
  bewege(S, g, dt, m, extra);
}
function denke(S, g, dt, sp, extra, weit) {
  const a = g.a, k = g.k, N = S.schwer; g.warnF = N.warn;
  if (g.az === undefined) { zu(g, 'neu', 0); g.feuerUhr = 0.8 + S.r() * 1.4; }
  else if (S.tick - g.tickAlt > 1) { if (g.az !== 'gebrochen') zu(g, g.art === 'bulwark' ? 'offen' : 'erholt', 0.4); g.riss = g.landung = g.wand = g.decke = g.seil = g.strahl = null; g.salve = 0; g.feuerUhr = Math.max(g.feuerUhr, 0.6); }   // stunned or thrown: the attack is off
  g.at -= dt;
  if (g.schildBlitz > 0) g.schildBlitz -= dt;
  wahrnehmen(S, g, dt, sp, weit);
  if (g.erstmals && N.reaktion && !g.reagiert) { g.reagiert = true; g.feuerUhr = Math.max(g.feuerUhr, N.reaktion * (0.8 + S.r() * 0.5)); }   // softer levels: a moment to react after it has seen you
  const uhr0 = g.feuerUhr;
  if (g.zuck && (g.zuck.t -= dt) <= 0) g.zuck = null;
  if (g.verwirrt > 0) g.verwirrt -= dt; if (g.umUhr2 > 0) g.umUhr2 -= dt;
  // badly hit for the first time: it stumbles and has to find its balance – whatever it was about to do is off
  if (!g.wankte && !a.hollow && g.art !== 'turm' && g.leben < g.max * 0.4) { g.wankte = true; if (g.az !== 'sturm' && g.az !== 'sprung' && g.az !== 'seil') { zu(g, 'wankt', 0.75); g.salve = 0; g.strahl = g.riss = g.landung = null; ton(S, g, 'wanken'); } }
  if (g.az === 'wankt' && g.at <= 0) { zu(g, 'erholt', 0); g.feuerUhr = Math.max(g.feuerUhr, 0.4); }
  const ge = g.az === 'wankt' || a.hollow ? null : gefuehl(S, g, dt, sp, extra, weit);
  const m = ge || (g.az === 'wankt' ? { vx: Math.cos(g.nr + g.at * 9) * 1.2, vz: Math.sin(g.nr + g.at * 9) * 1.2, schaut: g.gier } : DENKEN[g.art](S, g, dt, sp, extra, weit));
  if (g.feuerUhr > Math.max(uhr0, 0.7)) g.feuerUhr *= N.pause * (g.merkmal === 'relentless' ? 0.6 : 1);   // a new pause was set: this level's length
  if (!zieltGerade(g)) g.salve = 0;
  g.hoch = g.duckt ? a.geduckt : 0;
  // room between bodies
  let ax = 0, az = 0;
  if (!m.luft && !g.fest) for (const o of S.gegner) {
    if (o === g || o.a.flug || o.a.schwarm) continue;
    const x = k.x - o.k.x, z = k.z - o.k.z, soll = a.r + o.a.r + 0.25; if (x > soll || x < -soll || z > soll || z < -soll) continue;
    const d = Math.hypot(x, z);
    if (d < soll) { const q = (soll - d) / soll * 5; if (d > 1e-4) { ax += x / d * q; az += z / d * q; } else { ax += Math.cos(g.nr) * 2; az += Math.sin(g.nr) * 2; } }
  }
  g.abX = ax; g.abZ = az;
  return m;
}
function bewege(S, g, dt, m, extra) {
  const a = g.a, k = g.k;
  let { vx, vz } = m;
  const f = (g.tempoF || 1) * (klug(S, 3) ? 1.12 : 1) * (1 - 0.6 * (g.eis || 0));
  if (!m.luft) {
    vx *= f; vz *= f;
    if (g.flieht && g.az !== 'ducken') { vx = g.flieht.x * a.tempo * 1.2; vz = g.flieht.z * a.tempo * 1.2; }
    // stuck on a corner: a moment sideways
    const will = Math.hypot(vx, vz);
    if (will > 1 && g.tempo < will * 0.25) g.klemmt = (g.klemmt || 0) + dt; else g.klemmt = 0;
    if (g.klemmt > 0.35 && !a.flug) { g.klemmt = 0; g.umUhr = 0.7; g.um = S.r() < 0.5 ? 1 : -1; if (g.stelle && (g.fehlweg = (g.fehlweg || 0) + 1) > 2) { g.stelle = null; g.fehlweg = 0; } }
    if (g.umUhr > 0 && will > 0.1) { g.umUhr -= dt; const x = vx; vx = vx * 0.3 - vz * g.um; vz = vz * 0.3 + x * g.um; }
    vx += g.abX; vz += g.abZ;
    if (g.schub) { vx += g.schub.x; vz += g.schub.z; if ((g.schub.t -= dt) <= 0) g.schub = null; }
    if (g.fest) vx = vz = 0;
  }
  const dg = norm(m.schaut - g.gier), max = a.drehen ? a.drehen * dt : Infinity;
  g.gier += a.drehen ? Math.max(-max, Math.min(max, dg)) : dg * Math.min(1, 9 * dt);
  const x0 = k.x, z0 = k.z;
  if (!m.selbst) {   // on a rope or a wall it moves itself
    S.raum.bewege(k, vx * dt, vz * dt, a.flug ? 1e-4 : dt, extra, GRENZE);
    if (a.flug) { k.vy = 0; k.y += ((g.boden0 ?? 0) + a.flug + Math.sin(S.zeit * 1.7 + g.nr) * 0.15 - k.y) * Math.min(1, 3 * dt); }
  }
  g.tempo = Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4);
  g.gang += g.tempo * dt;
}
