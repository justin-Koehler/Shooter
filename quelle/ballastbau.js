// Werkzeugkasten für Ballasts Anzug: gewölbte Panzerplatten, Rohre, Schläuche, Aufkleber und ein starres Skelett.
// Die ganze Figur ist eine Haut mit Knochen: viele bewegliche Teile, aber nur drei Zeichenaufrufe (Technik, Haut/Stoff, Aufkleber).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const V = (x, y, z) => new THREE.Vector3(x, y, z), GRAD = Math.PI / 180;
// Farben: Justin, 30. Dez.
export const F = { blau: '#202d49', blauH: '#3b5275', gelb: '#f5ad21', gelbH: '#ffd967', dunkel: '#252936', stahl: '#a4b1bc', gummi: '#151a24', orange: '#ff6a16', glut: '#ffe5a0', rost: '#7a4324', papier: '#f3ead2', wagenrot: '#8f3429', wagengruen: '#4f6b5c' };
// Rauheit, Metall; glatt: zweite Haut ohne Rasterpunkte (Gesicht, Stoff)
const ART = { lack: [0.5, 0.22], stahl: [0.27, 0.85], metall: [0.46, 0.65], gummi: [0.88, 0], haut: [0.6, 0], haar: [0.8, 0], stoff: [0.92, 0], auge: [0.12, 0], gold: [0.3, 0.7], blech: [0.42, 0.5] };   // blech: Metall ohne Ölflecken, für große Flächen
const GLATT = { haut: 1, haar: 1, stoff: 1, auge: 1 };
export const GLUT = { antrieb: 1, einschlag: 2, traegheit: 3, ladung: 4, bremse: 5, warn: 6, immer: 7 };   // Kanäle, einzeln regelbar (uGlut)

// Feinheit: 1 im Menü, gröber für die Figur im Spiel (rund ein Drittel der Dreiecke)
export const FEIN = { f: 1 };
const fein = (n, min) => Math.max(min, Math.round(n * FEIN.f));

export class Knoten {
  constructor(name, pos = [0, 0, 0], rot = [0, 0, 0]) { this.name = name; this.pos = pos; this.rot = rot; this.kinder = []; this.geos = []; this.bilder = []; }
  kind(name, pos, rot) { const k = new Knoten(name, pos, rot); this.kinder.push(k); return k; }

