// Cutscenes, the part without graphics (Justin's concept: doku/zwischensequenzen.md, section 7): one clock for camera, words,
// comic panels and actions, tied to the music, and a memory that puts everything back when the scene ends or is skipped.
//
// A scene is plain data plus one building function (szene_stadt.js, szene_befehl.js, szene_goliath.js):
// {
//   id, dauer, marken: { name: seconds },    // every time may be a number or 'mark', 'mark+2', 'mark-0.5'
//   musik: 'thema' | null,                    // the clock follows this piece while it plays
//   kamera: [{ t, d, p, q, b, c, f, g, art, hand, roll }],   // from p to q, looking from b to c, lens f to g, from t on for d seconds
//   worte: [{ t, d, wer, text, blase }],      // subtitles (blase: a balloon in the picture instead)
//   seiten: [{ t, bis, felder: [{ form, t, bis, mal }], blick: [{ t, d, auf }] }],   // comic pages (szenencomic.js)
//   taten: [{ t, tu(c), immer }],             // once each, in order; immer: also when the scene is skipped
//   baue(c) -> { schritt(t, dt) }             // figures and props of this scene
// }
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const weich = (x) => { const k = klemm(x); return k * k * (3 - 2 * k); };
export const zwischen = (a, b, t) => klemm((t - a) / (b - a || 1e-6));     // how far t is from a to b, 0..1
export const puls = (t, a, b, rein = 0.3, raus = 0.3) => weich(Math.min((t - a) / rein, (b - t) / raus));   // up at a, down at b
// a living face without key frames: eyes that jump and rest, lids that blink, a mouth and a head that follow the words
const zahl = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export function blick(t, nr = 0, weit = 1) {   // {x, y}: small jumps every 0.7 to 2 seconds, still in between
  let s = 0, n = nr * 50; while (s + 0.7 + zahl(n) * 1.3 <= t) { s += 0.7 + zahl(n) * 1.3; n++; }
  const k = weich((t - s) / 0.07), a = (i, d) => (zahl(i * 3 + d) - 0.5) * (d ? 0.7 : 1.5) * weit, m = (d) => a(n - 1, d) + (a(n, d) - a(n - 1, d)) * k; return { x: m(0), y: m(1) };
}
export function blinzeln(t, nr = 0) { let s = 0, n = nr * 40; while (s + 2 + zahl(n) * 2.6 <= t) { s += 2 + zahl(n) * 2.6; n++; } return n === nr * 40 ? 0 : puls(t, s, s + 0.16, 0.06, 0.09); }
const LAUT = { a: [1, 0.2], e: [0.55, 0.8], i: [0.35, 1], o: [0.8, -0.7], u: [0.45, -1], y: [0.4, 0.7], m: [0, 0], b: [0, 0], p: [0, 0], f: [0.12, 0.2], v: [0.12, 0.2], w: [0.3, -0.9], l: [0.4, 0.2], r: [0.35, -0.4], t: [0.25, 0.4], s: [0.18, 0.7], h: [0.45, 0.1], n: [0.25, 0.3], d: [0.25, 0.3] };
export function sprechen(text, u) {   // u 0..1 of the spoken line -> { mund 0..1 open, breit -1 round … 1 wide, nick: the head goes with the stressed vowels }
  if (u <= 0 || u >= 1) return { mund: 0, breit: 0, nick: 0 }; const L = text.toLowerCase().replace(/[^a-z ]/g, ''), f = u * L.length, i = Math.floor(f), v = weich(f - i), w = (n) => LAUT[L[n]] || (L[n] === ' ' || !L[n] ? [0.04, 0] : [0.28, 0.1]), a = w(i), b = w(i + 1);
  let nick = 0; for (let n = Math.max(0, i - 5); n <= i; n++) if ('aeo'.includes(L[n]) && L[n - 2] === ' ' || n === 0) nick = Math.max(nick, puls(f, n, n + 5, 1.5, 3.4)); return { mund: a[0] + (b[0] - a[0]) * v, breit: a[1] + (b[1] - a[1]) * v, nick };
}
const ART = { linear: (x) => x, weich, rein: (x) => x * x, raus: (x) => 1 - (1 - x) * (1 - x), schnapp: (x) => 1 - Math.pow(1 - x, 4) };

export function zeit(w, marken = {}) {
  if (typeof w === 'number') return w;
  const m = /^([a-zäöü]+)\s*([+-]\s*[\d.]+)?$/i.exec(w || '');
  if (!m || !(m[1] in marken)) throw new Error('unknown time: ' + w);
  return marken[m[1]] + (m[2] ? parseFloat(m[2].replace(/\s/g, '')) : 0);
}

