// The prologue's building site (Day Shift) from modelle/baustelle.glb (werkzeuge/blender/baustelle*.py):
// layout, collision, printed signs, the worker robots and their hostile twins (used by ereignisse.js).
// Static props are merged into one mesh per material (few draw calls); moving parts stay objects.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alsObjekt, flach } from './modelle.js';

// materials by art: [roughness, metalness]; glowing arts stay unlit
const ARTEN = { lack: [0.4, 0.05], metall: [0.35, 0.85], chrom: [0.14, 1], matt: [0.75, 0.1], gummi: [0.92, 0], holz: [0.82, 0], beton: [0.95, 0], plane: [0.85, 0], glas: [0.08, 0.4] };
const _stoffe = {};
export function bauStoff(art) {
  if (_stoffe[art]) return _stoffe[art];
  const [r, me] = ARTEN[art] || [0.6, 0.1];
  return (_stoffe[art] = /^(leucht|licht|glimm)/.test(art) ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
    : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: me }));
}

// painted look: each piece a little darker at its foot (a soft, hand-painted gradient, grounds the props)
function verlauf(geo, tief = 0.74, hoehe = 2.4) {
  if (geo.userData.verlauf) return geo; geo.userData.verlauf = true;
  geo.computeBoundingBox();
  const p = geo.attributes.position, c = geo.attributes.color, y0 = geo.boundingBox.min.y, h = Math.min(hoehe, geo.boundingBox.max.y - y0) || 1;
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(1, (p.getY(i) - y0) / h), f = tief + (1 - tief) * t * t * (3 - 2 * t);
    c.setXYZ(i, c.getX(i) * f, c.getY(i) * f, c.getZ(i) * f);
  }
  c.needsUpdate = true;
  return geo;
}

// part names without Blender's ".001"
function teile(o) {
  const T = {};
  for (const n in o.teil) T[n.replace(/\.\d+$/, '')] = T[n.replace(/\.\d+$/, '')] || o.teil[n];
  return T;
}

// a robot as an object: own visor material (recoloured on malfunction), gradient per part
export function roboterObjekt(modell, visier) {
  const o = alsObjekt(modell, bauStoff), T = teile(o), vm = new THREE.MeshBasicMaterial({ color: visier, toneMapped: false });
  o.traverse((q) => { if (q.isMesh) { verlauf(q.geometry, 0.82, 1.2); q.castShadow = true; } });
  if (T.visier) T.visier.traverse((q) => { if (q.isMesh) q.material = vm; });
  o.teil = T; o.userData.visier = vm;
  return o;
}

// printed signs: one canvas for all, every face a piece of it
function schildTextur() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d'), Y = '#f2b82a', A = '#2a2e35', W = '#f4f4f0', T = '#2fe0d0';
  const fach = (x0, y0, w, h, grund, zeilen) => {
    x.fillStyle = grund; x.fillRect(x0, y0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [t, groesse, farbe, dy, stil] of zeilen) {
      let g = groesse; x.font = `${stil || 'bold'} ${g}px sans-serif`;
      while (x.measureText(t).width > w * 0.9 && g > 10) { g -= 2; x.font = `${stil || 'bold'} ${g}px sans-serif`; }   // fit the line
      x.fillStyle = farbe; x.fillText(t, x0 + w / 2, y0 + h * dy);
    }
  };
  // gate header (10.4 x 0.96 m)
  fach(0, 0, 1024, 96, W, [['BRASK BAU  ·  FESTIVAL STAGE  ·  PLAZA STREET', 50, A, 0.54]]);
  x.fillStyle = Y; x.fillRect(0, 0, 1024, 10); x.fillRect(0, 86, 1024, 10);
  // fence banners (3.0 x 1.1 m)
  fach(0, 100, 512, 188, Y, [['BRASK BAU', 84, A, 0.4], ['building tomorrow, today', 30, A, 0.8, 'italic bold']]);
  x.strokeStyle = A; x.lineWidth = 10; x.strokeRect(30, 128, 70, 70);
  fach(512, 100, 512, 188, Y, [['FESTIVAL OF LIGHTS', 52, A, 0.36], ['TONIGHT 20:00', 46, '#c84a1a', 0.74]]);
  // site board (2.4 x 1.4 m)
  fach(0, 300, 512, 300, W, [['BRASK BAU', 64, A, 0.17], ['Festival of Lights stage', 30, A, 0.38], ['Client: City of Lighthaven', 24, '#555', 0.53, ''],
    ['HARD HATS ON SITE', 32, '#c84a1a', 0.72], ['Robots at work · keep clear', 24, A, 0.88, '']]);
  x.fillStyle = Y; x.fillRect(0, 300, 512, 14);
  // coffee sign (0.9 x 0.45 m)
  fach(512, 300, 256, 128, A, [['COFFEE', 54, Y, 0.42], ['help yourself', 22, T, 0.8, 'italic']]);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}
