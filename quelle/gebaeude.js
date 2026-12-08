// Häuser: vom schmalen Backstein-Mietshaus mit Feuertreppe bis zum Glasturm.
import { farbe, mal } from './basis.js';
import { uvLaden, uvHoch, uvWerbung, uvInnen, SCHILD_ANZ } from './texturen.js';
import { P } from './plan.js';
import { Matrix4 } from 'three';

const SW = P.GH;      // Gehweghöhe
const EG = 4.4;       // Höhe des Erdgeschosses
const W = [1, 1, 1];

const TON = {
  ziegel: ['#a4543e', '#8c4332', '#b46e4e', '#7c4c3c', '#c9b294', '#9c9c96', '#70322a', '#94503a'],
  sandstein: ['#e6dcc6', '#d2c8b4', '#c6baa8', '#efe6d6', '#b8ae9e'],
  beton: ['#b8b4aa', '#a09e98', '#c8c0b0', '#8e9094'],
  glas: ['#7fa8c8', '#6fb0a8', '#8898b8', '#a0b8c8', '#5f8fb0', '#9ab0a0'],
  raster: ['#b89a70', '#8a8f98', '#6d7f8f', '#70685c'],
  deko: ['#e0d4b8', '#cfc0a0', '#d8c8b0', '#c8c0b4'],
};
const MARKISE = [['#a01818', '#f0e8d8'], ['#1a4a2a', '#e8e0c8'], ['#1a2a5a', '#e8e8e8'], ['#202020', '#202020'], ['#b86a10', '#f4e8c8'], ['#5a1a3a', '#5a1a3a'], ['#2a6a6a', '#f0f0e8']];
// Farben, in denen Leuchtschilder auf nasser Straße spiegeln
const SCHEIN = [[1.0, 0.25, 0.45], [0.2, 0.85, 1.0], [1.0, 0.75, 0.2], [0.4, 1.0, 0.35], [1.0, 0.45, 0.15], [0.75, 0.45, 1.0], [1.0, 0.9, 0.75]];
function licht(N, S, t, y, a, r, breite, stark = 1) {
  if (!N.lichter) return;
  const p = S.P(t, y, a), c = r.w(SCHEIN);
  N.lichter.push({ x: p[0], y: p[1], z: p[2], farbe: [c[0] * stark, c[1] * stark, c[2] * stark], breite, nx: S.n[0], nz: S.n[2] });
}
// Neonröhren-Schilder aus Blender: Name -> [Breite, Höhe, Farbe des Scheins]
const NEON = {
  neon_open: [1.4, 0.7, [1.0, 0.2, 0.2]], neon_bar: [1.6, 0.9, [1.0, 0.2, 0.5]], neon_pizza: [2.0, 0.9, [1.0, 0.7, 0.1]], neon_diner: [2.4, 0.9, [0.1, 0.85, 0.95]],
  neon_kaffee: [1.2, 1.2, [1.0, 0.5, 0.1]], neon_pfeil: [1.8, 0.6, [1.0, 0.95, 0.1]], neon_musik: [1.8, 0.8, [0.75, 0.4, 1.0]], neon_nudeln: [1.3, 1.2, [1.0, 0.25, 0.2]],
  neon_tattoo: [1.8, 0.6, [1.0, 0.2, 0.25]], neon_herz: [0.9, 0.9, [1.0, 0.2, 0.5]],
};
const NEON_QUER = { neon_hotel_quer: [3.2, [1.0, 0.85, 0.7]], neon_24h_quer: [1.1, [0.3, 1.0, 0.3]] };
// Setzt ein Blender-Modell an die Wand: +x nach außen, +y oben, −z von außen gesehen nach rechts.
function anWand(N, name, S, t, y, a) {
  const p = S.P(t, y, a);
  N.inst[name].push({ m: new Matrix4().set(S.n[0], 0, -S.t[0], p[0], 0, 1, 0, p[1], S.n[2], 0, -S.t[2], p[2], 0, 0, 0, 1) });
}
// Neonschild im Schaufenster (hinter der Scheibe) samt Lichtschein auf Glas und Gehweg.
function neonSchild(N, S, t0, t1, y0, y1, r) {
  const namen = Object.keys(NEON).filter((n) => N.inst && N.inst[n]);
  if (!namen.length) return;
  const name = r.w(namen), [w, h, c] = NEON[name];
  if (t1 - t0 < w + 0.3 || y1 - y0 < h + 0.2) return;
  const t = r.b(t0 + w / 2 + 0.1, t1 - w / 2 - 0.1), y = y1 - h / 2 - r.b(0.15, 0.5);
  anWand(N, name, S, t, y, -0.38);
  fb(N.hol('matt'), S, t - w / 2 - 0.08, t + w / 2 + 0.08, y - h / 2 - 0.08, y + h / 2 + 0.08, -0.45, -0.42, [0.01, 0.01, 0.012]);
  fl(N.hol('schein'), S, t - w * 1.1, t + w * 1.1, y - h * 1.3, y + h * 1.3, -0.36, c, [0, 0, 1, 1]);
  if (N.lichter) { const p = S.P(t, y, 0.2); N.lichter.push({ x: p[0], y: p[1], z: p[2], farbe: c, breite: w * 0.7, nx: S.n[0], nz: S.n[2] }); }
}
const DUNKEL = farbe('#1c1d1f'), RAHMEN = farbe('#2a2c2e'), EISEN = farbe('#141516');

