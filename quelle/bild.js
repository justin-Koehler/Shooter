// Renderer und Nachbearbeitung (Leuchten, Umgebungsverdeckung) je Qualitätsstufe.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { COMIC, comicAus } from './comic.js';
import { FERN } from './material.js';
import { blickSchritt } from './sicht.js';
import { STUFEN, pixelVerhaeltnis } from './stufen.js';

// Letzter Schliff im Bildraum: Farbstimmung (kühle Schatten, warme Lichter), Vignette, feines Korn,
// Farbsäume am Rand bei Treffern und ein entsättigtes, rot pulsierendes Bild, wenn das Leben knapp ist.
const _schrei = new THREE.Vector3();
const SCHLIFF = {
  uniforms: { tDiffuse: { value: null }, uZeit: { value: 0 }, uTreffer: { value: 0 }, uNot: { value: 0 }, uKorn: { value: 0.004 }, uStimmung: { value: 1 },
    uSchlag: { value: 0 }, uTempo: { value: 0 }, uHieb: { value: new THREE.Vector3() }, uRiss: { value: new THREE.Vector3(0.5, 0.5, 0) }, uSchrei: { value: new THREE.Vector4(0.5, 0.5, 0, 0) }, uSeite: { value: 1.7 }, uScharf: { value: 0 }, uZeichnung: { value: 0 }, uStrich: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, uPunkt: { value: new THREE.Vector2(1 / 1280, 1 / 720) } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform float uScharf; uniform vec2 uPunkt, uStrich;
    uniform sampler2D tDiffuse; uniform float uZeit, uTreffer, uNot, uKorn, uStimmung, uSchlag, uTempo, uSeite, uZeichnung; uniform vec3 uHieb, uRiss; uniform vec4 uSchrei; varying vec2 vUv;
    float hell(vec2 p) { return dot(texture2D(tDiffuse, p).rgb, vec3(0.3, 0.55, 0.15)); }
    float zufall(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 m = vUv - 0.5; float r2 = dot(m, m);
      vec2 q = m * vec2(uSeite, 1.0);   // round on screen
      // colour split: on hits towards the rim, and around a rift in the sky (Spider-Verse, only there)
      vec2 zr = (vUv - uRiss.xy) * vec2(uSeite, 1.0);
      vec2 saum = m * 0.075 * uTreffer * r2 + vec2(0.0024, 0.0008) * uRiss.z * exp(-dot(zr, zr) * 14.0) + m * 0.03 * uSchlag + m * 0.022 * uTempo * r2;
      // the Screamer's voice: three rings run outwards from its mouth and bend the picture
      vec2 zs = (vUv - uSchrei.xy) * vec2(uSeite, 1.0), orte = vUv;
      if (uSchrei.w > 0.001) { float ds = length(zs) + 1e-4, w = 0.0; for (int i = 0; i < 3; i++) { float x = (ds - uSchrei.z + float(i) * 0.13) / 0.045; w += x * exp(-x * x); } vec2 ab = zs / ds * w * uSchrei.w / vec2(uSeite, 1.0); orte += ab * 0.05; saum += ab * 0.012; }
      vec3 c = vec3(texture2D(tDiffuse, orte + saum).r, texture2D(tDiffuse, orte).g, texture2D(tDiffuse, orte - saum).b);
      // reduced resolution: sharpen a little before the browser scales the picture up, never beyond the neighbours (no halos)
      if (uScharf > 0.01) {
        vec3 n1 = texture2D(tDiffuse, orte + vec2(uPunkt.x, 0.0)).rgb, n2 = texture2D(tDiffuse, orte - vec2(uPunkt.x, 0.0)).rgb, n3 = texture2D(tDiffuse, orte + vec2(0.0, uPunkt.y)).rgb, n4 = texture2D(tDiffuse, orte - vec2(0.0, uPunkt.y)).rgb;
        c = clamp(c + (c * 4.0 - n1 - n2 - n3 - n4) * uScharf * 0.5, min(c, min(min(n1, n2), min(n3, n4))), max(c, max(max(n1, n2), max(n3, n4))));
      }
      // Stimmung (doku/stil.md): Schatten blauviolett und offen, Lichter golden, klare satte Farben
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      vec3 ton = mix(vec3(0.99, 0.99, 1.04), vec3(1.05, 1.01, 0.94), smoothstep(0.1, 0.7, l));
      vec3 g = c * mix(vec3(1.0), ton, uStimmung);
      g += vec3(0.012, 0.014, 0.034) * uStimmung * (1.0 - smoothstep(0.0, 0.25, l));   // open shadows, never black
      float satt = max(g.r, max(g.g, g.b)); satt = (satt - min(g.r, min(g.g, g.b))) / max(satt, 0.001);
      g = mix(vec3(dot(g, vec3(0.2126, 0.7152, 0.0722))), g, 1.0 + uStimmung * smoothstep(0.03, 0.3, l) * (0.26 - 0.4 * satt));   // vibrance: pale colours gain, a red that is already red does not
      float winkel = atan(q.y, q.x), weit = length(q);
      // speed lines: cream strokes from the rim, redrawn twelve times a second like an animation on twos
      if (uTempo > 0.01) {
        float takt = floor(uZeit * 12.0), feld = floor(winkel * 28.0), z1 = zufall(vec2(feld, takt)), mitte = abs(fract(winkel * 28.0) - 0.5);
        float anfang = 0.52 + 0.4 * zufall(vec2(takt, feld));
        float strich = step(0.62, z1) * smoothstep(anfang, anfang + 0.25, weit) * (1.0 - smoothstep(0.05, 0.05 + 0.34 * clamp(weit - anfang, 0.0, 1.0), mitte));
        g = mix(g, vec3(1.0, 0.96, 0.86), strich * uTempo * 0.75);
      }
      // smear of a melee swing: one inked crescent across the view (uHieb: progress, tilt, strength)
      if (uHieb.z > 0.01) {
        float cs = cos(uHieb.y), sn = sin(uHieb.y); vec2 h = mat2(cs, -sn, sn, cs) * q; h.y += 0.3;
        float bogen = length(h * vec2(0.75, 1.0)) - 0.42, lauf = h.x / 1.5 + 0.5, kopf = uHieb.x * 1.35;
        float dick = 0.06 * smoothstep(kopf - 0.8, kopf - 0.1, lauf) * sqrt(clamp((kopf - lauf) * 9.0, 0.0, 1.0)) * smoothstep(0.0, 0.2, h.y);
        float haar = 0.6 + 0.4 * step(0.35, fract(bogen * 34.0 + 0.3 * zufall(vec2(floor(bogen * 34.0), 3.0))));
        float ink = step(abs(bogen), dick), kern = step(abs(bogen + 0.012), dick * 0.72);
        g = mix(g, vec3(0.05, 0.07, 0.2), ink * uHieb.z * 0.85); g = mix(g, mix(vec3(1.0, 0.5, 0.12), vec3(1.0, 0.95, 0.75), smoothstep(0.5, 1.0, lauf / max(kopf, 0.01))) , kern * haar * uHieb.z);
      }
      // cutscene panels (szenenregie.js): the living picture as a drawing – ink, flat colours, printed dots, lines redrawn six times a second
      if (uZeichnung > 0.01) {
        float takt = floor(uZeit * 6.0); vec2 feld = vUv / (uStrich * 26.0), fk = floor(feld), fr = fract(feld); fr = fr * fr * (3.0 - 2.0 * fr);
        #define ZITTER(o) (vec2(zufall(fk + o + takt * 3.1), zufall(fk + o + 41.0 + takt * 1.7)) - 0.5)
        vec2 z = mix(mix(ZITTER(vec2(0.0)), ZITTER(vec2(1.0, 0.0)), fr.x), mix(ZITTER(vec2(0.0, 1.0)), ZITTER(vec2(1.0)), fr.x), fr.y) * uStrich * 2.2, u = vUv + z, d = uStrich * 1.15;
        float a1 = hell(u + vec2(-d.x, -d.y)), a2 = hell(u + vec2(0.0, -d.y)), a3 = hell(u + vec2(d.x, -d.y)), b1 = hell(u + vec2(-d.x, 0.0)), b3 = hell(u + vec2(d.x, 0.0)), c1 = hell(u + vec2(-d.x, d.y)), c2 = hell(u + vec2(0.0, d.y)), c3 = hell(u + d);
        float kante = length(vec2(a3 + 2.0 * b3 + c3 - a1 - 2.0 * b1 - c1, c1 + 2.0 * c2 + c3 - a1 - 2.0 * a2 - a3));
        vec3 f = g; float lh = max(dot(f, vec3(0.3, 0.55, 0.15)), 0.001), st = lh * 5.0, stufe = (floor(st) + smoothstep(0.42, 0.58, fract(st))) / 5.0;
        f *= mix(1.0, (stufe + 0.05) / lh, 0.55); f = mix(vec3(dot(f, vec3(0.3, 0.55, 0.15))), f, 1.14);
        vec2 r = mat2(0.866, -0.5, 0.5, 0.866) * (vUv / uStrich) / 5.5; float p = length(fract(r) - 0.5), ton = smoothstep(0.62, 0.12, lh);
        f = mix(f, f * vec3(0.6, 0.54, 0.86), (1.0 - smoothstep(0.42 * ton, 0.42 * ton + 0.14, p)) * 0.5 * step(0.04, ton));
        f = mix(f, vec3(0.085, 0.055, 0.19), smoothstep(0.34, 0.95, kante) * 0.88);
        f = f * vec3(1.02, 0.995, 0.955) + vec3(0.014, 0.008, 0.02) + (zufall(floor(vUv / uStrich / 1.5)) - 0.5) * 0.018;
        // the drawing does not fade, it dissolves: from the middle outwards, in flakes
        float flocke = mix(mix(zufall(fk + 3.0), zufall(fk + vec2(4.0, 3.0)), fr.x), mix(zufall(fk + vec2(3.0, 4.0)), zufall(fk + 4.0), fr.x), fr.y) * 0.55 + (1.0 - clamp(weit * 1.1, 0.0, 1.0)) * 0.45;
        g = mix(g, f, smoothstep(0.0, 0.18, uZeichnung * 1.18 - flocke));
      }
      // impact frame: for a blink the picture is ink, gold and paper only, with strokes running to the middle
      if (uSchlag > 0.01) {
        float tl = dot(c, vec3(0.3, 0.55, 0.15));
        float strahl = step(0.5, zufall(vec2(floor(winkel * 22.0), 7.0))) * smoothstep(0.34, 0.95, weit) * 0.4;
        vec3 druck = mix(vec3(0.05, 0.05, 0.2), vec3(1.0, 0.72, 0.2), smoothstep(0.2, 0.23, tl + strahl));
        druck = mix(druck, vec3(1.0, 0.97, 0.88), smoothstep(0.46, 0.49, tl + strahl));
        g = mix(g, druck, uSchlag);
      }
      // knappes Leben: Farbe weicht, Rand pulsiert rot
      float puls = 0.65 + 0.35 * sin(uZeit * 6.0);
      g = mix(g, vec3(l) * vec3(1.05, 0.9, 0.88), 0.55 * uNot);
      float rand = smoothstep(0.08, 0.42, r2);
      g = mix(g, vec3(0.55, 0.02, 0.02), rand * uNot * 0.55 * puls);
      g = mix(g, vec3(0.7, 0.05, 0.03), rand * uTreffer * 0.35);
      // Vignette und Korn
      g *= 1.0 - (0.1 + 0.4 * uNot) * smoothstep(0.16, 0.7, r2);
      g += (zufall(vUv * 913.0 + fract(uZeit * 7.13)) - 0.5) * uKorn;
      gl_FragColor = vec4(clamp(g, 0.0, 1.0), 1.0);
    }`,
};

// Lichtstrahlen: helle Bildpunkte rund um die Sonne werden zur Sonne hin verwischt (radiale Unschärfe).
// So fällt Licht in Bahnen zwischen den Hochhäusern hindurch. Wirkt im HDR-Bild, vor dem Leuchten.
const STRAHLEN = {
  uniforms: { tDiffuse: { value: null }, tTiefe: { value: null }, uSonne: { value: new THREE.Vector2(0.5, 0.5) }, uStark: { value: 0 }, uFarbe: { value: new THREE.Color(1, 0.8, 0.6) }, uSeite: { value: 1.7 },
    uLinie: { value: 1 }, uSchritt: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, uNahFern: { value: new THREE.Vector2(0.1, 1000) }, uWinkel: { value: 0.001 }, uFerne: { value: 0 }, uNull: { value: 0 }, uNebel: { value: new THREE.Vector4(0, 0, 0, 0) }, uLicht: { value: new THREE.Color(1, 1, 1) }, uNullUhr: { value: 0 }, uPuls: { value: new THREE.Vector4(0, 0, 0, -1) }, uPulsAuf: { value: new THREE.Vector3(0, 1, 0) }, uPulsStark: { value: 0 }, uPulsHier: { value: 0 }, uBlick: { value: new THREE.Vector2(1, 1) }, uWeich: { value: 0 }, uSchaerfe: { value: 3 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse, tTiefe; uniform vec2 uSonne; uniform float uStark, uSeite; uniform vec3 uFarbe; uniform float uLinie, uWinkel; uniform float uFerne, uWeich, uSchaerfe, uNull, uNullUhr; uniform vec4 uNebel, uPuls; uniform vec3 uLicht, uPulsAuf; uniform float uPulsStark, uPulsHier; uniform vec2 uBlick; uniform vec2 uSchritt, uNahFern; varying vec2 vUv;
    float hell(vec2 p) {
      vec3 t = texture2D(tDiffuse, p).rgb;
      float l = dot(t, vec3(0.2126, 0.7152, 0.0722));
      float himmel = step(0.99999, texture2D(tTiefe, p).r);   // nichts gezeichnet = Himmel
      vec2 d = (p - uSonne) * vec2(uSeite, 1.0);
      // nur freier Himmel, hell und in der Nähe der Sonne
      return himmel * (0.3 + smoothstep(0.04, 0.9, l)) * exp(-dot(d, d) * 2.5);
    }
    // 1 / distance: linear across any flat surface on screen, so only true edges bend it
    float kehr(vec2 p) { float d = texture2D(tTiefe, p).r; return 1.0 / uNahFern.x - d * (1.0 / uNahFern.x - 1.0 / uNahFern.y); }
    // ink lines (doku/stil.md): outlines strong and dark blue, bevels and corners thin, both gone in the distance
    // returns x: ink, y: painted light on a worn edge that stands out (houses and things only, near by)
    vec2 tinte(float figur) {
      float w = kehr(vUv), z = 1.0 / w;
      if (z > uNahFern.y * 0.98) return vec2(0.0);
      vec2 s = uSchritt * mix(1.0, 0.55, smoothstep(12.0, 70.0, z)) * (1.0 + 1.0 * figur * (1.0 - smoothstep(10.0, 45.0, z)));   // at 1080p: figures 2.2 px (Justin, 30 Dec, 16:16), architecture below 1
      float a = 2.0 * w - kehr(vUv + vec2(s.x, 0.0)) - kehr(vUv - vec2(s.x, 0.0));
      float b = 2.0 * w - kehr(vUv + vec2(0.0, s.y)) - kehr(vUv - vec2(0.0, s.y));
      float k = max(a, b) * z, nah = 1.0 - smoothstep(6.0, 22.0, z), stark = mix(0.72, 1.0, figur);
      float umriss = smoothstep(0.12, 0.32, k) * (1.0 - smoothstep(25.0, mix(110.0, 180.0, figur), z)) * stark;
      float vor = smoothstep(1.2, 2.6, k / uWinkel) * nah, tief = smoothstep(1.2, 2.8, -min(a, b) * z / uWinkel) * nah * (1.0 - smoothstep(0.03, 0.08, -min(a, b) * z));
      return vec2(max(umriss, max(vor * 0.28 * figur, tief * 0.34)), vor * (1.0 - figur) * (1.0 - smoothstep(0.1, 0.2, k)));
    }
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float a0 = texture2D(tDiffuse, vUv).a; vec2 li = uLinie > 0.01 ? tinte(step(0.2, a0) * step(a0, 0.6)) : vec2(0.0); float t = li.x;
      c *= 1.0 + 0.42 * li.y * uLinie * smoothstep(0.36, 0.9, a0);
      if (t > 0.01) {   // never black: the ink takes its colour from the thing it outlines (Justin, 30 Dec: #192638, #412E32, #30243D)
        vec4 c4 = texture2D(tDiffuse, vUv); vec3 n = c / max(max(c.r, max(c.g, c.b)), 0.001);
        vec3 f = mix(vec3(0.0097, 0.0194, 0.05), vec3(0.0529, 0.0273, 0.0319) * vec3(1.2, 0.8, 0.8), smoothstep(0.08, 0.35, n.r - n.b));   // metal dark blue, brick red-brown
        f = mix(f, vec3(0.008, 0.05, 0.034), smoothstep(0.02, 0.16, n.g - max(n.r, n.b)));   // plants dark green
        // figures (define COMIC_FIGUR): orange cloth #542439, helmet #491D31, skin #633444, trousers and metal #182238; thinner where the light falls, full in the shade
        float fi = 1.0 - smoothstep(0.6, 0.9, c4.a); f = mix(f, vec3(0.011, 0.012, 0.036) + max(n.r - n.b, 0.0) * vec3(0.078, 0.007, 0.004), fi);
        t *= 1.0 - 0.45 * fi * smoothstep(0.25, 0.9, max(c.r, max(c.g, c.b)));
        t *= smoothstep(0.06, 0.36, c4.a);                                                    // dense clouds lower alpha: no ink through steam (bruchbild.js)
        c = mix(c, f + c * 0.15, t * uLinie * 0.8);
      }
      // four depths (Justin, 30 Dec): to 10 m crisp, to 40 m as it is, to 120 m less contrast, beyond that a soft blue-violet skyline
      if (uFerne > 0.01) {
        float z = 1.0 / kehr(vUv), deckt = texture2D(tDiffuse, vUv).a, figur = (1.0 - 0.75 * step(0.2, deckt) * step(deckt, 0.6)) * smoothstep(0.0, 0.2, deckt);   // steam (alpha 0) has its own haze
        if (z < 14.0) {
          vec3 um = texture2D(tDiffuse, vUv + vec2(uSchritt.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(uSchritt.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, uSchritt.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, uSchritt.y)).rgb;
          c = max(c + clamp(c - um * 0.25, -0.12, 0.12) * 0.45 * smoothstep(14.0, 8.0, z) * uFerne, 0.0);
        } else if (z < uNahFern.y * 0.98) {
          float l = dot(c, vec3(0.2126, 0.7152, 0.0722)), a = smoothstep(38.0, 125.0, z), b = smoothstep(115.0, 380.0, z);
          vec3 luft = mix(vec3(0.42, 0.43, 0.78), vec3(0.33, 0.4, 0.86), b) * uLicht;
          c = mix(c, mix(vec3(l), c, 0.8) * vec3(0.95, 0.96, 1.08), (0.45 * a + 0.55 * b) * figur * uFerne);
          c = mix(c, luft, (0.08 * a + 0.34 * b) * figur * uFerne);
        }
      }
      if (uNebel.a > 0.01) { float z = min(1.0 / kehr(vUv), 420.0), d = texture2D(tDiffuse, vUv).a; c = mix(c, uNebel.rgb, (z > 400.0 ? 0.62 * uNebel.a : 0.93 * (1.0 - exp(-z * 0.022 * pow(uNebel.a, 1.6)))) * (1.0 - 0.6 * step(0.2, d) * step(d, 0.6))); }   // fog and heavy rain (tageszeit.js)
      // Reality Pulse (weltpuls.js): a front that runs through the streets, behind it for a moment the colours and outlines of the other Brooklyn
      if (uPulsStark > 0.01) {
        float z = min(1.0 / kehr(vUv), 420.0); vec3 o = vec3((vUv * 2.0 - 1.0) * uBlick, -1.0) * z - uPuls.xyz; o -= uPulsAuf * dot(o, uPulsAuf); float b = uPuls.w - length(o), an = clamp(b / 9.0, 0.0, 1.0) * clamp((190.0 - b) / 70.0, 0.0, 1.0) * step(0.0, b) * uPulsStark; if (z > 400.0) an = uPulsHier;
        if (an > 0.0) { vec2 v = uSchritt * vec2(5.0, -2.0) * an; vec3 g = texture2D(tDiffuse, vUv + v).rgb, h = texture2D(tDiffuse, vUv - v).rgb; float l = dot(c, vec3(0.25, 0.6, 0.15)), kante = clamp(abs(dot(g - h, vec3(0.33))) * 3.0, 0.0, 1.0), warm = smoothstep(0.9, 1.6, max(c.r, c.g));
          vec3 e = mix(vec3(0.006, 0.035, 0.07), vec3(0.1, 0.42, 0.44), smoothstep(0.02, 0.75, l)); e = mix(e, vec3(0.5, 0.85, 0.78), smoothstep(0.7, 1.2, l)); e = mix(e, vec3(1.5, 0.8, 0.25), warm * step(z, 300.0)); e += vec3(0.2, 0.75, 0.72) * kante * 0.45 * smoothstep(120.0, 15.0, z); c = mix(c, e, 0.9 * an); }
        float w = 2.4 + z * 0.02, f = abs(b), pu = step(length(fract(gl_FragCoord.xy * mat2(0.8, 0.6, -0.6, 0.8) * uSchritt.y * 110.0) - 0.5), 0.45 * smoothstep(9.0 * w, 0.0, f));
        c = mix(c, vec3(0.42, 0.12, 0.95), pu * 0.75 * uPulsStark * step(z, 400.0)); c += (vec3(1.6, 0.85, 0.2) * smoothstep(1.6 * w, 0.5 * w, f) + vec3(1.0, 1.0, 0.85) * smoothstep(0.5 * w, 0.1 * w, f)) * uPulsStark * step(z, 400.0);
      }
      // Ground Zero (viertelton.js): violet shade, light that breathes with the core, colours that slip out of register now and then
      if (uNull > 0.01) {
        float ruck = smoothstep(0.93, 0.98, sin(uNullUhr * 0.7) * sin(uNullUhr * 1.13 + 1.0)), v = (0.7 + 3.6 * ruck) * uNull; vec2 o = vec2(uSchritt.x * v, 0.0);
        c.r = max(c.r + texture2D(tDiffuse, vUv + o).r - texture2D(tDiffuse, vUv).r, 0.0); c.b = max(c.b + texture2D(tDiffuse, vUv - o).b - texture2D(tDiffuse, vUv).b, 0.0);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(c, vec3(l), 0.18 * uNull); c += vec3(0.035, 0.0, 0.085) * uNull * smoothstep(0.4, 0.0, l); c *= 1.0 + 0.05 * uNull * sin(uNullUhr * 1.5);
      }
      // menu and cut scenes only: what lies behind the hero goes softly out of focus
      if (uWeich > 0.01) {
        float zm = min(1.0 / kehr(vUv), 60.0), r0 = clamp((zm - uSchaerfe - 0.8) / 14.0, 0.0, 1.0) * uWeich;
        if (r0 > 0.02) {
          vec3 s = c * 0.2; float n = 0.2;
          for (int i = 0; i < 30; i++) {
            float k = float(i) + 0.5, r = sqrt(k / 30.0), w = k * 2.39996; vec2 p = vUv + vec2(cos(w), sin(w)) * r * r0 * 5.5 * uSchritt;
            float z = 1.0 / kehr(p), g = step(uSchaerfe + 0.8, z);   // nothing sharp bleeds into the soft part
            vec3 q = min(texture2D(tDiffuse, p).rgb, vec3(3.0)); g /= 1.0 + max(q.r, max(q.g, q.b)); s += q * g; n += g;
          }
          c = mix(c, s / n, smoothstep(0.02, 0.2, r0));
        }
      }
      if (uStark < 0.01) { gl_FragColor = vec4(c, 1.0); return; }
      vec2 schritt = (uSonne - vUv) / 30.0 * 0.92;
      vec2 p = vUv; float summe = 0.0, gew = 1.0;
      float z = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
      p += schritt * z; vec2 quer = vec2(-schritt.y, schritt.x) * uNull;
      for (int i = 0; i < 30; i++) { summe += hell(p) * gew; gew *= 0.955; p += schritt + quer * 1.6 * sin(float(i) * 0.55 + uNullUhr * 0.8); }   // bent rays in Ground Zero
      vec2 d = (vUv - uSonne) * vec2(uSeite, 1.0);
      float nah = exp(-dot(d, d) * 1.6);
      gl_FragColor = vec4(c + uFarbe * summe / 30.0 * uStark * 1.6 * (0.35 + 0.65 * nah), 1.0);
    }`,
};

// ShaderPass, der zusätzlich die Tiefe des gerade gezeichneten Bildes bekommt
class TiefenPass extends ShaderPass {
  render(r, schreib, lies, dt, maske) {
    this.uniforms.tTiefe.value = lies.depthTexture;
    super.render(r, schreib, lies, dt, maske);
  }
}

// The main picture remembers the depth it was drawn with; the ambient occlusion reads its normals from that depth
// (instead of drawing the whole city a second time just for normals).
class HauptPass extends RenderPass {
  render(r, schreib, lies, dt, maske) { super.render(r, schreib, lies, dt, maske); this.tiefe = lies.depthTexture; }
}
class TiefenAO extends GTAOPass {
  setSize(w, h) { const k = this.anteil || 1; super.setSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); }
  render(r, schreib, lies, dt, maske) {
    const t = this.haupt.tiefe;
    this.gtaoMaterial.uniforms.tDepth.value = t; this.pdMaterial.uniforms.tDepth.value = t;
    super.render(r, schreib, lies, dt, maske);
  }
}

