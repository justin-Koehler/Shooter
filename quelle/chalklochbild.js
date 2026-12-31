// Das Loch in der Welt: von außen eine ausradierte Stelle mit Blick in einen Gang aus Skizzenpapier, von innen der Gang selbst, im Boden ein Schacht.
// Der Blick hinein wird in der Fläche gerechnet (die Hauswand dahinter bleibt stehen). Entscheidet nichts; Regeln: chalkloch.js
import * as THREE from 'three';
import { CHALK } from './chalk.js';
import { RAUSCH, u, klemm } from './chalkkunst.js';

const PAPIER = RAUSCH + /* glsl */`
uniform float uW,uH,uL,uZu,uAuf,uZeit,uRund;
// Farbe der Innenwand am Punkt p: Skizzenpapier mit Schraffur, je tiefer, desto dunkler. s: 0 Seite, 1 Boden, 2 Decke, 3 Ende
vec3 innen(vec3 p,float s){ float tief=clamp(-p.z/max(uL,.1),0.,1.); vec2 q=s<.5?p.zy:s<2.5?p.xz:p.xy; float boil=floor(uZeit*6.)*.37;
  vec3 c=mix(vec3(.93,.89,.78),vec3(.98,.95,.86),cN(q*6.)); float sch=step(.72,fract((q.x+q.y)*4.5+cN(q*5.+boil)*.35)); float dicht=s<.5?.55:s<1.5?.8:s<2.5?.35:.3; c=mix(c,vec3(.22,.18,.36),sch*dicht*(.35+.65*tief));
  float lin=smoothstep(.035,.0,abs(fract(q.x*.8+.06*cN(q*3.+boil))-.5)-.0)*.6; c=mix(c,vec3(.03,.62,.56),lin*step(s,.5)); float kr=smoothstep(.78,.84,cN(q*2.3+11.)); c=mix(c,vec3(1.,.27,.55),kr*.55); c=mix(c,vec3(1.,.72,.12),smoothstep(.8,.86,cN(q*2.1+37.))*.6);
  if(uZu>.5){ float d=smoothstep(-.1,.95,-p.z); c=mix(c*.8,vec3(.03,.015,.08),d); return s>2.5?mix(c,vec3(.03,.02,.08),.9):c; } return c*mix(1.,.62,tief); }
`;
// Funkes Mauerbruch (funkebreach.js): dieselbe Rechnung, aber gebrochener Stein mit Glut an den Kanten statt Papier
const STEIN = RAUSCH + /* glsl */`
uniform float uW,uH,uL,uZu,uAuf,uZeit,uRund;
vec3 innen(vec3 p,float s){ float tief=clamp(-p.z/max(uL,.1),0.,1.); vec2 q=s<.5?p.zy:s<2.5?p.xz:p.xy; vec2 z=vec2(q.x*2.6+.5*mod(floor(q.y*6.),2.),q.y*6.); vec2 f=fract(z); float fuge=max(step(f.x,.07),step(f.y,.13)); float n=cN(floor(z)*1.7+3.);
  vec3 c=mix(vec3(.46,.17,.13),vec3(.66,.29,.18),n); c=mix(c,vec3(.25,.12,.17),fuge); c=mix(c,vec3(.12,.06,.12),step(.62,cN(q*3.1+7.))*.55); float g=smoothstep(.34,.0,min(tief,1.-tief))*step(.45,cN(q*5.+floor(uZeit*5.)*.4)); return mix(c,vec3(1.35,.55,.12),g*.8); }
`;
// uS: Steigung eines Gangs, der zum höheren Ausgang führt; gerechnet wird im geraden Kasten
const KOPF = 'uniform float uS; varying vec3 vP,vK; void main(){ vP=position; vP.y+=uS*position.z; vK=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; vK.y+=uS*vK.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FARBTON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const OEFFNUNG = PAPIER + `varying vec3 vP,vK; void main(){ vec2 e=vP.xy/vec2(uW,uH); float w=atan(e.y,e.x); float r=uRund>.5?length(e):pow(pow(abs(e.x),5.)+pow(abs(e.y),5.),.2); float rand=.93+.045*sin(w*5.+1.)+.05*cN(vec2(w*4.,floor(uZeit*6.)*2.+3.)); float zug=cN(vec2(e.x*1.5+e.y*1.2,(e.x-e.y)*9.)); float auf=smoothstep(uAuf*1.5-.5,uAuf*1.5-.62,.6*r+.4*zug); if(uAuf>=1.) auf=1.;
  if(r>rand+.1||auf<.02) discard; vec3 d=normalize(vP-vK); vec3 t3=vec3(((d.x>0.?uW:-uW)-vP.x)/d.x,((d.y>0.?uH:-uH)-vP.y)/d.y,(-uL-vP.z)/d.z); vec3 c; float t=min(t3.x,min(t3.y,t3.z)); vec3 p=vP+d*t;
  if(t==t3.z){ if(uZu>.5) c=innen(p,3.); else { vec2 q=p.xy/vec2(uW,uH); c=mix(vec3(.20,.78,.86),vec3(1.,.80,.52),smoothstep(-.7,.9,q.y))*1.25; c=mix(c,vec3(1.),.35*smoothstep(.9,.2,length(q))); } } else c=innen(p,t==t3.x?0.:(d.y>0.?2.:1.));
  if(uZu<.5) c+=vec3(.25,.28,.22)*smoothstep(uL*.4,uL,-p.z); float ring=smoothstep(rand-.075,rand-.05,r); c=mix(c,vec3(.97,.95,.88),ring); c=mix(c,vec3(.07,.05,.13),smoothstep(rand+.02,rand+.05,r)*step(.35,cN(vec2(w*13.,r*30.)))); if(r>rand+.02&&cN(vec2(w*13.,r*30.))<.35) discard; gl_FragColor=vec4(c,auf);${FARBTON}}`;
const GLUT_AUF = OEFFNUNG.replace(PAPIER, STEIN).replace('vec3(.97,.95,.88),ring', 'vec3(1.5,.62,.14),ring').replace('sin(w*5.+1.)', 'sin(floor(w*4.)*2.3)').replace('.05*cN(vec2(w*4.,floor(uZeit*6.)*2.+3.))', '.13*cN(vec2(floor(w*5.)*1.9,3.))').replace('vec3(.20,.78,.86),vec3(1.,.80,.52)', 'vec3(.52,.27,.26),vec3(1.,.66,.36)');
const GANG = PAPIER + `varying vec3 vP,vK; void main(){ vec3 a=abs(vP.xyz/vec3(uW,uH,1.)); float s=a.x>a.y?0.:(vP.y>0.?2.:1.); gl_FragColor=vec4(innen(vP,s),1.);${FARBTON}}`;
const GLUT_GANG = GANG.replace(PAPIER, STEIN);

export class LochBild {
  constructor(L) {
    this.L = L; const o = this.o = new THREE.Group(), b = !!L.boden, w = b ? L.r : L.w, h = b ? L.r : (L.hoch || CHALK.radierer.hoch) / 2, l = b ? 2.6 : L.l, hub = L.y2 === undefined ? 0 : L.y2 - L.y0, s = hub / l; this.t = 0; this.eigen = []; const auf = L.glut ? GLUT_AUF : OEFFNUNG;
    const U = (steig = s) => ({ uS: u(steig), uW: u(w), uH: u(h), uL: u(l), uZu: u(b || L.zu ? 1 : 0), uAuf: this.auf || (this.auf = u(0)), uZeit: this.zeit || (this.zeit = u(0)), uRund: u(b ? 1 : 0) }), S = (fs, side, steig) => new THREE.ShaderMaterial({ uniforms: U(steig), vertexShader: KOPF, fragmentShader: fs, side, transparent: fs === auf, depthWrite: fs !== auf, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    const flaeche = new THREE.PlaneGeometry(w * 2.3, h * 2.3), mf = S(auf, THREE.FrontSide); this.eigen.push(flaeche); this.stoffe = [mf]; const vorn = new THREE.Mesh(flaeche, mf); vorn.position.z = 0.035; vorn.renderOrder = 2; o.add(vorn);
    if (b) { o.position.set(L.x, L.y, L.z); o.rotation.x = -Math.PI / 2; } else {
      o.position.set(L.x, L.y0 + h, L.z); o.rotation.y = Math.atan2(L.nx, L.nz);
      const gang = new THREE.CylinderGeometry(1, 1, 1, 4, 1, true, Math.PI / 4).rotateX(Math.PI / 2).scale(w * Math.SQRT2, h * Math.SQRT2, l).translate(0, 0, -l / 2), ecken = gang.attributes.position, mg = S(L.glut ? GLUT_GANG : GANG, THREE.BackSide); this.eigen.push(gang); this.stoffe.push(mg); for (let i = 0; i < ecken.count; i++) ecken.setY(i, ecken.getY(i) - s * ecken.getZ(i)); const g = this.gang = new THREE.Mesh(gang, mg); o.add(g);
      if (!L.zu) { const m2 = S(auf, THREE.FrontSide, -s); this.stoffe.push(m2); const hinten = new THREE.Mesh(flaeche, m2); hinten.rotation.y = Math.PI; hinten.position.set(0, hub, -l - 0.035); hinten.renderOrder = 2; o.add(hinten); }
    }
    o.traverse((x) => { x.frustumCulled = false; });
  }
  // der Gang selbst ist nur von innen zu sehen, von außen rechnet ihn die Öffnung
  schritt(dt, kam) { this.t += dt; if (this.gang && kam) { const L = this.L, x = kam.x - L.x, z = kam.z - L.z, a = -(x * L.nx + z * L.nz); this.gang.visible = a > -0.3 && a < L.l + 0.3 && Math.abs(-x * L.nz + z * L.nx) < L.w + 0.1; } this.zeit.value += dt; if (this.weg === undefined) this.auf.value = klemm(this.t / (this.L.glut ? 0.05 : 0.28)); else { this.weg += dt; this.auf.value = 0.98 * (1 - klemm(this.weg / 0.35)); if (this.gang) this.gang.visible = false; } return !(this.weg > 0.35); }
  frei() { for (const g of this.eigen) g.dispose(); for (const m of this.stoffe) m.dispose(); }
}
