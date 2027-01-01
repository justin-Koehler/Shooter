// The comic look for every lit material at once (Justin, 30 Dec: Overwatch 55 %, Spider-Verse 30 %, Valorant 15 %):
// light in soft-edged steps, blue-violet shadows, warm rims on curved forms, halftone dots where light turns to shadow,
// hatching in deep shadow. It patches three's shader chunks, so it must be imported before the first material compiles
// and costs no extra draw calls. Outlines and screen effects sit in bild.js. Rules: doku/stil.md.
import { ShaderChunk, ShaderLib, DepthTexture, LessEqualCompare, LinearFilter, UnsignedIntType } from 'three';
import { v3, wahl } from './farben.js';

// shared by all materials (a plain object is passed by reference): x look 0..1, y size of a drawing dot in pixels,
// z halftone, w hatching
export const COMIC = { x: 1, y: 1, z: 1, w: 1 };
// the rift's light on the city: direction as the camera sees it, w strength (main.js sets it every frame)
export const RISSLICHT = { x: 0, y: 0, z: -1, w: 0 };
// where reality loses its finished paint (doku/artbible.md, 11.2): a ball in the world in which everything lit is still the pencil drawing it was
// made from. x, y, z centre, w radius in metres; 0 = off, then it costs one comparison. SKIZZEZEIT: seconds, the lines are redrawn five times each
export const SKIZZE = { x: 0, y: 0, z: 0, w: 0 }, SKIZZEZEIT = { value: 0 };
// second shadow map for everything that moves (wanderschatten.js): w 1 = on; and clouds that drift over the city as wide soft shade
// (x, z: how far they have drifted in metres, w: strength; the sun's direction decides where a cloud's shade meets a wall)
const karte = new DepthTexture(1, 1, UnsignedIntType); karte.compareFunction = LessEqualCompare; karte.minFilter = karte.magFilter = LinearFilter;
karte.needsUpdate = true;   // must exist on the graphics card before anything is drawn into it: without it whole materials vanish where nothing moves or on Low
karte.clone = () => karte;   // three copies the uniforms of every material, but there is only one map
export const WANDER = { w: 0, schritt: 1 / 1024, karte, matrix: { elements: new Array(16).fill(0) } }; const AN = { get x() { return WANDER.w; }, get y() { return WANDER.schritt; } };
export const WOLKENSCHATTEN = { x: 0, y: 0, z: 0, w: 0 }, SONNENRICHTUNG = { x: 0, y: 1, z: 0 };
// ?comic=0: the plain look without any of this code, for before/after pictures and for measuring
export const comicAus = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('comic') === '0';

