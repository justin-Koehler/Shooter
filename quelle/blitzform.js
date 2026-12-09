// The shape of a lightning bolt: a jagged main channel (midpoint displacement, like the real step leader)
// with thinner side branches that fork off and die out. Pure numbers, no picture: blitzbild.js draws it.
//
// blitzPfad(a, b, opt) → [{ pkte: [{x,y,z}...], breit, hell }]  – the first entry is the main channel.
//   opt.zack  how far the channel wanders (share of the length), default 0.16
//   opt.tiefe subdivision steps (2^tiefe pieces), default 6
//   opt.aeste chance of a branch at each new kink, default 0.35
//   opt.breit width of the main channel in metres, default 0.09
//   opt.r     random source (tests pass a fixed one)

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const laenge = (v) => Math.hypot(v.x, v.y, v.z);

// two unit vectors at right angles to d
function quer(d) {
  const l = laenge(d) || 1, x = d.x / l, y = d.y / l, z = d.z / l;
  let u = Math.abs(y) < 0.9 ? { x: -z, y: 0, z: x } : { x: 0, y: z, z: -y };
  const ul = laenge(u) || 1; u = { x: u.x / ul, y: u.y / ul, z: u.z / ul };
  const v = { x: y * u.z - z * u.y, y: z * u.x - x * u.z, z: x * u.y - y * u.x };
  return [u, v];
}

function kanal(a, b, zack, tiefe, r) {
  let pk = [a, b];
  let weit = laenge(sub(b, a)) * zack;
  const [u, v] = quer(sub(b, a));
  for (let s = 0; s < tiefe; s++) {
    const neu = [pk[0]];
    for (let i = 1; i < pk.length; i++) {
      const p = pk[i - 1], q = pk[i];
      const ru = (r() - 0.5) * 2 * weit, rv = (r() - 0.5) * 2 * weit;
      neu.push({ x: (p.x + q.x) / 2 + u.x * ru + v.x * rv, y: (p.y + q.y) / 2 + u.y * ru + v.y * rv, z: (p.z + q.z) / 2 + u.z * ru + v.z * rv }, q);
    }
    pk = neu; weit *= 0.55;
  }
  return pk;
}

export function blitzPfad(a, b, opt = {}) {
  const r = opt.r || Math.random, zack = opt.zack ?? 0.16, tiefe = opt.tiefe ?? 6, aeste = opt.aeste ?? 0.35, breit = opt.breit ?? 0.09;
  const haupt = kanal(a, b, zack, tiefe, r);
  const aus = [{ pkte: haupt, breit, hell: 1 }];
  const L = laenge(sub(b, a));
  // side branches: off the main channel, roughly onward, shorter and thinner; now and then a branch of a branch
  const ast = (pk, i, staerke, tief) => {
    const p = pk[i], q = pk[Math.min(pk.length - 1, i + 2)], d = sub(q, p), dl = laenge(d) || 1;
    const [u, v] = quer(d), w = 0.6 + r() * 0.9, s = r() < 0.5 ? -1 : 1;
    const l = L * (0.12 + r() * 0.25) * staerke;
    const ende = { x: p.x + (d.x / dl + (u.x * s + v.x * (r() - 0.5)) * w) * l, y: p.y + (d.y / dl + (u.y * s + v.y * (r() - 0.5)) * w) * l, z: p.z + (d.z / dl + (u.z * s + v.z * (r() - 0.5)) * w) * l };
    const pkte = kanal(p, ende, zack * 1.3, Math.max(2, tiefe - 2), r);
    aus.push({ pkte, breit: breit * 0.45 * staerke, hell: 0.55 * staerke });
    if (tief > 0 && r() < 0.4) ast(pkte, Math.floor(pkte.length * (0.3 + r() * 0.4)), staerke * 0.6, tief - 1);
  };
  for (let i = 2; i < haupt.length - 3; i += 2) if (r() < aeste * (1 - i / haupt.length * 0.6)) ast(haupt, i, 1, 1);
  return aus;
}
