// Button im echten Spiel, mit eigener Uhr: Tatzen, Füllung, Beschützer, Knuddler, Flicken, Sofa, Landung, Ulti, Tod.
//   node tests/button_browser.mjs ["stadt=brooklyn&modus=frei"]   BILDER=1 legt Bilder in tests/bilder/button_*.png ab. Ende 1 bei Fehlern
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
const s = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +process.env.DPR || 1 }), fehler = [];
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('Konsole: ' + m.text().slice(0, 600)); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; }; performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=button&stufe=${process.env.STUFE || 'mittel'}&${par}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => {
  window.__uhr = performance.now(); const S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); };
  // laufe(Sekunden, { feuer, vor, seit, tasten }): so lange spielen
  window.laufe = (sek, e = {}) => { const E = S.eingabe; for (let t = 0; t < sek; t += 1 / 60) { E.aktiv = true; E.feuer = !!e.feuer; E.zweit = !!e.zweit; E.tasten.clear(); for (const k of e.tasten || []) E.tasten.add(k); window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); if (e.je) e.je(); } E.feuer = false; E.tasten.clear(); };
  S.bild.schlag = () => {};   // das Comic-Standbild läuft nach gezeichneten Bildern ab, hier wird kaum gezeichnet
  window.druck = (...n) => { for (const x of n) S.eingabe.einmal.add(x); };
  window.P = () => S.heldenspiel.aktiv;
  window.schau = (x, y, z) => { const k = S.spieler.k, a = S.spieler.augeY; S.spieler.gier = Math.atan2(k.x - x, k.z - z); S.spieler.nick = Math.atan2(y - a, Math.hypot(x - k.x, z - k.z)); };
});
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
for (let i = 0; i < 100 && !(await s.evaluate(() => { laufe(1 / 60); return !!P().b && !!__spiel.buttonDa(); })); i++) await s.waitForTimeout(200);   // sein Modell kommt aus helden.paket nach
// Mittlere Helligkeit des gezeichneten Bilds: ein einziges NaN im Shader macht nach dem Leuchten alles schwarz
const hell = () => s.evaluate(() => { const S = __spiel, r = S.bild.r, g = r.getContext(); window.__malen = true; laufe(1 / 60); window.__malen = false; const c = document.createElement('canvas'); c.width = 64; c.height = 36; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2]; return n / (64 * 36 * 3); });
const bild = async (n) => { if (!bilder) return; await s.evaluate(() => { window.__malen = true; laufe(1 / 60, window.__halte || {}); window.__malen = false; }); await s.screenshot({ path: path.join(wurzel, `tests/bilder/button_${n}.png`), timeout: 180000 }); };
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
let schlecht = 0; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, mehr); };

