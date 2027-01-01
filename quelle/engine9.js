// Engine 9 as a thing of its own (the model is brooklynloeschzug.js): it stands in its bay in Station 9 and, in First
// Response, drives to the car fire ahead of Jonas, lamps flashing. It stays there until the sky has torn.
import * as THREE from 'three';
import { Form, F, S } from './brooklynform.js';
import { loeschzug } from './brooklynloeschzug.js';
import { schilderNetz } from './brooklynstoff.js';
import { bilderNetz } from './brooklynbilder.js';
import { BORD } from './brooklynplan.js';
import { GANZ, LAENGE, BREIT, lage, fahre } from './engine9weg.js';

export function baueEngine9(stoff, kaesten) {
  const f = new Form(), schilder = [], bilder = [], o = new THREE.Group(); o.name = 'engine9';
  const raeder = [];
  // Niedrig and Kartoffel keep the wheels in the body: without the nuts nobody sees them turn, and it saves draw calls
  loeschzug(f, schilder, bilder, Form.grob ? null : (x, y, z) => { const g = new Form(); raeder.push([g, x, y, z]); return g; });
  const drehen = raeder.map(([g, x, y, z]) => { const m = new THREE.Mesh(g.geometrie(), stoff); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; o.add(m); return m; });
  const netz = new THREE.Mesh(f.geometrie(), stoff); netz.castShadow = netz.receiveShadow = true;
  o.add(netz, schilderNetz(schilder), bilderNetz(bilder));
  const lampen = [-0.82, 0.82].map((z) => { const g = new Form(); g.kugel(0, 0, 0, 0.19, 10, F('#ff5a3a'), S.leucht); const m = new THREE.Mesh(g.geometrie(), stoff); m.position.set(2.75, 3.14, z); m.visible = false; o.add(m); return m; });
  o.userData.wandert = true;   // not in the shadow the city draws once: it moves
  const daheim = kaesten.filter((b) => b.engine9), dort = { art: 'stahl', stahl: true, aus: true };
  let s = 0, t = 0, heulen = 0, raum = null;
  const stelle = () => {
    const p = lage(s); o.position.set(p.x, BORD, p.z); o.rotation.y = p.a - Math.PI / 2;
    for (const b of daheim) b.aus = s > 0;
    for (const r of drehen) r.rotation.z = -s / r.position.y;   // the hub is one radius up
  };
  stelle();
  return {
    o,
    get s() { return s; },
    get unterwegs() { return s > 0 && s < GANZ; },
    // still: a checkpoint is restored, the engine already stands there
    los(still, r) { if (s > 0) return; raum = r; s = still ? GANZ : 0.01; heulen = 0; stelle(); },
    heim() { if (!s) return; s = 0; dort.aus = true; for (const l of lampen) l.visible = false; stelle(); },
    schritt(dt, wer, klang = null) {
      if (!s) return;
      t += dt;
      lampen.forEach((l, i) => { l.visible = Math.floor(t * 4) % 2 === i; });
      if (s < GANZ) {
        // the siren only while it drives; the horn as it leaves the gate
        if ((heulen -= dt) <= 0 && klang?.ctx) { const p = lage(s); klang.feuerwehr(wer ? Math.hypot(p.x - wer.x, p.z - wer.z) : 0, s < 2); heulen = 2.4; }
        s = fahre(s, dt, wer); stelle();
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
