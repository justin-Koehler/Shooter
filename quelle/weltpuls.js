// The Reality Pulse (Justin, 30 Dec, 21:37, section 9): at uneven times a wave leaves the core in Ground Zero and runs through the streets.
// Where it has just passed, the city shows its other version for about two seconds: cold night colours, shifted outlines, people who are
// not there. Near the core it comes often and strong, far away seldom and faint. The picture is made in bild.js (uPuls), this file keeps time.
import * as THREE from 'three';
import { NULLPUNKT } from './viertelton.js';
import { figur } from './echo.js';
import { Form, lcg } from './brooklynform.js';

export const TEMPO = 95, SPUR = 190, WEIT = 900;   // metres per second, metres behind the front that still belong to the other side, end of the wave
export const naehe = (x, z) => Math.min(1, Math.max(0, 1 - (Math.hypot(x - NULLPUNKT[0], z - NULLPUNKT[1]) - 60) / 520));
export const pause = (n, zufall = 0.5) => (300 - 240 * n) * (0.7 + 0.6 * zufall);   // seconds until the next one
// how much of the other side shows at distance d while the front is at r
export const spur = (r, d) => { const b = r - d; return b < 0 || b > SPUR ? 0 : Math.min(1, b / 9) * Math.min(1, (SPUR - b) / 70); };

export class Weltpuls {
  constructor(zufall = Math.random) { this.z = zufall; this.r = -1; this.warte = 45; this.stark = 0; this.hier = 0; this.da = false; }
  los(n = 1) { this.r = 0; this.stark = 0.45 + 0.55 * n; this.da = false; }
  // returns true in the frame in which the front reaches the player
  schritt(dt, x, z, frei) {
    const n = naehe(x, z), d = Math.hypot(x - NULLPUNKT[0], z - NULLPUNKT[1]);
    if (this.r < 0) { this.hier = 0; if (!frei) return false; this.warte = Math.min(this.warte, pause(n, 1)) - dt; if (this.warte <= 0) { this.los(n); this.r = Math.max(0, d - 260); } return false; }   // far away it would be long on its way: start within sight
    this.r += dt * TEMPO; this.hier = this.stark * spur(this.r, d); const trifft = !this.da && this.r >= d; if (trifft) this.da = true;
    if (this.r > d + SPUR + 30 || !frei) { this.r = -1; this.hier = 0; this.warte = pause(n, this.z()); } return trifft;
  }
}
// people of the other side: transparent, for the two seconds only
export class Schemen {
  constructor(scene) {
    const f = new Form(); figur(f); const g = new THREE.InstancedBufferGeometry().copy(f.geometrie()), n = this.n = 14; this.o = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aOrt', this.o); g.instanceCount = n; this.u = { uAn: { value: 0 }, uZeit: { value: 0 } };
    this.netz = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec4 aOrt; uniform float uZeit; varying vec3 vN, vV; varying float vY; void main() { float w = aOrt.w, c = cos( w ), s = sin( w ); mat3 r = mat3( c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c ); vec3 p = position; p.x += 0.04 * p.y * sin( uZeit * 1.6 + w * 9.0 ); p = r * p + aOrt.xyz + r * vec3( 0.0, 0.0, 0.5 * uZeit ); vY = position.y; vN = r * normal; vV = p - cameraPosition; gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }',
      fragmentShader: 'uniform float uAn, uZeit; varying vec3 vN, vV; varying float vY; void main() { float k = 1.0 - abs( dot( normalize( vN ), normalize( vV ) ) ), z = step( 0.35, fract( vY * 14.0 - uZeit * 1.5 ) ); vec3 c = mix( vec3( 0.5, 0.26, 0.08 ), vec3( 2.2, 1.3, 0.5 ), smoothstep( 0.4, 0.7, k ) ) * ( 0.65 + 0.35 * z ); gl_FragColor = vec4( c, uAn * ( 0.25 + 0.75 * k ) * smoothstep( 0.0, 0.5, vY ) );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.netz.frustumCulled = false; this.netz.visible = false; this.netz.name = 'schemen'; scene.add(this.netz); this.r = lcg(3);
  }
  stelle(k, boden) { const r = this.r; this.mitte = { x: k.x, z: k.z }; for (let i = 0; i < this.n; i++) { const a = i / this.n * 6.283 + r() * 0.4, d = 4 + r() * 13, x = k.x + Math.cos(a) * d, z = k.z + Math.sin(a) * d; this.o.setXYZW(i, x, boden(x, z), z, r() * 6.283); } this.o.needsUpdate = true; this.u.uZeit.value = 0; }
  schritt(dt, an) { this.netz.visible = an > 0.02; this.u.uAn.value = an; this.u.uZeit.value += dt; }
}
