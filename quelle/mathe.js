// Kleine Rechenhelfer, die vorher in vielen Dateien gleich standen. weich klemmt selbst auf 0..1.
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
