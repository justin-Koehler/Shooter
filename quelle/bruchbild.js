// Picture of the breakable things (rules: bruch.js, shapes: bruchformen.js, places: bruchplan.js).
// Two BatchedMesh draw everything: one solid, one glass. A thing at rest is ONE instance with a merged geometry per state;
// only when it breaks do its prepared pieces come out of a fixed pool. The biggest pieces near the player get real physics
// (Jolt, physik.js), the rest fall on a simple arc. Water, steam and powder share one instanced puff mesh. Nothing is allocated in play.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bauBruch } from './bruchformen.js';
import { bauStoff } from './brooklynstoff.js';
import { BORD, mitte } from './brooklynplan.js';

export const GRENZEN = { stuecke: 150, scherben: 110, koerper: 14, nah: 35, dauer: 11, wolke: 300, dosen: 8 };
const TEILE = 'hst', _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _v = new THREE.Vector3(), OBEN = new THREE.Vector3(0, 1, 0);

const PUFF_V = `
  attribute vec4 aOrt; attribute vec4 aFarbe; attribute vec2 aArt; varying vec2 vQ; varying vec4 vF; varying vec2 vA;
  void main() {
    vec4 mv = viewMatrix * vec4( aOrt.xyz, 1.0 ); float c = cos( aArt.y ), s = sin( aArt.y );
    vec2 q = aArt.x > 0.5 ? vec2( position.x * 0.45, position.y * 1.5 ) : mat2( c, s, -s, c ) * position.xy;   // drops are drawn long
    mv.xy += q * aOrt.w; vQ = position.xy; vF = aFarbe; vA = aArt; vF.a *= smoothstep( 0.4, 2.2, -mv.z );
    gl_Position = projectionMatrix * mv;
  }`;