// all times as numbers, everything in order
export function loese(s) {
  const z = (w) => zeit(w, s.marken), nach = (L) => (L || []).slice().sort((a, b) => a.t - b.t);
  const mit = (L) => nach((L || []).map((e) => ({ ...e, t: z(e.t), ...(e.bis !== undefined ? { bis: z(e.bis) } : {}) })));
  const kamera = mit(s.kamera); kamera.forEach((k, i) => { if (k.d === undefined) k.d = (i + 1 < kamera.length ? kamera[i + 1].t : z(s.dauer)) - k.t; });
  return { ...s, dauer: z(s.dauer), kamera, worte: mit(s.worte), taten: mit(s.taten),
    seiten: mit(s.seiten).map((q) => ({ ...q, felder: (q.felder || []).map((f) => ({ ...f, t: z(f.t), bis: z(f.bis) })), blick: mit(q.blick) })) };
}

// mistakes as readable lines (tests, developer mode)
export function pruefe(roh) {
  const f = []; let s;
  try { s = loese(roh); } catch (e) { return [`${roh.id}: ${e.message}`]; }
  const p3 = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite), w = s.id;
  if (!s.kamera.length || s.kamera[0].t > 0) f.push(`${w}: no camera at the start`);
  s.kamera.forEach((k, i) => { if (!p3(k.p) || !p3(k.b) || (k.q && !p3(k.q)) || (k.c && !p3(k.c))) f.push(`${w}: camera ${i} needs p and b as [x, y, z]`); if (!(k.d > 0)) f.push(`${w}: camera ${i} has no length`); });
  s.worte.forEach((q, i) => {
    if (!q.text || q.text.length > 90) f.push(`${w}: line ${i} is empty or longer than 90 characters`);
    if (!(q.d >= Math.min(1.1, q.text.length / 22))) f.push(`${w}: line ${i} is too short to read`);
    const n = s.worte[i + 1]; if (n && !n.blase && !q.blase && q.t + q.d > n.t + 0.01) f.push(`${w}: line ${i} runs into the next one`);
    if (q.t + q.d > s.dauer + 0.01) f.push(`${w}: line ${i} runs past the end`);
  });
  for (const [i, q] of s.seiten.entries()) {
    q.felder.forEach((e, n) => { if (!(e.bis > e.t)) f.push(`${w}: page ${i}, panel ${n} has no length`); if (!Array.isArray(e.form) || e.form.length < 3) f.push(`${w}: page ${i}, panel ${n} has no shape`); });
    const live = q.felder.filter((e) => !e.mal).sort((a, b) => a.t - b.t); live.forEach((e, n) => { if (n && live[n - 1].bis > e.t + 0.01) f.push(`${w}: page ${i} has two moving 3D panels at once`); });
  }
  return f;
}

// the shot at time t: numbers only, the director puts them on the camera
export function einstellung(kamera, t) {
  let k = kamera[0], nr = 0; for (let i = 0; i < kamera.length && kamera[i].t <= t; i++) { k = kamera[i]; nr = i; }
  const x = (ART[k.art] || weich)(klemm((t - k.t) / k.d)), m = (a, b) => a.map((v, i) => v + ((b || a)[i] - v) * x);
  return { nr, p: m(k.p, k.q), b: m(k.b, k.c), f: k.f === undefined ? 50 : k.f + ((k.g === undefined ? k.f : k.g) - k.f) * x, roll: (k.roll || 0) * x, hand: k.hand || 0, x };
}

export const wort = (worte, t, blase = false) => { let w = null; for (const q of worte) if (!!q.blase === blase && t >= q.t && t < q.t + q.d) w = q; return w; };

// The clock. It runs with the frames; while music plays it is drawn to the music's own time, never backwards.
export class Uhr {
  constructor(dauer) { this.t = 0; this.dauer = dauer; }
  schritt(dt, musik = null) {
    let n = this.t + dt;
    if (musik !== null && Number.isFinite(musik)) { const d = musik - n; n = Math.abs(d) > 0.35 ? Math.max(this.t, musik) : Math.max(this.t, n + d * Math.min(1, dt * 4)); }
    this.t = Math.min(this.dauer, n); return this.t;
  }
  get aus() { return this.t >= this.dauer; }
}

// Everything a scene changes goes through here. zurueck() undoes it in reverse order, each step for itself: one that fails
// does not keep the others from being undone, and calling it twice does nothing.
export class Merker {
  constructor() { this.L = []; }
  setze(o, k, v) { const alt = o[k]; this.L.push(() => { o[k] = alt; }); o[k] = v; }
  bei(f) { this.L.push(f); }
  zurueck() { const fehler = []; while (this.L.length) { try { this.L.pop()(); } catch (e) { fehler.push(e); } } return fehler; }
}

// Runs the actions that are due, once each. Skipping runs only those marked immer that have not been run yet.
export class Taten {
  constructor(L) { this.L = L; this.i = 0; }
  bis(t, c) { while (this.i < this.L.length && this.L[this.i].t <= t) this.L[this.i++].tu(c); }
  rest(c) { for (; this.i < this.L.length; this.i++) if (this.L[this.i].immer) this.L[this.i].tu(c); }
}
