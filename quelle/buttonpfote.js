// Buttons Tatzen in der Ich-Sicht: genäht aus verschiedenen Stoffstücken, mit großen Stichen, aufgenähten Ballen und Füllwatte.
// Alles entsteht beim Laden, nichts kommt aus der Modelldatei. Der Zustand (Füllung, gefangene Schüsse) verformt im Shader Stoff, Nähte und Ballen gemeinsam.
import * as THREE from 'three';
import { comicAus } from './comic.js';
import { RAUSCH, BUESCHEL, bogen } from './buttonstoff.js';

const V = (...a) => new THREE.Vector3(...a), kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => { t = kl(t); return t * t * (3 - 2 * t); }, GRAD = Math.PI / 180;
const ART = { fell: 0, stoff: 1, garn: 2, watte: 3, filz: 4 }, KARO = 0, JEANS = 1, CORD = 2, PUNKTE = 3, STRICK = 4;
const rot = '#c8302c', creme = '#fff0cf', blau = '#2f6f9e', gruen = '#4f8a4a', gelb = '#ffc23c';
let zz = 5; const zufall = () => (zz = (zz * 16807) % 2147483647) / 2147483647;

// Koordinaten einer Tatze: x = zu den Fingern, y = zum Daumen, z = Handrücken. Ursprung im Handgelenk
const tab = (T, s) => { let i = 0; while (i < T.length - 2 && s > T[i + 1][0]) i++; const f = weich((s - T[i][0]) / (T[i + 1][0] - T[i][0])); return [1, 2].map((k) => T[i][k] + (T[i + 1][k] - T[i][k]) * f); };
class Teil {
  // o: Anfang, d: Richtung, krumm: Beugung zur Handfläche, maße: [s, Breite, Dicke], ende: Länge der runden Kappe
  constructor(o, d, krumm, masse, ende, knochen) { this.o = V(...o); this.d = V(...d).normalize(); this.k = krumm; this.m = masse; this.L = masse[masse.length - 1][0]; this.e = ende; this.lang = this.L + ende; this.knochen = knochen; }
  mitte(s) { return this.o.clone().addScaledVector(this.d, s).add(V(0, 0, -this.k * s * s)); }
  punkt(s, w) {
    const q = Math.min(s, this.L), x = s > this.L ? Math.sin(kl((s - this.L) / this.e) * Math.PI / 2) : 0, r = Math.sqrt(Math.max(0, 1 - x * x)), [b, h] = tab(this.m, q), D = this.d.clone().add(V(0, 0, -2 * this.k * q)).normalize(), S = V(0, 0, 1).cross(D).normalize(), U = D.clone().cross(S), m = this.mitte(q);
    const kern = D.multiplyScalar(this.e * x).addScaledVector(S, Math.cos(w) * b * r).addScaledVector(U, Math.sin(w) * h * r); return { p: m.clone().add(kern), kern, r: Math.max(b, h) * r };
  }
  normale(s, w) { const e = 0.004, a = this.punkt(Math.min(s + e, this.lang - 1e-4), w).p.sub(this.punkt(s - e, w).p), b = this.punkt(s, w + 0.03).p.sub(this.punkt(s, w - 0.03).p), n = a.cross(b); if (n.lengthSq() < 1e-14) return this.punkt(s, w).kern.normalize(); n.normalize(); return n.dot(this.punkt(s, w).kern) < 0 ? n.negate() : n; }
}

