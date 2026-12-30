// Pictures for the four mode cards, taken in the game itself: backgrounds and the hero cut out (rendered on black and on white).
//   node werkzeuge/kartenbilder.mjs <folder> [hinten|vorn]   then werkzeuge/kartenbilder.py turns them into zeichen/karten/*.webp
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p)) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(0);
const [aus, was = 'beides'] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
// name: direction, pitch, x, z, sky, lens
const HINTEN = { story: [0.12, 0.34, -1, 66, 'finale', 74], frei: [0.42, 0.13, 6, 66, 'fulton', 66], infinity: [0.02, 0.6, 3, 52, 'eskalation', 46], koop: [-0.1, 0.2, 2, 44, 'vorfinale', 72] };
// name: gesture, its time, turn, camera [height, distance, look height], lens
const VORN = { ballast: ['ballast', 0, 2.85, [0.9, 3.6, 1.0], 38],  ruhig: ['', 0, 0.35, [1.0, 3.3, 1.0], 36], helm: ['helm', 1.3, 0.3, [1.1, 3.3, 1.05], 36], riss: ['riss', 2, 2.6, [0.9, 3.4, 1.0], 36], ziel: ['zelle', 1.6, -0.6, [0.8, 3.2, 1.05], 36] };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const seite = async (q, w, h) => { const s = await b.newPage({ viewport: { width: w, height: h } }); s.on('pageerror', (e) => console.log('!!', e.message)); await s.goto(`http://localhost:${srv.address().port}/?intro=0&stadt=brooklyn&zeit=gold&${q}`); await s.waitForFunction('window.__bereit === true', null, { timeout: 100000 }); return s; };
await Promise.all([
  was !== 'vorn' && (async () => { const s = await seite('auto=1&stufe=hoch&himmel=fulton', 640, 860); await s.addStyleTag({ content: '#hud{visibility:hidden!important}' }); await s.waitForTimeout(1500);
    for (const [n, [g, k, x, z, ph, fov]] of Object.entries(HINTEN)) { await s.evaluate(([g, k, x, z, ph, fov]) => { const p = window.__spiel; p.bild.vorn.sichtbar = false; p.bild.vorn.scene.visible = false; Object.assign(p.spieler, { gier: g, nick: k, sicht: fov, sichtDynamisch: false }); p.spieler.k.x = x; p.spieler.k.z = z; p.himmel.setzePhase(ph); }, [g, k, x, z, ph, fov]); await s.waitForTimeout(1500); await s.screenshot({ path: `${aus}/h_${n}.png` }); console.log(n); } })(),
  was !== 'hinten' && (async () => { const s = await seite('stufe=niedrig', 700, 900); await s.waitForFunction('window.__spiel.buehne && window.__spiel.buehne.bereit'); await s.waitForTimeout(1200); if (was === 'ballast') for (const k of Object.keys(VORN)) if (k !== 'ballast') delete VORN[k];
    for (const [n, [geste, t, dreh, ka, fov]] of Object.entries(VORN)) { if (n === 'ballast') await s.evaluate(async () => { const B = window.__spiel.buehne; await B.held('granit'); }); else await s.evaluate(async () => { await window.__spiel.buehne.held('funke'); });
      const B = await s.evaluate(([geste, t, dreh, ka, fov]) => {
      const p = window.__spiel, B = p.buehne, S = p.bild.scene, K = p.bild.kamera, r = p.bild.r; if (geste && geste !== 'ballast') { B.spiele(geste); B.geste.t = t; } else B.geste = null; B.zug = 0; B._pose(0.001);
      const alt = new Map(), weg = (o) => { alt.set(o, o.visible); o.visible = false; }; for (const o of S.children) if (o !== B.gruppe && !o.isLight) weg(o); for (const o of B.gruppe.children) if (o !== B.figur) weg(o);
      const F = B.figur, d0 = F.rotation.y; F.rotation.y = dreh; F.updateMatrixWorld(true); const c = K.clone(); c.fov = fov; c.aspect = 700 / 900; c.position.set(F.position.x, F.position.y + ka[0], F.position.z + ka[1]); c.lookAt(F.position.x, F.position.y + ka[2], F.position.z); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      const nebel = S.fog; S.fog = null; const be = r.toneMappingExposure; r.toneMappingExposure = be * (geste === 'ballast' ? 0.5 : 0.36); r.setPixelRatio(1); r.setSize(700, 900, false); const A = []; for (const f of [0x000000, 0xffffff]) { r.setClearColor(f, 1); r.setRenderTarget(null); r.autoClear = true; r.render(S, c); A.push(r.domElement.toDataURL('image/png')); }
      S.fog = nebel; r.toneMappingExposure = be; F.rotation.y = d0; for (const [o, v] of alt) o.visible = v; return A; }, [geste, t, dreh, ka, fov]);
      B.forEach((u, i) => fs.writeFileSync(`${aus}/v_${n}_${i}.png`, Buffer.from(u.split(',')[1], 'base64'))); console.log(n); } })(),
]);
await b.close(); srv.close();
