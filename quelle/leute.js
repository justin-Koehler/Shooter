// People of the story events (ereignisse.js): Oskar Lenz the grid technician, police officers on foot, bystanders and the
// inspector. Models from modelle/leute.glb (werkzeuge/blender/leute.py, they look along −z); without it the old cylinder
// figures. Both versions carry the same userData, so ereignisse.js does not care which one it got:
//   figurNetz      hocke(an), gehe(sw)                                       front +z
//   polizistNetz   bl, br, arme, waffe, licht, renne(sw), ziele()            front −z
//   technikerNetz  bl, br, rumpf, armL, armR, box, kegel, stelle(o, sw, zeit) front −z
import * as THREE from 'three';
import { GALA, GEMALT, setzeKopf, statur } from './koepfe.js';
import { FIGUREN, BREITE, ZEILE, TEILE, male, feld } from './kleidmalerei.js';
import { fernAllein, vergroebere } from './fernfigur.js';
import { Form } from './brooklynform.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const HOCKE_NEIG = 0.55;                      // = leute_teile.NEIG: lean of the upper body when crouching
export const BUERGER = ['buerger_a', 'buerger_b', 'buerger_c', 'buerger_d', 'buerger_e', 'buerger_f'];
const ARTEN = { kommissar: 'kommissar', fahrer: 'buerger_c' };
const KOPF_VON = { gala_herr: 'buerger_a', gala_dame: 'buerger_b', gala_lady: 'buerger_d' };
const GLUEHT = { reflex: 0.3, signal: 0.06, leucht: 2.2 };   // self-lit share per art: reflective stripes, hi-vis cloth, lamps
// roughness and metalness per art (= leute_bild.RAUH): skin and hair softer, eyes glossy, leather and lacquer shine
export const RAUH = { matt: 0.82, mantel: 0.8, manteld: 0.8, mantelh: 0.8, haut: 0.6, haar: 0.5, glanz: 0.2, leder: 0.45, gummi: 0.9, lack: 0.35, metall: 0.32, reflex: 0.55, signal: 0.7, leucht: 0.5 };
const TON = { mantel: 1, manteld: 0.72, mantelh: 1.2 };  // coat tones follow the tint farbe

// Painted cloth (kleidmalerei.js): one atlas for everybody, a row painted when its figure is first built. The low levels
// switch it off before anything is built (ohneKleidMalerei) and keep geometry and shader as they were.
let _bemalt = true, _atlas = null; const _zeilen = new Set();
export function ohneKleidMalerei() { _bemalt = false; }
function kleidAtlas() {
  if (_atlas) return _atlas;
  const H = FIGUREN.length * ZEILE, t = new THREE.DataTexture(new Uint8Array(BREITE * H * 4).fill(128), BREITE, H);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return (_atlas = t);
}
// per vertex: where it lies round the axis of its part (x, height in the field 0..1, z) and the field in the atlas
function malLage(g, name, knoten) {
  const teil = /^rumpf$|^kommissar$/.test(knoten) ? 'rumpf' : /^arm_/.test(knoten) ? 'arm' : /^bein_/.test(knoten) ? 'bein' : null;
  const p = g.attributes.position, n = p.count, mal = new Float32Array(n * 3), wo = new Float32Array(n * 4);
  if (teil && FIGUREN.includes(name)) {
    if (!_zeilen.has(name)) { const t = kleidAtlas(); male(t.image.data, name); _zeilen.add(name); t.needsUpdate = true; }
    const [y0, y1] = TEILE[teil].y, f = feld(name, teil);
    let tief = 0, hx = 0, hz = 0, m = 0;                                // an arm leans outwards: its axis goes to the hand
    if (teil === 'arm') { for (let i = 0; i < n; i++) tief = Math.min(tief, p.getY(i)); for (let i = 0; i < n; i++) if (p.getY(i) < tief + 0.09) { hx += p.getX(i); hz += p.getZ(i); m++; } hx /= m || 1; hz /= m || 1; }
    for (let i = 0; i < n; i++) {
      const y = p.getY(i), a = tief ? Math.min(1, y / tief) : 0;
      mal[i * 3] = p.getX(i) - hx * a; mal[i * 3 + 1] = (y - y0) / (y1 - y0); mal[i * 3 + 2] = p.getZ(i) - hz * a;
      wo.set(f, i * 4);
    }
  }
  return [new THREE.BufferAttribute(mal, 3), new THREE.BufferAttribute(wo, 4)];
}
// the fragment turns the position into the atlas: across = angle round the part, so the seam at the back cannot smear
const MALEN = `#include <color_fragment>
if (vFeld.z > 0.0) {
  float rund = atan(vMal.x, -vMal.z) / 6.2831853 + 0.5;
  vec2 q = vFeld.xy + vec2(rund, clamp(vMal.y, 0.0, 1.0)) * vFeld.zw;
  vec2 dx = dFdx(vec2(rund, vMal.y)), dy = dFdy(vec2(rund, vMal.y));
  dx.x -= floor(dx.x + 0.5); dy.x -= floor(dy.x + 0.5);
  diffuseColor.rgb *= textureGrad(uKleid, q, dx * vFeld.zw, dy * vFeld.zw).rgb * 1.9921875;
}`;

