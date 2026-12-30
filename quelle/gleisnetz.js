// The rail net: plan in (quelle/gleisplan.json), curves out. No graphics. Format and rules: doku/technical/GLEISNETZ.md

export const SCHRITT = 0.5;
export const GRENZEN = { radius: { haupt: 85, sonst: 80 }, steigung: 3, eben: ['bahnsteig', 'lade', 'abstell'], abstand: 6 };
const GRAD = Math.PI / 180;
const winkel = (a) => ((a % 360) + 540) % 360 - 180;
// travel direction of a track at its two ends, as a sign against the node direction
const dreh = (g) => [g.von[1] === '+' ? 1 : -1, g.nach[1] === '-' ? 1 : -1];
const sehne = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);

// grade at every node (height per metre in direction w), so a ramp of several tracks runs evenly and stations stay flat
function neigungen(knoten, gleise) {
  const seiten = {};
  for (const g of gleise) {
    const a = knoten[g.von[0]], b = knoten[g.nach[0]];
    const m = (b.y - a.y) / sehne(a, b), [s0, s1] = dreh(g);
    ((seiten[g.von[0]] ||= { '+': [], '-': [] })[g.von[1]]).push(m * s0);
    ((seiten[g.nach[0]] ||= { '+': [], '-': [] })[g.nach[1]]).push(m * s1);
  }
  const mittel = (l) => l.reduce((s, v) => s + v, 0) / l.length;
  return (name) => {
    const k = knoten[name];
    if (k.steigung !== undefined) return k.steigung / 100;
    if (k.art === 'prellbock') return 0;
    const l = Object.values(seiten[name]).filter((s) => s.length).map(mittel);
    if (l.length < 2) return l[0];
    return l[0] * l[1] > 0 ? 2 * l[0] * l[1] / (l[0] + l[1]) : 0;
  };
}

function kurve(g, knoten, neigung) {
  const a = knoten[g.von[0]], b = knoten[g.nach[0]], [s0, s1] = dreh(g);
  const w0 = a.w + (s0 > 0 ? 0 : 180), w1 = b.w + (s1 > 0 ? 0 : 180), d = sehne(a, b);
  const griff = d / (3 * Math.cos(winkel(w1 - w0) * GRAD / 4) ** 2);
  const [ga, gb] = g.griff || [griff, griff];
  const P = [[a.x, a.z], [a.x + Math.cos(w0 * GRAD) * ga, a.z + Math.sin(w0 * GRAD) * ga],
    [b.x - Math.cos(w1 * GRAD) * gb, b.z - Math.sin(w1 * GRAD) * gb], [b.x, b.z]];
  const ort = (t) => [0, 1].map((i) => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t * t * P[2][i] + t ** 3 * P[3][i]);
  const n = Math.max(32, Math.ceil(d * 4)), fein = [ort(0)], weg = [0];
  for (let i = 1; i <= n; i++) {
    fein.push(ort(i / n));
    weg.push(weg[i - 1] + Math.hypot(fein[i][0] - fein[i - 1][0], fein[i][1] - fein[i - 1][1]));
  }
  const laenge = weg[n];
  const m0 = neigung(g.von[0]) * s0, m1 = neigung(g.nach[0]) * s1;
  const hoehe = (s) => {
    const t = s / laenge, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a.y + (t3 - 2 * t2 + t) * laenge * m0 + (3 * t2 - 2 * t3) * b.y + (t3 - t2) * laenge * m1;
  };
  let radius = Infinity, steigung = 0, i = 0;
  const punkte = [], anzahl = Math.ceil(laenge / SCHRITT);
  for (let k = 0; k <= anzahl; k++) {
    const s = Math.min(k * SCHRITT, laenge);
    while (i < n - 1 && weg[i + 1] < s) i++;
    const t = (i + (s - weg[i]) / (weg[i + 1] - weg[i] || 1)) / n, u = 1 - t;
    const [x, z] = ort(t);
    const [dx, dz] = [0, 1].map((j) => 3 * (u * u * (P[1][j] - P[0][j]) + 2 * u * t * (P[2][j] - P[1][j]) + t * t * (P[3][j] - P[2][j])));
    const [ex, ez] = [0, 1].map((j) => 6 * (u * (P[2][j] - 2 * P[1][j] + P[0][j]) + t * (P[3][j] - 2 * P[2][j] + P[1][j])));
    const kr = Math.abs(dx * ez - dz * ex) / Math.hypot(dx, dz) ** 3;
    if (kr > 1e-9) radius = Math.min(radius, 1 / kr);
    const y = hoehe(s), vor = punkte[k - 1];
    if (vor && s - vor.s > 0.1) steigung = Math.max(steigung, Math.abs(y - vor.y) / (s - vor.s) * 100);
    punkte.push({ x, y, z, w: (Math.atan2(dz, dx) / GRAD + 360) % 360, s });
  }
  return { ...g, laenge, punkte, radius, steigung, drehung: Math.abs(winkel(w1 - w0)) };
}

