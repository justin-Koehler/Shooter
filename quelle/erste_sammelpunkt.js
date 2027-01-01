// Seven Seconds, after "Help the people" (vorgaben/erste-20-minuten.md, section 08): two cannot walk alone. Jonas takes
// one at a time to the station, in the order the player likes, and asks for the name. A 'szene' step of erste_sekunden.js,
// registered in offenspiel.js (TEILE). New lines are not recorded yet (subtitles only).
import * as THREE from 'three';
import { haengt } from './rettungbild.js';

export const SAMMEL = [33, 38];   // where the paramedic waits, in front of the red doors
const NAH = 2.2, TEMPO = 0.45;
export const VERLETZTE = [
  { ort: [34.5, 27.6], figur: 1, farbe: '#3f8f5a', platz: [-1.1, 0.6], zeilen: [['funke', "Hey. What's your name?"], ['radlerin', 'Nadia. It is my ankle. I cannot put weight on it.'], ['funke', 'Then put it on me, Nadia. Red doors, not far.'], ['radlerin', 'Is my bike all right?'], ['funke', 'Your bike has seen better mornings.']] },
  { ort: [11.5, 24.5], figur: 3, farbe: '#c86a8a', platz: [1.2, 0.5], zeilen: [['funke', "Hey. What's your name?"], ['frau', 'Rosa. The flowers are mine. Were mine.'], ['funke', 'Rosa, I am Jonas. Arm around me. There we go.'], ['frau', 'My husband will look for me at the cart.'], ['funke', 'Rosa. Flowers. Husband. I have got it.']] },
];
const abstand = (k, o) => Math.hypot(k.x - o[0], k.z - o[1]);
const schritt = (S) => { const s = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s; return s && s.d.szene === 'sammel' ? s : null; };
const platz = (v) => [SAMMEL[0] + v.platz[0], SAMMEL[1] + v.platz[1]];

// they sit where they fell, from the moment the street is to be helped; the paramedic waits at the station
function aufbauen(S) {
  const B = S.bild, G = 'sammel'; B.raeume(G);
  S.verletzte = VERLETZTE.map((v) => { const d = B.mensch(...v.ort, v.figur, { gruppe: G, gier: Math.atan2(SAMMEL[0] - v.ort[0], SAMMEL[1] - v.ort[1]), farbe: v.farbe }); d.fig.userData.hocke?.(true); return d; });
  const m = B.mensch(SAMMEL[0], SAMMEL[1] + 1.4, 2, { gruppe: G, gier: Math.PI, farbe: '#eef1f4' }); B.steht(m, Math.PI);
}

// the one on his shoulder, half a step ahead on his left, dipping with every second step
function stuetzen(S, f, t, dt) {
  const k = S.d.spieler.k, g = S.d.spieler.gier, vx = -Math.sin(g), vz = -Math.cos(g);
  const x = k.x + vx * 0.5 - vz * 0.6, z = k.z + vz * 0.5 + vx * 0.6, weg = Math.hypot(x - f.position.x, z - f.position.z), q = Math.min(1, 10 * dt);
  f.position.x += (x - f.position.x) * q; f.position.z += (z - f.position.z) * q; f.position.y = k.y - 0.06 - Math.abs(Math.sin(t * 3.7)) * 0.05;
  f.rotation.set(0.12, Math.atan2(vx, vz), -0.12 + Math.sin(t * 3.7) * 0.05, 'YXZ');
  f.userData.gehe?.(weg > 0.004 ? Math.sin(t * 5) * 0.3 : 0);
  haengt(f, true, t, new THREE.Vector3(k.x + vx * 0.45 - vz * 0.06, k.y + 1.36, k.z + vz * 0.45 + vx * 0.06));
}

function absetzen(S, i) {
  const f = S.verletzte[i].fig, [x, z] = platz(VERLETZTE[i]);
  haengt(f, false); f.userData.gehe?.(0); f.userData.hocke?.(true); f.rotation.set(0, 0, 0, 'XYZ'); S.bild.ort(f, x, z, Math.PI);
}

export const SAMMELTEIL = {
  ereignisse: {
    verletzte(S) { aufbauen(S); },
    // loaded after the step: both are already at the station
    versammelt(S, e, still) { if (!still) return; aufbauen(S); VERLETZTE.forEach((v, i) => absetzen(S, i)); },
  },
  szeneAn(S, d, s) {
    if (d.szene !== 'sammel') return;
    aufbauen(S); s.traegt = false; s.wen = null; s.da = [false, false]; s.t = 0; s.marke = null;
  },
  vor(S, dt, druck) {
    const s = schritt(S); if (!s || s.traegt) return false;
    const i = VERLETZTE.findIndex((v, n) => !s.da[n] && abstand(S.d.spieler.k, v.ort) < NAH);
    if (i < 0) return false;
    S.karte.griff('Help them to the station'); if (!druck) return true;
    s.traegt = true; s.wen = i; s.t = 0; S.karte.griff(null); S.verletzte[i].fig.userData.hocke?.(false);
    S.d.lauf.kampagne.funkListe.push(...VERLETZTE[i].zeilen.map(([wer, text]) => ({ wer, text })));
    return true;
  },
  szene(S, d, s, dt) {
    if (d.szene !== 'sammel') return undefined;
    const k = S.d.spieler.k, K = S.d.lauf.kampagne;
    if (s.traegt) {
      s.t += dt; S.tempoF = TEMPO; if (S.d.spieler.slide) S.d.spieler.slideEnde();
      stuetzen(S, S.verletzte[s.wen].fig, s.t, dt);
      if (abstand(k, SAMMEL) < 2.5) { absetzen(S, s.wen); s.da[s.wen] = true; s.traegt = false; S.tempoF = 1; S.d.lauf.gerettet = (S.d.lauf.gerettet || 0) + 1; S.d.klang.sammeln?.(); }
    }
    // the column: the station while he carries, otherwise the nearest one still waiting
    const offen = VERLETZTE.filter((v, n) => !s.da[n]);
    let ziel = s.traegt ? SAMMEL : offen.sort((a, b) => abstand(k, a.ort) - abstand(k, b.ort))[0]?.ort || null;
    if (ziel && !s.traegt && abstand(k, ziel) < 5) ziel = null;   // close by the light column would hide the one sitting there
    if (ziel !== s.marke) { s.marke = ziel; K.w.marke(ziel); }
    return s.da.every(Boolean);   // the talk runs on, nobody waits for it
  },
  takt(S) {
    const s = schritt(S);
    if (S.traegtEinen && !s?.traegt) S.tempoF = 1;   // left or started again while supporting
    S.traegtEinen = !!s?.traegt;
    if (S.verletzte && S.w.s.aktiv !== 'sekunden') { S.verletzte = null; S.bild.raeume('sammel'); }
  },
};
