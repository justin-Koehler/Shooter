// Patch sichtbar: Nagelpistole, fliegende und steckende Nägel, die vier Geräte, Kuppel, Heilstrahl, Bauvorschau, Mech und Anzeige.
// Liest nur Zustände aus patch.js und patchspiel.js, entscheidet nichts. Farben: doku/stil.md
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';
import { PATCH, ARTEN_G, WAHL } from './patch.js';
import { Display } from './patchgesicht.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = V(), OBEN = V(0, 1, 0), VORN = V(0, 0, 1);
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), MINT = 0x42f5be, ORANGE = 0xff7a1f;
export const ZEICHEN = {
  medi: '<svg viewBox="0 0 32 32"><path d="M16 27 5 16q-3-6 2-9 5-2 9 3 4-5 9-3 5 3 2 9z" fill="currentColor"/><path d="M16 10v10M11 15h10" stroke="#0b1420" stroke-width="3.4"/></svg>',
  buddy: '<svg viewBox="0 0 32 32" fill="currentColor"><path d="M7 7h15v11H7zM22 10h8v3h-8zM9 19h4l-2 9H6zM17 19h4l3 9h-5z"/><path d="M10 11h3v3h-3zM16 11h3v3h-3z" fill="#0b1420"/></svg>',
  bumper: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3"><path d="M4 27h24M7 23l18-4M25 23 7 19"/><path d="M16 14V3M10 8l6-6 6 6"/></svg>',
  dome: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3"><path d="M3 26a13 15 0 0 1 26 0z"/><path d="M16 26v-8M12 26l4-8 4 8"/></svg>',
};

