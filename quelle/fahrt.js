import { bahnlinie } from './brooklynplan.js';
import { RING, HALTE } from './stadt_bahn.js';

// the way of the train from Station 9 over depot and quay along the water to Riverside, a point every two metres or so
export function fahrt() { const a = bahnlinie(), i = a.findIndex((q) => q.z <= 96), h = HALTE.find((q) => q.name === 'RIVERSIDE').s; return a.slice(0, i + 1).reverse().concat(RING.filter((q) => q.s >= h && q.s < RING[RING.length - 1].s - 1).reverse()).map((q) => [q.x, q.z]); }
