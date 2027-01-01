// A very small nervous system for the birds, wired after circuits of the fruit fly's brain map (FlyWire, Janelia/Google), not the
// map itself (Justin, 31 Dec). Rate neurons with fixed synapses: looming detectors (LPLC2) onto the giant fibre that takes off,
// object detectors onto the turning neurons (DNa), MDN walks backwards, P9 forwards. Pigeons and ravens differ only in the wiring.
const SINNE = ['loom', 'laerm', 'nachbar', 'objL', 'objR', 'vorn', 'hinten', 'zielL', 'zielR', 'futter', 'gross'];
const ZELLEN = ['gf', 'ausL', 'ausR', 'dnL', 'dnR', 'mdn', 'p9', 'komm', 'fress'];   // in this order a signal passes in one step
const GEMEINSAM = ['loom>gf:1', 'zielL>dnL:0.4', 'zielR>dnR:0.4', 'futter>fress:1', 'objL>fress:-2', 'objR>fress:-2'];
function hirn(syn, schwelle) {
  const ein = Object.fromEntries(ZELLEN.map((z) => [z, []]));
  for (const s of [...GEMEINSAM, ...syn]) { const [, von, nach, w] = /(\w+)>(\w+):(.+)/.exec(s); ein[nach].push([von, +w]); }
  return { ein, schwelle };
}
// shy: the giant fibre fires easily, whatever is near pushes them away
export const TAUBENHIRN = hirn(['laerm>gf:1', 'nachbar>gf:0.5', 'objL>dnL:1', 'objR>dnR:1', 'objL>ausL:1', 'objR>ausR:1', 'ausL>dnR:3', 'ausR>dnL:3', 'vorn>mdn:1', 'hinten>p9:1'],
  { gf: 0.8, ausL: 0.3, ausR: 0.3, mdn: 0.5, p9: 0.5 });
// bold: they hold their ground, keep facing you and come closer out of curiosity; only right at their feet do they back off
export const RABENHIRN = hirn(['laerm>gf:1.4', 'nachbar>gf:0.6', 'objL>dnL:1', 'objR>dnR:1', 'vorn>mdn:1', 'objL>komm:1', 'objR>komm:1', 'gross>komm:-3'],
  { gf: 1.4, mdn: 0.72, komm: 0.08 });
// pursuit drones: a shot going past makes them dart aside, a drone coming close makes them swerve, a blocked way turns them round
export const DROHNENHIRN = hirn(['laerm>gf:0.3', 'objL>dnL:1', 'objR>dnR:1', 'objL>ausL:1', 'objR>ausR:1', 'ausL>dnR:3', 'ausR>dnL:3', 'vorn>mdn:1'],
  { gf: 0.5, ausL: 0.3, ausR: 0.3, mdn: 0.5 });

export const neu = () => ({ ...Object.fromEntries([...SINNE, ...ZELLEN].map((z) => [z, 0])), hab: 1 });
// r: the bird's neuron rates; s: what it senses now. Returns true when the giant fibre fires.
export function denke(H, r, s, dt) {
  for (const z of SINNE) r[z] = s[z] || 0;
  r.hab = Math.min(1, r.hab + 0.03 * dt);
  for (const z of ZELLEN) {
    let sum = -(H.schwelle[z] || 0);
    for (const [von, w] of H.ein[z]) sum += w * r[von] * (z === 'gf' ? r.hab : 1);
    r[z] += (Math.max(0, sum) - r[z]) * Math.min(1, dt / (z === 'gf' ? 0.02 : 0.08));
  }
  if (r.gf <= 0.01) return false;
  r.gf = 0; r.hab = Math.max(0.6, r.hab - 0.2);   // habituation: after each escape the next one needs a little more
  return true;
}
