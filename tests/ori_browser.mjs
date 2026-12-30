// Ori im echten Spiel, mit eigener Uhr: Klingen, Faltlinien, Rückruf, Fächer, Papierflieger, drei Tiere, Drache, Tod, Heldenwechsel.
//   node tests/ori_browser.mjs ["stadt=brooklyn&modus=frei"]   BILDER=1 legt Bilder in tests/bilder/ori_*.png ab. Ende 1 bei Fehlern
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
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=ori&stufe=${process.env.STUFE || 'mittel'}&${par}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => {
  window.__uhr = performance.now(); const S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); };
  // laufe(Sekunden, { feuer, vor, seit, tasten }): so lange spielen
  window.laufe = (sek, e = {}) => { const E = S.eingabe; for (let t = 0; t < sek; t += 1 / 60) { E.aktiv = true; E.feuer = !!e.feuer; E.tasten.clear(); for (const k of e.tasten || []) E.tasten.add(k); window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); if (e.je) e.je(); } E.feuer = false; E.tasten.clear(); };
  S.bild.schlag = () => {};   // das Comic-Standbild läuft nach gezeichneten Bildern ab, hier wird kaum gezeichnet
  window.druck = (...n) => { for (const x of n) S.eingabe.einmal.add(x); };
  window.P = () => S.heldenspiel.aktiv;
  window.schau = (x, y, z) => { const k = S.spieler.k, a = S.spieler.augeY; S.spieler.gier = Math.atan2(k.x - x, k.z - z); S.spieler.nick = Math.atan2(y - a, Math.hypot(x - k.x, z - k.z)); };
});
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
// Mittlere Helligkeit des gezeichneten Bilds: ein einziges NaN im Shader macht nach dem Leuchten alles schwarz
const hell = () => s.evaluate(() => { const S = __spiel, r = S.bild.r, g = r.getContext(); window.__malen = true; laufe(1 / 60); window.__malen = false; const c = document.createElement('canvas'); c.width = 64; c.height = 36; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2]; return n / (64 * 36 * 3); });
const bild = async (n) => { if (!bilder) return; await s.evaluate(() => { window.__malen = true; laufe(1 / 60, window.__halte || {}); window.__malen = false; }); await s.screenshot({ path: path.join(wurzel, `tests/bilder/ori_${n}.png`), timeout: 180000 }); };
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
let schlecht = 0; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, mehr); };

const E = (f, a) => s.evaluate(f, a);
let r = await E(() => { laufe(0.5); const S = __spiel, k = S.spieler.k; window.__ort = [k.x, k.y, k.z, S.spieler.gier]; window.heim = () => { S.gefecht.raeume(); [k.x, k.y, k.z, S.spieler.gier] = __ort; k.vy = 0; S.spieler.nick = 0; S.gefecht.held.leben = S.gefecht.held.max; laufe(0.1); };
  window.stell = (art, weit, mehr = {}) => { const g = S.gefecht.stelleAuf(art, { weit, ruhig: true, ...mehr }); laufe(0.2); return g; }; window.auf = (g, h = 0.55) => schau(g.k.x, g.k.y + g.a.h * h, g.k.z); window.lp = (g) => Math.max(0, g.leben) + (g.ruestung || 0) + (g.schild || 0); return { held: S.heldId, leben: S.gefecht.held.max }; });
