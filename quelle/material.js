// Materialien. G enthält gemeinsame Werte, die sich mit der Tageszeit ändern.
import * as THREE from 'three';

// Overwatch-Look für alle beleuchteten Materialien: Kanten, die vom Himmel weg zeigen, fangen Himmelslicht (Randlicht).
// Nur an senkrechten Flächen (Wände, Roboter, Figuren), nicht am Boden – sonst wird der Horizont milchig.
THREE.ShaderChunk.lights_fragment_end = `
#if defined( RE_IndirectDiffuse )
{
  vec3 obenV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float rand = pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), 3.0 ) * ( 1.0 - abs( dot( geometryNormal, obenV ) ) );
  irradiance += ( irradiance + iblIrradiance ) * rand * 1.1;
}
#endif
` + THREE.ShaderChunk.lights_fragment_end;

export const G = {
  uAnteil: { value: 0.3 },    // Anteil beleuchteter Fenster
  uFenster: { value: 0 },     // Helligkeit der Fenster
  uNass: { value: 0.4 },      // Nässe der Straße
  uRausch: { value: null },
  uRegen: { value: 0 },       // Stärke des Regens
  uZeit: { value: 0 },        // Sekunden seit Start
  uNeon: { value: 1 },        // Helligkeit der Neonröhren
};

const HASH = `
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
`;

// Tropfenringe auf nassem Boden: liefert die Neigung (xy) und ein kurzes Aufblitzen (z).
const RINGE = `
vec3 ringe( vec2 p, float zeit ) {
  vec2 n = vec2( 0.0 ); float bl = 0.0;
  for ( int k = 0; k < 2; k ++ ) {
    vec2 q = p * ( k == 0 ? 1.0 : 1.73 ) + float( k ) * 7.3;
    vec2 i = floor( q ), f = fract( q ) - 0.5;
    float h = h12( i + float( k ) * 31.0 );
    float t = fract( zeit * ( 0.9 + h * 0.7 ) + h * 9.0 );
    vec2 c = ( vec2( h12( i + 3.1 ), h12( i + 8.7 ) ) - 0.5 ) * 0.5;
    vec2 v = f - c; float d = length( v ), rad = t * 0.42;
    float welle = sin( ( d - rad ) * 46.0 ) * smoothstep( 0.07, 0.0, abs( d - rad ) ) * ( 1.0 - t ) * ( 1.0 - t );
    n += v / ( d + 1e-3 ) * welle;
    bl += smoothstep( 0.035, 0.0, d ) * smoothstep( 0.12, 0.0, t );
  }
  return vec3( n, bl );
}`;

// Nasser Boden. schwelle: ab welchem Rauschwert Pfützen stehen; glatt: wie stark die Nässe die Fläche glättet.
function nass(m, schwelle, glatt) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uNass: G.uNass, uRausch: G.uRausch, uRegen: G.uRegen, uZeit: G.uZeit });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWelt;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vWelt = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNass, uRegen, uZeit;\nuniform sampler2D uRausch;\nvarying vec3 vWelt;\n' + HASH + RINGE)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float pf = texture2D( uRausch, vWelt.xz * 0.0228 ).r * 0.65 + texture2D( uRausch, vWelt.xz * 0.00517 + 0.3 ).r * 0.35;
        float pfz = smoothstep( ${schwelle.toFixed(2)} - 0.2 * uNass, ${(schwelle + 0.06).toFixed(2)} - 0.2 * uNass, pf ) * step( 0.01, uNass );
        roughnessFactor = mix( roughnessFactor * ( 1.0 - ${glatt.toFixed(2)} * uNass ), 0.03, pfz );
        diffuseColor.rgb *= mix( 1.0 - 0.32 * uNass, 0.4, pfz );
        vec3 rg = uRegen > 0.01 ? ringe( vWelt.xz * 2.3, uZeit ) : vec3( 0.0 );`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize( mix( normal, normalize( vNormal ), pfz ) );
        normal = normalize( normal + ( viewMatrix * vec4( rg.x, 0.0, rg.y, 0.0 ) ).xyz * 0.55 * uRegen * ( 0.3 + 0.7 * pfz ) );`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3( 0.55, 0.6, 0.7 ) * rg.z * uRegen * 0.12;');
  };
  m.customProgramCacheKey = () => 'nass' + schwelle + '_' + glatt;
  return m;
}

