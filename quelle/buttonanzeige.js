// Buttons Anzeige am Körper (Ich-Sicht), ohne technische Zeichen: prall oder schlaff = Füllung, Beulen und warmes Licht in den Nähten = gefangene Schüsse,
// Garnrolle an der goldenen Nadel = E, Mias Armband = Ultimate. Zeigt nur Werte an, die Regeln stehen in button.js.
import * as THREE from 'three';
import { BUTTON } from './button.js';
import { comicAus } from './comic.js';
import { aufArm, pfotenForm, pfotenStoff, pfotenWerte } from './buttonpfote.js';
import { mitSchalen } from './buttonfigur.js';

const V = (...a) => new THREE.Vector3(...a), kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => { t = kl(t); return t * t * (3 - 2 * t); }, zu = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const GARN = '#ff4636', PERLEN = ['#ee3f58', '#ffb01f', '#3fae6a', '#2f8fe0', '#a55bd0', '#ff7fb0'], BLASS = new THREE.Color('#d6cdc6'), WARM = new THREE.Color('#ff8a3c');
const SICHT = 10, GANZ = 16;   // Perlen auf der sichtbaren Seite, Perlen insgesamt
const stoff = (farbe, rauh = 0.5, mehr = {}) => { const m = new THREE.MeshStandardMaterial({ color: farbe, roughness: rauh, metalness: 0, ...mehr }); m.defines = { ...m.defines, COMIC_FIGUR: 1, COMIC_GLATT: 1, ...(comicAus() ? {} : { COMIC_MEISTER: 1, COMIC_RAND: '0.2' }) }; return m; };
const rohr = (punkte, r, n = 20) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map((p) => V(...p))), n, r, 6);
const _a = V(), _b = V(), _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), OBEN = V(0, 1, 0);

function buchstabe(z) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff3da'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#3b2a4e'; x.font = '900 50px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(z, 32, 35); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const herzform = () => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.75, 0.02, -0.5, 0.56, -0.2, 0.5); s.bezierCurveTo(-0.08, 0.48, 0, 0.36, 0, 0.28); s.bezierCurveTo(0, 0.36, 0.08, 0.48, 0.2, 0.5); s.bezierCurveTo(0.5, 0.56, 0.75, 0.02, 0, -0.5); return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -0.06); };

