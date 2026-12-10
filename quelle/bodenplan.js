// The ground of Lighthaven (player's choice, 9 December: blue-grey asphalt, fat kerb stones, big paving slabs,
// a concrete forecourt before Station 9): where everything lies. Pure geometry, no graphics
// (bodenbild.js draws it, tests/boden.test.mjs checks it).
// Sidewalks follow their street (the slabs run along the kerb), so where two sidewalks meet, one is cut away:
// nothing lies twice in the same plane, nothing flickers.
import { abstandZuLinie } from './lichthafen.js';

export const GEHWEG = 4.5;      // width of the sidewalk beside every carriageway
export const STEIN = 0.34;      // depth of a kerb stone (werkzeuge/blender/boden.py)

// forecourts of modelled buildings in the frame of the lot (front = +z): concrete from the front wall to the kerb,
// the kerb before it is dropped. tore = centres of the gates (tyre tracks).
export const VORPLATZ = { wache9: { x0: -6.4, x1: 8.6, z0: 5.5, tore: [-3.7, 1.0, 5.7] } };

function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---- convex polygons as [[x, z], ...] --------------------------------------------------------------
const kreuz = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
export function inhalt(poly) {
  let f = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; f += p[0] * q[1] - q[0] * p[1]; }
  return f / 2;
}
const geordnet = (poly) => (inhalt(poly) < 0 ? poly.slice().reverse() : poly);
// the part of poly on one side of the line a→b (innen: left of it, as the inside of a polygon ordered by inhalt > 0)
function halb(poly, a, b, innen) {
  const out = [], v = innen ? 1 : -1;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], dp = kreuz(a, b, p) * v, dq = kreuz(a, b, q) * v;
    if (dp >= 0) out.push(p);
    if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
const KLEIN = 1e-4;
// poly minus the convex polygon C: a few convex pieces
export function ohne(poly, C) {
  C = geordnet(C);
  let rest = poly; const out = [];
  for (let i = 0; i < C.length; i++) {
    const a = C[i], b = C[(i + 1) % C.length];
    const aussen = halb(rest, a, b, false);
    rest = halb(rest, a, b, true);
    if (rest.length < 3 || Math.abs(inhalt(rest)) < KLEIN) return [poly];   // they do not touch
    if (aussen.length >= 3 && Math.abs(inhalt(aussen)) > KLEIN) out.push(aussen);
  }
  return out;
}
export function imVieleck(poly, x, z) {
  const s = Math.sign(inhalt(poly)) || 1;
  for (let i = 0; i < poly.length; i++) if (kreuz(poly[i], poly[(i + 1) % poly.length], [x, z]) * s < -1e-9) return false;
  return true;
}
const kasten = (poly) => { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x0, x1, z0, z1 }; };
const beruehrt = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;

// ---- a street as a mitred band ---------------------------------------------------------------------
// per point: position (ends pushed out), mitre vector m (offset k lies at P + m·k); per segment: tangent, normal, start length
export function rahmen(s) {
  const Q = s.punkte, n = Q.length, seg = [];
  let u = 0;
  for (let i = 0; i + 1 < n; i++) {
    const l = Math.hypot(Q[i + 1].x - Q[i].x, Q[i + 1].z - Q[i].z) || 1, tx = (Q[i + 1].x - Q[i].x) / l, tz = (Q[i + 1].z - Q[i].z) / l;
    seg.push({ A: [Q[i].x, Q[i].z], tx, tz, nx: -tz, nz: tx, l, u });
    u += l;
  }
  const P = [], m = [], ENDE = s.breite * 0.25;   // the asphalt runs this much past the last point (lichtbild.js, band)
  for (let i = 0; i < n; i++) {
    const a = seg[Math.max(0, i - 1)], b = seg[Math.min(n - 2, i)];
    let bx = a.nx + b.nx, bz = a.nz + b.nz; const bl = Math.hypot(bx, bz) || 1; bx /= bl; bz /= bl;
    const c = Math.max(0.5, bx * b.nx + bz * b.nz);
    m.push([bx / c, bz / c]);
    P.push(i === 0 ? [Q[0].x - b.tx * ENDE, Q[0].z - b.tz * ENDE] : i === n - 1 ? [Q[i].x + a.tx * ENDE, Q[i].z + a.tz * ENDE] : [Q[i].x, Q[i].z]);
  }
  return { s, seg, P, m, w: s.breite / 2 };
}
// the piece of segment i between the offsets k0 and k1 (signed, across the street)
export function bandViereck(R, i, k0, k1) {
  const a = R.P[i], b = R.P[i + 1], ma = R.m[i], mb = R.m[i + 1];
  return geordnet([[a[0] + ma[0] * k0, a[1] + ma[1] * k0], [b[0] + mb[0] * k0, b[1] + mb[1] * k0], [b[0] + mb[0] * k1, b[1] + mb[1] * k1], [a[0] + ma[0] * k1, a[1] + ma[1] * k1]]);
}

