// Portraits of all enemies with their names: node werkzeuge/gegnerbilder.mjs <folder> [kinds, comma separated]
// STUFEN=1: every kind in its four states of damage side by side (stufen.jpg)
// Writes one picture per enemy and an overview (gegner-mit-namen.png).
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GEGNER_LISTE } from '../quelle/gegnerliste.js';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), esbuild = require('esbuild');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ziel = path.resolve(process.argv[2] || 'gegnerbilder');
const nur = process.argv[3] ? process.argv[3].split(',') : GEGNER_LISTE.map((g) => g.art);
fs.mkdirSync(ziel, { recursive: true });
const js = (await esbuild.build({ entryPoints: [path.join(wurzel, 'werkzeuge/gegnerbilder_seite.js')], bundle: true, format: 'esm', write: false, logLevel: 'error' })).outputFiles[0].text;
const srv = http.createServer((q, a) => {
  if (q.url.startsWith('/s.js')) { a.setHeader('content-type', 'text/javascript'); a.end(js); } else if (q.url.startsWith('/figuren.fig')) a.end(fs.readFileSync(path.join(wurzel, 'modelle/figuren.fig'))); else if (q.url.startsWith('/schrift')) a.end(fs.readFileSync(path.join(wurzel, 'schrift/barlow-condensed-latin-900-italic.woff2')));
  else { a.setHeader('content-type', 'text/html'); a.end(q.url.startsWith('/leer') ? '' : '<body style="margin:0;overflow:hidden"><canvas style="display:block;width:100vw;height:100vh"></canvas><script type="module" src="/s.js"></script>'); }
}).listen(0);
const ort = `http://localhost:${srv.address().port}`, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 640, height: 720 }, deviceScaleFactor: 2 });
s.on('pageerror', (e) => console.error('Seitenfehler:', e.message));
await s.goto(ort); await s.waitForFunction('window.__bereit === true', null, { timeout: 120000 });
if (process.env.STUFEN) {
  await s.setViewportSize({ width: 300, height: 340 }); await s.evaluate('window.groesse()'); const Z = [];
  for (const art of nur) { const R = []; for (const leben of [1, 0.55, 0.3, 0.12]) { const e = await s.evaluate(([a, l]) => window.zeige(a, { leben: l, hoch: 0.1 }), [art, leben]); R.push({ n: e.name, b: 'data:image/jpeg;base64,' + (await s.screenshot({ type: 'jpeg', quality: 88 })).toString('base64') }); } Z.push(R); }
  const u = await b.newPage({ viewport: { width: 1860, height: 800 } }); await u.setContent(`<style>body{margin:0;padding:12px;background:#14112b;display:grid;grid-template-columns:1fr 1fr;gap:12px;font:700 20px sans-serif;color:#fff}div{display:grid;grid-template-columns:repeat(4,1fr);gap:3px}b{grid-column:span 4}img{width:100%;display:block}</style>` + Z.map((R) => `<div><b>${R[0].n}: heil, 55 %, 30 %, 12 %</b>${R.map((q) => `<img src="${q.b}">`).join('')}</div>`).join(''));
  await u.waitForTimeout(400); await u.screenshot({ path: path.join(ziel, 'stufen.jpg'), type: 'jpeg', quality: 88, fullPage: true }); await b.close(); srv.close(); process.exit(0);
}
const liste = [];
for (const art of nur) { const gross = art === 'goliath' && nur.length > 1; await s.setViewportSize({ width: gross ? 1300 : 640, height: 720 }); await s.evaluate('window.dispatchEvent(new Event("resize"))'); await s.waitForTimeout(100);
  const e = await s.evaluate((a) => { window.groesse && window.groesse(); return window.zeige(a); }, art), bild = await s.screenshot({ path: path.join(ziel, art + '.png') }); liste.push({ ...e, gross, bild: 'data:image/png;base64,' + bild.toString('base64') }); console.log(art, e.hoehe + ' m'); }
const u = await b.newPage({ viewport: { width: 1640, height: 800 }, deviceScaleFactor: 2 }); await u.goto(ort + '/leer');
await u.setContent(`<!doctype html><style>@font-face{font-family:B;src:url(${ort}/schrift)}body{margin:0;padding:20px;background:#14112b;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;font-family:B}figure{margin:0;position:relative;border-radius:14px;overflow:hidden}figure.g{grid-column:span 4}img{display:block;width:100%}
figcaption{padding:10px 16px 12px;background:#2b2659;color:#fff;font-size:42px;line-height:1;text-transform:uppercase}.g figcaption{font-size:72px}small{display:block;font-size:20px;color:#ffd28a;margin-top:2px}</style>`
  + liste.map((e) => `<figure class="${e.gross ? 'g' : ''}"><img src="${e.bild}"><figcaption>${e.name}<small>${e.familie} · ${String(e.hoehe).replace('.', ',')} m</small></figcaption></figure>`).join(''));
await u.evaluate('document.fonts.ready'); await u.waitForTimeout(500); await u.screenshot({ path: path.join(ziel, 'gegner-mit-namen.png'), fullPage: true });
await b.close(); srv.close();
