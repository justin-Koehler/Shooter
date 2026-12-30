// Artworks for mode cards and hero panels, taken in the game itself, so that they can be renewed whenever a model changes:
//   node werkzeuge/kartenbilder.mjs <folder> [name,name…]   figures on black and on white (f_*.png), places (o_*.png)
//   python3 werkzeuge/kartenbilder.py <folder>              puts them together, writes zeichen/karten/*.webp
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), typ = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, a) => { const p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0].replace(/^\/$/, '/index.html'))); if (!p.startsWith(wurzel) || !fs.existsSync(p)) { a.statusCode = 404; a.end(); return; } a.setHeader('content-type', typ[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(a); }).listen(0);
const [aus, nur = ''] = process.argv.slice(2), will = (n) => !nur || nur.split(',').some((x) => n.startsWith(x)); fs.mkdirSync(aus, { recursive: true });

// figures. dreh: turn (0 = towards the camera), kipp: lean [x, z]; hoch: camera height over the feet, blick: height it looks at, weit: distance, fov;
// pose: joint -> turn in radians on top of the resting pose
const FIGUREN = {
  funke_tafel: { id: 'funke', dreh: 0.38, hoch: 0.75, blick: 1.16, weit: 2.5, fov: 40, pose: { rumpf: [0.02, 0.1, -0.04], kopf: [0.02, -0.28, 0.05], arm_l: [0.05, 0, 0.05] } },
  ballast_tafel: { id: 'ballast', dreh: 0.12, hoch: 0.8, blick: 1.3, weit: 3.1, fov: 42, geste: ['auftritt', 3.1] },
  patch_tafel: { id: 'patch', dreh: 0.3, hoch: 0.42, blick: 0.72, weit: 1.95, fov: 42, gesicht: 'freude', pose: { rumpf: [0, 0.1, 0.07], kopf: [-0.04, -0.2, 0.12], arm_l: [-0.5, 0.2, 2.35], arm_r: [-0.7, 0, -0.1], bein_r: [-0.1, 0, -0.06] } },
  ori_tafel: { id: 'ori', dreh: -0.05, hoch: 0.95, blick: 1.45, weit: 2.95, fov: 40, leben: { menue: true } },
  chalk_tafel: { id: 'chalk', leben: { feuer: true }, dreh: 0.3, hoch: 0.72, blick: 1.08, weit: 2.5, fov: 40 },
  button_tafel: { id: 'button', dreh: 0.24, hoch: 0.7, blick: 1.3, weit: 3.5, fov: 42, z: { tatze: 0.9, zorn: 0.4 } },
  funke_ruecken: { id: 'funke', dreh: 2.75, hoch: 0.4, blick: 1.15, weit: 3.1, fov: 40, pose: { kopf: [-0.26, 0.3, 0], rumpf: [-0.04, 0.1, 0] } },
  ballast_ruecken: { id: 'ballast', dreh: -2.7, hoch: 0.4, blick: 1.3, weit: 3.6, fov: 42, pose: { kopf: [-0.3, -0.2, 0] } },
  patch_ruecken: { id: 'patch', dreh: 2.5, hoch: 0.3, blick: 0.72, weit: 2.4, fov: 40, pose: { kopf: [-0.3, 0.2, 0.05], arm_l: [-0.4, 0, 2.5] } },
  funke_sprung: { id: 'funke', dreh: 0.62, kipp: [0.1, -0.24], hoch: 0.1, blick: 0.85, weit: 3.3, fov: 44, pose: { bein_l: [-1.25, 0, 0.12], bein_r: [0.85, 0, -0.1], rumpf: [0.3, -0.25, 0], kopf: [-0.32, 0.1, 0], arm_r: [0.1, 0, -0.25] } },
  funke_kampf: { id: 'funke', dreh: 0.8, hoch: 0.5, blick: 1.0, weit: 3.2, fov: 40, pose: { rumpf: [0.14, 0.2, 0], kopf: [-0.06, 0.06, 0], bein_l: [-0.42, 0, 0.12], bein_r: [0.36, 0, -0.12] } },
  ballast_kampf: { id: 'ballast', dreh: -0.6, hoch: 0.6, blick: 1.15, weit: 4.3, fov: 42, pose: { rumpf: [0.2, -0.3, 0], arm_r: [-1.5, 0.1, -0.1], unterarm_r: [0.35, 0, 0], arm_l: [0.45, 0, 0.3], unterarm_l: [-1.0, 0, 0], bein_l: [-0.35, 0, 0.1], bein_r: [0.3, 0, -0.1] } },
  patch_sprung: { id: 'patch', dreh: 0.2, kipp: [-0.1, 0.28], hoch: 0.2, blick: 0.62, weit: 2.1, fov: 42, gesicht: 'sterne', pose: { bein_l: [-1.1, 0, 0.3], bein_r: [-0.5, 0, -0.35], arm_l: [0, 0, 2.5], arm_r: [-1.3, 0, -0.2], kopf: [0.1, 0, -0.1] } },
  // difficulty cards (Justin, 30 Dec: doku/schwierigkeit.md)
  // upgrade cards (werkzeuge/infinitykarten.py): both hands on the rifle, aiming
  funke_ziel: { id: 'funke', dreh: 1.25, hoch: 0.9, blick: 1.15, weit: 3.2, fov: 40, pose: { waffe: [1.2, 0, 0], arm_r: [-0.5, 0, 0], unterarm_r: [-0.9, 0, 0], arm_l: [-1.2, -0.5, 0], unterarm_l: [-0.4, 0, 0] } },
  funke_zielsprung: { id: 'funke', dreh: 0.9, kipp: [0.1, -0.2], hoch: 0.4, blick: 0.95, weit: 3.3, fov: 44, pose: { waffe: [1.2, 0, 0], arm_r: [-0.5, 0, 0], unterarm_r: [-0.9, 0, 0], arm_l: [-1.2, -0.5, 0], unterarm_l: [-0.4, 0, 0], bein_l: [-1.25, 0, 0.12], bein_r: [0.85, 0, -0.1], unterschenkel_l: [1.2, 0, 0], unterschenkel_r: [0.9, 0, 0] } },
  funke_morgen: { id: 'funke', dreh: -0.42, hoch: 0.5, blick: 1.05, weit: 3.0, fov: 40, pose: { rumpf: [-0.03, 0.06, 0.02], kopf: [-0.12, -0.35, 0.02], bein_l: [-0.08, 0, 0.09], bein_r: [0.06, 0, -0.09] } },
  funke_axt: { id: 'funke', axt: { p: [0.075, -0.44, 0.09], r: [2.25, 0.35, -0.45], an: 'arm_l' }, dreh: 0.35, hoch: 0.35, blick: 1.05, weit: 3.3, fov: 44, pose: { rumpf: [0.1, 0.45, 0], kopf: [-0.05, -0.3, 0], arm_r: [-0.1, 0, -0.1], arm_l: [-0.4, 0.3, 0], bein_l: [-0.5, 0, 0.14], bein_r: [0.42, 0, -0.14] } },
  trooper_feind: { gegner: 'trooper', dreh: -1.0, hoch: 0.9, blick: 1.0, weit: 3.6, fov: 42 }, hound_feind: { gegner: 'hound', dreh: 1.0, hoch: 0.5, blick: 0.6, weit: 3.2, fov: 42 },
  funke_wund: { id: 'funke', dreh: 0.35, hoch: 0.25, blick: 0.95, weit: 3.2, fov: 42, pose: { rumpf: [0.3, 0.1, -0.12], kopf: [0.12, 0.2, 0.1], arm_l: [0.25, 0, 0.12], bein_l: [-0.2, 0, 0.1], bein_r: [0.2, 0, -0.14] } },
  patch_wund: { id: 'patch', gesicht: 'schaden', dreh: -0.35, hoch: 0.3, blick: 0.66, weit: 2.2, fov: 42, pose: { rumpf: [0.22, 0, 0.12], kopf: [0.2, -0.2, 0.12], arm_l: [0.1, 0, 0.2] } }, ballast_wund: { id: 'ballast', dreh: 0.3, hoch: 0.4, blick: 1.15, weit: 4.1, fov: 42, pose: { rumpf: [0.28, 0.1, 0.08], kopf: [0.2, 0, 0] } },
  wesen: { gegner: 'screamer', dreh: -1.57, hoch: 0.2, blick: 1.2, weit: 3.4, fov: 50 }, wesen2: { gegner: 'screamer', dreh: -1.1, hoch: 0.1, blick: 1.1, weit: 3.6, fov: 50 },
  goliath: { gegner: 'goliath', dreh: 1.2, hoch: 1.0, blick: 2.9, weit: 10.5, fov: 46 },
};
// places. p: camera, az/nick: where it looks (180 = down the street), fov; himmel: phase; b, h: size; menue: a hero's own scene without him
const ORTE = {
  funke: { menue: 'funke', b: 760, h: 1000 }, ballast: { menue: 'ballast', b: 760, h: 1000 }, patch: { menue: 'patch', b: 760, h: 1000 }, ori: { menue: 'ori', b: 760, h: 1000 }, button: { menue: 'button', b: 760, h: 1000 }, chalk: { menue: 'chalk', b: 760, h: 1000 },
  story: { p: [1.4, 1.1, 62], az: 173, nick: 17, fov: 72, himmel: 'finale', b: 720, h: 980 },
  frei: { p: [21, 13.6, -1.5], az: 203, nick: -5, fov: 70, himmel: 'fulton', b: 720, h: 980 },
  infinity: { p: [1, 5, 60], az: 172, nick: 8, fov: 62, himmel: 'eskalation', b: 720, h: 720 }, infinity2: { p: [41, 3, 33], az: 331, nick: 6, fov: 70, himmel: 'fulton', b: 720, h: 720 }, infinity3: { p: [13, 13.5, 40], az: 196, nick: -10, fov: 66, himmel: 'vorfinale', b: 720, h: 720 },
  sg_story: { menue: 'funke', himmel: 'prolog', b: 760, h: 1000 }, sg_recruit: { p: [0.5, 0.8, 14], az: 176, nick: 11, fov: 66, himmel: 'fulton', b: 720, h: 980 }, sg_hero: { p: [-1, 0.9, 40], az: 171, nick: 15, fov: 68, himmel: 'eskalation', b: 720, h: 980 },
  sg_legend: { p: [0.8, 1.0, 30], az: 182, nick: 14, fov: 66, himmel: 'vorfinale', b: 720, h: 980 }, sg_godslayer: { p: [0, 0.5, 58], az: 177, nick: 30, fov: 78, himmel: 'vorfinale', b: 720, h: 980 },
  koop: { p: [0.5, 0.8, 14], az: 176, nick: 13, fov: 70, himmel: 'vorfinale', b: 720, h: 980 },
};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const seite = async (stufe, w, h) => { const s = await b.newPage({ viewport: { width: w, height: h } }); s.on('pageerror', (e) => console.log('!!', e.message)); await s.goto(`http://localhost:${srv.address().port}/?intro=0&stadt=brooklyn&zeit=gold&stufe=${stufe}`); await s.waitForFunction('window.__bereit === true && window.__spiel.buehne.bereit', null, { timeout: 100000 }); return s; };
const F = Object.entries(FIGUREN).filter(([n]) => will(n)), O = Object.entries(ORTE).filter(([n]) => will('ort_' + n));
const orte = async (liste) => { if (!liste.length) return; const s = await seite('hoch', 760, 1000); await s.addStyleTag({ content: 'body > *:not(canvas), #hud, #menue { opacity: 0 !important; }' });
  for (const [n, o] of liste) {
    await s.setViewportSize({ width: o.b, height: o.h });
    await s.evaluate(async (o) => { const p = window.__spiel, B = p.buehne, H = p.himmel; B._kam ??= B.kamera; H._setze ??= H.setzePhase; H.setzePhase = () => {};
      await B.held(o.menue || 'funke'); B.figur.traverse((x) => { if (x.isMesh) x.visible = false; }); if (B.zweiter) B.zweiter.visible = false; B.schatten.netz.visible = false; B.laub.visible = false; B.ereignis = 1e9;
      if (o.menue) { H._setze.call(H, o.himmel || 'finale', 0); B.kamera = function (k, dt) { this.neu = true; B._kam.call(this, k, dt, 'tafel'); }; }
      else { H._setze.call(H, o.himmel, 0); B.kamera = function (k) { const g = o.az * Math.PI / 180, n = o.nick * Math.PI / 180; this.cam.scharf = 0; k.position.set(...o.p); k.rotation.set(0, 0, 0); k.lookAt(o.p[0] + Math.sin(g) * Math.cos(n), o.p[1] + Math.sin(n), o.p[2] + Math.cos(g) * Math.cos(n)); k.fov = o.fov; k.updateProjectionMatrix(); this.weit = 4; }; } }, o);
    await s.waitForTimeout(1800); await s.screenshot({ path: `${aus}/o_${n}.png`, timeout: 90000 }); console.log('ort', n); } };