// Neonröhren: leuchten in ihrer Eckfarbe, summen leicht, und manche Schilder flackern oder setzen kurz aus.
function neon() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uZeit = G.uZeit; sh.uniforms.uNeon = G.uNeon;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uZeit, uNeon;\nvarying float vNeon;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
          vec3 nOrt = ( modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
        #else
          vec3 nOrt = ( modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
        #endif
        float nh = fract( sin( dot( nOrt.xz + nOrt.y, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
        float summen = 0.95 + 0.05 * sin( uZeit * 47.0 + nh * 40.0 );
        float takt = floor( uZeit * 11.0 + nh * 100.0 );
        float zufall = fract( sin( takt * 12.345 + nh * 71.0 ) * 4375.85 );
        float aus = step( 0.985, zufall );
        float kaputt = step( 0.86, nh ) * step( 0.55, fract( sin( floor( uZeit * 17.0 ) * 3.71 + nh * 13.0 ) * 951.3 ) ) * step( 0.6, sin( uZeit * 0.7 + nh * 30.0 ) );
        vNeon = uNeon * summen * ( 1.0 - 0.75 * aus ) * ( 1.0 - 0.85 * kaputt );`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vNeon;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0 ), 0.3 ) * vNeon;');
  };
  m.customProgramCacheKey = () => 'neon';
  return m;
}

// Fassade: eine Kachel = ein Fenster. Jedes Fenster leuchtet für sich (an/aus, warm/kalt).
function fassade(t, feld = false) {
  const m = new THREE.MeshStandardMaterial({
    map: t.map, normalMap: t.normal, roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1,
    emissiveMap: t.emis, emissive: 0xffffff, vertexColors: true,
  });
  m.normalScale.set(1.3, 1.3);
  const ton = t.glasTon;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAnteil = G.uAnteil;
    sh.uniforms.uFenster = G.uFenster;
    // Fassadenfelder aus Blender: jede Instanz zeigt ihre eigene Kachel (eigener Fensterplatz für das Licht).
    if (feld) sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aKachel;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        #ifdef USE_MAP
          vMapUv += aKachel;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv += aKachel;
        #endif
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv += aKachel;
        #endif
        #ifdef USE_METALNESSMAP
          vMetalnessMapUv += aKachel;
        #endif
        #ifdef USE_EMISSIVEMAP
          vEmissiveMapUv += aKachel;
        #endif`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uAnteil;\nuniform float uFenster;\n' + HASH)
      .replace('#include <color_fragment>', ton ? '#include <color_fragment>' :
        'float glasM = texture2D( metalnessMap, vMetalnessMapUv ).b;\n diffuseColor.rgb *= mix( vColor.rgb, vec3( 1.0 ), smoothstep( 0.3, 0.7, glasM ) );')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec2 fid = floor( vEmissiveMapUv );
        float fAn = step( 1.0 - uAnteil, h12( fid ) );
        float fHell = 0.3 + 0.7 * h12( fid + 17.1 );
        vec3 fTon = mix( vec3( 1.0, 0.74, 0.44 ), vec3( 0.78, 0.9, 1.0 ), step( 0.7, h12( fid + 5.7 ) ) );
        totalEmissiveRadiance *= fAn * fHell * uFenster * fTon;`);
  };
  m.customProgramCacheKey = () => 'fassade' + (ton ? 1 : 0) + (feld ? 'f' : '');
  return m;
}

// Wind für das Laub: main.js zählt die Zeit hoch.
export const WIND = { value: 0 }, BOE = { value: 0 };   // the clock, and how strong the wind of the weather is (0..1)
// light on everything far away that no lamp of three.js reaches, how much night it is, and the fog (rgb, strength) on levels without the finishing pass
export const FERN = { licht: { value: new THREE.Color(1, 1, 1) }, nacht: { value: 0 }, nebel: { value: new THREE.Vector4(0.7, 0.7, 0.8, 0) } };
export function mitWind(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uWind = WIND;
    s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      {
        vec3 wo = vec3( 0.0 );
        #ifdef USE_INSTANCING
          wo = instanceMatrix[ 3 ].xyz;
        #endif
        float hoehe = max( position.y - 3.0, 0.0 );
        float ph = wo.x * 0.21 + wo.z * 0.17;
        float zitter = sin( uWind * 3.1 + position.x * 2.3 + position.z * 1.7 + ph ) * 0.05;
        transformed.x += ( sin( uWind * 0.9 + ph ) * 0.09 + zitter ) * hoehe * 0.35;
        transformed.z += ( cos( uWind * 0.7 + ph * 1.3 ) * 0.07 + zitter ) * hoehe * 0.35;
        transformed.y += zitter * 0.4;
      }`);
  };
  m.customProgramCacheKey = () => 'wind';
  return m;
}

export function baueMaterial(T) {
  G.uRausch.value = T.rausch;
  const M = { stil: {}, feld: {} };
  for (const n in T.stil) { M.stil[n] = fassade(T.stil[n]); M.feld[n] = fassade(T.stil[n], true); }

  M.ziegel = new THREE.MeshStandardMaterial({ map: T.ziegel.map, normalMap: T.ziegel.normal, roughness: 0.92, vertexColors: true });
  M.stein = new THREE.MeshStandardMaterial({ map: T.stein.map, normalMap: T.stein.normal, roughness: 0.85, vertexColors: true });
  M.dach = new THREE.MeshStandardMaterial({ map: T.dach.map, normalMap: T.dach.normal, roughness: 0.95, vertexColors: true });
  M.metall = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.45, vertexColors: true });
  M.matt = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, vertexColors: true });
  M.laub = new THREE.MeshStandardMaterial({ map: T.laub, roughness: 0.85, vertexColors: true });
  // Kronen: dunkler Kern plus Blattbüschel (Alphakante), beide wiegen im Wind
  M.laubkern = mitWind(new THREE.MeshStandardMaterial({ map: T.laub, color: 0x8a9a80, roughness: 0.95, vertexColors: true }));
  M.blatt = mitWind(new THREE.MeshStandardMaterial({ map: T.blatt, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.78, vertexColors: true }));
  M.blatt.userData.tiefe = mitWind(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: T.blatt, alphaTest: 0.42, side: THREE.DoubleSide }));
  M.gras = new THREE.MeshStandardMaterial({ map: T.gras.map, normalMap: T.gras.normal, roughness: 0.95, vertexColors: true });

  // Schaufensterglas: durchsichtig, spiegelt den Himmel.
  M.scheibe = new THREE.MeshStandardMaterial({ color: 0x9fb4c4, roughness: 0.04, metalness: 1, transparent: true, opacity: 0.32, depthWrite: false });
  M.innen = new THREE.MeshStandardMaterial({ map: T.innen, emissiveMap: T.innen, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 1 });
  M.schild = new THREE.MeshStandardMaterial({ map: T.schilder, emissiveMap: T.schilder, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.6 });
  M.strasse = new THREE.MeshStandardMaterial({ map: T.strassen, emissiveMap: T.strassen, emissive: 0xffffff, emissiveIntensity: 0.15, roughness: 0.5, side: THREE.DoubleSide });
  M.werbung = new THREE.MeshStandardMaterial({ map: T.werbung, emissiveMap: T.werbung, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.5 });
  M.wandbild = new THREE.MeshStandardMaterial({ map: T.werbung, color: 0xdcdcdc, roughness: 0.92 });   // painted on the brick
  M.plakat = new THREE.MeshStandardMaterial({ map: T.plakate, roughness: 0.85 });
  M.schirm = new THREE.MeshStandardMaterial({ map: T.werbung, emissiveMap: T.werbung, emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.3 });
  M.leucht = new THREE.MeshBasicMaterial({ vertexColors: true });
  // Lichtschein hinter Neonschildern
  M.schein = new THREE.MeshBasicMaterial({ map: T.licht, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

  // Asphalt und Gehweg werden nass: dunkler, glatter, mit Pfützen und Tropfenringen im Regen.
  M.asphalt = nass(new THREE.MeshStandardMaterial({ map: T.asphalt.map, normalMap: T.asphalt.normal, roughnessMap: T.asphalt.orm, roughness: 1, metalness: 0 }), 0.66, 0.55);
  M.gehweg = nass(new THREE.MeshStandardMaterial({ map: T.gehweg.map, normalMap: T.gehweg.normal, roughness: 0.88 }), 0.8, 0.5);
  M.bord = new THREE.MeshStandardMaterial({ map: T.stein.map, normalMap: T.stein.normal, roughness: 0.8, color: 0x9a9a98 });
  M.farbe = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.abzieh = new THREE.MeshStandardMaterial({ map: T.abzieh, transparent: true, depthWrite: false, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  M.lichtfleck = new THREE.MeshBasicMaterial({ map: T.licht, color: 0xffc070, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  M.schatten = new THREE.MeshBasicMaterial({ map: T.schatten, color: 0x000000, transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });

  // Autos
  M.lack = new THREE.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.06, vertexColors: true });
  M.autoglas = new THREE.MeshStandardMaterial({ roughness: 0.05, metalness: 0.9, vertexColors: true });
  M.gummi = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, vertexColors: true });
  M.chrom = new THREE.MeshStandardMaterial({ roughness: 0.14, metalness: 1, vertexColors: true });
  M.panzer = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.55, vertexColors: true });
  M.schale = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.04, vertexColors: true });   // lackierte Waffenschale
  M.leder = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0, vertexColors: true });
  M.gold = M.gold || new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.75, vertexColors: true });
  M.wasser = new THREE.MeshStandardMaterial({ color: 0x35586a, roughness: 0.03, metalness: 0.3 });
  // Leuchtendes: Lampen (Farbe je Tageszeit), Scheinwerfer, Rücklichter, sonstiges Glimmen aus den Modellen
  M.lampe = new THREE.MeshBasicMaterial({ color: 0xffffff });
  M.lichtlampe = M.lampe;
  M.lichtvorn = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.lichthinten = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.glimm = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.lichtneon = neon();
  M.amp = {};
  for (const g of ['ns', 'ow']) for (const f of ['r', 'g', 'n']) M.amp[g + '_' + f] = new THREE.MeshBasicMaterial({ color: 0x111111 });
  return M;
}

// Material zu einer Art aus den Blender-Modellen ("lack", "metall", "lichtvorn" ...).
export function artMaterial(M, art) {
  if (art.startsWith('licht')) return M[art] || M.glimm;
  return M[art === 'glas' ? 'autoglas' : art] || M.matt;
}
