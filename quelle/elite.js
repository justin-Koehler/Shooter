// AEGIS specialists as pure rules: Marksman, Breacher, Commander, Warden. Same frame as aegis.js: announce, act, recover.
// Every one of them can be beaten with a rifle and an axe alone; the counters are in the comments.
import { SCHUETZEN, zufallIn, norm, blickZu, zu, ton, zieltGerade, frei, treffeSpieler, vonVorn, wegZiel, hinzu, deckungsPlatz, schuetzen, zieleAn, zieleUndFeuere } from './aegiskern.js';

export const ELITE_ARTEN = {
  // counter: leave the laser, break the line of sight, or hit it while it aims
  marksman: { leben: 100, tempo: 4.4, r: 0.42, h: 2.05, geduckt: 1.35, reichweite: 60, halte: 32, schaden: 30, salve: 1, takt: 0.1, bolzen: 95, streu: 0.002, punkte: 260, kopf: 2.2,
    zielen: 1.7, fest: 0.28, pause: [1.6, 2.6], abbruch: 14, blind: 0.35, seil: 1.0, hochAb: 2.4, hochBis: 18 },
  // counter: step out of the lane, then hit it while the gun vents (extra damage)
  breacher: { leben: 400, ruestung: 100, tempo: 3.5, r: 0.62, h: 2.2, reichweite: 30, halte: 6.5, schaden: 6, kugeln: 7, facher: 0.3, schussWeit: 9, schussBreit: 3.4, bolzen: 48, streu: 0.03, punkte: 380, kopf: 1.6,
    anlegen: 0.75, zwischen: 0.45, anlauf: 0.85, sturm: 12.5, sturmZeit: 0.95, rammSchaden: 22, lueften: 2.6, lueftBonus: 1.6, pause: [0.9, 1.5], knall: 1.6 },
  // counter: take it out first – the squad loses its formation; damage stops the call for reinforcements
  commander: { leben: 350, ruestung: 60, tempo: 4.1, r: 0.46, h: 2.0, geduckt: 1.3, reichweite: 40, halte: 22, schaden: 8, salve: 3, takt: 0.17, bolzen: 50, streu: 0.012, punkte: 420, kopf: 1.8,
    zielen: 0.8, fest: 0.2, pause: [1.8, 2.8], befehl: 0.9, rufen: 2.0, rufStopp: 45, rufe: 2, befehlPause: [6, 8.5], weit: 28, markiert: 6, verwirrt: 5 },
  // counter: its field only halves blasts and powers from outside; shoot the generator on its back or walk in
  warden: { leben: 250, ruestung: 60, tempo: 3.0, r: 0.5, h: 2.1, reichweite: 32, halte: 14, schaden: 7, salve: 3, takt: 0.15, bolzen: 44, streu: 0.016, punkte: 450, kopf: 1.6,
    drehen: 1.9, zielen: 0.85, fest: 0.2, pause: [1.8, 2.8], feld: 8, dampf: 0.5, generator: 90 },
};

// what a hit does to them before the usual sums. Returns null (nothing special) or { schaden, kern }.
export function eliteTreffer(S, g, schaden, wucht, stoss, teil) {
  if (g.art === 'marksman' && zieltGerade(g)) { g.stoer = (g.stoer || 0) + schaden; }
  if (g.art === 'commander') g.schreck = (g.schreck || 0) + schaden;
  if (g.art === 'breacher' && g.az === 'lueften') return { schaden: schaden * g.a.lueftBonus, kern: true };
  if (g.art === 'warden' && g.generator > 0 && (teil === 'generator' || (wucht >= 2 && !vonVorn(g, stoss, S._held, -0.3)))) {
    g.generator -= schaden;
    if (g.generator <= 0) { S.e.push({ typ: 'feldAus', g }); ton(S, g, 'bruch'); }
    return { schaden, kern: true };
  }
  return null;
}
// inside a Warden's field blasts and powers from outside arrive at half strength; rifle rounds and close blows do not care
export function gedaempft(S, x, z) {
  for (const o of S.gegner) if (o.art === 'warden' && o.leben > 0 && o.generator > 0 && !(o.starr > 0) && Math.hypot(o.k.x - x, o.k.z - z) < o.a.feld) return o.a.dampf;
  return 1;
}

