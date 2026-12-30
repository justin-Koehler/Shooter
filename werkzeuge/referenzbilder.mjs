// Pictures of the reference scene (quelle/referenz.js, doku/artbible.md section 23):
//   node werkzeuge/referenzbilder.mjs <folder> [views,…] [sonne|schatten|riss] [silhouette]     views: alle, helden, riss, funke, …
// BREIT=1280 width, STUFE=hoch, SKALA=2 pixels per point. TUN='…' runs in the page first (p = the game, R = the scene), for trying places.
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [ziel = '/tmp/referenz', nur = 'alle', licht = 'sonne', schwarz = ''] = process.argv.slice(2), b0 = +(process.env.BREIT || 1280), h0 = Math.round(b0 * 9 / 16);
const typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p)) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(0);
fs.mkdirSync(ziel, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await b.newPage({ viewport: { width: b0, height: h0 }, deviceScaleFactor: +(process.env.SKALA || 1) });
s.on('pageerror', (e) => console.log('!!', e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) console.log('!!', m.text().slice(0, 900)); });
await s.goto(`http://localhost:${srv.address().port}/?modus=referenz&stadt=brooklyn&zeit=gold&intro=0&warm=0&physik=0&skala=fest&wetter=trocken&stufe=${process.env.STUFE || 'hoch'}`);
await s.waitForFunction('window.__bereit === true && window.__spiel.referenz.bereit', null, { timeout: 150000 });
// the game's own loop stands still, every picture is asked for: fast on a software renderer
await s.evaluate(() => { const raf = window.requestAnimationFrame; window.__halt = []; window.requestAnimationFrame = (f) => { window.__halt.push(f); return 0; }; window.__raf = raf; }); await s.waitForTimeout(400);
await s.evaluate(async ([licht, schwarz, tun]) => { const p = window.__spiel, R = p.referenz; R.licht = licht; R.silhouette(!!schwarz); if (tun) await new Function('p', 'R', tun)(p, R); }, [licht, schwarz, process.env.TUN || '']);
for (const n of nur.split(',')) {
  const info = await s.evaluate((n) => { const p = window.__spiel, L = window.__halt; p.referenz.zeige(n); const I = p.bild.r.info; for (let i = 0; i < 3; i++) { const f = L.splice(0); I.autoReset = false; I.reset(); window.__jetzt = (window.__jetzt || performance.now()) + 40; f.forEach((q) => q(window.__jetzt)); } I.autoReset = true; return { aufrufe: I.render.calls, dreiecke: I.render.triangles }; }, n);
  const url = await s.evaluate(() => { window.__spiel.bild.zeichne(0.001); return document.getElementById('bild').toDataURL('image/jpeg', 0.93); }); fs.writeFileSync(`${ziel}/${n}_${licht}${schwarz ? '_schwarz' : ''}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, JSON.stringify(info));
}
await b.close(); srv.close();
