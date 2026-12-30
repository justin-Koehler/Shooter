// Oris gemaltes Papier: Bilder (Fasern, Tuschezeichnungen, goldene Säume) auf der Leinwand gemalt und Papier, das sich entlang
// echter Falzlinien faltet. Alles entsteht beim Start, nichts davon liegt im Download.
import * as THREE from 'three';
export const F = { elfenbein: '#F2E6CD', zinnober: '#BD3028', dunkelrot: '#741E29', gold: '#E5B653', hellgold: '#FFE29A', violett: '#241B35', tusche: '#211B26' };
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, ab = (x, a, b) => weich((x - a) / (b - a));

// Zufall mit festem Anfang: jedes Mal dasselbe Blatt
const wuerfel = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export function fasern(x, b, h, n = 260, stark = 0.1, saat = 7) {
  const r = wuerfel(saat); x.save(); x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const u = r() * b, v = r() * h, w = r() * 6.28, l = (0.03 + 0.09 * r()) * b; x.strokeStyle = r() < 0.5 ? `rgba(255,250,235,${stark * 1.3})` : `rgba(95,55,35,${stark})`; x.lineWidth = 0.6 + r() * 1.3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(w) * l * 0.5 + r() * 8, v + Math.sin(w) * l * 0.5, u + Math.cos(w + 0.5) * l, v + Math.sin(w + 0.5) * l); x.stroke(); }
  x.restore();
}
export const zug = (x, P, farbe, breit, zu = false) => { x.strokeStyle = farbe; x.lineWidth = breit; x.lineJoin = x.lineCap = 'round'; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); if (zu) x.closePath(); x.stroke(); };
export const flaeche = (x, P, farbe) => { x.fillStyle = farbe; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.fill(); };
// kleiner gefalteter Kranich als Strichzeichnung, Mitte (cx, cy), Größe s
export function kranichzug(x, cx, cy, s, farbe, breit) {
  const q = (L) => L.map(([a, b]) => [cx + a * s, cy + b * s]);
  zug(x, q([[-0.5, -0.12], [-0.12, 0.2], [0.16, 0.2], [0.5, -0.2], [0.02, 0.02], [-0.12, 0.2]]), farbe, breit); zug(x, q([[-0.02, 0.05], [-0.2, -0.48], [0.14, 0.02]]), farbe, breit); zug(x, q([[-0.5, -0.12], [-0.42, -0.2], [-0.62, -0.08]]), farbe, breit); zug(x, q([[-0.02, 0.05], [0.16, 0.2]]), farbe, breit * 0.7);
}
export function bild(b, h, malen, farbig = true) { const c = document.createElement('canvas'); c.width = b; c.height = h; malen(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); if (farbig) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export const malstoff = (map, mehr = {}) => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.14, flatShading: true, roughness: 0.88, metalness: 0, ...mehr });

