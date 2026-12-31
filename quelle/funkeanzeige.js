// Funkes Anzeige am Gewehr und am Ärmel statt im HUD (Ich-Sicht). Zeigt nur Werte, die Regeln stehen in funke.js.
//   Display = Munition · Metall = Hitze · Klappen = R, Hitze ablassen · Zellen = Hitze bis zum Flammenwerfer · Flasche = E · Nadel im Druckmesser = Hitze · gelbe Streifen am linken Ärmel = Breach (Shift)
// „Die Bildschirmmitte gehört dem Gegner“ (Justin): alles steht still und ist so lesbar. Wird etwas bereit, kommt ein Impuls, einmal.
import * as THREE from 'three';
import { FUNKE } from './funke.js';

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z), KNAPP = 8;

// Zustand ohne Bild: alles, was die Teile zeigen. b: Brenner, w: Blaster
export function funkeStand(b, w) {
  const F = FUNKE.flasche, R = FUNKE.rutschen, frei = b.flaschenUhr <= 0 ? 1 : 0;
  return {
    text: b.weiss ? '∞' : w.laedt ? '--' : String(w.magazin).padStart(2, '0'), knapp: !b.weiss && !w.laedt && w.magazin <= KNAPP, balken: b.weiss ? b.weissUhr / FUNKE.weissglut.dauer : w.laedt ? w.fortschritt : w.magazin / w.groesse,
    hitze: b.hitze / 100, weiss: b.weiss, klappen: b.weiss || b.ablassUhr > 0 || b.stufen < FUNKE.ablassen.ab ? 0 : 0.3 + 0.7 * klemm((b.stufen - FUNKE.ablassen.ab) / (FUNKE.ueberhitzen.stufen - FUNKE.ablassen.ab)),
    zellen: b.weiss ? 6 : b.glutStand, zellenArt: b.weiss ? 'aktiv' : 'laden',   // läuft die Flamme, sind alle weiß; den Rest zeigt der Balken im Display
    flaschen: Math.max(0, frei), druck: 1 - klemm(b.flaschenUhr / F.abklingen), rest: b.flaschenUhr,
    rutscher: b.ladungen, rutscherMax: R.ladungen, rutscherLaedt: b.ladungen < R.ladungen ? 1 - klemm(b.rutschUhr / R.laden) : 0,
  };
}

// Zwei Reflexstreifen: jeder Platz (Aufladung) ist ein Stück, gezählt vom ersten Streifen links. uV: volle Plätze mit Nachkommastelle
const streifenStoff = () => new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uM: { value: V(0, 0, 0) }, uA: { value: V(1, 0, 0) }, uQ: { value: V(0, 0, 1) }, uR: { value: 0.07 }, uN: { value: 2 }, uV: { value: 2 }, uI: { value: 0 } },
  vertexShader: 'uniform vec3 uM, uA, uQ; uniform float uR; varying float vS, vU, vL; void main() { vec3 p = position - uM; vS = dot( p, uA ); vU = dot( p, uQ ) / uR * 0.5 + 0.5; vL = normalize( normalMatrix * normal ).y; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: `uniform float uN, uV, uI; varying float vS, vU, vL;
