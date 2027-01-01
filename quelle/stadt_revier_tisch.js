// The map table in the operations room: the city from above, as the house knows it. Police: the people who are missing.
// AEGIS: its squads and drones where they are now, the round of the precinct's patrol, and – when somebody is wanted –
// the level, the place where they were last seen and the circle being searched.
import * as THREE from 'three';
import { beimBlick, jedesBild } from './sicht.js';
import { LAGE } from './stadt_revier_lage.js';
import { STREIFEN } from './streifen.js';
import { ALARM } from './offenplan.js';
import { OG, REVIER } from './stadt_revier.js';

const B = 1024, H = 456, ICH = [22, -59], M = 2;   // M = pixels per metre of the painted city (offenkarte.js)
// where the missing were last seen (a suggestion, not in Justin's text)
const VERMISSTE = [['HANA S.', 46, -8], ['T. BROOKS', -38, 12], ['M. OKAFOR', -60, -40]];

// the piece of the city on the table: the precinct, widened until what matters is on it → [x0, z0, metres wide]
export function ausschnitt(punkte) {
  let x0 = ICH[0] - 90, x1 = ICH[0] + 90, z0 = ICH[1] - 40, z1 = ICH[1] + 40;
  for (const [x, z] of punkte) { x0 = Math.min(x0, x - 20); x1 = Math.max(x1, x + 20); z0 = Math.min(z0, z - 20); z1 = Math.max(z1, z + 20); }
  const breit = Math.max(x1 - x0, (z1 - z0) * B / H);
  return [(x0 + x1) / 2 - breit / 2, (z0 + z1) / 2 - breit * H / B / 2, breit];
}

function male(c, S, zeit) {
  const aegis = REVIER.aegis, A = S?.alarm, letzte = aegis && A?.stufe ? A.suche.letzte : null;
  const [x0, z0, breit] = ausschnitt(letzte ? [[letzte.x, letzte.z]] : []), f = B / breit, X = (v) => (v - x0) * f, Z = (v) => (v - z0) * f;
  c.fillStyle = '#0d2c38'; c.fillRect(0, 0, B, H);
  if (S) { const g = S.karte.boden(), G = S.karte.G; c.drawImage(g, X(G.x0), Z(G.z0), g.width / M * f, g.height / M * f); }
  c.fillStyle = aegis ? (A?.stufe >= 2 ? 'rgba(90, 12, 24, 0.45)' : 'rgba(10, 60, 80, 0.35)') : 'rgba(120, 100, 60, 0.18)'; c.fillRect(0, 0, B, H);
  const punkt = (x, z, r, farbe) => { c.fillStyle = farbe; c.beginPath(); c.arc(X(x), Z(z), r, 0, 7); c.fill(); };
  const text = (t, x, y, gr, farbe) => { c.font = `900 ${gr}px "Barlow Condensed", sans-serif`; c.lineWidth = gr / 4; c.strokeStyle = '#08141c'; c.strokeText(t, x, y); c.fillStyle = farbe; c.fillText(t, x, y); };
  if (aegis) {
    c.strokeStyle = 'rgba(255, 90, 90, 0.75)'; c.lineWidth = 4; c.setLineDash([12, 10]);
    for (const s of STREIFEN) if (s.weg) { c.beginPath(); s.weg.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)))); c.closePath(); c.stroke(); }
    c.setLineDash([]);
    for (const g of S?.d.gefecht.schlacht.gegner || []) if (g.a.aegis && g.leben > 0) punkt(g.k.x, g.k.z, g.a.flug ? 7 : 10, g.a.flug ? '#ffc24a' : '#ff4a4a');
    if (letzte) {
      const puls = 0.5 + 0.5 * Math.sin(zeit * 5);
      c.strokeStyle = '#ffd8d0'; c.lineWidth = 3 + puls * 3; c.beginPath(); c.arc(X(letzte.x), Z(letzte.z), A.suche.radius(ALARM[A.stufe].radius) * f, 0, 7); c.stroke();
      punkt(letzte.x, letzte.z, 9 + puls * 5, '#ffffff'); text('LAST SEEN', X(letzte.x) + 18, Z(letzte.z) - 34, 40, '#ffffff');
    }
  } else for (const [wer, x, z] of VERMISSTE) { punkt(x, z, 11, '#ffc24a'); text(wer, X(x) + 16, Z(z) + 9, 40, '#ffe9bd'); }
  punkt(ICH[0], ICH[1], 13, aegis ? '#ff4a4a' : '#6ab0ff'); text(aegis ? 'AEGIS HOLDING' : '9TH PRECINCT', X(ICH[0]) + 20, Z(ICH[1]) + 10, 40, '#f5e9d3');
  text(aegis ? (ALARM[A?.stufe || 0].name).toUpperCase() : 'MISSING PERSONS', 24, 62, 56, aegis ? (A?.stufe ? '#ff6a5a' : '#8fd8d0') : '#ffe9bd');
}

export function einsatzTisch(welt) {
  if (typeof document === 'undefined') return;
  const c = document.createElement('canvas'); c.width = B; c.height = H;
  const bild = new THREE.CanvasTexture(c); bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 4;
  const tafel = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.65).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: bild, toneMapped: false }));
  tafel.name = 'revier_tisch'; tafel.position.set(15.4, OG + 0.916, -63); welt.add(tafel);
  let nah = false, wann = 0;
  beimBlick((o) => { const weg = Math.hypot(o.x - 15.4, o.z + 63); tafel.visible = weg < 30; nah = weg < 14 && o.y > OG; });
  // painted again only while somebody can read it, four times a second
  jedesBild(() => {
    const jetzt = performance.now() / 1000;
    if (!nah || jetzt - wann < 0.25) { return; } wann = jetzt;
    male(c.getContext('2d'), LAGE.spiel, jetzt); bild.needsUpdate = true;
  });
}
