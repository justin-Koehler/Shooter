// THE HOLLOW as pure rules: Crawler, Splinter (falls apart into Shards) and Screamer. The Drifter is in aegis.js.
// They come in numbers and from odd angles, but every leap, blow and scream shows itself first.
import { normaleAn } from './kollision.js';
import { zufallIn, blickZu, zu, ton, frei, gerade, treffeSpieler, wegZiel, hinzu } from './aegiskern.js';

const G = 20;
export const HOLLOW_ARTEN = {
  // climbs a wall, crouches there and leaps at a marked spot. Counter: shoot it on the wall, step out of the ring
  crawler: { leben: 45, tempo: 7.2, r: 0.42, h: 0.62, reichweite: 40, schaden: 9, punkte: 70, kopf: 1, hollow: true, klettert: true, klettern: 5.5, wandWeit: 7, hoch: [2.4, 4.6], kreis: 5, sprungAb: 2, sprungBis: 7, wandSprung: 13, wandLauf: 4.6, decke: [2.6, 6.5], deckenLauf: 5.4, ducken: 0.6, fest: 0.14, rutschen: 0.9, pause: [1.0, 2.2], zugleich: 2, knall: 0.5 },
  // slow and heavy, three glowing cores: each one still whole when it dies becomes a Shard
  splinter: { leben: 130, tempo: 2.7, r: 0.65, h: 1.5, reichweite: 40, schaden: 20, punkte: 190, kopf: 1, hollow: true, nah: 2.6, hieb: 0.8, erholung: 1.3, kern: 26, knall: 1.1 },
  splitter: { leben: 28, tempo: 6.2, r: 0.32, h: 0.75, reichweite: 40, schaden: 6, punkte: 30, kopf: 1, hollow: true, kreis: 3.5, sprungAb: 1.2, sprungBis: 5, ducken: 0.55, fest: 0.14, rutschen: 0.9, pause: [0.9, 1.8], zugleich: 2, knall: 0.4 },
  // the first one the player meets (erstes_hollow.js): a man a minute ago. Slow and jerky, one lunge it shows long before; forgiving on purpose
  erster: { leben: 160, tempo: 2.4, r: 0.4, h: 1.8, reichweite: 40, schaden: 8, punkte: 120, kopf: 1.5, hollow: true, nah: 4.5, ducken: 0.9, satz: 0.4, sturz: 9, erholung: 1.6, knall: 0.8 },
  // floats, loads a scream. Counter: enough damage while it loads, or a wall between you and it
  screamer: { leben: 100, flug: 2.3, tempo: 3.4, r: 0.55, h: 2.05, reichweite: 45, halte: 15, schaden: 12, punkte: 210, kopf: 1.5, hollow: true, laden: 1.9, stopp: 24, weit: 17, pause: [3.4, 5], gestoert: 2.2, rufe: 2, ruftN: 2, hoechstens: 10, knall: 0.9 },
};

export function hollowTreffer(S, g, schaden, wucht, teil) {
  if (g.art === 'screamer') g.schreck = (g.schreck || 0) + schaden;
  if (g.art === 'splinter') {
    if (!g.kerne) g.kerne = [g.a.kern, g.a.kern, g.a.kern];
    let i = teil && teil.startsWith('kern') ? +teil[4] : -1;
    if (i < 0 && wucht >= 2) i = g.kerne.findIndex((k) => k > 0);   // a heavy blow or blast always finds one
    if (i >= 0 && g.kerne[i] > 0) {
      g.kerne[i] -= schaden; if (g.kerne[i] <= 0) { S.e.push({ typ: 'kernAus', g, i }); ton(S, g, 'kern'); }
      return { schaden, kern: true };
    }
  }
  return null;
}
// which core lies under this shot (relative height, side as the creature sees it), or null
export function kernZone(g, rel, quer) {
  const i = rel > 0.65 ? 0 : rel > 0.2 && rel < 0.63 && Math.abs(quer) > g.a.r * 0.12 ? (quer < 0 ? 1 : 2) : -1;
  return i >= 0 && (!g.kerne || g.kerne[i] > 0) ? 'kern' + i : null;
}
export function hollowTod(S, g) {
  if (g.art !== 'splinter') return;
  const n = g.kerne ? g.kerne.filter((k) => k > 0).length : 3;
  if (n) ton(S, g, 'teilung');
  for (let i = 0; i < n; i++) {
    const w = g.gier + i * 2.094, x = g.k.x + Math.sin(w) * 0.8, z = g.k.z + Math.cos(w) * 0.8, da = frei(S.raum, x, z, HOLLOW_ARTEN.splitter, S._extra, g.k.y + 0.05);
    const o = S.setze('splitter', da ? x : g.k.x, da ? z : g.k.z);
    o.k.y = g.k.y + 0.3; o.zustand = 'jagt'; o.gier = w; o.feuerUhr = 0.9 + i * 0.5; o.sieht = true; o.gesehen = true;
    S.e.push({ typ: 'aufgestellt', g: o });
  }
}