class Sammler {
  constructor() { this.a = { position: [], normal: [], kern: [], ab: [], farbe: [], stueck: [], sonst: [], bein: [] }; this.i = []; this.n = 0; }
  ecke(p, n, kern, ab, farbe, art, stueck, da, rand, bein) { const A = this.a; A.position.push(...p); A.normal.push(...n); A.kern.push(...kern); A.ab.push(...ab); A.farbe.push(farbe.r, farbe.g, farbe.b, art); A.stueck.push(...stueck); A.sonst.push(da, rand); A.bein.push(bein); return this.n++; }
  gitter(nu, nv, f) { const o = this.n; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) f(i / nu, j / nv); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o + i * (nv + 1) + j, b = a + nv + 1; this.i.push(a, b, a + 1, a + 1, b, b + 1); } }
  // ein Stoffstück eines Teils: s0..s1 längs, w0..w1 herum; naht: welche Kanten vernäht sind [s0, s1, w0, w1]
  tafel(T, s0, s1, w0, w1, { art = 'fell', farbe = '#ffffff', nr = 0, naht = [1, 1, 1, 1], bausch = 0.012, dicht = 0.02 }) {
    const f = new THREE.Color(farbe), nu = Math.max(3, Math.ceil((s1 - s0) / dicht)), nv = Math.max(4, Math.ceil((w1 - w0) * 0.17 / dicht)); w0 *= 1; let r0 = 0.15;
    this.gitter(nu, nv, (u, v) => {
      const s = s0 + (s1 - s0) * u, w = w0 + (w1 - w0) * v, q = T.punkt(s, w), n = T.normale(s, w); r0 = q.r; const d = [s - s0, s1 - s, (w - w0) * r0, (w1 - w) * r0]; let rand = 9; for (let i = 0; i < 4; i++) if (naht[i]) rand = Math.min(rand, d[i]);
      const h = bausch * (1 - Math.exp(-rand / 0.022)) - 0.004; q.p.addScaledVector(n, h); q.kern.addScaledVector(n, h); this.ecke(q.p, n, q.kern, [0, 0, 0], f, ART[art], [nr, s * 3.2, w * 0.17 * 3.2], 0, Math.min(rand, 1), T.knochen);
    });
  }
  // aufgenähter Flicken oder Ballen auf der Oberfläche; umriss(φ) → Radius 0..1
  flicken(T, s, w, a, b, { art = 'stoff', farbe = '#ffffff', nr = 0, dick = 0.012, umriss = () => 1, dreh = 0, garn = creme, stiche = 12, lang = 0.045, dicke = 0.0062, versatz = 0 }) {
    const f = new THREE.Color(farbe), c = Math.cos(dreh), si = Math.sin(dreh), rr = T.punkt(s, w).r, ort = (r, phi) => { const R = r * umriss(phi), x = Math.cos(phi) * R * a, y = Math.sin(phi) * R * b; return [Math.min(s + x * c - y * si, T.lang - 0.004), w + (x * si + y * c) / rr]; };
    this.gitter(7, 32, (u, v) => { const r = Math.min(1, u * 7 / 6), phi = v * 2 * Math.PI, [S, W] = ort(r * (u === 1 ? 1.03 : 1), phi), q = T.punkt(S, W), n = T.normale(S, W), h = u === 1 ? 0.004 : (art === 'stoff' ? 0.027 : 0.016) + dick * Math.sqrt(1 - Math.pow(r, 4) * 0.92), nn = n.clone().addScaledVector(q.p.clone().sub(T.punkt(s, w).p).normalize(), r * r * r * 0.9).normalize(); this.ecke(q.p, nn, q.kern, n.multiplyScalar(h), f, ART[art], [nr, S * 4.2, W * rr * 4.2], 0, u === 1 ? 0 : (1 - r) * Math.min(a, b) + 0.004, T.knochen); });
    for (let i = 0; i < stiche; i++) { const phi = (i + 0.3 + versatz) / stiche * 2 * Math.PI, [s1, w1] = ort(1 - lang * 0.55 / a, phi), [s2, w2] = ort(1 + lang * 0.4 / a, phi + 0.05); this.stich(T, s1, w1, s2, w2, garn, dicke, (art === 'stoff' ? 0.03 : 0.02) + dick * 0.5); }
  }
  // ein Stich: gebogener Faden zwischen zwei Punkten der Oberfläche
  stich(T, s1, w1, s2, w2, garn, r = 0.008, hoch = 0.02, da = 0) {
    const f = new THREE.Color(garn), A = T.punkt(s1, w1).p, B = T.punkt(s2, w2).p, m = T.punkt((s1 + s2) / 2, (w1 + w2) / 2), n = T.normale((s1 + s2) / 2, (w1 + w2) / 2), t = B.clone().sub(A).normalize(), q = t.clone().cross(n);
    this.gitter(6, 6, (u, v) => { const x = u * 2 - 1, rr = r * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - x * x * x * x))), phi = v * 2 * Math.PI, nn = q.clone().multiplyScalar(Math.cos(phi)).addScaledVector(n, Math.sin(phi)), p = A.clone().lerp(B, u).addScaledVector(n, hoch * (1 - x * x * x * x) - 0.004).addScaledVector(nn, rr); this.ecke(m.p, nn, m.kern, p.sub(m.p), f, ART.garn, [0, u * 3, v], da, 1, T.knochen); });
  }
  // Naht aus Stichen quer über eine Linie; kreuz: Kreuzstiche
  naht(T, s0, w0, s1, w1, garn, { ab = 0.052, lang = 0.062, r = 0.0078, kreuz = false } = {}) {
    if (kreuz) { r *= 0.8; ab *= 1.5; }
    let L = 0, v = T.punkt(s0, w0).p; for (let i = 1; i <= 24; i++) { const p = T.punkt(s0 + (s1 - s0) * i / 24, w0 + (w1 - w0) * i / 24).p; L += p.distanceTo(v); v = p; }
    const n = Math.max(2, Math.round(L / ab)), quer = Math.abs(s1 - s0) > 0.01; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, s = s0 + (s1 - s0) * u, w = w0 + (w1 - w0) * u, rr = Math.max(0.05, T.punkt(s, w).r), l = lang * (0.85 + 0.3 * zufall()) / 2, sch = 0.35 * l * (0.7 + 0.6 * zufall());
      const eins = (z) => (quer ? this.stich(T, s - z * sch, w - l / rr, s + z * sch, w + l / rr, garn, r) : this.stich(T, s - l, w - z * sch / rr, s + l, w + z * sch / rr, garn, r)); eins(1); if (kreuz) eins(-1); }
  }
  // Wattebausch, der ab dem Füllungsverlust „da“ aus der Naht quillt
  bausch(T, s, w, gross, da) {
    const q = T.punkt(s, w), n = T.normale(s, w), g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, f = new THREE.Color('#fff6e6'), k = zufall() * 9;
    for (let i = 0; i < p.count; i += 3) { const e = [0, 1, 2].map((j) => { const v = V(p.getX(i + j), p.getY(i + j), p.getZ(i + j)), h = 0.8 + 0.2 * Math.sin(v.x * 4 + k) * Math.sin(v.y * 4.4 + k * 2) + 0.14 * Math.sin(v.z * 5 + k) + 0.13 * Math.sin(v.x * 9 + k) * Math.sin(v.y * 10) * Math.sin(v.z * 9 + k); const nn = v.clone(); v.multiplyScalar(gross * h).addScaledVector(n, gross * 0.08); return this.ecke(q.p, nn, q.kern, v, f, ART.watte, [k, 0, 0], da, 1, T.knochen); }); this.i.push(...e); }
  }
  // einzelne Wattefaser, die aus dem Stoff steht
  faser(T, s, w, lang) {
    const q = T.punkt(s, w), n = T.normale(s, w), f = new THREE.Color('#fff4df'), d = V(zufall() - 0.5, zufall() - 0.5, zufall() - 0.5), e = d.clone().cross(n).normalize();
    this.gitter(5, 3, (u, v) => { const phi = v * 2 * Math.PI, nn = e.clone().multiplyScalar(Math.cos(phi)).addScaledVector(n, Math.sin(phi)), p = n.clone().multiplyScalar(0.01 + lang * u * (1 - 0.45 * u)).addScaledVector(d, lang * 1.7 * u * u).addScaledVector(nn, 0.0028 * (1 - 0.7 * u)); this.ecke(q.p, nn, q.kern, p, f, ART.watte, [0, 0, 0], 0, 1, T.knochen); });
  }
  // in die Bindehaltung einer Seite legen
  fertig(F, n) {
    const A = V(...F.arm.achse), B = V(...F.arm.breite), R = V(...F.arm.flaeche).negate(), m = n === 'l' ? 1 : -1, wo = (k) => F.knochen.findIndex((q) => q.name === `${k}_${n}`), H = F.knochen[wo('hand')].ort, H0 = V(Math.abs(H.x), H.y, H.z), g = new THREE.BufferGeometry(), N = this.n, si = new Uint8Array(N * 4), sg = new Float32Array(N * 4), P = this.a.position, E = F.knochen[wo('unterarm')].ort, elle = -V(Math.abs(E.x), E.y, E.z).distanceTo(H0);
    for (let i = 0; i < N; i++) { const x = P[i * 3], k = this.a.bein[i]; let b; if (k !== 'arm') b = [[wo(k), 1]]; else { const h = weich((x + 0.1) / 0.13), u = weich((x - elle + 0.08) / 0.16); b = [[wo('hand'), h], [wo('unterarm'), (1 - h) * u], [wo('arm'), (1 - h) * (1 - u)]]; } b.forEach(([j, w], q) => { si[i * 4 + q] = j; sg[i * 4 + q] = w; }); }
    for (const k of ['position', 'normal', 'kern', 'ab']) { const a = new Float32Array(this.a[k]); for (let i = 0; i < N; i++) { const v = A.clone().multiplyScalar(a[i * 3]).addScaledVector(B, a[i * 3 + 1]).addScaledVector(R, a[i * 3 + 2]); if (k === 'position') v.add(H0); a.set([v.x * m, v.y, v.z], i * 3); } g.setAttribute(k, new THREE.BufferAttribute(a, 3)); }
    for (const [k, z] of [['farbe', 4], ['stueck', 3], ['sonst', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(this.a[k]), z));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sg, 4));
    // Dreiecke nach außen drehen: Maßstab ist die Normale
    const I = this.i, p = g.attributes.position.array, o = g.attributes.ab.array, nn = g.attributes.normal.array, a = V(), b = V(), c = V(), hol = (v, i) => v.set(p[i * 3] + o[i * 3], p[i * 3 + 1] + o[i * 3 + 1], p[i * 3 + 2] + o[i * 3 + 2]); for (let i = 0; i < I.length; i += 3) { hol(a, I[i]); hol(b, I[i + 1]).sub(a); hol(c, I[i + 2]).sub(a); b.cross(c); let d = 0; for (let j = 0; j < 3; j++) d += b.x * nn[I[i + j] * 3] + b.y * nn[I[i + j] * 3 + 1] + b.z * nn[I[i + j] * 3 + 2]; if (d < 0) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } }
    g.setIndex(I); return g;
  }
}