const figuren = async (liste) => { if (!liste.length) return; const s = await seite('niedrig', 400, 300);
  for (const [n, o] of liste) {
    const B = await s.evaluate(async (o) => {
      const p = window.__spiel, B = p.buehne, r = p.bild.r, S = p.bild.scene; let F;
      if (o.gegner) F = p.gegnerfigur(o.gegner); else { await B.held(o.id); F = B.figur; if (F.leben) { F.leben.geste = null; F.leben.pause = 99; F.leben.t = 0; F.leben.schritt(0.001, {}); for (let i = 0; o.z && i < 20; i++) F.leben.schritt(0.02, o.z); for (let i = 0; o.leben && i < 90; i++) { F.updateMatrixWorld(true); F.leben.schritt(0.04, o.leben); } if (o.geste) { F.leben.spiele(o.geste[0]); for (let t = 0; t < o.geste[1]; t += 0.05) F.leben.schritt(0.05, { menue: true }); } } else for (const j in F.teil) { F.teil[j].position.copy(F.teil[j].userData.p0); F.teil[j].quaternion.copy(F.teil[j].userData.q0); } if (o.gesicht) B.gesicht.zeige(o.gesicht, 0.5, 9); }
      for (const [j, w] of Object.entries(o.pose || {})) if (F.teil[j]) { const e = F.rotation.clone().set(...w), q = F.quaternion.clone().setFromEuler(e); F.teil[j].quaternion.multiply(q); }
      let axt = null; if (o.axt && p.axtfigur) { axt = p.axtfigur(); if (F.teil.waffe) F.teil.waffe.visible = false; F.teil[o.axt.an].add(axt); axt.position.set(...o.axt.p); axt.rotation.set(...o.axt.r); }
      const eltern = F.parent, alt = new Map(); for (const x of S.children) if (!x.isLight) { alt.set(x, x.visible); x.visible = false; } S.add(F); F.visible = true;
      const Y = 60; F.position.set(0, Y, 0); F.rotation.set((o.kipp || [0])[0], o.dreh + Math.PI + 331 * Math.PI / 180, (o.kipp || [0, 0])[1], 'YXZ'); F.updateMatrixWorld(true);
      const c = p.bild.kamera.clone(), g = 331 * Math.PI / 180; c.fov = o.fov; c.aspect = 0.8; c.near = 0.05; c.position.set(-Math.sin(g) * o.weit, Y + o.hoch, -Math.cos(g) * o.weit); c.lookAt(0, Y + o.blick, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      const nebel = S.fog, hg = S.background; S.fog = null; S.background = null; const be = r.toneMappingExposure; r.toneMappingExposure = be * (o.id === 'ballast' ? 0.95 : o.id === 'button' ? 0.8 : o.gegner ? 0.3 : o.id === 'patch' ? 0.3 : 0.29); r.setPixelRatio(1); r.setSize(960, 1200, false); const A = [];
      for (const f of [0x000000, 0xffffff]) { r.setClearColor(f, 1); r.setRenderTarget(null); r.autoClear = true; r.render(S, c); A.push(r.domElement.toDataURL('image/png')); }
      S.fog = nebel; S.background = hg; r.toneMappingExposure = be; for (const [x, v] of alt) x.visible = v; S.remove(F); if (axt) { axt.removeFromParent(); F.teil.waffe.visible = true; } if (eltern) eltern.add(F); return A; }, o);
    B.forEach((u, i) => fs.writeFileSync(`${aus}/f_${n}_${i}.png`, Buffer.from(u.split(',')[1], 'base64'))); console.log('figur', n); } };
await Promise.all([orte(O), figuren(F)]);
await b.close(); srv.close();
