// FRACTURE: the picture inside a portal. No second world is rendered: four small frames are painted once when the portals open
// (silhouettes of what waits there), the shader shows them one after the other, with depth, behind the rim. Unknown portals
// only show a question mark in the fog.
import * as THREE from 'three';
const N = 256, css = (f, a = 1) => `rgba(${f >> 16 & 255},${f >> 8 & 255},${f & 255},${a})`;
const SCHWARZ = '#0b0a1c';

// a robot: s height in pixels, i frame (0–3) for the legs; art: walker, gross, hund, flieger, schild
function robo(c, x, y, s, i, auge, art = 'walker', bein = true) {
  const sw = Math.sin(i / 4 * 6.283 + x), w = s * (art === 'gross' || art === 'schild' ? 0.62 : 0.42); c.fillStyle = SCHWARZ; c.strokeStyle = SCHWARZ; c.lineCap = 'round';
  if (art === 'hund') { c.beginPath(); c.roundRect(x - s * 0.5, y - s * 0.55, s, s * 0.3, s * 0.1); c.roundRect(x - s * 0.72, y - s * 0.75, s * 0.32, s * 0.28, s * 0.08); c.fill(); c.lineWidth = s * 0.1; for (const [q, v] of [[-0.35, 1], [-0.2, -1], [0.25, -1], [0.4, 1]]) { c.beginPath(); c.moveTo(x + q * s, y - s * 0.3); c.lineTo(x + q * s + v * sw * s * 0.18, y); c.stroke(); } c.fillStyle = auge; c.fillRect(x - s * 0.68, y - s * 0.66, s * 0.14, s * 0.07); return; }
  if (art === 'flieger') { y -= s * 0.9 + sw * 6; c.beginPath(); c.ellipse(x, y, s * 0.42, s * 0.2, 0, 0, 7); c.fill(); c.fillRect(x - s * 0.7, y - s * 0.24, s * 1.4, s * 0.06); c.fillStyle = auge; c.beginPath(); c.arc(x, y, s * 0.08, 0, 7); c.fill(); return; }
  if (bein) { c.lineWidth = s * 0.14; for (const v of [-1, 1]) { c.beginPath(); c.moveTo(x + v * w * 0.22, y - s * 0.42); c.lineTo(x + v * w * 0.28 + sw * v * s * 0.13, y - 2); c.stroke(); } }
  c.beginPath(); c.roundRect(x - w / 2, y - s * 0.84, w, s * 0.48, s * 0.09); c.roundRect(x - w * 0.26, y - s * 1.04, w * 0.52, s * 0.22, s * 0.07); c.fill();
  c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(x - w * 0.55, y - s * 0.74); c.lineTo(x - w * 0.8, y - s * 0.45 + sw * 4); c.moveTo(x + w * 0.55, y - s * 0.74); c.lineTo(x + w * 0.95, y - s * 0.6 - sw * 3); c.stroke();
  if (art === 'schild') c.fillRect(x - w * 1.05, y - s * 0.95, w * 0.34, s * 0.9);
  c.fillStyle = auge; c.fillRect(x - w * 0.18, y - s * 0.97, w * 0.36, s * 0.07);
}
const held = (c, x, y, s, i) => { robo(c, x, y, s, i, '#ffe08a'); c.fillStyle = SCHWARZ; c.beginPath(); c.ellipse(x, y - s * 1.0, s * 0.24, s * 0.07, 0, 0, 7); c.arc(x, y - s * 1.02, s * 0.15, Math.PI, 0); c.fill(); };
const kristall = (c, x, y, s, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.32, y - s * 0.35); c.lineTo(x + s * 0.14, y); c.lineTo(x - s * 0.14, y); c.lineTo(x - s * 0.32, y - s * 0.35); c.fill(); c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x - s * 0.1, y - s * 0.3); c.lineTo(x - s * 0.32, y - s * 0.35); c.fill(); };
const kisten = (c, L) => { c.fillStyle = SCHWARZ; for (const q of L) c.fillRect(...q); };

