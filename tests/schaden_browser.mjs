// Schaden am Körper der Gegner statt Balken: vier Stufen, nur Bild. Im echten Spiel mit eigener Uhr.
//   STUFE=kartoffel|niedrig|mittel|hoch HELD=patch|ori node tests/schaden_browser.mjs   BILDER=1 legt tests/bilder/schaden_*.png ab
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
const par = process.argv[2] || 'stadt=brooklyn&modus=frei', bilder = !!process.env.BILDER;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +process.env.DPR || 1 }), fehler = [];
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('Konsole: ' + m.text().slice(0, 600)); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; }; performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=${process.env.HELD || 'patch'}&stufe=${process.env.STUFE || 'mittel'}&${par}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => {
  window.__uhr = performance.now(); const S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); };
  // laufe(Sekunden, { feuer, vor, seit, tasten }): so lange spielen
  window.laufe = (sek, e = {}) => { const E = S.eingabe; for (let t = 0; t < sek; t += 1 / 60) { E.aktiv = true; E.feuer = !!e.feuer; E.tasten.clear(); for (const k of e.tasten || []) E.tasten.add(k); window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); if (e.je) e.je(); } E.feuer = false; E.tasten.clear(); };
  S.bild.schlag = () => {};   // das Comic-Standbild läuft nach gezeichneten Bildern ab, hier wird kaum gezeichnet
  window.druck = (...n) => { for (const x of n) S.eingabe.einmal.add(x); };
  window.P = () => S.heldenspiel.aktiv;
  window.schau = (x, y, z) => { const k = S.spieler.k, a = S.spieler.augeY; S.spieler.gier = Math.atan2(k.x - x, k.z - z); S.spieler.nick = Math.atan2(y - a, Math.hypot(x - k.x, z - k.z)); };
});
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
// Mittlere Helligkeit des gezeichneten Bilds: ein einziges NaN im Shader macht nach dem Leuchten alles schwarz
const hell = () => s.evaluate(() => { const S = __spiel, r = S.bild.r, g = r.getContext(); window.__malen = true; laufe(1 / 60); window.__malen = false; const c = document.createElement('canvas'); c.width = 64; c.height = 36; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2]; return n / (64 * 36 * 3); });
const bild = async (n) => { if (!bilder) return; await s.evaluate(() => { window.__malen = true; laufe(1 / 60, window.__halte || {}); window.__malen = false; }); await s.screenshot({ path: path.join(wurzel, `tests/bilder/schaden_${n}.png`), timeout: 180000 }); };
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
let schlecht = 0; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, mehr); };

const E = (f, a) => s.evaluate(f, a);
let r = await E(() => { laufe(0.5); const S = __spiel; S.gefecht.raeume(); laufe(0.1); const H = S.heldenspiel && S.heldenspiel.aktiv; if (H && H.sen) H.sen.pause = 99;   // Oris Sen darf hier nicht picken
  window.halt = (sek) => laufe(sek, { je: () => { S.gefecht.held.leben = S.gefecht.held.max; for (const [g, q] of window.fest || []) { Object.assign(g.k, q.k); g.gier = q.gier; g.az = 'marsch'; g.tempo = 0; } } });
  const L = window.L = S.gefecht.stelleAuf(['trooper', 'trooper', 'trooper', 'trooper'], { weit: 11, ruhig: true }); laufe(0.2);
  const k = S.spieler.k, gi = S.spieler.gier, vx = -Math.sin(gi), vz = -Math.cos(gi); window.fest = new Map(); L.forEach((g, i) => { const w = [8, 9.5, 11, 14][i], q = [-2.4, -0.7, 1.3, 3.8][i]; g.k.x = k.x + vx * w - vz * q; g.k.z = k.z + vz * w + vx * q; g.gier = Math.atan2(g.k.x - k.x, g.k.z - k.z); fest.set(g, { k: { x: g.k.x, y: g.k.y, z: g.k.z }, gier: g.gier }); });
  const B = S.gefecht.bild.bilder, U = (g) => B.get(g.nr).o.userData; halt(0.3); const vor = L.map((g) => [U(g).stufeS, U(g).schaden, g.a.tempo, g.a.kopf]);
  L.forEach((g, i) => { if (i) { g.ruestung = 0; g.nackt = true; } g.leben = g.max * [1, 0.55, 0.3, 0.12][i]; }); const leben = L.map((g) => g.leben); halt(1);
  return { vor, da: L.map((g) => [U(g).stufeS, +U(g).schaden.toFixed(1)]), knochen: L.map((g) => { const K = U(g).knochen; K.update(); return +K.boneMatrices[(K.bones.length - 1) * 16].toFixed(1); }), leben: L.every((g, i) => g.leben === leben[i]), werte: L.every((g, i) => g.a.tempo === vor[i][2] && g.a.kopf === vor[i][3]), rechts: L.map((g) => B.get(g.nr).o.teil.schulter_r.visible) }; });
pruef('Vier Stufen am Körper, Werte bleiben', r.vor.every((q) => q[0] === 0 && q[1] === 0) && r.da.map((q) => q[0]).join() === '0,1,2,3' && r.knochen.join() === '0,1,2,3' && r.leben && r.werte && r.rechts.join() === 'true,true,true,false', JSON.stringify(r));
pruef('Bild ist nicht schwarz', (await hell()) > 25); await bild('im_spiel');
r = await E(() => { const S = __spiel, o = S.gefecht.bild.bilder.get(L[3].nr).o; let aus = 0, an = 0; laufe(3, { je: () => { fest.forEach((q, g) => Object.assign(g.k, q.k)); S.gefecht.held.leben = S.gefecht.held.max; o.userData.lampen.visible ? an++ : aus++; } }); L[3].leben = L[3].max; halt(1); const heil = [o.userData.schaden, o.teil.schulter_r.visible, o.userData.lampen.visible]; return { aus, an, heil }; });
pruef('Visier flackert nur kurz, geheilt ist er wieder ganz', r.aus > 5 && r.an > r.aus * 2 && r.heil.join() === '0,true,true', JSON.stringify(r));
r = await E(() => { const S = __spiel; S.gefecht.raeume(); fest.clear(); laufe(0.2); const L = S.gefecht.stelleAuf(['trooper', 'drifter', 'crawler'], { weit: 9, ruhig: true }); laufe(0.2); const B = S.gefecht.bild.bilder, neu = B.get(L[0].nr).o.userData.schaden; for (const g of L) g.leben = g.max * 0.3; laufe(0.8); return { neu, s: L.map((g) => { const b = B.get(g.nr); return b && +b.o.userData.schaden.toFixed(1); }) }; });
pruef('Wiederverwendete Figur ist heil, Hollow bekommt violette Risse', !r.neu && r.s[0] === 2 && r.s[1] === 7 && r.s[2] === 7, JSON.stringify(r));
pruef('Keine Fehler in der Konsole', !fehler.length, [...new Set(fehler)].slice(0, 4).join('\n'));
await b.close(); srv.close(); process.exit(schlecht ? 1 : 0);
