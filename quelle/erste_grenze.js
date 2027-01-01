// The first line (doku/vorgaben/erste-20-minuten.md, section 11): the fences close and people are taken apart (a man is scanned,
// his oxygen handed over with two knocks, Jonas read himself), then the mother, Voss, and more than one way to the girl.
// Steps of Seven Seconds (erste_sekunden.js) and their part for offenspiel.js (TEILE). Lines are English for now.
import * as THREE from 'three';
import { kiste, stoff, maltafel } from './offenbild.js';

export const SPRECHER = { voss: { name: 'Voss', farbe: '#9fc4ff' }, walter: { name: 'Walter', farbe: '#d8c49a' }, ruth: { name: 'Ruth', farbe: '#e6b0b8' } };

export const ZAUN = { x: 10, z0: 27, z1: 43, luke: [38.6, 40.4] };   // luke: the loose panel
export const AUTO = [11.35, 31.6];          // the wreck against the fence: up on it and over
export const WACHE = [11, 36.4];            // the robot that holds the line
export const MAEDCHEN = [7, 39.5];   // on the far side, clear of the van standing there
export const HIEBE = 3;
export const FIGUR = { mutter: 1, kind: 4 };   // which townspeople of leute.js they are, here and in the closing scene
export const WARNUNGEN = [[0.1, 'Step back from the fence.'], [3, 'Final warning. Step back.']];
export const STOSS = 5.5;                   // seconds: then it pushes him back, it does not hurt him
const TREPPE = [23.7, 42.4];
// the separation, on the way from the tent to the fence [x, z]: the man, his wife, the spot where Jonas is read, where they are led
export const TRENNUNG = { mann: [20.5, 37], frau: [17.5, 41], scan: [16.5, 33], weg: [5, 47] };
const frage = (wo, knopf, text, mehr) => ({ typ: 'tue', orte: [['reden', ...TRENNUNG[wo], knopf]], text, ...mehr });
const sag = (wer, text, mehr) => ({ typ: 'funk', wer, text, ziel: 'Listen', ...mehr });

export const GRENZE = [
  { typ: 'sicher', cp: 'CP08' },
  { typ: 'funk', wer: 'relief', text: 'Please remain inside the perimeter. For your own safety.', ziel: 'Look at the avenue', ort: [13, 35], ereignis: [{ was: 'zaun' }] },
  frage('mann', 'Ask his name', 'They are reading people. Go to the old man', { ereignis: [{ was: 'trennung' }], dabei: [{ wer: 'relief', text: 'Please hold still. This is only a reading.' }] }),
  sag('funke', 'Hey. I am Jonas. What is your name?'),
  sag('walter', 'Walter. My wife was right behind me. Why is there a fence between us?'),
  sag('relief', 'Residents with a rift signature are cared for in a separate area.', { ereignis: [{ was: 'abfuehrung' }] }),
  sag('walter', 'Ruth! Ruth, bring the bottle!'),
  frage('frau', 'Knock twice, take the weight', 'A woman is holding his oxygen. Take it', { dabei: [{ wer: 'ruth', text: 'His oxygen. He cannot be without it. I cannot lift it over.' }] }),
  sag('funke', 'Knock, knock. I have got the weight. You can let go.', { ereignis: [{ was: 'klopfen' }] }),
  sag('ruth', 'Promise me it gets to him.'),
  sag('relief', 'We will bring it to him now. Thank you for your help.'),
  frage('scan', 'Hold still for the scan', 'A drone wants to read you too', { ereignis: [{ was: 'scan' }] }),
  sag('relief', 'Elevated signature detected. Please come with us, firefighter.', { ereignis: [{ was: 'erhoeht' }] }),
  sag('voss', 'Not that one. He is working. For now.'),
  sag('funke', 'For now?', { ereignis: [{ was: 'frei' }] }),
  { typ: 'geh', ort: [13, 35], radius: 4, text: 'Somebody is arguing at the new fence', waffen: 'axt', dabei: [{ wer: 'frau', text: 'My daughter is over there. Let me through.' }, { wer: 'relief', text: 'Movement is not authorized.' }] },
  { typ: 'funk', wer: 'frau', text: 'She is eight! She does not even understand what you want from her!', ziel: 'Listen', ereignis: [{ was: 'umschwung' }] },
  { typ: 'funk', wer: 'voss', text: 'The readings are rising. Keep your distance.', ziel: 'Listen' },
  { typ: 'funk', wer: 'funke', text: 'There is a child standing there.', ziel: 'Listen' },
  { typ: 'funk', wer: 'voss', text: 'I see her, Keller.', ziel: 'Listen' },
  { typ: 'funk', wer: 'funke', text: 'Then open the damn fence.', ziel: 'Listen' },
  { typ: 'funk', wer: 'voss', text: 'I gave that same order four minutes ago. Three of my people are dead.', ziel: 'Listen' },
  { typ: 'szene', szene: 'maedchen', ort: MAEDCHEN, text: 'Reach the girl', tipp: 'A wreck stands against the fence, one panel is loose, and the fence ends somewhere.' },
  { typ: 'sicher', ereignis: [{ was: 'grenzeFaellt' }] },   // a loaded game finds the fence down
];

