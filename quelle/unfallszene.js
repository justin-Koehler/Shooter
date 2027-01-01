// The crash on Fulton Avenue as a whole (vorgaben/mission-1-first-response.md, section 8): the delivery van and its driver,
// bystanders, a police officer, Ruiz, the lost shoe, Daniel behind the glass, and what the fire sounds like.
// Everything hangs in the group 'dauer' and goes with the car; Daniel, the colleague and the paramedic are rettungbild.js.
import * as THREE from 'three';
import * as B from './rettungbild.js';
import { polizistNetz } from './leute.js';
import { Wagenpark, ladeFahrzeuge, fahrzeugStoff, neige } from './fahrzeuge.js';
import { stoff, kiste } from './offenbild.js';
import { klemm } from './mathe.js';

const G = 'dauer', BEHANDLUNG = [23, 30];
export const ORTE = {
  wagen: [2.4, 10], lieferwagen: [0.9, 4.3], fahrer: [12.5, 17.4], polizei: [7.6, 0.4], ruiz: [8.2, 6.6],
  filmt: [14.4, 7.4], haelt: [14.3, 15.6], schaut: [15.4, 17], schuh: [5.3, 8.1],
};
// subtitles only until the voices are made (Paket I: add HALLO to ZEILEN in rettung.js)
export const HALLO = [['daniel', 'Hello? Can you hear me?'], ['funke', "Yeah. I'm here. Stay with me."]];
const HOERT = 7;   // metres from the driver door: from here Daniel calls out

const abstand = (p, o) => Math.hypot(p.x - o[0], p.z - o[1]);
const zu = (von, nach) => Math.atan2(nach[0] - von[0], nach[1] - von[1]);

export function unfallSzene(S) {
  const Bi = S.bild, w = Bi.wagen; if (!w) return;
  const y = w.o.position.y;   // the street; bild.boden() would put things on the roof of the car's box
  const ding = (o, ort, gier = 0, hoch = 0) => { o.position.set(ort[0], y + hoch, ort[1]); o.rotation.y = gier; const d = Bi._dazu(o, null, G); d.eigen = true; return d; };
  const mensch = (ort, i, farbe, gier = zu(ort, ORTE.wagen)) => Bi.mensch(...ort, i, { gruppe: G, farbe, gier });
  const arm = (d, s, x, zz = 0) => { d.fig.children[0].teil?.['arm_' + s]?.rotation.set(x, 0, zz); };

  lieferwagen(ding, () => S.d.kamera || S.d.spiel.kamera);
  // the driver of the van: on the kerb, shaken, head down
  const lf = mensch(ORTE.fahrer, 3, 0xb07a3a, -Math.PI / 2 - 0.2); lf.fig.userData.hocke?.(true);
  lf.lauf = () => { const k = lf.fig.children[0].teil?.kopf; if (k) k.rotation.x = 0.35 + Math.sin(Bi.t * 1.3) * 0.05; };
  // A films for a moment and then thinks better of it
  const a = mensch(ORTE.filmt, 5, 0x6a5a8a), handy = kiste(0.16, 0.09, 0.015, stoff('#15161c', 0.3, 0.6));
  handy.position.set(0.06, 1.46, 0.42); a.fig.add(handy);
  let t = 0;
  a.lauf = (q, dt) => { t += dt; const an = t < 25; handy.visible = an; arm(a, 'r', an ? 1.35 : 0); arm(a, 'l', an ? 1.2 : 0); };
  // B holds the others back, C looks on
  const b = mensch(ORTE.haelt, 2, 0x4f7a52, zu(ORTE.haelt, ORTE.schaut));
  b.lauf = () => { arm(b, 'l', 0.3, -1.25); arm(b, 'r', 0.3, 1.25); };
  const c = mensch(ORTE.schaut, 6, 0x3f6f86); Bi.steht(c, c.fig.rotation.y);
  // the police officer keeps the traffic from the north away
  const p = polizistNetz(Bi.leute), pd = ding(p, ORTE.polizei, Math.PI);
  pd.lauf = () => { const T = p.teil; T?.arm_r?.rotation.set(2.2 + Math.sin(Bi.t * 2.2) * 0.25, 0, 0); };
  pd.eigen = false;   // the figure's shapes are shared with other officers
  // Ruiz runs the scene
  const r = Bi.wehrmann('ruiz', ...ORTE.ruiz, { gruppe: G, gier: zu(ORTE.ruiz, ORTE.wagen), helm: '#f5f1e6' });
  r.fig.position.y = y; Bi.steht(r, r.fig.rotation.y);
  schuh(ding);
  S.unfallLeute = { filmt: a, haelt: b, schaut: c, ruiz: r };   // they move on in the calm (erste_ruhe.js)

  B.fahrer(S); B.kollege(S); B.ziel(S, BEHANDLUNG);
  klangDerStelle(S, ding);
}

