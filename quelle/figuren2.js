// People and robots of chapters 2 to 6, all facing +z at rotation 0 and all with the same handles, so the director
// (ereignisse2.js) can move them without knowing who they are:
//   userData.pose(name)   'steh' | 'sitz' | 'lieg' | 'knie' | 'salut' | 'daumen' | 'zeig' | 'arme' (raised) | 'hock'
//   userData.gehe(sw)     one step of walking (sw = swing in radians)
//   userData.licht(hex)   recolours the eyes (robots only)
// The bodies come from leute.glb, helden.glb and legion.glb; hats, coats, badges and finds are small meshes on top.
import * as THREE from 'three';
import { alsObjekt } from './modelle.js';
import { figurNetz, technikerNetz, polizistNetz } from './leute.js';
import { feindFigur } from './baustelle.js';

const S = (farbe, rau = 0.7, met = 0.05) => new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: met });
const G = (farbe) => new THREE.MeshBasicMaterial({ color: farbe, toneMapped: false });
const teil = (o, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; o.add(m); return m; };

// a canvas badge (the "9" on the old helmet, KERN's mark)
function plakette(text, grund, farbe, w = 64) {
  if (typeof document === 'undefined') return S(0xffffff);
  const c = document.createElement('canvas'); c.width = c.height = w; const x = c.getContext('2d');
  x.fillStyle = grund; x.fillRect(0, 0, w, w); x.fillStyle = farbe; x.font = `bold ${Math.round(w * 0.8 / Math.max(1, text.length * 0.6))}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, w * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
}

// where the head of a body sits (its own frame), measured once: top centre of the torso part
const _box = new THREE.Box3();
function kopfHoehe(o) { o.updateMatrixWorld(true); _box.setFromObject(o); return _box.max.y; }

// ---- people ------------------------------------------------------------------------------------
// which body, coat colour and what is worn on top (dx, dy, dz from the crown of the head)
const LEUTE = {
  mara: { i: 1, farbe: 0xc8862a, an: (g, h) => { teil(g, new THREE.TorusGeometry(0.05, 0.018, 8, 16), S(0x2a2d33, 0.4, 0.6), -0.06, h - 0.045, 0.115); teil(g, new THREE.TorusGeometry(0.05, 0.018, 8, 16), S(0x2a2d33, 0.4, 0.6), 0.06, h - 0.045, 0.115); teil(g, new THREE.CircleGeometry(0.045, 16), G(0x6fe0ff), -0.06, h - 0.045, 0.121); teil(g, new THREE.CircleGeometry(0.045, 16), G(0x6fe0ff), 0.06, h - 0.045, 0.121); teil(g, new THREE.BoxGeometry(0.26, 0.09, 0.12), S(0x5a3a22, 0.6), 0, 0.98, 0.15); } },
  ruiz: { i: 2, farbe: 0xe07a1e, an: () => {} },
  teo: { i: 4, farbe: 0xe8a020, an: (g, h) => helm(g, h, 0xf0f0ea) },
  velden: { i: 5, farbe: 0x1d1a26, an: (g, h) => { teil(g, new THREE.CylinderGeometry(0.2, 0.33, 0.75, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x1d1a26, roughness: 0.75, side: THREE.DoubleSide }), 0, 0.68, 0); teil(g, new THREE.SphereGeometry(0.135, 14, 10, 0, 6.3, 0, 1.75), S(0xeceaf2, 0.35), 0, h - 0.11, -0.012); teil(g, new THREE.BoxGeometry(0.03, 0.3, 0.02), S(0xb01430, 0.4), 0, h - 0.5, 0.16); } },
  brask: { i: 5, farbe: 0x3a3f4c, an: () => {} },
  hartmann: { art: 'kommissar', farbe: 0x3d4a63, an: () => {} },
  benno: { i: 0, farbe: 0x7a3fb0, an: (g, h) => { const s = S(0x1c1e24, 0.4, 0.4); teil(g, new THREE.TorusGeometry(0.135, 0.02, 8, 18, Math.PI), s, 0, h - 0.12, 0); for (const x of [-0.135, 0.135]) teil(g, new THREE.CylinderGeometry(0.055, 0.055, 0.05, 14), S(0xff9248, 0.5), x, h - 0.14, 0, 0, 0, Math.PI / 2); } },
  aiko: { i: 1, farbe: 0xd84a5a, an: () => {} }, oskar: { i: 5, farbe: 0x3a5f8a, an: (g, h) => helm(g, h, 0xf2c21a) },
  frau: { i: 3, farbe: 0x7a4a6a, an: () => {} }, kind: { i: 4, farbe: 0xc84a5a, mass: 0.72, an: () => {} }, mann: { i: 0, farbe: 0x3a5a7a, an: () => {} },
  patient: { i: 3, farbe: 0xc8dce8, an: () => {} },
};
function helm(g, h, farbe) { teil(g, new THREE.SphereGeometry(0.16, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), S(farbe, 0.35), 0, h - 0.13, 0); teil(g, new THREE.CylinderGeometry(0.2, 0.2, 0.018, 18), S(farbe, 0.35), 0, h - 0.13, 0.02); }

function mensch(W, wer) {
  const d = LEUTE[wer] || LEUTE.mann, k = new THREE.Group(), g = figurNetz(d.farbe, W.leute, d.art, d.i || 0);
  k.add(g);
  d.an(g, W.leute ? kopfHoehe(g) - (d.art ? 0.02 : 0) : 1.8);
  if (d.mass) k.scale.setScalar(d.mass);
  const al = g.getObjectByName('arm_l'), ar = g.getObjectByName('arm_r');
  let hock = false;
  k.userData.gehe = (sw) => { if (g.userData.gehe) g.userData.gehe(sw); };
  k.userData.pose = (p) => {
    const soll = p === 'hock' || p === 'knie';
    if (soll !== hock && g.userData.hocke) { g.userData.hocke(soll); hock = soll; }
    g.rotation.set(p === 'lieg' ? -Math.PI / 2 : 0, 0, 0); g.position.set(0, p === 'lieg' ? 0.16 : p === 'sitz' ? -0.42 : 0, 0);
    // the models look along −z inside the turned body: an arm lifts to the front with +x
    if (al && !hock) { al.rotation.set(p === 'zeig' ? 1.5 : p === 'arme' ? 2.7 : p === 'sitz' ? 0.7 : 0, 0, p === 'arme' ? -0.3 : 0); ar.rotation.set(p === 'daumen' ? 1.35 : p === 'salut' ? 2.2 : p === 'arme' ? 2.7 : p === 'sitz' ? 0.7 : 0, 0, p === 'salut' ? 0.5 : p === 'arme' ? 0.3 : 0); }
    if (p === 'sitz') for (const n of ['bein_l', 'bein_r']) { const b = g.getObjectByName(n); if (b) b.rotation.x = 1.45; }
  };
  return k;
}

// Nour (Volta), Jonas (Funke) and Konrad Wendt: the hero bodies. Wendt wears the white helmet of the shift leader.
function held(W, wer) {
  const name = wer === 'volta' || wer === 'nour' ? 'held_volta' : 'held_funke', k = new THREE.Group();
  if (!W.helden || !W.helden[name] || !W.figurStoff) { const g = mensch(W, 'mann'); k.add(g); Object.assign(k.userData, g.userData); return k; }
  const o = alsObjekt(W.helden[name], W.figurStoff), T = o.teil; k.add(o);
  if (T.waffe) T.waffe.visible = false;
  if (wer === 'wendt' && T.kopf) {
    const weiss = S(0xf2efe6, 0.35), b = new THREE.Box3(); o.updateMatrixWorld(true); b.setFromObject(T.kopf);
    const h = b.max.y - T.kopf.getWorldPosition(new THREE.Vector3()).y;
    teil(T.kopf, new THREE.SphereGeometry(0.195, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), weiss, 0, h - 0.17, 0.0); teil(T.kopf, new THREE.CylinderGeometry(0.255, 0.265, 0.02, 20), weiss, 0, h - 0.17, 0.01);
    teil(T.kopf, new THREE.PlaneGeometry(0.11, 0.11), plakette('9', '#f2c21a', '#16181c'), 0, h - 0.09, 0.2, -0.25);
  }
  k.userData.gehe = (sw) => { T.bein_l.rotation.x = sw; T.bein_r.rotation.x = -sw; };
  k.userData.pose = (p) => {
    o.rotation.set(p === 'lieg' ? -Math.PI / 2 : p === 'knie' ? 0.18 : 0, 0, 0); o.position.y = p === 'lieg' ? 0.25 : p === 'knie' || p === 'sitz' || p === 'hock' ? -0.45 : 0;
    const tief = p === 'knie' || p === 'hock';
    T.bein_l.rotation.x = p === 'sitz' ? -1.45 : tief ? -1.3 : 0; T.bein_r.rotation.x = p === 'sitz' ? -1.45 : tief ? 0.9 : 0;
    if (T.arm_r) T.arm_r.rotation.x = p === 'arme' || p === 'salut' ? -1.6 : 0;
  };
  return k;
}

// ---- robots ------------------------------------------------------------------------------------
// Walkers in other coats. panzer = plates, licht = eyes; the mesh faces +x, turned so that it looks along +z.
export function laeuferFigur(W, { panzer = 0xe6b422, metall = 0x2b2e33, licht = 0xff5a2a, rau = 0.5 } = {}) {
  const k = new THREE.Group(), M = W.modelle && W.modelle.laeufer, auge = G(licht);
  if (!M) { teil(k, new THREE.BoxGeometry(0.7, 1.8, 0.5), S(panzer), 0, 0.9, 0); k.userData = { pose() {}, gehe() {}, licht: (h) => auge.color.setHex(h), T: {} }; return k; }
  const p = S(panzer, rau, 0.35), m = S(metall, 0.55, 0.6), o = alsObjekt(M, (a) => (a === 'panzer' ? p : a === 'lichtauge' ? auge : m)), T = o.teil;
  o.rotation.y = -Math.PI / 2; k.add(o);
  const arm = (n, z, x = 0, u = 0) => { if (T['arm_' + n]) { T['arm_' + n].rotation.set(x, 0, z); if (T['unterarm_' + n]) T['unterarm_' + n].rotation.z = u; } };
  k.userData.T = T; k.userData.innen = o;
  k.userData.gehe = (sw) => { T.bein_l.rotation.z = sw; T.bein_r.rotation.z = -sw; };
  k.userData.licht = (h) => auge.color.setHex(h);
  k.userData.pose = (q) => {
    o.position.y = q === 'sitz' ? -0.62 : q === 'knie' || q === 'hock' ? -0.4 : q === 'lieg' ? 0.25 : 0; o.rotation.z = q === 'lieg' ? Math.PI / 2 : 0;
    const b = q === 'sitz' ? 1.5 : q === 'knie' || q === 'hock' ? 1.2 : 0; T.bein_l.rotation.z = b; T.bein_r.rotation.z = q === 'knie' ? -0.9 : b;
    if (T.schenkel_l) { T.schenkel_l.rotation.z = q === 'sitz' ? -1.4 : 0; T.schenkel_r.rotation.z = q === 'sitz' ? -1.4 : 0; }
    arm('l', q === 'daumen' ? 1.25 : q === 'arme' ? 2.4 : q === 'zeig' ? 1.5 : q === 'gib' ? 1.0 : 0, 0, q === 'daumen' ? 0.5 : 0);
    arm('r', q === 'salut' ? 1.15 : q === 'arme' ? 2.4 : q === 'trag' ? 1.4 : 0, 0, q === 'salut' ? 2.1 : 0);
    if (q === 'trag') arm('l', 1.4);
  };
  return k;
}

// Compass, unit Z-7: a worn Walker in faded green, one shoulder still yellow, green eyes – and the things it collects:
// a cinema ticket, a key ring and the button of a fire jacket on a string across the chest.
export function compassFigur(W) {
  const k = laeuferFigur(W, { panzer: 0x5f8a5a, metall: 0x3a3d38, licht: 0x7dff6a, rau: 0.8 }), T = k.userData.T;
  if (!T.rumpf) return k;
  const r = T.rumpf, schnur = S(0x8a6a42, 0.9), b = new THREE.Box3(), i = k.userData.innen; i.rotation.y = 0; i.updateMatrixWorld(true); b.setFromObject(r);
  const p = r.getWorldPosition(new THREE.Vector3()); i.rotation.y = -Math.PI / 2;
  const h = b.max.y - p.y, vorn = 0.34;
  const y = h * 0.42;
  teil(r, new THREE.TorusGeometry(0.2, 0.008, 6, 26, Math.PI), schnur, vorn, y + 0.06, 0, 0, Math.PI / 2, Math.PI);
  const D = (k.userData.dinge = {});
  D.ticket = teil(r, new THREE.BoxGeometry(0.012, 0.08, 0.13), S(0xe8b84a, 0.8), vorn + 0.03, y - 0.1, -0.13, 0.25);
  D.ring = teil(r, new THREE.TorusGeometry(0.045, 0.009, 6, 16), S(0xc9ccd2, 0.25, 0.9), vorn + 0.03, y - 0.17, 0, 0, Math.PI / 2);
  D.knopf = teil(r, new THREE.CylinderGeometry(0.035, 0.035, 0.016, 16), S(0xd8a83a, 0.3, 0.8), vorn + 0.03, y - 0.1, 0.13, 0, 0, Math.PI / 2);
  // the thumb: a finger that only shows with the thumbs-up
  const hand = T.unterarm_l || T.arm_l;
  if (hand) { const d = teil(hand, new THREE.CapsuleGeometry(0.035, 0.09, 4, 8), S(0x3a3d38, 0.6, 0.4), 0.09, -0.42, 0, 0, 0, -Math.PI / 2); d.visible = false; const alt = k.userData.pose; k.userData.pose = (q) => { alt(q); d.visible = q === 'daumen'; }; }
  return k;
}

// hostile looks for gefecht.setze({ figur }): the figure must face +x and carry the legion's part names
const feind = (W, o) => { const k = laeuferFigur(W, o), i = k.userData.innen; if (!i) return k; i.rotation.y = 0; const g = new THREE.Group(); g.add(i); g.teil = i.teil; return g; };
export const FEINDE = {
  // KERN's keepers (chapter 4): white, soft, blue eyes – the friendliest machines in the city
  verwahrer: (W) => feind(W, { panzer: 0xe9ecf2, metall: 0x7f8794, licht: 0x9fd4ff }),
  // the foreman robot (Mast Fall): the demolition unit in black with a red helmet
  polier: (W) => {
    if (!W.bauModelle || !W.bauModelle.abrissroboter) return feind(W, { panzer: 0x23262c, licht: 0xff2a1a });
    const o = feindFigur(W.bauModelle, 'abrissroboter');
    o.traverse((q) => { if (q.isMesh && q.material !== o.userData.visier) { q.material = q.material.clone(); q.material.color.setHex(0x8a4038); } });
    o.scale.setScalar(1.22); return o;
  },
  // Wendt's moves in steel (Hall 4, first phase): the shift leader's white helmet on a grey Walker with an axe
  wendt: (W) => {
    const g = feind(W, { panzer: 0x3a3f49, metall: 0x20232a, licht: 0xfff0d0 }), T = g.teil || {};
    if (T.kopf) { teil(T.kopf, new THREE.SphereGeometry(0.21, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), S(0xf2efe6, 0.35), 0, 0.16, 0); teil(T.kopf, new THREE.CylinderGeometry(0.28, 0.29, 0.02, 20), S(0xf2efe6, 0.35), 0.02, 0.16, 0); }
    const hand = T.unterarm_r || T.arm_r; if (hand && W.axt) { const a = W.axt(); if (a) { a.position.set(0.1, -0.45, 0); a.rotation.set(0, 0, 0.3); hand.add(a); } }
    const ist = { l: 0, r: 0, y: 0 };
    g.userData.pose = (e, b, dt) => {
      if (!T.arm_r) return; const k = Math.min(1, dt * 9), aus = e.ausholen;
      const zr = aus ? 2.6 : 0.7, y = aus ? { links: 0.8, rechts: -0.8, oben: 0 }[aus.richtung] || 0 : 0;
      ist.r += (zr - ist.r) * k; ist.y += (y - ist.y) * k; ist.l += ((e.deckung === 'oben' ? 2.2 : 1.1) - ist.l) * k;
      T.arm_r.rotation.set(ist.y, 0, ist.r); T.arm_l.rotation.set(e.deckung === 'links' ? -0.5 : 0.4, 0, ist.l);
    };
    return g;
  },
};

// everyone by name
export function figur(W, wer) {
  if (wer === 'compass') return compassFigur(W);
  if (wer === 'verwahrer') return laeuferFigur(W, { panzer: 0xe9ecf2, metall: 0x7f8794, licht: 0x9fd4ff });
  if (wer === 'laeufer') return laeuferFigur(W);
  if (['nour', 'volta', 'jonas', 'wendt'].includes(wer)) return held(W, wer);
  if (wer === 'oskar') { const k = new THREE.Group(), g = technikerNetz(W.leute); g.rotation.y = Math.PI; k.add(g); k.userData.gehe = (sw) => { g.userData.bl.rotation.x = sw; g.userData.br.rotation.x = -sw; }; k.userData.pose = () => g.userData.stelle({}, 0, 0); return k; }
  if (wer === 'polizist') { const k = new THREE.Group(), g = polizistNetz(W.leute); g.rotation.y = Math.PI; k.add(g); k.userData.gehe = (sw) => g.userData.renne(sw); k.userData.pose = (p) => { if (p === 'zeig') g.userData.ziele(); else g.userData.renne(0); }; return k; }
  return mensch(W, wer);
}
export const FIGUREN = [...Object.keys(LEUTE), 'nour', 'volta', 'jonas', 'wendt', 'oskar', 'polizist', 'compass', 'verwahrer', 'laeufer'];
