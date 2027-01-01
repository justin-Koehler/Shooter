// Each quarter has its own houses (Justin 31.12., visual overhaul phase 4, palettes from his city prompt): brick, window
// shape, window heads, cornice and plinth. Only the houses drawn from a kind (stadtplan.js ARTEN) take this; the hand-made
// quarters A2, B2, C2 and C3 keep their own. brooklynhaus.js reads the fields: rahmen, sturz, stein, fb (window width),
// fu/fo (its foot and head above the floor), sprossen, laeden (shutters), ecken (corner stones), kranz (cornice).
const STIL = {
  A1: { wand: ['#8f3a34', '#7d2f30', '#9a4638', '#843a3c'], sims: '#2f4f3c', stein: '#eee0bd', rahmen: '#24483a', tuer: '#1f4232', sturz: 2, fb: 1.08, fu: 0.85, fo: 2.8, ecken: true, kranz: 'konsolen' },   // historic: dark red, cream, dark green; tall round-headed windows
  A3: { wand: ['#e6c24a', '#b9554a', '#eccf66', '#c4684e'], sims: '#a93f32', stein: '#f4dca0', rahmen: '#f6ead0', tuer: '#a93f32', sturz: 3, fb: 1.36, fu: 1.05, fo: 2.65, laeden: true, kranz: 'giebel' },   // family: sunny yellow, soft red; wide windows with shutters, gables
  B1: { wand: ['#b4664a', '#d0a874', '#a9604c', '#c6976c'], sims: '#46688a', stein: '#e6cc9c', rahmen: '#3a5c6c', tuer: '#4a6a4a', sturz: 0, ecken: true, kranz: 'zahn' },   // courtyards: warm brick, sand, soft blue and green
  B3: { wand: ['#8c4634', '#66778a', '#9b5034', '#707c86'], sims: '#3b424b', stein: '#a2a6a8', rahmen: '#2a3038', tuer: '#3b424b', sturz: 1, fb: 1.75, fu: 0.8, fo: 2.85, sprossen: true, kranz: 'zinne' },   // industry: rust, grey blue, dark steel; big works windows
  C1: { wand: ['#d9c7a6', '#c9956f', '#c6bba0', '#b87459'], sims: '#2f7078', stein: '#efe9d8', rahmen: '#f4f0e4', tuer: '#2f7078', sturz: 3, fb: 1.1, fu: 0.75, fo: 2.85, ecken: true, kranz: 'attika' },   // by the park: light stone, warm wood, water blue
};
// the nine quarters of his plan: A, B, C from west to east (Station Street, Fulton Avenue), 1 to 3 from north to south
export const viertelVon = (x, z) => (x < -90 ? 'A' : x < 0 ? 'B' : 'C') + (z < -40 ? 1 : z < 36 ? 2 : 3);
// the kind of house as it is built in this quarter
export function imViertel(A, id, v) {
  const S = STIL[v]; if (!S || A.wohnung || (A.art !== 'ziegel' && A.art !== 'braun')) return A;
  return { ...A, farbe: S.wand[+id.slice(1).split('_')[0] % S.wand.length], sims: S.sims, tuer: S.tuer, stil: S };
}
