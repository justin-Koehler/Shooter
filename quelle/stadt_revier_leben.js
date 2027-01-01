// Who is in the 9th Precinct and what they do (routines: GAENGE in stadt_revier.js): they walk their rounds, type, point at
// the map, citizens come and go; after the fracture the robots keep watch and form up when somebody is wanted.
import * as THREE from 'three';
import { polizistNetz, figurNetz } from './leute.js';
import { aegisFigur } from './aegisfigur.js';
import { beimBlick, jedesBild } from './sicht.js';
import { LAGE } from './stadt_revier_lage.js';
import { GAENGE, REVIER } from './stadt_revier.js';

const WEIT = 60, TEMPO = { officer: 1.1, citizen: 1, trooper: 1.25, warden: 1.1 };
const dreh = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

// the walk along a routine: state = { x, z, i, warte, weg (on the alarm path), a (looks), tat, geht }
export function schritt(R, z, dt, stufe, held) {
  const marsch = R.alarm && stufe >= R.alarm.ab, P = marsch || z.weg > 0 ? R.alarm.halte : R.halte;
  let ziel;
  if (P !== R.halte) {                                 // one way out, and the same way back
    const i = marsch ? Math.min(P.length - 1, z.weg + 1) : Math.max(0, z.weg - 1);
    ziel = P[i];
    if (Math.hypot(ziel[0] - z.x, ziel[1] - z.z) < 0.1) z.weg = i;
  } else ziel = P[z.i];
  const dx = ziel[0] - z.x, dz = ziel[1] - z.z, l = Math.hypot(dx, dz);
  z.geht = false;
  if (l >= 0.1) {
    z.tat = null; z.a = dreh(z.a, Math.atan2(dx, dz), Math.min(1, dt * 8));
    // somebody in the way: they wait
    if (held && Math.abs(held.y - R.y) < 1.5 && Math.hypot(held.x - z.x - dx / l * 0.7, held.z - z.z - dz / l * 0.7) < 0.8) return z;
    const s = Math.min(l, TEMPO[R.art] * (stufe && R.s ? 1.5 : 1) * dt);
    z.x += dx / l * s; z.z += dz / l * s; z.geht = true; z.gang += s; z.warte = ziel[2] ?? 0;
    return z;
  }
  if (ziel[3] !== undefined) z.a = dreh(z.a, ziel[3], Math.min(1, dt * 5));
  z.tat = ziel[4] ?? null;
  if (P === R.halte && (z.warte -= dt) <= 0) { z.i = (z.i + 1) % P.length; if (P.length === 1) z.warte = ziel[2]; }
  return z;
}
export const anfang = (R) => { const [x, z, warte, a] = R.halte[0]; return { x, z, i: 0, warte: warte * Math.random(), weg: 0, a: a ?? 0, tat: R.halte[0][4] ?? null, geht: false, gang: 0 }; };

// officers and citizens: legs while walking, arms by what they do
function mensch(R, f, z, zeit) {
  const sw = z.geht ? Math.sin(z.gang * 4.2) * 0.42 : 0, u = f.userData;
  if (R.art === 'citizen') u.gehe?.(sw); else u.renne?.(sw);
  const arm = (n) => (f.teil ? f.teil[n] : f.getObjectByName(n));
  const l = arm('arm_l'), r = arm('arm_r');
  if (!l || !r || z.geht) return;
  const vor = R.art === 'citizen' ? -1 : 1;            // officers look along −z in their own frame, citizens along +z
  if (z.tat === 'tippt') { l.rotation.x = vor * (0.85 + Math.sin(zeit * 11) * 0.07); r.rotation.x = vor * (0.85 + Math.sin(zeit * 13 + 2) * 0.07); }
  else if (z.tat === 'zeigt') r.rotation.x = vor * (1.15 + Math.sin(zeit * 1.7) * 0.22);
}
// robots: the poses of the fighting ones, calm; weapons up at the door from Identified on
function roboter(R, f, z, dt, stufe, nr) {
  const g = f.userData.g || (f.userData.g = { nr, a: { h: 1.9, r: 0.4 }, k: f.position, leben: 1, max: 1, at: 0, starr: 0, staunt: 0, furcht: 0 });
  g.gang = z.gang; g.tempo = z.geht ? TEMPO[R.art] : 0;
  g.az = stufe >= 2 && R.fest ? 'zielen' : '';
  g.zustand = stufe >= 2 ? 'jagt' : '';
  f.userData.pose(g, RUHIG, dt);
}
const RUHIG = { feuer: 0 };

function figur(R, i, leute) {
  if (R.art === 'citizen') return figurNetz(i % 2 ? 0x7a3a4a : 0x4a6a8a, leute, null, i);
  return R.s ? aegisFigur(R.art) : polizistNetz(leute);
}
// → [police group, AEGIS group]; the caller decides which of the two is there
export function leben(welt, leute) {
  const G = [new THREE.Group(), new THREE.Group()];
  const L = GAENGE.map((R, i) => { const f = figur(R, i, leute), z = anfang(R); f.position.set(z.x, R.y, z.z); G[+R.s].add(f); return { R, f, z, i }; });
  for (const g of G) { g.name = 'revier_leute'; welt.add(g); }
  let nah = false, vorher = 0;
  beimBlick((o) => { nah = Math.hypot(o.x - 22, o.z + 62) < WEIT; G.forEach((g, i) => { g.visible = nah && REVIER.aegis === !!i; }); });
  jedesBild(() => {
    const jetzt = performance.now() / 1000, dt = Math.min(0.1, jetzt - vorher); vorher = jetzt;
    if (!nah) return;
    const S = LAGE.spiel, stufe = REVIER.aegis && S ? S.alarm.stufe : 0, held = S?.d.spieler.k;
    for (const { R, f, z, i } of L) {
      if (R.s !== REVIER.aegis) continue;
      schritt(R, z, dt, stufe, held);
      f.visible = z.tat !== 'weg';
      // a soldier looks along +x, the officer along −z, a citizen along +z
      f.position.set(z.x, R.y, z.z); f.rotation.y = R.s ? z.a - Math.PI / 2 : R.art === 'officer' ? z.a + Math.PI : z.a;
      if (R.s) roboter(R, f, z, dt, stufe, i); else mensch(R, f, z, jetzt + i);
    }
  });
  return G;
}