// one material for every person: vertex colours; per vertex 'glueht' (self-lit share) and 'stoff' (roughness, metalness)
let _koerper = null;
export function koerperStoff() {
  if (_koerper) return _koerper;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.05, emissive: 0xffffff });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float glueht;\nattribute float toene;\nattribute vec2 stoff;\nvarying float vGlueht;\nvarying vec2 vStoff;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlueht = glueht;\nvStoff = stoff;')
      // crowd figures are instances: the coat (toene > 0) takes the instance's colour, everything else keeps its own
      .replace('#include <color_vertex>', '#ifdef USE_INSTANCING_COLOR\nvColor = vec4(1.0);\nvColor.rgb = toene > 0.0 ? min(instanceColor * toene, vec3(1.0)) : color.rgb;\n#else\n#include <color_vertex>\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlueht;\nvarying vec2 vStoff;')
      .replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vColor.rgb * vGlueht;')
      .replace('float roughnessFactor = roughness;', 'float roughnessFactor = vStoff.x;')
      .replace('float metalnessFactor = metalness;', 'float metalnessFactor = vStoff.y;');
    if (!_bemalt) return;
    sh.uniforms.uKleid = { value: kleidAtlas() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mal;\nattribute vec4 malfeld;\nvarying vec3 vMal;\nvarying vec4 vFeld;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMal = mal;\nvFeld = malfeld;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uKleid;\nvarying vec3 vMal;\nvarying vec4 vFeld;')
      .replace('#include <color_fragment>', MALEN);
  };
  m.customProgramCacheKey = () => 'leute' + _bemalt;
  return (_koerper = m);
}

// Painted cloth: a factor per vertex, worked out once from where it sits on the figure (leute.glb stays small).
// x, y, z local to the node, ny the normal's height; knoten: rumpf, arm_l, bein_r …
const STOFFE = /^(mantel|manteld|mantelh|matt|leder|signal|gummi)$/;
const rausch = (x, y, z) => Math.sin(x * 31 + y * 11) * Math.sin(y * 23 - z * 17) * Math.sin(z * 29 + x * 13);
export function malton(knoten, x, y, z, ny, leder = false) {
  let f = 1 + rausch(x, y, z) * 0.11 + ny * 0.1;                          // brush patches; lit from above
  if (/^arm/.test(knoten)) f *= 1 + 0.07 * Math.sin(y * 34 + x * 22) - (y > -0.07 ? 0.05 : 0) + (Math.abs(y + 0.27) < 0.05 ? -0.12 : 0);
  else if (/^bein/.test(knoten)) {
    if (leder && y < -0.8) f *= z < -0.09 ? 0.8 : 1;                      // the toe cap of a shoe
    else f *= (y > -0.2 ? 0.86 : 1) + 0.07 * Math.sin(y * 27 + x * 40) + (Math.abs(y + 0.43) < 0.05 && z < 0 ? 0.1 : 0) - (y < -0.72 ? 0.08 : 0);   // worn knees, dusty hems
  } else if (/rumpf|hock/.test(knoten)) f *= 0.9 + 0.2 * Math.min(1, Math.max(0, (y + 0.3) / 0.75)) + 0.06 * Math.sin(y * 38 + x * 19) * (y < 0.2 ? 1 : 0.3) - Math.max(0, Math.abs(x) - 0.13) * 0.9;
  return Math.min(1.22, Math.max(0.68, f));
}

