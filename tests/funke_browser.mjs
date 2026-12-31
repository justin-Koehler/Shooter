// Funke im echten Spiel, mit eigener Uhr: Flammenwerfer von selbst, Breach durch Gegner, Wand und Luft, Zündfunke, Ablassen, keine Axthaltung.
//   node tests/funke_browser.mjs ["stadt=brooklyn&modus=frei"]   STUFE=hoch, TEIL=1|2 (ohne: alles), BILDER=1 legt Bilder in tests/bilder/funke_*.png ab. Ende 1 bei Fehlern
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
const s = await b.newPage({ viewport: { width: 1280, height: 720 } }), fehler = [];
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('Konsole: ' + m.text().slice(0, 600)); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; }; performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=funke&stufe=${process.env.STUFE || 'mittel'}&${par}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => {
  window.__uhr = performance.now(); const S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); };
  // laufe(Sekunden, { feuer, vor, seit, tasten }): so lange spielen
  window.laufe = (sek, e = {}) => { const E = S.eingabe; for (let t = 0; t < sek; t += 1 / 60) { E.aktiv = true; E.feuer = !!e.feuer; E.tasten.clear(); for (const k of e.tasten || []) E.tasten.add(k); window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); if (e.je) e.je(); } E.feuer = false; E.tasten.clear(); };
  S.bild.schlag = () => {};   // das Comic-Standbild läuft nach gezeichneten Bildern ab, hier wird kaum gezeichnet
  window.druck = (...n) => { for (const x of n) S.eingabe.einmal.add(x); };
  window.B = S.brenner;
  window.schau = (x, y, z) => { const k = S.spieler.k, a = S.spieler.augeY; S.spieler.gier = Math.atan2(k.x - x, k.z - z); S.spieler.nick = Math.atan2(y - a, Math.hypot(x - k.x, z - k.z)); };
});
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
// Mittlere Helligkeit des gezeichneten Bilds: ein einziges NaN im Shader macht nach dem Leuchten alles schwarz
const hell = () => s.evaluate(() => { const S = __spiel, r = S.bild.r, g = r.getContext(); window.__malen = true; laufe(1 / 60); window.__malen = false; const c = document.createElement('canvas'); c.width = 64; c.height = 36; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2]; return n / (64 * 36 * 3); });
const bild = async (n) => { if (!bilder) return; await s.evaluate(() => { window.__malen = true; laufe(1 / 60, window.__halte || {}); window.__malen = false; }); await s.screenshot({ path: path.join(wurzel, `tests/bilder/funke_${n}.png`), timeout: 180000 }); };
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
let schlecht = 0; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, mehr); };

