// Infinity, what you see besides the fight: the generator, the magnets, the marks over robots, the bosses' weapons. Draws only
// what infinityspiel.js and infinity_wunder.js hand over. Few, shared geometries, nothing is built during a fight.
import * as THREE from 'three';
import { bolzenNetz } from './schuss.js';
import { ZIELBILD } from './kampfbild.js';
import { MARKEN } from './infinity_wunder.js';
import { alsObjekt } from './modelle.js';

const NETZE = 96;
const stoff = (color, mehr = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.15, ...mehr });
const glut = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

ZIELBILD.magnet = () => {
  const o = new THREE.Group(), rot = stoff(0xd8352a), hell = stoff(0xe8edf4), licht = glut(0xff4fa0), b = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.17, 8, 16, Math.PI), rot); b.position.y = 1.35; o.add(b);
  for (const x of [-0.5, 0.5]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.35, 8), hell); s.position.set(x, 1.18, 0); o.add(s); } const f = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 0.7, 6), stoff(0x26314a)); f.position.y = 0.35; const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), licht); l.position.y = 0.95; o.add(f, l);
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

// a boss body: an AEGIS body made big, with something of its own on top (front +x)
const AUFSATZ = {
  schrott(o) { const g = stoff(0xd9a63a, { metalness: 0.5 }), K = o.teil && o.teil.kopf, y = K ? 0.3 : 2.68; for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283, z = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 4), g); z.position.set(Math.cos(w) * 0.34, y + 0.27, Math.sin(w) * 0.34); (K || o).add(z); } const r = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.22, 10), g); r.position.y = y; (K || o).add(r); },
  schaffner(o) { const K = o.teil && o.teil.kopf, y = K ? 0 : 1.72, b = stoff(0x2a3f7a), g = stoff(0xffc53d, { metalness: 0.4 }), m = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.16, 16), b), s = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.06, 16), g), v = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.34), b); m.position.y = y + 0.31; s.position.y = y + 0.22; v.position.set(0.24, y + 0.2, 0); (K || o).add(m, s, v);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glut(0x3ddc84)), H = o.teil && o.teil.unterarm_l; if (H) l.position.set(0.12, -0.34, 0); else l.position.set(0.35, 1.0, -0.5); (H || o).add(l); },   // the signal lamp in his hand
  architekt(o) { const w = glut(0xb8a0ff), K = o.teil && o.teil.kopf, y = K ? 0.5 : 2.2; for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.TorusGeometry(0.3 + i * 0.13, 0.018, 4, 4), w); q.position.y = y + i * 0.1; q.rotation.set(Math.PI / 2, 0, i * 0.5); (K || o).add(q); } const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 0.5), stoff(0xf4ecdc)); s.position.set(-0.32, 1.1, 0); o.add(s); },
};
export function bossFigur(wer, koerper, gross) {
  const w = new THREE.Group(), o = koerper; AUFSATZ[wer] && AUFSATZ[wer](o); o.scale.setScalar(gross); w.add(o); w.teil = o.teil || {}; const P = o.userData.pose; w.userData = { ...o.userData };
  if (P) w.userData.pose = (g, b, dt) => { o.position.set(0, 0, 0); P(g, b, dt); o.position.multiplyScalar(gross); };   // poses add to the height of the body
  return w;
}
// the echo: Funke's own body, all of it violet light. Without the model: a violet body of simple shapes
export function echoFigur(modell) {
  const o = new THREE.Group(); o.teil = {}; const koerper = stoff(0x4b2f8f, { emissive: 0x6a35d8, emissiveIntensity: 0.55 }), hell = glut(0xc79bff);
  if (modell) { const f = alsObjekt(modell, (art) => (/^(leucht|licht|glimm)/.test(art) ? hell : koerper)); f.rotation.y = Math.PI / 2; o.add(f);
    const T = f.teil; o.userData.pose = (g) => { const s = Math.sin(g.gang * 2.2) * Math.min(0.7, g.tempo * 0.12); if (T.bein_l) T.bein_l.rotation.x = s; if (T.bein_r) T.bein_r.rotation.x = -s; }; }   // models face +z, robots +x
  else { const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.0, 4, 10), koerper); k.position.y = 0.95; const v = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.3), hell); v.position.set(0.3, 1.6, 0); o.add(k, v); }
  return o;
}