export function netz(plan) {
  const { knoten } = plan;
  for (const g of plan.gleise) for (const [k, seite] of [g.von, g.nach])
    if (!knoten[k] || (seite !== '+' && seite !== '-')) throw new Error(`${g.id}: Anschluss ${k} ${seite} gibt es nicht`);
  const neigung = neigungen(knoten, plan.gleise);
  return { plan, knoten, gleise: new Map(plan.gleise.map((g) => [g.id, kurve(g, knoten, neigung)])) };
}

// where two sampled tracks cross, or null; every fourth point is 2 m, fine for tracks
function schnitt(A, B) {
  const grob = (p) => p.filter((_, i) => i % 4 === 0 || i === p.length - 1);
  const a = grob(A.punkte), b = grob(B.punkte);
  for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++) {
    const p = a[i - 1], r = a[i], q = b[j - 1], s = b[j];
    const n = (r.x - p.x) * (s.z - q.z) - (r.z - p.z) * (s.x - q.x);
    if (Math.abs(n) < 1e-9) continue;
    const t = ((q.x - p.x) * (s.z - q.z) - (q.z - p.z) * (s.x - q.x)) / n, u = ((q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x)) / n;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return { x: p.x + (r.x - p.x) * t, z: p.z + (r.z - p.z) * t, dy: Math.abs(p.y + (r.y - p.y) * t - q.y - (s.y - q.y) * u) };
  }
  return null;
}

// checks 1, 2, A and D of the draft; a track with `ausnahme` only gives a hint
export function pruefe(N) {
  const fehler = [], hinweise = [], alle = [...N.gleise.values()];
  const ort = (g) => `(${Math.round(g.punkte[0].x)}, ${Math.round(g.punkte[0].z)})`;
  const melde = (g, text) => (g.ausnahme ? hinweise : fehler).push(`${g.id} ${ort(g)}: ${text}`);
  const ids = new Set();
  for (const g of N.plan.gleise) { if (ids.has(g.id)) fehler.push(`${g.id}: doppelte Id`); ids.add(g.id); }
  const scheibe = new Set((N.plan.drehscheiben || []).flatMap((d) => [...d.zufahrt, ...d.staende]));
  for (const [name, k] of Object.entries(N.knoten)) {
    const n = { '+': 0, '-': 0 };
    for (const g of alle) for (const [kn, s] of [g.von, g.nach]) if (kn === name) n[s]++;
    const ende = !n['+'] || !n['-'];
    if (!n['+'] && !n['-']) fehler.push(`${name}: Knoten ohne Gleis`);
    else if (n['+'] > 2 || n['-'] > 2) fehler.push(`${name}: mehr als zwei Gleise auf einer Seite`);
    else if (ende && !['prellbock', 'rand', 'drehscheibe'].includes(k.art) && !scheibe.has(name)) fehler.push(`${name} (${k.x}, ${k.z}): Gleis endet ohne Prellbock`);
  }
  // one connected net: flood from the first track over shared nodes and the turntable
  const nachbarn = (g) => [g.von[0], g.nach[0]].map((k) => (scheibe.has(k) ? '*' : k));
  const an = {};
  for (const g of alle) for (const k of nachbarn(g)) (an[k] ||= []).push(g);
  const da = new Set(alle.slice(0, 1)), offen = [...da];
  while (offen.length) for (const k of nachbarn(offen.pop())) for (const g of an[k]) if (!da.has(g)) { da.add(g); offen.push(g); }
  for (const g of alle) if (!da.has(g)) fehler.push(`${g.id} ${ort(g)}: nicht mit dem Netz verbunden`);
  for (const g of alle) {
    const min = GRENZEN.radius[g.art === 'haupt' ? 'haupt' : 'sonst'];
    // a cubic arc is up to 2 % tighter than a true circle
    if (g.radius < min * 0.98) melde(g, `Radius ${g.radius.toFixed(0)} m, mindestens ${min}`);
    if (g.drehung > 90.5) melde(g, `dreht ${g.drehung.toFixed(0)} Grad, höchstens 90`);
    if (g.steigung > GRENZEN.steigung + 0.05) melde(g, `Steigung ${g.steigung.toFixed(1)} %`);
    if (GRENZEN.eben.includes(g.art) && g.steigung > 0.05) melde(g, `${g.art} ist nicht eben`);
  }
  const kreuzt = new Set((N.plan.kreuzungen || []).map((k) => [...k.kreuzt].sort().join()));
  for (let i = 0; i < alle.length; i++) for (let j = i + 1; j < alle.length; j++) {
    const A = alle[i], B = alle[j];
    if (nachbarn(A).some((k) => nachbarn(B).includes(k)) || kreuzt.has([A.id, B.id].sort().join())) continue;
    const c = schnitt(A, B);
    if (c && c.dy < GRENZEN.abstand - 0.01) (A.ausnahme || B.ausnahme ? hinweise : fehler).push(
      `${A.id} × ${B.id} (${Math.round(c.x)}, ${Math.round(c.z)}): kreuzen mit ${c.dy.toFixed(1)} m Höhenabstand ohne Eintrag in kreuzungen`);
  }
  return { fehler, hinweise };
}