const HINTEN = -1.05;   // so weit reicht der Arm vom Handgelenk zurück
const teile = () => {
  const arm = new Teil([HINTEN, 0, 0], [1, 0, 0], 0, [[0, 0.17, 0.17], [0.55, 0.16, 0.155], [0.86, 0.148, 0.14], [1.02, 0.128, 0.118], [1.14, 0.178, 0.142], [1.24, 0.186, 0.138], [1.3, 0.17, 0.125]], 0.075, 'arm');
  const finger = [-0.118, 0.002, 0.122].map((y, i) => new Teil([0.17, y, 0.004], [1, y * 1.1, 0.04], 0.75, [[0, 0.07, 0.068], [0.1, 0.069, 0.066], [0.14 + 0.03 * (i === 1), 0.066, 0.062]], 0.06, 'finger')), daumen = new Teil([0.02, 0.1, -0.02], [0.62, 0.8, -0.08], 0.3, [[0, 0.068, 0.066], [0.1, 0.07, 0.068], [0.16, 0.064, 0.06]], 0.058, 'daumen');
  return { arm, finger, daumen };
};
// Ort auf dem Unterarm für Nadel, Garnrolle, Armband: x längs vom Handgelenk, w in Grad (0 = Daumenseite, 90 = Handrücken, 270 = Handfläche)
export const aufArm = (F, n, x, grad) => { const T = teile().arm, s = x - HINTEN, q = T.punkt(s, grad * GRAD), N = T.normale(s, grad * GRAD), A = V(...F.arm.achse), B = V(...F.arm.breite), R = V(...F.arm.flaeche).negate(), m = n === 'l' ? 1 : -1, H = F.knochen.find((k) => k.name === 'hand_l').ort, um = (v) => { const r = A.clone().multiplyScalar(v.x).addScaledVector(B, v.y).addScaledVector(R, v.z); r.x *= m; return r; }; return { p: um(q.p).add(V(H.x * m, H.y, H.z)), n: um(N), laengs: um(V(1, 0, 0)), r: q.r, mitte: um(V(x, 0, 0)).add(V(H.x * m, H.y, H.z)) }; };

