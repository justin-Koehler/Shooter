// Straßen, Gehwege, Markierungen, Straßenmöbel und der Park.
import * as THREE from 'three';
import { Netz, farbe, mal, matrix } from './basis.js';
import { P, PARK, avX, stZ, blockRect, bauRect } from './plan.js';
import { seite, fl, fb } from './gebaeude.js';
import { uvAbzieh, uvStrasse, uvWerbung } from './texturen.js';

const SW = P.GH;
const W = [1, 1, 1];
const EISEN = farbe('#17191a'), STAHL = farbe('#8e9296');

function rundRechteck(x0, z0, x1, z1, r) {
  const s = new THREE.Shape(), y0 = -z1, y1 = -z0, H = Math.PI / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -H, 0, false);
  s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, H, false);
  s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, H, 2 * H, false);
  s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, 2 * H, 3 * H, false);
  return s;
}

// Gehwegplatte eines Blocks: Bordstein außen, Pflaster innen.
export function gehwegPlatte(GN, i, j, koll) {
  const b = blockRect(i, j);
  let g = new THREE.ExtrudeGeometry(rundRechteck(b.x0, b.z0, b.x1, b.z1, 3), { depth: 0.15, bevelEnabled: false, curveSegments: 5 }).rotateX(-Math.PI / 2);
  const uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 2, uv.getY(k) / 2);
  GN.hol('bord').add(g); g.dispose();
  g = new THREE.ExtrudeGeometry(rundRechteck(b.x0 + 0.3, b.z0 + 0.3, b.x1 - 0.3, b.z1 - 0.3, 2.7), { depth: SW, bevelEnabled: false, curveSegments: 5 }).rotateX(-Math.PI / 2);
  const u2 = g.attributes.uv;
  for (let k = 0; k < u2.count; k++) u2.setXY(k, u2.getX(k) / 3, u2.getY(k) / 3);
  GN.hol('gehweg').add(g); g.dispose();
  if (koll) koll.push({ x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, y0: 0, y1: SW });
}

// Fahrbahnmarkierungen und Abziehbilder (Kanaldeckel, Flecken).
export function markierungen(GN, r) {
  const f = GN.hol('farbe'), Wc = farbe('#cfcfc6'), Gc = farbe('#c9a21c');
  const Y = 0.012;
  const strich = (x0, z0, x1, z1, c) => f.quad([x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], c, undefined, [0, 1, 0]);
  const ampel = (n) => n >= 0 && n <= 4;
  const dS = P.ST_W / 2 + 5, dA = P.AV_W / 2 + 5.5;
  for (let k = 0; k <= 4; k++) {
    const xc = avX(k);
    for (let l = -1; l <= 4; l++) {
      const zA = stZ(l) + dS, zB = stZ(l + 1) - dS;
      strich(xc - 0.24, zA, xc - 0.09, zB, Gc); strich(xc + 0.09, zA, xc + 0.24, zB, Gc);
      for (const s of [-1, 1]) {
        strich(xc + s * 7 - 0.05, zA, xc + s * 7 + 0.05, zB, Wc);
        for (let z = zA + 2; z < zB - 3; z += 9) strich(xc + s * 3.5 - 0.07, z, xc + s * 3.5 + 0.07, z + 3, Wc);
      }
      if (ampel(l + 1)) {
        strich(xc - 7, zB - 0.45, xc - 0.3, zB, Wc);
        for (let x = xc - 9.2; x < xc + 8.7; x += 1.2) strich(x, zB + 1, x + 0.55, zB + 4.2, Wc);
      }
      if (ampel(l)) {
        strich(xc + 0.3, zA, xc + 7, zA + 0.45, Wc);
        for (let x = xc - 9.2; x < xc + 8.7; x += 1.2) strich(x, zA - 4.2, x + 0.55, zA - 1, Wc);
      }
    }
  }
  for (let l = 0; l <= 4; l++) {
    const zc = stZ(l);
    for (let k = -1; k <= 4; k++) {
      const xA = avX(k) + dA, xB = avX(k + 1) - dA;
      strich(xA, zc - 0.24, xB, zc - 0.09, Gc); strich(xA, zc + 0.09, xB, zc + 0.24, Gc);
      for (const s of [-1, 1]) strich(xA, zc + s * 3.5 - 0.05, xB, zc + s * 3.5 + 0.05, Wc);
      if (ampel(k + 1)) {
        strich(xB - 0.45, zc + 0.3, xB, zc + 3.5, Wc);
        for (let z = zc - 5.8; z < zc + 5.3; z += 1.2) strich(xB + 1, z, xB + 4.6, z + 0.55, Wc);
      }
      if (ampel(k)) {
        strich(xA, zc - 3.5, xA + 0.45, zc - 0.3, Wc);
        for (let z = zc - 5.8; z < zc + 5.3; z += 1.2) strich(xA - 4.6, z, xA - 1, z + 0.55, Wc);
      }
    }
  }
  // Abziehbilder
  const ab = GN.hol('abzieh');
  const bild = (k, x, z, w, h, dreh) => {
    const u = uvAbzieh(k), c = Math.cos(dreh), s = Math.sin(dreh);
    const e = (a, b) => [x + a * c - b * s, 0.02, z + a * s + b * c];
    ab.quad(e(-w / 2, h / 2), e(w / 2, h / 2), e(w / 2, -h / 2), e(-w / 2, -h / 2), W, [u[0], u[1], u[2], u[1], u[2], u[3], u[0], u[3]], [0, 1, 0]);
  };
  const X0 = avX(-1), X1 = avX(5), Z0 = stZ(-1), Z1 = stZ(5);
  for (let k = 0; k <= 4; k++) {
    const xc = avX(k);
    for (let z = Z0 + 10; z < Z1; z += r.b(14, 40)) {
      const art = r();
      const x = xc + r.b(-8.5, 8.5);
      if (art < 0.3) bild(0, xc + r.w([-5.2, -1.8, 1.8, 5.2]), z, 0.95, 0.95, r() * 6);
      else if (art < 0.55) bild(2, xc + r.w([-8.2, 8.2]) + r.b(-0.4, 0.4), z, r.b(1.5, 3), r.b(1.5, 3), r() * 6);
      else if (art < 0.75) bild(3, x, z, r.b(1.5, 4), r.b(1.2, 3), 0);
      else if (art < 0.9) bild(4, x, z, r.b(2, 5), r.b(1, 2.5), r() * 6);
      else bild(7, x, z, r.b(3, 6), r.b(3, 6), r() * 6);
    }
  }
  for (let l = 0; l <= 4; l++) {
    const zc = stZ(l);
    for (let x = X0 + 10; x < X1; x += r.b(14, 40)) {
      const art = r();
      const z = zc + r.b(-5.2, 5.2);
      if (art < 0.3) bild(0, x, zc + r.w([-1.8, 1.8]), 0.95, 0.95, r() * 6);
      else if (art < 0.55) bild(2, x, zc + r.w([-4.8, 4.8]) + r.b(-0.4, 0.4), r.b(1.5, 3), r.b(1.5, 3), r() * 6);
      else if (art < 0.75) bild(3, x, z, r.b(1.5, 4), r.b(1.2, 3), 0);
      else if (art < 0.9) bild(4, x, z, r.b(2, 5), r.b(1, 2.5), r() * 6);
      else bild(7, x, z, r.b(3, 6), r.b(3, 6), r() * 6);
    }
  }
  // Gullys an den Ecken
  for (let k = 0; k <= 4; k++) for (let l = 0; l <= 4; l++) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bild(1, avX(k) + sx * (P.AV_W / 2 - 0.35), stZ(l) + sz * (P.ST_W / 2 + 4.5), 0.5, 0.9, 0);
  }
}

