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
r = await E(() => { window.g = stell('trooper', 9)[0]; g.leben = g.max = 330; auf(g); laufe(0.1); const l = lp(g); laufe(0.3, { feuer: true, je: () => auf(g) }); return { d: l - lp(g), mag: P().mag.zahl, stand: P().falten.stand(g) }; });
pruef('Klingen treffen und ritzen Faltlinien', r.d >= 20 && r.mag < 18, JSON.stringify(r)); await bild('02_wurf');
r = await E(() => { laufe(0.75, { feuer: true, je: () => auf(g) }); laufe(0.15); const s = P().falten.stand(g); return { s, l: g.leben, da: P().klingen.draussen }; }); pruef('Falten zeigen das verlorene Leben, Klingen stecken', r.s >= 1 && r.da >= 3, JSON.stringify(r)); await E(() => { g.leben = g.max = 900; }); await bild('03_falten');
r = await E(() => { const l = lp(g), m = P().mag.zahl, n = P().klingen.draussen; druck('rechts'); laufe(0.09); return { l, m, n }; }); await bild('04_rueckruf');
{ const v = r; r = await E(() => { laufe(1.2); return { l: lp(g), m: P().mag.zahl, da: P().klingen.liste.length, k: P().klingen.kuehl }; }); pruef('Unfold: Schaden auf dem Rückweg, Magazin füllt sich', r.l < v.l && r.m === Math.min(18, v.m + v.n) && r.da === 0 && r.k > 3, JSON.stringify([v, r])); }
r = await E(() => { const m = P().mag; m.zahl = 1; laufe(0.3, { feuer: true }); const a = m.laedt > 0; laufe(0.3); return { a }; }); await bild('05_nachladen'); r.n = await E(() => { laufe(1); return P().mag.zahl; }); pruef('Nachladen von selbst', r.a && r.n === 18, JSON.stringify(r));
// Hände: links und rechts im Wechsel, jede faltet nach dem Wurf ein neues Blatt; Falten sitzen auch auf Figuren mit Skelett; besiegt faltet er sich
r = await E(() => { heim(); const H = P().ansicht.H, F = P().ansicht.falz; window.g = stell('trooper', 7)[0]; g.leben = g.max = 5000; P().mag.neu(); const S = [], q = H.wirf.bind(H); H.wirf = () => { const s = q(); S.push(s); return s; }; let blatt = 0, z0 = 9; laufe(1.3, { feuer: true, je: () => { auf(g); for (const h of [H.hand.r, H.hand.l]) if (h.blatt[0].visible) { blatt++; z0 = Math.min(z0, h.position.z); } } }); delete H.wirf; laufe(1, { je: () => auf(g) }); const f = F.m.get(g), haut = f ? f.netze.map((n) => n.type).join() : `keiner, Stand ${P().falten.stand(g)}, Leben ${g.leben}`; g.leben = 5; auf(g); for (let i = 0; i < 20 && g.leben > 0; i++) laufe(0.1, { feuer: true, je: () => auf(g) }); const faltet = F.ende.length; laufe(0.6); return { S, takt: 18 - P().mag.zahl, blatt, fertig: [H.hand.r.p, H.hand.l.p], haut, faltet, rest: F.ende.length, m: F.m.has(g) ? 1 : 0, andere: [...F.m.keys()].map((x) => `${x.art} ${Math.round(x.leben)}`), zahl: g.leben <= 0 }; });
pruef('Zwei-Hand-Rhythmus, Falten auf dem Skelett, Besiegte falten sich zusammen', r.S.length >= 5 && r.S.every((x, i) => !i || x === -r.S[i - 1]) && r.blatt > 60 && r.fertig.every((x) => x > 0.9) && /Skinned/.test(r.haut) && r.zahl && r.faltet === 1 && r.rest === 0 && r.m === 0, JSON.stringify(r));
// Sen: fliegt am Rand um Ori, nie in der Mitte, nie lange fort, landet zwischendurch; Auftrag für einen Angriff; Inspect
r = await E(() => { heim(); const S = __spiel, s = P().ansicht.sen, m = s.m, T = Math.tan(26 * Math.PI / 180) * S.kamera.aspect; let fort = 0, laengst = 0, links = 0, rechts = 0, sitz = 0, mitte = 9; P().drache.voll = 0.4;
  laufe(45, { je: () => { const x = m.position.x / (T * -m.position.z), da = m.visible && Math.abs(x) < 1.1; if (da) { fort = 0; mitte = Math.min(mitte, Math.abs(x)); if (x > 0) rechts++; else links++; if (!s.kurve) sitz++; } else laengst = Math.max(laengst, (fort += 1 / 60)); } }); return { laengst, links, rechts, sitz, mitte }; });
