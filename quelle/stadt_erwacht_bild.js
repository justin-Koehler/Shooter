// The picture of stadt_erwacht.js: people and things in the group 'dauer9' of Station 9, rebuilt by its _stadt().
// S is the running Station9. Figures are bystanders (leute.glb) and are only shown and moved near by.
import * as THREE from 'three';
import { ORT } from './station9.js';
import { erwacht, wacheSatz } from './stadt_erwacht.js';
import * as B9 from './station9bild.js';
import { kiste, stoff, maltafel } from './offenbild.js';

const WEIT = { kartoffel: 30, niedrig: 40, mittel: 55, hoch: 75 }, GRUPPE = 'dauer9';

// a sheet on the wall: a child's drawing of a hero (art 0..2) or a letter
function brief(i) {
  const t = maltafel(96, 76, (c, w, h) => {
    c.fillStyle = ['#f5efdf', '#fff3c4', '#e4f1fb'][i % 3]; c.fillRect(0, 0, w, h);
    if (i % 2) { c.fillStyle = '#c4322c'; c.font = '900 22px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText(i % 4 === 1 ? 'DANKE!' : 'STATION 9', w / 2, 24); c.fillStyle = '#6a6478'; for (let k = 0; k < 5; k++) c.fillRect(10, 34 + k * 8, w - 20 - (k % 3) * 14, 2); return; }
    const held = ['#f06b38', '#42dccb', '#e048ac'][(i / 2 | 0) % 3];
    c.strokeStyle = held; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(48, 34); c.lineTo(48, 54); c.moveTo(48, 54); c.lineTo(38, 68); c.moveTo(48, 54); c.lineTo(58, 68); c.moveTo(30, 36); c.lineTo(48, 42); c.lineTo(66, 32); c.stroke();
    c.fillStyle = '#e8b890'; c.beginPath(); c.arc(48, 24, 10, 0, 7); c.fill(); c.fillStyle = '#e0a92e'; c.fillRect(37, 9, 22, 8);
    c.fillStyle = '#ffc63e'; c.beginPath(); c.arc(80, 14, 8, 0, 7); c.fill(); c.fillStyle = '#6fae4a'; c.fillRect(0, 70, w, 6);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.27), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
}
const obstkiste = (farbe) => {
  const g = new THREE.Group(), k = kiste(0.6, 0.22, 0.42, stoff('#b98a5a', 1)); k.position.y = 0.11; g.add(k);
  for (let i = 0; i < 12; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), stoff(farbe, 0.5)); q.position.set(-0.21 + (i % 4) * 0.14, 0.25, -0.12 + (i / 4 | 0) * 0.12); g.add(q); }
  return g;
};

// sitting: the duck of leute.js, but with the arms down instead of over the head
function sitz(f) {
  f.userData.hocke?.(true); const T = f.children[0]?.teil;
  if (T?.hockarme) { T.hockarme.visible = false; for (const a of [T.arm_l, T.arm_r]) { a.visible = true; a.rotation.x = 0.7; } }
}

