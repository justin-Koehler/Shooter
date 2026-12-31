// The painted vehicles (werkzeuge/fahrzeuge/*.py → bemalt/fahrzeuge.glb, bemalt/bahn_neu.glb): one mesh and one material per kind and level.
// Wagenpark draws many of them as instances; the caller only says where each one stands and what it does.
import * as THREE from 'three';
import { FAHRZEUGE } from './fahrzeugplan.js';
import { ladeBemalt } from './modelle.js';
import { nachMenue } from './spaeter.js';
import { beimBlick, blickNeu, jedesBild } from './sicht.js';
import { strassenHoehe } from './gelaende.js';
import { LACKE, wagenFuer, _z } from './fahrzeugkasten.js';
import PAKET from './_paket.js';
export { FAHRZEUGE, LACKE, wagenFuer };
export const STUFE = { jetzt: 'hoch' };   // the graphics level the parked cars are drawn at, for vehicles that stand elsewhere

// ---- material: paint lies in the vehicle's own space, so nothing swims when it drives
const KOPF = `
  flat varying float vStoff; varying float vRand; varying vec4 vFarbe; varying vec3 vRuhe, vRuheN; flat varying vec3 vLack; flat varying vec4 vZustand; flat varying float vSaat;
  float fzH( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float fzR( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( fzH( i ), fzH( i + vec2( 1, 0 ) ), f.x ), mix( fzH( i + vec2( 0, 1 ) ), fzH( i + vec2( 1, 1 ) ), f.x ), f.y ); }
  //                                 lack  metal rubber glass lamp  brake glow  cloth plast red   blue  blink ceram inlgt sensor matt sign  shadow
  const float FZ_RAU[ 18 ] = float[ 18 ]( 0.5, 0.4, 0.95, 0.12, 0.3, 0.35, 0.9, 1.0, 0.72, 0.3, 0.3, 0.35, 0.38, 0.9, 0.3, 0.95, 0.8, 1.0 );
  const float FZ_MET[ 18 ] = float[ 18 ]( 0.08, 0.55, 0.0, 0.25, 0.1, 0.05, 0.0, 0.0, 0.0, 0.05, 0.05, 0.05, 0.05, 0.0, 0.1, 0.0, 0.0, 0.0 );
  float fzRau = 0.0, fzInnen = 0.0; vec3 fzLicht = vec3( 0.0 );`;