const KOPF = `
#define COMIC
uniform vec4 uComic, uRissLicht, uSkizze;
uniform vec2 uSkizzeUhr;
#define uSkizzeZeit uSkizzeUhr.x
uniform highp sampler2DShadow uWander; uniform mat4 uWanderM; uniform vec2 uWanderAn; uniform vec4 uWolken; uniform vec3 uSonnenweg;
float cFigur = 1.0;
float cLicht = 0.0;   // how much sun arrives here (after steps and cast shadow)
float cHasch( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float cRausch( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( cHasch( i ), cHasch( i + vec2( 1, 0 ) ), f.x ), mix( cHasch( i + vec2( 0, 1 ) ), cHasch( i + vec2( 1, 1 ) ), f.x ), f.y ); }
// shade of what moves and of the clouds: factor on the sunlight. v: vector from the point to the eye, as the camera sees it
float cSchattenDazu( vec3 v ) {
	float s = 1.0;
	vec3 o = ( vec4( - v, 0.0 ) * viewMatrix ).xyz + cameraPosition;
	if ( uWanderAn.x > 0.5 ) {
		vec4 q = uWanderM * vec4( o, 1.0 ); q.xyz /= q.w; vec2 r = abs( q.xy - 0.5 );
		if ( max( r.x, r.y ) < 0.495 && q.z < 1.0 ) { float t = uWanderAn.y * 1.5; q.z -= 0.0007;
			float d = ( texture( uWander, vec3( q.xy + vec2( t, 0.4 * t ), q.z ) ) + texture( uWander, vec3( q.xy + vec2( -0.4 * t, t ), q.z ) ) + texture( uWander, vec3( q.xy + vec2( -t, -0.4 * t ), q.z ) ) + texture( uWander, vec3( q.xy + vec2( 0.4 * t, -t ), q.z ) ) ) * 0.25;
			s = mix( 0.12, 1.0, max( d, smoothstep( 0.42, 0.495, max( r.x, r.y ) ) ) ); }
	}
	if ( uWolken.w > 0.0 ) { vec2 p = ( o.xz - uSonnenweg.xz / max( uSonnenweg.y, 0.2 ) * o.y + uWolken.xz ) * 0.0085; float w = cRausch( p ) * 0.68 + cRausch( p * 2.7 + 7.0 ) * 0.32; s *= 1.0 - uWolken.w * smoothstep( 0.54, 0.7, w ); }
	return s;
}
// pencil drawing under the paint. o: place in the world, n: normal there, f: paint, l: light 0..1, s: sun. Returns colour, a = how much of it
vec4 cSkizze( vec3 o, vec3 n, vec3 f, float l, float s, float weit ) {
	vec3 an = abs( n ); vec2 p = an.y > max( an.x, an.z ) ? o.xz : ( an.x > an.z ? o.zy : o.xy );
	float d = distance( o, uSkizze.xyz ), rau = ( cRausch( o.xy * 0.9 + o.z * 0.7 ) - 0.5 ) * 1.5 + ( cRausch( o.xy * 3.4 + o.z * 2.9 ) - 0.5 ) * 0.55 + ( cRausch( p * 31.0 ) - 0.5 ) * 0.07;
	float k = uSkizze.w - d + rau * min( uSkizze.w, 2.6 ) * 0.42;   // metres inside the torn edge
	if ( k < -0.16 ) return vec4( 0.0 );
	vec3 hell = 0.36 * max( s * ( 0.42 + 0.58 * l ), 1.05 ) * mix( vec3( 0.86, 0.74, 1.4 ), vec3( 1.0 ), smoothstep( 0.0, 0.5, l * min( s, 1.0 ) ) );   // paper stays paper in the shade, only cooler
	if ( k < 0.0 ) return k > -0.055 ? vec4( mix( vec3( 1.9, 1.15, 0.3 ), vec3( 1.7, 0.6, 0.06 ), - k / 0.055 ), 1.0 ) : vec4( vec3( 0.1, 0.04, 0.16 ) * hell, 0.75 * smoothstep( -0.16, -0.05, k ) );   // burning gold edge, shade of the lifted paint
	vec3 papier = vec3( 1.0, 0.84, 0.64 ) * ( 0.94 + 0.1 * cRausch( p * 9.0 ) + 0.05 * cHasch( floor( p * 90.0 ) ) );
	if ( k < 0.075 ) return vec4( papier * hell * 1.35, 1.0 );   // white core of the torn paper
	vec3 w = sqrt( max( f, 0.0 ) ); float ton = dot( w, vec3( 0.3, 0.55, 0.15 ) ) * ( 0.6 + 0.4 * l );
	float takt = floor( uSkizzeZeit * 5.0 ), g = 0.045 * exp2( floor( log2( max( weit * uComic.y * 0.0115, 0.03 ) / 0.045 ) + 0.5 ) );   // width of a stroke follows the distance
	vec2 q = p + 0.5 * g * vec2( cRausch( p * 1.3 + takt * 7.1 ) - 0.5, cRausch( p * 1.3 + 40.0 + takt * 3.7 ) - 0.5 );
	float druck = smoothstep( 0.22, 0.6, cRausch( vec2( q.x * 0.62 + q.y * 0.78, ( q.x * 0.78 - q.y * 0.62 ) * 0.16 ) / g + takt ) ) * ( 0.45 + 0.75 * cRausch( q / ( g * 11.0 ) + 5.0 ) );   // the hand presses harder here, lighter there
	#define STRICH( a, b, dick ) ( 1.0 - smoothstep( dick, dick + 0.16, abs( fract( ( q.x * a + q.y * b ) / g ) - 0.5 ) ) )
	float h = STRICH( 0.62, 0.78, 0.09 ) * smoothstep( 0.62, 0.42, ton ) * 0.7 + STRICH( -0.7, 0.71, 0.09 ) * smoothstep( 0.34, 0.24, ton ) * 0.6 + STRICH( 0.12, 0.99, 0.12 ) * smoothstep( 0.22, 0.1, ton ) * 0.8;
	vec3 farbe = mix( papier, papier * mix( vec3( 1.0 ), w / max( max( w.r, max( w.g, w.b ) ), 0.05 ), 0.5 ), 0.42 * smoothstep( 0.35, 0.65, cRausch( p * 0.8 + 3.0 ) ) );   // rests of a first wash of colour
	// every seam of the painting is a drawn line: materials that know their joints say so (cNaht, brooklynstoff.js), for all others the change of colour does
	#ifdef COMIC_NAHT
	float kante = max( cNaht * 0.9, 0.7 * smoothstep( 0.09, 0.2, length( fwidth( w ) ) ) );
	#else
	float kante = smoothstep( 0.025, 0.11, length( fwidth( w ) ) );
	#endif
	vec2 bau = abs( fract( p / 1.4 + 0.013 * vec2( sin( p.y * 0.7 ), sin( p.x * 0.6 ) ) ) - 0.5 ) * 1.4; float linie = max( smoothstep( g * 0.16, g * 0.05, bau.x ), smoothstep( g * 0.16, g * 0.05, bau.y ) );   // construction lines
	farbe = mix( farbe, vec3( 0.3, 0.42, 0.62 ), linie * 0.5 ); farbe = mix( farbe, vec3( 0.075, 0.05, 0.13 ), clamp( max( h * druck, kante * 0.85 ), 0.0, 0.92 ) );
	return vec4( farbe * hell, 1.0 );
}
#ifdef COMIC_MEISTER
varying vec3 vCOrt, vCNorm;   // place and normal on the figure itself: what is drawn there moves with it
vec3 cLampen = vec3( 0.0 ); float cWurf = 1.0;   // light of lamps and muzzle flashes; cast shadow of the sun
float cMeister( float x ) {   // Justin, 30 Dec, 16:16: 0.32, 0.52, 0.79, 1.00 with edges at 0.18, 0.45, 0.78
	#if defined( COMIC_GEMALT )
	float b = 0.15;   // painted heads (doku/art/gemalter-stil.md): the paint draws the planes, the light only turns softly
	#elif defined( COMIC_HAUT )
	float b = 0.075;
	#else
	float b = 0.03;
	#endif
	b = max( b, fwidth( x ) * 0.7 );   // coarse models and far figures: an edge is never sharper than a pixel
	return 0.32 + 0.2 * smoothstep( 0.18 - b, 0.18 + b, x ) + 0.27 * smoothstep( 0.45 - b, 0.45 + b, x ) + 0.21 * smoothstep( 0.78 - b, 0.78 + b, x );
}
#endif
float cStufen( float x ) {   // three steps and shadow; each edge short and soft, a slight slope inside a step
	float s = 0.36 * smoothstep( 0.02, 0.1, x ) + 0.32 * smoothstep( 0.3, 0.4, x ) + 0.26 * smoothstep( 0.64, 0.76, x );
	#ifdef COMIC_HAUT
	return mix( x, s + 0.06 * x, uComic.x * 0.4 );   // Haut (gesicht.js): Stufen weich, sonst wirkt sie wie Plastik
	#endif
	return mix( x, s + 0.06 * x, uComic.x );
}
`;
// The master shader for a figure's material. Which figures use it: MEISTER in modelle.js. stoff: roughness, metal, relief, rim (Justin's tables, 12 and 13)
const STOFFE = { haut: [0.52, 0, 0.12, 0.12], stoff: [0.78, 0, 0.22, 0.2], lack: [0.38, 0, 0.2, 0.32], panzer: [0.38, 0, 0.2, 0.32], kunst: [0.37, 0, 0.25, 0.24], metall: [0.32, 1, 0.28, 0.4], stahl: [0.42, 0.6, 0.28, 0.4], leder: [0.55, 0, 0.3, 0.24], gummi: [0.74, 0, 0.18, 0.16], glas: [0.09, 0, 0.03, 0.3], haar: [0.6, 0, 0.2, 0.2], auge: [0.2, 0, 0.03, 0.02], matt: [0.8, 0, 0.2, 0.2] };
export function meisterStoff(m, art, defines = m.defines) {
  if (!m.isMeshStandardMaterial || comicAus()) return m;
  if (!m.userData.meister) {
    const u = m.userData; m.userData = {}; const n = m.clone(); m.userData = u; const a = art.split('_')[0], w = STOFFE[a] || STOFFE.matt; n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey;
    n.roughness = w[0]; n.metalness = w[1]; if (n.normalMap) n.normalScale.multiplyScalar(w[2] * 2);
    n.defines = { ...defines, COMIC_FIGUR: 1, COMIC_GLATT: 1, COMIC_MEISTER: 1, COMIC_RAND: w[3].toFixed(2), ...(a === 'haut' || a === 'auge' ? { COMIC_HAUT: 1 } : {}) }; m.userData.meister = n;
  }
  return m.userData.meister;
}
const vorher = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );';
function setze(chunk, vor) {
  const t = ShaderChunk[chunk], neu = t.replace(vor, vor.replace('saturate( dot( geometryNormal, directLight.direction ) )', 'cStufen( saturate( dot( geometryNormal, directLight.direction ) ) )') + '\n\tcLicht += dotNL * dot( directLight.color, vec3( 0.3333 ) );');
  if (neu === t) throw new Error('comic.js: three changed ' + chunk);
  // the steps must be known before the first use: put the head in front of the RE functions
  ShaderChunk[chunk] = KOPF + neu;
}
if (!comicAus()) {
setze('lights_physical_pars_fragment', vorher);
setze('lights_lambert_pars_fragment', vorher);

{ // the sun also meets the moving shadows and the clouds; the darkest of the three counts, they do not add up
  const t = ShaderChunk.lights_fragment_begin, m = t.match(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*);/); if (!m) throw new Error('comic.js: three changed lights_fragment_begin');
  ShaderChunk.lights_fragment_begin = t.replace(m[0], `{ float cS = ${m[1]};\n#if defined( COMIC ) && ( UNROLLED_LOOP_INDEX == 0 )\nif ( receiveShadow ) cS = min( cS, cSchattenDazu( vViewPosition ) );\n#endif\n#ifdef COMIC_MEISTER\nif ( UNROLLED_LOOP_INDEX == 0 ) { cLampen = reflectedLight.directDiffuse; cWurf = receiveShadow ? cS : 1.0; }\n#endif\ndirectLight.color *= cS; }`);
  // figures with the master shader know where on themselves a pixel lies
  ShaderChunk.uv_pars_vertex += '\n#ifdef COMIC_MEISTER\nvarying vec3 vCOrt, vCNorm;\n#endif\n'; ShaderChunk.begin_vertex += '\n#ifdef COMIC_MEISTER\nvCOrt = position; vCNorm = normal;\n#endif\n';
}
ShaderChunk.opaque_fragment = `
#ifdef COMIC
{
	float cSonne = 1.0;
	#if NUM_DIR_LIGHTS > 0
		cSonne = max( dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ), 0.05 );
	#endif
	float cL = clamp( ( cLicht / cSonne - 0.14 ) / 0.8, 0.0, 1.0 ),   // a cast shadow still lets 14 % through (himmel.js)
		 cAn = uComic.x, cWeit = length( vViewPosition );
	vec3 cEigen = outgoingLight - totalEmissiveRadiance;
	#ifdef COMIC_MEISTER
	// Character master shader (Justin, 30 Dec, 16:16; doku/art/charaktershader.md): replaces light, shine and rim of the figure altogether.
	// COMIC_RAND: strength of the rim by material; roughness decides the shine. The sun of the scene stays where it is.
	{
		vec3 mN = geometryNormal, mV = geometryViewDir, mF = diffuseColor.rgb, mL = vec3( 0.0, 1.0, 0.0 ), mTon = vec3( 1.0 ); float mW = 1.0, mE, mAo = 1.0;
		#ifdef USE_AOMAP
			mAo = ambientOcclusion;
		#endif
		#ifdef COMIC_BUEHNE
			mL = normalize( vec3( -0.8, 0.66, 0.3 ) ); mE = 1.65 * float( COMIC_BUEHNE );   // key light of the menu, 45 degrees from the side
		#else
			#if NUM_DIR_LIGHTS > 0
				mL = directionalLights[ 0 ].direction; mTon = mix( mTon, directionalLights[ 0 ].color / cSonne, 0.35 ); mW = smoothstep( 0.1, 0.7, cWurf );
			#endif
			float mU = dot( irradiance + iblIrradiance, vec3( 0.3333 ) ); mW *= smoothstep( 0.2, 1.0, cSonne / max( mU, 0.05 ) );   // rain, night, indoors: without a sun everything counts as shade
			mE = ( cSonne * mix( 0.6, 1.0, mW ) + mU * mix( 3.0, 1.0, mW ) ) * RECIPROCAL_PI;
		#endif
		float mNl = max( dot( mN, mL ), 0.0 ), mX = mNl * mix( 0.42, 1.0, mW ), mStufe = cMeister( mX ), mRau = material.roughness, mMet = material.metalness;   // in the city's shade the form stays readable, two steps lower
		vec3 mC = mF * mStufe * mix( ${v3([0.68, 0.74, 0.94], [0.72, 0.62, 1.0])}, vec3( 1.12, 0.98, 0.8 ) * mTon, smoothstep( 0.15, 0.85, mX ) * mW ) * mix( 0.6, 1.0, mAo );
		// a shade is never only the darker paint: violet lies over it (#49335F, deep #211B38), and cool sky (#7188BD) on what faces up
		float mTief = max( 1.0 - smoothstep( 0.1, 0.5, mX ), 0.85 * ( 1.0 - mW ) ), mHell = dot( mF, vec3( 0.2126, 0.7152, 0.0722 ) );
		mC = mix( mC, ${v3([0.034, 0.053, 0.092], [0.067, 0.033, 0.114])} * ( 0.75 + 2.2 * mHell ) * mAo, 0.24 * mTief ) + ${v3([0.13, 0.28, 0.43], [0.165, 0.246, 0.509])} * mTief * mAo * ( 0.035 + 0.045 * ( vec4( mN, 0.0 ) * viewMatrix ).y ) * ( 0.4 + mHell );
		#ifdef COMIC_HAUT
			mC += mF * vec3( 0.2, 0.15, 0.17 ) * mTief;   // face light: eyes and skin stay readable in the shade
		#endif
		// shine: one clear patch, wide on cloth and small on metal, none in the shade
		float mS = pow( max( dot( mN, normalize( mL + mV ) ), 0.0 ), exp2( mix( 7.0, 2.0, mRau ) ) );
		mC += vec3( 1.0, 0.85, 0.65 ) * smoothstep( 0.45, 0.6, mS ) * ( 0.28 * smoothstep( 0.72, 0.36, mRau ) + 0.16 * mMet ) * mW * step( 0.01, mNl ) * ( 0.35 + 0.65 * mF );
		// rim: only where a form turns away, warm towards the light, cool in the shade
		float mR = smoothstep( 0.3, 0.75, pow( 1.0 - saturate( dot( mN, mV ) ), 3.5 ) ) * smoothstep( 0.25, 1.2, length( fwidth( mN ) ) * 90.0 ), mG = mW * smoothstep( -0.35, 0.4, dot( mN, mL ) );
		mC += mix( ${v3([0.13, 0.3, 0.42], [0.18, 0.24, 0.46])}, vec3( 1.0, 0.48, 0.22 ), mG ) * mR * float( COMIC_RAND ) * ( 0.45 + 0.9 * mG );
		#ifdef COMIC_KOPF   // PantheonStylizedSkinMaterial (heldenkopf.js; Justin, 1 Jan, 11:18, chapter 7): soft steps, light that wraps round the form and glows red where it ends, shade in the skin's own colour
		{
			float kN = dot( mN, mL ), kX = clamp( ( kN + 0.28 ) / 1.28, 0.0, 1.0 ) * mix( 0.5, 1.0, mW ), kS = mix( smoothstep( 0.0, 1.0, kX ), ( cMeister( kX ) - 0.32 ) / 0.68, 0.45 );
			mF *= pow( max( mF, 0.001 ), vec3( 0.2 ) );   // the picture's tone curve pales skin: a little deeper here
			mC = mF * mix( ${v3([0.32, 0.29, 0.34], [0.34, 0.27, 0.35])}, vec3( 1.06, 0.97, 0.86 ) * mTon, kS );
			#ifdef COMIC_STRANG   // combed hair: a broad soft shine, broken by the grooves
				mC += ( vec3( 0.5, 0.3, 0.16 ) * 0.12 + mF * 0.8 ) * pow( max( dot( mN, normalize( mL + mV ) ), 0.0 ), 14.0 ) * mix( 0.15, 0.6, mW );
			#else
				mC += mF * vec3( 0.15, 0.025, 0.0 ) * exp( - pow( ( kN - 0.05 ) / 0.3, 2.0 ) ) * mix( 0.35, 1.0, mW );
			#endif
			mC += ${v3([0.16, 0.26, 0.38], [0.18, 0.23, 0.42])} * ( 1.0 - kS ) * ( 0.03 + 0.05 * ( vec4( mN, 0.0 ) * viewMatrix ).y ) * ( 0.4 + mHell );   // cool sky in the shade, only a breath
			float kG = pow( max( dot( mN, normalize( mL + mV ) ), 0.0 ), exp2( mix( 8.0, 2.5, mRau ) ) );
			mC += vec3( 1.0, 0.88, 0.72 ) * smoothstep( 0.35, 0.85, kG ) * 0.2 * smoothstep( 0.72, 0.3, mRau ) * mW * ( 0.3 + 0.7 * mF );
			mC += mix( ${v3([0.13, 0.3, 0.42], [0.18, 0.24, 0.46])}, vec3( 1.0, 0.48, 0.22 ), mG ) * mR * 0.12 * ( 0.45 + 0.9 * mG );
		}
		#endif
		#if ! defined( COMIC_SPAR ) && ! defined( COMIC_GEMALT )   // dots in the shade, on the figure itself; 7 px apart at 1080 lines, the grid doubles with the distance
		if ( uComic.z > 0.0 && cWeit < 14.0 ) {
			vec3 mA = abs( vCNorm ); vec2 mP = mat2( 0.7071, -0.7071, 0.7071, 0.7071 ) * ( mA.y > max( mA.x, mA.z ) ? vCOrt.xz : ( mA.x > mA.z ? vCOrt.zy : vCOrt.xy ) );
			float mD = log2( max( cWeit * 0.0065, 0.0005 ) / 0.004 ), mK = fract( mD ), mQ = 0.004 * exp2( floor( mD ) );
			#define PUNKTE( g ) ( 1.0 - smoothstep( 0.17, 0.29, length( fract( mP / ( g ) ) - 0.5 ) ) )
			mC *= 1.0 - mix( PUNKTE( mQ ), PUNKTE( mQ * 2.0 ), smoothstep( 0.2, 0.8, mK ) ) * ( 1.0 - smoothstep( 0.2, 0.55, mX ) ) * ( 0.07 + 0.23 * uComic.z ) * ( 1.0 - smoothstep( 9.0, 14.0, cWeit ) );
		}
		#endif
		cEigen = mix( cEigen, mC * mE + cLampen + reflectedLight.indirectSpecular * 0.4 * mMet, cAn );
	}
	#endif
	// coloured shadows: the same brightness, but blue-violet
	float cSchatten = 1.0 - smoothstep( 0.0, 0.42, cL );
	float cGrau = dot( cEigen, vec3( 0.2126, 0.7152, 0.0722 ) );
	// what is blue already gets no more blue but calms down (petrol steel and cool asphalt must not turn ultramarine)
	float cBlau = smoothstep( 1.05, 1.9, cEigen.b / max( cGrau, 0.001 ) );
	#ifndef COMIC_MEISTER
	float cWarm = smoothstep( 0.0, 0.12, diffuseColor.r - diffuseColor.b );
	cEigen = mix( cEigen, mix( cEigen, vec3( cGrau ), ${wahl('0.14', '0.2')} + 0.24 * cBlau ) * mix( ${wahl(`mix( vec3( 0.84, 1.14, 1.46 ), vec3( 1.18, 1.06, 1.1 ), cWarm )`, 'vec3( 1.12, 1.02, 1.78 )')}, vec3( 1.14, 1.16, 1.12 ), cBlau ), cSchatten * cAn );
	#endif
	// drawn tone: dots at the turn of the light, strokes in the deep. Only near enough to read, never on small screens' scale
	float cNah = ( 1.0 - smoothstep( 18.0, 46.0, cWeit ) ) * cAn;
	#if ! defined( COMIC_GLATT ) && ! defined( COMIC_FIGUR )
	if ( cWeit < 60.0 ) {   // everything here lies on the surface itself (world metres), nothing slides over the screen (Justin, 30 Dec, 04:27)
		vec3 cO = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz + cameraPosition, cN = abs( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz );
		vec2 cP = cN.y > max( cN.x, cN.z ) ? cO.xz : ( cN.x > cN.z ? cO.zy : cO.xy );
		// a wide dry brush: every wall and street changes its tone a little, warmer here, cooler there
		vec2 cB = cP * vec2( 0.55, 0.9 ) + 0.35 * cP.yx; float cM = cRausch( cB ) * 0.6 + cRausch( cB * vec2( 2.3, 5.5 ) + 9.0 ) * 0.4 - 0.5;
		cEigen *= mix( vec3( 1.0 ), vec3( 1.0 + 0.3 * cM, 1.0 + 0.2 * cM, 1.0 + 0.08 * cM ), cAn * ( 1.0 - smoothstep( 30.0, 60.0, cWeit ) ) );
		// dots at the turn of the light, strokes in the deep; the grid doubles its size with the distance and blends from one to the next
		float cS = log2( max( cWeit * uComic.y * 0.0052, 0.004 ) / 0.02 ), cK = fract( cS ), cG = 0.02 * exp2( floor( cS ) );
		float ton = ( 1.0 - smoothstep( 0.14, 0.6, cL ) ) * smoothstep( 0.03, 0.14, cL ), tief = cSchatten * smoothstep( 0.1, 0.02, cGrau );
		if ( ton > 0.01 ) { vec2 q = mat2( 0.7071, -0.7071, 0.7071, 0.7071 ) * cP / cG; float r = 0.52 * sqrt( ton );
			float punkt = mix( 1.0 - smoothstep( r - 0.14, r + 0.05, length( fract( q ) - 0.5 ) ), 1.0 - smoothstep( r - 0.14, r + 0.05, length( fract( q * 0.5 ) - 0.5 ) ), cK );
			cEigen *= mix( vec3( 1.0 ), ${v3([0.64, 0.68, 0.76], [0.66, 0.62, 0.86])}, punkt * cNah * uComic.z * 0.4 ); }
		if ( tief > 0.01 ) { float q = ( cP.x + cP.y ) / cG * 0.55, strich = mix( 1.0 - smoothstep( 0.1, 0.24, abs( fract( q ) - 0.5 ) ), 1.0 - smoothstep( 0.1, 0.24, abs( fract( q * 0.5 ) - 0.5 ) ), cK );
			cEigen *= mix( vec3( 1.0 ), ${v3([0.58, 0.64, 0.74], [0.6, 0.6, 0.8])}, strich * tief * cNah * uComic.w * 0.4 ); }
	}
	#endif
	#ifndef COMIC_MEISTER
	// rim: only on forms that turn away (flat walls and streets seen at a low angle have no rim)
	float cRund = smoothstep( 0.25, 1.2, length( fwidth( nonPerturbedNormal ) ) * 90.0 );   // the relief of the paint is no round form
	float cRand = smoothstep( 0.58, 0.74, 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ) ) * cRund;
	#ifdef COMIC_HAUT
	cRand *= 0.35;
	#endif
	cEigen += cAn * cRand * ( 0.12 + 0.88 * smoothstep( 0.0, 0.3, cL ) ) * mix( ${v3([0.13, 0.48, 0.66], [0.2, 0.42, 0.85])}, vec3( 1.0, 0.74, 0.4 ), smoothstep( 0.0, 0.25, cL ) ) * ( 0.25 + diffuseColor.rgb ) * 0.75 * min( cSonne, 3.0 ) * 0.4;
	#endif
	// violet light of the rift: it fills the shadows on everything that faces it
	float cR = saturate( dot( geometryNormal, uRissLicht.xyz ) * 0.85 + 0.15 );
	cEigen += uRissLicht.w * cAn * cR * cR * ( 0.12 + 0.88 * cSchatten ) * ${v3([0.26, 0.13, 0.46], [0.46, 0.16, 1.0])} * ( 0.12 + diffuseColor.rgb * 0.8 )
	#ifdef COMIC_KOPF   // dark hair must not turn violet
		* 0.3
	#endif
		;
	#ifdef COMIC_BUEHNE   // the hero in the menu: a warm key from the left where the sun stands, sky from above, violet from the rift behind, a golden edge; the value of the define is the strength
	{
		vec3 bn = geometryNormal, bf = diffuseColor.rgb; float bk = saturate( dot( bn, normalize( vec3( -0.7, 0.5, 0.52 ) ) ) );
		#ifndef COMIC_MEISTER
		cEigen = cEigen * 0.62 + bf * ( vec3( 1.9, 1.32, 0.78 ) * ( 0.5 * smoothstep( 0.06, 0.2, bk ) + 0.5 * smoothstep( 0.42, 0.58, bk ) ) + vec3( 0.3, 0.34, 0.62 ) * ( 0.65 + 0.35 * bn.y ) ) * float( COMIC_BUEHNE );
		#endif
		float bg = 1.0 - saturate( dot( bn, geometryViewDir ) );
		cEigen += smoothstep( 0.52, 0.7, bg ) * ( smoothstep( 0.1, 0.5, bn.x + 0.35 * bn.y ) * vec3( 0.85, 0.32, 1.9 ) + smoothstep( 0.2, 0.6, -bn.x + 0.3 * bn.y ) * vec3( 2.1, 1.35, 0.6 ) ) * ( 0.3 + 0.7 * bf ) * float( COMIC_BUEHNE )
		#ifdef COMIC_KOPF
			* ( 0.03 + 0.25 * bf )
		#elif defined( COMIC_MEISTER )
			* 0.5
		#endif
			;
	}
	#endif
	#if defined( COMIC_HAUT ) && ! defined( COMIC_MEISTER )
	cEigen *= mix( vec3( 1.0 ), vec3( 1.16, 0.94, 0.86 ), smoothstep( 0.0, 0.2, cL ) * ( 1.0 - smoothstep( 0.25, 0.6, cL ) ) * cAn );   // warmes Licht unter der Haut
	#endif
	#ifdef COMIC_RUECK   // light a surface gets back from its neighbours (bodenfeld.js): cRueck where the sun shines, cSchein always
	cEigen += ( cRueck * ( 0.25 + 0.75 * cL ) + cSchein ) * min( cSonne, 3.0 ) * 0.5;
	#endif
	#if defined( COMIC_KOPF ) && ( defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) )
	cEigen *= smoothstep( -0.05, 0.32, vColor.r );   // deep inside the mouth neither sky nor rim light arrives
	#endif
	outgoingLight = cEigen + totalEmissiveRadiance;
	#if ! defined( COMIC_FIGUR )
	if ( uSkizze.w > 0.0 ) { vec3 sO = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz + cameraPosition;
		if ( distance( sO, uSkizze.xyz ) < uSkizze.w * 1.5 + 0.5 ) { vec4 sk = cSkizze( sO, ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz, diffuseColor.rgb, cL, cSonne, cWeit ); outgoingLight = mix( outgoingLight, sk.rgb, sk.a ); } }
	#endif
	#if defined( COMIC_FIGUR ) && defined( OPAQUE )
		cFigur = 0.4;   // marks figures in the picture's alpha: bild.js inks them dark violet
	#endif
}
#endif
` + ShaderChunk.opaque_fragment + `
#if defined( COMIC ) && ! defined( TONE_MAPPING )   // drawn straight to the screen the page would shine through (grey robots on Low)
	gl_FragColor.a *= cFigur;
#endif
`;

}

for (const n of ['physical', 'standard', 'lambert']) Object.assign(ShaderLib[n].uniforms, { uComic: { value: COMIC }, uRissLicht: { value: RISSLICHT }, uSkizze: { value: SKIZZE }, uSkizzeUhr: { value: { get x() { return SKIZZEZEIT.value; }, y: 0 } }, uWander: { value: WANDER.karte }, uWanderM: { value: WANDER.matrix }, uWanderAn: { value: AN }, uWolken: { value: WOLKENSCHATTEN }, uSonnenweg: { value: SONNENRICHTUNG } });