// Eine Wandseite eines Rechtecks. P(t, y, a): t läuft von außen gesehen von links nach rechts, a = Abstand nach außen.
export function seite(q, s) {
  if (s === 'n') return { L: q.x1 - q.x0, n: [0, 0, -1], t: [-1, 0, 0], P: (t, y, a = 0) => [q.x1 - t, y, q.z0 - a] };
  if (s === 's') return { L: q.x1 - q.x0, n: [0, 0, 1], t: [1, 0, 0], P: (t, y, a = 0) => [q.x0 + t, y, q.z1 + a] };
  if (s === 'o') return { L: q.z1 - q.z0, n: [1, 0, 0], t: [0, 0, -1], P: (t, y, a = 0) => [q.x1 + a, y, q.z1 - t] };
  return { L: q.z1 - q.z0, n: [-1, 0, 0], t: [0, 0, 1], P: (t, y, a = 0) => [q.x0 - a, y, q.z0 + t] };
}
// Flaches Rechteck auf der Wand; uv = [u0, v0, u1, v1].
export function fl(netz, S, t0, t1, y0, y1, a, c = W, uv = null) {
  netz.quad(S.P(t0, y0, a), S.P(t1, y0, a), S.P(t1, y1, a), S.P(t0, y1, a), c, uv ? [uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]] : undefined, S.n);
}
// Quader an der Wand.
export function fb(netz, S, t0, t1, y0, y1, a0, a1, c, o) {
  const A = S.P(t0, y0, a0), B = S.P(t1, y1, a1);
  netz.box(A[0], A[1], A[2], B[0], B[1], B[2], c, o);
}
// Schild, das quer aus der Wand ragt und von beiden Seiten richtig herum zu lesen ist.
function quer(netz, S, t, a0, a1, y0, y1, uv) {
  const u = [uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]];
  netz.quad(S.P(t, y0, a0), S.P(t, y0, a1), S.P(t, y1, a1), S.P(t, y1, a0), W, u);
  netz.quad(S.P(t, y0, a1), S.P(t, y0, a0), S.P(t, y1, a0), S.P(t, y1, a1), W, u);
}
// Nische hinter einer Öffnung: Rückwand mit Innenraum-Bild, dazu Seiten, Decke, Boden.
function nische(N, S, t0, t1, y0, y1, d, uvI, c) {
  fl(N.hol('innen'), S, t0, t1, y0, y1, -d, W, uvI);
  const st = N.hol('stein'), tv = S.t;
  st.quad(S.P(t0, y0, 0), S.P(t0, y0, -d), S.P(t0, y1, -d), S.P(t0, y1, 0), c, undefined, tv);
  st.quad(S.P(t1, y0, 0), S.P(t1, y0, -d), S.P(t1, y1, -d), S.P(t1, y1, 0), c, undefined, [-tv[0], 0, -tv[2]]);
  st.quad(S.P(t0, y1, 0), S.P(t1, y1, 0), S.P(t1, y1, -d), S.P(t0, y1, -d), c, undefined, [0, -1, 0]);
  st.quad(S.P(t0, y0, 0), S.P(t1, y0, 0), S.P(t1, y0, -d), S.P(t0, y0, -d), c, undefined, [0, 1, 0]);
}

function entwurf(lot, r) {
  const k = lot.kl, z = r();
  let e;
  if (k === 'turm') {
    if (z < 0.42) e = { stil: 'glas', stock: r.i(26, 50), sockel: r.p(0.5) ? r.i(2, 4) : 0 };
    else if (z < 0.7) e = { stil: 'raster', stock: r.i(22, 42) };
    else e = { stil: 'deko', stock: r.i(24, 44), rueck: r.i(2, 3), spitze: true };
    if (lot.platz) { e.stock = Math.max(e.stock, 32); e.sockel = 0; }
    e.eg = 'lobby';
  } else if (k === 'eck') {
    if (z < 0.4) e = { stil: r.p(0.7) ? 'sandstein' : 'ziegel', stock: r.i(10, 18), rueck: r.p(0.5) ? 1 : 0, eg: 'laden', wasser: true };
    else if (z < 0.7) e = { stil: 'beton', stock: r.i(8, 16), eg: 'lobby' };
    else e = { stil: r.p(0.6) ? 'glas' : 'raster', stock: r.i(12, 22), eg: 'lobby' };
  } else if (k === 'mittel') {
    if (z < 0.35) e = { stil: r.p(0.6) ? 'sandstein' : 'ziegel', stock: r.i(8, 13), eg: 'laden', wasser: true };
    else if (z < 0.6) e = { stil: 'beton', stock: r.i(6, 11), eg: 'laden' };
    else e = { stil: 'ziegel', stock: r.i(5, 8), eg: 'laden', feuer: true, wasser: r.p(0.4) };
  } else {
    e = { stil: 'ziegel', stock: r.i(4, 7), eg: r.p(0.65) ? 'laden' : 'wohn', feuer: true, wasser: r.p(0.2) };
  }
  e.frei = e.stil !== 'ziegel' || e.stock > 9;
  return e;
}

