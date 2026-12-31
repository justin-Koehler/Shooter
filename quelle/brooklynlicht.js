// Air of the golden hour: sun shafts that fall between the sleepers of the elevated railway, with dust drifting in them.
// One mesh, one draw call; every shaft is a ribbon that turns its flat side to the camera.
import * as THREE from 'three';
import { anLinie } from './brooklynplan.js';
import { lcg } from './brooklynform.js';
import { Wanderschatten } from './wanderschatten.js';
import { SONNENRICHTUNG, WOLKENSCHATTEN } from './comic.js';
import { v3 } from './farben.js';

export function sonnenbaender() {
  const r = lcg(77), p = [], a = [], ix = [];
  for (let z = 50; z > -16; z -= 1.5 + r() * 2.6) {
    const o = anLinie(z), q = (r() - 0.5) * 6.4, x = o.x + o.nx * q, zz = o.z + o.nz * q, w = 0.22 + r() * r() * 0.85, i = p.length / 3, k = r();
    for (const [e, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { p.push(x, 6.6, zz); a.push(e, s, w, k); }
    ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  }
  // and between the girders of the line over Water Street, narrower (Justin, 31.12., section 7)
  for (let x = -170; x < -20; x += 2.5 + r() * 3.5) { const zz = -40 + (r() - 0.5) * 6, w = 0.18 + r() * r() * 0.6, i = p.length / 3, k = r(); for (const [e, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { p.push(x, 6.6, zz); a.push(e, s, w, k); } ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aBand', new THREE.Float32BufferAttribute(a, 4)); g.setIndex(ix);
  const u = { uSonne: { value: new THREE.Vector3(0, 1, 0) }, uFarbe: { value: new THREE.Color() }, uZeit: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `attribute vec4 aBand; uniform vec3 uSonne; varying vec3 vB; varying vec3 vW; varying float vNah;
      void main() { float l = 6.5 / max( uSonne.y, 0.2 ); vec3 p = position - uSonne * l * aBand.x, blick = normalize( cameraPosition - p ), q = cross( uSonne, blick ); float quer = length( q );
        p += q / max( quer, 0.05 ) * aBand.y * aBand.z * ( 1.0 + 0.5 * aBand.x ); vB = vec3( aBand.x, aBand.y, aBand.w ); vW = p; vNah = smoothstep( 0.12, 0.5, quer ) * smoothstep( 1.5, 5.0, distance( cameraPosition, p ) );
        gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`,
    fragmentShader: `uniform vec3 uFarbe; uniform float uZeit; varying vec3 vB; varying vec3 vW; varying float vNah;
      float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
      void main() { float rand = 1.0 - vB.y * vB.y, lang = smoothstep( 0.0, 0.1, vB.x ) * smoothstep( 1.0, 0.35, vB.x );
        vec2 q = vec2( vB.y * 7.0 + vB.z * 30.0 + sin( uZeit * 0.2 + vB.x * 9.0 ), vB.x * 60.0 + uZeit * 0.35 ), i = floor( q ), f = fract( q ) - 0.5 - 0.5 * ( vec2( hz( i ), hz( i + 9.0 ) ) - 0.5 );
        float korn = smoothstep( 0.16, 0.05, length( f * vec2( 1.0, 0.8 ) ) ) * step( 0.86, hz( i + 4.0 ) );
        gl_FragColor = vec4( uFarbe * ( rand * rand * ( 0.75 + 0.25 * sin( uZeit * 0.5 + vB.z * 20.0 ) ) + korn * rand * 2.2 ) * lang * vNah * ( 0.5 + 0.5 * vB.z ), 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const me = new THREE.Mesh(g, m); me.name = 'b_sonnenbaender'; me.frustumCulled = false; me.renderOrder = 4;
  // the sun of the scene sets direction and strength; no shafts by night
  me.onBeforeRender = (re, sc) => { const s = sc.getObjectByProperty('isDirectionalLight', true); if (!s) return; u.uSonne.value.copy(s.position).sub(s.target.position).normalize(); u.uFarbe.value.copy(s.color).multiplyScalar(Math.max(0, s.intensity - 1.5) * 0.045); };
  me.userData.schritt = (t) => { u.uZeit.value = t; };
  return me;
}

// The sun stands still, so the city's shadows are drawn once and kept: one map over the whole section instead of a new
// one around the player in every picture. Only what stands in the city counts; everything that moves gets a soft spot
// (Bodenschatten). fest.neu() draws the map again, for example after something big has been destroyed.
const MITTE = new THREE.Vector3(12, 0, 10), WEITE = 88, SUED = 126;   // SUED: the map reaches further along the river, down to the Transit Depot
export function festerSchatten(welt, ferne) {
  const gross = ferne && ferne.stadt; let sued = SUED;   // the big city: the map follows in steps, whenever the player nears its edge
  let karte = null, faellig = true; const klein = new THREE.WebGLRenderTarget(1, 1), dir = new THREE.Vector3();
  const wander = new Wanderschatten(welt); let uhr = performance.now();
  return {
    mitte: MITTE, neu() { faellig = true; },
    schritt(himmel, r, scene, kamera, stufe) {
      const jetzt = performance.now(), dt = Math.min(0.1, (jetzt - uhr) / 1000); uhr = jetzt; WOLKENSCHATTEN.x += dt * 1.7; WOLKENSCHATTEN.z += dt * 0.6; WOLKENSCHATTEN.w = himmel.dir.y > 0.05 ? 0.42 : 0;
      SONNENRICHTUNG.x = himmel.dir.x; SONNENRICHTUNG.y = himmel.dir.y; SONNENRICHTUNG.z = himmel.dir.z;
      const neu = this.stadt(himmel, r, scene, kamera, stufe); wander.schritt(himmel, r, scene, kamera, stufe); return neu;
    },
    stadt(himmel, r, scene, kamera, stufe) {
      if (gross) { const p = kamera.position, imKern = p.x > -60 && p.z > -65 && p.z < 90; const x = imKern ? 12 : Math.round(p.x / 45) * 45, z = imKern ? 10 : Math.round(p.z / 45) * 45; if ((x !== MITTE.x || z !== MITTE.z) && Math.hypot(p.x - MITTE.x, p.z - MITTE.z) > 38) { MITTE.set(x, 0, z); sued = imKern ? SUED : WEITE; faellig = true; } }
      const s = himmel.sonne, sh = s.shadow, groesse = stufe === 'hoch' ? 4096 : 2048;
      if (!faellig && karte && karte === sh.map && s.castShadow && sh.mapSize.x === groesse && dir.dot(himmel.dir) > 0.99999) return false;
      if (sh.map && sh.mapSize.x !== groesse) { sh.map.dispose(); sh.map = null; }
      s.castShadow = true; sh.mapSize.set(groesse, groesse); himmel.weite = WEITE; himmel.texel = 2 * WEITE / groesse;
      const c = sh.camera; c.left = -sued; c.bottom = -WEITE; c.right = c.top = WEITE; c.near = 500; c.far = 900; c.updateProjectionMatrix();
      sh.radius = groesse === 4096 ? 2.2 : 1.4; sh.bias = -0.0008; himmel.schritt(0, kamera, MITTE); dir.copy(himmel.dir);
      s.updateMatrixWorld(true); s.target.updateMatrixWorld(true);   // the scene no longer does this on its own (bild.js); without it the map lands where the sun stood before
      if (ferne) ferne.voll(stufe === 'hoch' ? 0.04 : stufe === 'mittel' ? 0.07 : 0.12, MITTE);   // thinner than about a shadow texel: not worth a triangle
      const aus = scene.children.filter((o) => o.visible && o !== welt && !o.isLight && !o.userData.stehtFest); welt.traverse((o) => { if (o.userData.wandert && o.visible) aus.push(o); }); for (const o of aus) o.visible = false;
      const auto = r.shadowMap.autoUpdate, ziel = r.getRenderTarget(); r.shadowMap.needsUpdate = true; sh.autoUpdate = true;
      r.setRenderTarget(klein); r.render(scene, kamera); r.setRenderTarget(ziel); r.shadowMap.autoUpdate = auto;
      for (const o of aus) o.visible = true;
      sh.autoUpdate = false; sh.needsUpdate = false; karte = sh.map; faellig = false; return true;
    },
  };
}

// soft violet spots under everything that moves: one draw call
export class Bodenschatten {
  constructor(scene, n = 160) {
    const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      vertexShader: 'varying vec2 vQ; varying float vA; void main() { vQ = position.xz; vA = instanceMatrix[ 1 ].y; vec4 p = instanceMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * modelViewMatrix * p; }',
      fragmentShader: `varying vec2 vQ; varying float vA; void main() { float d = length( vQ ); gl_FragColor = vec4( ${v3([0.012, 0.022, 0.04], [0.02, 0.014, 0.075])}, vA * 0.62 * smoothstep( 1.0, 0.25, d ) ); }` });
    this.im = new THREE.InstancedMesh(g, m, n); this.im.name = 'bodenschatten'; this.im.count = 0; this.im.frustumCulled = false; this.im.renderOrder = 1; this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.n = n; this.i = 0; scene.add(this.im);
  }
  anfang() { this.i = 0; }
  // x, floor height, z, radius, height above the floor (the spot grows and fades)
  setze(x, y, z, r, h = 0) { if (this.i >= this.n) return; const k = Math.max(0, 1 - h / 6), s = r * (1.25 + h * 0.1), e = this.im.instanceMatrix.array, o = this.i++ * 16; if (!k) { this.i--; return; } e.fill(0, o, o + 16); e[o] = s; e[o + 5] = k; e[o + 10] = s; e[o + 12] = x; e[o + 13] = y + 0.03; e[o + 14] = z; e[o + 15] = 1; }
  ende() { this.im.count = this.i; this.im.instanceMatrix.needsUpdate = true; }
}
