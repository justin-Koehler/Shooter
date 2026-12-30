// Draws the announced attacks of AEGIS, Hollow and Goliath straight from the state of the rules (g.warn, g.linie, g.strahl,
// g.riss) – nothing here has a timer of its own. Every warning has a dark rim (readable on bright ground) and its own shape
// (rings with four ticks, a fan, a lane with arrows, a broken violet ring), so it works without colour, too.
import { MERKMALE } from './schwierigkeit.js';
import * as THREE from 'three';
import { bolzenNetz } from './schuss.js';

const V = `
attribute vec4 aM; attribute vec4 aG; attribute vec2 aZ;
varying vec2 vQ; varying vec4 vG; varying vec2 vZ;
void main() {
  // aM: middle x, y, z, view angle; aG: half length (forward), half width, shape, progress
  float s = sin( aM.w ), c = cos( aM.w );
  vec2 q = vec2( position.x * aG.x, position.y * aG.y );
  vec3 w = vec3( aM.x - s * q.x + c * q.y, aM.y, aM.z - c * q.x - s * q.y );
  vQ = position.xy; vG = aG; vZ = aZ;
  gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 );
}`;
const F = `
uniform float uZeit;
varying vec2 vQ; varying vec4 vG; varying vec2 vZ;
float band( float d, float m, float b, float w ) { return smoothstep( m - b - w, m - b, d ) * smoothstep( m + b + w, m + b, d ); }
void main() {
  if ( vZ.x < 0.01 ) discard;
  float f = vG.w, fest = vZ.y, w; vec3 c = mix( vec3( 1.0, 0.36, 0.08 ), vec3( 1.0, 0.13, 0.08 ), f );
  float hell = 0.0, dunkel = 0.0, voll = 0.0;
  vec2 m = vQ * vG.xy;                       // metres from the middle: forward, across
  if ( vG.z > 3.5 ) {                        // a Warden's field: cold hexagons that thin out towards the middle
    float R = vG.x, d = length( m ); w = fwidth( d ) + 0.02; if ( d > R ) discard;
    vec2 p = m * 0.8, r = vec2( 1.0, 1.732 ), h = r * 0.5, a = mod( p, r ) - h, b = mod( p - h, r ) - h, g = dot( a, a ) < dot( b, b ) ? a : b, q = abs( g );
    float k = 0.5 - max( dot( q, h ), q.x ), aus = smoothstep( R * 0.45, R, d );
    c = vec3( 0.45, 0.78, 1.0 ); hell = max( band( d, R - 0.12, 0.06, w ), smoothstep( 0.05, 0.02, k ) * aus * 0.55 ); dunkel = smoothstep( R - 0.34, R - 0.26, d ); voll = 0.06 + 0.1 * aus * ( 0.6 + 0.4 * sin( d * 3.0 - uZeit * 3.0 ) );
  } else if ( vG.z < 0.5 || vG.z > 2.5 ) {   // circle, rift
    float R = vG.x, d = length( m ); w = fwidth( d ) + 0.02;
    if ( d > R ) discard;
    float a = atan( m.y, m.x );
    float rand = band( d, R - 0.17, 0.05, w ); dunkel = smoothstep( R - 0.36, R - 0.3, d ) * smoothstep( R, R - 0.03, d );
    if ( vG.z > 2.5 ) { c = vec3( 0.68, 0.33, 1.0 ); rand *= step( 0.35, fract( a * 1.114 + uZeit * 0.4 + d ) ); voll = 0.35 * smoothstep( R, 0.0, d ); hell = band( d, R * ( 1.0 - f ) , 0.04, w ); }
    else {
      float tick = smoothstep( 0.2, 0.14, abs( sin( a * 2.0 ) ) * d ) * step( R * 0.68, d );   // four ticks pointing in
      hell = max( tick, band( d, R * f, 0.05, w ) ); voll = step( d, R * f ) * 0.3; dunkel = max( dunkel, tick * 0.5 );
    }
    hell = max( hell, rand );
  } else if ( vG.z < 1.5 ) {                 // fan in front
    float R = vG.x, d = length( m ), a = abs( atan( m.y, m.x ) ); w = fwidth( d ) + 0.02;
    if ( d > R || a > 1.0 ) discard;
    float seite = ( 1.0 - a ) * d;
    hell = max( band( d, R - 0.14, 0.05, w ), smoothstep( 0.12, 0.08, seite ) ); dunkel = max( smoothstep( R - 0.32, R - 0.26, d ), smoothstep( 0.24, 0.2, seite ) );
    voll = step( d, R * f ) * 0.34;
  } else {                                   // lane
    float L = vG.x * 2.0, x = m.x + vG.x, y = abs( m.y ), rand = vG.y - y; w = fwidth( m.y ) + 0.02;
    hell = smoothstep( 0.16 + w, 0.16, rand ) ; dunkel = smoothstep( 0.36, 0.3, rand );
    float ende = L - x; hell = max( hell, smoothstep( 0.16 + w, 0.16, ende ) ); dunkel = max( dunkel, smoothstep( 0.36, 0.3, ende ) );
    float pfeil = fract( ( x + y * 0.8 ) / 2.2 - uZeit * 1.4 ), innen = step( 0.45, rand );
    float p = smoothstep( 0.0, 0.05, pfeil ) * smoothstep( 0.3, 0.25, pfeil ) * innen; hell = max( hell, p * 0.75 ); dunkel = max( dunkel, smoothstep( 0.42, 0.36, pfeil ) * innen * 0.55 );
    voll = step( x, L * f ) * 0.3;
  }
  if ( fest > 0.5 ) { hell = max( hell, voll * 0.6 ); voll += 0.22; c = mix( c, vec3( 1.0, 0.75, 0.65 ), 0.35 + 0.35 * step( 0.5, fract( uZeit * 9.0 ) ) ); }   // locked: flashes, no longer follows you
  float a = max( max( hell, voll ), dunkel * 0.6 );
  if ( a < 0.02 ) discard;
  gl_FragColor = vec4( mix( vec3( 0.03, 0.02, 0.03 ), c * 1.5, clamp( hell + voll * 1.6, 0.0, 1.0 ) ), a * vZ.x );
}`;
const RISS_F = `
uniform float uZeit; varying vec2 vQ; varying vec2 vI;
float h( float n ) { return fract( sin( n * 91.7 ) * 43758.5 ); }
void main() {
  // an upright tear: jagged edge, dark inside, violet rim
  float y = vQ.y * 2.0 - 1.0, z = floor( ( y + 1.0 ) * 7.0 ), t = fract( ( y + 1.0 ) * 7.0 );
  float zack = mix( h( z + floor( uZeit * 9.0 ) * 0.0 + vI.y ), h( z + 1.0 + vI.y ), t );
  float b = ( 1.0 - y * y ) * ( 0.35 + 0.5 * zack ) * vI.x, x = abs( vQ.x * 2.0 - 1.0 ) ;
  if ( x > b + 0.16 || vI.x < 0.02 ) discard;
  float rand = smoothstep( 0.16, 0.0, abs( x - b ) );
  gl_FragColor = vec4( mix( vec3( 0.03, 0.0, 0.08 ), vec3( 1.2, 0.55, 2.2 ), rand ), x < b ? 0.94 : rand );
}`;
const LINIE_F = `
uniform vec3 uFarbe; uniform float uBreit; varying vec2 vQ; varying float vS;
void main() { float x = abs( vQ.x ) * 2.0 / uBreit, a = smoothstep( 1.0, 0.35, x ) * min( vS, 1.0 ); if ( a < 0.02 ) discard; gl_FragColor = vec4( uFarbe * ( 1.2 + 0.8 * smoothstep( 0.4, 0.0, x ) ), a ); }`;
const N = 40, NR = 10, FORM = { kreis: 0, bogen: 1, bahn: 2, riss: 3, feld: 4 };
const _v = new THREE.Vector3();

