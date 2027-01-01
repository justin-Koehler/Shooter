// The painted hero heads (werkzeuge/blender/kopf_spiel.py): PantheonStylizedSkinMaterial, the eyes, and what keeps a face alive.
// Everything a head needs to know comes with the model: node extras { kopf: { formen, auge, r, iris, pupille, senk, toene } }; formen = order of
// its morph targets (zu_l, zu_r: lid shut; bogen_*: the lid's way round the eyeball; glatt: beard pressed flat under helmet and mask;
// all others are movements of the face, see mimik.js; wer: whose feelings).
// Figures with a skeleton (modelle.js, mitSkelett) also bring lage: [x, y, z, qx, qy, qz, qw], where the head's own space lies in the resting figure; auge and r are
// measured in that space. The eyes hang on the bone of the head, only the shader turns them.
// senk: degrees the iris sits lower than where he looks, as sculpted.
// The eyeball itself is only the white with the shade of the lids painted in; the iris is drawn here, so it can look around.
import * as THREE from 'three';
import { Mimik } from './mimik.js';

const srgb = (h) => { const c = parseInt(h, 16); return new THREE.Vector3((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); };
const AUGE_V = `varying vec3 vKOrt, vKSicht; uniform mat4 uKLage;
#include <common>`, AUGE_VB = `#include <begin_vertex>
vKOrt = ( uKLage * vec4( position, 1.0 ) ).xyz;
#ifdef USE_SKINNING
	vKSicht = ( uKLage * inverse( modelViewMatrix * bindMatrixInverse * boneMatX * bindMatrix ) * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz - vKOrt;
#else
	vKSicht = ( inverse( modelViewMatrix ) * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz - vKOrt;
#endif`;
const AUGE_F = `varying vec3 vKOrt, vKSicht;
uniform vec4 uKAuge; uniform vec3 uKBlick[ 2 ], uKTon[ 6 ]; uniform vec2 uKIris; uniform float uKZu; float kGlanz = 0.0;
float kHasch( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float kRausch( float a, float n, float u ) { float x = ( a / 6.28318531 + 0.5 ) * n, i = floor( x ), f = fract( x ), j = floor( u ), g = fract( u ); f = f * f * ( 3.0 - 2.0 * f );   // closed round the eye
	return mix( mix( kHasch( vec2( mod( i, n ), j ) ), kHasch( vec2( mod( i + 1.0, n ), j ) ), f ), mix( kHasch( vec2( mod( i, n ), j + 1.0 ) ), kHasch( vec2( mod( i + 1.0, n ), j + 1.0 ) ), f ), g ) * 2.0 - 1.0; }
#include <common>`;
// uKTon: white, rim, deep, middle, light, ring round the pupil (sRGB, as painted in Blender)
const AUGE_FB = `#include <map_fragment>
{
	bool kL = vKOrt.x > 0.0; vec3 kD = ( vKOrt - vec3( kL ? uKAuge.x : - uKAuge.x, uKAuge.yz ) ) / uKAuge.w, kZ = kL ? uKBlick[ 0 ] : uKBlick[ 1 ], kX = normalize( cross( vec3( 0.0, 1.0, 0.0 ), kZ ) ), kY = cross( kZ, kX );
	vec3 kP = normalize( vec3( dot( kD, kX ), dot( kD, kY ), dot( kD, kZ ) ) ), kS = normalize( vec3( dot( vKSicht, kX ), dot( vKSicht, kY ), dot( vKSicht, kZ ) ) );
	if ( kP.z > 0.5 ) {
		float kR = sin( uKIris.x ), kTief = cos( uKIris.x ) - 0.035; vec3 kE = refract( - kS, kP, 0.75 );   // the iris lies behind the clear cornea
		vec2 q = kP.z > kTief && kE.z < -0.05 ? kP.xy + kE.xy * ( kTief - kP.z ) / kE.z : kP.xy; q /= kR; float l = length( q ), a = atan( q.y, q.x ), kHell = 1.0;
		#if NUM_DIR_LIGHTS > 0
			kHell = dot( directionalLights[ 0 ].color, vec3( 0.3333 ) );
		#endif
		float kPu = uKIris.y * mix( 1.22, 0.96, smoothstep( 0.2, 2.5, kHell ) ), u = clamp( ( l - kPu ) / ( 1.0 - kPu ), 0.0, 1.0 ), st = kRausch( a, 46.0, u * 1.3 ), st2 = kRausch( a, 110.0, u * 1.8 + 5.0 ), w = max( fwidth( l ), 0.02 );
		vec3 c = mix( uKTon[ 3 ], uKTon[ 4 ], smoothstep( 0.25, -0.95, q.y ) * 0.85 ); c = mix( c, uKTon[ 2 ], smoothstep( 0.0, 0.9, q.y ) * 0.75 );
		c = mix( c, uKTon[ 4 ], smoothstep( 0.05, 0.6, st ) * 0.55 * ( 1.0 - 0.5 * u ) ); c = mix( c, uKTon[ 2 ], smoothstep( 0.0, 0.6, - st2 ) * 0.5 ); c = mix( c, uKTon[ 5 ], smoothstep( 0.42 + 0.16 * st, 0.05, u ) * 0.6 );
		c = mix( c, uKTon[ 1 ], smoothstep( 0.7 + 0.08 * st2, 0.95, u ) * 0.92 ); c = mix( c, vec3( 0.05, 0.04, 0.043 ), smoothstep( kPu + w, kPu - w, l ) );
		float kSch = min( 1.0, dot( diffuseColor.rgb, vec3( 0.3, 0.55, 0.15 ) ) / dot( pow( uKTon[ 0 ], vec3( 2.2 ) ), vec3( 0.3, 0.55, 0.15 ) ) );   // the lid's painted shade falls on the iris too
		diffuseColor.rgb = mix( diffuseColor.rgb, pow( c, vec3( 2.2 ) ) * kSch, smoothstep( 1.0 + max( w, 0.05 ), 1.0 - max( w, 0.05 ), l ) );
		vec2 g = kP.xy / kR; kGlanz = smoothstep( 1.05, 0.8, length( ( g - vec2( -0.36, 0.3 ) ) / vec2( 0.14, 0.165 ) ) ) + 0.3 * smoothstep( 1.1, 0.6, length( ( g - vec2( 0.4, -0.45 ) ) / vec2( 0.11, 0.08 ) ) );   // painted catchlights
		diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0, 0.95, 0.88 ), kGlanz );
	}
	diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.13, 0.045, 0.028 ), uKZu );   // shut: what shows between the lids is the crease
}`;

// m: the figure's material for this part, already with picture and master shader. Skin and hair are shared, each figure has eyes of its own
// lage: from the numbers in the mesh to the head's own space (packed figures with a skeleton)
export function kopfStoff(m, art, K, lage = new THREE.Matrix4()) {
  if (art !== 'auge' && m.userData.kopf) return m.userData.kopf;
  const u = m.userData; m.userData = {}; const n = m.clone(); m.userData = u; n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey;
  n.defines = { ...m.defines }; if (!/auge/.test(art) && n.isMeshStandardMaterial) { const r = m.map && m.map.userData.relief; if (r && r.normalMap) { n.normalMap = r.normalMap; n.normalScale.copy(r.normalScale); } if (r && r.roughnessMap) { n.roughnessMap = r.roughnessMap; n.roughness = 1; } }
  if (m.map) m.map.anisotropy = 8;
  n.defines.COMIC_KOPF = 1; if (art === 'haar') n.defines.COMIC_STRANG = 1;
  if (art !== 'auge') return (u.kopf = n);
  n.normalMap = null; n.roughness = 0.2; const T = K.toene, U = n.userData.kopf = { uKAuge: { value: new THREE.Vector4(...K.auge, K.r) }, uKBlick: { value: [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1)] }, uKZu: { value: 0 }, uKLage: { value: lage }, uKIris: { value: new THREE.Vector2(K.iris, K.pupille / K.iris) }, uKTon: { value: ['weiss', 'rand', 'tief', 'mitte', 'hell', 'kranz'].map((k) => srgb(T[k])) } };
  const vor = n.onBeforeCompile; n.customProgramCacheKey = () => 'heldenauge';
  n.onBeforeCompile = function (s, r) { vor.call(this, s, r); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', AUGE_V).replace('#include <begin_vertex>', AUGE_VB); s.fragmentShader = s.fragmentShader.replace('#include <common>', AUGE_F).replace('#include <map_fragment>', AUGE_FB).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += vec3( 1.0, 0.92, 0.8 ) * kGlanz * 0.3 * ( 1.0 - uKZu );'); };
  return n;
}

const G = Math.PI / 180, kl = (x, a, b) => Math.max(a, Math.min(b, x)), weich = (x) => x * x * (3 - 2 * x), _v = new THREE.Vector3(), _m = new THREE.Matrix4();
// How far the lids are shut, t seconds after a blink began: down fast, up slower (150 ms in all)
export const lidkurve = (t) => (t < 0 || t > 0.15 ? 0 : t < 0.05 ? weich(t / 0.05) : t < 0.065 ? 1 : 1 - weich((t - 0.065) / 0.085));

// Lids and eyes of one figure. Runs by itself whenever the face is drawn, so every scene that shows the head has it; zu(x) holds the lids (0..1).
export class Kopfleben {
  constructor(K, haut, auge, zufall = Math.random) {
    Object.assign(this, { K, haut, auge, r: zufall, t: 0, lid: -1, naechster: 1 + 3 * zufall(), doppelt: false, tiefe: 1, halt: 0, ziel: [0, 0], ist: [0, 0], von: [0, 0], sprung: 1, dauer: 0.05, ruhe: 0.5, schaut: true, wende: 3, schweif: [0, 0], platt: 0 });
    this.nr = Object.fromEntries(K.formen.map((n, i) => [n, i])); this.mimik = new Mimik(K.wer, zufall); this.regt = {};
    if (haut) haut.onBeforeRender = (a, b, kamera) => this.bild(kamera, haut.matrixWorld);
  }
  // once per picture; raum: where the head's own space lies in the world
  bild(kamera, raum) { const j = performance.now() / 1000, dt = Math.min(0.1, j - (this.alt ?? j)); this.alt = j; if (dt > 0 || !this.an) { this.an = true; this.schritt(dt, kamera && kamera.isPerspectiveCamera ? _v.setFromMatrixPosition(kamera.matrixWorld).applyMatrix4(_m.copy(raum).invert()) : null); } }
  blinzle(tiefe = 1) { this.lid = this.t; this.tiefe = tiefe; }
  zu(x) { this.halt = x; }
  glatt(ja) { this.platt = ja ? 1 : 0; if (this.fernhaut) this.fernhaut.morphTargetInfluences[0] = this.platt; this.mimik.maske = !!ja; this._formen(0, 0); }
  // auf: where the camera is, in the head's own space (null: unknown)
  schritt(dt, auf) {
    this.regt = this.mimik.schritt(dt); if (this.haut && !this.haut.visible) this.regt = {};   // the far stage has no lids and brows, so its eyes stay calm too
    this.t += dt; const r = this.r, K = this.K;
    // now and then his attention changes: to the viewer, or somewhere past him
    if ((this.wende -= dt) < 0) { this.schaut = r() < 0.7; this.wende = this.schaut ? 3 + 5 * r() : 1 + 1.6 * r(); this.schweif = [(r() - 0.5) * 30, (r() - 0.6) * 12]; this.ruhe = 0; if (r() < 0.5) this.blinzle(); }
    let gier = this.schweif[0], nick = this.schweif[1]; const d = auf ? Math.max(0.25, auf.length()) : 4;
    if (this.schaut && auf) { const a = Math.atan2(auf.x, auf.z) / G, b = Math.atan2(auf.y - K.auge[1], Math.hypot(auf.x, auf.z)) / G; if (Math.abs(a) < 48 && Math.abs(b) < 35) { gier = a; nick = b; } else { gier = nick = 0; } }
    if (this.hin) [gier, nick] = this.hin;   // a scene tells where to look: [to the left side, up] in degrees
    const ab = this.regt.blick_ab || 0, seit = this.regt.blick_seit || 0; gier += 72 * seit * (1 - seit);   // feelings that turn the eyes (mimik.js)
    // small jumps of the eye (30 to 80 ms), then it rests
    if ((this.ruhe -= dt) < 0) { this.ruhe = 0.5 + 1.9 * r(); this.zitter = [(r() - 0.5) * 3, (r() - 0.5) * 1.8]; this.von = [...this.ist]; this.sprung = 0; this.dauer = 0.03 + 0.05 * r(); }
    const z = this.zitter || [0, 0]; this.ziel = [kl(gier, -20, 20) + z[0], kl(nick, -12, 10) * (1 - ab) - 17 * ab + z[1]]; this.sprung = Math.min(1, this.sprung + dt / this.dauer); const s = weich(this.sprung);
    for (const i of [0, 1]) this.ist[i] = this.von[i] + (this.ziel[i] - this.von[i]) * s;
    const U = this.auge && this.auge.material.userData.kopf;
    if (U) { const nah = kl(Math.atan(K.auge[0] / d), 0, 8 * G); for (const [i, seite] of [[0, 1], [1, -1]]) { const a = this.ist[0] * G - seite * nah, b = (this.ist[1] - (K.senk || 0)) * G; U.uKBlick.value[i].set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); } }   // both eyes meet at what he looks at
    if (this.t > this.naechster) { this.blinzle(r() < 0.12 ? 0.55 : 1); this.naechster = this.t + (r() < 0.14 ? 0.28 : 2 + 5 * r()); }
    const folgt = this.ist[1] < 0 ? -this.ist[1] * 0.018 : -this.ist[1] * 0.006, w = kl(Math.max(lidkurve(this.t - this.lid) * this.tiefe, this.halt, this.regt.lid || 0) + folgt, -0.08, 1);   // the lid follows a look down
    this._formen(w, w); if (U) U.uKZu.value = this.haut && !this.haut.visible ? 0 : kl((w - 0.72) / 0.2, 0, 1);
  }
  _formen(l, r) {
    const I = this.haut && this.haut.morphTargetInfluences, n = this.nr, M = this.regt; if (!I) return;
    for (const k in M) if (k in n) I[n[k]] = M[k];
    const w = M.weit || 0; if (w) I[n.weit] = w * (1 - Math.max(0, l));   // wide eyes give way to a blink
    l *= 1 - 0.15 * (M.kneif_l || 0); r *= 1 - 0.15 * (M.kneif_r || 0);   // the lower lid is already up: the upper one has less way to go
    I[n.zu_l] = l; I[n.zu_r] = r; I[n.bogen_l] = 4 * l * (1 - l); I[n.bogen_r] = 4 * r * (1 - r); I[n.glatt] = this.platt;
  }
}