// all parts of a node in one geometry; 'mantel' (the coat) takes the colour farbe, or with menge the instance colour
const _c = new THREE.Color(), LAGER = new Map();
function verschmelze(teile, farbe, menge, knoten, name) {
  const liste = teile.map(({ art, geo, kopf }) => {
    const n = geo.attributes.position.count, g = new THREE.BufferGeometry();
    g.setAttribute('position', geo.attributes.position); g.setAttribute('normal', geo.attributes.normal);
    let col = geo.attributes.color;
    if (TON[art] && farbe !== undefined && !menge) {
      _c.setHex(farbe); const t = TON[art], a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { a[i * 3] = Math.min(1, _c.r * t); a[i * 3 + 1] = Math.min(1, _c.g * t); a[i * 3 + 2] = Math.min(1, _c.b * t); }
      col = new THREE.BufferAttribute(a, 3);
    }
    const toene = new Float32Array(n).fill(menge ? TON[art] || 0 : 0);
    if (STOFFE.test(art)) {   // paint the cloth: into the colour, or for a crowd coat into its share of the instance colour
      const p = geo.attributes.position, nn = geo.attributes.normal, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const m = malton(knoten, p.getX(i), p.getY(i), p.getZ(i), nn.getY(i), art === 'leder');
        a[i * 3] = Math.min(1, col.getX(i) * m); a[i * 3 + 1] = Math.min(1, col.getY(i) * m); a[i * 3 + 2] = Math.min(1, col.getZ(i) * m);
        toene[i] *= m;
      }
      col = new THREE.BufferAttribute(a, 3);
    }
    g.setAttribute('color', col);
    g.setAttribute('glueht', new THREE.BufferAttribute(new Float32Array(n).fill(GLUEHT[art] || 0), 1));
    g.setAttribute('toene', new THREE.BufferAttribute(toene, 1));
    const st = new Float32Array(n * 2), rau = RAUH[art] ?? 0.72, met = art === 'metall' ? 0.6 : 0.02;
    for (let i = 0; i < n; i++) { st[i * 2] = rau; st[i * 2 + 1] = met; }
    g.setAttribute('stoff', new THREE.BufferAttribute(st, 2));
    if (_bemalt) { const [mal, wo] = malLage(g, STOFFE.test(art) ? name : null, knoten); g.setAttribute('mal', mal); g.setAttribute('malfeld', wo); }
    if (!Form.grob) return g;
    return vergroebere(g, kopf || knoten === 'kopf' ? KOPFRASTER : NAHRASTER);
  });
  const g = liste.length > 1 ? mergeGeometries(liste) : liste[0];
  g.computeBoundingSphere();
  return g;
}
const NAHRASTER = 0.022, KOPFRASTER = 0.004;   // weak levels (Form.grob): closer vertices of near figures become one; faces stay
function geoVon(k, teile, farbe, menge) {
  let g = LAGER.get(k); if (g) return g;
  g = verschmelze(teile, farbe, menge, k.split(':')[1], k.split(':')[0]);
  LAGER.set(k, g); return g;
}