export function pfotenForm(F, n) {
  zz = n === 'l' ? 5 : 77; const S = new Sammler(), { arm, finger, daumen } = teile(), g = GRAD, links = n === 'l', a = (x) => x - HINTEN, bohne = (p) => 0.92 + 0.12 * Math.cos(2 * p) - 0.1 * Math.cos(p) * (Math.cos(p) > 0 ? 0.3 : 1);
  // Unterarm: Fell, dann eine Manschette aus zwei Stoffen, davor die Hand: Rücken Fell, Innenseite heller
  const N0 = a(-0.4), N1 = a(-0.15), ende = arm.lang - 0.002;
  S.tafel(arm, 0, N0, 0, 360 * g, { farbe: '#ffffff', naht: [0, 1, 0, 0], dicht: 0.03 });
  S.tafel(arm, N0, N1, -60 * g, 118 * g, { art: 'fell', farbe: '#ffe2b4' });
  S.tafel(arm, N0, N1, 118 * g, 300 * g, { art: 'stoff', nr: links ? JEANS : CORD, farbe: '#ffffff' });
  S.tafel(arm, N1, ende, 14 * g, 178 * g, { farbe: '#ffffff', naht: [1, 0, 1, 1] });
  S.tafel(arm, N1, ende, 178 * g, 374 * g, { farbe: '#fff3d8', naht: [1, 0, 1, 1] });
  S.naht(arm, N0, -60 * g, N0, 300 * g, links ? rot : blau, { lang: 0.075, r: 0.0088 }); S.naht(arm, N1, 0, N1, 360 * g, creme, { kreuz: links });
  S.naht(arm, N0, 118 * g, N1, 118 * g, gelb); S.naht(arm, N0, -60 * g, N1, -60 * g, links ? gruen : rot, { kreuz: true });
  S.naht(arm, N1, 14 * g, a(0.17), 14 * g, creme); S.naht(arm, N1, 178 * g, a(0.27), 178 * g, rot);
  // Finger: jeder ein eigenes Stück, der Ansatz ist vernäht
  const kleid = links ? [['fell', '#ffffff'], ['stoff', '#ffffff', KARO], ['fell', '#ffe2b4']] : [['stoff', '#ffffff', PUNKTE], ['fell', '#ffffff'], ['fell', '#ffe2b4']];
  finger.forEach((T, i) => { const [art, farbe, nr] = kleid[i]; S.tafel(T, 0, T.lang - 0.001, 0, 360 * g, { art, farbe, nr, naht: [0, 0, 0, 0], dicht: 0.013 }); S.naht(T, 0.088, 0, 0.088, 360 * g, [creme, rot, blau][(i + links) % 3], { ab: 0.05, lang: 0.056, r: 0.0068 }); S.flicken(T, 0.158, 270 * g, 0.045, 0.042, { art: 'filz', farbe: '#e3a07c', stiche: 8, lang: 0.026, dicke: 0.0046, dick: 0.012 }); });
  S.tafel(daumen, 0, daumen.lang - 0.001, 0, 360 * g, { art: links ? 'fell' : 'stoff', nr: CORD, farbe: '#ffffff', naht: [0, 0, 0, 0], dicht: 0.013 }); S.naht(daumen, 0.075, 0, 0.075, 360 * g, links ? blau : creme, { ab: 0.05, lang: 0.056, r: 0.0068 }); S.flicken(daumen, 0.155, 285 * g, 0.044, 0.04, { art: 'filz', farbe: '#e3a07c', stiche: 8, lang: 0.026, dicke: 0.0046 });
  // großer Ballen, ein Flicken auf dem Handrücken, einer am Arm
  S.flicken(arm, a(0.09), 272 * g, 0.085, 0.108, { art: 'filz', farbe: '#e3a07c', umriss: bohne, dick: 0.024, stiche: 15, garn: rot, lang: 0.04 });
  S.flicken(arm, a(0.07), (links ? 78 : 98) * g, 0.062, 0.07, { nr: links ? PUNKTE : JEANS, umriss: (p) => 1 / Math.pow(Math.abs(Math.cos(p)) ** 5 + Math.abs(Math.sin(p)) ** 5, 0.2), dreh: 0.25, stiche: 12, garn: links ? gelb : rot, dick: 0.003 });
  S.flicken(arm, a(-0.56), (links ? 35 : 60) * g, 0.075, 0.07, { nr: links ? KARO : STRICK, umriss: (p) => 1 / Math.pow(Math.abs(Math.cos(p)) ** 5 + Math.abs(Math.sin(p)) ** 5, 0.2), dreh: -0.3, stiche: 12, garn: creme, dick: 0.003 });
  // Watte: Fasern immer, Bäusche erst, wenn er leer wird
  for (let i = 0; i < 34; i++) { const T = i % 3 ? arm : i % 2 ? daumen : finger[i % 9 % 3], q = i % 4; T === arm ? S.faser(T, q < 1 ? N1 : q < 2 ? N0 : N0 + zufall() * 0.55, q < 2 ? zufall() * 6.28 : [14, 178, 118][i % 3] * g, 0.022 + 0.022 * zufall()) : S.faser(T, 0.09, zufall() * 6.28, 0.02 + 0.014 * zufall()); }
  for (const [T, s, w, r, da] of [[arm, N1, 40, 0.05, 0.58], [arm, a(-0.02), 14, 0.042, 0.66], [arm, N1, 330, 0.056, 0.6], [arm, N0, 20, 0.045, 0.62], [arm, a(-0.27), 118, 0.05, 0.68], [arm, a(0.1), 178, 0.045, 0.7], [arm, N1, 120, 0.05, 0.72], [arm, a(-0.28), -60, 0.052, 0.74], [finger[1], 0.09, 60, 0.032, 0.78], [daumen, 0.075, 60, 0.034, 0.76], [finger[2], 0.09, 0, 0.03, 0.84], [arm, N0, 300, 0.05, 0.8]]) S.bausch(T, s, w * g, r, da);
  return S.fertig(F, n);
}

