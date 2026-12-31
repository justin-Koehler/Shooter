// Einfache Beleuchtung für Kartoffel und Niedrig (doku/leistung.md, Abschnitt 10): dieselben Comic-Stufen und Farben, aber ohne
// physikalischen Glanz, Umgebungsspiegelung und Normalmaps; Metall bekommt einen gemalten Glanzstreifen. Ohne Nachbearbeitung
// fehlte bisher auch deren Farbstimmung; hier steckt sie in den Materialien, damit die Palette auf jeder Stufe gleich bleibt.
// Muss vor dem ersten Übersetzen laufen; ein Wechsel zwischen einfach und voll gilt deshalb erst nach dem nächsten Laden.
import { ShaderChunk } from 'three';
import { v3 } from './farben.js';

let an = false;
export const sparAn = () => an;
const tausche = (chunk, von, nach) => { const t = ShaderChunk[chunk]; if (!t.includes(von)) throw new Error('sparshader.js: three hat ' + chunk + ' geändert'); ShaderChunk[chunk] = t.replaceAll(von, nach); };

export function sparshader({ kartoffel = false } = {}) {
  if (an) return; an = true;
  const comic = ShaderChunk.lights_physical_pars_fragment.includes('cStufen');
  ShaderChunk.lights_physical_pars_fragment += `
#define COMIC_SPAR
#undef RE_Direct
#undef RE_IndirectDiffuse
#undef RE_IndirectSpecular
void RE_Direct_Spar( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = ${comic ? 'cStufen( saturate( dot( geometryNormal, directLight.direction ) ) )' : 'saturate( dot( geometryNormal, directLight.direction ) )'};
	${comic ? 'cLicht += dotNL * dot( directLight.color, vec3( 0.3333 ) );' : ''}
	float glanz = smoothstep( 0.9, 0.96, dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) ) * material.metalness * 0.5;
	reflectedLight.directDiffuse += dotNL * directLight.color * BRDF_Lambert( material.diffuseColor * ( 1.0 - 0.35 * material.metalness ) + glanz );
}
// Figuren (COMIC_FIGUR) bekommen als Ersatz für die Spiegelung mehr Grundlicht: heller Panzer bleibt hell, Gegner heben sich ab
#ifdef COMIC_FIGUR
	#define SPAR_GRUND 1.3
#else
	#define SPAR_GRUND 1.0
#endif
void RE_IndirectDiffuse_Spar( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += SPAR_GRUND * irradiance * BRDF_Lambert( material.diffuseColor * ( 1.0 - 0.35 * material.metalness ) );
}
void RE_IndirectSpecular_Spar( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += SPAR_GRUND * irradiance * BRDF_Lambert( material.diffuseColor * ( 1.0 - 0.35 * material.metalness ) );
}
#define RE_Direct RE_Direct_Spar
#define RE_IndirectDiffuse RE_IndirectDiffuse_Spar
#define RE_IndirectSpecular RE_IndirectSpecular_Spar
`;
  // keine gespiegelte Umgebung (das Umgebungslicht iblIrradiance bleibt), keine Normal- und Bumpmaps
  tausche('lights_fragment_maps', 'vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', 'vec3 iblRadiance = vec3( 0.0 );');
  ShaderChunk.normal_fragment_maps = '';
  if (kartoffel && comic) tausche('opaque_fragment', '#if ! defined( COMIC_GLATT ) && ! defined( COMIC_FIGUR )', '#if 0');   // Raster- und Strichmuster: bei halber Auflösung nur Rauschen
  // Farbstimmung wie im letzten Durchgang von bild.js; TONE_MAPPING gibt es nur, wenn direkt auf den Bildschirm gezeichnet wird
  ShaderChunk.colorspace_fragment += `
#ifdef TONE_MAPPING
{
	vec3 sC = gl_FragColor.rgb; float sL = dot( sC, vec3( 0.2126, 0.7152, 0.0722 ) );
	sC *= mix( mix( ${v3([0.95, 1.01, 1.035], [0.99, 0.99, 1.04])}, ${v3([1.015, 1.0, 0.975], [1.02, 1.0, 0.99])}, smoothstep( 0.05, 0.35, sL ) ), ${v3([1.045, 1.01, 0.94], [1.05, 1.01, 0.94])}, smoothstep( 0.35, 0.75, sL ) );
	sC += ${v3([0.008, 0.017, 0.027], [0.012, 0.014, 0.034])} * ( 1.0 - smoothstep( 0.0, 0.25, sL ) );
	float sH = max( sC.r, max( sC.g, sC.b ) ), sS = ( sH - min( sC.r, min( sC.g, sC.b ) ) ) / max( sH, 0.001 );
	gl_FragColor.rgb = clamp( mix( vec3( dot( sC, vec3( 0.2126, 0.7152, 0.0722 ) ) ), sC, 1.0 + smoothstep( 0.03, 0.3, sL ) * ( 0.26 - 0.4 * sS ) ), 0.0, 1.0 );
}
#endif
`;
}