// Elbows: the model's arm is one piece hanging from the shoulder; it is cut at the elbow so that it can bend
// (crossed arms, hands in pockets, a phone at the ear). A ball in the joint closes the gap. -> { oben, unten, e, hand }
const ELLE = 0.46;                                   // share of the arm (shoulder to finger tips) above the elbow
const GELENK = new Map();
function ellbogen(k, geo) {
  let r = GELENK.get(k); if (r) return r;
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, namen = Object.keys(g.attributes);
  let tief = 0; for (let i = 0; i < p.count; i++) tief = Math.min(tief, p.getY(i));
  const y = tief * ELLE, seite = [[], []];
  for (let i = 0; i < p.count; i += 3) seite[(p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 > y ? 0 : 1].push(i, i + 1, i + 2);
  const mitte = (von, bis) => { const s = new THREE.Vector3(), v = new THREE.Vector3(); let n = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) >= von && p.getY(i) <= bis) { s.add(v.fromBufferAttribute(p, i)); n++; } return s.multiplyScalar(1 / (n || 1)); };
  const e = mitte(y - 0.035, y + 0.035); e.y = y;
  const hand = mitte(tief, tief + 0.09);
  const stueck = (idx, dx) => {
    const h = new THREE.BufferGeometry();
    for (const n of namen) {
      const a = g.attributes[n], s = a.itemSize, f = new Float32Array(idx.length * s);
      for (let i = 0; i < idx.length; i++) for (let c = 0; c < s; c++) f[i * s + c] = a.getComponent(idx[i], c) - (n === 'position' ? dx.getComponent(c) : 0);
      h.setAttribute(n, new THREE.BufferAttribute(f, s));
    }
    return h;
  };
  // the joint ball wears the sleeve: colour and stuff of the vertex nearest to the elbow
  let nah = 0, wie = 1e9; const v = new THREE.Vector3();
  for (const i of seite[0]) { const d = v.fromBufferAttribute(p, i).distanceTo(e); if (d < wie) { wie = d; nah = i; } }
  let radius = 0, n = 0; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - y) < 0.04) { v.fromBufferAttribute(p, i); radius += Math.hypot(v.x - e.x, v.z - e.z); n++; }
  // a ball of this radius at o, coloured and finished like the vertex i
  const ball = (r, i, o, fein = 1) => {
    const h = new THREE.IcosahedronGeometry(r, fein).translate(o.x, o.y, o.z); h.deleteAttribute('uv');
    for (const name of namen) {
      if (name === 'position' || name === 'normal') continue;
      const a = g.attributes[name], s = a.itemSize, f = new Float32Array(h.attributes.position.count * s);
      for (let k = 0; k < f.length; k++) f[k] = a.getComponent(i, k % s);
      h.setAttribute(name, new THREE.BufferAttribute(f, s));
    }
    return h;
  };
  // elbow and shoulder: a raised or bent arm would show the open end of the sleeve
  const r2 = Math.min(0.055, (radius / (n || 1)) * 0.96), oben = mergeGeometries([stueck(seite[0], new THREE.Vector3()), ball(r2 * 0.98, nah, new THREE.Vector3(0, -0.022, 0), 2)]);
  const unten = mergeGeometries([stueck(seite[1], e), ball(r2, nah, new THREE.Vector3())]);
  oben.computeBoundingSphere(); unten.computeBoundingSphere(); unten.computeBoundingBox();
  GELENK.set(k, (r = { oben, unten, e, hand: hand.sub(e) }));
  return r;
}

// torso and head of a node as one list of parts (one mesh, one draw call)
const GANZ = new WeakMap();
function mitKopf(m) {
  let l = GANZ.get(m);
  if (!l) { const k = m.kinder.kopf, p = k.pos; GANZ.set(m, (l = [...m.teile, ...k.teile.map((t) => ({ art: t.art, kopf: true, geo: t.geo.clone().translate(p.x, p.y, p.z) }))])); }
  return l;
}