export const pfotenWerte = () => ({ uLeer: { value: 0 }, uBeule: { value: 0 }, uGlut: { value: 0 }, uHand: { value: V() }, uAchse: { value: V() }, uFlach: { value: V() }, uBogen: { value: null } });
export function pfotenStoff(F, u, schalen = false) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 }), b = bogen(); u.uBogen.value = b.bild; u.uHand.value.copy(F.knochen.find((k) => k.name === 'hand_l').ort); u.uAchse.value.set(...F.arm.achse); u.uFlach.value.set(...F.arm.flaeche).negate();
  m.defines = { ...m.defines, COMIC_FIGUR: 1, COMIC_GLATT: 1, COMIC_HAUT: 1, ...(comicAus() ? {} : { COMIC_MEISTER: 1, COMIC_RAND: '0.18' }), ...(schalen ? { SCHALEN: 1 } : {}) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 kern, ab, stueck; attribute vec4 farbe; attribute vec2 sonst; varying vec3 vRuhe, vStueck, vNR; varying vec4 vFarbe; varying float vRand, vH, vTal;
#ifdef SCHALEN
attribute float schale;
#endif
uniform float uLeer, uBeule; uniform vec3 uHand, uAchse, uFlach;${RAUSCH}
// Füllung und Beulen: ort p mit Abstand k zur Mitte des Glieds
vec3 forme( vec3 p, vec3 k ) {
  vec3 q = vec3( abs( p.x ), p.yz ), o = p - k, F = vec3( uFlach.x * sign( p.x ), uFlach.yz ); float s = uLeer, l = length( k ) + 1e-5, laengs = dot( q - uHand, uAchse );
  float delle = smoothstep( 0.42, 0.78, fN( q * 8.0 + 3.0 ) ), falte = 0.5 + 0.5 * sin( laengs * 62.0 + 5.0 * fN( q * 7.0 ) + 2.0 * fN( q * 19.0 ) ); falte *= falte; float d1 = delle * smoothstep( 0.08, 0.4, s ), f1 = falte * smoothstep( 0.3, 0.6, s ); vTal = max( d1 * 0.8, f1 );
  float r = 1.0 + 0.03 * ( 1.0 - s ) - 0.1 * s - 0.2 * s * s - 0.36 * d1 * ( 1.0 - 0.3 * s ) - 0.18 * f1;
  float h = dot( k, F ); k -= F * h * 0.42 * smoothstep( 0.4, 0.95, s ); 
  float beule = smoothstep( 0.5, 0.74, fN( q * 11.0 + 40.0 ) );
  return o + k * r * ( 1.0 + 0.13 * uBeule ) + k / l * min( l, 0.1 ) * 0.42 * beule * uBeule;
}`).replace('#include <beginnormal_vertex>', `vec3 fertig = forme( position, kern ); vec3 objectNormal = normal;
      #ifdef SCHALEN
        vH = schale; fertig += normal * ( farbe.a < 0.5 ? 0.017 : 0.0 ) * schale;
      #else
        vH = 0.0;
      #endif
      float da = sonst.x > 0.0 ? smoothstep( sonst.x, sonst.x + 0.14, uLeer ) : 1.0; fertig += ab * da;
      if ( farbe.a < 1.5 || farbe.a > 3.5 ) { vec3 t1 = normalize( cross( normal, abs( normal.y ) < 0.9 ? vec3( 0, 1, 0 ) : vec3( 1, 0, 0 ) ) ), t2 = cross( normal, t1 ); vec3 f0 = forme( position, kern ), a1 = forme( position + 0.014 * t1, kern + 0.014 * t1 ) - f0, a2 = forme( position + 0.014 * t2, kern + 0.014 * t2 ) - f0; vec3 nn = cross( a1, a2 ); if ( dot( nn, nn ) > 1e-14 ) { nn = normalize( nn ); if ( dot( nn, normal ) > 0.1 ) objectNormal = nn; } }`)
      .replace('#include <begin_vertex>', `vRuhe = position + ab; vStueck = stueck; vFarbe = farbe; vRand = sonst.y; vNR = normal; vec3 transformed = fertig;
      #ifdef COMIC_MEISTER
        vCOrt = position; vCNorm = normal;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRuhe, vStueck, vNR; varying vec4 vFarbe; varying float vRand, vH, vTal; uniform float uLeer, uGlut; uniform vec3 uAchse; uniform sampler2D uBogen;${RAUSCH}${BUESCHEL}`)
      .replace('#include <color_fragment>', `
      vec3 p = vec3( abs( vRuhe.x ), vRuhe.yz ), grund = vFarbe.rgb; float art = floor( vFarbe.a + 0.5 ), rille = smoothstep( 0.016, 0.003, vRand );
      if ( art < 0.5 ) {   // kurzer Teddyplüsch
        vec3 nr = normalize( vec3( vNR.x * sign( vRuhe.x ), vNR.yz ) ), kd = normalize( uAchse - nr * dot( uAchse, nr ) + 0.3 * vec3( fN( p * 9.0 ) - 0.5, fN( p * 9.0 + 7.0 ) - 0.5, 0.0 ) ), bu = fBueschel( p, kd, nr, 0.056 );
        #ifdef SCHALEN
          if ( vRand < 0.012 || vH > smoothstep( 0.0, 0.16, bu.y ) * ( 0.45 + 0.65 * bu.x ) - 0.25 * fN( p * 210.0 ) ) discard;
        #endif
        float st = smoothstep( 0.1, 0.3, bu.x ) * 0.5 + smoothstep( 0.5, 0.62, bu.x ) * 0.5, abgewetzt = smoothstep( 0.62, 0.72, fN( p * 6.0 + 5.0 ) );
        vec3 h = mix( vec3( 0.56, 0.2, 0.012 ), vec3( 0.78, 0.33, 0.022 ), min( st * 2.0, 1.0 ) ); h = mix( h, vec3( 0.96, 0.48, 0.045 ), smoothstep( 0.45, 1.0, st ) ); h *= 0.9 + 0.2 * bu.z;
        h = mix( h, vec3( 0.8, 0.45, 0.13 ), 0.4 * abgewetzt );   // leicht abgenutzte Stellen
        grund = h * mix( vec3( 1.0 ), grund, 1.0 );
      } else if ( art < 1.5 ) {
        #ifdef SCHALEN
          discard;
        #endif
        vec2 t = vStueck.yz, k = fract( t ) * 0.92 + 0.04, z = vec2( mod( vStueck.x, 4.0 ), floor( vStueck.x / 4.0 ) ); grund *= textureGrad( uBogen, vec2( ( z.x + k.x ) / 4.0, 1.0 - ( z.y + k.y ) / 4.0 ), dFdx( t ) * 0.25, dFdy( t ) * 0.25 ).rgb * ( 0.84 + 0.3 * fN( p * 14.0 ) ) * 1.15;
      } else {
        #ifdef SCHALEN
          discard;
        #endif
        if ( art < 2.5 ) grund *= 0.86 + 0.2 * smoothstep( 0.1, 0.4, abs( fract( vStueck.y * 1.5 + vStueck.z ) - 0.5 ) );   // gedrehtes Garn
        else if ( art < 3.5 ) grund *= mix( vec3( 0.7, 0.58, 0.52 ), vec3( 1.0 ), smoothstep( 0.25, 0.6, 0.6 * fN( p * 34.0 + vStueck.x ) + 0.4 * fN( p * 110.0 ) ) );
        else grund *= 0.86 + 0.2 * fN( p * 60.0 ) + 0.1 * smoothstep( 0.5, 0.7, fN( p * 13.0 ) );
      }
      // Nahtgrube; ist er fast leer, klafft sie dunkel
      float offen = smoothstep( 0.72, 1.0, uLeer ) * smoothstep( 0.4, 0.6, fN( p * 9.0 + 20.0 ) ); grund *= 1.0 - 0.6 * rille; if ( art < 1.5 ) grund = mix( grund, vec3( 0.05, 0.012, 0.01 ), smoothstep( 0.034 * offen, 0.022 * offen, vRand ) * step( 0.01, offen ) );
      float glut = art < 1.5 ? exp( - vRand / 0.012 ) + 0.1 * exp( - vRand / 0.05 ) : 0.0;
      grund *= 1.0 - ( art < 1.5 || art > 3.5 ? 0.5 : 0.2 ) * vTal * vec3( 0.85, 1.0, 1.0 );   // Dellen und Falten liegen im Schatten
      diffuseColor.rgb = grund;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3( 1.0, 0.5, 0.1 ) * glut * uGlut;');
  };
  m.customProgramCacheKey = () => `buttonpfote-${schalen}`; return m;
}
