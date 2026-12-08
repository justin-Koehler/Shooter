// Himmel, Sonne/Mond, Dunst und alles, was sich mit der Tageszeit ändert.
import * as THREE from 'three';

const GRAD = Math.PI / 180;
const richtung = (el, az) => new THREE.Vector3(Math.cos(el * GRAD) * Math.sin(az * GRAD), Math.sin(el * GRAD), Math.cos(el * GRAD) * Math.cos(az * GRAD));

export const ZEITEN = {
  tag: {
    name: 'Tag', el: 52, az: 325, sonne: '#fff1dc', sonneStark: 3.3, hemi: ['#a9c4ee', '#6a6258', 1.0], umgebung: 0.9,
    dunst: ['#b5c6da', 0.0011], belichtung: 0.78, zenit: '#2a62c8', horizont: '#b3cdea', wolken: [0.5, '#ffffff', '#9aa6b8'], sterne: 0, scheibe: 9,
    fenster: 0, anteil: 0.25, nass: 0.25, lampe: [0.13, 0.13, 0.13], fleck: 0, schild: 0.12, werbung: 0.25, schirm: 0.9, innen: 0.45, leucht: 0.35, glimm: 1.2, vorn: 0.9, hinten: 0.7, ampel: 1.6,
  },
  abend: {
    name: 'Abend', el: 9, az: 282, sonne: '#ff8a3c', sonneStark: 3.4, hemi: ['#7c8cd0', '#5c4838', 0.85], umgebung: 0.85,
    dunst: ['#c9906c', 0.0016], belichtung: 0.86, zenit: '#27407e', horizont: '#ff9c5c', wolken: [0.55, '#ffb890', '#6a5a7a'], sterne: 0.15, scheibe: 6,
    fenster: 1.7, anteil: 0.42, nass: 0.55, lampe: [2.4, 1.8, 1.05], fleck: 0.3, schild: 0.9, werbung: 1.0, schirm: 1.6, innen: 1.0, leucht: 1, glimm: 2.2, vorn: 2.4, hinten: 1.8, ampel: 2.6,
  },
  nacht: {
    name: 'Nacht', el: 46, az: 140, sonne: '#8ea6ff', sonneStark: 0.55, hemi: ['#34447a', '#1a1620', 1.0], umgebung: 1.0,
    dunst: ['#171a2e', 0.0017], belichtung: 1.05, zenit: '#04060e', horizont: '#2c2748', wolken: [0.42, '#2a2c44', '#0c0d18'], sterne: 1, scheibe: 3,
    fenster: 2.3, anteil: 0.5, nass: 0.7, lampe: [3.2, 2.5, 1.5], fleck: 0.55, schild: 1.5, werbung: 1.4, schirm: 2.2, innen: 1.4, leucht: 1.25, glimm: 2.8, vorn: 3.2, hinten: 2.4, ampel: 3,
  },
};

