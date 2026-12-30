// Oris Papier: gefaltete Formen aus wenigen Flächen (Klinge, Kranich, Fuchs, Schildkröte, Flieger, Drachenteile) und ihre Stoffe.
import * as THREE from 'three';
export const WEISS = 0xf4ecd8, CREME = 0xe3d3b4, ROT = 0xd8301f, DUNKELROT = 0x9c1f1a, GOLD = 0xe8b64c;
const _c = new THREE.Color();
// Flächenliste → Geometrie mit Eckfarben und flachen Normalen. fluegel: wie stark eine Ecke mitschlägt
export class Blatt {
  constructor() { this.p = []; this.c = []; this.w = []; }
  drei(a, b, c, farbe, w = [0, 0, 0]) { _c.set(farbe); for (const [i, q] of [a, b, c].entries()) { this.p.push(...q); this.c.push(_c.r, _c.g, _c.b); this.w.push(w[i]); } return this; }
  vier(a, b, c, d, farbe, w = [0, 0, 0, 0]) { return this.drei(a, b, c, farbe, [w[0], w[1], w[2]]).drei(a, c, d, farbe, [w[0], w[2], w[3]]); }
  // beide Seiten gespiegelt an x = 0
  paar(a, b, c, farbe, w) { const s = (q) => [-q[0], q[1], q[2]]; return this.drei(a, b, c, farbe, w).drei(s(a), s(c), s(b), farbe, w && [w[0], w[2], w[1]]); }
  // schmale Goldkante von a nach b
  kante(a, b, breit = 0.01, farbe = GOLD, hoch = 0.003) { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, x = -dz / l * breit, z = dx / l * breit; return this.vier([a[0] - x, a[1] + hoch, a[2] - z], [a[0] + x, a[1] + hoch, a[2] + z], [b[0] + x, b[1] + hoch, b[2] + z], [b[0] - x, b[1] + hoch, b[2] - z], farbe); }
  fertig(faktor = 1) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('fluegel', new THREE.Float32BufferAttribute(this.w, 1));
    if (faktor !== 1) g.scale(faktor, faktor, faktor); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
}

