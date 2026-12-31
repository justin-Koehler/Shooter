// Chalks Farbe auf Boden und Wänden (Justin, 30. Dezember, 22:38: „coolere farbe auf den boden“): nasse Graffiti-Pfützen mit Spritzern, Tuscherand, Glanz und Farbschlieren.
// Zwei Lagen: unten die Tusche aller Kleckse, darüber die Farbe. So fließen Nachbarn zu einer Fläche mit einem einzigen Rand zusammen. Entscheidet nichts.
import * as THREE from 'three';
import { RAUSCH, u } from './chalkkunst.js';

const W = 256, TAU = Math.PI * 2; let BILD = null, saat = 11;
const z = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
// Vier Formen: 0 bis 2 für den Boden (Spritzer ringsum), 3 für Wände (läuft herunter). Rot: Abstand zum Rand, Grün: Glanzlicht
function form(x, wand) {
  const L = [], P = new Path2D(), n = 40, zack = Array.from({ length: wand ? 7 : 9 }, () => [z() * TAU, 0.12 + 0.2 * z(), 0.1 + 0.09 * z()]), my = wand ? 100 : 128;
  for (let i = 0; i < n; i++) { const a = i / n * TAU; let r = 0.52 + 0.05 * Math.sin(a * 3 + saat % 7) + 0.03 * Math.sin(a * 7); for (const [b, h, w] of zack) { const d = Math.atan2(Math.sin(a - b), Math.cos(a - b)); r += h * Math.exp(-(d * d) / (w * w)); } r *= wand ? 0.72 : 0.92; L.push([128 + Math.cos(a) * r * 118, my + Math.sin(a) * r * 118]); }
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; P.moveTo(...m(L[n - 1], L[0])); for (let i = 0; i < n; i++) P.quadraticCurveTo(...L[i], ...m(L[i], L[(i + 1) % n])); P.closePath();
  const rund = (a, b, r) => { P.moveTo(a + r, b); P.arc(a, b, r, 0, TAU); };
  if (wand) for (let i = 0; i < 4; i++) { const a = 80 + i * 32 + 8 * z(), l = 60 + 60 * z(), d = 5 + 4 * z(); P.rect(a - d, my + 10, d * 2, l); rund(a, my + 10 + l, d * 1.45); }
  for (const [b, h] of zack) { const r = 0.72 + h + 0.1 * z(); if (r * 0.92 * 118 < 112) rund(128 + Math.cos(b) * r * 112, my + Math.sin(b) * r * (wand ? 80 : 112), 3 + 5 * z()); }
  for (let i = 8; i >= 0; i--) { x.strokeStyle = x.fillStyle = `rgb(${Math.round(128 - i * 14)},0,0)`; x.lineJoin = 'round'; x.lineWidth = i * 3.2 + 0.5; x.stroke(P); }
  x.fillStyle = 'rgb(255,0,0)'; x.fill(P);
  x.save(); x.clip(P); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgb(0,255,0)'; x.lineCap = 'round'; for (const [a, b, r, w] of [[2.2, 1.0, 44, 9], [2.35, 0.25, 26, 6], [-0.6, 0.35, 50, 5]]) { x.lineWidth = w; x.beginPath(); x.arc(128, my, r, a + Math.PI * 0.5, a + Math.PI * 0.5 + b); x.stroke(); } x.restore();
}
function bild() {
  if (BILD) return BILD; const c = document.createElement('canvas'); c.width = c.height = W * 2; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W * 2, W * 2);
  for (let i = 0; i < 4; i++) { x.save(); x.beginPath(); x.rect((i % 2) * W, (i >> 1) * W, W, W); x.clip(); x.translate((i % 2) * W, (i >> 1) * W); form(x, i === 3); x.restore(); }
  BILD = new THREE.CanvasTexture(c); BILD.flipY = false; BILD.anisotropy = 4; return BILD;
}
function stoff(tusche, zeit) {
  const m = new THREE.MeshStandardMaterial({ transparent: true, roughness: tusche ? 1 : 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: tusche ? -4 : -5, polygonOffsetUnits: tusche ? -4 : -6 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uFarbe: u(bild()), uZeit: zeit });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aArt; varying vec2 vF,vO; varying float vAlt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=(vec2(uv.x,1.-uv.y)+vec2(mod(aArt.x,2.),floor(aArt.x/2.)))*.5; vAlt=aArt.y; vec4 oo=instanceMatrix*vec4(position,1.); vO=abs(instanceMatrix[2].y)>.5*length(instanceMatrix[2].xyz)?oo.xz:vec2(oo.x+oo.z,oo.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RAUSCH + 'uniform sampler2D uFarbe; uniform float uZeit; varying vec2 vF,vO; varying float vAlt;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec2 ft=texture2D(uFarbe,vF).rg; float fk=fwidth(ft.r)+.004;\n' + (tusche
        ? 'float fd=smoothstep(.2-fk,.2+fk,ft.r)*mix(.5,.22,vAlt); if(fd<.02) discard; diffuseColor=vec4(.035,.02,.08,fd);'
        : `float fd=smoothstep(.5-fk,.5+fk,ft.r); fd*=mix(.68,.5,vAlt); if(fd<.02) discard; float nass=1.-vAlt; vec2 fw=vO+.35*vec2(cN(vO*1.7+uZeit*.12),cN(vO*1.7+9.-uZeit*.1)); float st=cN(fw*2.6),sl=smoothstep(.56,.6,st); vec3 fc=diffuseColor.rgb; fc=mix(vec3(dot(fc,vec3(.33))),fc,.8);
        fc=mix(fc,fc.gbr,sl*.55*nass); fc=mix(fc*.62,fc,smoothstep(.36,.42,st)); fc=mix(fc,min(fc*1.3+.08,vec3(1.)),smoothstep(.8,.86,cN(fw*6.+3.))*nass);
        float pk=length(fract(mat2(.8,.6,-.6,.8)*vO*9.)-.5); fc=mix(fc,fc*.7,step(pk,.2)*(1.-smoothstep(.44,.52,st))*.8); float gl=smoothstep(.35,.65,ft.g)*nass; fc=mix(fc,vec3(1.,.98,.92),gl*.3); diffuseColor=vec4(fc,fd);`))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (tusche ? '' : 'totalEmissiveRadiance+=diffuseColor.rgb*(.06*(1.-vAlt)+.02);'));
  };
  m.customProgramCacheKey = () => 'chalkfarbe' + (tusche ? 1 : 0); return m;
}
// Zwei InstancedMesh mit denselben Matrizen. farbe: die obere Lage, mit setMatrixAt/setColorAt wie gewohnt
export function farbLagen(zahl, zeit) {
  const g = new THREE.PlaneGeometry(1, 1), art = new THREE.InstancedBufferAttribute(new Float32Array(zahl * 2), 2); g.setAttribute('aArt', art);
  const farbe = new THREE.InstancedMesh(g, stoff(false, zeit), zahl), tusche = new THREE.InstancedMesh(g, stoff(true, zeit), zahl); tusche.instanceMatrix = farbe.instanceMatrix;
  tusche.renderOrder = 1; farbe.renderOrder = 2; farbe.receiveShadow = true;
  return { farbe, tusche, setze(i, form, alt) { art.setXY(i, form, alt); art.needsUpdate = true; } };
}