const VERT = `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = modelViewMatrix * vec4( position, 1.0 );
  gl_Position = projectionMatrix * p;
  gl_Position.z = gl_Position.w;
}`;
const FRAG = `
uniform vec3 uZenit, uHorizont, uSonne, uSonneDir, uWolke, uWolkeDunkel;
uniform float uSterne, uWolken, uZeit, uScheibe;
varying vec3 vDir;
float h2( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
float h3( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float rausch( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fbm( vec2 p ) { float a = 0.5, s = 0.0; for ( int i = 0; i < 5; i ++ ) { s += a * rausch( p ); p = p * 2.03 + 17.3; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize( vDir );
  float h = d.y;
  vec3 col = mix( uHorizont, uZenit, pow( clamp( h, 0.0, 1.0 ), 0.42 ) );
  col = mix( col, uHorizont * 0.55, smoothstep( 0.0, -0.25, h ) );
  float sd = max( dot( d, uSonneDir ), 0.0 );
  col += uSonne * ( pow( sd, 1400.0 ) * uScheibe + pow( sd, 48.0 ) * 0.22 + pow( sd, 5.0 ) * 0.14 );
  float wolke = 0.0;
  if ( h > 0.0 ) {
    vec2 uv = d.xz / ( h + 0.14 ) * 0.7 + uZeit * 0.006;
    float n = fbm( uv );
    wolke = smoothstep( 1.0 - uWolken, 1.0 - uWolken + 0.32, n ) * smoothstep( 0.0, 0.16, h );
    vec3 wc = mix( uWolke, uWolkeDunkel, smoothstep( 0.45, 0.95, n ) ) + uSonne * pow( sd, 7.0 ) * 0.45;
    col = mix( col, wc, wolke * 0.92 );
  }
  if ( uSterne > 0.0 && h > 0.0 ) {
    vec3 q = d * 260.0; vec3 z = floor( q );
    float s = step( 0.9975, h3( z ) ) * smoothstep( 0.5, 0.1, length( fract( q ) - 0.5 ) );
    col += vec3( 0.9, 0.95, 1.0 ) * s * uSterne * ( 1.0 - wolke ) * ( 0.5 + 0.5 * h3( z + 3.0 ) ) * 1.6;
  }
  gl_FragColor = vec4( col, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Himmel {
  constructor(scene, renderer, M, G) {
    this.scene = scene; this.renderer = renderer; this.M = M; this.G = G;
    this.u = {
      uZenit: { value: new THREE.Color() }, uHorizont: { value: new THREE.Color() }, uSonne: { value: new THREE.Color() }, uSonneDir: { value: new THREE.Vector3(0, 1, 0) },
      uWolke: { value: new THREE.Color() }, uWolkeDunkel: { value: new THREE.Color() }, uSterne: { value: 0 }, uWolken: { value: 0.5 }, uZeit: { value: 0 }, uScheibe: { value: 8 },
    };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, fog: false });
    this.kuppel = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), this.mat);
    this.kuppel.frustumCulled = false;
    this.kuppel.renderOrder = -10;
    scene.add(this.kuppel);
    this.sonne = new THREE.DirectionalLight(0xffffff, 3);
    this.sonne.shadow.bias = -0.0004;
    this.sonne.shadow.normalBias = 0.04;
    scene.add(this.sonne, this.sonne.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    scene.add(this.hemi);
    scene.fog = new THREE.FogExp2(0xffffff, 0.001);
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.umgebung = new THREE.Scene();
    this.umgebung.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), this.mat));
    this.dir = new THREE.Vector3(0, 1, 0);
    this.weite = 120;
    this.zeit = 'abend';
    this.sichtweite = 1;
  }

  schatten(groesse) {
    const s = this.sonne;
    s.castShadow = groesse > 0;
    if (!groesse) return;
    if (s.shadow.map) { s.shadow.map.dispose(); s.shadow.map = null; }
    s.shadow.mapSize.set(groesse, groesse);
    this.weite = groesse >= 4096 ? 125 : 85;
    const c = s.shadow.camera;
    c.left = -this.weite; c.right = this.weite; c.top = this.weite; c.bottom = -this.weite; c.near = 1; c.far = 1500;
    c.updateProjectionMatrix();
    this.texel = 2 * this.weite / groesse;
  }

  setze(name) {
    const z = ZEITEN[name], M = this.M, G = this.G, u = this.u;
    this.zeit = name;
    this.dir.copy(richtung(z.el, z.az));
    u.uZenit.value.set(z.zenit); u.uHorizont.value.set(z.horizont); u.uSonne.value.set(z.sonne); u.uSonneDir.value.copy(this.dir);
    u.uWolken.value = z.wolken[0]; u.uWolke.value.set(z.wolken[1]); u.uWolkeDunkel.value.set(z.wolken[2]); u.uSterne.value = z.sterne; u.uScheibe.value = z.scheibe;
    this.sonne.color.set(z.sonne); this.sonne.intensity = z.sonneStark;
    this.hemi.color.set(z.hemi[0]); this.hemi.groundColor.set(z.hemi[1]); this.hemi.intensity = z.hemi[2];
    this.scene.fog.color.set(z.dunst[0]); this.scene.fog.density = z.dunst[1] / this.sichtweite;
    this.renderer.toneMappingExposure = z.belichtung;
    if (this.env) this.env.dispose();
    this.env = this.pmrem.fromScene(this.umgebung, 0, 1, 200);
    this.scene.environment = this.env.texture;
    this.scene.environmentIntensity = z.umgebung;
    G.uFenster.value = z.fenster; G.uAnteil.value = z.anteil; G.uNass.value = z.nass;
    M.lampe.color.setRGB(z.lampe[0], z.lampe[1], z.lampe[2]);
    M.lichtfleck.opacity = z.fleck; M.lichtfleck.visible = z.fleck > 0;
    M.schild.emissiveIntensity = z.schild; M.strasse.emissiveIntensity = z.schild * 0.5; M.werbung.emissiveIntensity = z.werbung;
    M.schirm.emissiveIntensity = z.schirm; M.innen.emissiveIntensity = z.innen;
    M.leucht.color.setScalar(z.leucht); M.glimm.color.setScalar(z.glimm);
    M.lichtvorn.color.setScalar(z.vorn); M.lichthinten.color.setScalar(z.hinten);
    this.ampelStark = z.ampel;
  }

  // Ampelfarben setzen: phase = { ns, ow } mit 'gruen' | 'gelb' | 'rot'.
  ampel(phase) {
    const A = this.M.amp, s = this.ampelStark || 2, aus = 0.05;
    for (const g of ['ns', 'ow']) {
      const p = phase[g];
      A[g + '_r'].color.setRGB(p === 'rot' ? s : aus, p === 'rot' ? s * 0.06 : aus * 0.3, p === 'rot' ? s * 0.04 : aus * 0.3);
      A[g + '_g'].color.setRGB(p === 'gelb' ? s : aus, p === 'gelb' ? s * 0.62 : aus * 0.8, p === 'gelb' ? s * 0.05 : aus * 0.2);
      A[g + '_n'].color.setRGB(p === 'gruen' ? s * 0.08 : aus * 0.3, p === 'gruen' ? s : aus, p === 'gruen' ? s * 0.45 : aus * 0.5);
    }
  }

  // Jede Runde: Himmel folgt der Kamera, der Schatten dem Spieler (auf Texel gerastet, damit er nicht flimmert).
  schritt(dt, kamera, ziel) {
    this.u.uZeit.value += dt;
    this.kuppel.position.copy(kamera.position);
    const s = this.sonne;
    if (s.castShadow) {
      const d = this.dir, re = _a.set(0, 1, 0).cross(d).normalize(), ob = _b.copy(d).cross(re);
      const t = this.texel, a = ziel.dot(re), b = ziel.dot(ob);
      _c.copy(ziel).addScaledVector(re, Math.round(a / t) * t - a).addScaledVector(ob, Math.round(b / t) * t - b);
      s.target.position.copy(_c);
      s.position.copy(_c).addScaledVector(d, 700);
    } else {
      s.target.position.copy(ziel); s.position.copy(ziel).addScaledVector(this.dir, 700);
    }
  }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