// the nearest climbable wall around it that is not behind the player's back
function wandSuche(S, g, sp) {
  const k = g.k, a = g.a; let best = null, bw = a.wandWeit;
  for (let i = 0; i < 10; i++) {
    const w = i / 10 * 6.283 + g.nr, dx = Math.sin(w), dz = Math.cos(w), t = S.raum.strahl(k.x, k.y + 0.6, k.z, dx, 0, dz, a.wandWeit);
    if (!t || t.kasten.y1 < k.y + a.hoch[0] + 0.8 || t.kasten.y0 > k.y + 0.5) continue;
    const x = k.x + dx * t.t, z = k.z + dz * t.t, n = normaleAn(t.kasten, { x, y: k.y + 0.6, z });
    if (n.y || Math.hypot(sp.x - x, sp.z - z) > a.wandSprung || t.t > bw) continue;
    bw = t.t; best = { x: x + n.x * (a.r + 0.02), z: z + n.z * (a.r + 0.02), nx: n.x, nz: n.z, oben: Math.min(t.kasten.y1 - 0.5, k.y + zufallIn(S.r, a.hoch)) };
  }
  return best;
}

// a wall it hangs on: may it go on sideways? (d = +1 or -1 along the wall)
function seitwaerts(S, g, dt, d) {
  const k = g.k, w = g.wand, tx = -w.nz * d, tz = w.nx * d, r = g.a.r, y = k.y + 0.3;
  if (S.raum.strahl(k.x, y, k.z, tx, 0, tz, r + 0.4)) return false;
  const t = S.raum.strahl(k.x + tx * (r + 0.2), y, k.z + tz * (r + 0.2), -w.nx, 0, -w.nz, r + 0.3); if (!t) return false;   // the wall ends here
  const v = g.a.wandLauf * dt; w.x += tx * v; w.z += tz * v; g.gang += v; return true;
}
// a ceiling above it that it can hang from: height of its underside, or 0
function deckeUeber(S, g, x, z) {
  const k = g.k, von = g.decke ? g.decke - 0.5 : k.y + g.a.h + 0.1, t = S.raum.strahl(x, von, z, 0, 1, 0, g.a.decke[1]); if (!t) return 0;
  const y = von + t.t; return g.decke ? (Math.abs(y - g.decke) < 0.25 ? y : 0) : y - k.y > g.a.decke[0] && y - k.y < g.a.decke[1] ? y : 0;
}

