// SENBAZURU im Bild: Beschwörung (Justins Zeitplan, 30.12. 10:54), Flug, Spuren in der Stadt, Auflösung in den Schwarm. Liest nur Zustände
// aus ori.js: Kopf und Spur des Drachen, Schaden und Dauer entstehen dort und bleiben unberührt.
import * as THREE from 'three';
import { ORI } from './ori.js';
import { Senbazuru, FARBEN } from './oridrache.js';
import { form, papierStoff } from './oripapier.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, _a = V(), _b = V(), _s = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _c = new THREE.Color(), NULL = new THREE.Matrix4().makeScale(0, 0, 0), HOCH = V(0, 1, 0);
// Sekunden ab Tastendruck: Linien am Boden, Kopf entsteht, Augen, Standbild, frei; auf: so schnell wächst der Leib (m/s); weg: Auflösung
export const ABLAUF = { linien: 0.3, kopf: 0.7, augen: 0.95, tusche: 1.1, frei: 1.4, auf: 22, weg: 1.85, sitzt: 3 };
export const MENGE = { kraniche: [24, 120], partikel: [40, 200], linien: 28, binden: 60 };   // [niedrig, hoch]
export const anteil = (viele) => klemm((viele - 0.2) / 0.8), menge = (n, viele) => Math.round(MENGE[n][0] + (MENGE[n][1] - MENGE[n][0]) * anteil(viele));
const GANZ = ORI.drache.lang + 7;

const LINIEN = {   // goldene Faltlinien: aArt.x Geburt, y Dauer, z 0 Spur / 1 Kreis der Beschwörung, w Zufall
  vertexShader: 'attribute vec4 aArt; varying vec2 vU; varying vec4 vArt; void main() { vU = position.xz * 2.0; vArt = aArt; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4( position, 1.0 ); }',
  fragmentShader: `uniform float uT; varying vec2 vU; varying vec4 vArt;
    float li( float d, float b ) { float p = fwidth( d ); return 1.0 - smoothstep( b, b + p * 1.5, abs( d ) ); }
    void main() {
      float t = ( uT - vArt.x ) / vArt.y; if ( t < 0.0 || t > 1.0 ) discard; float a = 0.0, r = length( vU ), w = atan( vU.y, vU.x );
      if ( vArt.z > 0.5 ) {
        float zu = smoothstep( 0.0, 0.22, t ), k = 0.7854; float s = abs( mod( w + k * 0.5, k ) - k * 0.5 ), x = r * cos( s ), y = r * sin( s );
        a = li( y, 0.006 ) + li( x - 0.42 - y * 0.6, 0.006 ) + li( x - 0.72 + y * 0.9, 0.007 ) + li( x - 0.93, 0.008 ) + li( y - 0.27 * x, 0.004 ) * step( x, 0.72 ); a *= smoothstep( zu + 0.02, zu - 0.03, r ) * step( x, 0.94 ); a += ( 1.0 - smoothstep( 0.0, 0.05, abs( r - zu ) ) ) * ( 1.0 - zu ) * 0.9 + 0.06 * step( x, 0.93 ) * zu;
      } else {
        float z = abs( fract( vU.y * 1.5 + vArt.w ) - 0.5 ) * 0.5; a = li( vU.x - z + 0.12, 0.018 ) + li( abs( vU.x ) - 0.55 + z * 0.8, 0.01 ) + li( abs( fract( vU.y * 1.5 + vArt.w ) - 0.5 ) * 2.0 - abs( vU.x ), 0.02 ) * step( abs( vU.x ), 0.55 ) * 0.6;
        a *= smoothstep( 1.0, 0.7, abs( vU.y ) ) * smoothstep( 0.0, 0.06, t );
      }
      a = min( a, 1.0 ) * smoothstep( 1.0, 0.45, t ); if ( a < 0.01 ) discard; gl_FragColor = vec4( mix( vec3( 1.0, 0.5, 0.1 ), vec3( 1.6, 1.05, 0.42 ), a ), a * 0.9 );
      #include <colorspace_fragment>
    }`,
};
// Standbild: Tusche vom Rand, rote Bewegungslinien, Goldakzente; alle strömen vom Kopf des Drachen weg
const STRICHE = {
  vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
  fragmentShader: `uniform vec2 uOrt; uniform float uStark, uBild, uSeite; varying vec2 vP;
    float h( float n ) { return fract( sin( n * 91.7 + uBild * 13.1 ) * 43758.5 ); }
    float keil( float w, float n, float ab, float breit, float r, float saat ) { float x = w * n, i = floor( x ), f = abs( fract( x ) - 0.5 ), z = h( i + saat ), von = ab + z * 0.75; float b = breit * h( i + saat + 7.0 ) * smoothstep( von, von + 0.9, r ); return step( 0.42, h( i + saat + 3.0 ) ) * ( 1.0 - smoothstep( b, b + 0.06, f ) ) * step( von, r ); }
    void main() {
      vec2 d = ( vP - uOrt ) * vec2( uSeite, 1.0 ); float r = length( d ), w = atan( d.y, d.x ) / 6.2832 + 0.5;
      float tu = keil( w, 64.0, 0.75, 0.5, r, 1.0 ), ro = keil( w, 90.0, 0.55, 0.32, r, 41.0 ), go = keil( w, 38.0, 0.7, 0.09, r, 83.0 );
      vec4 c = vec4( 0.0 ); if ( ro > 0.4 ) c = vec4( 0.62, 0.025, 0.02, 0.92 ); if ( tu > 0.4 ) c = vec4( 0.012, 0.006, 0.02, 0.96 ); if ( go > 0.4 ) c = vec4( 1.0, 0.55, 0.12, 1.0 );
      c.a *= uStark; if ( c.a < 0.01 ) discard; gl_FragColor = c;
      #include <colorspace_fragment>
    }`,
};

