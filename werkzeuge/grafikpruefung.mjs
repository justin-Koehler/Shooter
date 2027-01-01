// Before/after pictures and measurements of the look, the same every run (visual overhaul, phase 1):
//   node werkzeuge/grafikpruefung.mjs <folder> [names,…]      STUFEN=kartoffel,niedrig,mittel,hoch  BREIT=1280  TEILE=1  REVIER=0
//   ZEIT=gold (what the game plays; the first pictures of phase 1 were taken with tag)  ZUSATZ='&farben=alt' (more address)
//   node werkzeuge/grafikpruefung.mjs tafel <out.jpg> <before> [after]      STUFE=hoch  NUR=a,b
// <folder>/<stufe>/<name>.jpg and <folder>/messwerte.json (draw calls and triangles of all passes, over budget marked).
// The views are werkzeuge/grafikblicke.json: fixed cameras, the reference scene (hero_*) and a few that look for a person.
// TEILE=1 also writes which objects the triangles (15 largest) and the draw calls belong to. Software renderer: counts are valid, times and frame rates are not.
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { BUDGET } from '../quelle/stufen.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BLICKE = JSON.parse(fs.readFileSync(path.join(wurzel, 'werkzeuge/grafikblicke.json'), 'utf8'));
const REFERENZ = ['alle', 'helden', 'riss', 'funke', 'ori', 'chalk', 'trooper', 'drifter'];
const argumente = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

if (argumente[0] === 'tafel') { await tafel(...argumente.slice(1)); await b.close(); process.exit(0); }

const [ziel = '/tmp/grafik', nur = ''] = argumente, breit = +(process.env.BREIT || 1280), wahl = nur ? nur.split(',') : null;
const stufen = (process.env.STUFEN || 'kartoffel,niedrig,mittel,hoch').split(',');
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(0);
const werteDatei = path.join(ziel, 'messwerte.json');
fs.mkdirSync(ziel, { recursive: true });
const werte = fs.existsSync(werteDatei) ? JSON.parse(fs.readFileSync(werteDatei, 'utf8')) : {};
let fehler = 0;

