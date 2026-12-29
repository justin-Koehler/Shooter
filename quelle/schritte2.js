// More kinds of mission steps for chapters 2 to 6 (kampagne.js asks this list for every kind it does not know itself).
//   nutze      { ort, sekunden, taste, radius }                hold E at a place (a lever, a hand, Compass' arm)
//   loslassen  { ort, wirkung }                              hold E as long as you like; letting go ends it
//   sprung     { kante, ort }                                a jump over a gap; you are caught on the other side
//   funkweg    { punkte:[{ ort, sag }], sekunden, wer }        a route by voice only: no marker, a clock, "left", "right", "behind you"
//   raumkampf  { ort, tore:[[x,z],…], gegner, figur }          a fight inside a set: robots come through the doors
//   streife    { ort, wachen:[{ weg:[[x,z],…], traegt }], fang, alarm }   patrols with light cones; seen = alarm, or caught
//   bagger     { ort, halden:[[x,z],…], retten:[…], gegner }   in the excavator: dig out the rubble, knock robots away
//   standhalt  { von:[x,z], n, zeilen }                        Volta strikes, you may only block (right mouse button)
//   endkampf   { art, name, titel, … }                         bosses with a rule of their own (polier, wendt, richtfest, foundation)
//   befehl     { ort, retten:[…], alle, nicht }                the marker says "out"; people are still inside. Your call.
//   einsturz   { ort, takt, r, schein, zeilen }                the ceiling comes down where the red ring appears; schein: a marker that lies
// Every kind has pruefe (form of the data), beginne and schritt (true = done, 'fehl' = back to the safe point). Without
// the picture (w.regie, tests) the rules that need one are left out and the step ends at its place.
const zahl = Number.isFinite;
const abst = (p, o) => Math.hypot(p.x - o[0], p.z - o[1]);
const anzahl = (g) => Object.values(g || {}).reduce((a, b) => a + b, 0);
const liste = (g) => Object.entries(g || {}).flatMap(([a, n]) => Array(n).fill(a));
// where a point lies from the player's look direction (richtung = unit vector)
export function seite(hier, blick, ziel) {
  const vx = ziel[0] - hier.x, vz = ziel[1] - hier.z, a = Math.atan2(blick.x * vz - blick.z * vx, blick.x * vx + blick.z * vz);
  return Math.abs(a) < 0.5 ? 'Straight ahead' : Math.abs(a) > 2.4 ? 'Behind you' : a > 0 ? 'Right' : 'Left';
}
// a patrol walks its way back and forth, waits a moment at the ends; t = seconds → { x, z, gier }
export function streifeOrt(w, t) {
  const W = w.weg, L = []; let ganz = 0;
  if (W.length < 2) return { x: W[0][0], z: W[0][1], gier: (w.blick || 0) + Math.sin(t * 0.55 + (w.phase || 0)) * 0.8 };
  for (let i = 1; i < W.length; i++) { const l = Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); L.push(l); ganz += l; }
  const v = w.tempo || 1.5, pause = 1.6, zyklus = 2 * (ganz / v + pause); let q = (t + (w.phase || 0)) % zyklus, rueck = false;
  if (q > zyklus / 2) { q -= zyklus / 2; rueck = true; }
  let s = Math.min(ganz, q * v); if (rueck) s = ganz - s;
  let i = 0, r = s; while (i < L.length - 1 && r > L[i]) { r -= L[i]; i++; }
  const f = L[i] ? r / L[i] : 0, dx = W[i + 1][0] - W[i][0], dz = W[i + 1][1] - W[i][1];
  let gier = Math.atan2(rueck ? -dx : dx, rueck ? -dz : dz); if (q * v >= ganz) gier += Math.min(1, (q - ganz / v) / pause) * Math.PI;
  return { x: W[i][0] + dx * f, z: W[i][1] + dz * f, gier };
}
export const KEGEL = { weit: 13, winkel: 0.44, laut: 3.2 };
export function imKegel(p, w, frei = () => true) {
  const dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz);
  if (d < 1.4) return true;
  if (d > KEGEL.weit) return false;
  return (dx * Math.sin(w.gier) + dz * Math.cos(w.gier)) / d > Math.cos(KEGEL.winkel) && frei(w.x, w.z, p.x, p.z);
}

