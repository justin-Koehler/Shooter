// Chalks Hände und Spraydose aus Blender (werkzeuge/blender/chalk_ego.py → modelle/chalk_ego.glb), mit gemalten Texturen.
// Teile: arm_r (Ausdruck „druck“: Zeigefinger drückt), dose, knopf (Sprühkopf), stand (Farbsäule, ihre Höhe ist der Farbvorrat), duese (hier tritt die Farbe aus), arm_l.
// Dazu: Farbe, die in der Dose schwappt, der Dosenwechsel und die Männchen, die er beim Warten in die Luft malt.
// Raum: +z zeigt nach vorn, +x nach links (Chalkbild dreht die Gruppe um 180 Grad). Die Kreidespitze der linken Hand ist der Ursprung.
import * as THREE from 'three';
import { DosenKram, Rubbel, radiergummi, glasMantel } from './chalkdose.js';
import { klemm } from './mathe.js';
import { Regung } from './chalkregung.js';
import { CHALK } from './chalk.js';

const ein = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const HOCH = 0.114, WEG = 0.0032, glatt = (sek) => ein((sek - 1.2) / 0.06) * ein((1.4 - sek) / 0.06), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _o = new THREE.Vector3(), _n = new THREE.Vector3(), _e = new THREE.Euler(), SEHEN = 2.9;

