// Mission 1, First Response. Data for the machine in kampagne.js and what its events do in the world.
// A part of the story (offenspiel.js TEILE): ereignisse by name (S: the Offenspiel; still: restoring after a checkpoint),
// and takt(S, dt) every step of the open world if it needs one.
import { RETTUNG } from './rettung.js';
import { unfallSzene } from './unfallszene.js';
import { WACHE_EREIGNISSE, wacheTakt, KAFFEE } from './erste_wache.js';
import { STRASSE_EREIGNISSE, strasseTakt } from './erste_strasse.js';

export const FIRST = {
  id: 'first', nummer: 1, titel: 'First Response', unter: 'Brooklyn · 17 October 2034 · 08:34', kapitel: 1, stadt: 'brooklyn', start: [40.5, 34], zeit: 'gold', himmel: 'prolog', tipper: 'ruiz',
  schluss: 'First Response complete', folgt: 'sekunden',
  schritte: [
    { typ: 'sicher', cp: 'CP01' },   // control in the station (vorgaben/erste-20-minuten.md, section 25)
    { typ: 'szene', szene: 'spind', zuruf: true, waffen: 'keine', ort: [32.9, 49], text: 'Get ready: your gear is in your locker', ereignis: [{ was: 'wache' }] },
    { typ: 'geh', zuruf: true, unterwegs: true, ort: [7, 18], radius: 7, text: 'Run to Fulton Avenue and follow the smoke', taste: { k: ['Shift'], t: 'Slide' }, waffen: 'axt', ereignis: [{ was: 'autobrand', ort: [2.4, 10], dreh: 0.4 }, { was: 'strasse' }, { was: 'vorher' }, { was: 'leben' }, { was: 'kaffee' }], dabei: [{ wer: 'ruiz', text: 'Engine Nine, car fire on Fulton Avenue. Driver is still inside. Keller, with me.' }] },
    { typ: 'sicher', cp: 'CP02' },   // at the crash site
    ...RETTUNG,   // flames, door, driver (rettung.js)
    { typ: 'sicher', cp: 'CP03', ereignis: [{ was: 'daniel' }] },   // the driver is free
    { typ: 'tue', waffen: 'keine', orte: [['nimm', 27, 31, 'Take your FIZZ!']], text: 'Catch your breath', ereignis: [{ was: 'ruhe' }], dabei: [
      { wer: 'medic', text: 'We have got him, Keller. He is breathing fine.' }, { wer: 'diaz', text: 'You left something on the truck.' }] },
    { typ: 'sicher', cp: 'CP04' },   // First Response is done; the calm and the seven seconds are still to come
    { typ: 'funk', wer: 'funke', text: 'You are saving my morning.', ziel: 'Catch your breath' },
    { typ: 'funk', wer: 'reyes', text: 'This morning HELIOS presents what it calls the greatest breakthrough in human history. Live, in a few seconds.', ziel: 'Watch the city wake up', ereignis: [{ was: 'morgen' }] },
    { typ: 'funk', wer: 'ruiz', text: 'Unlimited energy. My electric bill will still go up.', ziel: 'Watch the city wake up' },
    { typ: 'funk', wer: 'reyes', text: 'It is 8:41. Stay with us. We are going live to the HELIOS tower.', ziel: 'Watch the city wake up' },
    { typ: 'funk', wer: 'funke', text: 'Captain? Do you hear that? I do not hear anything.', ziel: 'Look up', ereignis: [{ was: 'sekunden' }] },
    { typ: 'funk', wer: 'ruiz', text: 'Keller! Get down!', ziel: 'Look up' },
  ],
};

// Engine 9 is at the fire in First Response and until the sky has torn; in every other part of the city it is at home
function engineTakt(S, dt) {
  const E = S.d.spiel.W?.engine9, a = S.w.s.aktiv;
  if (!E) return;
  if (a === 'sekunden') E.los(true, S.d.raum);
  else if (a !== 'first') E.heim();
  E.schritt(dt, S.d.spieler.k, S.d.klang);
}

export const ERSTE_FIRST = {
  takt(S, dt) { wacheTakt(S, dt); strasseTakt(S, dt); engineTakt(S, dt); },
  ereignisse: {
    ...WACHE_EREIGNISSE,
    ...STRASSE_EREIGNISSE,
    kaffee(S, e, still) { if (!still) S.d.lauf.kampagne.funkListe.push({ wer: 'funke', text: KAFFEE[S.wache?.kalt ? 1 : 0] }); },   // after Ruiz' call
    wache(S, e, still) { S.d.spiel.W?.engine9?.heim(); WACHE_EREIGNISSE.wache(S, e, still); },
    leben(S, e, still) { STRASSE_EREIGNISSE.leben(S, e, still); S.d.spiel.W?.engine9?.los(still, S.d.raum); },   // Engine 9 rolls as Jonas sets off
    autobrand(S, e) { const d = S.d, B = S.bild; const [x, z] = e.ort; const g = (e.dreh || 0) - Math.PI / 2; B.unfall(x, z, g, 'dauer', 3); const k = { x0: x - 1.3, x1: x + 1.3, z0: z - 1.9, z1: z + 1.9, y0: 0, y1: 1.4 }; d.raum.dazu(k); S.kasten = k; unfallSzene(S); },
    autoaus(S, e, still) { const B = S.bild; const w = B.wagen; if (w) { w.zustand(5); if (still) w.feuer.s = 0; } },
  },
};