// a roof, balcony or container within reach that looks down on the player: boxes of the map whose top is free
export function hochPlatz(S, g, sp, extra) {
  const raum = S.raum, k = g.k, a = g.a, z = raum.z, L = [], n = Math.ceil(36 / z), ix = Math.floor(k.x / z), iz = Math.floor(k.z / z), schon = new Set();
  for (let i = ix - n; i <= ix + n; i++) for (let j = iz - n; j <= iz + n; j++) for (const b of raum.gitter.get(i * 4096 + j) || []) {
    if (schon.has(b) || b.aus) continue; schon.add(b);
    if (b.y1 < a.hochAb + sp.y || b.y1 > a.hochBis + sp.y) continue;
    const m = a.r + 0.2, in_ = (v, u, o) => Math.max(u + m, Math.min(o - m, v)); let x, q;   // the edge of the top that is nearest to the player
    if (b.dreh === undefined) { if (b.x1 - b.x0 < 1.3 || b.z1 - b.z0 < 1.3) continue; x = in_(sp.x, b.x0, b.x1); q = in_(sp.z, b.z0, b.z1); }
    else { if (b.hw < 0.65 || b.hd < 0.65) continue; const rx = sp.x - b.cx, rz = sp.z - b.cz, l = in_(rx * b.c + rz * b.s, -b.hw, b.hw), w = in_(-rx * b.s + rz * b.c, -b.hd, b.hd); x = b.cx + l * b.c - w * b.s; q = b.cz + l * b.s + w * b.c; }
    const d = Math.hypot(x - sp.x, q - sp.z);
    if (d < 13 || d > 46 || Math.hypot(x - k.x, q - k.z) > 36 || (g.oben && Math.hypot(x - g.oben.x, q - g.oben.z) < 4)) continue;
    if (S.gegner.some((o) => o !== g && o.oben && Math.hypot(x - o.oben.x, q - o.oben.z) < 5)) continue;
    L.push({ x, y: b.y1, z: q, w: S.r() * 6 - Math.abs(d - a.halte) * 0.15 - Math.hypot(x - k.x, q - k.z) * 0.1 });
  }
  L.sort((p, q) => q.w - p.w);
  for (const c of L.slice(0, 6)) {   // few rays: only the best ones are checked
    if (!raum.sicht(c.x, c.y + 1.7, c.z, sp.x, sp.y + 1.2, sp.z, extra)) continue;
    if (!raum.sicht(k.x, k.y + 1.8, k.z, c.x, c.y + 1.2, c.z, extra)) continue;   // the rope needs a free line
    if (frei(raum, c.x, c.z, a, extra, c.y + 0.02)) return c;
  }
  return null;
}

const still = (g, sp) => ({ vx: 0, vz: 0, schaut: blickZu(g.k.x, g.k.z, sp.x, sp.z) });
const suchen = (S, g, dt, sp) => { const k = g.k, z = wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, g.a.tempo); return { ...h, schaut: blickZu(k.x, k.z, z.x, z.z) }; };

