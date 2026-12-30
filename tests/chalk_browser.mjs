// Chalk im echten Spiel, mit eigener Uhr und echten Mausereignissen beim Zeichnen.
//   node tests/chalk_browser.mjs [teil]   teil: zeichnen | bauten | kampf | doodle (ohne: alle nebeneinander)   BILDER=1 legt Bilder in tests/bilder/chalk_*.png ab
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const teil = process.argv[2], ich = fileURLToPath(import.meta.url);
if (!teil) { const E = await Promise.all(['zeichnen', 'bauten', 'kampf', 'doodle'].map((t) => new Promise((ok) => { const p = spawn(process.execPath, [ich, t], { stdio: ['ignore', 'pipe', 'inherit'] }); let a = ''; p.stdout.on('data', (d) => { a += d; }); p.on('close', (c) => { console.log('== ' + t + '\n' + a.trim()); ok(c); }); }))); process.exit(E.some(Boolean) ? 1 : 0); }
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(ich), '..'), typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a);
}).listen(0);
const bilder = !!process.env.BILDER, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +process.env.SCHARF || 1 }), fehler = [];
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push('Konsole: ' + m.text().slice(0, 600)); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; }; performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=chalk&stufe=${process.env.STUFE || 'mittel'}&stadt=brooklyn&modus=frei&probe=1`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => {
  window.__uhr = performance.now(); const S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); }; S.bild.schlag = () => {};
  window.laufe = (sek, e = {}) => { const E = S.eingabe; for (let t = 0; t < sek; t += 1 / 60) { E.aktiv = true; E.feuer = !!e.feuer; E.tasten.clear(); for (const k of e.tasten || []) E.tasten.add(k); window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); if (e.je) e.je(); } E.feuer = false; E.tasten.clear(); };
  window.druck = (...n) => { for (const x of n) S.eingabe.einmal.add(x); }; window.C = () => S.heldenspiel.aktiv;
  window.schau = (x, y, z) => { const k = S.spieler.k, a = S.spieler.augeY; S.spieler.gier = Math.atan2(k.x - x, k.z - z); S.spieler.nick = Math.atan2(y - a, Math.hypot(x - k.x, z - k.z)); };
  window.ziel = (x, y, z) => { schau(x, y, z); laufe(1 / 60); };   // schauen und die Kamera nachziehen, bevor gebaut wird
  window.vor = (w) => { const g = S.spieler.gier, k = S.spieler.k; return { x: k.x - Math.sin(g) * w, z: k.z - Math.cos(g) * w }; };
  window.neu = () => { S.gefecht.raeume(); C().neu(true); S.spieler.setzeOrt(...__ort); S.gefecht.held.leben = 250; S.spieler.nick = -0.12; S.spieler.vx = S.spieler.vz = 0; laufe(0.3); };
});
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
const bild = async (n, vorher = '') => { if (!bilder) return; await s.evaluate((v) => { window.__malen = true; if (v) eval(v); laufe(1 / 60); window.__malen = false; }, vorher); await s.screenshot({ path: path.join(wurzel, `tests/bilder/chalk_${n}.png`), timeout: 180000 }); };
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
let schlecht = 0, r; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, typeof mehr === 'string' ? mehr : JSON.stringify(mehr)); };
await s.evaluate(() => { laufe(0.5); const S = __spiel, k = S.spieler.k; window.__ort = [k.x, k.z, S.spieler.gier]; neu(); });

if (process.argv[2] === 'doodlebilder') {   // nur Bilder von Doodle im Gefecht: Auftritt | Kampf | Abschied und Bauten (Teil 1 bis 3)
  await s.waitForFunction('C().ansicht.doodleBild.fertig', null, { timeout: 30000, polling: 200 }); const T = process.argv[3] || '1';
  const __stell = `{ const d = C().doodle, g = d.gier, f = 7.5, q = 5.2; __spiel.spieler.setzeOrt(d.x - Math.sin(g) * f + Math.cos(g) * q, d.z - Math.cos(g) * f - Math.sin(g) * q, 0); schau(d.x, d.y + 2.3 + (d.phase === 'stampf' ? 1 : 0), d.z); }`;
  await s.evaluate(() => { neu(); C().laden(); druck('super'); });
  if (T === '1') { let n = 0, t0 = 0; for (const t of [0.2, 0.52, 0.92, 1.16, 1.5, 1.74, 2.6]) { await s.evaluate((d) => { laufe(d); }, t - t0); t0 = t; await bild('doodle_a' + ++n, '{ const d = C().doodle; schau(d.x, d.y + ' + (t < 1 ? 0.2 : 2) + ', d.z); }'); } }
  else {
    if (T === '3') await s.evaluate(() => { laufe(2.2); }); else await s.evaluate(() => { laufe(2.2); const S = __spiel; S.gefecht.stelleAuf(['trooper', 'trooper', 'trooper', 'trooper', 'bulwark'], { weit: 15 }); for (const g of S.gefecht.schlacht.gegner) g.leben = g.max = 900; });
    const bis = (was) => s.evaluate((w) => { const f = new Function('d', 'return ' + w); let n = 0; while (n++ < 900 && C().doodle && !f(C().doodle)) { const d = C().doodle; schau(d.x, d.y + 2.4, d.z); __spiel.gefecht.held.leben = 250; laufe(1 / 60); } return C().doodle && C().doodle.phase; }, was);
    if (T === '2') { console.log(await bis("d.phase === 'steht' && d.tempo > 4")); await bild('doodle_b1', __stell); console.log(await bis("d.phase === 'schlag' && d.t > .26 && d.t < .34")); await bild('doodle_b2', __stell); console.log(await bis("d.phase === 'schlag' && d.t > .42 && d.t < .5")); await bild('doodle_b3', __stell); console.log(await bis("d.phase === 'stampf' && d.t > .5 && d.t < .8 || d.phase === 'sog' && d.t > .6")); await bild('doodle_b4', __stell); }
    else { await s.evaluate(() => { const D = C().doodle; C().blatt.farbe = 100; ziel(D.x, 0, D.z); C().baue('linie'); }); console.log(await bis("d.panzer > 0 && d.phase === 'steht'")); await bild('doodle_c1', __stell); console.log(await bis("d.phase === 'ende' && d.t > .4")); await bild('doodle_c2'); await s.evaluate(() => { laufe(3); const w = C().ansicht.waende[0]; if (w) { const p = w.o.position, n = p.clone().set(0, 0, 1).applyQuaternion(w.o.quaternion); __spiel.spieler.setzeOrt(p.x + n.x * 5.5 - n.z * 2, p.z + n.z * 5.5 + n.x * 2, 0); schau(p.x, p.y, p.z); } }); await bild('doodle_c3', '{ const w = C().ansicht.waende[0]; if (w) schau(w.o.position.x, w.o.position.y, w.o.position.z); }'); }
  }
  for (const f of new Set(fehler)) console.log('!!', f); await b.close(); srv.close(); process.exit();
}
if (process.argv[2] === 'ego') {   // nur Bilder: Ego-Sicht, Nachladen, Warten (gehört nicht zur Probe)
  await s.waitForFunction('C().ansicht.ego.fertig', null, { timeout: 30000, polling: 200 }); await bild('ego_0', 'laufe(0.3)');
  await s.evaluate(() => { C().blatt.farbe = 25; C().blatt.ruhe = 9; laufe(0.4); }); await bild('ego_wenig');
await b.close(); srv.close(); process.exit();
}
if (process.argv[2] === 'warten') {   // nur Bilder: er malt beim Warten ein Männchen
  await s.waitForFunction('C().ansicht.ego.fertig', null, { timeout: 30000, polling: 200 }); await s.evaluate(() => { neu(); laufe(8.2); }); await bild('ego_malt'); await s.evaluate(() => { let n = 0; while (n++ < 700 && C().ansicht.maennchen.phase !== 'lebt') laufe(1 / 60); laufe(0.4); }); await bild('ego_lebt'); await s.evaluate(() => { neu(); C().laden(0.6); }); await bild('ulti_60'); await s.evaluate(() => { C().laden(); laufe(1); }); await bild('ulti_voll'); await s.evaluate(() => { druck('super'); laufe(5); }); await bild('ulti_da'); for (const x of new Set(fehler)) console.log('!!', x); await b.close(); srv.close(); process.exit();
}
const FORM = { linie: [[-110, 6], [115, -8]], kreis: Array.from({ length: 15 }, (_, i) => [Math.cos(i * 0.43) * 85 - 85, Math.sin(i * 0.43) * 78]), dreieck: [[0, 0], [95, 150], [-92, 158], [6, 8]], stern: [[0, 0], [52, 160], [-82, 62], [84, 58], [-50, 164], [4, 6]] };
// mit der echten rechten Maustaste malen; bis: 'halb' lässt die Taste gedrückt
async function male(form, bis) {
  await s.mouse.move(640, 360); await s.mouse.down({ button: 'right' }); await s.evaluate(() => laufe(1 / 60)); const [x0, y0] = form[0];
  for (let i = 1; i < form.length; i++) { await s.mouse.move(640 + form[i][0] - x0, 360 + form[i][1] - y0, { steps: form.length > 9 ? 1 : 4 }); await s.evaluate(() => laufe(2 / 60)); }
  if (bis === 'halb') return; await s.mouse.up({ button: 'right' }); await s.evaluate(() => laufe(1 / 60));
}
if (teil === 'zeichnen') {
  r = await s.evaluate(() => ({ held: __spiel.heldId, leben: __spiel.gefecht.held.max, h: __spiel.spieler.k.h })); pruef('Chalk steht im Spiel', r.held === 'chalk' && r.leben === 250 && r.h === 1.78, r); await bild('01_start');
  for (const [art, form] of Object.entries(FORM)) {
    await s.evaluate(() => neu()); await s.mouse.move(640, 360); await s.evaluate(() => laufe(1 / 60)); const g0 = await s.evaluate(() => [__spiel.spieler.gier, __spiel.spieler.nick]); await male(form, 'halb'); r = await s.evaluate(() => ({ name: C().malt && C().malt.name, g: [__spiel.spieler.gier, __spiel.spieler.nick] }));
    pruef(`${art}: beim Malen erkannt, Blick bleibt stehen`, r.name === art && r.g[0] === g0[0] && r.g[1] === g0[1], r); await bild('02_malen_' + art); await s.mouse.up({ button: 'right' }); await s.evaluate(() => laufe(1 / 60));
    r = await s.evaluate(() => ({ da: C().blatt.liste.map((x) => x.art), farbe: C().blatt.farbe, probe: C().probe.text })); pruef(`${art}: gebaut`, r.da.join() === art && r.farbe < 100, r);
  }
  await s.evaluate(() => neu()); await male([[0, 0], [2, 1]]); r = await s.evaluate(() => ({ n: C().blatt.liste.length, f: C().blatt.farbe, g: C().probe.gemalt })); pruef('nur geklickt: nichts passiert', r.n === 0 && r.f === 100 && r.g === 0, r);
  await male([[0, 0], [60, 0], [0, 10], [60, 20], [0, 30], [60, 40], [0, 50], [60, 60], [0, 70], [60, 80], [0, 90], [60, 100]]); r = await s.evaluate(() => ({ da: C().blatt.liste.map((x) => x.art), f: C().blatt.farbe, hin: document.getElementById('hinweis').textContent })); console.log('--   Gekritzel wird zu', JSON.stringify(r));
  r = await s.evaluate(() => { neu(); for (const i of [1, 2, 3, 4]) { laufe(2 / 60, { tasten: ['Digit' + i] }); laufe(2 / 60); } return C().blatt.liste.length; }); pruef('Tasten 1 bis 4 bauen nichts', r === 0, r);
  await s.evaluate(() => neu()); for (let i = 0; i < 5; i++) { await s.evaluate(() => { C().blatt.farbe = 100; }); await male(FORM.linie); } r = await s.evaluate(() => C().blatt.liste.length); pruef('fünf Zeichnungen stehen zugleich', r === 5, r);
  await s.evaluate(() => { neu(); C().blatt.farbe = 5; C().blatt.ruhe = 9; }); await male(FORM.linie); r = await s.evaluate(() => ({ n: C().blatt.liste.length, hin: document.getElementById('hinweis').textContent })); pruef('ohne Farbe keine Wand', r.n === 0 && /paint/.test(r.hin), r);
  r = await s.evaluate(() => { neu(); const f0 = C().blatt.farbe; laufe(2, { feuer: true }); const f1 = C().blatt.farbe; druck('nachladen'); laufe(14, { feuer: true }); const f2 = C().blatt.farbe; laufe(8); return { f0, f1, f2, f3: C().blatt.farbe, muni: getComputedStyle(document.getElementById('munition')).display }; }); pruef('Schüsse ziehen aus dem Farbbalken, danach füllt er sich', r.f1 < 86 && r.f1 > 78 && r.f2 < 30 && r.f3 === 100 && r.muni === 'none', r);
  await s.evaluate(() => neu()); await male(FORM.linie, 'halb'); r = await s.evaluate(() => { const S = __spiel; S.gefecht.held.leben = 0; S.gefecht.held.tot = true; laufe(0.2); return { m: !!C().malt, st: !!S.eingabe.strich }; }); await s.mouse.up({ button: 'right' }); pruef('Tod mitten im Strich bricht sauber ab', !r.m && !r.st, r);
  r = await s.evaluate(() => { const S = __spiel; laufe(6); S.waehleHeld('funke'); laufe(0.4); const A = C(); void A; return { h: S.heldId, k: S.gefecht.heldKaesten.length, c: document.getElementById('chalk').hidden, st: S.eingabe.strich, bl: S.schuss.blaster.visible }; }); pruef('Wechsel zu Funke hinterlässt nichts', r.h === 'funke' && !r.k && r.c && !r.st && r.bl, r);
}
if (teil === 'bauten') {
  r = await s.evaluate(() => { neu(); ziel(vor(5).x, 0.1, vor(5).z); C().baue('linie'); laufe(0.5); const w = C().blatt.liste[0], S = __spiel, m = S.raum.sicht(S.spieler.k.x, 1.2, S.spieler.k.z, w.x * 2 - S.spieler.k.x, 1.2, w.z * 2 - S.spieler.k.z, S.gefecht.extra), Q = S.gefecht.schlacht.geschosse, l0 = w.leben, p = { x: w.x * 2 - S.spieler.k.x, z: w.z * 2 - S.spieler.k.z }, l = Math.hypot(w.x - p.x, w.z - p.z); Q.push({ x: p.x, y: 1.2, z: p.z, vx: (w.x - p.x) / l * 30, vy: 0, vz: (w.z - p.z) / l * 30, schaden: 10, rest: 3, art: 'bolzen', ziel: null }); const h0 = S.gefecht.held.leben; laufe(0.6); return { sicht: m, l0, l1: w.leben, offen: Q.length, h: S.gefecht.held.leben === h0, y1: w.kasten.y1 - w.y }; });
  pruef('Wand steht, verdeckt die Sicht und fängt Schüsse', !r.sicht && r.l1 < r.l0 && !r.offen && r.h && Math.abs(r.y1 - 2.5) < 0.01, r); await bild('03_wand', 'schau(C().blatt.liste[0].x, 1.1, C().blatt.liste[0].z)');
  r = await s.evaluate(() => { const S = __spiel, w = C().blatt.liste[0], q = Math.hypot(S.spieler.k.x - w.x, S.spieler.k.z - w.z); S.eingabe.tasten.clear(); schau(w.x, 1.6, w.z); laufe(0.9, { tasten: ['KeyW'] }); const n = Math.hypot(S.spieler.k.x - w.x, S.spieler.k.z - w.z); laufe(7); return { q, n, weg: C().blatt.liste.length, k: S.gefecht.heldKaesten.length }; }); pruef('niemand läuft hindurch, nach 7 s ist sie weg', r.n > 0.4 && r.n < r.q && !r.weg && !r.k, r);
  r = await s.evaluate(() => { neu(); const S = __spiel, k = S.spieler.k; ziel(k.x - Math.sin(S.spieler.gier) * 0.1, k.y, k.z - Math.cos(S.spieler.gier) * 0.1); C().baue('linie'); laufe(0.6); return { y: k.y, boden: k.boden }; }); pruef('Wand unter den Füßen hebt ihn hoch', r.y > 2.4 && r.boden, r);
  r = await s.evaluate(() => { neu(); const S = __spiel, k = S.spieler.k; C().baue('kreis'); laufe(0.4); const q = C().blatt.liste[0], Q = S.gefecht.schlacht.geschosse, l0 = q.leben, h0 = S.gefecht.held.leben; for (let i = 0; i < 6; i++) Q.push({ x: q.x + Math.cos(i) * 9, y: 1.2, z: q.z + Math.sin(i) * 9, vx: -Math.cos(i) * 40, vy: 0, vz: -Math.sin(i) * 40, schaden: 10, rest: 3, art: 'bolzen', ziel: null }); laufe(0.5); return { d: Math.hypot(q.x - k.x, q.z - k.z), l0, l1: q.leben, offen: Q.length, h: S.gefecht.held.leben >= h0 }; }); pruef('Blase um ihn herum fängt sechs Schüsse', r.d < 3.5 && r.l1 < r.l0 && !r.offen && r.h, r); await bild('04_blase', '__spiel.spieler.nick = 0.05');
  r = await s.evaluate(() => { neu(); const S = __spiel, k = S.spieler.k; ziel(vor(3).x, 0, vor(3).z); C().baue('dreieck'); laufe(0.4); const q = C().blatt.liste[0]; window.__q = { x: q.x, z: q.z }; let hoch = 0, n = 0; for (let i = 0; i < 3; i++) { k.x = q.x; k.z = q.z; k.y = q.y + 0.05; k.vy = 0; laufe(2.2, { je: () => { hoch = Math.max(hoch, k.y - q.y); } }); n = i + 1; if (q.weg) break; } return { hoch, n, weg: q.weg }; }); pruef('Sprungbrett: bis 9 m hoch, dreimal', r.hoch > 8.3 && r.hoch < 9.6 && r.weg === 'verbraucht', r);
  await s.evaluate(() => { neu(); ziel(vor(4).x, 0, vor(4).z); C().baue('dreieck'); laufe(0.5); }); await bild('05_sprungbrett');
  r = await s.evaluate(() => { neu(); const S = __spiel, L = S.gefecht.stelleAuf('trooper', { weit: 9, ruhig: true }); laufe(0.4); const g = L[0]; window.__g = g; schau(g.k.x, 0.4, g.k.z); laufe(1 / 60); const l0 = g.leben + (g.ruestung || 0); C().baue('stern'); laufe(0.55); const v = g.leben + (g.ruestung || 0); laufe(0.5); return { l0, v, n: Math.max(0, g.leben) + (g.ruestung || 0) }; }); pruef('Falle: erst nach 0,7 s scharf, dann Schaden', r.v >= r.l0 - 1 && r.n < r.l0 - 60, r);
  await s.evaluate(() => { neu(); const S = __spiel; ziel(vor(5).x, 0, vor(5).z); C().baue('stern'); laufe(1.1); schau(C().blatt.liste[0].x, 0.6, C().blatt.liste[0].z); }); await bild('06_falle');
  r = await s.evaluate(() => { neu(); ziel(vor(5).x, 0.1, vor(5).z); C().baue('linie'); laufe(0.5); const w = C().blatt.liste[0]; ziel(w.x, 1.2, w.z); C().blatt.farbe = 40; C().blatt.ruhe = 9; druck('kraft'); laufe(0.05); const n = C().blatt.liste.length, f = C().blatt.farbe; const S = __spiel, p = vor(4), Q = S.gefecht.schlacht.geschosse; laufe(8.1); druck('kraft'); Q.push({ x: p.x, y: 1.5, z: p.z, vx: 0, vy: 0.01, vz: 0, schaden: 10, rest: 3, art: 'bolzen', ziel: null }); laufe(0.1); return { n, f, offen: Q.length }; }); pruef('Radierer: eigene Wand weg, halbe Farbe zurück, Schuss gelöscht', r.n === 0 && Math.abs(r.f - 55) < 0.5 && r.offen === 0, r);
}
if (teil === 'doodle') {
  await s.waitForFunction('C().ansicht.doodleBild.fertig && C().ansicht.ego.fertig', null, { timeout: 60000, polling: 200 });
  r = await s.evaluate(() => { neu(); druck('super'); laufe(0.1); const zuFrueh = !!C().doodle; C().laden(0.999); __spiel.gefecht.schlacht.schadenSumme += 100; laufe(0.05); const voll = C().anzeige().ulti.bereit; druck('super'); laufe(0.1); return { zuFrueh, voll, phase: C().doodle && C().doodle.phase, sichtbar: C().ansicht.doodleBild.o.visible }; }); pruef('Q ruft Doodle erst, wenn die Ladung voll ist', !r.zuFrueh && r.voll && r.phase === 'auf' && r.sichtbar, r);
  r = await s.evaluate(() => { const S = __spiel, L = S.gefecht.stelleAuf(['trooper', 'trooper', 'bulwark'], { weit: 14 }), w0 = L.reduce((a, g) => a + g.leben + g.ruestung, 0); let lockt = false, schlag = false, nan = false; for (let t = 0; t < 11; t += 0.1) { laufe(0.1); const D = C().doodle; if (!D) break; lockt ||= L.some((g) => g.lockt); schlag ||= D.phase === 'schlag' || D.phase === 'stampf'; nan ||= !Number.isFinite(D.x + D.y + D.z); S.gefecht.held.leben = 250; } return { lockt, schlag, nan, weg: w0 - L.reduce((a, g) => a + Math.max(0, g.leben) + g.ruestung, 0) }; }); pruef('Doodle lockt Gegner an und schlägt zu', r.lockt && r.schlag && !r.nan && r.weg > 100, r);
  r = await s.evaluate(() => { for (let t = 0; t < 8 && C().doodle; t += 0.1) laufe(0.1); laufe(0.2); const S = __spiel, A = C().ansicht, w = A.waende.find((x) => x.o.visible); let nr = new Set(); for (let t = 0; t < 12; t += 0.1) { laufe(0.1); S.gefecht.held.leben = 250; if (w) nr.add(w.U.nr.value); } return { da: !!C().doodle, lockt: S.gefecht.schlacht.gegner.some((g) => g.lockt), bild: A.doodleBild.o.visible, spur: !!w || A.lachen.t > 0, wand: !!w, nr: [...nr] }; }); pruef('nach 14 s zerfällt er und lässt ein Bild zurück', !r.da && !r.lockt && !r.bild && r.spur && (!r.wand || r.nr.length > 2), r);
  r = await s.evaluate(() => { neu(); C().laden(); druck('super'); laufe(2.4); const D = C().doodle; C().blatt.farbe = 100; ziel(vor(5).x, 0, vor(5).z); C().baue('linie'); let p = 0; for (let t = 0; t < 5; t += 0.1) { laufe(0.1); p = Math.max(p, D.panzer); } return { p, n: C().blatt.liste.length, schild: C().ansicht.doodleBild.schild.o.visible }; }); pruef('nimmt die Mauer als Schild', r.p === 450 && r.n === 0 && r.schild, r);
  r = await s.evaluate(() => { C().aufraeumen('wechsel'); return { da: !!C().doodle, bild: C().ansicht.doodleBild.o.visible }; }); pruef('Wechsel räumt ihn weg', !r.da && !r.bild, r);
}
if (teil === 'kampf') {
  r = await s.evaluate(() => { neu(); const S = __spiel, L = S.gefecht.stelleAuf('trooper', { weit: 10, ruhig: true }); laufe(0.4); const g = window.__g = L[0], w0 = g.leben + g.ruestung; g.leben = 900; g.a = { ...g.a }; S.gefecht.schlacht.betaeube(g, 3);   /* stands still: the machines dodge since the new enemy AI */  const auf = () => schau(g.k.x, g.k.y + g.a.h * 0.5, g.k.z); auf(); laufe(1.4, { feuer: true, je: auf }); return { w0, verlust: 900 - g.leben, farbe: C().blatt.farbe, nass: C().nass.an(g) }; }); pruef('Scribbler trifft und markiert nach vier Treffern', r.verlust > 60 && r.farbe < 92 && r.nass, r); await bild('07_markiert');
  await s.evaluate(() => { schau(__g.k.x, 1.1, __g.k.z); laufe(1 / 60); C().baue('linie'); laufe(0.4); C().nass.treffer(__g, true); laufe(0.1); }); await bild('08_durch_deckung');
  r = await s.evaluate(() => { neu(); const S = __spiel, k = S.spieler.k, x = k.x, z = k.z; S.eingabe.vor = 0; druck('umschalt'); laufe(0.5); const w = Math.hypot(k.x - x, k.z - z); return { w, n: C().gleiten.zahl }; }); pruef('Slide etwa 9 m, eine Ladung weg', r.w > 7.5 && r.w < 10.5 && r.n === 1, r); await bild('09_spur', '__spiel.spieler.gier += Math.PI; __spiel.spieler.nick = -0.25');
  r = await s.evaluate(() => { neu(); const S = __spiel, L = S.gefecht.stelleAuf('trooper', { weit: 2.2, ruhig: true }); laufe(0.35); const g = L[0]; g.leben = 500; schau(g.k.x, 1.2, g.k.z); druck('nahkampf'); laufe(0.1); return { d: 500 - g.leben, nass: C().nass.an(g) }; }); pruef('Tag trifft und markiert sofort', r.nass, r);
  // Gefecht auf eigene Faust: 40 s gegen echte Trupps, zeichnet dabei ständig. Prüft Abläufe, nicht die Schwierigkeit (der Held wird geheilt)
  r = await s.evaluate(() => { neu(); const S = __spiel; S.gefecht.stelleAuf(['trooper', 'trooper', 'hound', 'bulwark'], { weit: 16 }); let t = 0, max = 0, nan = false, tot = 0; const A = ['linie', 'stern', 'kreis', 'dreieck']; let n = 0; laufe(40, { feuer: true, tasten: ['KeyW'], je: () => { t++; const G = S.gefecht.schlacht.gegner.filter((g) => g.leben > 0), k = S.spieler.k, g = G[0]; S.gefecht.held.leben = Math.max(120, S.gefecht.held.leben); if (g) schau(g.k.x, g.k.y + g.a.h * 0.5, g.k.z); if (t % 90 === 0) { C().baue(A[n++ % 4]); } if (t % 200 === 0) druck('umschalt'); if (t % 330 === 0) druck('kraft'); if (!G.length && t % 60 === 0) { tot++; S.gefecht.stelleAuf(['trooper', 'hound', 'drifter'], { weit: 14 }); } max = Math.max(max, C().ansicht.welt.children.length); nan = nan || !Number.isFinite(k.x + k.y + k.z); } }); return { runden: tot, nan, max, k: S.gefecht.heldKaesten.length <= 3, farbe: C().blatt.farbe }; }); pruef('40 s Gefecht ohne Fehler', !r.nan && r.k && r.runden > 0 && r.max < 40, r); await bild('10_gefecht');
  if (bilder) {   // gestellte Szene: Wand links, Falle und Trupp vor ihm, ein Gegner markiert
    await s.evaluate(() => { neu(); const S = __spiel, k = S.spieler.k; S.gefecht.stelleAuf(['trooper', 'trooper', 'bulwark', 'hound'], { weit: 11 }); laufe(2.6); C().blatt.farbe = 100; C().baue('stern'); laufe(0.3); const g = S.gefecht.schlacht.gegner.find((q) => q.leben > 0); schau(g.k.x, g.k.y + g.a.h * 0.55, g.k.z); S.gefecht.held.leben = 250; laufe(0.9, { feuer: true, je: () => { if (g.leben > 0) schau(g.k.x, g.k.y + g.a.h * 0.55, g.k.z); } }); }); await bild('11_trupp');
  }
}
for (const f of new Set(fehler)) { schlecht++; console.log('  !!', f); }
console.log(schlecht ? `FEHLGESCHLAGEN: ${schlecht}` : `Chalk (${teil}) in Ordnung`); await b.close(); srv.close(); process.exit(schlecht ? 1 : 0);
