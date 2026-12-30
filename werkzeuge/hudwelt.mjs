// Pictures of the HUD in the running game, with an own clock (fast: only the pictures are drawn):
//   node werkzeuge/hudwelt.mjs <folder> <hero> [names …]     BREIT/HOCH size, TOUCH=1 phone, STUFE quality, WO="x,z,gier"
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); });
await new Promise((r) => srv.listen(0, r));
const [ordner, held = 'funke', ...nur] = process.argv.slice(2), wo = (process.env.WO || '-160,30,-2.6').split(',').map(Number); fs.mkdirSync(ordner, { recursive: true });
// name → what happens before the picture; S = game, laufe(seconds, { feuer, tasten })
const SZENEN = {
  erkunden: 'laufe(2.5, { tasten: ["KeyW"] }); laufe(6)',
  bereit: 'S.gefecht.held.leben = S.gefecht.held.max; laufe(1.2, { feuer: true }); laufe(0.2)',
  kampf: 'laufe(0.3); const L = S.gefecht.stelleAuf("trooper", { weit: 13, ruhig: true }); S.gefecht.held.leben = S.gefecht.held.max * 0.6; druck("kraft"); laufe(0.1, { tasten: ["KeyE"] }); laufe(1.6, { feuer: true })',
  not: 'S.gefecht.held.leben = S.gefecht.held.max * 0.18; S.gefecht.held.ruhe = -99; S.gefecht.held.panzer = 0; laufe(1.4, { feuer: true }); laufe(0.1)',
};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: +(process.env.BREIT || 1920), height: +(process.env.HOCH || 1080) }, hasTouch: !!process.env.TOUCH, isMobile: !!process.env.TOUCH });
let schlecht = 0; const melde = (t) => { schlecht++; console.log('  !!', t.slice(0, 300)); };
s.on('pageerror', (e) => melde(e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) melde(m.text()); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; }; performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?${process.env.PAR || 'stadt=brooklyn&karte=gross&modus=offen'}&auto=1&stufe=${process.env.STUFE || 'mittel'}&held=${held}&intro=0`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(([held, wo]) => {
  window.__uhr = performance.now(); const S = window.S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); };
  window.laufe = (sek, e = {}) => { const E = S.eingabe; for (let t = 0; t < sek; t += 1 / 60) { E.aktiv = true; E.feuer = !!e.feuer; E.tasten.clear(); for (const k of e.tasten || []) E.tasten.add(k); window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); } E.feuer = false; E.tasten.clear(); };
  window.druck = (...n) => { for (const x of n) S.eingabe.einmal.add(x); }; S.bild.schlag = () => {}; window.__start = [held, wo];
}, [held, wo]);
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
await s.evaluate(() => { const [held, wo] = window.__start, o = S.offen; if (o && o.an) { Object.assign(o.w.s.fertig, { first: 1, sekunden: 1 }); o.w.s.gesagt.los = 1; o._frei(true); o.spaeter.length = 0; } if (S.heldId !== held) S.waehleHeld(held); S.spieler.setzeOrt(wo[0], wo[1], wo[2], 0.4); laufe(1.5); });
for (const [n, js] of Object.entries(SZENEN)) {
  if (nur.length && !nur.includes(n)) continue;
  await s.evaluate(`(() => { ${js}; window.__malen = true; laufe(1 / 60); window.__malen = false; })()`);
  await s.waitForTimeout(400); await s.evaluate(() => { for (const a of document.getAnimations()) if (a.transitionProperty) a.finish(); }); await s.waitForTimeout(200); await s.screenshot({ path: path.join(ordner, `${held}_${n}.png`), timeout: 180000 }); console.log(held, n);
}
await b.close(); srv.close(); if (schlecht) process.exit(1);
