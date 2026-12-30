// Zerstörbare Umgebung ansehen und messen: node werkzeuge/bruchschau.mjs <ordner> [szene,szene]
// Lädt Brooklyn einmal, zerbricht je Szene etwas, rechnet einige Bilder weiter und nimmt sie auf. Zeigt Zeichenaufrufe und Rechenzeit.
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [ziel = '/tmp/bruch', nur = ''] = process.argv.slice(2);
// Kamera [x, y, z, Blick x, y, z]; tu: [Art, Ort x, z, Quelle] zerbricht das nächste Ding dieser Art; t: Sekunden bis zum Bild
const SZENEN = {
  heil: { k: [38, 1.9, 24, 28, 1.6, 27], tu: [], t: [0] },
  hydrant: { k: [33.4, 1.8, 36.2, 28.8, 1.7, 31.4], tu: [['hydrant', 28.8, 31.4, 'schuss']], t: [0.3, 2.5] },
  dampf: { k: [35, 1.8, 38, 28.8, 1.9, 31.4], tu: [['hydrant', 28.8, 31.4, 'schuss']], dampf: 1.2, t: [2.4] },
  bodega: { k: [-3.2, 1.8, 55.5, -11, 1.7, 55.5], tu: [['schaufenster', -11, 58, 'schuss'], ['schaufenster', -11, 51, 'schuss'], ['holztuer', -11, 55, 'axt'], ['marktstand', -9.6, 60, 'knall']], t: [0.25, 3] },
  station: { k: [38.5, 1.9, 21.5, 31.5, 1.2, 19.5], tu: [['automat', 32, 17, 'axt'], ['loescher', 32, 24, 'schuss']], t: [0.3, 2] },
  strom: { k: [28.4, 1.8, 30.4, 27.8, 1, 27.2], tu: [['stromkasten', 27.6, 27, 'axt']], t: [0.3, 1.5] },
  laterne: { k: [36, 1.8, 46, 37, 1.6, 38], tu: [['laterne', 36, 38, 'knall', { x: 1, y: 0, z: 0 }]], t: [0.45, 1.4] },
  lager: { k: [32, 1.8, 34.5, 25.5, 1.3, 33.4], tu: [['metalltuer', 26, 33, 'hitze']], t: [0.2, 2.5] },
  // Nahaufnahmen je Ding: vorher und nachher
  nah_hydrant: { k: [31.4, 1.7, 34.2, 28.8, 1.5, 31.4], tu: [['hydrant', 28.8, 31.4, 'schuss']], t: [0, 0.6, 4] },
  nah_fenster: { k: [-6.6, 1.8, 51.6, -11, 1.7, 51.4], schuesse: ['schaufenster', -11, 51, 2], spaeter: [1.3, 'schaufenster', -11, 51, { x: -1, y: 0.1, z: 0.2 }], film: 4.2, durch: 'sprung', tu: [], t: [0.2] },
  nah_scheibe: { k: [-6.6, 1.8, 51.6, -11, 1.7, 51.4], tu: [['schaufenster', -11, 51, 'axt']], t: [0.12, 0.5, 2.5] },
  nah_holztuer: { k: [-6.8, 1.7, 55.4, -11, 1.5, 55], stufen: ['holztuer', -11, 55, [20, 40, 40, 60]], tu: [], t: [0, 0.4, 0.8, 1.2, 1.6] },
  nah_metalltuer: { k: [30, 1.7, 34.6, 26, 1.3, 33.4], stufen: ['metalltuer', 26, 33, [15, 35, 30, 40]], tu: [], t: [0, 0.4, 0.8, 1.2, 1.7, 3] },
  nah_marktstand: { k: [-5, 1.8, 62.2, -9.6, 1.2, 60], tu: [['marktstand', -9.6, 60, 'knall']], t: [0, 0.35, 1.5] },
  nah_feuer: { k: [-5, 1.8, 62.2, -9.6, 1.2, 60], brenn: ['marktstand', -9.6, 60], tu: [], t: [1.5] },
  nah_automat: { k: [36, 1.7, 18.6, 32.2, 1.1, 17.5], tu: [['automat', 32, 17, 'axt']], t: [0, 0.3, 1.5] },
  nah_loescher: { k: [41.8, 1.7, 39.6, 43, 1, 43.4], tu: [['loescher', 43, 43.4, 'schuss']], t: [0, 0.4, 1.6, 5] },
  nah_stromkasten: { k: [28.6, 1.7, 30.4, 27.8, 1, 27.2], tu: [['stromkasten', 27.6, 27, 'axt']], t: [0, 0.25, 1.6] },
  nah_laterne: { k: [36, 1.8, 46, 37, 2, 38], tu: [['laterne', 36, 38, 'knall', { x: 1, y: 0, z: 0 }]], t: [0, 0.9, 1.4, 2.4] },
  nah_tonnen: { k: [35, 1.7, 34.6, 31.8, 0.9, 32], tu: [], stoss: [31.9, 0.2, 32.9, 3, 9], fund: 'katze', t: [0, 0.45, 1] },
  nah_falle: { k: [31.4, 1.7, 34.2, 28.4, 1.2, 29.5], tu: [['hydrant', 28.8, 31.4, 'schuss']], spaeter: [4, 'stromkasten', 27.6, 27], film: 7, t: [4.4, 4.8] },
  nah_bogen: { k: [33.4, 1.75, 28.6, 28.8, 2.1, 31.4], tu: [['hydrant', 28.8, 31.4, 'schuss']], t: [2.5] },
  nah_lampe: { k: [39.6, 1.5, 41.4, 38.6, 0.9, 38], tu: [['laterne', 36, 38, 'knall', { x: 1, y: 0, z: 0 }]], t: [0.9, 2.4] },
  nah_goliath: { k: [34.6, 1.7, 37.4, 28.6, 2.2, 29.8], vorlauf: ['hydrant', 28.8, 31.4, 8], boss: [28.4, 29.2], tu: [], spaeter: [0.9, 'stromkasten', 27.6, 27], film: 6, t: [1, 1.7, 3] },
  nah_dampf: { k: [33.4, 1.75, 28.6, 28.8, 2.1, 31.4], tu: [['hydrant', 28.8, 31.4, 'schuss']], dampf: 3, film: 5, t: [2.5, 3.6] },
  nah_alarm: { k: [-1.2, 1.5, 45.4, -3.7, 0.9, 38.6], tu: [], alarm: [-3.4, 0.9, 40.6], t: [0.1, 0.3, 0.5] },
  halb: { k: [31.6, 1.8, 35.5, 26.6, 1.2, 30.6], halb: [['metalltuer', 26, 33], ['stromkasten', 27.6, 27], ['hydrant', 28.8, 31.4]], t: [0.4] },
};
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
// FILM=4: statt der Standbilder 4 Sekunden Film je Szene, 24 Bilder je Sekunde, nach 0,5 s geht es los
const film = +process.env.FILM || 0;
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p)) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(0);
fs.mkdirSync(ziel, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: film ? { width: 960, height: 540 } : { width: 1280, height: 720 } }); let schlecht = 0;
s.on('pageerror', (e) => { schlecht++; console.log('!!', e.stack.slice(0, 500)); }); s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) { schlecht++; console.log('!!', m.text().slice(0, 900)); } });
if (film) await s.addInitScript(() => { window.AudioContext = window.webkitAudioContext = function () { return window.__ton || new OfflineAudioContext(2, 4800, 48000); }; });
await s.goto(`http://localhost:${srv.address().port}/?auto=1&stadt=brooklyn&stufe=${process.env.STUFE || 'hoch'}&skala=fest&wetter=trocken&${process.env.PAR || ''}`);
await s.waitForFunction('window.__bereit === true && window.__spiel.physik !== null', null, { timeout: 240000 });
await s.evaluate(() => { window.requestAnimationFrame = () => 0; for (const e of document.body.children) if (e.id !== 'bild' && e.tagName !== 'SCRIPT') e.style.visibility = 'hidden'; });
await s.waitForTimeout(600);
for (const [n, z] of Object.entries(SZENEN)) {
  if (nur && !nur.split(',').some((q) => q === n || (q.endsWith('*') && n.startsWith(q.slice(0, -1))))) continue;
  if (film) { z.vor = 0.5; z.t = Array.from({ length: Math.round((z.film || film) * 24) }, (_, i) => i / 24); }
  await s.evaluate((z) => {
    const S = window.__spiel, k = S.kamera, B = S.bruch.d.bruch; S.bruch.neu(); S.gefecht.physik.leeren('teile'); S.bruch.schritt(0.001);
    Object.assign(S.spieler.k, { x: z.k[0], y: 0.14, z: z.k[2] }); k.position.set(z.k[0], z.k[1], z.k[2]); k.lookAt(z.k[3], z.k[4], z.k[5]); k.updateMatrixWorld(); S.schuss.halter.visible = false;
    const finde = ([art, x, y]) => B.liste.filter((o) => o.art === art).sort((a, b) => Math.hypot(a.x - x, a.z - y) - Math.hypot(b.x - x, b.z - y))[0];
    window.__plan = []; const V = z.vor || 0, los = (f) => V ? window.__plan.push([V, f]) : f();
    for (const t of z.tu || []) { const o = finde(t), l = Math.hypot(o.x - z.k[0], o.z - z.k[2]); los(() => B.treffe(o.id, 9999, t[3], t[4] || { x: (o.x - z.k[0]) / l, y: 0.2, z: (o.z - z.k[2]) / l }, 999)); }
    for (const t of z.halb || []) { const o = finde(t); B.treffe(o.id, (o.A.leben || 0) * 0.5, 'axt', null, 60); }
    window.__t = 0; window.__stoss = V ? null : z.stoss; if (V && z.stoss) los(() => { window.__stoss = z.stoss; });
    if (z.stufen) { const o = finde(z.stufen); z.stufen[3].forEach((w, i) => window.__plan.push([V + 0.05 + i * (V ? 0.7 : 0.4), () => { const d = { x: -Math.sin(o.a), y: 0, z: -Math.cos(o.a) }; if (o.A.schmilzt) B.treffe(o.id, 0, 'hitze', d, w); else { B.e.push({ typ: 'spur', art: 'schuss', o, x: o.x + Math.sin(o.a) * 0.06, y: o.y + 0.8 + i * 0.35, z: o.z + 0.3 - i * 0.2 }); B.treffe(o.id, w, 'knall', d); } }])); }
    if (z.schuesse) { const o = finde(z.schuesse); for (let i = 0; i < z.schuesse[3]; i++) (V ? (f) => window.__plan.push([V + i * 0.35, f]) : (f) => f())(() => B.schuss(o.id, 5, { x: -1, y: 0, z: 0 }, { x: o.x + 0.06, y: 1.5 + i * 0.5, z: o.z - 0.5 + i * 0.9 })); }
    if (z.alarm) los(() => B.beruehrt(...z.alarm));
    if (z.brenn) los(() => B.zuende(finde(z.brenn)));
    if (z.spaeter) { const o = finde(z.spaeter.slice(1)); window.__plan.push([V + z.spaeter[0], () => B.treffe(o.id, 999, z.durch || 'axt', z.spaeter[4] || { x: 0, y: 0, z: -1 })]); }
    if (z.fund) window.__plan.push([V + 0.1, () => { const q = S.gefecht.physik.dinge.find((k) => k.art === 'tonne' && Math.hypot(k.x - 31.6, k.z - 31.8) < 3); if (q) S.bruch.oeffneTonne(q, z.fund); }]);
    window.__plan.sort((a, b) => a[0] - b[0]);
  }, z);
  await s.evaluate((z) => {
    const S = window.__spiel, B = S.bruch.d.bruch, finde = ([art, x, y]) => B.liste.filter((o) => o.art === art).sort((a, b) => Math.hypot(a.x - x, a.z - y) - Math.hypot(b.x - x, b.z - y))[0];
    window.__schritt = (h) => { S.gefecht.physik.schritt(h); S.gefecht.pbild.schritt(S.gefecht.physik, h); const a = performance.now(); S.bruch.schritt(h); return performance.now() - a; };
    if (z.vorlauf) { B.treffe(finde(z.vorlauf).id, 999, 'schuss', { x: -0.5, y: 0.2, z: -0.8 }); for (let i = 0; i < z.vorlauf[3] * 60; i++) window.__schritt(1 / 60); }
    if (z.boss) { S.gefecht.raeume(); const g = S.gefecht.setze('goliath', z.boss[0], z.boss[1]); g.boss.arena = null; g.boss.zustand = 'kampf'; g.boss.naechster = 0.4; window.__schritt = (h) => { S.gefecht.held.leben = S.gefecht.held.max; S.gefecht.schritt(h); const a = performance.now(); S.bruch.schritt(h); return performance.now() - a; }; }
  }, z);
  if (film) await s.evaluate((n) => {   // one suspension per picture; the sound clock and the pictures cannot drift apart
    for (let i = setInterval(() => {}, 1e9); i > 0; i--) clearInterval(i);   // the music keeps to the old context: off
    const S = window.__spiel, K = S.gefecht.klang; for (const k of Object.keys(K)) if (K[k] instanceof AudioNode || K[k] instanceof AudioBuffer) delete K[k]; K.ctx = null; K._zuletzt = {}; S.bruch.ton = new S.bruch.ton.constructor(K);
    const c = window.__ton = new OfflineAudioContext(2, Math.ceil(n * 2000 + 2000), 48000); K.start(); K.laut(0.8); window.__da = Array.from({ length: n }, (_, i) => new Promise((ja) => c.suspend(i / 24).then(ja))); window.__ende = c.startRendering();
  }, z.t.length);
  for (const [i, t] of z.t.entries()) {
    if (film) await s.evaluate((i) => window.__da[i], i);
    const info = await s.evaluate(([t, z]) => {
      const S = window.__spiel, h = 1 / 60; let max = 0, sum = 0, n = 0;
      while (window.__t < t) { window.__t += h; while (window.__plan.length && window.__plan[0][0] <= window.__t) window.__plan.shift()[1](); if (window.__stoss) { S.gefecht.physik.stoss(...window.__stoss, 0); window.__stoss = null; } if (z.dampf && Math.abs(window.__t - z.dampf) < h / 2) S.bruch.d.bruch.knall(28.8, 0.5, 31.4, 3, 0); const d = window.__schritt(h); max = Math.max(max, d); sum += d; n++; }
      const v = S.kamera.position.clone(); S.himmel.schritt(0.016, S.kamera, v); S.bild.wirkung.sonne.stark = 0; S.bild.wirkung.treffer = 0; S.bild.wirkung.not = 0;
      const R = S.bild.r.info.render, L = S.bruch.bild, zaehl = (an) => { for (const m of [L.fest, L.glas]) m.visible = an; S.bild.zeichne(0.016); return [R.calls, R.triangles]; };
      const ohne = z.vor ? 0 : zaehl(false), mit = z.vor ? 0 : zaehl(true); S.bild.zeichne(z.vor ? 1 / 24 : 0.001);
      return { rechnen_ms: n ? [+(sum / n).toFixed(3), +max.toFixed(2)] : 0, aufrufe: [ohne[0], mit[0]], dreiecke: [ohne[1], mit[1]], stuecke: L.lose.length, koerper: S.gefecht.physik.teile.length, wolken: L.lebend, bild: document.getElementById('bild').toDataURL('image/jpeg', 0.92) };
    }, [t, z]);
    if (film) await s.evaluate(() => { window.__ton.resume(); });
    fs.writeFileSync(path.join(ziel, film ? `${n}-${String(i).padStart(4, '0')}.jpg` : `${n}${i || ''}.jpg`), Buffer.from(info.bild.split(',')[1], 'base64')); delete info.bild; if (!film) console.log(n, t + ' s', JSON.stringify(info));
  }
  if (film) {
    const wav = await s.evaluate(async () => { const b = await window.__ende, L = b.getChannelData(0), R = b.getChannelData(1), a = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { a[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; a[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; } const u = new Uint8Array(a.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); });
    fs.writeFileSync(path.join(ziel, n + '.pcm'), Buffer.from(wav, 'base64'));   // s16le, 48 kHz, stereo
  }
}
await b.close(); srv.close(); if (schlecht) process.exit(1);