async function seite(stufe, adresse) {
  const s = await b.newPage({ viewport: { width: breit, height: Math.round(breit * 9 / 16) } });
  s.on('pageerror', (e) => { fehler++; console.log('!!', e.message); });
  // the same random numbers on every load
  await s.addInitScript(() => { let a = 20261231; Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  await s.goto(`http://localhost:${srv.address().port}/?stufe=${stufe}&skala=fest&wetter=trocken&physik=0&${adresse}`);
  await s.waitForFunction('window.__bereit === true && (!window.__spiel.referenz || window.__spiel.referenz.bereit)', null, { timeout: 300000 });
  await s.evaluate(() => {
    // the game's loop only runs when asked, with a clock of its own
    let warten = [], uhr = 0;   // set at the first call, after the last frame of the game's own
    window.requestAnimationFrame = (f) => { warten.push(f); return 1; };
    const S = window.__spiel;
    window.__da = () => warten.length > 0;
    window.__bilder = (n, vorher, malen = false) => {
      const z = S.bild.zeichne; if (!malen) S.bild.zeichne = () => {};
      if (!uhr) uhr = performance.now() + 100;
      for (let i = 0; i < n; i++) { if (vorher) vorher(); uhr += 1000 / 30; for (const f of warten.splice(0)) f(uhr); }
      S.bild.zeichne = z;
    };
    for (const e of document.body.children) if (e.id !== 'bild' && e.tagName !== 'SCRIPT') e.style.visibility = 'hidden';
    // counting: every draw of every pass goes through here
    const r = S.bild.r, echt = r.renderBufferDirect;
    r.renderBufferDirect = function (k, sz, g, m, o, gr) {
      const T = window.__teile; if (!T) return echt.apply(this, arguments);
      const vorher = r.info.render.triangles; echt.apply(this, arguments);
      let n = o.name, x = o; while (!n && x.parent) { x = x.parent; n = x.name; } n = n || [o.type, g.type, g.attributes.position.count, Object.keys(g.attributes).join('+')].join(':'); T[n] = (T[n] || 0) + r.info.render.triangles - vorher; const R = window.__rufe; R[n] = (R[n] || 0) + 1;
    };
  });
  await s.waitForFunction('window.__da()', null, { timeout: 120000, polling: 200 });   // the game's own last frame has asked for the next
  return s;
}
// draw one frame twice (all passes), count the second
const zaehle = ([teile, top = 15]) => {
  const S = window.__spiel, I = S.bild.r.info;
  S.bild.zeichne(0.016); I.autoReset = false; I.reset(); window.__teile = teile ? {} : null; window.__rufe = {}; S.bild.zeichne(0.016); I.autoReset = true;
  const info = { aufrufe: I.render.calls, dreiecke: I.render.triangles, geometrien: I.memory.geometries, texturen: I.memory.textures, shader: I.programs.length };
  if (teile) info.teile = Object.fromEntries(Object.entries(window.__teile).map(([n, d]) => [n, Math.round(d)]).sort((a, b) => b[1] - a[1]).slice(0, top));
  if (teile) info.rufe = window.__rufe;
  window.__teile = null; return info;
};
const bild = (s) => s.evaluate(() => { const S = window.__spiel; S.bild.zeichne(0.001); return document.getElementById('bild').toDataURL('image/jpeg', 0.9); });
function merke(stufe, name, info) {
  const g = BUDGET[stufe], ueber = [info.aufrufe > g.aufrufe && 'aufrufe', info.dreiecke > g.dreiecke && 'dreiecke'].filter(Boolean);
  ((werte[stufe] ||= {})[name]) = { ...info, ...(ueber.length ? { ueber } : {}) };
  console.log(stufe.padEnd(9), name.padEnd(18), String(info.aufrufe).padStart(4), 'Aufrufe', String(Math.round(info.dreiecke / 1000)).padStart(5) + 'k', ueber.length ? 'über Budget: ' + ueber.join(', ') : '');
}
const speichere = (datei, url) => fs.writeFileSync(datei, Buffer.from(url.split(',')[1], 'base64'));

for (const stufe of stufen) {
  const ordner = path.join(ziel, stufe); fs.mkdirSync(ordner, { recursive: true });
  const stadt = Object.entries(BLICKE).filter(([n]) => !wahl || wahl.includes(n));
  if (stadt.length) {
    const s = await seite(stufe, `auto=1&zeit=${process.env.ZEIT || 'gold'}&stadt=brooklyn&karte=gross${process.env.ZUSATZ || ''}${process.env.REVIER === '0' ? '' : '&revier=polizei'}`);
    await s.evaluate(() => window.__bilder(600));   // twenty seconds of city life
    for (const [name, v] of stadt) {
      const da = await s.evaluate((v) => {
        const S = window.__spiel; let p = v.p;
        const vor = (x, z, gier, weit, hoch, blick) => [x + Math.sin(gier) * weit, hoch, z + Math.cos(gier) * weit, x, blick, z];
        if (v.wer) {
          const L = (S.unterwegs?.volk.leben.v || []).filter((w) => !w.fort && !w.weg && w.y === undefined);
          const nachbarn = (w) => L.filter((u) => Math.hypot(u.x - w.x, u.z - w.z) < 4).length, a = v.anker || [0, 0];
          L.sort(v.wer === 'gruppe' ? (u, w) => nachbarn(w) - nachbarn(u) : (u, w) => Math.hypot(u.x - a[0], u.z - a[1]) - Math.hypot(w.x - a[0], w.z - a[1]));
          const w = L[0]; if (!w) return false;
          p = v.wer === 'gruppe' ? vor(w.x, w.z, w.w, 5, 1.7, 1) : vor(w.x, w.z, w.w, 1.3, 1.6, 1.3);
        }
        // the hero stands where the camera is, so the game culls and animates as it would for a player there
        const setze = () => { const k = S.spieler.k; k.x = p[0]; k.z = p[2]; k.y = p[1] - 1.7; k.vy = 0; S.himmel.stufe = v.riss ? v.riss / 2 : 0; };
        S.blick = (k) => { k.position.set(p[0], p[1], p[2]); k.lookAt(p[3], p[4], p[5]); k.updateMatrixWorld(); };
        window.__bilder(8, setze);
        S.schuss.halter.visible = !!v.waffe; S.bild.wirkung.sonne.stark = 0; S.bild.wirkung.treffer = 0; S.bild.wirkung.not = 0;
        return true;
      }, v);
      if (!da) { console.log(stufe, name, 'niemand da, ausgelassen'); continue; }
      const info = await s.evaluate(zaehle, [!!process.env.TEILE, +(process.env.TOP || 15)]);
      speichere(`${ordner}/${name}.jpg`, await bild(s));
      merke(stufe, name, info);
    }
    await s.close();
  }
  const helden = REFERENZ.filter((n) => !wahl || wahl.includes('hero_' + n));
  if (helden.length) {
    const s = await seite(stufe, `modus=referenz&stadt=brooklyn&zeit=gold&intro=0&warm=0${process.env.ZUSATZ || ''}`);
    for (const n of helden) {
      await s.evaluate((n) => { const R = window.__spiel.referenz; R.zeige(n); R.t = 0; window.__bilder(8); }, n);
      const info = await s.evaluate(zaehle, [!!process.env.TEILE, +(process.env.TOP || 15)]);
      speichere(`${ordner}/hero_${n}.jpg`, await bild(s));
      merke(stufe, 'hero_' + n, info);
    }
    await s.close();
  }
  fs.writeFileSync(werteDatei, JSON.stringify(werte, null, 1) + '\n');
}
for (const [stufe, w] of Object.entries(werte)) {
  const L = Object.values(w), mitte = (k) => L.map((x) => x[k]).sort((a, b) => a - b)[L.length >> 1], max = (k) => Math.max(...L.map((x) => x[k]));
  console.log(`${stufe}: ${L.length} Blicke, Aufrufe Median ${mitte('aufrufe')} max ${max('aufrufe')} (Budget ${BUDGET[stufe].aufrufe}), Dreiecke Median ${Math.round(mitte('dreiecke') / 1000)}k max ${Math.round(max('dreiecke') / 1000)}k (Budget ${BUDGET[stufe].dreiecke / 1000}k), über Budget ${L.filter((x) => x.ueber).length}`);
}
await b.close(); srv.close();
if (fehler) process.exit(1);

// a sheet of small pictures with names; with two folders before and after stand side by side
async function tafel(aus, vorher, nachher) {
  const stufe = process.env.STUFE || 'hoch', lies = (o, n) => { const f = path.join(o, stufe, n); return fs.existsSync(f) ? 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64') : ''; };
  const namen = (process.env.NUR ? process.env.NUR.split(',').map((n) => n + '.jpg') : fs.readdirSync(path.join(vorher, stufe))).filter((n) => n.endsWith('.jpg')).sort();
  const w = 480;
  const zellen = namen.map((n) => `<figure><figcaption>${n.slice(0, -4)}${nachher ? ' · vorher | nachher' : ''}</figcaption><div>${[vorher, nachher].filter(Boolean).map((o) => `<img src="${lies(o, n)}">`).join('')}</div></figure>`).join('');
  const s = await b.newPage({ viewport: { width: (nachher ? 2 : 4) * w + 16, height: 400 } });
  await s.setContent(`<style>body{margin:0;padding:4px;background:#111;color:#eee;font:13px sans-serif;display:grid;grid-template-columns:repeat(${nachher ? 1 : 4},1fr);gap:4px}figure{margin:0}div{display:flex;gap:2px}img{width:${w}px;display:block}</style>${zellen}`, { waitUntil: 'load' });
  await s.screenshot({ path: aus, fullPage: true, type: 'jpeg', quality: 82 });
  console.log(aus, namen.length, 'Bilder');
}
