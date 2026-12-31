// Sen, Oris Kranich, in der Ich-Sicht: klebt nicht am Sichtfeld, sondern fliegt selbst (dreht Ori sich, bleibt sie in der Welt stehen und
// kommt nach) und hält sich meist links unten auf, die Mitte bleibt frei (Justin, 31.12.). Ab und zu eine Runde um ihn. Mit SENBAZURU läuft Blattgold wie Tinte an ihren Falzen entlang; ist es voll,
// kommt sie sofort ins Bild und breitet einmal die Flügel aus. Reine Optik.
import * as THREE from 'three';
import { F, klemm, weich, ab, drachenbild } from './orikunst.js';
const dreh = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WEIT = 28, _c = new THREE.Color(), _p = new THREE.Vector3();

// nächste Gefahr als Winkel links (+) oder rechts (−) vom Blick, null: niemand da
export function gefahr(gegner, k, gier, weit = WEIT) {
  let best = null, wert = weit; for (const g of gegner) { if (g.leben <= 0 || g.friedlich || g.leise) continue; const l = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (l < wert) { wert = l; best = g; } }
  return best && { winkel: dreh(Math.atan2(k.x - best.k.x, k.z - best.k.z) - gier), nah: 1 - wert / weit };
}

// Zwei Formen zum Überblenden: 0 ausgebreitet, 1 Flügel oben. Ecke: [x, y, z, Goldschwelle, offene Lage?]. Schwelle 0,10 Schnabel bis 0,90 Schwanz; ab 5 wird sie nie golden
export function senForm() {
  const P = [], O = [], H = [], C = [], G = [], B = [], AUSSEN = '#A8241F', TIEF = F.dunkelrot, INNEN = '#D8574A';
  const drei = (a, b, c, farbe, s = 1) => { _c.set(farbe); const L = s > 0 ? [a, b, c] : [a, c, b]; L.forEach((q, i) => { const o = q[4] || q; P.push(q[0] * s, q[1], q[2]); O.push(o[0] * s, o[1], o[2]); H.push(o[0] * s, o[1] + (q[4] ? Math.max(0, o[0] - 0.05) * 0.95 : 0), o[2]); C.push(_c.r, _c.g, _c.b); G.push(q[3]); B.push(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0); }); };
  const paar = (a, b, c, f) => { drei(a, b, c, f); drei(a, b, c, f, -1); }, vier = (a, b, c, d, f, f2 = f) => { paar(a, b, c, f); paar(a, c, d, f2); };
  // Körper: Brust, Rücken, Flanken, Kiel
  const br = [0, 0.03, -0.215, 0.6], bu = [0, -0.12, -0.14, 0.66], ki = [0, -0.15, 0.03, 0.74], fl = [0.14, -0.005, -0.03, 0.6], fh = [0.1, 0.0, 0.13, 0.68], ru = [0, 0.13, -0.02, 0.58], he = [0, 0.09, 0.2, 0.74], ha = [0, -0.04, 0.2, 0.8];
  paar(br, fl, bu, AUSSEN); paar(bu, fl, ki, TIEF); paar(br, ru, fl, '#BD3028'); paar(ru, fh, fl, AUSSEN); paar(ru, he, fh, '#BD3028'); paar(fl, fh, ki, TIEF); paar(fh, ha, ki, '#5d1722'); paar(fh, he, ha, TIEF);
  // Hals in vier Falten, S-förmig: [Vorderkante z, Hinterkante z, y vorn, y hinten, halbe Breite]
  const HA = [[-0.205, -0.07, 0.03, 0.12, 0.062, 0.36], [-0.285, -0.18, 0.13, 0.17, 0.042, 0.31], [-0.285, -0.215, 0.245, 0.245, 0.032, 0.26], [-0.245, -0.18, 0.345, 0.35, 0.027, 0.21], [-0.275, -0.205, 0.435, 0.445, 0.026, 0.15]];
  for (let i = 0; i < 4; i++) { const [a, b] = [HA[i], HA[i + 1]], v = (h) => [0, h[2], h[0], h[5]], h_ = (h) => [0, h[3], h[1], h[5] + 0.03], s = (h) => [h[4], (h[2] + h[3]) / 2, (h[0] + h[1]) / 2, h[5] + 0.015]; vier(v(a), v(b), s(b), s(a), i % 2 ? TIEF : AUSSEN, '#BD3028'); vier(s(a), s(b), h_(b), h_(a), i % 2 ? '#BD3028' : TIEF); }
  // Kopf: Haube, Wangen, Schnabel
  const s = [0.03, 0.448, -0.27, 0.12], st = [0, 0.492, -0.3, 0.12], nk = [0, 0.47, -0.2, 0.14], kn = [0, 0.415, -0.275, 0.13], sw = [0.013, 0.445, -0.36, 0.1], so = [0, 0.462, -0.362, 0.1], su = [0, 0.43, -0.358, 0.1], sp = [0, 0.415, -0.5, 0.08]; paar(nk, st, s, '#BD3028'); paar(nk, s, kn, TIEF); vier(st, so, sw, s, '#BD3028', AUSSEN); vier(s, sw, su, kn, AUSSEN); paar(so, sp, sw, '#2b2029'); paar(sw, sp, su, '#171219');
  paar([0.0275, 0.464, -0.312, 9], [0.025, 0.453, -0.332, 9], [0.0305, 0.449, -0.308, 9], F.tusche); paar([0.0275, 0.464, -0.312, 9], [0.0305, 0.449, -0.308, 9], [0.0305, 0.456, -0.288, 9], F.tusche);
  // Flügel in vier Lagen, die längste oben; Außenseite tiefrot, Innenseite hellrot. Zweite Lage: ausgebreitet
  for (let i = 3; i >= 0; i--) {
    const x = 0.122 + 0.011 * (3 - i), f = (t) => 0.42 + t * 0.13, a = [x - 0.03, 0.115 - 0.026 * i, -0.13 + 0.03 * i, f(0), [0.05, 0.1 - 0.01 * i, -0.13 + 0.07 * i]], sp_ = [x + 0.03 - 0.012 * i, 0.235 - 0.085 * i, 0.33 - 0.05 * i, 0.4, [0.74 - 0.13 * i, 0.27 - 0.045 * i, 0.03 + 0.11 * i]], m = [x + 0.03, 0.125 - 0.055 * i, 0.12, f(0.9), [0.36 - 0.05 * i, 0.2 - 0.03 * i, -0.1 + 0.1 * i]], u = [x + 0.008, -0.01 - 0.028 * i, 0.13 - 0.01 * i, f(0.6), [0.07, 0.08 - 0.015 * i, 0.05 + 0.06 * i]];
    paar(a, sp_, m, i % 2 ? AUSSEN : '#8E1F22'); paar(a, m, u, i % 2 ? TIEF : AUSSEN); paar(m, sp_, u, TIEF);
    const zu = (q) => [q[0] - 0.006, q[1], q[2], q[3], [q[4][0], q[4][1] - 0.008, q[4][2]]]; paar(zu(a), zu(m), zu(sp_), INNEN); paar(zu(a), zu(u), zu(m), INNEN); paar(zu(m), zu(u), zu(sp_), '#C24338');
  }
  // Schwanz: zwei Lagen
  paar([0, 0.09, 0.17, 0.78], [0, 0.2, 0.42, 0.9], [0.05, 0.03, 0.17, 0.82], AUSSEN); paar([0.05, 0.03, 0.17, 0.82], [0, 0.2, 0.42, 0.9], [0, 0, 0.19, 0.88], TIEF); paar([0, 0.05, 0.18, 0.8], [0.03, 0.1, 0.44, 0.9], [0.05, 0, 0.17, 0.84], '#BD3028');
  // rotes Herz auf der Brust, bleibt rot
  paar([0, 0.0, -0.212, 9], [0.03, 0.026, -0.2, 9], [0.046, 0.004, -0.178, 9], '#E23A2C'); paar([0, 0.0, -0.212, 9], [0.046, 0.004, -0.178, 9], [0, -0.058, -0.18, 9], '#E23A2C');
  // Striche auf dem rechten Flügel: goldene Naht im Zickzack und drei kleine Schriftzeichen
  const auf = (t, v) => { const a = [0.128, 0.115, -0.13], b = [0.186, 0.235, 0.33], c = [0.186, 0.125, 0.12], q = [0.05, 0.1, -0.13], r = [0.74, 0.27, 0.03], w = [0.36, 0.2, -0.1], n = (A, B_, C_, h) => A.map((k, i) => k + (B_[i] - k) * t + (C_[i] - k) * v + (i === (h ? 1 : 0) ? 0.005 : 0)); return [...n(a, b, c), 0, n(q, r, w, 1)]; };
  const strich = (p, q, d, farbe, g) => { const n = [-(q[1] - p[1]), q[0] - p[0]], l = Math.hypot(...n) || 1, x = n[0] / l * d, y = n[1] / l * d, e = (r, s) => { const v = auf(r[0] + x * s, r[1] + y * s); v[3] = g; return v; }, [a, b, c, k] = [e(p, 1), e(q, 1), e(q, -1), e(p, -1)]; for (const [u, v, w] of [[a, b, c], [a, c, k]]) { drei(u, v, w, farbe); drei(u, w, v, farbe); } };
  const N = [[0.1, 0.62], [0.2, 0.5], [0.24, 0.58], [0.34, 0.38], [0.39, 0.46], [0.52, 0.24], [0.6, 0.27], [0.72, 0.1]]; N.slice(1).forEach((q, i) => strich(N[i], q, 0.014, F.gold, 9)); for (const [x, y] of [[0.08, 0.24], [0.2, 0.18], [0.32, 0.12]]) { strich([x, y], [x + 0.07, y - 0.01], 0.007, F.tusche, 9); strich([x + 0.035, y - 0.05], [x + 0.03, y + 0.07], 0.007, F.tusche, 9); strich([x + 0.03, y + 0.03], [x + 0.075, y + 0.06], 0.006, F.tusche, 9); }
  const g = new THREE.BufferGeometry(), at = (n, L, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(L, k)); at('position', P, 3); at('color', C, 3); at('gold', G, 1); at('ecke', B, 3); g.morphAttributes.position = [new THREE.Float32BufferAttribute(O, 3), new THREE.Float32BufferAttribute(H, 3)]; g.computeVertexNormals(); return g;
}
// Papier mit Fasern und hellen Falzkanten; Blattgold fließt zuerst die Kanten entlang, dann über die Flächen
export function senStoff(voll, rand = { value: 0 }) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: 0.8 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uVoll = voll; s.uniforms.uRand = rand; s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute float gold; attribute vec3 ecke; varying float vGold; varying vec3 vEcke, vOrt;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\n vGold = gold; vEcke = ecke; vOrt = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `uniform float uVoll, uRand; varying float vGold; varying vec3 vEcke, vOrt;
      float sh( vec3 p ) { return fract( sin( dot( p, vec3( 12.99, 78.23, 37.72 ) ) ) * 43758.55 ); }
      float sn( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( sh( i ), sh( i + vec3( 1, 0, 0 ) ), f.x ), mix( sh( i + vec3( 0, 1, 0 ) ), sh( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( sh( i + vec3( 0, 0, 1 ) ), sh( i + vec3( 1, 0, 1 ) ), f.x ), mix( sh( i + vec3( 0, 1, 1 ) ), sh( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
      #include <common>`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      float kante = min( vEcke.x, min( vEcke.y, vEcke.z ) ), grob = sn( vOrt * 14.0 ), fein = sn( vOrt * vec3( 90.0, 190.0, 60.0 ) );
      if ( vGold < 5.0 ) {
        float rand_ = ( 1.0 - smoothstep( 0.0, 0.045, kante ) ) * step( 0.42, grob ) * uRand;
        diffuseColor.rgb *= 0.84 + 0.3 * fein; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.80, 0.42, 0.30 ), ( 1.0 - smoothstep( 0.0, 0.035, kante ) ) * ( 0.25 + 0.55 * step( 0.62, grob ) ) );
        float ab_ = max( 0.02, vGold - 0.13 * ( 1.0 - smoothstep( 0.0, 0.16, kante ) ) + ( grob - 0.5 ) * 0.12 ), g = uVoll >= 1.0 ? 1.0 : smoothstep( ab_ - 0.012, ab_ + 0.012, uVoll ) * step( 0.01, uVoll );
        float gl = clamp( 0.42 + 0.34 * normal.y + 0.3 * normal.x + ( grob - 0.5 ) * 1.0 + ( fein - 0.5 ) * 0.25, 0.0, 1.0 ); vec3 blatt = mix( mix( vec3( 0.24, 0.075, 0.012 ), vec3( 0.66, 0.36, 0.06 ), smoothstep( 0.05, 0.5, gl ) ), vec3( 1.0, 0.76, 0.32 ), smoothstep( 0.62, 0.95, gl ) );
        blatt = mix( blatt, vec3( 0.25, 0.08, 0.02 ), ( 1.0 - smoothstep( 0.0, 0.02, kante ) ) * 0.6 ); float naht = g * ( 1.0 - smoothstep( ab_ + 0.012, ab_ + 0.05, uVoll ) ); diffuseColor.rgb = mix( diffuseColor.rgb, blatt, g ) + vec3( 0.35, 0.2, 0.04 ) * naht * step( uVoll, 0.999 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0, 0.72, 0.24 ), rand_ );
      }`).replace('#include <emissivemap_fragment>', '').replace('#include <lights_fragment_begin>', 'totalEmissiveRadiance += diffuseColor.rgb * 0.17;\n#include <lights_fragment_begin>');
  };
  return m;
}

// Rundflug als Punkte [x, y, z, Sekunden bis dorthin]: x und y im Bild (±1 = Rand), z Abstand. |x| über 1,2 heißt: hinter Ori vorbei.
// Das mittlere Drittel und die Anzeigen an den Händen bleiben frei.
const SITZ = [-0.86, -0.76, -0.62], hinter = [0, 0, 0, 0];
const RUNDEN = {
  gross: [[-0.8, -0.36, -0.66, 0.9], [-0.78, 0.02, -0.8, 1.1], [-0.74, 0.28, -0.95, 1.1], [-1.35, 0.2, -0.75, 0.7], hinter, [1.2, 0.1, -0.8, 0.45], [0.76, 0.2, -0.95, 0.9], [0.7, 0.02, -0.9, 1.2], [0.78, -0.12, -0.8, 1], [1.35, -0.25, -0.75, 0.7], hinter, [-1.2, -0.1, -0.75, 0.45], [-0.82, -0.3, -0.72, 0.9]],
  links: [[-0.82, -0.4, -0.66, 0.8], [-0.76, -0.02, -0.85, 1.1], [-1.35, 0.05, -0.8, 0.8], hinter, [-1.2, -0.35, -0.72, 0.45], [-0.84, -0.4, -0.68, 0.8]],
  nah: [[-0.8, -0.38, -0.65, 0.8], [-0.78, -0.05, -0.76, 0.9], [-0.76, -0.28, -0.68, 0.9]],
};
const TAN = Math.tan(26 * Math.PI / 180), _z = new THREE.Vector3(), _n = new THREE.Vector3(), _k = new THREE.Vector3(), _q = new THREE.Quaternion(), _i = new THREE.Quaternion(), _s = new THREE.Vector3();

export class Orisen {
  constructor(nah) {
    this.voll = { value: 0 }; this.rand = { value: 0 }; this.auf = 1; const m = this.m = new THREE.Mesh(senForm(), senStoff(this.voll, this.rand)); m.frustumCulled = false; m.visible = false; m.updateMorphTargets(); nah.add(m);
    this.drache = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: drachenbild(), transparent: true, depthWrite: false, toneMapped: false })); this.drache.frustumCulled = false; this.drache.visible = false; nah.add(this.drache);
    this.p = new THREE.Vector3(-0.42, -0.215, -0.62); this.v = new THREE.Vector3(); this.kamQ = null; this.kamP = new THREE.Vector3(); this.weg = []; this.t = this.angst = this.finger = this.flug = this.roll = this.phase = 0; this.pause = 3; this.nr = 0; this.gier = -0.98; this.feier = 9; this.fest = 0; this.war = this.los = false; this.auftrag = null; this.kurve = null;
  }
  schreck() { this.angst = 1; }
  // ---------- Schnittstelle für einen Angriff (Gameplay): die Bahn setzt aus, Sen fliegt in `dauer` Sekunden zum Weltpunkt (Objekt mit
  // x, y, z; es wird jedes Bild neu gelesen, ein laufender Gegner geht also), bleibt `halt` Sekunden und kommt über den Bildrand zurück.
  // Reine Optik: Treffer und Zeiten zählt das Spiel. Liefert false, solange sie schon unterwegs oder mit dem Drachen fort ist.
  fliegZu(punkt, dauer = 0.5, halt = 0.1) { if (this.auftrag || this.los) return false; this.auftrag = { punkt, dauer, halt, t: 0, von: this.p.clone() }; this.kurve = null; this.weg = []; return true; }
  // bricht den Auftrag ab, sie kehrt sofort zurück
  zurueck() { if (this.auftrag) this.auftrag.t = 1e3; }
  get unterwegs() { return !!this.auftrag; }
  // ----------
  // was die Kamera seit dem letzten Bild gedreht und zurückgelegt hat, macht Sen nicht mit: sie bleibt in der Welt. Vom Weg nur ein
  // Fünftel (sie fliegt ja mit ihm mit)
  _loese(kamera) {
    kamera.updateMatrixWorld(); kamera.matrixWorld.decompose(_k, _q, _s); if (this.kamQ && !this.los && this.kurve !== 'fort') {
      _i.copy(_q).invert(); _s.copy(this.kamP).sub(_k).applyQuaternion(_i).multiplyScalar(0.2).clampLength(0, 0.012); _i.multiply(this.kamQ); this.p.applyQuaternion(_i).add(_s); this.v.applyQuaternion(_i); if (this.a) this.a.applyQuaternion(_i);
      _s.set(0, 0, -1).applyQuaternion(_i); this.gier += Math.atan2(-_s.x, -_s.z);
    } else this.kamQ = new THREE.Quaternion(); this.kamQ.copy(_q); this.kamP.copy(_k);
  }
  _ort(q, seit, ziel) { return ziel.set(q[0] * TAN * -q[2] * seit, q[1] * TAN * -q[2], q[2]); }
  // nächste Runde; aufs Geratewohl leicht versetzt, damit keine der anderen gleicht
  _starte(name) { this.kurve = name; this.weg = RUNDEN[name].map((q) => (q === hinter ? q : [q[0] + (Math.abs(q[0]) < 1 ? 0.05 : 0.1) * (Math.random() - 0.5), q[1] + 0.14 * (Math.random() - 0.5), q[2], q[3] * (0.9 + 0.35 * Math.random())])); this.weg.push([...SITZ, 0.9]); this.s = 0; this.a = this.b = null; }
  // hand: Oris Hände (für die Fingerspitze); ruhig: kein Wurf, kein Laden; schau: gerade „Inspect“; fort: Sen ist der Drache
  // faehig: { bereit: E geladen, ziel: wen E jetzt faltet }: sie ist zugleich Oris Anzeige für E
  schritt(dt, z, fort, hand = null, ruhig = true, schau = false, faehig = {}) {
    this.t += dt; this._loese(z.kamera); const m = this.m, D = z.drache, seit = z.kamera.aspect || 1.78, S = z.spieler, kampf = !ruhig || !!(z.gegner.length && gefahr(z.gegner, S.k, S.gier)); this.angst = Math.max(0, this.angst - dt * 1.6); if (!ruhig) this.kampfUhr = 0; this.kampfUhr = (this.kampfUhr ?? 9) + dt;
    if (!fort) this.voll.value = D.bereit ? 1 : klemm(D.voll); else if (!this.m.visible) this.voll.value = 0;
    // der Drache beginnt: hinaus über den linken Rand. Ist er vorbei, kommt sie von oben links zurück
    if (fort && !this.los) { this.los = true; this.auftrag = null; this.weg = [[-0.86, 0.1, -0.7, 0.3], [-1.5, 0.75, -0.8, 0.35]]; this.kurve = 'fort'; this.a = this.b = null; } if (!fort && this.los) { this.los = false; this.p.set(-0.75, 0.42, -0.8); this.v.set(0.5, -0.4, 0); this.weg = [[-0.88, 0.3, -0.85, 0.5], [-0.9, -0.3, -0.7, 0.7], [...SITZ, 0.6]]; this.kurve = 'heim'; this.a = this.b = null; this.pause = 4; }
    // Q ist bereit: sofort ins Bild und auf den Ärmel, dort ihr einmaliger Moment; danach bleibt sie bis Q in Sichtweite
    if (D.bereit && !this.war && !fort) { this.fest = 1; if (Math.abs(this.p.x) > TAN * -this.p.z * seit * 1.15 || this.p.x > 0) { this._ort([-1.2, -0.45, -0.66], seit, this.p); this.v.set(0.6, 0, 0); } if (this.kurve || this.auftrag) { this.auftrag = null; this.weg = [[...SITZ, 0.32]]; this.kurve = 'heim'; this.a = this.b = null; } } this.war = D.bereit;
    let sitzt = false; const ziel = _z, A = this.auftrag;
    if (A) {   // Auftrag: Weltpunkt im Blickfeld, hinter der Kamera am Rand vorbei
      A.t += dt; _n.copy(A.punkt).applyMatrix4(z.kamera.matrixWorldInverse); const fern = Math.min(6.5, Math.max(0.7, -_n.z)), f = TAN / Math.tan((z.kamera.fov || 72) * Math.PI / 360); if (_n.z > -0.3) _n.set(Math.sign(_n.x || -1) * 2, 0.2, -0.7); else _n.set(_n.x / -_n.z * fern * f, _n.y / -_n.z * fern * f, -fern);
      const u = weich(A.t / A.dauer); ziel.copy(A.von).lerp(_n, u); ziel.y += 0.12 * Math.sin(Math.PI * u); if (A.t > A.dauer + A.halt) { this.auftrag = null; this.kurve = 'heim'; this.weg = [[-0.9, 0.1, -1, 0.5], [-0.9, -0.35, -0.7, 0.5], [...SITZ, 0.5]]; this.a = this.b = null; this.pause = 3; }
    } else if (this.kurve) {
      if (!this.b) { this.b = this.weg.shift(); this.a = this.p.clone(); this.s = 0; if (this.b === hinter) { const n = this.weg[0]; this.p.set(Math.sign(n[0]) * 1.4 * TAN * 0.7 * seit, 0, 0.5); this.v.set(0, 0, 0); this.b = this.weg.shift(); this.a.copy(this._ort(this.b, seit, _n)); } }
      this.s += dt / Math.max(0.05, this.b[3]); ziel.copy(this.a).lerp(this._ort(this.b, seit, _n), klemm(this.s)); if (this.s >= 1) { this.b = null; if (!this.weg.length) { if (this.kurve !== 'fort') this.kurve = null; else this.weg = [[-1.6, 0.9, -0.8, 1]]; } }
    } else {   // Schweben links unten, nie auf derselben Stelle; im Q-bereit-Moment ruhig auf dem Platz am Ärmel
      sitzt = true; const t = this.t; this._ort(this.fest > 0 || this.feier < 4 ? SITZ : [-0.85 + 0.07 * Math.sin(0.55 * t) + 0.02 * Math.sin(1.4 * t + 1), -0.66 + 0.1 * Math.sin(0.41 * t + 2) + 0.03 * Math.sin(1.6 * t), -0.76 + 0.06 * Math.sin(0.29 * t)], seit, ziel); ziel.y -= 0.018 * weich(this.angst); this.pause -= dt; if (this.fest > 0 || schau || faehig.ziel) this.pause = Math.max(this.pause, 1.5); if (this.pause <= 0 && this.angst <= 0 && this.feier > 1.6) { this._starte(D.bereit ? 'nah' : kampf || ++this.nr % 3 ? 'links' : 'gross'); this.pause = kampf ? 8 + 4 * Math.random() : 7 + 5 * Math.random(); } }
    // weich hinterher: sie hat Masse
    const alt = _n.copy(this.p), k = A ? 16 : sitzt ? 9 : this.kurve === 'heim' || this.kurve === 'fort' ? 9 : 4.5; if (dt > 0) { this.v.addScaledVector(ziel.sub(this.p), k * k * dt).multiplyScalar(Math.exp(-1.9 * k * dt)); this.p.addScaledVector(this.v, dt); }
    // Leine: beim Schweben nie in die Mitte, nie weit hinaus; hinter der Kamera kommt sie von links zurück
    if (sitzt) { if (this.p.z > -0.3) { this._ort([-1.25, -0.5, -0.72], seit, this.p); this.v.set(0, 0, 0); } this.p.z = klemm(this.p.z, -1.05, -0.55); const r = TAN * -this.p.z; this.p.x = klemm(this.p.x, -1.2 * seit * r, -0.66 * seit * r); this.p.y = klemm(this.p.y, -0.95 * r, 0.3 * r); }
    const nah = sitzt && (this.fest > 0 || this.feier < 4) && this.v.length() < 0.2; this.flug += ((nah ? 0 : 1) - this.flug) * (1 - Math.exp(-(nah ? 7 : 9) * dt)); if (this.fest > 0 && nah && !this.kurve) { this.fest = 0; this.feier = 0; } this.feier += dt;
    const f = this.feier, auf = ab(f, 0, 0.28) * (1 - ab(f, 0.95, 1.5)), F_ = this.flug, rand = TAN * -this.p.z * seit; let x = this.p.x; if (!A && this.kurve !== 'fort' && Math.abs(x) < rand * 0.6) x = rand * 0.6 * Math.sign(this.p.x); _p.set(x + 0.05 * auf, this.p.y + 0.055 * auf + 0.006 * F_ * Math.sin(this.phase - 1), this.p.z); m.visible = this.p.z < -0.2 && Math.abs(x) < rand * 1.45;
    // gemächlicher Flügelschlag in Gruppen, dazwischen gleitet sie
    const eile = A || this.kurve === 'heim' || this.kurve === 'fort', kraft = eile ? 1 : ab(Math.sin(this.t * 1.9) + 1.6 * klemm(this.v.y * 6, -0.6, 1), -0.2, 0.5); this.phase += dt * (eile ? 17 : 8); const frei = !A && !this.kurve && !D.bereit && !faehig.ziel, falt = frei ? weich(Math.sin(Math.PI * ab(this.t % 11, 9.2, 11))) : 0;   // ab und zu legt sie die Flügel zusammen
    this.auf += ((faehig.bereit === false ? 0.68 : 1) - this.auf) * (1 - Math.exp(-5 * dt)); this.rand.value += ((faehig.ziel ? 0.9 : faehig.bereit ? 0.3 : 0) - this.rand.value) * (1 - Math.exp(-7 * dt));
    const schlag = (0.12 + (eile ? 0.62 : 0.42) * Math.sin(this.phase) * kraft) * F_ * (1 - falt) * this.auf, w = Math.max(F_ * (1 - 0.6 * falt) * this.auf, auf);
    // Flugrichtung, Neigung in die Kurve
    const sx = this.p.x - alt.x, sy = this.p.y - alt.y, sz = this.p.z - alt.z, l = Math.hypot(sx, sz) / Math.max(dt, 1e-4), Z = faehig.ziel && !A && !this.kurve ? _n.set(faehig.ziel.k.x, faehig.ziel.k.y + faehig.ziel.a.h * 0.6, faehig.ziel.k.z).applyMatrix4(z.kamera.matrixWorldInverse).sub(this.p) : null,
      soll = Z ? Math.atan2(-Z.x, -Z.z) : F_ > 0.35 && l > 0.05 && !(sitzt && this.v.length() < 0.25) ? Math.atan2(-sx, -sz) : -0.98 + 0.75 * auf + 0.14 * Math.sin(0.8 * this.t), d = dreh(soll - this.gier) * (1 - Math.exp(-6 * dt)); this.gier += d; this.roll += (klemm(d / Math.max(dt, 1e-4) * 0.16, -0.6, 0.6) * F_ - this.roll) * (1 - Math.exp(-6 * dt));
    const am = this.finger += ((schau && hand && !this.angst ? 1 : 0) - this.finger) * (1 - Math.exp(-(schau ? 5 : 11) * dt)), q = weich(am); if (q > 0.004 && hand) { const b = hand.r; m.position.set(-0.044, -0.044, -0.222).applyQuaternion(b.quaternion).add(b.position).add(b.parent.position); m.position.y += 0.022; _p.lerp(m.position, q); _p.y += 0.07 * Math.sin(Math.PI * q); m.visible = true; }
    const w2 = Math.max(w, q > 0.05 && q < 0.95 ? 0.8 * Math.sin(Math.PI * q) : 0) * (1 - (q > 0.95 ? 1 : 0)); m.morphTargetInfluences[0] = w2 - schlag; m.morphTargetInfluences[1] = schlag; m.position.copy(_p); m.rotation.set(0.04 + klemm(sy / Math.max(dt, 1e-4) * 0.7, -0.4, 0.45) * F_, q > 0.5 ? this.gier + dreh(-0.73 - this.gier) * q : this.gier, this.roll - 0.05 * weich(this.angst), 'YXZ'); m.scale.setScalar(0.175 + 0.015 * q);
    const dr = this.drache; dr.visible = m.visible && f < 0.75 && f > 0.12; if (dr.visible) { dr.position.set(_p.x + 0.02, _p.y + 0.15, -0.72); dr.scale.setScalar(0.36 + 0.05 * f); dr.material.opacity = 0.9 * ab(f, 0.12, 0.26) * (1 - ab(f, 0.5, 0.75)); }
  }
}