// behind the car: the delivery van that ran into it, hazards on, part of its load thrown towards the driver door
let _lack = null;
function lieferwagen(ding, kamera) {
  const halter = new THREE.Group(), d = ding(halter, [0, 0]); halter.position.set(0, 0, 0); d.eigen = false;
  const [x, z] = ORTE.lieferwagen, auto = { typ: 'lieferwagen', x, z, a: -Math.PI / 2 + 0.2, farbe: new THREE.Color('#d9d2c0'), m: new THREE.Matrix4(), weg: 0, lenk: 0.3, bremse: 1, licht: 0, blinker: 0, blaulicht: 0 };
  neige(auto.x, auto.z, auto.a, 1.4, auto.m);
  let park = null;
  if (typeof document !== 'undefined') ladeFahrzeuge().then((n) => { park = new Wagenpark(halter, n, { plaetze: 1, stoff: _lack ||= fahrzeugStoff({ schmutz: 0.5 }) }); });
  d.lauf = (q, dt) => { auto.blinker = (auto.blinker + dt * 2) % 1; const c = kamera(); if (park && c) park.zeichne([auto], c.position); };
  for (const [i, [px, pz, dreh, kipp]] of [[3.3, 6.3, 0.5, 0], [4.2, 5.6, 1.9, 0], [3.9, 7.3, 0.2, 1.57]].entries()) {
    const k = kiste(0.6, 0.48, 0.52, stoff(['#a8743f', '#8a5a34', '#b88a54'][i], 0.85)), o = new THREE.Group(); k.position.y = kipp ? 0.3 : 0.24; k.rotation.z = kipp; o.add(k); ding(o, [px, pz], dreh);
  }
}

function schuh(ding) {
  const o = new THREE.Group(), leder = stoff('#5a3524', 0.55), sohle = stoff('#e8dcc0', 0.8);
  const teil = (b, h, t, x, yy, s) => { const m = kiste(b, h, t, s); m.position.set(x, yy, 0); o.add(m); };
  teil(0.3, 0.035, 0.12, 0, 0.018, sohle); teil(0.2, 0.06, 0.11, 0.045, 0.065, leder); teil(0.11, 0.12, 0.11, -0.09, 0.095, leder);
  ding(o, ORTE.schuh, 2.3);
}

// fire, and behind the glass a man who breathes: the quieter the one, the clearer the other
function klangDerStelle(S, ding) {
  const d = ding(new THREE.Group(), ORTE.wagen); let knack = 0, atem = 1, gerufen = false;
  d.lauf = (q, dt) => {
    const k = S.d.spieler.k, K = S.d.klang, brand = S.bild.wagen?.feuer?.s ?? 0, spur = (S.rettung?.spur || []).filter(Boolean).length;
    const stark = klemm(brand + spur * 0.2), nah = klemm(1 - abstand(k, ORTE.wagen) / 30);
    K._dauer?.('unfallFeuer', 380, 0.5, 0.3 * stark * nah, stark * nah > 0.01, 'lowpass', 0.2);
    if (stark * nah > 0.05 && (knack -= dt) <= 0) { knack = 0.04 + Math.random() * 0.2; if (K.ctx) K._stoss(0.02, 2200 + Math.random() * 2200, 0.16 * stark * nah, 'bandpass', 3); }
    const sitzt = S.rettung?.fahrer && !S.rettung.getragen, tuer = abstand(k, ORTE.wagen);
    if (sitzt && !gerufen && tuer < HOERT && S.d.lauf.art === 'kampagne') { gerufen = true; S._funk(...HALLO[0]); S._funk(...HALLO[1]); S.bild.wagen.abdruck?.(); }
    if (sitzt && tuer < 9 && (atem -= dt) <= 0) { atem = 2.6 + Math.random() * 0.8; if (K.ctx) K._stoss(0.9, 850, (0.04 + 0.08 * (1 - stark)) * klemm(1.4 - tuer / 9), 'bandpass', 1.4, { an: 0.35 }); }
  };
  d.ende = () => S.d.klang._dauer?.('unfallFeuer', 380, 0.5, 0, false, 'lowpass', 0.2);
}