  dazu(art, farbe, geo, pos = [0, 0, 0], rot = [0, 0, 0], { glut = 0, mass = [1, 1, 1], kante = null, dunkler = 0.82 } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    const n = g.attributes.position.count, N = g.attributes.normal, kt = kante || (g.attributes.kante && g.attributes.kante.array), b = new Float32Array(n * 4), c = new Float32Array(n * 3), [ra, me] = ART[art];
    // Abrieb sitzt an Fasen: dort zeigt die Normale eines Quaders schräg
    const quader = geo.type === 'RoundedBoxGeometry' || geo instanceof RoundedBoxGeometry;
    for (let i = 0; i < n; i++) {
      const w = kt ? kt[i] : quader ? Math.min(1, (1 - Math.max(Math.abs(N.getX(i)), Math.abs(N.getY(i)), Math.abs(N.getZ(i)))) * 3.2) : 0;
      b[i * 4] = ra; b[i * 4 + 1] = me; b[i * 4 + 2] = glut; b[i * 4 + 3] = w;
    }
    _m.compose(_p.set(...pos), _q.setFromEuler(_e.set(...rot)), _s.set(...mass)); g.applyMatrix4(_m);
    if (mass[0] * mass[1] * mass[2] < 0) for (const a of [g.attributes.position, g.attributes.normal]) for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) { const t = a.array[i * 3 + k + 3]; a.array[i * 3 + k + 3] = a.array[i * 3 + k + 6]; a.array[i * 3 + k + 6] = t; }
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = Math.max(0.03, g.boundingBox.max.y - y0), P = g.attributes.position, fc = g.attributes.farbe;
    _c.set(farbe);
    for (let i = 0; i < n; i++) { const f = glut || art === 'haut' ? 1 : dunkler + (1.06 - dunkler) * (P.getY(i) - y0) / h; c[i * 3] = (fc ? fc.getX(i) : _c.r) * f; c[i * 3 + 1] = (fc ? fc.getY(i) : _c.g) * f; c[i * 3 + 2] = (fc ? fc.getZ(i) : _c.b) * f; }
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('bArt', new THREE.BufferAttribute(b, 4)); g.userData.glatt = !!GLATT[art];
    this.geos.push(g); return this;
  }
  kasten(art, f, w, h, d, r, pos, rot, o) { return this.dazu(art, f, Math.max(w, h, d) < (FEIN.f < 0.7 ? 0.06 : 0.03) ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) > 0.24 && FEIN.f === 1 ? 2 : 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), pos, rot, o); }
  rohr(art, f, r0, r1, h, pos, rot, o = {}) { return this.dazu(art, f, new THREE.CylinderGeometry(r0, r1, h, fein(o.n || (Math.max(r0, r1) > 0.05 ? 20 : 12), 6)), pos, rot, o); }
  ring(art, f, r, d, pos, rot, o = {}) { return this.dazu(art, f, new THREE.TorusGeometry(r, d, fein(o.k || (d < 0.012 ? 5 : 6), 4), fein(o.n || 22, 8), o.bogen || 6.2832), pos, rot, o); }
  kugel(art, f, r, pos, mass, rot, o) { return this.dazu(art, f, new THREE.SphereGeometry(r, fein(r > 0.05 ? 20 : 10, 6), fein(r > 0.05 ? 14 : 7, 4)), pos, rot, { mass, ...o }); }
  dreh(art, f, punkte, pos, rot, o = {}) { return this.dazu(art, f, new THREE.LatheGeometry(punkte.map(([x, y]) => new THREE.Vector2(x, y)), fein(o.n || 26, 10)), pos, rot, o); }
  schlauch(art, f, r, punkte, o = {}) { if (art === 'gummi' && r > 0.015 && FEIN.f > 0.6) for (const [a, b] of [[punkte[0], punkte[1]], [punkte[punkte.length - 1], punkte[punkte.length - 2]]]) this.tuelle(a, b, r); return this.dazu(art, f, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map((p) => V(...p))), fein(o.n || 12, 5), r, fein(o.k || 7, 4)), undefined, undefined, o); }
  // Schlauchanschluss: Sechskant und Pressbund, vom Ende a in Richtung b
  tuelle(a, b, r) { const A = V(...a), d = V(...b).sub(A).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)), rot = [q.x, q.y, q.z], bei = (l) => A.clone().addScaledVector(d, l).toArray(); this.rohr('stahl', F.stahl, r * 1.5, r * 1.5, r * 1.1, bei(r * 0.7), rot, { n: 6 }); this.rohr('gold', '#a8792c', r * 1.25, r * 1.18, r * 1.5, bei(r * 2), rot, { n: 10 }); return this; }
  // Schweißnaht: unruhige Raupe aus dicht gesetzten Schuppen
  naht(punkte, r = 0.0075) { const k = new THREE.CatmullRomCurve3(punkte.map((p) => V(...p))), n = fein(k.getLength() / (r * 0.62), 6); for (let i = 0; i <= n; i++) { const p = k.getPoint(i / n); this.dazu('stahl', i % 9 ? '#8f979f' : '#7d6a5c', new THREE.IcosahedronGeometry(r, 0), [p.x, p.y, p.z], [i, i * 2, 0], { mass: [1.15, 1.15, 0.8] }); } return this; }
  // Kolben: Zylinder und blanke Stange zwischen zwei Punkten; mit = Anteil der Hülse
  kolben(a, b, r, mit = 0.55) {
    const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())), rot = [q.x, q.y, q.z], bei = (t) => A.clone().addScaledVector(d, l * t).toArray();
    this.rohr('metall', F.dunkel, r, r, l * mit, bei(mit / 2), rot); this.rohr('stahl', F.stahl, r * 1.18, r * 1.18, r * 0.7, bei(mit), rot); if (r > 0.022) { this.rohr('gummi', '#0f0c0b', r * 0.78, r * 0.64, r * 0.9, bei(mit + 0.35 * r / l + 0.04), rot); this.rohr('auge', '#1a120c', r * 1.03, r * 1.03, r * 0.9, bei(Math.max(0.1, mit - 1.6 * r / l)), rot); }   // Dichtung und Ölfilm
    this.rohr('stahl', '#d5dde4', r * 0.58, r * 0.58, l * (1 - mit), bei((1 + mit) / 2), rot);
    this.kugel('metall', F.stahl, r * 1.15, a); this.kugel('metall', F.stahl, r * 0.95, b); return this;
  }
  schrauben(punkte, rot = [Math.PI / 2, 0, 0], r = 0.0145) { punkte.forEach((p, i) => { this.rohr('stahl', i % 3 === 1 ? F.rost : F.stahl, r, r * 1.1, 0.012, p, rot, { n: 6 }); }); return this; }

  // Gewölbte Platte mit Dicke und Fase. p: [[y, rx, rz, z0]], a: Winkel in Grad (0 vorn, 90 bei +x), e < 1 kantiger.
  platte(art, f, { p, a, e = 1, d = 0.02, nu = 10, nv = 0, innen = false, eck = 0 }, pos, rot, o = {}) {
    nu = eck || fein(nu, 4);   // eck: Zahl ebener Flächen, harte Kanten statt Rundung
    nv = nv && fein(nv, 1);
    const voll = Math.abs(a[1] - a[0]) >= 359, a0 = a[0] * GRAD, a1 = a[1] * GRAD, kurve = p.length > 2 && !eck ? new THREE.CatmullRomCurve3(p.map((q) => V(q[0], q[1], q[2]))) : null, zk = p.length > 2 ? new THREE.CatmullRomCurve3(p.map((q) => V(q[0], q[3] || 0, 0))) : null;
    const bei = (u, v, ziel) => {
      let y, rx, rz, z0;
      if (kurve) { const q = kurve.getPoint(v), z = zk.getPoint(v); y = q.x; rx = q.y; rz = q.z; z0 = z.y; } else { const n = p.length - 1, o = Math.min(n - 1, Math.floor(v * n)), A = p[o], B = p[o + 1], t = v * n - o, m = (i) => (A[i] || 0) + ((B[i] || 0) - (A[i] || 0)) * t; y = m(0); rx = m(1); rz = m(2); z0 = m(3); }
      const w = a0 + (a1 - a0) * u, s = Math.sin(w), c = Math.cos(w); return ziel.set(Math.sign(s) * Math.abs(s) ** e * rx, y, Math.sign(c) * Math.abs(c) ** e * rz + z0);
    };
    const A = V(), B = V(), C = V(), D = V(), mitte = bei(0.5, 0.5, V()), breit = bei(0, 0.5, A).distanceTo(bei(0.25, 0.5, B)) * 4, hoch = bei(0.5, 0, A).distanceTo(bei(0.5, 1, B));
    const eu = Math.min(0.2, d / breit), ev = Math.min(0.2, d / hoch), N = eck ? p.length - 1 : nv || (p.length < 3 ? 1 : fein(p.length + 2, 2));
    const us = voll ? Array.from({ length: nu + 1 }, (_, i) => i / nu) : [0, 0, ...Array.from({ length: nu + 1 }, (_, i) => eu + (1 - 2 * eu) * i / nu), 1, 1], vs = [0, 0, ...Array.from({ length: N + 1 }, (_, i) => (eck && i && i < N ? i / N : ev + (1 - 2 * ev) * i / N)), 1, 1];
    const norm = (u, v, ziel) => { const h = 0.004, u0 = Math.max(0, u - h), u1 = Math.min(1, u + h), v0 = Math.max(0, v - h), v1 = Math.min(1, v + h); bei(u1, v, B).sub(bei(u0, v, C)); bei(u, v1, C).sub(bei(u, v0, D)); return ziel.crossVectors(B, C).normalize(); };
    const nM = norm(0.5, 0.5, V()), seite = nM.x * mitte.x + nM.z * (mitte.z - (p[0][3] || 0)) + nM.y * 0.001 >= 0 ? 1 : -1;
    const pos_ = [], kan = [], idx = [], nx = V(), W = us.length, H = vs.length;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const ru = voll ? 9 : Math.min(i, W - 1 - i), rv = Math.min(j, H - 1 - j), rand = Math.min(ru, rv); bei(us[i], vs[j], A); norm(us[i], vs[j], nx);
      A.addScaledVector(nx, seite * (rand === 0 ? -d * 0.35 : rand === 1 ? d * 0.45 : d)); pos_.push(A.x, A.y, A.z); kan.push(rand === 0 ? 0.6 : rand === 1 ? 1 : rand === 2 ? 0.5 : 0);
    }
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const q = j * W + i; if (seite > 0) idx.push(q, q + 1, q + W, q + 1, q + W + 1, q + W); else idx.push(q, q + W, q + 1, q + 1, q + W, q + W + 1); }
    if (innen) { const o0 = pos_.length / 3; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { bei(us[i], vs[j], A); norm(us[i], vs[j], nx); A.addScaledVector(nx, -seite * d * 0.35); pos_.push(A.x, A.y, A.z); kan.push(0); } for (let j = 1; j < H - 2; j++) for (let i = 1; i < W - 2; i++) { const q = o0 + j * W + i; if (seite > 0) idx.push(q, q + W, q + 1, q + 1, q + W, q + W + 1); else idx.push(q, q + 1, q + W, q + 1, q + W + 1, q + W); } }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos_, 3)); g.setAttribute('kante', new THREE.Float32BufferAttribute(kan, 1)); g.setIndex(idx); if (eck) g = g.toNonIndexed(); g.computeVertexNormals();
    return this.dazu(art, f, g, pos, rot, o);
  }
  nieten(a, b, n, r = 0.008) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; this.kugel('stahl', F.stahl, r, a.map((v, j) => v + (b[j] - v) * t)); } return this; }
  // Riffelblech wie an den Wagenkästen der U-Bahn: Edelstahl mit Rippen quer
  riffel(w, h, pos, rot, n = 6) { const q = this.kind('riffel_' + this.kinder.length + this.name, pos, rot); q.kasten('stahl', '#c3ccd4', w, h, 0.014, 0.005, [0, 0, 0]); for (let i = 0; i < n; i++) q.kasten('stahl', i % 2 ? '#aab5bf' : '#d3dbe2', w * 0.94, h / n * 0.5, 0.014, 0.004, [0, h * ((i + 0.5) / n - 0.5) * 0.94, 0.009]); q.nieten([-w * 0.45, h * 0.44, 0.012], [w * 0.45, h * 0.44, 0.012], 4, 0.006); return this; }
  // Aufkleber aus dem Bogen (ballastkleber.js); Blick nach +z
  bild(name, w, h, pos, rot = [0, 0, 0]) { this.bilder.push({ name, w, h, pos, rot }); return this; }
}

