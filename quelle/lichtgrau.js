// Lichthafen greybox (Phase 2), without graphics: what stands where, and what you bump into.
// teile: everything the picture shows (lichtbild.js draws them); kaesten: collision boxes (Raum, Jolt).
// Grey houses on the lots, key places in bright marker colours, landmarks, the railway viaduct,
// container stacks, the park, closed edges. Detail and real facades come in the art pass (Phase 6).
import { schraegerKasten } from './kollision.js';
import { LICHTHAFEN as L, parzellen, ort, imKern, imPolygon, imSee, aufStrasse, abstandZuLinie } from './lichthafen.js';
import { lichtnetz } from './lichtnetz.js';
import { MISSIONEN } from './kampagne_daten.js';
import { kampfAnker } from './lichtkampagne.js';
import { INNEN } from './innen_bauten.js';

// Bright greybox colours for the places the story needs (bible: "Wichtiges in kräftigen Farben").
export const ORTFARBE = {
  wache9: '#d8452f', klinikum: '#e6e6e6', praesidium: '#3a6fd0', zentralstation: '#c89a50', funkhaus: '#e88a2a',
  sternentheater: '#8a4fc0', rathaus: '#e0b23c', glockenhof: '#d4b468', markthalle: '#b07a40', boerse: '#5080c0',
  brask: '#9fb4d8', umspannwerk: '#e0d040', fischhalle: '#4aa0a0', zollhof: '#708090', werft: '#8a6a4a',
  technikmuseum: '#2a9a8a', kai3: '#23385c',
};

function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

