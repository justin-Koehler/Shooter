// FRACTURE: things that stand in the world only for one room or boss – boxes to stand on and hide behind, the train that can be
// ridden, the shell of the space between the worlds. Boxes are real for bodies, rounds and sight (kollision.js). Few materials,
// at most KASTEN_MAX boxes at once.
import * as THREE from 'three';

export const KASTEN_MAX = 48, HOCH = 60;   // HOCH: height of the rooms between the worlds, far above the city
const TUNNEL_V = 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }';
// the tunnel of the train: ink-blue walls, violet and cyan bands rushing past; the void: slow torn clouds and paint dots
const TUNNEL_F = `uniform float uZeit, uArt; varying vec3 vP;
void main() {
  float a = atan( vP.z, vP.y ), l = vP.x; vec3 c;
  if ( uArt < 0.5 ) {
    float b = fract( l * 0.045 + uZeit * 1.6 + 0.12 * sin( a * 3.0 ) ), s = step( 0.86, b ), t = step( 0.55, fract( a * 1.91 + floor( l * 0.045 + uZeit * 1.6 ) * 0.37 ) );
    c = mix( vec3( 0.05, 0.06, 0.15 ), vec3( 0.16, 0.09, 0.34 ), t ) + s * mix( vec3( 0.65, 0.4, 1.0 ), vec3( 0.2, 0.85, 1.0 ), t );
  } else {
    vec3 n = normalize( vP ); float h = n.y * 0.5 + 0.5, w = sin( n.x * 5.0 + uZeit * 0.15 ) * sin( n.z * 6.0 - uZeit * 0.11 ) + sin( n.y * 9.0 + n.x * 4.0 ) * 0.5;
    c = mix( vec3( 0.05, 0.05, 0.16 ), vec3( 0.36, 0.16, 0.58 ), smoothstep( 0.2, 0.9, h ) ); c = mix( c, vec3( 0.13, 0.42, 0.62 ), step( 0.55, w ) * 0.55 ); c += vec3( 1.0, 0.75, 0.4 ) * step( 0.965, sin( w * 9.0 ) * 0.5 + 0.5 ) * 0.8;
    vec2 q = fract( vec2( atan( n.z, n.x ) * 22.0, n.y * 44.0 ) ) - 0.5; c += step( length( q ), 0.12 + 0.12 * w ) * 0.05;
  }
  gl_FragColor = vec4( c, 1.0 );
}`;

