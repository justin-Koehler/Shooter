// Doodle sichtbar: das Monster aus bemalt/chalk_doodle.glb (werkzeuge/blender/chalk_doodle.py), von Hand bewegt.
// Augen, Lider und Brauen entstehen hier (Mimik nach Zustand), Umriss und Schraffur „kochen“ wie bei einer Kinderzeichnung.
// Liest nur den Zustand aus doodle.js. Das Modell schaut nach +z.
import * as THREE from 'three';
import { KUNST } from './chalkkunst.js';
import { Zeichnung, fluegel, schattenBild, zeichenBild } from './doodlekunst.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (a, b, x) => { x = klemm((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mische = (a, b, t) => a + (b - a) * t, _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _w = new THREE.Vector3(), _g = new THREE.Vector2();
const RAUSCH = 'float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); } float r3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }';
// Gesichter: Oberlid, Schräge des Lids, Unterlid, Pupille, Brauenhöhe, Brauenschräge, Kiefer | Auge groß links, rechts, Höhe der Augen, verdreht, Mundwinkel
const LAUNE = {
  frech: [0.42, 0.55, -0.62, 0.40, 0.02, 0.42, 0.10, 1, 1, 1, 0, 0.05], neugierig: [1.15, 0, -1, 0.50, 0.34, -0.12, 0.16, 1.22, 1.55, 1.15, 0, 0.08], froh: [0.85, -0.1, -0.30, 0.58, 0.24, -0.14, 0.62, 1.12, 1.25, 1.08, 0, 0.26], spaeht: [0.10, 0.30, -0.14, 0.34, -0.16, 0.50, -0.22, 1.05, 1.1, 0.82, 0, 0.10],
  wut: [0.22, 0.95, -0.45, 0.30, -0.08, 0.62, 0.30, 1, 1, 1, 0, 0], schrei: [0.80, 0.6, -0.9, 0.20, 0.10, 0.62, 1.25, 1.12, 1.35, 1.22, 0, 0.02], treffer: [1.2, 0, -1, 0.24, 0.30, -0.35, 0.45, 1.55, 0.75, 1.1, 1, -0.10], sieg: [0.12, -0.12, -0.18, 0.46, 0.20, -0.14, -0.30, 1, 1.05, 0.92, 0, 0.34],
  angst: [1.2, -0.3, -1, 0.15, 0.24, -0.50, 0.24, 1.08, 1.30, 1.12, 0, -0.32], traurig: [0.50, -0.65, -0.85, 0.66, 0.14, -0.62, -0.30, 1.12, 1.35, 1.05, 0, -0.62],
};