// Papier aus Vielecken: jede Falz teilt sie an einer Linie und dreht eine Seite hoch. Falzen laufen nacheinander.
// falze: { p, r: Punkt und Richtung [x, z], w: Winkel }; die Seite rechts der umgekehrten Richtung klappt hoch
export class Falzpapier {
  constructor(ecken, falze, bildort = (x, z, seite) => [(x + 0.5) * 0.49 + 0.005 + (seite ? 0.5 : 0), 0.5 - z]) {
    this.falze = falze; let V = [{ p: ecken, u: ecken, zug: [] }];
    falze.forEach((f, k) => {
      const N = [], d = (q) => (q[0] - f.p[0]) * f.r[1] - (q[1] - f.p[1]) * f.r[0];
      for (const v of V) {
        const teil = (s) => { const p = [], u = []; v.p.forEach((a, i) => { const j = (i + 1) % v.p.length, b = v.p[j], da = d(a) * s, db = d(b) * s, ua = v.u[i], ub = v.u[j]; if (da >= -1e-6) { p.push(a); u.push(ua); } if ((da > 1e-6 && db < -1e-6) || (da < -1e-6 && db > 1e-6)) { const t = da / (da - db); p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); u.push([ua[0] + (ub[0] - ua[0]) * t, ua[1] + (ub[1] - ua[1]) * t]); } }); return p.length > 2 && Math.abs(p.reduce((A, a, i) => A + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) > 1e-6 ? { p, u } : null; };
        const mit = teil(1), fest = teil(-1); if (fest) N.push({ ...fest, zug: v.zug });
        if (mit) { const flach = Math.abs(f.w) > 2.5; N.push({ p: flach ? mit.p.map((q) => { const t = (q[0] - f.p[0]) * f.r[0] + (q[1] - f.p[1]) * f.r[1], l = f.r[0] ** 2 + f.r[1] ** 2; return [2 * (f.p[0] + f.r[0] * t / l) - q[0], 2 * (f.p[1] + f.r[1] * t / l) - q[1]]; }) : mit.p, u: mit.u, zug: [...v.zug, k] }); }
      }
      V = N;
    });
    this.stuecke = V; const D = this.ecken = [], uv = []; for (const v of V) for (let i = 1; i < v.u.length - 1; i++) for (const seite of [0, 1]) for (const e of seite ? [0, i, i + 1] : [0, i + 1, i]) { const [x, z] = v.u[e]; D.push({ x, z, zug: v.zug }); uv.push(...bildort(x, z, seite)); }
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(D.length * 3), 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(D.length * 3), 3)); this.geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); this.falte(falze.map(() => 0));
  }
  // q aus der flachen Lage an seinen gefalteten Ort; zug: welche Falzen ihn bewegen. zu: Falz, vor der ein Umschlag geschlossen bleibt, auch wenn er sonst (t.offen) wieder aufgeht
  _lege(q, zug, t) { for (const k of zug) { const f = this.falze[k], u = f.zu && zug.includes(f.zu) ? Math.min(1, t[k] / (t.offen || 1)) : t[k]; q.x -= f.p[0]; q.z -= f.p[1]; q.applyAxisAngle(_a.set(f.r[0], 0, f.r[1]).normalize(), f.w * u); q.x += f.p[0]; q.z += f.p[1]; if (Math.abs(f.w) > 2.5) q.y += 0.007 * Math.min(1, t[k] * 1.5); } return q; }
  // ein Punkt nahe der Mittellinie (Hörner, Kamm): nur die Falzen quer dazu bewegen ihn
  lege(q, t) { return this._lege(q, this.falze.map((f, k) => k).filter((k) => { const f = this.falze[k]; return f.r[1] === 0 && (q.z - f.p[1]) * f.r[0] < 0; }), t); }
  // t: je Falz 0 (offen) bis 1 (gefaltet)
  falte(t) { const P = this.geo.attributes.position.array; this.ecken.forEach((e, i) => { this._lege(_v.set(e.x, 0, e.z), e.zug, t).toArray(P, i * 3); }); this.t = t; this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); }
  // schmale Streifen entlang jeder Falz (für goldene Linien): { geo, ecken, falz }
  naehte(breit) {
    const E = [], K = [];
    for (const v of this.stuecke) {
      const m = v.u.reduce((a, q) => [a[0] + q[0] / v.u.length, a[1] + q[1] / v.u.length], [0, 0]), R = v.u.map((q) => [...q]), an = v.u.map(() => []);
      this.falze.forEach((f, k) => { const l = Math.hypot(...f.r); R.forEach((q, i) => { if (Math.abs((q[0] - f.p[0]) * f.r[1] - (q[1] - f.p[1]) * f.r[0]) / l < 1e-4) an[i].push(k); }); if (v.zug.includes(k) && Math.abs(f.w) > 2.5) R.forEach((q) => { const t = ((q[0] - f.p[0]) * f.r[0] + (q[1] - f.p[1]) * f.r[1]) / l ** 2; q[0] = 2 * (f.p[0] + f.r[0] * t) - q[0]; q[1] = 2 * (f.p[1] + f.r[1] * t) - q[1]; }); });
      v.u.forEach((a, i) => { const j = (i + 1) % v.u.length, b = v.u[j]; for (const k of an[i]) if (an[j].includes(k)) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [-(b[1] - a[1]) / l * breit, (b[0] - a[0]) / l * breit]; if ((m[0] - a[0]) * n[0] + (m[1] - a[1]) * n[1] < 0) n = [-n[0], -n[1]]; const c = [b[0] + n[0], b[1] + n[1]], d = [a[0] + n[0], a[1] + n[1]]; for (const q of [a, b, c, a, c, d]) { E.push({ x: q[0], z: q[1], zug: v.zug }); K.push(k); } } });
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(E.length * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(E.length * 4), 4)); return { geo, E, K };
  }
  naehteSetze(N, hell) { const P = N.geo.attributes.position.array, C = N.geo.attributes.color.array; N.E.forEach((e, i) => { this._lege(_v.set(e.x, 0, e.z), e.zug, this.t).toArray(P, i * 3); C[i * 4] = 1.25; C[i * 4 + 1] = 0.76; C[i * 4 + 2] = 0.24; C[i * 4 + 3] = hell[N.K[i]]; }); N.geo.attributes.position.needsUpdate = N.geo.attributes.color.needsUpdate = true; }
}
const _v = new THREE.Vector3(), _a = new THREE.Vector3();

// ---------- der Papierflieger: oben elfenbein, unten rot, goldene Spitze, Kranich in Tusche
const K = 0.055, SP = 0.29;
export class Flieger {
  constructor() {
    const Q = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], O = [0, -0.5];
    this.papier = new Falzpapier(Q, [{ p: O, r: [0.5, 0.5], w: 3.1 }, { p: O, r: [0.5, -0.5], w: 3.1 }, { p: O, r: [SP, 1], w: 3.08 }, { p: O, r: [SP, -1], w: 3.08 }, { p: [K, 0], r: [0, 1], w: -1.12 }, { p: [-K, 0], r: [0, -1], w: -1.12 }, { p: [0, 0], r: [0, 1], w: 1.2 }, { p: [0, 0], r: [0, -1], w: 1.2 }]);
    const t = bild(1024, 512, (x) => {
      const m = (q, s) => [(q[0] + 0.5) * 502 + 5 + s * 512, (q[1] + 0.5) * 512];
      x.fillStyle = F.elfenbein; x.fillRect(0, 0, 512, 512); x.fillStyle = F.zinnober; x.fillRect(512, 0, 512, 512);
      for (const s of [1, -1]) { const w = (a, b) => m([a * s, b], 1); flaeche(x, [w(0, -0.5), w(0.5, 0), w(0.5, 0.5), w(SP, 0.5)], '#EAD9B6'); zug(x, [w(0.5, 0), w(0.5, 0.5)], F.zinnober, 20); }
      fasern(x, 1024, 512, 520, 0.1);
      for (const s of [0, 1]) for (const v of [1, -1]) { const w = (a, b) => m([a * v, b], s); for (const [c, b] of [['rgba(60,30,25,0.10)', 16], ['rgba(60,30,25,0.42)', 2.5]]) { zug(x, [w(0, -0.5), w(0.5, 0)], c, b); zug(x, [w(0, -0.5), w(SP, 0.5)], c, b); zug(x, [w(K, -0.4), w(K, 0.5)], c, b); } }
      for (const s of [0, 1]) { x.fillStyle = F.gold; x.beginPath(); x.arc(...m([0, -0.5], s), 122, 0, Math.PI); x.fill(); x.strokeStyle = F.dunkelrot; x.lineWidth = 3; x.stroke(); }
      kranichzug(x, ...m([0.262, 0.23], 1), 62, F.tusche, 5); x.fillStyle = F.zinnober; x.fillRect(...m([-0.29, 0.2], 1), 22, 22); // nach dem Falten oben auf den Tragflächen
      kranichzug(x, ...m([0.155, 0.2], 0), 74, F.tusche, 5); x.fillStyle = F.zinnober; x.fillRect(...m([-0.19, 0.27], 0), 26, 26); zug(x, [m([-0.17, 0.05], 0), m([-0.13, 0.17], 0)], F.tusche, 5); zug(x, [m([-0.2, 0.11], 0), m([-0.1, 0.09], 0)], F.tusche, 4);
    });
    this.netz = new THREE.Mesh(this.papier.geo, malstoff(t)); this.u = -1; this.setze(0);
  }
  // u 0..1 wie im Auftrag: 20 % erste Diagonale, 40 % beide Ecken, 60 % Spitze, 80 % Tragflächen, 100 % fertig; schlag: Flügel heben
  setze(u, schlag = 0) { if (Math.abs(u - this.u) < 0.002 && u !== 1 && !schlag && !this.s) return; if (u === this.u && !schlag && !this.s) return; this.u = u; this.s = schlag; const f = ab(u, 0.62, 0.8); this.papier.falte([ab(u, 0.03, 0.2), ab(u, 0.22, 0.4), ab(u, 0.42, 0.52), ab(u, 0.49, 0.6), f - 0.45 * schlag, f - 0.45 * schlag, f, f]); }
}

// ---------- das Wunschpapier: ein Maskenbild (rot: Tusche, grün: Gold, blau: Fasern), der Stoff mischt Creme und Zinnober
const BR = 6, HO = 9;
export class Wunschpapier {
  constructor() {
    const g = this.geo = new THREE.PlaneGeometry(BR / HO, 1, BR, HO), maske = bild(256, 384, (x, b, h) => {
      x.fillStyle = '#000'; x.fillRect(0, 0, b, h); x.globalCompositeOperation = 'lighter'; const r = wuerfel(11);
      for (let i = 0; i < 900; i++) { const u = r() * b, v = r() * h, l = 14 + r() * 46; zug(x, [[u, v], [u + (r() - 0.5) * 22, v - l]], `rgba(0,0,255,${0.1 + 0.16 * r()})`, 1 + r() * 3); }
      x.strokeStyle = 'rgb(0,255,0)'; x.lineWidth = 5; x.strokeRect(11, 11, b - 22, h - 22); for (const [a, c] of [[[0, 128], [b, h - 0]], [[b, 128], [0, h]], [[0, 0], [b, h * 0.667]], [[b, 0], [0, h * 0.667]]]) zug(x, [a, c], 'rgb(0,90,0)', 3);
      kranichzug(x, b * 0.52, h * 0.52, 128, 'rgb(255,0,0)', 8); for (let i = 0; i < 3; i++) zug(x, [[b * 0.72, h * (0.76 + i * 0.045)], [b * 0.84, h * (0.755 + i * 0.045)]], 'rgb(255,0,0)', 5);
    }, false);
    this.w = { uFuell: { value: 1 }, uGold: { value: 1 }, uMaske: { value: maske } }; const s = this.stoff = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, flatShading: true, roughness: 0.85, map: maske, emissive: 0xffffff, emissiveIntensity: 0.13 }); this.netz = new THREE.Mesh(g, s);
    s.onBeforeCompile = (c) => { Object.assign(c.uniforms, this.w); c.fragmentShader = c.fragmentShader.replace('#include <common>', 'uniform float uFuell, uGold; uniform sampler2D uMaske; vec3 blatt;\n#include <common>').replace('#include <map_fragment>', `
      vec3 mk = texture2D( uMaske, vMapUv ).rgb; float saum = vMapUv.y * 0.75 + ( mk.b - 0.45 ) * 0.42, voll = smoothstep( saum - 0.05, saum + 0.05, uFuell * 1.3 - 0.22 );
      vec3 creme = vec3( 0.86, 0.76, 0.58 ) * ( 0.9 + 0.2 * mk.b ), rot = vec3( 0.50, 0.030, 0.021 ) * ( 0.78 + 0.5 * mk.b ); blatt = mix( creme, rot, voll ); blatt = mix( blatt, vec3( 0.78, 0.47, 0.09 ), mk.g * ( 0.45 + 0.55 * voll ) );
      blatt = mix( blatt, mix( vec3( 0.03, 0.02, 0.03 ), vec3( 0.95, 0.66, 0.2 ), uGold ), mk.r ); if ( !gl_FrontFacing ) blatt = mix( blatt, mix( creme, rot, voll ) * 0.55, 0.85 ); diffuseColor.rgb = blatt;`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= blatt * ( 1.0 + 2.5 * uGold * mk.r );'); };
    this.grund = g.attributes.position.array.slice(); this.knick = -1; this.setze(0);
  }
  // knick 0..1: die Ecken falten sich ein Stück weiter ein
  setze(knick) {
    if (Math.abs(knick - this.knick) < 0.004) return; this.knick = knick; const P = this.geo.attributes.position, B = this.grund, e = 1 / HO, w = 2.35 + 0.5 * knick;
    for (let i = 0; i < P.count; i++) {
      let x = B[i * 3], y = B[i * 3 + 1], z = 0; const d = (y - x - (0.5 + BR / HO / 2 - 2 * e)) / Math.SQRT2; if (d > 1e-4) { const c = d * (1 - Math.cos(w)) / Math.SQRT2; x += c; y -= c; z = Math.sin(w) * d + 0.012; }
      const d2 = (y + x - (0.5 + BR / HO / 2 - 2 * e)) / Math.SQRT2; if (d2 > 1e-4) z += Math.sin(1.5 * knick) * d2; P.setXYZ(i, x, y, z + 0.55 * x * x - 0.16 * (y + 0.5) ** 2);
    }
    P.needsUpdate = true; this.geo.computeVertexNormals();
  }
}
// oberstes Blatt des Stapels: 0 normal, 1 roter Rand (die letzten drei), 2 goldener Kranichstempel (das letzte)
export const stapelbild = (art) => bild(256, 256, (x, b) => {
  x.fillStyle = F.elfenbein; x.fillRect(0, 0, b, b); fasern(x, b, b, 300, 0.12, 5 + art); zug(x, [[0, 0], [b, b]], 'rgba(110,70,50,.22)', 3); zug(x, [[b, 0], [0, b]], 'rgba(110,70,50,.22)', 3); x.lineWidth = art ? 44 : 9; x.strokeStyle = art ? F.zinnober : F.dunkelrot; x.strokeRect(0, 0, b, b);
  if (art === 2) { x.fillStyle = F.gold; x.beginPath(); x.arc(b / 2, b / 2, 72, 0, 7); x.fill(); x.strokeStyle = F.dunkelrot; x.lineWidth = 4; x.stroke(); kranichzug(x, b / 2 + 4, b / 2 + 12, 96, F.dunkelrot, 8); }
});
// die Silhouette des Drachen, ein Schwung goldener Tusche
export const drachenbild = () => bild(512, 512, (x) => {
  const K = [[40, 480], [150, 478], [290, 440], [350, 360], [290, 285], [170, 265], [90, 200], [120, 110], [215, 70], [300, 92]], P = new THREE.CatmullRomCurve3(K.map(([a, b]) => new THREE.Vector3(a, b, 0))).getPoints(120).map((p) => [p.x, p.y]), n = P.length - 1;
  const L = [], R = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, t = i / n, d = 2 + 30 * Math.sin(Math.PI * Math.min(0.86, t * 0.92)) ** 0.7; L.push([p[0] + nx * d, p[1] + ny * d]); R.push([p[0] - nx * d, p[1] - ny * d]); if (i % 6 === 3 && t < 0.94) { zug(x, [L[i], [L[i][0] + nx * 17 - (b[0] - a[0]) / l * 13, L[i][1] + ny * 17 - (b[1] - a[1]) / l * 13]], F.gold, 6); } if (i % 5 === 0) zug(x, [[p[0] + nx * d * 0.7, p[1] + ny * d * 0.7], [p[0] + (b[0] - a[0]) / l * 10, p[1] + (b[1] - a[1]) / l * 10], [p[0] - nx * d * 0.7, p[1] - ny * d * 0.7]], 'rgba(229,182,83,.75)', 3.5); });
  flaeche(x, [...L, ...R.slice().reverse()], 'rgba(229,182,83,.16)'); zug(x, L, F.hellgold, 8); zug(x, R, F.gold, 6);
  const q = (A) => A.map(([a, b]) => [300 + a, 84 + b]); flaeche(x, q([[-10, -26], [30, -34], [70, -14], [122, -4], [128, 14], [70, 16], [112, 34], [50, 44], [-6, 32]]), 'rgba(229,182,83,.3)'); zug(x, q([[-10, -26], [30, -34], [70, -14], [122, -4], [128, 14], [70, 16], [112, 34], [50, 44], [-6, 32]]), F.hellgold, 8); zug(x, q([[22, -32], [-10, -62], [-52, -70]]), F.gold, 8); zug(x, q([[38, -30], [16, -70], [-16, -84]]), F.gold, 7); zug(x, q([[122, 8], [160, 34], [150, 76]]), F.gold, 4); zug(x, q([[40, -8], [58, -4]]), F.hellgold, 9);
  for (const [a, b] of [[320, 420], [118, 222]]) { zug(x, [[a, b], [a + 46, b + 30], [a + 30, b + 56]], F.gold, 8); for (const c of [-14, 2, 18]) zug(x, [[a + 30, b + 56], [a + 30 + c, b + 76]], F.gold, 5); }
});