// alle Formen blicken nach −z
export const FORM = {
  // Papierklinge: gefalteter Pfeil, Spitze vorn, roter Kiel, Goldgrat; 0,42 m
  klinge: () => new Blatt().paar([0, 0.012, -0.24], [0, 0.016, 0.1], [0.062, -0.012, 0.16], WEISS).paar([0, 0.012, -0.24], [0.062, -0.012, 0.16], [0.03, -0.02, 0.02], CREME).paar([0, 0.016, 0.1], [0.024, 0, 0.19], [0.062, -0.012, 0.16], ROT).kante([0, 0.013, -0.235], [0, 0.017, 0.1], 0.0045).fertig(),
  // Kranich, Spannweite rund 1 m
  kranich: () => new Blatt()
    .paar([0, 0.03, -0.16], [0.05, 0.02, 0.02], [0, -0.09, 0.02], WEISS).paar([0, 0.03, 0.2], [0, -0.09, 0.02], [0.05, 0.02, 0.02], CREME).paar([0, 0.03, -0.16], [0, 0.07, 0.02], [0.05, 0.02, 0.02], WEISS).paar([0, 0.07, 0.02], [0, 0.03, 0.2], [0.05, 0.02, 0.02], CREME)
    .paar([0.03, 0.04, -0.12], [0.03, 0.04, 0.12], [0.3, 0.12, -0.02], WEISS, [0, 0, 0.6]).paar([0.3, 0.12, -0.02], [0.03, 0.04, 0.12], [0.52, 0.08, 0.1], CREME, [0.6, 0, 1.1]).paar([0.03, 0.045, -0.12], [0.3, 0.125, -0.02], [0.52, 0.085, 0.1], WEISS, [0, 0.6, 1.1])
    .paar([0, 0.03, -0.14], [0.018, 0.02, -0.1], [0, 0.22, -0.32], WEISS).paar([0, 0.22, -0.32], [0.014, 0.19, -0.3], [0, 0.17, -0.42], ROT)
    .paar([0, 0.03, 0.16], [0.022, 0.02, 0.12], [0, 0.2, 0.42], WEISS).kante([0, 0.072, -0.1], [0, 0.072, 0.15], 0.008).fertig(),
  // Papierflieger, 1,7 m lang
  flieger: () => new Blatt()
    .paar([0, 0.02, -0.95], [0, 0.03, 0.75], [0.62, 0.1, 0.75], WEISS).paar([0, 0.021, -0.95], [0.1, 0.035, 0.75], [0.03, 0.032, 0.75], CREME).paar([0, 0.02, -0.95], [0, -0.24, 0.75], [0, 0.03, 0.75], ROT).paar([0.001, 0.02, -0.95], [0.05, -0.02, 0.75], [0, -0.24, 0.75], DUNKELROT)
    .paar([0.62, 0.1, 0.75], [0.5, 0.085, 0.42], [0.66, 0.24, 0.72], ROT).kante([0, 0.024, -0.93], [0.6, 0.104, 0.74], 0.01).kante([0, 0.024, -0.93], [-0.6, 0.104, 0.74], 0.01).kante([0, 0.034, -0.9], [0, 0.036, 0.75], 0.012).fertig(),
  fuchsleib: () => new Blatt()
    .paar([0, 0.55, -0.32], [0.13, 0.42, -0.2], [0, 0.56, 0.3], ROT).paar([0.13, 0.42, -0.2], [0.11, 0.4, 0.3], [0, 0.56, 0.3], ROT).paar([0.13, 0.42, -0.2], [0, 0.28, -0.12], [0.11, 0.4, 0.3], DUNKELROT).paar([0, 0.28, -0.12], [0, 0.34, 0.32], [0.11, 0.4, 0.3], DUNKELROT).paar([0, 0.56, 0.3], [0.11, 0.4, 0.3], [0, 0.34, 0.32], ROT).paar([0, 0.55, -0.32], [0, 0.28, -0.12], [0.13, 0.42, -0.2], WEISS).kante([0, 0.56, -0.3], [0, 0.565, 0.3], 0.012).fertig(),
  fuchskopf: () => new Blatt()   // um den Hals
    .paar([0, 0.1, 0.06], [0.14, 0.08, -0.03], [0, -0.03, -0.32], ROT).paar([0.14, 0.08, -0.03], [0.09, -0.05, -0.02], [0, -0.03, -0.32], WEISS).paar([0, -0.09, 0], [0, -0.03, -0.32], [0.09, -0.05, -0.02], WEISS).paar([0, 0.1, 0.06], [0.09, -0.05, 0.02], [0.14, 0.08, -0.03], DUNKELROT)
    .paar([0.03, 0.09, 0.01], [0.13, 0.08, 0], [0.12, 0.25, 0.03], ROT).paar([0.05, 0.095, -0.004], [0.115, 0.09, -0.012], [0.115, 0.2, 0.02], GOLD).paar([0, -0.02, -0.33], [0.018, -0.035, -0.29], [0, -0.05, -0.3], 0x2a1a1e).paar([0.045, 0.035, -0.14], [0.085, 0.05, -0.1], [0.07, 0.025, -0.115], 0x2a1a1e).fertig(),
  fuchsschwanz: () => new Blatt().paar([0, 0, 0], [0.1, 0.09, 0.28], [0, 0.15, 0.3], ROT).paar([0, 0, 0], [0, 0.02, 0.3], [0.1, 0.09, 0.28], DUNKELROT).paar([0, 0.15, 0.3], [0.1, 0.09, 0.28], [0, 0.22, 0.6], WEISS).paar([0, 0.02, 0.3], [0, 0.22, 0.6], [0.1, 0.09, 0.28], CREME).fertig(),
  fuchsbein: () => new Blatt().paar([0, 0.02, -0.05], [0, 0.02, 0.06], [0, -0.38, -0.02], ROT).drei([-0.03, 0, 0], [0.03, 0, 0], [0, -0.38, -0.02], DUNKELROT).paar([0, -0.24, 0.02], [0.02, -0.3, -0.02], [0, -0.4, -0.05], 0x33222a).fertig(),
  // Schildkröte: Panzer als halbe Kuppel nach vorn (Breite 3,8 m, Höhe 2,5 m), Kopf und Beine davor
  panzer() {
    const b = new Blatt(), P = (i, j) => { const w = (i / 8 - 0.5) * Math.PI * 1.06, h = j / 4, r = Math.cos(h * 1.25), kn = 1 + ((i + j) % 2 ? 0.05 : -0.03); return [Math.sin(w) * 1.95 * r * kn, 0.04 + Math.sin(h * Math.PI / 2) * 2.46, -Math.cos(w) * 1.35 * r * kn + 0.35]; };
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const f = (i + j) % 2, A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1); if (f) b.drei(A, B, C, WEISS).drei(A, C, D, j === 1 ? ROT : CREME); else b.drei(A, B, D, j === 2 ? ROT : CREME).drei(B, C, D, WEISS); }
    return b.fertig();
  },
  panzerkanten() {
    const p = FORM.panzer().attributes.position, L = []; for (let i = 0; i < p.count; i += 3) for (const [a, c] of [[0, 1], [1, 2], [2, 0]]) L.push(p.getX(i + a), p.getY(i + a), p.getZ(i + a), p.getX(i + c), p.getY(i + c), p.getZ(i + c));
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
  },
  kroetenkopf: () => new Blatt().paar([0, 0.2, 0.3], [0.17, 0.05, 0.1], [0, 0.08, -0.36], WEISS).paar([0.17, 0.05, 0.1], [0, -0.12, 0.1], [0, 0.08, -0.36], CREME).paar([0, 0.2, 0.3], [0, 0.06, 0.4], [0.17, 0.05, 0.1], CREME).paar([0.09, 0.105, -0.07], [0.13, 0.075, -0.02], [0.08, 0.06, -0.1], 0x2a1a1e).kante([0, 0.205, 0.28], [0, 0.085, -0.34], 0.014).fertig(1.3),
  kroetenbein: () => new Blatt().paar([0, 0.3, 0.12], [0.16, 0.24, 0], [0, 0, -0.2], CREME).paar([0.16, 0.24, 0], [0.12, 0, -0.02], [0, 0, -0.2], WEISS).fertig(1.4),
  // Drache: ein Glied (Länge 0,75, Querschnitt Raute mit Bauch), auf 1 m Dicke; Rückenkamm rot
  glied() {
    const b = new Blatt(), r = (s, z) => [[0, 0.5 * s, z], [0.42 * s, 0.16 * s, z], [0.34 * s, -0.3 * s, z], [0, -0.46 * s, z]], v = r(1.03, -0.34), h = r(0.9, 0.5);
    for (let i = 0; i < 3; i++) b.paar(v[i], v[i + 1], h[i], i === 2 ? CREME : WEISS).paar(v[i + 1], h[i + 1], h[i], i === 0 ? WEISS : CREME);
    b.paar([0, 0.53, -0.28], [0.03, 0.5, 0.2], [0, 0.86, 0.5], ROT).paar([0.435, 0.17, -0.345], [0.44, 0.12, -0.345], [0.02, 0.52, -0.35], GOLD).paar([0.435, 0.16, -0.345], [0.352, -0.31, -0.35], [0.43, 0.12, -0.35], GOLD); return b.fertig();
  },
  drachenkopf: () => new Blatt()
    .paar([0, 0.5, 0.35], [0.46, 0.3, 0.2], [0, 0.4, -0.35], WEISS).paar([0.46, 0.3, 0.2], [0.26, 0.24, -0.5], [0, 0.4, -0.35], WEISS).paar([0, 0.4, -0.35], [0.26, 0.24, -0.5], [0, 0.26, -1.35], WEISS).paar([0.26, 0.24, -0.5], [0.17, 0.1, -1.2], [0, 0.26, -1.35], CREME).paar([0.26, 0.24, -0.5], [0.24, 0.02, -0.45], [0.17, 0.1, -1.2], WEISS).paar([0, 0.26, -1.35], [0.17, 0.1, -1.2], [0, 0.06, -1.36], CREME)
    .paar([0.46, 0.3, 0.2], [0.42, -0.08, 0.25], [0.26, 0.24, -0.5], CREME).paar([0.42, -0.08, 0.25], [0.24, 0.02, -0.45], [0.26, 0.24, -0.5], CREME).paar([0.42, -0.08, 0.25], [0, -0.1, 0.3], [0.24, 0.02, -0.45], ROT).paar([0, 0.06, -1.36], [0.17, 0.1, -1.2], [0.24, 0.02, -0.45], ROT)
    .paar([0.18, 0.44, 0.05], [0.3, 0.38, 0.15], [0.55, 1.15, 0.95], GOLD).paar([0.36, 0.7, 0.48], [0.42, 0.74, 0.56], [0.72, 0.86, 0.7], GOLD).paar([0.46, 0.3, 0.2], [0.42, -0.05, 0.28], [0.95, 0.24, 0.85], ROT).paar([0.44, 0.1, 0.24], [0.4, -0.08, 0.28], [0.8, -0.1, 0.8], WEISS)
    .paar([0.06, 0.3, -1.12], [0.13, 0.22, -1.1], [0.1, 0.4, -1.02], ROT).kante([0, 0.41, -0.35], [0, 0.275, -1.3], 0.02).paar([0.13, 0.1, -1.18], [0.17, 0.09, -1.08], [0.14, -0.12, -1.14], 0xffffff).paar([0.2, 0.06, -0.8], [0.22, 0.05, -0.7], [0.2, -0.08, -0.76], 0xffffff).fertig(),
  drachenkiefer: () => new Blatt().paar([0, 0, 0.2], [0, 0, -1.15], [0.24, 0.03, 0], ROT).paar([0, -0.02, -1.15], [0, -0.16, 0], [0.24, 0.03, 0], WEISS).paar([0, -0.16, 0], [0, 0, 0.2], [0.24, 0.03, 0], CREME).paar([0.08, 0.02, -0.95], [0.12, 0.02, -0.85], [0.09, 0.17, -0.92], 0xffffff).paar([0, -0.14, -0.2], [0.05, -0.1, 0], [0, -0.6, 0.15], WEISS).fertig(),
  auge: () => new Blatt().paar([0.36, 0.33, -0.18], [0.27, 0.29, -0.42], [0.345, 0.23, -0.2], 0xffffff).fertig(),
  bein: () => new Blatt().paar([0, 0, -0.2], [0, 0, 0.25], [0.12, -0.6, 0.3], WEISS).paar([0, 0, -0.2], [0.12, -0.6, 0.3], [0, -0.62, 0.2], CREME).paar([0.02, -0.6, 0.28], [0.1, -0.62, 0.3], [0, -1.05, -0.15], WEISS).paar([0, -1.02, -0.1], [0.1, -1.0, -0.1], [0.16, -1.1, -0.45], GOLD).paar([0, -1.02, -0.1], [0.04, -1.0, -0.1], [0, -1.12, -0.5], GOLD).fertig(),
  blatt: () => new Blatt().vier([-0.5, 0, -0.5], [0.5, 0.04, -0.5], [0.5, 0, 0.5], [-0.5, 0.05, 0.5], 0xffffff).fertig(),
};
const lager = {}; export const form = (n) => lager[n] || (lager[n] = FORM[n]());