let _g = null;
export function baueGraubox() {
  if (_g) return _g;
  const r = lcg(2026), teile = [], kaesten = [];
  const stelle = (teil, koll) => {
    teile.push(teil);
    if (koll) kaesten.push(teil.kasten = schraegerKasten(teil.cx, teil.cz, teil.w, teil.d, teil.dreh || 0, teil.y0, teil.y1, koll));   // laeden.js opens some
  };

  // --- ground: city floor, streets, plaza, park, lake, water
  teile.push({ art: 'boden', umriss: L.kern });
  for (const s of L.strassennetz) teile.push({ art: 'strasse', punkte: s.punkte, breite: s.breite, name: s.name });
  const platz = ort('platz');
  teile.push({ art: 'platz', x: platz.x, z: platz.z, r: platz.radius });
  teile.push({ art: 'park', umriss: L.linien.park });
  teile.push({ art: 'see', ...L.linien.see });
  teile.push({ art: 'meer', kueste: L.wasser.kueste });
  teile.push({ art: 'fluss', punkte: L.wasser.fluss.linie, breite: L.wasser.fluss.breite });
  for (const b of L.wasser.bruecken) teile.push({ art: 'bruecke', punkte: b.punkte, breite: 14 });
  for (const p of L.wasser.piers) stelle({ art: 'steg', cx: p.x, cz: p.z + p.laenge / 2, w: 8, d: p.laenge, dreh: 0, y0: -0.6, y1: 0.4 });

  // --- houses on the lots; the lot nearest to each key place is that place
  const lose = parzellen();
  const vergeben = new Set();
  const ortAuf = new Map();
  for (const key of Object.keys(ORTFARBE)) {
    const o = ort(key);
    let best = -1, bd = Infinity;
    lose.forEach((p, i) => { if (vergeben.has(i) || p.fueller) return; const d = Math.hypot(p.x - o.x, p.z - o.z); if (d < bd) { bd = d; best = i; } });
    if (best >= 0 && bd < 60) { vergeben.add(best); ortAuf.set(best, key); }
  }
  // buildings you can enter: they take their lot and replace the grey block with a shell (innen_bauten.js)
  const innen = [], innenLos = new Map();
  for (const def of INNEN) {
    let best = -1, bd = Infinity;
    lose.forEach((p, i) => { if (p.fueller) return; const d = Math.hypot(p.x - def.bei[0], p.z - def.bei[1]); if (d < bd) { bd = d; best = i; } });
    if (best < 0 || bd > 6) continue;
    const p = lose[best], nx = -Math.sin(p.dreh), nz = Math.cos(p.dreh);
    const vorn = aufStrasse({ x: p.x + nx * (p.d / 2 + 8), z: p.z + nz * (p.d / 2 + 8) }) ? 0 : Math.PI;   // +v must face the street
    const bau = def.baue({ x: p.x, z: p.z, w: p.w, d: p.d, dreh: p.dreh + vorn });
    innen.push(bau); innenLos.set(best, bau);
    for (const t of bau.teile) teile.push(t);
    for (const k of bau.kaesten) kaesten.push(k);
  }
  lose.forEach((p, i) => {
    if (innenLos.has(i)) return;
    const key = ortAuf.get(i);
    let h = p.hoehe;
    if (key === 'brask') h = 170;
    else if (key) h = Math.max(h, 14);
    const teil = { art: 'haus', cx: p.x, cz: p.z, w: p.w, d: p.d, dreh: p.dreh, y0: 0, y1: h, reihe: p.reihe, viertel: p.viertel, ort: key, farbe: key ? ORTFARBE[key] : null };
    if (key === 'brask') teil.wahrzeichen = 'brask';
    stelle(teil, { haus: true, ort: key });
    if (key === 'funkhaus') stelle({ art: 'mast', wahrzeichen: 'sendemast', cx: p.x, cz: p.z, w: 2.2, d: 2.2, dreh: p.dreh, y0: h, y1: 115 }, null);
  });

  // --- the slits between neighbouring houses: a wall with a gate, flush with the facades (lichthafen.js schlitze)
  for (const g of lose.tore || []) stelle({ art: g.w >= 2.2 ? 'tor' : 'mauer', cx: g.x, cz: g.z, w: g.w, d: 0.5, dreh: g.dreh, y0: 0, y1: 4.4 }, { mauer: true });

  // --- plaza: monument in the middle, the 400 screens as big panels around it (KERN will hack them)
  stelle({ art: 'denkmal', cx: platz.x, cz: platz.z, w: 5, d: 5, dreh: 0, y0: 0, y1: 8 }, { denkmal: true });
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.3, rr = platz.radius + 14;
    stelle({ art: 'bildschirm', wahrzeichen: i === 0 ? 'bildschirme' : undefined, cx: platz.x + Math.cos(a) * rr, cz: platz.z + Math.sin(a) * rr, w: 18, d: 0.6, dreh: a + Math.PI / 2, y0: 18, y1: 32 }, null);
  }

  // --- lighthouse on the spit (bau_leuchtfeuer.glb): door towards Lighthouse Way; boxes for the lantern and the keeper's cottage
  const lt = ort('leuchtfeuer'), ld = 2.18, lc = Math.cos(ld), ls = Math.sin(ld);
  stelle({ art: 'leuchtturm', wahrzeichen: 'leuchtfeuer', ort: 'leuchtfeuer', cx: lt.x, cz: lt.z, w: 7, d: 7, dreh: ld, y0: 0, y1: 40.4 }, { leuchtturm: true });
  kaesten.push(schraegerKasten(lt.x, lt.z, 4.8, 4.8, ld, 40.4, 48, { leuchtturm: true }), schraegerKasten(lt.x - 6.15 * lc + 0.5 * ls, lt.z - 6.15 * ls - 0.5 * lc, 6.8, 6.5, ld, 0, 5, { leuchtturm: true }));

  // --- railway viaduct: deck at 9 m on pillars; pillars stand beside the streets, never on them
  const hb = L.linien.hochbahn.punkte;
  for (let a = 0; a < hb.length - 1; a++) {
    const A = hb[a], B = hb[a + 1], len = Math.hypot(B.x - A.x, B.z - A.z), dreh = Math.atan2(B.z - A.z, B.x - A.x);
    stelle({ art: 'viadukt', cx: (A.x + B.x) / 2, cz: (A.z + B.z) / 2, w: len + 1, d: 9, dreh, y0: 9, y1: 10.4 }, { viadukt: true });
    for (let t = 0; t <= len; t += 22) {
      for (const seite of [-3.2, 3.2]) {
        const c = { x: A.x + (B.x - A.x) * t / len - Math.sin(dreh) * seite, z: A.z + (B.z - A.z) * t / len + Math.cos(dreh) * seite };
        if (aufStrasse(c, 1.5)) continue;
        stelle({ art: 'stuetze', cx: c.x, cz: c.z, w: 1.3, d: 1.3, dreh, y0: 0, y1: 9 }, { stuetze: true });
      }
    }
  }

  // --- container yard: stacks with aisles (cover for fights)
  const cf = L.linien.containerfeld;
  const xs = cf.map((p) => p.x), zs = cf.map((p) => p.z);
  for (let x = Math.min(...xs) + 8; x < Math.max(...xs) - 6; x += 15) for (let z = Math.min(...zs) + 5; z < Math.max(...zs) - 3; z += 6.5) {
    const c = { x, z };
    if (!imPolygon(c, cf) || aufStrasse(c, 3) || r() < 0.18) continue;
    const lagen = 1 + Math.floor(r() * 3);
    stelle({ art: 'container', cx: x, cz: z, w: 12, d: 2.5, dreh: 0.08, y0: 0, y1: 2.6 * lagen, farbe: ['#c0503a', '#3a7ab0', '#d8a23a', '#4a9a6a', '#8a8f9a'][Math.floor(r() * 5)] }, { container: true });
  }

  // --- park trees (trunks you bump into)
  for (let n = 0, gesetzt = 0; n < 900 && gesetzt < 70; n++) {
    const c = { x: 150 + r() * 250, z: -80 + r() * 200 };
    if (!imPolygon(c, L.linien.park) || imSee(c) || aufStrasse(c, 3) || abstandZuLinie(c, L.linien.leuchtfeuerweg) < 8) continue;
    stelle({ art: 'baum', cx: c.x, cz: c.z, w: 0.9, d: 0.9, dreh: 0, y0: 0, y1: 7 + r() * 4 }, { baum: true });
    gesetzt++;
  }

  // --- street furniture for fights (bible: cover, a high point, two ways in). Kept at the kerb, the middle lane stays free.
  //   low cover: barricades and wrecks every ~26 m, sides alternating; a stepped loading ramp (steps 0.45 m, deck 2.7 m)
  //   just past every big crossing, so each fight has a place up high you can walk onto.
  const fremdeFahrbahn = (c, s0) => L.strassennetz.some((s) => s !== s0 && abstandZuLinie(c, s.punkte) < s.breite / 2 + 1.5);
  const mitteFrei = (c, halb) => L.strassennetz.every((s) => abstandZuLinie(c, s.punkte) > 3.2 + halb);
  const amPlatz = (c) => Math.hypot(c.x - platz.x, c.z - platz.z) < platz.radius + 4;
  const proben = (s) => { // every 2 m along the street: position, direction
    const out = [];
    for (let i = 0; i < s.punkte.length - 1; i++) {
      const A = s.punkte[i], B = s.punkte[i + 1], len = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / len, dz = (B.z - A.z) / len;
      for (let t = 0; t < len; t += 2) out.push({ x: A.x + dx * t, z: A.z + dz * t, dx, dz });
    }
    return out;
  };
  const neben = (q, s, seite, abst) => ({ x: q.x - q.dz * seite * abst, z: q.z + q.dx * seite * abst });
  const hochpunkte = [];
  const rampe = (c, rx, rz) => { // 6 steps then the deck, climbing along (rx, rz)
    const dreh = Math.atan2(rz, rx);
    for (let k = 0; k < 7; k++) {
      const lang = k < 6 ? 1.2 : 4, mitte = k < 6 ? k * 1.2 + 0.6 : 7.2 + 2, h = Math.min(6, k + 1) * 0.45;
      stelle({ art: 'rampe', cx: c.x + rx * mitte, cz: c.z + rz * mitte, w: lang, d: 2.6, dreh, y0: 0, y1: h }, { deckung: true, hochpunkt: k === 6 });
    }
    teile.push({ art: 'stellung', cx: c.x, cz: c.z, dreh, w: 0.1, d: 0.1, y0: 0, y1: 0 });   // the defence post model on it (dinge.glb), no collision of its own
    hochpunkte.push(c);
  };
  // fight places of the campaign: a ramp up high and two barricades at the nearest free kerb (or on the plaza rim)
  const alle = L.strassennetz.map((s) => ({ s, P: proben(s) }));
  const frei = (c, s0) => imKern(c) && !fremdeFahrbahn(c, s0) && mitteFrei(c, 1.2) && Math.hypot(c.x - platz.x, c.z - platz.z) > 21
    && !kaesten.some((b) => !b.rand && c.x > b.x0 - 1 && c.x < b.x1 + 1 && c.z > b.z0 - 1 && c.z < b.z1 + 1);
  for (const f of kampfAnker(MISSIONEN)) {
    const kandidaten = [];
    for (const { s, P } of alle) for (const q of P) {
      const d = Math.hypot(q.x - f.x, q.z - f.z); if (d > 30) continue;
      for (const seite of [1, -1]) for (const dir of [1, -1]) kandidaten.push({ d, s, q, seite, dir });
    }
    // the plaza rim: tangent ramps at r = 25
    if (Math.hypot(f.x - platz.x, f.z - platz.z) < 40) for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, q = { x: platz.x + Math.cos(a) * 25, z: platz.z + Math.sin(a) * 25, dx: -Math.sin(a), dz: Math.cos(a) };
      kandidaten.push({ d: Math.hypot(q.x - f.x, q.z - f.z), s: null, q, seite: 0, dir: 1 });
    }
    kandidaten.sort((a, b) => a.d - b.d);
    for (const k of kandidaten) {
      const c = k.s ? neben(k.q, k.s, k.seite, k.s.breite / 2 - 1.5) : k.q, rx = k.q.dx * k.dir, rz = k.q.dz * k.dir;
      const fuss = [0, 3, 6, 9.2, 11].map((t) => ({ x: c.x + rx * t, z: c.z + rz * t }));
      if (!fuss.every((p) => frei(p, k.s)) || (!k.s && fuss.some((p) => L.strassennetz.some((s) => abstandZuLinie(p, s.punkte) < s.breite / 2 + 1)))) continue;
      rampe(c, rx, rz);
      for (const t of [-6, 16]) { const b = { x: c.x + rx * t, z: c.z + rz * t }; if (frei(b, k.s)) stelle({ art: 'barrikade', cx: b.x, cz: b.z, w: 3.2, d: 0.9, dreh: Math.atan2(rz, rx) + Math.PI / 2 * (t < 0 ? 1 : 0), y0: 0, y1: 1.2 }, { deckung: true }); }
      break;
    }
  }

  for (const s of L.strassennetz) {
    const P = proben(s);
    let seite = 1;
    for (let i = 6; i < P.length - 6; i += 13) {
      const q = P[i], c = neben(q, s, seite, s.breite / 2 - 1.6);
      seite = -seite;
      if (!imKern(c) || amPlatz(c) || fremdeFahrbahn(c, s) || !mitteFrei(c, 1) || kaesten.some((b) => b.deckung && Math.hypot(b.cx - c.x, b.cz - c.z) < 6)) continue;
      const wrack = r() < 0.35, dreh = Math.atan2(q.dz, q.dx) + (wrack ? (r() - 0.5) * 0.5 : 0);
      stelle(wrack ? { art: 'wrack', cx: c.x, cz: c.z, w: 4.4, d: 1.9, dreh, y0: 0, y1: 1.5 } : { art: 'barrikade', cx: c.x, cz: c.z, w: 3.2, d: 0.9, dreh, y0: 0, y1: 1.2 }, { deckung: true });
    }
  }

  // --- closed edges: an invisible wall along the core outline; barricades where it is land, a quay edge at the water
  const k = L.kern;
  for (let i = 0; i < k.length; i++) {
    const a = k[i], b = k[(i + 1) % k.length], len = Math.hypot(b.x - a.x, b.z - a.z), dreh = Math.atan2(b.z - a.z, b.x - a.x);
    const m = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
    const amWasser = m.z > 150 || m.x > 300;
    stelle({ art: amWasser ? 'kaikante' : 'sperre', cx: m.x, cz: m.z, w: len + 1.5, d: 1.2, dreh, y0: amWasser ? -0.5 : 0, y1: amWasser ? 0.9 : 2.6 }, null);
    kaesten.push(schraegerKasten(m.x, m.z, len + 2, 1.2, dreh, -2, 8, { rand: true }));
  }

  // --- scenery: houses outside the core (never reachable), up to the water
  const meer = [...L.wasser.kueste, { x: 1200, z: 1200 }, { x: -1200, z: 1200 }];
  for (let x = -720; x <= 720; x += 24) for (let z = -460; z <= 520; z += 24) {
    const c = { x: x + (r() - 0.5) * 10, z: z + (r() - 0.5) * 10 };
    if (imKern(c) || imPolygon(c, meer) || abstandZuLinie(c, L.wasser.fluss.linie) < L.wasser.fluss.breite / 2 + 10) continue;
    if (k.some((p, i) => abstandZuLinie(c, [p, k[(i + 1) % k.length]]) < 16) || abstandZuLinie(c, hb) < 10) continue;
    teile.push({ art: 'kulisse', cx: c.x, cz: c.z, w: 12 + r() * 10, d: 12 + r() * 10, dreh: (r() - 0.5) * 0.5, y0: 0, y1: 10 + r() * r() * 40 });
  }

  // --- start points on the streets (robots, props) and the player's start
  const netz = lichtnetz();
  const inKasten = (p) => kaesten.some((b) => {
    if (b.rand || p.x < b.x0 - 0.8 || p.x > b.x1 + 0.8 || p.z < b.z0 - 0.8 || p.z > b.z1 + 0.8) return false;
    const rx = p.x - b.cx, rz = p.z - b.cz, lx = rx * b.c + rz * b.s, lz = -rx * b.s + rz * b.c;
    return Math.abs(lx) < b.hw + 0.8 && Math.abs(lz) < b.hd + 0.8;
  });
  const punkte = netz.punkte(6, 2).filter((p) => imKern(p) && !inKasten(p) && Math.hypot(p.x - platz.x, p.z - platz.z) > 9
    && k.every((q, i) => abstandZuLinie(p, [q, k[(i + 1) % k.length]]) > 3));
  const start = punkte.reduce((b, p) => (Math.hypot(p.x + 70, p.z + 8) < Math.hypot(b.x + 70, b.z + 8) ? p : b));
  const xk = k.map((p) => p.x), zk = k.map((p) => p.z);
  const grenze = { x0: Math.min(...xk) - 4, x1: Math.max(...xk) + 4, z0: Math.min(...zk) - 4, z1: Math.max(...zk) + 4 };
  _g = { teile, kaesten, punkte, start: { x: start.x, z: start.z, blick: platz }, grenze, netz, innen };
  return _g;
}
