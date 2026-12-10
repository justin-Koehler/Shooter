// Open shops (player, 10 Dec: "go into some houses, like in Overwatch"): a few row houses near the mission routes get the
// *_offen model of the house kit (an arched shop door and a ground-floor room). Their solid block is swapped for walls with
// that door, the room gets things from the street kit (café, grocer, workshop, kiosk) and a lamp, and the robots get a
// short walk graph (street → arch → room) so they follow you inside instead of grinding against the wall.
import * as THREE from 'three';
import { HAUSTYPEN, waehleTyp } from './haeuserbild.js';
import { schraegerKasten } from './kollision.js';

// the open variants, unstretched, in the house frame (u across the front, v towards the street, y up) – haus_kit report
const OFFEN = {
  k: { oeff: [0.55, 3.75], raum: [-4.55, 4.55, -4.28, 4.6], fassade: 5.0 },
  g: { oeff: [-1.6, 1.6], raum: [-7.55, 7.55, -6.78, 7.1], fassade: 7.5 },
};
const RAUM_H = 4.5, BOGEN = 2.9, DACH = 0.72;
const ART = { backstein_k: 'k', putz_k: 'k', backstein_g: 'g', putz_g: 'g' };
// where the missions are fought (Lighthaven coordinates): shops are chosen near these
const ORTE = [[0, 0], [0, 60], [-2, 110], [-3, 195], [-100, 40], [-200, 55], [-300, 60], [-381, 66], [120, 40], [80, -90]];
// furniture per kind of shop: [kit part, u (−1..1 of the room), v (−1 back … 1 front), turn]
const EINRICHTUNG = {
  cafe: [['cafe_tisch', -0.45, 0.1, 0], ['cafe_tisch', 0.4, -0.35, 0.6], ['cafe_tisch', -0.3, -0.6, 1.2], ['kiste_stapel', 0.8, -0.85, 0]],
  laden: [['obststand', 0, -0.75, 0], ['kiste_stapel', -0.8, -0.5, 0.3], ['kiste_holz', 0.75, 0.2, 0.8], ['blumenstand', -0.75, 0.45, Math.PI / 2]],
  werkstatt: [['werkzeugkiste', -0.7, -0.8, 0], ['fass_gruppe', 0.75, -0.7, 0], ['rohrstapel', 0.1, -0.85, 0], ['gasflaschen', -0.85, 0.2, Math.PI / 2], ['palette', 0.6, 0.3, 0.2]],
  kiosk: [['zeitungsstand', 0, -0.8, 0], ['kiste_holz', -0.75, -0.6, 0.4], ['kiste_holz', 0.8, 0.1, 1.1], ['fass', 0.7, -0.8, 0]],
};
const ARTEN = Object.keys(EINRICHTUNG);
const hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

