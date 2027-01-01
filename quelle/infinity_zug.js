// The train fight on the elevated railway, part of a story mission (offenzug.js). Rules only; trains and world: fracturezug.js, through
// d.kulisse.

// the train takes the left track: on the right one stands the open car of the station (brooklynoben.js); 193 = just north of its gate
const spur = (linie, q = -2) => linie.map((p) => ({ ...p, x: p.x + p.nx * q, z: p.z + p.nz * q }));
const TRUPP = (w) => (w < 4 ? ['trooper', 'trooper', 'trooper', 'hound'] : w < 8 ? ['trooper', 'trooper', 'trooper', 'hound', 'trooper'] : w < 14 ? ['trooper', 'hound', 'bulwark', 'trooper', 'engineer', 'breacher'] : ['trooper', 'bulwark', 'hound', 'warden', 'trooper', 'breacher', 'marksman']);
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));

export const zugRaum = {
  start(L, M) {
    const d = L.d, K = d.kulisse, w = L.P.welle; Object.assign(M, { zurueck: { x: d.spieler.k.x, z: d.spieler.k.z }, fern: true, halt: 298, zug: K.bahnAn(spur(d.bahn), 193, M.arten || ['zu', 'zu', 'offen', 'zu']), t: 0, bruecken: [], robos: [], spaeter: [], ab: 0, phase: 'fahrt' });
    zugRaum._hin(L, M); const W = TRUPP(w); W.forEach((a, i) => zugRaum._robo(L, M, a, 1 + Math.floor(i * 3 / W.length), (i % 3) * 3 - 3, i % 2 ? 0.7 : -0.7));
    // two climb out of the windows later, drones fly alongside
    M.spaeter = [[4, 'trooper', 1, -2.4, 1], ...(w > 3 ? [[7, 'trooper', 3, 2.6, -1]] : []), ...(w > 8 ? [[10, 'trooper', 2, -3, -1]] : [])]; if (w > 5) zugRaum._robo(L, M, 'drifter', 1, 0, 0);
    for (const s of [233, 257, 281]) M.bruecken.push({ s, p: K.bruecke(M.zug, s), gewarnt: false });
    // the other track: a train that comes out of one rift and drives into the next
    M.gegen = { uhr: 5, von: 171, bis: 231, zug: null }; for (const s of [M.gegen.von, M.gegen.bis]) { const q = K.bahnPunkt(spur(d.bahn, 2), s); K.riss(q.x, q.y - 1.2, q.z, 2.9, Math.PI / 2 - q.w, 0); }
    L.A.banner('ALL ABOARD', 'Clear the roofs. Do not fall off', 2.6, 'blau');
  },
  _robo(L, M, a, wagen, u, v) { const q = M.zug.punkt(wagen, u, v), g = L.neu(a, q.x, q.z); g.k.y = q.y; g.zustand = 'jagt'; g.wagen = wagen; M.robos.push(g); return g; },
  _hin(L, M) { const i = M.zug.wagen.findIndex((w) => !w.los), q = M.zug.punkt(Math.max(0, i), i ? -4.6 : -3.5); L.d.spieler.k.zug = null; L.d.versetze(q.x, q.y + 0.1, q.z, -Math.PI / 2 - q.w); },
  // a jump from one place on the train (or beside it) to another
  _spring(g, von, nach, dauer = 0.9, hoch = 2.2) { g.bogen = { von, nach, t: 0, dauer, hoch }; g.wagen = nach[0]; },
  schritt(L, M, pl, dt, lebend) {
    const d = L.d, k = d.spieler.k, K = d.kulisse, Z = M.zug, alle = d.gefecht.schlacht.gegner; M.t += dt;
    if (M.phase === 'fahrt' || M.phase === 'ende') { const rest = M.halt - Z.s; Z.v = rest <= 0 ? 0 : Math.min(4.4, 0.4 + rest * 0.5); }
    for (const g of alle) if (g.wagen === undefined) g.wagen = 2;   // called in: they land on the train, too
    K.fahre(dt, [{ k, dreh: (w) => { d.spieler.gier -= w; } }, ...alle.filter((g) => g.leben > 0).map((g) => ({ k: g.k, fest: [0, g.wagen], frei: !!g.a.flug }))]);
    for (const g of alle) if (g.bogen && g.leben > 0) { const b = g.bogen, p = Z.punkt(...b.von), q = Z.punkt(...b.nach), u = Math.min(1, (b.t += dt) / b.dauer); g.k.x = p.x + (q.x - p.x) * u; g.k.z = p.z + (q.z - p.z) * u; g.k.y = p.y + (b.tief || 0) * (1 - u) + 4 * u * (1 - u) * b.hoch; g.k.vy = 0; if (u >= 1) g.bogen = null; }
    // drones keep up with the train, close enough for everybody
    const nah = d.gefecht.schlacht.gegner.some((g) => g.leben > 0 && !g.a.flug) ? 6.5 : 3.2;
    for (const g of alle) if (g.leben > 0 && g.a.flug && !g.bogen) { const i = klemm(g.wagen, Z.wagen.findIndex((w) => !w.los), Z.n - 1), [u, v] = Z.innen(i, g.k), p = Z.punkt(i, klemm(u, -5, 5), klemm(v, -nah, nah)), f = Math.min(1, 3 * dt); g.k.x += (p.x - g.k.x) * f; g.k.z += (p.z - g.k.z) * f; const y = p.y + (nah > 4 ? 2.4 : 1.1); g.k.y += (Math.max(y - 0.5, Math.min(y + 1.5, g.k.y)) - g.k.y) * f; }
    // robots that were knocked off the train are gone
    for (const g of [...alle]) if (g.leben > 0 && !g.a.flug && !g.bogen) { g.abUhr = g.k.y < 7 + Z.hub || (g.k.y < 10 + Z.hub && Z.unter(g.k) < 0) ? (g.abUhr || 0) + dt : 0; if (g.abUhr > (g.k.y < 7 + Z.hub ? 0.7 : 3)) d.gefecht.schlacht.treffe(g, 1e6); }
    // off the train: down in the street, on the tracks beside it, or left behind on the loose car
    const drauf = Z.unter(k), daneben = drauf < 0 && k.y < 10 + Z.hub && !(M.gegen.zug && M.gegen.zug.unter(k) >= 0) || drauf === 0 && Z.wagen[0].los < -5; M.unten = daneben ? (M.unten || 0) + dt : 0;
    if (M.unten > (k.y < 7 + Z.hub ? 0.5 : 1.3)) { M.unten = 0; zugRaum._hin(L, M); if (drauf < 0) d.schade(18, k.x, k.z); L.A.hinweis('Stay on the train!', 1.6); }
    if (Z.v) d.spieler.beben = Math.max(d.spieler.beben || 0, 0.04);
    M.spaeter = M.spaeter.filter(([t, a, w, u, s]) => { if (M.t < t || M.phase !== 'fahrt') return M.phase === 'fahrt'; const g = zugRaum._robo(L, M, a, w, u, s * 1.1); zugRaum._spring(g, [w, u, s * 1.8], [w, u, s * 0.9], 1.3, 0.3); g.bogen.tief = -1.9; return false; });
    // hounds follow from car to car
    const hier = Z.unter(k); for (const g of alle) if (g.art === 'hound' && g.leben > 0 && !g.bogen && !g.abUhr && hier >= 0 && hier !== g.wagen && (g.satz = (g.satz ?? 1.5) - dt) <= 0) { const n = g.wagen + Math.sign(hier - g.wagen); g.satz = 2.2; if (Z.wagen[n] && !Z.wagen[n].los) zugRaum._spring(g, [g.wagen, klemm(Z.innen(g.wagen, g.k)[0], -5, 5), 0], [n, n > g.wagen ? -4 : 4, 0], 0.7, 1.8); }
    if (M.phase === 'fahrt') zugRaum._fahrt(L, M, dt, hier);
    if (!lebend && !M.spaeter.length) L._geschafft();
  },
  _fahrt(L, M, dt, hier) {
    const d = L.d, k = d.spieler.k, K = d.kulisse, Z = M.zug, G = M.gegen;
    // low bridges: slide or be swept back
    for (const b of M.bruecken) { const i = Z.unter(k); if (i < 0) continue; const [u] = Z.innen(i, k), weit = b.s - (Z.wagen[i].s + u); if (!b.gewarnt && weit > 0 && weit < 11) { b.gewarnt = true; L.A.hinweis('LOW BRIDGE  ·  SLIDE!', 1.8); L.K.marker(false); } if (Math.abs(weit) < 0.45 && !d.spieler.slide && k.y + k.h > b.p.y + 0.04 && k.y < b.p.y + 0.9 && !(b.zu > M.t)) { b.zu = M.t + 1.2; d.schade(14, k.x, k.z); const c = Math.cos(Z.wagen[i].lage.w), s = Math.sin(Z.wagen[i].lage.w); k.x -= c * 1.6; k.z -= s * 1.6; k.vy = 1.5; L.A.hinweis('Under it, not into it', 1.4); } }
    // the rear car comes off once everybody has gone forward
    if (!M.ab && hier > 0 && M.t > 6 && !d.gefecht.schlacht.gegner.some((g) => g.leben > 0 && g.wagen === 0)) { M.ab = M.t; Z.wagen[0].v = -0.6; Z.wagen[0].los = -0.45; L.A.banner('CAR UNCOUPLED', 'There is no way back', 2, 'rot'); const q = Z.punkt(0, 6); d.blitz(q.x, q.y - 1, q.z, 'wand'); } else if (M.ab) Z.wagen[0].v = Math.max(-Z.v - 1.5, Z.wagen[0].v - 1.6 * dt);
    // the ghost train
    if (!G.zug && (G.uhr -= dt) <= 0 && Z.s < 226) { G.zug = K.bahnAn(spur(d.bahn, 2), G.bis + 22, ['geist', 'geist', 'geist'], { von: G.von, bis: G.bis, v: -5 }); }
    if (G.zug && G.zug.s < G.von - 22) { K.bahnWeg(G.zug); G.zug = null; G.uhr = 9; }
  },
  weg(L, M) { L.d.versetze(M.zurueck.x, 0.2, M.zurueck.z); },
};