const FAECHER = { tor: [0, 0, 1024, 96], bannerA: [0, 100, 512, 188], bannerB: [512, 100, 512, 188], tafel: [0, 300, 512, 300], kaffee: [512, 300, 256, 128] };

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _y = new THREE.Vector3(0, 1, 0);

// E: the Ereignisse (for _netz, w), e: { ort, dreh }. Fills E.kran, E.mischer, E.mischKnopf, E.baken, E.kaffee, E.bauSchirm,
// E.bauRobo, E.bauTraeger, and the collision boxes.
export function baueBaustelle(E, e) {
  const W = E.w, Mo = W.bauModelle, [cx, cz] = e.ort, d = e.dreh || 0, c = Math.cos(d), sn = Math.sin(d), Q = Math.PI / 2;
  const at = (u, v) => ({ x: cx + u * c - v * sn, z: cz + u * sn + v * c });
  // a box turned with its piece: hx along the model's x, hz along its depth
  const kasten = (p, w, hx, hz, h) => {
    const a = Math.abs(Math.cos(w)), b = Math.abs(Math.sin(w)), ex = a * hx + b * hz, ez = b * hx + a * hz;
    const k = { x0: p.x - ex, x1: p.x + ex, z0: p.z - ez, z1: p.z + ez, y0: 0, y1: h }; W.raum.dazu(k); E.kaesten.push(k);
  };
  const flachG = {}, stat = {};
  const fest = (n, u, v, rot = 0, koll = null, blink = false) => {
    if (!Mo[n]) return;
    const p = at(u, v), w = -d + rot;
    _m.compose(_p.set(p.x, 0, p.z), _q.setFromAxisAngle(_y, w), _s);
    for (const t of flachG[n] || (flachG[n] = flach(Mo[n]).map((t) => ({ art: t.art, geo: verlauf(t.geo) })))) {
      const k = blink && /^leucht/.test(t.art) ? 'blink' : t.art;
      (stat[k] || (stat[k] = [])).push(t.geo.clone().applyMatrix4(_m));
    }
    if (koll) kasten(p, w, ...koll);
  };
  const objekt = (n, u, v, rot = 0, koll = null) => {
    if (!Mo[n]) return null;
    const o = E._netz(alsObjekt(Mo[n], bauStoff)), p = at(u, v);
    o.position.set(p.x, 0, p.z); o.rotation.y = -d + rot; o.teil = teile(o);
    o.traverse((q) => { if (q.isMesh) { verlauf(q.geometry); q.castShadow = true; q.receiveShadow = true; } });
    if (koll) kasten(p, -d + rot, ...koll);
    return o;
  };
  // --- fences: both long sides and the north end; every fourth panel carries a banner (inside face)
  let i = 0;
  for (let v = -24.4; v <= 24.5; v += 3.2, i++) {
    const b = i % 4 === 1;
    fest(b ? 'zaun_banner' : 'zaun', -6.3, v, Q); fest(b ? 'zaun_banner' : 'zaun', 6.3, v, -Q);
  }
  for (const u of [-4.8, -1.6, 1.6, 4.8]) fest(u === -1.6 || u === 1.6 ? 'zaun_banner' : 'zaun', u, 27.8, Math.PI);
  kasten(at(-6.3, 0), 0, 0.12, 25.9, 2.2); kasten(at(6.3, 0), 0, 0.12, 25.9, 2.2); kasten(at(0, 27.8), 0, 6.4, 0.12, 2.2);
  // --- the gate over the road, the site board, bakes at the entrance
  fest('eingang', 0, -26.6, Math.PI, null, true);
  kasten(at(-5.3, -26.6), 0, 0.45, 0.45, 5.4); kasten(at(5.3, -26.6), 0, 0.45, 0.45, 5.4);
  fest('schild', -3.9, -25.2, Math.PI, [1.25, 0.25, 2.7]);
  for (const u of [-4.4, -2.9, 2.9, 4.4]) fest('bake', u, -25.6, 0, [0.22, 0.22, 1.2], true);
  // --- the trailer with the coffee and the fire cabinet; dixis, power box, light towers
  fest('bauwagen', -4.2, -19, Q, [3.1, 1.3, 2.9]);
  fest('dixi', 4.9, -22.2, -Q, [0.62, 0.62, 2.4]); fest('dixi', 4.9, -20.8, -Q, [0.62, 0.62, 2.4]);
  fest('lichtmast', 4.7, -16.5, -Q, [0.9, 0.7, 1.3]); fest('lichtmast', -5.0, 8.4, Q, [0.9, 0.7, 1.3]);
  fest('stromkasten', -5.5, -5.6, Q, [0.45, 0.3, 1.5]);
  E.kaffee = objekt('kaffee', -2.3, -16.9, Q, [0.72, 0.37, 0.9]);
  // --- materials and work areas: girders, pallets, pipes, sand, drums, the tool table
  fest('traeger', -3.7, -10, Q, [3.0, 0.5, 0.7]); fest('traeger', 3.9, -13, Q, [3.0, 0.5, 0.7]);
  fest('palette', 4.4, -8.6, -Q, [0.8, 0.6, 0.9]); fest('palette', -4.6, -13.6, 0.2, [0.8, 0.6, 0.9]);
  fest('kabeltrommel', 4.6, -6.0, 0.3, [0.65, 0.65, 1.3]); fest('kabeltrommel', -4.6, 11.2, -0.4, [0.65, 0.65, 1.3]);
  fest('werkbank', -4.3, -3.0, Q, [1.15, 0.45, 1.0]);
  fest('rohre', -4.4, 3.2, Q, [1.0, 1.5, 2.1]);
  fest('sandhaufen', 4.8, 8.2, 0.4, [1.2, 0.9, 0.7]);
  fest('geruest', 4.7, -2, -Q, [2.65, 0.75, 9.2]);
  fest('buehne', 0, 16.5, Math.PI, [6.0, 3.5, 1.2]);
  for (const [u, v, r] of [[2.6, -4.5, 0.6], [-3.0, 8.4, -0.9]]) fest('schubkarre', u, v, r, [0.45, 0.8, 0.9]);
  for (const [u, v, r] of [[-5.3, -1.0, 0.2], [3.7, 10.2, -0.3]]) fest('kiste', u, v, r, [0.48, 0.28, 0.55]);
  for (const [u, v] of [[-1.4, -6], [1.6, -8.5], [0.4, 0.5], [-2.5, 11], [2.0, 21], [-0.8, -22.5]]) fest('pylon', u, v, v, [0.2, 0.2, 0.75]);
  // --- moving pieces: the crane turns, the mixer drum spins (about its own tilted axis), its button glows
  const kran = objekt('kran', -4.6, 24, 0, [1.6, 1.6, 22]);
  E.kran = kran && (kran.teil.ausleger || null);
  const mi = objekt('mischer', 3.5, 4, -Q, [1.1, 0.75, 2.2]);
  E.mischer = mi && (mi.teil.trommel || null);
  if (E.mischer) E.mischer.rotation.reorder('ZYX');
  E.mischKnopf = mi && mi.teil.knopf;
  if (E.mischKnopf) E.mischKnopf.traverse((q) => { if (q.isMesh) q.material = new THREE.MeshBasicMaterial({ color: 0x3ad860, toneMapped: false }); });
  E.schrank = null;
  // --- merge the static pieces: one mesh per material
  E.baken = [];
  for (const art in stat) {
    const m = E._netz(new THREE.Mesh(mergeGeometries(stat[art]), bauStoff(art === 'blink' ? 'leucht' : art)));
    m.castShadow = art !== 'blink' && !/^leucht/.test(art); m.receiveShadow = true;
    if (art === 'blink') E.baken.push(m);
  }
  // --- printed faces (gate, banners, board, coffee sign): one mesh with the sign canvas
  const tex = schildTextur(), flaechen = [];
  const druck = (fach, wb, hb, u, v, rot, lx, ly, lz) => {
    const [fx, fy, fw, fh] = FAECHER[fach], g = new THREE.PlaneGeometry(wb, hb), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (fx + uv.getX(k) * fw) / 1024, 1 - (fy + (1 - uv.getY(k)) * fh) / 1024);
    const p = at(u, v); _m.compose(_p.set(p.x, 0, p.z), _q.setFromAxisAngle(_y, -d + rot), _s);
    g.translate(lx, ly, lz); g.applyMatrix4(_m); flaechen.push(g);
  };
  druck('tor', 10.3, 0.92, 0, -26.6, Math.PI, 0, 4.75, 0.245);
  i = 0;
  for (let v = -24.4; v <= 24.5; v += 3.2, i++) if (i % 4 === 1) { druck(i % 8 === 1 ? 'bannerA' : 'bannerB', 2.96, 1.08, -6.3, v, Q, 0, 1.32, 0.045); druck(i % 8 === 1 ? 'bannerB' : 'bannerA', 2.96, 1.08, 6.3, v, -Q, 0, 1.32, 0.045); }
  druck('bannerA', 2.96, 1.08, -1.6, 27.8, Math.PI, 0, 1.32, 0.045); druck('bannerB', 2.96, 1.08, 1.6, 27.8, Math.PI, 0, 1.32, 0.045);
  druck('tafel', 2.34, 1.34, -3.9, -25.2, Math.PI, 0, 1.9, 0.045);
  druck('kaffee', 0.9, 0.45, -4.2, -19, Q, -2.2, 2.05, 1.285);
  const sch = E._netz(new THREE.Mesh(mergeGeometries(flaechen), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 })));
  sch.receiveShadow = true;
  // --- the Brask Bau screen over the far end: the advert and the countdown
  const tc = document.createElement('canvas'); tc.width = 512; tc.height = 256; const x = tc.getContext('2d');
  x.fillStyle = '#20242b'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#f2b82a'; x.fillRect(0, 0, 512, 18); x.fillRect(0, 238, 512, 18);
  x.font = 'bold 60px sans-serif'; x.textAlign = 'center'; x.fillText('BRASK BAU', 256, 98);
  x.fillStyle = '#f4f4f0'; x.font = 'italic 30px sans-serif'; x.fillText('building tomorrow, today', 256, 142); x.fillStyle = '#2fe0d0'; x.font = 'bold 26px sans-serif'; x.fillText('FESTIVAL OF LIGHTS · TONIGHT 20:00', 256, 204);
  const st = new THREE.CanvasTexture(tc); st.colorSpace = THREE.SRGBColorSpace;
  const schirm = E._netz(new THREE.Mesh(new THREE.PlaneGeometry(7, 3.5), new THREE.MeshBasicMaterial({ map: st, toneMapped: false, side: THREE.DoubleSide })));
  const bp = at(0, 20.2); schirm.position.set(bp.x, 10.2, bp.z); schirm.rotation.y = Math.PI - d; E.bauSchirm = { netz: schirm, c: tc, tex: st };
  // --- the workers, each its own design; slot 4 is the demolition unit (it turns in the duel, kampagne_daten.js)
  const MODELL = { tragen: 'traegerroboter', schweissen: 'schweissroboter', mischen: 'bauroboter', abriss: 'abrissroboter' };
  const BLICK = { tragen: Q, schweissen: Math.PI, mischen: -Q, abriss: Math.PI };
  // 29 Dec (Justin: "mach die roboter da erstmal raus"): the tutorial site works without robots
  if (e.ohneRoboter) { E.bauRobo = []; return; }
  E.bauRobo = [[-1.8, -10, 'tragen'], [1.8, -10, 'tragen'], [-2.5, 12.0, 'schweissen'], [2.3, 4, 'mischen'], [2.4, 11.4, 'abriss']].map(([u, v, art], k) => {
    const modell = Mo[MODELL[art]] || Mo.bauroboter, n = E._netz(new THREE.Group()), o = roboterObjekt(modell, 0x2fe0d0); n.add(o);
    o.rotation.y = -Q;   // model front +x -> the group's +z
    const p = at(u, v); n.position.set(p.x, 0, p.z); n.rotation.y = -d + BLICK[art];
    const T = o.teil, leer = new THREE.Group();
    n.userData = { kopf: T.kopf || o, visier: { material: o.userData.visier }, visierFarbe: 0x2fe0d0, armL: T.arm_l || leer, armR: T.arm_r || leer, beinL: T.bein_l, beinR: T.bein_r, achseZ: true, modell: MODELL[art] };
    return { netz: n, art, u, v, ph: k * 1.3, at };
  });
  if (Mo.traeger) { E.bauTraeger = E._netz(alsObjekt(Mo.traeger, bauStoff)); E.bauTraeger.scale.set(0.55, 0.45, 0.45); }
}

