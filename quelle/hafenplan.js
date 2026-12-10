// Lighthaven's harbour, planned: where every piece of the harbour kit (modelle/hafen.glb) goes – deck fields,
// pier heads, gates, bollards, fenders, ladders, lamps, props, moored boats, buoys and the quay wall. Pure data.
// Game coordinates: x east, z south (seaward), y up. A model's front (Blender -y) is +z; gier turns it about y.
import { LICHTHAFEN as L, imKern } from './lichthafen.js';
import { MISSIONEN } from './kampagne_daten.js';

export const STEG = { halb: 4, deck: 0.4, feld: 5 };
export const KLEIN = ['poller', 'poller_rot', 'klampe', 'seilrolle', 'rettungsring', 'fischkisten', 'kisten', 'netzhaufen', 'reusen', 'laterne_hafen', 'hafenmeister'];
export const SEITE = ['fender', 'leiter'];                 // hang on the side of a pier, just past its edge
export const WASSER = ['ruderboot', 'fischerboot', 'boje', 'boje_gelb', 'spitzboje', 'dalben'];
export const HOCH = ['laterne_hafen', 'hafenmeister', 'fischerboot', 'dalben', 'spitzboje', 'steg_tor'];
// mission 1: Funke stands on the Harbor Front and looks out to sea – nothing tall in that strip
export const SICHT = { x0: 12, x1: 54, z0: 205 };   // moved with the start onto the pier at x 32 (10 Dec)
export const FLAK = MISSIONEN.flatMap((m) => (m.schritte || []).flatMap((s) => [].concat(s.ereignis || []))).filter((e) => e.was === 'flak').flatMap((e) => e.orte);

export function frei(x, z) {
  if (x > SICHT.x0 && x < SICHT.x1 && z > SICHT.z0) return false;
  return FLAK.every(([fx, fz]) => Math.hypot(x - fx, z - fz) > 6.5);
}

function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const PI = Math.PI;
export const gruppeVon = (x) => (x < -20 ? 0 : 1);   // west and east half of the harbour

// boats at the piers: pier index, side (+1 east), where along the water part (0..1), bow to the sea?
const BOOTE = [
  [0, 1, 'ruderboot', 0.45, true], [1, 1, 'fischerboot', 0.5, false], [2, -1, 'ruderboot', 0.6, true], [3, 1, 'ruderboot', 0.42, false],
  [4, -1, 'fischerboot', 0.55, true], [5, 1, 'ruderboot', 0.5, true], [6, 1, 'ruderboot', 0.62, false], [7, -1, 'ruderboot', 0.3, true],
  [8, 1, 'fischerboot', 0.6, false], [9, -1, 'ruderboot', 0.5, true],
];
const BOJEN = [['boje', -156, 278], ['boje_gelb', -118, 292], ['boje', -205, 268], ['boje_gelb', -300, 236], ['boje', -372, 225],
  ['boje', 82, 318], ['boje_gelb', 122, 300], ['spitzboje', -70, 335], ['spitzboje', 190, 345], ['dalben', -131, 262], ['dalben', 85, 303], ['dalben', -320, 226]];