export class Oriulti {
  // welt/nah: Gruppen in der Welt und vor der Kamera; blatt(p, v, dauer, rot, größe, farbe): ein Blatt aus dem gemeinsamen Vorrat
  constructor({ welt, nah, viele, blatt }) {
    Object.assign(this, { viele, blatt, t: 99, endeT: 99, zeit: 0, flucht: [], frei: 0, linieNr: 0, rot: null, sitzT: 99, gier: 0, sturm: 0 }); this.quelle = V(); this.p = V(); this.d = V(); this.spur = []; this.letzte = V(1e6, 0, 0); this.biss = 0;
    this.D = new Senbazuru(welt, viele());
    const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), M = new THREE.ShaderMaterial({ ...LINIEN, uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false });
    const L = this.linien = new THREE.InstancedMesh(geo, M, MENGE.linien); this.lArt = new THREE.InstancedBufferAttribute(new Float32Array(MENGE.linien * 4).fill(-99), 4); geo.setAttribute('aArt', this.lArt); L.frustumCulled = false; L.visible = false; welt.add(L);
    const B = this.binden = new THREE.InstancedMesh(form('blatt'), papierStoff({ schein: 0.25 }), MENGE.binden); B.frustumCulled = false; B.visible = false; for (let i = 0; i < MENGE.binden; i++) B.setColorAt(i, _c.set([FARBEN.elfenbein, FARBEN.elfenbein, FARBEN.zinnober][i % 3])); welt.add(B); this.gebunden = new Map();
    const S = this.striche = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...STRICHE, uniforms: { uOrt: { value: new THREE.Vector2() }, uStark: { value: 0 }, uBild: { value: 0 }, uSeite: { value: 1.78 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); S.frustumCulled = false; S.renderOrder = 99; S.visible = false; nah.add(S);
    // Sen: fliegt voraus und setzt sich am Ende wieder auf die Schulter
    const rot = papierStoff({ schlag: 9, schein: 0.3 }); rot.color.set(0xff4a36); this.sen = new THREE.Mesh(form('kranich'), rot); this.sen.frustumCulled = false; this.sen.visible = false; nah.add(this.sen);
  }
  get aktiv() { return this.t < 90 || this.endeT < 90 || this.sitzT < 90 || this.flucht.length > 0; }
  beginne(k, gier) { this.t = 0; this.endeT = this.sitzT = 99; this.quelle.set(k.x, k.y, k.z); this.gier = gier; this.flucht.length = 0; this.rot = null; this.frei = 0; this.gebunden.clear(); this.letzte.set(1e6, 0, 0); this.sofort = true; this.linie(k.x, k.y + 0.03, k.z, gier, 11, 2.6, 1, ABLAUF.linien); this.D.U.uSicht.value = 0; this.D.U.uForm.value = 0; }
  ende(D) { this.endeT = 0; this.t = 99; this.frei = 0; this.p.set(D.p.x, D.p.y, D.p.z); this.d.set(D.d.x, D.d.y, D.d.z); this.spur = D.spur.map((q) => ({ x: q.x, y: q.y, z: q.z })); }
  raeume() { this.t = this.endeT = this.sitzT = 99; this.flucht.length = 0; this.rot = null; this.sturm = 0; this.gebunden.clear(); this.lArt.array.fill(-99); this.lArt.needsUpdate = true; for (const o of [this.D.G, this.linien, this.binden, this.striche, this.sen]) o.visible = false; }
  linie(x, y, z, gier, gross, dauer, art, spaeter = 0) { const i = this.linieNr = (this.linieNr + 1) % MENGE.linien; this.linien.setMatrixAt(i, _m.compose(_a.set(x, y, z), _q.setFromAxisAngle(HOCH, gier), _s.set(gross, 1, gross))); this.linien.instanceMatrix.needsUpdate = true; this.lArt.setXYZW(i, this.zeit + spaeter, dauer, art, (i * 0.37) % 1); this.lArt.needsUpdate = true; }

