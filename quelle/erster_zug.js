// The train (doku/vorgaben/erste-20-minuten.md, section 12): up the station stairs after the girl, then along the train
// (offenzug.js plays what happens up there), then back down to her mother through the AEGIS line. Steps of Seven Seconds
// and their part for offenspiel.js (TEILE).
import { STEIG, KLETTER } from './brooklynoben.js';
import { anLinie } from './brooklynplan.js';
import { FIGUR } from './erste_grenze.js';

export const SPRECHER = { maedchen: { name: 'Girl', farbe: '#ffd36a' }, diaz: { name: 'Diaz', farbe: '#ffb070' } };
export const FUSS = [23.7, 42.4], STEIGPUNKT = [20, 40];
export const HEIM = [38.5, 40], MUTTER = [29.5, 38], KORRIDOR = [[33.6, 38], [34, 39.6], [34.4, 41.2]];   // the line AEGIS holds in front of her
export const SCAN = [[0.5, 'voss', 'Hold still. Scanning the child.'], [5, 'voss', 'Her readings are back to normal.'], [9, 'voss', 'Unit three. Open the corridor.']];
export const OFFEN_AB = 10;   // seconds: the units have heard him and step aside

export const ZUG = [
  { typ: 'funk', wer: 'ruiz', text: 'Keller, she ran up into the Nine. AEGIS is loading people onto that train.', ziel: 'Follow the girl' },
  { typ: 'sicher', cp: 'CP09' },
  { typ: 'szene', szene: 'treppe', ort: FUSS, waffen: 'alle', text: 'Follow her up to the platform', tipp: 'Take the station stairs, or climb: wreck, wall, service stair behind the station.' },
  { typ: 'sicher' },   // on the platform: a fall on the train does not send him up the stairs again
  { typ: 'zug', text: 'Fight your way along the train', tipp: 'Slide under the low bridges. Stay on the roofs.', dabei: [{ wer: 'funke', text: 'Stay down, kid. I am coming.' }] },
  { typ: 'sicher', cp: 'CP10' },
  { typ: 'szene', szene: 'heimweg', ort: MUTTER, waffen: 'keine', text: 'Bring her back to her mother', tipp: 'Wait for AEGIS to open the line, then walk her over.' },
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

const dran = (S, x) => S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s?.d.szene === x;

// the way back: she stands behind Jonas while the drone reads her, the units step aside, she follows him to her mother
function heimAn(S, s) {
  const B = S.bild, G = 'heim'; B.raeume(G); B.raeume('zaun');
  const [x, z] = HEIM, zur = Math.atan2(x - MUTTER[0], z - MUTTER[1]);
  S.d.spieler.setzeOrt(x, z, zur, 0.1);
  s.kind = B.mensch(x - 1.8, z - 0.7, FIGUR.kind, { kind: true, gruppe: G, gier: Math.atan2(MUTTER[0] - x, MUTTER[1] - z), farbe: '#d9a32b' });
  s.mutter = B.mensch(MUTTER[0], MUTTER[1], FIGUR.mutter, { gruppe: G, gier: zur + Math.PI, farbe: '#b0564a' });
  s.wachen = KORRIDOR.map(([a, b]) => { const r = B.roboter(a, b, 0, G); r.blick = [x, z]; return r; });
  s.drohne = B.drohne(s.kind.fig, G); s.t = 0; s.offen = false;
}
export function heimSchritt(S, s, dt) {
  const vorher = s.t; s.t += dt;
  for (const [t, wer, text] of SCAN) if (vorher < t && t <= s.t) S._funk(wer, text);
  if (s.t < OFFEN_AB) return false;
  if (!s.offen) {
    s.offen = true; S.bild.weg(s.drohne);   // he has seen enough
    s.wachen.forEach((r, i) => { r.ziel = i ? [33 + i, 43.4 + i * 0.5] : [33, 35.5]; }); S.d.klang.schwung(true);
  }
  const f = s.kind.fig, k = S.d.spieler.k, m = s.mutter.fig.position;
  if (s.da !== undefined) return s.t - s.da > 1.5;
  if (Math.hypot(f.position.x - m.x, f.position.z - m.z) < 2.4) { s.da = s.t; S.bild.geht(s.mutter, [f.position.x + 0.5, f.position.z], 2.4, () => {}); f.userData.gehe?.(0); return false; }
  const nahe = Math.hypot(m.x - k.x, m.z - k.z) < 3, [x, z] = nahe ? [m.x, m.z] : [k.x, k.z], dx = x - f.position.x, dz = z - f.position.z, l = Math.hypot(dx, dz);
  if (l > (nahe ? 0.5 : 1.3)) { const v = Math.min(l, Math.min(5, 1.6 + l) * dt); f.position.x += dx / l * v; f.position.z += dz / l * v; f.position.y = S.bild.boden(f.position.x, f.position.z); f.rotation.y = Math.atan2(dx, dz); f.userData.gehe?.(Math.sin(s.t * 9) * 0.5); } else f.userData.gehe?.(0);
  return false;
}

export const ZUGTEIL = {
  ereignisse: {},
  szeneAn(S, d, s) { if (d.szene === 'treppe') { s.hoch = false; wrack(S); } if (d.szene === 'heimweg') heimAn(S, s); },
  takt(S) { if (S.wrack && S.w.s.aktiv !== 'sekunden') wrackWeg(S); if (!dran(S, 'heimweg')) S.bild.raeume('heim'); },
  szene(S, d, s, dt) {
    if (d.szene === 'heimweg') return heimSchritt(S, s, dt);
    if (d.szene !== 'treppe') return undefined;
    const k = S.d.spieler.k;
    if (!s.hoch && k.y > 2.5) { s.hoch = true; S.d.lauf.kampagne.w.marke(STEIGPUNKT); }
    return oben(k);
  },
  vor(S, dt, druck) { return !!S.zug?.vor(S, druck); },
};
