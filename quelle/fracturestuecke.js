// The rift that hangs in the sky over the elevated railway: a jagged tear, violet depth with stars, golden broken rim.
import * as THREE from 'three';
import { lcg } from './brooklynform.js';

const { sin, cos, PI } = Math;

// --- the rift: a jagged tear in the air, violet depth with stars, golden broken rim
const TIEFE = `varying vec2 v; uniform float t; uniform float a; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float r=length(v),w=atan(v.y,v.x);float s=n(vec2(w*2.+r*5.-t*.9,r*6.-t*1.6))*.6+n(vec2(w*5.-t*.5,r*13.-t*2.4))*.4;
 vec3 c=mix(vec3(.10,.03,.26),vec3(.55,.18,1.),smoothstep(.3,.75,s));c=mix(c,vec3(1.,.55,.95),smoothstep(.72,.9,s)*.8);c+=vec3(1.,.85,.5)*smoothstep(.75,1.,r)*.55;
 vec2 q=v*18.;float st=step(.965,h(floor(q)))*smoothstep(.45,.1,length(fract(q)-.5));c+=st*(.6+.4*sin(t*5.+h(floor(q))*40.));gl_FragColor=vec4(c,a);}`;
export const tiefe = (a = 1) => new THREE.ShaderMaterial({ transparent: a < 1, depthWrite: a >= 1, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: a } }, vertexShader: 'varying vec2 v; void main(){v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: TIEFE });
const gold = new THREE.MeshBasicMaterial({ color: 0xffcf5a, toneMapped: false, side: THREE.DoubleSide });
export class Riss {   // unit size: radius 1; scale it. schritt(t) keeps it alive
  constructor(saat = 1, a = 1) {
    const r = lcg(saat * 7919), n = 22, P = Array.from({ length: n }, (_, i) => { const w = i / n * 2 * PI, q = (i % 2 ? 0.78 : 1) * (0.86 + r() * 0.2); return [cos(w) * q, sin(w) * q]; }), o = this.o = new THREE.Group(); this.m = tiefe(a);
    o.add(new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(P.map((p) => new THREE.Vector2(...p)))), this.m)); const V = []; P.forEach((p, i) => { const q = P[(i + 1) % n], k = 1.05 + (i % 3) * 0.03; V.push(p[0], p[1], 0.01, q[0], q[1], 0.01, q[0] * k, q[1] * k, 0.01, p[0], p[1], 0.01, q[0] * k, q[1] * k, 0.01, p[0] * k, p[1] * k, 0.01); if (i % 2 === 0) { const l = 1.2 + r() * 0.4, d = 0.02, w = i / n * 2 * PI; V.push(p[0], p[1], 0.01, cos(w + d) * 1.06, sin(w + d) * 1.06, 0.01, cos(w + 0.08) * l, sin(w + 0.08) * l, 0.01); } });
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); o.add(new THREE.Mesh(G, gold));
    this.s = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.05, 0), gold, 26); this.w = Array.from({ length: 26 }, () => [r() * 2 * PI, 1.08 + r() * 0.45, r() * 6, 0.5 + r() * 1.2]); this.s.frustumCulled = false; o.add(this.s); this.schritt(0);
  }
  schritt(t) { this.m.uniforms.t.value = t; this.w.forEach(([w, q, p, g], i) => { const a = w + t * 0.12; _m.compose(_p.set(cos(a) * q, sin(a) * q, sin(t + p) * 0.12), _q.setFromEuler(_e.set(t * 0.6 + p, p, t * 0.4)), _s.setScalar(g)); this.s.setMatrixAt(i, _m); }); this.s.instanceMatrix.needsUpdate = true; }
}
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
