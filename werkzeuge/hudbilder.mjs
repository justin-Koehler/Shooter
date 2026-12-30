// Pictures of the HUD in its states with one page load:  node werkzeuge/hudbilder.mjs <folder> [names …]
// VOR="js" is run in the game before (s = __spiel), 'echt' shows what the game itself displays. BREIT/HOCH size, PAR="stadt=…&held=…", STUFE, TOUCH=1. The game is halted per picture, so the states stay put.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(0);
const [ordner = 'tests/bilder', ...nur] = process.argv.slice(2); fs.mkdirSync(ordner, { recursive: true });
const boss = (l, ph, teile, hitze) => `A.auftrittUhr = 0; A.boss({ g: { art: 'goliath', leben: ${l}, max: 100, a: {} }, name: 'Goliath', titel: 'AEGIS Siege Platform 01', grenzen: [0.7, 0.32], phase: ${ph}, zuletzt: 4, haltung: ${hitze}, haltungMax: 100, zustand: 'kampf', teile: ${teile} });`;
const L = (leben, panzer = 0) => `A.leben({ leben: ${leben}, max: 225, panzer: ${panzer}, panzerMax: 50, ausdauer: 1, ausdauerMax: 1 });`;
const W = (z, h, st) => `A.waffe({ zahl: ${z}, max: 36, hitze: ${h}, stufe: '${st}', knapp: ${z <= 6} });`;
const chips = (...c) => `A.chips(${JSON.stringify(c)});`, voll = chips({ a: 1 }, { a: 1 }, { a: 1, n: 2, max: 2 });
const BILD = {
  echt: '',
  kampf: `${L(225, 50)} A.zellen(3.6, 'laden'); ${chips({ a: 1 }, { a: 0.4, s: 5.2 }, { a: 1, n: 1, max: 2, t: 0.5 })} ${W(34, 0.5, 'warm')} A.mission(2, 'Last Stop'); A.ziel('Reach the crossing'); A.fortschritt(0.4); A.funk({ name: 'Mara', farbe: '#55E5B0' }, 'Two shields at the crossing, Jonas. Go around through the yard.', 'mara'); A.neben([{ heiss: true }, {}]);`,
  boss: `${L(96)} A.zellen(5, 'laden'); ${chips({ a: 1 }, { a: 1 }, { a: 0.3, s: 2.6, n: 0, max: 2, t: 0.3 })} ${W(5, 0.95, 'voll')} A.ziel('Destroy Goliath'); A.fortschritt(0.8); ${boss(52, 2, '{ schild: 0, antrieb: 300, kuehlung: 900 }', 64)} A.funk({ name: 'Commander Voss', farbe: '#ff4059' }, 'That platform has flattened better men than you, Keller. Stand down.', 'voss');`,
  bereit: `${L(30)} A.boss(null); A.zellen(6, 'bereit'); ${voll} ${W(20, 0.7, 'heiss')} A.funkUhr = 0.001;`,
  weiss: `${L(180)} A.zellen(3.4, 'aktiv'); ${voll} A.waffe({ zahl: '∞', max: 0, hitze: 1, stufe: 'weiss' }); A.rede('Engineer', 'Fall back to the train! He is burning white!', 9, '#ff4059');`,
  axt: `${L(225, 20)} A.redeUhr = 0.001; A.zellen(1, 'laden'); ${voll} A.waffe({ axt: true, kombo: 2, hitze: 0.8, stufe: 'heiss' }); A.neben([{}, { an: true }]);`,
  ruhig: `${L(225, 50)} A.zellen(2, 'laden'); ${voll} ${W(36, 0, 'kalt')} A.neben([{}, {}]); A.funkUhr = A.redeUhr = 0.001; A.ruhe.uhr = A.ruhe.missionUhr = 99; A.umfeld.feind = 1e9; A.umfeld.munition = 1;`,
  banner: `A.bossAuftritt({ g: { art: 'goliath' }, name: 'Goliath', titel: 'AEGIS Siege Platform 01' }); document.getElementById('auftritt').getAnimations({ subtree: true }).forEach((x) => { x.pause(); x.currentTime = 600; });`,
  riss: `A.bossAuftritt({ g: { art: 'goliath' }, name: 'Goliath', titel: 'AEGIS Siege Platform 01' }); document.getElementById('auftritt').getAnimations({ subtree: true }).forEach((x) => { x.pause(); x.currentTime = 1080; });`,
};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: +(process.env.BREIT || 1920), height: +(process.env.HOCH || 1080) }, hasTouch: !!process.env.TOUCH, isMobile: !!process.env.TOUCH });
let schlecht = 0; const melde = (t) => { schlecht++; console.log('  !!', t); };
s.on('pageerror', (e) => melde(e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) melde(m.text()); });
await s.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.__halt = false; const warte = []; window.requestAnimationFrame = (f) => (window.__halt ? (warte.push(f), 0) : r(f)); window.__weiter = () => { window.__halt = false; warte.splice(0).forEach((f) => r(f)); }; });
await s.goto(`http://localhost:${srv.address().port}/?auto=1&modus=platz&stufe=${process.env.STUFE || 'niedrig'}&intro=0&${process.env.PAR || ''}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.waitForTimeout(+(process.env.WARTE || 4000));
if (process.env.VOR) { await s.evaluate(`(async () => { const s = window.__spiel; ${process.env.VOR} })()`); await s.waitForTimeout(+(process.env.DANACH || 2500)); }
if (nur[0] === 'echt') { await s.screenshot({ path: path.join(ordner, (process.env.NAME || 'echt') + '.png'), timeout: 120000 }); await b.close(); srv.close(); process.exit(schlecht ? 1 : 0); }
await s.evaluate(() => { window.__halt = true; const A = window.__spiel.anzeige; A.ruhe.regung(); A.welle(null); A.bannerUhr = 0.001; });
for (const [n, js] of Object.entries(BILD)) {
  if (nur.length && !nur.includes(n)) continue;
  await s.evaluate(`(() => { const A = window.__spiel.anzeige; ${n === 'ruhig' ? '' : 'A.ruhe.uhr = A.ruhe.missionUhr = 0; A.umfeld.feind = 5;'} ${js} ${js} A.schritt(0.02); if (A.funkVoll) { A.e['funk-text'].textContent = A.funkVoll; } })()`);
  await s.waitForTimeout(n === 'banner' || n === 'riss' ? 60 : 900);
  await s.screenshot({ path: path.join(ordner, n + '.png'), timeout: 120000 }); console.log(n);
  if (n === 'riss' || n === 'banner') await s.evaluate(`(() => { const A = window.__spiel.anzeige; A.schritt(9); })()`);
}
await b.close(); srv.close(); if (schlecht) process.exit(1);
