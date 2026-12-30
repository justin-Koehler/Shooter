// the same row of chance numbers every time (no graphics, unlike brooklynform.js)
export function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
