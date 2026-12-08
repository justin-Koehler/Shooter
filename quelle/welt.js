// Setzt die ganze Stadt zusammen: Boden, Blöcke, Häuser, Möbel, Ampeln, Parkplätze, Spuren.
import * as THREE from 'three';
import { Netze, farbe, matrix } from './basis.js';
import { zufall } from './zufall.js';
import { P, PARK, avX, stZ, blockRect, bauRect, stufe, istPark, lose } from './plan.js';
import { baueHaus, kulissenEntwurf, seite } from './gebaeude.js';
import { gehwegPlatte, markierungen, moebel, ampelSetzen, baustelle, park } from './strasse.js';
import { uvStrasse } from './texturen.js';
import { artMaterial } from './material.js';

const SW = P.GH;

function netzMaterial(M, name) {
  if (name.startsWith('stil_')) return [M.stil[name.slice(5)], true, true];
  if (name.startsWith('amp_')) return [M.amp[name.slice(4)], false, false];
  const tab = {
    stein: [M.stein, true, true], dach: [M.dach, false, true], ziegel: [M.ziegel, true, true], metall: [M.metall, true, true], matt: [M.matt, true, true],
    gras: [M.gras, false, true], scheibe: [M.scheibe, false, false], innen: [M.innen, false, false], schild: [M.schild, false, false],
    strasse: [M.strasse, false, false], werbung: [M.werbung, false, false], schirm: [M.schirm, false, false], leucht: [M.leucht, false, false],
    wasser: [M.wasser, false, true], bord: [M.bord, false, true], gehweg: [M.gehweg, false, true], farbe: [M.farbe, false, true], abzieh: [M.abzieh, false, true],
  };
  return tab[name];
}

function alsGruppe(N, M, name) {
  const g = new THREE.Group();
  g.name = name;
  for (const n in N.n) {
    if (N.n[n].leer) continue;
    const [mat, wirft, faengt] = netzMaterial(M, n);
    const me = new THREE.Mesh(N.n[n].geo(), mat);
    me.castShadow = wirft; me.receiveShadow = faengt;
    if (n === 'scheibe') me.renderOrder = 2;
    g.add(me);
  }
  return g;
}

const AUTOFARBEN = ['#17181a', '#e9e9eb', '#8a8f96', '#a81a1a', '#1c3564', '#27452f', '#c9c3b2', '#57161e', '#3b3e43', '#d9d1c1', '#6a7078', '#243b55'];
const LIEFERFARBEN = ['#f0f0ee', '#e8c020', '#5a3a22', '#2a5a9a', '#f0f0ee'];

