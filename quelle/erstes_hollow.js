// The first Hollow (vorgaben/erste-20-minuten.md, section 09): a man behind a billboard at the bus stop, a woman who knows him.
// One 'szene' step of Seven Seconds. The man stays a person until he strikes the sign; after that he is the enemy 'erster'
// (hollow.js) in the same coat. The fight teaches one thing at a time, when it is of use. Then his staff badge is lying there.
import * as THREE from 'three';
import { kiste, stoff, maltafel } from './offenbild.js';

export const BEN = [5.6, 24], FRAU = [8, 25.6];
const TAFEL = [6.4, 23];
// all new lines; they have no recorded voice yet
export const ZEILEN = {
  ben: ['frau', 'Ben?'],
  hallo: ['funke', 'Hey. You all right over there?'],
  nochmal: ['frau', 'Ben, it is me. Look at me.'],
  zurueck: ['funke', 'Ma\'am, get back!'],
};
// one prompt for each thing Funke can do, shown when it is of use (never two at once)
export const HINWEISE = [
  { wann: () => true, k: ['LMB'], t: 'Aim and shoot' },
  { wann: (q) => q.getroffen, k: ['W', 'A', 'S', 'D'], t: 'Keep moving' },
  { wann: (q) => q.holtAus, k: ['Shift'], t: 'Slide out of the way' },
  { wann: (q) => q.weit < 2.8, k: ['V'], t: 'Axe' },
  { wann: (q) => q.hitze >= 45, k: ['R'], t: 'Let the heat out' },
];
export const HINWEIS_DAUER = 3.5;
// which prompt comes next: the first unshown one whose moment has come, after the one before has had its time
export function naechsterHinweis(L, q, dt) {
  if ((L.uhr -= dt) > 0) return null;
  const h = HINWEISE.find((x, i) => !L.gezeigt.has(i) && x.wann(q)); if (!h) return null;
  L.gezeigt.add(HINWEISE.indexOf(h)); L.uhr = HINWEIS_DAUER; return h;
}

const teile = (fig) => fig.children[0]?.teil || {};
const abstand = (k, o) => Math.hypot(k.x - o[0], k.z - o[1]);
const sag = (S, [wer, text]) => S._funk(wer, text);

// the man's own movements: the head comes round late and too far, the fingers will not rest
function zucken(fig, t) {
  const T = teile(fig), ruck = Math.floor(t * 1.7) % 3 === 0 ? 1 : 0.25;
  if (T.kopf) T.kopf.rotation.z = 0.42 * ruck * Math.sin(Math.floor(t * 2.3) * 2.1);
  if (T.arm_r) T.arm_r.rotation.x = 0.5 + Math.sin(t * 19) * 0.09 * ruck;
}

// the same figure as an enemy (kampfbild.js: front +x, joints in teil, moves in userData.pose)
export function alsGegner(fig) {
  const o = new THREE.Group(), T = teile(fig); fig.isLOD = false; fig.isGroup = true;   // no far version (fernfigur.js): the battle picture swaps materials and would leave the late mesh without one
  fig.position.set(0, 0, 0); fig.rotation.set(0, Math.PI / 2, 0); o.add(fig); o.teil = T;
  o.userData.eigen = true;
  let t = 0;
  o.userData.pose = (g, b, dt) => {
    t += dt; const duckt = g.az === 'ducken', stuerzt = g.az === 'sprung', geht = Math.min(1, g.tempo / 2);
    zucken(fig, t);
    if (T.rumpf) T.rumpf.rotation.x = duckt ? -0.55 : stuerzt ? -0.35 : -0.12;   // it gathers itself before it goes
    if (T.bein_l) T.bein_l.rotation.x = Math.sin(t * 6) * 0.5 * geht;
    if (T.bein_r) T.bein_r.rotation.x = -Math.sin(t * 6) * 0.5 * geht;
    if (T.arm_l) T.arm_l.rotation.x = duckt ? -0.9 : stuerzt ? 1.7 : 0.2;
    if (stuerzt && T.arm_r) T.arm_r.rotation.x = 1.7;
  };
  return o;
}

function reklame(B) {
  const o = new THREE.Group(), bild = maltafel(256, 384, (c, w, h) => { c.fillStyle = '#eef1f4'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6a23c'; c.beginPath(); c.arc(w / 2, 150, 72, 0, 7); c.fill(); c.fillStyle = '#1d3a66'; c.font = 'italic 900 50px sans-serif'; c.textAlign = 'center'; c.fillText('HELIOS', w / 2, 282); c.font = '700 24px sans-serif'; c.fillText('FREE ENERGY', w / 2, 320); c.fillText('FOR EVERYONE', w / 2, 350); });
  const rahmen = kiste(0.1, 2.1, 1.3, stoff('#4a515c', 0.5, 0.4)); rahmen.position.y = 1.05; o.add(rahmen);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.95), new THREE.MeshStandardMaterial({ map: bild, emissive: 0xffffff, emissiveMap: bild, emissiveIntensity: 0.3 })); m.position.set(0.056 * s, 1.05, 0); m.rotation.y = s * Math.PI / 2; o.add(m); }
  B.ort(o, TAFEL[0], TAFEL[1]); const d = B._dazu(o, null, 'relief'); d.eigen = true; return d;
}