function einLaden(N, S, a, b, r, einfach, hoch) {
  const st = N.hol('stein'), me = N.hol('metall');
  const sockel = farbe(r.w(['#3a3836', '#55504a', '#2c2e30', '#6a6258', '#403a34', '#1f2a24', '#4a2a22']));
  const oben = SW + 3.25;
  fb(st, S, a, a + 0.35, SW - 0.2, SW + EG, 0, 0.1, sockel, { ohne: 'u' });
  fb(st, S, b - 0.35, b, SW - 0.2, SW + EG, 0, 0.1, sockel, { ohne: 'u' });
  fb(st, S, a + 0.35, b - 0.35, oben, SW + EG, 0, 0.08, mal(sockel, 0.8), { ohne: 'ou' });
  const k = r.i(0, SCHILD_ANZ - 1), m = (a + b) / 2;
  const w = Math.min(b - a - 1.2, 4.4), h = w / 4, cy = oben + (EG - 3.25) / 2;
  fl(N.hol('schild'), S, m - w / 2, m + w / 2, cy - h / 2, cy + h / 2, 0.1, W, uvLaden(k));
  if (!einfach) licht(N, S, m, cy, 0.3, r, w * 0.55, 0.5);
  const bild = r.p(0.1) ? 5 : r.i(0, 3);
  if (einfach) {
    fl(N.hol('innen'), S, a + 0.35, b - 0.35, SW, oben, 0.01, W, uvInnen(bild));
    return;
  }
  nische(N, S, a + 0.35, b - 0.35, SW, oben, 1.2, uvInnen(bild), farbe('#2a2420'));
  fl(N.hol('scheibe'), S, a + 0.35, b - 0.35, SW, oben, 0.0);
  const links = r.p(0.5), d0 = links ? a + 0.55 : b - 1.75, d1 = d0 + 1.2;
  if (N.inst && r.p(0.5)) neonSchild(N, S, links ? d1 + 0.2 : a + 0.5, links ? b - 0.5 : d0 - 0.2, SW + 0.9, oben - 0.1, r);
  const brC = mal(sockel, 0.6);
  if (d0 - (a + 0.35) > 0.3) fb(st, S, a + 0.35, d0, SW - 0.1, SW + 0.55, -0.06, 0.05, brC, { ohne: 'u' });
  if ((b - 0.35) - d1 > 0.3) fb(st, S, d1, b - 0.35, SW - 0.1, SW + 0.55, -0.06, 0.05, brC, { ohne: 'u' });
  for (let t = a + 0.35 + 1.8; t < b - 0.6; t += 1.8) {
    if (t > d0 - 0.3 && t < d1 + 0.3) continue;
    fb(me, S, t - 0.03, t + 0.03, SW + 0.55, oben, -0.03, 0.05, RAHMEN);
  }
  for (const t of [d0, d1]) fb(me, S, t - 0.04, t + 0.04, SW, oben, -0.03, 0.06, RAHMEN);
  fb(me, S, d0, d1, SW + 2.35, SW + 2.43, -0.03, 0.06, RAHMEN);
  fb(me, S, links ? d1 - 0.22 : d0 + 0.14, links ? d1 - 0.14 : d0 + 0.22, SW + 0.9, SW + 1.4, 0.06, 0.1, farbe('#b8b8b0'));
  if (r.p(0.55)) {
    const mk = r.w(MARKISE), c1 = farbe(mk[0]), c2 = farbe(mk[1]), ma = N.hol('matt');
    const aus = r.b(1.1, 1.6);
    for (let t = a + 0.2, n = 0; t < b - 0.21; t += 0.5, n++) {
      const t1 = Math.min(t + 0.5, b - 0.2), c = n % 2 ? c2 : c1;
      ma.quad2(S.P(t, SW + 3.2, 0.1), S.P(t1, SW + 3.2, 0.1), S.P(t1, SW + 2.6, aus), S.P(t, SW + 2.6, aus), c);
      ma.quad2(S.P(t, SW + 2.6, aus), S.P(t1, SW + 2.6, aus), S.P(t1, SW + 2.35, aus), S.P(t, SW + 2.35, aus), c);
    }
  } else if (hoch && r.p(0.5)) {
    const y0 = SW + EG + r.b(0.5, 3), hh = r.b(4, 5.6);
    const tq = r.p(0.5) ? a + 0.3 : b - 0.3;
    const qn = Object.keys(NEON_QUER).filter((n) => N.inst && N.inst[n]);
    if (qn.length && r.p(0.45)) {
      const name = r.w(qn), [h, c] = NEON_QUER[name], y = SW + EG + 0.6 + h / 2;
      anWand(N, name, S, tq, y, 0);
      if (N.lichter) { const p = S.P(tq, y, 0.9); N.lichter.push({ x: p[0], y: p[1], z: p[2], farbe: c, breite: 1.2, nx: 0, nz: 0 }); }
    } else {
      quer(N.hol('schild'), S, tq, 0.25, 0.25 + hh / 4, y0, y0 + hh, uvHoch(r.i(0, 31)));
      licht(N, S, tq, y0 + hh / 2, 0.9, r, 1.3, 0.9);
    }
  }
}

