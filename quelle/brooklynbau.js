// The big pieces of the Brooklyn block: green riveted elevated railway, subway entrance, depot, walls, fences, scaffold.
import { S, F, lcg } from './brooklynform.js';
import { HB, STATION, DEPOT, GERUEST, SPERREN, CONTAINER_B, LAMPEN, KUGELN, BORD, planeBrooklyn, mitte } from './brooklynplan.js';

const GRUEN = '#177a80', DUNKEL = '#115a66', HOLZ = '#8a5446', EISEN = '#24282c';
const niet = (f, x, y, z, ax, s, r = 0.058) => {   // rivet head: small flat pyramid on a face (ax 0: ±x, 2: ±z)
  const c = F(GRUEN, 1.35), q = r, t = 0.045 * s, p = ax ? [[x - q, y - q, z], [x + q, y - q, z], [x + q, y + q, z], [x - q, y + q, z]] : [[x, y - q, z - q], [x, y - q, z + q], [x, y + q, z + q], [x, y + q, z - q]];
  const m = ax ? [x, y, z + t] : [x + t, y, z], aus = (a, b) => [(a[0] + b[0]) / 2 - x + (ax ? 0 : s * 0.02), (a[1] + b[1]) / 2 - y, (a[2] + b[2]) / 2 - z + (ax ? s * 0.02 : 0)];
  for (let i = 0; i < 4; i++) f.dreieck(p[i], p[(i + 1) % 4], m, c, S.lack, aus(p[i], p[(i + 1) % 4]));
};

// a column: two wide plates and a web, riveted, on a concrete foot; local x along the line, z across
function stuetze(f, st, nah) {
  f.in(st.x, 0, st.z, -st.a, () => {
    const c = F(GRUEN), d = F(DUNKEL), h = HB.unten, b = 0.36;
    f.k(-0.78, 0.78, 0, 0.3, -0.78, 0.78, F('#b3a99c'), S.beton, 'u', 0.09); f.k(-0.64, 0.64, 0.3, 0.52, -0.64, 0.64, F('#c0b5a6'), S.beton, 'u', 0.08); if (nah) for (const x of [-0.53, 0.53]) for (const z of [-0.53, 0.53]) { f.zyl(x, z, 0.5, 0.58, 0.075, 0.075, 6, F('#33485c'), S.metall); f.zyl(x, z, 0.58, 0.66, 0.035, 0.03, 6, F('#7f8d98'), S.metall); }
    for (const s of [-1, 1]) f.k(-b, b, 0.5, h, s > 0 ? 0.28 : -0.36, s > 0 ? 0.36 : -0.28, c, S.lack, 'uo', 0.035);
    f.k(-0.09, 0.09, 0.5, h, -0.28, 0.28, d, S.lack, 'uovh');
    for (const s of [-1, 1]) for (const x of [-1, 1]) f.k(x > 0 ? 0.09 : -0.17, x > 0 ? 0.17 : -0.09, 0.5, h, s > 0 ? 0.2 : -0.28, s > 0 ? 0.28 : -0.2, c, S.lack, 'uo');
    f.k(-0.5, 0.5, 0.5, 0.66, -0.5, 0.5, F(GRUEN, 1.08), S.lack, 'u', 0.05); for (const s of [-1, 1]) for (const x of [-0.2, 0.2]) f.dreieck([x, 0.66, s * 0.36], [x, 0.66, s * 0.48], [x, 1.0, s * 0.36], c, S.lack, [1, 0, 0]);
    for (const y of [1.15, 4.6]) for (const s of [-1, 1]) { f.k(-0.42, 0.42, y - 0.32, y + 0.32, s > 0 ? 0.36 : -0.4, s > 0 ? 0.4 : -0.36, F(GRUEN, 1.12), S.lack, '', 0.018); if (nah) for (const x of [-0.33, 0, 0.33]) for (const v of [-0.22, 0.22]) niet(f, x, y + v, s * 0.4, 2, s, 0.06); }
    if (nah) for (const s of [-1, 1]) for (let y = 0.8; y < h - 0.2; y += 0.3) for (const x of [-0.27, 0.27]) niet(f, x, y, s * 0.36, 2, s);
    // capital: curved brackets along the line and across
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI / 2, e = (i + 1) / 7 * Math.PI / 2, R = 1.9, p = (q) => [s * (0.3 + R - R * Math.cos(q)), h - R + R * Math.sin(q) - 0.05, 0]; f.stab(p(a), p(e), 0.09, c, S.lack, 0.5); const u = p(a), v = p(e); f.quad([u[0], u[1], 0.02], [v[0], v[1], 0.02], [v[0], h, 0.02], [u[0], h, 0.02], d, S.lack, [0, 0, 1]); f.quad([u[0], u[1], -0.02], [v[0], v[1], -0.02], [v[0], h, -0.02], [u[0], h, -0.02], d, S.lack, [0, 0, -1]); }
    if (Math.abs(st.q) < 6) { // hook ring (big, bright: "grab here")
      const s = -Math.sign(st.q); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, e = (i + 1) / 12 * 6.2832; f.stab([Math.cos(a) * 0.2, 5.2 + Math.sin(a) * 0.2, s * 0.55], [Math.cos(e) * 0.2, 5.2 + Math.sin(e) * 0.2, s * 0.55], 0.07, F('#f2b134'), S.metall); } f.k(-0.05, 0.05, 5.35, 5.5, Math.min(0.3 * s, 0.6 * s), Math.max(0.3 * s, 0.6 * s), F('#f2b134'), S.metall);
    }
  });
}

