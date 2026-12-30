// Holt die Modelle (modelle.paket, gebaut von werkzeuge/paket.mjs): gzip, darin 'PAK1', Länge des Verzeichnisses (u32),
// Verzeichnis als JSON { name: [ort, länge, bereiche?] } und die Dateien hintereinander.
// bereiche (nur .fig): je vier Zahlen ort, Bytes je Wert, Werte je Eintrag, Einträge. Diese Stücke liegen für gzip vorsortiert
// (ordne) und werden beim Lesen verlustfrei zurückgestellt (stelleZurueck).
import { gunzipSync } from 'three/addons/libs/fflate.module.js';

// each component on its own: difference to the entry before, zigzag, low bytes first, then high bytes
export function ordne(b, o, w, k, n) {
  const z = new Uint8Array(w * k * n), bit = w * 8, m = 2 ** bit - 1;
  for (let c = 0, p = 0; c < k; c++, p += n * w) for (let i = 0, a = 0; i < n; i++) {
    const j = o + (i * k + c) * w, v = w === 2 ? b[j] | b[j + 1] << 8 : b[j], d = (v - a) << (32 - bit) >> (32 - bit), q = ((d << 1) ^ (d >> 31)) & m; a = v;
    z[p + i] = q; if (w === 2) z[p + n + i] = q >> 8;
  }
  return z;
}
export function stelleZurueck(b, o, w, k, n) {
  const z = b.slice(o, o + w * k * n);
  for (let c = 0, p = 0; c < k; c++, p += n * w) for (let i = 0, a = 0; i < n; i++) {
    const q = w === 2 ? z[p + i] | z[p + n + i] << 8 : z[p + i], j = o + (i * k + c) * w; a += (q >> 1) ^ -(q & 1);
    b[j] = a; if (w === 2) b[j + 1] = a >> 8;
  }
}

export function lesePaket(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 8 || v.getUint32(0, false) !== 0x50414b31) throw new Error('modelle.paket is damaged');
  const l = v.getUint32(4, true), verzeichnis = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + l)));
  const out = {};
  for (const n in verzeichnis) { const [ort, laenge, B] = verzeichnis[n]; out[n] = bytes[B ? 'slice' : 'subarray'](8 + l + ort, 8 + l + ort + laenge); if (B) for (let i = 0; i < B.length; i += 4) stelleZurueck(out[n], B[i], B[i + 1], B[i + 2], B[i + 3]); }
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
