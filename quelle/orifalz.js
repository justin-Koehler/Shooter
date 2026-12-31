// Falten auf Gegnern: je weniger Leben, desto mehr und tiefere Knicke, dann werden ganze Flächen zu Papier; besiegt faltet er sich wie
// ein Blatt zusammen. Reine Optik: der Stand (0 bis 3) kommt aus ori.js. Ein Überzug je getroffenem Gegner, ein Aufruf, kein eigenes Netz.
import * as THREE from 'three';
import { ORI } from './ori.js';
import { figurFrei } from './aegisfigur.js';
import { uhr } from './oripapier.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, ENDE = 0.42, _p = new THREE.Vector3();

// goldene Knicke mit dunkler Mulde; Papierflächen liegen zwischen den Knicken. Läuft mit und ohne Skelett (AEGIS und Hollow haben eins)
const falzStoff = () => new THREE.ShaderMaterial({
  uniforms: { uUhr: uhr, uStand: { value: 0 }, uVoll: { value: 0 }, uWeiss: { value: 0 }, uOrt: { value: new THREE.Vector3() }, uH: { value: 1.8 }, uDreh: { value: 0 }, uZiel: { value: 0 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false,
  vertexShader: `varying vec3 vW, vN, vL; uniform vec3 uOrt; uniform float uDreh, uH;
    #include <common>
    #include <skinning_pars_vertex>
    void main() {
      vec3 transformed = position, objectNormal = normal;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      vec4 w = modelMatrix * vec4( transformed, 1.0 ); vec3 p = w.xyz - uOrt; float c = cos( uDreh ), s = sin( uDreh ); vW = vec3( p.x * c - p.z * s, p.y, p.x * s + p.z * c ) / uH; vN = normalize( mat3( modelMatrix ) * objectNormal ); vL = vec3( vN.x * c - vN.z * s, vN.y, vN.x * s + vN.z * c ); gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `uniform float uStand, uVoll, uWeiss, uUhr, uZiel; varying vec3 vW, vN, vL;
    float sg( vec2 p, vec2 a, vec2 b ) { vec2 q = p - a, r = b - a; return length( q - r * clamp( dot( q, r ) / dot( r, r ), 0.0, 1.0 ) ); }
    float h( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
    void main() {
      float l = 0.0, mulde = 0.0, zelle = 1.0, d[ 6 ];
      d[ 0 ] = vW.y - 0.62 + vW.x * 0.55; d[ 1 ] = vW.y - 0.5 - vW.x * 0.7; d[ 2 ] = vW.y - 0.32 + vW.z * 0.5 + vW.x * 0.2; d[ 3 ] = vW.y - 0.8 - vW.z * 0.4 - vW.x * 0.25; d[ 4 ] = vW.x + vW.z * 0.3; d[ 5 ] = vW.y - 0.42 + vW.x * 1.5 - vW.z * 0.6;
      for ( int i = 0; i < 6; i++ ) {
        float an = clamp( uStand * 2.0 - float( i ), 0.0, 1.0 ); if ( an <= 0.0 ) break; float a = fwidth( d[ i ] ) * 0.9, b = 0.0018 + 0.0006 * uStand;
        l = max( l, an * ( 1.0 - smoothstep( b, b + a, abs( d[ i ] ) ) ) ); mulde = max( mulde, an * ( 1.0 - smoothstep( 0.0, 0.02 + 0.018 * uStand, d[ i ] ) ) * step( 0.0, d[ i ] ) ); zelle = zelle * 1.7 + ( d[ i ] > 0.0 ? 1.0 : 0.37 );
      }
      float papier = 0.0, rot = step( h( zelle + 3.0 ), 0.2 ), licht = ( 0.5 + 0.32 * max( 0.0, dot( normalize( vN ), vec3( -0.35, 0.8, 0.45 ) ) ) ) * ( 0.8 + 0.3 * h( zelle + 7.0 ) );
      papier = max( papier, uWeiss ); vec3 blatt = mix( vec3( 0.93, 0.86, 0.72 ), vec3( 0.72, 0.09, 0.05 ), rot * ( 1.0 - uWeiss ) ) * licht * ( 1.0 - 0.35 * mulde );
      vec3 gold = mix( vec3( 0.9, 0.5, 0.08 ), vec3( 1.1, 0.68, 0.16 ), 0.5 );
      vec4 f = vec4( mix( vec3( 0.05, 0.02, 0.05 ), blatt, papier ), max( papier * 0.93, mulde * 0.14 ) ); f = mix( f, vec4( gold * 0.8, 1.0 ), l * ( uWeiss > 0.5 ? 1.0 : 0.38 ) * ( 1.0 - uZiel ) ); 
      // jetzt faltbar (E bereit): Muster wie eine Faltanleitung: Mitte und Diagonalen durchgezogen, Quer- und Seitenfalz gestrichelt, kleine Pfeile, ein Kranich auf der Brust
      if ( uZiel > 0.0 ) {
        vec2 p = vW.xy - vec2( 0.0, 0.5 ), q = vec2( abs( p.x ), p.y ); float a = fwidth( vW.y ) + 0.0008, brust = length( ( vW.xy - vec2( 0.0, 0.715 ) ) * vec2( 1.0, 1.15 ) ) , vorn = smoothstep( 0.15, 0.4, abs( vL.z ) );
        float fest = min( abs( p.x ) + step( 0.12, p.y ) , abs( q.x * 1.6 - abs( p.y ) ) * 0.53 ), strich = min( abs( p.y ), abs( q.x - 0.125 ) ); strich += step( 0.62, fract( ( p.y + p.x ) * 22.0 ) );
        vec2 e = vec2( q.x, abs( p.y ) ); float pfeil = min( sg( e, vec2( 0.05, 0.17 ), vec2( 0.05, 0.25 ) ), sg( vec2( abs( e.x - 0.05 ), e.y ), vec2( 0.0, 0.17 ), vec2( 0.018, 0.195 ) ) );
        float k = min( min( fest, strich ), pfeil ) + ( 1.0 - smoothstep( 0.085, 0.09, brust ) ) * vorn; vec2 c = ( vW.xy - vec2( 0.0, 0.705 ) ) * vec2( vL.z < 0.0 ? -1.0 : 1.0, 1.0 ) / 0.13;
        float kr = min( min( min( sg( c, vec2( -0.5, 0.12 ), vec2( -0.12, -0.2 ) ), sg( c, vec2( -0.12, -0.2 ), vec2( 0.16, -0.2 ) ) ), min( sg( c, vec2( 0.16, -0.2 ), vec2( 0.5, 0.2 ) ), sg( c, vec2( 0.5, 0.2 ), vec2( 0.0, -0.02 ) ) ) ), min( min( sg( c, vec2( 0.0, -0.02 ), vec2( -0.2, 0.48 ) ), sg( c, vec2( -0.2, 0.48 ), vec2( 0.14, -0.02 ) ) ), sg( c, vec2( -0.5, 0.12 ), vec2( -0.64, 0.04 ) ) ) ) * 0.13; k = min( k, kr + ( 1.0 - vorn ) );
        f = mix( f, vec4( 0.13, 0.02, 0.03, 1.0 ), 0.75 * uZiel * ( 1.0 - smoothstep( 0.0075, 0.0075 + a, k ) ) ); f = mix( f, vec4( 0.8, 0.045, 0.03, 1.0 ), uZiel * ( 1.0 - smoothstep( 0.0042, 0.0042 + a, k ) ) );
      }
      if ( f.a < 0.01 ) discard; gl_FragColor = f;
    }`,
});

export class Orifalz {
  constructor(fetzen, zeit) { this.fetzen = fetzen; this.zeit = zeit; this.m = new Map(); this.flach = new Map(); this.ende = []; this.zuletzt = new WeakMap(); }
  blitz(g) { const f = this.m.get(g); if (f) f.glanz = 1; }
  raeume() { for (const g of [...this.m.keys()]) this._weg(g); for (const g of [...this.flach.keys()]) this._entflache(g); for (const q of this.ende) this._fertig(q); this.ende.length = 0; }
  _um(g, o) {
    const f = { o, stoff: falzStoff(), netze: [], glanz: 0 }, L = []; o.traverse((x) => { const m = x.userData.mat || x.material; if (x.isMesh && !x.isInstancedMesh && x.visible && x.geometry.attributes.normal && !(m && (m.transparent || m.isMeshBasicMaterial))) L.push(x); });   // userData.mat: beim Treffer blitzt die Figur kurz in einem anderen Stoff
    for (const x of L) { let m; if (x.isSkinnedMesh) { m = new THREE.SkinnedMesh(x.geometry, f.stoff); m.bind(x.skeleton, x.bindMatrix); m.boundingSphere = x.boundingSphere; } else m = new THREE.Mesh(x.geometry, f.stoff); m.renderOrder = 4; m.userData.fest = true; m.raycast = () => {}; x.add(m); f.netze.push(m); }
    this.m.set(g, f); return f;
  }
  _weg(g) { const f = this.m.get(g); if (!f) return; this._ab(f); this.m.delete(g); }
  _ab(f) { for (const m of f.netze) m.removeFromParent(); f.stoff.dispose(); }
  _entflache(g) { const q = this.flach.get(g); if (!q) return; q.o.scale.copy(q.s); q.o.rotation.z = q.z; this.flach.delete(g); }
  // drei Falze: der Länge nach, der Höhe nach, dann zusammengedrückt. fl 0..1; liefert, wie weit er sich hebt
  _drueck(q, fl) { const u = weich(fl * 2.6), v = weich((fl - 0.38) * 2.8), w = weich((fl - 0.74) * 3.8); q.o.scale.set(q.s.x * (1 - 0.95 * u) * (1 - 0.5 * w), q.s.y * (1 - 0.6 * v) * (1 - 0.6 * w), q.s.z * (1 + 0.15 * u) * (1 - 0.7 * w)); q.o.rotation.z = q.z + 0.6 * v; return 0.34 * v + 0.2 * w; }
  _setze(g, f, stand, weiss) { const U = f.stoff.uniforms; U.uStand.value = stand; U.uVoll.value = stand >= 3 ? 1 : 0; U.uWeiss.value = Math.max(weiss, f.glanz * 0.35); U.uOrt.value.set(g.k.x, g.k.y, g.k.z); U.uH.value = g.a.h; U.uDreh.value = g.gier; }
  // Ori hat g eben besiegt: die Figur gehört jetzt uns und faltet sich zusammen. false: nicht seiner, oder zu groß
  besiegt(g, o) {
    if (g.boss || g.a.h > 4 || !(this.zeit() - (this.zuletzt.get(g) ?? -9) < 0.6)) return false; let f = this.m.get(g); if (f && f.o !== o) { this._weg(g); f = null; } f = f || this._um(g, o); this.m.delete(g); this._entflache(g); g.gefaltet = true;
    this.ende.push({ g, f, o, t: 0, y: o.position.y, s: o.scale.clone(), z: o.rotation.z, r: o.rotation.clone() }); if (this.ende.length > 10) this._fertig(this.ende.shift()); return true;
  }
  _fertig(q) { this._ab(q.f); q.o.scale.copy(q.s); q.o.rotation.copy(q.r); q.o.position.y = q.y; q.o.removeFromParent(); figurFrei(q.o); }
  schritt(dt, z, ziele = []) {
    const da = new Set(ziele.filter((g) => g.leben > 0)); for (const g of [...z.falten.m.keys(), ...z.imFalten.keys()]) if (g.leben > 0) da.add(g);
    for (const g of da) {
      const b = z.bilder.get(g.nr); if (!b) continue; let f = this.m.get(g); if (f && f.o !== b.o) { this._weg(g); f = null; } f = f || this._um(g, b.o); f.glanz = Math.max(0, f.glanz - dt * 2); const Z = f.stoff.uniforms.uZiel; Z.value += ((ziele.includes(g) ? 1 : 0) - Z.value) * (1 - Math.exp(-14 * dt)); const fl = z.imFalten.has(g) ? klemm(z.imFalten.get(g) / ORI.falten.dauer) : -1;
      this._setze(g, f, fl >= 0 ? 3 : z.falten.stand(g), fl >= 0 ? weich(fl * 4) : 0); if (fl >= 0) { let q = this.flach.get(g); if (!q) this.flach.set(g, q = { o: b.o, s: b.o.scale.clone(), z: b.o.rotation.z }); b.o.position.y += g.a.h * this._drueck(q, fl); } else if (this.flach.has(g)) this._entflache(g);
    }
    for (let i = this.ende.length - 1; i >= 0; i--) {
      const q = this.ende[i]; q.t += dt; const u = q.t / ENDE; if (u >= 1) { this.ende.splice(i, 1); this.fetzen(_p.copy(q.o.position), 9, 3.5); this._fertig(q); continue; } this._setze(q.g, q.f, 3, weich(u * 5)); q.o.position.y = q.y + q.g.a.h * this._drueck(q, u);
    }
    for (const g of [...this.m.keys()]) if (!da.has(g)) this._weg(g); for (const g of [...this.flach.keys()]) if (!da.has(g)) this._entflache(g);
  }
}