const FARBE = `#include <color_fragment>
  int fz = int( vStoff + 0.5 ); { vec3 p = vRuhe, n = normalize( vRuheN ), an = abs( n ); vec2 q = an.y > 0.65 ? p.xz : an.x > an.z ? p.zy : p.xy; float weit = length( vViewPosition );
    vec3 c = vFarbe.rgb * mix( vec3( 1.0 ), vLack * 1.5, vFarbe.a );
    // broad dry brush in two tones, laid along the vehicle, and a finer one close by
    vec2 b = q * vec2( 0.8, 2.6 ) + vec2( vSaat * 7.0, q.x * 0.35 ); float br = smoothstep( 0.4, 0.6, fzR( b + 0.6 * fzR( q * 2.1 + vSaat ) ) ), fein = fzR( q * vec2( 5.0, 34.0 ) + vSaat );
    float nah = 1.0 - smoothstep( 7.0, 18.0, weit );
    if ( fz == 17 ) { c = vec3( 0.009, 0.006, 0.026 ); diffuseColor.a = 0.72 * vRand; } else if ( fz == 3 ) {   // glass: dark room, sky from above, two clear diagonal strokes
      float s = p.x * 0.75 + p.z * 0.9 + p.y * 1.25 + vSaat, a = fract( s * 0.95 ); float st = smoothstep( 0.55, 0.57, a ) * smoothstep( 0.76, 0.74, a ) + 0.6 * smoothstep( 0.81, 0.82, a ) * smoothstep( 0.87, 0.86, a );
      c = mix( vec3( 0.03, 0.075, 0.12 ), vec3( 0.16, 0.34, 0.44 ), smoothstep( -0.1, 0.75, n.y + 0.35 * fract( p.y ) ) ); c = mix( c, vec3( 0.45, 0.66, 0.76 ), st * 0.24 * ( 0.4 + 0.6 * smoothstep( 0.7, 1.7, p.y ) ) ); diffuseColor.a = 0.6 + 0.14 * st;
      float fr = 1.0 - saturate( abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ) ); diffuseColor.a = min( 1.0, diffuseColor.a + 0.5 * fr * fr * fr );
    } else {
      diffuseColor.a = 1.0;
      if ( fz == 0 || fz == 12 ) {
        // two states of use, by vehicle: kept, or sun-faded and dirtier
        float alt = fz == 12 ? 0.0 : step( 0.55, fract( vSaat * 5.7 ) );
        c *= mix( 0.93, 1.06, br ) * mix( 1.0, mix( 0.965, 1.035, fein ), nah );
        c = mix( c, vec3( dot( c, vec3( 0.3, 0.55, 0.15 ) ) ) * 1.08, alt * ( 0.22 + 0.2 * smoothstep( 0.45, 0.9, n.y ) ) ); fzRau += 0.2 * alt;
        // painted sky on what looks up, one long stroke of light with a hard edge
        float st = p.x * 0.8 + p.z * 1.1 + 0.12 * fzR( q * 3.0 ), a = fract( st * 0.42 + vSaat ); c = mix( c, c * 1.16 + vec3( 0.03, 0.02, 0.035 ), smoothstep( 0.55, 0.8, n.y ) * smoothstep( 0.5, 0.52, a ) * smoothstep( 0.86, 0.84, a ) );
        // the shoulder catches the sky even in the shade; the panel below the crease lies a step darker
        c *= 1.0 + 0.26 * smoothstep( 0.16, 0.24, n.y + 0.05 * fein ) * smoothstep( 0.75, 0.6, n.y ) - 0.12 * smoothstep( -0.06, -0.12, n.y );
        // chips where hands, stones and other bumpers reach: only on edges
        float ab = smoothstep( 0.5, 0.95, vRand ) * smoothstep( 0.6, 0.64, fzR( q * 26.0 + vSaat * 9.0 ) * 0.5 + fzR( q * 7.0 + 3.0 ) * 0.5 ); c = mix( c, vec3( 0.2, 0.17, 0.2 ), ab * 0.75 * nah ); fzRau += 0.4 * ab;
        // road dirt climbs from the sill, thicker behind the wheels
        float d = p.y + 0.16 * fzR( vec2( p.x * 2.2 + vSaat, p.z ) ) + 0.09 * fzR( q * 13.0 ), m = smoothstep( 0.52, 0.47, d ) * 0.42 + smoothstep( 0.4, 0.36, d ) * 0.3; c = mix( c, vec3( 0.16, 0.115, 0.1 ), min( 1.0, m * SCHMUTZ * ( fz == 12 ? 0.35 : 1.0 + 0.8 * alt ) ) ); fzRau += m * 0.5;
      } else if ( fz == 1 || fz == 8 || fz == 2 ) c *= mix( 0.86, 1.12, br ) * mix( 1.0, mix( 0.93, 1.07, fein ), nah );
      else if ( fz == 7 || fz == 15 || fz == 16 ) c *= mix( 0.92, 1.07, br );
      else if ( fz == 4 ) { c *= 0.72 + 0.28 * smoothstep( 0.2, 0.3, fract( q.x * 16.0 ) ); float k = 0.16 + 1.25 * vZustand.y; fzLicht = c * k; }
      else if ( fz == 5 ) { float g = smoothstep( 0.06, 0.12, abs( fract( q.x * 11.0 ) - 0.5 ) ) * smoothstep( 0.06, 0.12, abs( fract( q.y * 14.0 ) - 0.5 ) ); c *= 0.7 + 0.4 * g; fzLicht = c * ( 0.14 + 0.35 * vZustand.y + 1.9 * vZustand.x ); }
      else if ( fz == 6 || fz == 13 ) fzLicht = c * ( fz == 13 ? 1.0 : 0.85 );
      else if ( fz == 9 || fz == 10 ) { float t = fract( vZustand.w ), an_ = step( 0.0001, vZustand.w ) * ( fz == 9 ? step( t, 0.45 ) : step( 0.5, t ) * step( t, 0.95 ) ); fzLicht = c * ( 0.16 + 2.6 * an_ ); }
      else if ( fz == 11 ) fzLicht = c * ( 0.1 + 1.8 * vZustand.z );
      else if ( fz == 14 ) fzLicht = c * 1.6;
      if ( fz < 3 || fz == 8 || fz == 12 || fz == 15 || fz == 16 ) {   // painted light: warm above, violet at the foot
        c *= mix( vec3( 0.6, 0.54, 0.8 ), vec3( 1.0 ), smoothstep( 0.0, 0.95, p.y ) ) * mix( vec3( 1.0 ), vec3( 1.08, 1.03, 0.95 ), smoothstep( 0.9, 2.6, p.y ) );
        if ( n.y < -0.5 ) c *= vec3( 0.66, 0.64, 0.82 ); }
    }
    if ( fz == 7 ) fzInnen = 0.6;
    diffuseColor.rgb = c; }`;
