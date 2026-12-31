// Patchs Anzeige an der Figur (Ich-Sicht): Nagelmagazin und Klappgeschütze am Nagler; auf dem linken Unterarm Mech-Teile, goldener Knopf,
// Heilerstation und Gesicht, am Handschuh der Magnet. Zeigt nur Werte an, die Regeln stehen in patch.js und patchhaft.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PATCH } from './patch.js';
import { Display } from './patchgesicht.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => { t = kl(t); return t * t * (3 - 2 * t); };
const WEISS = '#e9dfc9', ORANGE = '#ff7a1f', DUNKEL = '#2a2d33', BLAU = '#283d54', SCHWARZ = '#17191d', STAHL = '#b9c4cf', KUPFER = '#c9803c', GOLD = '#ffc23a', MINT = '#42f5be', ROT = '#e8432e';
const _q = new THREE.Quaternion(), _c = new THREE.Color();

// ---------- Bauformen mit Kantenwert (aKante) für den bemalten Lack aus patchbild.js
const fertig = (g, farbe, kante = null, unten = 0) => {
  const n = g.attributes.position.count, F = new Float32Array(n * 3), K = new Float32Array(n), c = new THREE.Color(farbe), p = g.attributes.position; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = Math.max(1e-6, g.boundingBox.max.y - y0);
  for (let i = 0; i < n; i++) { const s = 1 - unten * (1 - (p.getY(i) - y0) / h); F.set([c.r * s, c.g * s, c.b * s], i * 3); K[i] = kante ? kante(i) : 0; }   // unten: gemalter Schatten zum Fuß hin
  g.setAttribute('color', new THREE.BufferAttribute(F, 3)); g.setAttribute('aKante', new THREE.BufferAttribute(K, 1)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g;
};
// Platte mit runden Kanten
function platte(b, h, t, farbe, r = 0.004, unten = 0.25) {
  const g = new THREE.BoxGeometry(2, 2, 2, 6, 6, 6), p = g.attributes.position, nn = g.attributes.normal, H = [b / 2, h / 2, t / 2], q = [], k = new Float32Array(p.count); r = Math.min(r, ...H.map((x) => x * 0.98));
  const ort = (u, H) => { const i = Math.round((u + 1) * 3); return [-H, -H + r * 0.3, -H + r, 0, H - r, H - r * 0.3, H][i]; };
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map((u, j) => ort(u, H[j])), in_ = v.map((x, j) => kl(x, -H[j] + r, H[j] - r)), d = V(...v.map((x, j) => x - in_[j])); k[i] = d.toArray().filter((x) => Math.abs(x) > 1e-6).length > 1 ? 1 : 0; if (d.lengthSq() < 1e-12) d.set(nn.getX(i), nn.getY(i), nn.getZ(i)); d.normalize(); p.setXYZ(i, in_[0] + d.x * r, in_[1] + d.y * r, in_[2] + d.z * r); nn.setXYZ(i, d.x, d.y, d.z); q.push(0); }
  return fertig(g, farbe, (i) => k[i], unten);
}
// Drehteil um y; profil: [Radius, y]
const dreh = (profil, farbe, n = 20) => { const P = [], K = []; profil.forEach(([r, y], i) => { P.push(new THREE.Vector2(r, y)); K.push(i > 0 && i < profil.length - 1 ? 1 : 0); }); const flach = []; P.forEach((v, i) => { flach.push(v); }); const g = new THREE.LatheGeometry(flach, n), g2 = g.toNonIndexed(); const kk = (i) => K[Math.round((g.index.array[i]) % P.length)] * 0.8; g2.computeVertexNormals(); return fertig(g2, farbe, kk); };
const walze = (r, h, farbe, f = 0.003, n = 20) => dreh([[0.0001, -h / 2], [r - f, -h / 2], [r, -h / 2 + f], [r, h / 2 - f], [r - f, h / 2], [0.0001, h / 2]], farbe, n);
const press = (form, tiefe, farbe, f = 0.002, löcher = null) => { if (löcher) form.holes.push(löcher); const g = new THREE.ExtrudeGeometry(form, { depth: tiefe, bevelSize: f, bevelThickness: f, bevelSegments: 2, curveSegments: 10 }); const n = g.attributes.normal; return fertig(g, farbe, (i) => (Math.abs(n.getZ(i)) > 0.2 && Math.abs(n.getZ(i)) < 0.97 ? 1 : 0)); };
const an = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), _q.setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
const RX = Math.PI / 2;
const schraube = (x, y, z, r = 0.0048) => [an(walze(r, 0.004, '#8d99a5', 0.0012, 8), x, y, z, RX), an(platte(r * 1.5, r * 0.4, 0.002, '#1d2127', 0.0003, 0), x, y, z + 0.0018, 0, 0, 0.6 + x * 40)];
const herzform = (s) => { const f = new THREE.Shape(); f.moveTo(0, -0.52 * s); f.bezierCurveTo(-0.72 * s, -0.02 * s, -0.55 * s, 0.52 * s, -0.24 * s, 0.48 * s); f.bezierCurveTo(-0.08 * s, 0.46 * s, 0, 0.34 * s, 0, 0.26 * s); f.bezierCurveTo(0, 0.34 * s, 0.08 * s, 0.46 * s, 0.24 * s, 0.48 * s); f.bezierCurveTo(0.55 * s, 0.52 * s, 0.72 * s, -0.02 * s, 0, -0.52 * s); return f; };

