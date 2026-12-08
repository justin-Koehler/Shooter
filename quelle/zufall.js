// Zufall mit festem Startwert (ohne Abhängigkeiten, damit er auch in Tests läuft).
export function zufall(seed) {
  let s = seed >>> 0;
  const r = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.b = (a, b) => a + (b - a) * r();                    // Bereich
  r.i = (a, b) => Math.floor(a + (b - a + 1) * r());    // ganze Zahl a..b
  r.w = (arr) => arr[Math.floor(r() * arr.length)];     // Wahl
  r.p = (p) => r() < p;                                 // Wahrscheinlichkeit
  return r;
}