  // setz(p, v, g, rot): ein Kranich in dieser Runde. z: Zustand aus oribild.js
  schritt(dt, z, setz) {
    const D = z.drache, A = ABLAUF, U = this.D.U, n = menge('kraniche', this.viele()); this.zeit += dt; this.linien.material.uniforms.uT.value = this.zeit; this.sturm = 0; if (D.an) this.t += dt; if (this.endeT < 90) this.endeT += dt;
    const t = this.t, fliegt = D.an, geht = !fliegt && this.endeT < A.weg; this.D.G.visible = false; this.linien.visible = this.aktiv;
    if (fliegt || geht) {
      if (fliegt) { this.p.set(D.p.x, D.p.y, D.p.z); this.d.set(D.d.x, D.d.y, D.d.z); this.spur = D.spur; }
      else {   // er richtet sich auf und steigt, während er von hinten vergeht
        this.d.y = Math.min(this.d.y + 1.5 * dt, 0.85); this.d.normalize(); this.p.addScaledVector(this.d, (9 - 3 * this.endeT) * dt); const v = this.spur[0]; if (!v || Math.hypot(this.p.x - v.x, this.p.y - v.y, this.p.z - v.z) > 0.28) { this.spur.unshift({ x: this.p.x, y: this.p.y, z: this.p.z }); if (this.spur.length > 130) this.spur.pop(); }
      }
      const e = this.endeT, sicht = fliegt ? klemm((t - A.tusche - 0.1) * A.auf, 0, GANZ) : GANZ * (1 - weich((e - 0.15) / 1.3)), kopf = fliegt ? weich((t - A.kopf) / (A.tusche - A.kopf)) : 1 - weich((e - 1.3) / 0.5), still = t >= A.tusche && t < A.frei;
      const beisst = this.biss = Math.max(0, this.biss - dt * 1.6), rest = fliegt ? D.rest : 0, zieht = fliegt ? klemm(1 - rest / 0.9) : 1; if (fliegt) { let s = 0; for (const w of D.summe.values()) s += w; if (s > (this.alt || 0) + 0.5) this.biss = 1; this.alt = s; }
      const uhr = still ? Math.floor(this.zeit * 10) / 10 : this.zeit; this.D.G.visible = kopf > 0.01; U.uT.value = uhr; U.uForm.value = kopf >= 0.999 ? 1 : kopf; U.uSicht.value = sicht; U.uAufloesen.value = 1; U.uAuge.value = fliegt ? weich((t - A.augen) * 7) * (still ? 1.6 : 1) : 1; U.uTusche.value = still ? 1 : 0; U.uGold.value = zieht; U.uWelle.value = fliegt ? GANZ * (1 - zieht) : -2;
      const bruell = fliegt ? weich((t - A.tusche + 0.06) * 9) * (1 - weich((t - 2.1) * 1.6)) : weich(e * 4) * 0.7; U.uKiefer.value = -(0.1 + 0.05 * Math.sin(uhr * 2.3) + 0.5 * Math.max(bruell, beisst * (0.55 + 0.45 * Math.sin(uhr * 15)))); U.uBein.value.set(-0.15 + 1.15 * weich(beisst * 1.5), -0.25 - 0.3 * beisst); U.uOffen.value = 1 + 0.5 * beisst + 1.4 * zieht;
      // Kopf: er entsteht mit Blick zurück zu Ori, reißt dann herum und schießt los
      const zurueck = fliegt ? 1 - weich((t - 1.28) / 0.42) : 0, kurve = klemm(this.gierVor === undefined ? 0 : Math.sin(Math.atan2(this.d.x, this.d.z) - this.gierVor) / Math.max(dt, 0.004) * 0.22, -0.6, 0.6); this.gierVor = Math.atan2(this.d.x, this.d.z); this.roll = (this.roll || 0) + (kurve - (this.roll || 0)) * Math.min(1, 5 * dt);
      this.D.lege(this.p, this.spur, uhr, 1); this.D.richteKopf(dt, this.d, { nick: zurueck * 0.12 + Math.sin(uhr * 2.1) * 0.07 + (geht ? 0.16 * weich(e * 1.5) : 0.1 * bruell), dreh: 2.6 * zurueck + Math.sin(uhr * 1.7) * 0.12, roll: this.roll + Math.sin(uhr * 1.3) * 0.08, sofort: this.sofort }); this.sofort = false; this.D.kopf.scale.setScalar(this.D.gross * (fliegt ? 1 + 0.35 * (1 - weich((t - A.frei) / 0.7)) : 1));   // beim Erscheinen größer, damit man das Gesicht liest
      this._kraniche(dt, z, setz, n, sicht, kopf); this._umgebung(dt, z, fliegt && t > A.kopf);
      if (geht) this._loese(n, sicht, kopf);
      if (geht && !this.rot && e > 1.55) this.rot = { p: this.p.clone(), v: V(this.d.x * 4, 5, this.d.z * 4), t: 0 };
    } else if (this.endeT < 90 && !this.rot) this.endeT = 99;
    this._schwarm(dt, z, setz); this._gebunden(dt, z); this._vorn(dt, z, t);
  }
  // Beschwörung: Spirale um Ori, von dort auf die Bahn und in den Kopf; später Geleit, das sich löst und wieder anschließt
  _kraniche(dt, z, setz, n, sicht, kopf) {
    if (!z.drache.an) return; const t = this.t, T = this.zeit, Q = this.quelle, A = ABLAUF; if (t < A.linien) return;
    for (let i = 0; i < n; i++) {
      const start = A.linien + (i % 7) * 0.03, auf = klemm((t - start) / 0.5), w = i * 2.399 + t * 5.5, r = 1.7 + (i % 5) * 0.45 + auf * 0.6; _a.set(Q.x + Math.cos(w) * r, Q.y + 0.1 + auf * (1.2 + (i % 9) * 0.55), Q.z + Math.sin(w) * r); _b.set(-Math.sin(w), 0.5, Math.cos(w));
      const ueber = weich((t - 0.55 - (i % 6) * 0.05) / 0.42); let g = 0.62 * weich((t - start) * 7);
      if (ueber > 0) {
        const amKopf = i % 5 < 2, s = amKopf ? -1.6 + (i % 11) * 0.42 : 1 + ((i * 0.618) % 1) * (ORI.drache.lang - 1), atem = Math.sin(T * 0.9 + i * 1.7), frei = i % 4 === 0, ww = i * 2.399 + T * (i % 2 ? 1.5 : -1.1);
        const weite = amKopf ? 1.5 + (1 - kopf) * 1.6 + (frei ? 0.9 + atem * 0.9 : 0) : 1.5 + (frei ? 0.8 + 1.3 * Math.max(0, atem) : 0.2) + (i % 3) * 0.2; this.D.ort(s, Math.cos(ww) * weite, Math.sin(ww) * weite, _s, _b); _a.lerp(_s, ueber);
        const schon = amKopf ? kopf : klemm((sicht - s) * 0.7); g = g * (1 - ueber) + ueber * (frei ? 0.6 : 0.85 * (1 - schon)); if (g < 0.02) continue;   // die übrigen sind Teil des Leibes geworden
      }
      g *= weich((_a.distanceTo(z.kamera.position) - 1.2) / 1.6); if (g < 0.02) continue; setz(_a, _b, g, i % 11 === 0);
    }
  }
  _loese(n, sicht, kopf) {
    const soll = Math.round(n * (0.8 * (1 - sicht / GANZ) + 0.2 * (1 - kopf))); while (this.frei < soll) { const i = this.frei++, s = i < n * 0.8 ? GANZ * (1 - i / (n * 0.8)) : -1 + (i % 5) * 0.5, w = i * 2.399; this.D.ort(s, Math.cos(w) * 0.9, Math.sin(w) * 0.9, _a, _b); this.flucht.push({ p: _a.clone(), v: V(Math.cos(w) * 2.4, 2 + (i % 4) * 0.6, Math.sin(w) * 2.4), t: 0, l: 3.4 + (i % 5) * 0.35, g: 0.8 + (i % 4) * 0.16, w, rot: i % 13 === 5 }); if (i % 2) this.blatt(_a, _b.set(Math.cos(w) * 2, 2.5, Math.sin(w) * 2), 1.8, i % 6 === 1, 0.3); }
  }
  _schwarm(dt, z, setz) {   // steigt in einer weiten Spirale in den Himmel
    for (let i = this.flucht.length - 1; i >= 0; i--) { const s = this.flucht[i]; s.t += dt; if (s.t > s.l) { this.flucht.splice(i, 1); continue; } const w = s.w + s.t * 1.6, f = 1 - Math.exp(-1.6 * dt); s.v.x += (Math.cos(w) * 5.5 - s.v.x) * f; s.v.z += (Math.sin(w) * 5.5 - s.v.z) * f; s.v.y += (8.5 - s.v.y) * f; s.p.addScaledVector(s.v, dt); setz(s.p, s.v, s.g * weich(s.t * 5 + 0.2) * weich((s.l - s.t) * 1.6), s.rot); }
    const R = this.rot, S = z.spieler.k; if (!R) return; R.t += dt; _b.set(S.x - R.p.x, S.y + 1.9 - R.p.y, S.z - R.p.z); const l = _b.length(); if (l < 1.6 || R.t > 7) { this.rot = null; this.endeT = 99; this.sitzT = 0; return; }
    const tempo = Math.min(24, 5 + R.t * 11, 5 + l * 1.4); _b.multiplyScalar(tempo / l); _b.y += Math.sin(R.t * 3) * 1.6 * klemm(l / 8); R.v.lerp(_b, Math.min(1, 3.4 * dt)); if (l < 5) R.v.lerp(_b, Math.min(1, 8 * dt)); R.p.addScaledVector(R.v, dt); setz(R.p, R.v, 0.62, true); if (Math.random() < dt * 14) this.blatt(R.p, _s.set(0, -0.2, 0), 0.8, false, 0.06, FARBEN.gold);
  }
  // Spuren in der Stadt: Linien auf dem Boden, Zeitungen, Laub; sturm 0..1 für Markisen und Bäume
  _umgebung(dt, z, an) {
    const k = this.p, S = z.spieler.k; if (!an) return; this.sturm = klemm(1.25 - Math.hypot(k.x - S.x, k.z - S.z) / 45);
    if (Math.hypot(k.x - this.letzte.x, k.z - this.letzte.z) > 2.6) {
      this.letzte.set(k.x, 0, k.z); const u = z.raum.strahl(k.x, k.y, k.z, 0, -1, 0, 9); this.boden = u ? k.y - u.t : null; if (u && !(z.wasser && z.wasser(k.x, k.z))) this.linie(k.x, this.boden + 0.03, k.z, Math.atan2(this.d.x, this.d.z), 4.4, 2.6, 0);
    }
    const viel = menge('partikel', this.viele()) / 3; if (this.boden !== null && this.boden !== undefined) for (let i = viel * dt * (0.5 + Math.random()); i > 0; i--) { if (i < 1 && Math.random() > i) break; const w = Math.random() * 6.28, r = 1 + Math.random() * 2.6, zeitung = Math.random() < 0.55; _a.set(k.x + Math.cos(w) * r - this.d.x * 2, this.boden + 0.15, k.z + Math.sin(w) * r - this.d.z * 2); this.blatt(_a, _b.set(this.d.x * 5 + Math.cos(w) * 3, 3 + Math.random() * 4.5, this.d.z * 5 + Math.sin(w) * 3), 1.6, false, zeitung ? 0.42 : 0.12, zeitung ? [0xd9d2c0, 0xc9c4b8, 0xe6dfcd][(Math.random() * 3) | 0] : 0xf0dcae); }
    for (const b of z.baeume || []) { const l = Math.hypot(b.x - k.x, b.z - k.z); if (l > 9 || Math.random() > dt * viel * 0.35 * (1.2 - l / 9)) continue; const w = Math.random() * 6.28, r = Math.random() * 1.8; this.blatt(_a.set(b.x + Math.cos(w) * r, b.y + 3.6 + Math.random() * 2.4, b.z + Math.sin(w) * r), _b.set(this.d.x * 4 + Math.cos(w), 1 + Math.random() * 2, this.d.z * 4 + Math.sin(w)), 2.4, false, 0.2, [0xd98a2f, 0xe8a838, 0xc9622f, 0x8fa03f][(Math.random() * 4) | 0]); }
  }
  // Getroffene Gegner: Papierstreifen winden sich um sie
  _gebunden(dt, z) {
    const D = z.drache, G = this.gebunden, B = this.binden, je = 10; if (D.an) for (const [g, w] of D.summe) if (g.leben > 0) { const q = G.get(g) || { alt: 0, t: 0, an: 0 }; if (w > q.alt) { q.alt = w; q.t = 1.1; } G.set(g, q); }
    let n = 0; for (const [g, q] of G) { q.t -= dt; q.an += ((q.t > 0 && g.leben > 0 ? 1 : 0) - q.an) * Math.min(1, 9 * dt); if (q.an < 0.03 && q.t <= 0) { G.delete(g); continue; } if (n + je > MENGE.binden) continue; for (let i = 0; i < je; i++) { const w = this.zeit * 5 + i * 1.257, r = g.a.r + 0.22 + (1 - q.an) * 1.2, y = g.k.y + g.a.h * ((i / je + this.zeit * 0.35) % 1); _q.setFromEuler(_e.set(Math.PI / 2 - 0.2, -w - Math.PI / 2, 0.35, 'YXZ')); B.setMatrixAt(n++, _m.compose(_a.set(g.k.x + Math.cos(w) * r, y, g.k.z + Math.sin(w) * r), _q, _s.set(r * 1.25 * q.an, 1, 0.17 * q.an))); } }
    B.visible = n > 0; B.count = Math.max(1, n); if (n) B.instanceMatrix.needsUpdate = true;
  }
  // vor der Kamera: der rote Kranich und das Standbild
  _vorn(dt, z, t) {
    this.sen.geometry = form(this.sitzT > 0.5 && this.sitzT < 90 ? 'kranichsitz' : 'kranich');
    const S = this.sen, A = ABLAUF, m = this.striche.material.uniforms, still = z.drache.an && t >= A.tusche - 0.02 && t < A.frei && z.spieler.wackeln !== false; this.striche.visible = still;
    if (still) { _a.copy(this.p).project(z.kamera); m.uOrt.value.set(klemm(_a.x, -0.5, 0.5), klemm(_a.y, -0.4, 0.5)); m.uStark.value = 1 - weich((t - A.frei + 0.05) * 20); m.uBild.value = Math.floor(t * 12); m.uSeite.value = z.kamera.aspect || 1.78; }
    if (z.drache.an && t < 0.85) {   // Sen fliegt als Erste los: von der Schulter vor die Hände und voraus
      const h = weich(t / 0.4), f = weich((t - 0.3) / 0.5); S.visible = true; S.position.set(-0.52 + 0.52 * h, -0.1 + 0.09 * Math.sin(Math.PI * h) + 0.14 * f, -0.62 - 0.12 * h - 2.6 * f); S.rotation.set(0.1 + 0.3 * f, -0.9 * Math.sin(Math.PI * h), -0.5 * Math.sin(Math.PI * h)); S.scale.setScalar(0.24 * weich(t * 14) * (1 - weich((t - 0.72) * 8)));
    } else if (this.sitzT < A.sitzt) {   // kommt von oben links, setzt sich auf die Schulter, legt die Flügel an
      const s = this.sitzT += dt, h = weich(s / 0.55), zu = weich((s - 0.55) * 4), ab = weich((s - A.sitzt + 0.5) * 2), schau = weich((s - 1.1) * 4) * (1 - weich((s - 1.9) * 4)); S.visible = true; S.position.set(-0.62 + 0.28 * h, 0.4 - 0.44 * h + 0.018 * Math.sin(klemm((s - 0.5) * 3) * Math.PI) - 0.3 * ab, -0.72 + 0.16 * h); S.rotation.set(0.5 * (1 - h), -1.25 + 0.9 * schau, 0.12 * Math.sin(s * 2) * zu); S.scale.setScalar(0.2 + 0.05 * zu);
    } else { S.visible = false; if (this.sitzT < 90) this.sitzT = 99; }
  }
}
