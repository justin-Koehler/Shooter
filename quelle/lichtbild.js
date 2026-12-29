// Lichthafen greybox picture (Phase 2): draws baueGraubox().teile as a few merged meshes with vertex colours.
// Returns an object shaped like baueWelt()'s, so main.js can use either city.
import { laternen } from './leitweg.js';
import { Haeuserbild, waehleTyp, zellKey, fernFarbe } from './haeuserbild.js';
import { laeden } from './laeden.js';
import { Dingbild, dingeFuer } from './dingebild.js';
import * as THREE from 'three';
import { baueGraubox } from './lichtgrau.js';
import { LICHTHAFEN as L } from './lichthafen.js';
import { G as GM } from './material.js';
import { plakate } from './plakate.js';
import { uvWerbung } from './texturen.js';
import { wasserStoff } from './wasserbild.js';
import { Strassenleben } from './strassenbild.js';
import { bodenStoffe, baueBoden, lichtkarte, PLATZ } from './bodenbild.js';
import { fahrbahnen } from './bodenplan.js';
import { Tauben } from './tauben.js';
import { stelleBau, BAUTEN } from './hausstoff.js';
import { Hafenbild } from './hafenbild.js';

// Lit windows on the greybox facades: a window grid in world space (3 m × 3.4 m), each window on or off by a hash,
// brightness and share follow the time of day (uFenster, uAnteil: festival night bright, power cut dark).
function fensterStoff(basis) {
  const m = basis.clone();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAnteil = GM.uAnteil; sh.uniforms.uFenster = GM.uFenster;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\nvWN = normalize( mat3( modelMatrix ) * objectNormal );');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uAnteil; uniform float uFenster; varying vec3 vWP; varying vec3 vWN;
        float hf( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix( vec3( 0.72, 0.74, 0.86 ), vec3( 1.06, 1.03, 0.98 ), smoothstep( 0.0, 20.0, vWP.y ) ) * mix( 0.62, 1.0, smoothstep( 0.0, 1.8, vWP.y ) );`)   // same painted gradient as the house models
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if ( abs( vWN.y ) < 0.4 && uFenster > 0.0 ) {
          float u = abs( vWN.x ) > abs( vWN.z ) ? vWP.z : vWP.x;
          vec2 c = vec2( u / 3.0, ( vWP.y - 1.2 ) / 3.4 ), id = floor( c ), f = fract( c );
          float glas = step( 0.2, f.x ) * step( f.x, 0.8 ) * step( 0.22, f.y ) * step( f.y, 0.78 ) * step( 0.0, id.y );
          vec2 k = id + vec2( floor( dot( vWN.xz, vec2( 3.0, 7.0 ) ) + 0.5 ) * 131.0, 0.0 );
          float an = step( 1.0 - uAnteil, hf( k ) ), hell = 0.35 + 0.65 * hf( k + 17.1 );
          vec3 ton = mix( vec3( 1.0, 0.72, 0.4 ), vec3( 0.75, 0.88, 1.0 ), step( 0.72, hf( k + 5.7 ) ) );
          totalEmissiveRadiance += ton * glas * an * hell * uFenster * 0.5;
        }`);
  };
  m.customProgramCacheKey = () => 'graufenster';
  return m;
}

const AUTOFARBEN = ['#17181a', '#e9e9eb', '#8a8f96', '#a81a1a', '#1c3564'];
const LIEFERFARBEN = ['#f0f0ee', '#e8c020'];

const FARBE = {
  boden: '#a39d90', strasse: '#4b4c50', platz: '#a49c8c', park: '#4f7a45', see: '#3a7f98', meer: '#22708e', fluss: '#327a92',
  bruecke: '#7a7670', steg: '#6b5440', denkmal: '#d8c690', bildschirm: '#5fb4d2', leuchtturm: '#f0ece0', viadukt: '#8a8478',
  stuetze: '#77716a', baum: '#3f6a34', sperre: '#d8b030', kaikante: '#8a8680', kulisse: '#4c5058', mast: '#c0c4c8', grau: '#9a9da2',
  barrikade: '#c8c2b4', wrack: '#7a4a3a', rampe: '#e08a2a',
};

