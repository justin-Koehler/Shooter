// Any mode in the real game, faster than real time: own clock, nothing drawn, a simple automaton walks, aims and shoots.
//   node tests/schnell.mjs "stadt=brooklyn&modus=aegis" [minutes of play] [sterblich]     prints a line whenever goal or enemies change; exit 1 on errors
//   ENDE="JS expression" stops when it is true (S = window.__spiel), STEHT=1 only stands there (do they hurt?), BILD=name draws one picture at the end into tests/bilder
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a);
}).listen(0);
const par = process.argv[2] || 'modus=aegis', minuten = parseFloat(process.argv[3] || '10'), sterblich = process.argv[4] === 'sterblich';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 960, height: 540 } });
const fehler = [];
s.on('pageerror', (e) => fehler.push('page: ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
s.on('console', (m) => { if (m.type() === 'log' && process.env.LOG) console.log('log', m.text().slice(0, 900)); if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('console: ' + m.text()); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance);
  window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; };
  performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&stufe=${process.env.STUFE || 'niedrig'}&${par}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => { window.__uhr = performance.now(); window.__malen = window.__spiel.bild.zeichne; window.__spiel.bild.zeichne = () => {}; });
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
let z, t = 0;
while (t < minuten * 60 && !fehler.length) {
  z = await s.evaluate(([sterblich, ende, steht]) => {
    const S = window.__spiel, sp = S.spieler, M = window.__m = window.__m || { t: 0, alt: '', tode: 0, weg: 0, leben: 0 }, zeilen = [], fertig = ende ? new Function('S', 'return ' + ende) : () => false;
    for (let i = 0; i < 300; i++) {
      window.__uhr += 1000 / 30; const f = window.__raf; window.__raf = null; f(window.__uhr); M.t += 1 / 30;
      const G = S.gefecht, H = G.held, k = sp.k, A = {};
      M.weg += Math.max(0, M.leben - H.leben); M.leben = H.leben;
      for (const g of G.schlacht.gegner) A[g.art] = (A[g.art] || 0) + 1;
      const zeile = [document.getElementById('auftrag-text').textContent, JSON.stringify(A), S.lauf.tot ? 'DOWN' : ''].join(' | ');
      if (zeile !== M.alt) { M.alt = zeile; if (S.lauf.tot) M.tode++; zeilen.push(`${M.t.toFixed(0)} s [${k.x.toFixed(0)}, ${k.z.toFixed(0)}] ${zeile} | lost ${M.weg.toFixed(0)}`); }
      if (fertig(S)) return { zeilen, t: M.t, ende: 'reached', M };
      if (S.lauf.pause) {
        if (S.menue.seite === 'pause') { S.pause(false); S.eingabe.einmal.clear(); continue; }
        const kn = document.querySelector('#m-gabe button'); if (S.menue.seite === 'gabe' && kn) { kn.click(); continue; }
        return { zeilen, t: M.t, ende: 'menu ' + S.menue.seite, M };
      }
      if (S.lauf.art === 'menue') return { zeilen, t: M.t, ende: 'main menu', M };
      if (!sterblich && H.leben < 40) H.leben = H.max;
      let ziel = null, nd = 1e9;
      for (const g of G.schlacht.gegner) { if (g.leben <= 0 || g.friedlich) continue; const d = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (d < nd) { nd = d; ziel = { x: g.k.x, y: g.k.y + g.a.h * 0.62, z: g.k.z }; } }
      for (const d of G.dinge.liste) if (d.ziel) { const w = Math.hypot(d.x - k.x, d.z - k.z); if (w < nd) { nd = w; ziel = { x: d.x, y: 1.2, z: d.z, tuer: d.art === 'stahltuer' }; } }
      const marke = S.lauf.marke; let geh = null;
      if (ziel && nd < 45) { geh = ziel.tuer ? (S.lauf.marke ? { x: S.lauf.marke[0] + 1.6, z: S.lauf.marke[1] } : ziel) : nd > 16 ? ziel : { x: k.x + (ziel.z - k.z) / nd * 5 * ((i + (M.r || 0) * 300) % 240 < 120 ? 1 : -1), z: k.z - (ziel.x - k.x) / nd * 5 * ((i + (M.r || 0) * 300) % 240 < 120 ? 1 : -1) }; }
      else if (marke) geh = { x: marke[0], z: marke[1] }; else if (ziel) geh = ziel;
      const blick = ziel && nd < 45 ? ziel : geh;
      if (blick) { const dx = blick.x - k.x, dz = blick.z - k.z; sp.gier = Math.atan2(-dx, -dz); sp.nick = blick === ziel ? Math.atan2(ziel.y - (k.y + 1.66), Math.hypot(dx, dz)) : 0; }
      if (!(S.lauf.kampagne && window.__film)) S.eingabe.einmal.add('weiter');
      if (ziel && ziel.tuer) { if (S.lauf.marke && Math.hypot(S.lauf.marke[0] - ziel.x, S.lauf.marke[1] - ziel.z) > 1) ziel = null; else if (nd < 2.4 && i % 20 === 0) S.eingabe.einmal.add('nahkampf'); }
      const KS = S.lauf.kampagne && S.lauf.kampagne.s && S.lauf.kampagne.s.d;   // something to break: look at it, swing
      if (KS && KS.typ === 'bruch' && !(ziel && nd < 45) && Math.hypot(KS.ort[0] - k.x, KS.ort[1] - k.z) < 2.6) { sp.gier = Math.atan2(k.x - KS.ort[0], k.z - KS.ort[1]); if (i % 20 === 0) S.eingabe.einmal.add('nahkampf'); if (Math.hypot(KS.ort[0] - k.x, KS.ort[1] - k.z) < 1.4) geh = null; }
      if (steht) continue;
      S.eingabe.feuer = !!ziel && !ziel.tuer && nd < 40;
      // the way along the walk net of the map, else straight on; blocked for a second: sideways for a while
      if (geh && !(ziel && nd < 16) && S.weg) { const p = S.weg(k.x, k.z, geh.x, geh.z); if (p) geh = p; }
      if (i % 30 === 0) { if (geh && Math.hypot(k.x - (M.ax ?? 1e9), k.z - (M.az ?? 1e9)) < 1.2) { M.um = 45; M.dreh = (M.dreh || 0) + 1; if (!ziel && !((M.tuer || {}).n > 0) && M.dreh % 2 && Math.hypot(geh.x - k.x, geh.z - k.z) > 0.8) M.tuer = { x: geh.x, z: geh.z, n: 40 }; } M.ax = k.x; M.az = k.z; }
      if (M.tuer && !ziel && M.tuer.n-- > 0) { sp.gier = Math.atan2(k.x - M.tuer.x, k.z - M.tuer.z); if (M.tuer.n % 20 === 10) S.eingabe.einmal.add('nahkampf'); geh = M.tuer; M.um = 0; }   // a closed wooden door: the axe opens it
      if (geh && M.um-- > 0) { const v = M.dreh % 2 ? 1 : -1, w = M.dreh % 4 < 2 ? 0.3 : -0.6, dx = geh.x - k.x, dz = geh.z - k.z, d = Math.hypot(dx, dz) || 1; geh = { x: k.x + (dz * v + dx * w) / d * 9, z: k.z + (-dx * v + dz * w) / d * 9 }; }
      if (geh && !sp.gesperrt && !S.lauf.tot) { const dx = geh.x - k.x, dz = geh.z - k.z, d = Math.hypot(dx, dz); if (d > 0.6) { sp.bewegt = 1; k.vx = dx / d * 6; k.vz = dz / d * 6; k.x += dx / d * 0.16; k.z += dz / d * 0.16; } }
      if (i % 90 === 0) S.eingabe.einmal.add('kraft');
      if (S.brenner.bereit) S.eingabe.einmal.add('super');
      if (i % 20 === 0) S.eingabe.einmal.add('benutzen');
    }
    M.r = (M.r || 0) + 1;
    return { zeilen, t: M.t, M, fehler: window.__fehler || null, ich: [k(sp.k.x), k(sp.k.z)] }; function k(x) { return Math.round(x); }
  }, [sterblich, process.env.ENDE || '', !!process.env.STEHT]);
  for (const x of z.zeilen) console.log(x);
  t = z.t; if (z.fehler) fehler.push(String(z.fehler));
  if (z.ende) break;
}
if (process.env.BILD) { await s.evaluate(() => { const S = window.__spiel; S.bild.zeichne = window.__malen; window.__uhr += 33; const f = window.__raf; window.__raf = null; f(window.__uhr); }); await s.screenshot({ path: path.join(wurzel, 'tests/bilder', process.env.BILD + '.png') }); }
console.log(`${z ? z.ende || 'time is up' : ''}${z && z.ich ? ' at ' + z.ich : ''} after ${(t / 60).toFixed(1)} min of play, down ${z ? z.M.tode : '?'} times`);
for (const f of fehler) console.log('  !!', f);
await b.close(); srv.close();
if (fehler.length) process.exit(1);
