// What things are made of and how it looks when they break (Justin, 30 Dec: no white cloud for everything): splinters per
// material, marks on ground and walls, comic words. One draw call each, fixed pools, nothing is allocated in play.
import * as THREE from 'three';

// Limits per quality level (Justin's tables of 30 Dec, the later one wins): koerper active physical pieces, stuecke prepared pieces,
// scherben glass pieces of one window with their own flight, holz splinters per broken wooden door, wolken clouds, obst fruit per stand,
// jeBruch splinters of one material in one break, lebt seconds small debris stays, splitter all at once, strahl drops of one fountain, reste big pieces that stay for good
export const GRENZEN = {
  niedrig: { koerper: 15, stuecke: 50, scherben: 8, holz: 6, wolken: 4, obst: 5, jeBruch: 8, lebt: 2, splitter: 150, puffs: 130, strahl: 50, reste: 8, zeitungen: 2 },
  mittel: { koerper: 40, stuecke: 120, scherben: 18, holz: 12, wolken: 8, obst: 12, jeBruch: 22, lebt: 6, splitter: 600, puffs: 280, strahl: 170, reste: 16, zeitungen: 4 },
  hoch: { koerper: 80, stuecke: 250, scherben: 30, holz: 20, wolken: 12, obst: 20, jeBruch: 40, lebt: 12, splitter: 1500, puffs: 460, strahl: 420, reste: 30, zeitungen: 6 },
};
// the wind in the street: one gusty breeze for paper, smoke, spray (and awnings). zeit in s -> { x, z, boe 0..1 }
const _wind = { x: 0, z: 0, boe: 0 };
export function wind(zeit) { const b = _wind.boe = Math.min(1, Math.max(0, 0.42 + 0.38 * Math.sin(zeit * 0.55) + 0.3 * Math.sin(zeit * 1.27 + 1.7))), d = 0.33 * Math.sin(zeit * 0.21), k = 0.4 + 2.6 * b; _wind.x = Math.cos(0.32 + d) * k; _wind.z = -Math.sin(0.32 + d) * k; return _wind; }
// n: splinters of a full break on 'hoch'; m: size [x, y, z]; streu: how far sizes vary; g: gravity; luft: drag; hoch/weit: speed;
// t: seconds; staub: [puffs, colour, opacity, size]; funken: sparks; dreh: spin
export const STOFFE = {
  holz: { n: 60, m: [0.017, 0.011, 0.2], streu: 0.85, farben: ['#e2b277', '#c98f52', '#8a5630', '#f0cf98'], g: 13, luft: 0.6, hoch: 3.2, weit: 2.6, t: 7, dreh: 12, staub: [3, [0.72, 0.52, 0.34], 0.26, 0.45] },
  glas: { n: 130, m: [0.05, 0.005, 0.045], streu: 0.8, farben: ['#e9fbff', '#bfeaf7', '#ffffff', '#93d3ea'], g: 13, luft: 0.3, hoch: 2.2, weit: 3, t: 8, dreh: 16, funken: [16, [0.75, 0.95, 1], 5] },
  metall: { n: 12, m: [0.022, 0.022, 0.05], streu: 0.4, farben: ['#d8dee4', '#9aa6b2', '#e8b04a'], g: 15, luft: 0.2, hoch: 4, weit: 3, t: 8, dreh: 20, funken: [34, [1, 0.62, 0.2], 8] },
  kunststoff: { n: 34, m: [0.06, 0.012, 0.05], streu: 0.7, farben: ['#1ea4dc', '#d8307e', '#f4f1e6', '#ffd23a'], g: 13, luft: 0.4, hoch: 3, weit: 3, t: 7, dreh: 12 },
  elektro: { n: 6, m: [0.03, 0.012, 0.03], streu: 0.5, farben: ['#2f8a5a', '#c9862c', '#20242c'], g: 13, luft: 0.3, hoch: 3, weit: 2, t: 6, dreh: 14, funken: [40, [0.45, 0.8, 1], 9], staub: [5, [0.16, 0.16, 0.2], 0.5, 0.35] },
  stoff: { n: 22, m: [0.09, 0.004, 0.07], streu: 0.6, farben: ['#2f8a5a', '#f1e6c8'], g: 3.2, luft: 2.6, hoch: 2.6, weit: 2, t: 8, dreh: 5, flattert: 1, wind: 0.7 },
  beton: { n: 16, m: [0.05, 0.04, 0.05], streu: 0.8, farben: ['#a79c8c', '#857b70', '#c4b9a6'], g: 15, luft: 0.2, hoch: 3, weit: 2, t: 7, dreh: 9, staub: [4, [0.62, 0.57, 0.5], 0.42, 0.7] },
  papier: { n: 16, m: [0.15, 0.003, 0.2], streu: 0.3, farben: ['#f4f1e6', '#e6dfcc', '#fffdf4'], g: 2, luft: 1.7, hoch: 5.5, weit: 2.8, t: 16, dreh: 4, flattert: 1.6, riss: 1, wind: 1 },
  ware: { n: 9, m: [0.13, 0.17, 0.1], streu: 0.5, farben: ['#e0452f', '#f2b134', '#3f9d58', '#2f7fc0', '#8f3fa0'], g: 14, luft: 0.2, hoch: 1.6, weit: 1.2, t: 12, dreh: 6 },
  glut: { n: 26, m: [0.018, 0.018, 0.03], streu: 0.7, farben: ['#ff8a2a', '#ffc24a', '#ff5a18'], g: 15, luft: 0.2, hoch: 3.4, weit: 2.4, t: 2.4, dreh: 10, glueht: 1 },
  saft: { n: 16, m: [0.03, 0.03, 0.03], streu: 0.6, farben: ['#f28a1d'], g: 13, luft: 0.6, hoch: 2.4, weit: 2, t: 1.6, dreh: 4 },
};
for (const S of Object.values(STOFFE)) S.c = S.farben.map((f) => new THREE.Color(f));

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _a = new THREE.Vector3(), _c = new THREE.Color(), _z = new THREE.Vector3(0, 0, 1), Z = () => Math.random() - 0.5;

