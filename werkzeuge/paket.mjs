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
import { figurfilter } from '../quelle/figurfilter.js';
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
for (const f of fs.readdirSync(path.join(wurzel, 'modelle')).filter((q) => q.endsWith('.fig'))) { daten[f.slice(0, -4)] = Buffer.from(figurfilter(new Uint8Array(fs.readFileSync(path.join(wurzel, 'modelle', f))), true)); namen.push(f.slice(0, -4)); }   // the enemies: packed already
fs.rmSync(tmp, { recursive: true });

// Figuren mit Bildern liegen in einer zweiten Datei (helden.paket), die das Spiel erst holt, wenn eine davon gebraucht wird:
// der erste Download bleibt klein (Budget in quelle/stufen.js)
const SPAETER = ['ori', 'ori_hand', 'chalk', 'feuerwehr', 'koepfe', 'patch'];
const auf4 = (n) => (n + 3) & ~3;
function schreibe(datei, namen) {
  const verzeichnis = {};
  let ort = 0;
  for (const n of namen) { verzeichnis[n] = [ort, daten[n].length]; ort = auf4(ort + daten[n].length); }
  let kopf = Buffer.from(JSON.stringify(verzeichnis));
  kopf = Buffer.concat([kopf, Buffer.alloc(auf4(kopf.length) - kopf.length, 0x20)]);
  const alles = Buffer.alloc(8 + kopf.length + ort);
  alles.write('PAK1', 0, 'latin1'); alles.writeUInt32LE(kopf.length, 4); kopf.copy(alles, 8);
  for (const n of namen) daten[n].copy(alles, 8 + kopf.length + verzeichnis[n][0]);
  const fertig = zlib.gzipSync(alles, { level: 9 });
  fs.writeFileSync(path.join(wurzel, datei), fertig);
  console.log(`${datei}: ${namen.length} Modelle, ${(fertig.length / 1e6).toFixed(2)} MB`);
  return `{ datei: '${datei}', v: '${crypto.createHash('sha256').update(fertig).digest('hex').slice(0, 10)}', groesse: ${fertig.length} }`;
}
// bemalt/*.glb: Modelle mit Texturen für einzelne Helden, liegen neben dem Spiel und laden erst, wenn der Held gewählt wird
const bemalt = Object.fromEntries(fs.readdirSync(path.join(wurzel, 'bemalt')).filter((f) => f.endsWith('.glb')).sort().map((f) => [f.slice(0, -4), crypto.createHash('sha256').update(fs.readFileSync(path.join(wurzel, 'bemalt', f))).digest('hex').slice(0, 10)]));
const erst = schreibe('modelle.paket', namen.filter((n) => !SPAETER.includes(n))), dann = schreibe('helden.paket', namen.filter((n) => SPAETER.includes(n)));
fs.writeFileSync(path.join(wurzel, 'quelle/_paket.js'),
  `// Erzeugt von werkzeuge/paket.mjs – nicht von Hand ändern. v: Prüfsumme (umgeht alte Zwischenspeicher), groesse: Bytes. HELDEN: lädt erst bei Bedarf.\nexport default { ...${erst}, bemalt: ${JSON.stringify(bemalt)} };\nexport const HELDEN = ${dann};\n`);
