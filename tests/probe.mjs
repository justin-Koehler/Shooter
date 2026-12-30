// Spielprobe: startet einen Modus, lässt einen einfachen Automaten zielen und schießen und schreibt mit, was passiert.
//   node tests/probe.mjs "modus=wellen&welle=3" [Sekunden] [Bildname]
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end('fehlt'); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream');
  fs.createReadStream(p).pipe(a);
}).listen(0);
const par = process.argv[2] || 'modus=wellen', sekunden = parseInt(process.argv[3] || '60'), name = process.argv[4] || 'probe';
const breit = parseInt(process.env.BREIT || '1280'), hoch = parseInt(process.env.HOCH || '720');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: breit, height: hoch }, hasTouch: !!process.env.TOUCH, isMobile: !!process.env.TOUCH });
const fehler = [];
s.on('pageerror', (e) => fehler.push('Seitenfehler: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('Konsole: ' + m.text()); });
await s.goto(`http://localhost:${srv.address().port}/?auto=1&stufe=${process.env.STUFE || 'niedrig'}&${par}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
// Automat: dreht sich zum nächsten Roboter (oder zur Marke) und hält den Abzug; läuft auf Marken zu.
await s.evaluate(`(() => {
  const S = window.__spiel, sp = S.spieler;
  const unsterblich = ${process.env.STERBLICH ? 'false' : 'true'};
  window.__auto = setInterval(() => {
    if (S.lauf.pause) { if (S.menue.seite === 'gabe') { const b = document.querySelector('#m-gabe button'); if (b) b.click(); } return; }   // card menus: take the first one
    if (unsterblich && S.gefecht.held.leben < 40) S.gefecht.held.leben = 100;
    const k = sp.k, G = S.gefecht.schlacht.gegner;
    let ziel = null, nd = 1e9;
    for (const g of G) { const d = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (d < nd) { nd = d; ziel = { x: g.k.x, y: g.k.y + g.a.h * (g.art === 'koloss' ? 0.66 : 0.6), z: g.k.z }; } }
    const dinge = S.gefecht.dinge.liste;
    if (!ziel) for (const d of dinge) if (d.ziel) { ziel = { x: d.x, y: 1.2, z: d.z }; nd = Math.hypot(d.x - k.x, d.z - k.z); break; }
    S.eingabe.feuer = !!ziel && nd < 90;
    let lauf = null;
    if (!ziel || nd > 60) { const m = S.lauf.marke; if (m) lauf = { x: m[0], z: m[1] }; for (const d of dinge) if (!d.ziel) { lauf = { x: d.x, z: d.z }; break; } if (ziel && nd > 60) lauf = ziel; }
    const blick = ziel && nd < 90 ? ziel : lauf;
    if (blick) { const dx = blick.x - k.x, dz = blick.z - k.z; sp.gier = Math.atan2(-dx, -dz); if (ziel && blick === ziel) sp.nick = Math.atan2(ziel.y - (k.y + 1.66), Math.hypot(dx, dz)); else sp.nick = 0; }
    // laufen: einfach versetzen (der Automat prüft Regeln, nicht die Beinarbeit)
    if (lauf && blick === lauf) { const dx = lauf.x - k.x, dz = lauf.z - k.z, d = Math.hypot(dx, dz); if (d > 1) { const w = Math.min(d, 1.4); k.x += dx / d * w; k.z += dz / d * w; } }
    S.eingabe.einmal.add('weiter');
  }, 100);
})()`);
const t0 = Date.now();
let bild = 0;
while (Date.now() - t0 < sekunden * 1000) {
  await s.waitForTimeout(5000);
  const z = await s.evaluate(`(() => { const S = window.__spiel, L = S.lauf, G = S.gefecht; const a = {}; for (const g of G.schlacht.gegner) a[g.art] = (a[g.art] || 0) + 1;
    return { uhr: +S.uhr.toFixed(1), fps: S.fps && +S.fps.toFixed(1), leben: Math.round(G.held.leben), gegner: a, geschosse: G.schlacht.geschosse.length, roboter: L.roboter, punkte: L.punkte,
      welle: L.wellen ? L.wellen.welle : L.platz && L.platz.welle, mission: L.kampagne && (L.kampagne.mission + 1) + '/' + (L.kampagne.schrittNr + 1) + ' ' + L.kampagne.zustand, ziel: document.getElementById('auftrag-text').textContent, pause: L.pause, seite: S.menue.seite, fehler: window.__fehler || null }; })()`);
  console.log(JSON.stringify(z));
  if (process.env.BILDER && (++bild % parseInt(process.env.BILDER) === 0)) await s.screenshot({ path: path.join(wurzel, 'tests/bilder', `${name}${bild}.png`) });
}
await s.screenshot({ path: path.join(wurzel, 'tests/bilder', name + '.png') });
for (const f of fehler) console.log('  !!', f);
await b.close(); srv.close();
if (fehler.length) { console.log(`FEHLGESCHLAGEN: ${fehler.length} Fehler`); process.exit(1); }
console.log('Probe in Ordnung');