function springer(S, g, dt, sp, extra, weit) {
  const a = g.a, k = g.k, ziel = () => blickZu(k.x, k.z, sp.x, sp.z);
  if (g.az === 'klettern' || (g.az === 'ducken' && g.wand)) {
    const w = g.wand; k.x = w.x; k.z = w.z; k.vy = 0;
    if (g.az === 'klettern') {
      if (k.y < w.oben) { k.y = Math.min(w.oben, k.y + a.klettern * dt); g.gang += a.klettern * dt; g.quer = 0; }
      else {
        // up there it scuttles along the wall towards you before it leaps
        if (w.lauf === undefined) { w.lauf = 0.5 + S.r() * 1.1; w.seite = Math.sign((sp.x - k.x) * -w.nz + (sp.z - k.z) * w.nx) || 1; }
        if ((w.lauf -= dt) > 0 && seitwaerts(S, g, dt, w.seite)) { g.quer = w.seite; g.wandUhr = 2.5; k.x = w.x; k.z = w.z; return { vx: 0, vz: 0, schaut: Math.atan2(w.nx, w.nz), selbst: true }; }
        w.lauf = 0; g.quer = 0;
        const frei2 = S.gegner.filter((o) => o.a.hollow && o !== g && (o.az === 'ducken' || o.az === 'sprung')).length < S.schwer.hunde;
        if (frei2 && weit < a.wandSprung && !g.still && S.raum.sicht(k.x + w.nx * 0.3, k.y + 0.4, k.z + w.nz * 0.3, sp.x, sp.y + 0.8, sp.z, extra)) { zu(g, 'ducken', a.ducken); g.landung = null; ton(S, g, 'zischen'); }
        else if ((g.wandUhr -= dt) <= 0) { g.wand = null; zu(g, 'laufen', 0); g.wandPause = 5; }
      }
      return { vx: 0, vz: 0, schaut: Math.atan2(w.nx, w.nz), selbst: true };
    }
  }
  if (g.az === 'anDecke') {   // upside down over your head; only a shot or its leap brings it down
    k.vy = 0; const oben = g.decke - a.h; g.wandUhr -= dt;
    if (k.y < oben) { k.y = Math.min(oben, k.y + 13 * dt); return { vx: 0, vz: 0, schaut: ziel(), selbst: true }; }
    const l = Math.max(weit, 0.01), dx = (sp.x - k.x) / l, dz = (sp.z - k.z) / l, v = a.deckenLauf * dt, frei3 = S.gegner.filter((o) => o.a.hollow && o !== g && (o.az === 'ducken' || o.az === 'sprung')).length < S.schwer.hunde;
    const weiter = weit > 3.2 && !S.raum.strahl(k.x, k.y + 0.3, k.z, dx, 0, dz, a.r + 0.3) && deckeUeber(S, g, k.x + dx * (a.r + 0.2), k.z + dz * (a.r + 0.2));
    if (weiter) { k.x += dx * v; k.z += dz * v; g.gang += v; }
    else if (frei3 && !g.still && weit < a.sprungBis + 1 && sp.y < k.y && S.raum.sicht(k.x, k.y, k.z, sp.x, sp.y + 0.8, sp.z, extra)) { zu(g, 'ducken', a.ducken); g.landung = null; ton(S, g, 'zischen'); }
    else if (g.wandUhr <= 0) { g.decke = null; g.wandPause = 5; zu(g, 'laufen', 0); }
    return { vx: 0, vz: 0, schaut: ziel(), selbst: true };
  }
  if (g.az === 'ducken') {
    if (!g.landung || g.at > a.fest) {
      const x = sp.x + (sp.vx || 0) * 0.2, z = sp.z + (sp.vz || 0) * 0.2, l = Math.hypot(x - k.x, z - k.z) || 1, d = Math.min(l, g.wand || g.decke ? a.wandSprung : a.sprungBis);
      g.landung = { x: k.x + (x - k.x) / l * d, z: k.z + (z - k.z) / l * d, y: sp.boden === false ? k.y : Math.min(sp.y, k.y) };
    }
    g.warn = { art: 'kreis', x: g.landung.x, z: g.landung.z, y: g.landung.y, r: 1.1, f: 1 - Math.max(0, g.at) / g.atVoll };
    if (g.at <= 0) {
      const L = g.landung, d = Math.hypot(L.x - k.x, L.z - k.z), t = 0.42 + d * 0.022; g.landung = null; zu(g, 'sprung', t); g.traf = false;
      if (g.wand) { k.x += g.wand.nx * 0.05; k.z += g.wand.nz * 0.05; g.wand = null; } if (g.decke) { g.decke = null; k.y -= 0.1; }
      g.flug = { vx: (L.x - k.x) / t, vz: (L.z - k.z) / t, x: L.x, y: L.y, z: L.z }; k.vy = (L.y - k.y) / t + G * t / 2; k.boden = false; ton(S, g, 'sprung');
    }
    return { vx: 0, vz: 0, schaut: ziel(), selbst: !!(g.wand || g.decke) };
  }
  if (g.az === 'sprung') {
    g.warn = { art: 'kreis', x: g.flug.x, z: g.flug.z, y: g.flug.y, r: 1.1, f: 1 };
    if (!g.traf && weit < a.r + sp.r + 0.4 && sp.y < k.y + a.h && sp.y + sp.h > k.y) { g.traf = true; treffeSpieler(S, g, sp, a.schaden, 'schlag'); }
    if (g.at <= -0.25 || (k.boden && g.at < g.atVoll - 0.2)) { zu(g, 'rutschen', a.rutschen); g.feuerUhr = zufallIn(S.r, a.pause); g.seit = -g.seit; g.wandPause = 1.5; return { vx: 0, vz: 0, schaut: g.gier }; }
    return { vx: g.flug.vx, vz: g.flug.vz, schaut: blickZu(0, 0, g.flug.vx, g.flug.vz), luft: true };
  }
  if (g.az === 'rutschen') { const f = Math.max(0, g.at / a.rutschen - 0.5); if (g.at <= 0) zu(g, 'laufen', 0); return { vx: (g.flug ? g.flug.vx : 0) * f, vz: (g.flug ? g.flug.vz : 0) * f, schaut: g.gier }; }
  g.feuerUhr -= dt; g.wandPause = (g.wandPause ?? S.r()) - dt;
  if (g.az === 'zurWand') {
    const w = g.wand, h = hinzu(k, w.x, w.z, a.tempo);
    if (h.l < 0.45) { zu(g, 'klettern', 0); g.wandUhr = 2.5; } else if (g.at <= 0) { g.wand = null; g.wandPause = 3; zu(g, 'laufen', 0); }
    return { ...h, schaut: blickZu(0, 0, h.vx, h.vz) };
  }
  if (!g.sieht || weit > 22) { const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
  if (a.klettert && g.wandPause <= 0 && weit < a.wandSprung && k.boden !== false) { g.wandPause = 1.2; const w = wandSuche(S, g, sp); if (w) { g.wand = w; zu(g, 'zurWand', 2); } else if (weit > 4) { const y = deckeUeber(S, g, k.x, k.z); if (y) { g.decke = y; g.wandUhr = 4.5; zu(g, 'anDecke', 0); ton(S, g, 'sprung'); return { vx: 0, vz: 0, schaut: ziel(), selbst: true }; } } }
  if (g.feuerUhr <= 0 && !g.still && weit > a.sprungAb && weit < a.sprungBis && Math.abs(sp.y - k.y) < 1.4) {
    if (S.gegner.filter((o) => o !== g && o.a.hollow && (o.az === 'ducken' || o.az === 'sprung')).length < S.schwer.hunde && gerade(S.raum, k, sp.x, sp.z, extra)) { zu(g, 'ducken', a.ducken); g.landung = null; ton(S, g, 'zischen'); return { vx: 0, vz: 0, schaut: ziel() }; }
    g.feuerUhr = 0.25;
  }
  const w = Math.atan2(k.x - sp.x, k.z - sp.z) + g.seit * 0.7, h = hinzu(k, sp.x + Math.sin(w) * a.kreis, sp.z + Math.cos(w) * a.kreis, a.tempo * (weit < 7 ? 0.75 : 1));
  return { ...h, schaut: blickZu(0, 0, h.vx, h.vz) };
}

export const HOLLOW_DENKEN = {
  crawler: springer, splitter: springer,

  erster(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    if (g.zoegert > 0 && g.az !== 'ducken' && g.az !== 'sprung') { g.zoegert -= dt; return m; }   // somebody said the name it had
    if (g.az === 'ducken') {   // the spot is fixed when it crouches: stepping aside works
      const L = g.landung; g.warn = { art: 'kreis', x: L.x, z: L.z, y: k.y, r: 1.1, f: 1 - Math.max(0, g.at) / g.atVoll }; m.schaut = blickZu(k.x, k.z, L.x, L.z);
      if (g.at <= 0) { zu(g, 'sprung', a.satz); g.traf = false; ton(S, g, 'sprung'); }
      return m;
    }
    if (g.az === 'sprung') {
      const h = hinzu(k, g.landung.x, g.landung.z, a.sturz);
      if (!g.traf && weit < a.r + sp.r + 0.5 && Math.abs(sp.y - k.y) < 1.5) { g.traf = true; treffeSpieler(S, g, sp, a.schaden, 'schlag'); }
      if (g.at <= 0) zu(g, 'erholung', a.erholung);
      return { ...h, schaut: g.gier };
    }
    if (g.az === 'erholung') { m.schaut = g.gier; if (g.at <= 0) zu(g, 'jagen', 0); return m; }
    if (weit < a.nah && g.sieht && !g.still && Math.abs(sp.y - k.y) < 1.5) { zu(g, 'ducken', a.ducken); g.landung = { x: sp.x, z: sp.z }; ton(S, g, 'ausholen'); return m; }
    g.gang2 = (g.gang2 || 0) + dt;
    const z = g.sieht ? sp : wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo * (Math.sin(g.gang2 * 3.1) > -0.3 ? 1 : 0.1));   // stops and starts like a man who forgot how
    return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) };
  },

  splinter(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    if (!g.kerne) g.kerne = [a.kern, a.kern, a.kern];
    if (g.az === 'hieb') {   // both arms come down: a ring around the spot in front
      if (g.at < 0.2) m.schaut = g.gier;
      const x = k.x - Math.sin(g.gier) * 1.5, z = k.z - Math.cos(g.gier) * 1.5;
      g.warn = { art: 'kreis', x, z, r: 1.9, f: 1 - Math.max(0, g.at) / g.atVoll };
      if (g.at <= 0) { ton(S, g, 'stoss'); S.e.push({ typ: 'einschlagen', g, x, z }); if (Math.hypot(sp.x - x, sp.z - z) < 1.9 + sp.r * 0.5 && Math.abs(sp.y - k.y) < 1.5) treffeSpieler(S, g, sp, a.schaden, 'schlag'); zu(g, 'erholung', a.erholung); }
      return m;
    }
    if (g.az === 'erholung') { m.schaut = g.gier; if (g.at <= 0) zu(g, 'jagen', 0); return m; }
    if (weit < a.nah && g.sieht && !g.still && Math.abs(sp.y - k.y) < 1.7) { zu(g, 'hieb', a.hieb); ton(S, g, 'ausholen'); return m; }
    const z = g.sieht ? sp : wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo);
    return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) };
  },

  screamer(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = { vx: 0, vz: 0, schaut: blickZu(k.x, k.z, sp.x, sp.z) };
    g.boden0 = Math.max(0, sp.boden === false ? g.boden0 || 0 : sp.y);   // floats above the level you stand on
    g.schreck = Math.max(0, (g.schreck || 0) - 6 * dt); if (g.rufe === undefined) g.rufe = a.rufe;
    if (g.az === 'laden') {
      g.warn = { art: 'kreis', x: k.x, z: k.z, y: k.y - a.flug, r: a.weit, f: 1 - Math.max(0, g.at) / g.atVoll };
      if (g.schreck > a.stopp) { zu(g, 'gestoert', a.gestoert); g.schreck = 0; g.feuerUhr = zufallIn(S.r, a.pause); S.e.push({ typ: 'schreiAus', g }); ton(S, g, 'schreiAus'); return m; }
      if (g.at <= 0) {
        ton(S, g, 'schrei'); S.e.push({ typ: 'schrei', g, x: k.x, z: k.z, r: a.weit, hoert: weit < a.weit * 1.6 });
        if (weit < a.weit && S.raum.sicht(k.x, k.y + 0.8, k.z, sp.x, sp.y + sp.h * 0.7, sp.z, extra)) treffeSpieler(S, g, sp, a.schaden, 'schrei');   // any cover stops it
        let n = 0; for (const o of S.gegner) if (o.a.hollow && o.leben > 0) { n++; o.gemeldet = 6; o.wegUhr = 0; }
        if (g.rufe > 0 && n < a.hoechstens) {
          g.rufe--;
          for (let i = 0; i < a.ruftN; i++) { const w = g.gier + Math.PI + (i - 0.5) * 1.6, x = k.x + Math.sin(w) * 2.5, z = k.z + Math.cos(w) * 2.5, y = k.y - a.flug; if (!frei(S.raum, x, z, HOLLOW_ARTEN.crawler, extra, y + 0.05)) continue; const o = S.setze('crawler', x, z); o.k.y = y + 0.05; o.zustand = 'jagt'; o.feuerUhr = 1.2; o.gemeldet = 6; S.e.push({ typ: 'aufgestellt', g: o }, { typ: 'rissAustritt', g: o, x, z }); }
        }
        g.feuerUhr = zufallIn(S.r, a.pause); zu(g, 'schweben', 0);
      }
      return m;
    }
    if (g.az === 'gestoert') { m.schaut = g.gier; if (g.at <= 0) zu(g, 'schweben', 0); return m; }
    g.feuerUhr -= dt;
    if (!g.sieht) { const z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; }
    if (g.feuerUhr <= 0 && weit < a.weit * 0.95 && !g.still && !S.gegner.some((o) => o !== g && o.az === 'laden')) { zu(g, 'laden', a.laden); g.schreck = 0; ton(S, g, 'laden'); return m; }
    const w = Math.atan2(k.x - sp.x, k.z - sp.z) + g.seit * 0.3, h = hinzu(k, sp.x + Math.sin(w) * a.halte, sp.z + Math.cos(w) * a.halte, a.tempo);
    if (h.l > 0.6) { m.vx = h.vx; m.vz = h.vz; }
    return m;
  },
};
