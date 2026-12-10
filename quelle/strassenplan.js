// Street life of Lighthaven (player's wish, 9 December: "lively, very detailed"): where everything stands.
// Pure placement, no graphics (strassenbild.js draws it, tests/strassenleben.test.mjs checks it).
// Kerb side: lamps, hydrants, litter bins, bollards, signs, bike racks, bus stops, newspaper boxes, benches.
// House side: wheelie bins, crates, bags, dumpsters, café tables, vending machines, phone booths, planters.
// Facades: awnings, shop signs, air conditioners; roofs: water tanks, antennas. Streets: dashes, zebras, manholes.
import { laternen } from './leitweg.js';
import { LICHTHAFEN, abstandZuLinie, imPolygon } from './lichthafen.js';
import { pierSieben } from './haeuserbild.js';

function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// rotation around y as three.js has it: local +z points to (sin g, cos g)
export const blickZu = (dx, dz) => Math.atan2(dx, dz);

// collision footprint per object (half sizes, height) – only the big ones block
export const BLOCK = {
  container: [1.1, 0.7, 1.4], bank: [0.95, 0.35, 0.9], telefon: [0.55, 0.55, 2.4], automat: [0.5, 0.42, 1.9],
  kisten: [0.6, 0.6, 1.2], bushalt: [1.9, 0.75, 2.6], pflanze: [0.7, 0.7, 0.8], kiosk: [1.4, 1.1, 2.6], litfass: [0.62, 0.62, 3.2],
};

// story buildings that are modelled in full (hausstoff.js): no generic awnings on them, and the forecourt on the
// street side (+z of the lot) stays free of street furniture. vorn = depth of that forecourt.
// modelled story buildings (bau_*.glb): no wall props on them, forecourt kept free
const BAU = { vorn: 2.5, rand: 1.2 };
export const MODELLIERT = { wache9: { vorn: 11, rand: 1.6 }, markthalle: BAU, funkhaus: BAU, boerse: BAU, brask: BAU,
  sternentheater: BAU, rathaus: BAU, glockenhof: BAU, praesidium: BAU, klinikum: BAU,
  umspannwerk: BAU, zollhof: BAU, werft: BAU, fischhalle: BAU, zentralstation: BAU, technikmuseum: BAU, kai3: BAU };