// small splinters: one InstancedMesh, living ones packed at the front
export class Splitter {
  constructor(scene) {
    const max = GRENZEN.hoch.splitter, g = new THREE.BufferGeometry(), P = [[-1, 0, -0.7], [0.75, 0, -1], [0.95, 0, 0.35], [-0.35, 0, 1], [0.05, 1, 0], [0.05, -1, 0]];   // flat, pointed chip
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 3].flatMap((i) => { const j = (i + 1) % 4; return [...P[j], ...P[i], ...P[4], ...P[i], ...P[j], ...P[5]]; }), 3)); g.computeVertexNormals();
    const m = this.im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide }), max); m.name = 'bruch_splitter'; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, _c.set('#fff')); m.count = 0; scene.add(m);
    this.L = Array.from({ length: max }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), ax: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color(), t: 0, S: null, w: 0, b: 0, ruht: false })); this.n = 0; this.max = max; this.je = 40; this.lebt = 12; this.wach = false;
  }
  // box half sizes hx, hy, hz (turned by a round y) round the point; d: direction of the blow; viel 0..1
  wirf(stoff, x, y, z, hx, hy, hz, a, d, kraft, viel, boden, faktor = 1, farbe = null) {
    const S = STOFFE[stoff], n = Math.min(this.je, Math.round(S.n * viel * faktor), Math.max(0, this.max - this.n) + 40), ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 0; i < n; i++) {
      let k; if (this.n < this.max) k = this.L[this.n++]; else k = this.L[(Math.random() * this.n) | 0]; if (!k) return;
      const u = Z() * 2 * hx, w = Z() * 2 * hz, gr = 1 + (Math.random() * 2 - 1) * S.streu, wild = 0.25 + 1.75 * Math.random() ** 1.7, l = kraft * wild;   // most drop near by, a few fly far
      k.p.set(x + u * ca + w * sa, Math.max(boden + 0.05, y + Z() * 2 * hy), z - u * sa + w * ca); k.v.set(d.x * l + Z() * 2 * S.weit, Math.random() * S.hoch * (0.4 + 0.6 * wild) + (d.y || 0) * l, d.z * l + Z() * 2 * S.weit);
      k.q.set(Z(), Z(), Z(), Z()).normalize(); k.ax.set(Z(), Z(), Z()).normalize(); k.w = S.dreh * (0.5 + Math.random()); k.s.set(S.m[0] * (0.7 + Math.random() * 0.6) * gr, S.m[1], S.m[2] * gr);
      k.c.copy(farbe || S.c[(Math.random() * S.c.length) | 0]); k.t = Math.min(S.t, this.lebt) * (0.7 + Math.random() * 0.5) * (S.wind ? 1.3 : 1); k.S = S; k.b = boden; k.ruht = false; k.neu = true;
    }
    this.wach = true;
  }
  leeren() { this.n = 0; this.im.count = 0; }
  schritt(dt, riss, W) {
    if (!this.n && !this.im.count) return;
    let farbe = false; const E = this.im.instanceMatrix.array; let bewegt = this.wach;
    for (let i = 0; i < this.n; i++) {
      const k = this.L[i]; k.t -= dt;
      if (k.t <= 0) { const e = this.L[--this.n]; this.L[this.n] = k; this.L[i] = e; if (i < this.n) { e.neu = true; e.sitzt = false; } i--; bewegt = true; continue; }
      if (k.ruht && k.S.wind && W && W.boe > 0.72 && k.t > 1 && Math.random() < dt * 1.6) { k.ruht = false; k.v.set(W.x, 1.2 + Math.random(), W.z); }   // a gust picks the paper up again
      if (k.ruht && k.t > 0.5 && !k.neu) continue;
      if (!k.ruht) {
        const S = k.S, b = Math.exp(-S.luft * dt); k.v.multiplyScalar(b); k.v.y -= S.g * dt; if (S.wind && W) { const f = S.luft * S.wind * dt; k.v.x += W.x * f; k.v.z += W.z * f; k.v.y += W.boe * 1.1 * dt; }
        if (S.flattert) { k.v.x += Math.sin(k.t * 5 + k.w * 9) * S.flattert * dt * 3; k.v.z += Math.cos(k.t * 4 + k.w * 7) * S.flattert * dt * 3; }
        if (S.riss && riss && k.t < S.t * 0.62 && k.w > 2.6) { const f = dt * 7; k.v.x += riss.x * f; k.v.y += (riss.y + 0.35) * f; k.v.z += riss.z * f; }   // the Fracture pulls at loose paper
        k.p.addScaledVector(k.v, dt); k.q.premultiply(_q.setFromAxisAngle(k.ax, k.w * dt));
        if (k.p.y < k.b + 0.012) { k.p.y = k.b + 0.012; if (k.v.y < -0.7 && !S.flattert) { k.v.y *= -0.42; k.v.x *= 0.68; k.v.z *= 0.68; k.w *= 0.75; } else if (!(S.riss && riss && k.w > 2.6 && k.t > S.t * 0.62)) { k.ruht = true; k.q.setFromAxisAngle(_a.set(0, 1, 0), k.w * 3); if (S.m[1] > 0.05) k.p.y += k.s.y; } else { k.v.set(0, 0, 0); } }
      }
      const gr = Math.min(1, k.t * 2); _m.compose(k.p, k.q, _s.copy(k.s).multiplyScalar(gr)).toArray(E, i * 16); bewegt = true;
      if (k.neu) { this.im.setColorAt(i, k.c); farbe = true; k.neu = false; }
    }
    this.wach = false; this.im.count = this.n; this.im.visible = this.n > 0;
    if (bewegt && this.n) { const M = this.im.instanceMatrix; M.clearUpdateRanges(); M.addUpdateRange(0, this.n * 16); M.needsUpdate = true; } if (farbe) this.im.instanceColor.needsUpdate = true;
  }
}