// lose: the house lots of Haeuserbild; kaesten: collision boxes (the lot's own box is t.kasten); kit: street kit (flach()).
// Marks the chosen lots t.offen = true. Returns { innen: [bau], lichter: [{x, z, y}], gruppe }.
export function laeden(lose, kaesten, kit, { max = 18, schatten = false } = {}) {
  const gewaehlt = [];
  const kandidaten = lose.filter((t) => ART[waehleTyp(t)] && t.kasten && !t.offen).map((t) => {
    const nah = Math.min(...ORTE.map(([x, z]) => Math.hypot(t.cx - x, t.cz - z)));
    return { t, nah, h: hash(t.cx, t.cz) };
  }).filter((k) => k.nah < 90 || k.h < 0.06).sort((a, b) => a.nah * (0.6 + a.h) - b.nah * (0.6 + b.h));
  for (const k of kandidaten) {
    if (gewaehlt.length >= max) break;
    const t = k.t, typ = waehleTyp(t), [B, T] = HAUSTYPEN[typ], sx = t.w / B, sz = t.d / T;
    if (sx < 0.75 || sx > 1.35 || sz < 0.75 || sz > 1.35) continue;
    if (gewaehlt.some((g) => Math.hypot(g.t.cx - t.cx, g.t.cz - t.cz) < 28)) continue;
    if (k.h > 0.55 && k.nah > 20) continue;   // not every house on the route: about every other one
    gewaehlt.push({ t, typ, sx, sz });
  }

  const innen = [], lichter = [], teile = new Map(), deko = { p: [], n: [], c: [] };
  // a box in the house frame (u, v, y), drawn with vertex colours (rotated with the lot)
  const kiste = (welt, c, s, u0, u1, v0, v1, y0, y1, farbe) => {
    const col = new THREE.Color(farbe), P = (u, v, y) => { const w = welt(u, v); return [w.x, y, w.z]; };
    const seiten = [[[u0, v1, y0], [u1, v1, y0], [u1, v1, y1], [u0, v1, y1], [-s, 0, c]], [[u1, v0, y0], [u0, v0, y0], [u0, v0, y1], [u1, v0, y1], [s, 0, -c]],
      [[u1, v1, y0], [u1, v0, y0], [u1, v0, y1], [u1, v1, y1], [c, 0, s]], [[u0, v0, y0], [u0, v1, y0], [u0, v1, y1], [u0, v0, y1], [-c, 0, -s]],
      [[u0, v1, y1], [u1, v1, y1], [u1, v0, y1], [u0, v0, y1], [0, 1, 0]]];
    for (const [a, b2, c2, d, nrm] of seiten) {
      // the normal of the +v face is the lot's +v axis in the world: (−sin, cos)
      const n = nrm.length ? nrm : [0, 1, 0];
      for (const q of [a, b2, c2, a, c2, d]) { deko.p.push(...P(...q)); deko.n.push(n[0], n[1], n[2]); deko.c.push(col.r, col.g, col.b); }
    }
  };
  const BODEN = [['#e8dcc0', '#b5543a'], ['#f2efe6', '#2a2d34'], ['#d9c9a3', '#6a8a6e'], ['#ece2cc', '#3c5a8a']];
  const WARE = ['#e2483a', '#f2b23a', '#3fa66a', '#3a7ad6', '#f4efe2', '#a05ad0', '#ff7a2a'];
  for (const { t, typ, sx, sz } of gewaehlt) {
    const O = OFFEN[ART[typ]], H = HAUSTYPEN[typ][2], sy = (t.y1 - (t.y0 || 0)) / (H + DACH);
    const c = Math.cos(t.dreh || 0), s = Math.sin(t.dreh || 0), hw = t.w / 2, hd = t.d / 2;
    const welt = (u, v) => ({ x: t.cx + u * c - v * s, z: t.cz + u * s + v * c });
    const box = (u0, u1, v0, v1, y0, y1) => { const m = welt((u0 + u1) / 2, (v0 + v1) / 2); kaesten.push(schraegerKasten(m.x, m.z, u1 - u0, v1 - v0, t.dreh || 0, y0, y1)); };
    const [x0, x1, z0, z1] = O.raum.map((w, i) => w * (i < 2 ? sx : sz)), [o0, o1] = O.oeff.map((w) => w * sx), yR = RAUM_H * sy, yB = Math.min(BOGEN * sy, yR - 0.2);
    t.offen = true; t.kasten.aus = true;
    box(-hw, hw, -hd, hd, yR, t.y1);                // the floors above the shop
    box(-hw, hw, -hd, z0, 0, yR);                   // back wall
    box(-hw, x0, z0, hd, 0, yR); box(x1, hw, z0, hd, 0, yR);   // side walls
    box(x0, o0, z1, hd, 0, yR); box(o1, x1, z1, hd, 0, yR);    // the front beside the arch
    box(o0, o1, z1, hd, yB, yR);                    // over the arch
    // walk graph: in front of the arch, in the arch, the middle of the room
    const om = (o0 + o1) / 2, K = {};
    const knot = (id, u, v, nach) => { const p = welt(u, v); K[id] = { id, x: p.x, z: p.z, y: 0, nach: [...nach] }; for (const n of nach) K[n].nach.push(id); };
    knot('aussen', om, hd + 2.5, []); knot('tuer', om, (z1 + hd) / 2, ['aussen']); knot('raum', (x0 + x1) / 2 * 0.5 + om * 0.5, (z0 + z1) / 2, ['tuer']);
    innen.push({ name: 'laden', lot: { x: t.cx, z: t.cz, w: x1 - x0, d: z1 - z0 + 0.6, dreh: t.dreh || 0 }, knoten: K, unten: 0, oben: yR, teile: [], kaesten: [], lampen: [], personen: [], gruben: [], orte: {} });
    // what is inside: one kind of shop per house
    const art = ARTEN[Math.floor(hash(t.cz, t.cx) * ARTEN.length) % ARTEN.length], mu = (x0 + x1) / 2, mv = (z0 + z1) / 2, ru = (x1 - x0) / 2 - 0.9, rv = (z1 - z0) / 2 - 0.9;
    for (const [name, a, b, dreh] of EINRICHTUNG[art]) {
      if (!kit || !kit[name]) continue;
      const p = welt(mu + a * ru, mv + b * rv);
      (teile.get(name) || teile.set(name, []).get(name)).push({ x: p.x, z: p.z, gier: -(t.dreh || 0) + dreh });
    }
    // dressing: tiled floor, a painted dado along the walls, shelves with goods on the back and left wall
    const hb = hash(t.cx * 0.7, t.cz * 1.3), [fa, fb] = BODEN[Math.floor(hb * BODEN.length) % BODEN.length], kach = 0.62;
    for (let u = x0; u < x1 - 0.01; u += kach) for (let v = z0; v < z1 - 0.01; v += kach) {
      const gerade = (Math.round((u - x0) / kach) + Math.round((v - z0) / kach)) % 2 === 0;
      kiste(welt, c, s, u, Math.min(x1, u + kach), v, Math.min(z1, v + kach), 0.0, 0.035, gerade ? fa : fb);
    }
    const sockel = ['#2f5a46', '#6a3a2a', '#2a3a5a', '#4a3a2a'][Math.floor(hb * 7) % 4];
    kiste(welt, c, s, x0, x1, z0, z0 + 0.05, 0, 1.05, sockel); kiste(welt, c, s, x0, x0 + 0.05, z0, z1, 0, 1.05, sockel); kiste(welt, c, s, x1 - 0.05, x1, z0, z1, 0, 1.05, sockel);
    for (const [ua, ub, va, vb] of [[mu - ru * 0.55, mu + ru * 0.55, z0 + 0.05, z0 + 0.4], [x0 + 0.05, x0 + 0.4, mv - rv * 0.2, mv + rv * 0.6]]) {
      for (const y of [1.55, 2.05, 2.55]) {
        kiste(welt, c, s, ua, ub, va, vb, y - 0.04, y, '#7a5236');
        const quer = ub - ua > vb - va, lang = quer ? ub - ua : vb - va;
        for (let k = 0.12; k < lang - 0.2; k += 0.26 + hash(k * 9 + t.cx, y + t.cz) * 0.12) {
          const hh = 0.18 + hash(k + t.cz, y) * 0.2, f = WARE[Math.floor(hash(k * 3.1 + t.cz, y * 7 + t.cx) * WARE.length) % WARE.length];
          if (quer) kiste(welt, c, s, ua + k, ua + k + 0.18, va + 0.06, vb - 0.06, y, y + hh, f); else kiste(welt, c, s, ua + 0.06, ub - 0.06, va + k, va + k + 0.18, y, y + hh, f);
        }
      }
    }
    const l = welt(mu, mv); lichter.push({ x: l.x, z: l.z, y: yR - 0.3, cx: l.x, cz: l.z, w: 0.6, d: 0.6, dreh: t.dreh || 0, y0: yR - 0.42, y1: yR - 0.3 });
  }

  // the furniture: one InstancedMesh per kit piece and material
  const gruppe = new THREE.Group(); gruppe.name = 'laeden';
  const stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
  const glimm = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffd9a0, emissiveIntensity: 0.6 });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), eins = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  for (const [name, liste] of teile) for (const { art, geo } of kit[name]) {
    const im = new THREE.InstancedMesh(geo, art.startsWith('leucht') || art.startsWith('licht') ? glimm : stoff, liste.length);
    liste.forEach((d, i) => im.setMatrixAt(i, m4.compose(p.set(d.x, 0, d.z), q.setFromAxisAngle(Y, d.gier), eins)));
    im.castShadow = schatten; im.receiveShadow = true; im.name = 'laden_' + name;
    gruppe.add(im);
  }
  if (deko.p.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(deko.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(deko.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(deko.c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide })); m.name = 'laeden_deko'; m.receiveShadow = true;
    gruppe.add(m);
  }
  return { innen, lichter, gruppe, anzahl: gewaehlt.length };
}