await s.evaluate(() => {
  const S = __spiel; laufe(0.4); window.__ort = [S.spieler.k.x, S.spieler.k.z, S.spieler.gier]; window.X = () => S.gefecht.schlacht;
  window.neu = (L = []) => { S.gefecht.raeume(); S.breach.leeren(); B.neu(); S.spieler.setzeOrt(...__ort); S.spieler.nick = -0.05; S.spieler.vx = S.spieler.vz = 0; laufe(0.2); for (const [a, w, q] of L) { const g = S.spieler.gier, k = S.spieler.k; S.gefecht.setze(a, k.x - Math.sin(g) * w + Math.cos(g) * q, k.z - Math.cos(g) * w - Math.sin(g) * q); } for (const g of X().gegner) { g.leben = g.max *= 6; } laufe(0.05); };
  window.halte = () => { S.gefecht.held.leben = S.gefecht.held.max; for (const g of X().gegner) X().betaeube(g, 0.3); };
});
let r;
const T = process.env.TEIL;
if (T !== '2') {
// 1 Hitze und Flammenwerfer
r = await s.evaluate(() => { neu([['trooper', 7, 0], ['trooper', 8, 2]]); let t = 0; const S = __spiel; while (!B.weiss && t < 60) { laufe(0.5, { feuer: true, je: halte }); t += 0.5; } const S2 = __ort, g0 = __spiel.spieler.gier; for (const w of [7, 9]) S.gefecht.setze('trooper', S2[0] - Math.sin(g0) * w + (w - 7) * Math.cos(g0) * 0.7, S2[1] - Math.cos(g0) * w - (w - 7) * Math.sin(g0) * 0.7); const G = X().gegner.filter((g) => g.leben > 0).slice(-2); for (const g of G) g.leben = g.max *= 8; const L = () => G.map((g) => g.leben + (g.ruestung || 0)), vor = L(); laufe(1.2, { je: halte }); return { t, weiss: B.weiss, taste: false, schaden: L().map((l, i) => Math.round(vor[i] - l)), brand: G.map((g) => g.brand > 0) }; });
pruef('Flammenwerfer geht bei 100 % Hitze von selbst an und brennt ohne Taste', r.weiss && r.t > 14 && r.t < 30 && r.schaden[0] > 200 && r.brand[0], JSON.stringify(r)); await bild('flammenwerfer');
r = await s.evaluate(() => { const S = __spiel; laufe(7, { je: halte }); const m = S.blaster.magazin; laufe(0.4, { feuer: true, je: halte }); return { weiss: B.weiss, stufen: B.stufen, m, n: S.blaster.magazin }; });
pruef('danach kalt und wieder ein Gewehr', !r.weiss && r.stufen < 1 && r.n < r.m, JSON.stringify(r));
// 2 Tasten, die es nicht mehr gibt
r = await s.evaluate(() => { neu(); druck('waffe2'); laufe(0.3); const a = document.getElementById('hud').classList.contains('axt'); druck('waffeRad'); laufe(0.3); druck('super'); laufe(0.2); return { a, b: document.getElementById('hud').classList.contains('axt'), weiss: B.weiss }; });
pruef('keine Axthaltung mehr auf 2 und Mausrad, Q zündet nichts', !r.a && !r.b && !r.weiss, JSON.stringify(r));
// 5 Zündfunke
r = await s.evaluate(() => { neu([['trooper', 2, 0], ['trooper', 3.5, 1.5], ['trooper', 9, 0]]); halte(); const G = X().gegner, v = G.map((g) => g.leben + (g.ruestung || 0)); X().zuende(G[0], 4); druck('nahkampf'); laufe(0.22, { je: halte }); window.__v = v; return { schaden: G.map((g, i) => Math.round(v[i] - g.leben - (g.ruestung || 0))), brand: G.map((g) => g.brand > 0) }; });
pruef('Zündfunke: der Brennende explodiert, der Nachbar brennt, der Ferne nicht', r.schaden[0] > 150 && r.schaden[1] > 50 && r.brand[1] && r.schaden[2] < 5, JSON.stringify(r)); await bild('zuendfunke'); await s.evaluate(() => laufe(0.7)); await bild('zuendfunke2');
r = await s.evaluate(() => { neu([['trooper', 3, 0]]); const h = []; __spiel.eingabe.tasten.add('KeyV'); druck('nahkampf'); laufe(1.2, { tasten: ['KeyV'], je: () => { halte(); h.push(X().gegner[0].leben + (X().gegner[0].ruestung || 0)); } }); return { erst: h.findIndex((q) => q < h[0]) }; });
pruef('Axt gehalten schlägt sofort, kein Schmelzschlag', r.erst > 0 && r.erst < 25, JSON.stringify(r));
// 6 Ablassen
r = await s.evaluate(() => { neu([['trooper', 5, 0]]); B.stufen = 6; __spiel.blaster.magazin = 20; const g = X().gegner[0], l = g.leben + (g.ruestung || 0); druck('nachladen'); laufe(0.2, { je: halte }); return { stufen: B.stufen, schaden: Math.round(l - g.leben - (g.ruestung || 0)) }; });
pruef('R mit heißem Gewehr: Feuerstoß, kostet nur eine Stufe', r.stufen === 5 && r.schaden > 300, JSON.stringify(r)); await bild('ablassen');
}
if (T !== '1') {
// 3 Breach
r = await s.evaluate(() => { neu([['trooper', 5, 0], ['bulwark', 8, 3]]); const k = __spiel.spieler.k, x = k.x, z = k.z, g = X().gegner[0], l = g.leben + (g.ruestung || 0); druck('umschalt'); laufe(0.45, { je: halte }); return { weit: Math.hypot(k.x - x, k.z - z), schaden: l - g.leben - (g.ruestung || 0), ladungen: B.ladungen }; });
pruef('Breach rammt den Gegner und trägt rund 9 m', r.weit > 7 && r.weit < 13 && r.schaden >= 24 && r.ladungen === 1, JSON.stringify(r));
r = await s.evaluate(() => { neu(); const k = __spiel.spieler.k, x = k.x, z = k.z; druck('sprung'); laufe(0.25); const y = k.y; druck('umschalt'); laufe(0.25); return { weit: Math.hypot(k.x - x, k.z - z), y, danach: k.y }; });
pruef('Breach in der Luft, ohne zu fallen', r.weit > 5 && r.y > 0.8 && r.danach > r.y - 0.4, JSON.stringify(r));
// Backblast, zweiter Abpraller, perfektes Nachladen, Flasche mit zweitem E
r = await s.evaluate(() => { neu(); const S = __spiel, k = S.spieler.k; S.spieler.nick = -1.4; laufe(0.05); B.stufen = 5; druck('rechts'); let hoch = 0; laufe(0.9, { je: () => { hoch = Math.max(hoch, k.y); } }); return { hoch, stufen: B.stufen }; });
pruef('Backblast auf den Boden wirft ihn hoch und kostet Hitze', r.hoch > 2 && r.stufen === 2, JSON.stringify(r)); await bild('backblast');
r = await s.evaluate(() => { neu([['trooper', 3, 0]]); const g = X().gegner[0], k = __spiel.spieler.k, z = [k.x, k.z], l = g.leben + (g.ruestung || 0); druck('rechts'); laufe(0.5); return { schaden: l - g.leben - (g.ruestung || 0), weg: Math.hypot(k.x - z[0], k.z - z[1]) }; });
pruef('Backblast trifft, schiebt ihn zurück', r.schaden >= 15 && r.weg > 0.7, JSON.stringify(r));
r = await s.evaluate(() => { neu(); const S = __spiel; S.spieler.nick = 0; S.blaster.magazin = 10; druck('nachladen'); laufe(S.blaster.ladezeit * 0.5); window.__rest = S.blaster.rest; druck('nachladen'); laufe(1 / 60); return { vorher: __rest, rest: S.blaster.rest }; });
pruef('perfektes Nachladen verkürzt um 0,35 s', r.vorher - r.rest > 0.33, JSON.stringify(r));
r = await s.evaluate(() => { neu(); const S = __spiel; S.spieler.nick = -0.15; druck('kraft'); laufe(0.25); const n = S.flaschen.liste.length; druck('kraft'); laufe(0.1); return { n, danach: S.flaschen.liste.length }; });
pruef('E wirft, nochmal E zündet', r.n === 1 && r.danach === 0, JSON.stringify(r));
r = await s.evaluate(() => { neu(); const S = __spiel, k = S.spieler.k; S.spieler.nick = -1.4; laufe(0.05); druck('kraft'); laufe(0.35); druck('kraft'); let hoch = 0; laufe(1.2, { je: () => { hoch = Math.max(hoch, k.y); } }); return { hoch }; });
pruef('Flasche vor den Füßen gezündet trägt ihn weit hoch', r.hoch > 4, JSON.stringify(r));
r = await s.evaluate(() => { neu(); const k = __spiel.spieler.k; druck('sprung'); laufe(0.2); druck('umschalt'); laufe(0.08); druck('sprung'); laufe(0.05); return { slide: !!__spiel.spieler.slide, vy: k.vy }; });
pruef('Sprung bricht den Breach in der Luft ab', !r.slide && r.vy > 3, JSON.stringify(r));
// 4 durch die Mauer: eine dünne Hauswand suchen und davorstellen
r = await s.evaluate(() => {
  const S = __spiel, R = S.raum, k = S.spieler.k, spots = []; neu();
  for (let x = __ort[0] - 40; x < __ort[0] + 40; x += 1.5) for (let z = __ort[1] - 45; z < __ort[1] + 45; z += 1.5) {
    if (R.innen(x, 0.6, z) || R.innen(x, 1.5, z) || R.strahl(x, 1, z, 0, 1, 0, 12) || Math.abs(R.grund(x, z)) > 0.3) continue;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, dx = -Math.sin(a), dz = -Math.cos(a), t = R.strahl(x, 1.3, z, dx, 0, dz, 5); if (t && t.t > 3 && t.kasten.y1 > 3 && t.kasten.dreh === undefined && !t.kasten.robot) spots.push([x, z, a, t.t]); }
  }
  let n = 0; for (const [x, z, a] of spots) { if (++n > 160) break; S.breach.leeren(); B.neu(); S.spieler.setzeOrt(x, z, a); S.spieler.nick = 0; laufe(0.05); druck('umschalt'); laufe(0.35); if (S.breach.loecher.length) { window.__wand = [x, z, a]; const L = S.breach.loecher[0]; laufe(1.2); const weg = (k.x - L.x) * -L.nx + (k.z - L.z) * -L.nz; return { n, von: window.__wand.map((v) => +v.toFixed(2)), ort: [k.x, k.y, k.z].map((v) => +v.toFixed(1)), n_: [L.nx, L.nz], boden: k.boden, l: L.l, weg, ok: weg > L.l, frei: !R.innen(k.x, k.y + 1, k.z) }; } }
  return { n, spots: spots.length };
});
pruef('Breach bricht durch eine Hauswand und kommt dahinter frei heraus', r.ok && r.frei, JSON.stringify(r));
if (r.ok && bilder) {
  await s.evaluate(() => { const S = __spiel; S.breach.leeren(); B.neu(); S.spieler.setzeOrt(...__wand); laufe(0.3); druck('umschalt'); let n = 0; while (!S.breach.loecher.length && n++ < 30) laufe(1 / 60); }); await bild('mauer0');
  await s.evaluate(() => { laufe(0.5); const S = __spiel, L = S.breach.loecher[0]; S.spieler.setzeOrt(L.x + L.nx * 4 + L.nz * 1.2, L.z + L.nz * 4 - L.nx * 1.2, Math.atan2(L.nx, L.nz)); laufe(0.2); }); await bild('mauer1'); await s.evaluate(() => { const S = __spiel, L = S.breach.loecher[0]; S.spieler.setzeOrt(L.x + L.nx * (L.l + 0.6), L.z + L.nz * (L.l + 0.6), Math.atan2(L.nx, L.nz)); laufe(0.2); }); await bild('mauer2');
}
r = await s.evaluate(() => { laufe(8); return { loecher: __spiel.breach.loecher.length, raum: __spiel.raum.loecher.length, bilder: __spiel.breach.bilder.length }; });
pruef('das Loch schließt sich wieder', !r.loecher && !r.raum && !r.bilder, JSON.stringify(r));
}
const h = await hell(); pruef('Bild ist nicht schwarz', h > 20, String(h));
pruef('keine Fehlermeldung', !fehler.length, fehler.slice(0, 4).join(' | '));
await b.close(); srv.close(); console.log(schlecht ? `${schlecht} Prüfungen schlecht` : 'Funke in Ordnung'); process.exit(schlecht ? 1 : 0);
