// Packt alle modelle/*.glb zu einer Datei modelle.paket (Ladezeit: die Modelle stecken nicht mehr als base64 in heldenstadt.js).
//   node werkzeuge/paket.mjs   (ruft bauen.sh auf)
// Jedes Modell geht durch gltfpack (meshopt, Lage auf 16 Bit, Normalen auf 8 Bit gerundet; Knoten, Materialnamen und
// Texturlagen bleiben), dann alle zusammen durch gzip. Aufbau nach dem Entpacken: siehe quelle/paket.js.
// Quelle bleibt modelle/*.glb, die Tests lesen weiter die Quelle; tests/paket.test.mjs vergleicht beide.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ordne } from '../quelle/paket.js';
import { fileURLToPath } from 'node:url';
const lauf = promisify(execFile);
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packer = path.join(wurzel, 'node_modules/gltfpack/cli.js');
const namen = fs.readdirSync(path.join(wurzel, 'modelle')).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)).sort();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paket-'));
const daten = {};
const offen = [...namen];
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => {
  for (let n; (n = offen.shift());) {
    const ziel = path.join(tmp, n + '.glb');
    await lauf(process.execPath, [packer, '-i', path.join(wurzel, 'modelle', n + '.glb'), '-o', ziel, '-cc', '-vpf', '-vtf', '-vp', '16', '-vn', '8', '-kn', '-km', '-ke', '-kv']);
    daten[n] = fs.readFileSync(ziel);
  }
}));
for (const f of fs.readdirSync(path.join(wurzel, 'modelle')).filter((q) => q.endsWith('.fig'))) { daten[f.slice(0, -4)] = fs.readFileSync(path.join(wurzel, 'modelle', f)); namen.push(f.slice(0, -4)); }   // the enemies: packed already
fs.rmSync(tmp, { recursive: true });

// .fig: Zahlenfelder für gzip vorsortieren, nur wo es kleiner wird (verlustfrei, quelle/paket.js stellt sie zurück)
const klein = (b) => zlib.gzipSync(b, { level: 6 }).length, JE = { pos: 3, nor: 3, kamm: 3, ton: 3, farbe: 4, feld: 4, uv: 2, si: 4, sg: 4, idx: 3 };
function felder(b) {
  const l = b.readUInt32LE(4), K = JSON.parse(b.subarray(8, 8 + l)), aus = new Map(), da = (o, w, k, n) => { if (n) aus.set(8 + l + o, [8 + l + o, w, k, n]); };
  if (K.netze) for (const N of Object.values(K.netze)) for (const [q, [o, art, zahl]] of Object.entries(N)) da(o, art.endsWith('16') ? 2 : 1, JE[q], zahl / JE[q]);
  else for (const A of Object.values(K)) for (const S of A.stufen || []) for (const g of Object.values(S.g)) for (const q of [g.n, g.l]) if (q) { const [nv, ni, p, n, c, s, i] = q; da(p, 2, 3, nv); da(n, 1, 3, nv); da(c, 1, 3, nv); da(s, 1, 3, nv); da(i, 2, 3, ni / 3); }
  return [...aus.values()];
}
const bereiche = {};
for (const n of namen) if (daten[n].toString('latin1', 0, 4) === 'FIG1') {
  const alt = daten[n], neu = Buffer.from(alt); bereiche[n] = []; let ende = 0;
  for (const [o, w, k, z] of felder(alt).sort((a, b) => a[0] - b[0])) {
    if (o < ende) throw new Error(n + '.fig: Felder überlappen'); ende = o + w * k * z;
    const v = ordne(alt, o, w, k, z); if (klein(v) < klein(alt.subarray(o, ende))) { neu.set(v, o); bereiche[n].push(o, w, k, z); }
  }
  daten[n] = neu;
}

const auf4 = (n) => (n + 3) & ~3;
const verzeichnis = {};
let ort = 0;
for (const n of namen) { verzeichnis[n] = bereiche[n] ? [ort, daten[n].length, bereiche[n]] : [ort, daten[n].length]; ort = auf4(ort + daten[n].length); }
let kopf = Buffer.from(JSON.stringify(verzeichnis));
kopf = Buffer.concat([kopf, Buffer.alloc(auf4(kopf.length) - kopf.length, 0x20)]);
const alles = Buffer.alloc(8 + kopf.length + ort);
alles.write('PAK1', 0, 'latin1'); alles.writeUInt32LE(kopf.length, 4); kopf.copy(alles, 8);
for (const n of namen) daten[n].copy(alles, 8 + kopf.length + verzeichnis[n][0]);
const fertig = zlib.gzipSync(alles, { level: 9 });
fs.writeFileSync(path.join(wurzel, 'modelle.paket'), fertig);
const stand = crypto.createHash('sha256').update(fertig).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(wurzel, 'quelle/_paket.js'),
  `// Erzeugt von werkzeuge/paket.mjs – nicht von Hand ändern. v: Prüfsumme (umgeht alte Zwischenspeicher), groesse: Bytes.\nexport default { datei: 'modelle.paket', v: '${stand}', groesse: ${fertig.length} };\n`);
console.log(`modelle.paket: ${namen.length} Modelle, ${(fertig.length / 1e6).toFixed(2)} MB`);