export function baueHochbahn(zelle) {
  const P = planeBrooklyn(), L = P.linie, c = F(GRUEN), d = F(DUNKEL), r = lcg(5), U = HB.unten, H = HB.halb;
  const nahe = (q) => Math.abs(q.x) < 78 && Math.abs(q.z) < 82;
  for (const st of P.stuetzen) stuetze(zelle(st.x, st.z), st, nahe(st));
  // main girders (outer pair tall, inner pair low), top flanges, walkway edge
  for (let i = 0; i + 1 < L.length; i++) {
    const f = zelle(L[i].x, L[i].z), n = nahe(L[i]);
    for (const s of [-1, 1]) {
      const q = s * H, a = Math.min(q, q - s * 0.08), b = Math.max(q, q - s * 0.08);
      f.balken(L, i, i + 1, a, b, U, U + 1.35, c, S.lack, 'uo'); f.balken(L, i, i + 1, q - 0.24, q + 0.24, U - 0.05, U + 0.04, F(GRUEN, 1.12), S.lack); f.balken(L, i, i + 1, q - 0.24, q + 0.24, U + 1.32, U + 1.42, F(GRUEN, 1.25), S.lack);
      f.balken(L, i, i + 1, s * 2 - 0.16, s * 2 + 0.16, U + 0.35, U + 1.0, d, S.lack, 'o');
      if (n) f.balken(L, i, i + 1, s * (H + 0.75) - 0.05, s * (H + 0.75) + 0.05, HB.deck + 1.02, HB.deck + 1.14, d, S.lack);
      for (const [e, y] of [[0.24, U - 0.045], [0.24, U + 1.325]]) f.balken(L, i, i + 1, q + e - 0.005, q + e + 0.03, y + 0.015, y + 0.075, F('#6fc0bc'), S.lack), f.balken(L, i, i + 1, q - e - 0.03, q - e + 0.005, y + 0.015, y + 0.075, F(GRUEN, 1.5), S.lack);   // worn lips catch the light
      if (n && s > 0) { f.balken(L, i, i + 1, H + 0.02, H + 0.13, U + 0.98, U + 1.1, F('#283d54'), S.lack); f.balken(L, i, i + 1, -H - 0.12, -H - 0.02, U + 0.2, U + 0.28, F('#283d54'), S.lack); }
      for (const g of [1.28, 2.72]) f.balken(L, i, i + 1, s * g - 0.05, s * g + 0.05, HB.deck + 0.02, HB.deck + 0.17, F('#8a6f5c'), S.metall, 'u');
    }
    if (n) f.balken(L, i, i + 1, H + 0.05, H + 0.8, HB.deck - 0.05, HB.deck, F(HOLZ, 0.9), S.holz);
  }
  // wooden ties, stiffeners with rivets, cross beams and lattice, by distance along the line
  let nt = 0, nv = 0, nq = 0;
  for (let i = 0; i + 1 < L.length; i++) while (nt < L[i + 1].s || nv < L[i + 1].s || nq < L[i + 1].s) {
    const s = Math.min(nt, nv, nq), A = L[i], B = L[i + 1], u = (s - A.s) / (B.s - A.s), x = A.x + (B.x - A.x) * u, z = A.z + (B.z - A.z) * u, a = Math.atan2(A.dz, A.dx), f = zelle(x, z), n = nahe({ x, z });
    f.in(x, 0, z, -a, () => {
      if (s === nt) { const o = H + 0.35 + r() * 0.5, o2 = H + 0.35 + r() * 0.5; f.k(-0.115, 0.115, HB.deck - 0.2, HB.deck, -o, o2, F(HOLZ, 0.72 + r() * 0.5), S.holz, n ? '' : 'u', n ? 0.02 : 0); }
      if (s === nv) for (const q of [-1, 1]) { f.k(-0.05, 0.05, U + 0.04, U + 1.32, q > 0 ? H : -H - 0.13, q > 0 ? H + 0.13 : -H, F(GRUEN, 1.1), S.lack, 'uo'); f.k(-0.05, 0.05, U + 0.04, U + 1.32, q > 0 ? H - 0.2 : -H + 0.08, q > 0 ? H - 0.08 : -H + 0.2, d, S.lack, 'uo'); if (n) { const e = nv / 1.5 | 0; if (e % 6 === 2) { f.k(0.35, 1.15, U + 0.3, U + 1.05, q > 0 ? H : -H - 0.06, q > 0 ? H + 0.06 : -H, F(GRUEN, 1.25), S.lack, '', 0.025); f.k(0.95, 1.03, U + 0.6, U + 0.78, q > 0 ? H + 0.06 : -H - 0.11, q > 0 ? H + 0.11 : -H - 0.06, F('#e9b23a'), S.metall); } else if (e % 6 !== 5) f.stab(e % 2 ? [0.06, U + 0.12, q * (H + 0.035)] : [0.06, U + 1.24, q * (H + 0.035)], e % 2 ? [1.44, U + 1.24, q * (H + 0.035)] : [1.44, U + 0.12, q * (H + 0.035)], 0.1, F(GRUEN, 1.12), S.lack, 0.05); for (let y = 0.2; y < 1.3; y += 0.34) for (const e of [-0.14, 0.14]) niet(f, e, U + y, q * H, 2, q, 0.066); f.k(-0.05, 0.05, HB.deck, HB.deck + 1.1, q * (H + 0.75) - 0.03, q * (H + 0.75) + 0.03, d, S.lack, 'u'); f.k(0, 1.5, HB.deck + 0.5, HB.deck + 0.57, q * (H + 0.75) - 0.02, q * (H + 0.75) + 0.02, d, S.lack); } }
      if (s === nq) { f.k(-0.14, 0.14, U + 0.1, U + 0.8, -H, H, c, S.lack, 'vh'); f.k(-0.2, 0.2, U + 0.05, U + 0.12, -H, H, F(GRUEN, 1.15), S.lack, 'vh'); const b = 3.05; f.stab([0, U + 0.25, -H], [b, U + 0.25, H], 0.09, d, S.lack); f.stab([b, U + 0.28, -H], [0, U + 0.28, H], 0.09, d, S.lack); }
    });
    if (s === nt) nt += n ? 0.66 : 1.32; if (s === nv) nv += 1.5; if (s === nq) nq += 3.05;
  }
  // crossbeams reaching out to columns that stand at the kerb
  for (const st of P.stuetzen) if (Math.abs(st.q) > H) zelle(st.x, st.z).in(st.x - st.nx * st.q, 0, st.z - st.nz * st.q, -st.a, (f) => { const a = Math.min(0, st.q), b = Math.max(0, st.q); f.k(-0.22, 0.22, U - 0.75, U - 0.05, a - 0.3, b + 0.3, c, S.lack, '', 0.03); f.k(-0.32, 0.32, U - 0.8, U - 0.72, a - 0.3, b + 0.3, F(GRUEN, 1.15), S.lack); });
}

