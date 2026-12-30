// What things are made of and how it looks when they break (Justin, 30 Dec: no white cloud for everything): splinters per
// material, marks on ground and walls, comic words. One draw call each, fixed pools, nothing is allocated in play.
import * as THREE from 'three';

// Limits per quality level (Justin's table): physical pieces, prepared pieces, glass pieces of one window with their own flight,
// splinters per broken wooden door, clouds, rolling fruit per stand, small decorative particles
export const GRENZEN = {
  niedrig: { koerper: 20, stuecke: 50, scherben: 8, holz: 6, wolken: 4, obst: 5, splitter: 150, puffs: 110 },
  mittel: { koerper: 50, stuecke: 120, scherben: 18, holz: 12, wolken: 8, obst: 12, splitter: 600, puffs: 220 },
  hoch: { koerper: 100, stuecke: 250, scherben: 30, holz: 20, wolken: 12, obst: 20, splitter: 1500, puffs: 360 },
};
// n: splinters of a full break on 'hoch'; m: size [x, y, z]; streu: how far sizes vary; g: gravity; luft: drag; hoch/weit: speed;
// t: seconds; staub: [puffs, colour, opacity, size]; funken: sparks; dreh: spin
export const STOFFE = {
  holz: { n: 44, m: [0.022, 0.014, 0.17], streu: 0.7, farben: ['#e2b277', '#c98f52', '#8a5630', '#f0cf98'], g: 13, luft: 0.6, hoch: 3.2, weit: 2.6, t: 7, dreh: 12, staub: [3, [0.72, 0.52, 0.34], 0.26, 0.45] },
  glas: { n: 130, m: [0.05, 0.005, 0.045], streu: 0.8, farben: ['#e9fbff', '#bfeaf7', '#ffffff', '#93d3ea'], g: 13, luft: 0.3, hoch: 2.2, weit: 3, t: 8, dreh: 16, funken: [16, [0.75, 0.95, 1], 5] },
  metall: { n: 12, m: [0.022, 0.022, 0.05], streu: 0.4, farben: ['#d8dee4', '#9aa6b2', '#e8b04a'], g: 15, luft: 0.2, hoch: 4, weit: 3, t: 8, dreh: 20, funken: [34, [1, 0.62, 0.2], 8] },
  kunststoff: { n: 34, m: [0.06, 0.012, 0.05], streu: 0.7, farben: ['#1ea4dc', '#d8307e', '#f4f1e6', '#ffd23a'], g: 13, luft: 0.4, hoch: 3, weit: 3, t: 7, dreh: 12 },
  elektro: { n: 6, m: [0.03, 0.012, 0.03], streu: 0.5, farben: ['#2f8a5a', '#c9862c', '#20242c'], g: 13, luft: 0.3, hoch: 3, weit: 2, t: 6, dreh: 14, funken: [40, [0.45, 0.8, 1], 9], staub: [5, [0.16, 0.16, 0.2], 0.5, 0.35] },
  stoff: { n: 22, m: [0.09, 0.004, 0.07], streu: 0.6, farben: ['#2f8a5a', '#f1e6c8'], g: 3.2, luft: 2.6, hoch: 2.6, weit: 2, t: 6, dreh: 5, flattert: 1 },
  beton: { n: 16, m: [0.05, 0.04, 0.05], streu: 0.8, farben: ['#a79c8c', '#857b70', '#c4b9a6'], g: 15, luft: 0.2, hoch: 3, weit: 2, t: 7, dreh: 9, staub: [4, [0.62, 0.57, 0.5], 0.42, 0.7] },
  papier: { n: 16, m: [0.15, 0.003, 0.2], streu: 0.3, farben: ['#f4f1e6', '#e6dfcc', '#fffdf4'], g: 2.2, luft: 2.2, hoch: 4, weit: 2.6, t: 9, dreh: 3, flattert: 1.6, riss: 1 },
  ware: { n: 9, m: [0.13, 0.17, 0.1], streu: 0.5, farben: ['#e0452f', '#f2b134', '#3f9d58', '#2f7fc0', '#8f3fa0'], g: 14, luft: 0.2, hoch: 1.6, weit: 1.2, t: 12, dreh: 6 },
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
    this.L = Array.from({ length: max }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), ax: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color(), t: 0, S: null, w: 0, b: 0, ruht: false })); this.n = 0; this.max = max; this.wach = false;
  }
  // box half sizes hx, hy, hz (turned by a round y) round the point; d: direction of the blow; viel 0..1
  wirf(stoff, x, y, z, hx, hy, hz, a, d, kraft, viel, boden, faktor = 1, farbe = null) {
    const S = STOFFE[stoff], n = Math.min(Math.round(S.n * viel * faktor), Math.max(0, this.max - this.n) + 40), ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 0; i < n; i++) {
      let k; if (this.n < this.max) k = this.L[this.n++]; else k = this.L[(Math.random() * this.n) | 0]; if (!k) return;
      const u = Z() * 2 * hx, w = Z() * 2 * hz, gr = 1 + (Math.random() * 2 - 1) * S.streu, l = kraft * (0.4 + Math.random());
      k.p.set(x + u * ca + w * sa, Math.max(boden + 0.05, y + Z() * 2 * hy), z - u * sa + w * ca); k.v.set(d.x * l + Z() * 2 * S.weit, Math.random() * S.hoch + (d.y || 0) * l, d.z * l + Z() * 2 * S.weit);
      k.q.set(Z(), Z(), Z(), Z()).normalize(); k.ax.set(Z(), Z(), Z()).normalize(); k.w = S.dreh * (0.5 + Math.random()); k.s.set(S.m[0] * (0.7 + Math.random() * 0.6) * gr, S.m[1], S.m[2] * gr);
      k.c.copy(farbe || S.c[(Math.random() * S.c.length) | 0]); k.t = S.t * (0.7 + Math.random() * 0.5); k.S = S; k.b = boden; k.ruht = false; k.neu = true;
    }
    this.wach = true;
  }
  leeren() { this.n = 0; this.im.count = 0; }
  schritt(dt, riss) {
    if (!this.n && !this.im.count) return;
    let farbe = false; const E = this.im.instanceMatrix.array; let bewegt = this.wach;
    for (let i = 0; i < this.n; i++) {
      const k = this.L[i]; k.t -= dt;
      if (k.t <= 0) { const e = this.L[--this.n]; this.L[this.n] = k; this.L[i] = e; if (i < this.n) { e.neu = true; e.sitzt = false; } i--; bewegt = true; continue; }
      if (k.ruht && k.t > 0.5 && !k.neu) continue;
      if (!k.ruht) {
        const S = k.S, b = Math.exp(-S.luft * dt); k.v.multiplyScalar(b); k.v.y -= S.g * dt;
        if (S.flattert) { k.v.x += Math.sin(k.t * 5 + k.w * 9) * S.flattert * dt * 3; k.v.z += Math.cos(k.t * 4 + k.w * 7) * S.flattert * dt * 3; }
        if (S.riss && riss && k.t < S.t * 0.62 && k.w > 2.6) { const f = dt * 7; k.v.x += riss.x * f; k.v.y += (riss.y + 0.35) * f; k.v.z += riss.z * f; }   // the Fracture pulls at loose paper
        k.p.addScaledVector(k.v, dt); k.q.premultiply(_q.setFromAxisAngle(k.ax, k.w * dt));
        if (k.p.y < k.b + 0.012) { k.p.y = k.b + 0.012; if (k.v.y < -1.8 && !S.flattert) { k.v.y *= -0.32; k.v.x *= 0.6; k.v.z *= 0.6; k.w *= 0.6; } else if (!(S.riss && riss && k.w > 2.6 && k.t > S.t * 0.62)) { k.ruht = true; k.q.setFromAxisAngle(_a.set(0, 1, 0), k.w * 3); if (S.m[1] > 0.05) k.p.y += k.s.y; } else { k.v.set(0, 0, 0); } }
      }
      const gr = Math.min(1, k.t * 2); _m.compose(k.p, k.q, _s.copy(k.s).multiplyScalar(gr)).toArray(E, i * 16); bewegt = true;
      if (k.neu) { this.im.setColorAt(i, k.c); farbe = true; k.neu = false; }
    }
    this.wach = false; this.im.count = this.n; this.im.visible = this.n > 0;
    if (bewegt && this.n) { const M = this.im.instanceMatrix; M.clearUpdateRanges(); M.addUpdateRange(0, this.n * 16); M.needsUpdate = true; } if (farbe) this.im.instanceColor.needsUpdate = true;
  }
}