// the warnings of the robot: t seconds of standing at its part of the fence → the line that is due, or 'stoss'
export function warnung(W, dt) {
  const vorher = W.t; W.t += dt;
  if (W.t >= STOSS) { W.t = 0; return 'stoss'; }
  const z = WARNUNGEN.find(([bei]) => vorher < bei && W.t >= bei); return z ? z[1] : null;
}
export const amPosten = (k) => k.x > ZAUN.x && k.x < ZAUN.x + 2.6 && k.z > 33.5 && k.z < 39;

const kasten = (x0, x1, z0, z1, y1) => ({ x0, x1, z0, z1, y0: 0, y1 });
const STUECKE = () => [kasten(ZAUN.x - 0.1, ZAUN.x + 0.1, ZAUN.z0, ZAUN.luke[0], 2.2), kasten(ZAUN.x - 0.1, ZAUN.x + 0.1, ZAUN.luke[1], ZAUN.z1, 2.2),
  kasten(ZAUN.x - 0.1, ZAUN.x + 0.1, ...ZAUN.luke, 2.2), kasten(AUTO[0] - 1, AUTO[0] + 1, AUTO[1] - 2.2, AUTO[1] + 2.2, 1.3)];

function sperre(S, b) { if (!S.grenze?.kasten.includes(b)) return; S.d.raum.raus(b); S.grenze.kasten.splice(S.grenze.kasten.indexOf(b), 1); }
function abbauen(S) { for (const b of [...(S.grenze?.kasten || [])]) sperre(S, b); S.grenze = null; }

function aufbauen(S) {
  abbauen(S); const B = S.bild; B.raeume('zaun');
  const [links, rechts, luke, auto] = STUECKE();
  const G = S.grenze = { kasten: [links, rechts, luke, auto], luke, hiebe: 0, teile: [B.zaun(ZAUN.x, ZAUN.z0, ZAUN.luke[0], 'zaun'), B.zaun(ZAUN.x, ZAUN.luke[1], ZAUN.z1, 'zaun')], tuer: B.zaun(ZAUN.x, ZAUN.luke[0], ZAUN.luke[1], 'zaun') };
  G.tuer.o.rotation.z = -0.14;   // it already hangs
  B.auto(AUTO[0], AUTO[1], 0, 'zaun', '#8a3f4a');
  for (const b of G.kasten) S.d.raum.dazu(b);   // only now: the fence and the wreck are placed on the ground, not on their own boxes
  G.mutter = B.mensch(11.3, 35, FIGUR.mutter, { gruppe: 'zaun', gier: -Math.PI / 2, farbe: '#b0564a' });
  G.kind = B.mensch(MAEDCHEN[0], MAEDCHEN[1], FIGUR.kind, { kind: true, gruppe: 'zaun', gier: Math.PI / 2, farbe: '#d9a32b' });
}

function fallen(S, still) {
  const G = S.grenze; if (!G || G.offen) return; const B = S.bild;
  for (const b of [...G.kasten]) sperre(S, b);
  for (const t of [...G.teile, G.tuer]) if (t) B.weg(t); G.teile = []; G.tuer = null; G.offen = true;
  if (!still) { S.d.klang.blech(1, false); S.d.klang.explosion(8, 0.7); S.d.spieler.beben = 1.2; S.d.bild.schlag(); }
}