// Vorlagen für Dinge, die oft vorkommen. Jede Vorlage: { netz, mat } oder mehrere Teile.
export function vorlagen() {
  const V = {};
  const neu = (name, art, fn) => { const n = new Netz(); fn(n); (V[name] || (V[name] = [])).push({ geo: n.geo(), art }); };
  const gruen = farbe('#2c3a32'), grau = farbe('#6a6e70');

  neu('laterne', 'metall', (n) => {
    n.zyl(0, 0, 0, 0.16, 0.11, 0.7, 8, gruen);
    n.zyl(0, 0.7, 0, 0.085, 0.065, 7.9, 8, gruen);
    n.mit(new THREE.Matrix4().makeRotationZ(0.12).setPosition(0, 8.5, 0), () => n.box(-0.1, -0.05, -0.05, 2.5, 0.05, 0.05, gruen));
    n.box(2.1, 8.68, -0.17, 2.95, 8.84, 0.17, grau);
  });
  neu('laterne', 'lichtlampe', (n) => n.box(2.2, 8.64, -0.13, 2.9, 8.68, 0.13, W));

  neu('ampel', 'metall', (n) => {
    const gelb = farbe('#c99a08');
    n.zyl(0, 0, 0, 0.18, 0.13, 0.8, 8, STAHL);
    n.zyl(0, 0.8, 0, 0.1, 0.08, 5.9, 8, STAHL);
    n.rolle(3.2, 6.3, 0, 0.06, 6.6, 6, STAHL, 'x');
    n.box(5.82, 5.05, -0.02, 6.18, 6.2, 0.3, gelb);
    n.box(-0.18, 2.95, -0.42, 0.18, 4.1, -0.1, gelb);
    for (const y of [5.85, 5.55, 5.25]) n.box(5.86, y + 0.1, -0.2, 6.14, y + 0.13, -0.02, EISEN);
  });

  neu('hydrant', 'metall', (n) => {
    const c = farbe('#a8201a');
    n.zyl(0, 0, 0, 0.16, 0.16, 0.06, 10, c);
    n.zyl(0, 0.06, 0, 0.115, 0.105, 0.5, 10, c);
    n.zyl(0, 0.56, 0, 0.125, 0.04, 0.14, 10, farbe('#b8b8b0'));
    n.rolle(0, 0.4, 0, 0.055, 0.42, 8, c, 'x');
    n.rolle(0, 0.36, 0.1, 0.07, 0.14, 8, c, 'z');
  });

  neu('muelleimer', 'metall', (n) => {
    const c = farbe('#1f3a2a');
    n.zyl(0, 0, 0, 0.27, 0.33, 0.85, 12, c);
    n.zyl(0, 0.85, 0, 0.36, 0.36, 0.05, 12, farbe('#16281e'));
    n.zyl(0, 0.9, 0, 0.3, 0.3, 0.01, 12, farbe('#0a0a0a'));
  });

  neu('briefkasten', 'metall', (n) => {
    const c = farbe('#1a3a7a');
    n.box(-0.28, 0.12, -0.26, 0.28, 1.02, 0.26, c);
    n.rolle(0, 1.02, 0, 0.26, 0.56, 12, c, 'x');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) n.box(sx * 0.22 - 0.03, 0, sz * 0.2 - 0.03, sx * 0.22 + 0.03, 0.12, sz * 0.2 + 0.03, EISEN);
    n.box(-0.2, 0.95, 0.26, 0.2, 1.1, 0.28, farbe('#0e2450'));
  });

  neu('zeitung', 'metall', (n) => {
    n.box(-0.22, 0.12, -0.2, 0.22, 1.0, 0.2, W);
    n.box(-0.18, 0.5, 0.2, 0.18, 0.92, 0.21, farbe('#16181a'));
    n.box(-0.2, 0, -0.18, 0.2, 0.12, 0.18, EISEN);
  });

  neu('bank', 'matt', (n) => {
    const h = farbe('#5a4028');
    for (let k = 0; k < 3; k++) n.box(-0.9, 0.43, -0.06 + k * 0.15, 0.9, 0.47, 0.06 + k * 0.15, h);
    for (let k = 0; k < 2; k++) n.box(-0.9, 0.6 + k * 0.17, -0.2, 0.9, 0.72 + k * 0.17, -0.16, h);
    for (const s of [-0.75, 0.75]) {
      n.box(s - 0.03, 0, -0.2, s + 0.03, 0.9, -0.14, EISEN);
      n.box(s - 0.03, 0, 0.26, s + 0.03, 0.43, 0.32, EISEN);
      n.box(s - 0.03, 0.39, -0.2, s + 0.03, 0.43, 0.32, EISEN);
    }
  });

  neu('pfosten', 'metall', (n) => {
    n.zyl(0, 0, 0, 0.03, 0.03, 2.7, 6, STAHL);
    n.box(-0.23, 2.05, 0.03, 0.23, 2.65, 0.05, farbe('#e8e8e4'));
    n.box(-0.23, 2.45, 0.05, 0.23, 2.65, 0.055, farbe('#b01818'));
    n.box(-0.23, 2.05, -0.05, 0.23, 2.65, -0.03, farbe('#9a9a98'));
  });

  neu('poller', 'metall', (n) => { n.zyl(0, 0, 0, 0.1, 0.09, 0.9, 10, EISEN); n.zyl(0, 0.9, 0, 0.11, 0.05, 0.08, 10, EISEN); });

  neu('kegel', 'matt', (n) => {
    const o = farbe('#e8580c');
    n.box(-0.2, 0, -0.2, 0.2, 0.03, 0.2, o);
    n.zyl(0, 0.03, 0, 0.16, 0.035, 0.62, 10, o);
    n.zyl(0, 0.3, 0, 0.105, 0.08, 0.12, 10, farbe('#f0f0f0'), true);
  });

  neu('tonne', 'matt', (n) => {
    const o = farbe('#e8580c');
    n.zyl(0, 0, 0, 0.33, 0.33, 0.08, 12, EISEN);
    n.zyl(0, 0.08, 0, 0.27, 0.24, 0.95, 12, o);
    for (const y of [0.35, 0.7]) n.zyl(0, y, 0, 0.268, 0.258, 0.14, 12, farbe('#f0f0f0'), true);
  });

  neu('muellsack', 'metall', (n) => {
    const c = farbe('#0c0c0d'), w = farbe('#d8d8d4');
    n.kugel(0, 0.26, 0, 0.36, c, 1, 0.75, 1);
    n.kugel(0.5, 0.24, 0.15, 0.33, c, 1.1, 0.75, 0.9);
    n.kugel(0.2, 0.55, 0.05, 0.3, c, 1, 0.7, 1);
    n.kugel(-0.45, 0.22, -0.1, 0.3, w, 1, 0.75, 1.1);
    n.kugel(0.9, 0.2, -0.05, 0.27, c, 1, 0.75, 1);
  });

  neu('imbiss', 'metall', (n) => {
    const s = farbe('#b8bcc0');
    n.box(-1, 0.45, -0.5, 1, 1.15, 0.5, s);
    n.box(-1.05, 1.15, -0.55, 1.05, 1.2, 0.55, farbe('#8a8e92'));
    n.rolle(-0.6, 0.3, 0.52, 0.3, 0.08, 12, EISEN, 'z'); n.rolle(-0.6, 0.3, -0.52, 0.3, 0.08, 12, EISEN, 'z');
    n.box(0.7, 0, -0.04, 0.78, 0.45, 0.04, EISEN);
    n.zyl(0, 1.2, 0, 0.03, 0.03, 1.6, 6, STAHL);
    n.zyl(0, 2.55, 0, 1.5, 0.05, 0.55, 8, farbe('#c8a010'));
    n.zyl(0, 2.5, 0, 1.52, 1.5, 0.06, 8, farbe('#1a3a8a'), true);
    n.box(-0.9, 0.6, 0.5, 0.9, 1.05, 0.51, farbe('#b01818'));
  });

  neu('kuebel', 'matt', (n) => {
    n.box(-0.55, 0, -0.55, 0.55, 0.6, 0.55, farbe('#8a8884'), { ohne: 'u' });
    n.box(-0.47, 0.6, -0.47, 0.47, 0.62, 0.47, farbe('#2a2018'));
    n.kugel(0, 0.9, 0, 0.5, farbe('#2e5020'), 1, 0.8, 1);
    n.kugel(0.2, 1.05, 0.1, 0.32, farbe('#3a6226'));
    n.kugel(-0.22, 1.0, -0.12, 0.3, farbe('#284a1c'));
  });

  neu('parklaterne', 'metall', (n) => {
    n.zyl(0, 0, 0, 0.14, 0.1, 0.5, 8, EISEN);
    n.zyl(0, 0.5, 0, 0.06, 0.05, 3.0, 8, EISEN);
    n.zyl(0, 3.5, 0, 0.16, 0.1, 0.1, 8, EISEN);
    n.zyl(0, 4.05, 0, 0.2, 0.03, 0.12, 8, EISEN);
  });
  neu('parklaterne', 'lichtlampe', (n) => n.kugel(0, 3.82, 0, 0.26, W, 1, 1, 1, 1));

  neu('baum1', 'matt', (n) => {
    const rinde = farbe('#3a2e24');
    n.box(-0.75, -0.05, -0.75, 0.75, 0.012, 0.75, farbe('#1e1812'), { ohne: 'u' });
    n.zyl(0, 0, 0, 0.17, 0.11, 3.1, 7, rinde);
    n.mit(new THREE.Matrix4().makeRotationZ(0.5).setPosition(0, 2.9, 0), () => n.zyl(0, 0, 0, 0.09, 0.04, 1.9, 5, rinde));
    n.mit(new THREE.Matrix4().makeRotationZ(-0.55).setPosition(0, 2.8, 0), () => n.zyl(0, 0, 0, 0.09, 0.04, 2.0, 5, rinde));
    n.mit(new THREE.Matrix4().makeRotationX(0.5).setPosition(0, 3.0, 0), () => n.zyl(0, 0, 0, 0.08, 0.04, 1.8, 5, rinde));
    n.zyl(0, 3.0, 0, 0.1, 0.04, 2.2, 5, rinde);
  });
  // Krone: dunkler Kern (schließt Löcher) und Blattbüschel als Karten, deren Normalen von der Kronenmitte
  // wegzeigen – so wirkt die Krone weich beleuchtet statt kantig.
  const krone = (name, lappen, mitte, saat) => {
    let h = saat;
    const rnd = () => { h = (h * 16807) % 2147483647; return (h - 1) / 2147483646; };
    neu(name, 'laubkern', (n) => {
      const g = ['#3e6a28', '#35602a', '#466e2c'];
      lappen.forEach((k, i) => n.kugel(k[0], k[1], k[2], k[3] * 0.72, farbe(g[i % g.length]), 1, 0.85, 1, 1));
    });
    neu(name, 'blatt', (n) => {
      const toene = [[0.95, 1, 0.9], [1.05, 1.08, 0.95], [0.88, 0.95, 0.82], [1.12, 1.1, 0.9]];
      for (const k of lappen) {
        const anzahl = Math.round(10 + k[3] * 8);
        for (let a = 0; a < anzahl; a++) {
          // Punkt nahe der Lappenoberfläche
          const u = rnd() * 2 - 1, w = rnd() * 6.283, sq = Math.sqrt(1 - u * u), r = k[3] * (0.55 + rnd() * 0.45);
          const px = k[0] + sq * Math.cos(w) * r, py = k[1] + u * r * 0.85, pz = k[2] + sq * Math.sin(w) * r;
          // Normale: von der Kronenmitte weg (oben etwas betont)
          let nx = px - mitte[0], ny = (py - mitte[1]) * 1.2 + 0.25, nz = pz - mitte[2];
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          // Karte quer zur Blickrichtung nach außen, zufällig gedreht
          const gr = 0.75 + rnd() * 0.55 + k[3] * 0.18;
          let ax = -nz, ay = 0, az = nx; let al = Math.hypot(ax, az); if (al < 0.1) { ax = 1; az = 0; al = 1; } ax /= al; az /= al;
          let bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;
          const dr = rnd() * 6.283, cs = Math.cos(dr), sn = Math.sin(dr);
          const ux = (ax * cs + bx * sn) * gr, uy = (ay * cs + by * sn) * gr, uz = (az * cs + bz * sn) * gr;
          const vx = (bx * cs - ax * sn) * gr, vy = (by * cs - ay * sn) * gr, vz = (bz * cs - az * sn) * gr;
          const q = Math.floor(rnd() * 4), u0 = (q % 2) * 0.5, v0 = Math.floor(q / 2) * 0.5;
          const c = toene[Math.floor(rnd() * toene.length)];
          const ecken = [[-1, -1, u0, v0], [1, -1, u0 + 0.5, v0], [1, 1, u0 + 0.5, v0 + 0.5], [-1, 1, u0, v0 + 0.5]];
          const b0 = n.k;
          for (const [eu, ev, tu, tv] of ecken) {
            // Normale leicht zur Ecke kippen: wölbt die Karte im Licht
            const kx = nx + (ux * eu + vx * ev) * 0.25, ky = ny + (uy * eu + vy * ev) * 0.25, kz = nz + (uz * eu + vz * ev) * 0.25, kl = Math.hypot(kx, ky, kz);
            n.vert(px + ux * eu + vx * ev, py + uy * eu + vy * ev, pz + uz * eu + vz * ev, kx / kl, ky / kl, kz / kl, tu, tv, c);
          }
          n.i.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
        }
      }
    });
  };
  krone('baum1', [[0, 5.3, 0, 1.75], [1.2, 4.6, 0.3, 1.35], [-1.15, 4.5, -0.2, 1.4], [0.2, 4.5, 1.15, 1.3], [-0.1, 4.6, -1.2, 1.3], [0.6, 6.0, -0.5, 1.15], [-0.6, 6.1, 0.5, 1.1]], [0, 5.1, 0], 4711);
  // zweite Art: schlanker und höher
  V.baum2 = V.baum1.filter((t) => t.art === 'matt');
  krone('baum2', [[0, 5.0, 0, 1.3], [0.35, 6.2, 0.2, 1.25], [-0.3, 7.2, -0.1, 1.05], [0.9, 4.7, -0.5, 1.05], [-0.95, 4.9, 0.45, 1.05], [0.1, 8.0, 0.15, 0.75], [-0.6, 5.9, -0.8, 0.95], [0.7, 5.8, 0.85, 0.95]], [0, 6.1, 0], 9001);
  return V;
}