pruef('Ori steht im Spiel', r.held === 'ori' && r.leben === 225, JSON.stringify(r)); await bild('01_start');
r = await E(() => { window.g = stell('trooper', 9)[0]; g.leben = 900; auf(g); laufe(0.1); const l = lp(g); laufe(0.3, { feuer: true, je: () => auf(g) }); return { d: l - lp(g), mag: P().mag.zahl, stand: P().falten.stand(g) }; });
pruef('Klingen treffen und ritzen Faltlinien', r.d >= 20 && r.stand >= 1 && r.mag < 18, JSON.stringify(r)); await bild('02_wurf');
r = await E(() => { laufe(0.6, { feuer: true, je: () => auf(g) }); laufe(0.15); return { voll: P().falten.gefaltet(g), da: P().klingen.draussen }; }); pruef('Drei Treffer: gefaltet, Klingen stecken', r.voll && r.da >= 3, JSON.stringify(r)); await bild('03_gefaltet');
r = await E(() => { const l = lp(g), m = P().mag.zahl, n = P().klingen.draussen; druck('rechts'); laufe(0.09); return { l, m, n }; }); await bild('04_rueckruf');
{ const v = r; r = await E(() => { laufe(1.2); return { l: lp(g), m: P().mag.zahl, da: P().klingen.liste.length, k: P().klingen.kuehl }; }); pruef('Unfold: Schaden auf dem Rückweg, Magazin füllt sich', r.l < v.l && r.m === Math.min(18, v.m + v.n) && r.da === 0 && r.k > 3, JSON.stringify([v, r])); }
r = await E(() => { const m = P().mag; m.zahl = 1; laufe(0.3, { feuer: true }); const a = m.laedt > 0; laufe(0.3); return { a }; }); await bild('05_nachladen'); r.n = await E(() => { laufe(1); return P().mag.zahl; }); pruef('Nachladen von selbst', r.a && r.n === 18, JSON.stringify(r));
// Schildträger: Rückruf trifft von hinten
r = await E(() => { heim(); const b = window.b = stell('bulwark', 7)[0]; b.leben = 900; auf(b, 0.5); const K = P().klingen; K.kuehl = 0; const x = b.k.x + Math.sin(b.gier) * 4, z = b.k.z + Math.cos(b.gier) * 4; for (let i = 0; i < 4; i++) K.steckt(K.wirf({ x, y: b.k.y + 1, z }, { x: 0, y: 0, z: -1 }), { x: x + i * 0.05, y: b.k.y + 0.9, z }); const l = b.leben + (b.ruestung || 0); druck('rechts'); laufe(0.8); return { l, n: b.leben + (b.ruestung || 0) }; });
pruef('Unfold trifft den Schildträger von hinten voll', r.l - r.n >= 60, JSON.stringify(r));
// Fächer
r = await E(() => { heim(); window.g = stell('trooper', 2.2)[0]; g.leben = 900; auf(g); const F = P().falten; for (let i = 0; i < 3; i++) F.treffer(g); const l = g.leben + (g.ruestung || 0); druck('nahkampf'); laufe(0.2); return { l, n: g.leben + (g.ruestung || 0), flach: P().flach.has(g), voll: F.gefaltet(g) }; });
pruef('Fold: 70 Schaden, verbraucht die Linien, faltet flach', r.l - r.n >= 45 && r.flach && !r.voll, JSON.stringify(r)); await E(() => { const S = __spiel; laufe(0.02); }); await bild('06_flach'); r = await E(() => { laufe(0.8); const b = __spiel.gefecht.bild.bilder.get(g.nr); return [b.o.scale.x, b.o.rotation.z]; }); pruef('… und entfaltet sich wieder', r[0] > 0.9 && Math.abs(r[1]) < 0.01, r.join());
// Papierflieger
r = await E(() => { heim(); const S = __spiel, k = S.spieler.k, x = k.x, z = k.z; S.spieler.nick = 0.35; druck('umschalt'); laufe(0.75); return { weg: Math.hypot(k.x - x, k.z - z), hoch: k.y - __ort[1], an: P().flug.an, schirm: S.gefecht.held.schirm(100), kam: Math.hypot(S.kamera.position.x - k.x, S.kamera.position.z - k.z) }; });
pruef('Papierflieger: fliegt mit 16 m/s, steigt, 25 % weniger Schaden, Kamera dahinter', r.weg > 8 && r.weg < 14 && r.hoch > 3 && r.an && r.schirm === 75 && r.kam > 1.5, JSON.stringify(r)); await bild('07_flug');
r = await E(() => { const S = __spiel, k = S.spieler.k; laufe(1.9); const vorher = k.y; laufe(2.5); return { an: P().flug.an, h: k.h, r: k.r, auge: S.spieler.augeY - k.y, y: k.y, kuehl: P().flug.kuehl, kam: Math.hypot(S.kamera.position.x - k.x, S.kamera.position.z - k.z) }; }); pruef('Landet von selbst, wieder volle Größe', !r.an && r.h === 1.8 && r.auge > 1.6 && r.kuehl > 0 && r.kam < 0.1, JSON.stringify(r));
r = await E(() => { heim(); const S = __spiel, k = S.spieler.k; window.g = stell('trooper', 7)[0]; g.leben = 900; for (let i = 0; i < 3; i++) P().falten.treffer(g); P().flug.kuehl = 0; const l = g.leben + (g.ruestung || 0); auf(g, 0.4); druck('umschalt'); laufe(0.9, { je: () => {} }); const n = g.leben + (g.ruestung || 0); druck('umschalt'); laufe(0.5); return { l, n, an: P().flug.an, vorbei: Math.hypot(k.x - __ort[0], k.z - __ort[2]) }; }); pruef('Flug durch ein gefaltetes Ziel: Schaden; Shift bricht ab', r.l - r.n >= 40 && !r.an && r.vorbei > 7, JSON.stringify(r));
// Tiere
r = await E(() => { heim(); window.g = stell('trooper', 14)[0]; g.leben = 900; const Q = P(); Q.form = 'kranich'; Q.falten.treffer(g); auf(g); druck('kraft'); laufe(0.35, { tasten: [] }); return { n: Q.kraniche.length }; }); await bild('08_kraniche'); { const v = r.n; r = await E(() => { const l = lp(g); laufe(2.5); return { l, n: lp(g), zeigt: P().zeigt.has(g), voll: P().falten.gefaltet(g), rest: P().kraniche.length }; }); pruef('Drei Kraniche treffen und zeigen den Gegner', v === 3 && r.n < r.l && r.zeigt && r.rest === 0, JSON.stringify(r)); } await bild('09_enthuellt');
r = await E(() => { heim(); laufe(10.2); druck('kraft'); laufe(4); return { n: P().kraniche.length, sitzt: P().kraniche.filter((q) => q.sitzt).length, sitz: P().kraniche.map((q) => q.sitz && +(q.sitz.y - __ort[1]).toFixed(1)) }; }); pruef('Ohne Gegner bleiben sie da und setzen sich', r.n === 3 && r.sitzt >= 1, JSON.stringify(r)); await E(() => { const q = P().kraniche.find((x) => x.sitzt); if (q) schau(q.x, q.y, q.z); }); await bild('10_sitzen'); if (process.env.WAS) console.log(await E(() => { const S = __spiel, k = S.spieler.k, L = []; S.scene.traverse((o) => { if (!o.isMesh || !o.visible || !o.geometry.boundingSphere) return; const p = o.getWorldPosition(o.position.clone()); if (Math.hypot(p.x - k.x, p.z - k.z) < 25 && p.y < 4 && Math.hypot(p.x, p.z) > 1) { let q = o, w = []; while (q) { w.push(q.name || q.type); q = q.parent; } L.push([p.x, p.y, p.z].map(Math.round) + ' ' + o.geometry.type + ' ' + (o.material.type) + ' ' + w.slice(0, 5)); } }); return L.slice(0, 40).join('\n'); }));
r = await E(() => { heim(); laufe(10.2); const L = window.L = stell(['trooper', 'trooper', 'hound'], 12); for (const g of L) g.leben = 900; const Q = P(); Q.form = 'fuchs'; auf(L[0], 0.3); druck('kraft'); laufe(0.55); return { da: !!Q.fuchs, lockt: !!__spiel.gefecht.lockt }; }); await E(() => { const f = P().fuchs; if (f) schau(f.x, f.y + 0.4, f.z); }); await bild('11_fuchs'); { const v = r; r = await E(() => { const l = L.reduce((a, g) => a + g.leben + (g.ruestung || 0), 0); laufe(4.7); return { l, n: L.reduce((a, g) => a + g.leben + (g.ruestung || 0), 0), da: !!P().fuchs, lockt: !!__spiel.gefecht.lockt }; }); pruef('Fuchs lockt, platzt nach 5 s', v.da && v.lockt && !r.da && !r.lockt && r.n < r.l, JSON.stringify(r)); }
r = await E(() => { heim(); laufe(10.2); window.g = stell('trooper', 10)[0]; g.leben = 900; const Q = P(); Q.form = 'kroete'; auf(g); druck('kraft'); laufe(0.5); const t = Q.kroete; const v = t.leben, S = __spiel, vx = Math.sin(t.gier), vz = Math.cos(t.gier); for (let i = 0; i < 5; i++) S.gefecht.schlacht.geschosse.push({ x: t.x - vx * (4 + i), y: t.y + 1.1, z: t.z - vz * (4 + i), vx: vx * 30, vy: 0, vz: vz * 30, schaden: 10, rest: 3, art: 'bolzen', ziel: null }); const l = S.gefecht.held.leben; laufe(0.3); return { v, n: t.leben, l, ln: S.gefecht.held.leben, x: t.x }; }); pruef('Schildkröte fängt Schüsse', r.n < r.v && r.ln >= r.l, JSON.stringify(r)); await bild('12_schildkroete');
r = await E(() => { const l = g.leben + (g.ruestung || 0); P().kroete.leben = 0.1; P().kroete.rest = 0.01; laufe(0.12); return { l, n: g.leben + (g.ruestung || 0), da: !!P().kroete }; }); pruef('Panzer bricht und fächert nach vorn', !r.da && r.n < r.l, JSON.stringify(r)); await bild('13_splitter');
await E(() => { laufe(0.5); druck('kraft'); laufe(0.5, { tasten: ['KeyE'] }); window.__halte = { tasten: ['KeyE'] }; }); r = await E(() => !document.getElementById('ori-wahl').hidden); await bild('14_auswahl'); r = [r, await E(() => { laufe(0.1, { tasten: ['KeyE', 'Digit1'] }); window.__halte = {}; laufe(0.1); return [document.getElementById('ori-wahl').hidden, P().form]; })]; pruef('E halten öffnet die Auswahl, 1 wählt den Kranich', r[0] && r[1][0] && r[1][1] === 'kranich', JSON.stringify(r));
// Drache
r = await E(() => { heim(); laufe(0.3); const L = window.L = stell(['trooper', 'trooper', 'bulwark'], 13); for (const g of L.slice(1)) g.leben = 900; P().drache.voll = 1; schau(L[1].k.x, L[1].k.y + 1, L[1].k.z); druck('super'); laufe(0.7); return P().drache.an; }); pruef('Senbazuru startet', r); await bild('15_drache_start');
r = await E(() => { const l = L.map((g) => g.leben + (g.ruestung || 0)), D = P().drache, je = () => { const g = L.find((x) => x.leben > 0); if (g) schau(g.k.x, g.k.y + 1.4 + Math.sin(D.rest * 2), g.k.z); }; laufe(1.1, { je }); return { l, D: D.rest }; }); await bild('16_drache'); await E(() => { schau(P().drache.p.x, P().drache.p.y + 2, P().drache.p.z); laufe(0.7); }); await bild('17_drache_nah');
{ const v = r; r = await E(() => { const g = L[1]; laufe(3, { je: () => schau(g.k.x, g.k.y + 1.5, g.k.z) }); laufe(0.75); return { n: L.map((g) => Math.max(0, g.leben) + (g.ruestung || 0)), an: P().drache.an, max: Math.max(...P().drache.summe.values()), voll: P().drache.voll }; }); pruef('Drache trifft, höchstens 550 je Ziel, endet nach 6 s', !r.an && r.max > 100 && r.max <= 550.01 && r.n.some((x, i) => x < v.l[i]), JSON.stringify([v, r])); } await bild('18_ende');
// Tod im Flug, Wechsel
r = await E(() => { const S = __spiel; heim(); P().flug.kuehl = 0; druck('umschalt'); laufe(0.3); S.heldenspiel.aufraeumen('tod'); return { h: S.spieler.k.h, an: P().flug.an, lockt: S.gefecht.lockt }; }); pruef('Tod im Flug räumt auf', r.h === 1.8 && !r.an && !r.lockt, JSON.stringify(r));
pruef('Keine Fehler in der Konsole', !fehler.length, [...new Set(fehler)].slice(0, 4).join('\n'));
await b.close(); srv.close(); process.exit(schlecht ? 1 : 0);