const trupp = (S, name) => S.bild.dinge.find((d) => d.gruppe === 'trennung' && d.name === name);
const merke = (d, name) => Object.assign(d, { name });
// down on the street: boden() finds the walkway above some of these spots
const unten = (S, d, hoch = 0) => { d.o.position.y = S.bild.boden(13, 34) + hoch; if (d.g) d.hoch = d.o.position.y; return d; };
// what stands there while HELIOS takes people apart (group 'trennung', gone with the mission)
function trennen(S, still) {
  const B = S.bild; B.raeume('trennung');
  const mann = merke(unten(S, B.mensch(...TRENNUNG.mann, 5, { gruppe: 'trennung', gier: Math.PI / 2, farbe: '#7a6a5a' })), 'mann'); B.steht(mann);
  merke(B.drohne(mann.fig, 'trennung'), 'leser');
  const r = merke(unten(S, B.roboter(TRENNUNG.mann[0] - 1.6, TRENNUNG.mann[1] - 0.6, 0, 'trennung')), 'holer'); r.blick = TRENNUNG.mann;
  const frau = merke(B.mensch(...TRENNUNG.frau, 4, { gruppe: 'trennung', gier: Math.PI / 2, farbe: '#a55a6a' }), 'frau'); B.steht(frau);
  const o = new THREE.Group(), flasche = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.75, 14), stoff('#3f8f6a', 0.35, 0.5)), kopf = kiste(0.1, 0.1, 0.1, stoff('#d9dde2', 0.3, 0.8)); kopf.position.y = 0.43; o.add(flasche, kopf);
  B.ort(o, TRENNUNG.frau[0] + 0.5, TRENNUNG.frau[1], 0, 0.38); merke(B._dazu(o, null, 'trennung'), 'flasche').eigen = true;
  // white treatment tables are rolled away behind the line
  for (const [x, z, bis] of [[21.5, 32, 11.6], [23, 34, 13]]) {
    const t = new THREE.Group(), weiss = stoff('#eef1f4', 0.7), platte = kiste(1.9, 0.12, 0.75, weiss); platte.position.y = 0.85; t.add(platte);
    for (const [a, b] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]]) { const bein = kiste(0.06, 0.8, 0.06, weiss); bein.position.set(a, 0.4, b); t.add(bein); }
    B.ort(t, still ? bis : x, z); const d = unten(S, B._dazu(t, (q, dt) => { t.position.x = Math.max(bis, t.position.x - 0.7 * dt); }, 'trennung')); d.eigen = true;
  }
  const tafel = new THREE.Group(), fuss = kiste(0.12, 2, 0.12, stoff('#4a515c', 0.5)); fuss.position.y = 1; tafel.add(fuss);
  const bild = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.9), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false, map: maltafel(512, 164, (c, w, h) => { c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8313b'; c.fillRect(0, h - 18, w, 18); c.fillStyle = '#1d3a66'; c.textAlign = 'center'; c.font = 'italic 900 50px sans-serif'; c.fillText('TEMPORARY', w / 2, 62); c.fillText('SECURITY ZONE', w / 2, 120); }) }));
  bild.position.y = 2.4; tafel.add(bild); B.ort(tafel, 14.5, 29.5, 1.1); B._dazu(tafel, null, 'trennung').eigen = true;
}
function abfuehren(S, still) {
  const m = trupp(S, 'mann'), r = trupp(S, 'holer'), l = trupp(S, 'leser'); if (!m) return;
  if (l) S.bild.weg(l);
  if (still) { S.bild.weg(m); if (r) S.bild.weg(r); return; }
  const f = m.fig;   // walks off on the street, not by geht(): that would put him on the walkway
  m.lauf = (q, dt) => { const dx = TRENNUNG.weg[0] - f.position.x, dz = TRENNUNG.weg[1] - f.position.z, l = Math.hypot(dx, dz); q.t += dt; if (l < 0.6) { S.bild.weg(q); return; } const v = Math.min(l, 1.6 * dt); f.position.x += dx / l * v; f.position.z += dz / l * v; f.rotation.y = Math.atan2(dx, dz); f.userData.gehe?.(Math.sin(q.t * 5) * 0.5); }; if (r) { r.blick = null; r.ziel = [TRENNUNG.weg[0] + 1.4, TRENNUNG.weg[1]]; }
}
// two knocks, then the bottle is his load: a robot takes it after him
function klopfen(S, still) {
  const f = trupp(S, 'flasche'); if (f) S.bild.weg(f);
  if (still) return;
  const k = S.d.klang; if (k.ctx) for (const an of [0, 0.32]) k._ton('sine', 150, 60, 0.14, 0.4, { ab: an, tp: 900 });
  S.d.spieler.beben = Math.max(S.d.spieler.beben, 0.25);
}
// Jonas is read: the drone hangs where he looks
function lesen(S, still) {
  if (still) return;
  const k = S.d.spieler.k, vor = { get position() { const g = S.d.spieler.gier; return { x: k.x - Math.sin(g) * 2.2, y: k.y - 0.55, z: k.z - Math.cos(g) * 2.2 }; } };
  merke(S.bild.drohne(vor, 'trennung'), 'scan'); S.d.klang.marker(true);
}

const SZENE = (S) => { const s = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s; return s && s.d.szene === 'maedchen' ? s : null; };

export const GRENZTEIL = {
  ereignisse: {
    zaun(S, e, still) {
      aufbauen(S);
      (S.relief || []).forEach((r, i) => { const z = [[13, 32.5], [13, 40.6], WACHE][i]; if (!z) return; if (still) r.o.position.set(z[0], r.hoch, z[1]); else r.ziel = z; r.blick = [13, 35]; });
      if (!still) S.d.klang.schwung(true);
    },
    trennung(S, e, still) { trennen(S, still); if (!still) S.d.anzeige.hinweis('TEMPORARY SECURITY ZONE', 3); },
    abfuehrung(S, e, still) { abfuehren(S, still); },
    klopfen(S, e, still) { klopfen(S, still); },
    scan(S, e, still) { lesen(S, still); },
    erhoeht(S, e, still) { if (!still) { S.d.klang.warnung(2); S.d.anzeige.hinweis('RIFT SIGNATURE: ELEVATED', 3); S.d.spieler.beben = 0.5; } },
    frei(S) { const d = trupp(S, 'scan'); if (d) S.bild.weg(d); },
    umschwung(S, e, still) { for (const r of S.relief || []) S.bild.scharf(r, 11.3, 35); if (!still) { S.d.klang.marker(true); S.d.anzeige.hinweis('TEMPORARY SECURITY ZONE', 3); } },
    grenzeFaellt(S, e, still) { fallen(S, still); if (still && S.grenze) { S.bild.weg(S.grenze.kind); S.grenze.kind = null; } },
  },
  szeneAn(S, d, s) { if (d.szene !== 'maedchen') return; if (!S.grenze || S.grenze.offen) aufbauen(S); s.W = { t: 0 }; s.phase = 'hin'; s.t = 0; },
  szene(S, d, s, dt) {
    if (d.szene !== 'maedchen') return undefined;
    const k = S.d.spieler.k, G = S.grenze; if (!G) return false;
    if (s.phase === 'hin') {
      if (Math.hypot(k.x - MAEDCHEN[0], k.z - MAEDCHEN[1]) < 5) S.d.lauf.kampagne.w.marke(null);   // close by the light column would hide her
      if (!amPosten(k)) { s.W.t = 0; return false; }
      const w = warnung(s.W, dt);
      if (w === 'stoss') { k.x += 3; k.vy = 3; S.d.spieler.beben = 1; S.d.klang.explosion(2, 0.3); S.d.funken(k.x - 1.5, k.y + 1.2, k.z); }
      else if (w) { S._funk('voss', w); S.d.klang.warnung(2); }
      return false;
    }
    const vorher = s.t; s.t += dt; const bei = (x) => vorher < x && s.t >= x;
    if (bei(3)) {   // the second rift: the fence goes down, something comes up, she runs
      fallen(S, false);
      if (G.kind) { G.kind.fig.userData.hocke?.(false); S.bild.geht(G.kind, TREPPE, 4.2); G.kind = null; }
      for (const [x, z] of [[2.6, 33], [3.4, 40]]) S.d.gefecht.setze('crawler', x, z);
      S._funk('frau', 'Run! Baby, run!');
    }
    return s.t > 5;
  },
  vor(S, dt, druck) {
    const s = SZENE(S); if (!s || s.phase !== 'hin') return false; const k = S.d.spieler.k;
    if (k.x > ZAUN.x || Math.hypot(k.x - MAEDCHEN[0], k.z - MAEDCHEN[1]) > 2.2) return false;
    S.karte.griff('Kneel down'); if (!druck) return true;
    S.karte.griff(null); s.phase = 'da'; s.t = 0; S.grenze.kind.fig.userData.hocke?.(true); S._funk('funke', 'Hey. Your mum is right there. I have got you.'); return true;
  },
  hieb(S, k, gier) {
    const G = S.grenze, z = (ZAUN.luke[0] + ZAUN.luke[1]) / 2; if (!SZENE(S) || !G?.tuer) return;
    const dx = ZAUN.x - k.x, dz = z - k.z, l = Math.hypot(dx, dz);
    if (l > 2.2 || (l > 0.4 && (-Math.sin(gier) * dx - Math.cos(gier) * dz) / l < 0.4)) return;
    S.d.funken(ZAUN.x, k.y + 1, z); S.d.klang.blech(1, false); G.tuer.o.rotation.z -= 0.18;
    if (++G.hiebe >= HIEBE) { sperre(S, G.luke); S.bild.weg(G.tuer); G.tuer = null; }
  },
  takt(S) { if (S.grenze && S.w.s.aktiv !== 'sekunden') { abbauen(S); S.bild.raeume('zaun'); S.bild.raeume('trennung'); } },
};