export class DoodleBild {
  constructor() {
    this.o = new THREE.Group(); this.o.visible = false; this.koerper = new THREE.Group(); this.o.add(this.koerper); this.zeit = 0; this.fertig = false; this.gang = 0; this.laune = [...LAUNE.frech]; this.blick = new THREE.Vector3(0, 0, 1); this.feder = { y: 1, v: 0 }; this.haltung = {}; this.blinzel = 2; this.krone = [0, 0, 0, 0]; this.rauf = 0;
    this.U = { zeit: { value: 0 }, auf: { value: 1 }, ende: { value: 0 }, treffer: { value: 0 }, ras: { value: 8 }, schub: { value: new THREE.Vector2() }, kern: { value: 0 } }; this.gross = [1, 1]; this.streck = [1, 1]; this.platt = [1, 1]; this.platF = [0, 0]; this.launeUhr = 0; this.trefferPause = 0; this.siege = 0; this.kr = { p: new THREE.Vector3(), v: new THREE.Vector3(), ort: null };
  }
  setze(teile) {
    const w = Object.values(teile)[0]; let m; w.traverse((o) => { if (o.isSkinnedMesh) m = o; }); this.netz = m; this.k = {}; for (const b of m.skeleton.bones) { this.k[b.name] = b; b.userData.ort = b.position.clone(); }
    const M = m.material, U = this.U; M.side = THREE.FrontSide; M.aoMap = M.metalnessMap; M.aoMapIntensity = 0.7; M.metalnessMap = null; M.metalness = 0; M.map.anisotropy = 8; M.defines = { ...M.defines, COMIC_FIGUR: 1 };
    const uni = { uZ: U.zeit, uAuf: U.auf, uEnde: U.ende, uTreff: U.treffer, uRas: U.ras, uSchub: U.schub, uKern: U.kern }, KOPF = `float vGold = 0., vKern = 0.; uniform float uZ, uAuf, uEnde, uTreff, uRas, uKern; varying vec3 vR; ${RAUSCH}
      // wird gemalt: ein Kritzelzug deckt die Figur von unten nach oben auf; am Ende frisst Rauschen Löcher hinein
      void fehlt(){ float zug = vR.y / 5.2 + .10 * sin(vR.x * 7. + vR.y * 9.) + .10 * r3(vR * 3.); if (zug > uAuf * 1.35 || r3(vR * 2.3) * .8 + r3(vR * 8.) * .2 < uEnde * 1.05 - .02) discard; }`;
    M.customProgramCacheKey = () => 'doodle'; M.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KOPF).replace('#include <map_fragment>', `fehlt();
        #include <map_fragment>
        float kocht = floor(uZ * 6.), hell = dot(diffuseColor.rgb, vec3(.3, .55, .15));                                          // Schraffur springt sechsmal je Sekunde in eine neue Fassung
        float st = r3(vec3(dot(vR, vec3(.80, .52, .1)) * 15., dot(vR, vec3(-.5, .8, .3)) * 1.7, vR.z * 2.) + kocht * 3.7), st2 = r3(vec3(dot(vR, vec3(-.62, .74, .2)) * 18., dot(vR, vec3(.7, .6, .3)) * 1.9, vR.z * 2.) + kocht * 5.1);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.22 + .05, smoothstep(.60, .74, st)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.66, .46, .74), smoothstep(.66, .78, st2) * .75);
        // radierte und neu gezogene Bleistiftlinien, die mit jeder Fassung wandern
        float bl = r3(vR * 1.15 + kocht * .13), li = 1. - smoothstep(.006, .016, abs(bl - .5)), li2 = 1. - smoothstep(.005, .013, abs(r3(vR * 1.5 + 7. + kocht * .21) - .55)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .05, .22), li * step(.35, r3(vR * 6. + 2.)) * .8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .86, .93), li2 * step(.5, r3(vR * 5. + kocht)) * .55);
        // Dimensionsenergie: Gold, wo die Farbschichten auseinanderklaffen
        float sch = r3(vR * 1.7 + 11.) * .75 + r3(vR * 5.2) * .25, spalt = (1. - smoothstep(.004, .020, abs(sch - .56))) * smoothstep(.50, .62, r3(vR * .95 + 3.)) * (1. - step(.1, vR.z) * step(abs(vR.x), 1.3) * step(1.7, vR.y) * step(vR.y, 2.8)); vGold = spalt * (.65 + .35 * sin(uZ * 4. + vR.y * 5.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .46, .03), spalt);
        // Bauchspirale: der Energiekern
        vec2 bp = (vR.xy - vec2(.02, 1.17)) * vec2(1., 1.12); float br = length(bp) + .015 * r3(vec3(bp * 9., kocht)), im = step(.35, vR.z) * (1. - smoothstep(.40, .43, br)); float sp = abs(fract(atan(bp.y, bp.x) / 6.2832 + br * 4.2 + uZ * (.55 + uKern * 2.4)) - .5) * 2.; float arm = smoothstep(.46, .56, sp); vKern = im * (arm * (.55 + uKern) + .9 * (1. - smoothstep(.0, .10, br))); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.30, .04, .26), mix(vec3(1., .72, .14), vec3(.12, .95, .86), smoothstep(.12, .40, br)), arm), im); float ra = (1. - smoothstep(.012, .03, abs(br - .43))) * step(.35, vR.z); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09, .03, .13), ra);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .93, .85), uTreff * .28);`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rand = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 3.); totalEmissiveRadiance += diffuseColor.rgb * mix(.40, .52, vKern) + vec3(.10, .55, .52) * rand * .55 + vec3(1., .40, .03) * vGold * 1.1 + diffuseColor.rgb * vKern * .55;')
        // Comic-Raster nur im Schatten
        .replace('#include <opaque_fragment>', `float hl = dot(reflectedLight.directDiffuse, vec3(.33)) / (dot(diffuseColor.rgb, vec3(.33)) + .03), dk = 1. - smoothstep(.03, .42, hl); vec2 rp = mat2(.8, .6, -.6, .8) * gl_FragCoord.xy / uRas; float pk = 1. - smoothstep(-.09, .09, length(fract(rp) - .5) - .46 * dk); outgoingLight = mix(outgoingLight, outgoingLight * vec3(.52, .24, .66), pk * step(.06, dk) * .34 * (1. - vKern));
        #include <opaque_fragment>`);
    };
    // Umriss: dasselbe Netz, von hinten gesehen, etwas dicker, der Rand zittert
    const R = new THREE.MeshBasicMaterial({ color: '#2a0f3a', side: THREE.BackSide, fog: true }); R.customProgramCacheKey = () => 'doodlerand'; R.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uZ; varying vec3 vR; ${RAUSCH}`).replace('#include <begin_vertex>', 'vR = position; vec3 transformed = position + normal * (.006 + .040 * r3(position * 2.6 + floor(uZ * 6.) * 7.3));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KOPF).replace('#include <map_fragment>', 'fehlt();');
    };
    // Farbe über den Rand: zwei Hüllen, die im Stand nur fleckweise hervorschauen und beim Rennen türkis und pink auseinanderlaufen
    const huelle = (farbe, wer) => { const H = new THREE.MeshBasicMaterial({ color: farbe, side: THREE.BackSide, fog: true }); H.customProgramCacheKey = () => 'doodlehuelle'; H.onBeforeCompile = (q) => { Object.assign(q.uniforms, uni, { uWer: { value: wer } });
      q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>\nuniform float uZ, uWer; uniform vec2 uSchub; varying vec3 vR; ${RAUSCH}`).replace('#include <begin_vertex>', 'vR = position; vec3 transformed = position + normal * (.03 + .13 * r3(position * 1.9 + uWer * 9. + floor(uZ * 3.) * 2.1));').replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.xy += (uSchub * uWer + vec2(.012, -.008) * uWer * gl_Position.w * .4); gl_Position.z += .004 * gl_Position.w * .1;');
      q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWer; uniform vec2 uSchub;\n' + KOPF).replace('#include <map_fragment>', 'fehlt(); if (vR.z > .1 && abs(vR.x) < 1.45 && vR.y > 1.55 && vR.y < 2.85) discard; if (r3(vR * 1.4 + uWer * 5. + floor(uZ * 3.) * .35) < .60 - 3. * length(uSchub)) discard;'); }; return H; };
    const rand = this.rand = new THREE.SkinnedMesh(m.geometry, R); rand.bind(m.skeleton, m.bindMatrix); m.parent.add(rand); this.huellen = [['#ff4f9e', 1], ['#1fd0c0', -1]].map(([f, q]) => { const h = new THREE.SkinnedMesh(m.geometry, huelle(f, q)); h.bind(m.skeleton, m.bindMatrix); m.parent.add(h); return h; }); for (const o of [m, rand, ...this.huellen]) { o.frustumCulled = false; }
    m.onBeforeRender = (re, sz, kam) => { const h = re.getDrawingBufferSize(_g).y, l = Math.max(2, _w.setFromMatrixPosition(kam.matrixWorld).distanceTo(this.o.position)); U.ras.value = klemm(0.07 * h * kam.projectionMatrix.elements[5] / (2 * l), 3.5, 26); }; m.castShadow = true; m.receiveShadow = true;
    this.koerper.add(w); this._augen(); this._beiwerk(); this.fertig = true;
  }
  // wo die rechte Hand gerade ist (Welt)
  hand(ziel) { return this.k.finger_r.getWorldPosition(ziel); }
  // ein Ding an einen Knochen hängen, Lage in Modellkoordinaten der Ruhelage
  _an(ding, knochen, x, y, z) { let b = this.k[knochen]; b.add(ding); ding.position.set(x, y, z); while (b && b.isBone) { ding.position.sub(b.userData.ort); b = b.parent; } return ding; }
  _beiwerk() {
    this.fluegel = [1, -1].map((s) => { const f = this._an(fluegel(s), 'leib', s * 0.45, 2.35, -1.02); f.userData.s = s; return f; });
    this.bodenbild = new Zeichnung(5.6); this.bodenbild.o.rotation.x = -Math.PI / 2; this.bodenbild.o.position.y = 0.035; this.o.add(this.bodenbild.o); this.bodenbild.o.frustumCulled = false;
    const T = schattenBild().clone(); T.repeat.set(0.5, 1); this.schatten = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: T, transparent: true, depthWrite: false, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.schatten.position.y = 0.03; this.o.add(this.schatten);
    this.zeichen = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zeichenBild([0, 1, 0, 3, 1, 0, 2][i]), transparent: true, alphaTest: 0.1 })); this.o.add(s); return s; });
    this.schild = new KUNST.linie(this.sb = { leben: 450, max: 450 }); this._an(this.schild.o, 'leib', 1.5, 0.8, 1.95); this.schild.o.scale.setScalar(0.62); this.schild.o.rotation.set(-0.08, 0.18, 0.06); this.schild.o.visible = false; this.schildF = 0;
    this.helm = new KUNST.kreis({ leben: 500, max: 500, x: 0, y: 0, z: 0 }); this._an(this.helm.o, 'kopf', 0.05, 2.0, 0); this.helm.o.scale.setScalar(0.62); this.helm.o.visible = false; this.helmF = 0; for (const h of [this.schild, this.helm]) h.o.traverse((o) => { o.frustumCulled = false; });
  }
  _augen() {
    this.augen = [];
    for (const [x, y, z, r, iris, s] of [[0.64, 3.27, 1.06, 0.52, '#22c9ba', 1], [-0.62, 3.08, 1.12, 0.325, '#ffc42c', -1]]) {
      const U = { blick: { value: new THREE.Vector3(0, 0, 1) }, pup: { value: 0.4 }, lid: { value: new THREE.Vector3(0.4, 0.5, -0.6) }, iris: { value: new THREE.Color(iris) } }, u = this.U;
      const M = new THREE.MeshStandardMaterial({ roughness: 0.22 }); M.customProgramCacheKey = () => 'doodleauge'; M.onBeforeCompile = (q) => {
        Object.assign(q.uniforms, { uB: U.blick, uP: U.pup, uL: U.lid, uI: U.iris, uZ: u.zeit, uAuf: u.auf, uEnde: u.ende, uS: { value: s } });
        q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = normalize(position);');
        q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uB, uL, uI; uniform float uP, uZ, uAuf, uEnde, uS; varying vec3 vR; ${RAUSCH}`).replace('#include <color_fragment>', `if (uAuf < .75 || r3(vR * 3.) < uEnde * 1.05 - .02) discard;
          float w = .025 * (r3(vR * 9. + floor(uZ * 6.) * 3.) - .5), d = distance(vR, uB) + w; vec3 c = mix(vec3(.98, .94, .84), vec3(.80, .66, .70), smoothstep(.1, -.7, vR.y)); c = mix(c, uI * (.65 + .5 * smoothstep(0., uP, d)), 1. - smoothstep(uP * 1.28, uP * 1.34, d)); c = mix(c, vec3(.02, .008, .04), 1. - smoothstep(uP * .80, uP * .86, d)); c = mix(c, vec3(.02, .008, .04), smoothstep(uP * 1.24, uP * 1.28, d) * (1. - smoothstep(uP * 1.40, uP * 1.46, d)));
          c = mix(c, vec3(1.), 1. - smoothstep(uP * .28, uP * .32, distance(vR, normalize(uB + vec3(-.42, .5, .1) * uP * 1.5))));
          float o = uL.x - uL.y * -uS * vR.x * -1. , ob = smoothstep(-.012, .012, vR.y + w - o), ku = smoothstep(-.012, .012, uL.z - vR.y + w), li = max(ob, ku); vec3 haut = vec3(.80, .075, .33) * (.72 + .5 * r3(vR * vec3(4., 14., 4.) + floor(uZ * 6.) * 2.)); c = mix(c, haut, li); float kante = max(1. - smoothstep(.03, .06, abs(vR.y + w - o)), 1. - smoothstep(.02, .045, abs(uL.z - vR.y + w))); c = mix(c, vec3(.05, .01, .06), kante); diffuseColor.rgb = c;`)
          .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * .16;');
      };
      const a = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 22), M); this._an(a, 'kopf', x, y, z);
      // Braue: ein dicker Kreidestrich
      const P = [[-1, 0, -0.10], [-0.45, 0.16, 0.05], [0.2, 0.15, 0.08], [1, -0.06, -0.10]].map(([p, q, t]) => new THREE.Vector3(p * r * 1.02, q * r, t * r)), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 14, r * 0.16, 7), pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { const t = pos.getX(i) / r, d = 0.55 + 0.6 * klemm(1 - Math.abs(t - 0.2 * -s)) + 0.12 * Math.sin(i * 7.1); pos.setY(i, pos.getY(i) * 1 + (pos.getY(i) - 0.1 * r) * (d - 1) * 0.6); } g.computeVertexNormals();
      const br = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#2b0f38', roughness: 0.95 })); this._an(br, 'kopf', x, y + r * 1.04, z + r * 0.55); br.userData.y = br.position.y; this.augen.push({ a, U, br, s, r });
    }
    for (const e of this.augen) for (const m of [e.a, e.br]) { m.frustumCulled = false; }
  }
  // d: Zustand aus doodle.js { x, y, z, gier, tempo, phase, t, rest, leben, max, panzer, helm, ziel, siege, heldWeit, treffer }
  schritt(dt, d) {
    if (!this.fertig || !d) { this.o.visible = false; if (!d) { this.siege = 0; this.zielAlt = null; this.schildF = this.helmF = 0; this.launeUhr = 0; } return; } this.o.visible = true; this.zeit += dt; const t = this.zeit, U = this.U, K = this.k, H = (n, x, y, z) => { const w = this.neu[n] || (this.neu[n] = [0, 0, 0]); w[0] += x; w[1] += y; w[2] += z; }; this.neu = {};
    const p = d.phase, u = d.t, B = this.koerper, SEITEN = [['l', 1], ['r', -1]], ti = Math.min(dt, 0.03); U.zeit.value = t; U.treffer.value = Math.max(0, U.treffer.value - dt * 6); this.trefferPause -= dt; this.launeUhr -= dt; const setzeLaune = (l, s) => { this.launeZeit = l; this.launeUhr = s; };
    if (d.treffer) { if (U.treffer.value < 0.05) U.treffer.value = 1; if (this.trefferPause < 0) { this.trefferPause = 2.4; setzeLaune('treffer', 0.5); } d.treffer = 0; } if ((d.siege || 0) > this.siege) { this.siege = d.siege; setzeLaune('sieg', 1.3); } if (d.ziel && d.ziel !== this.zielAlt && this.launeUhr <= 0) setzeLaune('spaeht', 0.8); this.zielAlt = d.ziel;
    this.o.position.set(d.x, d.y, d.z); this.o.scale.setScalar(d.klein ? 0.5 : 1); this.o.rotation.y = d.gier + Math.PI;
    // ---- Auftritt: erst nur Zeichnung (0,3 bis 1,0 s), dann stemmt er sich aus dem Asphalt
    const auf = p === 'auf' ? u : 9, raus = weich(1.0, 1.4, auf), Z = this.bodenbild, ZU = Z.U; U.auf.value = 1; U.ende.value = p === 'ende' ? weich(0.35, 1.1, u) : 0; B.visible = auf > 0.98;
    Z.o.visible = auf < 9 || (d.t < 1.4 && this.zeichnungRest > 0); if (auf < 9) this.zeichnungRest = 1; else this.zeichnungRest = Math.max(0, (this.zeichnungRest || 0) - dt * 0.9); if (Z.o.visible) { ZU.z.value = t; ZU.mal.value = klemm((auf - 0.3) / 0.38); ZU.farbe.value = weich(0.55, 0.78, auf); ZU.nr.value = auf > 0.80 && auf < 0.88 || auf > 0.93 && auf < 0.98 ? 2 : 1; ZU.tor.value = weich(0.98, 1.1, auf) * (1 - weich(1.4, 1.75, auf)); ZU.weg.value = 1 - this.zeichnungRest; if (auf >= 9) ZU.tor.value = 0; }
    // ---- Grundhaltung: Arme hängen schwer herunter, der Bauch atmet
    const atem = Math.sin(t * 2.6), lauf = klemm(d.tempo / 5) * (p === 'steht' ? 1 : 0), g = (this.gang += dt * (4 + d.tempo * 1.15)), s = Math.sin(g), c = Math.cos(g), nah = d.heldWeit < 6 && !d.ziel; let laune = d.leben < d.max * 0.25 ? 'angst' : d.ziel ? (lauf > 0.3 ? 'wut' : 'frech') : nah && Math.sin(t * 0.8) > 0.1 ? 'froh' : 'frech', hoch = 0, kiefer = 0, stauch = 1, kern = 0; const gross = [1, 1], streck = [1, 1], platt = [1, 1], beine = [0, 0];
    H('ober_l', 0.05, 0, -0.18 + 0.04 * atem); H('ober_r', 0.05, 0, 0.26 - 0.04 * atem); H('unter_l', -0.35, 0, -0.1); H('unter_r', -0.35, 0, 0.1); H('kopf', 0.03 * atem, 0.05 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 1.3)); H('leib', 0, 0, 0.02 * Math.sin(t * 1.3 + 1)); for (const [n, w] of SEITEN) H('finger_' + n, -0.10 + 0.14 * Math.sin(t * 2.2 + w), 0, 0); streck[0] += 0.05 * Math.sin(t * 1.9); streck[1] += 0.05 * Math.sin(t * 2.3 + 1);
    // ---- Gang: stauchen und strecken; ab und zu schleifen die Arme hinterher
    if (lauf > 0.02) {
      const schleif = weich(-0.1, 0.35, Math.sin(t * 0.9)) * lauf; H('leib', 0.18 * lauf, 0.18 * s * lauf, 0.13 * s * lauf); H('kopf', -0.10 * lauf, -0.14 * s * lauf, -0.18 * s * lauf); H('bein_l', -0.85 * s * lauf, 0, 0); H('bein_r', 0.85 * s * lauf, 0, 0); H('fuss_l', 0.45 * Math.max(0, c) * lauf, 0, 0); H('fuss_r', 0.45 * Math.max(0, -c) * lauf, 0, 0); hoch += 0.24 * Math.abs(c) * lauf; stauch += (0.13 * Math.abs(c) - 0.09) * lauf;
      for (const [n, w] of SEITEN) { H('ober_' + n, w * 0.8 * s * lauf * (1 - schleif) + 0.75 * schleif, 0, w * 0.25 * lauf * (1 - schleif) - w * 0.1 * schleif); H('unter_' + n, 0.5 * schleif, 0, 0); H('finger_' + n, 0.5 * schleif, 0, 0); } streck[0] += 0.34 * schleif + 0.10 * Math.abs(s) * lauf; streck[1] += 0.55 * schleif + 0.10 * Math.abs(s) * lauf;
    }
    // ---- Faustschlag: Arm zieht sich wie ein Gummiband zurück, die Faust wächst aufs Doppelte, klatscht platt und springt zurück
    if (p === 'schlag') {
      const l = d.seite > 0, i = l ? 0 : 1, n = l ? 'l' : 'r', w = l ? 1 : -1, a = weich(0, 0.28, u) * (1 - weich(0.30, 0.37, u)), h = weich(0.30, 0.38, u) * (1 - weich(0.60, 0.95, u));
      H('leib', 0.22 * h - 0.14 * a, w * (0.60 * a - 0.80 * h), 0); H('kopf', -0.15 * h, w * (-0.40 * a + 0.5 * h), 0); H('ober_' + n, 0, w * (0.95 * a - 1.35 * h), w * (0.75 * a + 1.12 * h)); H('unter_' + n, -0.9 * a + 0.35 * h, w * -0.2 * h, w * (0.9 * a + 0.55 * h)); H('finger_' + n, 0, 0, -w * 1.35 * klemm(a + h)); H('ober_' + (l ? 'r' : 'l'), 0.5 * h - 0.3 * a, 0, -w * 0.4 * h);
      gross[i] += klemm(a + h) * 0.95; streck[i] += -0.32 * a + 0.75 * h * (1 - weich(0.45, 0.62, u)); if (u >= 0.38 && u - dt < 0.38) this.platF[i] = -4.2; if (u > 0.37 && u < 0.47) platt[i] = 0.42; stauch += -0.10 * a + 0.05 * h; laune = u > 0.2 && u < 0.72 ? 'schrei' : 'wut';
    }
    // ---- Stampfer und Sprung: ganz flach auf den Boden, hochschießen (die Beine bleiben kurz zurück), Landung
    if (p === 'stampf' || p === 'sprung') {
      const L = d.dauer, a = weich(0, 0.17, u) * (1 - weich(0.24, 0.33, u)), h = weich(0.25, 0.45, u) * (1 - weich(L - 0.12, L, u)), e = weich(L - 0.05, L, u) * (1 - weich(L + 0.2, L + 0.5, u)), z = weich(0.24, 0.34, u) * (1 - weich(0.42, 0.62, u));
      for (const [n, w] of SEITEN) { H('ober_' + n, -0.9 * e, -w * 0.5 * e, w * (1.75 * h - 0.25 * e + 0.25 * a)); H('unter_' + n, -0.3 * h - 0.2 * e, 0, w * 0.55 * h); H('finger_' + n, 0, 0, -w * (0.5 * h + 0.9 * e)); H('bein_' + n, 0.5 * z - 0.75 * h * (1 - z), 0, w * 0.2 * h); H('fuss_' + n, 0.7 * z + 0.4 * h, 0, 0); } H('leib', -0.2 * h + 0.45 * e, 0, 0); H('kopf', -0.15 * h - 0.25 * e, 0, 0); beine[0] = 0.62 * z; beine[1] = 0.80 * z; streck[0] += 0.35 * z; streck[1] += 0.35 * z; gross[0] += 0.4 * h; gross[1] += 0.4 * h;
      stauch += -0.62 * a + 0.38 * z - 0.30 * e; hoch += -0.10 * e + 1.4 * z; laune = u < 0.24 ? 'wut' : 'schrei'; if (u >= L && u - dt < L) this.feder.v = -7; if (p === 'stampf') hoch += 1.6 * Math.sin(klemm((u - 0.25) / (L - 0.25)) * Math.PI) * (u < L ? 1 : 0);
    }
    // ---- Stern werfen wie ein Baseball: ausholen mit erhobenem Knie, dann peitscht der rechte Arm
    if (p === 'schwung') { const a = weich(0.08, 0.34, u) * (1 - weich(0.42, 0.52, u)), h = weich(0.42, 0.52, u) * (1 - weich(0.72, 1, u)); H('leib', 0.35 * h - 0.18 * a, -0.95 * a + 0.8 * h, 0); H('kopf', -0.1 * h, 0.75 * a - 0.5 * h, 0); H('ober_r', 0.2 * a - 1.2 * h, -0.9 * a + 0.5 * h, -1.45 * a - 0.5 * h); H('unter_r', 0, 0, -1.0 * a); H('finger_r', 0, 0, 0.7 * a); H('ober_l', -0.5 * a, -0.5 * a, 0.6 * a); H('bein_l', -1.1 * a, 0, 0); H('fuss_l', 0.5 * a, 0, 0); streck[1] += 0.65 * h; gross[1] += 0.35 * h; stauch += 0.08 * a - 0.06 * h; laune = u < 0.42 ? 'spaeht' : 'schrei'; }
    // ---- Mauer herausreißen, Kuppel aufsetzen
    if (p === 'reisst' || p === 'helm') { const a = weich(0, 0.22, u) * (1 - weich(0.34, 0.46, u)), h = weich(0.34, 0.48, u) * (1 - weich(0.72, 1.0, u)); H('leib', 0.55 * a - 0.15 * h, 0, 0); H('kopf', 0.1 * a - 0.2 * h, 0, 0); for (const [n, w] of SEITEN) { H('ober_' + n, -0.75 * a - 0.2 * h, -w * 0.8 * a, w * (0.1 * a + 1.55 * h)); H('unter_' + n, -0.5 * a, 0, w * 0.4 * h); H('finger_' + n, 0, 0, -w * 0.6 * (a + h)); } streck[0] += 0.3 * a; streck[1] += 0.45 * a; stauch += -0.16 * a + 0.14 * h; laune = u < 0.34 ? 'spaeht' : p === 'helm' ? 'neugierig' : 'schrei'; }
    // ---- Sog: Bauch raus, Arme weit auf, die Spirale rast
    if (p === 'sog') { const a = weich(0, 0.3, u); kern = a; H('leib', -0.32 * a, 0.05 * Math.sin(t * 31), 0); H('kopf', -0.12 * a, 0, 0.05 * Math.sin(t * 27)); for (const [n, w] of SEITEN) { H('ober_' + n, 0, w * 0.35 * a, w * (0.95 + 0.1 * Math.sin(t * 23)) * a); H('finger_' + n, 0, 0, w * 0.25 * a); } streck[0] += 0.2 * a; streck[1] += 0.35 * a; stauch += 0.07 * Math.sin(t * 29) * a; laune = 'schrei'; }
    if (p === 'auf') {   // Hände zuerst, dann der Körper; Krone auf, Grinsen, Gebrüll
      const st = weich(1.02, 1.14, u) * (1 - weich(1.24, 1.42, u)), br = weich(1.42, 1.54, u); hoch += -5.3 * (1 - raus) * (1 - raus) + 0.35 * Math.sin(klemm((u - 1.32) / 0.3) * Math.PI); for (const [n, w] of SEITEN) { H('ober_' + n, -0.2 * st, 0, w * (1.5 * st + 1.15 * br)); H('unter_' + n, 0, 0, w * (-0.8 * st + 0.4 * br)); H('finger_' + n, 0, 0, w * 0.3 * br); } streck[0] += 0.9 * st; streck[1] += 1.1 * st; gross[0] += 0.3 * st; gross[1] += 0.3 * st; H('leib', -0.18 * br, 0, 0); H('kopf', -0.22 * br, 0, 0.06 * Math.sin(u * 60) * br); stauch += 0.20 * Math.sin(klemm((u - 1.1) / 0.35) * Math.PI) + 0.10 * br; laune = u < 1.34 ? 'neugierig' : u < 1.46 ? 'froh' : 'schrei'; kern = br; if (u >= 1.4 && u - dt < 1.4) this.feder.v = -4;
    }
    if (p === 'ende') { laune = 'traurig'; H('ober_l', 0, 0, 1.75 + 0.35 * Math.sin(t * 13)); H('unter_l', 0, 0, 0.5 + 0.3 * Math.sin(t * 13 - 0.6)); H('kopf', 0.1, 0, 0.16); H('leib', 0.06, 0, 0); stauch -= 0.18 * weich(0.4, 1.1, u); }
    else if (this.launeUhr > 0 && (p === 'steht' || this.launeZeit === 'treffer') && laune !== 'schrei') laune = this.launeZeit;
    // ---- Schild und Helm
    const S = this.schild, schildAn = d.panzer > 0 && !(p === 'reisst' && u < 0.42); this.schildF = klemm(this.schildF + (schildAn ? dt * 5 : -dt * 1.8)); S.o.visible = this.schildF > 0; if (S.o.visible) { this.sb.max = d.panzerVoll; this.sb.leben = Math.max(1, d.panzer); S.schritt(dt, t, { auf: 1, ende: schildAn ? 0 : 1 - this.schildF, knapp: 1 }); if (p === 'steht' || p === 'schlag') { H('ober_l', -0.5, -0.75, 0.15); H('unter_l', -0.4, 0, 0); H('finger_l', 0, 0, -0.8); } }
    this.helmF = klemm(this.helmF + (d.helm > 0 ? dt * 4 : -dt * 4)); this.helm.o.visible = this.helmF > 0; if (this.helm.o.visible) this.helm.schritt(dt, t, { auf: this.helmF, ende: 0, knapp: d.helm > 1.5 ? 1 : 0.6 + 0.4 * Math.sin(t * 14) });
    // ---- Knochen weich nachführen; Arme, Beine und Hände dehnen sich wie Gummi
    const schnell = p === 'schlag' || p === 'schwung' || p === 'auf' || p === 'sprung' || p === 'stampf', e = 1 - Math.exp(-dt * (schnell ? 38 : 20)); for (const n in K) { if (n === 'krone') continue; const z = this.neu[n] || [0, 0, 0], w = this.haltung[n] || (this.haltung[n] = [0, 0, 0]); for (let i = 0; i < 3; i++) w[i] += (z[i] - w[i]) * e; K[n].rotation.set(w[0], w[1], w[2]); }
    SEITEN.forEach(([n], i) => {
      this.gross[i] += (gross[i] - this.gross[i]) * e; this.streck[i] += (streck[i] - this.streck[i]) * e; this.platF[i] += ((platt[i] - this.platt[i]) * 420 - this.platF[i] * 13) * ti; this.platt[i] = klemm(this.platt[i] + this.platF[i] * ti, 0.35, 1.5); const q = this.platt[i], f = this.gross[i], v = _v.copy(K['hand_' + n].userData.ort).normalize(), b = 1 / Math.sqrt(q);
      for (const o of ['unter_', 'hand_']) K[o + n].position.copy(K[o + n].userData.ort).multiplyScalar(this.streck[i]); K['hand_' + n].scale.set(f * mische(b, q, Math.abs(v.x)), f * mische(b, q, Math.abs(v.y)), f * mische(b, q, Math.abs(v.z))); K['bein_' + n].position.copy(K['bein_' + n].userData.ort); K['bein_' + n].position.y -= beine[i];
    });
    const L = this.feder; L.v += ((1 - L.y) * 190 - L.v * 11) * ti; L.y = klemm(L.y + L.v * ti, 0.55, 1.4); this.stauch = (this.stauch || 1) + (stauch - (this.stauch || 1)) * e; const q = L.y * this.stauch * (1 + 0.014 * atem), breit = 1 / Math.sqrt(q); B.scale.set(breit, q, breit); B.position.y = p === 'auf' ? hoch : Math.max(-0.3, hoch);
    // ---- Krone schwebt und kommt jeder Bewegung zu spät hinterher
    { const ko = K.kopf, kr = this.kr, so = _v.copy(K.krone.userData.ort); ko.updateWorldMatrix(true, false); so.y += 0.06 * Math.sin(t * 2.1); if (p === 'auf') { const h = weich(1.36, 1.52, u); so.lerp(_w.set(1.9, 1.2, 1.4), 1 - h); so.y += 1.1 * Math.sin(h * Math.PI); K.krone.scale.setScalar(Math.max(0.01, weich(1.3, 1.42, u))); } else K.krone.scale.setScalar(1); ko.localToWorld(so);
      if (!kr.ort || kr.p.distanceTo(so) > 3 || p === 'auf' && u < 1.4) { kr.p.copy(so); kr.v.set(0, 0, 0); kr.ort = true; } kr.v.addScaledVector(_w.copy(so).sub(kr.p), 170 * ti).multiplyScalar(Math.max(0, 1 - 11 * ti)); kr.p.addScaledVector(kr.v, ti); _w.copy(kr.p).sub(so); if (_w.length() > 0.55) { _w.setLength(0.55); kr.p.copy(so).add(_w); } K.krone.position.copy(ko.worldToLocal(_w.copy(kr.p))); K.krone.position.y = Math.max(K.krone.position.y, K.krone.userData.ort.y - 0.16);
      _w.sub(K.krone.userData.ort); const a = p === 'auf' && u < 1.5 ? 0 : 1; K.krone.rotation.set(klemm(_w.z * a, -0.5, 0.5) * 0.9, 0.12 * Math.sin(t * 1.4), klemm(-_w.x * a, -0.5, 0.5) * 0.9 + 0.07 * Math.sin(t * 1.7)); }
    // ---- Flügel, Schatten, schwebende Zeichen
    const da = weich(1.38, 1.6, auf) * (1 - U.ende.value); this.fluegel.forEach((f, i) => { const w = f.userData.s, l = p === 'sprung' || p === 'stampf' ? Math.sin(t * 26) * 0.55 : Math.sin(t * (2.4 + lauf * 7) + i * 0.4) * (0.13 + 0.12 * lauf); f.visible = da > 0.02; f.scale.set(w * da, da, da); f.rotation.set(0.04 * Math.sin(t * 3), w * (0.34 + l), w * (0.12 + 0.4 * l + (p === 'schlag' ? -0.2 : 0))); });
    const Sm = this.schatten.material; this.schatten.visible = p !== 'sprung' && auf > 1.2; Sm.map.offset.x = (Math.floor(t * 5) % 2) * 0.5; Sm.opacity = 0.42 * weich(1.2, 1.5, auf) * (1 - U.ende.value) * (1 - 0.35 * klemm(hoch)); this.schatten.scale.setScalar(breit * (1 - 0.2 * klemm(hoch)));
    this.zeichen.forEach((z, i) => { const w = t * (0.35 + 0.05 * i) + i * 0.9, ph = (t * 0.45 + i * 0.37) % 1, alarm = i === 6; z.visible = alarm ? this.launeUhr > 0 && laune === 'spaeht' : da > 0.5 && !(Math.sin(w) > 0 && Math.abs(Math.cos(w)) < 0.72); if (!z.visible) return; if (alarm) { z.position.set(1.5, 5.0 + 0.1 * Math.sin(t * 20), 0.4); z.scale.setScalar(1.0); return; } const r = 3.0 + 0.4 * Math.sin(i * 2.3); z.position.set(Math.cos(w) * r, 1.1 + (i * 0.71 % 1) * 3.3 + 0.25 * Math.sin(t * 1.6 + i), Math.sin(w) * r * 0.8); z.scale.setScalar((0.42 + 0.16 * (i % 3)) * Math.sin(ph * Math.PI) ** 0.5 * da); z.material.rotation = (Math.floor(t * 6 + i) % 3 - 1) * 0.16 + (i % 2 ? 0.5 : 0); });
    U.kern.value += (Math.max(kern, p === 'schlag' ? 0.3 : 0) - U.kern.value) * Math.min(1, dt * 8);
    // ---- Farbverschiebung bei Tempo: aus der Bewegung, quer durchs Bild
    { const v = this.vor || (this.vor = new THREE.Vector3(d.x, d.y, d.z)), l = dt > 0 ? Math.hypot(d.x - v.x, d.y - v.y, d.z - v.z) / dt : 0; v.set(d.x, d.y, d.z); const f = klemm(Math.max((l - 3) / 9, p === 'schlag' && u > 0.28 && u < 0.5 ? 0.8 : 0, p === 'schwung' && u > 0.4 && u < 0.6 ? 0.7 : 0, p === 'stampf' && u > 0.24 ? 0.6 : 0)); this.schubF = (this.schubF || 0) + (f - (this.schubF || 0)) * Math.min(1, dt * 14); U.schub.value.set(0.24 * this.schubF, 0.06 * this.schubF); }
    // ---- Gesicht
    this.gesicht = laune; const G = LAUNE[laune], f = 1 - Math.exp(-dt * (laune === 'schrei' || laune === 'treffer' ? 26 : 13)); G.forEach((z, i) => { this.laune[i] += (z - this.laune[i]) * f; }); const A = this.laune, zitter = laune === 'angst' ? 0.03 * Math.sin(t * 47) : 0; K.kiefer.rotation.x = Math.max(A[6] * 0.55, kiefer) + 0.03 * atem + zitter;
    for (const [n, w] of SEITEN) { const m = K['mund_' + n]; m.position.copy(m.userData.ort); m.position.y += A[11]; m.position.x += w * Math.abs(A[11]) * 0.2; }
    this.blinzel -= dt; if (this.blinzel < -0.16) this.blinzel = 1.6 + Math.random() * 3; const zu = this.blinzel < 0 && A[10] < 0.3 ? Math.sin(-this.blinzel / 0.16 * Math.PI) : 0;
    if (d.ziel && p !== 'auf') { const q = d.ziel.k; _v.set(q.x - d.x, q.y - d.y - 2.2, q.z - d.z).applyQuaternion(_q.setFromAxisAngle(_w.set(0, 1, 0), -(d.gier + Math.PI))).normalize(); _v.set(klemm(_v.x, -0.55, 0.55), klemm(_v.y, -0.22, 0.4), Math.max(_v.z, 0.8)); } else if (p === 'auf' || p === 'ende' || nah && laune === 'froh') _v.set(0, -0.12, 1); else _v.set(0.35 * Math.sin(t * 0.7), 0.1 * Math.sin(t * 1.1), 1); this.blick.lerp(_v.normalize(), f * 0.7).normalize();
    this.irr = (this.irr || 0) - dt; if (this.irr < 0) { this.irr = 0.5 + Math.random() * 1.6; this.irrt = [0, 1].map(() => Math.random() < 0.5 ? [0, 0] : [(Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.6]); }
    this.augen.forEach(({ U: a, a: kugel, br, s: w, r, ab }, i) => {   // jedes Auge für sich: umherirren, verdrehen, aufquellen
      const k = 1 - 0.6 * lauf * (d.ziel ? 1 : 0) - (p === 'steht' ? 0 : 0.5), v = A[10], h = A[7 + i], x = ab || (this.augen[i].ab = [0, 0]); x[0] += (this.irrt[i][0] * k - x[0]) * Math.min(1, dt * 9); x[1] += (this.irrt[i][1] * k - x[1]) * Math.min(1, dt * 9); a.blick.value.copy(this.blick); a.blick.value.x += -w * 0.14 + x[0] * (1 - v) + v * 0.55 * Math.cos(t * 16 * w + i); a.blick.value.y += x[1] * (1 - v) + v * 0.5 * Math.sin(t * 16 * w + i); a.blick.value.normalize(); a.pup.value = A[3] * (w > 0 ? 1 : 1.12) * (1 + zitter * 3);
      kugel.scale.set(h, h * A[9] * (1 + 0.04 * Math.sin(t * 9 + i)), 0.85 + 0.25 * h); a.lid.value.set(mische(A[0], -0.75, zu), A[1] * (1 - zu), mische(A[2], -0.72, zu)); br.position.y = br.userData.y + (A[4] - 0.35 * zu * 0.3) * r * 1.6 + (h * A[9] - 1) * r * 0.9; br.rotation.z = w * A[5] + 0.03 * Math.sin(t * 5 + w); br.visible = U.ende.value < 0.4;
    });
  }
}