export class Patchanzeige {
  // waffe: Nagler mit seinen Teilen, arm: Gruppe vor der Kamera, stoff(art): bemalte Werkstoffe
  constructor({ waffe, arm, stoff }) {
    this.stoffe = stoff; this.W = waffe; this.arm = arm; this.stand = {}; this.t = 0; this.klappe = 0; this.traurig = 0; this.sprung = 0; this.geste = 9; this.still = 0; this.buddys = []; this.rast = [1, 1, 1]; this.turm = []; this.magnet = 0; this.warBereit = false;
    if (waffe) { this._magazin(); this._tuerme(3); } this._arm();
    for (const g of [waffe, arm]) if (g) g.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
  }
  // feste Teile je Werkstoff zu einem Netz
  _bau(ziel, teile) { for (const art in teile) { const L = teile[art].flat(); if (!L.length) continue; const m = new THREE.Mesh(mergeGeometries(L), this.stoffe(art)); m.frustumCulled = false; ziel.add(m); } return ziel; }
  _licht(g, farbe) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: farbe, toneMapped: false })); m.material.defines = { COMIC_GLATT: 1 }; m.frustumCulled = false; return m; }

  // ---------- am Nagler. x vorn, y oben, -z zum Spieler
  _magazin() {
    const alt = this.W.teil.magazin, g = this.mag = new THREE.Group(); if (!alt) return; for (const k of [...alt.children]) if (k.isMesh) k.visible = false; alt.add(g); g.position.set(0.0, -0.022, -0.012); g.rotation.z = -0.1;
    const B = 0.236, H = 0.112, T = 0.05;
    this._bau(g, { lack: [an(platte(B + 0.022, 0.02, T + 0.018, ORANGE, 0.005), 0, H / 2 + 0.004, 0), an(platte(0.016, H, T + 0.012, WEISS, 0.004), -B / 2 - 0.003, 0, 0), an(platte(0.016, H, T + 0.012, WEISS, 0.004), B / 2 + 0.003, 0, 0)], panzer: [an(platte(B + 0.026, 0.018, T + 0.02, DUNKEL, 0.005), 0, -H / 2 - 0.004, 0), an(platte(B - 0.004, 0.005, T * 0.7, '#3a4048', 0.001), 0, 0, 0)], metall: [[-1, 1].flatMap((s) => [1, -1].flatMap((o) => { const S = schraube(0, 0, 0); return S.map((q) => an(q, s * (B / 2 + 0.003), o * 0.036, -T / 2 - 0.007, 0, Math.PI, 0)); }))] });
    const grund = this._licht(new THREE.BoxGeometry(B, H, 0.003), '#0d131b'); grund.position.z = T / 2 - 0.004; g.add(grund);
    const stift = mergeGeometries([an(walze(0.0036, 0.036, '#e6edf4', 0.0008, 8), 0, 0, 0), an(walze(0.0052, 0.005, '#ffffff', 0.001, 8), 0, 0.019, 0), an(dreh([[0.0001, -0.008], [0.0033, 0], [0.0001, 0.0001]], '#c7d2dc', 8), 0, -0.018, 0)]);
    this.stifte = new THREE.InstancedMesh(stift, Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.1, emissive: '#6f7f8e', emissiveIntensity: 0.5 }), { defines: { STANDARD: '', COMIC_FIGUR: 1 } }), PATCH.nagel.groesse); const m = new THREE.Matrix4(), je = this.stifte.count / 2;
    for (let i = 0; i < this.stifte.count; i++) { const r = i < je ? 0 : 1, k = i % je; this.stifte.setMatrixAt(i, m.makeTranslation((B - 0.022) / 2 - (B - 0.022) * k / (je - 1), r ? 0.0285 : -0.0245, -0.006)); this.stifte.setColorAt(i, _c.set(i < 8 ? '#ff8a3c' : '#ffffff')); }   // die letzten acht sind orange
    this.stifte.frustumCulled = false; g.add(this.stifte);
    const glas = new THREE.Mesh(new THREE.BoxGeometry(B, H, 0.002), new THREE.MeshBasicMaterial({ color: '#9fe6e0', transparent: true, opacity: 0.05, depthWrite: false })); glas.position.z = -T / 2; g.add(glas);
    const strich = new THREE.Mesh(new THREE.PlaneGeometry(0.012, H * 0.98).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false })); strich.rotation.z = 0.35; strich.position.set(-0.07, 0, -T / 2 - 0.002); strich.scale.y = 0.92; g.add(strich);
  }
  _tuerme(n) {
    if (this.leiste) this.W.remove(this.leiste); const L = this.leiste = new THREE.Group(); this.W.add(L); L.position.set(0.06, 0.196, -0.072); this.turm = []; const weit = Math.min(0.098, 0.3 / n), gr = Math.min(1, 3.4 / n);
    this._bau(L, { panzer: [platte(weit * n + 0.016, 0.02, 0.034, DUNKEL, 0.005)], metall: [schraube(-weit * n / 2 - 0.001, 0, -0.018), schraube(weit * n / 2 + 0.001, 0, -0.018)] });
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(); g.position.set((i - (n - 1) / 2) * -weit, 0.012, -0.004); g.scale.setScalar(gr); L.add(g);
      this._bau(g, { lack: [an(platte(0.05, 0.036, 0.034, WEISS, 0.006), -0.002, 0.052, 0), an(platte(0.054, 0.01, 0.038, ORANGE, 0.003), -0.002, 0.073, 0), an(platte(0.034, 0.012, 0.03, ORANGE, 0.003), 0, 0.004, 0)], panzer: [an(platte(0.014, 0.034, 0.014, DUNKEL, 0.003), 0, 0.022, 0), an(platte(0.032, 0.02, 0.004, '#0b1017', 0.002, 0), -0.004, 0.053, -0.018), an(walze(0.0085, 0.03, DUNKEL, 0.002, 12), 0.036, 0.052, 0, 0, 0, RX)], metall: [an(walze(0.006, 0.02, STAHL, 0.001, 12), 0.054, 0.052, 0, 0, 0, RX), an(walze(0.0075, 0.04, STAHL, 0.002, 12), 0, 0.004, 0, RX)] });
      const augen = this._licht(mergeGeometries([-1, 1].map((s) => new THREE.PlaneGeometry(0.0072, 0.011).rotateY(Math.PI).translate(-0.004 + s * 0.0078, 0.053, -0.0208))), MINT); g.add(augen); this.turm.push({ g, augen, a: 0 });
    }
  }

  // ---------- linker Unterarm. x zur Hand, y oben, z zum Spieler
  _arm() {
    const A = this.arm, G = this.brett = new THREE.Group(); A.add(G); G.scale.setScalar(PATCHLAGE.gr);
    const T = { lack: [], panzer: [], metall: [], gummi: [] };
    // Arm: dunkler Kern, weiße Schale mit Fugen, orange Ringe; darauf die leicht schräge Werkbank
    T.gummi.push(an(walze(0.064, 0.9, '#23262b', 0.004, 18), -0.16, 0, -0.03, 0, 0, RX)); for (let i = 0; i < 5; i++) T.gummi.push(an(walze(0.069, 0.012, '#17191d', 0.004, 18), 0.285 + i * 0.017, 0, -0.03, 0, 0, RX));
    T.lack.push(an(platte(0.31, 0.15, 0.1, WEISS, 0.02, 0.35), -0.135, 0, -0.03), an(platte(0.25, 0.146, 0.1, WEISS, 0.02, 0.35), 0.15, 0, -0.03), an(platte(0.022, 0.158, 0.11, ORANGE, 0.007, 0.3), 0.022, 0, -0.03), an(platte(0.024, 0.158, 0.11, ORANGE, 0.007, 0.3), 0.274, 0, -0.03));
    T.panzer.push(an(platte(0.252, 0.108, 0.02, BLAU, 0.006, 0.3), -0.13, 0, 0.022));
    for (const [x, y] of [[-0.25, 0.046], [-0.25, -0.046], [-0.008, 0.046], [-0.008, -0.046]]) T.metall.push(schraube(x, y, 0.034)); for (const [x, y] of [[0.046, 0.06], [0.046, -0.06], [0.25, 0.062], [0.25, -0.062]]) T.metall.push(schraube(x, y, 0.021));
    T.panzer.push(an(platte(0.05, 0.006, 0.004, '#d3691a', 0.001, 0), 0.075, 0.064, 0.0205)); for (let i = 0; i < 4; i++) T.panzer.push(an(platte(0.004, 0.018, 0.003, '#3a4048', 0.001, 0), 0.13 + i * 0.009, -0.064, 0.0205));
    // drei Steckplätze
    this.platz = [-0.222, -0.159, -0.096].map((x, i) => {
      T.metall.push(an(press(ringform(0.028, 0.024), 0.006, i ? '#8d99a5' : '#8d99a5', 0.0015), x, 0.008, 0.032)); const loch = this._licht(new THREE.CircleGeometry(0.0245, 24), '#0b1119'), nut = this._licht(new THREE.PlaneGeometry(0.046, 0.013), '#0b1119'); loch.position.set(x, 0.008, 0.0326); nut.position.set(x, -0.037, 0.0372); G.add(loch, nut);
      const g = new THREE.Group(); g.position.set(x, 0.008, 0.036); G.add(g); this._bau(g, TEIL[i]()); const balken = this._licht(new THREE.PlaneGeometry(1, 0.007).translate(0.5, 0, 0), ORANGE); balken.position.set(x - 0.02, -0.037, 0.0378); G.add(balken); return { g, balken, rad: g };
    });
    // goldener Knopf unter der Klappe
    const kx = -0.036; T.metall.push(an(walze(0.026, 0.008, '#8d99a5', 0.002, 20), kx, 0.006, 0.034, RX)); this.knopf = new THREE.Mesh(an(walze(0.0205, 0.016, GOLD, 0.005, 22), 0, 0, 0, RX), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.35, emissive: '#ff9a10', emissiveIntensity: 0 })); this.knopf.material.defines = { ...this.knopf.material.defines, COMIC_FIGUR: 1 }; this.knopf.position.set(kx, 0.006, 0.042); G.add(this.knopf);
    const stern = this._licht(sterngeo(0.0115), '#fff3c0'); stern.position.set(kx, 0.006, 0.0512); G.add(stern); this.stern = stern;
    const D = this.deckel = new THREE.Group(); D.position.set(kx, 0.042, 0.036); G.add(D); const st = []; for (let i = 0; i < 3; i++) st.push(an(platte(0.007, 0.062, 0.003, '#1b1e24', 0.0005, 0), -0.017 + i * 0.017, -0.036, 0.0225, 0, 0, -0.45)); this._bau(D, { lack: [an(platte(0.058, 0.07, 0.024, GOLD, 0.006, 0.15), 0, -0.036, 0.01)], panzer: st, metall: [an(walze(0.006, 0.06, STAHL, 0.001, 10), 0, 0, 0.002, 0, 0, RX)] });
    // Heilerstation: Herz im Metallrahmen, die Füllung ist gemalt
    const hx = 0.082; T.panzer.push(an(platte(0.082, 0.092, 0.012, BLAU, 0.008, 0.3), hx, 0, 0.022)); T.metall.push(an(press(herzform(0.074), 0.008, STAHL, 0.003), hx, 0, 0.026)); for (const s of [-1, 1]) T.lack.push(an(platte(0.014, 0.03, 0.014, ORANGE, 0.004), hx + s * 0.044, 0.006, 0.026));
    this.hz = document.createElement('canvas'); this.hz.width = this.hz.height = 96; this.ht = new THREE.CanvasTexture(this.hz); this.ht.colorSpace = THREE.SRGBColorSpace; const hm = new THREE.MeshBasicMaterial({ map: this.ht, toneMapped: false, transparent: true }); hm.defines = { COMIC_GLATT: 1 }; const herz = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.08), hm); herz.position.set(hx, 0, 0.0378); G.add(herz); this._herz(1, true);
    // Bildschirm am Handgelenk
    const bx = 0.19; T.panzer.push(an(platte(0.128, 0.098, 0.03, DUNKEL, 0.012, 0.3), bx, 0, 0.028)); T.lack.push(an(platte(0.136, 0.014, 0.036, ORANGE, 0.005), bx, 0.048, 0.03), an(platte(0.136, 0.01, 0.036, ORANGE, 0.004), bx, -0.05, 0.03)); T.metall.push(schraube(bx - 0.058, 0.049, 0.049, 0.004), schraube(bx + 0.058, 0.049, 0.049, 0.004)); T.metall.push(an(walze(0.0028, 0.05, STAHL, 0.0008, 8), bx + 0.054, 0.076, 0.02), an(walze(0.007, 0.01, ORANGE, 0.003, 12), bx + 0.054, 0.104, 0.02));
    this.d = new Display(THREE, 160, 98); const schirm = new THREE.Mesh(new THREE.PlaneGeometry(0.112, 0.074), this.d.stoff); schirm.position.set(bx, -0.001, 0.0436); G.add(schirm);
    // Handschuh: Rücken mit Magnetplatte, drei Finger und Daumen locker gekrümmt
    const H = this.hand = new THREE.Group(); H.position.set(0.365, 0, -0.024); G.add(H); const K = { lack: [an(platte(0.075, 0.1, 0.024, WEISS, 0.01, 0.3), 0.036, 0, 0.034)], panzer: [an(platte(0.105, 0.112, 0.062, DUNKEL, 0.024, 0.35), 0.04, 0, 0)], metall: [], gummi: [] };
    this.finger = [0.036, 0, -0.036].map((y, i) => { const f = new THREE.Group(); f.position.set(0.088, y, 0.008); H.add(f); const l = i === 1 ? 0.05 : 0.044; this._bau(f, { panzer: [an(platte(l, 0.03, 0.032, DUNKEL, 0.011, 0.3), l / 2, 0, 0)], gummi: [an(walze(0.0145, 0.026, '#4a515a', 0.003, 12), 0, 0, 0)], lack: [an(platte(l * 0.7, 0.022, 0.008, ORANGE, 0.003), l / 2, 0, 0.0155)] }); const s = f.spitze = new THREE.Group(); s.position.x = l; f.add(s); this._bau(s, { panzer: [an(platte(0.042, 0.028, 0.029, DUNKEL, 0.0125, 0.3), 0.017, 0, 0)], gummi: [an(walze(0.0135, 0.025, '#4a515a', 0.003, 12), 0, 0, 0)] }); return f; });
    const dm = this.daumen = new THREE.Group(); dm.position.set(0.02, 0.05, 0.008); dm.rotation.z = 0.85; H.add(dm); this._bau(dm, { panzer: [an(platte(0.056, 0.033, 0.034, DUNKEL, 0.013, 0.3), 0.022, 0, 0), an(platte(0.036, 0.029, 0.03, DUNKEL, 0.0125, 0.3), 0.06, 0.004, 0)], lack: [an(platte(0.03, 0.022, 0.006, ORANGE, 0.003), 0.024, 0, 0.0165)] });
    // Hufeisenmagnet auf dem Handrücken
    const M = this.eisen = new THREE.Group(); M.position.set(0.036, 0, 0.05); H.add(M); const u = new THREE.Shape(); u.moveTo(0.014, 0.026); u.lineTo(-0.006, 0.026); u.absarc(-0.006, 0, 0.026, Math.PI / 2, Math.PI * 1.5, false); u.lineTo(0.014, -0.026); u.lineTo(0.014, -0.011); u.lineTo(-0.006, -0.011); u.absarc(-0.006, 0, 0.011, Math.PI * 1.5, Math.PI / 2, true); u.lineTo(0.014, 0.011); u.closePath(); this._bau(M, { lack: [press(u, 0.008, ROT, 0.002)] });
    const pol = (s) => { const f = new THREE.Shape(); f.moveTo(0.0165, 0.0285 * s); f.lineTo(0.032, 0.0285 * s); f.lineTo(0.032, 0.009 * s); f.lineTo(0.0165, 0.009 * s); f.closePath(); return press(f, 0.009, '#ffffff', 0.002); }; this.pole = this._licht(mergeGeometries([pol(1), pol(-1)]), STAHL); M.add(this.pole);
    this.felder = this._licht(mergeGeometries([0.017, 0.027].map((r) => new THREE.TorusGeometry(r, 0.0019, 6, 14, 1.9).rotateZ(-0.95).translate(0.03, 0, 0.008))), MINT); M.add(this.felder);
    this._bau(H, K); this._bau(G, T);
    // Schraubendreher für die Geste
    const sd = this.dreher = new THREE.Group(); sd.visible = false; A.add(sd); this._bau(sd, { lack: [an(walze(0.017, 0.085, ORANGE, 0.006, 8), 0, 0.12, 0)], metall: [an(walze(0.0055, 0.09, STAHL, 0.001, 10), 0, 0.034, 0), an(platte(0.014, 0.016, 0.004, STAHL, 0.001), 0, -0.014, 0)], panzer: [an(walze(0.0195, 0.012, DUNKEL, 0.003, 10), 0, 0.078, 0)] });
  }
  // Herz: a = Füllung 0..1, da = Heiler steckt in der Station
  _herz(a, da) {
    const k = da ? 9 : Math.round(a * 24) / 25; if (k === this.hAlt) return; this.hAlt = k; const x = this.hz.getContext('2d'); x.clearRect(0, 0, 96, 96);
    const pfad = (s) => { x.beginPath(); x.moveTo(48, 48 + 41 * s); x.bezierCurveTo(48 - 58 * s, 48 + 2 * s, 48 - 44 * s, 48 - 42 * s, 48 - 19 * s, 48 - 38 * s); x.bezierCurveTo(48 - 6 * s, 48 - 36 * s, 48, 48 - 27 * s, 48, 48 - 21 * s); x.bezierCurveTo(48, 48 - 27 * s, 48 + 6 * s, 48 - 36 * s, 48 + 19 * s, 48 - 38 * s); x.bezierCurveTo(48 + 44 * s, 48 - 42 * s, 48 + 58 * s, 48 + 2 * s, 48, 48 + 41 * s); x.closePath(); };
    pfad(0.86); x.fillStyle = '#0c141c'; x.fill(); x.save(); pfad(0.72); x.clip(); x.fillStyle = da ? '#ff5f86' : '#a8435f'; const h = da ? 1 : a; x.fillRect(0, 78 - 62 * h, 96, 96); if (da) { x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(31, 33, 8, 5.5, -0.7, 0, 7); x.fill(); } else if (h > 0.03) { x.fillStyle = '#ff9db4'; x.fillRect(0, 78 - 62 * h, 96, 3); } x.restore();
    if (da) { x.fillStyle = '#fff'; x.fillRect(43, 32, 10, 30); x.fillRect(33, 42, 30, 10); } else { pfad(0.72); x.setLineDash([7, 6]); x.lineWidth = 3; x.strokeStyle = '#6d7f8e'; x.stroke(); } this.ht.needsUpdate = true;
  }
  schau() { this.geste = 0; }
  vergiss() { this.geste = 9; this.still = this.traurig = 0; this.buddys = []; }   // im Mech, nach dem Tod

  // z: { nagler, geraete, bau, haftet, leben 0..1, repariert: s, ruhig, kampf }
  schritt(dt, z) {
    const N = z.nagler, G = z.geraete, B = z.bau, ruhig = z.ruhig; this.t += dt;
    // Magazin: beim Nachladen steckt ab der Hälfte ein volles
    const f = N.fortschritt, stifte = f > 0 ? (f > 0.42 ? PATCH.nagel.groesse : N.zahl) : N.zahl; if (this.stifte) { this.stifte.count = stifte; this.stifte.visible = stifte > 0; }
    // Geschütze
    const P = G.plaetze('buddy'); if (this.W && P.length !== this.turm.length) { this._tuerme(P.length); this.leiste.traverse((o) => { o.frustumCulled = false; }); }
    const W = PATCH.geraete, auf = P.map((p) => (p.g ? 0 : p.kuehl <= 0 || p.alt ? 1 : 0.86 * (1 - p.kuehl / W.buddy.abklingen))); this.turm.forEach((t, i) => { t.a += (auf[i] - t.a) * Math.min(1, 14 * dt); if (Math.abs(auf[i] - t.a) < 0.002) t.a = auf[i]; t.g.rotation.x = -(1 - t.a) * 1.75; t.augen.material.color.set(auf[i] >= 1 ? MINT : '#33424a'); });
    // Heiler
    const M = G.plaetze('medi')[0], medi = M.g ? 'steht' : M.kuehl > 0 && !M.alt ? 'kuehlt' : 'bereit', herz = medi === 'bereit' ? 1 : medi === 'steht' ? 0 : 1 - M.kuehl / W.medi.abklingen; this._herz(herz, medi === 'bereit');
    // Mech-Teile
    const teile = [B.teil.antrieb, B.teil.waffe, B.teil.modul]; this.platz.forEach((p, i) => { const v = teile[i], voll = v >= 1; this.rast[i] += ((voll ? 0 : 1) - this.rast[i]) * Math.min(1, 16 * dt); p.g.visible = v > 0.01; p.g.scale.setScalar(0.62 + 0.38 * v); p.g.position.z = 0.036 + 0.012 * this.rast[i]; p.g.rotation.z = 0.5 * this.rast[i]; p.balken.scale.x = Math.max(0.0001, 0.04 * v); p.balken.material.color.set(voll ? MINT : ORANGE); });
    this.klappe += ((B.bereit ? 1 : 0) - this.klappe) * Math.min(1, 9 * dt); this.deckel.rotation.x = -2.05 * weich(this.klappe); if (B.bereit && !this.warBereit) this.sprung = 1; this.warBereit = B.bereit; this.sprung = Math.max(0, this.sprung - dt * 1.2); this.knopf.material.emissiveIntensity = B.bereit ? 0.55 + 1.2 * this.sprung : 0; this.stern.visible = this.klappe > 0.3;
    // Magnet: haftet er, schnappt das Eisen an und die Pole leuchten
    this.magnet += ((z.haftet ? 1 : 0) - this.magnet) * Math.min(1, 14 * dt); this.eisen.position.z = 0.056 - 0.008 * this.magnet; this.pole.material.color.set(z.haftet ? MINT : '#97a3ae'); this.felder.visible = !!z.haftet;
    // Gesicht
    const da = P.map((p) => p.g).filter(Boolean); if (!da.length && this.buddys.length && this.buddys.some((g) => g.weg === 'kaputt')) this.traurig = 5; this.buddys = da; if (da.length) this.traurig = 0; this.traurig = Math.max(0, this.traurig - dt);
    const art = z.leben < 0.35 ? 'angst' : N.zahl <= 0 || (f > 0 && f < 0.42 && N.zahl < 1) ? 'frage' : z.repariert > 0 ? 'freude' : B.bereit ? 'sterne' : this.traurig > 0 ? 'trauer' : 'normal'; this.d.zeige(art, ruhig ? this.t : 1, dt);
    this._geste(dt, ruhig, f, z); this.stand = { stifte, buddy: auf, medi, herz, magnet: !!z.haftet, teile, deckel: this.klappe > 0.5, gesicht: art };
  }
  // Außer Kampf nach 5 s und mit F: er dreht sich den Zeigefinger fest. Bewegung, Schuss und Gegner brechen sofort ab
  _geste(dt, ruhig, f, z) {
    this.still = ruhig ? this.still + dt : 0; this.geste += dt; if ((z.bewegt || !ruhig) && this.geste < 4) this.geste = 4; if (this.still > 5 && (this.still - 5) % 16 < dt) this.geste = 0;
    const q = this.geste, g = weich(q / 0.5) * weich((3.6 - q) / 0.5), lad = f > 0 ? weich(f / 0.2) * (1 - weich((f - 0.72) / 0.2)) : 0, B = this.brett, L = PATCHLAGE; this.g = g;
    B.position.set(L.x + 0.03 * g + 0.12 * lad, L.y + 0.045 * g + 0.02 * lad + 0.0025 * Math.sin(this.t * 1.7) * (ruhig ? 1 : 0), L.z); B.rotation.set(L.rx, L.ry, L.rz + 0.1 * g + 0.12 * lad);
    const dreht = q > 0.7 && q < 3 ? Math.max(0, Math.sin((q - 0.7) * 5.2)) : 0; this.finger.forEach((o, i) => { const k = i ? 0.55 + 0.25 * g : 0.45 - 0.35 * g + 0.25 * dreht * g; o.rotation.y = k + 0.5 * lad; o.spitze.rotation.y = k * 1.25 + 0.4 * lad; });
    const S = this.dreher; S.visible = g > 0.05; if (S.visible) { S.position.set(0.09, 0.055, 0.02); B.updateMatrix(); this.hand.updateMatrix(); S.position.applyMatrix4(this.hand.matrix).applyMatrix4(B.matrix); S.position.x += 0.012; S.position.y += 0.008 - 0.2 * (1 - g); S.scale.setScalar(0.62); S.rotation.set(0.5, 0, -2.3); S.rotateY(dreht * 1.6 + Math.floor(q * 5.2 / Math.PI)); }
  }
}
export const PATCHLAGE = { gr: 0.69, x: -0.275, y: -0.208, z: -0.6, rx: -0.12, ry: 0.12, rz: 0.13 };
const ringform = (a, b) => { const s = new THREE.Shape(); s.absarc(0, 0, a, 0, Math.PI * 2); const l = new THREE.Path(); l.absarc(0, 0, b, 0, Math.PI * 2, true); s.holes.push(l); return s; };
const sterngeo = (r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(w) * q, Math.sin(w) * q); } return new THREE.ShapeGeometry(s); };
// kleine Turbine, kompaktes Waffenmodul, Energiechip
const TEIL = [
  () => ({ metall: [an(press(ringform(0.0225, 0.019), 0.012, KUPFER, 0.0015), 0, 0, 0), ...Array.from({ length: 7 }, (_, i) => { const w = i / 7 * Math.PI * 2; return an(an(platte(0.015, 0.0075, 0.002, '#dfe7ee', 0.0008, 0), 0.0115, 0, 0, 0.6), 0, 0, 0.008, 0, 0, w); })], panzer: [an(walze(0.018, 0.003, '#39434d', 0.001, 16), 0, 0, 0.002, RX)], lack: [an(walze(0.0065, 0.014, ORANGE, 0.003, 12), 0, 0, 0.009, RX)] }),
  () => ({ lack: [an(platte(0.026, 0.026, 0.014, ORANGE, 0.003), -0.007, 0, 0.007)], panzer: [an(platte(0.012, 0.032, 0.012, DUNKEL, 0.003), -0.012, 0, 0.008)], metall: [-1, 0, 1].map((k) => an(walze(0.0036, 0.022, STAHL, 0.001, 10), 0.015, k * 0.0085, 0.009, 0, 0, RX)) }),
  () => ({ panzer: [an(platte(0.03, 0.03, 0.009, '#1f6b5c', 0.002, 0), 0, 0, 0.005)], lack: [an(platte(0.016, 0.016, 0.006, SCHWARZ, 0.002), 0, 0, 0.011)], metall: [-1, 0, 1].flatMap((k) => [an(platte(0.005, 0.004, 0.004, GOLD, 0.0008, 0), 0.0165, k * 0.009, 0.006), an(platte(0.005, 0.004, 0.004, GOLD, 0.0008, 0), -0.0165, k * 0.009, 0.006), an(platte(0.004, 0.005, 0.004, GOLD, 0.0008, 0), k * 0.009, 0.0165, 0.006), an(platte(0.004, 0.005, 0.004, GOLD, 0.0008, 0), k * 0.009, -0.0165, 0.006)]) }),
];
