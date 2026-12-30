// Records a cutscene picture by picture (slow machine, smooth film): node werkzeuge/szenenfilm.mjs stadt out.mp4 [fps] [port] [from] [to] [width]
// from/to in seconds: a long scene in parts at the same time; a part has to begin where a comic page or a shot begins.
// The film of the first start gets its music; the others are silent (their sounds are made live in the game).
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [sz, ziel, fps = '20', port = '7100', von = '0', bis = '999', breit = '1280'] = process.argv.slice(2), W = process.cwd(), F = +fps, typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, a) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(W) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(+port);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await b.newPage({ viewport: { width: +breit, height: Math.round(+breit * 9 / 16) } });
s.on('pageerror', (e) => console.log('!! ' + e.message));
await s.goto(`http://localhost:${port}/?auto=1&stadt=brooklyn&stufe=hoch&skala=fest&wetter=trocken&physik=0&zeit=gold&intro=0`); await s.waitForFunction('window.__bereit===true', null, { timeout: 400000 });
const dauer = await s.evaluate(async ([sz, von]) => {
  const S = window.__spiel, R = S.regie; await R.lade(S.SZENEN[sz]); await R.lade(S.SZENEN.befehl); window.requestAnimationFrame = () => 0; await new Promise((r) => setTimeout(r, 500));
  R._musik = () => null; for (const e of document.body.children) if (['menue', 'hud'].includes(e.id)) e.style.visibility = 'hidden';
  S.spieler.setzeOrt(...(sz === 'goliath' ? [39.6, 34.2, -2.0, 0.2] : [-1, 53, 1.5, 0.15])); const K = S.kamera, P = S.spieler; K.position.set(P.k.x, 1.85, P.k.z); K.rotation.set(0.06, P.gier, 0, 'YXZ'); K.fov = 74; K.updateProjectionMatrix();
  R.spiele(S.SZENEN[sz], {}); R.hinweis = 0; if (von > 0) { while (R.taten.i < R.s.taten.length && R.s.taten[R.taten.i].t < von) { try { R.s.taten[R.taten.i].tu(R.v.c); } catch (e) { /* sound only */ } R.taten.i++; } S.bild.schlagUhr = 0; R.uhr.t = von; } return S.SZENEN[sz].dauer;
}, [sz, +von]);
const mus = sz === 'stadt' && von === '0' && bis === '999' ? ['-ss', von, '-i', 'musik/thema.mp3', '-shortest', '-c:a', 'aac', '-b:a', '160k'] : [];
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', ...mus, '-c:v', 'libx264', '-crf', '21', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ziel], { stdio: ['pipe', 'inherit', 'inherit'] });
const n = Math.floor((Math.min(dauer, +bis) - +von) * F) - (+bis < dauer ? 0 : 1), t0 = Date.now();
for (let i = 0; i < n; i++) {
  const an = await s.evaluate(([dt, sz]) => {
    const S = window.__spiel, R = S.regie, K = S.kamera, P = S.spieler, t = R.uhr.t;
    if (sz === 'goliath' && t < 4.6) { const q = (P.beben || 0) * 0.05; P.beben = 0; K.position.set(P.k.x, 1.85, P.k.z); K.rotation.set(0.06 + Math.sin(t * 71) * q, P.gier + Math.sin(t * 53) * q, 0, 'YXZ'); }
    if (S.bild.schlagPause > 0) S.bild.schlagPause = Math.max(0, S.bild.schlagPause); R.hinweis = 0; R.bildlauf(dt); return R.an;
  }, [1 / F, sz]);
  if (!an) break; const j = await s.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(j)) await new Promise((r) => ff.stdin.once('drain', r));
  if (i % 60 === 0) console.log(sz, i + '/' + n, Math.round((Date.now() - t0) / 1000) + ' s');
}
ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await b.close(); srv.close(); console.log(sz, 'done');
