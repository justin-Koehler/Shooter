// Der Stresstest (F4) ohne Bildschirm, nach jedem größeren Update:   node tests/stress.mjs [stufe] ["stadt=brooklyn"]
// Spielt den festen Ablauf mit eigener Uhr, zeichnet nur wenige Bilder je Abschnitt und prüft gegen Budget und den gemerkten Stand
// (doku/messung/stress.json; MERKEN=1 schreibt ihn neu). Zeichenaufrufe, Dreiecke, Partikel, Texturspeicher und nachträglich
// übersetzte Shader gelten auf jedem Rechner; Zeiten hier stammen vom Software-Renderer und taugen nur zum Vergleich der Stufen.
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), basis = path.join(wurzel, 'doku/messung/stress.json');
const stufe = process.argv[2] || 'hoch', par = process.argv[3] || 'stadt=brooklyn', JE = 60, MALEN = 30;
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, a) => {
  const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html')));
  if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; }
  a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a);
}).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: 1280, height: 720 } }), fehler = [];
s.on('pageerror', (e) => fehler.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fehler.push(m.text().slice(0, 900)); });
await s.addInitScript(() => {
  const echt = window.requestAnimationFrame.bind(window), jetzt = performance.now.bind(performance); window.__raf = null; window.__uhr = null;
  window.requestAnimationFrame = (f) => { if (window.__uhr === null) return echt(f); window.__raf = f; return 1; };
  performance.now = () => (window.__uhr === null ? jetzt() : window.__uhr);
});
const t0 = Date.now(), abbruch = (w) => { console.log('!!', w); for (const f of fehler) console.log('!!', f); process.exit(1); };
await s.goto(`http://localhost:${srv.address().port}/?auto=1&stufe=${stufe}&skala=fest&wetter=trocken&physik=0&${par}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 200000 }).catch(() => abbruch('startet nicht'));
if (fehler.length) abbruch('Fehler beim Start');
const laden = Date.now() - t0;
await s.evaluate(() => { window.__uhr = performance.now(); }); await s.waitForFunction('window.__raf !== null', null, { timeout: 60000 });
const start = await s.evaluate((je) => { const S = window.__spiel; window.__frueh = new Set(S.bild.r.info.programs); const z = S.bild.zeichne.bind(S.bild); window.__malen = z; S.bild.zeichne = () => {}; S.leistung.stresstest({ sekunden: je / 30 }); return { warmMs: Math.round(S.bild.warmMs || 0), shader: S.bild.r.info.programs.length }; }, JE);
let fertig = false;
for (let n = 0; n < 14 * JE && !fertig && !fehler.length; n += MALEN) {
  fertig = await s.evaluate(([n, k]) => {
    const S = window.__spiel;
    for (let i = 0; i < k; i++) {
      S.bild.zeichne = i === k - 1 ? window.__malen : () => {};
      window.__uhr += 1000 / 30; const f = window.__raf; window.__raf = null; f(window.__uhr); if (window.__stress) return true;
    }
    return false;
  }, [n, MALEN]);
}
if (!fertig) abbruch('nicht fertig geworden');
const { bericht, spaet, zeit } = await s.evaluate(() => { const S = window.__spiel, bericht = window.__stress; window.__uhr = null; S.bild.zeichne = window.__malen; delete S.bild.zeichne;
  // welche Stoffe benutzen die nachträglich übersetzten Shader?
  const r = S.bild.r, spaet = r.info.programs.filter((p) => !window.__frueh.has(p)).map((p) => { const wer = new Set();
    for (const sz of [S.bild.scene, S.bild.vorn && S.bild.vorn.scene]) if (sz) sz.traverse((o) => { for (const m of [].concat(o.material || [])) { const e = r.properties.get(m); if (e.currentProgram === p || (e.programs && [...e.programs.values()].includes(p))) wer.add(`${o.parent && o.parent.name || ''}/${o.name || o.type} ${m.type} ${m.name}`); } });
    // der ähnlichste Shader vom Start und worin er sich unterscheidet (Stelle im Schlüssel von three: alt/neu)
    const t = p.cacheKey.split(','); let nah = null;
    for (const q of window.__frueh) { const u = q.cacheKey.split(','); if (u[0] !== t[0] || u.length !== t.length) continue; const d = t.map((x, i) => (x === u[i] ? '' : `${i}: ${u[i].slice(0, 40)}/${x.slice(0, 40)}`)).filter(Boolean); if (!nah || d.length < nah.length) nah = d; }
    return `${p.type || p.name}: ${[...wer].slice(0, 4).join(', ') || 'Stoff nicht mehr in der Szene'}; anders als beim Start: ${nah ? nah.join(' | ') : 'alles'}`; });
  return { bericht, spaet, zeit: S.bild.durchlaeufe(3) }; });
const e = { zeichenaufrufe: bericht.gesamt.aufrufe, dreiecke: bericht.gesamt.dreiecke, partikel: bericht.gesamt.partikel, texturMB: bericht.texturMB, shaderNachStart: bericht.shader - start.shader };
console.log(`${stufe} (${par}), ${bericht.bild.join(' x ')}, geladen in ${(laden / 1000).toFixed(0)} s, Shader vorab ${start.warmMs} ms (${start.shader})`);
for (const p of bericht.phasen) console.log(`  ${p.name.padEnd(24)} ${String(p.aufrufe).padStart(5)} Aufrufe ${String(Math.round(p.dreiecke / 1000)).padStart(6)}k Dreiecke ${String(p.partikel).padStart(5)} Partikel ${String(p.gegner).padStart(3)} Gegner`);
console.log('  gesamt', JSON.stringify(e)); console.log('  über dem Budget:', bericht.ueberBudget.filter((k) => k !== 'bildMs').join(', ') || 'nichts');
for (const x of spaet) console.log('  später Shader', x);
console.log('  ms je Durchlauf (Software-Renderer):', zeit.map((q) => `${q.name} ${q.ms}`).join(', '));
const alle = fs.existsSync(basis) ? JSON.parse(fs.readFileSync(basis, 'utf8')) : {}, schluessel = stufe + ' ' + par, alt = alle[schluessel];
if (process.env.MERKEN) { fs.mkdirSync(path.dirname(basis), { recursive: true }); alle[schluessel] = e; fs.writeFileSync(basis, JSON.stringify(alle, null, 1) + '\n'); }
else if (alt) for (const k in alt) if (e[k] > alt[k] * 1.1 + 5) fehler.push(`schlechter als gemerkt: ${k} ${alt[k]} -> ${e[k]}`);
await b.close(); srv.close();
for (const f of fehler) console.log('!!', f);
process.exit(fehler.length ? 1 : 0);
