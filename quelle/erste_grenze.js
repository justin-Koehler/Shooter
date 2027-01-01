// The first line (doku/vorgaben/erste-20-minuten.md, section 11): the fence, the mother, Voss, and more than one way to the girl.
// Steps of Seven Seconds (erste_sekunden.js) and their part for offenspiel.js (TEILE). Lines are English for now.
export const SPRECHER = { voss: { name: 'Voss', farbe: '#9fc4ff' } };

export const ZAUN = { x: 10, z0: 27, z1: 43, luke: [38.6, 40.4] };   // luke: the loose panel
export const AUTO = [11.35, 31.6];          // the wreck against the fence: up on it and over
export const WACHE = [11, 36.4];            // the robot that holds the line
export const MAEDCHEN = [7, 39.5];   // on the far side, clear of the van standing there
export const HIEBE = 3;
export const FIGUR = { mutter: 1, kind: 4 };   // which townspeople of leute.js they are, here and in the closing scene
export const WARNUNGEN = [[0.1, 'Step back from the fence.'], [3, 'Final warning. Step back.']];
export const STOSS = 5.5;                   // seconds: then it pushes him back, it does not hurt him
const TREPPE = [23.7, 42.4];

export const GRENZE = [
  { typ: 'sicher', cp: 'CP08' },
  { typ: 'funk', wer: 'relief', text: 'Please remain inside the perimeter. For your own safety.', ziel: 'Look at the avenue', ort: [13, 35], ereignis: [{ was: 'zaun' }] },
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

const SZENE = (S) => { const s = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s; return s && s.d.szene === 'maedchen' ? s : null; };

export const GRENZTEIL = {
  ereignisse: {
    zaun(S, e, still) {
      aufbauen(S);
      (S.relief || []).forEach((r, i) => { const z = [[13, 32.5], [13, 40.6], WACHE][i]; if (!z) return; if (still) r.o.position.set(z[0], r.hoch, z[1]); else r.ziel = z; r.blick = [13, 35]; });
      if (!still) S.d.klang.schwung(true);
    },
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
  takt(S) { if (S.grenze && S.w.s.aktiv !== 'sekunden') { abbauen(S); S.bild.raeume('zaun'); } },
};