// ---- Stoff: lackierter Industriestahl mit Abplatzern, Kratzern, Öl; alles aus Rauschen in Bauteil-Koordinaten
// gemalt: Ich-Sicht, dazu Pinselflächen, tiefviolette Schattenseiten, Ölspuren und hellere Kanten
export function rumpelStoff(glatt, uGlut, tusche, gemalt) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  m.defines = { ...m.defines, ...(glatt ? { COMIC_GLATT: 1 } : {}), ...(tusche ? { COMIC_FIGUR: 1 } : {}), ...(gemalt ? { GEMALT: 1 } : {}) };   // tusche: Umriss aus bild.js, nur in der Spielszene (die Lobby braucht volles Alpha)
  m.onBeforeCompile = (s) => {
    s.uniforms.uGlut = uGlut;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bArt; varying vec4 vArt; varying vec3 vOrt, vSeite;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvArt = bArt; vOrt = position; vSeite = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uGlut[8]; varying vec4 vArt; varying vec3 vOrt, vSeite;
      float bH(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float bN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); i += 57.0;
        return mix(mix(mix(bH(i), bH(i + vec3(1, 0, 0)), f.x), mix(bH(i + vec3(0, 1, 0)), bH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(bH(i + vec3(0, 0, 1)), bH(i + vec3(1, 0, 1)), f.x), mix(bH(i + vec3(0, 1, 1)), bH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float bRau = vArt.x, bMet = vArt.y, bGlut = vArt.z > 0.5 ? uGlut[int(vArt.z + 0.5)] : 0.0;
      #ifndef COMIC_GLATT
      if (vArt.z < 0.5) {
        float gross = bN(vOrt * 11.0), fein = bN(vOrt * 55.0), kratz = bN(vOrt * vec3(150.0, 13.0, 150.0) + gross * 3.0);
        float lack = step(vArt.y, 0.3) * step(vArt.x, 0.6), stahl = step(0.6, vArt.y);
        float ab = vArt.w * 0.55 + fein * 0.42 + gross * 0.26, chip = lack * smoothstep(0.93, 0.96, ab), saum = lack * smoothstep(0.88, 0.93, ab) * (1.0 - chip);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.32, 1.36, 1.42), lack * smoothstep(0.25, 0.9, vArt.w) * 0.75);       // gemalte Lichtkante
        diffuseColor.rgb *= 1.0 - lack * 0.24 * smoothstep(0.52, 0.8, gross) - lack * 0.2 * smoothstep(0.76, 0.86, kratz);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.09, 0.045), saum * 0.55);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.33, 0.37), chip);
        diffuseColor.rgb *= 1.0 - stahl * 0.5 * smoothstep(0.58, 0.8, gross);                                                       // Öl am Stahl
        #ifdef GEMALT
        float zug = bN(vOrt * vec3(17.0, 11.0, 17.0) + gross * 1.6), feld = smoothstep(0.36, 0.42, zug) * 0.5 + smoothstep(0.58, 0.63, zug) * 0.5;   // Pinselflächen mit klarem Rand
        float schatten = smoothstep(0.25, -0.55, vSeite.z + (gross - 0.5) * 0.35);
        diffuseColor.rgb *= mix(vec3(0.84, 0.75, 0.88), vec3(1.07, 1.04, 1.0), feld);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.40, 0.26, 0.62) + vec3(0.010, 0.003, 0.024), schatten * mix(0.6, 0.85, lack));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.026, 0.05), 0.6 * smoothstep(0.74, 0.82, bN(vec3(vOrt.x * 30.0, vOrt.y * 9.0, vOrt.z * 30.0) + 9.0)) * smoothstep(0.45, 0.7, gross));   // Ölläufer
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + 0.02, smoothstep(0.5, 0.95, vArt.w) * smoothstep(0.35, 0.6, fein) * (1.0 - chip) * lack);
        #endif
        bRau = clamp(mix(bRau + (gross - 0.5) * 0.3, 0.36, chip), 0.08, 1.0); bMet = mix(bMet, 0.8, chip);
      }
      #endif
      #ifndef COMIC_FIGUR
      diffuseColor.rgb = mix(diffuseColor.rgb, pow(diffuseColor.rgb, vec3(1.22)) * 0.8, clamp((diffuseColor.r - diffuseColor.b) * 4.0, 0.0, 1.0));   // Menü: helles Studiolicht, sonst bleicht das Gelb aus
      #endif
      vec3 bLicht = diffuseColor.rgb * bGlut; if (vArt.z > 0.5) diffuseColor.rgb *= 0.25;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = bRau;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = bMet;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += bLicht * 1.6;');
  };
  m.customProgramCacheKey = () => 'rumpel' + glatt + !!tusche + !!gemalt + !!m.defines.COMIC_HAUT;
  return m;
}

