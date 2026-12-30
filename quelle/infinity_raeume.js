// FRACTURE: the rooms that bring their own rules (infinityspiel.js runs the simple ones). Each: start(L, M, pl), schritt(L, M, pl, dt,
// alive), text(M, pl, alive) for the HUD, optional weg(L, M). L: InfinityLauf, M: the room's state. A room ends with L._geschafft().
import { PORTALE } from './infinity.js';

const ROT = [1.4, 0.3, 0.15], GELB = [1, 0.75, 0.2], TUERKIS = [0.2, 1, 0.9], s = (x) => Math.max(0, Math.ceil(x));
const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const tor = (q, art, name, text) => ({ ...q, farbe: PORTALE.blau.farbe, zeilen: [art, name, text] });
// late or lost: the run goes on, the reward is plain
const verpasst = (L, titel) => { L.P.lohn.misslungen = true; L.A.banner(titel, 'Only a plain card this time', 2.6, 'rot'); L._abschalten(); };

// the train takes the left track: on the right one stands the open car of the station (brooklynoben.js); 193 = just north of its gate
export const spur = (linie, q = -2) => linie.map((p) => ({ ...p, x: p.x + p.nx * q, z: p.z + p.nz * q }));
export const DUELLE = ['bulwark', 'breacher', 'marksman', 'warden', 'commander'];
// the way of the parkour through Brooklyn: [x, height, z, …]. Tracks 7.87 m, barber 11.35 m, corner house 18.8 m (brooklynplan.js)
// floating pieces of the city (fracturestuecke.js): [size along x, size along z] of the walkable top
export const MASSE = { beton: [4.4, 4.2], fassade: [4.6, 4.2], taxis: [4.9, 4.0], gleis: [4.6, 4.0], treppe: [4.2, 4.0], tafel: [5.0, 4.0], haus: [4.6, 4.4], waggon: [8.4, 3.2], taxi: [5.2, 1.9] };
export const WEG = {
  brocken: [[12.2, 9.3, 9.5, 'beton'], [6.2, 10.4, 6, 'gleis'], [0.2, 11.4, 2.6, 'taxis'], [-3.6, 13.2, -7.6, 'treppe'], [1.6, 14.3, -12, 'tafel'], [2.2, 15.5, -18.4, 'haus'], [-0.6, 16.7, -23.8, 'fassade'], [-4.6, 17.8, -19.4, 'waggon']],
  // only to look at: kind, x, y, z, turned by (x, y, z). What the rift has pulled up around the course
  treibgut: [['taxi', 8.5, 14.5, -2, 0.5, 0.7, 2.6], ['waggon', 15, 21, -16, 0.35, 0.9, 0.5], ['fassade', -13, 23, -8, 1.2, 0.4, 0.5], ['haus', 10, 25, 4, 2.7, 0.6, 0.3], ['gleis', -9, 17, 3, 0.8, 1.9, 0.4], ['taxi', -9.5, 21.5, -27, 2.2, 1.4, 0.4], ['tafel', 12.5, 17.5, -28, 1.35, -0.6, 0.15], ['treppe', 11, 21, -9.5, 0.5, 2.4, 0.6], ['beton', -3, 26, -12, 0.6, 0.3, 0.9], ['taxi', 2, 23, -34, 0.3, 2.8, 1.1]],
  riss: [3, 33, -22, 13],
  ringe: [[14.5, 7.87, 42], [16.4, 7.87, 27, 'RUN'], [6.2, 10.4, 6, 'JUMP'], [-16, 11.35, -3, 'ROOF'], [1.6, 14.3, -12, 'UP'], [-15, 18.8, -20, 'TOP'], [-24, 7.87, -40, 'LEAP'], [-50, 7.87, -40, 'FINISH']],
};
export const REGELN = {   // the anomalies
  leicht: { name: 'Low gravity', text: 'You weigh a third – and so do they' },
  knall: { name: 'Everything explodes', text: 'Every robot leaves a bomb behind' },
  axt: { name: 'No ammunition', text: 'Rounds do not work here. Axe, tanks and fire do' },
  rasend: { name: 'Fast forward', text: 'Robots are much faster – and much weaker' },
};