// marks: 1 powder, 2 soot, 3 juice, 4 star crack in glass, 5 splintered hole in wood, 6 dent in metal, 7 scorched wet asphalt
export const FLECK = { pulver: 1, russ: 2, saft: 3, riss: 4, loch: 5, delle: 6 };
export class Flecken {
  constructor(scene, n = 110) {
    const g = new THREE.PlaneGeometry(2, 2), A = this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2), C = this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aArt', A); g.setAttribute('aTon', C);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'attribute vec2 aArt; attribute vec4 aTon; varying vec2 vQ; varying vec2 vA; varying vec4 vT; void main() { vQ = position.xy; vA = aArt; vT = aTon; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `varying vec2 vQ; varying vec2 vA; varying vec4 vT;
        float h( float n ) { return fract( sin( n * 91.17 + vA.y * 37.3 ) * 43758.5453 ); }
        void main() {
          float d = length( vQ ), w = atan( vQ.y, vQ.x ), k = 0.0; vec3 c = vT.rgb;
          if ( vA.x < 3.5 ) {
            float rand = 0.7 + 0.13 * sin( w * 3.0 + vA.y ) + 0.09 * sin( w * 7.0 + vA.y * 2.3 ) + 0.06 * sin( w * 13.0 + vA.y * 5.0 ); k = 1.0 - smoothstep( rand - ( vA.x < 2.5 ? 0.3 : 0.04 ), rand, d );
            if ( vA.x > 2.5 ) { for ( float i = 0.0; i < 5.0; i++ ) { float a = h( i ) * 6.28, r = 0.72 + 0.2 * h( i + 9.0 ); k = max( k, 1.0 - smoothstep( 0.05, 0.075, length( vQ - vec2( cos( a ), sin( a ) ) * r ) ) ); } c *= 0.86 + 0.3 * step( 0.25, vQ.y - vQ.x * 0.3 ); }
            else if ( vA.x < 1.5 ) k *= 0.55 + 0.45 * step( 0.3, h( floor( w * 9.0 ) ) );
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
  schritt(dt) { if (!this.im.visible) return; let n = 0; for (let i = 0; i < this.n; i++) if (this.t[i] > 0 && (this.t[i] -= dt) <= 0) { this._weg(i); n++; } if (n) this._neu(); }
}

// drawn sound words for the big moments: at most one every 2.5 s
const WORTE = { CRASH: '#5fd8ff', CLANK: '#ffb02e', BOOM: '#ff5a36', ZAP: '#6fb8ff', SPLASH: '#46e0e8' };
export class Comicwort {
  constructor(scene) { this.scene = scene; this.uhr = 0; this.pause = 0; this.bilder = {}; this.s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); this.s.name = 'bruch_wort'; this.s.renderOrder = 20; this.s.visible = false; scene.add(this.s); }
  _bild(w) {
    if (this.bilder[w]) return this.bilder[w];
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.translate(256, 128); g.beginPath();
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, r = i % 2 ? 0.66 : 0.9 + 0.1 * Math.sin(i * 5.1); g.lineTo(Math.cos(a) * 250 * r, Math.sin(a) * 122 * r); } g.closePath(); g.fillStyle = WORTE[w]; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1b1838'; g.stroke();
    g.rotate(-0.09); g.font = "italic 900 118px 'Barlow Condensed', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeText(w + '!', 0, 6); g.fillStyle = '#fffdf2'; g.fillText(w + '!', 0, 6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (this.bilder[w] = t);
  }
  zeige(w, x, y, z, gross = 1) { if (this.pause > 0) return false; this.pause = 2.5; this.uhr = 0.75; this.gross = gross; this.s.material.map = this._bild(w); this.s.material.needsUpdate = true; this.s.position.set(x, y, z); this.s.visible = true; return true; }
  schritt(dt) { this.pause -= dt; if (this.uhr <= 0) return; this.uhr -= dt; const t = 0.75 - this.uhr, k = t < 0.09 ? t / 0.09 * 1.25 : 1 + 0.25 * Math.max(0, 1 - (t - 0.09) / 0.08); this.s.scale.set(2.3 * k * this.gross, 1.15 * k * this.gross, 1); this.s.position.y += dt * 0.35; this.s.material.opacity = Math.min(1, this.uhr * 5); if (this.uhr <= 0) this.s.visible = false; }
}
