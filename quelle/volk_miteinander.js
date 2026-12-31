// How the residents are with each other (Justin, 31 Dec, section 15 of the first twenty minutes): pairs and parents with a child
// who keep together, heads that turn to whatever catches the eye, stumbling on the run, and onlookers once it is quiet again.
// Pure rules like volk.js, no picture; tests/volk.test.mjs. Who walks with whom and all the numbers are our proposal.

export const MITEINANDER = {
  seite: 0.75, warten: 5, eilen: 2.5,                    // metres: beside each other; the one ahead waits; the other one hurries
  blickHeld: 8, blickNah: 3, blickMax: 1.25,             // metres up to which the hero, a passer-by is looked at; head turn (radians)
  stolpern: 0.14, hinfallen: 0.15,                       // per second on the run; share of the stumbles that end on the ground
  gaffer: 5, ruhe: 6, vorbei: 45,                        // onlookers at a time; seconds of quiet before; after this it is old news
};

const JOGGT = 9;   // = volk.js TEMPO: the jogger walks alone

// every sixth walker takes the next one along; in every third such pair the second is their child
export function bildeGruppen(L) {
  const g = L.v.filter((v) => v.unterwegs);
  for (let i = 0, n = 0; i + 1 < g.length; i += 6) {
    const a = g[i], b = g[i + 1]; if (a.nr % 10 === JOGGT) continue;
    a.partner = b; b.partner = a; b.mit = a; b.kind = n++ % 3 === 0; b.cool = a.cool = 0;
    if (b.ziel && b.ziel.wer === b) b.ziel.wer = null;
    b.ziel = null; b.route = []; b.tempo = a.tempo; b.weg = a.weg; b.x = a.x + 0.6; b.z = a.z; b.w = a.w; b.az = 'geht';
  }
}

const hin = (v, q) => Math.atan2(q.x - v.x, q.z - v.z);

// the one who comes along: beside the other one, waits and goes wherever they go
export function folge(L, v, dt) {
  const a = v.mit;
  if (a.weg) { v.weg = true; return; }                                   // into the shop, down the stairs, onto the train
  if (v.weg) { v.weg = false; v.x = a.x; v.z = a.z; v.y = a.y; v.az = 'geht'; }
  if (v.az === 'flieht' || v.az === 'duckt' || v.az === 'zurueck') v.az = 'geht';
  // beside them where there is room, otherwise behind them
  let x = a.x + Math.cos(a.w) * MITEINANDER.seite, z = a.z - Math.sin(a.w) * MITEINANDER.seite;
  if (a.y !== undefined || !L.frei(a.x, a.z, x, z)) { x = a.x - Math.sin(a.w) * MITEINANDER.seite; z = a.z - Math.cos(a.w) * MITEINANDER.seite; }
  const d = Math.hypot(x - v.x, z - v.z);
  v.y = a.y;
  if (d < 0.35) { v.steck = 0; v.az = a.az === 'geht' || a.az === 'wartet' ? (a.az === 'wartet' ? 'wartet' : 'geht') : 'reden'; L._dreh(v, v.az === 'reden' ? hin(v, a) : a.w, dt); return; }
  v.az = 'geht';
  const s = (v.hinkt > 0 ? 0.55 : v.tempo) * (d > MITEINANDER.eilen ? 2 : 1.15);
  if (v.steck > 1.2 || d > 12 || a.y !== undefined || L._geh(v, x, z, s, dt)) { v.steck = (v.steck || 0) + dt; L._direkt(v, { x, z }, Math.min(d, s * dt), dt); if (v.steck > 2.4) v.steck = 0; }
}

// the one ahead stops and looks back while the other one is left behind
export function wartetAuf(v) {
  const b = v.partner; return !!b && b.mit === v && !b.weg && v.y === undefined && !v.strasse && Math.hypot(b.x - v.x, b.z - v.z) > MITEINANDER.warten;
}

// where the head turns: a noise, the hero, who one is with, now and then somebody passing → v.kopf (radians from the body)
export function blicke(L, v, held, dt) {
  let q = null;
  if (v.hoert > 0) { v.hoert -= dt; q = v.laerm; }
  if (!q && held) { const d = Math.hypot(held.x - v.x, held.z - v.z); if (d < MITEINANDER.blickHeld && (d < MITEINANDER.blickNah + 1 || (v.p?.neugier || 0) > 0.4)) q = held; }
  if (!q && v.partner && !v.partner.weg && (L.uhr + v.nr) % 9 < 4) q = v.partner;
  if (!q && (L.uhr + v.nr * 1.7) % 7 < 2.2) q = L.v.find((o) => o !== v && !o.weg && !o.fort && Math.abs(o.x - v.x) < MITEINANDER.blickNah && Math.abs(o.z - v.z) < MITEINANDER.blickNah);
  let w = 0;
  if (q && !(v.angst > 0) && !(v.sturz > 0)) { const d = hin(v, q) - v.w, r = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(r) < 2.2) w = Math.max(-MITEINANDER.blickMax, Math.min(MITEINANDER.blickMax, r)); }
  v.kopf = (v.kopf || 0) + (w - (v.kopf || 0)) * Math.min(1, 6 * dt);
}

// on the run: now and then a foot catches; most catch themselves, a few go down and get up again
export function stolpere(L, v, dt) {
  if (v.stolper > 0) { v.stolper -= dt; return; }
  if (v.kind || L.r() >= MITEINANDER.stolpern * dt) return;
  if (L.r() < MITEINANDER.hinfallen) { v.sturz = v.liegen = 1.6 + L.r(); v.vorn = true; v.az = 'liegt'; } else v.stolper = 0.7;
}

// once it is quiet, the curious go and have a look at where it happened → true if v goes
export function gaffe(L, v) {
  const f = L.vorfall; if (!f || v.kind || v.mit || v.y !== undefined || !(v.p?.neugier >= 0.5)) return false;
  const alt = L.uhr - f.uhr; if (alt < MITEINANDER.ruhe || alt > MITEINANDER.vorbei || v.gafft === f) return false;
  if (L.v.filter((q) => q.gafft === f).length >= MITEINANDER.gaffer) return false;
  const a = v.nr * 2.4, r = 3.5 + (v.nr % 3), x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r;
  if (!L.frei(f.x, f.z, x, z) || L.W.strasse(x, z)) return false;
  v.gafft = f; L._los(v, { x, z, w: Math.atan2(f.x - x, f.z - z), tut: 'schauen', ort: 'vorfall', dauer: [6, 14] });
  return true;
}