export function planeHafen(G) {
  const stuecke = [], fern = { stege: [], kai: [] }, lampen = [];
  const setze = (m, x, y, z, gier = 0, sx = 1) => stuecke.push({ m, x, y, z, gier, sx, gruppe: gruppeVon(x) });
  const wand = (G ? G.teile : []).filter((t) => t.art === 'kaikante');
  const bauten = (G ? G.kaesten : []).filter((b) => !b.rand);
  const imBau = (x, z, mg = 0.5) => bauten.some((b) => {   // inside a house or any other solid box
    if (x < b.x0 - mg || x > b.x1 + mg || z < b.z0 - mg || z > b.z1 + mg) return false;
    const rx = x - b.cx, rz = z - b.cz;
    return Math.abs(rx * b.c + rz * b.s) < b.hw + mg && Math.abs(-rx * b.s + rz * b.c) < b.hd + mg;
  });

  // where the pier meets the quay wall (or null), and where its water begins (all three: both edges and the middle)
  const kreuzung = (p) => {
    for (const t of wand) {
      const c = Math.cos(t.dreh), s = Math.sin(t.dreh);
      if (Math.abs(c) < 0.3) continue;
      const u = (p.x - t.cx) / c, z = t.cz + u * s;
      if (Math.abs(u) < t.w / 2 && z > p.z - 1 && z < p.z + p.laenge) return { t, u, z };
    }
    return null;
  };
  const tore = [];
  L.wasser.piers.forEach((p, i) => {
    const r = lcg(101 + i * 7), x = p.x, z0 = p.z, z1 = p.z + p.laenge, n = Math.round(p.laenge / STEG.feld);
    let wz = z0;
    while (wz < z1 && [-4, 0, 4].some((d) => imKern({ x: x + d, z: wz }))) wz += 0.25;
    for (let k = 0; k < n; k++) stuecke.push({ m: 'steg_feld', x, y: 0, z: z0 + STEG.feld * (k + 0.5), gier: 0, sx: 1, gruppe: gruppeVon(x), steg: { x0: x - 4, x1: x + 4, z0, z1 } });
    setze('steg_kopf', x, 0, z1);
    fern.stege.push({ x, z0, z1 });
    const kz = kreuzung(p);
    if (kz) {   // a gate closes the pier mouth; where a warehouse stands on the root, its back wall does that
      tore.push({ t: kz.t, u: kz.u });
      if (!imBau(x, kz.z)) setze('steg_tor', x, 0, kz.z, PI - kz.t.dreh);
    }

    // along both edges: a slot in the middle of every span between two pile heads (piles at z0 + 5k + 0.2)
    const hut = i === 7 ? { x0: x - 0.2, x1: x + 4, z0: z1 - 10.2, z1: z1 - 4.8 } : null;   // the harbour master's hut
    const nass = (z, px = x) => z > wz + 1.2 && z < z1 - 1.5 && !(hut && px > hut.x0 && px < hut.x1 && z > hut.z0 && z < hut.z1);
    const boot = BOOTE.find((b) => b[0] === i);
    const leiterSeite = boot ? -boot[1] : (i % 2 ? 1 : -1);
    let leiter = false;
    for (let k = 0; k < n; k++) {
      const zm = z0 + STEG.feld * k + 2.7;
      if (!nass(zm)) continue;
      for (const s of [-1, 1]) {
        if (!nass(zm, x + s * 3.3) || !nass(zm + 1.3, x + s * 3.3)) continue;
        if ((k + (s > 0 ? 1 : 0)) % 2 === 0) setze(i % 3 === 1 ? 'poller_rot' : 'poller', x + s * 3.35, STEG.deck, zm, r() * PI);
        else if (!leiter && s === leiterSeite && zm > wz + 6) { setze('leiter', x + s * 3.98, 0, zm, s * PI / 2); leiter = true; }
        else { setze('fender', x + s * 4.0, 0, zm, s * PI / 2); setze('klampe', x + s * 3.45, STEG.deck, zm + 1.3, PI / 2); }
      }
    }
    // lamps: one near the head, one halfway on long piers; a pool of light on the deck under each
    const lampe = (k, s) => {
      const lx = x + s * 3.05, lz = z0 + STEG.feld * k + 1.25;
      if (!nass(lz, lx) || !frei(lx, lz)) return false;
      setze('laterne_hafen', lx, STEG.deck, lz, s > 0 ? -PI / 2 : PI / 2);
      lampen.push({ x: lx - s * 0.3, y: STEG.deck + 0.012, z: lz, r: 4.6, x0: x - STEG.halb, x1: x + STEG.halb, z0: wz, z1 });
      return true;
    };
    if (!lampe(n - 1, 1)) lampe(n - 1, -1);
    if (p.laenge >= 55) lampe(Math.floor(n / 2), -1) || lampe(Math.floor(n / 2), 1);
    // a life ring halfway, facing the middle of the deck
    const rk = Math.max(1, Math.floor(n / 2) - 1), rs = -leiterSeite, rz = z0 + STEG.feld * rk + 1.2;
    if (nass(rz, x + rs * 3.25)) setze('rettungsring', x + rs * 3.25, STEG.deck, rz, -rs * PI / 2);
    // props near the head and near the root, never in the middle lane
    const kram = ['fischkisten', 'netzhaufen', 'kisten', 'reusen', 'seilrolle'];
    const pz = [z1 - 4.5, wz + 4.5, (wz + z1) / 2 + 3];
    for (let j = 0; j < (p.laenge >= 50 ? 3 : 2); j++) {
      const s = (i + j) % 2 ? 1 : -1, m = kram[(i + j * 3) % kram.length];
      if (nass(pz[j], x + s * 2.2)) setze(m, x + s * (m === 'fischkisten' || m === 'kisten' ? 2.0 : 2.2), STEG.deck, pz[j], (r() - 0.5) * 0.8 + (s > 0 ? PI / 2 : -PI / 2));
    }
    if (i === 7) setze('hafenmeister', x + 1.9, STEG.deck, z1 - 7.5, -PI / 2);
    // the moored boat: beside the edge, past the fenders
    if (boot) {
      const [, s, m, wo, see] = boot, halb = m === 'fischerboot' ? 3.8 : 2.1, quer = m === 'fischerboot' ? 1.3 + 0.45 : 0.75 + 0.35;
      const bz = Math.min(z1 - halb - 1, Math.max(wz + halb + 1.5, wz + (z1 - wz) * wo));
      const bx = x + s * (STEG.halb + quer);
      if (frei(bx, bz) || m === 'ruderboot') setze(m, bx, 0, bz, see ? -PI / 2 : PI / 2);
    }
  });
  for (const [m, x, z] of BOJEN) if (!imKern({ x, z }) && (frei(x, z) || m === 'boje' || m === 'boje_gelb')) setze(m, x, 0, z, (x * 7) % 3);

  // the quay wall along the water: 4 m stones between the pier gates, a cheap far version of the same spans
  for (const t of wand) {
    const c = Math.cos(t.dreh), s = Math.sin(t.dreh);
    let nx = s, nz = -c;   // the sea side
    if (imKern({ x: t.cx + nx * 3, z: t.cz + nz * 3 })) { nx = -nx; nz = -nz; }
    const gier = Math.atan2(nx, nz) - 0;   // model front (+z) to the sea
    const luecken = tore.filter((g) => g.t === t).map((g) => [g.u - 4.8 / Math.abs(c), g.u + 4.8 / Math.abs(c)]).sort((a, b) => a[0] - b[0]);
    let a = -t.w / 2;
    for (const [g0, g1] of [...luecken, [t.w / 2, t.w / 2]]) {
      const b = Math.min(g0, t.w / 2), l = b - a;
      if (l > 0.4) {
        const k = Math.max(1, Math.round(l / 4)), sx = l / (4 * k);
        for (let j = 0; j < k; j++) { const u = a + (j + 0.5) * l / k; setze('kai_kante', t.cx + u * c, 0, t.cz + u * s, gier, sx); }
        const um = (a + b) / 2;
        fern.kai.push({ cx: t.cx + um * c, cz: t.cz + um * s, w: l, dreh: t.dreh });
        // a ladder down to the water every ~70 m on the long stretches, a life ring on the promenade side
        for (let u = a + 30; u < b - 20; u += 70) {
          const px = t.cx + u * c, pz = t.cz + u * s;
          if (!imBau(px + nx * 0.68, pz + nz * 0.68, 0.2)) setze('leiter', px + nx * 0.68, 0.5, pz + nz * 0.68, gier);
          const rx = px - nx * 1.0 + c * 2.4, rz = pz - nz * 1.0 + s * 2.4;
          if (frei(px, pz) && !imBau(rx, rz)) setze('rettungsring', rx, 0, rz, gier + PI);
        }
      }
      a = Math.max(a, g1);
    }
  }
  return { stuecke, fern, lampen };
}
