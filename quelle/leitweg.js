// Lantern guidance (no graphics): the route through the street net and the street lamps along it, in walking order.
// Bible: no minimap in the end – the way is shown by lantern-yellow lights that come on one after another.

// Street lamps of Lighthaven: one every ~45 m along each street, alternating sides (shared with lichtbild.js).
export function laternen(teile) {
  const out = [];
  for (const t of teile) {
    if (t.art !== 'strasse') continue;
    let seite = 1;
    for (let i = 0; i + 1 < t.punkte.length; i++) {
      const A = t.punkte[i], B = t.punkte[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z);
      for (let u = 10; u < l; u += 45) {
        const q = (t.breite / 2 + 1) * seite; seite = -seite;
        out.push({ x: A.x + (B.x - A.x) * u / l - (B.z - A.z) / l * q, y: 7.4, z: A.z + (B.z - A.z) * u / l + (B.x - A.x) / l * q, farbe: [1.0, 0.72, 0.4], breite: 1.5 });
      }
    }
  }
  return out;
}

// Route from 'von' to 'nach' as a polyline, by asking the net for the next waypoint again and again.
// Ends with the target itself. 'ziel' (waypoint function) may be null: then the straight line.
export function leitweg(von, nach, ziel, radius = 6, max = 40) {
  const w = [{ x: von.x, z: von.z }];
  let p = w[0];
  for (let i = 0; ziel && i < max; i++) {
    if (Math.hypot(p.x - nach.x, p.z - nach.z) < radius) break;
    const n = ziel(p, nach);
    if (!n || Math.hypot(n.x - p.x, n.z - p.z) < 0.5) break;
    if (Math.hypot(n.x - nach.x, n.z - nach.z) < 0.01) break;
    // a step back onto a point already on the route means the net oscillates: stop
    if (w.some((q) => Math.hypot(q.x - n.x, q.z - n.z) < 0.5)) break;
    p = { x: n.x, z: n.z }; w.push(p);
    if (w.length >= max) break;
  }
  const e = w[w.length - 1];
  if (Math.hypot(e.x - nach.x, e.z - nach.z) > 0.01) w.push({ x: nach.x, z: nach.z });
  return w;
}

// Where 'p' stands on the route: s = metres along it, d = distance from it.
export function wegStand(w, p) {
  let best = { s: 0, d: Infinity }, s0 = 0;
  for (let i = 0; i + 1 < w.length; i++) {
    const a = w[i], b = w[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz);
    const t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (l * l))) : 0;
    const d = Math.hypot(p.x - (a.x + dx * t), p.z - (a.z + dz * t));
    if (d < best.d - 1e-9) best = { s: s0 + l * t, d };
    s0 += l;
  }
  return best;
}

const wegLaenge = (w) => { let s = 0; for (let i = 1; i < w.length; i++) s += Math.hypot(w[i].x - w[i - 1].x, w[i].z - w[i - 1].z); return s; };
// point at arc length s, pushed 'seit' metres sideways (left of the walking direction is positive)
const wegPunkt = (w, s, seit = 0) => {
  for (let i = 0; i + 1 < w.length; i++) {
    const a = w[i], b = w[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z);
    if (s <= l || i === w.length - 2) { const t = l ? Math.min(1, s / l) : 0, qx = l ? -(b.z - a.z) / l : 0, qz = l ? (b.x - a.x) / l : 0; return { x: a.x + (b.x - a.x) * t + qx * seit, z: a.z + (b.z - a.z) * t + qz * seit }; }
    s -= l;
  }
  return { ...w[0] };
};

// The lamps that light the route, sorted along it: [{ x, y, z, s, extra }].
// Real lamps within 'breit' metres of the route; gaps over 'luecke' metres get extra lamps at the roadside ('seit' m off, alternating).
export function lampenAmWeg(w, lichter, breit = 9, luecke = 30, seit = 5) {
  const L = [];
  for (const l of lichter) { const a = wegStand(w, l); if (a.d <= breit) L.push({ x: l.x, y: l.y, z: l.z, s: a.s, extra: false }); }
  L.sort((a, b) => a.s - b.s);
  // anchors: route start, the real lamps, route end; every gap over 'luecke' gets evenly spaced extras
  const ganz = wegLaenge(w), out = [];
  let seite = 1;
  const anker = [{ s: 0, rand: true }, ...L, { s: ganz, rand: true }];
  for (let i = 0; i + 1 < anker.length; i++) {
    const a = anker[i], b = anker[i + 1], n = Math.ceil((b.s - a.s) / luecke) - 1;
    for (let k = 1; k <= n; k++) { const sk = a.s + (b.s - a.s) * k / (n + 1), p = wegPunkt(w, sk, seit * seite); seite = -seite; out.push({ x: p.x, y: 6, z: p.z, s: sk, extra: true }); }
    if (!b.rand) out.push(b);
  }
  return out;
}
