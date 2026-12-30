// Infinity, what you see besides the fight: portals with their preview, the stations of the quiet rooms, crystals, the
// generator, the marks over robots, helpers. Draws only what infinityspiel.js and infinity_wunder.js hand over. Few, shared
// geometries: portals, stations and helpers are there or hidden, nothing is built during a fight.
import * as THREE from 'three';
import { bolzenNetz } from './schuss.js';
import { ZIELBILD } from './kampfbild.js';
import { MARKEN } from './infinity_wunder.js';
import { alsObjekt } from './modelle.js';

const css = (f) => '#' + f.toString(16).padStart(6, '0');
const NETZE = 48, HELFER = 4;
const stoff = (color, mehr = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.15, ...mehr });
const glut = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

// words in the world: a dark plate with a coloured edge, readable from 25 m
function tafel(zeilen, farbe) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 220;
  const x = c.getContext('2d'), rahmen = farbe === 0x3a3350 ? '#8f7bd6' : css(farbe);
  x.fillStyle = 'rgba(12,16,30,0.88)'; x.strokeStyle = rahmen; x.lineWidth = 8; x.beginPath(); x.roundRect(6, 6, 500, 208, 22); x.fill(); x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const groesse = [40, 72, 36], y = [46, 108, 172], ton = [rahmen, '#ffffff', '#e6dfd0'];
  zeilen.forEach((t, i) => { let g = groesse[i]; do { x.font = `${i === 1 ? 800 : 600} ${g}px "Barlow Condensed", sans-serif`; g -= 2; } while (x.measureText(t).width > 470 && g > 16); x.fillStyle = ton[i]; x.fillText(t, 256, y[i]); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  s.scale.set(5, 2.15, 1); s.renderOrder = 9;
  return s;
}

const WIRBEL_V = 'varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }';
const WIRBEL_F = `uniform vec3 uFarbe; uniform float uZeit; varying vec2 vU;
void main() { float r = length( vU ); if ( r > 1.0 ) discard; float a = atan( vU.y, vU.x );
  float s = step( 0.5, fract( a * 0.955 + r * 2.2 - uZeit * 0.35 ) ), rand = smoothstep( 0.78, 0.98, r );
  vec3 c = mix( uFarbe * 0.45, uFarbe, s * 0.55 + rand ); gl_FragColor = vec4( c + rand * 0.25, 0.62 + 0.3 * rand ); }`;

ZIELBILD.kristall = () => {
  const o = new THREE.Group(), m = stoff(0x5fe6ff, { emissive: 0x1aa0d0, emissiveIntensity: 0.9, flatShading: true });
  for (const [x, z, h, n] of [[0, 0, 1.6, 0.06], [0.32, 0.1, 1.0, 0.35], [-0.28, 0.2, 0.85, -0.3], [0.05, -0.32, 0.7, 0.1]]) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.24, h, 5), m); k.position.set(x, h / 2, z); k.rotation.z = -n; o.add(k); }
  return o;
};
ZIELBILD.generator = () => {
  const o = new THREE.Group(), dunkel = stoff(0x26314a), gelb = stoff(0xffc53d), licht = glut(0x5fe6ff);
  const t = (g, m, y) => { const k = new THREE.Mesh(g, m); k.position.y = y; o.add(k); return k; };
  t(new THREE.CylinderGeometry(1.05, 1.2, 0.4, 8), dunkel, 0.2); t(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 12), licht, 1.2);
  t(new THREE.CylinderGeometry(0.95, 0.75, 0.35, 8), gelb, 2.2); t(new THREE.SphereGeometry(0.35, 12, 8), licht, 2.55);
  for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2 + 0.4, k = t(new THREE.BoxGeometry(0.18, 1.8, 0.18), gelb, 1.2); k.position.x = Math.cos(w) * 0.8; k.position.z = Math.sin(w) * 0.8; }
  return o;
};