export const ELITE_DENKEN = {
  marksman(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = still(g, sp);
    g.duckt = false; g.strahl = null;
    if (g.az === 'seil') {   // up (or over) on a rope: slow enough to be shot at
      const q = g.seil, f = 1 - Math.max(0, g.at) / a.seil, s = f * f * (3 - 2 * f);
      k.x = q.x0 + (q.x - q.x0) * s; k.z = q.z0 + (q.z - q.z0) * s; k.y = q.y0 + (q.y - q.y0) * s + Math.sin(f * Math.PI) * 1.4; k.vy = 0;
      g.strahl = { ort: { x: q.x, y: q.y + 1.2, z: q.z }, f: 0.7 };
      if (g.at <= 0) { k.y = q.y + 0.02; g.oben = { x: q.x, z: q.z }; g.stelle = null; g.seil = null; g.strahl = null; zu(g, 'lauern', 0); g.feuerUhr = 0.7; }
      return { ...m, selbst: true };
    }
    if (g.oben && Math.hypot(g.oben.x - k.x, g.oben.z - k.z) > 2.5) g.oben = null;   // thrown off the roof
    if (zieltGerade(g)) {
      g.zuUhr = g.sieht ? 0 : (g.zuUhr || 0) + dt;
      if (g.az === 'zielen' && (g.stoer > a.abbruch || g.zuUhr > a.blind)) {   // hit, or you are behind cover: it has to start again
        const treffer = g.stoer > a.abbruch; g.stoer = 0; zu(g, treffer ? 'gestoert' : 'lauern', treffer ? 0.9 : 0); g.feuerUhr = treffer ? 1.2 : 0.6; if (treffer) S.e.push({ typ: 'zielAus', g });
        return m;
      }
      if (zieleUndFeuere(S, g, dt, sp)) { g.feuerUhr = zufallIn(S.r, a.pause); g.stelle = null; g.umzug = true; zu(g, 'wechsel', 0); ton(S, g, 'praezision'); }
      else if (g.linie) g.linie.scharf = g.linie.f;   // the laser narrows and starts to pulse the closer the shot is
      return m;
    }
    if (g.az === 'gestoert') { if (g.at <= 0) zu(g, 'lauern', 0); return m; }
    g.feuerUhr -= dt; g.hochUhr = (g.hochUhr || 0) - dt;
    if ((g.umzug || !g.oben) && g.hochUhr <= 0 && !g.fest) {
      g.hochUhr = 1.6; const c = hochPlatz(S, g, sp, extra);
      if (c) { g.seil = { x0: k.x, y0: k.y, z0: k.z, ...c }; g.umzug = false; zu(g, 'seil', a.seil); ton(S, g, 'seil'); return { ...m, selbst: true }; }
      if (g.oben) g.umzug = false;
    }
    if (!g.oben) {
      if (!g.sieht && !(g.stelle && g.blind < 4)) { g.stelle = null; return suchen(S, g, dt, sp); }
      g.stelleUhr = (g.stelleUhr || 0) - dt;
      if ((!g.stelle || weit < 12) && g.stelleUhr <= 0) { g.stelle = deckungsPlatz(S, g, sp, extra); g.stelleUhr = 1; g.wegAlt = 4; }
      if (g.stelle) { const h = hinzu(k, g.stelle.x, g.stelle.z, a.tempo * 1.1); g.wegAlt -= dt; if (h.l > 0.5 && g.wegAlt > 0) { m.vx = h.vx; m.vz = h.vz; return m; } g.duckt = g.stelle.deckung && g.feuerUhr > 0; }
    } else { g.duckt = g.feuerUhr > 0.6; if (!g.sieht && g.blind > 5) { g.umzug = true; g.blind = 0; } }
    // one laser at a time: two at once would be a coin toss
    if (g.feuerUhr <= 0 && g.sieht && weit < a.reichweite && !g.still) {
      if (schuetzen(S) < SCHUETZEN && !S.gegner.some((o) => o !== g && o.art === 'marksman' && zieltGerade(o))) { g.stoer = 0; g.zuUhr = 0; zieleAn(S, g); ton(S, g, 'laser'); } else g.feuerUhr = 0.5;
    }
    return m;
  },

  breacher(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = still(g, sp);
    const dg = Math.abs(norm(m.schaut - g.gier));
    if (g.az === 'lueften') { m.schaut = g.gier; if (g.at <= 0) { zu(g, 'vor', 0); g.schuesse = 0; g.feuerUhr = zufallIn(S.r, a.pause); } return m; }
    if (g.az === 'anlauf') {   // lowers the head: the lane it will charge is marked
      if (g.at > 0.2) g.bahn = { w: m.schaut, l: Math.min(a.sturm * a.sturmZeit, weit + 3) }; else m.schaut = g.gier;
      g.warn = { art: 'bahn', x: k.x, z: k.z, winkel: g.bahn.w, lang: g.bahn.l, breit: 1.9, f: 1 - Math.max(0, g.at) / a.anlauf, fest: g.at <= 0.2 };
      if (g.at <= 0) { const b = g.bahn; zu(g, 'sturm', b.l / a.sturm); g.traf = false; g.gier = b.w; g.fest3 = 0; ton(S, g, 'sprung'); }
      return m;
    }
    if (g.az === 'sturm') {
      const fx = -Math.sin(g.bahn.w), fz = -Math.cos(g.bahn.w);
      if (!g.traf && weit < a.r + sp.r + 0.5 && Math.abs(sp.y - k.y) < 1.9) { g.traf = true; treffeSpieler(S, g, sp, a.rammSchaden, 'schlag'); }
      for (const d of S.deckung) if (!d.weg && !d.lockt && Math.hypot(d.x - k.x - fx * 0.6, d.z - k.z - fz * 0.6) < a.r + d.r + 0.35) {   // light cover does not stop it
        d.weg = true; const l = Math.hypot(d.x - k.x, d.z - k.z) || 1; S.e.push({ typ: 'abriss', g, d, x: d.x, z: d.z, rx: (d.x - k.x) / l, rz: (d.z - k.z) / l });
      }
      g.fest3 = g.tempo < 2 && g.atVoll - g.at > 0.15 ? g.fest3 + dt : 0;
      if (g.at <= 0 || g.fest3 > 0.12) { g.schuesse = (g.schuesse || 0) + 1; zu(g, 'fangen', 0.4); }
      return { vx: fx * a.sturm, vz: fz * a.sturm, schaut: g.bahn.w, luft: true };
    }
    if (g.az === 'fangen') { m.schaut = g.gier; if (g.at <= 0) { zu(g, 'vor', 0); g.feuerUhr = 0.25; } return m; }
    if (g.az === 'anlegen') {   // shotgun: a short wide lane in front
      if (g.at > 0.18) g.bahn = { w: g.gier }; else m.schaut = g.gier;
      g.warn = { art: 'bahn', x: k.x, z: k.z, winkel: g.bahn.w, lang: a.schussWeit, breit: a.schussBreit, f: 1 - Math.max(0, g.at) / g.atVoll, fest: g.at <= 0.18 };
      if (g.at <= 0) {
        const w0 = g.bahn.w, y = k.y + 1.0;
        for (let i = 0; i < a.kugeln; i++) { const w = w0 + (i / (a.kugeln - 1) - 0.5) * a.facher; S._feuer(g, { x: k.x - Math.sin(w) * a.schussWeit, y: y - sp.h * 0.6 + (Math.min(1, weit / a.schussWeit)) * (sp.y - k.y), z: k.z - Math.cos(w) * a.schussWeit, h: sp.h, falsch: sp.falsch, partner: sp.partner }, a.bolzen, a.schaden); const s = S.geschosse[S.geschosse.length - 1]; if (s) s.rest = a.schussWeit * 1.25 / a.bolzen; }
        ton(S, g, 'schrot'); g.schuesse = (g.schuesse || 0) + 1;
        if (g.schuesse >= 3) { zu(g, 'lueften', a.lueften); ton(S, g, 'lueften'); S.e.push({ typ: 'lueftet', g }); } else { zu(g, 'fangen', a.zwischen); }
      }
      return m;
    }
    if (!g.sieht) return suchen(S, g, dt, sp);
    g.feuerUhr -= dt * (S.lager > 2.5 ? 2 : 1);   // whoever sits still gets it sooner
    if (g.schuesse >= 3) { zu(g, 'lueften', a.lueften); ton(S, g, 'lueften'); S.e.push({ typ: 'lueftet', g }); return m; }
    if (g.feuerUhr <= 0 && !g.still && dg < 0.35 && Math.abs(sp.y - k.y) < 2.2) {
      if (weit < a.schussWeit * 0.85) { if (schuetzen(S) < SCHUETZEN) { zu(g, 'anlegen', g.schuesse ? a.anlegen * 0.75 : a.anlegen); g.bahn = { w: g.gier }; ton(S, g, 'ausholen'); return m; } g.feuerUhr = 0.3; }
      else if (weit < 15 && S.raum.sicht(k.x, k.y + 1.5, k.z, sp.x, k.y + 1.5, sp.z, extra)) { zu(g, 'anlauf', a.anlauf); g.bahn = { w: m.schaut, l: 8 }; ton(S, g, 'anlauf'); return m; }
    }
    if (weit > a.halte) { const z = weit < 25 && Math.abs(sp.y - k.y) < 1 ? sp : wegZiel(S, g, dt, sp), h = hinzu(k, z.x, z.z, a.tempo); m.vx = h.vx; m.vz = h.vz; }
    return m;
  },

  commander(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = still(g, sp);
    if (S.markiert > 0 && !g.sieht && g.blind > 1.5) { S.markiert = 0; S.e.push({ typ: 'markiert', g, t: 0 }); }   // out of his sight: the mark is gone
    g.duckt = false; g.schreck = Math.max(0, (g.schreck || 0) - 15 * dt); if (g.rufe === undefined) g.rufe = a.rufe;
    const trupp = S.gegner.filter((o) => o !== g && o.leben > 0 && o.a.aegis && !o.a.hollow && !o.boss && o.art !== 'turm' && Math.hypot(o.k.x - k.x, o.k.z - k.z) < a.weit);
    if (g.az === 'befehl') {
      if (g.at <= 0) {
        if (g.sieht && g.befehlNr++ % 2) { S.markiert = a.markiert; S.e.push({ typ: 'markiert', g, t: a.markiert }); }
        else { let i = 0; for (const o of trupp) { o.umgeht = 5; o.umUhr2 = 6; o.stelle = null; o.stelleUhr = i * 0.25; if (o.art === 'hound' || o.art === 'trooper') { o.seit = i % 2 ? 1 : -1; } i++; } S.e.push({ typ: 'ruft', g, text: 'Flank them. Move.' }); }
        g.befehlUhr = zufallIn(S.r, a.befehlPause); zu(g, 'fuehren', 0);
      }
      return m;
    }
    if (g.az === 'rufen') {
      g.warn = { art: 'kreis', x: k.x, z: k.z, r: 1.6, f: 1 - Math.max(0, g.at) / a.rufen, still: true };
      if (g.schreck > a.rufStopp) { zu(g, 'gestoert', 1.2); g.schreck = 0; g.befehlUhr = 5; S.e.push({ typ: 'rufAus', g }); return m; }
      if (g.at <= 0) { g.rufe--; S.e.push({ typ: 'ruf', g, n: 2, art: 'trooper', x: k.x, z: k.z }); g.befehlUhr = 12; zu(g, 'fuehren', 0); }
      return m;
    }
    if (g.az === 'gestoert') { if (g.at <= 0) zu(g, 'fuehren', 0); return m; }
    if (zieltGerade(g)) { if (zieleUndFeuere(S, g, dt, sp)) { g.feuerUhr = zufallIn(S.r, a.pause); g.stelle = null; zu(g, 'fuehren', 0); } return m; }
    g.befehlUhr = (g.befehlUhr ?? 2.5) - dt; g.feuerUhr -= dt; g.befehlNr = g.befehlNr || 0;
    if (g.befehlUhr <= 0 && !g.still && g.gesehen) {
      if (trupp.length < 2 && g.rufe > 0) { zu(g, 'rufen', a.rufen); g.schreck = 0; ton(S, g, 'funkruf'); return m; }
      if (trupp.length) { zu(g, 'befehl', a.befehl); ton(S, g, 'befehl'); return m; }
      g.befehlUhr = 2;
    }
    if (!g.sieht && !(g.stelle && g.blind < 4)) { g.stelle = null; return suchen(S, g, dt, sp); }
    // alone it falls back: from cover to cover, farther away
    const allein = !trupp.length; g.stelleUhr = (g.stelleUhr || 0) - dt;
    if (g.stelleUhr <= 0 && (!g.stelle || weit < (allein ? 16 : 10) || g.dort > 6)) { g.stelle = deckungsPlatz(S, g, sp, extra); g.stelleUhr = 1; g.dort = 0; g.wegAlt = 4; }
    if (weit < (allein ? 12 : 7) && !g.stelle) { const h = hinzu(k, sp.x, sp.z, -a.tempo); m.vx = h.vx; m.vz = h.vz; }
    else if (g.stelle) { const h = hinzu(k, g.stelle.x, g.stelle.z, a.tempo * (allein ? 1.3 : 1.1)); g.wegAlt -= dt; if (h.l > 0.5 && g.wegAlt > 0) { m.vx = h.vx; m.vz = h.vz; return m; } g.dort = (g.dort || 0) + dt; g.duckt = g.stelle.deckung && g.feuerUhr > 0; }
    if (g.feuerUhr <= 0 && g.sieht && weit < a.reichweite && !g.still) { if (schuetzen(S) < SCHUETZEN) zieleAn(S, g); else g.feuerUhr = 0.5; }
    return m;
  },

  warden(S, g, dt, sp, extra, weit) {
    const a = g.a, k = g.k, m = still(g, sp);
    if (g.generator === undefined) g.generator = a.generator;
    if (zieltGerade(g)) { if (zieleUndFeuere(S, g, dt, sp)) { zu(g, 'schirmen', 0); g.feuerUhr = zufallIn(S.r, a.pause); } return m; }
    g.feuerUhr -= dt;
    if (!g.sieht) return suchen(S, g, dt, sp);
    // stays with the others, so that the field covers them; alone it keeps its distance
    let n = 0, mx = 0, mz = 0;
    for (const o of S.gegner) if (o !== g && o.leben > 0 && !o.a.hollow && Math.hypot(o.k.x - k.x, o.k.z - k.z) < 22) { n++; mx += o.k.x; mz += o.k.z; }
    let h = null;
    if (n) { h = hinzu(k, mx / n, mz / n, a.tempo); if (h.l < 2.5) h = null; } else if (weit > a.halte + 2) h = hinzu(k, sp.x, sp.z, a.tempo); else if (weit < a.halte - 4) h = hinzu(k, sp.x, sp.z, -a.tempo);
    if (h) { m.vx = h.vx; m.vz = h.vz; }
    if (g.feuerUhr <= 0 && weit < a.reichweite && !g.still && Math.abs(norm(m.schaut - g.gier)) < 0.3) { if (schuetzen(S) < SCHUETZEN) zieleAn(S, g); else g.feuerUhr = 0.4; }
    return m;
  },
};