const ry = (S) => Math.atan2(-S.n[2], S.n[0]);   // lokale +x-Achse zeigt zur Straße

// Ampel an einer Kreuzungsecke, dazu die Lampen in die richtige Gruppe.
export function ampelSetzen(I, GN, x, z, dreh, gruppe, koll) {
  const m = matrix(x, SW, z, dreh);
  I.ampel.push({ m });
  const farben = { r: [5.85, 3.85], g: [5.55, 3.55], n: [5.25, 3.25] };   // rot, gelb, grün (n = "los")
  for (const f in farben) {
    const n = GN.hol('amp_' + gruppe + '_' + f);
    n.mit(m, () => {
      n.rolle(6, farben[f][0], -0.03, 0.1, 0.04, 10, W, 'z');
      n.rolle(0, farben[f][1], -0.43, 0.1, 0.04, 10, W, 'z');
    });
  }
  koll.push({ x0: x - 0.2, z0: z - 0.2, x1: x + 0.2, z1: z + 0.2, y0: 0, y1: 7 });
}

function bushalt(N, S, t, koll) {
  const me = N.hol('metall'), a0 = -2.2, a1 = -0.9;
  for (const tt of [t - 2, t + 2]) for (const a of [a0, a1]) fb(me, S, tt - 0.04, tt + 0.04, SW, SW + 2.5, a - 0.04, a + 0.04, EISEN);
  fb(me, S, t - 2.2, t + 2.2, SW + 2.5, SW + 2.58, a0 - 0.2, a1 + 0.3, EISEN);
  const sc = N.hol('scheibe');
  sc.quad2(S.P(t - 2, SW + 0.3, a0), S.P(t + 2, SW + 0.3, a0), S.P(t + 2, SW + 2.4, a0), S.P(t - 2, SW + 2.4, a0), W);
  // Werbetafel an der Stirnseite, von beiden Seiten
  const u = uvWerbung(Math.floor(Math.abs(t * 7.3)) % 16), uv = [u[0], u[1], u[2], u[1], u[2], u[3], u[0], u[3]];
  const sr = N.hol('schirm');
  sr.quad(S.P(t + 2.02, SW + 0.5, a0), S.P(t + 2.02, SW + 0.5, a1), S.P(t + 2.02, SW + 2.3, a1), S.P(t + 2.02, SW + 2.3, a0), W, uv);
  sr.quad(S.P(t + 1.98, SW + 0.5, a1), S.P(t + 1.98, SW + 0.5, a0), S.P(t + 1.98, SW + 2.3, a0), S.P(t + 1.98, SW + 2.3, a1), W, uv);
  fb(N.hol('matt'), S, t - 1.6, t + 1.2, SW + 0.42, SW + 0.48, a0 + 0.1, a0 + 0.5, farbe('#5a4028'));
  const A = S.P(t - 2.1, 0, a0 - 0.1), B = S.P(t + 2.1, 0, a0 + 0.1);
  koll.push({ x0: Math.min(A[0], B[0]), z0: Math.min(A[2], B[2]), x1: Math.max(A[0], B[0]), z1: Math.max(A[2], B[2]), y0: 0, y1: 2.7 });
}

