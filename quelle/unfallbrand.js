// First Response, before the door (vorgaben/erste-20-minuten.md, section 06, steps 1 to 3): a hose on the hydrant for
// the engine, sand for the burning fuel (water only spreads it), and the spilled load away from the driver door.
// Two 'szene' steps (rettung.js): 'loeschen' and 'bringen' (carry things from a place to a place), both usable again.
import * as THREE from 'three';
import { kiste, stoff } from './offenbild.js';
import { klemm } from './mathe.js';

export const HYDRANT = [7.6, 15.5], SANDKISTE = [7.9, 4];
const SPRUEH = { weit: 7, kegel: 0.93, loescht: 7, erholt: 14 };   // metres, cos of the cone, seconds of water / to flare up again

// 1 = burning, 0 = out. Water that hits takes it down; without water it slowly catches again, never above 1.
export const loeschen = (glut, trifft, dt) => (glut <= 0 ? 0 : klemm(glut + (trifft ? -dt / SPRUEH.loescht : dt / SPRUEH.erholt)));
// does a jet from `von` in the direction `gier` reach `ziel`? ([x, z]; gier as the player's)
export function trifft(von, gier, ziel) {
  const dx = ziel[0] - von[0], dz = ziel[1] - von[1], l = Math.hypot(dx, dz);
  return l < SPRUEH.weit && (l < 0.6 || (dx * -Math.sin(gier) + dz * -Math.cos(gier)) / l > SPRUEH.kegel);
}

export const BRAND_ZEILEN = {
  schlauch: ['kollege', 'Hydrant on the right, Keller. Get a line on that engine!'],
  sprit: ['kollege', 'Not on the fuel! Water just carries it. Sand, from the road crew box.'],
  aus: ['kollege', "Engine's out. Now that fuel, before it reaches the car."],
  kisten: ['kollege', 'His load is jammed against the door. Clear it off.'],
};

// what can be carried: where it lies, where it goes, what the prompt says
export const BRINGEN = {
  sand: { nimm: 'Take a sack of sand', lege: 'Throw the sand on the fuel', von: [SANDKISTE, SANDKISTE, SANDKISTE], nach: [[1, 13], [2.7, 13.9], [4.5, 13.3]] },
  kisten: { nimm: 'Grab the crate', lege: 'Put it down', von: [[4.3, 9], [4.9, 10], [4.4, 11]], nach: [[8.3, 8.4], [8.4, 9.6], [8.3, 10.8]] },
};

const abstand = (k, o) => Math.hypot(k.x - o[0], k.z - o[1]);
const marke = (S, o) => S.d.lauf.kampagne.w.marke(o);
const ziel = (S, text) => S.d.lauf.kampagne.w.ziel?.(text);
const sag = (S, key) => S._funk(...BRAND_ZEILEN[key]);
const boden = (S) => S.bild.wagen.o.position.y;   // the street: bild.boden() would put things on the roof of the car's box
const motor = (S) => S.bild.wagen.ansatz.motorraum.getWorldPosition(new THREE.Vector3());
const ding = (S, o, ort, gruppe = 'mission', hoch = 0) => { o.position.set(ort[0], boden(S) + hoch, ort[1]); const d = S.bild._dazu(o, null, gruppe); d.eigen = true; return d; };

