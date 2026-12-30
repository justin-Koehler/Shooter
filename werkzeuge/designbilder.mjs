// Pictures of HUD and menu in many states with one page load (design work):
//   node werkzeuge/designbilder.mjs <folder> [names …]     STUFE=niedrig|mittel|hoch  PAR="stadt=…"  TOUCH=1  BREIT/HOCH
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a);
}).listen(0);
const [ordner = 'tests/bilder', ...nur] = process.argv.slice(2);
fs.mkdirSync(ordner, { recursive: true });
const breit = +(process.env.BREIT || 1280), hoch = +(process.env.HOCH || 720);
const menue = (s) => `(() => { const m = window.__spiel.menue; m.el.querySelector('[data-a="${s}"]').click(); })()`;
const A = 'const S = window.__spiel, A = S.anzeige;';
// menu states need a page that starts in the menu, HUD states one that starts in a game
const geste = (g) => `(() => { const B = window.__spiel.buehne; B.spiele('${g}'); B.geste.t = 1.3; })()`;
const BILDER = {
  helm: ['m', geste('helm')], russ: ['m', geste('russ')], zelle: ['m', geste('zelle')], ventil: ['m', geste('ventil')], riss: ['m', geste('riss')],
  menue: ['m', ''], helden: ['m', menue('helden')], spielen: ['m', menue('spielen')], sammlung: ['m', menue('sammlung')], credits: ['m', menue('credits')], neues: ['m', menue('neues')], zugang: ['m', menue('zugang')], einstellungen: ['m', menue('einstellungen')], kampagne: ['m', `window.__spiel.menue.zeige('kampagne')`],
  gaben: ['m', `window.__spiel.menue.gaben([{ id: 'a', name: 'Hot Barrel', text: 'Fire rounds hit 15 % harder' }, { id: 'b', name: 'Second Wind', text: 'Heal 10 for every robot' }, { id: 'c', name: 'Long Slide', text: 'Slides go 30 % further' }], 4); window.__spiel.menue.zeige('gabe')`],
  ende: ['m', `window.__spiel.menue.ende({ titel: 'Extracted', wort: 'Level', welle: 12, punkte: 48250, roboter: 164, rekord: true, nochmal: 'infinity', mehr: [['Bosses', 2], ['Best combo', 18], ['Time', '11:42']], werte: { combo: 18, kopf: 70, bosse: 2, sekunden: 702, raus: true }, gaben: ['Hot Barrel', 'Long Slide ×2'] }); window.__spiel.menue.zeige('ende')`],
  hud: ['s', ''],
  kampf: ['s', `(() => { ${A} S.gefecht.held.leben = 62; A.treffer(true, false); A.markerUhr = 9; A.funk({ name: 'Mara', farbe: '#4ff0b4' }, 'Two shields at the crossing, Jonas. Go around through the yard.');  A.zellen(3.6, 'laden'); A.ziel('Reach the crossing'); A.weg(0.4, 46); })()`],
  adern: ['s', `(() => { ${A} S.adernTest = true; S.spieler.k.x = 0; S.spieler.gier = 0; S.spieler.nick = 0.12; })()`],
  bereit: ['s', `(() => { ${A} S.gefecht.held.leben = 20; S.gefecht.held.panzer = 0; A.zellen(6, 'bereit'); A.banner('Fracture opens', 'Hold the crossing', 99, 'super'); })()`],
};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let schlecht = 0;
await Promise.all(['m', 's'].map(async (art) => {
  const L = Object.entries(BILDER).filter(([n, v]) => v[0] === art && (!nur.length || nur.includes(n)));
  if (!L.length) return;
  const s = await b.newPage({ viewport: { width: breit, height: hoch }, hasTouch: !!process.env.TOUCH, isMobile: !!process.env.TOUCH });
  const melde = (t) => { schlecht++; console.log('  !!', t); };
  s.on('pageerror', (e) => melde(e.message));
  s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) melde(m.text()); });
  await s.goto(`http://localhost:${srv.address().port}/?${art === 's' ? 'auto=1&modus=platz&' : ''}stufe=${process.env.STUFE || 'niedrig'}&intro=0&${process.env.PAR || ''}`);
  await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
  await s.waitForTimeout(3000);
  for (const [n, [, js]] of L) {
    if (art === 'm') await s.evaluate(`window.__spiel.menue.zeige('haupt', false)`);
    if (js) await s.evaluate(js);
    await s.waitForTimeout(1500);
    await s.screenshot({ path: path.join(ordner, n + '.png'), timeout: 120000 });
    console.log(n);
  }
}));
await b.close(); srv.close();
if (schlecht) process.exit(1);
