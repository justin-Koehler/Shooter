// Funkes Anzeige an Gewehr und Ärmel (funkeanzeige.js) im echten Spiel: zeigen die Teile, was brenner und blaster sagen?
//   node tests/funkeanzeige_browser.mjs    BILDER=1 legt Bilder in tests/bilder/funkeanzeige_*.png ab, STUFE=kartoffel|niedrig|mittel|hoch. Ende 1 bei Fehlern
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
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=funke&stufe=${process.env.STUFE || 'mittel'}&stadt=brooklyn&modus=frei`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 240000 });
await s.evaluate(() => {
  window.__uhr = performance.now(); const S = window.__spiel, m = S.bild.zeichne; window.__malen = false; S.bild.zeichne = function (...a) { if (window.__malen) return m.apply(this, a); };
  S.bild.schlag = () => {};
  window.laufe = (sek) => { for (let t = 0; t < sek; t += 1 / 60) { S.eingabe.aktiv = true; window.__uhr += 1000 / 60; const f = window.__raf; window.__raf = null; if (f) f(window.__uhr); } };
});
await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
const E = (f, a) => s.evaluate(f, a), lauf = (t) => E((t) => laufe(t), t);
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
const bild = async (n) => { if (!process.env.BILDER) return; await E(() => { window.__malen = true; laufe(1 / 60); window.__malen = false; }); await s.screenshot({ path: path.join(wurzel, `tests/bilder/funkeanzeige_${n}.png`), timeout: 180000 }); };
let schlecht = 0; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, mehr); };
await E(() => {
  // Werte halten und dabei spielen; danach der Zustand der Teile
  window.halte = (o, sek = 0.7) => { const S = __spiel; for (let t = 0; t < sek; t += 1 / 60) { for (const k in o) if (k === 'magazin') S.blaster.magazin = o[k]; else S.brenner[k] = o[k]; laufe(1 / 60); } return teile(); };
  window.teile = () => { const S = __spiel, q = S.schuss, A = S.funkeAnzeige, u = A.streifen.uniforms; return { s: A.stand, tank: A.tank.visible, schub: A.schub, nadel: A.nadel, klappe: Math.abs(q.klappen[0].t.rotation.y), zellen: q.zellenStoffe.map((m) => +m.uniforms.uT.value.toFixed(2)), streifen: [u.uN.value, +u.uV.value.toFixed(2)], bei: A.halter.parent === q.blaster, lcd: q.lcd.visible, hitze: q.hitzeStoffe[0] ? q.hitzeStoffe[0].emissive.r : 0, dampf: q.dampf.some((p) => p.visible) }; };
});
await lauf(1);
const kalt = { stufen: 0, flaschenUhr: 0, reserveWeg: 0, ladungen: 2, magazin: 36 };
let r = await E((o) => halte(o), kalt); await bild('kalt');
pruef('kalt: volle Flasche, zwei Streifen, 36 Schuss, Klappen zu, Zellen dunkel', r.s.text === '36' && r.tank && r.nadel > 0.98 && r.streifen[1] === 2 && r.klappe < 0.02 && r.zellen.every((z) => z < 0.02) && r.lcd && r.bei, JSON.stringify(r));
const h0 = r.hitze; r = await E(() => halte({ stufen: 5, ruhe: 0, flaschenUhr: 4, ladungen: 1, rutschUhr: 3, magazin: 6 })); await bild('halb');
pruef('halb: Flasche weg, Zeiger in der Mitte, ein Streifen und ein halber, Klappen offen, Metall warm', !r.tank && Math.abs(r.nadel - 0.45) < 0.05 && r.streifen[1] > 1.4 && r.streifen[1] < 1.6 && r.klappe > 0.2 && r.hitze > h0 + 0.2, JSON.stringify(r));
pruef('halb: drei Zellen heiß, der Rest ist kalt', r.zellen.slice(0, 3).every((z) => z > 0.95) && r.zellen[3] < 0.02, JSON.stringify(r.zellen));
pruef('knappe Munition', r.s.text === '06' && r.s.knapp);
r = await E(() => { __spiel.eingabe.einmal.add('nachladen'); laufe(0.2); return teile(); }); await bild('ablassen');
pruef('R lässt ab: Dampf, Klappen ganz auf, Display lädt', r.s.hitze > 0.38 && r.s.hitze <= 0.4 && r.dampf && r.klappe > 0.6 && r.s.text === '--', JSON.stringify(r));
r = await E(() => { laufe(2.5); return teile(); }); pruef('danach zu und kein Dampf, obwohl das Gewehr noch warm ist: R lädt', r.klappe < 0.03 && !r.dampf && r.s.text === '36', JSON.stringify(r));
r = await E((o) => { halte(o, 0.3); __spiel.eingabe.einmal.add('kraft'); laufe(0.2); return teile(); }, kalt); pruef('E wirft: der Platz ist leer', !r.tank && r.s.flaschen === 0 && r.nadel < 0.5, JSON.stringify(r));
r = await E(() => halte({ flaschenUhr: 0.2 }, 0.1)); pruef('kurz vor bereit schiebt sich eine neue hinein', r.tank && r.schub > 0.3 && r.schub < 1, r.schub);
r = await E(() => { const f = 40; for (let i = 0; i < f; i++) laufe(1 / 60); return [__spiel.funkeAnzeige.tank.visible, __spiel.funkeAnzeige.puls.flasche]; }); pruef('bereit: ein Impuls, dann still', r[0] && r[1] === 0, JSON.stringify(r));
r = await E((o) => { const R = __spiel.funkeRegeln, a = R.rutschen.ladungen, b = R.flasche.reserve; R.rutschen.ladungen = 4; R.flasche.reserve = 1; __spiel.blaster.groesse = 144; const e = halte({ ...o, ladungen: 3, rutschUhr: 2, magazin: 120, flaschenUhr: 5 }); window.zurueck = () => { R.rutschen.ladungen = a; R.flasche.reserve = b; __spiel.blaster.groesse = 36; }; return e; }, kalt); await bild('infinity');
pruef('Infinity-Karten: vier Rutscher, Reserveflasche steckt, dreistellige Munition', r.streifen[0] === 4 && r.streifen[1] > 3.3 && r.tank && r.s.flaschen === 1 && r.s.text === '120', JSON.stringify(r)); await E(() => zurueck());
r = await E((o) => { halte(o, 0.3); __spiel.brenner.heize(99); laufe(2); const t = teile(); __spiel.brenner.weissUhr = 0.01; laufe(0.5); return t; }, kalt); pruef('Flammenwerfer: ∞, alle sechs Zellen weiß, Balken zeigt den Rest', r.s.text === '∞' && r.zellen.every((z) => z > 0.95) && r.s.balken < 0.75 && r.s.balken > 0.65 && !r.dampf, JSON.stringify(r));
r = await E((o) => { halte(o); __spiel.eingabe.einmal.add('nahkampf'); laufe(0.15); return teile(); }, kalt); await bild('axt'); pruef('Axtschlag: alles hängt am Gewehr', r.bei && r.lcd, '');
r = await E(() => getComputedStyle(document.querySelector('#waffe')).display + getComputedStyle(document.querySelector('#faehig')).display); pruef('unten rechts kein HUD', r === 'nonenone', r);
pruef('keine Fehler', !fehler.length, fehler.join(' | '));
await b.close(); srv.close(); process.exit(schlecht ? 1 : 0);