// The malfunctioning worker as an enemy figure for kampfbild.js: same model, visor red; the demolition unit moves its
// shield to its guard and winds the breaker up from the side it will strike from (main.js sets g.deckung / g.ausholen).
export function feindFigur(Mo, name) {
  const o = roboterObjekt(Mo[name], 0xff3a1a), T = o.teil;
  if (name !== 'abrissroboter') return o;
  const ist = { l: [0, 0, 0], r: [0, 0, 0] };
  const DECKUNG = { oben: [-2.5, 0, 0.35], links: [-1.0, 0, 0.55], rechts: [0.6, 0, 0.5] };   // arm_l x, y, z
  const AUSHOLEN = { oben: [0, 0, 2.8], links: [-1.2, 0, 1.2], rechts: [0, 0.9, 1.3] };      // arm_r
  let hieb = 0, holte = false;
  o.userData.pose = (g, b, dt) => {
    if (!g.deckung || !T.arm_l || !T.arm_r) return;
    if (holte && !g.ausholen) hieb = 0.3;
    holte = !!g.ausholen; hieb = Math.max(0, hieb - dt);
    const zl = DECKUNG[g.deckung] || DECKUNG.oben, zr = hieb > 0 ? [0, 0, 0.9] : g.ausholen ? AUSHOLEN[g.ausholen.richtung] || AUSHOLEN.oben : [0, 0, 0.35];
    const k = Math.min(1, dt * (hieb > 0 ? 25 : 7));
    for (let j = 0; j < 3; j++) { ist.l[j] += (zl[j] - ist.l[j]) * k; ist.r[j] += (zr[j] - ist.r[j]) * k; }
    T.arm_l.rotation.set(ist.l[0], ist.l[1], ist.l[2]); T.arm_r.rotation.set(ist.r[0], ist.r[1], ist.r[2]);
  };
  return o;
}