export class ChalkEgo {
  constructor(arten, kosten, farben) {
    this.kram = new DosenKram(arten, kosten, farben); this.regung = new Regung(); this.rubbel = new Rubbel(); this.art = 'hoch'; this.sehen = 9; this.vy = 0; this.hin = 0; this.gummi = radiergummi(); this.wechsel = 0; this.wurf = 0.35; this.stoss = [0, 0]; this.werte = { ulti: 0, bereit: false, gummi: 1, farbe: 100, ruhig: false, auftritt: -1 };
    this.g = new THREE.Group(); this.g.rotation.y = Math.PI; this.g.scale.setScalar(1.07);   // Justin, 31.12.: Dose und Hand etwas größer
    this.links = new THREE.Group(); this.links.rotation.y = Math.PI; this.muendung = new THREE.Vector3(0, 0.1, 0.1);
    this.kipp = [0, 0]; this.tempo = [0, 0]; this.fertig = false; this.g.visible = false; this.halt = new THREE.Group(); this.g.add(this.halt); this.dose = new THREE.Group(); this.halt.add(this.dose); this.druck = 0; this.lage = [0.012, 0, 0, 0, 0.24];   // Justin, 31.12.: etwas weiter rechts, rund 10 Grad mehr Neigung
    this.druckZeit = 0; this.war = false; this.tropfen = 9;
    const U = this.U = { hoehe: { value: 1 }, kipp: { value: new THREE.Vector2() }, zeit: { value: 0 } };
    const f = this.farbe = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0 }); f.customProgramCacheKey = () => 'chalk-farbe'; f.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uHoehe: U.hoehe, uKipp: U.kipp, uKipp2: U.kipp, uZeit: U.zeit });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uHoehe, uZeit; uniform vec2 uKipp; varying vec3 vO; varying float vRand;')
        .replace('#include <begin_vertex>', `vec3 transformed = position; float oben = step(.5, position.y); vRand = oben;
          transformed.y = oben * clamp(uHoehe * ${HOCH} + dot(uKipp, position.xz) , .0015, ${HOCH}); vO = transformed;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uKipp2; varying vec3 vO; varying float vRand;')
        .replace('#include <color_fragment>', `float a = atan(vO.z, vO.x), k = dot(uKipp2, vO.xz) * .5, b1 = .046 + .007 * sin(a + 1.9) + .003 * sin(a * 2. + 1.) + k, b2 = .083 + .006 * sin(a + .4) + .003 * sin(a * 3.) + k;
          diffuseColor.rgb = vO.y < b1 ? vec3(1., .44, .0) : (vO.y < b2 ? vec3(.0, .40, .37) : vec3(.86, .03, .26)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.98, .90, .80), .8 * step(abs(vO.y - b1), .0008) + .8 * step(abs(vO.y - b2), .0008)); diffuseColor.rgb += .16 * smoothstep(.96, 1., vRand);`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * .30;');
    };
  }
  // Teile der GLB-Datei einsetzen
  setze(teile) {
    for (const o of Object.values(teile)) o.traverse((m) => { if (!m.isMesh) return; const M = m.material; M.side = THREE.FrontSide; M.aoMap = M.metalnessMap; M.aoMapIntensity = 0.8; M.metalness = 0.85; M.defines = { ...M.defines, COMIC_FIGUR: 1 }; for (const t of [M.map, M.normalMap]) if (t) t.anisotropy = 4; });
    const { dose, knopf, stand, duese } = teile; this.hand = teile.arm_r; this.g.add(teile.arm_r);
    this.tropfenM = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: '#d9447f', toneMapped: false })); this.tropfenM.visible = false; this.g.add(this.tropfenM);
    // der kleine Smiley, den sie selten auf den Handschuh malt (Ort und Richtung des Handrückens aus chalk_ego.py)
    { const c = document.createElement('canvas'); c.width = c.height = 128; this.smileyX = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = this.smiley = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 0.028), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
      const n = new THREE.Vector3(-0.15, 0.2, -1).normalize(); m.position.set(-0.101, 0.023, 0.060).addScaledVector(n, 0.016); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); m.visible = false; m.renderOrder = 4; this.g.add(m); this.smileyStand = -1; } this.dose.add(dose, knopf, stand);
    this.knopf = knopf; this.ruhe = knopf.position.clone(); this.hoch = new THREE.Vector3(0, 1, 0).applyQuaternion(knopf.quaternion); this.muendung.copy(duese.position); this.saeule = stand; stand.scale.y = 1; stand.traverse((m) => { if (m.isMesh) m.material = this.farbe; });
    // Glas, Skizzen, Krone und Radiergummi stehen auf der Dose; ein zweiter Radiergummi liegt in der linken Hand über der Kreide
    this.kram.o.position.copy(dose.position); this.kram.o.quaternion.copy(dose.quaternion); this.halt.add(this.kram.o); { const h = new THREE.Group(); h.position.copy(dose.position); h.quaternion.copy(dose.quaternion); h.add(this.kram.haken); this.g.add(h); } this.mitte = new THREE.Vector3(0, 0.08, 0).applyQuaternion(dose.quaternion).add(dose.position); this.links.add(this.rubbel.o); this.gummi.scale.setScalar(1.35); this.gummi.position.set(0, 0.014, 0.004); this.gummi.visible = false; this.links.add(this.gummi);
    // Doodles Auftritt wirft eine ganze Dose: aufrecht, Boden im Ursprung
    const v = this.vorlage = new THREE.Group(); for (const o of [dose, knopf]) { const m = o.clone(); m.position.set(0, 0, 0); m.quaternion.identity(); v.add(m); } v.add(glasMantel());
     this.links.add(teile.arm_l); this.g.traverse((o) => { o.frustumCulled = false; }); this.links.traverse((o) => { o.frustumCulled = false; }); this.g.visible = this.fertig = true;
  }
  // q 0..1: Kreis, zwei Augen, Mund, Strich für Strich
  maleSmiley(q) {
    this.smiley.visible = true; const stand = Math.round(q * 40); if (stand === this.smileyStand) return; this.smileyStand = stand;
    const x = this.smileyX, k = stand / 40; x.clearRect(0, 0, 128, 128); x.strokeStyle = x.fillStyle = '#fffaf0'; x.lineWidth = 11; x.lineCap = 'round';
    x.beginPath(); x.arc(64, 64, 52, -1.6, -1.6 + 6.3 * klemm(k / 0.5)); x.stroke();
    for (const [i, cx] of [[0, 46], [1, 82]]) if (k > 0.55 + i * 0.1) { x.beginPath(); x.arc(cx, 48, 8, 0, 7); x.fill(); }
    if (k > 0.75) { x.beginPath(); x.arc(64, 68, 28, 0.4, 0.4 + 2.35 * klemm((k - 0.75) / 0.25)); x.stroke(); }
    this.smiley.material.map.needsUpdate = true;
  }
  // voll: Farbvorrat 0..1, so hoch steht die Farbe in der Dose; kam/nah: Lage der Kamera und der Hände
  // sprueht: der Zeigefinger drückt den Sprühkopf. wechsel (0..1, bis wurf ist die alte Dose weg), art: hoch | leer | beine; hin: Richtung beim Rubbeln
  schritt(dt, voll, kam, nah, kick, sprueht = false, rubbelt = false) {
    const w = this.werte, R = this.regung.schritt(dt, { tempo: w.tempo, rennt: w.rennt, boden: w.boden, vy: w.vy, still: !sprueht && !rubbelt && !this.wechsel && w.ruhig && !(w.auftritt >= 0) });
    if (R && this.regung.neu === 'ansehen') this.sehen = 0;
    if (this.smiley) { if (R.malt > 0) this.maleSmiley(R.malt); else if (!this.regung.ruhe) this.smiley.visible = false; }   // er bleibt, bis sie sich wieder rührt
    this.druck += ((sprueht ? 1 : R.tipp) - this.druck) * Math.min(1, dt * 26); if (this.fertig) { this.knopf.position.copy(this.ruhe).addScaledVector(this.hoch, -WEG * this.druck); this.hand.traverse((m) => { if (m.morphTargetInfluences) m.morphTargetInfluences[0] = this.druck; }); }
    // beim Loslassen bleibt ein Tropfen an der Düse hängen, wächst und fällt
    this.druckZeit = sprueht ? this.druckZeit + dt : 0; if (this.war && !sprueht) this.tropfen = 0; this.war = sprueht; this.tropfen += dt;
    if (this.fertig) { const t = this.tropfen, m = this.tropfenM; m.visible = !sprueht && t < 1.2; if (m.visible) { const f = klemm((t - 0.75) / 0.45); m.position.copy(this.muendung); m.position.y -= 0.004 + 0.16 * f * f; m.scale.set(1, 1 + 0.6 * klemm(t / 0.7), 1).multiplyScalar(klemm(t / 0.25)); } }
    const W = this.wechsel, off = _o.set(0, 0, 0), A = this.werte.auftritt; let [x, y, z, rx, rz] = this.lage, da = true, dreh = 0, seit = 0, klopft = 0, poch = 0;
    // Nachladen nach Justins Ablauf (31.12., 14:49): leer drücken, letzter Spritzer, zur Seite werfen, die linke Hand reicht die neue,
    // zwei Mal schütteln, Finger auf den Sprühkopf. Selten (art „beine“) springt die alte ihr stattdessen aus der Hand.
    const sek = W * CHALK.dose.wechsel;
    if (W > 0 && W < this.wurf) { const v = W / this.wurf;
      if (this.art === 'beine') { const f = klemm((v - 0.35) / 0.5); kick += v < 0.4 ? Math.sin(v * 60) * 1.5 : 0; off.set(0.10 * f, 0.10 * Math.sin(f * 3.1) - 0.5 * f * f, 0.12 * f); seit = 0.5 * f; da = f < 1; }
      else { const druck = ein(sek / 0.05) * ein((0.3 - sek) / 0.06), spuck = sek > 0.15 && sek < 0.3 ? Math.abs(Math.sin(sek * 70)) : 0, aus = ein((sek - 0.24) / 0.08) * ein((0.36 - sek) / 0.04), f = klemm((sek - 0.32) / 0.18);
        if (this.fertig) this.knopf.position.copy(this.ruhe).addScaledVector(this.hoch, -WEG * druck); kick += 0.9 * spuck; x += 0.05 * aus; rz += 0.16 * aus - 0.3 * ein(f); x -= 0.1 * ein(f);
        off.set(-0.55 * f, 0.14 * f - 0.1 * f * f, -0.05 * f); dreh = -5 * f; da = f < 1; } }
    else if (W >= this.wurf && W < 1) { const rein = ein((sek - 0.75) / 0.2), s = ein((sek - 0.95) / 0.04) * ein((1.2 - sek) / 0.04), w2 = Math.sin((sek - 0.95) / 0.125 * Math.PI * 2);
      da = sek > 0.55; off.set(0.3 * (1 - rein), -0.22 * (1 - ein((sek - 0.55) / 0.2)) + 0.12 * Math.sin(rein * Math.PI), 0); dreh = 6.283 * rein;
      y += s * 0.028 * w2; rx += 0.16 * s * w2; kick += 1.4 * w2 * s; this.stoss[0] += 0.6 * w2 * s; if (this.fertig) this.knopf.position.copy(this.ruhe).addScaledVector(this.hoch, -WEG * 0.5 * glatt(sek)); }
    // Ruf nach Doodle: schütteln, dann drückt es von innen. Ansehen: er klopft drei Mal gegen das Glas
    if (A >= 0 && A < 1.6) { const s = ein(A / 0.08) * ein((0.42 - A) / 0.12), d = ein((A - 0.3) / 0.15) * ein((1.4 - A) / 0.25), w = Math.sin(A * 52); y += 0.03 * w * s + 0.02 * d; rx += 0.2 * w * s; rz += 0.05 * Math.sin(A * 40) * d; kick += 1.6 * w * s; this.sehen = 9; }
    if ((this.sehen += dt) < SEHEN) { const t = this.sehen, h = ein(t / 0.35) * ein((SEHEN - t) / 0.35); klopft = ein((t - 0.45) / 0.25) * ein((SEHEN - 0.35 - t) / 0.25); for (const k of [0.95, 1.2, 1.45, 2.05]) poch = Math.max(poch, t > k ? klemm(1 - (t - k) / 0.16) : 0); x -= 0.055 * h; y += 0.025 * h; z += 0.05 * h; rz += 0.10 * h + 0.05 * poch; rx += 0.08 * h; kick += 0.9 * poch; }
    x += R.x; y += R.y; z += R.z; rx += R.rx; rz += R.rz; kick += Math.abs(R.ruettel) * 1.4;
    this.halt.quaternion.setFromEuler(_e.set(dreh, R.dreh, seit)); off.y += R.hoch; this.halt.position.copy(this.mitte || _n).add(off).sub(_u.copy(this.mitte || _n).applyQuaternion(this.halt.quaternion)); this.halt.visible = da; this.g.position.set(x, y, z); this.g.rotation.set(rx, Math.PI, rz); this.gummi.visible = rubbelt; this.rubbel.schritt(dt, rubbelt, this.hin);
    const h = this.U.hoehe; h.value += (voll - h.value) * Math.min(1, dt * 14);
    // die Farbe bleibt waagerecht und schwappt nach, wenn sich die Dose bewegt
    this.U.zeit.value += dt; _q.copy(kam.quaternion).multiply(nah.quaternion).multiply(this.g.quaternion); if (this.saeule) _q.multiply(this.saeule.quaternion); _q.invert(); _u.set(0, 1, 0).applyQuaternion(_q); const o = Math.max(0.5, _u.y), L = this.kamQ || (this.kamQ = kam.quaternion.clone()), P = this.kamP || (this.kamP = kam.position.clone());
    const drehung = 2 * (L.y * kam.quaternion.w - L.w * kam.quaternion.y), sx = klemm(drehung, -0.2, 0.2), sz = klemm(kam.position.distanceTo(P), 0, 0.3); const vy = klemm((kam.position.y - P.y) / Math.max(dt, 0.004), -14, 14), dv = klemm(vy - this.vy, -9, 9); this.vy = vy; L.copy(kam.quaternion); P.copy(kam.position);
    const Z = [-_u.x / o, -_u.z / o], stoss = [sx * 26, sz * 5 * Math.sin(this.U.zeit.value * 9) + kick * 0.9 - (Math.abs(dv) > 0.6 ? dv * 3.6 : 0)], n = Math.min(4, Math.ceil(dt / 0.01)), d = Math.min(dt, 0.05) / Math.max(1, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) { this.tempo[i] += ((Z[i] - this.kipp[i]) * 170 - this.tempo[i] * 5.5 + stoss[i] * 8) * d; this.kipp[i] = klemm(this.kipp[i] + this.tempo[i] * d, -1.1, 1.1); }
    this.U.kipp.value.set(this.kipp[0] * 0.8, this.kipp[1] * 0.8);
    this.kram.schritt(dt, { ...this.werte, leer: voll <= 0.25, stand: voll, klopft, poch, rubbelt, oben: _u, stoss: [stoss[1] * 0.05 + this.stoss[0], -stoss[0] * 0.12] }); this.stoss[0] = 0;
  }
}

// ---------- Männchen beim Warten: Striche in einem Feld 0..1 (y nach unten)
const kreis = (x, y, r, n = 14, a = -1.6) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a + i / n * 6.4) * r, y + Math.sin(a + i / n * 6.4) * r * 1.05]);
const FIGUREN = [
  [[0, kreis(0.5, 0.34, 0.13)], [0, [[0.5, 0.48], [0.49, 0.7]]], [0, [[0.49, 0.7], [0.4, 0.88], [0.34, 0.88]]], [0, [[0.49, 0.7], [0.6, 0.87], [0.67, 0.86]]], [1, [[0.24, 0.42], [0.36, 0.58], [0.5, 0.55], [0.66, 0.5], [0.76, 0.36]]], [2, [[0.38, 0.21], [0.36, 0.07], [0.45, 0.14], [0.52, 0.04], [0.57, 0.14], [0.66, 0.08], [0.63, 0.22]]], [0, [[0.44, 0.32], [0.45, 0.35]]], [0, [[0.55, 0.31], [0.56, 0.34]]], [1, [[0.43, 0.39], [0.5, 0.43], [0.57, 0.38]]]],
  [[1, [[0.2, 0.62], [0.17, 0.2], [0.34, 0.36], [0.62, 0.35], [0.8, 0.18], [0.79, 0.62], [0.66, 0.82], [0.36, 0.83], [0.2, 0.62]]], [2, [[0.31, 0.48], [0.38, 0.54]]], [2, [[0.68, 0.46], [0.6, 0.53]]], [0, [[0.36, 0.64], [0.44, 0.71], [0.5, 0.65], [0.56, 0.71], [0.65, 0.63]]], [0, [[0.08, 0.56], [0.24, 0.6]]], [0, [[0.08, 0.7], [0.24, 0.67]]], [0, [[0.76, 0.6], [0.92, 0.55]]], [0, [[0.76, 0.67], [0.92, 0.7]]]],
  [[0, [[0.14, 0.52], [0.2, 0.3], [0.42, 0.2], [0.66, 0.26], [0.78, 0.46], [0.72, 0.66], [0.48, 0.74], [0.24, 0.68], [0.14, 0.52]]], [0, [[0.77, 0.47], [0.95, 0.28], [0.94, 0.66], [0.76, 0.52]]], [2, kreis(0.31, 0.42, 0.055, 9)], [1, [[0.2, 0.56], [0.28, 0.6], [0.38, 0.55]]], [1, [[0.4, 0.21], [0.52, 0.06], [0.6, 0.22]]], [2, kreis(0.08, 0.3, 0.03, 7)], [2, kreis(0.13, 0.14, 0.045, 8)]],
];
const RUHE = 6, TEMPO = 0.95, N = 384;

export class Maennchen {
  constructor(kreide, farben) { Object.assign(this, { kreide, farben }); this.nr = 0; this.ruhe = 0; this.phase = null; this.o = null; this.spitze = null; }
  _bild() {
    const c = this.c = document.createElement('canvas'); c.width = c.height = N; this.x = c.getContext('2d'); const t = this.t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    this.o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); this.o.visible = false; this.o.frustumCulled = false; this.o.renderOrder = 4; return this.o;
  }
  // still: es passiert gerade nichts. Rückgabe: Stelle der Kreidespitze im Feld (0..1) oder null
  schritt(dt, still) {
    if (!still) { this.ruhe = 0; if (this.phase === 'malt') { this.phase = 'geht'; this.uhr = 0; } } else this.ruhe += dt;
    if (!this.phase) { if (this.ruhe < RUHE) return (this.spitze = null); this.fig = FIGUREN[this.nr++ % FIGUREN.length]; this.phase = 'malt'; this.i = 0; this.j = 1; this.s = 0; this.x.clearRect(0, 0, N, N); this.t.needsUpdate = true; this.pause = 0.35; this.spitze = [...this.fig[0][1][0]]; }
    if (this.phase === 'malt') {
      if (this.pause > 0) this.pause -= dt; else for (let rest = dt * TEMPO; rest > 0;) {
        const [f, P] = this.fig[this.i], a = P[this.j - 1], b = P[this.j], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-4, w = Math.min(rest, l - this.s), v = (q) => [(a[0] + (b[0] - a[0]) * q) * N, (a[1] + (b[1] - a[1]) * q) * N];
        this.kreide(this.x, [v(this.s / l), v((this.s + w) / l)], this.farben[f], 11); this.t.needsUpdate = true; this.s += w; rest -= w; this.spitze = v(this.s / l).map((q) => q / N);
        if (this.s >= l - 1e-5) { this.s = 0; if (++this.j >= P.length) { this.j = 1; this.pause = 0.13; if (++this.i >= this.fig.length) { this.phase = 'lebt'; this.uhr = 0; } break; } }
      }
      if (this.pause > 0 && this.i < this.fig.length && this.phase === 'malt') { const z = this.fig[this.i][1][0]; this.spitze = this.spitze.map((q, i) => q + (z[i] - q) * Math.min(1, dt * 16)); }
    } else { this.spitze = null; this.uhr += dt; if (this.phase === 'lebt' && (this.uhr > 3.2 || !still)) { this.phase = 'geht'; this.uhr = 0; } if (this.phase === 'geht' && this.uhr > 0.45) { this.phase = null; this.ruhe = Math.min(this.ruhe, RUHE - 5); } }
    return this.spitze;
  }
  // Lage im Bild: das Männchen hüpft, winkt mit dem ganzen Körper und zerfällt nach oben
  lege(x, y, z, gross) {
    const o = this.o; o.visible = !!this.phase; if (!o.visible) return; const u = this.uhr, lebt = this.phase === 'lebt', geht = this.phase === 'geht' ? klemm(u / 0.45) : 0, h = lebt ? Math.abs(Math.sin(u * 6.2)) * klemm(3.2 - u) : 0, q = lebt ? 1 - 0.16 * (1 - klemm(h * 3)) * klemm(u * 5) : 1;
    o.position.set(x, y + gross * (0.16 * h - 0.5 * (1 - q) + 0.25 * geht), z); o.scale.set(gross * (2 - q) * (1 + 0.35 * geht), gross * q * (1 + 0.35 * geht), 1); o.rotation.z = lebt ? Math.sin(u * 6.2) * 0.12 : 0; o.material.opacity = 1 - geht;
  }
}