let r = await s.evaluate(() => { laufe(0.5); const S = __spiel, k = S.spieler.k; return { held: S.heldId, h: k.h, leben: S.gefecht.held.max, x: k.x, z: k.z }; });
pruef('Button steht im Spiel', r.held === 'button' && r.h === 2.2 && r.leben === 1500, JSON.stringify(r)); await bild('01_start');
r = await s.evaluate(() => { const S = __spiel, A = P().tatzen.anz, K = S.kamera || S.bild.kamera; laufe(1); A.gruppe.updateWorldMatrix(true, true); K.updateMatrixWorld(); const ort = (o) => { const v = o.getWorldPosition(o.position.clone()).project(K); return [+v.x.toFixed(2), +v.y.toFixed(2)]; }; return { nadel: ort(A.nadel), rolle: ort(A.wickel), herz: ort(A.herz), hand: ort(A.K.teil.hand_l), hud: document.getElementById('hud').classList.contains('an-figur') }; });
pruef('Nadel, Garnrolle und Armband sind in Ruhe im Bild, die Mitte ist frei', r.hud && [r.nadel, r.rolle, r.herz].every(([x, y]) => x > -0.95 && x < -0.3 && y > -0.95 && y < -0.2), JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel, L = S.gefecht.stelleAuf('trooper', { weit: 3.2, ruhig: true }); laufe(0.4); const g = window.__g = L[0]; g.leben = g.max = 900; schau(g.k.x, g.k.y + 1.2, g.k.z); laufe(1.4, { feuer: true }); return { l: g.leben, lad: P().b.ladung }; });
pruef('Tatzen treffen und laden die Ulti', r.l < 900 && r.lad > 0, JSON.stringify(r)); await s.evaluate(() => { schau(__g.k.x, __g.k.y + 1.2, __g.k.z); laufe(0.45); laufe(0.2, { feuer: true }); }); await bild('02_tatze');
r = await s.evaluate(() => { const S = __spiel, H = S.gefecht.held; H.leben = H.max; P().b.neu(false); H.schutz = 0; const f = P().b.fuell; H.schaden(40); return { l: H.max - H.leben, f: f - P().b.fuell }; });
pruef('Füllung nimmt einen Teil des Schadens', r.f > 0 && r.l > 0 && r.f > r.l, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel, k = S.spieler.k, Q = S.gefecht.schlacht.geschosse, w = S.spieler.gier; window.__halte = { zweit: true }; laufe(0.4, __halte); const f = P().b.fuell; for (const s of [-1, 1]) Q.push({ x: k.x - Math.sin(w) * 9 + Math.cos(w) * s * 2, y: k.y + 1.2, z: k.z - Math.cos(w) * 9 - Math.sin(w) * s * 2, vx: Math.sin(w) * 30, vy: 0, vz: Math.cos(w) * 30, schaden: 10, rest: 3, art: s > 0 ? 'rakete' : 'bolzen', ziel: null }); laufe(0.5, __halte); return { an: P().b.schutz, weg: f - P().b.fuell, offen: Q.filter((s) => !s.freund).length, l: S.gefecht.held.leben, m: S.gefecht.held.max }; });
pruef('Beschützer fängt Schüsse neben sich', r.an && r.weg > 5 && r.offen === 0, JSON.stringify(r)); await bild('03_schutz'); await s.evaluate(() => { window.__halte = {}; laufe(0.3); });
r = await s.evaluate(() => { const k = __spiel.spieler.k, h = k.h; druck('umschalt'); laufe(0.3); return { h: k.h - h }; }); pruef('Umschalt rollt ihn nicht mehr', r.h === 0, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel, k = S.spieler.k; S.gefecht.raeume(); const g = window.__g = S.gefecht.stelleAuf('trooper', { weit: 3, ruhig: true })[0]; laufe(1.2); g.k.x = k.x - Math.sin(S.spieler.gier) * 2.8; g.k.z = k.z - Math.cos(S.spieler.gier) * 2.8; g.leben = 600; laufe(1 / 60); schau(g.k.x, g.k.y + 1.2, g.k.z); druck('nahkampf'); laufe(0.35); return { griff: !!P().b.griff, d: Math.hypot(g.k.x - k.x, g.k.z - k.z) }; }); pruef('Knuddler packt', r.griff && r.d < 2.5, JSON.stringify(r)); await bild('05_knuddler');
r = await s.evaluate(() => { const k = __spiel.spieler.k; laufe(1.6); return { d: Math.hypot(__g.k.x - k.x, __g.k.z - k.z), l: __g.leben, frei: !__g.gesteuert }; }); pruef('und wirft', r.d > 4 && r.l < 520 && r.frei, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel, b = P().b, H = S.gefecht.held; S.gefecht.raeume(); b.fuell = 0; b.ruhe = 0; H.leben = 300; laufe(0.3); const duenn = S.spieler.k.r; druck('kraft'); laufe(1); window.__x = [duenn]; return 0; }); await bild('06_naehen');
r = await s.evaluate(() => { const S = __spiel; laufe(1.6); return { duenn: __x[0], r: S.spieler.k.r, f: P().b.voll, l: S.gefecht.held.leben }; }); pruef('leer wird er schmal, Flicken füllt auf', r.duenn === 0.3 && r.r === 0.5 && r.f >= 0.59 && r.l > 440, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel, k = S.spieler.k, q = P().sofas[0]; if (!q) return null; k.x = q.x + Math.sin(q.a) * 2; k.z = q.z + Math.cos(q.a) * 2; k.y = (q.y || 0) + 0.3; k.vy = 0; laufe(0.4); schau(q.x, (q.y || 0) + 0.5, q.z); P().b.neu(false); P().b.fuell = 0; druck('kraft'); laufe(0.5); return { d: Math.hypot(k.x - q.x, k.z - q.z) }; }); await bild('07_sofa');
r = r && await s.evaluate(() => { laufe(2); return P().b.voll; }); pruef('am Sofa wird er ganz voll', r > 0.98, r);
r = await s.evaluate(() => { const S = __spiel, k = S.spieler.k; k.y += 7; laufe(0.1); laufe(1.6); return { boden: k.boden, st: S.gefecht.held.leben }; }); pruef('weiche Landung', r.boden, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel; S.gefecht.stelleAuf(['trooper', 'hound', 'trooper'], { weit: 9, ruhig: true }); P().b.lade(9999); druck('super'); laufe(0.75); return { an: P().b.aktiv, h: S.spieler.k.h }; }); await bild('08_wachsen');
r = await s.evaluate(() => { const S = __spiel; S.spieler.nick = -0.25; laufe(1.3, { feuer: true }); return { an: P().b.aktiv, h: S.spieler.k.h, auge: S.spieler.augeY - S.spieler.k.y }; }); pruef('fünf Meter groß', r.an && r.h > 3, JSON.stringify(r)); await bild('09_riese');
r = await s.evaluate(() => { const S = __spiel; laufe(9.5); return { an: P().b.aktiv, h: S.spieler.k.h }; }); pruef('wieder klein', !r.an && r.h <= 2.2, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel, H = S.gefecht.held; P().b.fuell = 600; H.schaden(9999); for (let i = 0; i < 8; i++) { H.leben = Math.min(H.leben, 1); H.schaden(9999); } laufe(0.5); return { tot: H.tot, sperre: S.spieler.gesperrt }; }); pruef('kann fallen', r.tot, JSON.stringify(r));
// Anzeige am Körper: nur Werte aus button.js, Nadel und Garnrolle in Ruhe im Bild, die Mitte frei
r = await s.evaluate(() => { const A = P().tatzen.anz, L = {}; const b = P().b;
  b.neu(true); const max = b.fuell, nur = (n, v, m) => { b.fuell = v * max; Object.assign(b, m); for (let i = 0; i < 90; i++) A.schritt(1 / 60, b); L[n] = { ...A.stand }; };
  nur('voll', 1, { ladung: 0, flickUhr: 0 }); nur('halb', 0.5, { ladung: 0.5, flickUhr: 6 }); nur('leer', 0, { ladung: 0.99, gefangen: 0.7, schutz: true }); b.ladung = 1; let hoch = 0; for (let i = 0; i < 300; i++) { A.schritt(1 / 60, b); hoch = Math.max(hoch, A.stand.herz); } L.bereit = { ...A.stand, hoch }; delete b.gefangen; b.schutz = false; nur('los', 1, { ladung: 1 }); return L; });
pruef('Anzeige am Körper folgt den Werten', r.voll.fuellung === 1 && r.voll.schleife && r.voll.perlen === 0 && r.halb.fuellung === 0.5 && Math.abs(r.halb.garn - 0.5) < 0.01 && !r.halb.schleife && r.halb.perlen === 5 && r.leer.fuellung === 0 && Math.abs(r.leer.beule - 0.7) < 0.01 && r.leer.perlen === 9 && r.bereit.hoch > 0.9 && r.bereit.herz === 0 && r.bereit.warm === 1 && r.los.beule === 0, JSON.stringify(r));
const HELL = await hell(); pruef('Bild ist nicht schwarz', HELL > 5, HELL);
console.log(schlecht ? `${schlecht} FEHLER` : 'alles gut', fehler.length ? fehler.slice(0, 5) : ''); await b.close(); srv.close(); process.exit(schlecht || fehler.length ? 1 : 0);