// model tree from leute.glb: one mesh per node (the police light gets its own, it blinks); o.teil[name] = node.
// eigenerKopf: the head is a node of its own; gelenke: arms with elbows; menge: coat colour per instance (see verschmelze)
function bau(M, name, farbe, schatten, eigenerKopf = false, gelenke = false, menge = false) {
  const T = {};
  const geh = (m, k) => {
    const o = new THREE.Group(); o.name = k;
    const teile = m.kinder.kopf && !eigenerKopf ? mitKopf(m) : m.teile;   // the head is a node of its own only where it gets swapped
    const leucht = k === 'licht' ? teile.filter((t) => t.art === 'leucht') : [], rest = teile.filter((t) => !leucht.includes(t));
    const gefaerbt = menge || !rest.some((t) => TON[t.art]) ? 'x' : farbe;   // same geometry whatever the coat colour
    const key = `${name}:${k}:${gefaerbt}:${menge}:${eigenerKopf}`;
    if (rest.length) {
      let geo = geoVon(key, rest, farbe, menge);
      const g = gelenke && /^arm_/.test(k) ? ellbogen(key, geo) : null;
      const me = new THREE.Mesh(g ? g.oben : geo, koerperStoff()); me.castShadow = schatten; o.add(me);
      if (menge) me.userData.ton = farbe;
      if (g) {
        const u = new THREE.Group(); u.name = 'unter' + k; u.position.copy(g.e); o.add(u); T[u.name] = u;
        const mu = new THREE.Mesh(g.unten, koerperStoff()); mu.castShadow = schatten; u.add(mu);
        if (menge) mu.userData.ton = farbe;
        u.userData.hand = g.hand; o.userData.ell = g.e; u.rotation.x = 0.22;          // nobody lets the arms hang like sticks
      }
    }
    if (leucht.length) { T.leucht = new THREE.Mesh(geoVon(`${name}:${k}:leucht`, leucht), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); o.add(T.leucht); }
    for (const n in m.kinder) { if (n === 'kopf' && !eigenerKopf) continue; const c = geh(m.kinder[n], n); c.position.copy(m.kinder[n].pos); c.quaternion.copy(m.kinder[n].quat); o.add(c); T[n] = c; }
    return o;
  };
  const o = geh(M[name], name); o.teil = T;
  return o;
}

// a bystander: variant i (0–5) or art ('kommissar', 'fahrer'); farbe tints the coat. Crouches with posed parts.
// fein: painted head and elbows (off for the crowd on the two low levels); menge: drawn as instances (volk.js)
export function figurNetz(farbe = 0x3a4a6a, M = null, art = null, i = 0, wer = null, { fein = false, menge = false } = {}) {
  const name = M && (GEMALT.includes(wer) || GALA.includes(wer)) && M[wer] ? wer : ARTEN[art] || BUERGER[i % BUERGER.length];   // story people and gala guests have their own clothes
  if (!M || !M[name]) return altFigur(farbe);
  const gemalt = GEMALT.includes(wer), gala = GALA.includes(name), kopf = gemalt || (fein && (gala || BUERGER.includes(name)));
  const innen = bau(M, name, farbe, false, kopf, fein, menge), T = innen.teil, R = T.rumpf, steh = R.position.clone(), hock = T.hockbeine;
  innen.rotation.y = Math.PI;                          // the models look along −z, bystanders along +z
  if (gemalt) { setzeKopf(T.kopf, wer); statur(innen, T.kopf, wer); } else if (kopf) setzeKopf(T.kopf, KOPF_VON[name] || name);
  if (gala) statur(innen, T.kopf, name);
  const g = new THREE.Group(); g.add(innen);
  if (hock) hock.visible = T.hockarme.visible = false;
  g.userData.hocke = (an) => {
    if (!hock) return;
    hock.visible = T.hockarme.visible = an;
    T.bein_l.visible = T.bein_r.visible = T.arm_l.visible = T.arm_r.visible = !an;
    R.position.copy(an ? hock.position : steh); R.rotation.set(an ? -HOCKE_NEIG : 0, 0, 0);
  };
  g.userData.gehe = (sw) => {
    if (!T.bein_l) return;
    T.bein_l.rotation.x = sw; T.bein_r.rotation.x = -sw; T.arm_l.rotation.x = -sw * 0.7; T.arm_r.rotation.x = sw * 0.7;
  };
  if (!menge && !gemalt) fernAllein(g, innen, koerperStoff());
  return g;
}