function laterne(f, x, z, r) {
  const c = F('#1f3a33'); f.zyl(x, z, BORD, 0.75, 0.2, 0.15, 10, c, S.lack); f.zyl(x, z, 0.75, 4.3, 0.075, 0.055, 8, c, S.lack); f.zyl(x, z, 0.75, 0.86, 0.17, 0.12, 10, F('#c39a3f'), S.metall);
  f.zyl(x, z, 4.2, 4.42, 0.06, 0.2, 10, c, S.lack); f.kugel(x, 4.68, z, 0.29, 14, F('#ffe2ad'), S.leucht); f.zyl(x, z, 4.92, 5.12, 0.13, 0.02, 8, c, S.lack);
}
function gelaender(f, a, b, y, r) {   // green iron railing with balusters
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = F(GRUEN, 1.05);
  f.in(a[0], y, a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    f.k(0, l, 1.0, 1.1, -0.06, 0.06, F(GRUEN, 1.3), S.lack, '', 0.02); f.k(0, l, 0.78, 0.83, -0.03, 0.03, c, S.lack); f.k(0, l, 0.1, 0.17, -0.04, 0.04, c, S.lack);
    for (let x = 0.12; x < l; x += 0.21) f.k(x - 0.024, x + 0.024, 0.1, 1.0, -0.024, 0.024, c, S.lack, 'uo');
    for (let x = 0; x <= l + 0.01; x += l / Math.max(1, Math.round(l / 2.6))) f.k(x - 0.08, x + 0.08, 0, 1.2, -0.08, 0.08, c, S.lack, 'u', 0.02);
  });
}

