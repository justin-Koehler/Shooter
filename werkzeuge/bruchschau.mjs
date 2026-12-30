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
  nah_hydrant: { k: [31.4, 1.7, 34.2, 28.8, 1.5, 31.4], tu: [['hydrant', 28.8, 31.4, 'schuss']], t: [0, 2] },
  nah_fenster: { k: [-6.6, 1.8, 51.6, -11, 1.7, 51.4], tu: [['schaufenster', -11, 51, 'schuss']], t: [0, 0.3] },
  nah_holztuer: { k: [-6.8, 1.7, 55.4, -11, 1.5, 55], tu: [['holztuer', -11, 55, 'axt']], t: [0, 0.3] },
  nah_metalltuer: { k: [30, 1.7, 34.6, 26, 1.3, 33.4], tu: [['metalltuer', 26, 33, 'hitze']], t: [0, 2.5] },
  nah_marktstand: { k: [-5, 1.8, 62.2, -9.6, 1.2, 60], tu: [['marktstand', -9.6, 60, 'knall']], t: [0, 0.35] },
  nah_automat: { k: [36, 1.7, 18.6, 32.2, 1.1, 17.5], tu: [['automat', 32, 17, 'axt']], t: [0, 1.5] },
  nah_loescher: { k: [41.8, 1.7, 39.6, 43, 1, 43.4], tu: [['loescher', 43, 43.4, 'schuss']], t: [0, 0.9] },
  nah_stromkasten: { k: [28.6, 1.7, 30.4, 27.8, 1, 27.2], tu: [['stromkasten', 27.6, 27, 'axt']], t: [0, 1.6] },
  nah_laterne: { k: [36, 1.8, 46, 37, 2, 38], tu: [['laterne', 36, 38, 'knall', { x: 1, y: 0, z: 0 }]], t: [0, 0.6] },
  nah_tonnen: { k: [35, 1.7, 34.6, 31.8, 0.9, 32], tu: [], stoss: [31.9, 0.2, 32.9, 3, 9], t: [0, 0.45] },
  halb: { k: [31.6, 1.8, 35.5, 26.6, 1.2, 30.6], halb: [['metalltuer', 26, 33], ['stromkasten', 27.6, 27], ['hydrant', 28.8, 31.4]], t: [0.4] },
};
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p)) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(0);
fs.mkdirSync(ziel, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 1280, height: 720 } }); let schlecht = 0;
s.on('pageerror', (e) => { schlecht++; console.log('!!', e.stack.slice(0, 500)); }); s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) { schlecht++; console.log('!!', m.text().slice(0, 900)); } });
await s.goto(`http://localhost:${srv.address().port}/?auto=1&stadt=brooklyn&stufe=${process.env.STUFE || 'hoch'}&skala=fest&wetter=trocken&${process.env.PAR || ''}`);
await s.waitForFunction('window.__bereit === true && window.__spiel.physik !== null', null, { timeout: 240000 });
await s.evaluate(() => { window.requestAnimationFrame = () => 0; for (const e of document.body.children) if (e.id !== 'bild' && e.tagName !== 'SCRIPT') e.style.visibility = 'hidden'; });
await s.waitForTimeout(600);
for (const [n, z] of Object.entries(SZENEN)) {
  if (nur && !nur.split(',').includes(n)) continue;
  await s.evaluate((z) => {
    const S = window.__spiel, k = S.kamera, B = S.bruch.d.bruch; S.bruch.neu(); S.gefecht.physik.leeren('teile'); S.bruch.schritt(0.001);
    Object.assign(S.spieler.k, { x: z.k[0], y: 0.14, z: z.k[2] }); k.position.set(z.k[0], z.k[1], z.k[2]); k.lookAt(z.k[3], z.k[4], z.k[5]); k.updateMatrixWorld(); S.schuss.halter.visible = false;
    const finde = ([art, x, y]) => B.liste.filter((o) => o.art === art).sort((a, b) => Math.hypot(a.x - x, a.z - y) - Math.hypot(b.x - x, b.z - y))[0];
    for (const t of z.tu || []) { const o = finde(t), l = Math.hypot(o.x - z.k[0], o.z - z.k[2]); B.treffe(o.id, 9999, t[3], t[4] || { x: (o.x - z.k[0]) / l, y: 0.2, z: (o.z - z.k[2]) / l }, 999); }
    for (const t of z.halb || []) { const o = finde(t); B.treffe(o.id, (o.A.leben || 0) * 0.5, 'axt', null, 60); }
    window.__t = 0; window.__stoss = z.stoss;
  }, z);
  for (const [i, t] of z.t.entries()) {
    const info = await s.evaluate(([t, z]) => {
      const S = window.__spiel, h = 1 / 60; let max = 0, sum = 0, n = 0;
      while (window.__t < t) { window.__t += h; if (window.__stoss) { S.gefecht.physik.stoss(...window.__stoss, 0); window.__stoss = null; } if (z.dampf && Math.abs(window.__t - z.dampf) < h / 2) S.bruch.d.bruch.knall(28.8, 0.5, 31.4, 3, 0); S.gefecht.physik.schritt(h); S.gefecht.pbild.schritt(S.gefecht.physik, h); const a = performance.now(); S.bruch.schritt(h); const d = performance.now() - a; max = Math.max(max, d); sum += d; n++; }
      const v = S.kamera.position.clone(); S.himmel.schritt(0.016, S.kamera, v); S.bild.wirkung.sonne.stark = 0; S.bild.wirkung.treffer = 0; S.bild.wirkung.not = 0;
      const R = S.bild.r.info.render, L = S.bruch.bild, zaehl = (an) => { for (const m of [L.fest, L.glas]) m.visible = an; S.bild.zeichne(0.016); return [R.calls, R.triangles]; };
      const ohne = zaehl(false), mit = zaehl(true); S.bild.zeichne(0.001);
      return { rechnen_ms: n ? [+(sum / n).toFixed(3), +max.toFixed(2)] : 0, aufrufe: [ohne[0], mit[0]], dreiecke: [ohne[1], mit[1]], stuecke: L.lose.length, koerper: S.gefecht.physik.teile.length, wolken: L.lebend, bild: document.getElementById('bild').toDataURL('image/jpeg', 0.92) };
    }, [t, z]);
    fs.writeFileSync(path.join(ziel, `${n}${i || ''}.jpg`), Buffer.from(info.bild.split(',')[1], 'base64')); delete info.bild; console.log(n, t + ' s', JSON.stringify(info));
  }
}
await b.close(); srv.close(); if (schlecht) process.exit(1);