// A resident waiting in a flat (mission 1): a bystander from leute.glb in a warm coat, one hand raised (cylinder figure without it).
export function bewohnerFigur(n, leute = null) {
  const nr = typeof n === 'number' ? n : [...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0);
  const g = figurNetz([0x8a5a3a, 0x4a6a8a, 0x7a3a4a, 0x5a7a4a, 0x6a5a8a, 0x8a7a3a][nr % 6], leute, null, nr);
  const arm = g.getObjectByName('arm_r');
  if (arm) arm.rotation.z = 2.6;                     // waves
  return g;
}

// a police officer on foot: dark blue uniform, cap, yellow vest, a pistol; blue light blinking on the shoulder
export function polizistNetz(M = null) {
  if (!M || !M.polizist) return altPolizist();
  const g = bau(M, 'polizist', undefined, false), T = g.teil;
  T.arm_l.userData.x = -0.23; T.arm_r.userData.x = 0.23;
  T.leucht.material.color.setHex(0x3060ff);
  fernAllein(g, g, koerperStoff());
  Object.assign(g.userData, {
    bl: T.bein_l, br: T.bein_r, arme: T.rumpf, waffe: T.waffe, licht: T.leucht,
    renne(sw) { T.bein_l.rotation.x = sw; T.bein_r.rotation.x = -sw; T.arm_l.rotation.set(-sw * 0.7, 0, 0); T.arm_r.rotation.set(sw * 0.7, 0, 0); },
    // both hands on the pistol, arms straight to the front
    ziele() { T.bein_l.rotation.x = 0.15; T.bein_r.rotation.x = -0.25; T.arm_r.rotation.set(Math.PI / 2 - 0.05, 0, -0.35); T.arm_l.rotation.set(Math.PI / 2 + 0.02, 0, 0.45); T.waffe.visible = true; },
  });
  return g;
}

// Oskar Lenz, grid technician: orange hi-vis jacket, yellow helmet with a headlamp, a toolbox in the right hand
export function technikerNetz(M = null) {
  if (!M || !M.techniker) return altTechniker();
  const g = bau(M, 'techniker', undefined, true, true), T = g.teil, R = T.rumpf, steh = R.position.clone(), hock = T.hockbeine;
  hock.visible = false;
  setzeKopf(T.kopf, 'oskar'); statur(g, T.kopf, 'oskar');
  const kegel = new THREE.SpotLight(0xffe8b0, 30, 22, 0.5, 0.6, 1.4); kegel.target.position.set(0, -1.64, -5.8); T.lampe.add(kegel, kegel.target);
  const u = g.userData;
  Object.assign(u, { bl: T.bein_l, br: T.bein_r, rumpf: R, armL: T.arm_l, armR: T.arm_r, box: T.kiste, kegel });
  // walks with the box; ducks with an arm over the helmet when robots are close; kneels and works at the gate
  u.stelle = (o, sw, zeit) => {
    const tief = !!(o.duckt || o.arbeitet);
    hock.visible = tief; T.bein_l.visible = T.bein_r.visible = !tief;
    R.position.copy(tief ? hock.position : steh); R.rotation.set(o.duckt ? -HOCKE_NEIG : o.arbeitet ? -HOCKE_NEIG * 0.6 : 0, 0, 0);
    T.bein_l.rotation.x = sw; T.bein_r.rotation.x = -sw;
    T.arm_l.rotation.set(o.duckt ? 0.6 : -sw * 0.6, 0, o.duckt ? 2.5 : 0);
    T.arm_r.rotation.set(o.arbeitet ? 0.9 + Math.sin(zeit * 9) * 0.25 : 0, 0, 0);
    T.kiste.visible = !o.arbeitet;
  };
  return g;
}

