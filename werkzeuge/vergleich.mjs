// The same five pictures of one hero for every before/after (Justin, 30 Dec: same camera, front, side, three-quarter, face, in the world):
//   node werkzeuge/vergleich.mjs <folder> [hero=funke] [sonne|schatten|riss] [silhouette]      STUFE=kartoffel|niedrig|mittel|hoch, BREIT, SKALA as in referenzbilder.mjs
// Never change the cameras between "before" and "after". The scene stands still at the same second, the other heroes are hidden.
import { spawnSync } from 'node:child_process';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [ziel, held = 'funke', licht = 'sonne', schwarz = ''] = process.argv.slice(2);
if (!ziel) { console.log('node werkzeuge/vergleich.mjs <folder> [hero] [sonne|schatten|riss] [silhouette]'); process.exit(1); }
// turn away from the front in degrees, distance and heights in body heights, opening angle
const KAMERA = { front: [0, 1.75, 0.62, 0.5, 42], seite: [90, 1.75, 0.62, 0.5, 42], dreiviertel: [-35, 1.75, 0.62, 0.5, 42], gesicht: [-18, 0.62, 0.9, 0.85, 30], welt: [8, 3.2, 0.8, 0.75, 50] };
const tun = `const f = R.figuren['${held}'], h = f.userData.hoch || ${{ patch: 1.1, chalk: 1.85, ori: 1.9 }[held] || 1.95}, w = f.rotation.y, o = f.position, K = ${JSON.stringify(KAMERA)};
for (const n in R.figuren) R.figuren[n].visible = n === '${held}'; for (const [s, x] of R.schatten) if (x !== f) s.netz.visible = false; R.schatten = R.schatten.filter((s) => s[1] === f); R.t = 0;
for (const [n, [d, weit, hoch, blick, fov]] of Object.entries(K)) { const a = w + d * Math.PI / 180; R.ansichten['${held}_' + n] = { von: [o.x + Math.sin(a) * h * weit, o.y + h * hoch, o.z + Math.cos(a) * h * weit], nach: [o.x, o.y + h * blick, o.z], fov }; }`;
const r = spawnSync('node', [path.join(path.dirname(fileURLToPath(import.meta.url)), 'referenzbilder.mjs'), ziel, Object.keys(KAMERA).map((n) => held + '_' + n).join(','), licht, schwarz], { stdio: 'inherit', env: { BREIT: 1280, ...process.env, TUN: tun } });
process.exit(r.status || 0);