export function baueWelt(scene, T, M, V, opt) {
  const r = zufall(20261208);
  const koll = [], GN = new Netze(), FN = new Netze();
  const I = { lichtfleck: [] };
  for (const n in V) I[n] = [];
  const sperr = [], dampf = [], parken = [];
  const karte = { haeuser: [], park: bauRect(PARK.i, PARK.j) };
  const welt = new THREE.Group();
  scene.add(welt);

  // Boden
  const bg = new THREE.PlaneGeometry(4400, 4400).rotateX(-Math.PI / 2);
  const uv = bg.attributes.uv, pos = bg.attributes.position;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, pos.getX(k) / 6, -pos.getZ(k) / 6);
  const boden = new THREE.Mesh(bg, M.asphalt);
  boden.receiveShadow = true;
  welt.add(boden);

  const F = opt.fern;
  for (let i = -1 - F; i <= 4 + F; i++) for (let j = -1 - F; j <= 4 + F; j++) {
    const st = stufe(i, j);
    if (st === 2) {
      // Kulisse: wenige große Kästen je Block
      const b = blockRect(i, j), weit = Math.max(Math.abs(i - 1.5), Math.abs(j - 1.5));
      const teile = r.i(2, 3), w = (b.x1 - b.x0 - 4) / teile;
      for (let k = 0; k < teile; k++) {
        const reihen = r.p(0.5) ? 2 : 1, d = (b.z1 - b.z0 - 4) / reihen;
        for (let q = 0; q < reihen; q++) {
          const lot = { x0: b.x0 + 2 + k * w, x1: b.x0 + 2 + (k + 1) * w, z0: b.z0 + 2 + q * d, z1: b.z0 + 2 + (q + 1) * d, s: {}, entwurf: kulissenEntwurf(r, weit > 3 && r.p(0.1)) };
          baueHaus(FN, lot, r, 2, T);
        }
      }
      continue;
    }
    const N = new Netze();
    N.koll = koll;
    gehwegPlatte(GN, i, j, koll);
    if (istPark(i, j)) park(N, I, r, koll);
    else for (const lot of lose(i, j, r)) {
      if (lot.platz) lot.schirm = [i === 1 ? 'o' : 'w', j === 1 ? 's' : 'n'];
      const h = baueHaus(N, lot, r, st, T);
      karte.haeuser.push({ x0: lot.x0, z0: lot.z0, x1: lot.x1, z1: lot.z1, h });
    }
    moebel(N, I, i, j, r, st === 0, koll, sperr);
    const g = alsGruppe(N, M, `block_${i}_${j}`);
    welt.add(g);
  }

  // Kreuzungen: Ampeln und Straßenschilder
  const dx = P.AV_W / 2 + 0.9, dz = P.ST_W / 2 + 0.9;
  const sn = GN.hol('strasse');
  for (let k = 0; k <= 4; k++) for (let l = 0; l <= 4; l++) {
    const xc = avX(k), zc = stZ(l);
    ampelSetzen(I, GN, xc - dx, zc + dz, 0, 'ns', koll);
    ampelSetzen(I, GN, xc + dx, zc - dz, Math.PI, 'ns', koll);
    ampelSetzen(I, GN, xc + dx, zc + dz, Math.PI / 2, 'ow', koll);
    ampelSetzen(I, GN, xc - dx, zc - dz, -Math.PI / 2, 'ow', koll);
    // Schilder am Südwest-Mast: Avenue-Name längs der Avenue, Straßenname längs der Straße
    const px = xc - dx, pz = zc + dz, y = SW + 3.3;
    const blatt = (ax, az, bx, bz, yy, u) => {
      const t = [u[0], u[1], u[2], u[1], u[2], u[3], u[0], u[3]];
      sn.quad([ax, yy, az], [bx, yy, bz], [bx, yy + 0.24, bz], [ax, yy + 0.24, az], [1, 1, 1], t);
      sn.quad([bx, yy, bz], [ax, yy, az], [ax, yy + 0.24, az], [bx, yy + 0.24, bz], [1, 1, 1], t);
    };
    blatt(px + 0.12, pz - 0.6, px + 0.12, pz + 0.6, y, uvStrasse(k));
    blatt(px - 0.6, pz + 0.12, px + 0.6, pz + 0.12, y + 0.28, uvStrasse(5 + l));
  }

  // Baustellen mit Dampf (auf dem Parkstreifen)
  const baust = [[1, 1, 'n', 30], [2, 2, 's', 55], [0, 3, 'o', 30], [2, 0, 'w', 28]];
  for (const [i, j, s, t] of baust) {
    baustelle(I, seite(blockRect(i, j), s), t, dampf, koll);
    sperr.push({ i, j, s, t0: t - 7, t1: t + 7 });
  }

  markierungen(GN, r);

  // Parkende Autos am Bordstein
  const typen = ['limo', 'limo', 'limo', 'gelaende', 'gelaende', 'taxi', 'transporter', 'limo', 'polizei'];
  for (let i = -1; i <= 4; i++) for (let j = -1; j <= 4; j++) {
    const st = stufe(i, j), b = blockRect(i, j);
    for (const s of 'nsow') {
      const S = seite(b, s);
      for (let t = 12.5; t < S.L - 12; t += 6.5) {
        if (!r.p(st === 0 ? 0.62 : 0.4)) continue;
        if (sperr.some((q) => q.i === i && q.j === j && q.s === s && t > q.t0 - 3 && t < q.t1 + 3)) continue;
        const typ = r.w(typen), p = S.P(t + r.b(-0.4, 0.4), 0, 1.3 + r.b(-0.1, 0.15));
        const hx = -S.t[0], hz = -S.t[2];
        const f = typ === 'taxi' ? '#f2b70a' : typ === 'polizei' ? '#f4f4f4' : typ === 'transporter' ? r.w(LIEFERFARBEN) : r.w(AUTOFARBEN);
        parken.push({ typ, x: p[0], z: p[2], ry: Math.atan2(-hz, hx) + r.b(-0.03, 0.03), farbe: farbe(f), laengs: Math.abs(hx) > 0.5 });
      }
    }
  }

  // Fahrspuren
  const spuren = [], LZ = stZ(5) + 60, LX = avX(5) + 60, hS = P.ST_W / 2 + 5.3, hA = P.AV_W / 2 + 5.8;
  for (let k = 0; k <= 4; k++) for (const [off, dir] of [[-1.75, 1], [-5.25, 1], [1.75, -1], [5.25, -1]]) {
    spuren.push({ achse: 'z', fix: avX(k) + off, dir, a: -LZ, b: LZ, gruppe: 'ns', vmax: 11, halte: [0, 1, 2, 3, 4].map((l) => stZ(l) - dir * hS) });
  }
  for (let l = 0; l <= 4; l++) for (const [off, dir] of [[1.75, 1], [-1.75, -1]]) {
    spuren.push({ achse: 'x', fix: stZ(l) + off, dir, a: -LX, b: LX, gruppe: 'ow', vmax: 8.5, halte: [0, 1, 2, 3, 4].map((k) => avX(k) - dir * hA) });
  }

  // Netze, die für die ganze Stadt gelten
  welt.add(alsGruppe(GN, M, 'stadt'));
  const fern = alsGruppe(FN, M, 'kulisse');
  fern.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  welt.add(fern);

  // Vorlagen als Instanzen
  const dummy = new THREE.Color();
  for (const n in V) {
    const liste = I[n];
    if (!liste || !liste.length) continue;
    for (const teil of V[n]) {
      const mat = artMaterial(M, teil.art);
      const im = new THREE.InstancedMesh(teil.geo, mat, liste.length);
      const farbig = liste.some((e) => e.c) && (teil.art === 'lack' || teil.art === 'laub');
      liste.forEach((e, k) => {
        im.setMatrixAt(k, e.m);
        if (farbig) { const c = e.c || [1, 1, 1]; im.setColorAt(k, dummy.setRGB(c[0], c[1], c[2])); }
      });
      im.castShadow = !teil.art.startsWith('licht');
      im.receiveShadow = false;
      im.name = n;
      welt.add(im);
    }
  }

  // Lichtflecken unter den Laternen
  const lf = new Netze().hol('l');
  for (const e of I.lichtfleck) {
    const y = e.hoch || 0.2, h = e.s / 2;
    lf.quad([e.x - h, y, e.z + h], [e.x + h, y, e.z + h], [e.x + h, y, e.z - h], [e.x - h, y, e.z - h], [1, 1, 1], undefined, [0, 1, 0]);
  }
  const lichtflecken = new THREE.Mesh(lf.geo(), M.lichtfleck);
  lichtflecken.renderOrder = 1;
  welt.add(lichtflecken);

  return { welt, koll, spuren, parken, dampf, karte, AUTOFARBEN, LIEFERFARBEN, matrix };
}