// ---- the old cylinder figures, used when leute.glb is missing ----
function altFigur(farbe) {
  const g = new THREE.Group(), innen = new THREE.Group(); g.add(innen);
  const m = (geo, c, x, y, z) => { const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })); o.position.set(x, y, z); innen.add(o); return o; };
  m(new THREE.CylinderGeometry(0.24, 0.3, 1.0, 10), farbe, 0, 0.95, 0);
  m(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), 0x2a2a30, -0.12, 0.25, 0); m(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), 0x2a2a30, 0.12, 0.25, 0);
  m(new THREE.SphereGeometry(0.17, 12, 10), 0xd9b08c, 0, 1.62, 0);
  const arm = m(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 6), farbe, 0.32, 1.55, 0); arm.rotation.z = -0.5;
  g.userData.hocke = (an) => { innen.scale.y = an ? 0.72 : 1; innen.position.y = an ? -0.45 : 0; };
  g.userData.gehe = () => {};
  return g;
}

function altPolizist() {
  const g = new THREE.Group();
  const blau = new THREE.MeshStandardMaterial({ color: 0x1b2a4a, roughness: 0.75 });
  const weste = new THREE.MeshStandardMaterial({ color: 0xc8d838, roughness: 0.6, emissive: 0x2a3008 });
  const schwarz = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.5 });
  const haut = new THREE.MeshStandardMaterial({ color: 0xc99a78, roughness: 0.8 });
  const m = (geo, mat, x, y, z, o = g) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); o.add(q); return q; };
  const bein = (x) => { const b = new THREE.Group(); b.position.set(x, 0.9, 0); m(new THREE.CylinderGeometry(0.09, 0.08, 0.86, 6), blau, 0, -0.43, 0, b); m(new THREE.BoxGeometry(0.14, 0.1, 0.26), schwarz, 0, -0.86, -0.05, b); g.add(b); return b; };
  const bl = bein(-0.12), br = bein(0.12);
  m(new THREE.CylinderGeometry(0.23, 0.2, 0.62, 10), blau, 0, 1.22, 0);
  m(new THREE.CylinderGeometry(0.245, 0.215, 0.42, 10), weste, 0, 1.28, 0);
  m(new THREE.SphereGeometry(0.15, 12, 10), haut, 0, 1.7, 0);
  m(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), blau, 0, 1.82, 0); m(new THREE.BoxGeometry(0.2, 0.03, 0.12), schwarz, 0, 1.79, -0.14);
  const arme = new THREE.Group(); arme.position.set(0, 1.45, 0); g.add(arme);
  for (const x of [-0.27, 0.27]) { const a = m(new THREE.CylinderGeometry(0.065, 0.06, 0.58, 6), blau, x, -0.26, 0, arme); a.userData.x = x; }
  const waffe = m(new THREE.BoxGeometry(0.08, 0.12, 0.26), schwarz, 0.05, -0.05, -0.45, arme);
  const licht = m(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0x3060ff, toneMapped: false }), -0.22, 1.55, 0);
  const arm = (f) => arme.children.forEach((a) => { if (a.userData.x !== undefined) f(a); });
  g.userData = {
    bl, br, arme, waffe, licht,
    renne(sw) { bl.rotation.x = sw; br.rotation.x = -sw; arme.rotation.x = 0; arm((a) => { a.rotation.x = (a.userData.x > 0 ? sw : -sw) * 0.7; a.position.z = 0; }); },
    ziele() { bl.rotation.x = 0.15; br.rotation.x = -0.25; waffe.visible = true; arm((a) => { a.rotation.x = Math.PI / 2; a.position.set(a.userData.x * 0.4, 0, -0.26); }); },
  };
  return g;
}