export function baueRest(zelle, schilder, glas) {
  const T = STATION, r = lcg(12);
  for (const [x, z] of LAMPEN) laterne(zelle(x, z), x, z, r);
  // --- subway entrance
  { const f = zelle(T.x0, T.z0), y = BORD;
    f.k(T.x0 - 0.35, T.x1 + 0.35, 0.05, y + 0.3, T.z0 - 0.35, T.z0, F('#b7b0a2'), S.stein, 'u', 0.04); f.k(T.x0 - 0.35, T.x0, 0.05, y + 0.3, T.z0, T.z1, F('#b7b0a2'), S.stein, 'u', 0.04); f.k(T.x1, T.x1 + 0.35, 0.05, y + 0.3, T.z0, T.z1, F('#b7b0a2'), S.stein, 'u', 0.04);
    gelaender(f, [T.x0 - 0.17, T.z1], [T.x0 - 0.17, T.z0 - 0.17], y + 0.28, r); gelaender(f, [T.x1 + 0.17, T.z0 - 0.17], [T.x1 + 0.17, T.z1], y + 0.28, r); gelaender(f, [T.x0 - 0.17, T.z0 - 0.17], [T.x1 + 0.17, T.z0 - 0.17], y + 0.28, r); gelaender(f, [T.x0, T.z1], [T.x1, T.z1], y, r);
    // stairs going down (seen from above through the opening in the ground, bodenbild leaves it out)
    for (let i = 0; i < 16; i++) { const z1 = T.z1 - 0.3 - i * 0.42; f.k(T.x0, T.x1, -4, y - i * 0.24, z1 - 0.42, z1, F('#8f8a80', 1 - i * 0.045), S.stein, 'ulrh'); }
    f.quad([T.x0, -5, T.z0], [T.x0, -5, T.z1], [T.x0, y, T.z1], [T.x0, y, T.z0], F('#dcd4bd', 0.6), S.putz, [1, 0, 0]); f.quad([T.x1, -5, T.z0], [T.x1, -5, T.z1], [T.x1, y, T.z1], [T.x1, y, T.z0], F('#dcd4bd', 0.6), S.putz, [-1, 0, 0]); f.quad([T.x0, -5, T.z0], [T.x1, -5, T.z0], [T.x1, y, T.z0], [T.x0, y, T.z0], F('#ffcf8a', 0.7), S.leucht, [0, 0, 1]);
    for (const [x, z] of KUGELN) { f.zyl(x, z, y, 2.5, 0.09, 0.07, 10, F(GRUEN), S.lack); f.k(x - 0.17, x + 0.17, y, 0.7, z - 0.17, z + 0.17, F(GRUEN, 0.9), S.lack, 'u', 0.03); f.zyl(x, z, 2.45, 2.62, 0.07, 0.19, 10, F(GRUEN), S.lack); f.kugel(x, 2.86, z, 0.29, 14, F('#ffe2ad'), S.leucht); }
    f.k(T.x0 - 0.2, T.x1 + 0.2, 2.62, 3.3, T.z1 + 0.34, T.z1 + 0.42, F('#1b2320'), S.lack, '', 0.03); for (const x of [T.x0 + 0.1, T.x1 - 0.1]) f.k(x - 0.05, x + 0.05, 0, 3.3, T.z1 + 0.3, T.z1 + 0.36, F(GRUEN), S.lack);
    schilder.push({ name: 'station', m: f.m.clone(), x: (T.x0 + T.x1) / 2, y: 2.96, z: T.z1 + 0.43, b: 4.1, h: 0.56, neig: 0 });
  }
  // --- depot: brick hall with gates, pilasters, clerestory, steel columns
  { const D = DEPOT, B = '#8f4a36', st = F('#d2bd98'), f = zelle(40, 50), h = D.h, w = D.x1 - D.x0, t = D.z1 - D.z0;
    const wand = (x, z, a, breit, tore, schild) => f.in(x, 0, z, a, () => {
      const lo = tore.map(([p, q]) => [p, q, 0, D.torH]); const n = Math.round(breit / 4.4); for (let i = 0; i < n; i++) { const m = (i + 0.5) * breit / n; lo.push([m - 1.4, m + 1.4, 6.3, 8.2]); }
      f.wand(breit, 0, h, lo, F(B), S.ziegel);
      lo.forEach((l, i) => { const tor = i < tore.length; f.laibung(l, tor ? 0.5 : 0.25, F(B, 0.8), S.ziegel);
        if (tor) { f.k(l[0] - 0.4, l[0], 0, D.torH + 0.45, 0, 0.16, st, S.stein, 'h', 0.04); f.k(l[1], l[1] + 0.4, 0, D.torH + 0.45, 0, 0.16, st, S.stein, 'h', 0.04); f.k(l[0], l[1], D.torH, D.torH + 0.45, 0, 0.16, st, S.stein, 'h', 0.04); for (let y = D.torH - 0.9; y < D.torH; y += 0.18) f.k(l[0], l[1], y, y + 0.15, -0.4, -0.3, F('#8f9a94'), S.lack); for (let y = 0.4; y < 2.2; y += 0.6) f.k(l[0] - 0.42, l[0] - 0.02, y, y + 0.3, 0.16, 0.18, F('#f2b134'), S.lack, 'h'); for (let y = 0.4; y < 2.2; y += 0.6) f.k(l[1] + 0.02, l[1] + 0.42, y, y + 0.3, 0.16, 0.18, F('#f2b134'), S.lack, 'h'); }
        else { f.quad([l[0], l[2], -0.24], [l[1], l[2], -0.24], [l[1], l[3], -0.24], [l[0], l[3], -0.24], F('#4f7f98'), S.glas); for (let q = 0; q <= 4; q++) { const x2 = l[0] + (l[1] - l[0]) * q / 4; f.k(x2 - 0.04, x2 + 0.04, l[2], l[3], -0.24, -0.14, F(DUNKEL), S.lack, 'hou'); } f.k(l[0], l[1], 7.2, 7.28, -0.24, -0.14, F(DUNKEL), S.lack, 'hlr'); f.k(l[0] - 0.15, l[1] + 0.15, l[2] - 0.2, l[2], 0, 0.14, st, S.stein, 'h', 0.03); } });
      for (let i = 0; i <= n; i++) { const m = i * breit / n, frei = tore.every(([p, q]) => m < p - 0.7 || m > q + 0.7); f.k(Math.max(0, m - 0.35), Math.min(breit, m + 0.35), frei ? 0 : D.torH + 0.5, h, 0, 0.2, F(B, 1.08), S.ziegel, 'h', 0.03); }
      f.k(-0.2, breit + 0.2, h, h + 0.3, -0.4, 0.4, st, S.stein, '', 0.05); f.k(-0.1, breit + 0.1, h + 0.3, h + 0.95, -0.35, 0.22, F(B, 1.05), S.ziegel, 'u'); f.k(-0.2, breit + 0.2, h + 0.95, h + 1.12, -0.42, 0.32, st, S.stein, '', 0.04);
      if (schild) schilder.push({ name: 'depot', m: f.m.clone(), x: breit / 2, y: 5.72, z: 0.3, b: 7.4, h: 0.86, neig: 0 });
    });
    wand(D.x1, D.z0, Math.PI, w, D.tore.map(([p, q]) => [D.x1 - q, D.x1 - p]), true); wand(D.x0, D.z0, -Math.PI / 2, t, [[D.westtor[0] - D.z0, D.westtor[1] - D.z0]], false); wand(D.x0, D.z1, 0, w, [], false); wand(D.x1, D.z1, Math.PI / 2, t, [], false);
    // inside: floor, walls, roof with trusses, crane rail lights
    const x0 = D.x0 + 0.5, x1 = D.x1 - 0.5, z0 = D.z0 + 0.5, z1 = D.z1 - 0.5, i = F('#b9856a');
    f.quad([x0, h - 0.4, z0], [x1, h - 0.4, z0], [x1, h - 0.4, z1], [x0, h - 0.4, z1], F('#6f6a60'), S.putz, [0, -1, 0]); f.quad([D.x0, h + 0.4, D.z0], [D.x1, h + 0.4, D.z0], [D.x1, h + 0.4, D.z1], [D.x0, h + 0.4, D.z1], F('#5d5a58'), S.dach, [0, 1, 0]);
    f.in(x0, 0, z1, Math.PI, () => f.wand(-0.0, 0, h, [], i, S.ziegel)); f.quad([x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1], i, S.ziegel, [0, 0, -1]); f.quad([x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0], i, S.ziegel, [-1, 0, 0]);
    f.in(D.x0, 0, z0, 0, () => f.wand(w, 0, h, D.tore.map(([p, q]) => [p - D.x0, q - D.x0, 0, D.torH]), i, S.ziegel)); f.in(x0, 0, D.z1, Math.PI / 2, () => f.wand(t, 0, h, [[D.z1 - D.westtor[1], D.z1 - D.westtor[0], 0, D.torH]], i, S.ziegel));
    for (const [sx, sz] of D.saeulen) { f.k(sx - 0.35, sx + 0.35, 0.15, h - 1, sz - 0.35, sz + 0.35, F(GRUEN), S.lack, 'uo', 0.05); f.k(sx - 0.5, sx + 0.5, 0.1, 0.55, sz - 0.5, sz + 0.5, F('#a9a294'), S.putz, 'u', 0.05); f.k(sx - 0.37, sx + 0.37, 1.2, 1.9, sz - 0.37, sz + 0.37, F('#f2b134'), S.lack, 'uo'); }
    for (const z of [53, 63]) { f.k(x0, x1, h - 1, h - 0.85, z - 0.15, z + 0.15, F(GRUEN), S.lack); f.k(x0, x1, h - 0.55, h - 0.4, z - 0.15, z + 0.15, F(GRUEN), S.lack); for (let x = x0; x < x1 - 0.5; x += 1) f.stab([x, h - 0.9, z], [x + 0.5, h - 0.5, z], 0.07, F(DUNKEL), S.lack), f.stab([x + 0.5, h - 0.5, z], [x + 1, h - 0.9, z], 0.07, F(DUNKEL), S.lack); }
    for (const x of [36, 43, 50]) for (const z of [50, 58, 66]) { f.k(x - 0.7, x + 0.7, h - 1.7, h - 1.62, z - 0.16, z + 0.16, F('#ffe6b0'), S.leucht); f.k(x - 0.8, x + 0.8, h - 1.62, h - 1.5, z - 0.24, z + 0.24, F('#5f6a64'), S.lack); f.stab([x, h - 1.5, z], [x, h - 0.4, z], 0.04, F(EISEN), S.metall); }
  }
  // --- cover: concrete barriers, containers, scaffold
  for (const [x, z, a] of SPERREN) zelle(x, z).in(x, 0, z, -a, (f) => { const c = F('#c8c1b2'), b = 1.6; for (const s of [1, -1]) { f.quad([-b, 0, s * 0.35], [b, 0, s * 0.35], [b, 0.32, s * 0.33], [-b, 0.32, s * 0.33], c, S.putz, [0, 0, s]); f.quad([-b, 0.32, s * 0.33], [b, 0.32, s * 0.33], [b, 0.55, s * 0.16], [-b, 0.55, s * 0.16], F('#c8c1b2', 1.15), S.putz, [0, 1, s]); f.quad([-b, 0.55, s * 0.16], [b, 0.55, s * 0.16], [b, 1.15, s * 0.12], [-b, 1.15, s * 0.12], c, S.putz, [0, 0, s]); for (let i = 0; i < 5; i++) { const u = -b + 0.35 + i * 0.55; f.quad([u, 0.66, s * 0.152], [u + 0.26, 0.66, s * 0.152], [u + 0.44, 0.98, s * 0.136], [u + 0.18, 0.98, s * 0.136], F('#d8542c'), S.putz, [0, 0, s]); } } f.k(-b, b, 1.12, 1.17, -0.12, 0.12, F('#c8c1b2', 1.25), S.putz); for (const s of [1, -1]) { f.k(s > 0 ? b - 0.01 : -b, s > 0 ? b : -b + 0.01, 0, 1.15, -0.13, 0.13, c, S.putz); f.k(s > 0 ? b - 0.01 : -b, s > 0 ? b : -b + 0.01, 0, 0.35, -0.34, 0.34, c, S.putz); } });
  CONTAINER_B.forEach(([x, z, a], i) => zelle(x, z).in(x, BORD, z, a, (f) => { const h = ['#c9582f', '#2f6f9a', '#d9a02f'][i], c = F(h); f.k(-3, 3, 0, 2.6, -1.25, 1.25, c, S.lack, 'u'); for (let u = -2.8; u < 2.8; u += 0.4) for (const s of [1, -1]) f.k(u, u + 0.2, 0.2, 2.4, s > 0 ? 1.25 : -1.31, s > 0 ? 1.31 : -1.25, F(h, 1.12), S.lack, s > 0 ? 'h' : 'v', 0.02); for (const [p, q] of [[-3.04, -2.86], [2.86, 3.04]]) for (const s of [-1.3, 1.12]) f.k(p, q, 0, 2.64, s, s + 0.18, F(h, 0.8), S.lack, 'u', 0.02); f.k(-3, 3, 2.5, 2.66, -1.3, -1.12, F(h, 0.9), S.lack); f.k(-3, 3, 2.5, 2.66, 1.12, 1.3, F(h, 0.9), S.lack); for (const z2 of [-0.7, -0.25, 0.25, 0.7]) f.k(3, 3.06, 0.1, 2.5, z2 - 0.03, z2 + 0.03, F('#d8d4c8'), S.metall); }));
  { const G = GERUEST, f = zelle(G.x0, G.z0), c = F('#c9a227'), g = F('#8f979a');
    for (let x = G.x0; x <= G.x1 + 0.01; x += (G.x1 - G.x0) / 5) for (const z of [G.z0 + 0.05, G.z1 - 0.05]) { f.zyl(x, z, BORD, G.h + 1.05, 0.045, 0.045, 7, g, S.metall); f.k(x - 0.12, x + 0.12, BORD, BORD + 0.05, z - 0.12, z + 0.12, g, S.metall); }
    for (let i = 0; i < 5; i++) { const x = G.x0 + i * 2, z = i % 2 ? G.z0 + 0.05 : G.z1 - 0.05; f.stab([x, BORD, z], [x + 2, G.h - 0.2, z], 0.05, c, S.lack); }
    for (let i = 0; i < 8; i++) f.k(G.x0, G.x1, G.h - 0.07, G.h, G.z0 + i * 0.4, G.z0 + i * 0.4 + 0.37, F('#b98a55', 0.85 + (i % 3) * 0.1), S.holz, '', 0.01);
    for (const z of [G.z0 + 0.05, G.z1 - 0.05]) for (const y of [0.5, 1]) f.stab([G.x0, G.h + y, z], [G.x1, G.h + y, z], 0.05, c, S.lack); f.stab([G.x0, G.h - 0.14, G.z0 + 0.05], [G.x1, G.h - 0.14, G.z0 + 0.05], 0.09, g, S.metall); f.stab([G.x0, G.h - 0.14, G.z1 - 0.05], [G.x1, G.h - 0.14, G.z1 - 0.05], 0.09, g, S.metall);
    for (let i = 0; i < G.stufen - 1; i++) { const y = BORD + (G.h - BORD) * (i + 1) / G.stufen, o = (G.stufen - 1 - i) * 0.6; for (const a of [G.x0 - o, G.x1 + o - 0.6]) f.k(a, a + 0.6, y - 0.06, y, G.z0 + 0.6, G.z1 - 0.6, F('#a8adb0'), S.metall, '', 0.015); }
    for (const [a, b] of [[G.x0 - 3.6, G.x0], [G.x1 + 3.6, G.x1]]) for (const z of [G.z0 + 0.6, G.z1 - 0.6]) { f.stab([a, BORD, z], [b, G.h - 0.1, z], 0.07, g, S.metall, 0.2); f.stab([a, BORD + 1, z], [b, G.h + 1, z], 0.05, c, S.lack); }
  }
  // --- yard: end wall, clothes lines, lamp strings; promenade railing; street ends with fences
  { const f = zelle(-35, 74); f.in(-46, 0, 74, Math.PI, () => 0); f.k(-46, -24, 0, 4.4, 74, 74.5, F('#9c4a34'), S.ziegel, 'u'); f.k(-46, -24, 4.4, 4.6, 73.9, 74.6, F('#d2bd98'), S.stein, '', 0.03); }
  for (const [z, y] of [[8, 8], [34, 9.5], [58, 7.4]]) { const f = zelle(-35, z); let v = null; for (let i = 0; i <= 14; i++) { const u = i / 14, p = [-46 + u * 21, y - Math.sin(u * Math.PI) * 1.1, z + u * 1.4]; if (v) f.stab(v, p, 0.025, F(EISEN), S.metall); v = p; if (i > 1 && i < 13 && r() < 0.8) { const b = 0.35 + r() * 0.3, h = 0.5 + r() * 0.6, c = F(['#e8e2d2', '#c9483a', '#3f7fb0', '#f0c040', '#7fae9a'][r() * 5 | 0]); for (const s of [1, -1]) f.quad([p[0] - b, p[1], p[2]], [p[0] + b, p[1], p[2]], [p[0] + b * 0.95, p[1] - h, p[2] + 0.1], [p[0] - b * 0.95, p[1] - h, p[2] + 0.1], c, S.stoff, [0, 0, s]); } } }
  for (const [a, b] of [[[-11, 5.2, 47], [6, 6, 44]], [[-11, 5, 28], [6, 5.9, 31]], [[-11, 5.2, 14], [6, 5.9, 11]], [[-11, 5.6, -4], [6, 6, -7]]].map((q) => q.map(([x, y, z]) => [x + mitte(z), y, z]))) { const f = zelle(a[0], a[2]); let v = null; for (let i = 0; i <= 18; i++) { const u = i / 18, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.9, a[2] + (b[2] - a[2]) * u]; if (v) f.stab(v, p, 0.025, F(EISEN), S.metall); v = p; if (i && i < 18) f.kugel(p[0], p[1] - 0.12, p[2], 0.085, 8, F('#ffd890'), S.leucht); } }
  for (let z = -56; z < 80; z += 13) gelaender(zelle(57, z), [57, z], [57, z + 13], BORD, r);
  { const f = zelle(-17, 46); f.k(-24.5, -11, 3.6, 3.75, 47.7, 47.85, F(EISEN), S.metall); for (const x of [-11.3, -23.6]) { f.k(x - 0.25, x + 0.25, 0, 3.6, 47.5, 48, F('#96402f'), S.ziegel, 'u'); f.k(x - 0.25, x + 0.25, 0, 3.6, 44, 44.4, F('#96402f'), S.ziegel, 'u'); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, e = (i + 1) / 10 * Math.PI, p = (q) => [x, 3.6 + Math.sin(q) * 0.9, 46 - Math.cos(q) * 1.75]; f.stab(p(a), p(e), 0.09, F(EISEN), S.metall, 0.3); } } schilder.push({ name: 'hof', m: f.m.clone().multiply(new f.m.constructor().makeRotationY(Math.PI / 2)), x: -46, y: 3.95, z: -11.0, b: 2.6, h: 0.44, neig: 0 }); }
}
