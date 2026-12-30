// Sen, Oris Kranich, in der Ich-Sicht: sitzt ruhig links auf dem Ärmel. Mit SENBAZURU läuft Blattgold wie Tinte an ihren Falzen
// entlang; ist es voll, breitet sie einmal die Flügel aus. Persönliche Bewegungen nur außer Kampf. Reine Optik.
import * as THREE from 'three';
import { F, klemm, weich, ab, drachenbild } from './orikunst.js';
const dreh = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WEIT = 28, _c = new THREE.Color(), _p = new THREE.Vector3();

// nächste Gefahr als Winkel links (+) oder rechts (−) vom Blick, null: niemand da
export function gefahr(gegner, k, gier, weit = WEIT) {
  let best = null, wert = weit; for (const g of gegner) { if (g.leben <= 0 || g.friedlich || g.leise) continue; const l = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (l < wert) { wert = l; best = g; } }
  return best && { winkel: dreh(Math.atan2(k.x - best.k.x, k.z - best.k.z) - gier), nah: 1 - wert / weit };
}

// Ecke: [x, y, z, Goldschwelle, offene Lage?]. Schwelle 0,10 Schnabel bis 0,90 Schwanz; ab 5 wird sie nie golden
export function senForm() {
  const P = [], O = [], C = [], G = [], B = [], AUSSEN = '#A8241F', TIEF = F.dunkelrot, INNEN = '#D8574A';
  const drei = (a, b, c, farbe, s = 1) => { _c.set(farbe); const L = s > 0 ? [a, b, c] : [a, c, b]; L.forEach((q, i) => { const o = q[4] || q; P.push(q[0] * s, q[1], q[2]); O.push(o[0] * s, o[1], o[2]); C.push(_c.r, _c.g, _c.b); G.push(q[3]); B.push(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0); }); };
  const paar = (a, b, c, f) => { drei(a, b, c, f); drei(a, b, c, f, -1); }, vier = (a, b, c, d, f, f2 = f) => { paar(a, b, c, f); paar(a, c, d, f2); };
  // Körper: Brust, Rücken, Flanken, Kiel
  const br = [0, 0.03, -0.215, 0.6], bu = [0, -0.12, -0.14, 0.66], ki = [0, -0.15, 0.03, 0.74], fl = [0.14, -0.005, -0.03, 0.6], fh = [0.1, 0.0, 0.13, 0.68], ru = [0, 0.13, -0.02, 0.58], he = [0, 0.09, 0.2, 0.74], ha = [0, -0.04, 0.2, 0.8];
  paar(br, fl, bu, AUSSEN); paar(bu, fl, ki, TIEF); paar(br, ru, fl, '#BD3028'); paar(ru, fh, fl, AUSSEN); paar(ru, he, fh, '#BD3028'); paar(fl, fh, ki, TIEF); paar(fh, ha, ki, '#5d1722'); paar(fh, he, ha, TIEF);
  // Hals in vier Falten, S-förmig: [Vorderkante z, Hinterkante z, y vorn, y hinten, halbe Breite]
  const H = [[-0.205, -0.07, 0.03, 0.12, 0.062, 0.36], [-0.285, -0.18, 0.13, 0.17, 0.042, 0.31], [-0.285, -0.215, 0.245, 0.245, 0.032, 0.26], [-0.245, -0.18, 0.345, 0.35, 0.027, 0.21], [-0.275, -0.205, 0.435, 0.445, 0.026, 0.15]];
  for (let i = 0; i < 4; i++) { const [a, b] = [H[i], H[i + 1]], v = (h) => [0, h[2], h[0], h[5]], h_ = (h) => [0, h[3], h[1], h[5] + 0.03], s = (h) => [h[4], (h[2] + h[3]) / 2, (h[0] + h[1]) / 2, h[5] + 0.015]; vier(v(a), v(b), s(b), s(a), i % 2 ? TIEF : AUSSEN, '#BD3028'); vier(s(a), s(b), h_(b), h_(a), i % 2 ? '#BD3028' : TIEF); }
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
  const g = new THREE.BufferGeometry(), at = (n, L, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(L, k)); at('position', P, 3); at('color', C, 3); at('gold', G, 1); at('ecke', B, 3); g.morphAttributes.position = [new THREE.Float32BufferAttribute(O, 3)]; g.computeVertexNormals(); return g;
}
// Papier mit Fasern und hellen Falzkanten; Blattgold fließt zuerst die Kanten entlang, dann über die Flächen
export function senStoff(voll) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: 0.8 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uVoll = voll; s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute float gold; attribute vec3 ecke; varying float vGold; varying vec3 vEcke, vOrt;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\n vGold = gold; vEcke = ecke; vOrt = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `uniform float uVoll; varying float vGold; varying vec3 vEcke, vOrt;
      float sh( vec3 p ) { return fract( sin( dot( p, vec3( 12.99, 78.23, 37.72 ) ) ) * 43758.55 ); }
      float sn( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( sh( i ), sh( i + vec3( 1, 0, 0 ) ), f.x ), mix( sh( i + vec3( 0, 1, 0 ) ), sh( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( sh( i + vec3( 0, 0, 1 ) ), sh( i + vec3( 1, 0, 1 ) ), f.x ), mix( sh( i + vec3( 0, 1, 1 ) ), sh( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
      #include <common>`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      float kante = min( vEcke.x, min( vEcke.y, vEcke.z ) ), grob = sn( vOrt * 14.0 ), fein = sn( vOrt * vec3( 90.0, 190.0, 60.0 ) );
      if ( vGold < 5.0 ) {
        diffuseColor.rgb *= 0.84 + 0.3 * fein; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.80, 0.42, 0.30 ), ( 1.0 - smoothstep( 0.0, 0.035, kante ) ) * ( 0.25 + 0.55 * step( 0.62, grob ) ) );
        float ab_ = max( 0.02, vGold - 0.13 * ( 1.0 - smoothstep( 0.0, 0.16, kante ) ) + ( grob - 0.5 ) * 0.12 ), g = uVoll >= 1.0 ? 1.0 : smoothstep( ab_ - 0.012, ab_ + 0.012, uVoll ) * step( 0.01, uVoll );
        float gl = clamp( 0.42 + 0.34 * normal.y + 0.3 * normal.x + ( grob - 0.5 ) * 1.0 + ( fein - 0.5 ) * 0.25, 0.0, 1.0 ); vec3 blatt = mix( mix( vec3( 0.24, 0.075, 0.012 ), vec3( 0.66, 0.36, 0.06 ), smoothstep( 0.05, 0.5, gl ) ), vec3( 1.0, 0.76, 0.32 ), smoothstep( 0.62, 0.95, gl ) );
        blatt = mix( blatt, vec3( 0.25, 0.08, 0.02 ), ( 1.0 - smoothstep( 0.0, 0.02, kante ) ) * 0.6 ); float naht = g * ( 1.0 - smoothstep( ab_ + 0.012, ab_ + 0.05, uVoll ) ); diffuseColor.rgb = mix( diffuseColor.rgb, blatt, g ) + vec3( 0.35, 0.2, 0.04 ) * naht * step( uVoll, 0.999 );
      }`).replace('#include <emissivemap_fragment>', '').replace('#include <lights_fragment_begin>', 'totalEmissiveRadiance += diffuseColor.rgb * 0.17;\n#include <lights_fragment_begin>');
  };
  return m;
}

export class Orisen {
  constructor(nah) {
    this.voll = { value: 0 }; const m = this.m = new THREE.Mesh(senForm(), senStoff(this.voll)); m.frustumCulled = false; m.visible = false; m.updateMorphTargets(); nah.add(m);
    this.drache = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: drachenbild(), transparent: true, depthWrite: false, toneMapped: false })); this.drache.frustumCulled = false; this.drache.visible = false; nah.add(this.drache);
    this.t = this.angst = this.raus = this.ruhe = this.still = this.finger = 0; this.feier = 9; this.war = false;
  }
  schreck() { this.angst = 1; this.ruhe = this.still = 0; }
  // hand: Oris Hände (für den Platz auf dem Ärmel und die Fingerspitze); ruhig: kein Wurf, kein Laden; schau: gerade „Inspect“
  schritt(dt, z, fort, hand = null, ruhig = true, schau = false) {
    this.t += dt; const m = this.m, D = z.drache, da = z.gegner.length && gefahr(z.gegner, z.spieler.k, z.spieler.gier); this.angst = Math.max(0, this.angst - dt * 1.6); this.ruhe = ruhig && !da && !this.angst ? this.ruhe + dt : 0; this.still = this.ruhe && (z.spieler.tempo || 0) < 0.3 ? this.still + dt : 0;
    this.raus += ((fort ? 0 : 1) - this.raus) * (1 - Math.exp(-6 * dt)); m.visible = this.raus > 0.03; if (D.bereit && !this.war && !fort) this.feier = 0; this.war = D.bereit; this.feier += dt; this.voll.value = D.bereit ? 1 : klemm(D.voll); if (!m.visible) { this.drache.visible = false; return; }
    // außer Kampf schaut sie sich nach 5 s ab und zu um; wer 15 s stehen bleibt, sieht sie die Flügel strecken
    const u = this.ruhe > 5 ? (this.ruhe - 5) % 9 : 9, blick = Math.sin(ab(u, 0, 0.6) * Math.PI / 2) * (1 - ab(u, 2, 2.8)), q = this.still > 15 ? (this.still - 15) % 24 : 24, streck = ab(q, 3.4, 4.1) * (1 - ab(q, 4.6, 5.4)) * 0.45;
    const f = this.feier, auf = Math.max(ab(f, 0, 0.28) * (1 - ab(f, 0.95, 1.5)), streck); m.morphTargetInfluences[0] = auf;
    const halb = Math.tan(26 * Math.PI / 180) * 0.62 * (z.kamera.aspect || 1.78); _p.set(-halb + 0.125 + 0.05 * auf, -0.215 - 0.22 * (1 - weich(this.raus)) - 0.018 * weich(this.angst) + 0.055 * auf, -0.62);
    const am = this.finger += ((schau && hand && !this.angst ? 1 : 0) - this.finger) * (1 - Math.exp(-(schau ? 5 : 11) * dt)), k = weich(am); if (k > 0.004 && hand) { const b = hand.r; m.position.set(-0.044, -0.044, -0.222).applyQuaternion(b.quaternion).add(b.position); m.position.y += -0.034 + 0.022; m.position.z -= 0.06; _p.lerp(m.position, k); _p.y += 0.07 * Math.sin(Math.PI * k); }
    m.position.copy(_p); m.rotation.set(0.04, -0.98 + 0.75 * auf + 0.55 * blick + 0.25 * k, 0.05 * blick - 0.05 * weich(this.angst), 'YXZ'); m.scale.setScalar(0.215 - 0.05 * k); if (k > 0.05 && k < 0.95) m.morphTargetInfluences[0] = Math.max(auf, 0.8 * Math.sin(Math.PI * k));
    const d = this.drache; d.visible = f < 0.75 && f > 0.12; if (d.visible) { d.position.set(_p.x + 0.02, _p.y + 0.15, -0.72); d.scale.setScalar(0.36 + 0.05 * f); d.material.opacity = 0.9 * ab(f, 0.12, 0.26) * (1 - ab(f, 0.5, 0.75)); }
  }
}
