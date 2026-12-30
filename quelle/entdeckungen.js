// Small discoveries in the free city (Justin, 30 Dec): walk up to a place and the hero says one thing about it, once per hero.
// Only places that already exist; new props from the World Designer get one line each here. ort: [x, z], nach: main mission done.
export const ENTDECKUNGEN = [
  { id: 'karussell', ort: [74, 76], r: 8, nach: 'sekunden', satz: {
    funke: 'The carousel. Mia was right here when everything went white.',
    ballast: 'Every Sunday. She always picked the yellow horse.',
    ori: 'Hana would have folded every one of these horses.',
    chalk: 'Somebody has to paint these horses again. Somebody with taste.' } },
  { id: 'tatze', ort: [37, 13], r: 4, nach: 'sekunden', satz: {
    funke: 'A paw with a sewn button. Stay close, it says. To whom?',
    ballast: 'I bought her a bear with one button eye. Who painted this?',
    chalk: 'Not my work. Good work, though. Annoying.' } },
  { id: 'kirche', ort: [-250, 26], r: 9, nach: 'sekunden', satz: {
    funke: 'Candles for the missing. I know too many of these faces.',
    ballast: 'I lit one for her. It is still burning.',
    ori: 'Nine hundred and ninety-nine cranes, and one candle.' } },
  { id: 'schule', ort: [-210, 40], r: 8, nach: 'sekunden', satz: {
    funke: 'School bags by the gate. Nobody came back for them.',
    chalk: 'My old yard. The door I drew here is still on the wall.' } },
  { id: 'musik', ort: [104, -146], r: 8, nach: 'sekunden', satz: {
    funke: 'Old Sal says Sundays still happen here. I will take his word.',
    ori: 'Paper lanterns would suit this stage.' } },
  { id: 'riss', ort: [262, -240], r: 14, nach: 'sekunden', satz: {
    funke: 'Seven seconds, and it is still going on in there.',
    ballast: 'If she is on the other side of that, I am going through it.',
    ori: 'Something in there is folding the air the wrong way.',
    chalk: 'Who drew that sky? I want a word.' } },
];
// → the line for this hero at this spot, or null; marks it as said in the save
export function entdecke(welt, held, x, z) {
  for (const e of ENTDECKUNGEN) {
    const key = `fund_${e.id}_${held}`;
    if (!e.satz[held] || welt.s.gesagt[key] || (e.nach && !welt.fertig(e.nach)) || Math.hypot(x - e.ort[0], z - e.ort[1]) > e.r) continue;
    welt.s.gesagt[key] = 1; return e.satz[held];
  }
  return null;
}