// ---------- things ----------
function hydrant() {
  const o = new THREE.Group(), rot = stoff('#c9382a', 0.4, 0.3), hell = stoff('#f4e4c4', 0.5);
  const zyl = (r, h, y, s = rot) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), s); m.position.y = y; m.castShadow = true; o.add(m); return m; };
  zyl(0.2, 0.08, 0.04); zyl(0.13, 0.55, 0.35); zyl(0.17, 0.07, 0.65, hell); zyl(0.05, 0.1, 0.74, hell); zyl(0.08, 0.34, 0.45, hell).rotation.z = Math.PI / 2;
  return o;
}
function sandkiste() {
  const o = new THREE.Group(), gelb = stoff('#d6a23c', 0.7), dunkel = stoff('#4a3a34', 0.8);
  const k = kiste(1.2, 0.7, 0.7, gelb), d = kiste(1.24, 0.08, 0.74, dunkel); k.position.y = 0.35; d.position.y = 0.74; o.add(k, d);
  for (let i = 0; i < 4; i++) { const s = sack(); s.position.set(-0.36 + i * 0.24, 0.86, (i % 2) * 0.1 - 0.05); s.rotation.y = i; o.add(s); }
  return o;
}
function sack() { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), stoff('#b99a6b', 0.95)); m.scale.set(1, 0.65, 1.3); m.castShadow = true; o.add(m); return o; }
function ladung(i) {
  const o = new THREE.Group(), holz = stoff(['#a8743f', '#8a5a34', '#b88a54'][i % 3], 0.85), band = stoff('#3a2418', 0.8);
  const k = kiste(0.62, 0.5, 0.55, holz); k.position.y = 0.25; const b = kiste(0.64, 0.08, 0.57, band); b.position.y = 0.34; o.add(k, b); o.rotation.y = i * 1.3; return o;
}
function sandfleck() { const m = new THREE.Mesh(new THREE.CircleGeometry(0.7, 14), stoff('#c2a374', 1)); m.rotation.x = -Math.PI / 2; const o = new THREE.Group(); o.add(m); return o; }

// the sack bursts a little on the ground: a ring of sand dust
function staub(S, [x, z]) {
  const o = new THREE.Group(), n = 16, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: '#d9c298', transparent: true, depthWrite: false }), n); m.frustumCulled = false; o.add(m);
  const mat = new THREE.Matrix4(); let t = 0;
  const d = ding(S, o, [x, z]); d.lauf = (q, dt) => {
    t += dt; if (t > 0.7) return S.bild.weg(q);
    const r = 0.2 + t * 1.5, g = 0.6 + t * 2.5; m.material.opacity = 0.75 * (1 - t / 0.7);
    for (let i = 0; i < n; i++) { const a = i * 2.4, w = r * (0.6 + (i % 3) * 0.25); m.setMatrixAt(i, mat.makeScale(g, g, g).setPosition(Math.cos(a) * w, 0.1 + (i % 4) * 0.09 * t * 3, Math.sin(a) * w)); }
    m.instanceMatrix.needsUpdate = true;
  };
  d.lauf(d, 0);
}