export const RAUM = {
  // a fleeing elite: runs from place to place, drops bombs, stumbles when it is hurt
  jagd: {
    start(L, M, pl) {
      const q = L._ort(12, 20), g = M.g = L.neu('trooper', q.x, q.z, { figur: L.d.figur('laeufer') });
      Object.assign(g, { gesteuert: true, zustand: 'jagt', elite: 'The Runner', geprueft: true, ruestung: 0, zurueckGewesen: true }); g.leben = g.max = Math.round(720 * pl.leben);
      M.frist = 60; M.bombe = 3; M.stolpert = 0; M.stufe = 3; for (let i = 0; i < 2 + pl.wache; i++) { const p = L._ort(10, 22); L.neu('trooper', p.x, p.z); }
      L.A.banner('THE RUNNER', 'It carries your card. Do not lose it', 3, 'rot');
    },
    schritt(L, M, pl, dt, lebend) {
      const g = M.g, d = L.d, k = d.spieler.k;
      if (g.leben <= 0) { d.marke(null); if (!M.ab) { M.ab = true; M.frist = 0; L._scherben(8); L.A.banner('Got it', 'Clear the rest', 2, 'blau'); } if (!lebend) L._geschafft(); return; }
      if ((M.frist -= dt) <= 0) { g.stumm = true; verpasst(L, 'It got away'); M.g = { leben: 0 }; M.ab = true; M.frist = 0; return; }
      const st = Math.floor(g.leben / g.max * 4); if (st < M.stufe) { M.stufe = st; M.stolpert = 1.6; L.K.marker(true); L.A.hinweis('It stumbles!', 1); }
      if ((M.stolpert -= dt) > 0) { g.tempo = 0; } else {
        if (!M.ziel || weit(M.ziel, g.k) < 1.5 || (M.haengt = (M.haengt || 0) + dt) > 6) { M.haengt = 0; let b = null, bw = -1; for (let i = 0; i < 5; i++) { const q = L._ort(6, 27), w = weit(q, k) - 0.4 * weit(q, g.k); if (w > bw) { bw = w; b = q; } } M.ziel = b; }
        const l = weit(M.ziel, g.k) || 1, v = 7.4, dx = (M.ziel.x - g.k.x) / l, dz = (M.ziel.z - g.k.z) / l, x0 = g.k.x, z0 = g.k.z;
        g.gier = Math.atan2(-dx, -dz); g.tempo = v; g.gang = (g.gang || 0) + v * dt * 1.6;
        // slides along whatever stands in its way
        const f = M.um > 0 ? 1 : 0; if (M.um > 0) M.um -= dt; d.raum.bewege(g.k, (dx * (1 - f) - dz * f * M.seite) * v * dt, (dz * (1 - f) + dx * f * M.seite) * v * dt, dt, d.gefecht.extra);
        if (Math.hypot(g.k.x - x0, g.k.z - z0) < v * dt * 0.3 && !(M.um > 0)) { M.um = 0.7; M.seite = M.seite === 1 ? -1 : 1; }
      }
      if ((M.bombe -= dt) <= 0) { M.bombe = 3.2; L.P.wunder.bombe(g.k.x, g.k.z); }
      if ((L.P.markeUhr -= dt) <= 0) { L.P.markeUhr = 0.2; d.marke([g.k.x, g.k.z]); }
    },
    text: (M, pl, n) => (M.ab ? `${n} robots left` : 'Bring the runner down'),
  },
  // from rift to rift while the ground behind you falls away
  flucht: {
    start(L, M) { M.n = 0; M.alle = 5 + Math.min(4, Math.floor(L.P.welle / 6)); M.zuSpaet = 0; M.brennt = 0; M.ruhig = 0; RAUM.flucht._tor(L, M); L.K.warnung(0); },
    _tor(L, M) {
      const k = L.d.spieler.k; let b = null, bw = 1e9;
      for (let i = 0; i < 8; i++) { const q = L._ort(2, 32), w = Math.abs(weit(q, k) - 27); if (w < bw) { bw = w; b = q; } }
      M.x = b.x; M.z = b.z; M.von = { x: k.x, z: k.z }; M.frist = weit(b, k) / 5 + 4.5; M.ganz = M.frist; L.d.marke([b.x, b.z]); L.d.bild.portale([tor(b, `Rift ${M.n + 1} / ${M.alle}`, 'RUN', 'Do not look back')]);
      if (M.n) for (let i = 0; i < 2; i++) { const w = i * 2 - 1; L.neu('trooper', b.x + w * 3, b.z + 3); }
    },
    schritt(L, M, pl, dt) {
      const k = L.d.spieler.k, d = L.d; if (!M.offen) { if (!d.gefecht.lebend()) L._geschafft(); return; }
      M.frist -= dt;
      if ((L.P.markeUhr -= dt) <= 0) { L.P.markeUhr = 0.35; const f = 1 - Math.max(0, M.frist) / M.ganz; d.bild.gefahr(M.von.x, M.von.z, 3 + f * weit(M, M.von) * 0.9, 0.4, 0xff3b20); }
      if (M.frist <= 0) { if ((M.brennt -= dt) <= 0) { M.brennt = 0.5; d.schade(6, M.von.x, M.von.z); d.knallBild(k.x + (Math.random() - 0.5) * 8, k.z + (Math.random() - 0.5) * 8, 3); } M.spaet = true; if ((M.zuSpaet += dt) > 12) { M.offen = false; d.bild.portale([]); verpasst(L, 'Pulled out at the last second'); return; } }
      if (weit(M, k) < 2 && k.y < 4) {
        L.K.marker(true); L.H(8); if (++M.n >= M.alle) { M.offen = false; M.frist = 0; if (M.spaet) L.P.lohn.misslungen = true; else L._scherben(12); d.bild.portale([]); L._fertig('You made it', M.spaet ? 'Singed, but alive' : 'Not a scratch from the collapse'); L._abschalten(); } else RAUM.flucht._tor(L, M);
      }
    },
    text: (M) => (M.offen ? `Rift ${Math.min(M.n + 1, M.alle)} / ${M.alle}${M.frist <= 0 ? ' · the ground is gone!' : ''}` : 'Out!'),
  },
  kopfgeld: {
    start(L, M, pl) {
      const W = L.P.welle < 6 ? ['trooper', 'trooper', 'bulwark'] : ['bulwark', 'marksman', 'breacher'];
      M.ziele = W.map((a, i) => { const q = L._ort(10, 24), g = L.neu(a, q.x, q.z); g.elite = `Target ${i + 1}`; g.geprueft = true; g.leben = g.max = Math.round(g.max * 2); return g; });
    },
    schritt(L, M, pl, dt) {
      const Z = M.ziele.filter((g) => g.leben > 0), k = L.d.spieler.k;
      if (!Z.length) { if (M.offen) { M.offen = false; L._scherben(10); L._fertig('Bounty paid', 'The rest gives up'); L._abschalten(); } else if (!L.d.gefecht.lebend()) L._geschafft(); return; }
      if ((L.P.markeUhr -= dt) <= 0) { L.P.markeUhr = 0.3; const g = Z.sort((a, b) => weit(a.k, k) - weit(b.k, k))[0]; L.d.marke([g.k.x, g.k.z]); for (const q of Z) L.d.zone(q.k.x, q.k.z, 1.3, ROT, 0.35); }
      if (L.P.drops.length) L._landen(dt);
    },
    text: (M) => `Targets ${3 - M.ziele.filter((g) => g.leben > 0).length} / 3`,
  },
  // on the roofs of a subway train that drives over Fulton Avenue and brakes above the crossing (Brooklyn only: d.bahn, its railway line)
  zug: {
    start(L, M) {
      const d = L.d, K = d.kulisse; M.zurueck = { x: d.spieler.k.x, z: d.spieler.k.z }; M.fern = true; M.halt = 298; K.bahnAn(spur(d.bahn), 193);
      RAUM.zug._hin(L);
      const W = L.P.welle < 6 ? ['trooper', 'laeufer', 'trooper', 'laeufer', 'trooper', 'trooper'] : L.P.welle < 14 ? ['trooper', 'trooper', 'bulwark', 'trooper', 'engineer', 'breacher', 'trooper'] : ['trooper', 'bulwark', 'trooper', 'warden', 'trooper', 'breacher', 'marksman', 'trooper'];
      M.robos = W.map((a, i) => { const w = 1 + Math.floor(i * 3 / W.length), q = K.wagenOrt(w, (i % 3) * 3 - 3, i % 2 ? 0.7 : -0.7), g = L.neu(a, q.x, q.z); g.k.y = q.y; g.zustand = 'jagt'; g.wagen = w; return g; });
      L.A.banner('ALL ABOARD', 'Clear the roofs. Do not fall off', 2.6, 'blau');
    },
    _hin(L) { const q = L.d.kulisse.wagenOrt(0, -3.5); L.d.versetze(q.x, q.y + 0.1, q.z, -Math.PI / 2 - q.w); },
    schritt(L, M, pl, dt, lebend) {
      const d = L.d, k = d.spieler.k, K = d.kulisse, rest = M.halt - K.bahn.s, v = rest <= 0 ? 0 : Math.min(4.4, 0.4 + rest * 0.5);
      for (const g of d.gefecht.schlacht.gegner) if (g.wagen === undefined) g.wagen = 2;   // called in: they land on the train, too
      K.bahnSchritt(dt, v, [{ k, dreh: (w) => { d.spieler.gier -= w; } }, ...d.gefecht.schlacht.gegner.filter((g) => g.leben > 0 && !g.a.flug).map((g) => ({ k: g.k, fest: g.wagen }))]);
      if (k.y < 7 && (M.unten = (M.unten || 0) + dt) > 0.7) { M.unten = 0; RAUM.zug._hin(L); d.schade(18, k.x, k.z); L.A.hinweis('Stay on the train!', 1.6); }
      if (v) d.spieler.beben = Math.max(d.spieler.beben || 0, 0.04);
      if (!lebend) L._geschafft();
    },
    weg(L, M) { L.d.versetze(M.zurueck.x, 0.2, M.zurueck.z); },
    text: (M, pl, n) => `${n} robots on the train`,
  },
  duell: {
    start(L, M, pl) {
      const art = DUELLE[Math.min(DUELLE.length - 1, Math.floor(L.P.welle / 5))], q = L._ort(12, 20), g = M.g = L.neu(art, q.x, q.z);
      g.elite = 'Duelist'; g.geprueft = true; g.leben = g.max = Math.round(g.max * 4.6 + 450); g.a = { ...g.a, tempo: g.a.tempo * 1.2 }; M.x0 = q.x;
      if (L.P.welle >= 7) L.P.wunder.zeichne(g, L.P.welle, 1); L.A.banner(art.toUpperCase(), 'One opponent. No help for either of you', 3, 'rot'); L.d.bossMusik(true);
    },
    schritt(L, M, pl, dt, lebend) { if ((L.P.markeUhr -= dt) <= 0) { L.P.markeUhr = 0.3; L.d.marke([M.g.k.x, M.g.k.z]); } if (!lebend && M.g.leben <= 0) L._geschafft(); },
    text: (M) => `Duelist ${s(M.g.leben / M.g.max * 100)}%`,
  },
  // a fort: walls with three gaps, turrets, a generator in the middle
  belagerung: {
    start(L, M, pl) {
      const d = L.d, G = d.gefecht, q = L._ort(8, 18); M.x = q.x; M.z = q.z; M.nichtNah = true;
      for (let i = 0; i < 9; i++) { if (i % 3 === 0) continue; const w = i / 9 * 6.283; d.kulisse.kasten(q.x + Math.cos(w) * 7, 0, q.z + Math.sin(w) * 7, Math.abs(Math.sin(w)) > 0.7 ? 3.6 : 1.2, 1.9, Math.abs(Math.sin(w)) > 0.7 ? 1.2 : 3.6, { farbe: 0x3b4a6b, rand: 0xff3b30 }); }
      M.max = Math.round(1700 * pl.leben); M.id = G.objekt('generator', q.x, q.z, M.max); d.marke([q.x, q.z]);
      for (const a of L.P.welle < 9 ? ['bulwark', 'trooper', 'trooper', 'engineer'] : ['bulwark', 'marksman', 'trooper', 'trooper', 'engineer', 'warden']) L.neu(a, q.x + (Math.random() - 0.5) * 8, q.z + (Math.random() - 0.5) * 8);
      for (let i = 0; i < 2 + (L.P.welle > 12 ? 1 : 0); i++) { const w = i * 2.1 + 0.4, g = L.neu('turm', q.x + Math.cos(w) * 4, q.z + Math.sin(w) * 4); g.a = { ...g.a, dauer: 1e9, waise: 1e9 }; g.leben = g.max = Math.round(160 * pl.leben); }
    },
    schritt(L, M, pl, dt, lebend) {
      const G = L.d.gefecht;
      if (M.offen && !G.dinge.lebt(M.id)) { M.offen = false; L.d.knallBild(M.x, M.z, 9); L._scherben(10); L._fertig('Fort taken', 'Without power they are scrap'); L._abschalten(); }
      else if (!M.offen && !lebend) L._geschafft();
    },
    text: (M) => 'Destroy the generator in the fort',
  },
  // over the elevated tracks, up floating pieces of the street, across the roofs, and down again with one long leap (Brooklyn only)
  parkour: {
    start(L, M) {
      const d = L.d, K = d.kulisse; M.zurueck = { x: d.spieler.k.x, z: d.spieler.k.z }; M.fern = true;
      WEG.brocken.forEach(([x, y, z, art]) => K.stueck(art, x, y, z)); K.treibgut(WEG.treibgut); K.riss(...WEG.riss);
      M.orte = WEG.ringe.map(([x, y, z, name]) => ({ x, y, z, name })); M.alle = M.orte.length - 1; M.n = 1; M.frist = 38; RAUM.parkour._hin(L, M); RAUM.parkour._ring(L, M);
      L.A.banner('ACROSS THE ROOFS', `${M.alle} rings. In time: a full purse`, 2.6, 'blau');
    },
    _hin(L, M) { const q = M.orte[M.n - 1], z = M.orte[M.n]; L.d.versetze(q.x, q.y + 0.1, q.z, Math.atan2(q.x - z.x, q.z - z.z)); },
    _ring(L, M) { const q = M.orte[M.n]; const v = M.orte[M.n - 1]; L.d.kulisse.ring(q, Math.atan2(v.x - q.x, v.z - q.z)); L.d.marke([q.x, q.z]); M.ring = q; },
    schritt(L, M, pl, dt) {
      const d = L.d, k = d.spieler.k; if (M.frist > 0) M.frist = Math.max(0, M.frist - dt);
      if (k.y < 6.2) { RAUM.parkour._hin(L, M); L.K.funk(); L.A.hinweis('Back to the last ring', 1.2); }
      if (weit(M.ring, k) < 2.4 && Math.abs(k.y - M.ring.y) < 3) { L.K.marker(true); L._scherben(2); d.kulisse.ringBricht(); if (M.n++ >= M.alle) { if (M.frist > 0) { L._scherben(25); L.A.hinweis(`In time · ${Math.ceil(M.frist)} s left`, 2); } else L.P.lohn.misslungen = true; L._geschafft(); } else RAUM.parkour._ring(L, M); }
    },
    weg(L, M) { L.d.versetze(M.zurueck.x, 0.2, M.zurueck.z); L.d.marke(null); L.d.kulisse.ring(null); },
    text: (M) => `Ring ${Math.min(M.n, M.alle)} / ${M.alle}${M.frist > 0 ? '' : ' · too late for the bonus'}`,
  },
  anomalie: {
    start(L, M) {
      const N = Object.keys(REGELN); M.regel = N[(L.P.regeln.seed + L.P.welle * 7) % N.length]; const R = REGELN[M.regel]; L.A.banner(R.name, R.text, 4, 'rot'); L.A.ziel(R.text);
      if (M.regel === 'axt') { L.d.hand && L.d.hand('axt'); L.P.drops = L.P.drops.map((f) => f.map((a) => (a === 'spaeher' || a === 'marksman' ? 'laeufer' : a))); }   // nobody out of the axe's reach
    },
    schritt(L, M, pl, dt, lebend) {
      const d = L.d, k = d.spieler.k, b = d.blaster;
      if (M.regel === 'leicht' && !k.boden) k.vy = Math.min(9, k.vy + 13 * dt);
      if (M.regel === 'axt') { b.magazin = 0; b.rest = Math.max(b.rest || 0, 0.5); }
      for (const g of d.gefecht.schlacht.gegner) { if (g.anomal || !g.welleN) continue; g.anomal = true; if (M.regel === 'rasend') { g.tempoF = (g.tempoF || 1) * 1.6; g.leben = g.max = Math.ceil(g.max * 0.5); } if (M.regel === 'knall' && !g.a.schwarm) g.marken = [...new Set([...(g.marken || []), 'fluechtig'])]; if (M.regel === 'leicht' && !g.a.schwarm) g.k.vy = 5; }
      L._landen(dt); if (!L.P.drops.length && !lebend && L.P.dropUhr < 0.6) L._geschafft();
    },
    text: (M, pl, n) => `${REGELN[M.regel].name} · ${n} robots left`,
  },
};