export class Buttonanzeige {
  // K: Knochenbaum der Arme, F: seine Form, gruppe: trägt die Arme, schalen: Zahl der Fellschalen
  constructor({ K, F, gruppe, schalen }) {
    this.K = K; this.F = F; this.gruppe = gruppe; this.u = pfotenWerte(); this.leer = this.beule = this.fang = 0; this.herzglut = 0; this.warBereit = false; this.stand = {}; this.warFlick = false; this.stiche = 0;
    const netz = (g, m) => { const o = new THREE.SkinnedMesh(g, m); o.frustumCulled = false; gruppe.add(o); o.bind(K.skelett, new THREE.Matrix4()); return o; }, haut = pfotenStoff(F, this.u), plueschig = pfotenStoff(F, this.u, true); this.felle = [];
    for (const n of ['l', 'r']) { const g = pfotenForm(F, n); netz(g, haut); this.felle.push(netz(mitSchalen(g, schalen), plueschig)); }
    this._nadel(); this._armband();
  }
  _halter(n, x, grad) { const o = aufArm(this.F, n, x, grad), g = new THREE.Group(), y = o.laengs.clone().addScaledVector(o.n, -o.laengs.dot(o.n)).normalize(), k = this.K.teil['unterarm_' + n], ort = this.F.knochen.find((q) => q.name === 'unterarm_' + n).ort; g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(o.n), y, o.n)); g.position.copy(o.p).sub(ort); k.add(g); g.userData = { ort: g.position.clone(), innen: o.mitte.sub(o.p) }; return g; }   // lokal: z = aus dem Stoff heraus, y = zu den Fingern, x = quer
  _nadel() {
    const gold = stoff('#ffcf3a', 0.22, { emissive: '#a86200', emissiveIntensity: 0.5 }), garn = stoff(GARN, 0.8), holz = stoff('#c98a4b', 0.7), mesh = (g, m, o) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; o.add(q); return q; };
    // die Nadel: stumpf, mit großem Öhr, quer durch den Stoff gesteckt. Länge entlang x
    const nadel = new THREE.Group(); mesh(new THREE.CapsuleGeometry(0.013, 0.3, 5, 12).rotateZ(Math.PI / 2), gold, nadel); mesh(new THREE.TorusGeometry(0.02, 0.0085, 8, 20).scale(1.7, 1, 1).translate(0.185, 0, 0), gold, nadel); mesh(new THREE.CapsuleGeometry(0.0042, 0.24, 3, 6).rotateZ(Math.PI / 2).translate(-0.01, 0.003, 0.0115), stoff('#fff6c8', 0.3, { emissive: '#ffe28a', emissiveIntensity: 0.6 }), nadel); this.nadel = nadel;
    this.steckt = this._halter('l', -0.225, 8); this.steckt.add(nadel); this.nadelOrt = { p: V(0, 0.02, 0.004), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI - 0.12)) };
    // Garnrolle liegt daneben, Achse quer
    const r = this.rolle = this._halter('l', -0.325, 4); r.userData.hoch = 0.052; const kern = new THREE.Group(); kern.rotation.z = Math.PI / 2 + 0.12; kern.position.z = 0.05; r.add(kern); mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 14), holz, kern); for (const y of [-0.062, 0.062]) mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.016, 22).translate(0, y, 0), holz, kern);
    this.wickel = mesh(this._wickelform(), garn, kern);
    const s = this.schleife = new THREE.Group(); s.position.set(0, 0, 0.105); r.add(s); for (const x of [-1, 1]) { mesh(rohr([[0, 0, 0], [0.04 * x, 0.03, 0.02], [0.082 * x, 0.022, 0.016], [0.07 * x, -0.016, 0.008], [0, 0, 0.004]], 0.0085), garn, s); mesh(rohr([[0, 0, 0], [0.024 * x, -0.03, 0.006], [0.044 * x, -0.066, -0.012]], 0.0075), garn, s); } mesh(new THREE.SphereGeometry(0.016, 10, 8), garn, s);
    // Faden von der Nadel, beim Nähen gespannt; frische Stiche auf dem Arm
    this.faden = mesh(new THREE.CylinderGeometry(1, 1, 1, 6), garn, this.gruppe); this.faden.visible = false;
    this.lose = mesh(rohr([[-0.19, 0.04, 0.012], [-0.235, -0.02, 0.02], [-0.17, -0.09, 0.05], [-0.05, -0.115, 0.075]], 0.006), garn, this.steckt);
    this.neu = this._halter('l', -0.24, 58); this.frisch = Array.from({ length: 7 }, (_, i) => { const m = mesh(rohr([[-0.034, 0, -0.004], [-0.02, 0.006, 0.014], [0.02, -0.006, 0.014], [0.034, 0, -0.004]], 0.0085, 8), garn, this.neu); m.position.set((i % 2) * 0.012, (i - 3) * 0.036, 0); m.rotation.z = 0.5 * (i % 2 ? 1 : -1); m.visible = false; return m; });
  }
  _wickelform() { const p = [], n = 9; for (let i = 0; i <= n * 8; i++) p.push(new THREE.Vector2(0.92 + 0.08 * Math.abs(Math.sin(i / 8 * Math.PI)), (i / (n * 8) - 0.5) * 0.106)); return new THREE.LatheGeometry(p, 18); }
  _armband() {
    const g = this.band = new THREE.Group(), ort = this.F.knochen.find((q) => q.name === 'hand_l').ort; this.K.teil.hand_l.add(g); this.perlen = []; const kugeln = [], x = -0.045, start = -72, schritt = 19.5;
    for (let i = 0; i < GANZ; i++) { const sicht = i < SICHT, grad = sicht ? start + i * schritt : start + SICHT * schritt + (i - SICHT) * (360 - SICHT * schritt) / (GANZ - SICHT), o = aufArm(this.F, 'l', x, grad), zahl = sicht ? i : i - SICHT < 3 ? SICHT - 1 : 0, y = o.laengs.clone().addScaledVector(o.n, -o.laengs.dot(o.n)).normalize(), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(o.n), y, o.n)), p = o.p.clone().addScaledVector(o.n, 0.02).sub(ort); this.perlen.push({ p, q, zahl, n: o.n, innen: o.mitte.clone().sub(o.p), buch: 'AIM'[i - 2] || null, farbe: new THREE.Color(PERLEN[i % PERLEN.length]), an: 0 }); }
    this.kugel = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0285, 16, 12).scale(1, 1.05, 0.9), stoff('#ffffff', 0.3), GANZ); this.kugel.frustumCulled = false; g.add(this.kugel);
    const w = new THREE.BoxGeometry(0.052, 0.056, 0.046); for (const o of this.perlen) if (o.buch) { const m = o.netz = new THREE.Mesh(w, [0, 1, 2, 3, 4, 5].map((k) => (k === 4 ? stoff('#ffffff', 0.45, { map: buchstabe(o.buch) }) : this.klotz ??= stoff('#fff3da', 0.45)))); m.frustumCulled = false; g.add(m); }
    // der Herzanhänger hängt neben den Buchstaben
    const h = this.herz = new THREE.Mesh(herzform(), stoff('#ff4b5c', 0.3)), o = aufArm(this.F, 'l', x - 0.082, -36), y = o.laengs.clone().addScaledVector(o.n, -o.laengs.dot(o.n)).normalize(); h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(o.n), y, o.n)); h.rotateZ(Math.PI); h.position.copy(o.p).addScaledVector(o.n, 0.026).sub(ort); h.scale.setScalar(0.078); h.frustumCulled = false; g.add(h); this.herzOrt = h.position.clone();
  }
  // ein Schuss wurde gefangen: nur Ersatz, solange button.js keinen eigenen Wert „gefangen“ hat
  gefangen() { this.fang = Math.min(1, this.fang + 0.1); }
  zeigeFell(an) { for (const f of this.felle) f.visible = an; }
  // b: Zustand aus button.js; druck 0..1: er knetet seine Pfoten
  schritt(dt, b, druck = 0) {
    const B = BUTTON.flicken, u = this.u; if (!b.schutz) this.fang = 0; const fang = kl(b.gefangen ?? this.fang), leer = 1 - (b.aktiv ? 1 : kl(b.voll));
    this.leer = Math.abs(this.leer - leer) < 0.002 ? leer : zu(this.leer, leer, 7, dt); this.beule = Math.abs(this.beule - fang) < 0.002 ? fang : zu(this.beule, fang, fang > this.beule ? 12 : 5, dt); u.uLeer.value = this.leer; u.uBeule.value = Math.max(this.beule, 0.3 * druck); u.uGlut.value = 1.1 * this.beule;
    // E: die Rolle wickelt sich mit der Abklingzeit auf
    const garn = kl(1 - b.flickUhr / B.abklingen), voll = garn >= 1 && !b.flick, rad = 0.021 + 0.03 * Math.sqrt(garn); this.wickel.scale.set(rad, 1, rad); this.wickel.visible = garn > 0.01; this.schleife.visible = voll; const innen = 0.34 * this.leer * this.leer + 0.06 * this.leer - 0.1 * this.beule;
    for (const g of [this.steckt, this.rolle, this.neu]) g.position.copy(g.userData.ort).addScaledVector(g.userData.innen, innen);
    const naeht = !!b.flick; if (naeht && !this.warFlick) for (const m of this.frisch) m.visible = false; this.warFlick = naeht;
    if (naeht) {
      const t = b.flick.t, n = b.flick.t / B.dauer, H = this.K.teil.hand_r; if (this.nadel.parent !== H) H.add(this.nadel); this.nadel.position.set(-0.2, -0.13, 0.14); this.nadel.rotation.set(0.3, 0.5, 2.5 + 0.35 * Math.sin(t * 9)); this.frisch.forEach((m, i) => { m.visible = n * 7.5 > i + 0.4; });
      this.gruppe.updateMatrixWorld(true); _a.set(0.2, 0, 0); this.nadel.localToWorld(_a); this.gruppe.worldToLocal(_a); _b.set(0, (Math.min(6, n * 7) - 3) * 0.036, 0.01); this.neu.localToWorld(_b); this.gruppe.worldToLocal(_b); const l = _a.distanceTo(_b); this.faden.position.copy(_a).add(_b).multiplyScalar(0.5); this.faden.scale.set(0.006, l, 0.006); this.faden.quaternion.setFromUnitVectors(OBEN, _a.sub(_b).normalize());
    } else if (this.nadel.parent !== this.steckt) { this.steckt.add(this.nadel); this.nadel.position.copy(this.nadelOrt.p); this.nadel.quaternion.copy(this.nadelOrt.q); } else { this.nadel.position.copy(this.nadelOrt.p); this.nadel.quaternion.copy(this.nadelOrt.q); }
    this.faden.visible = naeht; this.lose.visible = !naeht;
    // Ultimate: Perle für Perle zurück in Farbe; während sie läuft, geben sie die Farbe wieder ab
    const lad = b.aktiv ? b.ultiRest / BUTTON.ulti.dauer : kl(b.ladung), bereit = !b.aktiv && lad >= 1; let bunt = 0; if (bereit && !this.warBereit) this.herzglut = 1; this.warBereit = bereit; this.herzglut = Math.max(0, this.herzglut - dt / 1.1);
    this.perlen.forEach((o, i) => {
      const an = weich(lad * SICHT - o.zahl); if (i < SICHT) bunt += an >= 0.99 ? 1 : 0; _a.copy(o.p).addScaledVector(o.innen, innen); _c.copy(BLASS).lerp(o.farbe, an).multiplyScalar(1 + 0.5 * an);
      if (o.netz) { o.netz.position.copy(_a); o.netz.quaternion.copy(o.q); o.netz.material[4].color.copy(BLASS).lerp(_c.set('#ffffff'), 0.25 + 0.75 * an); o.netz.material[4].emissive.setRGB(0.12 * an, 0.07 * an, 0.02 * an); this.kugel.setMatrixAt(i, _m.makeScale(0, 0, 0)); this.kugel.setColorAt(i, _c); }
      else { this.kugel.setMatrixAt(i, _m.compose(_a, o.q, _s.setScalar(1))); this.kugel.setColorAt(i, _c); }
    });
    this.kugel.instanceMatrix.needsUpdate = true; this.kugel.instanceColor.needsUpdate = true;
    const glanz = Math.sin(Math.PI * Math.min(1, 1 - this.herzglut)) * (this.herzglut > 0 ? 1 : 0), warm = bereit ? 1 : 0; this.herz.material.color.copy(BLASS).lerp(_c.set('#ff3d50'), 0.35 + 0.65 * weich(lad)); this.herz.material.emissive.copy(WARM).multiplyScalar(0.3 * warm + 1.1 * glanz); this.herz.scale.setScalar(0.078 * (1 + 0.25 * glanz)); this.herz.position.copy(this.herzOrt).addScaledVector(this.perlen[6].innen, innen);
    this.stand = { fuellung: 1 - this.leer, beule: this.beule, garn, schleife: voll, naeht, druck, stiche: this.frisch.filter((m) => m.visible).length, perlen: bunt, herz: glanz, warm };
  }
}
