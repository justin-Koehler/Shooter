// Lossless filter for figuren.fig inside modelle.paket: every column of numbers (x of all points, then y …) as differences to the
// one before, 16-bit numbers split into low and high bytes. gzip finds far more in that; size and layout of the file stay the same.
// packe = true: werkzeuge/paket.mjs, false: lesePaket (quelle/paket.js).
export function figurfilter(b, packe) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), l = v.getUint32(4, true), kopf = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + l)));
  const aus = b.slice(), basis = 8 + l, fertig = new Set();
  const spalten = (ort, n, k, breit) => {   // n rows of k numbers with 1 or 2 bytes each
    if (!n || fertig.has(ort)) return; fertig.add(ort); ort += basis;
    for (let c = 0; c < k; c++) for (let i = 0, alt = 0; i < n; i++) {
      const roh = ort + (i * k + c) * breit, lo = ort + (c * breit) * n + i, hi = lo + n;
      if (packe) { const w = breit === 2 ? b[roh] | b[roh + 1] << 8 : b[roh], d = w - alt; aus[lo] = d; if (breit === 2) aus[hi] = d >> 8; alt = w; }
      else { alt += breit === 2 ? b[lo] | b[hi] << 8 : b[lo]; aus[roh] = alt; if (breit === 2) aus[roh + 1] = alt >> 8; }
    }
  };
  const block = ([nv, ni, p, n, c, , i]) => { spalten(p, nv, 3, 2); spalten(n, nv, 3, 1); spalten(c, nv, 3, 1); spalten(i, ni, 1, 2); };
  const geh = (o) => { for (const k in o) { const w = o[k]; if ((k === 'n' || k === 'l') && Array.isArray(w) && w.length === 7) block(w); else if (w && typeof w === 'object') geh(w); } };
  geh(kopf); return aus;
}