// the crashed car (unfallauto.js): uUnfall = soot 0..1 spreading from the engine bay, wet, burnt out, lamp flicker
const UNFALL_FARBE = `{ vec3 p = vRuhe; float r = fzR( p.xz * 3.1 + p.y * 4.7 ), r2 = fzR( p.zy * 9.0 + p.x * 7.0 );
    float d = length( p - vec3( 1.75, 0.8, 0.1 ) ) + 0.8 * r + 0.3 * r2, russ = step( 0.01, uUnfall.x ) * ( 1.0 - smoothstep( uUnfall.x * 4.0 - 0.8, uUnfall.x * 4.0, d ) );
    if ( fz != 4 && fz != 6 && fz != 11 && fz != 17 ) {
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.016, 0.011, 0.012 ), russ * ( fz == 3 ? 0.7 : 0.88 ) ); fzRau += russ * 0.4;
      // charred: nearly black, rust where the paint burnt through on the upper sheet, a little pale ash on what looks up
      float g = fzR( p.xz * 1.3 + p.y * 0.9 ); vec3 kohle = mix( vec3( 0.014, 0.011, 0.012 ), vec3( 0.07, 0.028, 0.016 ), smoothstep( 0.66, 0.78, g + 0.14 * r2 ) * smoothstep( 0.45, 0.8, p.y ) );
      kohle = mix( kohle, vec3( 0.13, 0.115, 0.11 ), smoothstep( 0.55, 0.9, normalize( vRuheN ).y ) * smoothstep( 0.6, 0.8, r ) * 0.7 );
      diffuseColor.rgb = mix( diffuseColor.rgb, kohle, uUnfall.z ); fzRau += uUnfall.z * 0.6; diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.3, 0.34, 0.45 ), uUnfall.z );
      diffuseColor.rgb *= 1.0 - 0.22 * uUnfall.y; fzRau -= uUnfall.y * ( 0.32 + 0.1 * r );
    }
    if ( uUnfall.z > 0.5 && ( fz == 3 || fz == 4 || fz == 5 || fz == 11 ) ) discard;
    if ( fz == 6 ) fzLicht *= uUnfall.w; }`;
