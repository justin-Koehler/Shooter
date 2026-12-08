// Materialien. G enthält gemeinsame Werte, die sich mit der Tageszeit ändern.
import * as THREE from 'three';

export const G = {
  uAnteil: { value: 0.3 },    // Anteil beleuchteter Fenster
  uFenster: { value: 0 },     // Helligkeit der Fenster
  uNass: { value: 0.4 },      // Nässe der Straße
  uRausch: { value: null },
};

const HASH = `
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
`;

// Fassade: eine Kachel = ein Fenster. Jedes Fenster leuchtet für sich (an/aus, warm/kalt).
function fassade(t) {
  const m = new THREE.MeshStandardMaterial({
    map: t.map, normalMap: t.normal, roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1,
    emissiveMap: t.emis, emissive: 0xffffff, vertexColors: true,
  });
  m.normalScale.set(1.3, 1.3);
  const ton = t.glasTon;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAnteil = G.uAnteil;
    sh.uniforms.uFenster = G.uFenster;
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
  m.customProgramCacheKey = () => 'fassade' + (ton ? 1 : 0);
  return m;
}

export function baueMaterial(T) {
  G.uRausch.value = T.rausch;
  const M = { stil: {} };
  for (const n in T.stil) M.stil[n] = fassade(T.stil[n]);

  M.ziegel = new THREE.MeshStandardMaterial({ map: T.ziegel.map, normalMap: T.ziegel.normal, roughness: 0.92, vertexColors: true });
  M.stein = new THREE.MeshStandardMaterial({ map: T.stein.map, normalMap: T.stein.normal, roughness: 0.85, vertexColors: true });
  M.dach = new THREE.MeshStandardMaterial({ map: T.dach.map, normalMap: T.dach.normal, roughness: 0.95, vertexColors: true });
  M.metall = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.45, vertexColors: true });
  M.matt = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, vertexColors: true });
  M.laub = new THREE.MeshStandardMaterial({ map: T.laub, roughness: 0.85, vertexColors: true });
  M.gras = new THREE.MeshStandardMaterial({ map: T.gras.map, normalMap: T.gras.normal, roughness: 0.95, vertexColors: true });

  // Schaufensterglas: durchsichtig, spiegelt den Himmel.
  M.scheibe = new THREE.MeshStandardMaterial({ color: 0x9fb4c4, roughness: 0.04, metalness: 1, transparent: true, opacity: 0.32, depthWrite: false });
  M.innen = new THREE.MeshStandardMaterial({ map: T.innen, emissiveMap: T.innen, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 1 });
  M.schild = new THREE.MeshStandardMaterial({ map: T.schilder, emissiveMap: T.schilder, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.6 });
  M.strasse = new THREE.MeshStandardMaterial({ map: T.strassen, emissiveMap: T.strassen, emissive: 0xffffff, emissiveIntensity: 0.15, roughness: 0.5, side: THREE.DoubleSide });
  M.werbung = new THREE.MeshStandardMaterial({ map: T.werbung, emissiveMap: T.werbung, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.5 });
  M.schirm = new THREE.MeshStandardMaterial({ map: T.werbung, emissiveMap: T.werbung, emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.3 });
  M.leucht = new THREE.MeshBasicMaterial({ vertexColors: true });

  // Asphalt mit Pfützen: glatte, dunkle Flecken, die den Himmel spiegeln.
  M.asphalt = new THREE.MeshStandardMaterial({ map: T.asphalt.map, normalMap: T.asphalt.normal, roughnessMap: T.asphalt.orm, roughness: 1, metalness: 0 });
  M.asphalt.onBeforeCompile = (sh) => {
    sh.uniforms.uNass = G.uNass;
    sh.uniforms.uRausch = G.uRausch;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNass;\nuniform sampler2D uRausch;')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float pf = texture2D( uRausch, vMapUv * 0.137 ).r * 0.65 + texture2D( uRausch, vMapUv * 0.031 + 0.3 ).r * 0.35;
        float pfz = smoothstep( 0.66 - 0.2 * uNass, 0.72 - 0.2 * uNass, pf ) * step( 0.01, uNass );
        roughnessFactor = mix( roughnessFactor * ( 1.0 - 0.45 * uNass ), 0.03, pfz );
        diffuseColor.rgb *= mix( 1.0 - 0.3 * uNass, 0.4, pfz );`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize( mix( normal, normalize( vNormal ), pfz ) );');
  };
  M.gehweg = new THREE.MeshStandardMaterial({ map: T.gehweg.map, normalMap: T.gehweg.normal, roughness: 0.88 });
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
  M.wasser = new THREE.MeshStandardMaterial({ color: 0x35586a, roughness: 0.03, metalness: 0.3 });
  // Leuchtendes: Lampen (Farbe je Tageszeit), Scheinwerfer, Rücklichter, sonstiges Glimmen aus den Modellen
  M.lampe = new THREE.MeshBasicMaterial({ color: 0xffffff });
  M.lichtlampe = M.lampe;
  M.lichtvorn = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.lichthinten = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.glimm = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.amp = {};
  for (const g of ['ns', 'ow']) for (const f of ['r', 'g', 'n']) M.amp[g + '_' + f] = new THREE.MeshBasicMaterial({ color: 0x111111 });
  return M;
}

// Material zu einer Art aus den Blender-Modellen ("lack", "metall", "lichtvorn" ...).
export function artMaterial(M, art) {
  if (art.startsWith('licht')) return M[art] || M.glimm;
  return M[art === 'glas' ? 'autoglas' : art] || M.matt;
}
