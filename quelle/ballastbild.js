// Ballast sichtbar: Arme in der Ego-Sicht, Stahlseil, Hakenösen, Schildkuppel, Anzeige (Schwungräder, Tempo, nächste Bremsung).
// Liest nur den Zustand aus ballast.js, entscheidet nichts. Farben und Regeln: doku/stil.md.
import * as THREE from 'three';
import { unterarm } from './ballastfigur.js';
import { BALLAST, RAEDER } from './ballast.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (t) => t * t * (3 - 2 * t);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), _hoch = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4();
const TUERKIS = new THREE.Color('#3fe0d0'), ORANGE = new THREE.Color('#ff7a1f'), GLUEH = new THREE.Color('#ffd08a'), AUS = new THREE.Color('#33281f');

const stoffe = {};
export function ballastStoff(art) {
  if (stoffe[art]) return stoffe[art];
  if (/^leucht/.test(art)) return (stoffe[art] = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  const m = stoffe[art] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: { metall: 0.3, lack: 0.38, kupfer: 0.35 }[art] || 0.75, metalness: { metall: 0.75, kupfer: 0.4 }[art] || 0.05 });
  if (art !== 'stoff') m.defines = { ...m.defines, COMIC_FIGUR: 1 };
  return m;
}

// Haltungen: Ellbogen (x nach außen, y, z), Neigung hoch, Drehung nach innen, Rolle
const RUHE = [0.43, -0.44, -0.5, 0.2, 0.1, 0], LAUF = [0.4, -0.46, -0.46, 0.34, 0.3, -0.15], HOLT = [0.5, -0.42, 0.16, 0.16, 0.04, 0.1], STOSS = [0.24, -0.33, -0.72, 0.12, 0.22, 0.5],
  LADEN = [0.47, -0.34, -0.2, 0.2, 0.06, 0.45], HIEB = [0.12, -0.3, -0.95, 0.1, 0.1, 0.8], RAMME = [0.62, -0.28, -0.62, 0.22, 1.15, 0.35], WURF = [0.4, -0.38, -0.42, 0.42, 0.14, 0], RUNTER = [0.36, -0.42, -0.6, -0.75, 0.1, 0], SCHUB = [0.42, -0.44, -0.44, 0.3, 0.3, 0.2];