function infosaeule(N, S, t, koll) {
  const me = N.hol('metall'), a = -1.1;
  fb(me, S, t - 0.45, t + 0.45, SW, SW + 2.9, a - 0.14, a + 0.14, farbe('#9a9ea2'));
  const u = uvWerbung(Math.floor(Math.abs(t * 3.1)) % 16), uv = [u[0], u[1], u[2], u[1], u[2], u[3], u[0], u[3]];
  const sr = N.hol('schirm');
  // Hochkant-Bildschirm: Ausschnitt aus der Werbung
  const uq = [u[0] + (u[2] - u[0]) * 0.3, u[1], u[0] + (u[2] - u[0]) * 0.7, u[1], u[0] + (u[2] - u[0]) * 0.7, u[3], u[0] + (u[2] - u[0]) * 0.3, u[3]];
  sr.quad(S.P(t - 0.38, SW + 1.0, a + 0.15), S.P(t + 0.38, SW + 1.0, a + 0.15), S.P(t + 0.38, SW + 2.7, a + 0.15), S.P(t - 0.38, SW + 2.7, a + 0.15), W, uq);
  sr.quad(S.P(t + 0.38, SW + 1.0, a - 0.15), S.P(t - 0.38, SW + 1.0, a - 0.15), S.P(t - 0.38, SW + 2.7, a - 0.15), S.P(t + 0.38, SW + 2.7, a - 0.15), W, uq);
  void uv;
  const A = S.P(t - 0.45, 0, a - 0.15), B = S.P(t + 0.45, 0, a + 0.15);
  koll.push({ x0: Math.min(A[0], B[0]), z0: Math.min(A[2], B[2]), x1: Math.max(A[0], B[0]), z1: Math.max(A[2], B[2]), y0: 0, y1: 3 });
}