// the hose: short pieces along a curve that sags to the street between hydrant and hands
function schlauch(S) {
  const n = 22, m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), stoff('#d9c9a0', 0.8), n); m.castShadow = true; m.frustumCulled = false;
  const o = new THREE.Group(); o.add(m); const d = S.bild._dazu(o, null, 'mission'); d.eigen = true;
  const a = new THREE.Vector3(HYDRANT[0] - 0.2, boden(S) + 0.45, HYDRANT[1]), mitte = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3(), dir = new THREE.Vector3(), dreh = new THREE.Quaternion(), mat = new THREE.Matrix4(), s = new THREE.Vector3(), OBEN = new THREE.Vector3(0, 1, 0);
  d.lege = (ende) => {
    b.copy(ende); mitte.copy(a).add(b).multiplyScalar(0.5); mitte.y = boden(S) - 0.55;
    const an = (t, v) => { const u = 1 - t; v.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(mitte, 2 * u * t).addScaledVector(b, t * t); v.y = Math.max(v.y, boden(S) + 0.05); return v; };
    for (let i = 0; i < n; i++) {
      an(i / n, p); an((i + 1) / n, q); dir.subVectors(q, p); const l = dir.length() || 1e-4; dreh.setFromUnitVectors(OBEN, dir.divideScalar(l));
      m.setMatrixAt(i, mat.compose(p.add(q).multiplyScalar(0.5), dreh, s.set(1, l + 0.03, 1)));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return d;
}
// the jet: drops that run along an arc from the nozzle
function strahl(S) {
  const n = 220, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.028, 0), new THREE.MeshBasicMaterial({ color: '#cfeeff', transparent: true, opacity: 0.6, depthWrite: false }), n); m.frustumCulled = false;
  const o = new THREE.Group(); o.add(m); o.visible = false; const d = S.bild._dazu(o, null, 'mission'); d.eigen = true;
  const p = new THREE.Vector3(), mat = new THREE.Matrix4(); let t = 0;
  d.spritze = (von, nach, dt, prall) => {
    t += dt; o.visible = true;
    for (let i = 0; i < n; i++) {
      const u = (i / n + t * 2.4) % 1, streu = u * 0.2;
      if (prall && i % 4 === 0) {   // every fourth drop is spray thrown back off the metal
        const v = (i / n * 7 + t * 3.1) % 1, w = i * 2.4, weit = v * (0.25 + (i % 9) * 0.07);
        p.copy(nach); p.x += Math.cos(w) * weit; p.z += Math.sin(w) * weit; p.y += v * (1.1 - v * 1.5) * 0.7;
        m.setMatrixAt(i, mat.makeScale(1.4 - v, 1.4 - v, 1.4 - v).setPosition(p)); continue;
      }
      p.lerpVectors(von, nach, u); p.y += Math.sin(u * Math.PI) * 0.55; p.x += Math.sin(i * 12.9) * streu; p.y += Math.sin(i * 7.1) * streu * 0.6; p.z += Math.cos(i * 4.7) * streu;
      m.setMatrixAt(i, mat.makeScale(1 + u * 1.6, 1 + u * 1.6, 1 + u * 1.6).setPosition(p));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return d;
}

// the burning fuel behind the car: three flames on one trail, in every step from here until the sand is on them
function spur(S) {
  const R = S.rettung ||= {}; if (R.spur?.every((d) => d === null || S.bild.dinge.includes(d))) return R.spur;
  return (R.spur = BRINGEN.sand.nach.map(([x, z]) => S.bild.feuer(x, z, 0.55, 'mission')));
}
const vorn = (k, gier, weit, seite, hoch) => new THREE.Vector3(k.x - Math.sin(gier) * weit + Math.cos(gier) * seite, k.y + hoch, k.z - Math.cos(gier) * weit - Math.sin(gier) * seite);

// ---------- the two steps ----------
export const BRANDSZENEN = {
  loeschen: {
    an(S, s) {
      const R = S.rettung ||= {}; s.glut = 1; s.hat = false; s.spritzt = 0;
      if (!R.hydrant || !S.bild.dinge.includes(R.hydrant)) R.hydrant = ding(S, hydrant(), HYDRANT);
      R.spur = null; s.voll = S.bild.wagen.feuer?.ziel || 0.75; spur(S);
      marke(S, HYDRANT); sag(S, 'schlauch');
    },
    vor(S, s, druck, haelt) {
      const k = S.d.spieler.k;
      if (!s.hat) {
        if (abstand(k, HYDRANT) > 2.4) return false;
        S.karte.griff('Take the hose');
        if (druck) { s.hat = true; s.schlauch = schlauch(S); s.strahl = strahl(S); S.d.klang.blech(0.2, false); const p = motor(S); marke(S, [p.x, p.z]); ziel(S, 'Hold F and aim the water at the engine'); S.karte.griff(null); }
        return true;
      }
      const p = motor(S), spritzt = haelt || !!S.d.eingabe.feuer;   // F or the fire button
      if (spritzt) s.spritzt = 0.15;
      if (!spritzt && abstand(k, [p.x, p.z]) > SPRUEH.weit) return false;
      S.karte.griff('Spray (hold)', 1 - s.glut);
      return true;
    },
    schritt(S, s, dt) {
      if (!s.hat) return false;
      const k = S.d.spieler.k, gier = S.d.spieler.gier, p = motor(S), nass = s.spritzt > 0; s.spritzt -= dt;
      const auf = nass && trifft([k.x, k.z], gier, [p.x, p.z]);
      s.glut = loeschen(s.glut, auf, dt);
      S.bild.wagen.feuer?.setStaerke(s.voll * s.glut);
      S.bild.wagen.loesche?.(1 - s.glut);
      if (auf) S.bild.wagen.feuer?.dampfen(1.25 - s.glut);   // a little at first, clouds of it from half way
      s.schlauch.lege(vorn(k, gier, 0.35, 0.28, 1));
      if (nass) {
        s.strahl.spritze(vorn(k, gier, 0.6, 0.22, 1.2), auf ? p : vorn(k, gier, 5.5, 0, 0.1), dt, auf);
        if (Math.random() < dt * (auf ? 9 : 2)) S.d.klang.zischen(1);
        if (!s.gewarnt && spur(S).some((d, i) => d && trifft([k.x, k.z], gier, BRINGEN.sand.nach[i]))) { s.gewarnt = true; sag(S, 'sprit'); }
      } else s.strahl.o.visible = false;
      if (s.glut > 0) return false;
      S.bild.wagen.zustand(5); S.bild.wagen.feuer?.glimmen(14); S.bild.weg(s.strahl); S.bild.weg(s.schlauch); S.karte.griff(null); sag(S, 'aus');
      return true;
    },
  },
  bringen: {
    an(S, s) {
      const B = BRINGEN[s.d.was]; s.traegt = null; s.dinge = [];
      if (s.d.was === 'sand') { spur(S); ding(S, sandkiste(), SANDKISTE); } else s.dinge = B.von.map((o, i) => ding(S, ladung(i), o));
      s.liegt = B.nach.map(() => false); marke(S, B.von[0]);
    },
    vor(S, s, druck) {
      const B = BRINGEN[s.d.was], k = S.d.spieler.k;
      if (s.traegt === null) {
        const i = B.von.findIndex((o, j) => !s.liegt[j] && abstand(k, o) < 2); if (i < 0) return false;
        S.karte.griff(B.nimm);
        if (druck) {
          s.traegt = i; s.seit = 0; s.ding = s.d.was === 'sand' ? ding(S, sack(), B.von[i]) : s.dinge[i];
          const frei = B.nach.map((o, j) => j).filter((j) => !s.liegt[j]); marke(S, B.nach[s.d.was === 'sand' ? frei[0] : i]);
          S.d.klang.blech(0.15, false); S.karte.griff(null);
        }
        return true;
      }
      // sand goes on whichever flame one stands at; a crate has its own place on the pavement
      const j = s.d.was === 'sand' ? B.nach.findIndex((o, n) => !s.liegt[n] && abstand(k, o) < 2.4) : abstand(k, B.nach[s.traegt]) < 2.4 ? s.traegt : -1;
      if (j < 0) return false;
      S.karte.griff(B.lege);
      if (druck) {
        s.liegt[j] = true; s.traegt = null; S.karte.griff(null);
        if (s.d.was === 'sand') { staub(S, B.nach[j]); S.bild.weg(s.ding); const brand = spur(S); S.bild.weg(brand[j]); brand[j] = null; ding(S, sandfleck(), B.nach[j], 'mission', 0.02); S.d.klang.zischen(1); }
        else { s.ding.o.position.set(B.nach[j][0], boden(S), B.nach[j][1]); S.d.klang.blech(0.25, false); }
        const offen = s.liegt.indexOf(false); if (offen >= 0) marke(S, B.von[offen]);
      }
      return true;
    },
    schritt(S, s, dt) {
      const k = S.d.spieler.k;
      S.tempoF = s.traegt === null ? 1 : 0.7;
      if (s.traegt !== null) {
        if (S.d.spieler.slide) S.d.spieler.slideEnde();
        s.seit += dt; const hoch = klemm(s.seit / 0.45);   // from the ground up against the body
        const p = vorn(k, S.d.spieler.gier, 0.75, 0, 0.2 + (s.d.was === 'sand' ? 0.65 : 0.4) * hoch * (2 - hoch)); s.ding.o.position.copy(p); s.ding.o.rotation.y = S.d.spieler.gier;
        if (s.d.was === 'sand') { const q = Math.sin(s.seit * 7) * 0.08; s.ding.o.scale.set(1 + q, 1 - q * 1.5, 1 + q * 0.5); }   // the filling shifts
      }
      return s.liegt.every(Boolean);
    },
  },
};