export class Ballastbild {
  constructor({ schuss, scene, haken = [], handy = false }) {
    this.schuss = schuss; this.taste = !handy; this.zeit = 0; this.nr = -1; this.sitz = 9; this.hart = 0; this.stauch = 0; this.traf = 0; this.wurf = 9; this.phase = 0;
    // ---- Arme
    this.nah = new THREE.Group(); schuss.halter.add(this.nah);
    this.licht = RAEDER.map(() => new THREE.MeshBasicMaterial({ toneMapped: false }));
    const linse = new THREE.CylinderGeometry(0.021, 0.023, 0.014, 14).rotateX(Math.PI / 2 - 0.1);
    this.arme = [1, -1].map((s) => {
      const g = new THREE.Group(); g.rotation.order = 'YXZ'; this.nah.add(g);
      const innen = new THREE.Group(); innen.rotation.set(-Math.PI / 2, 0, 0); const dreh = new THREE.Group(); dreh.rotation.y = Math.PI; dreh.add(innen); dreh.scale.setScalar(0.8); g.add(dreh);
      for (const t of unterarm(s, true).fertig('arm').teile) innen.add(new THREE.Mesh(t.geo, ballastStoff(t.art)));
      this.licht.forEach((m, i) => { const l = new THREE.Mesh(linse, m); l.position.set((i - 1) * 0.056, -0.29 + (i === 1 ? 0.035 : 0), 0.232); innen.add(l); });
      const haken = new THREE.Object3D(); haken.position.set(0.232 * s, -0.6, 0.02); innen.add(haken);
      return { g, s: -s, haken, p: [...RUHE], v: [0, 0, 0, 0, 0, 0] };   // s: Seite im Bild, links −1
    });
    this.nah.traverse((o) => { o.frustumCulled = false; o.castShadow = false; });
    // ---- Welt: Seil, Haken, Ösen, Zielring, Schild
    const w = this.welt = new THREE.Group(); scene.add(w);
    const stahl = new THREE.MeshStandardMaterial({ color: 0x4a5058, roughness: 0.4, metalness: 0.7 }), gelb = new THREE.MeshStandardMaterial({ color: 0xf7b51d, roughness: 0.4, metalness: 0.1 });
    this.seil = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 6).translate(0, 0.5, 0), stahl); this.seil.frustumCulled = false; w.add(this.seil);
    this.kopf = new THREE.Group(); w.add(this.kopf);
    this.kopf.add(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8).translate(0, 0.06, 0), stahl));
    for (let i = 0; i < 3; i++) { const z = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.2, 0.05), gelb), a = i * 2.094; z.position.set(Math.cos(a) * 0.09, 0.02, Math.sin(a) * 0.09); z.rotation.set(-Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5); this.kopf.add(z); }
    this.haken = haken;
    if (haken.length) {
      const o = this.oesen = new THREE.InstancedMesh(new THREE.TorusGeometry(0.24, 0.055, 8, 18), gelb, haken.length); o.castShadow = true;
      haken.forEach((h, i) => o.setMatrixAt(i, _m.makeRotationY(i * 0.9).setPosition(h.x, h.y - 0.2, h.z))); o.computeBoundingSphere(); w.add(o);
    }
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 4, 1, Math.PI / 4), new THREE.MeshBasicMaterial({ color: TUERKIS, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide }));
    this.ring.renderOrder = 20; w.add(this.ring);
    this.kuppel = new THREE.Mesh(new THREE.SphereGeometry(2.1, 28, 14, 0, 6.2832, 0, 1.9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uAn: { value: 0 }, uTreffer: { value: 0 }, uZeit: { value: 0 }, uFarbe: { value: TUERKIS } },
      vertexShader: 'varying vec3 vP; void main() { vP = position / 2.1; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uAn, uTreffer, uZeit; uniform vec3 uFarbe; varying vec3 vP;
        void main() {
          vec2 q = vec2(atan(vP.x, vP.z) * 5.0, vP.y * 6.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = abs(fract(q) - 0.5);
          float linie = smoothstep(0.44, 0.49, max(f.x, f.y)), rand = 1.0 - smoothstep(-0.25, 0.35, vP.y), lauf = smoothstep(0.9, 1.0, sin(vP.y * 9.0 - uZeit * 5.0));
          float a = uAn * (0.05 + 0.3 * linie * (0.35 + rand) + 0.18 * rand + 0.1 * lauf + uTreffer * (0.18 + 0.5 * linie));
          gl_FragColor = vec4(uFarbe * a, 1.0);
        }` }));
    this.kuppel.frustumCulled = false; w.add(this.kuppel);
    this._anzeige();
    this.zeige(false);
  }

  zeige(an) { this.an = an; this.nah.visible = this.welt.visible = an; if (this.hud) this.hud.hidden = !an; if (!an && this.kreuz) this.kreuz.classList.remove('b-ziel', 'b-dran', 'b-rob'); }

  // ---------- Ereignisse
  ausholen(nr) { this.nr = nr; this.sitz = 0; this.hart = 0; }
  schiene(f) { this.nr = 3; this.sitz = 0; this.hart = f; }
  bremse() { this.stauch = 1; }
  werfen() { this.wurf = 0; }
  schildTreffer() { this.traf = 1; }
  // Handpunkt des Hakenwerfers in der Welt (die Arme haben ein eigenes Sichtfeld: auf das der Welt umgerechnet)
  _hand(kamera, ziel) {
    this.arme[0].haken.getWorldPosition(ziel); kamera.worldToLocal(ziel);
    const f = Math.tan(kamera.fov * Math.PI / 360) / Math.tan(this.schuss.kamera.fov * Math.PI / 360);
    ziel.x *= f; ziel.y *= f; return kamera.localToWorld(ziel);
  }

  // b: Ballast, ziel: { x, y, z, oese } oder null, zug: gezogener Roboter
  schritt(dt, b, kamera, spieler, ziel, zug) {
    this.zeit += dt; this.sitz += dt; this.wurf += dt;
    this.stauch = Math.max(0, this.stauch - dt * 2.4); this.traf = Math.max(0, this.traf - dt * 5);
    const v = b.tempo, schnell = klemm((v - 6) / 6), boden = spieler.k.boden;
    this.phase += dt * (boden ? 4 + v * 0.75 : 1.5);
    for (const A of this.arme) {
      const links = A.s < 0; let P = schnell > 0.5 ? LAUF : RUHE, hart = 11;
      if (b.aktiv) P = SCHUB;
      const F = BALLAST.faust, dran = this.nr === 3 ? !links : this.nr === 2 || (this.nr === 0) === links;
      if (dran && this.nr >= 0 && this.sitz < 0.62) {
        const aus = this.nr === 3 ? 0 : F.ausholen[this.nr];
        if (this.sitz < aus) { P = HOLT; hart = 26; } else if (this.sitz < aus + (this.nr > 1 ? 0.2 : 0.13)) { P = this.nr === 3 ? HIEB : STOSS; hart = 48; } else hart = 9;
      }
      if (b.laedt && !links) { P = LADEN; hart = 12; }
      if (b.ramme) { P = links ? RAMME : HOLT; hart = 26; }
      if ((b.seil || zug || this.wurf < 0.25) && links) { P = WURF; hart = 22; }
      if (b.sturz || this.stauch > 0.45) { P = RUNTER; hart = 24; }
      for (let i = 0; i < 6; i++) A.p[i] += (P[i] - A.p[i]) * (1 - Math.exp(-hart * dt));
      const [x, y, z, rx, ry, rz] = A.p, w = Math.sin(this.phase + (links ? 0 : Math.PI)), gang = boden ? klemm(v / 5) * (1 - 0.4 * (b.laedt ? 1 : 0)) : 0.15;
      const zitter = (b.laedt ? b.ladung * b.ladung * 0.006 : 0) + (b.aktiv ? 0.006 : 0) + klemm((v - 12) / 8) * 0.003;
      A.g.position.set(A.s * x + Math.sin(this.zeit * 71 + A.s) * zitter, y + Math.abs(w) * 0.022 * gang - spieler.senke * 0.5 - this.stauch * 0.05 + Math.sin(this.zeit * 1.7) * 0.004, z + w * (0.03 + 0.07 * schnell) * gang + Math.sin(this.zeit * 83) * zitter);
      A.g.rotation.set(rx + w * 0.05 * gang, A.s * ry, A.s * -rz + b.lage * 0.05);
      if (links && b.seil) { _a.set(b.seil.x, b.seil.y, b.seil.z); kamera.worldToLocal(_a); if (_a.z < -0.5) { A.g.rotation.y += klemm(Math.atan2(-_a.x, -_a.z) - 0.1, -0.35, 0.5) * 0.6; A.g.rotation.x += klemm(Math.atan2(_a.y, -_a.z), -0.3, 0.5) * 0.4; } }
    }
    // die drei Anzeigen auf dem Unterarm: aus, eingerastet, glühend
    this.licht.forEach((m, i) => { const an = b.rad[RAEDER[i]], f = i === 0 && !an ? b.antrieb * 0.6 : an ? 1 : 0; m.color.copy(AUS).lerp(ORANGE, f); if (b.aktiv || b.bereit) m.color.lerp(GLUEH, 0.5 + 0.5 * Math.sin(this.zeit * 14 + i * 2)); });

    // Seil: schießt in 0,08 s hinaus
    const s = b.seil || (zug && { x: zug.k.x, y: zug.k.y + zug.a.h * 0.6, z: zug.k.z });
    this.seil.visible = this.kopf.visible = !!s;
    if (s) {
      this.nah.updateWorldMatrix(true, true); this._hand(kamera, _a); _b.set(s.x, s.y, s.z).sub(_a); const l = _b.length() * klemm(this.wurf / 0.08); _b.normalize();
      this.seil.position.copy(_a); this.seil.quaternion.setFromUnitVectors(_hoch, _b); this.seil.scale.set(1, l, 1);
      this.kopf.position.copy(_a).addScaledVector(_b, l); this.kopf.quaternion.copy(this.seil.quaternion);
    }
    // Zielring: nur solange kein Seil hängt
    const r = this.ring; r.visible = !!ziel && !s;
    if (r.visible) { r.position.set(ziel.x, ziel.y, ziel.z); r.quaternion.copy(kamera.quaternion); const d = r.position.distanceTo(kamera.position); r.scale.setScalar(d * (ziel.oese ? 0.026 : 0.014)); r.material.opacity = ziel.oese ? 0.95 : 0.55; }
    // Schild
    const S = b.schild, U = this.kuppel.material.uniforms; this.kuppel.visible = !!S;
    if (S) { this.kuppel.position.set(spieler.k.x, spieler.k.y + 0.7, spieler.k.z); U.uAn.value = klemm(S.rest * 3) * (0.45 + 0.55 * S.punkte / S.voll); U.uTreffer.value = this.traf; U.uZeit.value = this.zeit; }
    this._zeige(b, ziel, zug);
  }

  // ---------- Anzeige unten in der Mitte
  _anzeige() {
    const hud = typeof document !== 'undefined' && document.getElementById('hud'); if (!hud) return;
    const el = this.hud = document.createElement('div'); el.id = 'ballast';
    const bogen = (kl) => `<path class="${kl}" pathLength="100" d="M22 74 A62 62 0 0 1 138 74"/>`;
    const rad = (i, x, y) => `<g class="rad" data-nr="${i}" transform="translate(${x} ${y})"><circle r="11.5" class="rand"/><g class="lauf"><path d="M0-8a8 8 0 0 1 7 4L0 0zM7 4a8 8 0 0 1-7 4L0 0zM-7 4a8 8 0 0 1 0-8L0 0z"/></g></g>`;
    el.innerHTML = `<svg viewBox="0 0 160 92" aria-hidden="true">${bogen('grund')}${bogen('kraft')}${bogen('tempo')}<path class="kette" d="M80 34L66 58H94z"/>${rad(0, 80, 32)}${rad(1, 65, 57)}${rad(2, 95, 57)}</svg><b></b><small>KM/H</small><em></em>`;
    hud.append(el);
    this.kreuz = document.getElementById('kreuz');
    if (this.kreuz) { const u = document.createElement('u'); u.className = 'b-klammer'; this.kreuz.append(u); }
    const q = (s) => el.querySelector(s); this.h = { zahl: q('b'), text: q('em'), tempo: q('.tempo'), kraft: q('.kraft'), rad: [...el.querySelectorAll('.rad')], lauf: [...el.querySelectorAll('.lauf')] }; this.alt = {};
    this.w = [0, 0, 0];
  }
  _setz(k, wert, tu) { if (this.alt[k] !== wert) { this.alt[k] = wert; tu(wert); } }
  _zeige(b, ziel, zug) {
    if (!this.hud) return;
    const h = this.h, v = b.tempo, max = BALLAST.ulti.max;
    this._setz('v', Math.round(v * 3.6), (x) => { h.zahl.textContent = x; });
    // hell: Tempo jetzt, dahinter die Marke, ab der er rammt
    this._setz('t', Math.round(klemm(v / BALLAST.lauf.max) * 50) * 2, (x) => { h.tempo.style.strokeDasharray = `${x} 200`; });
    this._setz('k', Math.round((1 - b.bremsUhr / BALLAST.bremse.abklingen) * 25) * 4, (x) => { h.kraft.style.strokeDasharray = `${x} 200`; });
    this._setz('zu', (b.aktiv ? 'ulti ' : b.bereit ? 'bereit ' : '') + (v >= BALLAST.ramme.ab ? 'heiss ' : '') + (b.schild ? 'schild ' : ''), (x) => { this.hud.className = x.trim(); });
    const wo = b.aktiv ? 'DERAILMENT' : b.bereit ? (this.taste ? 'Q – ' : '') + 'DERAILMENT' : b.schild ? 'SHIELD ' + Math.ceil(b.schild.punkte) : b.laedt ? 'CHARGE ' + Math.round(klemm(b.ladung) * 100) : v >= BALLAST.ramme.ab ? 'RAM' : b.bremsUhr > 0 ? '' : 'BRAKE ' + ['LOW', 'MID', 'HIGH', 'MAX'][Math.min(3, Math.floor(b.bremskraft * 4))];
    this._setz('w', wo, (x) => { h.text.textContent = x; });
    h.rad.forEach((r, i) => {
      const an = b.rad[RAEDER[i]] || b.aktiv; this._setz('r' + i, an, (x) => { r.classList.toggle('an', !!x); });
      this.w[i] = (this.w[i] + (an ? 9 : i ? 0 : b.antrieb * 6)) % 360; this._setz('d' + i, Math.round(this.w[i] / 3) * 3, (x) => { h.lauf[i].setAttribute('transform', `rotate(${x})`); });
    });
    if (this.kreuz) this._setz('z', b.seil || zug ? 'b-dran' : ziel ? 'b-ziel' : '', (x) => { this.kreuz.classList.remove('b-ziel', 'b-dran'); if (x) this.kreuz.classList.add(x); });
  }
}