const stoffe = {};
export function patchStoff(art) {
  if (stoffe[art]) return stoffe[art];
  if (art === 'leucht') return (stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  if (art === 'scheibe') return (stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.2, depthWrite: false }));
  const W = { lack: [0.72, 0], metall: [0.44, 0.55], panzer: [0.7, 0.12], gummi: [0.92, 0] }[art] || [0.75, 0], m = stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: W[0], metalness: W[1] });
  m.defines = { ...m.defines, COMIC_FIGUR: 1 }; m.onBeforeCompile = (s) => bemalt(s, art); m.customProgramCacheKey = () => 'patch-' + art; return m;
}
// Von Hand bemalt: Pinselstriche, abgestoßene Kanten (erst gelbe Grundierung, dann Stahl), Schmutz nach unten. Hängt am Bauteil, nicht an der Welt
function bemalt(s, art) {
  s.vertexShader = 'attribute float aKante; varying float vKante; varying vec3 vRuhe;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vKante = aKante; vRuhe = position;');
  const lack = art === 'lack' || art === 'panzer';
  s.fragmentShader = `varying float vKante; varying vec3 vRuhe;
float pH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pR(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(pH(i), pH(i + vec3(1, 0, 0)), f.x), mix(pH(i + vec3(0, 1, 0)), pH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(pH(i + vec3(0, 0, 1)), pH(i + vec3(1, 0, 1)), f.x), mix(pH(i + vec3(0, 1, 1)), pH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float pAb = 0.0;
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 { float nah = 1.0 - smoothstep(7.0, 16.0, length(vViewPosition)), strich = pR(vRuhe * vec3(38.0, 10.0, 38.0)) * 0.6 + pR(vRuhe * 12.0 + 7.0) * 0.4, fein = pR(vRuhe * 88.0) * 0.5 + pR(vRuhe * 23.0 + 3.0) * 0.5;
   diffuseColor.rgb *= 1.0 + (strich - 0.5) * ${lack ? '0.22' : '0.14'} * nah;
   float hell = dot(diffuseColor.rgb, vec3(0.33));
   ${lack ? `float stoss = vKante * 0.44 + smoothstep(0.62, 0.80, pR(vRuhe * 7.0 + 11.0)) * 0.26;
   float grund = smoothstep(0.59, 0.65, stoss * 0.75 + fein * 0.52) * nah; pAb = smoothstep(0.74, 0.79, stoss * 0.75 + fein * 0.52) * nah;
   diffuseColor.rgb = mix(diffuseColor.rgb, hell > 0.16 ? vec3(0.72, 0.36, 0.05) : vec3(0.30, 0.34, 0.40), grund * 0.75);
   diffuseColor.rgb = mix(diffuseColor.rgb, hell > 0.16 ? vec3(0.13, 0.13, 0.17) : vec3(0.42, 0.46, 0.52), pAb * 0.9);
   diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.50, 0.42), smoothstep(0.56, 0.78, pR(vRuhe * vec3(9.0, 3.0, 9.0) + 5.0)) * 0.42 * nah);` : ''} }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + (pR(vRuhe * 16.0) - 0.5) * 0.24 - pAb * 0.25, 0.2, 1.0);')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor, 0.6, pAb);');
}
export const patchObjekt = (modell, display = null, taxi = null) => alsObjekt(modell, (art) => (art === 'display' && display ? display.stoff : art === 'taxi' ? (taxi || taxiBild('PATCH')).stoff : patchStoff(art === 'display' ? 'leucht' : art)));
// Die gestohlene Taxileuchte: ein Bild je Wort (PATCH, REPAIR, OOPS, HELP, FULL, RUN!)
const TAXI = {};
export function taxiBild(wort) {
  if (TAXI[wort]) return TAXI[wort]; const c = document.createElement('canvas'); c.width = 256; c.height = 80; const x = c.getContext('2d');
  x.fillStyle = '#ffd23c'; x.fillRect(0, 0, 256, 80); x.fillStyle = '#17191d'; for (let i = 0; i < 16; i++) { x.fillRect(i * 16, i % 2 ? 0 : 6, 16, 6); x.fillRect(i * 16, i % 2 ? 68 : 74, 16, 6); }
  x.font = 'italic 900 50px "Barlow Condensed", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(128, 42); x.rotate(-0.02); x.fillText(wort, 0, 0, 236); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const stoff = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); stoff.defines = { COMIC_GLATT: 1 }; return (TAXI[wort] = { t, stoff });
}

function zeichenTextur(herz) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff';
  if (herz) { x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(-6, 28, 12, 4, 32, 20); x.bezierCurveTo(52, 4, 70, 28, 32, 56); x.fill(); } else { x.fillRect(24, 8, 16, 48); x.fillRect(8, 24, 48, 16); }
  return new THREE.CanvasTexture(c);
}
// Schutzkuppel. Von innen fast unsichtbar, von außen leuchtet nur der Rand; ein feines Wabenmuster, Wellen am Einschlag, und bei wenig
// Schild fehlen ganze Waben. Jede Wurzel und Potenz ist abgesichert: ein einziger ungültiger Bildpunkt würde über das Leuchten das ganze Bild schwärzen.
const KUPPEL = {
  vertexShader: 'varying vec3 vP, vN, vB; void main() { vP = position; vN = normalMatrix * normal; vec4 m = modelViewMatrix * vec4(position, 1.0); vB = -m.xyz; gl_Position = projectionMatrix * m; }',
  fragmentShader: `uniform float uLeben, uZeit, uTreffer, uAn; uniform vec3 uFarbe, uOrt; varying vec3 vP, vN, vB;
    float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec3 eben(vec3 v) { return v / max(length(v), 1e-4); }
    void main() {
      vec3 d = eben(vP); float innen = gl_FrontFacing ? 0.0 : 1.0, w = acos(clamp(d.y, -1.0, 1.0)), bruch = 1.0 - smoothstep(0.05, 0.62, uLeben);
      float rand = clamp(1.0 - abs(dot(eben(vN), eben(vB))), 0.0, 1.0); rand = rand * rand * rand;
      vec2 p = d.xz / max(length(d.xz), 1e-4) * w * 5.4, s = vec2(1.0, 1.7320508), a = mod(p, s) - s * 0.5, b = mod(p - s * 0.5, s) - s * 0.5, g = dot(a, a) < dot(b, b) ? a : b, z = floor((p - g) * 2.0 + 0.5); g = abs(g);
      float kante = 0.5 - max(dot(g, vec2(0.5, 0.8660254)), g.x), wabe = 1.0 - smoothstep(0.012, 0.05, kante), los = h2(z);
      float welle = acos(clamp(dot(d, uOrt), -1.0, 1.0)), front = (1.0 - uTreffer) * 1.5, ring = (1.0 - smoothstep(0.0, 0.16, abs(welle - front))) * uTreffer, nah = (1.0 - smoothstep(0.0, 0.75, welle)) * uTreffer;
      float loch = step(los, bruch * 0.6), offen = loch * (0.5 + 0.5 * step(0.35, fract(uZeit * (1.0 + los) + los * 7.0))), fuss = 1.0 - smoothstep(0.0, 0.03, vP.y);
      float atem = 0.75 + 0.25 * sin(uZeit * 1.6 + los * 6.28);
      float staerke = mix(0.02 + rand * 0.62 + wabe * (0.05 + 0.16 * rand) * atem, 0.004 + wabe * 0.022 + rand * 0.05, innen);
      staerke = staerke * (1.0 - offen * 0.92) + wabe * (ring * 0.55 + nah * 0.4) + ring * 0.12 + fuss * mix(0.5, 0.3, innen) + wabe * loch * mix(0.5, 0.2, innen);
      vec3 f = mix(vec3(1.0, 0.42, 0.18), uFarbe, smoothstep(0.1, 0.5, uLeben) * (1.0 - loch * 0.8));
      gl_FragColor = vec4(mix(f, vec3(1.0), clamp(ring * 0.5 + nah * wabe * 0.4, 0.0, 1.0)), clamp(staerke, 0.0, mix(0.75, 0.42, innen)) * clamp(uAn, 0.0, 1.0));
    }`,
};
const NAGEL_N = 36, STECK_N = 70, PLUS_N = 26;

export class Patchbild {
  constructor({ schuss, scene, modelle, handy }) {
    this.schuss = schuss; this.scene = scene; this.modelle = modelle; this.handy = handy; this.zeit = 0; this.kick = 0; this.lauf = 0; this.blitz = 0; this.geist = {}; this.figuren = new Map(); this.fallen = []; this.gesichtArt = '';
    // ---- in der Hand
    this.nah = new THREE.Group(); this.nah.visible = false; schuss.gelenk.add(this.nah);
    if (modelle.patch_waffe) { this.waffe = patchObjekt(modelle.patch_waffe); this.waffe.rotation.y = Math.PI / 2; this.waffe.scale.setScalar(0.74); this.waffe.position.set(0.035, 0.0, -0.02); this.nah.add(this.waffe); const s = this.waffe.teil.schlitten; this.schlittenX = s ? s.position.x : 0; this.magY = this.waffe.teil.magazin ? this.waffe.teil.magazin.position.y : 0; }
    // ---- Mech-Arme vor der Kamera
    this.mechNah = new THREE.Group(); this.mechNah.visible = false; schuss.halter.add(this.mechNah); this.mechTeil = {};
    if (modelle.patch_mech) for (const n of ['minigun', 'raketen']) {
      const finde = (m) => m.kinder[n] || Object.values(m.kinder).map(finde).find(Boolean), k = finde(modelle.patch_mech); if (!k) continue;
      const o = patchObjekt(k), g = new THREE.Group(); o.rotation.y = Math.PI; o.scale.setScalar(0.42); g.add(o); const K = new THREE.Box3().setFromObject(o), M = K.getCenter(V()); g.position.set(0.44 - M.x, -0.3 - M.y, -0.95 - M.z); this.mechNah.add(g); this.mechTeil[n] = o;
    }
    // ---- Cockpit: sitzt fest vor dem Auge (held_patch_cockpit.py), die Gesichter teilt es sich mit der Anzeige
    this.cockpit = new THREE.Group(); this.cockpit.visible = false; schuss.halter.add(this.cockpit); this.module = new Set(); this.wackel = { x: 0, vx: 0, z: 0, vz: 0, g: null }; this.hebel = [0, 0]; this.zeiger = 0; this.cSchreck = this.cFroh = 0;
    if (modelle.patch_cockpit) { this.monitor = new Display(THREE, 160, 98); this.cStoff = patchObjekt(modelle.patch_cockpit, this.monitor); this.cStoff.rotation.y = Math.PI; this.cockpit.add(this.cStoff); }
    for (const g of [this.nah, this.mechNah, this.cockpit]) g.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
    // ---- Welt
    const w = this.welt = new THREE.Group(); scene.add(w);
    const geo = new THREE.CylinderGeometry(0.012, 0.004, 0.2, 5).rotateX(-Math.PI / 2), spur = new THREE.CylinderGeometry(0.022, 0.006, 1.6, 5).rotateX(-Math.PI / 2);
    this.nFarbe = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.9 });
    this.flug = new THREE.InstancedMesh(spur, this.nFarbe, NAGEL_N); this.steck = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xc8d0d8, roughness: 0.35, metalness: 0.7 }), STECK_N);
    for (const m of [this.flug, this.steck]) { m.frustumCulled = false; m.count = m === this.flug ? NAGEL_N : STECK_N; for (let i = 0; i < m.count; i++) m.setMatrixAt(i, _m.makeScale(0, 0, 0)); w.add(m); }
    this.flug.setColorAt(0, new THREE.Color(1, 1, 1)); this.naegel = []; this.steckNr = 0;
    this.raketen = []; this.raketeGeo = new THREE.CapsuleGeometry(0.07, 0.3, 3, 8).rotateX(Math.PI / 2); this.raketeStoff = new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.4 });
    const TP = zeichenTextur(false), TH = zeichenTextur(true);
    this.plus = Array.from({ length: PLUS_N }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: i % 3 ? TP : TH, color: i % 3 ? MINT : 0xff7f9c, transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; s.t = 9; w.add(s); return s; });
    this.plusNr = 0;
    this.strahlStoff = new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    this.strahl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), this.strahlStoff); this.strahl.visible = false; this.strahl.frustumCulled = false; w.add(this.strahl);
    this.gruen = new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false }); this.rot = new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false });
    this.ring = new THREE.Group(); const R = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 32), this.gruen); this.kreuz = new THREE.Group(); for (const a of [0.785, -0.785]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.1), this.rot); b.rotation.z = a; this.kreuz.add(b); }
    this.ringNetz = R; this.ring.add(R, this.kreuz); this.ring.visible = false; w.add(this.ring);
    this.blase = this._kuppel(); this.blase.visible = false; w.add(this.blase);
    this.hud = document.getElementById('hud'); this._baueHud();
  }
  _kuppel() {
    const u = { uLeben: { value: 1 }, uZeit: { value: 0 }, uTreffer: { value: 0 }, uAn: { value: 0 }, uFarbe: { value: new THREE.Color(MINT) }, uOrt: { value: V(0, 1, 0) } };
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({ ...KUPPEL, uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; return m;
  }
  zeige(an) { this.an = an; this.nah.visible = an; this.mechNah.visible = this.cockpit.visible = false; this.welt.visible = an; if (!an) { this.auswahl(false); this.vorschau(null); this.naegel.length = 0; } this.P.hidden = !an; }

  // ---------- Schuss
  mundung(kamera, ziel) {
    const S = this.schuss, W = this.waffe; if (!W || !W.teil.muendung) return ziel.set(0.2, -0.15, -0.8).applyQuaternion(kamera.quaternion).add(kamera.position);
    W.updateMatrix(); S.gelenk.updateMatrix(); ziel.copy(W.teil.muendung.position).applyMatrix4(W.matrix).applyMatrix4(S.gelenk.matrix);
    const f = Math.tan(kamera.fov * Math.PI / 360) / Math.tan(S.kamera.fov * Math.PI / 360); ziel.x *= f; ziel.y *= f; return ziel.applyQuaternion(kamera.quaternion).add(kamera.position);
  }
  mechMundung(kamera, ziel) { return ziel.set(0.55, -0.4, -1.2).applyQuaternion(kamera.quaternion).add(kamera.position); }
  // von → bis: ein Nagel fliegt; steckt: er bleibt in der Wand
  nagel(von, bis, farbe = MINT, steckt = false) {
    const l = von.distanceTo(bis); if (this.naegel.length >= NAGEL_N) this.naegel.shift();
    this.naegel.push({ von: von.clone(), d: bis.clone().sub(von).divideScalar(Math.max(l, 1e-3)), l, t: 0, farbe, steckt });
  }
  schuss1() { this.kick = 1; this.blitz = 1; this.schuss.stoss(0.55); }
  rakete(p) { const m = new THREE.Mesh(this.raketeGeo, this.raketeStoff); m.position.copy(p); this.welt.add(m); return m; }
  heilzeichen(p, n = 1) { for (let i = 0; i < n; i++) { const s = this.plus[this.plusNr = (this.plusNr + 1) % PLUS_N]; s.position.set(p.x + (Math.random() - 0.5) * 0.7, p.y + Math.random() * 0.4, p.z + (Math.random() - 0.5) * 0.7); s.t = -i * 0.06; s.visible = true; } }

  // ---------- Bauvorschau: v { art, x, y, z, n, gier, gut } oder null
  vorschau(v) {
    for (const a in this.geist) this.geist[a].visible = false;
    this.ring.visible = !!v; if (!v) return;
    const g = this.geist[v.art] || (this.geist[v.art] = this._geist(v.art)); g.visible = true; this._stelle(g, v);
    const s = v.gut ? this.gruen : this.rot; if (g.stoff !== s) { g.stoff = s; g.traverse((o) => { if (o.isMesh) o.material = s; }); }
    this.ringNetz.material = s; this.kreuz.visible = !v.gut; const n = v.n || OBEN;
    this.ring.position.set(v.x + n.x * 0.03, v.y + n.y * 0.03 - (v.art === 'medi' ? 0.6 : 0), v.z + n.z * 0.03); this.ring.quaternion.setFromUnitVectors(VORN, _a.set(n.x, n.y, n.z)); this.ring.scale.setScalar(v.art === 'dome' ? PATCH.geraete.dome.radius / 0.72 : 1);
  }
  _geist(art) { const o = this.modelle['patch_' + art] ? patchObjekt(this.modelle['patch_' + art]) : new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6)); o.traverse((q) => { q.castShadow = false; }); this.welt.add(o); return o; }
  _stelle(o, g) { const n = g.n; o.position.set(g.x, g.y, g.z); o.quaternion.setFromUnitVectors(OBEN, _a.set(n.x, n.y, n.z)); o.quaternion.multiply(_q.setFromAxisAngle(OBEN, g.gier + Math.PI)); }

  // ---------- Geräte
  _figur(g) {
    const d = new Display(THREE, g.art === 'dome' ? 96 : 128, 72 + (g.art === 'dome' ? 24 : 0)), o = this.modelle['patch_' + g.art] ? patchObjekt(this.modelle['patch_' + g.art], d) : new THREE.Group();
    const F = { o, d, freude: 0, schreck: 0, kuppel: null, feder: 0, an: 0 }; this.welt.add(o);
    if (g.art === 'dome') { F.kuppel = this._kuppel(); this.welt.add(F.kuppel); }
    this.figuren.set(g.id, F); return F;
  }
  geraetWeg(g) { const F = this.figuren.get(g.id); if (!F) return; this.welt.remove(F.o); if (F.kuppel) { this.welt.remove(F.kuppel); F.kuppel.geometry.dispose(); F.kuppel.material.dispose(); } F.d.tex.dispose(); F.d.stoff.dispose(); this.figuren.delete(g.id); }
  tut(g, was, p = null) { const F = this.figuren.get(g.id); if (!F) return; if (was === 'treffer') F.schreck = 0.6; else if (was === 'freude') F.freude = 1.4; else if (was === 'feder') F.feder = 1; else if (was === 'schuss') F.kick = 1; if (p && F.kuppel) { const u = F.kuppel.material.uniforms; u.uTreffer.value = 1; u.uOrt.value.set(p.x - g.x, p.y - g.y, p.z - g.z).normalize(); } }
  kopfOrt(g, ziel) { const F = this.figuren.get(g.id), m = F && F.o.teil && F.o.teil.muendung; if (m) { F.o.updateWorldMatrix(true, true); return m.getWorldPosition(ziel); } return ziel.set(g.x, g.y + 0.6, g.z); }
  _geraete(dt, liste) {
    for (const g of liste) {
      const F = this.figuren.get(g.id) || this._figur(g), T = F.o.teil || {}, bau = klemm(1 - g.bau / PATCH.bauen.zeit), t = this.zeit;
      F.freude -= dt; F.schreck -= dt; F.feder = Math.max(0, F.feder - dt * 2.5); F.kick = Math.max(0, (F.kick || 0) - dt * 12);
      this._stelle(F.o, g); const pop = bau < 1 ? bau * (1.7 - 0.7 * bau) + Math.sin(bau * 9) * 0.12 * (1 - bau) : 1; F.o.scale.setScalar(Math.max(0.02, pop));
      const matt = g.leben < g.max * 0.35; let art = F.schreck > 0 ? 'angst' : F.freude > 0 ? 'freude' : g.rest < 2.5 ? 'schlaf' : matt ? 'trauer' : 'normal';
      if (g.art === 'medi') {
        F.o.rotation.set(0, (g.gier || 0) + Math.PI, 0); F.o.position.y += Math.sin(t * 2.6 + g.id) * 0.06; F.o.rotation.z = Math.sin(t * 1.9) * 0.06;
        for (const [n, s] of [['fluegel_l', 1], ['fluegel_r', -1]]) if (T[n]) T[n].rotation.z = s * (Math.sin(t * 9 + g.id) * 0.22 + 0.05); if (g.heilt && art === 'normal') art = t % 3 < 1.3 ? 'herz' : 'freude'; else if (art === 'normal') art = 'lieb';
        if (g.heilt && (F.puls = (F.puls || 0) - dt) <= 0) { F.puls = 0.45; this.heilzeichen(_b.set(g.x, g.y - 0.1, g.z)); }
      } else if (g.art === 'buddy') {
        if (T.kopf) { T.kopf.rotation.y += Math.atan2(Math.sin((g.kopfGier || 0) - T.kopf.rotation.y), Math.cos((g.kopfGier || 0) - T.kopf.rotation.y)) * Math.min(1, 12 * dt); T.kopf.rotation.x += (-(g.kopfNick || 0) - T.kopf.rotation.x) * Math.min(1, 12 * dt) + F.kick * 0.03; if (T.lauf) { T.lauf.userData.z ??= T.lauf.position.z; T.lauf.position.z = T.lauf.userData.z - 0.075 * F.kick; } }
        const h = F.freude > 0 ? Math.abs(Math.sin(t * 13)) * 0.07 : 0; F.o.position.addScaledVector(_a.set(g.n.x, g.n.y, g.n.z), h); for (const [n, s] of [['bein_l', 1], ['bein_r', -1]]) if (T[n]) T[n].rotation.x = h ? s * Math.sin(t * 13) * 0.3 : 0; if (art === 'normal') art = g.ziel ? 'wut' : 'frech';
      } else if (g.art === 'bumper') { if (T.platte) T.platte.position.y = 0.2 - (g.uhr > 0 && F.feder < 0.6 ? 0.045 : 0) + Math.sin(F.feder * 16) * F.feder * 0.32 + F.feder * 0.2; }
      else if (F.kuppel) {
        if (T.auge) T.auge.rotation.y = Math.sin(t * 0.9) * 0.7; if (art === 'normal' && g.gewarnt) art = 'angst'; const u = F.kuppel.material.uniforms; F.an += ((bau >= 1 ? 1 : 0) - F.an) * Math.min(1, 9 * dt);
        F.kuppel.position.set(g.x, g.y, g.z); F.kuppel.scale.setScalar(PATCH.geraete.dome.radius * (0.4 + 0.6 * F.an)); u.uZeit.value = t; u.uLeben.value = g.leben / g.max; u.uTreffer.value = Math.max(0, u.uTreffer.value - dt * 2.4);
        u.uAn.value = F.an * (g.gewarnt ? 0.65 + 0.35 * Math.sin(t * 22) : 1);
      }
      F.d.zeige(art, t + g.id, dt); F.art = art;
    }
  }
  // Patch als Figur mit eigenem Gesicht (Zwischensequenzen, Menü, Prüfbilder)
  figur(art = 'normal') { if (!this.modelle.held_patch) return null; const d = new Display(THREE, 160, 98), o = patchObjekt(this.modelle.held_patch, d); d.zeige(art, 1); o.gesicht = d; return o; }
  // Der leere Mech bleibt kurz stehen und kippt um
  mechBleibt(x, y, z, gier, wahl, wort = 'OOPS') {
    if (!this.modelle.patch_mech) return; const o = patchObjekt(this.modelle.patch_mech, null, taxiBild(wort)), T = o.teil;
    for (const n of ['minigun', 'raketen']) if (T[n]) T[n].visible = wahl.waffe === n; for (const n of ['heilung', 'schild']) if (T[n]) T[n].visible = wahl.modul === n || this.module.has(n === 'heilung' ? 'medi' : 'dome') && wahl.modul !== (n === 'heilung' ? 'schild' : 'heilung'); for (const n of ['buddy', 'bumper']) if (T['m_' + n]) T['m_' + n].visible = this.module.has(n);
    for (const n of ['bein_l', 'bein_r']) if (T[n]) T[n].visible = wahl.antrieb === 'beine'; if (T.duesen) T.duesen.visible = wahl.antrieb === 'duesen'; if (T.kabine) T.kabine.rotation.x = -1.2;
    o.position.set(x, y, z); o.rotation.y = gier + Math.PI; this.welt.add(o); this.fallen.push({ o, t: 0 });
  }

  // Das Cockpit lebt: Hebel folgen der Bewegung, Zeiger dem Druck, Akkus der Restzeit, das Bäumchen schaukelt, der Monitor zeigt Patchs Laune
  _cockpit(dt, z) {
    const C = this.cStoff, T = C && C.teil; if (!T) return; const t = this.zeit, B = z.bau, s = z.spieler, W = this.wackel, K = this.schuss.kamera, f = Math.min(dt, 0.05);
    this.cockpit.scale.x = klemm(K.aspect / (16 / 9), 0.62, 1.6);
    const g = s.gier, dg = W.g === null ? 0 : Math.atan2(Math.sin(g - W.g), Math.cos(g - W.g)); W.g = g; const q = Math.cos(g), r = Math.sin(g), seit = s.vx * q - s.vz * r, vor = -(s.vx * r + s.vz * q);
    const p = s.schritt_, geht = klemm(s.tempo / 6), ruck = klemm(this.cSchreck); this.cockpit.position.set(Math.sin(p) * 0.004 * geht + Math.sin(t * 61) * 0.005 * ruck, Math.abs(Math.cos(p)) * 0.005 * geht + 0.002 * this.kick + Math.sin(t * 47) * 0.004 * ruck, 0.004 * this.kick);
    W.vx += (-W.x * 60 - W.vx * 2.2 - seit * 1.1 + dg / Math.max(f, 1e-3) * 1.3) * f; W.vz += (-W.z * 60 - W.vz * 2.2 + vor * 0.5 + this.kick * 5) * f; W.x = klemm(W.x + W.vx * f, -0.9, 0.9); W.z = klemm(W.z + W.vz * f, -0.6, 0.6);
    if (T.anhaenger) { T.anhaenger.rotation.z = -W.x; T.anhaenger.rotation.x = W.z; T.anhaenger.rotation.y = W.x * 0.8; }
    this.hebel[0] += (klemm(vor / 7, -1, 1) - this.hebel[0]) * Math.min(1, 9 * f); this.hebel[1] += (klemm(seit / 7 - dg * 6, -1, 1) - this.hebel[1]) * Math.min(1, 9 * f);
    if (T.hebel_l) T.hebel_l.rotation.set(0.10 * this.hebel[0], 0, 0.07 * this.hebel[1]); if (T.hebel_r) T.hebel_r.rotation.set(0.08 * this.hebel[0] - 0.02 * this.kick, 0, 0.09 * this.hebel[1]);
    const l = B.leben / B.max; if (this.cLeben !== undefined && B.leben < this.cLeben - 0.5) this.cSchreck = Math.min(1.6, this.cSchreck + 0.35 + (this.cLeben - B.leben) / 60); else if (B.leben > this.cLeben + 0.05 && l < 0.98) this.cFroh = 0.7; this.cLeben = B.leben; this.cSchreck = Math.max(0, this.cSchreck - dt); this.cFroh -= dt;
    this.zeiger += (klemm(0.12 + 0.5 * this.lauf + 0.25 * geht + 0.12 * Math.sin(t * 23) * this.lauf + 0.3 * ruck) - this.zeiger) * Math.min(1, 6 * f); if (T.zeiger) T.zeiger.rotation.z = (215 - 250 * this.zeiger) * Math.PI / 180;
    const rest = klemm(B.rest / PATCH.mech.dauer) * 3; for (let i = 1; i < 4; i++) { const a = T['akku' + i]; if (!a) continue; const v = klemm(rest - (3 - i)); a.visible = v > 0.01 && !(rest < 0.6 && Math.sin(t * 18) < 0); a.scale.y = Math.max(0.02, v); }
    const not = l < 0.35 || rest < 0.75, takt = Math.sin(t * 9); if (T.warn_l) T.warn_l.visible = (not && takt > 0) || this.cSchreck > 0.5; if (T.warn_r) T.warn_r.visible = (not && takt < 0) || this.cSchreck > 0.5;
    for (const a of ARTEN_G) if (T['mod_' + a]) T['mod_' + a].visible = this.module.has(a);
    this.monitor.zeige(this.cSchreck > 0.9 ? 'angst' : l < 0.2 ? 'fehler' : this.cFroh > 0 ? 'freude' : (z.gegner || 0) >= 4 ? 'wut' : z.feuert ? 'fokus' : 'mech', t, dt, klemm(-(z.blick || 0) * 14, -1, 1));
  }

  // z: { kamera, spieler, nagler, geraete, bau (Eigenbau), feuert, zielHeil, gesicht, heilt: [{ von, bis }], beine, blase, wahlOffen, kuehl }
  schritt(dt, z) {
    this.zeit += dt; const t = this.zeit, M = z.bau.aktiv, W = this.waffe, k = z.kamera;
    this.kick = Math.max(0, this.kick - dt * 14); this.blitz = Math.max(0, this.blitz - dt * 16);
    this.schuss.lcdSichtbar(false); this.nah.visible = this.an && !M; this.mechNah.visible = this.an && M && this.schuss.gelenk.visible; this.cockpit.visible = this.mechNah.visible; if (this.cockpit.visible) this._cockpit(dt, z);
    if (W) {
      const T = W.teil, f = z.nagler.fortschritt, g = (a, b) => { const q = klemm((f - a) / (b - a)); return q * q * (3 - 2 * q); }, raus = f > 0 ? g(0.06, 0.3) * (1 - g(0.5, 0.78)) : 0;
      if (T.schlitten) T.schlitten.position.x = this.schlittenX - 0.03 * this.kick - (f > 0.82 && f < 0.95 ? 0.03 : 0); if (T.magazin) { T.magazin.position.y = this.magY - raus * 0.34; T.magazin.visible = raus < 0.93; } if (T.hand_l) T.hand_l.position.y = -raus * 0.3;
    }
    this.lauf += ((M && z.feuert ? 1 : 0) - this.lauf) * Math.min(1, 5 * dt);
    if (M) {
      const p = z.spieler.schritt_, geht = klemm(z.spieler.tempo / 6), mg = this.mechTeil.minigun, ra = this.mechTeil.raketen; for (const n in this.mechTeil) this.mechTeil[n].visible = z.bau.wahl.waffe === n;
      this.mechNah.position.set(Math.sin(p) * 0.02 * geht, Math.abs(Math.cos(p)) * 0.025 * geht, 0.05 * this.kick); this.mechNah.rotation.x = 0.02 * this.kick; if (mg && mg.teil.laeufe) mg.teil.laeufe.rotation.z += this.lauf * 38 * dt; if (ra) ra.rotation.x = 0;
    }
    // Nägel
    for (let i = this.naegel.length - 1; i >= 0; i--) {
      const n = this.naegel[i]; n.t += dt;
      if (n.t * 95 >= n.l) { this.naegel.splice(i, 1); if (n.steckt) { _a.copy(n.von).addScaledVector(n.d, n.l - 0.05); this.steck.setMatrixAt(this.steckNr = (this.steckNr + 1) % STECK_N, _m.compose(_a, _q.setFromUnitVectors(VORN, n.d), _s.set(1, 1, 1))); this.steck.instanceMatrix.needsUpdate = true; } }
    }
    for (let i = 0; i < NAGEL_N; i++) { const n = this.naegel[i]; if (!n) { this.flug.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; } this.flug.setMatrixAt(i, _m.compose(_a.copy(n.von).addScaledVector(n.d, Math.max(0.2, n.t * 95)), _q.setFromUnitVectors(VORN, n.d), _s.set(1, 1, Math.min(1, 0.3 + n.t * 30)))); this.flug.setColorAt(i, _farbe.setHex(n.farbe)); }
    this.flug.instanceMatrix.needsUpdate = true; if (this.flug.instanceColor) this.flug.instanceColor.needsUpdate = true;
    // Heilstrahl und Zeichen
    const H = z.heilt; this.strahl.visible = !!H; if (H) { _a.copy(H.bis).sub(H.von); const l = _a.length(); this.strahl.position.copy(H.von); this.strahl.quaternion.setFromUnitVectors(VORN, _a.divideScalar(l || 1)); const d = (H.ich ? 0.45 : 1) * (1 + 0.4 * Math.sin(t * 18)); this.strahl.scale.set(d, d, l); }
    for (const s of this.plus) { if (!s.visible) continue; s.t += dt; if (s.t > 0.8) { s.visible = false; continue; } if (s.t > 0) { s.position.y += dt * 1.1; s.scale.setScalar(0.17 * Math.min(1, s.t * 8)); s.material.opacity = 1 - Math.max(0, s.t - 0.4) / 0.4; } else s.scale.setScalar(0.001); }
    this._geraete(dt, z.geraete.liste);
    this.blase.visible = M && z.bau.wahl.modul === 'schild'; if (this.blase.visible) { const u = this.blase.material.uniforms; this.blase.position.set(z.spieler.k.x, z.spieler.k.y, z.spieler.k.z); this.blase.scale.setScalar(PATCH.mech.schild.radius); u.uAn.value = 0.5; u.uZeit.value = t; u.uLeben.value = z.bau.leben / z.bau.max; }
    for (let i = this.fallen.length - 1; i >= 0; i--) { const f = this.fallen[i]; f.t += dt; const q = klemm((f.t - 0.7) / 0.8); f.o.rotation.x = -1.45 * q * q; f.o.position.y -= f.t > 2.6 ? dt * 1.2 : 0; if (f.t > 4) { this.welt.remove(f.o); this.fallen.splice(i, 1); } }
    this._hud(dt, z);
  }

  // ---------- Anzeige
  _baueHud() {
    const P = this.P = document.createElement('div'); P.id = 'patch'; P.hidden = true;
    P.innerHTML = `<div class="p-mech"><svg viewBox="0 0 90 96"><g class="p-antrieb"><path d="M28 60h13l-2 30H21zM49 60h13l7 30H51z"/></g><g class="p-modul"><path d="M22 24h46l6 14-7 22H23l-7-22z"/><path class="glas" d="M33 30h24l3 12H30z"/></g><g class="p-waffe"><path d="M4 26h12v30H4zM74 26h12v30H74zM5 58h4v14H5zM11 58h4v14h-4zM75 58h4v14h-4zM81 58h4v14h-4z"/></g></svg><b></b></div><div class="p-geraete"></div><div class="p-wahl"></div>`;
    this.hud.append(P); this.mechEl = P.querySelector('.p-mech'); this.gEl = P.querySelector('.p-geraete'); this.wahlEl = P.querySelector('.p-wahl'); this.karten = []; this.alt = {};
    const r = this.r = document.createElement('div'); r.id = 'patch-bau'; r.hidden = true;
    r.innerHTML = `<div class="p-karten">${ARTEN_G.map((a, i) => `<button data-p="${a}">${ZEICHEN[a]}<b>${PATCH.geraete[a].name}</b><small>${PATCH.geraete[a].kurz}</small><i>${i + 1}</i></button>`).join('')}</div><p></p>
      <div class="p-bauart"><span>MECH</span>${Object.keys(WAHL).map((q, i) => `<button data-m="${q}"><i>${i + 5}</i><b></b></button>`).join('')}</div>`;
    this.hud.append(r); this.klick = null;
    const druck = (e) => { const b = e.target.closest('button'); if (!b || !this.klick) return; e.preventDefault(); e.stopPropagation(); this.klick(b.dataset.p, b.dataset.m); };
    r.addEventListener('touchstart', druck, { passive: false }); r.addEventListener('mousedown', druck);
    const kr = document.getElementById('kreuz'); if (kr) { const c = document.createElement('div'); c.className = 'p-visier'; kr.append(c); this.kreuzEl = kr; }
    this.portraet = new Display(null, 128, 128);
  }
  // Auswahl offen? wahl: Gerät, info: Zeile darunter, stand: { art: 0..1 bereit }, mech: Eigenbau.wahl
  auswahl(an, wahl, info, stand, mech, bereit) {
    this.r.hidden = !an; if (!an) return;
    this.r.querySelectorAll('[data-p]').forEach((b) => { b.classList.toggle('an', b.dataset.p === wahl); b.style.setProperty('--f', Math.round(stand[b.dataset.p] * 100) + '%'); b.classList.toggle('zu', stand[b.dataset.p] < 1); });
    this.r.querySelector('p').textContent = info;
    const N = { beine: 'HYDRAULIC LEGS', duesen: 'JET DRIVE', minigun: 'MINIGUN', raketen: 'ROCKETS', heilung: 'HEALING MODULE', schild: 'SHIELD GENERATOR' };
    this.r.querySelectorAll('[data-m]').forEach((b) => { b.querySelector('b').textContent = N[mech[b.dataset.m]]; b.disabled = !bereit; });
  }
  _hud(dt, z) {
    const B = z.bau, A = this.alt, key = [B.phase, ...Object.values(B.teil).map((x) => Math.round(x * 20)), Math.ceil(B.rest), Math.round(B.leben / 10)].join();
    if (A.mech !== key) {
      A.mech = key; const E = this.mechEl; E.className = 'p-mech ' + B.phase;
      for (const n in B.teil) { const g = E.querySelector('.p-' + n), v = B.aktiv ? B.leben / B.max : B.teil[n]; g.style.fillOpacity = (0.12 + 0.88 * v).toFixed(2); g.classList.toggle('voll', v >= 1 || B.aktiv); }
      E.querySelector('b').textContent = B.aktiv ? Math.ceil(B.rest) : B.bereit ? 'Q' : B.fertig + '/3';
    }
    const G = z.geraete, L = G.liste, k2 = L.map((g) => g.id).join() + '/' + G.plaetze;
    if (A.g !== k2) { A.g = k2; this.gEl.innerHTML = ''; this.karten = Array.from({ length: G.plaetze }, (_, i) => { const d = document.createElement('div'), g = L[i]; d.className = 'p-g' + (g ? '' : ' leer'); if (g) { d.innerHTML = `${ZEICHEN[g.art]}<canvas width="64" height="36"></canvas><u></u><s></s>`; } this.gEl.append(d); return d; }); }
    if ((this.hudUhr = (this.hudUhr || 0) - dt) <= 0) {
      this.hudUhr = 0.1;
      L.forEach((g, i) => { const d = this.karten[i], F = this.figuren.get(g.id); if (!d) return; d.style.setProperty('--l', Math.round(g.leben / g.max * 100) + '%'); d.style.setProperty('--r', Math.round(klemm(g.rest / G.dauer(g.art)) * 100) + '%'); d.classList.toggle('not', g.leben < g.max * 0.35 || g.rest < 3); if (F) d.querySelector('canvas').getContext('2d').drawImage(F.d.c, 0, 0, 64, 36); });
      const w = G.wahl, kz = G.bereit(w) ? 0 : Math.ceil(G.kuehl[w]), kw = w + kz; if (A.w !== kw) { A.w = kw; this.wahlEl.innerHTML = `${ZEICHEN[w]}<b>${PATCH.geraete[w].name}</b>${kz ? `<i>${kz}</i>` : ''}`; this.wahlEl.classList.toggle('zu', kz > 0); }
    }
    // Gesicht im Porträtfeld
    const bild = document.getElementById('leben-bild'); if (bild && this.portraet.c.parentNode !== bild) { bild.innerHTML = ''; bild.append(this.portraet.c); }
    this.portraet.zeige(z.gesicht, this.zeit, dt, klemm(-(z.blick || 0) * 14, -1, 1));
    if (this.kreuzEl) { this.kreuzEl.classList.toggle('p-heil', !!z.zielHeil); this.kreuzEl.classList.toggle('p-mechkreuz', B.aktiv); } this.hud.classList.toggle('patch-mech', B.aktiv);
  }
}
const _farbe = new THREE.Color();
