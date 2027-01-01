// Engine 9 as a thing of its own (the model is brooklynloeschzug.js): it stands in its bay in Station 9 and, in First
// Response, drives to the car fire ahead of Jonas, lamps flashing. It stays there until the sky has torn.
import * as THREE from 'three';
import { Form, F, S } from './brooklynform.js';
import { loeschzug } from './brooklynloeschzug.js';
import { schilderNetz } from './brooklynstoff.js';
import { bilderNetz } from './brooklynbilder.js';
import { BORD } from './brooklynplan.js';
import { WACHE_AUTO, DEPOT } from './brooklynwacheplan.js';
import { GANZ, LAENGE, BREIT, lage, fahre } from './engine9weg.js';

// metres she has driven when her nose is at the sill of the north gate
const SCHWELLE = WACHE_AUTO[1] - LAENGE / 2 - DEPOT.z0;
const winkel = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export function baueEngine9(stoff, kaesten) {
  const f = new Form(), schilder = [], bilder = [], o = new THREE.Group(); o.name = 'engine9';
  const raeder = [];
  // Niedrig and Kartoffel keep the wheels in the body: without the nuts nobody sees them turn, and it saves draw calls
  loeschzug(f, schilder, bilder, Form.grob ? null : (x, y, z) => { const g = new Form(); raeder.push([g, x, y, z]); return g; });
  const drehen = raeder.map(([g, x, y, z]) => { const m = new THREE.Mesh(g.geometrie(), stoff); m.position.set(x, y, z); m.rotation.order = 'YXZ'; m.castShadow = m.receiveShadow = true; o.add(m); return m; });
  o.rotation.order = 'YXZ';
  const netz = new THREE.Mesh(f.geometrie(), stoff); netz.castShadow = netz.receiveShadow = true;
  o.add(netz, schilderNetz(schilder), bilderNetz(bilder));
  const lampen = [-0.82, 0.82].map((z) => { const g = new Form(); g.kugel(0, 0, 0, 0.19, 10, F('#ff5a3a'), S.leucht); const m = new THREE.Mesh(g.geometrie(), stoff); m.position.set(2.75, 3.14, z); m.visible = false; o.add(m); return m; });
  // a colleague leans out of each cab window while she is on the road
  const leute = new THREE.Group(), haut = new THREE.MeshStandardMaterial({ color: '#c68a66', roughness: 0.8 }), tuch = new THREE.MeshStandardMaterial({ color: '#233346', roughness: 0.85 }), helm = new THREE.MeshStandardMaterial({ color: '#e0a92e', roughness: 0.4 });
  for (const s of [-1, 1]) {
    const teil = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z * s); leute.add(m); return m; };
    teil(new THREE.SphereGeometry(0.15, 14, 10), haut, 2.72, 2.1, 1.31);
    teil(new THREE.SphereGeometry(0.175, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), helm, 2.72, 2.15, 1.31);
    teil(new THREE.BoxGeometry(0.46, 0.32, 0.18), tuch, 2.68, 1.83, 1.25);
    teil(new THREE.CapsuleGeometry(0.06, 0.34, 3, 8), tuch, 2.9, 1.76, 1.33).rotation.z = Math.PI / 2;
  }
  leute.visible = false; o.add(leute);
  // her flashing lamps on the ground to both sides: two soft patches, no extra lights
  const scheine = [-1, 1].map((z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24), new THREE.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(1.5, 0.06, z * 2.6); m.visible = false; o.add(m); return m; });
  o.userData.wandert = true;   // not in the shadow the city draws once: it moves
  const daheim = kaesten.filter((b) => b.engine9), dort = { art: 'stahl', stahl: true, aus: true };
  let s = 0, t = 0, heulen = 0, raum = null, wippen = -1;
  const stelle = () => {
    const p = lage(s); o.position.set(p.x, BORD, p.z); o.rotation.y = p.a - Math.PI / 2;
    for (const b of daheim) b.aus = s > 0;
    const lenk = Math.max(-0.45, Math.min(0.45, winkel(p.a, lage(s + 2.4).a)));
    for (const r of drehen) { r.rotation.z = -s / r.position.y; r.rotation.y = r.position.x > 0 && s > 0 && s < GANZ ? lenk : 0; }   // the hub is one radius up
    leute.visible = s > 0;
  };
  stelle();
  return {
    o,
    get s() { return s; },
    get unterwegs() { return s > 0 && s < GANZ; },
    // still: a checkpoint is restored, the engine already stands there
    los(still, r) { if (s > 0) return; raum = r; s = still ? GANZ : 0.01; heulen = 0; stelle(); },
    heim() { if (!s) return; s = 0; dort.aus = true; wippen = -1; o.rotation.z = 0; for (const l of [...lampen, ...scheine]) l.visible = false; stelle(); },
    schritt(dt, wer, klang = null) {
      if (!s) return;
      t += dt;
      lampen.forEach((l, i) => { l.visible = scheine[i].visible = Math.floor(t * 4) % 2 === i; });
      if (s < GANZ) {
        // the siren only while it drives; the horn as it leaves the gate
        if ((heulen -= dt) <= 0 && klang?.ctx) { const p = lage(s); klang.feuerwehr(wer ? Math.hypot(p.x - wer.x, p.z - wer.z) : 0, s < 2); heulen = 2.4; }
        const davor = s; s = fahre(s, dt, wer); stelle();
        // she gives on her springs as the nose, then the tail, come over the sill of the gate
        if (davor < SCHWELLE && s >= SCHWELLE) wippen = 0;
      }
      if (wippen >= 0) {
        wippen += dt; const k = Math.exp(-wippen * 4);
        o.position.y = BORD + Math.sin(wippen * 14) * 0.05 * k; o.rotation.z = Math.sin(wippen * 14 + 1) * 0.018 * k;
        if (wippen > 1.4) { wippen = -1; o.position.y = BORD; o.rotation.z = 0; }
      }
      if (s >= GANZ && dort.aus) {
        const p = lage(GANZ), quer = Math.abs(Math.sin(p.a)) > 0.7, hx = (quer ? LAENGE : BREIT) / 2, hz = (quer ? BREIT : LAENGE) / 2;
        Object.assign(dort, { x0: p.x - hx, x1: p.x + hx, z0: p.z - hz, z1: p.z + hz, y0: 0, y1: 2.6 });
        if (!dort.drin) { dort.drin = true; raum?.dazu(dort); }
        dort.aus = false;
      }
    },
    // the soft spot under it, on the levels that draw no shadows for moving things
    schatten(b) { if (!s) return; const p = lage(s); for (const u of [-2.2, 0, 2.2]) b.setze(p.x + Math.sin(p.a) * u, BORD, p.z + Math.cos(p.a) * u, 1.7); },
  };
}
