// The cast of chapters 2–6 as a picture:  node werkzeuge/schau_figuren.mjs bild.png "mara,compass:daumen,+polier:oben" [angle]
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), esbuild = require('esbuild');
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [bild, namen, winkel = '0'] = process.argv.slice(2);
const js = (await esbuild.build({ entryPoints: [path.join(wurzel, 'werkzeuge/schau_figuren_seite.js')], bundle: true, format: 'esm', write: false })).outputFiles[0].text;
const srv = http.createServer((q, a) => {
  const m = /^\/modelle\/([a-z0-9_]+\.glb)$/.exec(q.url);
  if (q.url === '/s.js') { a.setHeader('content-type', 'text/javascript'); a.end(js); } else if (m) a.end(fs.readFileSync(path.join(wurzel, 'modelle', m[1])));
  else { a.setHeader('content-type', 'text/html'); a.end('<body style="margin:0;overflow:hidden"><script type="module" src="/s.js"></script>'); }
}).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await b.newPage({ viewport: { width: 1500, height: 520 } });
s.on('pageerror', (e) => console.error('page error:', e.message));
await s.goto(`http://localhost:${srv.address().port}/?namen=${encodeURIComponent(namen)}&winkel=${winkel}`);
await s.waitForFunction('window.__bereit === true', null, { timeout: 90000 });
const f = await s.evaluate('window.__fehler || null'); if (f) console.error(f);
await s.screenshot({ path: bild }); await b.close(); srv.close();