// Collects triangles (position, normal, colour) and turns them into one mesh.
class Sammler {
  constructor() { this.p = []; this.n = []; this.c = []; }
  dreieck(a, b, c, col) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    this.p.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) { this.n.push(nx, ny, nz); this.c.push(col.r, col.g, col.b); }
  }
  viereck(a, b, c, d, col) { this.dreieck(a, b, c, col); this.dreieck(a, c, d, col); }
  // flat polygon at height y, facing up
  flaeche(umriss, y, col) {
    const v = umriss.map((p) => new THREE.Vector2(p.x, p.z));
    if (THREE.ShapeUtils.isClockWise(v)) v.reverse();
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v, [])) {
      // +x/+z counter-clockwise seen from above (−y view) means the normal points down; swap to face up
      this.dreieck([v[i].x, y, v[i].y], [v[k].x, y, v[k].y], [v[j].x, y, v[j].y], col);
    }
  }
  // ribbon along a polyline, width b, at height y
  band(punkte, b, y, col) {
    for (let i = 0; i + 1 < punkte.length; i++) {
      const A = punkte[i], B = punkte[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z) || 1;
      const qx = -(B.z - A.z) / l * b / 2, qz = (B.x - A.x) / l * b / 2;
      // a little longer at the ends so joints have no gaps
      const ex = (B.x - A.x) / l * b * 0.25, ez = (B.z - A.z) / l * b * 0.25;
      const a0 = [A.x - ex + qx, y, A.z - ez + qz], a1 = [A.x - ex - qx, y, A.z - ez - qz], b1 = [B.x + ex - qx, y, B.z + ez - qz], b0 = [B.x + ex + qx, y, B.z + ez + qz];
      this.viereck(a0, b0, b1, a1, col);
    }
  }
  kreis(x, z, r, y, col, n = 40) {
    const u = [];
    for (let i = 0; i < n; i++) u.push({ x: x + Math.cos(i / n * Math.PI * 2) * r, z: z + Math.sin(i / n * Math.PI * 2) * r });
    this.flaeche(u, y, col);
  }
  ellipse(x, z, rx, rz, dreh, y, col, n = 40) {
    const c = Math.cos(dreh), s = Math.sin(dreh), u = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, lx = Math.cos(a) * rx, lz = Math.sin(a) * rz; u.push({ x: x + lx * c - lz * s, z: z + lx * s + lz * c }); }
    this.flaeche(u, y, col);
  }
  // rotated box (dreh as in kollision.js: local x axis = (cos, sin))
  kasten(t, col, dach) {
    const c = Math.cos(t.dreh || 0), s = Math.sin(t.dreh || 0), hw = t.w / 2, hd = t.d / 2;
    const P = (lx, y, lz) => [t.cx + lx * c - lz * s, y, t.cz + lx * s + lz * c];
    const y0 = t.y0, y1 = t.y1;
    const e = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
    for (let i = 0; i < 4; i++) {
      const [ax, az] = e[i], [bx, bz] = e[(i + 1) % 4];
      // outward: walking the corners counter-clockwise in local (x, z) → face normal points outwards with this order
      this.viereck(P(ax, y0, az), P(ax, y1, az), P(bx, y1, bz), P(bx, y0, bz), col);
    }
    this.viereck(P(-hw, y1, -hd), P(-hw, y1, hd), P(hw, y1, hd), P(hw, y1, -hd), dach || col);
    if (y0 > 0.05) this.viereck(P(-hw, y0, -hd), P(hw, y0, -hd), P(hw, y0, hd), P(-hw, y0, hd), col);   // underside (ceilings, lintels, stairs)
  }
  mesh(mat, name) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat);
    m.name = name;
    return m;
  }
}