const PUFF_F = `
  varying vec2 vQ; varying vec4 vF; varying vec2 vA;
  void main() {
    float d = length( vQ ); if ( vA.x < 0.5 ) { float w = atan( vQ.y, vQ.x ); d += 0.09 * sin( w * 5.0 + vA.y * 7.0 ) + 0.05 * sin( w * 9.0 ); }   // lumpy, drawn edge
    float a = smoothstep( 1.0, vA.x > 0.5 ? 0.7 : 0.62, d ) * vF.a; if ( a < 0.01 ) discard;
    float hell = smoothstep( -0.2, 0.0, vQ.y * 0.8 + vQ.x * 0.35 + 0.12 );   // two painted tones
    gl_FragColor = vec4( vF.rgb * mix( vec3( 0.72, 0.76, 0.96 ), vec3( 1.0 ), hell ), a );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
const STRAHL_F = `
  uniform float uZeit, uStark; varying vec2 vU;
  float h( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
  void main() {
    float x = vU.x * 9.0, y = vU.y * 3.2 - uZeit * 3.4 - h( vec2( floor( x ), 2.0 ) ) * 3.0, t = h( vec2( floor( x ), floor( y ) ) ), f = fract( y );
    vec3 c = t > 0.55 && f < 0.75 ? vec3( 0.95, 1.0, 1.0 ) : t > 0.25 ? vec3( 0.42, 0.78, 0.92 ) : vec3( 0.2, 0.56, 0.78 );
    float a = 0.82 * uStark * ( 1.0 - smoothstep( 0.72, 1.0, vU.y + 0.18 * t ) ); if ( a < 0.02 ) discard;
    gl_FragColor = vec4( c, a );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export class Bruchbild {
  // d: { scene, bruch, lichtAn(index, an), schatten }
  constructor(d) {
    this.d = d; this.zeit = 0; const L = d.bruch.liste, G = GRENZEN;
    this.formen = new Map();
    for (const o of L) this._form(o);
    this._dosen = ['#c9282d', '#2f8fd0', '#f0b429'].map((farbe) => this._teil(bauBruch('dose', { farbe })[0]));
    this.tonne = mergeGeometries(bauBruch('muelltonne').map((t) => t.f.geometrie())).translate(0, -0.45, 0);
    // every geometry once into its batch
    const geos = { fest: [], glas: [] };
    for (const F of [...this.formen.values()]) for (const k of ['fest', 'glas']) { for (const z of F.zustand) if (z[k]) geos[k].push(z[k]); if (F.dunkel && k === 'fest') geos.fest.push(F.dunkel); }
    for (const F of this.formen.values()) for (const t of F.teile) if (t.fliegt) geos[t.glas ? 'glas' : 'fest'].push(t.g);
    for (const t of this._dosen) geos.fest.push(t.g);
    const glas = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#d4ecf2', roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }); glas.defines.COMIC_GLATT = 1;
    const batch = (liste, n, stoff, name) => {
      const m = new THREE.BatchedMesh(n, liste.reduce((a, g) => a + g.attributes.position.count, 0), liste.reduce((a, g) => a + g.index.count, 0), stoff); m.name = name; m.sortObjects = false; m.frustumCulled = false; d.scene.add(m);
      for (const g of liste) { g.nr = m.addGeometry(g); } return m;
    };
    this.fest = batch(geos.fest, L.length + G.stuecke, bauStoff(), 'bruch_fest'); this.fest.castShadow = this.fest.receiveShadow = true;
    // the city's shadow is drawn once (brooklynlicht.js): what stands counts, flying and lying pieces do not
    this.fest.userData.stehtFest = true; const schatten = this.fest.onBeforeShadow, zeige = (an) => { for (const s of this.lose) if (s.art === 'fest') this.fest.setVisibleAt(s.id, an); };
    this.fest.onBeforeShadow = (...x) => { zeige(false); schatten.apply(this.fest, x); }; this.fest.onAfterShadow = () => zeige(true);
    this.glas = batch(geos.glas, L.length + G.scherben, glas, 'bruch_glas'); this.glas.renderOrder = 2;
    this.dinge = L.map((o) => { const F = this.formen.get(o.formNr), i = this.fest.addInstance(F.zustand[0].fest.nr), g = F.zustand.some((z) => z.glas) ? this.glas.addInstance((F.zustand[0].glas || F.zustand[2].glas).nr) : -1; _w.makeRotationY(o.a).setPosition(o.x, o.y, o.z); this.fest.setMatrixAt(i, _w); if (g >= 0) this.glas.setMatrixAt(g, _w); return { o, F, i, g, m: _w.clone(), ruck: 0 }; });
    // pools of pieces
    this.vorrat = { fest: [], glas: [] }; this.lose = []; this._zaehl = 0;
    for (const [k, m, n, g] of [['fest', this.fest, G.stuecke, geos.fest[0]], ['glas', this.glas, G.scherben, geos.glas[0]]]) for (let i = 0; i < n; i++) { const id = m.addInstance(g.nr); m.setVisibleAt(id, false); this.vorrat[k].push({ id, m, art: k, p: new THREE.Vector3(), q: new THREE.Quaternion(), v: new THREE.Vector3(), w: new THREE.Vector3(), t: 0, dauer: 0, h: 0.1, boden: 0, ruht: false, k: null }); }
    this._wolke(d.scene); this._wasser(d.scene); this.masten = [];
  }
  _teil(t) {   // geometry round its own middle, with half edges
    const g = t.f.geometrie(), b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    g.translate(-c.x, -c.y, -c.z); return { ...t, g, c, h, f: null };
  }
  _form(o) {
    const opt = o.art === 'schaufenster' || o.art === 'holztuer' || o.art === 'metalltuer' ? { w: o.w, h: o.h, felder: o.felder, farbe: o.farbe } : {}, nr = o.art + JSON.stringify(opt); o.formNr = nr;
    if (this.formen.has(nr)) return;
    const teile = bauBruch(o.art, opt).map((t) => this._teil(t));
    for (const t of teile) t.fliegt = t.n === 'mastdunkel' || (!t.still && !!t.da && !t.da.includes('t'));
    const lege = (t, st) => { const g = t.g.clone(); if (st === 1 && t.s) g.applyMatrix4(_m.compose(_v.set(t.c.x + t.s[0], t.c.y + t.s[1], t.c.z + t.s[2]), _q.setFromEuler(_e.set(t.s[3], t.s[4], t.s[5])), _s)); else g.translate(t.c.x, t.c.y, t.c.z); return g; };
    const zu = (L, st) => (L.length ? mergeGeometries(L.map((t) => lege(t, st))) : null);
    const zustand = [0, 1, 2].map((st) => { const D = teile.filter((t) => t.da.includes(TEILE[st])); return { fest: zu(D.filter((t) => !t.glas), st), glas: zu(D.filter((t) => t.glas), st) }; });
    const leer = () => { const g = teile.find((t) => !t.glas).g.clone(); g.scale(0, 0, 0); return g; };   // a state with nothing standing
    for (const z of zustand) if (!z.fest) z.fest = leer();
    const mastDunkel = teile.find((t) => t.n === 'mastdunkel');
    const dunkel = mastDunkel ? zu([...teile.filter((t) => t.da.includes('h') && t.n !== 'mast'), mastDunkel], 0) : null;
    this.formen.set(nr, { teile, zustand, dunkel });
  }

  _wolke(scene) {
    const n = GRENZEN.wolke, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.pOrt = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.pFarbe = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.pArt = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    for (const [k, a] of [['aOrt', this.pOrt], ['aFarbe', this.pFarbe], ['aArt', this.pArt]]) { a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    g.instanceCount = 0; this.puff = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: PUFF_V, fragmentShader: PUFF_F, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor /* dense clouds wipe the ink (bild.js) */ })); this.puff.name = 'bruch_puff'; this.puff.frustumCulled = false; this.puff.renderOrder = 4; this.puff.visible = false; scene.add(this.puff);
    this.puffs = Array.from({ length: n }, () => ({ t: 1, d: 0 })); this.pn = 0; this.lebend = 0;
  }
  // art: 0 cloud, 1 drop
  _puff(x, y, z, vx, vy, vz, r0, r1, d, art, c, a, schwere = 0) {
    const P = this.puffs[this.pn]; this.pn = (this.pn + 1) % this.puffs.length;
    P.x = x; P.y = y; P.z = z; P.vx = vx; P.vy = vy; P.vz = vz; P.r0 = r0; P.r1 = r1; P.t = 0; P.d = d; P.art = art; P.c = c; P.a = a; P.g = schwere; P.w = Math.random() * 6.28;
  }
  _wasser(scene) {
    const g = new THREE.CylinderGeometry(0.62, 0.2, 3.6, 12, 6, true); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) / 3.6 + 0.5, k = 0.8 + 1.1 * u * u * u; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.translate(0, 1.8, 0); }
    const vs = 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', kreis = new THREE.CircleGeometry(1, 26).rotateX(-Math.PI / 2);
    { const p = kreis.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 0.88 + 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
    const nass = new THREE.MeshStandardMaterial({ color: '#39597c', roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }); nass.defines.COMIC_GLATT = 1;
    this.quellen = Array.from({ length: 4 }, () => { const st = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uZeit: { value: 0 }, uStark: { value: 0 } }, vertexShader: vs, fragmentShader: STRAHL_F, transparent: true, depthWrite: false, side: THREE.DoubleSide })), la = new THREE.Mesh(kreis, nass); st.visible = la.visible = false; st.renderOrder = 3; la.receiveShadow = true; scene.add(st, la); return { st, la, w: null, uhr: 0, gross: 0 }; });
  }

  _stelle(D, st) {   // state picture of one thing
    const z = D.F.zustand[st]; this.fest.setGeometryIdAt(D.i, st === 0 && D.dunkel && D.F.dunkel ? D.F.dunkel.nr : z.fest.nr);
    if (D.g >= 0) { this.glas.setVisibleAt(D.g, !!z.glas); if (z.glas) this.glas.setGeometryIdAt(D.g, z.glas.nr); }
  }
  _hol(art) { const V = this.vorrat[art]; if (V.length) return V.pop(); const i = this.lose.findIndex((s) => s.art === art); if (i < 0) return null; const s = this.lose.splice(i, 1)[0]; this._frei(s, false); return s; }   // pool empty: the oldest piece gives way
  _frei(s, zurueck = true) { s.m.setVisibleAt(s.id, false); if (s.k) { s.k.rest = Math.min(s.k.rest, 0.01); s.k = null; } if (zurueck) this.vorrat[s.art].push(s); }

  // one prepared piece starts to fly. ort/dreh: world pose, v/w: speed and spin
  _stueck(t, ort, dreh, v, w, boden, physik, dauer = GRENZEN.dauer) {
    const s = this._hol(t.glas ? 'glas' : 'fest'); if (!s) return null;
    s.m.setGeometryIdAt(s.id, t.g.nr); s.p.copy(ort); s.q.copy(dreh); s.v.copy(v); s.w.copy(w); s.t = 0; s.dauer = dauer * (0.75 + Math.random() * 0.5); s.h = Math.max(0.02, Math.min(t.h.x, t.h.y, t.h.z)); s.boden = boden; s.ruht = false; s.k = null;
    if (physik) { s.k = physik.teil(t.h.x * 0.92, t.h.y * 0.92, t.h.z * 0.92, ort.x, ort.y, ort.z, dreh, v, w, Math.max(1, t.masse), s.dauer); s.k.bruch = true; }
    s.m.setMatrixAt(s.id, _m.compose(s.p, s.q, _s)); s.m.setVisibleAt(s.id, true); this.lose.push(s); return s;
  }
  _boden(x, z) { return Math.abs(x - mitte(z)) < 6 || (z < -34 && z > -46) ? 0 : BORD; }

  // a rule event (bruch.js); c: { held, physik, funken(x, y, z, dir, n, colour, speed) }
  ereignis(e, c) {
    if (e.typ === 'neu') { for (const s of this.lose.splice(0)) this._frei(s); for (const D of this.dinge) { D.dunkel = false; D.ruck = 0; this.fest.setMatrixAt(D.i, D.m); if (D.g >= 0) this.glas.setMatrixAt(D.g, D.m); this._stelle(D, 0); if (D.o.licht !== undefined) this.d.lichtAn(D.o.licht, true); } for (const q of this.quellen) this._zu(q); this.masten.length = 0; for (const P of this.puffs) P.d = 0; return; }
    if (e.typ === 'licht') { const D = this.dinge[e.o.id]; D.dunkel = !e.an; if (e.o.stufe < 2) this._stelle(D, e.o.stufe); if (e.o.licht !== undefined) this.d.lichtAn(e.o.licht, e.an); return; }
    if (e.typ === 'wolke') { this._wolkeAn(e.w); return; }
    if (e.typ !== 'bruch') return;
    const D = this.dinge[e.o.id], o = e.o; this._stelle(D, e.neu); D.ruck = e.neu === 2 ? 0 : 0.28;
    if (e.neu <= e.alt) return;
    const alt = TEILE[e.alt], neu = TEILE[e.neu], weg = D.F.teile.filter((t) => t.da.includes(alt) && !t.da.includes(neu) && !t.still);
    if (o.art === 'laterne') { const t = D.F.teile.find((q) => q.n === 'mastdunkel'); if (e.neu === 2) { const s = this._stueck({ ...t, glas: false, g: D.F.teile.find((q) => q.n === 'mast').g }, _p.copy(t.c).applyMatrix4(D.m), _q.identity(), _v.set(0, 0, 0), _e, o.y, null, 60); if (s) { const l = Math.hypot(e.d.x, e.d.z) || 1; s.ruht = true; this.masten.push({ s, o, t: 0, c: t.c, dx: e.d.x / l, dz: e.d.z / l, g: t.g }); } } }
    else {
      weg.sort((a, b) => b.masse - a.masse); const nah = c.physik && Math.hypot(o.x - c.held.x, o.z - c.held.z) < GRENZEN.nah;
      const hart = { knall: 7, axt: 4.2, robot: 5, schuss: 2.4, hitze: 1.5 }[e.quelle] || 3; let n = 0;
      _r.setFromRotationMatrix(D.m);
      for (const t of weg) {
        const ort = _p.copy(t.c).applyMatrix4(D.m), leicht = 1 / (1 + t.masse * 0.03), z = () => Math.random() - 0.5, k = hart * leicht * (0.6 + Math.random() * 0.7);
        const v = new THREE.Vector3(e.d.x * k + z() * 2.2 * leicht, Math.max(0, e.d.y * k) + (1 + Math.random() * 2.4) * leicht * (o.art === 'metalltuer' ? 0.2 : 1), e.d.z * k + z() * 2.2 * leicht); if (o.art === 'hydrant') v.y += 5 + Math.random() * 4;
        const w = new THREE.Vector3(z(), z(), z()).multiplyScalar(o.art === 'metalltuer' ? 0.6 : 11 * leicht), koerper = nah && t.masse >= 1 && n < GRENZEN.koerper; if (koerper) n++;
        this._stueck(t, ort, _r, v, w, this._boden(ort.x, ort.z), koerper ? c.physik : null);
      }
      if (o.art === 'automat' && e.neu === 2) for (let i = 0; i < GRENZEN.dosen; i++) { const v = _v.set(Math.sin(o.a), 0.5, Math.cos(o.a)).multiplyScalar(2 + Math.random() * 3); v.x += Math.random() - 0.5; v.z += Math.random() - 0.5; this._stueck({ ...this._dosen[i % 3], masse: 1.2 }, _p.set((i % 4) * 0.2 - 0.3, 0.6 + (i >> 2) * 0.5, 0.4).applyMatrix4(D.m), _q.setFromEuler(_e.set(0, 0, Math.random() * 3)), v.clone(), new THREE.Vector3(6, 2, 9), this._boden(o.x, o.z), nah && i < 5 ? c.physik : null); }
    }
    const y = o.y + o.h * 0.5, F = { schaufenster: [22, [0.8, 0.95, 1], 5], holztuer: [10, [0.9, 0.65, 0.35], 4], stromkasten: [46, [0.55, 0.85, 1], 9], metalltuer: [30, [1, 0.55, 0.15], 6] }[o.art] || [12, [1, 0.85, 0.55], 5];
    c.funken(o.x, y, o.z, e.d, e.neu === 2 ? F[0] : F[0] >> 1, F[1], F[2]);
    if (e.neu === 2 && !['schaufenster', 'loescher', 'hydrant'].includes(o.art)) for (let i = 0; i < 5; i++) this._puff(o.x + (Math.random() - 0.5) * o.w, o.y + 0.3 + Math.random() * 0.8, o.z + (Math.random() - 0.5) * o.w, Math.random() - 0.5, 0.5, Math.random() - 0.5, 0.25, 0.9, 0.9, 0, [0.72, 0.62, 0.55], 0.5);
  }
  _wolkeAn(w) {
    const pulver = w.art === 'pulver', c = pulver ? [0.95, 0.94, 0.9] : [0.86, 0.93, 0.97], n = pulver ? 30 : 24;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * w.r * 0.78, h = Math.random(); this._puff(w.x + Math.cos(a) * r * 0.35, w.y - 0.8 + h * 0.8, w.z + Math.sin(a) * r * 0.35, Math.cos(a) * r * 0.75, pulver ? h * 0.7 : 0.4 + h * 0.8, Math.sin(a) * r * 0.75, 0.5, 1.25 + Math.random() * 0.75, w.t * (0.8 + Math.random() * 0.2), 0, c, pulver ? 0.78 : 0.6, -0.001); }
  }
  _zu(q) { q.w = null; q.st.visible = q.la.visible = false; q.gross = 0; }

  schritt(dt, c) {
    this.zeit += dt; const B = this.d.bruch;
    // shake of something that was hit but holds
    for (const D of this.dinge) if (D.ruck > 0) { D.ruck = Math.max(0, D.ruck - dt); const k = Math.sin(D.ruck * 55) * D.ruck * 0.12; _w.makeRotationZ(k).premultiply(D.m); this.fest.setMatrixAt(D.i, _w); if (D.g >= 0) this.glas.setMatrixAt(D.g, _w); }
    // pieces
    for (let i = this.lose.length - 1; i >= 0; i--) {
      const s = this.lose[i]; s.t += dt;
      if (s.t >= s.dauer || (s.k && s.k.weg)) { this.lose.splice(i, 1); if (s.k && s.k.weg) s.k = null; this._frei(s); continue; }
      const rest = s.dauer - s.t, gr = rest < 0.6 ? Math.max(0.01, rest / 0.6) : 1;
      if (s.k) { if (!s.k.wach && gr === 1) continue; s.p.set(s.k.x, s.k.y, s.k.z); s.q.set(s.k.qx, s.k.qy, s.k.qz, s.k.qw); }
      else if (!s.ruht) {
        s.v.y -= 14 * dt; s.p.addScaledVector(s.v, dt); const w = s.w.length(); if (w > 0.01) s.q.premultiply(_q.setFromAxisAngle(_v.copy(s.w).multiplyScalar(1 / w), w * dt));
        if (s.p.y < s.boden + s.h) { s.p.y = s.boden + s.h; if (s.v.y < -1.6) { s.v.y *= -0.28; s.v.x *= 0.55; s.v.z *= 0.55; s.w.multiplyScalar(0.5); } else { s.ruht = true; if (s.art === 'glas') { s.q.setFromEuler(_e.set(-Math.PI / 2, 0, s.t * 9)); s.p.y = s.boden + 0.02 + (s.id % 7) * 0.002; } } }
      } else if (gr === 1 && s.liegt) continue;
      s.liegt = s.ruht; s.m.setMatrixAt(s.id, _m.compose(s.p, s.q, _v.setScalar(gr)));
    }
    // falling lamp posts turn about their foot
    for (let i = this.masten.length - 1; i >= 0; i--) {
      const M = this.masten[i]; M.t = Math.min(1, M.t + dt / 0.7); const a = (Math.PI / 2 - 0.05) * (M.t < 1 ? M.t * M.t * M.t : 1);
      M.s.q.setFromAxisAngle(_v.set(M.dz, 0, -M.dx), a); _p.set(M.c.x, M.c.y - 0.75, M.c.z).applyQuaternion(M.s.q); M.s.p.set(M.o.x + _p.x, M.o.y + 0.75 * (1 - 0.72 * M.t) + _p.y, M.o.z + _p.z); M.s.liegt = false;
      M.s.m.setMatrixAt(M.s.id, _m.compose(M.s.p, M.s.q, _s)); if (M.t >= 1) { M.s.m.setGeometryIdAt(M.s.id, M.g.nr); this.masten.splice(i, 1); }
    }
    // hydrants: a column, a puddle, drops
    for (const q of this.quellen) if (q.w && !B.wasser.includes(q.w)) { q.w = null; }
    for (const w of B.wasser) if (!this.quellen.some((q) => q.w === w)) { const q = this.quellen.find((x) => !x.w); if (q) { q.w = w; q.gross = 0; q.st.position.set(w.x, w.y + 0.12, w.z); q.la.position.set(w.x, this._boden(w.x, w.z) + 0.03, w.z); q.st.visible = q.la.visible = true; } }
    for (const q of this.quellen) {
      if (!q.w) { if (q.la.visible) { q.st.visible = false; q.gross -= dt * 0.12; if (q.gross <= 0) this._zu(q); else q.la.scale.setScalar(q.gross * 2.7); } continue; }
      const stark = Math.min(1, q.w.t / 2); q.gross = Math.min(1, q.gross + dt * 0.45); q.la.scale.setScalar(Math.max(0.05, q.gross * 2.7)); q.st.material.uniforms.uZeit.value = this.zeit; q.st.material.uniforms.uStark.value = stark; q.st.scale.set(1, 0.35 + 0.65 * stark + Math.sin(this.zeit * 9) * 0.04, 1);
      if (Math.hypot(q.w.x - c.held.x, q.w.z - c.held.z) < 60) for (q.uhr += dt * 34; q.uhr >= 1; q.uhr--) { const a = Math.random() * 6.283, t = 1 + Math.random() * 1.5; this._puff(q.w.x, q.w.y + 3 * stark, q.w.z, Math.cos(a) * t, 1 + Math.random() * 3, Math.sin(a) * t, 0.09, 0.06, 1.15, 1, [0.72, 0.92, 1], 0.9, 12); if (Math.random() < 0.18) this._puff(q.w.x + Math.cos(a), q.w.y + 0.25, q.w.z + Math.sin(a), Math.cos(a), 0.4, Math.sin(a), 0.25, 0.7, 0.7, 0, [0.85, 0.95, 1], 0.35); }
    }
    // puffs into the buffers (only the living ones are drawn)
    let n = 0; const hell = c.licht || 1, O = this.pOrt.array, C = this.pFarbe.array, A = this.pArt.array;
    for (const P of this.puffs) {
      if (P.t >= P.d) continue; P.t += dt; const u = Math.min(1, P.t / P.d);
      if (P.art === 0) { const b = Math.exp(-2.2 * dt); P.vx *= b; P.vy *= b; P.vz *= b; } P.vy -= P.g * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt;
      O[n * 4] = P.x; O[n * 4 + 1] = P.y; O[n * 4 + 2] = P.z; O[n * 4 + 3] = P.r0 + (P.r1 - P.r0) * (1 - (1 - u) * (1 - u) * (1 - u)); for (let j = 0; j < 3; j++) C[n * 4 + j] = P.c[j] * hell; C[n * 4 + 3] = P.a * Math.min(1, P.t * 6) * Math.min(1, (1 - u) * 3); A[n * 2] = P.art; A[n * 2 + 1] = P.w + P.t * 0.15; n++;
    }
    this.lebend = n; this.puff.visible = n > 0; this.puff.geometry.instanceCount = n;
    if (n) for (const [a, k] of [[this.pOrt, 4], [this.pFarbe, 4], [this.pArt, 2]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; }
  }
}