// Baugerüst über dem Gehweg.
function geruest(N, S, t0, t1, gw) {
  const me = N.hol('metall'), ma = N.hol('matt');
  const gr = farbe('#1f4a34'), aI = -gw + 0.25, aA = -0.75;
  for (let t = t0; t <= t1 + 0.01; t += (t1 - t0) / Math.round((t1 - t0) / 2.6)) {
    for (const a of [aI, aA]) fb(me, S, t - 0.035, t + 0.035, SW, SW + 3, a - 0.035, a + 0.035, STAHL);
    fb(me, S, t - 0.03, t + 0.03, SW + 2.92, SW + 3, aI, aA, STAHL);
  }
  for (const a of [aI, aA]) fb(me, S, t0, t1, SW + 2.3, SW + 2.36, a - 0.03, a + 0.03, STAHL);
  fb(ma, S, t0 - 0.15, t1 + 0.15, SW + 3, SW + 3.08, aI - 0.2, aA + 0.2, farbe('#8a7a5a'));
  fb(ma, S, t0 - 0.15, t1 + 0.15, SW + 3.08, SW + 4.2, aA + 0.14, aA + 0.2, gr);
  fb(ma, S, t0 - 0.15, t0 - 0.09, SW + 3.08, SW + 4.2, aI - 0.2, aA + 0.2, gr);
  fb(ma, S, t1 + 0.09, t1 + 0.15, SW + 3.08, SW + 4.2, aI - 0.2, aA + 0.2, gr);
  fb(N.hol('leucht'), S, t0 + 0.5, t1 - 0.5, SW + 2.88, SW + 2.92, (aI + aA) / 2 - 0.04, (aI + aA) / 2 + 0.04, [1.5, 1.4, 1.2]);
}