function laeden(N, S, t0, t1, r, einfach, hoch) {
  let t = t0;
  while (t < t1 - 0.01) {
    let w = r.b(5.5, 9.5);
    if (t1 - t - w < 4.5) w = t1 - t;
    einLaden(N, S, t, t + w, r, einfach, hoch);
    t += w;
  }
}

function lobby(N, S, t0, t1, r, ton, einfach) {
  const st = N.hol('stein'), me = N.hol('metall');
  const c = mal(ton, 0.9), oben = SW + EG - 0.6;
  const felder = Math.max(1, Math.round((t1 - t0) / 4.6)), fw = (t1 - t0) / felder;
  fb(st, S, t0, t1, oben, SW + EG, 0, 0.12, c, { ohne: 'ou' });
  for (let k = 0; k <= felder; k++) {
    const t = t0 + k * fw;
    fb(st, S, Math.max(t0, t - 0.4), Math.min(t1, t + 0.4), SW - 0.2, oben, 0, 0.18, c, { ohne: 'ou' });
  }
  if (einfach) { fl(N.hol('innen'), S, t0, t1, SW, oben, 0.01, W, uvInnen(4)); return; }
  nische(N, S, t0, t1, SW, oben, 2.2, uvInnen(4), farbe('#4a4338'));
  fl(N.hol('scheibe'), S, t0, t1, SW, oben, 0.02);
  for (let k = 0; k < felder; k++) {
    const t = t0 + (k + 0.5) * fw;
    fb(me, S, t - 0.03, t + 0.03, SW, oben, -0.02, 0.07, RAHMEN);
  }
  fb(me, S, t0, t1, SW + 2.5, SW + 2.58, -0.02, 0.07, RAHMEN);
  const m = (t0 + t1) / 2, bw = Math.min(3.2, (t1 - t0) / 2 - 0.5);
  fb(me, S, m - bw, m + bw, SW + 3.25, SW + 3.45, 0, 2.6, DUNKEL);
  fb(N.hol('leucht'), S, m - bw + 0.2, m + bw - 0.2, SW + 3.22, SW + 3.25, 0.3, 2.4, [0.8, 0.72, 0.6]);
}

function wohnEingang(N, S, r, nb, ton, st0) {
  const st = N.hol('stein'), me = N.hol('metall');
  const tc = (Math.floor(nb / 2) + 0.5) * S.L / nb;
  const stC = farbe('#b8ad98');
  fb(st, S, tc - 0.95, tc + 0.95, SW, SW + 3.3, 0, 0.14, stC, { ohne: 'u' });
  fb(me, S, tc - 0.55, tc + 0.55, SW + 0.34, SW + 2.7, 0.14, 0.18, farbe(r.w(['#3a1a14', '#14281c', '#1a2238', '#2a2a2a', '#5a1818'])));
  fb(N.hol('leucht'), S, tc - 0.5, tc + 0.5, SW + 2.75, SW + 3.1, 0.14, 0.16, [0.9, 0.7, 0.4]);
  fb(st, S, tc - 1.15, tc + 1.15, SW, SW + 0.17, 0, 1.0, stC, { ohne: 'u' });
  fb(st, S, tc - 1.15, tc + 1.15, SW + 0.17, SW + 0.34, 0, 0.55, stC, { ohne: 'u' });
  for (const s of [-1, 1]) {
    fb(me, S, tc + s * 1.12 - 0.02, tc + s * 1.12 + 0.02, SW, SW + 1.1, 0.95, 0.99, EISEN);
    me.quad2(S.P(tc + s * 1.12, SW + 1.05, 0.1), S.P(tc + s * 1.12, SW + 1.05, 0.97), S.P(tc + s * 1.12, SW + 1.1, 0.97), S.P(tc + s * 1.12, SW + 1.1, 0.1), EISEN);
  }
}