export class Warnbild {
  constructor(scene, schuss, rauch) {
    this.schuss = schuss; this.rauch = rauch;
    const g = new THREE.InstancedBufferGeometry(), dyn = (n, k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aM', this.aM = dyn(N, 4)); g.setAttribute('aG', this.aG = dyn(N, 4)); g.setAttribute('aZ', this.aZ = dyn(N, 2)); g.instanceCount = 0; this.g = g;
    this.u = { uZeit: { value: 0 } };
    const m = this.netz = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }));
    m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
    this.linien = bolzenNetz(12, [1.0, 0.1, 0.07], 1); this.strahlen = bolzenNetz(8, [1.0, 0.42, 0.1], 2); // thin, full colour, no white core: a red line must stay red on a sunny street
    for (const L of [this.linien, this.strahlen]) { const q = L.netz.material; q.blending = THREE.NormalBlending; q.fragmentShader = LINIE_F; q.uniforms.uBreit = { value: L === this.linien ? 1 : 2 }; q.needsUpdate = true; }
    scene.add(this.linien.netz, this.strahlen.netz);
    // rifts stand upright and turn to the camera
    const r = new THREE.PlaneGeometry(1.5, 2.6); r.translate(0, 1.3, 0);
    this.risse = []; this.uR = this.u;
    for (let i = 0; i < NR; i++) {
      const mat = new THREE.ShaderMaterial({ uniforms: { uZeit: this.u.uZeit, uI: { value: new THREE.Vector2() } }, vertexShader: 'uniform vec2 uI; varying vec2 vQ; varying vec2 vI; void main(){ vQ = uv; vI = uI; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: RISS_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
      const q = new THREE.Mesh(r, mat); q.visible = false; q.renderOrder = 6; scene.add(q); this.risse.push(q);
    }
    // comic marks over their heads: "!" surprised, "?!" afraid – jumps up, then sits still
    this.zeichen = []; const bild = (t, farbe) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = 'italic 900 104px Impact, "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 15; x.strokeStyle = '#1b1530'; x.strokeText(t, 60, 68); x.fillStyle = farbe; x.fillText(t, 60, 68); const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; return q; };
    const mz = ['!!', '?!'].map((t, i) => new THREE.SpriteMaterial({ map: bild(t, i ? '#8fd8ff' : '#ffd23a'), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    for (let i = 0; i < 6; i++) { const q = new THREE.Sprite(mz[0]); q.visible = false; q.renderOrder = 7; scene.add(q); this.zeichen.push(q); } this.mz = mz;
    // elites with a trait (GODSLAYER): a broken ring at the feet in the colour of the trait
    this.ringe = []; const rg = [0, 1, 2].map((i) => new THREE.RingGeometry(0.86, 1, 14, 1, i * 2.094, 1.6)); for (const q of rg) q.rotateX(-Math.PI / 2);
    for (let i = 0; i < 6; i++) { const G = new THREE.Group(), m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }); for (const q of rg) G.add(new THREE.Mesh(q, m)); G.visible = false; scene.add(G); this.ringe.push({ G, m }); }
    this.nach = [];   // rifts closing behind a Drifter: { x, y, z, t }
  }
  leeren() { this.g.instanceCount = 0; for (const R of this.ringe) R.G.visible = false; this.nach.length = 0; for (const r of this.risse) r.visible = false; for (const q of this.zeichen) q.visible = false; for (const L of [this.linien, this.strahlen]) { for (let i = 0; i < L.n; i++) L.aus(i); L.fertig(); } }

  schritt(dt, schlacht, kamera, bilder) {
    this.u.uZeit.value += dt;
    let n = 0, l = 0, s = 0, r = 0, zn = 0, mr = 0;
    const riss = (x, y, z, auf, nr) => { const q = this.risse[r]; if (!q) return; r++; q.visible = true; q.position.set(x, y, z); q.rotation.y = Math.atan2(kamera.position.x - x, kamera.position.z - z); q.material.uniforms.uI.value.set(auf, nr % 7); };
    for (const g of schlacht.gegner) {
      if (!g.a.aegis || g.leben <= 0) continue;
      const k = g.k, w = g.warn;
      if (g.merkmal && mr < this.ringe.length) { const R = this.ringe[mr++], t = this.u.uZeit.value; R.G.visible = true; R.G.position.set(k.x, k.y + 0.06, k.z); R.G.rotation.y = t * (g.merkmal === 'swift' ? 2.6 : 0.7); R.G.scale.setScalar((k.r || 0.5) * 1.9 + 0.35 + 0.04 * Math.sin(t * 5)); R.m.color.setHex(MERKMALE[g.merkmal].farbe); }
      if ((g.staunt > 0 || g.furcht > 0) && zn < this.zeichen.length) { const q = this.zeichen[zn++], t = g.atVoll - g.at, p = Math.min(1, t * 9), gr = 0.75 * (p < 1 ? p * 1.35 : 1 + 0.35 * Math.max(0, 1 - (t - 0.11) * 8)); q.material = this.mz[g.staunt > 0 ? 0 : 1]; q.visible = true; q.position.set(k.x + (g.furcht > 0 ? Math.sin(t * 40) * 0.03 : 0), k.y + (g.hoch || g.a.h) + 0.85, k.z); q.scale.set(gr, gr, 1); }
      if (g.generator > 0 && g.zustand === 'jagt' && !(g.starr > 0) && n < N) { this.aM.setXYZW(n, k.x, k.y + 0.05, k.z, this.u.uZeit.value * 0.05); this.aG.setXYZW(n, g.a.feld, g.a.feld, FORM.feld, 0); this.aZ.setXY(n, 0.8, 0); n++; }
      if (g.starr > 0 || g.stoss || g.zug) continue;
      if (w && n < N) {
        const bahn = w.art === 'bahn', h = bahn ? w.lang / 2 : 0, wi = w.winkel || 0;
        this.aM.setXYZW(n, w.x - Math.sin(wi) * h, (w.y !== undefined ? w.y : g.az === 'sprung' ? 0 : k.y) + 0.07 + n * 0.002, w.z - Math.cos(wi) * h, wi);
        this.aG.setXYZW(n, bahn ? h : w.r, bahn ? w.breit / 2 : w.r, FORM[w.art], Math.min(1, w.f));
        this.aZ.setXY(n, w.still ? 0.7 : 1, w.fest || (w.f >= 1 && w.art === 'kreis') ? 1 : 0); n++;
      }
      if (g.linie && l < this.linien.n) {   // aim line: from the muzzle to where the shots will go; flickers when it is locked
        const L = g.linie, B = bilder.get(g.nr), T = B && B.o.teil, von = T && (T.waffe || T.unterarm_r || T.kopf);
        if (von) von.getWorldPosition(_v); else _v.set(k.x, k.y + g.a.h * 0.7, k.z);
        const dx = L.x - _v.x, dy = L.y - _v.y, dz = L.z - _v.z, d = Math.hypot(dx, dy, dz) || 1, vor = g.boss ? 2.4 : 0.65, ende = Math.max(0.3, d - 0.9);   // never through the camera
        this.linien.setze(l++, _v.x + dx / d * vor, _v.y + dy / d * vor, _v.z + dz / d * vor, _v.x + dx / d * ende, _v.y + dy / d * ende - 0.12, _v.z + dz / d * ende, (L.fest ? 1.1 + 0.6 * Math.sin(this.u.uZeit.value * 60) : L.scharf !== undefined ? 0.3 + 0.8 * L.f * (0.6 + 0.4 * Math.sin(L.f * L.f * 60)) : 0.35 + 0.5 * L.f) * (g.boss ? 2 : g.art === 'marksman' ? 1.5 : 1));   // a Marksman's laser beats faster and faster
      }
      if (g.strahl && g.strahl.ort && s < this.strahlen.n) { const z = g.strahl.ort; this.strahlen.setze(s++, k.x, k.y + 1.6, k.z, z.x, z.y, z.z, g.strahl.f); }   // rope, or the beam to a wreck
      else if (g.strahl && g.strahl.g && g.strahl.g.leben > 0 && s < this.strahlen.n) {   // repair beam
        const z = g.strahl.g, dx = z.k.x - k.x, dz = z.k.z - k.z, d = Math.hypot(dx, dz) || 1;
        this.strahlen.setze(s++, k.x + dx / d * 0.7, k.y + 1.35, k.z + dz / d * 0.7, z.k.x, z.k.y + (z.hoch || z.a.h) * 0.6, z.k.z, g.strahl.f * (0.9 + 0.3 * Math.sin(this.u.uZeit.value * 22)));
        if (Math.random() < dt * 12 * g.strahl.f) this.schuss.funkenWurf(_v.set(z.k.x, z.k.y + z.a.h * 0.6, z.k.z), { x: 0, y: 1, z: 0 }, 2, [1.0, 0.6, 0.25], 2.5);
      }
      if (g.riss) { riss(g.riss.x0, k.y, g.riss.z0, Math.min(1, g.riss.f * 2.5), g.nr); riss(g.riss.x, k.y, g.riss.z, Math.min(1, g.riss.f * 1.6), g.nr + 3); g.rissZu = true; }
      else if (g.rissZu) { g.rissZu = false; this.nach.push({ x: k.x, y: k.y, z: k.z, t: 0.35, nr: g.nr + 3 }); }
    }
    for (let i = this.nach.length - 1; i >= 0; i--) { const q = this.nach[i]; if ((q.t -= dt) <= 0) this.nach.splice(i, 1); else riss(q.x, q.y, q.z, q.t / 0.35, q.nr); }
    for (; zn < this.zeichen.length; zn++) this.zeichen[zn].visible = false;
    for (; r < NR; r++) this.risse[r].visible = false; for (; mr < this.ringe.length; mr++) this.ringe[mr].G.visible = false;
    this.g.instanceCount = n; this.aM.needsUpdate = this.aG.needsUpdate = this.aZ.needsUpdate = true;
    for (; l < this.linien.n; l++) this.linien.aus(l); this.linien.fertig();
    for (; s < this.strahlen.n; s++) this.strahlen.aus(s); this.strahlen.fertig();
  }
}

// ?debug=gegner: state, time left in it, sight and target of every AEGIS robot, written over the picture
export class Gegnerlabor {
  constructor() { const c = this.c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40'; document.body.append(c); this.x = c.getContext('2d'); }
  schritt(schlacht, kamera) {
    const c = this.c, x = this.x, W = c.width = innerWidth, H = c.height = innerHeight;
    const ort = (px, py, pz) => { _v.set(px, py, pz).project(kamera); return _v.z > 1 ? null : [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };
    x.font = '12px monospace'; x.textAlign = 'center';
    for (const g of schlacht.gegner) {
      const p = ort(g.k.x, g.k.y + (g.hoch || g.a.h) + 0.3, g.k.z), b = g.boss, z = g.stelle || g.ziel;
      if (z && Number.isFinite(z.x)) { const f = ort(g.k.x, g.k.y + 0.1, g.k.z), q = f && ort(z.x, g.k.y + 0.1, z.z); if (q) { x.strokeStyle = g.stelle ? '#3fe0d0' : '#ffffff'; x.beginPath(); x.moveTo(...f); x.lineTo(...q); x.stroke(); } }
      if (!p) continue;
      const t = `${g.art} ${b ? `P${b.phase || ''} ${b.zustand} ${b.angriff ? b.angriff.art + '/' + b.angriff.schritt + ' ' + Math.max(0, b.angriff.t).toFixed(1) : ''}` : `${g.az || g.zustand} ${Math.max(0, g.at || 0).toFixed(1)}`} ${g.sieht ? 'SEES' : 'blind ' + (g.blind || 0).toFixed(0)} ${Math.round(g.leben)}`;
      x.fillStyle = '#000a'; const w = x.measureText(t).width + 8; x.fillRect(p[0] - w / 2, p[1] - 12, w, 16); x.fillStyle = g.warn || g.linie ? '#ff6a5a' : '#fff'; x.fillText(t, p[0], p[1]);
    }
  }
}