// Papier: matt, beide Seiten, ein Hauch Eigenlicht (es lässt Licht durch). schlag: Flügel und Blätter flattern im Eckenshader
export const uhr = { value: 0 };
export function papierStoff({ schlag = 0, schein = 0.14, deck = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: 0.86, metalness: 0, transparent: deck < 1, opacity: deck, depthWrite: deck >= 1 }); m.userData.schein = schein;
  m.onBeforeCompile = (s) => {
    s.uniforms.uUhr = uhr; s.uniforms.uSchein = { value: schein };
    if (schlag) s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute float fluegel; uniform float uUhr;\n#include <common>').replace('#include <begin_vertex>', `#include <begin_vertex>
      float ph = 0.0;
      #ifdef USE_INSTANCING
        ph = float(gl_InstanceID) * 1.7;
      #endif
      transformed.y += fluegel * sin(uUhr * ${schlag.toFixed(1)} + ph) * 0.34;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', 'uniform float uSchein;\n#include <common>').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uSchein;');
  };
  m.customProgramCacheKey = () => 'papier' + schlag; return m;
}
export const leuchtStoff = (farbe, deck = 1) => new THREE.MeshBasicMaterial({ color: farbe, toneMapped: false, transparent: deck < 1, opacity: deck, side: THREE.DoubleSide, depthWrite: deck >= 1 });

