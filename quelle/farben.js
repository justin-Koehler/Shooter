// Colour dramaturgy of the city (visual overhaul, phase 2, doku/vorgaben/visual-master-overhaul.md, 3 and 4):
// amber sun, petrol shade, warm brick. ?farben=alt shows the look before (violet shade), for comparison.
// The shaders take their tones from here when they are built, so switching needs a reload and costs nothing.
export const ALT = typeof location !== 'undefined' && new URLSearchParams(location.search).get('farben') === 'alt';
export const wahl = (neu, alt) => (ALT ? alt : neu);
const zahl = (v) => v.toFixed(4);
export const v3 = (neu, alt) => `vec3( ${wahl(neu, alt).map(zahl).join(', ')} )`;