function altTechniker() {
  const g = new THREE.Group();
  const jacke = new THREE.MeshStandardMaterial({ color: 0xe8681c, roughness: 0.65, emissive: 0x401400 });
  const streif = new THREE.MeshStandardMaterial({ color: 0xdadada, roughness: 0.3, emissive: 0x606060 });
  const hose = new THREE.MeshStandardMaterial({ color: 0x2b3340, roughness: 0.8 });
  const helm = new THREE.MeshStandardMaterial({ color: 0xf2c21a, roughness: 0.4 });
  const haut = new THREE.MeshStandardMaterial({ color: 0xc99a78, roughness: 0.8 });
  const kiste = new THREE.MeshStandardMaterial({ color: 0xb0201c, roughness: 0.5, metalness: 0.3 });
  const m = (geo, mat, x, y, z, o = g) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); o.add(q); return q; };
  const bein = (x) => { const b = new THREE.Group(); b.position.set(x, 0.9, 0); m(new THREE.CylinderGeometry(0.1, 0.09, 0.86, 6), hose, 0, -0.43, 0, b); m(new THREE.BoxGeometry(0.15, 0.12, 0.28), hose, 0, -0.86, -0.05, b); g.add(b); return b; };
  const bl = bein(-0.12), br = bein(0.12);
  const rumpf = new THREE.Group(); g.add(rumpf);
  m(new THREE.CylinderGeometry(0.25, 0.23, 0.66, 10), jacke, 0, 1.24, 0, rumpf);
  for (const y of [1.08, 1.32]) m(new THREE.CylinderGeometry(0.255, 0.24, 0.05, 10), streif, 0, y, 0, rumpf);
  m(new THREE.SphereGeometry(0.15, 12, 10), haut, 0, 1.72, 0, rumpf);
  m(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), helm, 0, 1.78, 0, rumpf);
  m(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 14), helm, 0, 1.78, 0, rumpf);
  const lampe = m(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 8), new THREE.MeshBasicMaterial({ color: 0xfff2c0, toneMapped: false }), 0, 1.84, -0.16, rumpf); lampe.rotation.x = Math.PI / 2;
  const kegel = new THREE.SpotLight(0xffe8b0, 30, 22, 0.5, 0.6, 1.4); kegel.position.set(0, 1.84, -0.18); kegel.target.position.set(0, 0.2, -6); rumpf.add(kegel, kegel.target);
  const armL = m(new THREE.CylinderGeometry(0.07, 0.065, 0.6, 6), jacke, -0.3, 1.2, 0, rumpf), armR = m(new THREE.CylinderGeometry(0.07, 0.065, 0.6, 6), jacke, 0.3, 1.2, 0, rumpf);
  const box = m(new THREE.BoxGeometry(0.42, 0.22, 0.2), kiste, 0.38, 0.8, 0, rumpf);
  const u = g.userData = { bl, br, rumpf, armL, armR, box, kegel };
  u.stelle = (o, sw, zeit) => {
    bl.rotation.x = sw; br.rotation.x = -sw; armL.rotation.x = -sw * 0.6;
    const tief = o.duckt ? 0.45 : o.arbeitet ? 0.5 : 0;
    rumpf.position.y = -tief; rumpf.rotation.x = o.duckt ? -0.5 : o.arbeitet ? -0.3 : 0;
    armL.rotation.z = o.duckt ? 2.4 : 0; armR.rotation.z = o.duckt ? -2.4 : o.arbeitet ? -0.6 + Math.sin(zeit * 9) * 0.3 : 0;
    bl.visible = br.visible = true; box.visible = !o.arbeitet;
  };
  return g;
}