export function erwache(S) {
  const B = S.bild, s = S.w.s, E = erwacht(s), d = S.d; S.stimmen = [];
  const sicht = () => WEIT[d.spiel.stufe] || WEIT.mittel;
  // somebody who is there while near: tu(figure, time) moves them; sitzt = crouched
  const wer = (x, z, i, farbe, { gier = 0, sitzt = false, kind = false, y = 0, tu = null, sagt = null, name = null } = {}) => {
    const q = B.mensch(x, z, i, { gier, gruppe: GRUPPE, farbe, kind }); q.fig.position.y += y; if (sitzt) sitz(q.fig);
    const y0 = q.fig.position.y; let t = i;
    q.lauf = (_, dt) => { const k = d.spieler.k, f = q.fig; f.visible = Math.hypot(k.x - f.position.x, k.z - f.position.z) < sicht(); if (!f.visible) return; t += dt; f.rotation.z = Math.sin(t * 1.1) * 0.012; tu?.(f, t, y0, k); };
    if (sagt) S.stimmen.push({ x, z, name, saetze: sagt, n: 0 });
    return q;
  };
  const ding = (o, x, z, hoch = 0, gier = 0) => S._ding(o, x, S.boden(x, z) + hoch, z, gier, GRUPPE);
  const zu = (x, z) => (f, t, y0, k) => { if (Math.hypot(k.x - x, k.z - z) < 6) f.rotation.y = Math.atan2(k.x - f.position.x, k.z - f.position.z); };

  // the station wall beside the door, where the street sees it
  for (let i = 0; i < E.briefe; i++) S._ding(brief(i), 43.75 + (i % 3) * 0.4, 1.22 + (i / 3 | 0) * 0.31, 43.8, Math.PI, GRUPPE).o.rotation.z = (i % 2 ? 1 : -1) * 0.07;
  if (E.wehrAmWrack) { const f = S._figur('wehr2', -79.5, 43.5, { gruppe: GRUPPE, gier: -2.2 }); B.steht(f, -2.2); S.stimmen.push({ x: -79.5, z: 43.5, name: 'Feuerwehrfrau', saetze: ['Abschleppdienst kommt. Irgendwann.'], n: 0 }); }
  if (E.nora) wer(-95.6, 14.5, 1, 0x9a4a6a, { gier: 2.2, tu: zu(-95.6, 14.5), name: 'Nora', sagt: s.mara ? ['Gegendarstellung! Ich habe sie laut vorgelesen.'] : E.zweifel ? ['Lies weniger, sag ich denen. Er hat den Jungen da rausgeholt.'] : ['Du! Die Fahrertür. Das vergesse ich nicht.', 'Levin fragt nach dir.'] });
  if (E.oskar) wer(-97, 11.8, 5, 0x6a5a3a, { gier: 1.2, tu: zu(-97, 11.8), name: 'Oskar', sagt: ['Bei mir klaut keiner zweimal. Die Hintertür bleibt zu.', 'Kamera? Die ist seit 2019 kaputt.'] });
  if (E.stufe) wer(-112.65, -64.32, 3, 0x6a5a8a, { sitzt: true, gier: -2.08, y: 0.36, name: 'Nachbarin', sagt: ['Zum ersten Mal wieder draußen. Ist ganz schön hier.'] });
  if (E.haendler) {
    ding(B9.tisch(1.4, 0.6, '#2f6a58'), -96.2, -19, 0, Math.PI / 2);
    ['#e8862a', '#c4322c', '#8fae3a'].forEach((c, i) => ding(obstkiste(c), -96.2, -19.45 + i * 0.46, 0.8, Math.PI / 2));
    wer(-97.1, -19, 0, 0x3f7d7a, { gier: Math.PI / 2, name: 'Händler', sagt: ['Erster Tag offen. Nimm einen Apfel, Held.'] });
  }
  if (E.cafe) {
    wer(59.6, 23.75, 2, 0x8a5a3a, { sitzt: true, gier: Math.PI, name: 'Stammgast', sagt: ['Der Kaffee ist wieder heiß. Setz dich.'] });
    const glimm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 0.9) });
    for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), glimm); S._ding(q, 57.6 + i * 0.5, S.boden(59.6, 23) + 2.75 - Math.sin(i / 8 * Math.PI) * 0.25, 22.3, 0, GRUPPE); }
  }
  if (E.jugend) {
    const ball = B9.ball(); let bt = 0; ding(ball, -34.5, -63, 0.6).lauf = (_, dt) => { bt += dt; const u = (bt % 2.4) / 1.2, r = u < 1 ? u : 2 - u; ball.position.set(-36 + 3 * r, S.boden(-34.5, -63) + 1.1 + Math.sin(r * Math.PI) * 1.5, -63); };
    for (const [x, g, i, c] of [[-36.4, Math.PI / 2, 4, 0xb0653f], [-32.6, -Math.PI / 2, 1, 0x4a6a8a]]) wer(x, -63, i, c, { kind: true, gier: g, name: 'Kind', sagt: ['Wir dürfen wieder raus!'], tu: (f, t, y0) => { f.position.y = y0 + Math.max(0, Math.sin(t * 2.6 + i)) * 0.12; } });
  }
  if (E.zweifel) {
    wer(-95.9, 6, 0, 0x4a4a5a, { gier: -1.6, tu: zu(-95.9, 6), name: 'Nachbar', sagt: ['Der war das doch. Hab ich gelesen.', 'Ich sag ja nur, was in der Zeitung steht.'] });
    wer(-95.8, 7.4, 3, 0x5a7a4a, { gier: -2.6, tu: zu(-95.8, 7.4), name: 'Nachbarin', sagt: ['Kopf hoch, Funke. Wir kennen dich.'] });
  }
  if (E.gegendarstellung) {
    const [x, z] = ORT.redaktion;
    for (let i = 0; i < 6; i++) { const q = B9.zeitung(), blatt = q.material.map.image, c = blatt.getContext('2d'), w = blatt.width, h = blatt.height; c.fillStyle = '#ebe3cf'; c.fillRect(0, h * 0.15, w, h * 0.23); c.fillStyle = '#1f6a44'; c.textAlign = 'center'; c.font = `900 ${w * 0.19}px "Barlow Condensed", sans-serif`; c.fillText('HELD.', w / 2, h * 0.25, w - 4); c.font = `900 ${w * 0.11}px "Barlow Condensed", sans-serif`; c.fillText('GEGENDARSTELLUNG', w / 2, h * 0.35, w - 4); q.material.map.needsUpdate = true; const a = x - 1.6 + i * 0.66, b = z + 0.9 + (i % 2) * 0.35; ding(q, a, b, 0.02 + i * 0.004); q.rotation.set(-Math.PI / 2, 0, i * 0.9 - 2.2); }
  }
  if (E.park) {
    wer(73.6, -44.3, 4, 0x8a7a3a, { sitzt: true, gier: 1.2, name: 'Frau im Park', sagt: ['So still war es lange nicht. Schön still.'] });
    wer(74.6, -43.7, 1, 0x3f6f86, { sitzt: true, gier: -1.9 });
  }
  if (E.karussell) s.gesagt.karussell = 1;   // offenleben.js turns it
}

// what the people above say, and the station after mission 5 → { text, tu } for [F], or null
export function erwachtReden(S, ort) {
  const s = S.w.s, nah = (x, z, r) => Math.hypot(ort[0] - x, ort[1] - z) < r, sag = (wer, satz) => S.d.anzeige.rede(wer, satz, 3.6);
  if (s.fertig.s9_5) {
    if (S.ruiz && S.ruizOrt && nah(...S.ruizOrt, 2.6)) return { text: 'Mit Ruiz reden', tu: () => sag('Ruiz', wacheSatz(s, 'ruiz')) };
    if (nah(53, 62.5, 2.4) || nah(32.4, 65.4, 2.4)) return { text: 'Ansprechen', tu: () => sag('Feuerwehrfrau', wacheSatz(s, 'wehr')) };
  }
  const q = (S.stimmen || []).find((p) => nah(p.x, p.z, 2.2));
  return q ? { text: `Mit ${q.name} reden`.replace('Mit Frau im Park reden', 'Ansprechen'), tu: () => sag(q.name, q.saetze[q.n++ % q.saetze.length]) } : null;
}