// Alles, was auf dem Gehweg eines Blocks steht.
export function moebel(N, I, i, j, r, voll, koll, sperr) {
  const b = blockRect(i, j);
  const kol = (x, z, d, h) => koll.push({ x0: x - d, z0: z - d, x1: x + d, z1: z + d, y0: 0, y1: h });
  let geruestDa = !voll || r.p(0.45);
  for (const s of 'nsow') {
    const S = seite(b, s), L = S.L, d = ry(S);
    const anAv = s === 'o' || s === 'w', gw = anAv ? P.GW_AV : P.GW_ST;
    const setz = (name, t, a, dreh = d, extra = {}) => { const p = S.P(t, SW, a); I[name].push({ m: matrix(p[0], p[1], p[2], dreh, extra.s || 1), c: extra.c }); return p; };
    // Laternen
    const nl = Math.max(1, Math.round((L - 18) / 28)), lam = [];
    for (let k = 0; k <= nl; k++) {
      const t = 9 + k * (L - 18) / nl;
      lam.push(t);
      const p = setz('laterne', t, -0.7);
      const q = S.P(t, 0, 1.6);
      I.lichtfleck.push({ x: q[0], z: q[2], s: 11 });
      kol(p[0], p[2], 0.14, 8);
    }
    // Bäume
    for (let t = 14; t < L - 13; t += r.b(8.5, 12)) {
      if (lam.some((l) => Math.abs(l - t) < 3.2) || r.p(0.2)) continue;
      const sc = r.b(0.85, 1.3), p = S.P(t, SW, -1.15), m = matrix(p[0], p[1], p[2], r() * 6.28, sc);
      const hell = r.b(0.75, 1.1);
      I[r.p(0.5) ? 'baum1' : 'baum2'].push({ m, c: r.p(0.12) ? [hell * 1.25, hell * 0.95, hell * 0.45] : [hell, hell, hell] });
      kol(p[0], p[2], 0.2, 3);
    }
    if (!voll) continue;
    // Kleinkram
    const hy = r.b(16, L - 16); const hp = setz('hydrant', hy, -0.55); kol(hp[0], hp[2], 0.16, 0.7);
    sperr.push({ s, i, j, t0: hy - 3.5, t1: hy + 3.5 });
    for (const t of [5.2, L - 5.2]) { const p = setz('muelleimer', t, -0.75); kol(p[0], p[2], 0.3, 0.9); }
    for (let t = 20; t < L - 14; t += r.b(16, 26)) setz('pfosten', t, -0.4, d - Math.PI / 2);
    if (r.p(0.45)) { const p = setz('briefkasten', 7.2, -0.8, d + Math.PI); kol(p[0], p[2], 0.3, 1.3); }
    if (r.p(0.5)) {
      const t0 = L - 8.5 - r.b(0, 2), anz = r.i(2, 4);
      for (let k = 0; k < anz; k++) { const p = setz('zeitung', t0 - k * 0.52, -0.7, d + Math.PI, { c: farbe(r.w(['#b01818', '#d8a010', '#1a4a9a', '#e8e8e0', '#1a7a3a'])) }); kol(p[0], p[2], 0.22, 1); }
    }
    if (r.p(0.55)) setz('muellsack', r.b(12, L - 12), -0.55, r() * 6.28, { s: r.b(0.85, 1.15) });
    if (r.p(0.3)) setz('muellsack', r.b(12, L - 12), -0.5, r() * 6.28);
    if (anAv) {
      if (r.p(0.5)) { const t = r.b(18, L - 18); bushalt(N, S, t, koll); }
      if (r.p(0.5)) infosaeule(N, S, r.b(12, L - 12), koll);
      if (r.p(0.45)) { const p = setz('bank', r.b(12, L - 12), -gw + 0.55); kol(p[0], p[2], 0.5, 0.9); }
      if (r.p(0.3)) { const t0 = r.b(14, L - 20); for (let k = 0; k < 3; k++) { const p = setz('kuebel', t0 + k * 2.6, -1.3); kol(p[0], p[2], 0.55, 1.1); } }
      if (r.p(0.25)) { const p = setz('imbiss', 9.5, -1.6, d + Math.PI / 2); kol(p[0], p[2], 0.8, 1.2); }
    }
    if (!geruestDa && L > 40 && r.p(0.5)) {
      const t0 = r.b(12, L - 34), t1 = t0 + r.b(12, 20);
      geruest(N, S, t0, t1, gw);
      geruestDa = true;
    }
  }
}