// Leuchten in kleinerer Auflösung (Mittel: halbiert)
class KleinBloom extends UnrealBloomPass {
  setSize(w, h) { const k = this.anteil || 1; super.setSize(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))); }
}

export class Bild {
  // glatt: Kantenglättung der Zeichenfläche selbst; mit Nachbearbeitung glätten deren Zielbilder, dann wäre das doppelt bezahlt
  constructor(canvas, { glatt = true } = {}) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: glatt, powerPreference: 'high-performance', stencil: false });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;   // r187: PCF with shadow.radius (Vogel disk) is the soft one; PCFSoft was removed
    this.r.info.autoReset = false;
    this.composer = null;
    this.stufe = null;
    this.schliff = null;
    if (comicAus()) COMIC.x = 0;
    this.wirkung = { treffer: 0, not: 0, stimmung: 1, sonne: { x: 0.5, y: 0.5, stark: 0 }, tag: 0, tempo: 0, schrei: null, ferne: 0, null: 0, uhr: 0, puls: { x: 0, z: 0, r: -1, stark: 0, hier: 0 }, nebel: new THREE.Vector4(0, 0, 0, 0), kampf: 0, weich: 0, schaerfe: 3, riss: { x: 0.5, y: 0.5, stark: 0 }, zeichnung: 0 };   // von außen gesetzt; Treffer klingt von selbst ab
    this.skala = 1;          // share of the screen's resolution (the performance director in leistung.js sets it)
    this.nach = 0;           // post-processing taken back: 1 no ambient occlusion and sun shafts, 2 also no bloom
    this.uhr = null;         // GPU timer (gpuUhr below), if the browser has one
    this.gpuMs = null;       // called with every measured GPU time
    this.schattenTakt = 1;   // 2: the shadow map is drawn every second frame only
    this.bildNr = 0;
    this.schlagUhr = 0; this.schlagPause = 0; this.hiebUhr = 0; this.hiebNeigung = 0; this.blitze = true; this.effekte = 1; this.raster = 1;   // blitze: the player allows shake and flashes
    this.uhr = gpuUhr(this.r.getContext());
    this.fx = new URLSearchParams(window.location.search).get('fx') || '';   // ?fx=schlag,tempo,hieb holds an effect for a picture
  }

  // fewer pixels when the frame rate drops (the composer's targets follow); no rebuild of the passes
  setzeSkala(k) {
    k = Math.max(0.4, Math.min(1, k));
    if (Math.abs(k - this.skala) < 1e-3 || !this.s) return;
    this.skala = k;
    this.groesse();
  }

  setze(name, scene, kamera) {
    const s = STUFEN[name];
    this.stufe = name; this.s = s; this.scene = scene; this.kamera = kamera;
    this.r.setPixelRatio(this._pr());
    if (this.composer) { for (const p of this.composer.passes) if (p.dispose) p.dispose(); this.composer.dispose(); this.composer = null; }
    this.ao = this.bloom = this.strahlen = this.schliff = null;
    const w = window.innerWidth, h = window.innerHeight;
    this.r.setSize(w, h, false);
    if (s.nachbearbeitung) {
      const pr = this.r.getPixelRatio();
      const ziel = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: s.msaa });
      if (s.strahlen !== false || s.verdeckung) ziel.depthTexture = new THREE.DepthTexture(w * pr, h * pr);
      const c = new EffectComposer(this.r, ziel);
      const haupt = this.haupt = new HauptPass(scene, kamera);
      c.addPass(haupt);
      if (s.strahlen !== false) { this.strahlen = new TiefenPass(STRAHLEN); c.addPass(this.strahlen); } else this.strahlen = null;
      if (s.verdeckung) {
        const ao = new TiefenAO(scene, kamera, w, h, { depthTexture: ziel.depthTexture });
        ao.haupt = haupt; ao.anteil = s.verdeckung;
        // shade in corners is blue-violet, never grey or black, and a little firmer than measured (Justin, 30 Dec, 14:29, section 2.2)
        ao.blendMaterial.fragmentShader = 'uniform float intensity; uniform sampler2D tDiffuse; varying vec2 vUv; void main() { float a = texture2D( tDiffuse, vUv ).r; a = mix( 1.0, a, intensity ); a = a * a * ( 1.35 - 0.35 * a ); gl_FragColor = vec4( mix( vec3( 0.3, 0.23, 0.52 ), vec3( 1.0 ), a ), 1.0 ); }';
        ao.updateGtaoMaterial({ radius: 1.3, distanceExponent: 1.3, thickness: 1.4, scale: 1.2, samples: 8 });   // 12 -> 8: same look after the denoiser, far less work
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 8 });
        this.ao = ao;
        c.addPass(ao);
      }
      if (this.vorn) {
        // Die Waffe in der Hand: eigene Szene, nach der Welt gezeichnet, mit frischer Tiefe (ragt nie in Wände).
        const p = new RenderPass(this.vorn.scene, this.vorn.kamera);
        p.clear = false; p.clearDepth = true;
        c.addPass(p);
      }
      this.bloom = new KleinBloom(new THREE.Vector2(w, h), 0.36, 0.5, 1.25);
      this.bloom.anteil = s.bloom;
      // Deckel: sehr helle Stellen (Explosion, Blitz, Sonne) leuchten nur begrenzt über – sonst wird das ganze Bild weiß.
      this.bloom.highPassUniforms.smoothWidth.value = 0.5;   // only what truly glows
      this.bloom.materialHighPassFilter.fragmentShader = `
        uniform sampler2D tDiffuse; uniform vec3 defaultColor; uniform float defaultOpacity, luminosityThreshold, smoothWidth; varying vec2 vUv;
        void main() {
          vec4 t = texture2D(tDiffuse, vUv);
          if (!(t.r + t.g + t.b < 1e6)) t = vec4(0.0, 0.0, 0.0, 1.0);   // ein ungültiger Bildpunkt (NaN) darf sich nicht über das ganze Bild verteilen
          float m = max(t.r, max(t.g, t.b));
          if (m > 2.6) t.rgb *= 2.6 / m;
          float v = dot(t.rgb, vec3(0.2126, 0.7152, 0.0722));
          gl_FragColor = mix(vec4(defaultColor, defaultOpacity), t, smoothstep(luminosityThreshold, luminosityThreshold + smoothWidth, v));
        }`;
      this.bloom.materialHighPassFilter.needsUpdate = true;
      c.addPass(this.bloom);
      c.addPass(new OutputPass());
      this.schliff = new ShaderPass(SCHLIFF);
      c.addPass(this.schliff);
      this.composer = c;
    }
    this.groesse(); this.setzeNach(this.nach);
  }

  // Nachbearbeitung zurücknehmen, ohne etwas neu zu übersetzen
  setzeNach(n) {
    this.nach = n;
    if (!this.composer) return;
    if (this.ao) this.ao.enabled = n < 1;
    if (this.bloom) this.bloom.enabled = n < 2;
  }

  _pr() { return pixelVerhaeltnis(window.devicePixelRatio, this.s || STUFEN.mittel, this.skala, window.innerWidth, window.innerHeight); }

  groesse() {
    const w = window.innerWidth, h = window.innerHeight;
    if (this.verloren) return;   // context lost: wait for it to come back (main.js rebuilds then)
    const pr = this._pr();
    if (pr !== this.r.getPixelRatio()) { this.r.setPixelRatio(pr); if (this.composer) this.composer.setPixelRatio(pr); }
    this.r.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    if (this.kamera) { this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix(); }
    if (this.vorn && this.vorn.groesse) this.vorn.groesse(w, h);
  }

  // impact frame for a truly strong hit (finisher, big blast): about three frames, never more than one a second (flashes are tiring
  // and can be dangerous), and none at all when the player turned shake and flashes off
  schlag(dauer = 0.055) { if (!this.blitze || this.effekte < 0.1 || this.schlagPause > 0 || !COMIC.x) return; this.schlagUhr = dauer; this.schlagPause = 1; }
  // smear of a melee swing; neigung in radians, sign = side it comes from
  hieb(neigung = 0.35) { if (COMIC.x) { this.hiebUhr = 1; this.hiebNeigung = neigung; } }

  // Shader übersetzen, bevor der erste Kampf beginnt. Das Ziel muss dasselbe sein wie im Spiel (Zielbild oder Bildschirm),
  // sonst entstehen andere Shader, und es ruckelt doch.
  async warm() {
    const t = performance.now(), r = this.r;
    r.setRenderTarget(this.composer ? this.composer.readBuffer : null);
    try { const a = r.compileAsync(this.scene, this.kamera), b = this.vorn ? r.compileAsync(this.vorn.scene, this.vorn.kamera) : null; await Promise.race([Promise.all([a, b]), new Promise((f) => setTimeout(f, 8000))]); }
    finally { r.setRenderTarget(null); }
    this.warmMs = performance.now() - t; this.warmShader = r.info.programs.length;
  }

  // Kosten je Durchlauf in ms (Stresstest): nach jedem wird auf die Grafikkarte gewartet, deshalb nie im laufenden Spiel
  durchlaeufe(n = 4) {
    const gl = this.r.getContext(), p = new Uint8Array(4), warte = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p), aus = [], summe = new Map();
    const passe = this.composer ? this.composer.passes : [];
    const huelle = (name, o, f) => { const alt = o[f]; o[f] = function (...a) { const t = performance.now(); alt.apply(this, a); gl.finish(); warte(); summe.set(name, (summe.get(name) || 0) + performance.now() - t); }; aus.push(() => { delete o[f]; if (o[f] !== alt) o[f] = alt; }); };
    passe.forEach((q, i) => { if (q.enabled) huelle(i + ' ' + (q === this.ao ? 'Umgebungsverdeckung' : q === this.bloom ? 'Leuchten' : q === this.strahlen ? 'Konturen und Strahlen' : q === this.schliff ? 'Schliff' : i === 0 ? 'Welt mit Schatten' : q.scene ? 'Waffe' : 'Farbausgabe'), q, 'render'); });
    huelle('davon Schattenkarte', this.r.shadowMap, 'render');
    if (!passe.length) huelle('Welt und Waffe', this.r, 'render');
    try { for (let i = 0; i < n; i++) this.zeichne(0.001); } finally { for (const f of aus) f(); }
    return [...summe].map(([name, ms]) => ({ name, ms: +(ms / n).toFixed(2) })).sort((a, b) => b.ms - a.ms);
  }

  zeichne(dt = 0.016) {
    if (this.uhr) { const ms = this.uhr.an(); if (ms != null && this.gpuMs) this.gpuMs(ms); }
    this._zeichne(dt);
    if (this.uhr) this.uhr.aus();
  }

  _zeichne(dt) {
    const w = this.wirkung;
    // world positions once per picture, then everything that builds on them (stapel: gliederstapel.js)
    if (this.scene) { this.scene.matrixWorldAutoUpdate = false; this.scene.updateMatrixWorld(); if (this.kamera && this.stapel) for (const s of this.stapel) s.schritt(this.kamera); }
    if (this.kamera) blickSchritt(this.kamera);   // sicht.js: draw only what the camera sees
    // shadows every second frame under load (they lag one frame behind; the shadow matrix stays with its map)
    this.bildNr++;
    if (this.r.shadowMap.enabled) {
      this.r.shadowMap.autoUpdate = this.schattenTakt <= 1;
      if (this.schattenTakt > 1 && this.bildNr % this.schattenTakt === 0) this.r.shadowMap.needsUpdate = true;
    }
    // the drawn tones stay quiet while nothing happens and come up in a fight (main.js raises w.kampf)
    w.kampf = Math.max(0, w.kampf - dt / 5); const eskal = this.fx.includes('kampf') ? 1 : Math.min(1, w.kampf);
    COMIC.z = this.raster * (0.22 + 0.78 * eskal); COMIC.w = this.raster * (0.35 + 0.65 * eskal);
    COMIC.y = Math.max(0.8, window.innerHeight * this.r.getPixelRatio() / 900);
    if (this.bloom) this.bloom.threshold = 1.15 + 0.75 * w.tag;
    w.treffer = Math.max(0, w.treffer - dt * 2.2);
    // lowest level: no picture pass, so a drawn moment gets only firmer tones, by the browser
    const zf = this.schliff ? '' : w.puls.hier > 0.03 ? `sepia(${w.puls.hier.toFixed(2)}) hue-rotate(${Math.round(136 * w.puls.hier)}deg) saturate(${(1 + 0.7 * w.puls.hier).toFixed(2)}) brightness(${(1 - 0.25 * w.puls.hier).toFixed(2)})` : w.zeichnung < 0.02 ? '' : `contrast(${(1 + 0.12 * w.zeichnung).toFixed(2)}) saturate(${(1 + 0.12 * w.zeichnung).toFixed(2)})`; if (zf !== this.zf) { this.zf = zf; this.r.domElement.style.filter = zf; }
    if (this.schliff) {
      const u = this.schliff.uniforms;
      u.uZeichnung.value = w.zeichnung; { const q = Math.max(1, window.innerHeight * this.r.getPixelRatio() / 900); u.uStrich.value.set(q / (window.innerWidth * this.r.getPixelRatio()), q / (window.innerHeight * this.r.getPixelRatio())); } u.uZeit.value += dt; u.uTreffer.value = Math.min(1, w.treffer); u.uNot.value = w.not; u.uStimmung.value = w.stimmung;
      const an = COMIC.x, fx = this.fx;
      this.schlagUhr -= dt; this.schlagPause -= dt; this.hiebUhr = Math.max(0, this.hiebUhr - dt / 0.17);
      u.uSchlag.value = this.schlagUhr > 0 || fx.includes('schlag') ? (fx ? 1 : 0.4 + 0.6 * this.effekte) : 0;
      u.uTempo.value += ((fx.includes('tempo') ? 1 : w.tempo * an * this.effekte) - u.uTempo.value) * Math.min(1, dt * 9);
      const h = fx.includes('hieb') ? 0.45 : this.hiebUhr;
      u.uHieb.value.set(1 - h, this.hiebNeigung, h > 0 ? Math.min(1, h * 4) * this.effekte : 0);
      const pr = this.r.getPixelRatio(), voll = Math.min(window.devicePixelRatio || 1, this.s.pixel);
      u.uScharf.value = Math.max(0, Math.min(0.5, (1 - pr / voll) * 1.2)); u.uPunkt.value.set(1 / (window.innerWidth * pr), 1 / (window.innerHeight * pr));
      const sr = w.schrei;   // { ort: Vector3, t, stark }
      if (sr) { sr.t += dt; const p = _schrei.copy(sr.ort).project(this.kamera), da = p.z < 1 && Math.abs(p.x) < 1.6 && Math.abs(p.y) < 1.6, f = sr.t / 0.9; u.uSchrei.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, sr.t * 1.5, da && f < 1 ? (1 - f) * sr.stark * this.effekte : 0); if (f >= 1) w.schrei = null; }
      u.uRiss.value.set(w.riss.x, w.riss.y, w.riss.stark * an * this.effekte); u.uSeite.value = this.kamera ? this.kamera.aspect : 1.7;
    }
    if (this.strahlen) {
      const u = this.strahlen.uniforms, so = w.sonne;
      u.uSonne.value.set(so.x, so.y); u.uStark.value = this.nach ? 0 : so.stark * (1 - 0.6 * COMIC.x); if (so.farbe) u.uFarbe.value.copy(so.farbe);
      u.uSeite.value = (this.kamera ? this.kamera.aspect : 1.7);
      // ink lines live in the same pass: it is the only one that may read the depth of the picture just drawn
      const pr = this.r.getPixelRatio(), hoch = window.innerHeight * pr, dick = Math.max(1, hoch / 800);
      u.uLinie.value = COMIC.x; u.uFerne.value = w.ferne * COMIC.x; u.uNull.value = w.null; u.uNebel.value.copy(w.nebel); u.uLicht.value.copy(FERN.licht.value); u.uNullUhr.value = w.uhr; u.uPulsStark.value = w.puls.stark; u.uPulsHier.value = w.puls.hier; if (w.puls.stark > 0.01 && this.kamera) { const k = this.kamera, m = Math.tan(k.fov * Math.PI / 360) / k.zoom; u.uBlick.value.set(m * k.aspect, m); _schrei.set(w.puls.x, 0, w.puls.z).applyMatrix4(k.matrixWorldInverse); u.uPuls.value.set(_schrei.x, _schrei.y, _schrei.z, w.puls.r); u.uPulsAuf.value.set(0, 1, 0).transformDirection(k.matrixWorldInverse); } u.uWeich.value = w.weich; u.uSchaerfe.value = w.schaerfe; u.uSchritt.value.set(dick / (window.innerWidth * pr), dick / hoch);
      if (this.kamera) { u.uNahFern.value.set(this.kamera.near, this.kamera.far); u.uWinkel.value = 2 * Math.tan(this.kamera.fov * Math.PI / 360) / hoch * dick; }
      if (this.ao) this.ao.enabled = w.weich < 0.3 && !this.nach;   // its crisp edges would speckle the soft background
      this.strahlen.enabled = (so.stark > 0.01 && !this.nach) || COMIC.x > 0.01 || w.weich > 0.01;
    }
    const S = this.andere || this.scene; if (this.haupt) this.haupt.scene = S; if (this.ao) this.ao.scene = S;   // andere: a scene drawn instead of the city (the depot in the menu)
    if (this.composer) { this.r.info.autoReset = false; this.r.info.reset(); this.composer.render(); return; }   // info zählt alle Pässe eines Bildes
    this.r.info.autoReset = false; this.r.info.reset();
    this.r.render(S, this.kamera);
    if (this.vorn && this.vorn.sichtbar !== false) {
      this.r.autoClear = false; this.r.clearDepth();
      this.r.render(this.vorn.scene, this.vorn.kamera);
      this.r.autoClear = true;
    }
  }
}

// Zeit der Grafikkarte je Bild (EXT_disjoint_timer_query_webgl2: Chrome und Edge; Safari und Firefox kennen es nicht).
// Ergebnisse kommen einige Bilder später; an() liefert das älteste fertige oder null.
function gpuUhr(gl) {
  const x = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!x) return null;
  const frei = Array.from({ length: 6 }, () => gl.createQuery()), offen = []; let laeuft = null;
  return {
    an() {
      let ms = null;
      if (offen.length && gl.getQueryParameter(offen[0], gl.QUERY_RESULT_AVAILABLE)) {
        const q = offen.shift(); if (!gl.getParameter(x.GPU_DISJOINT_EXT)) ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; frei.push(q);
      }
      if (frei.length && !laeuft) { laeuft = frei.pop(); gl.beginQuery(x.TIME_ELAPSED_EXT, laeuft); }
      return ms;
    },
    aus() { if (laeuft) { gl.endQuery(x.TIME_ELAPSED_EXT); offen.push(laeuft); laeuft = null; } },
  };
}
