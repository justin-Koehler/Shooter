// Ballasts Anzeige an den Unterarmen (ballastanzeige.js) im echten Spiel: zeigen Tacho, Platten, Bremsscheibe und Signal, was die Regeln sagen?
//   node tests/ballastanzeige_browser.mjs    BILDER=1 legt Bilder in tests/bilder/ballastanzeige_*.png ab, STUFE=kartoffel|niedrig|mittel|hoch. Ende 1 bei Fehlern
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
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 1280, height: 720 } }), fehler = [];
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('Konsole: ' + m.text().slice(0, 300)); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; }; performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=ballast&stufe=${process.env.STUFE || 'mittel'}&stadt=brooklyn&modus=frei`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => {
  window.__uhr = performance.now(); const S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); };
  S.bild.schlag = () => {};
  window.laufe = (sek) => { for (let t = 0; t < sek; t += 1 / 60) { S.eingabe.aktiv = true; window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); } };
});
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
const E = (f, a) => s.evaluate(f, a), lauf = (t) => E((t) => laufe(t), t);
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
const bild = async (n) => { if (!process.env.BILDER) return; await E(() => { window.__malen = true; laufe(1 / 60); window.__malen = false; }); await s.screenshot({ path: path.join(wurzel, `tests/bilder/ballastanzeige_${n}.png`), timeout: 180000 }); };
let schlecht = 0; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, mehr); };
await lauf(1);
await E(() => {
  const S = __spiel; window.b = S.heldenspiel.aktiv.b; window.held = S.gefecht.held; window.hoerner = 0; const t = S.klang._ton; S.klang._ton = function (art, f, ...r) { if (art === 'sawtooth' && f === 311) hoerner++; return t.call(this, art, f, ...r); };
  let A = null; S.schuss.halter.traverse((o) => { if (o.userData.anzeige) A = o.userData.anzeige; }); window.A = A;
  // Ecken eines Bauteils im Bild, −1..1
  window.imBild = (o, r) => { S.schuss.szene.updateMatrixWorld(true); S.schuss.kamera.updateMatrixWorld(true); let m = 0; for (const [x, y] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const p = o.localToWorld(new S.THREE.Vector3(x, y, 0.02)).project(S.schuss.kamera); m = Math.max(m, Math.abs(p.x), Math.abs(p.y)); } return +m.toFixed(3); };
  window.mitte = (o) => { const p = o.localToWorld(new S.THREE.Vector3()).project(S.schuss.kamera); return Math.hypot(p.x, p.y); };
  window.stand = () => ({ w: A.w, nadel: A.nadel, zeiger: A.zeiger.rotation.z, stufe: A.stufe, offen: [0, 1, 2, 3].map((i) => +A.L['panzer_' + i].rotation.y.toFixed(2)), da: [0, 1, 2, 3].map((i) => +A.L['panzer_' + i].scale.x.toFixed(2)), hitze: A.hitze, zange: A.zange, signal: A.signal, blende: A.blende, tacho: imBild(A.L.tacho, 0.1), lampe: imBild(A.R.signal, 0.03), scheibe: mitte(A.R.scheibe), frei: Math.min(mitte(A.L.tacho), mitte(A.R.signal)) });
  window.halte = (o, sek) => { for (let t = 0; t < sek; t += 1 / 60) { if ('panzer' in o) { held.panzer = held.panzerMax * o.panzer; held.ruhe = 0; } for (const k in o) if (k !== 'panzer') b[k] = o[k]; laufe(1 / 60); } return stand(); };
});
let r = await E(() => halte({ panzer: 1 }, 1)); await bild('ruhe');
pruef('Ruhe: Zeiger auf 0, Platten zu, Scheibe kalt, Zange offen, Signal rot', r.w.kmh < 0.1 && r.nadel < 0.1 && r.stufe === 0 && r.offen.every((x) => Math.abs(x) < 0.02) && r.hitze === 0 && r.zange > 0.95 && r.signal === 0, JSON.stringify(r));
pruef('Tacho und Signal ganz im Bild, die Mitte bleibt frei', r.tacho < 1 && r.lampe < 1 && r.frei > 0.55, JSON.stringify([r.tacho, r.lampe, r.frei]));
r = await E(() => { let zeigt = 0, schief = 0, raus = 0; for (let i = 0; i < 150; i++) { __spiel.eingabe.tasten.add('KeyW'); laufe(1 / 60); const s = stand(); schief = Math.max(schief, Math.abs(s.w.kmh - s.nadel)); raus = Math.max(raus, s.tacho); zeigt = s.nadel; } __spiel.eingabe.tasten.clear(); return { zeigt, kmh: b.tempo * 3.6, schief, raus }; }); await bild('lauf');
pruef('Lauf: Zeiger folgt der Geschwindigkeit und bleibt im Bild', r.kmh > 35 && Math.abs(r.zeigt - r.kmh) < 4 && r.schief < 14 && r.raus < 1.02, JSON.stringify(r));
await E(() => { b.abbruch(); laufe(1); });
for (const [p, st] of [[0.6, 1], [0.2, 2], [0, 3]]) { r = await E((p) => halte({ panzer: p }, 0.8), p); await bild('platten' + st); pruef(`Rüstung ${p}: Zustand ${st}`, r.stufe === st && (st < 3 ? r.da.every((x) => x > 0.99) : r.da[1] < 0.02 && r.da[3] < 0.02) && Math.min(...r.offen) < [0, -0.1, -0.7, -1.2][st], JSON.stringify([r.offen, r.da])); }
r = await E(() => { const a = halte({ panzer: 1 }, 0.15); return [a.da, halte({ panzer: 1 }, 2)]; }); pruef('Reparatur: erst eine Platte, am Ende alle zu', r[0][3] < 0.1 && r[1].da.every((x) => x > 0.99) && r[1].offen.every((x) => Math.abs(x) < 0.02), JSON.stringify([r[0], r[1].da]));
r = await E(() => { __spiel.eingabe.einmal.add('kraft'); laufe(0.5); const heiss = stand(); b.bremsUhr = Math.min(b.bremsUhr, 1); laufe(0.5); const warm = stand(); laufe(1.4); return [heiss, warm, stand()]; });
pruef('E: Scheibe glüht und Zange klemmt, dann kalt und offen', r[0].hitze > 0.8 && r[0].zange < 0.35 && r[1].hitze < r[0].hitze && r[2].hitze === 0 && r[2].zange > 0.95, JSON.stringify(r.map((x) => [x.hitze, x.zange])));
r = await E(() => { const a = halte({ rad: { antrieb: true, einschlag: true, traegheit: false } }, 1).signal; const v = hoerner; const g = halte({ phase: 'bereit' }, 1.5); return { a, signal: g.signal, blende: g.blende, horn: hoerner - v }; }); await bild('bereit');
pruef('Ultimate: gelb, dann grün, Horn genau einmal', r.a === 1 && r.signal === 2 && r.blende === 2 && r.horn <= 1, JSON.stringify(r));
r = await E(() => { __spiel.eingabe.einmal.add('super'); laufe(0.5); const a = stand().signal; b.ultiRest = 1; laufe(0.3); const c = stand().signal; b.ultiRest = 0.01; laufe(2); return [a, c, stand().signal, b.phase]; }); pruef('Ultimate läuft: grün, kurz vor Schluss gelb, danach rot', r[0] === 2 && r[1] === 1 && r[2] === 0, JSON.stringify(r));
r = await E(() => { __spiel.gefecht.raeume(); b.abbruch(); laufe(1); __spiel.eingabe.einmal.add('schau'); laufe(1.6); const a = A.klappe; laufe(3); return [a, A.klappe]; }); await bild('foto'); pruef('F: Klappe über dem Foto geht auf und wieder zu', r[0] > 0.95 && r[1] < 0.02, JSON.stringify(r));
r = await E(() => { __spiel.eingabe.einmal.add('schau'); laufe(1.2); __spiel.eingabe.einmal.add('nahkampf'); laufe(0.4); return A.klappe; }); pruef('Ein Schlag bricht das Ansehen sofort ab', r < 0.2, r);
r = await E(() => getComputedStyle(document.querySelector('#waffe')).display + getComputedStyle(document.querySelector('#faehig')).display); pruef('unten rechts kein HUD', r === 'nonenone', r);
pruef('keine Fehler', !fehler.length, fehler.join(' | '));
await b.close(); srv.close(); process.exit(schlecht ? 1 : 0);