pruef('Sen fliegt um Ori: Mitte frei, beide Seiten, landet, höchstens 3 s außer Sicht', r.mitte > 0.55 && r.links > 300 && r.rechts > 60 && r.sitz > 200 && r.laengst > 0.4 && r.laengst < 3, JSON.stringify(r));
r = await E(() => { const S = __spiel, s = P().ansicht.sen, k = S.spieler.k, g = S.spieler.gier, ziel = { x: k.x - Math.sin(g) * 5, y: k.y + 1.2, z: k.z - Math.cos(g) * 5 }, an = s.fliegZu(ziel, 0.5, 0.2), zwei = s.fliegZu(ziel, 0.5); laufe(0.62); const da = { x: s.m.position.x, z: s.m.position.z, u: s.unterwegs }; laufe(3); return { an, zwei, da, danach: s.unterwegs, sitz: Math.abs(s.m.position.x) > 0.3 }; });
pruef('Sen fliegt auf Auftrag zu einem Weltpunkt und kommt zurück', r.an && !r.zwei && r.da.u && Math.abs(r.da.x) < 0.3 && r.da.z < -4 && !r.danach && r.sitz, JSON.stringify(r));
r = await E(() => { const s = P().ansicht.sen; laufe(0.3); __spiel.schuss.inspiziere(); laufe(1.6); const finger = s.finger, mx = s.m.position.x; laufe(0.1, { feuer: true }); laufe(0.6); return { finger, mx, ab: s.finger }; }); pruef('Inspect: Sen landet auf dem Finger, ein Wurf bricht ab', r.finger > 0.9 && Math.abs(r.mx) < 0.2 && r.ab < 0.1, JSON.stringify(r));
// Schildträger: Rückruf trifft von hinten
r = await E(() => { heim(); const b = window.b = stell('bulwark', 7)[0]; b.leben = 900; auf(b, 0.5); const K = P().klingen; K.kuehl = 0; const x = b.k.x + Math.sin(b.gier) * 4, z = b.k.z + Math.cos(b.gier) * 4; for (let i = 0; i < 4; i++) K.steckt(K.wirf({ x, y: b.k.y + 1, z }, { x: 0, y: 0, z: -1 }), { x: x + i * 0.05, y: b.k.y + 0.9, z }); const l = b.leben + (b.ruestung || 0); druck('rechts'); laufe(0.8); return { l, n: b.leben + (b.ruestung || 0) }; });
pruef('Unfold trifft den Schildträger von hinten voll', r.l - r.n >= 50, JSON.stringify(r));
// Papierflieger
r = await E(() => { heim(); const S = __spiel, k = S.spieler.k, x = k.x, z = k.z; S.spieler.nick = 0.35; druck('umschalt'); laufe(0.75); return { weg: Math.hypot(k.x - x, k.z - z), hoch: k.y - __ort[1], an: P().flug.an, schirm: S.gefecht.held.schirm(100), kam: Math.hypot(S.kamera.position.x - k.x, S.kamera.position.z - k.z) }; });
pruef('Papierflieger: fliegt mit 16 m/s, steigt, 25 % weniger Schaden, Kamera dahinter', r.weg > 8 && r.weg < 14 && r.hoch > 3 && r.an && r.schirm === 75 && r.kam > 1.5, JSON.stringify(r)); await bild('07_flug');
r = await E(() => { const S = __spiel, k = S.spieler.k; laufe(1.9); const vorher = k.y; laufe(2.5); return { an: P().flug.an, h: k.h, r: k.r, auge: S.spieler.augeY - k.y, y: k.y, kuehl: P().flug.kuehl, kam: Math.hypot(S.kamera.position.x - k.x, S.kamera.position.z - k.z) }; }); pruef('Landet von selbst, wieder volle Größe', !r.an && r.h === 1.8 && r.auge > 1.6 && r.kuehl > 0 && r.kam < 0.1, JSON.stringify(r));
r = await E(() => { heim(); const S = __spiel, k = S.spieler.k; window.g = stell('trooper', 7)[0]; g.leben = 900; P().flug.kuehl = 0; const l = g.leben + (g.ruestung || 0); auf(g, 0.4); druck('umschalt'); laufe(1.1, { je: () => {} }); const n = g.leben + (g.ruestung || 0); druck('umschalt'); laufe(0.5); return { l, n, an: P().flug.an, vorbei: Math.hypot(k.x - __ort[0], k.z - __ort[2]) }; }); pruef('Flug durch einen Gegner: Schaden; Shift bricht ab', r.l - r.n >= 25 && !r.an && r.vorbei > 7, JSON.stringify(r));
// E: Gegner zu Kranichen
r = await E(() => { heim(); const S = __spiel, L = window.L = stell(['trooper', 'trooper', 'trooper', 'bulwark'], 11); L[2].leben = L[2].max = 900; L[3].leben = L[3].max = 900; P().faltKuehl = 0; P().flug.kuehl = 9; window.n0 = S.gefecht.schlacht.gegner.length; auf(L[0]); laufe(1 / 60); druck('kraft'); laufe(0.2); return { n: P().imFalten.size, geste: !!P().ansicht.H.geste }; }); pruef('E faltet zwei Gegner, die Hände falten mit', r.n === 2 && r.geste, JSON.stringify(r)); await bild('08_falten');
r = await E(() => { laufe(0.4); return { k: P().kraniche.length, weg: n0 - __spiel.gefecht.schlacht.gegner.length, flug: P().flug.kuehl, da: L.filter((g) => g.leben > 0).length }; }); pruef('… daraus werden zwei Kraniche, der Papierflieger ist sofort bereit', r.k === 2 && r.da === 2 && r.flug === 0, JSON.stringify(r)); await bild('09_kraniche');
r = await E(() => { const Z = L.filter((g) => g.leben > 0), l = Z.map(lp); laufe(3); return { l, n: Z.map(lp), k: P().kraniche.length }; }); pruef('… und sie fliegen auf andere Gegner', r.k === 0 && r.n.some((x, i) => x < r.l[i] - 40), JSON.stringify(r)); await bild('10_getroffen');
r = await E(() => { heim(); window.g = stell('bulwark', 8)[0]; g.leben = g.max = 900; P().faltKuehl = 0; auf(g); laufe(1 / 60); druck('kraft'); laufe(0.1); const a = P().imFalten.size, hin = document.getElementById('hinweis').textContent; g.leben = 200; auf(g); laufe(1 / 60); druck('kraft'); laufe(0.7); return { a, hin, tot: g.leben <= 0, k: P().kraniche.length }; }); pruef('Große erst, wenn sie fast besiegt sind; ohne Gegner wartet der Kranich', r.a === 0 && /big/.test(r.hin) && r.tot && r.k === 1, JSON.stringify(r)); await E(() => { laufe(1); const q = P().kraniche[0]; if (q) schau(q.x, q.y, q.z); }); await bild('11_wartet');
r = await E(() => { heim(); const S = __spiel, k = S.spieler.k, fall = (feuer) => { P().mag.neu(); k.y = __ort[1] + 9; k.vy = 0; k.boden = false; laufe(0.8, { feuer }); const v = k.vy; laufe(3); return v; }; return { ohne: fall(false), mit: fall(true) }; }); pruef('Federleicht: wirft er, sinkt er langsam', r.ohne < -8 && r.mat !== 0 && r.mit > -3, JSON.stringify(r));
// Anzeige an der Figur: Ärmel, Handrücken, Finger, Sen, Gegner und steckende Klingen zeigen die echten Werte
r = await E(() => { heim(); const p = P(), b = p.ansicht, A = b.anzeige, m = () => [A.stapel.visible ? A.lagen.count : 0]; window.g = stell('trooper', 7)[0]; g.leben = g.max = 900; const je = () => auf(g);
  p.mag.neu(); p.flug.kuehl = 0; p.faltKuehl = 0; p.klingen.kuehl = 0; p.drache.voll = 0; laufe(0.3, { je }); const voll = { ...A.stand, m: m(), ziel: b.ziele.includes(g), glut: b.glut.visible };
  p.mag.zahl = 7; p.flug.kuehl = 4; p.faltKuehl = 3; p.klingen.kuehl = 2; p.drache.voll = 0.5; laufe(0.15, { je }); const halb = { ...A.stand, m: m(), ziel: b.ziele.length, glut: b.glut.visible, gold: b.sen.voll.value };
  p.flug.kuehl = 0; p.drache.voll = 1; laufe(0.05, { je }); const glanz = A.stand.impuls; let warte = 0; while (warte < 1.6 && !(b.sen.feier > 0.35 && b.sen.feier < 0.7)) { laufe(1 / 60, { je }); warte += 1 / 60; } const offen = b.sen.m.morphTargetInfluences[0], drache = b.sen.drache.visible; laufe(1.6, { je }); const zu = b.sen.m.morphTargetInfluences[0]; p.mag.zahl = 0; A.schritt(0, { mag: 0, laden: 0.3, shift: 1, faltE: 1 }); const leer = m(); A.schritt(0, { mag: 0, laden: 1, shift: 1, faltE: 1 }); const geladen = m(); p.mag.neu(); p.drache.voll = 0; return { voll, halb, glanz, warte, offen, drache, zu, leer, geladen }; });