function feuertreppe(N, S, y0, fh, stock, r) {
  const me = N.hol('metall');
  const c = farbe(r.w(['#151617', '#1c211d', '#2a1c16', '#101214']));
  const br = Math.min(3.6, S.L - 2.4), m = S.L / 2 + r.b(-0.5, 0.5) * Math.max(0, S.L - br - 2.6);
  const t0 = m - br / 2, t1 = m + br / 2, A = 1.15;
  for (let k = 0; k < stock; k++) {
    const y = y0 + k * fh + 0.3;
    fb(me, S, t0, t1, y - 0.05, y, 0.03, A, c);
    for (const h of [0.5, 1.0]) {
      fb(me, S, t0, t1, y + h - 0.03, y + h, A - 0.04, A, c);
      for (const t of [t0, t1 - 0.04]) fb(me, S, t, t + 0.04, y + h - 0.03, y + h, 0.03, A, c);
    }
    for (let t = t0; t < t1 + 0.01; t += br / 5) fb(me, S, Math.min(t, t1 - 0.035), Math.min(t, t1 - 0.035) + 0.035, y, y + 1, A - 0.035, A, c);
    if (k < stock - 1) {
      const li = k % 2 === 0, ta = li ? t0 + 0.5 : t1 - 0.5, tb = li ? t1 - 0.8 : t0 + 0.8;
      me.quad2(S.P(ta, y, 0.35), S.P(ta, y, 0.85), S.P(tb, y + fh, 0.85), S.P(tb, y + fh, 0.35), c);
      me.quad2(S.P(ta, y + 0.9, 0.85), S.P(tb, y + fh + 0.9, 0.85), S.P(tb, y + fh + 0.96, 0.85), S.P(ta, y + 0.96, 0.85), c);
    }
  }
  const yl = y0 + 0.3, tl = t0 + 0.35;
  for (const t of [tl, tl + 0.42]) fb(me, S, t, t + 0.04, SW + 2.9, yl, 0.9, 0.94, c);
  for (let y = SW + 3.0; y < yl; y += 0.3) fb(me, S, tl, tl + 0.46, y, y + 0.03, 0.9, 0.94, c);
}

function wasserturm(N, x, y, z, r) {
  const ma = N.hol('matt'), holz = farbe(r.w(['#6a4a30', '#5a4028', '#74563a'])), dk = farbe('#2a2622');
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) ma.box(x + dx * 1.05 - 0.08, y, z + dz * 1.05 - 0.08, x + dx * 1.05 + 0.08, y + 3, z + dz * 1.05 + 0.08, dk, { ohne: 'ou' });
  ma.box(x - 1.3, y + 1.4, z - 0.05, x + 1.3, y + 1.5, z + 0.05, dk);
  ma.box(x - 0.05, y + 1.4, z - 1.3, x + 0.05, y + 1.5, z + 1.3, dk);
  ma.box(x - 1.6, y + 3, z - 1.6, x + 1.6, y + 3.15, z + 1.6, dk);
  ma.zyl(x, y + 3.15, z, 1.55, 1.5, 3.1, 14, holz);
  for (const h of [0.5, 1.5, 2.5]) ma.zyl(x, y + 3.15 + h, z, 1.58, 1.57, 0.07, 14, dk, true);
  ma.zyl(x, y + 6.25, z, 1.7, 0.05, 1.2, 14, farbe('#4a4038'));
}

