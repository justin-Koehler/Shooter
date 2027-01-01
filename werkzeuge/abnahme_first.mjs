// Pictures of Mission 1 "First Response" for the acceptance (section 19): the same eleven moments on each graphics tier.
//   node werkzeuge/abnahme_first.mjs [ziel] [stufe …]      (needs Playwright; without a graphics card slow: use WARTEN)
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(import.meta.dirname, '..');
const [ziel = 'tests/bilder/first', ...nur] = process.argv.slice(2);
const stufen = nur.length ? nur : ['kartoffel', 'niedrig', 'mittel', 'hoch'];
const typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a);
}).listen(0);
// [name, mission step, stand at, look at, pitch (+ up)]
const BLICKE = [
  ['02-spind', 1, [36.5, 49.5], [32.9, 49], -0.1],
  ['03-wache', 2, [27, 33], [40, 52], 0.15],
  ['04-weg', 2, [9, 32], [6, 16], -0.02],
  ['05-unfall', 3, [12, 18], [2.4, 10], -0.05],
  ['06-brand', 4, [7.5, 14.5], [2.4, 10], -0.1],
  ['07-tuer', 7, [4.2, 9.8], [2.4, 10], -0.15],
  ['08-last', 8, [4.2, 9.8], [2.4, 10], -0.15],
  ['09-tragen', 9, [9, 15], [2.4, 10], -0.1],
  ['10-ruhe', 11, [13, 21], [3, 11], -0.08],
  ['11-letzter-moment', 16, [27, 30.6], [20.9, 30.2], 0.33],
];
fs.mkdirSync(ziel, { recursive: true });
const NUR = process.env.NUR;   // e.g. NUR=1[01] takes only these pictures again
const WARTEN = +(process.env.WARTEN || 8000);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const stufe of stufen) {
  const fehler = new Set();
  const seite = async (neu) => {
    const s = await b.newPage({ viewport: { width: 1280, height: 720 } });
    s.on('pageerror', (e) => fehler.add(e.message));
    s.on('console', (m) => { if ((m.type() === 'error' && !/404|Failed to load/.test(m.text())) || /GL_INVALID/.test(m.text())) fehler.add(m.text()); });
    await s.goto(`http://localhost:${srv.address().port}/?auto=1&modus=offen&karte=gross&stadt=brooklyn&stufe=${stufe}${neu ? '&neu=1' : ''}`);
    await s.waitForFunction('window.__bereit === true', null, { timeout: 400000 });
    return s;
  };
  const foto = (s, name) => s.screenshot({ path: path.join(ziel, `${name}-${stufe}.png`), timeout: 300000 });
  let s;
  if (!NUR || new RegExp(`^(${NUR})`).test('01-intro')) { s = await seite(true); await s.waitForTimeout(+(process.env.INTRO || WARTEN)); await foto(s, '01-intro'); await s.close(); }
  s = await seite(false);
  await s.evaluate(() => window.__spiel.offen.starteMission('first', { hier: true }));
  await s.waitForTimeout(3000);
  let bisher = 0;
  for (const [name, schritt, von, zu, nick] of BLICKE.filter(([n]) => !NUR || new RegExp(`^(${NUR})`).test(n))) {
    await s.evaluate(([bisher, schritt, von, zu, nick]) => {
      const p = window.__spiel, o = p.offen, K = p.lauf.kampagne;
      // what the skipped steps would have brought into the world
      for (const q of K.M[0].schritte.slice(bisher, schritt)) { if (q.waffen) p.lauf.waffen = q.waffen; for (const e of [].concat(q.ereignis || [])) o.ereignis(e, true); }
      K._beginne(schritt);
      p.spieler.setzeOrt(von[0], von[1], Math.atan2(von[0] - zu[0], von[1] - zu[1]), 0.3); p.spieler.nick = nick;
    }, [bisher, schritt, von, zu, nick]);
    bisher = schritt;
    await s.waitForTimeout(WARTEN); await foto(s, name);
    console.log(stufe, name, await s.evaluate(() => { const p = window.__spiel, i = p.bild.r.info; return JSON.stringify({ schritt: p.lauf.kampagne?.schrittNr, aufrufe: i.render.calls, dreiecke: i.render.triangles }); }));
  }
  console.log(stufe, 'Fehler:', [...fehler].join(' | ') || 'keine');
  await s.close();
}
await b.close(); srv.close();