pruef('Anzeige an der Figur stimmt mit den Werten, Bereit-Moment nur einmal', r.voll.m.join() === '18' && r.voll.flieger === 1 && r.voll.rot === 1 && r.voll.ziel && r.voll.glut && r.halb.m.join() === '7' && r.halb.flieger < 0.7 && r.halb.rot < 0.8 && !r.halb.ziel && !r.halb.glut && Math.abs(r.halb.gold - 0.5) < 0.02 && r.glanz > 0.8 && r.warte < 1.5 && r.offen > 0.9 && r.drache && r.zu < 0.01 && r.leer.join() === '0' && r.geladen.join() === '18', JSON.stringify(r));
// Drache
r = await E(() => { heim(); laufe(0.3); const L = window.L = stell(['trooper', 'trooper', 'bulwark'], 13); for (const g of L.slice(1)) g.leben = 900; P().drache.voll = 1; schau(L[1].k.x, L[1].k.y + 1, L[1].k.z); druck('super'); const H = P().ansicht.H, N = new Set(); laufe(1.5, { je: () => N.add(H.falzNr) }); window.falzen = N; return P().drache.an && H.drache.netz.visible; }); pruef('Senbazuru startet', r); await bild('15_drache_start');
r = await E(() => { const l = L.map((g) => g.leben + (g.ruestung || 0)), D = P().drache, je = () => { const g = L.find((x) => x.leben > 0); if (g) schau(g.k.x, g.k.y + 1.4 + Math.sin(D.rest * 2), g.k.z); }; laufe(1.1, { je }); return { l, D: D.rest }; }); await bild('16_drache'); await E(() => { schau(P().drache.p.x, P().drache.p.y + 2, P().drache.p.z); laufe(0.7); }); await bild('17_drache_nah');
{ const v = r; r = await E(() => { const g = L[1]; laufe(3, { je: () => schau(g.k.x, g.k.y + 1.5, g.k.z) }); laufe(0.75); return { n: L.map((g) => Math.max(0, g.leben) + (g.ruestung || 0)), an: P().drache.an, max: Math.max(...P().drache.summe.values()), voll: P().drache.voll }; }); pruef('Drache trifft, höchstens 1700 je Ziel, endet nach 6 s', !r.an && r.max > 100 && r.max <= 1700.01 && r.n.some((x, i) => x < v.l[i]), JSON.stringify([v, r])); } await bild('18_ende');
// Tod im Flug, Wechsel
r = await E(() => { const S = __spiel; heim(); P().flug.kuehl = 0; druck('umschalt'); laufe(0.3); S.heldenspiel.aufraeumen('tod'); return { h: S.spieler.k.h, an: P().flug.an, lockt: S.gefecht.lockt }; }); pruef('Tod im Flug räumt auf', r.h === 1.8 && !r.an && !r.lockt, JSON.stringify(r));
pruef('Keine Fehler in der Konsole', !fehler.length, [...new Set(fehler)].slice(0, 4).join('\n'));
await b.close(); srv.close(); process.exit(schlecht ? 1 : 0);
