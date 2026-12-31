// Mission 1, First Response. Data for the machine in kampagne.js and what its events do in the world.
// A part of the story (offenspiel.js TEILE): ereignisse by name (S: the Offenspiel; still: restoring after a checkpoint),
// and takt(S, dt) every step of the open world if it needs one.
import { RETTUNG } from './rettung.js';

export const FIRST = {
  id: 'first', nummer: 1, titel: 'First Response', unter: 'Brooklyn · 17 October 2034 · 08:42', kapitel: 1, stadt: 'brooklyn', start: [40.5, 34], zeit: 'gold', himmel: 'prolog', tipper: 'ruiz',
  schluss: 'First Response complete', folgt: 'sekunden',
  schritte: [
    { typ: 'sicher' },
    { typ: 'geh', ort: [7, 18], radius: 7, text: 'Run to Fulton Avenue and follow the smoke', taste: { k: ['Shift'], t: 'Slide' }, waffen: 'axt', ereignis: [{ was: 'autobrand', ort: [2.4, 10], dreh: 0.4 }], dabei: [{ wer: 'ruiz', text: 'Engine Nine, car fire on Fulton Avenue. Driver is still inside. Keller, with me.' }, { wer: 'funke', text: 'Coffee was just getting cold enough to drink.' }] },
    ...RETTUNG,   // flames, door, driver (rettung.js)
    { typ: 'sicher' },
    { typ: 'geh', waffen: 'axt', ort: [23, 30], radius: 6, text: 'Bring the driver back to the station', dabei: [
      { wer: 'reyes', text: 'This morning HELIOS presents what it calls the greatest breakthrough in human history. Live, in a few seconds.' },
      { wer: 'ruiz', text: 'Unlimited energy. My electric bill will still go up.' }] },
    { typ: 'funk', wer: 'funke', text: 'Captain? Do you hear that? I do not hear anything.', ziel: 'Look up', ereignis: [{ was: 'sekunden' }] },
    { typ: 'funk', wer: 'ruiz', text: 'Keller! Get down!', ziel: 'Look up' },
  ],
};

export const ERSTE_FIRST = {
  ereignisse: {
    autobrand(S, e) { const d = S.d, B = S.bild; const [x, z] = e.ort; const g = (e.dreh || 0) - Math.PI / 2; B.unfall(x, z, g, 'dauer', 3); const k = { x0: x - 1.3, x1: x + 1.3, z0: z - 1.9, z1: z + 1.9, y0: 0, y1: 1.4 }; d.raum.dazu(k); S.kasten = k; },
    autoaus(S, e, still) { const B = S.bild; const w = B.wagen; if (w) { w.zustand(5); if (still) w.feuer.s = 0; } },
  },
};