// marks: 1 powder, 2 soot, 3 juice, 4 star crack in glass, 5 splintered hole in wood, 6 dent in metal, 7 cracks in the ground, 8 broken glass on the ground, 9 glowing metal
export const FLECK = { pulver: 1, russ: 2, saft: 3, riss: 4, loch: 5, delle: 6, boden: 7, glas: 8, glut: 9 };
export class Flecken {
  constructor(scene, n = 170) {
    const g = new THREE.PlaneGeometry(2, 2), A = this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2), C = this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aArt', A); g.setAttribute('aTon', C);
    const m = this.stoff = new THREE.ShaderMaterial({ uniforms: { uZeit: { value: 0 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'attribute vec2 aArt; attribute vec4 aTon; varying vec2 vQ; varying vec2 vA; varying vec4 vT; void main() { vQ = position.xy; vA = aArt; vT = aTon; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `varying vec2 vQ; varying vec2 vA; varying vec4 vT;
        uniform float uZeit;
        float h( float n ) { return fract( sin( n * 91.17 + vA.y * 37.3 ) * 43758.5453 ); }
        void main() {
          float d = length( vQ ), w = atan( vQ.y, vQ.x ), k = 0.0; vec3 c = vT.rgb;
          if ( vA.x < 3.5 ) {
            float rand = 0.7 + 0.13 * sin( w * 3.0 + vA.y ) + 0.09 * sin( w * 7.0 + vA.y * 2.3 ) + 0.06 * sin( w * 13.0 + vA.y * 5.0 ); k = 1.0 - smoothstep( rand - ( vA.x < 2.5 ? 0.3 : 0.04 ), rand, d );
            if ( vA.x > 2.5 ) { for ( float i = 0.0; i < 5.0; i++ ) { float a = h( i ) * 6.28, r = 0.72 + 0.2 * h( i + 9.0 ); k = max( k, 1.0 - smoothstep( 0.05, 0.075, length( vQ - vec2( cos( a ), sin( a ) ) * r ) ) ); } c *= 0.86 + 0.3 * step( 0.25, vQ.y - vQ.x * 0.3 ); }
            else if ( vA.x < 1.5 ) k *= 0.55 + 0.45 * step( 0.3, h( floor( w * 9.0 ) ) );
          } else if ( vA.x > 8.5 ) {   // glowing metal, cools with the opacity
            float e = d + 0.1 * sin( w * 5.0 + vA.y ) + 0.05 * sin( w * 11.0 ); k = smoothstep( 0.95, 0.35, e ); c = mix( vec3( 1.1, 0.16, 0.02 ), vec3( 2.1, 1.25, 0.35 ), smoothstep( 0.55, 0.15, e ) * ( 0.85 + 0.15 * sin( uZeit * 9.0 ) ) );
          } else if ( vA.x > 7.5 ) {   // a field of shards
            vec2 q = vQ * 9.0, i = floor( q ), f = fract( q ) - 0.5; float z = h( i.x * 7.0 + i.y * 31.0 ), a = z * 6.28; f += ( vec2( h( z * 91.0 ), h( z * 57.0 ) ) - 0.5 ) * 0.5; f = mat2( cos( a ), sin( a ), -sin( a ), cos( a ) ) * f;
            float g = 0.12 + 0.2 * h( z * 13.0 ); k = step( max( abs( f.x ) * 1.5 + f.y, -f.y ), g ) * step( d + 0.35 * z, 0.95 ) * step( 0.35, z ); c = mix( vec3( 0.5, 0.78, 0.86 ), vec3( 1.15, 1.25, 1.3 ), step( 0.72, fract( z * 5.0 + 0.15 * sin( uZeit * 0.7 + z * 40.0 ) ) ) );
          } else if ( vA.x > 6.5 ) {   // cracks: forked rays from the point of impact, dust in the middle
            float n = 7.0, u = ( w + 3.14159 ) / 6.28318 * n + 0.32 * sin( d * 9.0 + vA.y ) + 0.14 * sin( d * 23.0 + vA.y * 3.0 ), i = floor( u ), f = abs( fract( u ) - 0.5 ), lang = 0.5 + 0.5 * h( i ), br = 0.035 * ( 1.0 - d / lang ) / max( d, 0.12 );
            k = step( f, br * 1.6 ) * step( d, lang ); float g = abs( f - 0.5 * ( d - 0.35 ) ); k = max( k, step( g, 0.02 / max( d, 0.2 ) ) * step( 0.35, d ) * step( d, lang * 0.85 ) * step( 0.4, h( i + 3.0 ) ) );
            float ring = abs( d - 0.3 - 0.06 * sin( w * 7.0 + vA.y ) ); k = max( k, step( ring, 0.013 ) * step( 0.45, h( floor( w * 3.0 ) + 11.0 ) ) ); k *= 0.9; c = vec3( 0.07, 0.06, 0.12 ); if ( k < 0.1 && d < 0.55 ) { k = 0.3 * ( 1.0 - d / 0.55 ); c = vec3( 0.16, 0.14, 0.2 ); }
          } else {
            float n = vA.x < 4.5 ? 9.0 : vA.x < 5.5 ? 7.0 : 6.0, u = ( w + 3.14159 ) / 6.28318 * n + 0.18 * sin( d * 17.0 + vA.y ), i = floor( u ), f = abs( fract( u ) - 0.5 ) * 2.0, lang = 0.45 + 0.55 * h( i );
            if ( vA.x < 4.5 ) {   // star crack: rays, two broken rings, a hole
              float strahl = smoothstep( 1.0 - 0.09 / max( d, 0.06 ) * 0.5, 1.0, f ) * step( d, lang ), ring = max( smoothstep( 0.035, 0.0, abs( d - 0.3 - 0.05 * f ) ) * step( 0.35, h( i + 20.0 ) ), smoothstep( 0.03, 0.0, abs( d - 0.55 - 0.07 * f ) ) * step( 0.6, h( i + 40.0 ) ) );
              k = max( strahl, ring ) * 0.95; c = vec3( 0.93, 1.0, 1.0 ); if ( d < 0.09 ) { k = 0.95; c = vec3( 0.03, 0.06, 0.1 ); }
            } else if ( vA.x < 5.5 ) {   // wood: dark hole, pale torn fibres along the grain
              vec2 q = vec2( vQ.x * 1.9, vQ.y ); float e = length( q ), z = 0.55 + 0.4 * h( floor( vQ.x * 8.0 ) ); k = 1.0 - smoothstep( z - 0.05, z, e ); c = mix( vec3( 0.1, 0.04, 0.02 ), vec3( 0.93, 0.72, 0.44 ), step( 0.32, e ) );
            } else {   // metal: a round dent, dark above, bright below
              k = ( 1.0 - smoothstep( 0.62, 0.72, d ) ) * 0.85; c = d < 0.2 ? vec3( 0.05, 0.06, 0.09 ) : mix( vec3( 0.1, 0.15, 0.24 ), vec3( 0.75, 0.86, 0.95 ), step( vQ.y, -0.12 - 0.2 * abs( vQ.x ) ) );
            }
          }
          k *= vT.a; if ( k < 0.02 ) discard; gl_FragColor = vec4( c, k );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const im = this.im = new THREE.InstancedMesh(g, m, n); im.name = 'bruch_flecken'; im.frustumCulled = false; im.renderOrder = 1; im.count = n; im.visible = false; scene.add(im);
    for (let i = 0; i < n; i++) im.setMatrixAt(i, _m.makeScale(0, 0, 0)); this.n = n; this.i = 0; this.wem = new Array(n).fill(-1); this.t = new Float32Array(n);
  }
  // lies flat on the ground, or on a wall with the outward normal (nx, nz)
  setze(art, x, y, z, r, farbe = [0.1, 0.1, 0.12], a = 0.8, nx = 0, nz = 0, wem = -1, t = 45) {
    const i = this.i; this.i = (i + 1) % this.n; if (nx || nz) _q.setFromUnitVectors(_z, _a.set(nx, 0, nz).normalize()); else _q.setFromAxisAngle(_a.set(1, 0, 0), -Math.PI / 2);
    this.im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q, _s.set(r, r, 1))); this.a.setXY(i, art, Math.random() * 6.28); this.c.setXYZW(i, farbe[0], farbe[1], farbe[2], a); this.wem[i] = wem; this.t[i] = t; this._neu(); return i;
  }
  _neu() { this.im.instanceMatrix.needsUpdate = this.a.needsUpdate = this.c.needsUpdate = true; this.im.visible = this.t.some((t) => t > 0); }
  _weg(i) { this.t[i] = 0; this.im.setMatrixAt(i, _m.makeScale(0, 0, 0)); }
  weg(wem) { let n = 0; for (let i = 0; i < this.n; i++) if (this.wem[i] === wem && this.t[i] > 0) { this._weg(i); n++; } if (n) this._neu(); }
  leeren() { for (let i = 0; i < this.n; i++) this._weg(i); this._neu(); }
  schritt(dt) { if (!this.im.visible) return; this.stoff.uniforms.uZeit.value += dt; let n = 0; for (let i = 0; i < this.n; i++) if (this.t[i] > 0 && (this.t[i] -= dt) <= 0) { this._weg(i); n++; } if (n) this._neu(); }
}

// drawn sound words, only for special hits and combinations: at most one every 6 s, on screen for 0.38 s, the bigger the stronger the hit
const WORTE = { CRASH: ['#46c8f5', '#d8f6ff'], CLANK: ['#ff9d1f', '#ffe27a'], BOOM: ['#f0442a', '#ffc04a'], ZAP: ['#4a7dff', '#c9f0ff'] }, DAUER_W = 0.38;
export class Comicwort {
  constructor(scene) { this.pause = 0; this.uhr = 0; this.bilder = {}; this.s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); this.s.name = 'bruch_wort'; this.s.renderOrder = 20; this.s.visible = false; scene.add(this.s); }
  _bild(wort) {   // two drawings of the same word, they alternate like hand animation
    return this.bilder[wort] || (this.bilder[wort] = [0, 1].map((nr) => {
      const c = document.createElement('canvas'); c.width = 768; c.height = 432; const g = c.getContext('2d'), [dunkel, hell] = WORTE[wort], INK = '#17132e'; let n = 7 + nr * 31 + wort.length * 5; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
      g.translate(384, 216); g.lineJoin = 'round'; g.lineCap = 'round';
      const P = []; for (let i = 0; i < 38; i++) { const a = i / 38 * 6.283 + (r() - 0.5) * 0.09, q = i % 2 ? 0.6 + r() * 0.07 : 0.78 + 0.22 * r(); P.push([Math.cos(a) * 372 * q, Math.sin(a) * 206 * q]); }
      const weg = (f, dx = 0, dy = 0) => { g.beginPath(); for (const [x, y] of P) g.lineTo(x * f + dx, y * f + dy); g.closePath(); };
      weg(1, 9, 11); g.fillStyle = INK; g.fill(); weg(1); g.fillStyle = dunkel; g.fill(); g.save(); g.clip();
      g.fillStyle = hell; for (let y = -210; y < 210; y += 15) for (let x = -380 + (Math.round(y / 15) & 1) * 7.5; x < 380; x += 15) { const d = Math.hypot(x / 360, y / 200), q = 10.5 * Math.max(0, 1.02 - d * 1.25); if (q > 0.7) { g.beginPath(); g.arc(x, y, q, 0, 6.3); g.fill(); } }   // print dots
      g.strokeStyle = INK; for (let i = 0; i < 26; i++) { const a = r() * 6.283, q = 0.62 + r() * 0.1; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(Math.cos(a) * 372 * q, Math.sin(a) * 206 * q); g.lineTo(Math.cos(a + 0.01) * 372, Math.sin(a + 0.01) * 206); g.stroke(); }
      g.restore(); weg(1); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); weg(1.0, -2, 2); g.lineWidth = 2.5; g.stroke();
      // brush letters: every one its own size, lean and height, growing toward the end
      const T = [...wort, '!'], br = 520 / T.length; g.rotate(-0.08);
      T.forEach((b, i) => { g.save(); const u = i / (T.length - 1) - 0.5; g.translate(u * (T.length - 1) * br, 14 - Math.cos(u * 3) * 22 + (r() - 0.5) * 16); g.rotate((r() - 0.5) * 0.2 + u * 0.12); g.transform(1, 0, -0.16 + (r() - 0.5) * 0.12, 1, 0, 0); g.font = `900 ${188 + u * 34 + r() * 26}px 'Barlow Condensed', Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = g.strokeStyle = INK; g.lineWidth = 34; g.strokeText(b, 7, 9); g.lineWidth = 28; g.strokeText(b, 0, 0); g.fillStyle = '#fffbe9'; g.fillText(b, 0, 0); g.restore(); });
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    }));
  }
  // stark 0..1.5: size
  zeige(w, x, y, z, stark = 1) { if (this.pause > 0) return false; this.pause = 6; this.uhr = DAUER_W; this.stark = 0.6 + 0.5 * stark; this.wort = w; this.s.position.set(x, y, z); this.s.visible = true; this.schritt(0); return true; }
  schritt(dt) {
    this.pause -= dt; if (this.uhr <= 0) return; this.uhr -= dt; if (this.uhr <= 0) { this.s.visible = false; return; }
    const t = DAUER_W - this.uhr, b = Math.floor(t * 16), k = [0.55, 1.3, 1.08, 1, 1.02, 1.1, 1.2][Math.min(6, b)], M = this.s.material, T = this._bild(this.wort)[b & 1]; if (M.map !== T) { M.map = T; M.needsUpdate = true; }
    this.s.scale.set(3 * k * this.stark, 1.69 * k * this.stark, 1); M.rotation = (b & 1 ? 0.03 : -0.02); M.opacity = b >= 6 ? 0.45 : 1;
  }
}
