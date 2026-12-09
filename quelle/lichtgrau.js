// Lichthafen greybox (Phase 2), without graphics: what stands where, and what you bump into.
// teile: everything the picture shows (lichtbild.js draws them); kaesten: collision boxes (Raum, Jolt).
// Grey houses on the lots, key places in bright marker colours, landmarks, the railway viaduct,
// container stacks, the park, closed edges. Detail and real facades come in the art pass (Phase 6).
import { schraegerKasten } from './kollision.js';
import { LICHTHAFEN as L, parzellen, ort, imKern, imPolygon, imSee, aufStrasse, abstandZuLinie } from './lichthafen.js';
import { lichtnetz } from './lichtnetz.js';

// Bright greybox colours for the places the story needs (bible: "Wichtiges in kräftigen Farben").
export const ORTFARBE = {
  wache9: '#d8452f', klinikum: '#e6e6e6', praesidium: '#3a6fd0', zentralstation: '#c89a50', funkhaus: '#e88a2a',
  sternentheater: '#8a4fc0', rathaus: '#e0b23c', glockenhof: '#d4b468', markthalle: '#b07a40', boerse: '#5080c0',
  brask: '#9fb4d8', umspannwerk: '#e0d040', fischhalle: '#4aa0a0', zollhof: '#708090', werft: '#8a6a4a',
};

function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

let _g = null;
export function baueGraubox() {
  if (_g) return _g;
  const r = lcg(2026), teile = [], kaesten = [];
  const stelle = (teil, koll) => {
    teile.push(teil);
    if (koll) kaesten.push(schraegerKasten(teil.cx, teil.cz, teil.w, teil.d, teil.dreh || 0, teil.y0, teil.y1, koll));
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
    lose.forEach((p, i) => { if (vergeben.has(i)) return; const d = Math.hypot(p.x - o.x, p.z - o.z); if (d < bd) { bd = d; best = i; } });
    if (best >= 0 && bd < 60) { vergeben.add(best); ortAuf.set(best, key); }
  }
  lose.forEach((p, i) => {
    const key = ortAuf.get(i);
    let h = p.hoehe;
    if (key === 'brask') h = 120;
    else if (key) h = Math.max(h, 14);
    const teil = { art: 'haus', cx: p.x, cz: p.z, w: p.w, d: p.d, dreh: p.dreh, y0: 0, y1: h, viertel: p.viertel, ort: key, farbe: key ? ORTFARBE[key] : null };
    if (key === 'brask') teil.wahrzeichen = 'brask';
    stelle(teil, { haus: true, ort: key });
    if (key === 'funkhaus') stelle({ art: 'mast', wahrzeichen: 'sendemast', cx: p.x, cz: p.z, w: 2.2, d: 2.2, dreh: p.dreh, y0: h, y1: 70 }, null);
  });

  // --- plaza: monument in the middle, the 400 screens as big panels around it (KERN will hack them)
  stelle({ art: 'denkmal', cx: platz.x, cz: platz.z, w: 5, d: 5, dreh: 0, y0: 0, y1: 8 }, { denkmal: true });
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.3, rr = platz.radius + 14;
    stelle({ art: 'bildschirm', wahrzeichen: i === 0 ? 'bildschirme' : undefined, cx: platz.x + Math.cos(a) * rr, cz: platz.z + Math.sin(a) * rr, w: 14, d: 0.6, dreh: a + Math.PI / 2, y0: 11, y1: 19 }, null);
  }

  // --- lighthouse on the spit
  const lt = ort('leuchtfeuer');
  stelle({ art: 'leuchtturm', wahrzeichen: 'leuchtfeuer', cx: lt.x, cz: lt.z, w: 7, d: 7, dreh: 0, y0: 0, y1: 34 }, { leuchtturm: true });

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
  _g = { teile, kaesten, punkte, start: { x: start.x, z: start.z, blick: platz }, grenze, netz };
  return _g;
}
