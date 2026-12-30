// The sounds of a cutscene as a file: node werkzeuge/szenenton.mjs goliath out.webm [port]
// Plays the scene's deeds in real time without pictures and records what the game's own sound machine makes of them.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [sz, ziel, port = '7300'] = process.argv.slice(2), W = process.cwd(), typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, a) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(W) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(+port);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), s = await b.newPage({ viewport: { width: 320, height: 180 } });
s.on('pageerror', (e) => console.log('!! ' + e.message));
await s.goto(`http://localhost:${port}/?auto=1&stadt=brooklyn&stufe=niedrig&wetter=trocken&physik=0&zeit=gold&intro=0`); await s.waitForFunction('window.__bereit===true', null, { timeout: 400000 });
const daten = await s.evaluate(async (sz) => {
  const S = window.__spiel, R = S.regie; await R.lade(S.SZENEN[sz]); window.requestAnimationFrame = () => 0; await new Promise((r) => setTimeout(r, 400));
  const k = S.klang || R.d.klang; k.start(); await k.ctx.resume(); if (R.d.musik.schnitt) R.d.musik.schnitt(); await new Promise((r) => setTimeout(r, 1500));
  const m = k.ctx.createMediaStreamDestination(); k.master.connect(m); const rec = new MediaRecorder(m.stream, { audioBitsPerSecond: 160000 }), teile = []; rec.ondataavailable = (e) => teile.push(e.data); const zu = new Promise((r) => { rec.onstop = r; });
  const v = R.vorrat.get(sz), s = v.s; v.c.musik = { schnitt() {} }; v.c.M = { bei() {}, setze() {} }; rec.start(); const t0 = performance.now(); for (const q of s.taten) setTimeout(() => { try { q.tu(v.c); } catch (e) { console.log(e.message); } }, q.t * 1000 - (performance.now() - t0));
  await new Promise((r) => setTimeout(r, s.dauer * 1000)); rec.stop(); await zu; const f = new FileReader(); return new Promise((r) => { f.onload = () => r(f.result); f.readAsDataURL(new Blob(teile)); });
}, sz);
fs.writeFileSync(ziel, Buffer.from(daten.split(',')[1], 'base64')); await b.close(); srv.close(); console.log(sz, 'sound done');