// a tiny cleaning robot with a broom and very large eyes: the false boss
export function putzroboter() {
  const o = new THREE.Group(); o.teil = {}; const weiss = stoff(0xf4ecdc), blau = stoff(0x2f7fd0), dunkel = glut(0x10131c), auge = glut(0x8dfaff);
  const t = (g, m, x, y, z) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = true; o.add(k); return k; };
  t(new THREE.SphereGeometry(0.3, 16, 12), weiss, 0, 0.38, 0); t(new THREE.CylinderGeometry(0.31, 0.31, 0.1, 16), blau, 0, 0.3, 0);
  t(new THREE.BoxGeometry(0.12, 0.22, 0.4), dunkel, 0.23, 0.46, 0); for (const z of [-0.1, 0.1]) t(new THREE.SphereGeometry(0.065, 10, 8), auge, 0.29, 0.47, z);
  const stiel = t(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), stoff(0x9a6a3c), 0.25, 0.42, 0.32); stiel.rotation.z = 0.5;
  t(new THREE.BoxGeometry(0.12, 0.14, 0.3), stoff(0xffc53d), 0.44, 0.08, 0.32); for (const z of [-0.2, 0.2]) { const r = t(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 12), dunkel, 0, 0.1, z); r.rotation.x = Math.PI / 2; }
  return o;
}
// the echo: Funke's own body, all of it violet light. Without the model: a violet body of simple shapes
export function echoFigur(modell) {
  const o = new THREE.Group(); o.teil = {}; const koerper = stoff(0x4b2f8f, { emissive: 0x6a35d8, emissiveIntensity: 0.55 }), hell = glut(0xc79bff);
  if (modell) { const f = alsObjekt(modell, (art) => (/^(leucht|licht|glimm)/.test(art) ? hell : koerper)); f.rotation.y = Math.PI / 2; o.add(f);
    const T = f.teil; o.userData.pose = (g) => { const s = Math.sin(g.gang * 2.2) * Math.min(0.7, g.tempo * 0.12); if (T.bein_l) T.bein_l.rotation.x = s; if (T.bein_r) T.bein_r.rotation.x = -s; }; }   // models face +z, robots +x
  else { const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.0, 4, 10), koerper); k.position.y = 0.95; const v = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.3), hell); v.position.set(0.3, 1.6, 0); o.add(k, v); }
  return o;
}

function stand(art) {
  const o = new THREE.Group(), t = (g, m, x, y, z) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = true; o.add(k); return k; };
  if (art === 'haendler') {   // a small bodega counter with a striped awning, the traveller behind it
    const holz = stoff(0x8a5a34), rot = stoff(0xd8483a), weiss = stoff(0xf4ecdc), mantel = stoff(0x2c2350);
    t(new THREE.BoxGeometry(2.6, 1.0, 0.8), holz, 0, 0.5, 0.6); t(new THREE.BoxGeometry(2.8, 0.1, 1.0), weiss, 0, 1.05, 0.6);
    for (const x of [-1.3, 1.3]) t(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), holz, x, 1.3, 1.0);
    for (let i = 0; i < 7; i++) { const s = t(new THREE.BoxGeometry(0.4, 0.06, 1.7), i % 2 ? weiss : rot, -1.2 + i * 0.4, 2.6, 0.5); s.rotation.x = 0.22; }
    t(new THREE.ConeGeometry(0.5, 1.6, 10), mantel, 0, 0.9, -0.3); t(new THREE.SphereGeometry(0.26, 12, 10), mantel, 0, 1.75, -0.3);
    for (const x of [-0.09, 0.09]) t(new THREE.SphereGeometry(0.04, 6, 6), glut(0xffd36a), x, 1.77, -0.06);
    for (const [x, f] of [[-0.8, 0x5fe6ff], [0, 0xb56bff], [0.8, 0xffc53d]]) t(new THREE.OctahedronGeometry(0.17), glut(f), x, 1.35, 0.6);
  } else if (art === 'opfer') {   // a black altar, a violet flame
    const stein = stoff(0x1d1a2b), gold = stoff(0xd9a63a, { metalness: 0.5, roughness: 0.4 });
    t(new THREE.CylinderGeometry(1.5, 1.7, 0.3, 6), stein, 0, 0.15, 0); t(new THREE.CylinderGeometry(0.6, 0.9, 0.9, 6), stein, 0, 0.75, 0); t(new THREE.TorusGeometry(0.62, 0.05, 6, 24), gold, 0, 1.2, 0).rotation.x = Math.PI / 2;
    t(new THREE.ConeGeometry(0.32, 1.1, 8), glut(0xa45cff), 0, 1.75, 0); t(new THREE.ConeGeometry(0.17, 0.7, 8), glut(0xf0dcff), 0, 1.6, 0);
  } else {   // healing: a green light column with a cross
    const weiss = stoff(0xf4ecdc), gruen = glut(0x3ddc84);
    t(new THREE.CylinderGeometry(1.2, 1.4, 0.25, 20), weiss, 0, 0.12, 0); t(new THREE.TorusGeometry(1.15, 0.07, 6, 32), gruen, 0, 0.27, 0).rotation.x = Math.PI / 2;
    t(new THREE.BoxGeometry(0.3, 1.1, 0.3), gruen, 0, 2.0, 0); t(new THREE.BoxGeometry(1.1, 0.3, 0.3), gruen, 0, 2.0, 0);
  }
  return o;
}