// Eingebackene Kuhlenschatten: Oberfläche in ein grobes Raster eintragen, dann schaut jeder Punkt entlang seiner Normale, wie voll es davor ist
function kuhlen(geos, Z = 0.02) {
  const M = Z / 0.02, voll = new Set(), key = (x, y, z) => (Math.floor(x / Z) + 512) * 1048576 + (Math.floor(y / Z) + 512) * 1024 + Math.floor(z / Z) + 512, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3();
  for (const g of geos) { const P = g.attributes.position; for (let i = 0; i < P.count; i += 3) {
    a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); const m = Math.min(Z > 0.02 ? 160 : 24, Math.ceil(Math.max(b.length(), c.length(), t.subVectors(b, c).length()) / Z));
    for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) voll.add(key(a.x + (b.x * u + c.x * v) / m, a.y + (b.y * u + c.y * v) / m, a.z + (b.z * u + c.z * v) / m)); } }
  for (const g of geos) { if (g.userData.glatt && g.attributes.position.count > 9000) continue;   // das Gesicht ist gemalt
    const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, B = g.attributes.bArt;
    for (let i = 0; i < P.count; i++) { if (B.getZ(i) > 0.5) continue;
      a.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); b.set(n.y, n.z, n.x).addScaledVector(n, -(n.y * n.x + n.z * n.y + n.x * n.z)).normalize(); c.crossVectors(n, b); let s = 0;
      for (const [d, q, w] of [[0.045, 0, 0.22], [0.08, 0, 0.13], [0.045, 0.035, 0.1], [0.085, 0.07, 0.07]]) for (const [x, y] of q ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 0]]) { t.copy(a).addScaledVector(n, d * M).addScaledVector(b, x * q * M).addScaledVector(c, y * q * M); if (voll.has(key(t.x, t.y, t.z))) s += w; }
      s = Math.min(1, s * 1.15); C.setXYZ(i, C.getX(i) * (1 - 0.66 * s), C.getY(i) * (1 - 0.7 * s), C.getZ(i) * (1 - 0.52 * s)); } }
}