const orte = (L, w, f, ort) => { if (!Array.isArray(L) || !L.length) f.push(`${w}: Orte fehlen`); else L.forEach((o) => ort(o, w)); };
const sag = (K, l) => { if (l) K.funkListe.push(typeof l === 'string' ? { wer: 'mara', text: l } : l); };
// robots walk in through doors: at most `max` at once
function durchTore(K, s, d, dt, max = 6) {
  const w = K.w; s.torUhr = (s.torUhr || 0) - dt;
  while (s.offen.length && s.torUhr <= 0 && w.lebend() < max) {
    const t = d.tore[s.torNr = ((s.torNr || 0) + 1) % d.tore.length], art = s.offen.shift(), opt = { y: 0.05 };
    if (d.figur && w.regie && art === 'laeufer') opt.figur = () => w.regie.feind(d.figur);
    w.setze(art, t[0] + (s.offen.length % 3 - 1) * 0.9, t[1], opt); s.gesetzt++; s.torUhr = 0.7;
  }
  return !s.offen.length && s.gesetzt > 0 && w.lebend() === 0;
}

export const MEHR = {
  nutze: {
    aufgabe: true,
    pruefe(d, w, f, ort) { ort(d.ort, w); if (!d.taste) f.push(`${w}: taste (what E does) fehlt`); },
    beginne(K, s, d) { K.w.marke(d.ort); s.voll = 0; },
    schritt(K, s, d, hier, dt) {
      const w = K.w, nah = abst(hier, d.ort) < (d.radius || 2.8), soll = d.sekunden || 1.2;
      if (!w.regie) return nah && (s.voll += dt) > soll;
      if (w.taste && nah !== s.nah) { s.nah = nah; w.taste(nah ? [{ k: ['E'], t: `Hold – ${d.taste}` }] : null); }
      const h = w.regie.haelt(dt, nah);
      if (nah && h > 0.05 && w.hinweis) w.hinweis(`${d.taste}… ${Math.min(100, Math.round(h / soll * 100))} %`, 0.25);
      if (h < soll || !nah) return false;
      w.regie.haltUhr = 0; w.regie.haelt(0, false); if (w.taste) w.taste(null, true);
      for (const e of d.wirkung || []) w.ereignis(e);
      return true;
    },
  },

  // hold hands as long as you like; only letting go ends it (Compass' farewell: no clock, no marker, no hurry)
  loslassen: {
    aufgabe: true,
    pruefe(d, w, f, ort) { ort(d.ort, w); },
    beginne(K, s, d) { K.w.marke(null); s.voll = 0; },
    schritt(K, s, d, hier, dt) {
      const w = K.w; if (!w.regie) return (s.voll += dt) > 2;
      if (!s.da && w.taste) { s.da = true; w.taste([{ k: ['E'], t: 'Hold his hand' }]); }
      const h = w.regie.haelt(dt, true), an = h > (s.h || 0); s.h = h;
      if (an) { s.voll += dt; if (w.hinweis && s.voll > 1.2) w.hinweis('Let go when you are ready', 0.25); }
      if (an || s.voll < 1.2) return false;
      w.regie.haltUhr = 0; w.regie.haelt(0, false); if (w.taste) w.taste(null, true); for (const e of d.wirkung || []) w.ereignis(e); return true;
    },
  },

  // a leap of faith over a gap: whoever jumps is caught on the other side
  sprung: {
    aufgabe: true,
    pruefe(d, w, f, ort) { ort(d.ort, w); ort(d.kante, w); },
    beginne(K, s, d) { K.w.marke(d.ort); },
    schritt(K, s, d, hier, dt) {
      const w = K.w; if (!w.regie) return abst(hier, d.ort) < 3;
      const y = d.ort[2] || 0, tief = hier.y < y - 0.6, weit = abst(hier, d.kante);
      if (!s.fang && tief) { if (hier.z < d.kante[1] - 0.4) { s.fang = 0.01; s.von = [hier.x, hier.z, hier.y]; } else return 'fehl'; }
      if (s.fang) { s.fang += dt * 1.4; const q = Math.min(1, s.fang); w.regie.ziehe(s.von, d.ort, q); if (q >= 1) { w.regie.stell('compass', 'steh'); return true; } return false; }
      return weit > 3 && abst(hier, d.ort) < 3.4 && hier.y > y - 0.2;
    },
  },

  funkweg: {
    aufgabe: true,
    pruefe(d, w, f, ort, funk) { orte((d.punkte || []).map((p) => p.ort), w, f, ort); for (const p of d.punkte || []) if (p.sag) funk({ wer: p.wer || d.wer, text: p.sag }, w); if (!(d.sekunden >= 20)) f.push(`${w}: sekunden ab 20`); },
    beginne(K, s, d) { s.i = 0; s.uhr = d.sekunden; s.ruf = 6; if (d.punkte[0].gegner) K._wegposten(d.punkte[0]); K.w.marke(K.w.regie ? null : d.punkte[0].ort); },
    schritt(K, s, d, hier, dt) {
      const w = K.w, P = d.punkte; s.uhr -= dt; s.ruf -= dt;
      const z = P[s.i];
      if (abst(hier, z.ort) < (d.radius || 11)) {
        s.i++; s.ruf = 7;
        if (z.sag) { K.funkListe.length = 0; K.funkUhr = Math.min(K.funkUhr, 0.2); K.funkListe.push({ wer: z.wer || d.wer, text: z.sag }); }
        if (s.i >= P.length) return true;
        if (P[s.i].gegner) K._wegposten(P[s.i]);
        if (!w.regie) w.marke(P[s.i].ort);
      }
      if (!w.regie) return false;
      const n = P[s.i], m = Math.round(abst(hier, n.ort));
      if (s.ruf <= 0 && w.richtung && K.funkUhr <= 0) { s.ruf = 6; const r = seite(hier, w.richtung(), n.ort); w.funk(d.wer, `${r}${r === 'Straight ahead' ? '' : ', Funke'}. ${Math.max(10, Math.round(m / 10) * 10)} metres.`, 'jetzt'); }
      w.ziel(`${d.text} – ${Math.max(0, Math.ceil(s.uhr))} s`);
      if (s.uhr <= 0) { w.funk(d.wer, d.zuSpaet || 'Too slow. We start again from the last corner.', 'jetzt'); return 'fehl'; }
      return false;
    },
  },

  raumkampf: {
    aufgabe: true,
    pruefe(d, w, f, ort, funk, gegner) { ort(d.ort, w); orte(d.tore, w, f, ort); gegner(d.gegner, w, 20, false); if (!anzahl(d.gegner)) f.push(`${w}: keine Roboter`); },
    beginne(K, s, d) { K.w.marke(d.ort); s.offen = liste(d.gegner); },
    schritt(K, s, d, hier, dt) {
      const fertig = durchTore(K, s, d, dt, d.zugleich || 5), rest = s.offen.length + K.w.lebend();
      if (rest !== s.rest) { s.rest = rest; K.w.ziel(rest ? `${d.text} – ${rest} left` : ''); }
      return fertig;
    },
  },

  streife: {
    aufgabe: true,
    pruefe(d, w, f, ort) { ort(d.ort, w); if (!Array.isArray(d.wachen) || !d.wachen.length || d.wachen.some((q) => !Array.isArray(q.weg) || q.weg.some((o) => !o.every(zahl)))) f.push(`${w}: wachen mit weg fehlen`); },
    beginne(K, s, d) { K.w.marke(d.ort); s.t = 0; s.auf = 0; if (K.w.regie) K.w.regie.streife(d.wachen); },
    schritt(K, s, d, hier, dt) {
      const w = K.w; s.t += dt;
      const da = abst(hier, d.ort) < (d.radius || 4);
      if (!w.regie) return da;
      const L = d.wachen.map((q) => streifeOrt(q, s.t)); w.regie.streifeBild(L, s.auf);
      const wer = s.alarm ? null : L.find((p) => imKegel(hier, p, w.sichtFrei));
      s.auf = Math.max(0, Math.min(1, s.auf + (wer ? dt * (abst(hier, [wer.x, wer.z]) < 6 ? 3 : 1.3) : -dt * 0.6)));
      const laut = d.alarm && !s.alarm && w.lautstark && w.lautstark();
      if (s.auf >= 1 || laut) {
        K.ereignis.push({ typ: 'gesehen' });
        if (d.fang) { w.regie.streifeWeg(); w.funk('kern', d.gesehen || 'There you are, Funke. Please stand still.', 'jetzt'); return 'fehl'; }
        // the whole city hears it: patrols come from everywhere, and nobody is saved quietly any more
        s.alarm = true; s.auf = 0; K.ereignis.push({ typ: 'leuteWeg', rest: 0 }); w.funk('zirkel', d.gesehen || 'They have seen you. The whole city has seen you.', 'jetzt');
        w.regie.streifeWeg(); s.offen = liste(d.alarm); s.torUhr = 0;
        const p = w.plaetze(Math.ceil(s.offen.length / 3), [hier.x, hier.z], 18, 34); p.forEach((q) => { const fr = s.offen.splice(0, 3); if (fr.length) (w.landen ? w.landen(q.x, q.z, fr) : fr.forEach((a) => w.setze(a, q.x, q.z))); });
      }
      if (s.alarm) { const n = w.lebend(); w.ziel(n ? `ALARM – fight your way through (${n})` : d.text); return da && n === 0; }
      if (da) w.regie.streifeWeg();
      return da;
    },
  },

  bagger: {
    aufgabe: true,
    pruefe(d, w, f, ort, funk, gegner) { ort(d.ort, w); orte(d.halden, w, f, ort); gegner(d.gegner, w, 24, false); },
    beginne(K, s, d) { s.i = 0; s.offen = liste(d.gegner); s.spawnUhr = 3; s.luft = d.luft || 0; K.w.marke(d.halden[0]); if (K.w.regie) K.w.regie.bagger(d); },
    schritt(K, s, d, hier, dt) {
      const w = K.w;
      if (!w.regie) { if (abst(hier, d.halden[s.i]) < 7 && (s.uhr = (s.uhr || 0) + dt) > 3) { s.uhr = 0; s.i++; if (s.i < d.halden.length) w.marke(d.halden[s.i]); } return s.i >= d.halden.length; }
      s.spawnUhr -= dt;
      if (s.spawnUhr <= 0 && s.offen.length) { s.spawnUhr = d.takt || 6; K._nachschub(s, d.ort, d.zugleich || 6, 20, 40, true); }
      const B = w.regie.baggerSchritt(dt);
      for (const i of B.frei) { sag(K, (d.zeilen || [])[i]); if (d.retten && d.retten[i]) w.regie.starte({ was: 'besetzung', pose: 'hock', ...d.retten[i] }); }
      const n = B.H.findIndex((h) => h.rest > 0);
      if (n < 0) { w.regie.baggerWeg(); w.raeume(); return true; }
      if (n !== s.i) { s.i = n; } w.marke(d.halden[n]);
      // the air under the rubble runs out
      if (d.luft && (s.luft -= dt) <= 0) { w.funk(d.erstickt.wer, d.erstickt.text, 'jetzt'); return 'fehl'; }
      w.ziel(`${d.text} – ${B.H.filter((h) => h.rest <= 0).length}/${B.H.length}${d.luft ? ` – air ${Math.max(0, Math.ceil(s.luft / d.luft * 100))} %` : ''}`);
      return false;
    },
  },

  standhalt: {
    aufgabe: true,
    pruefe(d, w, f, ort, funk) { ort(d.ort, w); for (const l of Object.values(d.zeilen || {})) funk(l, w); if (!(d.n >= 3)) f.push(`${w}: n ab 3`); },
    beginne(K, s, d) { K.w.marke(d.ort); s.n = 0; s.uhr = 3; s.lade = 0; s.winkel = 0; if (K.w.regie) { K.w.regie.voltaGegner(d.ort); K.w.taste && K.w.taste([{ k: ['RMB'], t: 'Hold the axe up – do not strike' }]); } },
    schritt(K, s, d, hier, dt) {
      const w = K.w; s.uhr -= dt;
      if (!w.regie) { if (s.uhr <= 0) { s.uhr = 1; s.n++; } return s.n >= d.n; }
      const e = w.regie.standhalt(dt, s, d, hier);
      if (e === 'block') { s.n++; sag(K, (d.zeilen || {})[s.n]); }
      else if (e === 'schlag') { s.n = Math.max(0, s.n - 1); if (!s.mahn) { s.mahn = true; w.funk('oskar', "Don't hit her, Jonas! She's not the enemy – just stay on your feet!", 'jetzt'); } }
      w.ziel(`${d.text} – ${s.n}/${d.n}`);
      if (s.n < d.n) return false;
      w.regie.axt(false); if (w.taste) w.taste(null, true); return true;
    },
  },

  endkampf: {
    aufgabe: true, boss: true,
    pruefe(d, w, f, ort, funk, gegner) { ort(d.ort, w); if (!['polier', 'wendt', 'richtfest', 'foundation'].includes(d.art)) f.push(`${w}: art unbekannt`); gegner(d.begleit, w, 14, false); for (const o of d.laternen || []) ort(o, w); for (const o of d.retten || []) ort(o, w); if (!d.name) f.push(`${w}: name fehlt`); for (const l of Object.values(d.zeilen || {})) funk(l, w); },
    beginne(K, s, d) {
      const w = K.w, gross = d.art === 'richtfest' || d.art === 'foundation'; w.marke(d.ort); s.gross = gross; s.offen = liste(d.begleit); s.t = 0; s.an = new Set(); s.gesagt = new Set();
      if (gross) { w.boss(true, d); s.g = w.setze('koloss', d.ort[0], d.ort[1]); }
      else s.g = w.setze('brecher', d.ort[0], d.ort[1], { y: 0.05, ruestung: d.ruestung || 300, h: d.art === 'wendt' ? 1.95 : 3, figur: w.regie ? () => w.regie.feind(d.art) : undefined });
      if (w.regie) w.regie.endkampf(s, d);
      for (const o of d.retten || []) s.ids.push(w.sammler('bewohner', o[0], o[1], o[2] || 0, o[3], o[4]));
    },
    schritt(K, s, d, hier, dt) {
      const w = K.w; s.t += dt; s.spawnUhr -= dt;
      if (s.t > 6 && s.spawnUhr <= 0 && s.offen.length) { s.spawnUhr = d.takt || 9; if (d.tore) { const t = d.tore[s.offen.length % d.tore.length]; w.setze(s.offen.shift(), t[0], t[1], { y: 0.05 }); } else K._nachschub(s, d.ort, d.zugleich || 5, 18, 34); }
      const L = s.g && zahl(s.g.leben) ? s.g.leben / (s.g.max || 1) : w.lebend() ? 1 : 0;
      for (const [k, l] of Object.entries(d.zeilen || {})) if (!s.gesagt.has(k) && L * 100 <= +k && L > 0) { s.gesagt.add(k); sag(K, l); }
      const fehlt = s.ids.filter((i) => !w.gesammelt(i)).length;
      if (w.regie) {
        w.regie.endkampfSchritt(dt, s, d, hier);
        const z = d.laternen ? ` – ${s.an.size}/${d.laternen.length} lanterns` : s.ids.length ? ` – ${s.ids.length - fehlt}/${s.ids.length} people out` : '';
        w.ziel(L > 0 ? d.text + z : fehlt ? `Get the last ones out${z}` : ''); if (L <= 0 && fehlt) w.marke(d.retten[s.ids.findIndex((i) => !w.gesammelt(i))]);
      }
      const tot = s.g && zahl(s.g.leben) ? s.g.leben <= 0 : w.lebend() === 0;
      if (!tot || (fehlt && w.regie)) return false;
      if (s.gross) w.boss(false); if (w.regie) w.regie.endkampfAus();
      return s.gross || w.regie ? (s.aus = (s.aus || 0) + dt) > (w.regie ? 1.6 : 0) : true;
    },
  },

  befehl: {
    aufgabe: true,
    pruefe(d, w, f, ort, funk) { ort(d.ort, w); orte(d.retten, w, f, ort); for (const l of [...(d.alle || []), ...(d.nicht || []), ...(d.je || [])]) funk(l, w); },
    beginne(K, s, d) { K.w.marke(d.ort); s.t = 0; s.n = 0; s.uhr = d.sekunden || 0; for (const o of d.retten) s.ids.push(K.w.sammler('bewohner', o[0], o[1], o[2] || 0, o[3], o[4])); },
    schritt(K, s, d, hier, dt) {
      const w = K.w, n = s.ids.filter((i) => w.gesammelt(i)).length; s.t += dt;
      if (n > s.n) { for (let i = s.n; i < n; i++) sag(K, (d.je || [])[i]); s.n = n; if (w.regie) w.regie.gerettet(1); }
      const da = abst(hier, d.ort) < (d.radius || 2.5) && s.t > 4;
      if (!da) return false;
      // the marker wanted you out. It never says that somebody is left – Compass does.
      const alle = n >= d.retten.length;
      if (!alle && w.regie && !s.gefragt) { s.gefragt = true; s.warte = 6; sag(K, d.frage); }
      if (!alle && w.regie && (s.warte = (s.warte || 0) - dt) > 0) return false;
      K.funkListe.push(...((alle ? d.alle : d.nicht) || [])); if (!alle) K.ereignis.push({ typ: 'leuteWeg', rest: d.retten.length - n });
      return true;
    },
  },

  einsturz: {
    aufgabe: true,
    pruefe(d, w, f, ort, funk) { ort(d.ort, w); if (d.schein) ort(d.schein, w); for (const l of d.zeilen || []) funk(l, w); },
    beginne(K, s, d) { K.w.marke(K.w.regie ? d.schein || d.ort : d.ort); s.t = 0; s.uhr = 1.5; s.z = 0; s.L = []; s.weg = 0; s.ab = null; },
    schritt(K, s, d, hier, dt) {
      const w = K.w; s.t += dt;
      const D = abst(hier, d.ort); if (s.ab === null) s.ab = D;
      const Z = d.zeilen || [], f = 1 - D / Math.max(1, s.ab);
      if (s.z < Z.length && f > (s.z + 0.35) / (Z.length + 0.4)) sag(K, Z[s.z++]);
      if (D < (d.radius || 2.4)) { while (s.z < Z.length) sag(K, Z[s.z++]); if (w.regie) w.regie.fallWeg(); return true; }
      if (!w.regie) return false;
      if (d.schein && abst(hier, d.schein) < 3 && s.t > 3) { w.funk(d.wer || 'wendt', d.gehorcht || 'Good. That was the order. …Listen. Somebody is still knocking.', 'jetzt'); w.regie.fallWeg(); return 'fehl'; }
      s.uhr -= dt;
      if (s.uhr <= 0) { s.uhr = (d.takt || 1.5) * (0.8 + Math.random() * 0.4); w.regie.fall(hier, d.r || 2.4, d.warn || 1.5, d.schaden || 26); }
      return false;
    },
  },
};
export const MEHR_AUFGABEN = Object.keys(MEHR).filter((t) => MEHR[t].aufgabe);