function dachzeug(N, q, y, r, e, einfach) {
  const me = N.hol('metall'), w = q.x1 - q.x0, d = q.z1 - q.z0;
  const frei = [];   // einfache Platzvergabe: Rasterplätze
  const nx = Math.max(1, Math.floor((w - 3) / 4.5)), nz = Math.max(1, Math.floor((d - 3) / 4.5));
  for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) frei.push([q.x0 + 1.5 + (a + 0.5) * (w - 3) / nx, q.z0 + 1.5 + (b + 0.5) * (d - 3) / nz]);
  const nimm = () => frei.length ? frei.splice(Math.floor(r() * frei.length), 1)[0] : null;
  let p;
  if (e.wasser && w > 6 && (p = nimm())) wasserturm(N, p[0], y, p[1], r);
  if (einfach) return;
  if ((p = nimm())) {   // Treppenhaus-Aufbau
    const zc = farbe(r.w(TON.ziegel));
    N.hol('ziegel').box(p[0] - 1.4, y, p[1] - 1.7, p[0] + 1.4, y + 2.8, p[1] + 1.7, zc, { uv: 1 / 2.6, ohne: 'u' });
    me.box(p[0] - 0.5, y, p[1] + 1.7, p[0] + 0.5, y + 2.1, p[1] + 1.74, farbe('#3a3c3e'));
  }
  const anz = Math.min(frei.length, r.i(1, 2 + Math.floor(w * d / 250)));
  for (let k = 0; k < anz; k++) {
    p = nimm();
    const art = r();
    if (art < 0.6) {
      const g = farbe(r.w(['#9a9c9e', '#84888c', '#b0b0ac']));
      me.box(p[0] - 1.1, y + 0.2, p[1] - 0.8, p[0] + 1.1, y + 1.5, p[1] + 0.8, g);
      me.zyl(p[0], y + 1.5, p[1], 0.55, 0.55, 0.12, 12, DUNKEL);
      for (const s of [-1, 1]) me.box(p[0] + s * 0.9 - 0.05, y, p[1] - 0.7, p[0] + s * 0.9 + 0.05, y + 0.2, p[1] + 0.7, DUNKEL);
    } else if (art < 0.85) {
      me.zyl(p[0], y, p[1], 0.22, 0.22, 1.1, 8, farbe('#8a8c8e'));
      me.zyl(p[0], y + 1.1, p[1], 0.4, 0.3, 0.3, 8, farbe('#6a6c6e'));
    } else {
      me.box(p[0] - 1, y, p[1] - 0.7, p[0] + 1, y + 0.35, p[1] + 0.7, farbe('#5a5c5e'));
      N.hol('scheibe').quad([p[0] - 0.9, y + 0.36, p[1] + 0.6], [p[0] + 0.9, y + 0.36, p[1] + 0.6], [p[0] + 0.9, y + 0.36, p[1] - 0.6], [p[0] - 0.9, y + 0.36, p[1] - 0.6], W, undefined, [0, 1, 0]);
    }
  }
  if (e.stock > 18 && (p = nimm())) {
    const h = r.b(8, 22);
    me.zyl(p[0], y, p[1], 0.12, 0.04, h, 6, farbe('#b8b8b8'));
    N.hol('leucht').box(p[0] - 0.15, y + h, p[1] - 0.15, p[0] + 0.15, y + h + 0.3, p[1] + 0.15, [3.2, 0.25, 0.15]);
  }
}

function schirme(N, S, y0, hMax, r) {
  const me = N.hol('metall'), sc = N.hol('schirm');
  let y = y0 + 1.5, w = Math.min(S.L - 5, 22), n = 0;
  while (n < 3 && w > 7 && y + w / 2 < y0 + hMax - 4) {
    const t0 = (S.L - w) / 2 + (n ? r.b(-2, 2) : 0), t1 = t0 + w, h = w / 2;
    fb(me, S, t0 - 0.35, t1 + 0.35, y - 0.35, y + h + 0.35, 0.02, 0.5, EISEN);
    fl(sc, S, t0, t1, y, y + h, 0.52, W, uvWerbung(r.i(0, 15)));
    y += h + 1.6; w *= r.b(0.62, 0.8); n++;
  }
}

