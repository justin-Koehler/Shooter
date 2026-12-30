// Patch im echten Spiel, mit eigener Uhr: Nagelpistole, Wand, Decke, Abstoß, Heiler, Geschütze an Boden und Decke, Kurzschluss, Reparatur, Mech in acht Bauarten, Tod, Heldenwechsel.
//   node tests/patch_browser.mjs ["stadt=brooklyn&modus=frei"]   BILDER=1 legt Bilder in tests/bilder/patch_*.png ab. Ende 1 bei Fehlern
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
await s.goto(`http://localhost:${srv.address().port}/?auto=1&held=patch&stufe=${process.env.STUFE || 'mittel'}&${par}`);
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
const bild = async (n) => { if (!bilder) return; await s.evaluate(() => { window.__malen = true; laufe(1 / 60, window.__halte || {}); window.__malen = false; }); await s.screenshot({ path: path.join(wurzel, `tests/bilder/patch_${n}.png`), timeout: 180000 }); };
fs.mkdirSync(path.join(wurzel, 'tests/bilder'), { recursive: true });
let schlecht = 0; const pruef = (was, ok, mehr = '') => { if (!ok) schlecht++; console.log(ok ? 'ok  ' : 'FEHL', was, mehr); };

let r = await s.evaluate(() => { laufe(0.5); const S = __spiel, k = S.spieler.k; window.__ort = [k.x, k.z, S.spieler.gier]; return { held: S.heldId, h: k.h, leben: S.gefecht.held.max, x: k.x, z: k.z }; });
pruef('Patch steht im Spiel', r.held === 'patch' && r.h === 1.2 && r.leben === 225, JSON.stringify(r)); await bild('01_start');
// Anzeige an der Figur: Werte aus patch.js, in Ruhe im Bild, die Mitte frei
r = await s.evaluate(() => { laufe(0.5); const A = P().ansicht.anz, K = P().ansicht.schuss.kamera; P().ansicht.schuss.szene.updateMatrixWorld(true); const h = P().ansicht.schuss.halter, ort = (o) => { const v = o.getWorldPosition(o.position.clone()); h.worldToLocal(v); v.applyMatrix4(K.projectionMatrix); return [+v.x.toFixed(2), +v.y.toFixed(2)]; }; return { teil1: ort(A.platz[0].g), knopf: ort(A.knopf), hand: ort(A.hand), mag: ort(A.stifte), turm: A.turm.map((t) => ort(t.g)), hud: document.getElementById('hud').classList.contains('an-figur') }; });
pruef('Unterarm, Magazin und Geschütze sind im Bild, die Mitte ist frei', r.hud && [r.teil1, r.knopf, r.hand, r.mag].every(([x, y]) => Math.abs(x) < 0.98 && y > -0.98 && y < -0.2) && r.turm.every(([x, y]) => x > 0.2 && x < 0.95 && y < 0), JSON.stringify(r));
r = await s.evaluate(() => { const p = P(), A = p.ansicht.anz, G = p.geraete, L = {}; const nimm = (n) => { laufe(0.05); L[n] = JSON.parse(JSON.stringify(A.stand)); };
  nimm('ruhe'); p.nagler.zahl = 17; G.plaetze('buddy')[1].kuehl = 6; G.plaetze('medi')[0].kuehl = 5; p.bau.teil = { antrieb: 0.5, waffe: 0.25, modul: 1 }; nimm('halb'); G.raeume(); G.ereignisse();
  p.bau.teil = { antrieb: 1, waffe: 1, modul: 1 }; laufe(0.6); nimm('bereit'); p.bau.neu(true); const b = G.baue('buddy', { x: 0, y: 0, z: 0 }); nimm('steht'); G.treffe(b.id, 9999); nimm('kaputt'); G.raeume(); __spiel.gefecht.held.leben = 30; nimm('wenig'); __spiel.gefecht.held.leben = 225; p.boni.plaetze = 2; nimm('karten'); p.boni.plaetze = 0; for (const a of ['buddy']) G.platz[a].length = 3; laufe(1); p.nagler.neu(); nimm('ende'); return L; });