export class Kulisse {
  constructor(scene, raum, gefecht) {
    this.raum = raum; this.gefecht = gefecht; this.gruppe = new THREE.Group(); scene.add(this.gruppe); this.liste = []; this.zeit = 0;
    this.wuerfel = new THREE.BoxGeometry(1, 1, 1); this.stoffe = {}; this.zug = null; this.huelleNetz = null; this.gleis = [];
  }
  _stoff(f, glut) { const k = f + (glut ? 'g' : ''); return this.stoffe[k] || (this.stoffe[k] = glut ? new THREE.MeshBasicMaterial({ color: f, toneMapped: false, transparent: true, opacity: 0.85 }) : new THREE.MeshStandardMaterial({ color: f, roughness: 0.75, metalness: 0.1 })); }
  _netz(x0, x1, y0, y1, z0, z1, f, glut) { const n = new THREE.Mesh(this.wuerfel, this._stoff(f, glut)); n.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); n.scale.set(x1 - x0, Math.max(0.01, y1 - y0), z1 - z0); n.castShadow = n.receiveShadow = !glut; this.gruppe.add(n); return n; }
  // a box of w × d × h metres on height y. deko: only a picture
  kasten(x, y, z, w, h, d, { farbe = 0x5b6b8c, art = 'stahl', glut = false, deko = false, rand = 0 } = {}) {
    if (this.liste.length >= KASTEN_MAX) this.weg(this.liste[0]);
    const b = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, art, aus: deko, x, z, h };
    b.netz = this._netz(b.x0, b.x1, b.y0, b.y1, b.z0, b.z1, farbe, glut);
    if (rand) { b.rand = this._netz(b.x0 - 0.05, b.x1 + 0.05, b.y1 - 0.2, b.y1 - 0.03, b.z0 - 0.05, b.z1 + 0.05, rand, true); }
    if (!deko) this.raum.dazu(b);
    this.liste.push(b); return b;
  }
  hebe(b, h) { b.y1 = b.y0 + Math.max(0.02, h); b.aus = h < 0.25; b.netz.scale.y = b.y1 - b.y0; b.netz.position.y = (b.y0 + b.y1) / 2; if (b.rand) b.rand.position.y = b.y1 - 0.12; }
  weg(b) { const i = this.liste.indexOf(b); if (i >= 0) this.liste.splice(i, 1); b.aus = true; this.raum.raus(b); this.gruppe.remove(b.netz); if (b.rand) this.gruppe.remove(b.rand); }

  // --- a ghostly freight train that crosses the arena. achse 'x' or 'z'; quer: position across; it can be stood on
  gleise(achse, quer, mitte, an, f = 0xffc53d) {
    for (const g of this.gleis) this.gruppe.remove(g); this.gleis = [];
    if (an) for (const s of [-1.1, 1.1]) this.gleis.push(achse === 'x' ? this._netz(mitte - 46, mitte + 46, 0.05, 0.13, quer + s - 0.12, quer + s + 0.12, f, true) : this._netz(quer + s - 0.12, quer + s + 0.12, 0.05, 0.13, mitte - 46, mitte + 46, f, true));
  }
  zugAn(achse, quer, mitte, richtung) {
    this.zugWeg(); const Z = this.zug = { achse, quer, mitte, s: mitte - richtung * 62, richtung, wagen: [], v: 0 };
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Group(), t = (w, h, d, y, f, g) => { const q = new THREE.Mesh(this.wuerfel, this._stoff(f, g)); q.scale.set(w, h, d); q.position.y = y; n.add(q); };
      t(9.4, 1.35, 3, 1.05, i ? 0x35528f : 0xd8352a); t(9.5, 0.12, 3.1, 1.76, 0xffc53d, true); t(9, 0.35, 2.6, 0.3, 0x151b2b); if (!i) { t(1.4, 1.1, 2.4, 2.35, 0x8f2018); t(0.2, 0.5, 1.9, 1.1, 0xfff1b8, true); n.children[4].position.x = 4.8 * richtung; n.children[3].position.x = 3.6 * richtung; }
      if (achse === 'z') n.rotation.y = -Math.PI / 2; this.gruppe.add(n); Z.wagen.push({ netz: n, b: { x0: 0, x1: 0, y0: 0, y1: 1.8, z0: 0, z1: 0, art: 'stahl' } });
    }
    this.gefecht.mobil = Z.wagen.map((w) => w.b); this.zugSchritt(0, 0); return Z;
  }
  // moves the train by v; k: the player, carried along on the roof. Returns true when it runs into k
  zugSchritt(dt, v, k = null) {
    const Z = this.zug; if (!Z) return false; const weg = v * dt * Z.richtung; let traf = false;
    if (k) for (const { b } of Z.wagen) if (k.boden && Math.abs(k.y - b.y1) < 0.25 && k.x > b.x0 - 0.3 && k.x < b.x1 + 0.3 && k.z > b.z0 - 0.3 && k.z < b.z1 + 0.3) { if (Math.abs(Z.s + weg - Z.mitte) > 40 && v > 10) k.vy = Math.max(k.vy, 8); else if (Z.achse === 'x') k.x += weg; else k.z += weg; break; }   // at the edge of the arena it throws you off
    Z.s += weg;
    Z.wagen.forEach((w, i) => {
      const m = Z.s - Z.richtung * i * 10, b = w.b; if (Z.achse === 'x') { b.x0 = m - 4.7; b.x1 = m + 4.7; b.z0 = Z.quer - 1.5; b.z1 = Z.quer + 1.5; } else { b.z0 = m - 4.7; b.z1 = m + 4.7; b.x0 = Z.quer - 1.5; b.x1 = Z.quer + 1.5; }
      w.netz.position.set((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2);
      if (k && k.y < b.y1 - 0.5 && k.x > b.x0 - 0.5 && k.x < b.x1 + 0.5 && k.z > b.z0 - 0.5 && k.z < b.z1 + 0.5) traf = true;
    });
    return traf;
  }
  zugWeg() { if (!this.zug) return; for (const w of this.zug.wagen) this.gruppe.remove(w.netz); this.zug = null; this.gefecht.mobil = []; }

  // the space between the worlds around (x, z): 'tunnel' (the train), 'leere' (parkour), null
  huelle(art, x = 0, z = 0) {
    if (this.huelleNetz) { this.gruppe.remove(this.huelleNetz); this.huelleNetz.geometry.dispose(); this.huelleNetz.material.dispose(); this.huelleNetz = null; }
    if (!art) return;
    const g = art === 'tunnel' ? new THREE.CylinderGeometry(13, 13, 170, 28, 1, false).rotateZ(Math.PI / 2) : new THREE.IcosahedronGeometry(52, 3);
    this.huelleNetz = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uZeit: { value: 0 }, uArt: { value: art === 'tunnel' ? 0 : 1 } }, vertexShader: TUNNEL_V, fragmentShader: TUNNEL_F, side: THREE.BackSide, fog: false }));
    this.huelleNetz.position.set(x, HOCH + (art === 'tunnel' ? 3 : 0), z); this.gruppe.add(this.huelleNetz);
  }
  leeren() { for (const b of [...this.liste]) this.weg(b); this.zugWeg(); this.gleise('x', 0, 0, false); this.huelle(null); }
  schritt(dt) { this.zeit += dt; if (this.huelleNetz) this.huelleNetz.material.uniforms.uZeit.value = this.zeit; }
}
