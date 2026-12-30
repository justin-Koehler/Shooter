// Shader-Bausteine, die in mehreren Stoffen wortgleich stehen. rz braucht hz davor.
export const HZ = `float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }`;
export const RZ = `float rz( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hz( i ), hz( i + vec2( 1, 0 ) ), f.x ), mix( hz( i + vec2( 0, 1 ) ), hz( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;