const SZENE = {
  sturm: (c, i, a) => { [[70, 60], [128, 84], [188, 64]].forEach(([x, s], n) => robo(c, x, 206, s, i + n, a, n === 1 ? 'gross' : 'walker')); },
  ueberleben: (c, i, a) => { for (let n = 0; n < 7; n++) robo(c, 34 + n * 32, 186 + (n % 3) * 12, 44 + (n % 3) * 10, i + n, a); held(c, 128, 222, 54, 0); },
  jagd: (c, i, a) => { robo(c, 118 - i * 5, 204, 92, i * 2, a); c.fillStyle = '#ffc53d'; c.save(); c.translate(146 - i * 5, 148); c.rotate(0.3 + i * 0.06); c.fillRect(-20, -14, 40, 28); c.restore(); robo(c, 214, 204, 46, i, a, 'hund'); },
  verteidigen: (c, i, a) => { c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(128, 140, 24 + (i % 2) * 4, 0, 7); c.fill(); kisten(c, [[104, 168, 48, 40]]); robo(c, 44, 206, 66, i, a); robo(c, 214, 206, 66, i + 2, a, 'schild'); },
  flucht: (c, i, a) => { c.strokeStyle = '#ff6a3d'; c.lineWidth = 7; for (let n = 0; n < 4; n++) { c.beginPath(); c.moveTo(20 + n * 62, 250); c.lineTo(40 + n * 60 + (i % 2) * 6, 216); c.lineTo(26 + n * 64, 190); c.stroke(); } held(c, 120 + i * 6, 196, 80, i * 2); kisten(c, [[20, 60 + i * 14, 28, 22], [206, 40 + i * 20, 24, 30], [168, 84 + i * 9, 18, 14]]); },
  kopfgeld: (c, i, a) => { [50, 128, 206].forEach((x, n) => { robo(c, x, 210, 70, i + n, a, n === 1 ? 'schild' : 'walker'); c.strokeStyle = '#ff3b30'; c.lineWidth = 5; c.beginPath(); c.arc(x, 152, 34 + (i % 2) * 3, 0, 7); c.moveTo(x - 46, 152); c.lineTo(x - 24, 152); c.moveTo(x + 24, 152); c.lineTo(x + 46, 152); c.stroke(); }); },
  zug: (c, i, a) => { kisten(c, [[-10 - i * 4, 172, 124, 44], [122 - i * 4, 172, 124, 44], [252 - i * 4, 172, 40, 44]]); c.fillStyle = '#ffc53d'; for (let n = 0; n < 9; n++) c.fillRect(4 + n * 30 - i * 4, 184, 14, 12); robo(c, 70, 172, 62, i, a); robo(c, 180, 172, 62, i + 1, a, 'gross'); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3; for (let n = 0; n < 5; n++) { const x = (n * 70 + 256 - i * 40) % 300 - 20; c.beginPath(); c.moveTo(x, 60 + n * 24); c.lineTo(x + 60, 60 + n * 24); c.stroke(); } },
  bergung: (c, i, a) => { kristall(c, 80, 208, 70, '#5fe6ff'); kristall(c, 128, 212, 104 + (i % 2) * 5, '#8ff0ff'); kristall(c, 176, 206, 60, '#5fe6ff'); robo(c, 224, 206, 52, i, a); },
  duell: (c, i, a) => { held(c, 66, 208, 78, 0); robo(c, 186, 208, 122, i, a, 'gross'); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(126, 60); c.lineTo(116, 210); c.stroke(); },
  belagerung: (c, i, a) => { kisten(c, [[20, 140, 74, 70], [162, 140, 74, 70], [94, 176, 68, 34], [20, 124, 16, 20], [52, 124, 16, 20], [188, 124, 16, 20], [220, 124, 16, 20]]); c.fillStyle = '#5fe6ff'; c.fillRect(114, 126, 28, 50); robo(c, 56, 140, 40, i, a, 'walker', false); c.fillStyle = SCHWARZ; c.beginPath(); c.arc(200, 128, 15, 0, 7); c.fill(); c.fillRect(150, 122, 50, 8); },
  parkour: (c, i, a) => { kisten(c, [[14, 196, 62, 14], [98, 164, 52, 14], [176, 128, 62, 14]]); held(c, 88 + i * 4, 170 - Math.sin(i / 3 * Math.PI) * 24, 58, i); c.strokeStyle = '#ffe08a'; c.lineWidth = 8; c.beginPath(); c.ellipse(208, 90, 20, 32, 0, 0, 7); c.stroke(); },
  halten: (c, i, a) => { c.strokeStyle = '#7dffb0'; c.lineWidth = 6; c.beginPath(); c.ellipse(128, 204, 86 + (i % 2) * 4, 22, 0, 0, 7); c.stroke(); held(c, 128, 204, 78, 0); robo(c, 32, 210, 50, i, a); robo(c, 226, 210, 50, i + 1, a); },
  anomalie: (c, i, a) => { c.save(); c.translate(82, 120 + i * 3); c.rotate(2.6 + i * 0.06); robo(c, 0, 40, 74, i, a); c.restore(); c.save(); c.translate(180, 150 - i * 4); c.rotate(-0.7); robo(c, 0, 34, 66, i, a); c.restore(); kisten(c, [[40, 200 - i * 5, 30, 22], [140, 70 + i * 4, 24, 18]]); },
  elite: (c, i, a) => { robo(c, 128, 210, 120, i, a, 'schild'); robo(c, 40, 208, 70, i, a); robo(c, 220, 208, 70, i, a); },
  rast: (c, i) => { kisten(c, [[60, 170, 136, 12], [72, 182, 12, 30], [172, 182, 12, 30]]); c.fillStyle = '#7dffb0'; c.fillRect(116, 88 - (i % 2) * 3, 24, 66); c.fillRect(95, 109 - (i % 2) * 3, 66, 24); c.fillStyle = SCHWARZ; c.fillRect(90, 156, 34, 14); },
  haendler: (c, i, a) => { c.strokeStyle = SCHWARZ; c.lineWidth = 11; c.lineCap = 'round'; for (const v of [-1, 1]) for (let n = 0; n < 2; n++) { c.beginPath(); c.moveTo(128, 134 + n * 22); c.quadraticCurveTo(128 + v * 60, 130 + n * 30, 128 + v * (70 + n * 10), 96 + n * 44 + ((i + n) % 2) * 6 * v); c.stroke(); } c.fillStyle = SCHWARZ; c.beginPath(); c.moveTo(128, 66); c.lineTo(180, 214); c.lineTo(76, 214); c.fill(); c.beginPath(); c.arc(128, 84, 26, 0, 7); c.fill(); c.fillStyle = '#fff6cf'; c.beginPath(); c.ellipse(128, 86, 14, 19, 0, 0, 7); c.fill(); c.fillStyle = SCHWARZ; c.fillRect(119, 80, 6, 7); c.fillRect(131, 80, 6, 7); c.fillStyle = '#ffc53d'; c.beginPath(); c.arc(58, 104, 13 + (i % 2) * 2, 0, 7); c.fill(); kristall(c, 206, 156, 34, '#5fe6ff'); },
  schatz: (c, i) => { [[60, 60], [100, 96], [146, 120], [190, 74], [128, 60]].forEach(([x, s], n) => kristall(c, x, 212, s, n % 2 ? '#ffe08a' : '#ffc53d')); c.fillStyle = '#fff'; const [x, y] = [[70, 110], [150, 80], [196, 120], [110, 70]][i]; c.fillRect(x - 2, y - 14, 4, 28); c.fillRect(x - 14, y - 2, 28, 4); },
  frage: (c, i) => { c.font = 'italic 900 170px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = SCHWARZ; c.fillText('?', 134 + (i % 2) * 3, 136); c.fillStyle = '#ffffff'; c.fillText('?', 128, 130 + (i % 2) * 3); },
};

// the four frames as one texture. raum: key of AUFGABEN, or null for the unknown
export function portalBild(raum, farbe) {
  const k = document.createElement('canvas'); k.width = k.height = N * 2; const c = k.getContext('2d'), a = farbe === 0xffc53d || farbe === 0xff9a2e ? '#ffffff' : '#ff5a3a', S = SZENE[raum] || SZENE.frage;
  for (let i = 0; i < 4; i++) {
    c.save(); c.translate((i % 2) * N, (i >> 1) * N); c.beginPath(); c.rect(0, 0, N, N); c.clip();
    if (SZENE[raum] && !['parkour', 'zug'].includes(raum)) {   // ground and a torn skyline in front of the glow
      c.fillStyle = css(farbe, 0.55); c.beginPath(); c.moveTo(0, N); [[0, 120], [26, 120], [26, 96], [54, 96], [54, 138], [86, 138], [86, 108], [112, 108], [112, 148], [150, 148], [150, 100], [178, 100], [178, 126], [214, 126], [214, 88], [256, 88]].forEach((q) => c.lineTo(...q)); c.lineTo(N, N); c.fill();
      c.fillStyle = '#17122f'; c.fillRect(0, 202, N, 60);
    }
    S(c, i, a); c.restore();
  }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}

const V = `varying vec2 vU; varying vec3 vB;
void main() { vU = uv * 2.0 - 1.0; vec4 w = modelMatrix * vec4( position, 1.0 ); vec3 b = normalize( cameraPosition - w.xyz ); vB = vec3( dot( b, normalize( modelMatrix[0].xyz ) ), dot( b, normalize( modelMatrix[1].xyz ) ), dot( b, normalize( modelMatrix[2].xyz ) ) ); gl_Position = projectionMatrix * viewMatrix * w; }`;
// three layers with depth: a deep whirl, clouds, the silhouettes; a hot rim that eats into the picture
const F = `uniform vec3 uFarbe; uniform float uZeit, uAuf; uniform sampler2D uBild; varying vec2 vU; varying vec3 vB;
void main() {
  float r = length( vU ), w = atan( vU.y, vU.x ), zack = 0.94 + 0.05 * sin( w * 9.0 + uZeit * 2.0 ) * sin( w * 5.0 - uZeit * 1.3 );
  if ( r > zack * uAuf ) discard;
  vec2 v = vB.xy / max( 0.35, abs( vB.z ) ), tief = vU - v * 0.9, nah = vU - v * 0.28; float rt = length( tief ), a = atan( tief.y, tief.x );
  float s = step( 0.5, fract( a * 0.955 + 0.8 / ( rt + 0.25 ) + uZeit * 0.25 ) );
  vec3 c = mix( uFarbe * 0.42, uFarbe * 0.95 + 0.06, s ); c = mix( c + 0.5, c, smoothstep( 0.0, 0.55, rt ) );
  float n = mod( floor( uZeit * 5.0 ), 4.0 ); vec2 q = clamp( nah * 0.53 + 0.5, 0.004, 0.996 ); q.y = 1.0 - q.y;
  vec4 b = texture2D( uBild, vec2( ( mod( n, 2.0 ) + q.x ) * 0.5, 1.0 - ( floor( n * 0.5 ) + q.y ) * 0.5 ) );
  c = mix( c, b.rgb, b.a );
  float rand = smoothstep( zack * uAuf - 0.13, zack * uAuf - 0.02, r ); c = mix( c, uFarbe * 1.6 + 0.35, step( 0.4, rand ) );
  gl_FragColor = vec4( c, 1.0 );
  #include <colorspace_fragment>
}`;
export const portalStoff = () => new THREE.ShaderMaterial({ uniforms: { uFarbe: { value: new THREE.Color() }, uZeit: { value: 0 }, uAuf: { value: 1 }, uBild: { value: null } }, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide });
