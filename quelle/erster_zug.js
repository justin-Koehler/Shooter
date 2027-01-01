// The train (doku/vorgaben/erste-20-minuten.md, section 12): up the station stairs after the girl, then along the train
// (offenzug.js plays what happens up there). Steps of Seven Seconds and their part for offenspiel.js (TEILE).
import { STEIG, KLETTER } from './brooklynoben.js';
import { anLinie } from './brooklynplan.js';

export const SPRECHER = { maedchen: { name: 'Girl', farbe: '#ffd36a' }, diaz: { name: 'Diaz', farbe: '#ffb070' } };
export const FUSS = [23.7, 42.4], STEIGPUNKT = [20, 40];

export const ZUG = [
  { typ: 'funk', wer: 'ruiz', text: 'Keller, she ran up into the Nine. AEGIS is loading people onto that train.', ziel: 'Follow the girl' },
  { typ: 'sicher', cp: 'CP09' },
  { typ: 'szene', szene: 'treppe', ort: FUSS, waffen: 'alle', text: 'Follow her up to the platform', tipp: 'Take the station stairs, or climb: wreck, wall, service stair behind the station.' },
  { typ: 'zug', text: 'Fight your way along the train', tipp: 'Slide under the low bridges. Stay on the roofs.', dabei: [{ wer: 'funke', text: 'Stay down, kid. I am coming.' }] },
  { typ: 'sicher', cp: 'CP10' },
];

// the wreck in front of the low wall (the second way up: wreck, wall, walkway, service stair); only while the mission runs
export const WRACK = [anLinie(KLETTER.wrack).x + (KLETTER.q0 + KLETTER.q1) / 2, KLETTER.wrack];
const HOCH = 1.3;
function wrack(S) {
  if (S.wrack) return;
  const [x, z] = WRACK, b = { x0: x - 2.2, x1: x + 2.2, z0: z - 1, z1: z + 1, y0: 0, y1: HOCH };
  S.bild.auto(x, z, Math.PI / 2, 'zugweg', '#3f6f8a'); S.d.raum.dazu(b); S.wrack = b;   // the box after the car: the car stands on the ground
}
function wrackWeg(S) { if (!S.wrack) return; S.d.raum.raus(S.wrack); S.wrack = null; S.bild.raeume('zugweg'); }

export const oben = (k) => k.y > STEIG - 0.6 && Math.hypot(k.x - STEIGPUNKT[0], k.z - STEIGPUNKT[1]) < 9;

export const ZUGTEIL = {
  ereignisse: {},
  szeneAn(S, d, s) { if (d.szene === 'treppe') { s.hoch = false; wrack(S); } },
  takt(S) { if (S.wrack && S.w.s.aktiv !== 'sekunden') wrackWeg(S); },
  szene(S, d, s) {
    if (d.szene !== 'treppe') return undefined;
    const k = S.d.spieler.k;
    if (!s.hoch && k.y > 2.5) { s.hoch = true; S.d.lauf.kampagne.w.marke(STEIGPUNKT); }
    return oben(k);
  },
  vor(S, dt, druck) { return !!S.zug?.vor(S, druck); },
};
