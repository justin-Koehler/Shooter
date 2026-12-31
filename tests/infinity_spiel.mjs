// Infinity in the real game, faster than real time: own clock, nothing drawn, a simple automaton aims and shoots.
//   node tests/infinity_spiel.mjs [seed] [levels] [sterblich|mensch]      AB=9 starts after level 9, BILD=x.png a picture of the end page; prints one line per level; exit 1 on errors or when it gets stuck
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a);
}).listen(0);
const seed = process.argv[2] || '11', ebenen = parseInt(process.argv[3] || '20', 10), mensch = process.argv[4] === 'mensch', sterblich = mensch || process.argv[4] === 'sterblich', AB = process.env.AB || '0';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: process.env.BILD ? { width: 1280, height: 720 } : { width: 640, height: 360 } });
const fehler = [];
s.on('pageerror', (e) => fehler.push('Seitenfehler: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('Konsole: ' + m.text()); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance);
  window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; };
  performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&stufe=niedrig&stadt=${process.env.STADT || 'brooklyn'}&modus=${process.env.MODUS || 'infinity'}&welle=${AB}&seed=${seed}${process.env.HELD ? `&held=${process.env.HELD}` : ''}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => { window.__uhr = performance.now(); const B = window.__spiel.bild; B.zeichne = () => {}; });
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
let zuletzt = -1, still = 0, z;
const t0 = Date.now();
for (;;) {
  z = await s.evaluate(([sterblich, ebenen, mensch, AB]) => {
    const S = window.__spiel, L = S.lauf.art === 'platz' ? S.platz : S.infinity, sp = S.spieler, zeilen = window.__zeilen = window.__zeilen || [];
    const M = window.__m = window.__m || { e: 0, t: 0, weg: 0, leben: S.gefecht.held.leben, gesamt: 0, tode: 0 };
    for (let i = 0; i < 300; i++) {
      window.__uhr += 1000 / 30; const f = window.__raf; window.__raf = null; f(window.__uhr);
      const P = L.P, G = S.gefecht, H = G.held, k = sp.k;
      if (!P || S.menue.seite === 'ende') return { ende: true, zeilen: zeilen.splice(0), M, text: document.getElementById('m-ende').innerText };
      if (P.laeuft) { M.t += 1 / 30; M.weg += Math.max(0, M.leben - H.leben); } M.leben = H.leben; M.gesamt += 1 / 30;
      if (!P.laeuft && P.welle && M.e !== P.welle && P.welle > +AB) {   // one line per level
        M.e = P.welle; zeilen.push(`${P.welle} ${P.plan.name}${P.plan.blackout ? ' (blackout)' : ''} | ${P.plan.anzahl} robots | ${M.t.toFixed(0)} s | health lost ${M.weg.toFixed(0)} | points ${P.s.punkte}`); M.t = 0; M.weg = 0; if (P.welle >= ebenen) return { fertig: true, zeilen: zeilen.splice(0), M };
      }
      if (S.lauf.pause) {
        if (S.menue.seite === 'pause') { S.pause(false); S.eingabe.einmal.clear(); continue; }   // no mouse lock without a real click
        if (S.menue.seite !== 'gabe') return { fehler: 'halted at ' + S.menue.seite, zeilen };
        const x = document.querySelector('#m-gabe button[data-w$=":weiter"]');   // after a dimension boss: go deeper
        if (!x) return { fehler: `a menu without buttons on level ${P.welle}: ${document.getElementById('m-gabe').innerText.slice(0, 200)} ${P.regeln.phase}`, zeilen: zeilen.splice(0) };
        x.click(); continue;
      }
      if (!sterblich && H.leben < 40) H.leben = H.max;
      let ziel = null, nd = 1e9;
      for (const g of G.schlacht.gegner) { if (g.leben <= 0) continue; const d = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (d < nd) { nd = d; ziel = { x: g.k.x, y: g.k.y + g.a.h * 0.62, z: g.k.z }; } }
      if (P.bake && nd > 6) { const d = G.dinge.alle.get(P.bake); if (d) { ziel = { x: d.x, y: 1.2, z: d.z }; nd = Math.hypot(d.x - k.x, d.z - k.z); } }
      const D = P.raum && P.raum.kampf && P.raum.kampf.magnete[0];
      if (S.heldId === 'chalk' && i % 60 === 0) for (const id of [P.bake, D && D.id]) if (id && G.dinge.lebt(id)) G.dinge.treffe(id, 120);   // her spray does not hurt things and the bot cannot draw
      if (D && G.dinge.lebt(D.id)) { ziel = { x: D.x, y: 1.2, z: D.z }; nd = Math.hypot(D.x - k.x, D.z - k.z); }
      // walks: into the zone, closer to the target, otherwise around it (nobody stands still in a fight)
      M.seite = (i + (M.runden || 0) * 300) % 240 < 120 ? 1 : -1;
      // where the level wants you: exit, zone, core, nearest core of the salvage task
      const R = P.raum, nah = (l) => l.filter((q) => !q.weg).sort((a, c) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(c.x - k.x, c.z - k.z))[0];
      const ort = R && (R.tor || (R.stuecke && nah(R.stuecke)) || (R.x !== undefined ? R : null)), eng = !!(ort && ort !== R);
      const NAH = { ballast: 2.6, button: 2.8, ori: 11, chalk: 6, patch: 12 }[S.heldId] || 18;   // how close this hero has to be
      let geh = ort && Math.hypot(ort.x - k.x, ort.z - k.z) > (eng ? 0.5 : 6) ? ort : ziel && nd > NAH ? ziel : null;
      if (!geh && ziel) geh = { x: k.x + (ziel.z - k.z) / nd * 5 * M.seite, z: k.z - (ziel.x - k.x) / nd * 5 * M.seite };
      if (i % 300 === 299 && ziel && !ort && S.heldId !== 'funke' && Math.hypot(k.x - (M.hx ?? 1e9), k.z - (M.hz ?? 1e9)) < 9) { k.x = ziel.x + 2.4; k.z = ziel.z; k.y = Math.max(0.1, ziel.y - 1); k.vy = 0; M.hilfe = (M.hilfe || 0) + 1; } if (i % 300 === 299) { M.hx = k.x; M.hz = k.z; }
      if (mensch && !eng && ziel && H.leben < H.max * 0.35 && nd < 30) geh = { x: k.x - (ziel.x - k.x) / nd * 8 + (ziel.z - k.z) / nd * 4 * M.seite, z: k.z - (ziel.z - k.z) / nd * 8 - (ziel.x - k.x) / nd * 4 * M.seite };   // badly hurt: backs away
      if (ziel) { const dx = ziel.x - k.x, dz = ziel.z - k.z; sp.gier = Math.atan2(-dx, -dz); sp.nick = Math.atan2(ziel.y - (sp.augeY || k.y + 1.66), Math.hypot(dx, dz)); }
      S.eingabe.feuer = !!ziel && nd < 40;
      if (mensch && ziel) {   // a player's hand: 0.3 s to react to a new robot, the view swings over, then drifts around it (about 2.5 degrees)
        const g = window.__hand = window.__hand || { gier: sp.gier, nick: sp.nick, x: 0, y: 0, warte: 0, wen: null }, rund = (a) => Math.atan2(Math.sin(a), Math.cos(a)), n = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
        const wer = Math.hypot(ziel.x - (g.zx ?? 1e9), ziel.z - (g.zz ?? 1e9)) > 1.5; g.zx = ziel.x; g.zz = ziel.z; if (wer) g.warte = 0.3;
        g.warte -= 1 / 30; g.x += -g.x * 0.12 + n() * 0.024; g.y += -g.y * 0.12 + n() * 0.014;
        if (g.warte <= 0) { g.gier += rund(sp.gier + g.x - g.gier) * 0.3; g.nick += (sp.nick + g.y - g.nick) * 0.3; }
        const weg = Math.abs(rund(sp.gier - g.gier)); sp.gier = g.gier; sp.nick = g.nick; S.eingabe.feuer = nd < 40 && g.warte <= 0 && weg < 0.12;
      }
      // blocked by a wall for a second: walk sideways for a while
      if (i % 30 === 0) { if (geh && Math.hypot(k.x - (M.ax ?? 1e9), k.z - (M.az ?? 1e9)) < 1.2) { M.um = 60; M.dreh = (M.dreh || 0) + 1; } M.ax = k.x; M.az = k.z; }
      if (geh && M.um-- > 0) { const v = M.dreh % 2 ? 1 : -1, w = M.dreh % 4 < 2 ? 0.3 : -0.6, dx = geh.x - k.x, dz = geh.z - k.z, d = Math.hypot(dx, dz) || 1; geh = { x: k.x + (dz * v + dx * w) / d * 9, z: k.z + (-dx * v + dz * w) / d * 9 }; }
      // the bot cannot find doors: 8 s without getting anywhere and it is put next to where it wants to go
      if (i % 240 === 239) { if (geh && ort && Math.hypot(k.x - (M.sx ?? 1e9), k.z - (M.sz ?? 1e9)) < 6 && Math.hypot(ort.x - k.x, ort.z - k.z) > 7) { M.hilfe = (M.hilfe || 0) + 1; k.x = ort.x + 1; k.z = ort.z + 1; k.y = 0.1; k.vy = 0; } M.sx = k.x; M.sz = k.z; }
      if (geh) { const dx = geh.x - k.x, dz = geh.z - k.z, d = Math.hypot(dx, dz); if (d > 1) { sp.bewegt = 1; k.vx = dx / d * 6; k.vz = dz / d * 6; k.x += dx / d * 0.16; k.z += dz / d * 0.16; } }
      if (i % 30 === 0) S.eingabe.einmal.add('kraft');
      if (S.brenner.stufen > 6 && nd < 9) S.eingabe.einmal.add('nachladen');
      if (S.brenner.bereit) S.eingabe.einmal.add('super');
      if (i % 90 === 45) S.eingabe.einmal.add('umschalt');
      S.eingabe.einmal.add('weiter');
    }
    M.runden = (M.runden || 0) + 1;
    return { zeilen: zeilen.splice(0), e: L.P.welle, lebend: S.gefecht.lebend(), hud: document.getElementById('hud').innerText.slice(0, 200).replace(/\n+/g, ' '), rest: S.gefecht.schlacht.gegner.slice(0, 3).map((g) => [g.art, +g.k.x.toFixed(0), +g.k.y.toFixed(1), +g.k.z.toFixed(0), Math.round(g.leben)]), ich: [sp.k.x, sp.k.z].map(Math.round), fehler: window.__fehler || null };
  }, [sterblich, ebenen, mensch, +AB]);
  for (const x of z.zeilen) console.log(x);
  if (z.fehler) fehler.push(String(z.fehler));
  if (z.e !== zuletzt) { zuletzt = z.e; still = 0; } else still++;
  if (still > 40) fehler.push(`stuck on level ${z.e}: ${JSON.stringify(z)}`);   // 400 s of play on one level
  if (z.ende || z.fertig || fehler.length) break;
}
if (z.ende) console.log('END', z.text.replace(/\n+/g, ' '));
console.log(`seed ${seed}: ${z.M ? Math.round(z.M.gesamt / 60) : '?'} min of play in ${Math.round((Date.now() - t0) / 1000)} s`);
for (const f of fehler) console.log('  !!', f);
if (process.env.BILD) { await s.waitForTimeout(400); await s.screenshot({ path: process.env.BILD, timeout: 180000 }); }
await b.close(); srv.close();
if (fehler.length || (!sterblich && !z.fertig)) process.exit(1);