export function planeStrassenleben(G, saat = 909) {
  const r = lcg(saat), wahl = (L) => L[Math.floor(r() * L.length) % L.length];
  const strassen = G.teile.filter((t) => t.art === 'strasse');
  const platz = G.teile.find((t) => t.art === 'platz');
  const kern = LICHTHAFEN.kern;
  const haeuser = G.teile.filter((t) => t.art === 'haus' || t.art === 'kulisse');
  const kaesten = G.kaesten.filter((b) => !b.rand);

  // spatial hash of what already stands (keeps things apart)
  const gitter = new Map(), Z = 4;
  const schluessel = (x, z) => Math.floor(x / Z) * 10007 + Math.floor(z / Z);
  const frei = (x, z, rad) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of gitter.get(schluessel(x + i * Z, z + j * Z)) || []) if (Math.hypot(q.x - x, q.z - z) < rad + q.rad) return false;
    return true;
  };
  const merke = (x, z, rad) => { const k = schluessel(x, z); if (!gitter.has(k)) gitter.set(k, []); gitter.get(k).push({ x, z, rad }); };
  const inKasten = (x, z, rand) => kaesten.some((b) => {
    if (x < b.x0 - rand || x > b.x1 + rand || z < b.z0 - rand || z > b.z1 + rand) return false;
    const rx = x - b.cx, rz = z - b.cz, lx = rx * b.c + rz * b.s, lz = -rx * b.s + rz * b.c;
    return Math.abs(lx) < b.hw + rand && Math.abs(lz) < b.hd + rand;
  });
  const aufFahrbahn = (x, z, rand) => strassen.some((s) => abstandZuLinie({ x, z }, s.punkte) < s.breite / 2 + rand);
  const amPlatz = (x, z, rand = 0) => platz && Math.hypot(x - platz.x, z - platz.z) < platz.r + rand;
  const gut = (x, z, rad) => imPolygon({ x, z }, kern) && !aufFahrbahn(x, z, 0.35) && !inKasten(x, z, rad + 0.15) && !amPlatz(x, z, -2) && frei(x, z, rad);

  const dinge = [], koll = [];
  const stelle = (art, x, z, gier, rad, mehr = {}) => {
    merke(x, z, rad);
    const d = { art, x, z, gier, v: r(), ...mehr };
    dinge.push(d);
    const B = BLOCK[art];
    if (B) {
      const c = Math.cos(-gier), s = Math.sin(-gier), hw = B[0], hd = B[1];   // dreh (kollision.js) = −gier
      const ex = Math.abs(c) * hw + Math.abs(s) * hd, ez = Math.abs(s) * hw + Math.abs(c) * hd;
      koll.push({ x0: x - ex, x1: x + ex, z0: z - ez, z1: z + ez, y0: 0, y1: B[2], cx: x, cz: z, hw, hd, dreh: -gier, c, s, ding: art });
    }
    return d;
  };

  // walk along every street, both sides; f(x, z, gier towards the street, u along, seite)
  const entlang = (abstand, schritt, f, start = 0) => {
    for (const s of strassen) {
      let u0 = start;
      for (let i = 0; i + 1 < s.punkte.length; i++) {
        const A = s.punkte[i], B = s.punkte[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z) || 1, tx = (B.x - A.x) / l, tz = (B.z - A.z) / l;
        for (let u = u0; u < l; u += schritt * (0.7 + r() * 0.6)) {
          for (const seite of [1, -1]) {
            const o = s.breite / 2 + abstand(s);
            const x = A.x + tx * u - tz * o * seite, z = A.z + tz * u + tx * o * seite;
            f(x, z, blickZu(tz * seite, -tx * seite), s, seite, tx, tz);
          }
        }
        u0 = 0;
      }
    }
  };

  // lamps (same spots the light comes from)
  for (const p of laternen(G.teile)) {
    let best = null, bd = Infinity;
    for (const s of strassen) { const d = abstandZuLinie(p, s.punkte); if (d < bd) { bd = d; best = s; } }
    // arm points to the street: direction to the nearest point on its centre line
    let nx = 0, nz = 0, nd = Infinity;
    for (let i = 0; i + 1 < best.punkte.length; i++) {
      const A = best.punkte[i], B = best.punkte[i + 1], dx = B.x - A.x, dz = B.z - A.z, l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((p.x - A.x) * dx + (p.z - A.z) * dz) / l2)), qx = A.x + t * dx, qz = A.z + t * dz, d = Math.hypot(qx - p.x, qz - p.z);
      if (d < nd) { nd = d; nx = qx; nz = qz; }
    }
    if (aufFahrbahn(p.x, p.z, 0.3) || inKasten(p.x, p.z, 0.3) || !imPolygon(p, kern)) continue;
    stelle('laterne', p.x, p.z, blickZu(nx - p.x, nz - p.z), 0.6);
  }

  // kerb side
  entlang(() => 0.75, 9, (x, z, gier, s, seite) => {
    if (!gut(x, z, 0.5)) return;
    const w = r();
    if (w < 0.11) stelle('hydrant', x, z, gier, 0.4);
    else if (w < 0.27) stelle('papierkorb', x, z, gier, 0.4);
    else if (w < 0.36) stelle('poller', x, z, gier, 0.4, { n: 2 + Math.floor(r() * 3) });
    else if (w < 0.46) stelle('schild', x, z, gier, 0.35, { farbe: wahl(['rot', 'blau', 'gelb']) });
    else if (w < 0.55) stelle('zeitung', x, z, gier, 0.5, { farbe: wahl(['#c8302a', '#2a63b8', '#e2b42a', '#3c8a4a']) });
    else if (w < 0.66 && gut(x, z, 1.1)) stelle('rad', x, z, gier + Math.PI / 2, 1.1, { n: 1 + Math.floor(r() * 3) });
    else if (w < 0.72 && gut(x, z, 1.2)) stelle('bank', x, z, gier + Math.PI, 1.2);
    else if (w < 0.75 && gut(x, z, 2.2)) stelle('bushalt', x, z, gier, 2.2);
    else if (w < 0.8 && gut(x, z, 0.9)) stelle('roller', x, z, gier + Math.PI / 2 + (r() - 0.5) * 0.6, 0.9, { farbe: wahl(['#e8452c', '#2ab0c8', '#f2c230', '#f2f2ee']) });
  }, 4);

  // house side: as close to the wall as the sidewalk allows
  entlang(() => 2.6, 7, (x0, z0, gier, s, seite, tx, tz) => {
    let x = x0, z = z0;
    for (let k = 0; k < 6; k++) {
      const nx = x - tz * 0.6 * seite, nz = z + tx * 0.6 * seite;   // one step away from the street
      if (inKasten(nx, nz, 0.9)) break;
      x = nx; z = nz;
    }
    const w = r();   // their front faces the street
    if (w < 0.2 && gut(x, z, 1.2)) {
      const n = 2 + Math.floor(r() * 3);
      stelle('tonnen', x, z, gier, 1.2, { n, farben: Array.from({ length: n }, () => wahl(['#2f6b3a', '#24508f', '#5a3a26', '#3a3d42', '#c9a227'])) });
      if (r() < 0.6 && gut(x + tx * 1.4, z + tz * 1.4, 0.6)) stelle('saecke', x + tx * 1.4, z + tz * 1.4, gier, 0.6, { n: 2 + Math.floor(r() * 4) });
    } else if (w < 0.34 && gut(x, z, 1.0)) stelle('kisten', x, z, gier + (r() - 0.5) * 0.5, 1.0, { n: 1 + Math.floor(r() * 4), papp: r() < 0.4 });
    else if (w < 0.42 && gut(x, z, 1.8)) stelle('container', x, z, gier, 1.8, { farbe: wahl(['#2d6a46', '#2a5590', '#8a3a2a', '#5a5f66']) });
    else if (w < 0.53 && gut(x, z, 2.0)) stelle('cafe', x, z, gier, 2.0, { farbe: wahl([['#d83a32', '#f4efe4'], ['#2a7a8a', '#f4efe4'], ['#e2a52a', '#3a3530'], ['#3c7a3c', '#f4efe4']]), n: 1 + Math.floor(r() * 2) });
    else if (w < 0.56 && gut(x, z, 0.8)) stelle('automat', x, z, gier, 0.8, { farbe: wahl(['#d8322a', '#2a70d0', '#28a05a', '#f0a020']) });
    else if (w < 0.59 && gut(x, z, 0.9)) stelle('telefon', x, z, gier, 0.9, { farbe: wahl(['#c8302a', '#2a5aa8']) });
    else if (w < 0.74 && gut(x, z, 0.9)) stelle('pflanze', x, z, gier, 0.9, { bluete: wahl(['#e8506a', '#f2c230', '#f2f2ee', '#b05ad8', '#ff8a3a']) });
    else if (w < 0.84 && gut(x, z, 0.6)) stelle('saecke', x, z, gier, 0.6, { n: 2 + Math.floor(r() * 4) });
    else if (w < 0.88 && gut(x, z, 0.7)) stelle('paletten', x, z, gier + (r() - 0.5), 0.9, { n: 1 + Math.floor(r() * 4) });
    else if (w >= 0.88 && w < 0.97) {   // workshop and yard clutter; picked from w so the street's random sequence stays as it was
      const k = Math.floor((w - 0.88) / 0.09 * 5), was = ['fass_gruppe', 'gasflaschen', 'werkzeugkiste', 'rohrstapel', 'muellsack_haufen'][k];
      const platzBedarf = [1.1, 0.7, 0.7, 1.6, 1.0][k];
      if (gut(x, z, platzBedarf) && !inKasten(x, z, platzBedarf * 0.8)) stelle('kram', x, z, gier, platzBedarf, { was, farbe: ['#2a5a9a', '#c8462e', '#3a7a4a', '#d8a22a'][Math.floor(w * 997) % 4] });
    }
  }, 3);

  // the plaza: a ring of benches, planters and bollards, a kiosk; pigeons gather here
  if (platz) {
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + 0.17, R = platz.r - 3, x = platz.x + Math.cos(a) * R, z = platz.z + Math.sin(a) * R;
      if (aufFahrbahn(x, z, 0.5) || inKasten(x, z, 1)) continue;
      const art = i % 3 === 0 ? 'pflanze' : i % 3 === 1 ? 'bank' : 'laterne';
      if (art === 'laterne') stelle('laterne', x, z, blickZu(platz.x - x, platz.z - z), 0.6, { platz: true });
      else stelle(art, x, z, blickZu(platz.x - x, platz.z - z), 1.2, { bluete: wahl(['#e8506a', '#f2c230', '#b05ad8']) });
    }
    for (const a of [0.9, 3.9]) {
      const x = platz.x + Math.cos(a) * (platz.r - 8), z = platz.z + Math.sin(a) * (platz.r - 8);
      if (!aufFahrbahn(x, z, 0.5) && !inKasten(x, z, 2)) stelle('kiosk', x, z, blickZu(platz.x - x, platz.z - z), 2.4, { farbe: a < 2 ? '#2a7a8a' : '#d8503a' });
    }
  }

  // street furniture from the Blender kit (strasse.glb), own random numbers so nothing above moves:
  // traffic lights and street-name signs at the crossings, advertising columns, post boxes, clocks and planters
  {
    const rk = lcg(saat + 101), neu = (art, x, z, gier, rad, mehr = {}) => { merke(x, z, rad); dinge.push({ art, x, z, gier, v: rk(), ...mehr }); };
    const kreuz = [];
    for (let i = 0; i < strassen.length; i++) for (let j = i + 1; j < strassen.length; j++) {
      const P = strassen[i].punkte, Q = strassen[j].punkte;
      for (let a = 0; a + 1 < P.length; a++) for (let b = 0; b + 1 < Q.length; b++) {
        const A = P[a], B = P[a + 1], C = Q[b], D = Q[b + 1], rx = B.x - A.x, rz = B.z - A.z, sx = D.x - C.x, sz = D.z - C.z, den = rx * sz - rz * sx;
        if (Math.abs(den) < 1e-6) continue;
        const t = ((C.x - A.x) * sz - (C.z - A.z) * sx) / den, u = ((C.x - A.x) * rz - (C.z - A.z) * rx) / den;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        const l1 = Math.hypot(rx, rz), l2 = Math.hypot(sx, sz);
        kreuz.push({ x: A.x + rx * t, z: A.z + rz * t, u1: [rx / l1, rz / l1], u2: [sx / l2, sz / l2], b1: strassen[i].breite, b2: strassen[j].breite, s1: strassen[i], s2: strassen[j] });
      }
    }
    for (const k of kreuz) {
      if (!imPolygon(k, kern) || amPlatz(k.x, k.z, 12)) continue;
      const ecken = [[1, 1], [-1, -1], [1, -1], [-1, 1]].map(([a, b]) => ({ x: k.x + k.u1[0] * a * (k.b2 / 2 + 1.3) + k.u2[0] * b * (k.b1 / 2 + 1.3), z: k.z + k.u1[1] * a * (k.b2 / 2 + 1.3) + k.u2[1] * b * (k.b1 / 2 + 1.3) }));
      ecken.forEach((e, n) => {
        if (!gut(e.x, e.z, 0.5)) return;
        const gier = blickZu(k.x - e.x, k.z - e.z);
        if (n < 2) neu('ampel', e.x, e.z, gier, 0.5);
        else if (n === 2) neu('strassenschild', e.x, e.z, gier, 0.4, { strasse1: k.s1.name, strasse2: k.s2.name });
      });
    }
    entlang(() => 2.2, 23, (x, z, gier) => {
      if (!gut(x, z, 0.9)) return;
      const w = rk();
      if (w < 0.22) { neu('litfass', x, z, gier, 0.9); koll.push({ x0: x - 0.62, x1: x + 0.62, z0: z - 0.62, z1: z + 0.62, y0: 0, y1: 3.2, cx: x, cz: z, hw: 0.62, hd: 0.62, dreh: 0, c: 1, s: 0, ding: 'litfass' }); }
      else if (w < 0.36) neu('briefkasten', x, z, gier, 0.4);
      else if (w < 0.44) neu('uhr', x, z, gier, 0.4);
      else if (w < 0.62) neu('kuebel', x, z, gier, 0.6, { farbe: ['#2f6b3a', '#7a4a2a', '#2a5590', '#a8a49c'][Math.floor(rk() * 4)] });
    }, 11);
  }

  // facades facing a street: awnings + shop signs on the ground floor, air conditioners above, tanks on the roof
  const fassade = [];
  for (const h of haeuser) {
    if (h.art !== 'haus' || !imPolygon({ x: h.cx, z: h.cz }, kern)) continue;
    if (MODELLIERT[h.ort]) continue;
    const c = Math.cos(h.dreh || 0), s = Math.sin(h.dreh || 0);
    const seiten = [[1, 0, h.w, h.d], [-1, 0, h.w, h.d], [0, 1, h.d, h.w], [0, -1, h.d, h.w]];
    for (const [ax, az, , ] of seiten) {
      // face centre and outward normal in world space (dreh as kollision.js: local x = (c, s))
      const lx = ax * h.w / 2, lz = az * h.d / 2, mx = h.cx + lx * c - lz * s, mz = h.cz + lx * s + lz * c;
      const nx = ax * c - az * s, nz = ax * s + az * c, breit = ax ? h.d : h.w;
      const vor = { x: mx + nx * 3, z: mz + nz * 3 };
      if (!strassen.some((q) => abstandZuLinie(vor, q.punkte) < q.breite / 2 + 6)) continue;
      const gier = blickZu(nx, nz);
      if (r() < 0.55 && h.y1 > 5) fassade.push({ art: 'markise', x: mx, z: mz, gier, breit: Math.min(breit * 0.8, 4 + r() * 8), farbe: wahl([['#c8302a', '#f2ece0'], ['#2a6a8a', '#f2ece0'], ['#3a7a3a', '#f0e6c8'], ['#e09a2a', '#5a3a26'], ['#6a3a8a', '#f2ece0']]) });
      if (r() < 0.45 && h.y1 > 5) fassade.push({ art: 'leuchtschild', x: mx, z: mz, gier, breit: Math.min(breit * 0.5, 2.5 + r() * 3), farbe: wahl(['#ff4a6a', '#3fd0ff', '#ffc531', '#7dff8a', '#ff8a3a', '#c87aff']), y: 4.4 + r() * 0.6 });
      const ac = Math.floor(r() * 4);
      for (let k = 0; k < ac && h.y1 > 8; k++) fassade.push({ art: 'klima', x: mx, z: mz, gier, quer: (r() - 0.5) * breit * 0.8, y: 6 + Math.floor(r() * (h.y1 - 8) / 3.4) * 3.4 });
    }
    if (h.y1 > 12 && r() < 0.35) fassade.push({ art: 'tank', x: h.cx + (r() - 0.5) * h.w * 0.4, z: h.cz + (r() - 0.5) * h.d * 0.4, gier: r() * 6.28, y: h.y1 });
    else if (h.y1 > 9 && r() < 0.3) fassade.push({ art: 'antenne', x: h.cx + (r() - 0.5) * h.w * 0.5, z: h.cz + (r() - 0.5) * h.d * 0.5, gier: r() * 6.28, y: h.y1 });
  }

  // screens on the walls (player's choice, 9 December): the Architect speaks from every street, not only on the plaza.
  // Own random numbers, so nothing else moves. Above the shops, well apart from each other.
  {
    const rs = lcg(saat + 77), stehen = [];
    const pier = pierSieben(haeuser.filter((h) => h.art === 'haus' && !h.ort));   // its PIER 7 lettering stays free (Justin, 10 Dec)
    for (const h of haeuser) {
      if (h.art !== 'haus' || MODELLIERT[h.ort] || h.y1 < 9.5 || !imPolygon({ x: h.cx, z: h.cz }, kern)) continue;
      if (h === pier) { for (let k = 0; k < 12; k++) rs(); continue; }   // same draws as its four sides, nothing else moves
      const c = Math.cos(h.dreh || 0), s = Math.sin(h.dreh || 0);
      for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const lx = ax * h.w / 2, lz = az * h.d / 2, mx = h.cx + lx * c - lz * s, mz = h.cz + lx * s + lz * c;
        const nx = ax * c - az * s, nz = ax * s + az * c, breit = ax ? h.d : h.w, v = rs(), v2 = rs(), v3 = rs();
        if (breit < 8 || v > 0.6) continue;
        if (!strassen.some((q) => abstandZuLinie({ x: mx + nx * 3, z: mz + nz * 3 }, q.punkte) < q.breite / 2 + 6)) continue;
        const quer = (v2 - 0.5) * (breit - 5), x = mx - nz * quer, z = mz + nx * quer;
        if (stehen.some((q) => Math.hypot(q.x - x, q.z - z) < 36)) continue;
        stehen.push({ x, z });
        fassade.push({ art: 'schirm', x, z, gier: blickZu(nx, nz), nx, nz, y: 5.4 + v3 * 1.0, breit: 3.6, hoch: 2.7 });
      }
    }
  }

  // street markings: a dashed centre line, zebras before crossings, manholes
  const markierung = [];
  for (const s of strassen) {
    for (let i = 0; i + 1 < s.punkte.length; i++) {
      const A = s.punkte[i], B = s.punkte[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z), tx = (B.x - A.x) / l, tz = (B.z - A.z) / l;
      for (let u = 2; u + 3 < l; u += 7) {
        const x = A.x + tx * (u + 1.5), z = A.z + tz * (u + 1.5);
        if (!imPolygon({ x, z }, kern) || amPlatz(x, z, 1) || strassen.some((q) => q !== s && abstandZuLinie({ x, z }, q.punkte) < q.breite / 2 + 1)) continue;
        markierung.push({ art: 'strich', x, z, gier: blickZu(tx, tz), lang: 3, breit: 0.16 });
        if (r() < 0.05) markierung.push({ art: 'deckel', x: x - tz * s.breite * 0.22, z: z + tx * s.breite * 0.22, gier: 0 });
      }
    }
  }
  // crossings: where two street centre lines meet, zebras on both streets, a little away from the crossing
  for (let a = 0; a < strassen.length; a++) for (let b = 0; b < strassen.length; b++) {
    if (a === b) continue;
    const S = strassen[a], Q = strassen[b];
    for (let i = 0; i + 1 < S.punkte.length; i++) for (let j = 0; j + 1 < Q.punkte.length; j++) {
      const p = schnitt(S.punkte[i], S.punkte[i + 1], Q.punkte[j], Q.punkte[j + 1]);
      if (!p || !imPolygon(p, kern) || amPlatz(p.x, p.z, 4)) continue;
      const A = S.punkte[i], B = S.punkte[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z), tx = (B.x - A.x) / l, tz = (B.z - A.z) / l;
      for (const sg of [1, -1]) {
        const o = Q.breite / 2 + 2.2, x = p.x + tx * o * sg, z = p.z + tz * o * sg;
        if (strassen.some((q) => q !== S && abstandZuLinie({ x, z }, q.punkte) < q.breite / 2 + 0.5)) continue;
        markierung.push({ art: 'zebra', x, z, gier: blickZu(tx, tz), breit: S.breite - 1.2 });
      }
    }
  }

  // pigeons: flocks on the plaza and here and there on the sidewalks
  const tauben = [];
  if (platz) for (let k = 0; k < 4; k++) { const a = r() * 6.28, R = 6 + r() * (platz.r - 12); tauben.push({ x: platz.x + Math.cos(a) * R, z: platz.z + Math.sin(a) * R, n: 6 + Math.floor(r() * 7) }); }
  for (const d of dinge) if ((d.art === 'bank' || d.art === 'cafe' || d.art === 'kiosk' || d.art === 'papierkorb') && r() < 0.28) tauben.push({ x: d.x + (r() - 0.5) * 3, z: d.z + (r() - 0.5) * 3, n: 2 + Math.floor(r() * 5) });

  // keep the forecourts of the modelled buildings clear (lamps stay: they stand at the kerb)
  const zonen = haeuser.filter((h) => MODELLIERT[h.ort]).map((h) => ({ h, m: MODELLIERT[h.ort], c: Math.cos(h.dreh || 0), s: Math.sin(h.dreh || 0) }));
  const gesperrt = (p) => zonen.some(({ h, m, c, s }) => { const rx = p.x - h.cx, rz = p.z - h.cz, lx = rx * c + rz * s, lz = -rx * s + rz * c; return Math.abs(lx) < h.w / 2 + m.rand && lz > -h.d / 2 - m.rand && lz < h.d / 2 + m.vorn; });
  const bleibt = (d) => d.art === 'laterne' || !gesperrt(d);
  return { dinge: dinge.filter(bleibt), fassade, markierung, tauben: tauben.filter((t) => !gesperrt(t)), koll: koll.filter((k) => !gesperrt({ x: k.cx, z: k.cz })) };
}

function schnitt(A, B, C, D) {
  const r1x = B.x - A.x, r1z = B.z - A.z, r2x = D.x - C.x, r2z = D.z - C.z, n = r1x * r2z - r1z * r2x;
  if (Math.abs(n) < 1e-6) return null;
  const t = ((C.x - A.x) * r2z - (C.z - A.z) * r2x) / n, u = ((C.x - A.x) * r1z - (C.z - A.z) * r1x) / n;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { x: A.x + t * r1x, z: A.z + t * r1z };
}
