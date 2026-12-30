// Doodle sichtbar: das Monster aus modelle/chalk_doodle.glb (werkzeuge/blender/chalk_doodle.py), von Hand bewegt.
// Augen, Lider und Brauen entstehen hier (Mimik nach Zustand), Umriss und Schraffur „kochen“ wie bei einer Kinderzeichnung.
// Liest nur den Zustand aus doodle.js. Das Modell schaut nach +z.
import * as THREE from 'three';
import { F } from './chalkkunst.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (a, b, x) => { x = klemm((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mische = (a, b, t) => a + (b - a) * t, _v = new THREE.Vector3(), _q = new THREE.Quaternion();
const RAUSCH = 'float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); } float r3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }';
// Stimmung: Oberlid, Schräge des Lids, Unterlid, Pupille, Brauenhöhe, Brauenschräge, Kiefer
const LAUNE = { frech: [0.42, 0.55, -0.62, 0.40, 0.02, 0.42, 0.10], wut: [0.22, 0.95, -0.45, 0.30, -0.08, 0.62, 0.30], schrei: [0.75, 0.7, -0.8, 0.26, 0.05, 0.6, 0.62], froh: [0.80, -0.1, -0.35, 0.52, 0.16, -0.12, 0.34], angst: [1.2, -0.3, -1, 0.17, 0.2, -0.45, 0.22], satt: [0.05, 0, -0.2, 0.42, 0.12, -0.2, 0.0] };