const gebaut = new Map();
// Baum aus Knoten → Gruppe mit Knochen. .teil: Knochen nach Namen, .glut: Float32Array(8) der Leuchtkanäle
export function alsFigur(wurzel, schluessel, kleber = null, tusche = false, raster = 0.02, gemalt = false) {
  const o = new THREE.Group(), knochen = [], namen = [], teil = o.teil = {}; o.name = wurzel.name;
  (function lauf(k, eltern) { const b = new THREE.Bone(); b.name = k.name; b.position.set(...k.pos); b.rotation.set(...k.rot); eltern.add(b); knochen.push(b); namen.push(k); teil[k.name] = b; for (const q of k.kinder) lauf(q, b); })(wurzel, o);
  o.updateMatrixWorld(true);
  let G = gebaut.get(schluessel);
  if (!G) {
    G = [[], [], []];
    const haut = (g, i, liste) => { g = g.clone().applyMatrix4(knochen[i].matrixWorld); const n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let j = 0; j < n; j++) { si[j * 4] = i; sw[j * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); liste.push(g); };
    namen.forEach((k, i) => {
      for (const g of k.geos) haut(g, i, G[g.userData.glatt ? 1 : 0]);
      if (kleber) for (const b of k.bilder) { const g = new THREE.PlaneGeometry(b.w, b.h).toNonIndexed(), [u0, v0, u1, v1] = kleber.ort(b.name), uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, u0 + (u1 - u0) * uv.getX(j), v0 + (v1 - v0) * uv.getY(j)); g.applyMatrix4(_m.compose(_p.set(...b.pos), _q.setFromEuler(_e.set(...b.rot)), _s.set(1, 1, 1))); haut(g, i, G[2]); }
    });
    kuhlen([...G[0], ...G[1]], raster);
    G = G.map((L) => (L.length ? mergeGeometries(L) : null)); gebaut.set(schluessel, G);
  }
  const uGlut = { value: new Float32Array(8).fill(0) }; uGlut.value[GLUT.immer] = 1; uGlut.value[GLUT.warn] = 0.7; uGlut.value[GLUT.bremse] = 0.5; o.glut = uGlut.value;
  const skelett = new THREE.Skeleton(knochen);
  G.forEach((g, i) => { if (!g) return; const me = new THREE.SkinnedMesh(g, i === 2 ? kleber.stoff : rumpelStoff(i === 1, uGlut, tusche, gemalt)); me.castShadow = i < 2; me.frustumCulled = false; o.add(me); me.updateMatrixWorld(true); me.bind(skelett); });
  return o;
}