function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const col = (hex, f = 1) => { const c = new THREE.Color(hex); c.r *= f; c.g *= f; c.b *= f; return c; };

export function baueLichtbild(scene, M, { schatten = false, bauten = {}, bodenteile = null, haeuser: hausModelle = null, dinge: dingModelle = null, strasse: strassenKit = null, hafen: hafenKit = null } = {}) {
  const G = baueGraubox();
  const r = lcg(7);
  const welt = new THREE.Group();
  welt.name = 'lichthafen';
  const boden = new Sammler(), asphalt = new Sammler(), haeuser = new Sammler(), fassaden = new Sammler(), wasser = new Sammler(), schirme = new Sammler(), lampen = new Sammler();
  const vfarbe = Object.fromEntries(Object.entries(L.viertel).map(([k, v]) => [k, v.farbe]));
  const lichter = [];
  const zellen = {}, lose = [];
  const dliste = [], rd = lcg(13);   // Dinge als Modelle (dingebild.js)   // Häuser als Modelle (haeuserbild.js): ihre fernen Kästen je Zelle

  // far ground under everything, then the water, then the city floor on top
  boden.flaeche([{ x: -2000, z: -2000 }, { x: 2000, z: -2000 }, { x: 2000, z: 2000 }, { x: -2000, z: 2000 }], -0.05, col('#55585c'));
  for (const t of G.teile) {
    if (t.art === 'meer') wasser.flaeche([...t.kueste, { x: 2000, z: 2000 }, { x: -2000, z: 2000 }], -0.02, col(FARBE.meer));
    else if (t.art === 'fluss') wasser.band(t.punkte, t.breite, -0.01, col(FARBE.fluss));
  }
  for (const t of G.teile) {
    switch (t.art) {
      case 'boden': boden.flaeche(t.umriss, 0, col(FARBE.boden)); break;
      case 'park': boden.flaeche(t.umriss, 0.02, col(FARBE.park)); break;
      case 'see': wasser.ellipse(t.x, t.z, t.rx, t.rz, (t.dreh || 0) * Math.PI / 180, 0.04, col(FARBE.see)); break;
      case 'platz': boden.kreis(t.x, t.z, t.r, 0.05, col(FARBE.platz), 96); PLATZ.uPlatz.value.set(t.x, t.z, t.r); break;
      case 'bruecke': boden.band(t.punkte, t.breite, 0.35, col(FARBE.bruecke)); break;
      default: break;
    }
  }
  // the asphalt: mitred pieces, so it fits the sidewalks and kerbs exactly (bodenplan.js)
  for (const f of fahrbahnen(G.teile)) asphalt.flaeche(f.map(([x, z]) => ({ x, z })), 0.03, col(FARBE.strasse));
  // street lights: one every ~45 m along each street, alternating sides
  lichter.push(...laternen(G.teile));

  for (const t of G.teile) {
    if (t.cx === undefined || (hafenKit && (t.art === 'steg' || t.art === 'kaikante'))) continue;   // hafenbild.js draws piers and quay
    let c;
    if (t.art === 'haus') {
      if (t.ort && bauten[t.ort]) { welt.add(stelleBau(t.ort, bauten[t.ort], t, M, { schatten })); continue; }   // modelled story building instead of the grey block
      if (t.farbe) c = col(t.farbe);
      else { c = col(FARBE.grau).lerp(col(vfarbe[t.viertel] || FARBE.grau), 0.3); c.multiplyScalar(0.85 + r() * 0.25); }
      if (hausModelle && hausModelle[waehleTyp(t)]) {
        const k = zellKey(t.cx, t.cz, 120);
        const f = fernFarbe(t);
        (zellen[k] || (zellen[k] = new Sammler())).kasten(t, f, col('#4f5a6a')); lose.push(t);
        continue;
      }
      fassaden.kasten(t, c, c.clone().multiplyScalar(0.7));
      continue;
    }
    if (t.art === 'kulisse') { c = col(FARBE.kulisse, 0.85 + r() * 0.3); fassaden.kasten(t, c, c.clone().multiplyScalar(0.8)); continue; }
    if (dingModelle) {
      const d = dingeFuer(t, rd);
      if (d && d.every((x) => dingModelle[x.modell])) { dliste.push(...d); continue; }
    }
    if (t.art === 'baum') {
      haeuser.kasten({ ...t, y1: t.y1 * 0.45 }, col('#5a4632'));
      haeuser.kasten({ ...t, w: 4.5, d: 4.5, y0: t.y1 * 0.4, y1: t.y1 }, col(FARBE.baum, 0.85 + r() * 0.3));
      continue;
    }
    if (t.art === 'lampe') { lampen.kasten(t, col('#ffffff')); continue; }   // ceiling lamps of the interiors: they go out in the dark minute
    c = col(t.farbe || FARBE[t.art] || FARBE.grau);
    if ((t.art === 'tor' || t.art === 'mauer') && dingModelle && dingModelle[t.art]) {
      dliste.push({ modell: t.art, m: new THREE.Matrix4().compose(new THREE.Vector3(t.cx, 0, t.cz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -t.dreh), new THREE.Vector3(t.w, 1, 1)) });
      continue;
    }
    if (t.art === 'stellung') {
      if (dingModelle && dingModelle.stellung) dliste.push({ modell: 'stellung', m: new THREE.Matrix4().compose(new THREE.Vector3(t.cx, 0, t.cz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -t.dreh), new THREE.Vector3(1, 1, 1)) });
      continue;
    }
    if (t.art === 'rampe' && dingModelle && dingModelle.stellung) continue;   // drawn by the defence post model
    if (t.art === 'rampe') {   // Baustellentreppe: Bohlen in Holz, gelb-schwarze Kanten, dunkle Fuge unten
      const h = col(['#b9824a', '#a8743f', '#c48f55'][Math.floor(r() * 3)]);
      haeuser.kasten(t, h, h.clone().multiplyScalar(1.12));
      for (const sx of [-1, 1]) {
        const c0 = Math.cos(t.dreh || 0), s0 = Math.sin(t.dreh || 0), lx = sx * (t.w / 2 - 0.09);
        haeuser.kasten({ cx: t.cx + lx * c0, cz: t.cz + lx * s0, w: 0.18, d: t.d + 0.04, dreh: t.dreh, y0: t.y1 - 0.1, y1: t.y1 + 0.03 }, col('#ffc21a'));
      }
      haeuser.kasten({ ...t, w: t.w + 0.04, d: t.d + 0.04, y0: 0, y1: Math.min(0.12, t.y1) }, col('#3a3530'));
      continue;
    }
    if (t.art === 'bildschirm') {
      schirme.kasten(t, col('#ffffff'));
      if (dingModelle && dingModelle.schirmgeruest) dliste.push({ modell: 'schirmgeruest', m: new THREE.Matrix4().compose(new THREE.Vector3(t.cx, 0, t.cz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -t.dreh), new THREE.Vector3(t.w / 18, 1, 1)) });
      continue;
    }   // eigenes Material: sie gehen aus und werden weiß
    if (t.art === 'leuchtturm' && bauten[t.ort]) { welt.add(stelleBau(t.ort, bauten[t.ort], t, M, { schatten })); lichter.push({ x: t.cx, y: 43.1, z: t.cz, farbe: [1, 0.85, 0.5], breite: 3 }); continue; }
    haeuser.kasten(t, c);
    if (t.art === 'leuchtturm') {
      haeuser.kasten({ ...t, w: 4, d: 4, y0: t.y1, y1: t.y1 + 4 }, col('#ffd27a'));
      lichter.push({ x: t.cx, y: t.y1 + 2, z: t.cz, farbe: [1, 0.85, 0.5], breite: 3 });
    }
  }

  const BS = bodenStoffe();
  // the fine ground and the street life come first: their plan also says where screens hang on the walls
  const fein = baueBoden(G, BS, bodenteile);
  const leben = new Strassenleben(scene, M, G, { schatten, extra: { formen: fein.formen, stuecke: fein.stuecke, malen: BS.farbe, kit: strassenKit } });
  // screens all over the city (strassenplan.js): thin boxes on the walls, the same material and broadcast as on the plaza
  const wandSchirme = leben.plan.fassade.filter((f) => f.art === 'schirm').map((f) => ({ cx: f.x + f.nx * 0.14, cz: f.z + f.nz * 0.14, w: f.breit, d: 0.28, y0: f.y, y1: f.y + f.hoch, dreh: Math.atan2(-f.nx, f.nz) }));
  const wandS = new Sammler();
  for (const t of wandSchirme) {   // the screen, a dark steel frame behind it on the wall and two brackets: nothing floats
    wandS.kasten(t, col('#ffffff'));
    const nx = -Math.sin(t.dreh), nz = Math.cos(t.dreh), c0 = Math.cos(t.dreh), s0 = Math.sin(t.dreh);
    haeuser.kasten({ cx: t.cx - nx * 0.02, cz: t.cz - nz * 0.02, w: t.w + 0.4, d: 0.24, dreh: t.dreh, y0: t.y0 - 0.2, y1: t.y1 + 0.2 }, col('#262b33'));
    for (const q of [-0.35, 0.35]) haeuser.kasten({ cx: t.cx + c0 * q * t.w - nx * 0.05, cz: t.cz + s0 * q * t.w - nz * 0.05, w: 0.16, d: 0.4, dreh: t.dreh, y0: t.y1 + 0.2, y1: t.y1 + 0.75 }, col('#ffc21a'));
  }
  const mBoden = boden.mesh(BS.grund, 'boden'); mBoden.receiveShadow = true;
  const mAsphalt = asphalt.mesh(BS.asphalt, 'asphalt'); mAsphalt.receiveShadow = true;
  const mHaus = haeuser.mesh(M.matt, 'haeuser'); mHaus.castShadow = true; mHaus.receiveShadow = true;
  const fStoff = fensterStoff(M.matt);
  const mFassade = fassaden.mesh(fStoff, 'fassaden');
  const kaesten = {};
  for (const k in zellen) { const m = zellen[k].mesh(fStoff, 'fern_' + k); m.castShadow = true; m.receiveShadow = true; kaesten[k] = m; welt.add(m); }
  if (dliste.length) new Dingbild(welt, dliste, dingModelle, M, { schatten });
  // flat roofs a Skyhook can clamp onto and set Walkers on (brick and theatre houses, 8–24 m, at least 8 m wide)
  const daecher = lose.filter((t) => /^(backstein|lichter)/.test(waehleTyp(t) || '') && t.y1 - (t.y0 || 0) >= 8 && t.y1 - (t.y0 || 0) <= 24 && Math.min(t.w, t.d) >= 8)
    .map((t) => ({ cx: t.cx, cz: t.cz, c: Math.cos(t.dreh || 0), s: Math.sin(t.dreh || 0), hw: t.w / 2, hd: t.d / 2, y: t.y1 }));
  // open shops you can walk into (laeden.js): built once, the lots and boxes live in the cached grey box
  if (!G.laeden && lose.length) { G.laeden = laeden(lose, G.kaesten, strassenKit, { schatten }); G.innen.push(...G.laeden.innen); }
  if (G.laeden) { welt.add(G.laeden.gruppe); for (const l of G.laeden.lichter) lampen.kasten(l, col('#ffffff')); }
  const hbild = lose.length ? new Haeuserbild(welt, lose, hausModelle, M, { schatten, kaesten }) : null; if (lose.length && M.plakat) plakate(welt, lose, M, G.teile.filter((t) => t.art === 'strasse')); mFassade.castShadow = true; mFassade.receiveShadow = true;
  const mWasser = wasser.mesh(wasserStoff(GM), 'wasser');
  // die 400 Bildschirme am Platz: leuchten blau (gedämpft – Justin, 9 Dec: the blue light was too much), sind in der dunklen Minute aus und werden am Ende von Auftrag 1 weiß
  const SCHIRM_HELL = 0.42;
  const schirmMat = new THREE.MeshStandardMaterial({ color: '#1a2630', emissive: new THREE.Color(FARBE.bildschirm), emissiveIntensity: SCHIRM_HELL, roughness: 0.4, vertexColors: true });
  const mSchirm = schirme.mesh(schirmMat, 'bildschirme');
  // wall screens on standby: dark glass with a faint glow (Justin, 9 Dec: the bright blue was too much); the broadcast picture lights them
  const wandMat = new THREE.MeshStandardMaterial({ color: '#0d141c', emissive: new THREE.Color('#2f7896'), emissiveIntensity: 0.16, roughness: 0.25, metalness: 0.2, vertexColors: true });
  const mWand = wandS.mesh(wandMat, 'wandschirme');
  const lampenMat = new THREE.MeshStandardMaterial({ color: '#fff2d0', emissive: new THREE.Color('#ffd9a0'), emissiveIntensity: 1.6, roughness: 0.5, vertexColors: true });
  const mLampen = lampen.mesh(lampenMat, 'innenlampen');
  welt.add(mBoden, mAsphalt, mWasser, mHaus, mFassade, mSchirm, mWand, mLampen);
  const innenLicht = (an) => { lampenMat.emissiveIntensity = an ? 1.6 : 0.02; };
  let setzeSchirme = (art) => {
    if (art === 'aus') { schirmMat.emissiveIntensity = 0; wandMat.emissiveIntensity = 0; }
    else if (art === 'weiss') { schirmMat.emissive.set('#ffffff'); schirmMat.emissiveIntensity = 2.4; wandMat.emissive.set('#ffffff'); wandMat.emissiveIntensity = 1.2; }
    else { schirmMat.emissive.set(FARBE.bildschirm); schirmMat.emissiveIntensity = SCHIRM_HELL; wandMat.emissive.set('#2f7896'); wandMat.emissiveIntensity = 0.16; }
  };
  // the Architect's broadcast: a picture plane just in front of every screen (plaza: facing the plaza; walls: facing the street), shown only while he speaks
  const sendeGeo = new THREE.BufferGeometry(), sp = [], su = [], si = [];
  for (const t of [...G.teile.filter((q) => q.art === 'bildschirm'), ...wandSchirme]) {
    const c = Math.cos(t.dreh), s = Math.sin(t.dreh), hw = t.w / 2 - 0.3, lz = t.d / 2 + 0.06, n = sp.length / 3;
    for (const [lx, y, u, v] of [[-hw, t.y0 + 0.3, 0, 0], [hw, t.y0 + 0.3, 1, 0], [hw, t.y1 - 0.3, 1, 1], [-hw, t.y1 - 0.3, 0, 1]]) { sp.push(t.cx + lx * c - lz * s, y, t.cz + lx * s + lz * c); su.push(u, v); }
    si.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  sendeGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sendeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sendeGeo.setIndex(si);
  // ads on every screen (29 Dec, "the world should look higher quality": the blank blue panels looked unfinished) –
  // the city's firms in flat bold graphics, a plane just in front of the glass, under the broadcast picture
  const werbeGeo = new THREE.BufferGeometry(), wp = [], wu = [], wi = [];
  let wk = 0;
  for (const t of [...G.teile.filter((q) => q.art === 'bildschirm'), ...wandSchirme]) {
    const c = Math.cos(t.dreh), s = Math.sin(t.dreh), hw = t.w / 2 - 0.12, lz = t.d / 2 + 0.03, n = wp.length / 3;
    const [u0, v0, u1, v1] = uvWerbung((wk++ * 7 + Math.floor(Math.abs(t.cx * 3 + t.cz))) % 16);
    for (const [lx, y, u, v] of [[-hw, t.y0 + 0.12, u0, v0], [hw, t.y0 + 0.12, u1, v0], [hw, t.y1 - 0.12, u1, v1], [-hw, t.y1 - 0.12, u0, v1]]) { wp.push(t.cx + lx * c - lz * s, y, t.cz + lx * s + lz * c); wu.push(u, v); }
    wi.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  werbeGeo.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); werbeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2)); werbeGeo.setIndex(wi);
  werbeGeo.computeVertexNormals();
  const werbeMat = M.schirm ? M.schirm.clone() : new THREE.MeshBasicMaterial({ color: '#ffffff' });
  if (werbeMat.emissiveIntensity !== undefined) werbeMat.emissiveIntensity = 0.75;
  const mWerbe = new THREE.Mesh(werbeGeo, werbeMat); mWerbe.name = 'schirmwerbung'; welt.add(mWerbe);
  const _setze = setzeSchirme;
  setzeSchirme = (art) => { _setze(art); mWerbe.visible = art !== 'aus' && art !== 'weiss'; };
  sendeGeo.computeVertexNormals();   // the ambient occlusion pass (quality "high") reads normals; without them the picture turned black
  const sendeMat = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, toneMapped: false });
  const mSende = new THREE.Mesh(sendeGeo, sendeMat); mSende.name = 'sendung'; mSende.visible = false; welt.add(mSende);
  let sendeTex = null;
  const sendung = (leinwand, an) => {
    if (an && leinwand) {
      if (!sendeTex) { sendeTex = new THREE.CanvasTexture(leinwand); sendeTex.colorSpace = THREE.SRGBColorSpace; sendeMat.map = sendeTex; sendeMat.needsUpdate = true; }
      sendeTex.needsUpdate = true;
    }
    mSende.visible = !!an;
  };
  scene.add(welt);
  // the fine ground: sidewalks, kerbs, forecourts (bodenbild.js); street life: lamps, bins, crates, cafés, awnings, signs, street paint, pigeons (strassenplan.js)
  welt.add(fein.gruppe);
  // light on the ground at night: every street lamp, and the lamps on the modelled buildings
  {
    const pfuetzen = leben.plan.dinge.filter((d) => d.art === 'laterne').map((d) => ({ x: d.x + Math.sin(d.gier) * 1.5, z: d.z + Math.cos(d.gier) * 1.5, r: 13, kraft: 0.8 }));
    for (const t of G.teile) {
      if (t.art !== 'haus' || !bauten[t.ort] || !BAUTEN[t.ort]) continue;
      const c = Math.cos(t.dreh || 0), s = Math.sin(t.dreh || 0);
      for (const [lx, , lz] of BAUTEN[t.ort].lampen) pfuetzen.push({ x: t.cx + lx * c - lz * s, z: t.cz + lx * s + lz * c, r: 7.5, kraft: 0.75 });
    }
    if (G.laeden) for (const l of G.laeden.lichter) pfuetzen.push({ x: l.x, z: l.z, r: 6, kraft: 0.7 });
    lichtkarte(pfuetzen);
  }
  if (!G.lebenKoll) { G.lebenKoll = true; G.kaesten.push(...leben.plan.koll); }   // the big ones block (benches, dumpsters, booths)
  const tauben = new Tauben(scene, M, leben.plan.tauben, lcg(31), strassenKit);
  const hafen = hafenKit ? new Hafenbild(welt, G, hafenKit, M, { schatten }) : null;

  return {
    leben, tauben, haeuser: hbild, daecher, hafen,
    welt, koll: G.kaesten, spuren: [], parken: [], dampf: [], karte: null, lichter, detail: { bloecke: [], anzahl: 0 },
    detailSchritt: () => {}, AUTOFARBEN, LIEFERFARBEN, graubox: G, schirme: setzeSchirme, sendung, innen: G.innen, innenLicht,
  };
}