export class DoodleBild {
  constructor() {
    this.o = new THREE.Group(); this.o.visible = false; this.koerper = new THREE.Group(); this.o.add(this.koerper); this.zeit = 0; this.fertig = false; this.gang = 0; this.laune = [...LAUNE.frech]; this.blick = new THREE.Vector3(0, 0, 1); this.feder = { y: 1, v: 0 }; this.haltung = {}; this.blinzel = 2; this.krone = [0, 0, 0, 0]; this.rauf = 0;
    this.U = { zeit: { value: 0 }, auf: { value: 1 }, ende: { value: 0 }, treffer: { value: 0 }, panzer: { value: 0 } };
  }
  setze(teile) {
    const w = Object.values(teile)[0]; let m; w.traverse((o) => { if (o.isSkinnedMesh) m = o; }); this.netz = m; this.k = {}; for (const b of m.skeleton.bones) { this.k[b.name] = b; b.userData.ort = b.position.clone(); }
    const M = m.material, U = this.U; M.side = THREE.FrontSide; M.aoMap = M.metalnessMap; M.aoMapIntensity = 0.7; M.metalnessMap = null; M.metalness = 0; M.map.anisotropy = 8; M.defines = { ...M.defines, COMIC_FIGUR: 1 };
    const uni = { uZ: U.zeit, uAuf: U.auf, uEnde: U.ende, uTreff: U.treffer, uPanzer: U.panzer }, KOPF = `uniform float uZ, uAuf, uEnde, uTreff, uPanzer; varying vec3 vR; ${RAUSCH}
      // wird gemalt: ein Kritzelzug deckt die Figur von unten nach oben auf; am Ende frisst Rauschen Löcher hinein
      void fehlt(){ float zug = vR.y / 5.2 + .10 * sin(vR.x * 7. + vR.y * 9.) + .10 * r3(vR * 3.); if (zug > uAuf * 1.35 || r3(vR * 2.3) * .8 + r3(vR * 8.) * .2 < uEnde * 1.05 - .02) discard; }`;
    M.customProgramCacheKey = () => 'doodle'; M.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KOPF).replace('#include <map_fragment>', `fehlt();
        #include <map_fragment>
        float kocht = floor(uZ * 6.), hell = dot(diffuseColor.rgb, vec3(.3, .55, .15));                                          // Schraffur springt sechsmal je Sekunde in eine neue Fassung
        float st = r3(vec3(dot(vR, vec3(.80, .52, .1)) * 15., dot(vR, vec3(-.5, .8, .3)) * 1.7, vR.z * 2.) + kocht * 3.7), st2 = r3(vec3(dot(vR, vec3(-.62, .74, .2)) * 18., dot(vR, vec3(.7, .6, .3)) * 1.9, vR.z * 2.) + kocht * 5.1);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.22 + .05, smoothstep(.60, .74, st)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.66, .46, .74), smoothstep(.66, .78, st2) * .75);
        if (uPanzer > 0.) { vec2 b = vec2(atan(vR.x, vR.z) * 3.2, vR.y * 4.6); b.x += mod(floor(b.y), 2.) * .5; vec2 f = abs(fract(b) - .5); float fuge = smoothstep(.42, .47, max(f.x, f.y)), stein = h3(vec3(floor(b), 3.)); float da = step(r3(vR * 1.6 + 4.), uPanzer * .62) * step(abs(vR.x), 1.7) * (1. - step(4.0, vR.y)); float gesicht = step(0., vR.z) * (1. - smoothstep(1.0, 1.35, length((vR.xy - vec2(0., 2.7)) * vec2(.85, 1.))));
          vec3 zg = mix(mix(vec3(.62, .16, .10), vec3(.86, .32, .16), stein), vec3(.93, .86, .72), fuge); diffuseColor.rgb = mix(diffuseColor.rgb, zg, da * (1. - gesicht)); }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .93, .85), uTreff * .28);`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rand = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 3.); totalEmissiveRadiance += diffuseColor.rgb * .30 + vec3(.10, .55, .52) * rand * .55;');
    };
    // Umriss: dasselbe Netz, von hinten gesehen, etwas dicker, der Rand zittert
    const R = new THREE.MeshBasicMaterial({ color: '#2a0f3a', side: THREE.BackSide, fog: true }); R.customProgramCacheKey = () => 'doodlerand'; R.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uZ; varying vec3 vR; ${RAUSCH}`).replace('#include <begin_vertex>', 'vR = position; vec3 transformed = position + normal * (.006 + .040 * r3(position * 2.6 + floor(uZ * 6.) * 7.3));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KOPF).replace('#include <map_fragment>', 'fehlt();');
    };
    const rand = this.rand = new THREE.SkinnedMesh(m.geometry, R); rand.bind(m.skeleton, m.bindMatrix); m.parent.add(rand); for (const o of [m, rand]) { o.frustumCulled = false; } m.castShadow = true; m.receiveShadow = true;
    this._augen(); this.koerper.add(w); this.fertig = true;
  }
  _augen() {
    const kopf = this.k.kopf, b = [0, 1.80, -0.10]; this.augen = [];
    for (const [x, y, z, r, iris, s] of [[0.56, 3.20, 1.02, 0.47, '#22c9ba', 1], [-0.55, 3.12, 1.05, 0.31, '#ffc42c', -1]]) {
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
      const a = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 22), M); a.position.set(x - b[0], y - b[1], z - b[2]); kopf.add(a);
      // Braue: ein dicker Kreidestrich
      const P = [[-1, 0, -0.10], [-0.45, 0.16, 0.05], [0.2, 0.15, 0.08], [1, -0.06, -0.10]].map(([p, q, t]) => new THREE.Vector3(p * r * 1.02, q * r, t * r)), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 14, r * 0.16, 7), pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { const t = pos.getX(i) / r, d = 0.55 + 0.6 * klemm(1 - Math.abs(t - 0.2 * -s)) + 0.12 * Math.sin(i * 7.1); pos.setY(i, pos.getY(i) * 1 + (pos.getY(i) - 0.1 * r) * (d - 1) * 0.6); } g.computeVertexNormals();
      const br = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#2b0f38', roughness: 0.95 })); br.position.set(x - b[0], y - b[1] + r * 1.04, z - b[2] + r * 0.55); br.userData.y = br.position.y; kopf.add(br); this.augen.push({ a, U, br, s, r });
    }
    for (const e of this.augen) for (const m of [e.a, e.br]) { m.frustumCulled = false; }
  }
  // d: Zustand aus doodle.js { x, y, z, gier, tempo, phase, t, rest, leben, max, panzer, ziel, seite, treffer }
  schritt(dt, d) {
    if (!this.fertig || !d) { this.o.visible = false; return; } this.o.visible = true; this.zeit += dt; const t = this.zeit, U = this.U, K = this.k, H = (n, x, y, z) => { const w = this.neu[n] || (this.neu[n] = [0, 0, 0]); w[0] += x; w[1] += y; w[2] += z; }; this.neu = {};
    U.zeit.value = t; U.treffer.value = Math.max(0, U.treffer.value - dt * 6); if (d.treffer) { if (U.treffer.value < 0.05) U.treffer.value = 1; d.treffer = 0; } U.panzer.value += ((d.panzer > 0 ? 0.35 + 0.65 * d.panzer / d.panzerVoll : 0) - U.panzer.value) * Math.min(1, dt * 5);
    const p = d.phase, u = d.t, B = this.koerper; this.o.position.set(d.x, d.y, d.z); this.o.rotation.y = d.gier + Math.PI;
    // ---- Auftritt: als flache Zeichnung auf dem Boden, dann klappt sie hoch und wird rund
    const auf = p === 'auf' ? u : 9, stehen = weich(1.35, 1.85, auf), dick = weich(1.55, 2.0, auf); U.auf.value = klemm(auf / 1.3); U.ende.value = p === 'ende' ? klemm(u / 1.1) : 0;
    B.rotation.x = -Math.PI / 2 * (1 - stehen); B.position.set(0, 0.03 * (1 - stehen), 2.4 * (1 - stehen)); if (auf > 1.98 && auf - dt <= 1.98) this.feder.v = -5;
    // ---- Grundhaltung: Arme hängen schwer herunter, der Bauch atmet
    const atem = Math.sin(t * 2.6), lauf = klemm(d.tempo / 5), g = (this.gang += dt * (4 + d.tempo * 1.15)) * 1, s = Math.sin(g), c = Math.cos(g); let laune = d.leben < d.max * 0.25 ? 'angst' : lauf > 0.3 ? 'wut' : 'frech', hoch = 0, gross = [1, 1], kiefer = 0;
    H('ober_l', 0.05, 0, -0.35 + 0.04 * atem); H('ober_r', 0.05, 0, 0.35 - 0.04 * atem); H('unter_l', -0.35, 0, -0.1); H('unter_r', -0.35, 0, 0.1); H('kopf', 0.03 * atem, 0.05 * Math.sin(t * 0.9), 0.045 * Math.sin(t * 1.3)); H('leib', 0, 0, 0.02 * Math.sin(t * 1.3 + 1));
    for (const [n, w] of [['l', 1], ['r', -1]]) { H('finger_' + n, -0.10 + 0.12 * Math.sin(t * 2.2 + w), 0, 0); }
    // ---- Watschelgang
    if (lauf > 0.02) { H('leib', 0.16 * lauf, 0.16 * s * lauf, 0.12 * s * lauf); H('kopf', -0.08 * lauf, -0.12 * s * lauf, -0.16 * s * lauf); H('bein_l', -0.75 * s * lauf, 0, 0); H('bein_r', 0.75 * s * lauf, 0, 0); H('fuss_l', 0.4 * Math.max(0, c) * lauf, 0, 0); H('fuss_r', 0.4 * Math.max(0, -c) * lauf, 0, 0); H('ober_l', 0.7 * s * lauf, 0, 0.25 * lauf); H('ober_r', -0.7 * s * lauf, 0, -0.25 * lauf); hoch += 0.16 * Math.abs(c) * lauf; }
    // ---- Faustschlag: weit ausholen, dann wächst die Faust
    if (p === 'schlag') {
      const l = d.seite > 0, n = l ? 'l' : 'r', w = l ? 1 : -1, a = weich(0, 0.30, u) * (1 - weich(0.30, 0.40, u)), h = weich(0.30, 0.42, u) * (1 - weich(0.60, 0.95, u));
      H('leib', 0.20 * h - 0.12 * a, w * (0.55 * a - 0.75 * h), 0); H('kopf', -0.15 * h, w * (-0.35 * a + 0.45 * h), 0); H('ober_' + n, 0, w * (0.9 * a - 1.35 * h), w * (0.75 * a + 1.12 * h)); H('unter_' + n, -0.9 * a + 0.35 * h, w * (-0.2 * h), w * (0.9 * a + 0.55 * h)); H('finger_' + n, 0, 0, -w * 1.35 * klemm(a + h)); H('ober_' + (l ? 'r' : 'l'), 0.5 * h - 0.3 * a, 0, -w * 0.4 * h); gross[l ? 0 : 1] += 0.25 * a + 0.75 * h; laune = u > 0.28 && u < 0.7 ? 'schrei' : 'wut';
    }
    // ---- Stampfer und Sprung: ducken, hochreißen, mit beiden Fäusten auf den Boden
    if (p === 'stampf' || p === 'sprung') {
      const L = d.dauer, a = weich(0, 0.25, u) * (1 - weich(0.25, 0.45, u)), h = weich(0.25, 0.5, u) * (1 - weich(L - 0.10, L, u)), e = weich(L - 0.08, L, u) * (1 - weich(L + 0.25, L + 0.6, u));
      for (const [n, w] of [['l', 1], ['r', -1]]) { H('ober_' + n, -0.9 * e, -w * 0.5 * e, w * (1.75 * h - 0.25 * e - 0.2 * a)); H('unter_' + n, -0.3 * h - 0.2 * e, 0, w * 0.55 * h); H('finger_' + n, 0, 0, -w * (0.5 * h + 0.9 * e)); H('bein_' + n, -0.6 * a - 0.7 * h, 0, w * 0.2 * h); H('fuss_' + n, 0.5 * a + 0.5 * h, 0, 0); } H('leib', 0.35 * a - 0.2 * h + 0.45 * e, 0, 0); H('kopf', -0.2 * a - 0.15 * h - 0.25 * e, 0, 0); hoch += -0.25 * a - 0.32 * e; laune = 'schrei'; if (u >= L && u - dt < L) this.feder.v = -7;
      if (p === 'stampf') hoch += 1.5 * Math.sin(klemm((u - 0.25) / (L - 0.25)) * Math.PI) * (u < L ? 1 : 0);
    }
    if (p === 'schwung') { const a = weich(0, 0.35, u) * (1 - weich(0.35, 0.5, u)), h = weich(0.35, 0.5, u) * (1 - weich(0.7, 1, u)); H('leib', 0, 0.9 * a - 1.0 * h, 0); H('kopf', 0, -0.7 * a + 0.7 * h, 0); for (const [n, w] of [['l', 1], ['r', -1]]) { H('ober_' + n, -0.5 * (a + h), w > 0 ? 0.6 * a - 0.9 * h : 0.9 * a + 0.4 * h, w * 0.3); H('finger_' + n, -0.8, 0, 0); } laune = 'froh'; }
    if (p === 'frisst') { const h = weich(0, 0.25, u) * (1 - weich(0.95, 1.2, u)), kau = Math.abs(Math.sin(u * 13)); H('leib', 0.35 * h * (1 - weich(0.4, 0.55, u)), 0, 0); for (const [n, w] of [['l', 1], ['r', -1]]) { H('ober_' + n, -0.7 * h, -w * 0.9 * h, w * 0.3 * h); H('unter_' + n, -0.7 * h, 0, 0); } kiefer = u < 0.45 ? 0.75 * h : 0.35 * kau * h; laune = u < 0.45 ? 'froh' : 'satt'; }
    if (p === 'auf') { laune = 'froh'; const h = weich(1.9, 2.2, u); for (const [n, w] of [['l', 1], ['r', -1]]) H('ober_' + n, 0, 0, w * (0.35 + 1.1 * h)); kiefer = 0.5 * h; }
    if (p === 'ende') { laune = 'froh'; H('ober_l', 0, 0, 1.7 + 0.35 * Math.sin(t * 14)); H('unter_l', 0, 0, 0.5); }
    // ---- Knochen weich nachführen, Hände und Körper federn
    const e = 1 - Math.exp(-dt * (p === 'schlag' || p === 'schwung' ? 38 : 20)); for (const n in K) { const z = this.neu[n] || [0, 0, 0], w = this.haltung[n] || (this.haltung[n] = [0, 0, 0]); for (let i = 0; i < 3; i++) w[i] += (z[i] - w[i]) * e; K[n].rotation.set(w[0], w[1], w[2]); }
    this.faust = this.faust || [1, 1]; gross.forEach((z, i) => { this.faust[i] += (z - this.faust[i]) * e; K[i ? 'hand_r' : 'hand_l'].scale.setScalar(this.faust[i]); });
    const L = this.feder; L.v += ((1 - L.y) * 190 - L.v * 11) * Math.min(dt, 0.03); L.y = klemm(L.y + L.v * Math.min(dt, 0.03), 0.6, 1.35); const q = L.y * (1 + 0.012 * atem), breit = 1 / Math.sqrt(q); B.scale.set(breit, q, breit * Math.max(0.015, dick)); if (stehen >= 1) B.position.y = Math.max(-0.3, hoch);
    // ---- Krone wackelt nach
    const kr = this.krone, soll = -(this.haltung.kopf[2] + this.haltung.leib[2]) * 1.2; kr[1] += ((soll - kr[0]) * 120 - kr[1] * 7) * Math.min(dt, 0.03); kr[0] += kr[1] * Math.min(dt, 0.03); K.krone.rotation.z = klemm(kr[0], -0.4, 0.4); K.krone.position.y = K.krone.userData.ort.y + klemm((1 - L.y) * 0.8, -0.05, 0.35);
    // ---- Gesicht
    const G = LAUNE[laune], f = 1 - Math.exp(-dt * 12); G.forEach((z, i) => { this.laune[i] += (z - this.laune[i]) * f; }); const A = this.laune; K.kiefer.rotation.x = Math.max(A[6] * 0.55, kiefer) + 0.03 * atem;
    this.blinzel -= dt; if (this.blinzel < -0.16) this.blinzel = 1.6 + Math.random() * 3; const zu = this.blinzel < 0 ? Math.sin(-this.blinzel / 0.16 * Math.PI) : 0;
    if (d.ziel) { const q = d.ziel.k; _v.set(q.x - d.x, q.y - d.y - 2.2, q.z - d.z).applyQuaternion(_q.setFromAxisAngle(_v.clone().set(0, 1, 0), -(d.gier + Math.PI))).normalize(); _v.set(klemm(_v.x, -0.55, 0.55), klemm(_v.y, -0.22, 0.4), Math.max(_v.z, 0.8)); } else _v.set(0.35 * Math.sin(t * 0.7), 0.1 * Math.sin(t * 1.1), 1); this.blick.lerp(_v.normalize(), f * 0.7).normalize();
    for (const { U: a, br, s: w, r } of this.augen) { a.blick.value.copy(this.blick); a.blick.value.x -= w * 0.14; a.blick.value.normalize(); a.pup.value = A[3] * (w > 0 ? 1 : 1.12); a.lid.value.set(mische(A[0], -0.75, zu), A[1] * (1 - zu), mische(A[2], -0.72, zu)); br.position.y = br.userData.y + (A[4] - 0.35 * zu * 0.3) * r * 1.6; br.rotation.z = w * A[5] + 0.03 * Math.sin(t * 5 + w); br.visible = U.auf.value > 0.8 && U.ende.value < 0.4; }
  }
}