// Baut ein Haus auf das Grundstück. stufe 0 = volles Detail, 1 = Rand, 2 = Kulisse.
export function baueHaus(N, lot, r, stufe, T) {
  const e = lot.entwurf || entwurf(lot, r);
  const st = T.stil[e.stil], fh = st.fh, bw = st.bw;
  const ton = farbe(r.w(TON[e.stil]));
  const fass = N.hol('stil_' + e.stil);
  const stein = N.hol('stein'), dach = N.hol('dach');
  const einfach = stufe > 0;

  if (stufe === 2) {
    const H = e.stock * fh;
    for (const s of 'nsow') {
      const S = seite(lot, s), nb = Math.max(1, Math.round(S.L / bw)), uo = r.i(0, 50), vo = r.i(0, 50);
      fl(fass, S, 0, S.L, 0, H, 0, ton, [uo, vo, uo + nb, vo + e.stock]);
    }
    dach.quad([lot.x0, H, lot.z1], [lot.x1, H, lot.z1], [lot.x1, H, lot.z0], [lot.x0, H, lot.z0], W, [0, 0, 4, 0, 4, 4, 0, 4], [0, 1, 0]);
    return H;
  }

  const y0 = SW + EG;
  // Stufen (Rücksprünge)
  const stufen = [];
  const sb = (q, d) => ({ x0: q.x0 + d, x1: q.x1 - d, z0: q.z0 + d, z1: q.z1 - d });
  if (e.rueck) {
    const teile = e.rueck === 1 ? [0.66, 0.34] : e.rueck === 2 ? [0.55, 0.28, 0.17] : [0.46, 0.26, 0.17, 0.11];
    let q = lot, y = y0;
    teile.forEach((a, k) => {
      const n = Math.max(1, Math.round(e.stock * a));
      if (k) q = sb(q, Math.min(r.b(2.4, 4), (Math.min(q.x1 - q.x0, q.z1 - q.z0) - 8) / 2));
      stufen.push({ q, y0: y, n });
      y += n * fh;
    });
  } else if (e.sockel) {
    stufen.push({ q: lot, y0, n: e.sockel });
    stufen.push({ q: sb(lot, r.b(2.5, 4.5)), y0: y0 + e.sockel * fh, n: e.stock - e.sockel });
  } else {
    stufen.push({ q: lot, y0, n: e.stock });
  }
  const top = stufen[stufen.length - 1];
  const H = top.y0 + top.n * fh;

  // Erdgeschoss
  let erste = true;
  for (const s of 'nsow') {
    const S = seite(lot, s);
    if (!lot.s[s]) {
      if (e.stil === 'ziegel') fl(N.hol('ziegel'), S, 0, S.L, 0, y0, 0, ton, [0, 0, S.L / 2.6, y0 / 3.2]);
      else fl(stein, S, 0, S.L, 0, y0, 0, mal(ton, 0.8), [0, 0, S.L / 2, y0 / 2]);
      continue;
    }
    const hoch = s === 'o' || s === 'w';
    if (e.eg === 'wohn') {
      const nb = Math.max(1, Math.round(S.L / bw)), uo = r.i(0, 50), vo = r.i(0, 50);
      fl(fass, S, 0, S.L, SW - 0.2, y0, 0, ton, [uo, vo, uo + nb, vo + 1]);
      if (!einfach) wohnEingang(N, S, r, nb, ton);
    } else if (e.eg === 'lobby') {
      if (S.L >= 24) {
        const lb = Math.min(14, S.L * 0.4), a = (S.L - lb) / 2;
        laeden(N, S, 0, a, r, einfach, hoch);
        lobby(N, S, a, a + lb, r, e.stil === 'glas' || e.stil === 'raster' ? farbe('#55585c') : ton, einfach);
        laeden(N, S, a + lb, S.L, r, einfach, hoch);
      } else if (erste) lobby(N, S, 0, S.L, r, e.stil === 'glas' || e.stil === 'raster' ? farbe('#55585c') : ton, einfach);
      else laeden(N, S, 0, S.L, r, einfach, hoch);
    } else {
      laeden(N, S, 0, S.L, r, einfach, hoch);
    }
    erste = false;
    // Gesims über dem Erdgeschoss
    if (e.stil !== 'glas' && e.stil !== 'raster') fb(stein, S, -0.05, S.L + 0.05, y0 - 0.12, y0 + 0.14, 0, 0.2, mal(ton, 0.85));
  }

  // Obergeschosse
  stufen.forEach((t, k) => {
    const yb = t.y0 + t.n * fh;
    for (const s of 'nsow') {
      const S = seite(t.q, s), nb = Math.max(1, Math.round(S.L / bw));
      const fenster = e.frei || lot.s[s] || k > 0;
      if (fenster) {
        const uo = r.i(0, 50), vo = r.i(0, 50);
        // Mit Fassaden-Bausatz: die flache Wand ist nur Ersatz (schwache Geräte), davor sitzen modellierte Felder.
        const feld = N.felder && !einfach;
        fl(feld ? N.hol('flach_' + e.stil) : fass, S, 0, S.L, t.y0, yb, 0, ton, [uo, vo, uo + nb, vo + t.n]);
        if (feld) N.felder.push({ stil: e.stil, S, y0: t.y0, n: t.n, nb, bw, fh, ton, uo, vo });
      } else {
        fl(N.hol('ziegel'), S, 0, S.L, t.y0, yb, 0, mal(ton, 0.9), [0, 0, S.L / 2.6, (yb - t.y0) / 3.2]);
      }
    }
    // Dachfläche und Brüstung
    const q = t.q, glasig = e.stil === 'glas' || e.stil === 'raster';
    dach.quad([q.x0, yb, q.z1], [q.x1, yb, q.z1], [q.x1, yb, q.z0], [q.x0, yb, q.z0], W, [q.x0 / 4, q.z1 / 4, q.x1 / 4, q.z1 / 4, q.x1 / 4, q.z0 / 4, q.x0 / 4, q.z0 / 4], [0, 1, 0]);
    const bc = glasig ? farbe('#3a3d42') : mal(ton, 0.8), bh = glasig ? 0.5 : 0.95, bd = 0.3;
    const br = glasig ? N.hol('metall') : stein;
    br.box(q.x0, yb, q.z0, q.x1, yb + bh, q.z0 + bd, bc, { ohne: 'u' });
    br.box(q.x0, yb, q.z1 - bd, q.x1, yb + bh, q.z1, bc, { ohne: 'u' });
    br.box(q.x0, yb, q.z0 + bd, q.x0 + bd, yb + bh, q.z1 - bd, bc, { ohne: 'u' });
    br.box(q.x1 - bd, yb, q.z0 + bd, q.x1, yb + bh, q.z1 - bd, bc, { ohne: 'u' });
    N.koll.push({ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1, y0: k ? t.y0 : 0, y1: yb });
    // Dunkler Kern hinter den Feldern: wirft den Schatten des Hauses und schließt Fugen.
    if (N.felder && !einfach) N.hol('kern').box(q.x0 + 0.46, t.y0, q.z0 + 0.46, q.x1 - 0.46, yb - 0.02, q.z1 - 0.46, [0.012, 0.012, 0.014], { ohne: 'u' });
  });

  // Kranzgesims bei Stein- und Backsteinbauten
  if (e.stil === 'ziegel' || e.stil === 'sandstein') {
    const gc = e.stil === 'ziegel' ? farbe(r.w(['#3a2a22', '#d8d0c0', '#4a4a48', '#6a4a3a'])) : mal(ton, 0.9);
    for (const s of 'nsow') {
      if (!lot.s[s] && stufen.length === 1) continue;
      const S = seite(top.q, s);
      fb(stein, S, -0.3, S.L + 0.3, H - 0.55, H + 0.2, 0, 0.42, gc);
      fb(stein, S, -0.15, S.L + 0.15, H - 0.95, H - 0.55, 0, 0.2, gc);
    }
  }

  // Feuertreppe an der ersten Straßenseite
  if (e.feuer && !einfach) {
    for (const s of 'nsow') {
      if (!lot.s[s]) continue;
      const S = seite(lot, s);
      if (S.L >= 7 && S.L < 30) { feuertreppe(N, S, y0, fh, e.stock, r); break; }
    }
  }

  // Dachaufbauten
  dachzeug(N, top.q, H, r, e, einfach);
  if (e.spitze) {
    const q = top.q, cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2, w = Math.min(q.x1 - q.x0, q.z1 - q.z0);
    const c = mal(ton, 0.95), le = N.hol('leucht');
    stein.box(cx - w * 0.32, H, cz - w * 0.32, cx + w * 0.32, H + 5, cz + w * 0.32, c, { ohne: 'u' });
    stein.box(cx - w * 0.2, H + 5, cz - w * 0.2, cx + w * 0.2, H + 9, cz + w * 0.2, c, { ohne: 'u' });
    N.hol('metall').zyl(cx, H + 9, cz, w * 0.12, 0.08, 22, 8, farbe('#c8c8c0'));
    le.box(cx - w * 0.325, H + 4.2, cz - w * 0.325, cx + w * 0.325, H + 4.7, cz + w * 0.325, [2.6, 1.9, 0.9]);
    le.box(cx - w * 0.205, H + 8.2, cz - w * 0.205, cx + w * 0.205, H + 8.7, cz + w * 0.205, [2.6, 1.9, 0.9]);
    le.box(cx - 0.2, H + 31, cz - 0.2, cx + 0.2, H + 31.5, cz + 0.2, [3.2, 0.25, 0.15]);
  } else if ((e.stil === 'glas' || e.stil === 'raster') && e.stock > 20) {
    // Technikgeschoss und Lichtband
    const q = top.q, le = N.hol('leucht'), d = 2.5;
    N.hol('metall').box(q.x0 + d, H, q.z0 + d, q.x1 - d, H + 4.5, q.z1 - d, farbe('#4a4e54'), { ohne: 'u' });
    if (r.p(0.6)) {
      const lc = r.w([[1.2, 1.7, 2.6], [2.4, 2.2, 1.8], [2.6, 0.8, 1.6], [0.8, 2.4, 2.0]]);
      le.box(q.x0 + d - 0.05, H + 3.9, q.z0 + d - 0.05, q.x1 - d + 0.05, H + 4.3, q.z1 - d + 0.05, lc);
    }
  }

  // Werbetafel auf dem Dach
  if (!einfach && !e.spitze && e.stock <= 12 && r.p(0.3)) {
    for (const s of 'ow') {
      if (!lot.s[s]) continue;
      const S = seite(top.q, s), m = S.L / 2, me = N.hol('metall');
      if (S.L < 12) break;
      for (const t of [m - 4, m, m + 4]) fb(me, S, t - 0.08, t + 0.08, H, H + 2, -0.7, -0.54, EISEN);
      fb(me, S, m - 5.1, m + 5.1, H + 1.9, H + 7.1, -0.75, -0.5, EISEN);
      fl(N.hol('werbung'), S, m - 5, m + 5, H + 2, H + 7, -0.49, W, uvWerbung(r.i(0, 15)));
      break;
    }
  }

  // Große Bildschirme am Platz
  if (lot.schirm) for (const s of lot.schirm) schirme(N, seite(lot, s), y0, Math.min(H - y0, 60), r);

  return H;
}

export function kulissenEntwurf(r, hochhaus) {
  const z = r();
  const stil = z < 0.3 ? 'glas' : z < 0.45 ? 'raster' : z < 0.65 ? 'beton' : z < 0.85 ? 'sandstein' : 'deko';
  const stock = hochhaus ? r.i(45, 85) : r() < 0.25 ? r.i(22, 44) : r.i(6, 20);
  return { stil, stock };
}
