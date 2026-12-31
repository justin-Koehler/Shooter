// The earned looks: a painted layer over the materials of weapon, hands and hero. The models stay as they are.
// lack = weapon finish (HERO), narben = field uniforms (GODSLAYER), gold = Golden Dimension (GODSLAYER), kollaps = Reality Collapse (FRACTURE 10)
import * as THREE from 'three';
import { normaleAn } from './kollision.js';
import { WAPPEN } from './menue.js';
import { HELDEN } from './helden.js';

export const LOOKS = { lack: { nr: 1, stufe: 'hero' }, narben: { nr: 2, stufe: 'legend' }, gold: { nr: 3, stufe: 'godslayer' }, kollaps: { nr: 4, stufe: 'fracture10' } };
const KOPF = `uniform float uLook, uLookT; varying vec3 vLook;
float lkH(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float lkN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(lkH(i), lkH(i + vec3(1,0,0)), f.x), mix(lkH(i + vec3(0,1,0)), lkH(i + vec3(1,1,0)), f.x), f.y), mix(mix(lkH(i + vec3(0,0,1)), lkH(i + vec3(1,0,1)), f.x), mix(lkH(i + vec3(0,1,1)), lkH(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const FARBE = `
if (uLook > .5) {
  vec3 p = vLook; float hell = dot(diffuseColor.rgb, vec3(.3, .59, .11));
  if (uLook < 1.5) {                                   // City's Finest: fire engine red, cream band, gold edge
    float b = fract((p.x + p.y * .55 + p.z * .3) * 3.2), stoff = smoothstep(.02, .2, hell);
    vec3 rot = mix(vec3(.17, .012, .02), vec3(.78, .06, .035), sqrt(hell));
    vec3 f = b < .1 ? vec3(.95, .55, .1) : b < .26 ? vec3(.92, .84, .68) : rot;
    diffuseColor.rgb = mix(diffuseColor.rgb, f, .25 + .65 * stoff); roughnessFactor = min(roughnessFactor, .34);
  } else if (uLook < 2.5) {                            // Battle-worn: soot, scorched edges, scratches down to the bare layer
    float r = lkN(p * 7.) * .6 + lkN(p * 23.) * .4, s = lkN(vec3(p.x * 9. + p.y * 44., p.y * 7. - p.x * 26., p.z * 12.));
    float russ = smoothstep(.5, .6, r), glut = smoothstep(.45, .49, r) * (1. - smoothstep(.49, .54, r));
    diffuseColor.rgb = mix(diffuseColor.rgb * .86, vec3(.03, .022, .035), russ * .93);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .15, .06), glut * .5);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .66, .6), smoothstep(.79, .83, s) * .7 * (1. - russ));
    roughnessFactor = mix(roughnessFactor, .95, russ);
  } else if (uLook < 3.5) {                            // Golden Dimension: gold in the values of the original, violet seams
    float n = lkN(p * 6.), ader = 1. - smoothstep(0., .035, abs(n - .5));
    vec3 g = mix(vec3(.2, .05, .03), vec3(1., .47, .015), smoothstep(0., .16, hell)); g = mix(g, vec3(1., .74, .16), smoothstep(.22, .8, hell));
    diffuseColor.rgb = mix(g, vec3(.12, .02, .3), ader); roughnessFactor = .28; metalnessFactor = .1; totalEmissiveRadiance += g * .13 * (1. - ader);
    totalEmissiveRadiance += ader * vec3(.5, .16, 1.3) * (.6 + .4 * sin(uLookT * 2. + n * 20.));
  } else {                                             // Reality Collapse: plates drift apart, the other dimension shines through
    vec3 q = p * 5. + vec3(0., uLookT * .25, 0.); float n = lkN(q + 2. * lkN(q * 1.7 - uLookT * .2)), riss = smoothstep(.5, .56, n), kante = riss * (1. - smoothstep(.56, .62, n));
    float stern = step(.985, lkH(floor(p * 90.)));
    diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.55, .4, .8), vec3(.015, .005, .05), riss);
    totalEmissiveRadiance += kante * mix(vec3(1.5, .5, .1), vec3(.7, .2, 1.8), .5 + .5 * sin(uLookT + p.y * 6.)) + riss * stern * vec3(.9, .8, 1.4);
  }
}
`;
const ANKER = '#include <lights_physical_fragment>';   // colour, roughness and glow are final here

export class Lohnbild {
  constructor() { this.t = { value: 0 }; this.uAlles = { value: 0 }; this.uFigur = { value: 0 }; this.klone = new Map(); this.look = null; }
  setze(look) { const L = LOOKS[look]; this.look = L ? look : null; this.uAlles.value = L ? L.nr : 0; this.uFigur.value = L && look !== 'lack' ? L.nr : 0; }
  _male(m, u) {
    const alt = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : '', t = this.t;
    m.onBeforeCompile = function (s, r) {
      alt.call(m, s, r); if (s.fragmentShader.includes('uLookT') || !s.fragmentShader.includes(ANKER) || !s.vertexShader.includes('#include <begin_vertex>')) return;
      s.uniforms.uLook = u; s.uniforms.uLookT = t;
      s.vertexShader = 'varying vec3 vLook;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLook = position;');
      s.fragmentShader = KOPF + s.fragmentShader.replace(ANKER, FARBE + ANKER);
    };
    m.customProgramCacheKey = () => key + '|look'; m.userData.look = true; m.needsUpdate = true; return m;
  }
  // geteilt: materials the rest of the city uses too – those are copied, never painted in place
  nimm(o, geteilt, figur = false) {
    o.traverse((q) => {
      const m = q.material; if (!q.isMesh || !m || Array.isArray(m) || !m.isMeshStandardMaterial || m.transparent || m.userData.look || /haut|haar|auge|gesicht|zahn|bart|kopf/.test((q.userData.art || '') + q.name)) return;   // faces stay faces
      const f = figur ? !this._waffe(q, o) : !!q.userData.hand, u = f ? this.uFigur : this.uAlles;
      if (!geteilt || !geteilt(m)) { this._male(m, u); return; }
      let K = this.klone.get(m); if (!K) this.klone.set(m, K = {});
      if (!K[f]) { const k = m.clone(); k.onBeforeCompile = m.onBeforeCompile; k.customProgramCacheKey = m.customProgramCacheKey; K[f] = this._male(k, u); }
      q.material = K[f];
    });
  }
  _waffe(q, o) { for (; q && q !== o; q = q.parent) if (/^(waffe|axt|gewehr)/.test(q.name)) return true; return false; }
  // true about once a second while a look is worn: hands and weapons loaded late get painted too
  schritt(dt) { const t = this.t.value; this.t.value += dt; return !!this.look && Math.floor(t) !== Math.floor(this.t.value); }
}

// STORY: the hero's emblem as a spray on walls and ground
export class Sprays {
  constructor(scene, raum, n = 8) { Object.assign(this, { scene, raum, n, bilder: {}, L: [], i: 0, geo: new THREE.PlaneGeometry(1.3, 1.3) }); }
  _bild(id) {
    if (this.bilder[id]) return this.bilder[id];
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const b = new Image(); b.onload = () => {
      x.drawImage(b, 34, 34, 188, 188);
      x.globalCompositeOperation = 'destination-over'; x.filter = 'blur(7px)'; x.globalAlpha = 0.85; x.fillStyle = '#fff3dc'; x.beginPath(); x.arc(128, 128, 96, 0, 7); x.fill(); x.filter = 'none';
      x.globalAlpha = 0.7; for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 98 + (i * 37 % 26); x.beginPath(); x.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 0.6 + i % 3 * 0.7, 0, 7); x.fill(); }
      x.globalAlpha = 0.8; for (const [px, l] of [[84, 30], [138, 44], [170, 22]]) x.fillRect(px, 205, 4, l);
      x.globalCompositeOperation = 'source-over'; t.needsUpdate = true;
    };
    b.src = 'data:image/svg+xml;utf8,' + encodeURIComponent((WAPPEN[id] || HELDEN[id]?.wappen || (id === 'ballast' ? WAPPEN.haken : WAPPEN.funke)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" '));
    return (this.bilder[id] = t);
  }
  // o origin, d direction. true if something was in reach
  spruehe(id, o, d, gier = 0) {
    const w = this.raum.strahl(o.x, o.y, o.z, d.x, d.y, d.z, 5), boden = d.y < -0.05 ? -o.y / d.y : Infinity; if (!w && boden > 5) return false;
    const t = w ? Math.min(w.t, boden) : boden, p = { x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t }, n = w && w.t <= boden ? normaleAn(w.kasten, p) : { x: 0, y: 1, z: 0 };
    let q = this.L[this.i]; if (!q) { q = this.L[this.i] = new THREE.Mesh(this.geo, new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); q.renderOrder = 4; q.receiveShadow = true; this.scene.add(q); }
    this.i = (this.i + 1) % this.n; q.material.map = this._bild(id); q.material.needsUpdate = true;
    q.position.set(p.x + n.x * 0.02, p.y + n.y * 0.02, p.z + n.z * 0.02);
    if (Math.abs(n.y) > 0.7) q.rotation.set(-Math.PI / 2 * Math.sign(n.y), 0, gier, 'YXZ'); else q.rotation.set(0, Math.atan2(n.x, n.z), 0, 'YXZ');
    return true;
  }
}