let _oben = null;
// bahn: the light of the ceiling strips fills the walk-in room of the train
const RAUM = '{ vec3 p = vRuhe; float d = max( step( abs( p.z ), 1.345 ), step( p.z * vRuheN.z, -0.6 ) ) * step( 0.43, p.y ) * step( p.y, 2.72 ) * step( abs( p.x ), 7.34 ); fzInnen = max( fzInnen, d * 0.85 ); fzLicht += diffuseColor.rgb * d * vec3( 0.95, 0.74, 0.5 ) * ( 0.42 + 0.34 * smoothstep( 0.4, 2.6, p.y ) + 0.25 * saturate( vRuheN.y ) ); }';
export function fahrzeugStoff({ schmutz = 1, bahn = false, unfall = null } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, transparent: true, side: THREE.FrontSide }); m.name = 'fahrzeug'; m.forceSinglePass = true;
  // the drawn dots and strokes of comic.js, but fixed to the vehicle instead of the world
  _oben = _oben || THREE.ShaderChunk.opaque_fragment.replace('vec3 cO = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz + cameraPosition, cN = abs( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz );', 'vec3 cO = vRuhe, cN = abs( vRuheN );');
  m.userData.lack = { value: new THREE.Color(1, 1, 1) }; m.userData.zustand = { value: new THREE.Vector4() };
  m.onBeforeCompile = (s) => {
    s.uniforms.uLack = m.userData.lack; s.uniforms.uZustand = m.userData.zustand; if (unfall) s.uniforms.uUnfall = unfall;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aFarbe; attribute vec2 aStoff; flat varying float vStoff; varying float vRand; varying vec4 vFarbe; varying vec3 vRuhe, vRuheN; flat varying vec3 vLack; flat varying vec4 vZustand; flat varying float vSaat;
      #ifdef USE_INSTANCING
        attribute vec3 aLack; attribute vec4 aZustand;
      #else
        uniform vec3 uLack; uniform vec4 uZustand;
      #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vStoff = aStoff.x; vRand = aStoff.y; vFarbe = vec4( aFarbe.rgb * aFarbe.rgb, aFarbe.a ); vRuhe = position; vRuheN = objectNormal;
      #ifdef USE_INSTANCING
        vLack = aLack; vZustand = aZustand; vSaat = fract( dot( aLack, vec3( 7.13, 3.71, 5.37 ) ) + aZustand.w * 0.0 );
      #else
        vLack = uLack; vZustand = uZustand; vSaat = 0.3;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + KOPF + (unfall ? ' uniform vec4 uUnfall;' : '')).replace('#include <color_fragment>', FARBE.replace('SCHMUTZ', schmutz.toFixed(2)) + (bahn ? RAUM : '') + (unfall ? UNFALL_FARBE : ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( FZ_RAU[ fz ] + fzRau, 0.07, 1.0 );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = FZ_MET[ fz ];')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fzLicht;').replace('#include <opaque_fragment>', _oben)
      // rooms under a roof: moving vehicles are not in the city's shadow map, so the sun would shine through
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= 1.0 - fzInnen; reflectedLight.directSpecular *= 1.0 - fzInnen;
        #ifdef COMIC
          cLicht *= 1.0 - fzInnen;
        #endif`);
  };
  m.customProgramCacheKey = () => 'fahrzeug' + schmutz + bahn + !!unfall; return m;
}