pruef('Anzeige folgt den Werten', r.ruhe.stifte === 40 && r.ruhe.gesicht === 'normal' && r.ruhe.medi === 'bereit' && r.halb.stifte === 17 && r.halb.buddy[0] === 1 && r.halb.buddy[1] > 0.4 && r.halb.buddy[1] < 0.5 && r.halb.medi === 'kuehlt' && Math.abs(r.halb.herz - 0.5) < 0.02 && !r.halb.deckel && r.bereit.deckel && r.bereit.gesicht === 'sterne' && r.steht.buddy.includes(0) && r.kaputt.gesicht === 'trauer' && r.wenig.gesicht === 'angst' && r.karten.buddy.length === 5 && r.ende.buddy.length === 3, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel; S.spieler.nick = 0; laufe(2, { feuer: true }); return P().nagler.zahl; }); pruef('16 Nägel in 2 s', r >= 23 && r <= 25, r);
r = await s.evaluate(() => { const S = __spiel, L = S.gefecht.stelleAuf('trooper', { weit: 9, ruhig: true }); laufe(0.4); const g = L[0], l0 = g.leben; const auf = () => schau(g.k.x, g.k.y + g.a.h * 0.5, g.k.z); auf(); laufe(0.75, { feuer: true, je: auf }); window.__g = g; return { l0, l: g.leben, art: g.art }; });
pruef('Nägel treffen Roboter', r.l < r.l0, JSON.stringify(r)); await bild('02_schuss');
// Rechtsklick setzt den Heiler, E die Geschütze: drei nebeneinander, dazwischen Strom
r = await s.evaluate(() => { const S = __spiel; S.gefecht.raeume(); S.spieler.setzeOrt(...__ort); S.spieler.nick = -0.3; druck('rechts'); laufe(0.1); const g0 = S.spieler.gier; for (const w of [0.5, 0, -0.5]) { S.spieler.gier = g0 + w; druck('kraft'); laufe(0.05, { tasten: ['KeyE'] }); laufe(0.1); } S.spieler.gier = g0; laufe(1.2); return { da: P().geraete.liste.map((g) => g.art).sort(), hin: document.getElementById('hinweis').textContent, strom: P().ansicht.bogen.length, sicht: P().ansicht.blitze.visible, karten: document.querySelectorAll('#geraete .gk:not(.leer)').length }; });
pruef('ein Heiler und drei Geschütze stehen', r.da.join() === 'buddy,buddy,buddy,medi' && r.karten === 4, JSON.stringify(r)); pruef('Strom zwischen den Geschützen', r.strom >= 2 && r.sicht, r.strom); await bild('03_geschuetze');
r = await s.evaluate(() => { const S = __spiel, s = P().ansicht.bogen[0], g = S.gefecht.setze('trooper', (s.a.x + s.b.x) / 2, (s.a.z + s.b.z) / 2); g.leben = g.max = 900; for (const b of P().geraete.liste) b.takt = 99; const l = g.leben; let m = 0; for (let i = 0; i < 10; i++) { g.k.x = (s.a.x + s.b.x) / 2; g.k.z = (s.a.z + s.b.z) / 2; laufe(0.1); m++; } window.__g = g; return l - g.leben; }); pruef('Kurzschluss trifft, wer hindurchläuft', r >= 40, r); await bild('04_kurzschluss');
r = await s.evaluate(() => { const S = __spiel; S.gefecht.raeume(); const d = P().geraete.liste.find((g) => g.art === 'buddy'); schau(d.x, d.y + 0.3, d.z); laufe(0.2); P().geraete.treffe(d.id, 100); const v = d.leben; laufe(0.6, { feuer: true, je: () => schau(d.x, d.y + 0.3, d.z) }); return { v, n: d.leben, modul: P().bau.teil.modul }; });
pruef('Nägel reparieren ein Geschütz und bauen am Modul', r.n > r.v && r.modul > 0, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel, G = P().geraete, alt = G.liste.find((g) => g.art === 'buddy').id; S.spieler.gier += 0.2; druck('kraft'); laufe(0.05, { tasten: ['KeyE'] }); laufe(0.9); return { n: G.liste.filter((g) => g.art === 'buddy').length, weg: !G.da(alt) }; }); pruef('Das vierte Geschütz versetzt das älteste', r.n === 3 && r.weg, JSON.stringify(r));
r = await s.evaluate(() => { laufe(0.1, { tasten: ['Digit2'] }); const auf = !document.getElementById('patch-bau').hidden; laufe(2); return { auf, zu: document.getElementById('patch-bau').hidden, w: P().bau.wahl.waffe }; }); pruef('Taste 2 stellt den Mech um', r.auf && r.zu && r.w === 'raketen', JSON.stringify(r));
// Medi heilt
r = await s.evaluate(() => { const S = __spiel; P().geraete.neu(); druck(); S.gefecht.raeume(); S.spieler.nick = 0; druck('rechts'); laufe(0.7); S.gefecht.held.leben = 60; S.gefecht.held.ruhe = -99; laufe(1.5); const l = S.gefecht.held.leben, m = P().geraete.liste[0]; if (m) schau(m.x, m.y, m.z); laufe(0.1); return { l, m: m && m.heilt }; }); pruef('Medi heilt Patch', r.l > 70, JSON.stringify(r)); await bild('06_medi');
// Magnetstiefel: eine Stahlfläche der Karte, unter der man stehen kann
r = await s.evaluate(() => { const S = __spiel, k = S.spieler.k, L = new Set(); for (const a of S.raum.gitter.values()) for (const b of a) if ((b.stahl || b.stuetze || b.container || b.viadukt) && b.y0 < 0.3 && b.y1 > 2.5 && !b.aus) L.add(b); window.__stahl = [...L]; return L.size; }); pruef('Karte hat Stahlflächen', r > 0, r);
r = await s.evaluate(() => {
  const S = __spiel, k = S.spieler.k, H = P().haft; let aus = null; const D = Math.PI / 4;
  for (const b of __stahl.sort((a, c) => (c.stuetze ? 99 : c.y1) - (a.stuetze ? 99 : a.y1))) for (let i = 0; i < 8; i++) {
    const cx = b.cx ?? (b.x0 + b.x1) / 2, cz = b.cz ?? (b.z0 + b.z1) / 2, x = cx + Math.cos(i * D) * ((b.x1 - b.x0) / 2 + 1.2), z = cz + Math.sin(i * D) * ((b.z1 - b.z0) / 2 + 1.2);
    k.x = x; k.z = z; k.y = 0.2; k.vy = 0; laufe(0.15); if (Math.hypot(k.x - x, k.z - z) > 0.1) continue; schau(cx, 1.2, cz); druck('umschalt'); laufe(0.25); if (!H.an || H.decke) { H.los(); continue; }
    const y = k.y; S.spieler.nick = 0.2; laufe(0.35, { tasten: ['KeyW'] }); if (H.an && k.y > y + 1) return { b: { art: b.art, y1: b.y1 }, y0: y, y: k.y, n: H.n };
    H.los();
  } return { y: k.y, an: H.an };
}); pruef('läuft die Stahlwand hoch', r.y > 1.5 && !!r.n, JSON.stringify(r)); await bild('07_wand');
r = await s.evaluate(() => { const k = __spiel.spieler.k, H = P().haft, y = k.y; laufe(1); const still = Math.abs(k.y - y) < 0.3; let decke = false; for (let i = 0; i < 25 && H.an && !decke; i++) { laufe(0.1, { tasten: ['KeyW'] }); decke = H.decke; } return { still, decke, y: k.y, an: H.an }; }); pruef('hängt ohne zu rutschen', r.still, JSON.stringify(r));
// unter einer Stahldecke: von einer Säule aus hinauf, die ganze Runde um sie herum probiert
r = await s.evaluate(() => {
  const S = __spiel, k = S.spieler.k, H = P().haft, V = new Set(); for (const a of S.raum.gitter.values()) for (const b of a) if (b.viadukt && b.y0 > 2.5) V.add(b);
  if (!V.size) return null; let nah = '';
  for (const c of __stahl.filter((b) => b.stuetze)) for (let i = 0; i < 4; i++) {
    H.los(); laufe(0.02); const w = i * Math.PI / 2 + Math.atan2(c.s ?? 0, c.c ?? 1), d = (c.hw ?? (c.x1 - c.x0) / 2) + 0.9, cx = c.cx ?? (c.x0 + c.x1) / 2, cz = c.cz ?? (c.z0 + c.z1) / 2, x = cx + Math.cos(w) * d, z = cz + Math.sin(w) * d; k.x = x; k.z = z; k.y = 0.2; k.vy = 0; laufe(0.1); if (Math.hypot(k.x - x, k.z - z) > 0.05) continue;
    schau(cx, 1.2, cz); druck('umschalt'); laufe(0.3); S.spieler.nick = 0.1; for (let j = 0; j < 24 && H.an && !H.decke; j++) { laufe(0.1, { tasten: ['KeyW'] }); nah = [k.y.toFixed(1), c.y1].join('/'); }
    if (!H.decke) continue; const a = { x: k.x, z: k.z }; S.spieler.gier += Math.PI; laufe(0.8, { tasten: ['KeyW'] }); return { weg: Math.hypot(k.x - a.x, k.z - a.z), decke: H.decke, y: k.y };
  } return { nah, weg: 0 };
});
if (r) { pruef('von der Säule an die Decke und darunter entlang', r.decke && r.weg > 2, JSON.stringify(r)); await bild('08_decke'); r = await s.evaluate(() => { const S = __spiel; P().geraete.neu(); S.spieler.nick = 1.2; druck('kraft'); laufe(0.05, { tasten: ['KeyE'] }); laufe(0.9); const g = P().geraete.liste[0]; if (!g) return { hin: document.getElementById('hinweis').textContent }; P().haft.los(); laufe(1); const frei = (w, d) => S.raum.sicht(g.x, g.y - 0.55, g.z, g.x + Math.cos(w) * d, 1.2, g.z + Math.sin(w) * d, S.gefecht.extra); let ort = [0, 1]; for (const d of [5, 3.5, 2]) { const w = [...Array(12).keys()].map((i) => i * 0.524).find((w) => frei(w, d)); if (w !== undefined) { ort = [w, d]; break; } } const t = S.gefecht.setze('trooper', g.x + Math.cos(ort[0]) * ort[1], g.z + Math.sin(ort[0]) * ort[1]); t.leben = t.max = 600; laufe(2); const n = t.leben; S.spieler.setzeOrt(g.x + 4, g.z - 3, 0); laufe(0.2); schau(g.x, g.y - 0.3, g.z); laufe(0.1); return { ny: g.n.y, l: n }; }); pruef('Geschütz hängt kopfüber und schießt', r.ny < -0.5 && r.l < 600, JSON.stringify(r)); await bild('08_kopfueber'); } else console.log('--   keine Stahldecke auf dieser Karte');
r = await s.evaluate(() => { const S = __spiel, k = S.spieler.k, H = P().haft; S.gefecht.raeume(); for (const b of __stahl) { if (H.an) break; k.x = b.x1 + 0.8; k.z = (b.z0 + b.z1) / 2; k.y = 0.2; k.vy = 0; laufe(0.1); schau((b.x0 + b.x1) / 2, 1, k.z); druck('umschalt'); laufe(0.3, { tasten: ['ShiftLeft'] }); } const an = H.an; druck('sprung'); laufe(0.05); const v = Math.hypot(S.spieler.vx, S.spieler.vz), los = !H.an; H.bereit = 0; laufe(2.5); return { an, los, v, boden: k.boden, y: k.y, nan: !Number.isFinite(k.x + k.y + k.z) }; }); pruef('Leertaste stößt ab, danach wieder am Boden', r.an && r.los && r.v > 4 && r.boden && !r.nan, JSON.stringify(r));
// Mech, acht Bauarten
const W = { antrieb: ['beine', 'duesen'], waffe: ['minigun', 'raketen'], modul: ['heilung', 'schild'] };
let nr = 0;
for (const antrieb of W.antrieb) for (const waffe of W.waffe) for (const modul of W.modul) {
  r = await s.evaluate((w) => { const S = __spiel, k = S.spieler.k, B = P().bau; S.gefecht.raeume(); S.spieler.setzeOrt(...__ort); S.gefecht.held.leben = 225; B.neu(true); B.wahl = w; for (const t in B.teil) B.fuelle(t, 1); laufe(0.1); druck('super'); laufe(0.2); const an = B.aktiv, h = k.h; const g = S.gefecht.stelleAuf('trooper', { weit: 10, ruhig: true })[0]; laufe(0.2); const auf = () => schau(g.k.x, g.k.y + g.a.h * 0.5, g.k.z); auf(); const l0 = g.leben; window.__halte = { feuer: true }; laufe(1.4, { feuer: true, je: auf }); let y0 = k.y, hoch = 0; druck('sprung'); laufe(0.8, { tasten: ['Space'], je: () => { hoch = Math.max(hoch, k.y - y0); } }); S.gefecht.held.schaden(20); return { an, h, tot: l0 - g.leben, hoch, mech: B.leben, max: B.max, leben: S.gefecht.held.leben }; }, { antrieb, waffe, modul });
  pruef(`Mech ${antrieb}/${waffe}/${modul}`, r.an && r.h > 1.6 && r.tot > 0 && r.hoch > 1.2 && r.leben === 225 && r.mech <= r.max, JSON.stringify(r)); if (nr === 0 || nr === 7) { await s.evaluate(() => laufe(0.6, { feuer: true })); await bild(nr ? '10_mech_jet' : '09_mech'); } nr++;
  await s.evaluate(() => { window.__halte = {}; }); if (nr === 8) { r = await s.evaluate(() => { const S = __spiel, k = S.spieler.k; laufe(13); return { a: P().bau.aktiv, h: k.h, r: k.r, lauf: S.spieler.laufTempo, tot: S.gefecht.held.tot }; }); pruef('steigt aus und ist wieder klein', !r.a && r.h === 1.2 && r.r === 0.32 && r.lauf === 6, JSON.stringify(r)); }
}
r = await s.evaluate(() => { const S = __spiel, B = P().bau; B.neu(true); for (const t in B.teil) B.fuelle(t, 1); laufe(0.1); druck('super'); laufe(0.5); B.schirm(9999); laufe(0.35); S.spieler.gier += 0; S.spieler.nick = 0.1; S.spieler.gier += Math.PI; return { a: B.aktiv, h: S.spieler.k.h }; }); pruef('zerstörter Mech wirft ihn aus', !r.a && r.h === 1.2, JSON.stringify(r)); await s.evaluate(() => { const S = __spiel, f = P().ansicht.fallen[0]; if (f) schau(f.o.position.x, 1.6, f.o.position.z); }); await bild('11_ausstieg');
// Tod und Heldenwechsel räumen auf
r = await s.evaluate(() => { const S = __spiel; P().geraete.neu(); S.spieler.nick = 0; druck('rechts'); laufe(0.8); const n = P().geraete.liste.length; S.gefecht.held.leben = 1; S.gefecht.held.schaden(50); if (!S.gefecht.held.tot) { S.gefecht.held.leben = 0; S.gefecht.held.tot = true; } laufe(0.3); return { n, nach: P().geraete.liste.length, an: P().haft.an }; }); pruef('Tod räumt Geräte weg', r.n === 1 && r.nach === 0 && !r.an, JSON.stringify(r));
r = await s.evaluate(() => { const S = __spiel; laufe(6); const a = P().ansicht; S.waehleHeld('funke'); laufe(0.5); return { f: a.figuren.size, sicht: a.welt.visible, nah: a.nah.visible, h: S.spieler.k.h, bl: S.schuss.blaster.visible, schirm: S.gefecht.held.schirm, kante: S.spieler.kanteZeit, gesicht: document.querySelectorAll('#leben-bild canvas').length }; }); pruef('Wechsel zu Funke hinterlässt nichts', r.f === 0 && !r.sicht && !r.nah && r.h === 1.8 && r.bl && !r.schirm && r.kante === 0.12 && r.gesicht === 0, JSON.stringify(r)); await bild('12_funke');
for (const f of new Set(fehler)) { schlecht++; console.log('  !!', f); }
console.log(schlecht ? `FEHLGESCHLAGEN: ${schlecht}` : 'Patch in Ordnung'); await b.close(); srv.close(); process.exit(schlecht ? 1 : 0);
