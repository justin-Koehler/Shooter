// Bild zum Bosskampf: Energiewand der Arena, Warnkreise am Boden, Druckwellen, Strahl, Posen und Glut des Kolosses.
import * as THREE from 'three';
import { bolzenNetz } from './schuss.js';
import { ANGRIFFE } from './boss.js';

const WAND_V = `
varying vec2 vQ; varying vec3 vW;
void main() { vQ = uv; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const WAND_F = `
uniform float uZeit, uHoch, uStark; uniform vec3 uFarbe;
varying vec2 vQ; varying vec3 vW;
float h( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
void main() {
  float y = vQ.y;
  if ( y > uHoch ) discard;
  // Sechseck-Muster, das langsam nach oben zieht
  vec2 p = vec2( vQ.x * 96.0, y * 14.0 - uZeit * 0.35 );
  vec2 q = vec2( p.x + p.y * 0.5, p.y * 0.866 );
  vec2 f = fract( q ) - 0.5;
  float kante = smoothstep( 0.42, 0.5, max( abs( f.x ), abs( f.y ) ) );
  float funkel = step( 0.985, h( floor( q ) + floor( uZeit * 2.0 ) ) );
  float streif = pow( 0.5 + 0.5 * sin( vQ.x * 380.0 + uZeit * 3.0 + y * 30.0 ), 24.0 );
  float boden = exp( - y * 9.0 ), oben = smoothstep( uHoch, uHoch - 0.25, y );
  float rand = smoothstep( uHoch - 0.02, uHoch, y ) * 2.0;
  float a = ( 0.07 + kante * 0.32 + funkel * 0.8 + streif * 0.25 + boden * 0.9 ) * oben + rand;
  a *= uStark;
  gl_FragColor = vec4( uFarbe * a, 1.0 );
}`;

// Bodenmarken: Warnkreise (füllen sich bis zum Einschlag) und Ringe der Druckwellen
const MARKE_V = `
attribute vec4 aM; attribute vec4 aD;
varying vec2 vQ; varying vec4 vD;
void main() {
  vQ = position.xy; vD = aD;
  vec3 w = vec3( aM.x + position.x * aM.z, aM.w, aM.y + position.y * aM.z );
  gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 );
}`;
const MARKE_F = `
uniform float uZeit;
varying vec2 vQ; varying vec4 vD;
void main() {
  float d = length( vQ );
  if ( d > 1.0 || vD.w < 0.001 ) discard;
  vec3 rot = vec3( 1.0, 0.16, 0.05 ), gelb = vec3( 1.0, 0.62, 0.15 );
  float a = 0.0; vec3 c = rot;
  if ( vD.y < 0.5 ) {
    // Warnkreis: Rand, gefüllte Scheibe wächst mit dem Fortschritt, Pulsieren
    float rand = smoothstep( 0.9, 0.97, d ) * smoothstep( 1.0, 0.98, d );
    float voll = step( d, vD.x ) * ( 0.18 + 0.25 * smoothstep( vD.x - 0.08, vD.x, d ) );
    float raster = 0.06 * step( 0.5, fract( ( vQ.x + vQ.y ) * 6.0 ) );
    a = ( rand * 1.6 + voll + raster * step( d, 0.97 ) ) * ( 0.75 + 0.25 * sin( uZeit * 18.0 ) );
    c = mix( gelb, rot, vD.x );
  } else {
    // Ring der Druckwelle (vD.x = Ringbreite im Verhältnis zum Radius)
    float r = 1.0 - d;
    a = smoothstep( vD.x, 0.0, r ) * 2.4 + smoothstep( 0.35, 0.0, r ) * 0.25;
    c = mix( gelb, vec3( 1.0, 0.9, 0.7 ), smoothstep( vD.x * 0.6, 0.0, r ) );
  }
  gl_FragColor = vec4( c * a * vD.w, 1.0 );
}`;

const BAND_F = `
uniform float uA; varying vec2 vQ;
void main() {
  float a = smoothstep( 1.0, 0.0, vQ.y ) * uA * ( 0.6 + 0.4 * sin( vQ.x * 200.0 ) );
  gl_FragColor = vec4( vec3( 1.0, 0.55, 0.18 ) * a * 2.0, 1.0 );
}`;

const N_MARKE = 16;

export class Bossbild {
  constructor(scene, schuss) {
    this.scene = scene; this.schuss = schuss; this.zeit = 0;
    // Arena-Wand
    this.uW = { uZeit: { value: 0 }, uHoch: { value: 0 }, uStark: { value: 1 }, uFarbe: { value: new THREE.Color(1.0, 0.55, 0.16) } };
    this.wand = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 128, 1, true), new THREE.ShaderMaterial({
      uniforms: this.uW, vertexShader: WAND_V, fragmentShader: WAND_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    this.wand.frustumCulled = false; this.wand.visible = false; this.wand.renderOrder = 6;
    scene.add(this.wand);
    this.hoch = 0;
    // Bodenmarken
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 2, 1, 0, 3, 2]);
    this.aM = new THREE.InstancedBufferAttribute(new Float32Array(N_MARKE * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aD = new THREE.InstancedBufferAttribute(new Float32Array(N_MARKE * 4), 4).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aM', this.aM); g.setAttribute('aD', this.aD); g.instanceCount = N_MARKE;
    this.uM = { uZeit: { value: 0 } };
    this.marken = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.uM, vertexShader: MARKE_V, fragmentShader: MARKE_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }));
    this.marken.frustumCulled = false; this.marken.renderOrder = 5;
    scene.add(this.marken);
    this.warn = [];     // { x, z, r, t, dauer }
    // senkrechte Bänder der Druckwellen (damit man sieht, dass man springen muss)
    this.baender = [];
    for (let k = 0; k < 4; k++) {
      const u = { uA: { value: 0 } };
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.1, 96, 1, true), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: BAND_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      m.visible = false; m.frustumCulled = false; m.renderOrder = 6; m.u = u;
      scene.add(m); this.baender.push(m);
    }
    // Strahl
    this.strahl = bolzenNetz(3, [1.0, 0.18, 0.06], 7);
    scene.add(this.strahl.netz);
    this.strahlLicht = new THREE.PointLight(0xff3010, 0, 26, 1.5); scene.add(this.strahlLicht);
    this.glut = new THREE.PointLight(0xff6a1a, 0, 22, 1.6); scene.add(this.glut);
  }

  // Ankündigung eines Großangriffs
  warnung(e) {
    if (e.art === 'strahl') return;   // der Strahl zeigt sich als Ziellinie
    this.warn.push({ x: e.x, z: e.z, r: e.r, t: 0, dauer: e.dauer, art: e.art });
  }

  leeren() { this.warn.length = 0; this.hoch = 0; this.wand.visible = false; for (const b of this.baender) b.visible = false; }

  // Pose und Glut eines Bosses (aus Kampfbild, nach der normalen Laufpose)
  pose(b, o, T, dt) {
    const g = b.g, a = b.angriff, z = b.zustand;
    o.userData.knie = (o.userData.knie || 0) + ((z === 'taumelt' ? 1 : 0) - (o.userData.knie || 0)) * Math.min(1, 5 * dt);
    const kn = o.userData.knie;
    if (kn > 0.01) {
      if (T.rumpf) T.rumpf.rotation.z = -0.55 * kn;
      if (T.bein_l) T.bein_l.rotation.z = 1.0 * kn; if (T.schenkel_l) T.schenkel_l.rotation.z = -1.6 * kn;
      if (T.bein_r) T.bein_r.rotation.z = 0.35 * kn; if (T.schenkel_r) T.schenkel_r.rotation.z = -1.1 * kn;
      if (T.arm_l) T.arm_l.rotation.z = -0.6 * kn; if (T.arm_r) T.arm_r.rotation.z = -0.4 * kn;
      o.position.y -= 1.35 * kn;
    }
    const bruellt = z === 'auftritt' || z === 'phasenwechsel';
    if (bruellt) {
      const p = 0.5 + 0.5 * Math.sin(this.zeit * 9);
      if (T.arm_l) T.arm_l.rotation.x = -0.9 - p * 0.1; if (T.arm_r) T.arm_r.rotation.x = 0.9 + p * 0.1;
      if (T.rumpf) T.rumpf.rotation.z = 0.2;
      if (T.kopf) T.kopf.rotation.z = 0.3;
    } else { if (T.arm_l) T.arm_l.rotation.x = 0; if (T.arm_r) T.arm_r.rotation.x = 0; if (T.kopf) T.kopf.rotation.z = 0; }
    if (a && z !== 'taumelt') {
      const A = ANGRIFFE[a.art], p = a.schritt === 'warn' ? 1 - Math.max(0, a.t) / A.warn : 1;
      if (a.art === 'stampf' && a.schritt === 'warn' && T.bein_r) { T.bein_r.rotation.z = Math.sin(p * Math.PI / 2) * 1.0; if (T.rumpf) T.rumpf.rotation.z = 0.15 * p; }
      if (a.art === 'sprung') {
        if (a.schritt === 'warn') { o.position.y -= 0.9 * p; if (T.arm_l) T.arm_l.rotation.z = -1.2 * p; if (T.arm_r) T.arm_r.rotation.z = -1.2 * p; if (T.bein_l) T.bein_l.rotation.z = 0.7 * p; if (T.bein_r) T.bein_r.rotation.z = 0.7 * p; if (T.schenkel_l) T.schenkel_l.rotation.z = -1.2 * p; if (T.schenkel_r) T.schenkel_r.rotation.z = -1.2 * p; }
        else if (a.schritt === 'flug') { if (T.arm_l) T.arm_l.rotation.z = 2.4; if (T.arm_r) T.arm_r.rotation.z = 2.4; if (T.bein_l) T.bein_l.rotation.z = 0.5; if (T.schenkel_l) T.schenkel_l.rotation.z = -0.9; }
      }
      if (a.art === 'welle' && a.schritt === 'warn') { if (T.arm_l) T.arm_l.rotation.z = 2.6 * p; if (T.arm_r) T.arm_r.rotation.z = 2.6 * p; if (T.rumpf) T.rumpf.rotation.z = 0.2 * p; }
      if (a.art === 'strahl' && T.arm_r) { T.arm_r.rotation.z = 1.25; if (T.unterarm_r) T.unterarm_r.rotation.z = 0.0; }
    }
    // Kern glüht: im Taumeln hell und flackernd (Ziel!), in Phase 2 rot
    if (o.userData.kernMat) {
      const c = o.userData.kernMat.color, f = z === 'taumelt' ? 2.6 + Math.sin(this.zeit * 22) * 0.8 : b.phase === 2 ? 1.7 + Math.sin(this.zeit * 6) * 0.3 : 1.2;
      if (b.phase === 2) c.setRGB(1.0 * f, 0.22 * f, 0.08 * f); else c.setRGB(1.0 * f, 0.48 * f, 0.1 * f);
    }
    // in Phase 2 sprühen Funken aus den Schultern, und es raucht
    if (b.phase === 2 && Math.random() < dt * 14) {
      const s = this.schuss, h = g.a.h;
      const seite = Math.random() < 0.5 ? -1 : 1, cg = Math.cos(g.gier), sg = Math.sin(g.gier);
      const p = new THREE.Vector3(g.k.x + cg * seite * 1.5, g.k.y + h * 0.78, g.k.z - sg * seite * 1.5);
      s.funkenWurf(p, { x: 0, y: 1, z: 0 }, 2, [1.0, 0.45, 0.12], 3);
      if (this.rauch) this.rauch.puff(p.x, p.y + 0.3, p.z, 1.2, 0.2, 'rauch');
    }
  }

  schritt(dt, bosse, arena, kamera) {
    this.zeit += dt; this.uW.uZeit.value = this.zeit; this.uM.uZeit.value = this.zeit;
    // Wand hebt sich, wenn die Arena zu ist, und sinkt, wenn sie aufgeht
    const soll = arena && arena.zu ? 1 : 0;
    this.hoch += (soll - this.hoch) * Math.min(1, (soll ? 1.6 : 0.9) * dt);
    this.wand.visible = !!arena && this.hoch > 0.01;
    if (arena) {
      this.wand.position.set(arena.x, 8, arena.z); this.wand.scale.set(arena.r, 16, arena.r);
      this.uW.uHoch.value = this.hoch;
      const p2 = bosse.some((b) => b.phase === 2);
      this.uW.uFarbe.value.lerp(p2 ? new THREE.Color(1.0, 0.16, 0.06) : new THREE.Color(1.0, 0.55, 0.16), Math.min(1, 2 * dt));
      // nah an der Wand leuchtet sie stärker (Warnung: hier geht es nicht weiter)
      const d = arena.r - Math.hypot(kamera.position.x - arena.x, kamera.position.z - arena.z);
      this.uW.uStark.value = 0.8 + Math.max(0, 1 - d / 6) * 1.4;
    }
    // Bodenmarken
    let n = 0;
    const setze = (x, z, r, y, fort, art, a) => { if (n >= N_MARKE) return; this.aM.setXYZW(n, x, z, r, y); this.aD.setXYZW(n, fort, art, 0, a); n++; };
    if (arena && this.hoch > 0.01) setze(arena.x, arena.z, arena.r, 0.06, 0.012, 1, this.hoch * 0.8);
    for (let k = this.warn.length - 1; k >= 0; k--) {
      const w = this.warn[k]; w.t += dt;
      if (w.t > w.dauer + 0.15) { this.warn.splice(k, 1); continue; }
      if (w.art === 'welle') continue;     // die Welle selbst ist die Warnung (Band + Ring)
      setze(w.x, w.z, w.r, 0.07, Math.min(1, w.t / w.dauer), 0, Math.min(1, (w.dauer + 0.15 - w.t) * 6));
    }
    let nb = 0;
    for (const b of bosse) {
      for (const w of b.wellen) {
        setze(w.x, w.z, w.r, 0.08, 1.4 / w.r, 1, Math.min(1, (w.max - w.r) / 6));
        const m = this.baender[nb++];
        if (m) { m.visible = true; m.position.set(w.x, 0.55, w.z); m.scale.set(w.r, 1, w.r); m.u.uA.value = Math.min(1, (w.max - w.r) / 6); }
      }
    }
    for (; nb < this.baender.length; nb++) this.baender[nb].visible = false;
    for (let k = n; k < N_MARKE; k++) this.aD.setW(k, 0);
    this.aM.needsUpdate = this.aD.needsUpdate = true;
    // Strahl: Ziellinie in der Ankündigung, dann der Strahl selbst
    const S = this.strahl;
    let ns = 0, licht = 0, glut = 0;
    for (const b of bosse) {
      const a = b.angriff, g = b.g, k = g.k;
      if (b.phase === 2) { glut = Math.max(glut, 1); this.glut.position.set(k.x, k.y + g.a.h * 0.7, k.z); }
      if (!a || a.art !== 'strahl' || b.zustand === 'taumelt') continue;
      const A = ANGRIFFE.strahl, w = a.schritt === 'warn' ? a.w0 : a.w;
      const ox = k.x - Math.sin(g.gier) * 1.6, oz = k.z - Math.cos(g.gier) * 1.6, oy = k.y + g.a.h * 0.62;
      const ex = k.x - Math.sin(w) * A.weit, ez = k.z - Math.cos(w) * A.weit;
      if (a.schritt === 'warn') { S.setze(ns++, ox, 0.25, oz, ex, 0.12, ez, 0.18 + 0.14 * Math.sin(this.zeit * 30)); }
      else if (a.schritt === 'aus') {
        S.setze(ns++, ox, oy, oz, ex, 0.1, ez, 1.9);
        S.setze(ns++, ox, oy, oz, ex, 0.1, ez, 0.8);
        licht = 1; this.strahlLicht.position.set((ox + ex) / 2, 1.5, (oz + ez) / 2);
        // wo der Strahl den Boden streift: Funken und Brandspuren
        const t = 0.35 + Math.random() * 0.65, px = ox + (ex - ox) * t, pz = oz + (ez - oz) * t;
        this.schuss.funkenWurf(new THREE.Vector3(px, 0.1, pz), { x: 0, y: 1, z: 0 }, 2, [1.0, 0.35, 0.1], 5);
        if (Math.random() < 0.5) this.schuss.fleck(new THREE.Vector3(px, 0.02, pz), new THREE.Vector3(0, 1, 0), 1.6);
      }
    }
    for (; ns < S.n; ns++) S.aus(ns);
    S.fertig();
    this.strahlLicht.intensity = licht * (120 + Math.random() * 60);
    this.glut.intensity += (glut * 60 - this.glut.intensity) * Math.min(1, 3 * dt);
  }
}
