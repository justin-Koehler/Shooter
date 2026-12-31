// Holt die Modelle (modelle.paket, gebaut von werkzeuge/paket.mjs): gzip, darin 'PAK1', Länge des Verzeichnisses (u32),
// Verzeichnis als JSON { name: [ort, länge, bereiche?] } und die Dateien hintereinander.
// bereiche (nur .fig): je vier Zahlen ort, Bytes je Wert, Werte je Eintrag, Einträge (quelle/figurfilter.js).
import { gunzipSync } from 'three/addons/libs/fflate.module.js';
import { figurfilter } from './figurfilter.js';

export function lesePaket(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 8 || v.getUint32(0, false) !== 0x50414b31) throw new Error('modelle.paket is damaged');
  const l = v.getUint32(4, true), verzeichnis = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + l)));
  const out = {};
  for (const n in verzeichnis) { const [ort, laenge] = verzeichnis[n]; out[n] = bytes.subarray(8 + l + ort, 8 + l + ort + laenge); }
  if (out.figuren) out.figuren = figurfilter(out.figuren, false);
  return out;
}

async function entpacke(gz) {
  if (typeof DecompressionStream === 'undefined') return gunzipSync(gz);   // Safari vor 16.4
  return new Uint8Array(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}

// info: quelle/_paket.js; fortschritt(anteil 0..1) während des Ladens
export async function ladePaket(info, basis, fortschritt = () => {}) {
  const a = await fetch(new URL(info.datei + '?v=' + info.v, basis).href);
  if (!a.ok) throw new Error(`The model file ${info.datei} is missing (${a.status}).`);
  const teile = [], leser = a.body.getReader();
  let da = 0;
  for (let s; !(s = await leser.read()).done;) { teile.push(s.value); da += s.value.length; fortschritt(Math.min(1, da / info.groesse)); }
  const gz = new Uint8Array(da);
  let k = 0;
  for (const t of teile) { gz.set(t, k); k += t.length; }
  // ein Server, der die Datei selbst als gzip ausweist, liefert sie schon entpackt
  return lesePaket(gz[0] === 0x1f && gz[1] === 0x8b ? await entpacke(gz) : gz);
}