function ausweis(B, x, z) {
  const bild = maltafel(128, 80, (c, w, h) => { c.fillStyle = '#f5e9d3'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d3a66'; c.fillRect(0, 0, w, 16); c.fillStyle = '#c99a7a'; c.fillRect(8, 24, 36, 44); c.font = '900 30px sans-serif'; c.fillText('BEN', 54, 52); c.strokeStyle = '#191724'; c.beginPath(); c.moveTo(90, 0); c.lineTo(74, 40); c.lineTo(96, 80); c.stroke(); });
  const o = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.27), new THREE.MeshStandardMaterial({ map: bild, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: bild, emissiveIntensity: 0.35 })); m.rotation.x = -Math.PI / 2; o.add(m);
  B.ort(o, x, z, 0.7, 0.06); const d = B._dazu(o, null, 'relief'); d.eigen = true; return d;
}

function aufbauen(S) {
  const B = S.bild; for (const d of Object.values(S.ben || {})) B.weg(d);
  const mann = B.mensch(BEN[0], BEN[1], 4, { gruppe: 'relief', gier: -Math.PI / 2, farbe: '#4d5a66' }), frau = B.mensch(FRAU[0], FRAU[1], 1, { gruppe: 'relief', gier: -Math.PI / 2, farbe: '#b88a4a' });
  let t = 0; mann.lauf = (q, dt) => zucken(mann.fig, t += dt);
  S.ben = { mann, frau, tafel: reklame(B) };
}

const SCHRITT = {
  warten(S, s) { if (abstand(S.d.spieler.k, BEN) < 9) { sag(S, ZEILEN.ben); return 'reden'; } },
  reden(S, s, dt) {
    const vorher = s.t; s.t += dt; const bei = (x) => vorher < x && s.t >= x, E = S.ben;
    if (bei(2)) sag(S, ZEILEN.hallo);
    if (bei(4.5)) {   // it strikes the sign: the sign goes over, the woman steps back
      S.d.klang.blech(1, false); S.d.spieler.beben = 0.5; const o = E.tafel.o; let f = 0; E.tafel.lauf = (q, d) => { f = Math.min(1, f + d * 2.4); o.rotation.z = -1.45 * f * f; };
      sag(S, ZEILEN.zurueck); S.bild.geht(E.frau, [9.8, 26.8], 2.6, (d) => { d.fig.userData.gehe(0); S.bild.steht(d); });
    }
    if (s.t < 5.2) return;
    const x = E.mann.fig.position.x, z = E.mann.fig.position.z; S.bild.weg(E.mann); delete E.mann;
    const huelle = S.bild.mensch(x, z, 4, { farbe: '#4d5a66' }); const fig = huelle.fig; S.bild.weg(huelle);
    const k = S.d.spieler.k;
    s.g = S.d.gefecht.setze('erster', x, z, { y: S.bild.boden(x, z), figur: () => alsGegner(fig) });
    s.g.gier = Math.atan2(x - k.x, z - k.z); s.lehre = { gezeigt: new Set(), uhr: 0.4 }; s.t = 0;
    return 'kampf';
  },
  kampf(S, s, dt) {
    const g = s.g, k = S.d.spieler.k;
    if (g.leben <= 0) { S.d.welt.taste(null); s.ort = [g.k.x, g.k.z]; S.ben.karte = ausweis(S.bild, ...s.ort); return 'ausweis'; }
    if ((s.t += dt) > 7) { s.t = 0; sag(S, ZEILEN.nochmal); g.zoegert = 1.4; }
    const h = naechsterHinweis(s.lehre, { getroffen: g.leben < g.max, holtAus: g.az === 'ducken', weit: abstand(k, [g.k.x, g.k.z]), hitze: S.d.spiel.brenner?.hitze || 0 }, dt);
    if (h) S.d.welt.taste([{ k: h.k, t: h.t }]); else if (s.lehre.uhr <= 0) S.d.welt.taste(null);
  },
  ausweis() {},   // waits for [F] (vor)
  lesen(S, s, dt) { if ((s.t += dt) > 4.5) return 'fertig'; },
};

// the part for offenspiel.js (TEILE)
export const HOLLOWTEIL = {
  ereignisse: { ben: aufbauen },
  szeneAn(S, d, s) { if (d.szene !== 'ben') return; if (!S.ben?.mann) aufbauen(S); s.phase = 'warten'; s.t = 0; S.d.lauf.kampagne.w.marke(null); },   // no marker column: it would hide him
  szene(S, d, s, dt) {
    if (d.szene !== 'ben') return undefined;
    const weiter = SCHRITT[s.phase](S, s, dt); if (weiter) s.phase = weiter;
    return s.phase === 'fertig';
  },
  vor(S, dt, druck) {
    const s = S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s;
    if (!s || s.d.szene !== 'ben' || s.phase !== 'ausweis' || abstand(S.d.spieler.k, s.ort) > 2.2) return false;
    S.karte.griff('Pick up the badge');
    if (!druck) return true;
    S.karte.griff(null); S.bild.weg(S.ben.karte); delete S.ben.karte; S.d.klang.marker(true);
    S.d.anzeige.hinweis('A cracked staff badge. The name on it: BEN.', 4);
    const f = S.ben.frau.fig, k = S.d.spieler.k; S.ben.frau.lauf = null; f.userData.gehe(0); f.rotation.y = Math.atan2(k.x - f.position.x, k.z - f.position.z);   // she looks at him; he says nothing
    s.phase = 'lesen'; s.t = 0; return true;
  },
};
