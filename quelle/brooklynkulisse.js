// Manhattan across the river in three depths: near and dark with single lit windows, middle blue with warm reflections,
// far as lavender shapes. The tower under the rift leads; pieces of broken high-rises hang above it. One mesh, one draw call.
import * as THREE from 'three';
import { Form, F, lcg } from './brooklynform.js';

// surface number: 0 near, 1 plain (bridge, masts), 2 middle, 3 far, 4 the tower, 5 floating pieces
// gross: the big city stands where the first rows, the bridge's foot and the tower would be (stadtplan.js)
export function kulisse(gross = false) {
  const f = new Form(), r = lcg(31), HELL = F('#ffffff');
  const kasten = (x, z, b, t, y0, y1, c, s) => f.k(x - b / 2, x + b / 2, y0, y1, z - t / 2, z + t / 2, c, s, 'u');
  const pyramide = (x, z, b, y0, y1, c, s, o = 0, f2 = null) => { const g = f2 || f; const e = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let i = 0; i < 4; i++) { const [a, d] = [e[i], e[(i + 1) % 4]], A = [x + a[0] * b / 2, y0, z + a[1] * b / 2], B = [x + d[0] * b / 2, y0, z + d[1] * b / 2], C = [x + d[0] * o / 2, y1, z + d[1] * o / 2], D = [x + a[0] * o / 2, y1, z + a[1] * o / 2], n = [a[0] + d[0], 0.5, a[1] + d[1]]; g.dreieck(A, B, C, c, s, n); if (o) g.dreieck(A, C, D, c, s, n); } };
  // six silhouettes: slab, stepped deco tower with needle, pyramid crown, slanted roof, twin shafts, water-tower block
  const turm = (x, z, b, h, s, art) => {
    const g = 0.86 + r() * 0.28, c = [g, g * (0.96 + r() * 0.08), g * (0.96 + r() * 0.08)], t = b * (0.7 + r() * 0.5);
    if (art === 1) { let y = 0, w = 1; for (const k of [0.5, 0.72, 0.87, 0.96]) { kasten(x, z, b * w, t * w, y, h * k, c, s); y = h * k; w *= 0.76; } pyramide(x, z, b * w, y, h * 1.04, c, s, b * w * 0.3); f.k(x - 0.9, x + 0.9, h, h * 1.28, z - 0.9, z + 0.9, c, 1); }
    else if (art === 2) { kasten(x, z, b, t, 0, h * 0.8, c, s); kasten(x, z, b * 0.8, t * 0.8, h * 0.8, h * 0.86, c, s); pyramide(x, z, b * 0.84, h * 0.86, h * 1.06, c, s); }
    else if (art === 3) { kasten(x, z, b, t, 0, h * 0.86, c, s); const y = h * 0.86, o = h * 1.02, l = x - b / 2, q = x + b / 2, v = z + t / 2, w = z - t / 2; f.dreieck([l, y, v], [q, y, v], [l, o, v], c, s, [0, 0, 1]); f.dreieck([l, y, w], [q, y, w], [l, o, w], c, s, [0, 0, -1]); f.dreieck([q, y, v], [q, y, w], [l, o, w], c, 1, [1, 1, 0]); f.dreieck([q, y, v], [l, o, w], [l, o, v], c, 1, [1, 1, 0]); f.dreieck([l, y, v], [l, o, v], [l, o, w], c, s, [-1, 0, 0]); f.dreieck([l, y, v], [l, o, w], [l, y, w], c, s, [-1, 0, 0]); }
    else if (art === 4) { kasten(x, z, b * 1.25, t, 0, h * 0.4, c, s); kasten(x - b * 0.34, z, b * 0.46, t * 0.9, h * 0.4, h, c, s); kasten(x + b * 0.34, z + 2, b * 0.46, t * 0.9, h * 0.4, h * 0.88, c, s); }
    else if (art === 5) { kasten(x, z, b, t, 0, h * 0.9, c, s); f.k(x - b * 0.3, x - b * 0.02, h * 0.9, h * 0.9 + b * 0.3, z - 2, z + 2, c, 1); pyramide(x - b * 0.16, z, b * 0.32, h * 0.9 + b * 0.3, h * 0.9 + b * 0.42, c, 1); }
    else { kasten(x, z, b, t, 0, h, c, s); kasten(x + b * 0.1, z, b * 0.5, t * 0.6, h, h + 5, c, 1); }
  };
  const hoch = (a) => Math.exp(-Math.pow((a - 0.13) / 0.24, 2)) + 0.7 * Math.exp(-Math.pow((a - 0.8) / 0.2, 2)) + 0.45 * Math.exp(-Math.pow((a + 0.5) / 0.16, 2));
  const reihe = (n, d0, d1, s, grund, mehr, b0, b1) => { for (let i = 0; i < n; i++) { const a = -0.82 + (i + r() * 0.7) / n * 2.45, d = d0 + r() * (d1 - d0), h = grund * (0.6 + r() * 0.8) + hoch(a) * mehr * (0.25 + 0.75 * r()); if (s === 2 && Math.abs(a - 0.147) < 0.055) continue; if (gross && ((s === 0 && a < 0.72) || Math.sin(a) * d < -420)) continue; turm(Math.sin(a) * d, -Math.cos(a) * d, b0 + r() * (b1 - b0), s === 0 && Math.abs(a - 0.147) < 0.1 ? Math.min(h, 34) : h, s, h > grund * 2 ? 1 + r() * 4 | 0 : r() < 0.4 ? 5 : 0); } };
  reihe(62, 1150, 1400, 3, 90, 300, 40, 75); reihe(60, 760, 920, 2, 46, 190, 22, 42); reihe(66, 500, 590, 0, 17, 52, 15, 30);
  // landmarks to find one's way by: arched crown, stepped giant with mast, pencil tower, twins with a bridge, glass wedge
  { const ort = (a, d) => [Math.sin(a) * d, -Math.cos(a) * d], W = F('#f4e8e0'), G = F('#dfe6f4');
    { const [x, z] = ort(0.6, 610), b = 30; kasten(x, z, b, b, 0, 122, W, 2); kasten(x, z, b * 0.74, b * 0.74, 122, 164, W, 2); for (let i = 0; i < 5; i++) { const w = b * 0.74 * Math.cos(i / 5 * 1.25); kasten(x, z, w, w, 164 + i * 8, 172 + i * 8, F('#ffe6b8', 1.1 - (i % 2) * 0.22), 1); } pyramide(x, z, b * 0.26, 204, 250, F('#ffe6b8'), 1); }
    { const [x, z] = ort(0.86, 640), b = 46; for (const [w, t, y0, y1] of [[1.5, 1, 0, 34], [1.1, 0.9, 34, 70], [0.82, 0.74, 70, 176], [0.62, 0.58, 176, 196], [0.42, 0.4, 196, 208]]) kasten(x, z, b * w, b * t, y0, y1, W, 2); pyramide(x, z, 14, 208, 226, W, 1, 6); f.k(x - 1.6, x + 1.6, 224, 272, z - 1.6, z + 1.6, W, 1); }
    { const [x, z] = ort(0.44, 700); kasten(x, z, 15, 15, 0, 246, G, 2); kasten(x, z, 9, 9, 246, 256, G, 1); }
    { const [x, z] = ort(1.04, 620); for (const s of [-1, 1]) { kasten(x + s * 13, z + s * 9, 17, 15, 0, 132, G, 2); pyramide(x + s * 13, z + s * 9, 17, 132, 152, G, 1, 3); } kasten(x, z, 16, 6, 88, 95, F('#ffe0b0'), 1); }
    { const [x, z] = ort(1.24, 660); turm(x, z, 34, 150, 2, 3); } { const [x, z] = ort(-0.3, 660); turm(x, z, 34, 168, 2, 1); }
    // the island runs out to the south: lower houses, piers, harbour cranes, the green lady far out
    for (let i = 0; i < 34; i++) { const a = 1.56 + i * 0.021, d = 640 + r() * 90, [x, z] = ort(a, d); turm(x, z, 16 + r() * 16, (46 - i) * (0.35 + r() * 0.75), i % 3 ? 2 : 0, r() * 6 | 0); }
    for (const a of [2.05, 2.12]) { const [x, z] = ort(a, 560), c = F('#e8785a'); f.in(x, 0, z, -a, () => { for (const q of [-7, 7]) f.k(q - 0.8, q + 0.8, 0, 38, -1, 1, c, 1); f.k(-12, 30, 28, 30, -1.4, 1.4, c, 1); f.stab([0, 46, 0], [28, 30, 0], 0.7, c, 1); f.k(-1, 1, 30, 46, -1, 1, c, 1); }); }
    { const [x, z] = ort(1.84, 520), c = F('#8fd6c0'); kasten(x, z, 13, 13, 0, 9, W, 1); kasten(x, z, 7, 7, 9, 20, W, 1); f.zyl(x, z, 20, 38, 3.2, 1.7, 8, c, 1, ''); f.kugel(x, 40, z, 1.7, 7, c, 1); f.stab([x, 35, z], [x + 2.6, 47, z], 0.9, c, 1); f.kugel(x + 2.7, 48, z, 1, 6, F('#ffd27a', 1.6), 1); } }
  // the tower: eight long triangles on a square base, taller than everything else, right below the rift
  if (!gross) { const x = 104, z = -712, b = 34, o = 23, H = 372, c = HELL; kasten(x, z, b * 2, b * 2, 0, 74, c, 4); const a = [[x - b, 74, z + b], [x + b, 74, z + b], [x + b, 74, z - b], [x - b, 74, z - b]], q = [[x, H, z + o * 1.1], [x + o * 1.1, H, z], [x, H, z - o * 1.1], [x - o * 1.1, H, z]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.dreieck(a[i], a[j], q[i], c, 4, [(a[i][0] + a[j][0]) / 2 - x, 0, (a[i][2] + a[j][2]) / 2 - z]); f.dreieck(a[j], q[j], q[i], F('#c9c9e8'), 4, [a[j][0] - x, 0, a[j][2] - z]); }
    f.k(x - 9, x + 9, H, H + 8, z - 9, z + 9, c, 1); f.k(x - 1.8, x + 1.8, H + 8, H + 92, z - 1.8, z + 1.8, c, 1); }
  // high-rises come apart below the rift: stumps in the row, their upper floors tilted in the air, rubble between.
  // Before the rift the same towers stand whole: riss and heil are shown one at a time (rissDa in brooklyn.js).
  const riss = new Form(), heil = new Form();
  for (const [x, z, b, h, luft, n] of [[8, -690, 34, 120, 46, 3], [196, -700, 32, 150, 34, 2], [-62, -640, 27, 84, 60, 3]]) {
    const c = F('#e6e0f4'); kasten(x, z, b, b, 0, h, c, 2); let y = h + luft * 0.5;
    for (let k = 0; k < n; k++) { const s = b * (0.98 - k * 0.14), l = 30 - k * 7; heil.k(x - s / 2, x + s / 2, h + k * 24 - k * k * 3, h + (k + 1) * 24 - (k + 1) * (k + 1) * 3, z - s / 2, z + s / 2, c, 2, 'u'); riss.in(x + (r() - 0.35) * 22, y, z + (r() - 0.5) * 16, r() * 0.9, (g) => { g.k(-s / 2, s / 2, 0, l, -s / 2, s / 2, c, 5); }); for (let i = 0; i < 5; i++) { const e = 1.4 + r() * 3.6, px = x + (r() - 0.5) * b * 1.9, py = y - luft * 0.4 + r() * luft * 0.8, pz = z + (r() - 0.5) * b; pyramide(px, pz, e, py, py + e * 1.2, c, 1, 0, riss); pyramide(px, pz, e, py, py - e * 0.8, c, 1, 0, riss); } y += l + luft * (0.5 + k * 0.25); }
  }
  // bridge
  const br = F('#ffffff'), stein = F('#fff2e4'), stahl = F('#8fd0cc'), A = gross ? [300, -150] : [150, -330], B2 = gross ? [720, -230] : [560, -430], L = Math.hypot(B2[0] - A[0], B2[1] - A[1]); f.in(A[0], 0, A[1], Math.atan2(-(B2[1] - A[1]), B2[0] - A[0]), () => {
    // three tones: brick towers with pale caps, teal steel, a lit edge along the deck
    f.k(-160, L + 160, 26, 30, -6, 6, stahl, 6); for (const z of [-6.3, 6.3]) f.k(-160, L + 160, 30, 30.7, z - 0.3, z + 0.3, F('#ffd9a0', 1.3), 1, 'u');
    for (const x of [90, L - 90]) { for (const z of [-7, 7]) { f.k(x - 4, x + 4, -6, 84, z - 2.5, z + 2.5, stein, 6); f.k(x - 4.4, x + 4.4, 84, 87, z - 2.9, z + 2.9, F('#ffe4bc', 1.3), 1, 'u'); } f.k(x - 4.6, x + 4.6, 76, 83, -10, 10, stein, 6); f.k(x - 4, x + 4, 44, 50, -7, 7, stein, 6); }
    const seil = (x0, y0, x1, y1, tief) => { let v = null; for (let i = 0; i <= 20; i++) { const u = i / 20, p = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * tief]; for (const z of [-7, 7]) { if (v) f.stab([v[0], v[1], z], [p[0], p[1], z], 0.9, stahl, 6); f.k(p[0] - 0.22, p[0] + 0.22, 28, p[1], z - 0.2, z + 0.2, stahl, 6, 'uo'); } v = p; } };
    seil(90, 84, L - 90, 84, 50); seil(-130, 32, 90, 84, 14); seil(L - 90, 84, L + 130, 32, 14);
  });
  const m = new THREE.ShaderMaterial({ vertexColors: true, uniforms: { uLicht: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'attribute float aStoff; flat varying float vS; varying vec3 vP, vN, vC; void main() { vS = aStoff; vP = position; vN = normal; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `uniform vec3 uLicht; flat varying float vS; varying vec3 vP, vN, vC; float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
      void main() { vec3 n = normalize( vN ); int s = int( vS + 0.5 ); float l = smoothstep( 0.3, 0.5, dot( n, normalize( vec3( 0.9, 0.42, 0.2 ) ) ) ), fern = smoothstep( 420.0, 1300.0, length( vP.xz ) ), u = abs( n.x ) > abs( n.z ) ? vP.z : vP.x, wand = step( abs( n.y ), 0.5 );
        // shade and sunlit side per depth: dark blue, blue, lavender
        vec3 sch = s == 0 ? vec3( 0.06, 0.09, 0.2 ) : s == 6 ? vec3( 0.075, 0.12, 0.19 ) : s == 3 ? vec3( 0.3, 0.42, 0.7 ) : s == 4 ? vec3( 0.12, 0.26, 0.56 ) : s == 1 ? mix( vec3( 0.13, 0.13, 0.3 ), vec3( 0.42, 0.42, 0.78 ), fern ) : vec3( 0.17, 0.25, 0.56 ),
             li = s == 0 ? vec3( 0.86, 0.36, 0.17 ) : s == 6 ? vec3( 0.55, 0.22, 0.13 ) : s == 3 ? vec3( 0.66, 0.58, 0.72 ) : s == 4 ? vec3( 0.95, 0.72, 0.5 ) : s == 1 ? vec3( 0.9, 0.55, 0.36 ) : vec3( 0.95, 0.56, 0.36 );
        vec3 c = mix( sch, li, l ) * vC; c *= mix( 0.86, 1.12, smoothstep( 0.0, 160.0, vP.y ) );
        if ( wand > 0.5 && s != 1 && s != 3 && s != 6 ) {
          vec2 g = s == 0 ? vec2( 3.1, 4.2 ) : s == 4 ? vec2( 5.6, 8.0 ) : vec2( 5.2, 7.2 ), q = vec2( u, vP.y ) / g, f = fract( q ); float h = hz( floor( q ) ), fe = step( 0.28, f.x ) * step( 0.3, f.y );
          if ( s == 4 ) c = mix( c * 0.8, c * ( 0.94 + 0.2 * h ), step( 0.1, f.y ) ) + vec3( 0.36, 0.2, 0.1 ) * smoothstep( 0.35, 0.5, sin( u * 0.09 + vP.y * 0.03 ) * 0.5 + 0.1 ) * l;
          else c = mix( c * 1.06, c * ( 0.6 + 0.34 * h ), fe );
          if ( h > ( s == 0 ? 0.9 : 0.94 ) ) c = mix( c, vec3( 1.1, 0.66, 0.28 ), fe * ( s == 0 ? 0.9 : 0.55 ) );                 // lit rooms
          if ( l > 0.5 && hz( floor( q * vec2( 0.34, 0.12 ) ) + 5.0 ) > 0.78 ) c = mix( c, vec3( 1.25, 0.86, 0.45 ), fe * 0.6 );   // the sun in the glass
        } else if ( s == 3 ) c *= 0.97 + 0.06 * step( 0.5, fract( vP.y / 26.0 ) );
        // haze: cool blue over the water, thicker with distance
        c = mix( c, vec3( 0.4, 0.55, 0.83 ), ( 0.03 + 0.44 * fern ) * ( 0.34 + 0.66 * exp( -max( vP.y, 0.0 ) / 60.0 ) ) );
        gl_FragColor = vec4( c * uLicht, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.customProgramCacheKey = () => 'brooklyn_kulisse';
  const me = new THREE.Mesh(f.geometrie(), m); me.name = 'b_kulisse';
  for (const [n, g, da] of [['riss', riss, true], ['heil', heil, false]]) { const t = new THREE.Mesh(g.geometrie(), m); t.name = 'b_kulisse_' + n; t.visible = da; me.add(t); me.userData[n] = t; }
  return me;
}