// Überzug für Gegner: goldene Faltlinien (1 bis 3), Glut wenn gefaltet, Papierweiß beim Flachfalten; durch: rötlicher Umriss durch Wände
export function faltStoff(durch) {
  return new THREE.ShaderMaterial({
    uniforms: { uUhr: uhr, uStand: { value: 0 }, uVoll: { value: 0 }, uWeiss: { value: 0 }, uAn: { value: 1 }, uOrt: { value: new THREE.Vector3() }, uH: { value: 1.8 }, uDreh: { value: 0 } }, transparent: true, depthWrite: false, depthTest: !durch, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false,
    vertexShader: 'varying vec3 vW, vN, vB; uniform vec3 uOrt; uniform float uDreh, uH; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vec3 p = w.xyz - uOrt; float c = cos(uDreh), s = sin(uDreh); vW = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c) / uH; vN = normalize(normalMatrix * normal); vec4 m = viewMatrix * w; vB = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: durch ? `uniform float uAn; varying vec3 vN, vB, vW; void main() { float r = 1.0 - abs(dot(normalize(vN), normalize(vB))); gl_FragColor = vec4(1.0, 0.3, 0.2, (0.16 + 0.6 * r * r) * uAn); }`
      : `uniform float uStand, uVoll, uWeiss, uUhr; varying vec3 vW, vN, vB;
      float linie(float d, float b) { float a = fwidth(d) * 0.8; return 1.0 - smoothstep(b, b + a, abs(d)); }
      void main() {
        float l = 0.0, h = 0.0;
        if (uStand > 0.5) { float d = vW.y - 0.62 + vW.x * 0.55; l = max(l, linie(d, 0.008)); h = max(h, 1.0 - smoothstep(0.0, 0.035, abs(d))); }
        if (uStand > 1.5) { float d = vW.y - 0.55 - vW.x * 0.7; l = max(l, linie(d, 0.008)); h = max(h, 1.0 - smoothstep(0.0, 0.035, abs(d))); }
        if (uStand > 2.5) { float d = min(abs(vW.y - 0.34 + vW.z * 0.5), abs(vW.y - 0.82 - vW.z * 0.4)); d = min(d, abs(vW.x + vW.z * 0.3)); l = max(l, linie(d, 0.008)); h = max(h, 1.0 - smoothstep(0.0, 0.035, d)); }
        float p = uVoll * (0.75 + 0.25 * sin(uUhr * 9.0));
        vec3 gold = vec3(0.9, 0.5, 0.08), f = mix(gold, vec3(1.0, 0.62, 0.1), l);
        float licht = 0.62 + 0.38 * abs(dot(normalize(vN), vec3(0.3, 0.8, 0.5)));
        float a = max(l, h * h * (0.2 + 0.3 * p));
        gl_FragColor = vec4(mix(f, vec3(0.95, 0.9, 0.8) * licht, uWeiss * (1.0 - l)), max(a, uWeiss * 0.94)); if (gl_FragColor.a < 0.01) discard;
      }`,
  });
}
