// Bilder von Oris Drachen ohne Spiel: node werkzeuge/drachenschau.mjs bild.png '[{"winkel":30,"weit":9}, …]' ["detail=0.2&stufe=niedrig"]
// winkel 0 = von vorn, 90 = von rechts; je Ansicht ein Feld, nebeneinander
import { createRequire } from 'node:module'; import http from 'node:http'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const rq = createRequire(import.meta.url), { chromium } = rq('playwright'), W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [aus, sicht, par = ''] = process.argv.slice(2);
const js = (await rq('esbuild').build({ entryPoints: [path.join(W, 'werkzeuge/drachenschau_seite.js')], bundle: true, format: 'esm', write: false, define: { ENTWICKLUNG: 'false' } })).outputFiles[0].text;
const srv = http.createServer((q, a) => { if (q.url.startsWith('/s.js')) { a.setHeader('content-type', 'text/javascript'); a.end(js); } else { a.setHeader('content-type', 'text/html'); a.end('<body style="margin:0;overflow:hidden"><canvas style="width:100vw;height:100vh;display:block"></canvas><script type="module" src="/s.js"></script>'); } }).listen(8092);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await b.newPage({ viewport: { width: +process.env.B || 800, height: +process.env.H || 600 } });
s.on('pageerror', (e) => console.error('Seitenfehler:', e.message)); s.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 1500)); });
await s.goto('http://localhost:8092/?' + par); await s.waitForFunction('window.__bereit === true', null, { timeout: 90000 }); const L = JSON.parse(sicht), teile = [];
for (const [i, v] of L.entries()) { await s.evaluate((x) => window.zeige(x), v); const f = `${aus}.${i}.png`; await s.screenshot({ path: f, timeout: 120000 }); teile.push(f); }
console.log('Dreiecke', await s.evaluate('window.dreiecke')); await b.close(); srv.close();
const { execFileSync } = await import('node:child_process'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...teile.flatMap((f) => ['-i', f]), ...(teile.length > 1 ? ['-filter_complex', `hstack=inputs=${teile.length}`] : []), '-frames:v', '1', '-update', '1', aus]); for (const f of teile) fs.unlinkSync(f);