// Places a body can walk to from k (grid of 1.5 m, it may drop down but not jump), with room for a portal around them
export function erreichbar(raum, k, extra = null, weit = 20) {
  const S = 1.5, start = { x: k.x, y: k.y, z: k.z, i: 0, j: 0 }, war = new Set(['0,0']), L = [start], aus = [], R4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const geh = (q, dx, dz) => { const b = { x: q.x, y: q.y + 0.02, z: q.z, vy: 0, r: 0.4, h: 1.8, boden: true }; for (let n = 0; n < 3; n++) raum.bewege(b, dx / 3, dz / 3, 0.1, extra); return b; };
  for (let n = 0; n < L.length && n < 700; n++) {
    const q = L[n]; let frei = 0;
    for (const [i, j] of R4) {
      const b = geh(q, i * S, j * S); if (Math.hypot(b.x - q.x - i * S, b.z - q.z - j * S) > 0.3) continue;
      if (Math.abs(b.y - q.y) < 0.3) frei++;
      const w = `${q.i + i},${q.j + j}`; if (war.has(w) || Math.hypot(b.x - k.x, b.z - k.z) > weit) continue;
      war.add(w); L.push({ x: b.x, y: b.y, z: b.z, i: q.i + i, j: q.j + j });
    }
    if (frei === 4) aus.push(q);
  }
  return aus;
}