export class Infinitybild {
  constructor(scene) {
    this.scene = scene; this.zeit = 0;
    // marks: a diamond over the head and a ring at the feet
    const M = (g) => { const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.95 }), NETZE); m.count = 0; m.frustumCulled = false; m.setColorAt(0, new THREE.Color()); scene.add(m); return m; };
    this.raute = M(new THREE.OctahedronGeometry(0.17)); this.fuss = M(new THREE.TorusGeometry(1, 0.06, 5, 24).rotateX(Math.PI / 2));
    this.band = bolzenNetz(10, [1.0, 0.3, 0.65], 0.7); scene.add(this.band.netz);
    // the echo's sun, rings on the ground
    this.sonne = M(new THREE.IcosahedronGeometry(1, 1)); this.huelle = M(new THREE.IcosahedronGeometry(1, 1)); this.huelle.material.opacity = 0.35; this.huelle.material.depthWrite = false;
    this.ring2 = M(new THREE.TorusGeometry(1, 0.035, 5, 40).rotateX(Math.PI / 2));
    // warnings on the ground: the whole area at once, a disc that fills it until the blow
    this.scheibe = M(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2)); this.scheibe.material.opacity = 0.34; this.scheibe.material.depthWrite = false; this.gefahren = [];
    this.axt = null; this.faden = []; this.kreisel = null; this.fs = null; this.wrack = M(new THREE.BoxGeometry(0.7, 0.45, 0.5));
    this._m = new THREE.Matrix4(); this._f = new THREE.Color(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3();
  }
  // everything that is only there for the fight (the comic pictures leave it out)
  alles() { return [this.raute, this.fuss, this.band.netz, this.sonne, this.huelle, this.ring2, this.scheibe, this.wrack, ...(this.axt ? [this.axt] : [])]; }
  // the axe of the hero as a model for the echo's throw: a function that makes one
  setzeAxt(mach) {
    const o = new THREE.Group(), a = mach && mach(), glutH = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 5, 22, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.75, toneMapped: false, depthWrite: false }));
    if (a) { a.position.y = -0.35; o.add(a); } else { const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), stoff(0x9a6a3c)), k = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.06), glut(0xffa03a)); k.position.set(0.2, 0.45, 0); o.add(s, k); }
    const d = this.axt = new THREE.Group(); d.add(o, glutH); o.scale.setScalar(1.25); d.visible = false; this.scene.add(d);
  }
  gefahr(x, z, r, dauer, farbe = 0xff3b20, y = 0) { if (this.gefahren.length < 44) this.gefahren.push({ x, z, r, dauer, farbe, y, t: 0 }); }
  // bosses: beams from the magnets, scrap that circles the Scrap King, the echo's sun and axe
  baender(L, g) { this.faden = L.map((m) => [m.x, 1.3, m.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z]); }
  schrott(g, f) { this.kreisel = g && f > 0.02 ? { g, n: Math.ceil(f * 14) } : null; }
  feindSonne(s) { this.fs = s; }
  feindAxt(w) { const a = this.axt; if (!a) return; a.visible = !!w; if (w) { a.position.set(w.x, 1.2, w.z); a.rotation.set(Math.PI / 2, 0, -this.zeit * 22); } }
  weg() { this.gefahren.length = 0; this.fs = this.kreisel = null; this.faden = []; this.feindAxt(null); this.schritt(0, null); }

  _effekte(t, dt) {
    let n = 0, r = 0;
    if (this.fs) { const f = this.fs; this._f.setHex(0xf0dcff); this._setze(this.sonne, n, f.x, 1.5, f.z, 0.8, t * 3); this._f.setHex(0x8a35ff); this._setze(this.huelle, n++, f.x, 1.5, f.z, 1.4, -t * 2); this._setze(this.ring2, r++, f.x, 0.14, f.z, 2.6, t); }
    let u = 0; this.gefahren = this.gefahren.filter((g) => (g.t += dt) < g.dauer);
    for (const g of this.gefahren) { if (u > NETZE - 3) break; this._f.setHex(g.farbe); this._setze(this.scheibe, u++, g.x, g.y + 0.1, g.z, g.r, 0); this._setze(this.scheibe, u++, g.x, g.y + 0.12, g.z, g.r * Math.min(1, g.t / g.dauer), 0); if (r < NETZE) this._setze(this.ring2, r++, g.x, g.y + 0.14, g.z, g.r, 0); } this._fertig(this.scheibe, u);
    let q = 0; if (this.kreisel) { const { g, n: m } = this.kreisel; for (; q < m; q++) { this._f.setHex([0x8a93a6, 0xb5482f, 0x3d5a8c, 0xd9a63a][q % 4]); const a = t * 1.6 + q * 2.4; this._setze(this.wrack, q, g.k.x + Math.cos(a) * (1.7 + q % 3 * 0.35), g.k.y + 0.6 + q % 5 * 0.55, g.k.z + Math.sin(a) * (1.7 + q % 3 * 0.35), 1 + q % 2 * 0.6, a * 2); } } this._fertig(this.wrack, q);
    this._fertig(this.sonne, n); this._fertig(this.huelle, n); this._fertig(this.ring2, r);
  }
  schritt(dt, gegner) {
    this.zeit += dt; const t = this.zeit; this._effekte(t, dt);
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
    for (const f of this.faden) if (b < this.band.n) this.band.setze(b++, ...f, 1.6);
    this.band.netz.visible = b > 0;
    for (; b < this.band.n; b++) this.band.aus(b); this.band.fertig();
  }
  _setze(M, i, x, y, z, g, w) { this._q.setFromAxisAngle(OBEN, w); M.setMatrixAt(i, this._m.compose(this._p.set(x, y, z), this._q, this._s.set(g, 1, g))); M.setColorAt(i, this._f); }
  _fertig(M, n) { M.count = n; M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; }
}
const OBEN = new THREE.Vector3(0, 1, 0);