// the asphalt itself: one mitred piece per segment (lichtbild.js draws exactly these, so sidewalk and asphalt fit)
export const fahrbahnen = (teile) => teile.filter((t) => t.art === 'strasse').map(rahmen).flatMap((r) => r.seg.map((_, i) => bandViereck(r, i, -r.w, r.w)));

// ---- forecourts ------------------------------------------------------------------------------------
export function vorplaetze(teile) {
  const strassen = teile.filter((t) => t.art === 'strasse');
  const rand = (x, z) => Math.min(...strassen.map((s) => abstandZuLinie({ x, z }, s.punkte) - s.breite / 2));
  const out = [];
  for (const h of teile) {
    const v = h.art === 'haus' && VORPLATZ[h.ort]; if (!v) continue;
    const c = Math.cos(h.dreh || 0), s = Math.sin(h.dreh || 0), welt = (lx, lz) => [h.cx + lx * c - lz * s, h.cz + lx * s + lz * c];
    // walk out from the front wall until the carriageway begins
    const bisKante = (lx) => {
      let a = v.z0, b = v.z0;
      while (b < v.z0 + 30 && rand(...welt(lx, b)) > 0) { a = b; b += 0.5; }
      if (b >= v.z0 + 30) return null;
      for (let k = 0; k < 20; k++) { const mitte = (a + b) / 2; if (rand(...welt(lx, mitte)) > 0) a = mitte; else b = mitte; }
      return a;
    };
    const k0 = bisKante(v.x0), k1 = bisKante(v.x1); if (k0 === null || k1 === null) continue;
    out.push({ ort: h.ort, h, c, s, ...v, k0, k1, ecken: geordnet([welt(v.x0, v.z0), welt(v.x1, v.z0), welt(v.x1, k1 - STEIN), welt(v.x0, k0 - STEIN)]) });
  }
  return out;
}
const lokal = (V, x, z) => { const rx = x - V.h.cx, rz = z - V.h.cz; return [rx * V.c + rz * V.s, -rx * V.s + rz * V.c]; };
const vorTor = (V, x, z) => { const [lx, lz] = lokal(V, x, z); return lx > V.x0 - 0.05 && lx < V.x1 + 0.05 && lz > V.z0 && lz < Math.max(V.k0, V.k1) + 1.5; };