void main() {
  float erst = step( vS, 0.0 ), a = ceil( uN * 0.5 ), k = mix( uN - a, a, erst ), u = clamp( vU, 0.0, 0.999 ) * k, platz = floor( u ) + mix( a, 0.0, erst ), f = uV - platz, r = fract( u );
  vec3 c = f >= 1.0 ? vec3( 0.84, 0.62, 0.035 ) : r < f ? vec3( 0.30, 0.17, 0.015 ) : vec3( 0.035, 0.026, 0.03 );
  if ( f >= 1.0 && f < 2.0 ) c += vec3( 0.7, 0.6, 0.35 ) * uI;
  if ( k > 1.0 && min( r, 1.0 - r ) < 0.05 ) c = vec3( 0.02 );
  gl_FragColor = vec4( c * ( 0.80 + 0.22 * vL ), 1.0 );
}` });

export class Funkeanzeige {
  constructor(schuss) {
    this.schuss = schuss; this.alt = {}; this.nadel = 0; this.schub = 1; this.puls = { flasche: 0, streifen: 0 }; this.luft = 0; this.ablass = 0; this.stand = null;
    this._display(); this._flasche(); this._streifen();
  }

  _display() {
    const c = this.lc = document.createElement('canvas'); c.width = 256; c.height = 128; this.lt = new THREE.CanvasTexture(c); this.lt.colorSpace = THREE.SRGBColorSpace; this.lt.anisotropy = 4;
    const l = this.schuss.lcd; l.material.map = this.lt; l.scale.set(1.28, 1.28, 1);
  }
  _maleDisplay(s) {
    const n = Math.round(klemm(s.balken) * 16), k = s.text + s.knapp + n; if (k === this.alt.lcd) return; this.alt.lcd = k;
    const x = this.lc.getContext('2d'); x.fillStyle = '#0b0a10'; x.fillRect(0, 0, 256, 128);
    x.fillStyle = s.knapp ? '#ff8a4c' : '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 700 ${s.text.length > 2 ? 86 : 108}px Rajdhani, "Arial Narrow", Arial, sans-serif`; x.fillText(s.text, 126, 57, 232);
    for (let i = 0; i < 16; i++) { x.fillStyle = i < n ? (s.knapp ? '#ff8a4c' : '#c9ccd8') : '#262430'; x.fillRect(13 + i * 14.5, 110, 11, 9); }
    this.lt.needsUpdate = true;
  }

  // Halterung mit Druckmesser bleibt am Gewehr, die Flasche darin geht und kommt
  _flasche() {
    const T = THREE, std = (c, r, m) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), rot = std(0xb3261c, 0.42, 0.15), dunkel = std(0x211f2a, 0.6, 0.3), messing = std(0xb98a3a, 0.35, 0.65), creme = std(0xe6dac2, 0.6, 0);
    const g = this.halter = new T.Group(), f = this.tank = new T.Group(), dazu = (wo, geo, m, x, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); wo.add(o); return o; };
    const quer = (r1, r2, l, n = 18) => new T.CylinderGeometry(r1, r2, l, n).rotateZ(Math.PI / 2);
    const P = [[0, -0.062], [0.012, -0.0615], [0.0185, -0.056], [0.0205, -0.047], [0.0205, 0.040], [0.0180, 0.051], [0.0100, 0.058], [0.0068, 0.060], [0.0068, 0.068], [0, 0.068]].map(([r, y]) => new T.Vector2(r, y));
    dazu(f, new T.LatheGeometry(P, 20).rotateZ(-Math.PI / 2), rot, 0); dazu(f, quer(0.0209, 0.0209, 0.014, 20), creme, 0.022); dazu(f, quer(0.0095, 0.0095, 0.008, 8), messing, 0.071);
    for (const x of [-0.036, 0.044]) { dazu(g, quer(0.0232, 0.0232, 0.009), dunkel, x); dazu(g, new T.BoxGeometry(0.010, 0.026, 0.016), dunkel, x, 0.026, 0.006); }
    dazu(g, new T.BoxGeometry(0.094, 0.006, 0.014), dunkel, 0.004, 0.0235, 0.010);
    // Druckmesser: Zifferblatt zum Auge gedreht
    const uhr = new T.Group(), n = V(-0.50, 0.34, -0.80).normalize(), r = V(0, 1, 0).cross(n).normalize(); uhr.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r, n.clone().cross(r), n)); uhr.position.set(0.004, 0.004, -0.0275);
    dazu(uhr, new T.CylinderGeometry(0.0190, 0.0205, 0.012, 24).rotateX(Math.PI / 2), messing, 0, 0, -0.003);
    const c = this.uc = document.createElement('canvas'); c.width = c.height = 128; this.ut = new T.CanvasTexture(c); this.ut.colorSpace = T.SRGBColorSpace; this.ut.anisotropy = 4;
    this.blatt = new T.MeshBasicMaterial({ map: this.ut }); dazu(uhr, new T.CircleGeometry(0.0168, 24), this.blatt, 0, 0, 0.0034);
    this.zeiger = new T.Group(); this.zeiger.position.z = 0.0044; const z = new T.MeshBasicMaterial({ color: 0x17131f }), zg = new T.PlaneGeometry(0.0026, 0.0165); zg.translate(0, 0.0056, 0); this.zeiger.add(new T.Mesh(zg, z), new T.Mesh(new T.CircleGeometry(0.0030, 12), z)); uhr.add(this.zeiger);
    g.add(uhr, f); g.position.set(0.252, 0.033, -0.033); g.traverse((o) => { o.frustumCulled = o.castShadow = false; }); this.schuss.blaster.add(g); this.rot = rot;
  }
  _maleUhr(n) {
    if (n === this.alt.uhr) return; this.alt.uhr = n;
    const x = this.uc.getContext('2d'), w = (u) => (-0.75 + 1.5 * u - 0.5) * Math.PI, bogen = (a, b, c) => { x.strokeStyle = c; x.lineWidth = 13; x.beginPath(); x.arc(64, 64, 49, w(a), w(b)); x.stroke(); };
    x.fillStyle = '#f3ead6'; x.fillRect(0, 0, 128, 128); bogen(0, FUNKE.heiss / FUNKE.ueberhitzen.stufen, '#b9ad98'); bogen(FUNKE.heiss / FUNKE.ueberhitzen.stufen, 1, '#b3261c');
    x.strokeStyle = '#17131f'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { const a = w(i / 4), c = Math.cos(a), s = Math.sin(a); x.beginPath(); x.moveTo(64 + c * 38, 64 + s * 38); x.lineTo(64 + c * 55, 64 + s * 55); x.stroke(); }
    if (n > 1) { x.fillStyle = '#b3261c'; x.font = '700 30px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('×' + n, 64, 108); }   // Infinity: Reserveflaschen
    this.ut.needsUpdate = true;
  }

  _streifen() {
    const H = this.schuss.handL, m = this.streifen = streifenStoff(); if (!H) return;
    H.traverse((o) => { if (!o.isMesh || o.userData.art !== 'leucht') return;
      const p = o.geometry.attributes.position, L = [], A = V(-0.55, -0.72, 0.12).normalize(); for (let i = 0; i < p.count; i++) L.push(V().fromBufferAttribute(p, i));
      const mitte = L.reduce((s, v) => s.add(v), V()).divideScalar(L.length);
      // die Achse des Arms ist die Richtung, in der die beiden Ringe zusammen am schmalsten sind
      for (const v of L) v.sub(mitte); const weit = L.reduce((e, v) => e + v.lengthSq(), 0); for (let k = 0; k < 40; k++) { const B = A.clone().multiplyScalar(weit); for (const v of L) B.addScaledVector(v, -v.dot(A)); A.copy(B).normalize(); }
      const q = V(0, 0, 1).addScaledVector(A, -A.z).normalize(); m.uniforms.uM.value.copy(mitte); m.uniforms.uA.value.copy(A); m.uniforms.uQ.value.copy(q); m.uniforms.uR.value = Math.max(...L.map((v) => Math.abs(v.dot(q)))); o.material = m; });
  }

  // b: Brenner, w: Blaster
  schritt(dt, b, w) {
    const s = this.stand = funkeStand(b, w), S = this.schuss, a = this.alt, P = this.puls;
    S.lcdSichtbar(true); this._maleDisplay(s); S.hitze(s.hitze, s.weiss); S.weiss = s.weiss; S.zellen(s.zellen, s.zellenArt, dt);
    // Klappen: Stellung = Hitze; beim Ablassen ganz auf mit Dampf, dann zu
    if (b.ablassUhr > this.ablass) { S.dampfZeit = 0.55; this.stossUhr = 0.55; } this.ablass = b.ablassUhr; this.stossUhr = Math.max(0, (this.stossUhr || 0) - dt);
    this.luft += ((this.stossUhr > 0 ? 1 : 0.62 * s.klappen) - this.luft) * Math.min(1, 14 * dt); if (this.luft < 0.002) this.luft = 0; S.luft = this.luft;
    // Flasche: weg nach dem Wurf, in der letzten halben Sekunde schiebt sich von hinten eine neue hinein
    if (s.flaschen > (a.flaschen ?? s.flaschen)) P.flasche = 1; a.flaschen = s.flaschen; P.flasche = Math.max(0, P.flasche - dt * 3);
    this.schub = s.flaschen > 0 ? 1 : weich(1 - s.rest / 0.5); this.tank.visible = this.schub > 0; this.tank.position.set(-0.13 * (1 - this.schub), -0.035 * (1 - this.schub), -0.012 * (1 - this.schub));
    this.nadel += ((s.weiss ? 1 : s.hitze) - this.nadel) * Math.min(1, 10 * dt); this.zeiger.rotation.z = -(-0.75 + 1.5 * this.nadel) * Math.PI + (S.klopf || 0) * 0.16; this._maleUhr(s.flaschen); this.rot.emissive.setRGB(0.5, 0.16, 0.08).multiplyScalar(P.flasche);
    this.blatt.color.setScalar(0.82 + 0.4 * P.flasche);
    // Streifen
    if (s.rutscher > (a.rutscher ?? s.rutscher)) P.streifen = 1; a.rutscher = s.rutscher; P.streifen = Math.max(0, P.streifen - dt * 3);
    const u = this.streifen.uniforms; u.uN.value = s.rutscherMax; u.uV.value = s.rutscher + 0.97 * s.rutscherLaedt; u.uI.value = P.streifen;
  }
}