// ---- file → { 'taxi_0': geometry, … }; glass and the contact shadow come last in every index, so it blends over what lies behind it in the same vehicle
export function bereite(teile) {
  const aus = {};
  for (const [n, o] of Object.entries(teile)) {
    let q = null; o.updateMatrix(); o.traverse((k) => { if (k.isMesh) q = k; }); if (!q) continue; q.updateMatrix(); const g = new THREE.BufferGeometry(), A = q.geometry.attributes, m = q === o ? o.matrix : o.matrix.clone().multiply(q.matrix);
    const N = A.position.count, F = new Float32Array(N * 2), C = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { F[i * 2] = Math.round(A.uv.getX(i) * 32); F[i * 2 + 1] = A.uv.getY(i); for (let k = 0; k < 4; k++) C[i * 4 + k] = Math.round(A.color.getComponent(i, k) * 255); }
    g.setAttribute('position', A.position); g.setAttribute('normal', A.normal); g.setAttribute('aFarbe', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aStoff', new THREE.BufferAttribute(F, 2));
    const I = q.geometry.index.array, fest = [], glas = [], boden = []; for (let i = 0; i < I.length; i += 3) (F[I[i] * 2] === 3 ? glas : F[I[i] * 2] === 17 ? boden : fest).push(I[i], I[i + 1], I[i + 2]); g.setIndex(fest.concat(boden, glas));
    if (!m.equals(EINS)) g.applyMatrix4(m); g.computeBoundingBox(); g.computeBoundingSphere(); aus[n] = g;
  }
  return aus;
}
const EINS = new THREE.Matrix4(), pfad = (n) => new URL(`bemalt/${n}.glb?v=${PAKET.bemalt[n]}`, import.meta.url).href;
let _fz = null, _bahn = null, _unfall = null;
export const ladeUnfall = () => _unfall || (_unfall = ladeBemalt(pfad('unfallwagen')).then(bereite));
export const ladeFahrzeuge = () => _fz || (_fz = ladeBemalt(pfad('fahrzeuge')).then(bereite));
export const ladeBahn = () => _bahn || (_bahn = ladeBemalt(pfad('bahn_neu')).then(bereite));

// ---- many vehicles at once. wagen: { typ, m: Matrix4 (front +x, on the ground), farbe: Color, bremse, licht, blinker 0..1, blaulicht: running phase or 0, weg: metres driven, lenk: steering angle }
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), WEISS = new THREE.Color(1, 1, 1), DREH = new THREE.Matrix4().makeRotationY(Math.PI);
export class Wagenpark {
  constructor(szene, netze, { plaetze = 24, weiten = [24, 62, 400], schatten = true, stoff = fahrzeugStoff() } = {}) { Object.assign(this, { netze, plaetze, weiten, schatten, stoff }); this.g = new THREE.Group(); this.g.name = 'fahrzeuge'; szene.add(this.g); this.b = new Map(); this.k = new Map(); this.L = []; this.n = 0; }
  _netz(n, platz) {
    let q = this.b.get(n); if (q && q.instanceMatrix.count >= platz) return q; if (!this.netze[n]) return null; const neu = Math.max(platz, q ? q.instanceMatrix.count * 2 : 0); if (q) { this.g.remove(q); q.dispose(); }
    const g = this.netze[n].clone(); q = new THREE.InstancedMesh(g, this.stoff, neu); g.setAttribute('aLack', new THREE.InstancedBufferAttribute(new Float32Array(neu * 3), 3)); g.setAttribute('aZustand', new THREE.InstancedBufferAttribute(new Float32Array(neu * 4), 4));
    for (const a of [q.instanceMatrix, g.attributes.aLack, g.attributes.aZustand]) a.setUsage(THREE.DynamicDrawUsage);
    q.name = 'fz_' + n; q.frustumCulled = false; q.castShadow = this.schatten; q.receiveShadow = true; q.count = 0; this.g.add(q); this.b.set(n, q); return q;
  }
  _lege(n, m, w, platz) { const q = this._netz(n, platz); if (!q) return; const i = q.count++, f = w.farbe || WEISS, a = q.geometry.attributes; q.setMatrixAt(i, m); a.aLack.setXYZ(i, f.r, f.g, f.b); a.aZustand.setXYZW(i, w.bremse || 0, w.licht || 0, w.blinker || 0, w.blaulicht || 0); }
  _kopf(w) { let k = this.k.get(w.typ); if (!k) { const p = FAHRZEUGE[w.typ]; this.k.set(w.typ, k = { p, r: p ? Math.hypot(p.box[3] - p.box[0], p.box[4], p.box[5] - p.box[2]) / 2 : 8.2, netz: [0, 1, 2].map((s) => w.typ + '_' + s), rad: [0, 1].map((s) => w.typ + '_rad_' + s), n: [0, 0, 0] }); } return k; }
  _nimm(L, auge, sieht) {
    for (let i = 0; i < L.length; i++) { const w = L[i], e = w.m.elements, d = Math.hypot(e[12] - auge.x, e[13] - auge.y, e[14] - auge.z); if (d > this.weiten[2]) continue; const k = this._kopf(w); if (sieht && !sieht(e[12], e[13] + 1, e[14], k.r)) continue; w._d = d; w._s = d < this.weiten[0] + k.r ? 0 : d < this.weiten[1] + k.r ? 1 : 2; k.n[w._s]++; this.L[this.n++] = w; }
  }
  // liste: all vehicles, mehr: more of them (those that drive); auge: camera position; sieht(x, y, z, r): optional frustum test. Call when
  // something moved. A vehicle may bring parts of its own: anbau(park, level, this vehicle) → park._lege(...). Allocates nothing.
  zeichne(liste, auge, sieht = null, mehr = null) {
    this.b.forEach(NULLE); this.k.forEach(LEERE); this.n = 0; this._nimm(liste, auge, sieht); if (mehr) this._nimm(mehr, auge, sieht); const L = this.L; L.length = this.n; L.sort(FERNE);   // far ones first: glass over glass
    for (let i = 0; i < L.length; i++) {
      const w = L[i], s = w._s, k = this._kopf(w), p = k.p, z = Math.max(k.n[s], this.plaetze); this._lege(k.netz[s], w.m, w, z); if (w.anbau) w.anbau(this, s, w); if (s > 1 || !p || !p.rad) continue; const a = -(w.weg || 0) / p.r;
      for (let j = 0; j < p.rad.length; j++) { const q = p.rad[j]; _m.makeTranslation(q[0], q[1], q[2]); if (w.lenk && q[0] > 0.3) _m.multiply(_r.makeRotationY(w.lenk)); if (q[2] < 0) _m.multiply(DREH).multiply(_r.makeRotationZ(-a)); else _m.multiply(_r.makeRotationZ(a)); this._lege(k.rad[s], _m.premultiply(w.m), w, z * p.rad.length); }
    }
    this.b.forEach(FERTIG);
  }
}
const NULLE = (q) => { q.count = 0; }, LEERE = (k) => { k.n[0] = k.n[1] = k.n[2] = 0; }, FERNE = (a, b) => b._d - a._d;
// only what is drawn goes to the graphics card
const FERTIG = (q) => { q.visible = q.count > 0; if (!q.count) return; const g = q.geometry.attributes; schicke(q.instanceMatrix, q.count * 16); schicke(g.aLack, q.count * 3); schicke(g.aZustand, q.count * 4); };
const schicke = (a, n) => { const q = a._bereich || (a._bereich = { start: 0, count: 0 }); q.count = a.updateRanges.length ? Math.max(n, q.count) : n; a.updateRanges[0] = q; a.needsUpdate = true; };