// ---- sidewalks: convex pieces with street coordinates (u along, d from the kerb) ----------------------
export function gehwege(teile) {
  const R = teile.filter((t) => t.art === 'strasse').map(rahmen), V = vorplaetze(teile);
  // what cuts: every carriageway; the whole band of a street that comes earlier in the list
  const schnitt = R.map((r) => r.seg.map((_, i) => { const eng = bandViereck(r, i, -r.w, r.w), weit = bandViereck(r, i, -r.w - GEHWEG, r.w + GEHWEG); return { eng, weit, kEng: kasten(eng), kWeit: kasten(weit) }; }));
  const out = [];
  R.forEach((r, j) => {
    r.seg.forEach((sg, i) => {
      for (const seite of [1, -1]) {
        let stuecke = [bandViereck(r, i, seite * r.w, seite * (r.w + GEHWEG))];
        const k = kasten(stuecke[0]);
        R.forEach((q, n) => {
          if (n === j) return;
          for (const c of schnitt[n]) { if (!beruehrt(k, n < j ? c.kWeit : c.kEng)) continue; const C = n < j ? c.weit : c.eng; stuecke = stuecke.flatMap((p) => ohne(p, C)); }
        });
        for (const v of V) if (beruehrt(k, kasten(v.ecken))) stuecke = stuecke.flatMap((p) => ohne(p, v.ecken));
        for (const p of stuecke) {
          out.push({ strasse: j, ecken: geordnet(p).map(([x, z]) => { const rx = x - sg.A[0], rz = z - sg.A[1]; return [x, z, sg.u + rx * sg.tx + rz * sg.tz, Math.abs(rx * sg.nx + rz * sg.nz) - r.w]; }) });
        }
      }
    });
  });
  return out;
}

// ---- kerb stones, drains ---------------------------------------------------------------------------
// steine: one per metre, the street side looks at the carriageway (gier as three.js: local +z → (sin, cos));
// laeufe: the same kerb as long straight runs (drawn far away, where single stones would be too many)
export function bordsteine(teile, saat = 411) {
  const r = lcg(saat), strassen = teile.filter((t) => t.art === 'strasse'), R = strassen.map(rahmen), V = vorplaetze(teile);
  const platz = teile.find((t) => t.art === 'platz');
  const F = fahrbahnen(teile);
  const weg = (x, z, s, hx, hz) => strassen.some((q) => q !== s && abstandZuLinie({ x, z }, q.punkte) < q.breite / 2 + 0.4) || (platz && Math.hypot(x - platz.x, z - platz.z) < platz.r)
    || F.some((f) => imVieleck(f, hx, hz));   // its back would lie on asphalt (where streets meet at a slant)
  const steine = [], laeufe = [], gullys = [];
  for (const rr of R) {
    rr.seg.forEach((sg, i) => {
      for (const seite of [1, -1]) {
        const k = seite * rr.w, a = [rr.P[i][0] + rr.m[i][0] * k, rr.P[i][1] + rr.m[i][1] * k], b = [rr.P[i + 1][0] + rr.m[i + 1][0] * k, rr.P[i + 1][1] + rr.m[i + 1][1] * k];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l)), sx = l / n, gier = Math.atan2(-seite * sg.nx, -seite * sg.nz);
        let lauf = null, bisGully = 12 + r() * 30;
        const schluss = () => { if (lauf) { laeufe.push(lauf); lauf = null; } };
        for (let q = 0; q < n; q++) {
          const t0 = q / n, t1 = (q + 1) / n, tm = (t0 + t1) / 2, x = a[0] + (b[0] - a[0]) * tm, z = a[1] + (b[1] - a[1]) * tm;
          const v = r(), v2 = r();
          if (weg(x, z, rr.s, x + seite * sg.nx * 0.25, z + seite * sg.nz * 0.25)) { schluss(); continue; }
          const tief = V.some((vp) => vorTor(vp, x, z));
          steine.push({ art: tief ? 'bord_tief' : 'bord_' + 'abc'[Math.floor(v * 3)], x, z, gier, sx });
          if (tief) { schluss(); continue; }
          const p0 = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], p1 = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
          if (lauf) lauf.b = p1; else lauf = { a: p0, b: p1, nx: seite * sg.nx, nz: seite * sg.nz };
          bisGully -= sx;
          if (bisGully <= 0) {
            const gx = x - seite * sg.nx * 0.27, gz = z - seite * sg.nz * 0.27;
            if (abstandZuLinie({ x: gx, z: gz }, rr.s.punkte) < rr.s.breite / 2 - 0.05) { bisGully = 34 + v2 * 14; gullys.push({ art: 'gully', x: gx, z: gz, gier }); }   // not past the outer corner of a bend
          }
        }
        schluss();
      }
    });
  }
  return { steine, laeufe, gullys };
}
