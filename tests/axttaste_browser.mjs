// V mit der Axt im echten Spiel und echten Tasten: nur Axt erlaubt (erster Kampf in Mission 02), Axthaltung (Taste 2), Gewehr.
//   node tests/axttaste_browser.mjs    BILDER=1 legt Bilder in tests/bilder/axttaste_*.png ab. Ende 1 bei Fehlern
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a);
}).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 1280, height: 720 } }), fehler = [];
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('Konsole: ' + m.text().slice(0, 300)); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; }; performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=funke&stufe=${process.env.STUFE || 'mittel'}&stadt=brooklyn&modus=frei`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => {
  window.__uhr = performance.now(); const S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); };
  S.bild.schlag = () => {};
  window.laufe = (sek) => { for (let t = 0; t < sek; t += 1 / 60) { S.eingabe.aktiv = true; window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); } };
});
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
const E = (f, a) => s.evaluate(f, a), lauf = (t) => E((t) => laufe(t), t);
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
const bild = async (n) => { if (!process.env.BILDER) return; await E(() => { window.__malen = true; laufe(1 / 60); window.__malen = false; }); await s.screenshot({ path: path.join(wurzel, `tests/bilder/axttaste_${n}.png`), timeout: 180000 }); };
let schlecht = 0; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, mehr); };
await lauf(0.5);
await E(() => { const S = __spiel, k = S.spieler.k; window.__ort = [k.x, k.y, k.z, S.spieler.gier]; });
const stell = (waffen, leben) => E(([w, l]) => {
  const S = __spiel, k = S.spieler.k; S.gefecht.raeume(); [k.x, k.y, k.z, S.spieler.gier] = __ort; k.vy = 0; S.spieler.nick = 0; S.lauf.waffen = w; laufe(1);
  const g = window.g = S.gefecht.stelleAuf('crawler', { weit: 1.8, ruhig: true })[0]; if (l) g.leben = l; laufe(0.1); S.spieler.gier = Math.atan2(k.x - g.k.x, k.z - g.k.z); return g.leben;
}, [waffen, leben]);
const rest = () => E(() => Math.max(0, g.leben)), hand = () => E(() => ({ axt: __spiel.schuss.axt.visible, gewehr: __spiel.schuss.gelenk.visible }));
const V = async (halten, n) => { await s.keyboard.down('KeyV'); await lauf(halten); if (n) { await bild(n); n = await hand(); } await s.keyboard.up('KeyV'); await lauf(0.7); return n; };

let vor = await stell('axt'); await lauf(0.3); await V(0.05); let r = await rest();
pruef('Nur Axt: V antippen erledigt den Crawler', vor > 0 && r === 0, `${vor} -> ${r}`);
vor = await stell('axt', 900); let h = await V(1, 'halten'); r = await rest();
pruef('Nur Axt: V halten ist der Melt Strike', vor - r >= 130, `${vor} -> ${r}`);
pruef('… mit der Axt in der Hand, ohne Gewehr', h.axt && !h.gewehr, JSON.stringify(h));
h = await hand(); pruef('… danach wieder Axthaltung', h.axt && !h.gewehr, JSON.stringify(h)); await bild('danach');
vor = await stell('axt', 900); await E(() => { __spiel.eingabe.feuer = true; laufe(0.05); __spiel.eingabe.feuer = false; laufe(0.6); }); r = await rest();
pruef('Nur Axt: Linksklick schlägt wie bisher', r < vor, `${vor} -> ${r}`);
await stell('axt'); r = await E(() => { const n = __spiel.brenner ? __spiel.brenner.ladungen : 0; __spiel.eingabe.einmal.add('super'); __spiel.eingabe.einmal.add('kraft'); laufe(0.3); return { weiss: !!(__spiel.brenner && __spiel.brenner.weiss), n }; });
pruef('Nur Axt: White Heat bleibt gesperrt', !r.weiss, JSON.stringify(r));
vor = await stell('keine', 900); await V(0.05); r = await rest(); pruef('Leere Hände: V schlägt nicht', r === vor, `${vor} -> ${r}`);
await E(() => { __spiel.eingabe.einmal.clear(); });
vor = await stell('alle', 900); await s.keyboard.press('Digit2'); await lauf(0.6); h = await V(0.05); r = await rest(); let q = await hand();
pruef('Axthaltung mit Taste 2: V antippen trifft', r < vor && q.axt && !q.gewehr, `${vor} -> ${r} ${JSON.stringify(q)}`);
vor = await stell('alle', 900); h = await V(1, 'taste2'); r = await rest(); pruef('Axthaltung mit Taste 2: V halten', vor - r >= 130 && h.axt && !h.gewehr, `${vor} -> ${r} ${JSON.stringify(h)}`);
vor = await stell('alle', 900); await s.keyboard.press('Digit1'); await lauf(0.6); h = await V(0.05, 'gewehr'); r = await rest(); q = await hand();
pruef('Gewehr: V schlägt wie bisher, danach Gewehr in der Hand', r < vor && h.axt && h.gewehr && q.gewehr && !q.axt, `${vor} -> ${r} ${JSON.stringify([h, q])}`);
// Justin, 30.12., 18:23: „einmal hatte er zwei äxte“
await stell('alle', 900); await s.keyboard.press('Digit1'); await lauf(1); await E(() => { __spiel.eingabe.zweit = true; laufe(0.3); }); await s.keyboard.down('KeyV'); await lauf(0.05); await s.keyboard.up('KeyV');
r = await E(() => { let flog = 0, doppelt = 0; for (let i = 0; i < 60; i++) { laufe(1 / 60); const w = __spiel.axtwurf(); if (w) { flog++; if (__spiel.schuss.axt.visible) doppelt++; } } __spiel.eingabe.zweit = false; return { flog, doppelt }; }); pruef('Fliegt die Axt, ist die Hand leer', r.flog > 0 && r.doppelt === 0, JSON.stringify(r));
await lauf(1.5); r = await E(() => { const f = __spiel.selbstfigur(); return { ruecken: f.fig.teil.axt.visible, hand: f.axt.visible }; }); pruef('Schulterblick: eine Axt, in der Hand', !r.ruecken && r.hand, JSON.stringify(r));
pruef('Keine Fehlermeldung', !fehler.length, fehler.slice(0, 3).join(' | '));
await b.close(); srv.close(); process.exit(schlecht ? 1 : 0);