// Baustelle auf dem Parkstreifen: Tonnen, Kegel und eine Dampfsäule.
export function baustelle(I, S, t, dampf, koll) {
  const d = ry(S);
  for (let k = 0; k < 4; k++) {
    const p = S.P(t - 3 + k * 2, 0, 2.4);
    I.tonne.push({ m: matrix(p[0], 0, p[2], d) });
    koll.push({ x0: p[0] - 0.28, z0: p[2] - 0.28, x1: p[0] + 0.28, z1: p[2] + 0.28, y0: 0, y1: 1 });
  }
  for (const tt of [t - 4.2, t + 4.2]) for (const a of [0.6, 1.5]) { const p = S.P(tt, 0, a); I.kegel.push({ m: matrix(p[0], 0, p[2], d) }); }
  const q = S.P(t, 0, 1.2);
  dampf.push({ x: q[0], z: q[2] });
}

// Der Park: Rasen, Wege, Bäume, Brunnen, Bänke, Zaun.
export function park(N, I, r, koll) {
  const b = bauRect(PARK.i, PARK.j);
  const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, y = SW;
  const st = N.hol('stein'), gr = N.hol('gras'), me = N.hol('metall');
  const weg = 2.2, rand = farbe('#8a8478');
  const rasen = (x0, z0, x1, z1) => {
    gr.box(x0, y, z0, x1, y + 0.1, z1, W, { uv: 1 / 4, ohne: 'u' });
    st.box(x0 - 0.15, y, z0 - 0.15, x1 + 0.15, y + 0.14, z0, rand); st.box(x0 - 0.15, y, z1, x1 + 0.15, y + 0.14, z1 + 0.15, rand);
    st.box(x0 - 0.15, y, z0, x0, y + 0.14, z1, rand); st.box(x1, y, z0, x1 + 0.15, y + 0.14, z1, rand);
    koll.push({ x0: x0 - 0.15, z0: z0 - 0.15, x1: x1 + 0.15, z1: z1 + 0.15, y0: 0, y1: y + 0.1 });
    return { x0, z0, x1, z1 };
  };
  const R = 9.5;
  const felder = [
    rasen(b.x0 + 1.5, b.z0 + 1.5, cx - R - 1, cz - weg), rasen(cx + R + 1, b.z0 + 1.5, b.x1 - 1.5, cz - weg),
    rasen(b.x0 + 1.5, cz + weg, cx - R - 1, b.z1 - 1.5), rasen(cx + R + 1, cz + weg, b.x1 - 1.5, b.z1 - 1.5),
    rasen(cx - R + 2.5, b.z0 + 1.5, cx + R - 2.5, cz - R - 1.5), rasen(cx - R + 2.5, cz + R + 1.5, cx + R - 2.5, b.z1 - 1.5),
  ];
  // Bäume und Büsche auf dem Rasen
  for (const f of felder) {
    const anz = Math.round((f.x1 - f.x0) * (f.z1 - f.z0) / 55);
    for (let k = 0; k < anz; k++) {
      const x = r.b(f.x0 + 1.5, f.x1 - 1.5), z = r.b(f.z0 + 1.5, f.z1 - 1.5), sc = r.b(1.0, 1.7);
      const m = matrix(x, y + 0.1, z, r() * 6.28, sc), h = r.b(0.7, 1.1);
      I[r.p(0.5) ? 'baum1' : 'baum2'].push({ m, c: r.p(0.15) ? [h * 1.3, h * 0.9, h * 0.4] : [h, h, h] });
      koll.push({ x0: x - 0.22, z0: z - 0.22, x1: x + 0.22, z1: z + 0.22, y0: 0, y1: 3 });
    }
  }
  // Brunnen
  st.zyl(cx, y, cz, 4.2, 4.2, 0.65, 20, farbe('#a8a298'));
  st.zyl(cx, y + 0.65, cz, 3.9, 3.9, 0.02, 20, farbe('#3a4a50'));
  N.hol('wasser').zyl(cx, y + 0.55, cz, 3.85, 3.85, 0.02, 20, W);
  st.zyl(cx, y, cz, 0.5, 0.35, 2.0, 10, farbe('#b0aa9e'));
  st.zyl(cx, y + 2.0, cz, 0.4, 1.5, 0.35, 14, farbe('#b0aa9e'));
  st.zyl(cx, y + 2.35, cz, 0.25, 0.15, 0.7, 8, farbe('#b0aa9e'));
  koll.push({ x0: cx - 3.6, z0: cz - 3.6, x1: cx + 3.6, z1: cz + 3.6, y0: 0, y1: y + 0.65 });
  // Bänke und Laternen rund um den Brunnen und an den Wegen
  for (let k = 0; k < 8; k++) {
    const w = k / 8 * 6.283 + 0.39, x = cx + Math.cos(w) * (R - 1.2), z = cz + Math.sin(w) * (R - 1.2);
    I.bank.push({ m: matrix(x, y, z, -w - Math.PI / 2) });
    koll.push({ x0: x - 0.6, z0: z - 0.6, x1: x + 0.6, z1: z + 0.6, y0: 0, y1: 1 });
  }
  const lampe = (x, z) => { const m = matrix(x, y, z, 0); I.parklaterne.push({ m }); I.lichtfleck.push({ x, z, s: 7, hoch: y + 0.12 }); koll.push({ x0: x - 0.12, z0: z - 0.12, x1: x + 0.12, z1: z + 0.12, y0: 0, y1: 4 }); };
  for (let k = 0; k < 4; k++) { const w = k / 4 * 6.283 + 0.785; lampe(cx + Math.cos(w) * (R + 0.2), cz + Math.sin(w) * (R + 0.2)); }
  for (const x of [b.x0 + 12, b.x0 + 26, b.x1 - 26, b.x1 - 12]) { lampe(x, cz - weg + 0.4); I.bank.push({ m: matrix(x + 3, y, cz + weg - 0.5, Math.PI) }); }
  // Zaun außen herum, mit Eingängen an den Wegen
  const zaun = (x0, z0, x1, z1) => {
    const lang = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(lang / 2.4)), dx = (x1 - x0) / n, dz = (z1 - z0) / n;
    for (let k = 0; k <= n; k++) me.box(x0 + dx * k - 0.04, y, z0 + dz * k - 0.04, x0 + dx * k + 0.04, y + 1.15, z0 + dz * k + 0.04, EISEN, { ohne: 'u' });
    for (const h of [0.25, 1.0]) me.box(Math.min(x0, x1) - 0.02, y + h, Math.min(z0, z1) - 0.02, Math.max(x0, x1) + 0.02, y + h + 0.05, Math.max(z0, z1) + 0.02, EISEN);
    for (let k = 0; k < n * 6; k++) { const f = (k + 0.5) / (n * 6); me.box(x0 + (x1 - x0) * f - 0.012, y + 0.25, z0 + (z1 - z0) * f - 0.012, x0 + (x1 - x0) * f + 0.012, y + 1.0, z0 + (z1 - z0) * f + 0.012, EISEN, { ohne: 'ou' }); }
    koll.push({ x0: Math.min(x0, x1) - 0.06, z0: Math.min(z0, z1) - 0.06, x1: Math.max(x0, x1) + 0.06, z1: Math.max(z0, z1) + 0.06, y0: 0, y1: 1.3 });
  };
  const tor = 2.4;
  zaun(b.x0, b.z0, cx - tor, b.z0); zaun(cx + tor, b.z0, b.x1, b.z0);
  zaun(b.x0, b.z1, cx - tor, b.z1); zaun(cx + tor, b.z1, b.x1, b.z1);
  zaun(b.x0, b.z0, b.x0, cz - tor); zaun(b.x0, cz + tor, b.x0, b.z1);
  zaun(b.x1, b.z0, b.x1, cz - tor); zaun(b.x1, cz + tor, b.x1, b.z1);
}