// ---- vehicles that stand at the kerb. orte: [{ typ, x, z, a, farbe? }]; the pictures arrive later than the city, geladen tells when
const WEIT = { kartoffel: [8, 22, 60], niedrig: [12, 34, 90], mittel: [18, 48, 150], hoch: [20, 56, 240] };
// on the slope of the street
export function neige(x, z, a, l = 1.4, m = new THREE.Matrix4()) { const c = Math.cos(a), s = Math.sin(a), v = strassenHoehe(x + c * l, z - s * l), h = strassenHoehe(x - c * l, z + s * l); return m.makeRotationZ(Math.atan2(v - h, 2 * l)).premultiply(_r.makeRotationY(a)).setPosition(x, (v + h) / 2, z); }
export class Parkplatz {
  constructor(welt, orte) {
    this.liste = orte.map((o) => ({ ...o, farbe: new THREE.Color(o.farbe || LACKE[Math.floor(_z(o.x + o.z) * LACKE.length)]), m: neige(o.x, o.z, o.a), weg: _z(o.x * 3 + o.z) })); this.park = null; this.stufe = 'hoch';
    this.geladen = typeof document === 'undefined' ? Promise.resolve(false) : nachMenue.then(ladeFahrzeuge).then((n) => { this.park = new Wagenpark(welt, n); blickNeu(); return true; }).catch((e) => { console.warn('fahrzeuge.glb', e); return false; });
    this.mobil = []; let ort = null, blick = null, neu = false; beimBlick((o, sieht) => { ort = o; blick = sieht; neu = true; });   // mobil: those that drive (stadtverkehr.js), drawn along with the parked ones
    jedesBild(() => { if (!this.park || !ort || !(neu || this.mobil.length || this.fuhr)) return; neu = false; this.fuhr = this.mobil.length > 0; STUFE.jetzt = this.stufe; this.park.weiten = WEIT[this.stufe] || WEIT.hoch; this.park.zeichne(this.liste, ort, blick, this.mobil); });
  }
  // for the shadow map: everything round its middle, in the middle level
  voll(mitte) { if (!this.park) return; this.park.weiten = [-99, 130, 131]; this.park.zeichne(this.liste, { x: mitte.x, y: 0, z: mitte.z }); }
}
