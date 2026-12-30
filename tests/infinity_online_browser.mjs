// Infinity online with two real pages: the host and the guest play a run together, faster than real time.
//   node tests/infinity_online_browser.mjs [levels] [held of the host] [held of the guest]      AB=9 starts at level 9, SEED=11, BILD=dir pictures, PEER=port real WebRTC over a local PeerJS server
// Two simple automata aim, shoot, take cards and walk through portals. Exit 1 on errors, when the two drift apart or when it gets stuck.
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
const ebenen = parseInt(process.argv[2] || '4', 10), helden = [process.argv[3] || 'funke', process.argv[4] || 'patch'], AB = parseInt(process.env.AB || '0', 10), SEED = process.env.SEED || '11', BILD = process.env.BILD;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: 960, height: 540 } });
const fehler = [], mach = async (name, adresse) => {
  const s = await c.newPage(); s.name = name;
  s.on('pageerror', (e) => fehler.push(`${name}: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`));
  s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push(`${name}: ${m.text()}`); });
  await s.addInitScript(() => {
    const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
    window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); (window.__raf = window.__raf || []).push(f); return 1; };
    performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
  });
  await s.goto(adresse); await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
  await s.evaluate(() => { window.__uhr = performance.now(); const B = window.__spiel.bild, Z = B.zeichne; window.__zeichne = () => Z.call(B); B.zeichne = () => {}; });
  await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
  return s;
};
const basis = `http://localhost:${srv.address().port}/?auto=1&stufe=${process.env.STUFE || 'niedrig'}&netz=lokal`;
const A = await mach('host', `${basis}&stadt=brooklyn&seed=${SEED}&held=${helden[0]}`);
const code = await A.evaluate(() => { const S = window.__spiel; S.zumMenue(); S.koop.oeffne(); return S.netz.code; });
const G = await mach('guest', `${basis}&stadt=brooklyn&held=${helden[1]}`);
await G.evaluate((c) => { window.__spiel.zumMenue(); window.__spiel.koop.tritt(c); }, code);
const lauf = (s, n, wer) => s.evaluate(([n, wer]) => {
  const S = window.__spiel, L = S.infinity, sp = S.spieler, M = window.__m = window.__m || { i: 0, frei: 0 }, k = sp.k, H = S.gefecht.held;
  for (let j = 0; j < n; j++) {
    const f = window.__raf; if (!f) { M.leer = (M.leer || 0) + 1; break; } M.leer = 0; M.i++; window.__uhr += 1000 / 30; window.__raf = null; for (const q of f) q(window.__uhr);
    const P = L.P; if (!P || S.menue.seite === 'ende') break;
    if (S.lauf.pause) {
      if (S.menue.seite === 'pause') { S.pause(false); continue; }
      const kn = [...document.querySelectorAll('#m-gabe button')], x = kn.find((q) => q.dataset.w.endsWith(':weiter')) || (P.stand && kn.find((q) => q.dataset.w.endsWith(':fort'))) || kn[(P.welle * 3 + wer) % kn.length];
      if (x) x.click(); continue;
    }
    if (!window.__sterblich && H.leben < H.max * 0.5) H.leben = H.max;
    let ziel = null, nd = 1e9; for (const g of S.gefecht.schlacht.gegner) { if (g.leben <= 0) continue; const d = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (d < nd) { nd = d; ziel = { x: g.k.x, y: g.k.y + g.a.h * 0.6, z: g.k.z }; } }
    let dn = 1e9; for (const o of S.gefecht.dinge.liste) if (o.ziel && !o.eigen && o.art !== 'kristall') { const d = Math.hypot(o.x - k.x, o.z - k.z); if (d < dn && (nd > 8 || M.i % 200 < 120)) { dn = d; ziel = { x: o.x, y: 1.2, z: o.z }; nd = d; } }
    const R = P.raum, stueck = S.gefecht.dinge.liste.find((o) => o.art === 'aether' || o.art === 'kristall'), ort = P.tore ? (wer === 0 || P.welle % 2 ? P.tore[P.welle % P.tore.length] : null) : R && !R.zu && R.x !== undefined ? R : stueck || (S.lauf.marke && !ziel ? { x: S.lauf.marke[0], z: S.lauf.marke[1] } : null);
    const NAH = { ballast: 2.4, ori: 10, chalk: 10, patch: 11 }[S.heldId] || 16;
    if (!H.tot && M.i % 45 === 0) { const w = ort && !(R && R.x !== undefined && !P.plan.ruhig && M.i % 90) ? [ort, 0.4] : ziel && nd > NAH ? [ziel, NAH * 0.6] : null; if (w) { const a = M.i * 0.7; k.x = w[0].x + Math.cos(a) * w[1]; k.z = w[0].z + Math.sin(a) * w[1]; k.y = 0.2; k.vy = 0; } }
    if (ziel) { const dx = ziel.x - k.x, dz = ziel.z - k.z; sp.gier = Math.atan2(-dx, -dz); sp.nick = Math.atan2(ziel.y - (sp.augeY || k.y + 1.66), Math.hypot(dx, dz)); }
    S.eingabe.feuer = !!ziel && nd < 40;
  }
  const P = L.P; return !P ? null : { e: P.welle, name: P.plan && P.plan.name, wer: P.plan && P.plan.wer, phase: P.regeln.phase, laeuft: P.laeuft, seite: S.menue.offen && S.menue.seite, pause: S.lauf.pause, n: S.gefecht.schlacht.gegner.length, tore: P.tore && P.tore.map((t) => t.zeilen[1]), karten: Object.keys(L.ich.stufen), kills: P.s.roboter, punkte: P.s.punkte, partner: !!L.kp && L.kp.da(), liegt: !!L.kp && L.kp.liegt, zu: P.raum && P.raum.zu, tot: H.tot, leer: M.leer };
}, [n, wer]);
const mal = async (s, name) => { if (BILD) { await s.evaluate(() => window.__zeichne()); await s.screenshot({ path: `${BILD}/${name}.png` }); } };
const beide = async (n = 4) => { const z = await Promise.all([lauf(A, n, 0), lauf(G, n, 1)]).catch((e) => { fehler.push(e.stack.split('\n').slice(0, 6).join(' | ')); return [null, null]; }); await new Promise((r) => setTimeout(r, 2)); return z; };
await beide(2);
for (let i = 0; i < 100 && !(await A.evaluate(() => window.__spiel.netz.offen && !!window.__spiel.koop.partner)); i++) await new Promise((r) => setTimeout(r, 50));
await mal(A, 'menue');
if (!(await A.evaluate(() => window.__spiel.netz.offen))) fehler.push('not connected');
await A.evaluate((w) => window.__spiel.beginne('infinity', { welle: w }), AB);
let alt = -1, still = 0, z, stand = '', n = 0; const t0 = Date.now(), ende = AB + ebenen - (AB ? 1 : 0), zeilen = [];
for (;;) {
  z = await beide(); n++;
  if (fehler.length) break;
  const [a, g] = z;
  if (!a || !g) { if (n > 60) { console.log(await G.evaluate(() => JSON.stringify({ m: window.__m, seite: window.__spiel.menue.seite, art: window.__spiel.lauf.art, offen: window.__spiel.netz.offen, st: document.getElementById('z-status') && document.getElementById('z-status').textContent, raf: !!window.__raf }))); fehler.push(`run gone: ${JSON.stringify(z)}`); break; } continue; }
  if (a.laeuft && g.laeuft && a.e === g.e && a.name !== g.name) { fehler.push(`different rooms on level ${a.e}: ${a.name} / ${g.name}`); break; }
  if (a.e !== alt) { alt = a.e; console.log(`${a.e} ${a.name} | host ${a.kills} kills, ${a.karten.length} cards | guest ${g.kills} kills, ${g.karten.length} cards | ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
  if (BILD && a.laeuft && a.n > 2 && n % 60 === 0) { await mal(A, `e${a.e}-host-${n}`); await mal(G, `e${a.e}-guest-${n}`); }
  if (a.e > ende || (a.e === ende && a.phase === 'weg' && a.tore)) break;
  const neu = JSON.stringify([a.e, a.phase, a.laeuft, a.kills, g.kills, g.phase, a.seite, g.seite]); if (neu === stand) still++; else { still = 0; stand = neu; }
  if (still > 700) { fehler.push('stuck: ' + JSON.stringify(z)); break; }
}
console.log(JSON.stringify(z)); await mal(A, 'ende-host'); await mal(G, 'ende-guest');
if (z[1] && z[1].kills === 0) fehler.push('the guest never brought a robot down');
if (z[0] && z[1] && !z[1].karten.length) fehler.push('the guest got no cards');
await b.close(); srv.close();
for (const f of fehler.slice(0, 12)) console.log('FEHLER', f);
process.exit(fehler.length ? 1 : 0);
