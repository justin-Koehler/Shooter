// Feste Ansichten der Stadt aufnehmen (Vorher/Nachher): node werkzeuge/ansichten.mjs <ordner> [zeit] [nur,namen]
// Eine Seite, viele Kamerapunkte; ohne HUD und Waffe. NAH=1 zeigt sie mit Waffe.
// STUFENWERT=0..2: Stufe des Risses auf der Straße (Brooklyn; 0.6, 1, 1.5, 2 = die vier Stufen). UHR=Sekunden: Stand von allem, was sich im Shader bewegt.
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [ziel = '/tmp/ansichten', zeit = 'tag', nur = ''] = process.argv.slice(2);
// [x, Augenhöhe, z, Blickpunkt x, y, z]
export const PUNKTE = /brooklyn/.test(process.env.PAR || '') ? {
  oben: [-9, 190, 1.02, -9, 0, 1], luft: [38, 74, 98, -6, 0, 6], luft2: [-62, 66, -70, 8, 0, 14],
  ufer: [52, 1.7, 14, 44, 9, -60], start: [2.6, 1.7, 66, -0.6, 5.2, 30], strasse: [0.6, 1.7, 37, 6, 5, -10], kurve: [6, 1.7, 3, -2, 4.5, -45], bodega: [2, 1.7, 47, -12, 3.4, 56], laden: [-13, 1.75, 55, -20, 1.6, 50], hof: [-28, 1.7, 48, -36, 5, 10], platz: [52, 1.7, 6, 24, 4, 20], gasse: [50, 1.7, -8, 12, 3.5, 6], unten: [10.5, 1.7, 33, 21, 2.6, 10], steg: [23.6, 5, 38, 25, 3.5, 5], station: [34.6, 1.7, 36.5, 28.6, 3, 20], atlas: [35.2, 1.7, 26.5, 40, 3.2, 22], zug: [-1, 1.7, -14, 9, 17, -60], schau: [9, 1.7, 6, -10, 5, 22], comic: [2, 1.7, 30, -11, 4.5, 37], stationnah: [29.6, 1.7, 29.4, 29.2, 1.2, 15], depot: [26, 1.7, 36, 42, 4, 50], halle: [33, 1.7, 48, 50, 3, 66], quer: [20, 1.7, -40, -30, 5, -40], zurueck: [0, 1.7, -30, 6, 5, 30], hoch: [40, 42, 78, -5, 2, 0], cafe: [-8, 1.7, 26, -22, 1.6, 23], cafein: [-13.2, 1.8, 24.2, -24, 1.4, 21], nord: [1, 1.7, -36, 1.5, 4, -70], himmel: [2, 1.7, 12, -12, 42, -60],
  wache: [40.4, 1.7, 29, 41.5, 5.6, 44], wachefern: [38, 1.7, 14, 40, 7, 44], wachetuer: [43, 1.7, 38.5, 43, 2.4, 44], wachein: [32.5, 1.7, 57.5, 46, 3, 66], wacheauto: [40.6, 1.7, 45.4, 36, 1.8, 52], wachesued: [44, 1.7, 68, 38, 2.6, 47], wachedach: [40, 22, 26, 45, 9, 50], wacheost: [47, 1.7, 43, 55, 1.8, 49.5], wachewest: [18, 1.7, 52, 31, 5, 52],
  oben: [-9, 190, 1.02, -9, 0, 1], luft: [38, 74, 98, -6, 0, 6], luft2: [-62, 66, -70, 8, 0, 14],
  ufer: [52, 1.7, 14, 44, 9, -60], start: [2.6, 1.7, 66, -0.6, 5.2, 30], strasse: [0.6, 1.7, 37, 6, 5, -10], kurve: [6, 1.7, 3, -2, 4.5, -45], bodega: [2, 1.7, 47, -12, 3.4, 56], laden: [-13, 1.75, 55, -20, 1.6, 50], hof: [-28, 1.7, 48, -36, 5, 10], platz: [52, 1.7, 6, 24, 4, 20], gasse: [50, 1.7, -8, 12, 3.5, 6], unten: [10.5, 1.7, 33, 21, 2.6, 10], steg: [23.6, 5, 38, 25, 3.5, 5], station: [34.6, 1.7, 36.5, 28.6, 3, 20], atlas: [35.2, 1.7, 26.5, 40, 3.2, 22], zug: [-1, 1.7, -14, 9, 17, -60], schau: [9, 1.7, 6, -10, 5, 22], comic: [2, 1.7, 30, -11, 4.5, 37], ladennah: [-7.6, 1.7, 39, -11, 1.7, 40.6], ladennah2: [-7.6, 1.7, 38.4, -11, 1.7, 40.6], musiknah: [-1.6, 1.7, 14.5, -7, 1.7, 15], pizzanah: [-5.6, 1.7, -17, -11, 1.6, -15.6], waschnah: [-5.5, 1.7, 69.5, -11, 1.7, 71], salonnah: [-0.6, 1.7, -2, -6, 1.6, -1], fassade: [-9, 1.7, 40, -10.5, 3.4, 32], etage: [-4.5, 9.8, 34.4, -11, 10, 35.4], etage2: [-4.5, 9.8, 33.7, -11, 10, 35.4], etage3: [0.5, 9.5, 9, -4, 10, 12], etage4: [-2, 1.7, 33, -11, 9, 35], stationnah: [29.6, 1.7, 29.4, 29.2, 1.2, 15], depot: [26, 1.7, 36, 42, 4, 50], halle: [33, 1.7, 48, 50, 3, 66], quer: [20, 1.7, -40, -30, 5, -40], zurueck: [0, 1.7, -30, 6, 5, 30], hoch: [40, 42, 78, -5, 2, 0], cafe: [-8, 1.7, 26, -22, 1.6, 23], cafein: [-13.2, 1.8, 24.2, -24, 1.4, 21], nord: [1, 1.7, -36, 1.5, 4, -70], himmel: [2, 1.7, 12, -12, 42, -60],
  v_fahne: [33, 1.7, 33, 29, 7.6, 44], v_heim: [43.4, 1.7, 36.6, 43, 3.1, 44], v_gedenk: [32.6, 1.7, 40.6, 32, 1.2, 44], v_brush: [50.2, 1.7, 42.6, 54, 1.1, 41.2], v_brushvorn: [53.6, 1.7, 36.4, 54, 1.2, 41.6], v_tor: [48, 1.7, 38.6, 49.6, 2.6, 44], v_tor2: [38.6, 1.7, 37, 36.6, 2.2, 44], v_rad: [26.2, 1.5, 49.4, 29.4, 0.8, 50.6], v_laden: [26.2, 1.7, 61.2, 30, 1.4, 62.6], v_korb: [22.5, 1.7, 53, 30, 3, 56.4], v_kinder: [52.7, 2.7, 41.4, 54.2, 3.4, 44.3],
  fleckhier: [2, 1.7, 53, -2.6, 0, 46], strassenah: [0.4, 1.7, 46.5, 0, 0, 38], pfuetze: [0.5, 1.7, 12.5, 5, 0, 3], kreuz: [-1, 1.7, -29, -4, 0, -40], kreuz2: [9, 1.7, -36, -2, 0, -43], kreide: [-7.4, 1.7, 68, -8.6, 0, 63], kreide2: [-6.6, 1.7, 57.2, -9.4, 0, 57.6], rad1: [-0.5, 1.6, -13, -5, 0.5, -15.6], rad2: [-9.4, 1.6, 38.6, -10.6, 0.5, 40.8], kasten1: [-5.6, 1.6, -23, -10, 0.6, -25], deckel: [0.6, 1.7, 63.2, 1.6, 0, 61.4], wasser: [-1.4, 1.7, 51.4, -4.9, 0, 46.8], loch: [1.6, 1.7, 40.6, 2.6, 0, 38.4], stuehle: [-7.4, 1.7, 26, -13, 0.5, 29.4], gehweg: [-7.6, 1.7, 47, -9.5, 0, 38], tuerpaket: [-0.4, 1.7, 7, -5.4, 0.4, 3.6],
  pfeiler: [4.6, 1.7, 46, 10.5, 3.2, 40], traeger: [1, 1.7, 50, 10, 6.6, 42], efeu: [6.6, 1.7, 45.5, 9.8, 2.4, 41.5], buehne: [1.5, 1.7, -15, 9, 6, -24], buehne2: [32, 1.7, -3, 23, 5.2, 0], tags: [3.5, 3, 37, 11, 6.8, 33], unterdeck: [12, 1.7, 33, 19, 6, 20],
  l_markt: [11.6, 1.7, 21.6, 17, 1.5, 24], l_markt2: [17.6, 1.7, 23.6, 18.4, 1.3, 27], l_katze: [-15.4, 1.75, 56, -14.6, 1.25, 57.8], l_buch: [-7.4, 1.7, 40.2, -11, 1.5, 40.6], l_sessel: [-6.6, 1.7, 33.8, -9.6, 1.5, 35], l_musik: [-1.6, 1.7, 14.6, -6.4, 1.5, 14.6], l_pizza: [-6.2, 1.7, -19, -9.6, 1.4, -15], l_rad: [40.6, 1.7, -9.8, 41.4, 1.6, -13.6], l_wasch: [-6, 1.7, 69.6, -11, 1.6, 71.6], l_friseur: [-4.4, 1.7, -4.4, -8.6, 1.5, -2.6], l_fisch: [29, 1.7, -4.6, 28.4, 1.7, -9], l_apotheke: [-39.4, 1.7, -34, -39, 1.6, -29], l_barrikade: [-53, 1.7, -35.2, -54, 1.6, -29], l_eule: [-17, 1.7, -46.2, -22, 1.7, -51], l_platten: [-35, 1.7, -45.4, -34.4, 1.6, -51], l_alt: [-47, 1.7, -46.4, -49.6, 1.6, -51], l_zu: [16, 1.7, -45, 17.6, 1.6, -51], l_kaffee2: [32, 1.7, -45, 33, 1.5, -51], l_helios: [46.4, 1.7, -44.6, 46.6, 1.7, -51], l_generator: [38.6, 1.7, -47.4, 41.6, 0.8, -50.4], l_plan: [-3, 1.7, 65.8, -6.8, 1.3, 63.5], l_behaelter: [-41, 1.7, -9.6, -42.8, 1.2, -14.6], l_ausweis: [49.4, 1.5, -47.4, 49.6, 0.2, -49.4], l_gang: [-29.4, 1.7, -38, -32, 2, -24], l_banner: [-1, 1.7, -46, -11, 3, -57], l_bodega: [-17.6, 1.75, 56.4, -14.6, 1.2, 58.6], l_kuehl: [-19, 1.7, 53, -23.4, 1.2, 49.4],
  wasserwand: [-1.2, 1.7, 23.6, -7, 2.2, 18], nachtfenster: [-3.4, 1.7, 56, -11, 5.6, 52.2], nachtbuch: [-3.5, 1.7, 48, -11, 6, 42], becher: [7.4, 1.7, 25.2, 8.2, 1.6, 22], schild: [1.2, 1.7, 27, 1.7, 1.2, 22], ampel: [4.6, 1.7, 57.4, 5.8, 3.7, 53.1], schnitt: [0.4, 1.7, 36.4, -4, 0.7, 33.4], zeitung: [-1.4, 1.7, 64, -4.2, 1.2, 59.4], graben: [2, 1.7, 61.5, 4.6, 0, 56],
  o_dach: [-12.5, 16.4, 27, -20, 14.6, 14], o_dach2: [-20, 19.8, 35, -14, 15, 52], o_comics: [-13, 19.8, 33, -20, 18.4, 33], o_garten: [-13.5, 19.9, 35.5, -19, 18.3, 30], o_hof: [-35, 1.7, 40, -23, 8, 27], o_hof2: [-36, 1.7, 47, -24, 8, 58], o_quer: [-24.5, 16.4, 13.5, -16, 12, -3], o_friseur: [-19.6, 13, 0, -4, 12, -3], o_bruecke: [-4, 14, -0.8, 18, 9.5, -4], o_bruecke2: [2.6, 1.7, 16, 5, 11, -3], o_gasse: [-14, 1.7, 46, -18, 16, 46.5], o_steig: [17.5, 9.8, 46, 21, 9.6, 30], o_steig2: [17, 9.6, 27, 20.5, 9.3, 42], o_turm: [29.5, 1.7, 47, 21, 6, 36], o_zug: [15.7, 9.8, 57.5, 15.2, 9.2, 44], o_zug2: [21, 9.8, 41, 15, 9, 52], o_notiz: [15.9, 9.7, 48.6, 13.6, 9.4, 47.6], o_gleis: [17, 9.5, 12, 19, 8.6, -12], o_tor: [12, 9.5, 52, 14, 9.5, 66], o_lager: [-17.8, 12.9, -3.5, -12, 11.6, -3.5], o_boden: [-6, 1.7, -14, 6, 11, -2],
  streifen: [1.4, 1.7, 65, 5.4, 1.6, 57], telefon: [-4.6, 1.7, 46.4, -9.4, 1.6, 42.6], taxi: [0.6, 1.7, 45, -4, 0.9, 39.5], baustelle: [2.6, 1.7, 32.4, 7, 0.9, 27.6], polizei: [5.6, 1.7, 21.4, 2.4, 1.2, 13], party: [7.6, 1.7, 4.6, -5.5, 11.5, -5.5], kaffee: [1.4, 1.7, 24.6, -4, 0.8, 21.4], wagen: [31.5, 1.7, 13, 28.6, 1.5, 7.6], pram: [39.4, 1.7, 31.4, 42.6, 0.9, 28], wunde: [4, 1.7, 14, -4.6, 14, 1], wunde2: [7, 1.7, -4, -9.5, 10, -27], lampe: [7.6, 1.7, 14, 13, 3.4, 4], orangen: [-4.4, 1.7, 53.6, -7, 0.5, 47.6],
  u_oben: [30, 1.75, 29.2, 29.4, -2.6, 16], u_treppe: [29.6, -0.5, 21.5, 29, -3.2, 8], u_hinauf: [29.4, -2.8, 9, 29.2, 0.2, 24], u_halle: [30.2, -2.8, 13.2, 27, -3.2, 3], u_lager: [31.6, -2.8, 5.6, 35.6, -3.7, 11.6], u_kasse: [31, -2.8, 4.4, 22, -3, 11],
  u_spalt: [34.6, -2.8, 7.4, 36.4, -3.2, 3], u_fund: [38.5, -2.8, 3, 43.5, -3.3, 8], u_fund2: [42.6, -2.8, 8.2, 40.6, -3.2, 2.2], u_gang: [21, -2.8, 7.9, 8, -3.2, 5], u_steig: [11.6, -2.8, 8, 1, -3.3, -3], u_steig2: [10.6, -2.8, -4.6, 5, -3.7, 14], u_gleis: [3.6, -3.9, -4.4, 3, -4, 12], u_stollen: [1.6, -3.9, 5.2, -12, -3.6, 5.2],
  u_pumpe: [-14.6, -2.8, 5.6, -21, -3.5, 3], u_stollen2: [-22.4, -2.8, 1.8, -40, -3, 1.8], u_keller: [-43, -2.8, 1.4, -43, -0.4, 9], u_hof: [-39.4, 1.7, 13.6, -43.2, 0.3, 6.6], u_hofab: [-43, 1.75, 11, -43, -3, 3.4],
} : {
  platz: [0, 1.7, 62, 0, 9, -20], platzstr: [-3, 1.7, 130, 2, 7, 40], av5: [-112, 1.7, 40, -108, 8, -60], w43: [-200, 1.7, 20, -110, 7, 45],
  florian: [-250, 1.7, 62, -150, 6, 85], wache9: [-235, 1.7, 100, -205, 6, 62], w42: [120, 1.7, 16, 30, 8, 2], muenz: [96, 1.7, -150, 190, 25, -165],
  linden: [150, 1.7, 96, 300, 8, 118], hafen: [20, 1.7, 186, 120, 5, 206], theater: [-300, 1.7, -40, -190, 8, -28], hoch: [-60, 45, 120, 40, 5, -60],
};
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p)) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(0);
fs.mkdirSync(ziel, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: +(process.env.BREIT || 1280), height: +(process.env.BREIT || 1280) * 9 / 16 } });
s.on('pageerror', (e) => console.log('!!', e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) console.log('!!', m.text().slice(0, 600)); });
await s.goto(`http://localhost:${srv.address().port}/?auto=1&stufe=${process.env.STUFE || 'hoch'}&skala=fest&wetter=trocken&physik=0&zeit=${zeit}&${process.env.PAR || ''}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 300000 });
if (process.env.TUN) await s.evaluate(process.env.TUN);
// the game's own frame loop stands still while we draw single pictures: fast even on a software renderer
await s.evaluate(() => { window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; for (const e of document.body.children) if (e.id !== 'bild' && e.tagName !== 'SCRIPT') e.style.visibility = 'hidden'; });
await s.waitForTimeout(1500);
for (const [n, p] of Object.entries(PUNKTE)) {
  if (nur && !nur.split(',').includes(n)) continue;
  const t0 = Date.now();
  const info = await s.evaluate(async ([p, nah, wert, uhr]) => {
    const S = window.__spiel, T = S.THREE, k = S.kamera;
    k.position.set(p[0], p[1], p[2]); k.lookAt(p[3], p[4], p[5]); k.updateMatrixWorld();
    if (S.W.haeuser) { S.W.haeuser.letzte = null; S.W.haeuser.schritt(k.position); }
    if (S.W.leben) { S.W.leben.uhr = 0; S.W.leben.schritt(0.6, k.position); }
    const v = new T.Vector3(p[3] - p[0], 0, p[5] - p[2]).normalize().multiplyScalar(55).add(k.position); v.y = 0;
    S.himmel.schritt(0.016, k, v); S.schuss.halter.visible = !!nah;
    if (wert) S.himmel.stufe = wert / 2;
    if (uhr && S.W.fest) S.scene.traverse((o) => { if (o.name === 'b_dunst') o.material.uniforms.uWind.value = +uhr; });
    if (S.W.fest) S.W.stufe((S.himmel.stufe ?? 0.5) * 2), S.W.fest.schritt(S.himmel, S.bild.r, S.scene, k, S.stufe), S.W.ferne.schritt(k.position, S.stufe), S.W.schritt(0, +uhr || S.uhr);
    const d = S.himmel.dir.clone().multiplyScalar(2000).add(k.position).project(k), bl = k.getWorldDirection(new T.Vector3()).dot(S.himmel.dir);
    S.bild.wirkung.sonne.stark = 0; S.bild.wirkung.treffer = 0; S.bild.wirkung.not = 0;
    for (const o of S.scene.children) if (o.isInstancedMesh && !o.name && o.count > 60) o.count = 0;   // pools of the fight are only sized once the game runs
    S.bild.zeichne(0.016); const I = S.bild.r.info; I.autoReset = false; I.reset(); S.bild.zeichne(0.016); I.autoReset = true;   // all passes of one picture
    const i = I.render; return { aufrufe: i.calls, dreiecke: i.triangles };
  }, [p, !!process.env.NAH, process.env.STUFENWERT, process.env.UHR]);
  const url = await s.evaluate(() => { const S = window.__spiel; S.bild.zeichne(0.001); return document.getElementById('bild').toDataURL('image/jpeg', 0.92); });
  fs.writeFileSync(path.join(ziel, `${n}_${zeit}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  console.log(n, JSON.stringify(info), Date.now() - t0, 'ms');
}
await b.close(); srv.close();