export class Infinitybild {
  constructor(scene) {
    this.scene = scene; this.zeit = 0; this.stationen = {}; this.offen = [];
    // portals
    const ring = new THREE.TorusGeometry(1.45, 0.13, 8, 40), flaeche = new THREE.CircleGeometry(1.42, 40);
    this.tore = [0, 1, 2].map(() => {
      const o = new THREE.Group(), R = new THREE.Mesh(ring, glut(0xffffff)), F = new THREE.Mesh(flaeche, new THREE.ShaderMaterial({ uniforms: { uFarbe: { value: new THREE.Color() }, uZeit: { value: 0 } }, vertexShader: WIRBEL_V, fragmentShader: WIRBEL_F, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      R.position.y = F.position.y = 1.6; o.add(R, F); o.visible = false; scene.add(o);
      return { o, R, F, tafel: null };
    });
    // marks: a diamond over the head and a ring at the feet
    const M = (g) => { const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.95 }), NETZE); m.count = 0; m.frustumCulled = false; m.setColorAt(0, new THREE.Color()); scene.add(m); return m; };
    this.raute = M(new THREE.OctahedronGeometry(0.17)); this.fuss = M(new THREE.TorusGeometry(1, 0.06, 5, 24).rotateX(Math.PI / 2));
    this.band = bolzenNetz(10, [1.0, 0.3, 0.65], 0.7); scene.add(this.band.netz);
    this.helfer = M(new THREE.IcosahedronGeometry(0.28, 0)); this.spuren = [];
    this.schuesse = bolzenNetz(24, [0.7, 0.5, 1.0], 0.5); scene.add(this.schuesse.netz);
    this._m = new THREE.Matrix4(); this._f = new THREE.Color(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3();
  }
  // L: [{ x, z, farbe, zeilen: [colour name, room, reward] }]; empty: closed
  portale(L) {
    this.tore.forEach((T, i) => {
      const p = L[i]; T.o.visible = !!p;
      if (T.tafel) { T.o.remove(T.tafel); T.tafel.material.map.dispose(); T.tafel.material.dispose(); T.tafel = null; }
      if (!p) return;
      T.o.position.set(p.x, 0, p.z); T.R.material.color.setHex(p.farbe === 0x3a3350 ? 0x8f7bd6 : p.farbe); T.F.material.uniforms.uFarbe.value.setHex(p.farbe);
      T.tafel = tafel(p.zeilen, p.farbe); T.tafel.position.y = 4.3; T.o.add(T.tafel);
    });
  }
  station(art, x, z) {
    for (const o of Object.values(this.stationen)) o.visible = false;
    if (!art) return;
    let o = this.stationen[art];
    if (!o) { o = this.stationen[art] = stand(art); this.scene.add(o); }
    o.position.set(x, 0, z); o.visible = true; this.dreh = art === 'haendler';
  }
  // a helper's or a card's extra round
  strahl(ax, ay, az, bx, by, bz) { this.spuren.push([ax, ay, az, bx, by, bz, 0.12]); if (this.spuren.length > this.schuesse.n) this.spuren.shift(); }
  weg() { this.portale([]); this.station(null); this.spuren.length = 0; this.schritt(0, null, null, null); }

  schritt(dt, wunder, gegner, k) {
    this.zeit += dt; const t = this.zeit;
    for (const T of this.tore) if (T.o.visible && k) { T.o.rotation.y = Math.atan2(k.x - T.o.position.x, k.z - T.o.position.z); T.F.material.uniforms.uZeit.value = t; T.R.scale.setScalar(1 + 0.02 * Math.sin(t * 3)); }
    if (k) for (const o of Object.values(this.stationen)) if (o.visible && this.dreh) o.rotation.y = Math.atan2(k.x - o.position.x, k.z - o.position.z);
    let n = 0, b = 0;
    if (gegner) for (const g of gegner) {
      if (!g.marken || g.leben <= 0) continue;
      for (let i = 0; i < g.marken.length && n < NETZE; i++, n++) {
        this._f.setHex(MARKEN[g.marken[i]].farbe);
        const s = (i - (g.marken.length - 1) / 2) * 0.45;
        this._setze(this.raute, n, g.k.x + s, g.k.y + g.a.h + 0.75 + 0.06 * Math.sin(t * 4 + g.nr), g.k.z, 1, t * 2);
        this._setze(this.fuss, n, g.k.x, g.k.y + 0.12, g.k.z, g.a.r + 0.35 + i * 0.2, 0);
      }
      if (g.band && g.band.leben > 0 && g.nr < g.band.nr && b < this.band.n) this.band.setze(b++, g.k.x, g.k.y + g.a.h * 0.6, g.k.z, g.band.k.x, g.band.k.y + g.band.a.h * 0.6, g.band.k.z, 0.9);
    }
    for (const M of [this.raute, this.fuss]) this._fertig(M, n);
    this.band.netz.visible = b > 0;
    for (; b < this.band.n; b++) this.band.aus(b); this.band.fertig();
    const H = wunder ? wunder.helfer : []; let h = 0;
    for (const x of H.slice(0, HELFER)) { this._f.setHex(x.art === 'turm' ? 0xffc53d : x.art === 'geist' ? 0x7dffb0 : 0xff9a3d); this._setze(this.helfer, h++, x.x, x.y + 0.1 * Math.sin(t * 5 + h), x.z, 1, t * 3); }
    this._fertig(this.helfer, h);
    let s = 0;
    this.spuren = this.spuren.filter((x) => (x[6] -= dt) > 0);
    for (const x of this.spuren) this.schuesse.setze(s++, x[0], x[1], x[2], x[3], x[4], x[5], x[6] * 9);
    this.schuesse.netz.visible = s > 0;
    for (; s < this.schuesse.n; s++) this.schuesse.aus(s); this.schuesse.fertig();
  }
  _setze(M, i, x, y, z, g, w) { this._q.setFromAxisAngle(OBEN, w); M.setMatrixAt(i, this._m.compose(this._p.set(x, y, z), this._q, this._s.set(g, 1, g))); M.setColorAt(i, this._f); }
  _fertig(M, n) { M.count = n; M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; }
}
const OBEN = new THREE.Vector3(0, 1, 0);
