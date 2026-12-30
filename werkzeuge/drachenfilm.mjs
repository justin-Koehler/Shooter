// Film der ganzen Ultimate im echten Spiel, Bild für Bild mit fester Schrittweite (30 Bilder je Sekunde):
//   STUFE=hoch node werkzeuge/drachenfilm.mjs <ordner> [von] [bis] [jedes]   → ego_0001.jpg (Spielersicht) und aussen_0001.jpg (freie Kamera)
//   PAKET=<anderes heldenstadt.js> filmt einen älteren Stand; SICHT=ego|aussen nur eine Kamera; B, H Bildgröße; DPR Pixeldichte
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [ord, von = 0, bis = 330, jedes = 1] = process.argv.slice(2), Z = process.env, typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }; fs.mkdirSync(ord, { recursive: true });
const srv = http.createServer((q, a) => { let p = path.join(W, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (Z.PAKET && p.endsWith('/heldenstadt.js')) p = Z.PAKET; if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(+Z.PORT || 8092);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await b.newPage({ viewport: { width: +Z.B || 1280, height: +Z.H || 720 }, deviceScaleFactor: +Z.DPR || 1 }), fehler = new Set();
s.on('pageerror', (e) => fehler.add(e.message + (e.stack || '').split('\n')[1])); s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) fehler.add(m.text().slice(0, 900)); });
await s.addInitScript(() => { const echt = requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null; let n = 5; Math.random = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; }; performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr); });
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=ori&stufe=${Z.STUFE || 'hoch'}&stadt=brooklyn&modus=frei${Z.PAR || ''}`); await s.waitForFunction('window.__bereit === true', null, { timeout: 300000 });
await s.evaluate(() => { window.__uhr = performance.now(); const S = __spiel, B = S.bild, m = window.__zeichne = B.zeichne; window.__malen = false; B.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); this.schlagUhr = 0; }; if (B.setzeSkala) { B.setzeSkala(1); B.setzeSkala = () => {}; }
  window.laufe = (sek, je) => { const E = S.eingabe; for (let t = 0; t < sek - 1e-6; t += 1 / 60) { E.aktiv = true; if (je) je(); __uhr += 1000 / 60; const f = __raf; __raf = null; if (f) f(__uhr); } }; });
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
// Drehbuch: vier Gegner auf der Straße, Blick schwenkt über sie, am Ende nach oben zum Schwarm und zurück
await s.evaluate(() => { const S = __spiel, k = S.spieler.k; laufe(0.6); const g0 = window.__g0 = S.spieler.gier, L = window.__L = S.gefecht.stelleAuf(['trooper', 'bulwark', 'trooper', 'trooper'], { weit: 15, ruhig: true }); for (const g of L) g.leben = 900; laufe(3); window.__m = L.map((g) => [g.k.x, g.k.y, g.k.z]); S.heldenspiel.aktiv.drache.voll = 1; S.eingabe.einmal.add('super'); window.__t = 0;
  // Ziel: Gegner i (bis Sekunde t), am Ende Himmel (nick) und wieder die Straße
  const zu = (i) => { const g = L[i], h = g.k.y + g.a.h * 0.6 - S.spieler.augeY; return [Math.atan2(k.x - g.k.x, k.z - g.k.z), Math.atan2(h, Math.hypot(g.k.x - k.x, g.k.z - k.z))]; };
  const P = [[1.2, 0], [2.4, 2], [3.6, 1], [4.8, 3], [6, 0], [8, null, 0.42], [30, null, 0.06]]; let gi = g0, ni = 0.08;
  window.__blick = () => { __t += 1 / 60; const p = P.find((q) => q[0] > __t), z = p[1] === null ? [g0, p[2]] : zu(p[1]), f = 0.055; gi += Math.atan2(Math.sin(z[0] - gi), Math.cos(z[0] - gi)) * f; ni += (z[1] + (__t < 1.4 ? 0.07 : 0) - ni) * f; S.spieler.gier = gi; S.spieler.nick = ni; }; });
const sicht = Z.SICHT ? [Z.SICHT] : ['ego', 'aussen'], anf = Date.now();
for (let i = 0; i < +bis; i++) {
  const an = i >= +von && (i - +von) % +jedes === 0;
  await s.evaluate(() => laufe(1 / 60, __blick)); await s.evaluate(([an]) => { window.__malen = an; laufe(1 / 60, __blick); window.__malen = false; }, [an && sicht.includes('ego')]); if (!an) continue; const nr = String(i).padStart(4, '0');
  if (sicht.includes('ego')) await s.screenshot({ path: path.join(ord, `ego_${nr}.jpg`), type: 'jpeg', quality: 93, timeout: 180000 });
  if (sicht.includes('aussen')) {   // folgt dem Drachen von der Seite; Waffe und Anzeige aus
    await s.evaluate(() => { const S = __spiel, D = S.heldenspiel.aktiv.drache, U = S.heldenspiel.aktiv.ansicht.ulti, K = S.kamera, k = S.spieler.k, g = __g0, p = D.an ? D.p : U ? U.p : k, r = Math.cos(g), u = -Math.sin(g), q = window.__k || (window.__k = { x: k.x, y: k.y + 2, z: k.z }), f = 0.16; q.x += (p.x - q.x) * f; q.y += (p.y - q.y) * f; q.z += (p.z - q.z) * f; const alt = [K.position.clone(), K.quaternion.clone()], V = S.bild.vorn, w = V && V.scene.visible;
      K.position.set(k.x + u * 35 - r * 3, k.y + 4.6, k.z - r * 35 + u * 3); K.lookAt(q.x, Math.min(q.y + 0.8, k.y + 11), q.z); K.updateMatrixWorld(); if (V) V.scene.visible = false; document.getElementById('hud').style.opacity = 0; __zeichne.call(S.bild, 1 / 30); K.position.copy(alt[0]); K.quaternion.copy(alt[1]); K.updateMatrixWorld(); if (V) V.scene.visible = w; });
    await s.screenshot({ path: path.join(ord, `aussen_${nr}.jpg`), type: 'jpeg', quality: 93, timeout: 180000 }); await s.evaluate(() => { document.getElementById('hud').style.opacity = ''; });
  }
}
console.log(JSON.stringify({ sekunden: (Date.now() - anf) / 1000 | 0, fehler: [...fehler], info: await s.evaluate(() => ({ aufrufe: __spiel.bild.r.info.render.calls })) })); await b.close(); srv.close();
