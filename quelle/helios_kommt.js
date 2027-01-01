// HELIOS arrives (vorgaben/erste-20-minuten.md, section 10): two white and gold transporters drive up the avenue, a response
// team with tent, medics, drones and barriers. The screens
// of the street come back on, one robot clears heavy rubble, and the wounded man is carried on a stretcher by two. The squad is attacked by Hollow and fights beside Jonas (cover, changing
// places); then Voss is on the radio for the first time and a robot helps to carry a wounded man.
// A part of the story (offenspiel.js TEILE): ereignisse and takt. The three robots in S.relief go on to the fence
// (erste_sekunden.js: zaun, helfer, umschwung, angriff).
import * as THREE from 'three';
import { kiste, stoff, maltafel, weich, klemm } from './offenbild.js';
import { schraegerKasten } from './kollision.js';
import { ladeFahrzeuge, fahrzeugStoff, Wagenpark } from './fahrzeuge.js';
import { baueDrohne } from './drohne.js';
import { alsGegner } from './erstes_hollow.js';
import { HAEUSER } from './brooklynplan.js';
import { wand } from './stadt_propaganda.js';

export const SPRECHER = { voss: { name: 'Commander Voss', farbe: '#ffd27a' }, medic: { name: 'Paramedic', farbe: '#a8e0d0' } };

// where the two transporters stop [x, z] (they come from the south, noses north) and where the low and high cover stands
export const WAGEN = [[-3.7, 57], [3.9, 62]];
export const ZELT = [29, 41], PLATZ = [[27, 37.5], [31.8, 38.5], [25.5, 41]];
export const SPERREN = [[-3.4, 47, 2.6, 0.95], [3.6, 43.5, 2.6, 0.95], [0.6, 51.5, 1.6, 1.45]];   // [x, z, width, height]
// steps up onto the first transporter: the high place
export const STUFEN = [[-1.75, 55.6, 1.1], [-1.75, 57, 2.2]];
// places the squad fights from; it moves between them
export const DECKUNG = [[-3.4, 48.6], [3.6, 45.2], [0.6, 53], [-5.4, 52], [5.2, 50], [-1, 59], [-4.5, 42], [2.5, 39.5]];
// the big screens on the house fronts along the avenue: [house, metres along the front]
export const SCHIRME = [['buch', 7], ['bodega', 7]];
export const SCHIRMTEXTE = [['HELIOS', 'WE ARE HERE TO HELP'], ['STAY CALM', 'HELP IS ON THE WAY'], ['HELIOS ENERGY', 'FREE FOR EVERYONE']];
// fallen slabs on the avenue [x, z], where the robot stacks them [x, z, height], and their size [long, high, wide]
export const BROCKEN = [[-1.4, 42.8], [0.4, 44.6], [-1.2, 46.4]], HAUFEN = [[-4.2, 45.2, 0], [-4.1, 45.3, 0.55], [-4.3, 45.1, 1.1]], BLOCK = [1.9, 0.55, 1.1];
// the stretcher: where the man lies at first, how far ahead of Jonas its two ends are, how fast two can walk
export const BAHRE = { ort: [34, 33.5], nah: 0.65, fern: 2.65, tempo: 0.5, da: 2.6 };
// the two ends of the stretcher in front of somebody at k who holds it towards gier -> { nah, mitte, fern, traeger }
export function bahrePunkte(k, gier) {
  const vx = -Math.sin(gier), vz = -Math.cos(gier), p = (l) => [k.x + vx * l, k.z + vz * l];
  return { nah: p(BAHRE.nah), mitte: p((BAHRE.nah + BAHRE.fern) / 2), fern: p(BAHRE.fern), traeger: p(BAHRE.fern + 0.4) };
}

export const TRUPP = { takt: 1.3, schaden: 7, weit: 30, wechsel: [4, 7], abstand: 4 };
// the Hollow that go for the squad: three who were people a minute ago; the fast one is a crawler (the step's own)
export const ANGREIFER = [[-5, 39], [1.5, 37], [5.5, 38]];

// the next place for one of the squad: the nearest free one that no Hollow stands next to
export function neueDeckung(r, belegt, gegner, orte = DECKUNG) {
  const frei = orte.filter((p) => !belegt.some((b) => b && b[0] === p[0] && b[1] === p[1]) && !gegner.some((g) => Math.hypot(g.k.x - p[0], g.k.z - p[1]) < TRUPP.abstand));
  return frei.sort((a, b) => Math.hypot(a[0] - r.x, a[1] - r.z) - Math.hypot(b[0] - r.x, b[1] - r.z))[0] || null;
}

const schritt = (S) => S.d.lauf.art === 'kampagne' && S.d.lauf.kampagne?.s;
const ton = (S, ...a) => { const k = S.d.klang; if (k.ctx) k._ton(...a); };

function tafel(text, unter) {
  const m = maltafel(512, 128, (c, w, h) => { c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6a23c'; c.fillRect(0, h - 14, w, 14); c.fillStyle = '#1d3a66'; c.textAlign = 'center'; c.font = 'italic 900 62px sans-serif'; c.fillText(text, w / 2, 66); c.font = '700 26px sans-serif'; c.fillText(unter, w / 2, 100); });
  return new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: m }));
}
// something of the team's own in the picture; gone with the group 'relief'
function ding(S, o, x, z, gier = 0, hoch = 0) { S.bild.ort(o, x, z, gier, hoch); const d = S.bild._dazu(o, null, 'relief'); d.eigen = true; return d; }

let wagenStoff = null;
function wagen(S, still) {
  const halter = new THREE.Group(), liste = WAGEN.map(([x, z]) => ({ typ: 'aegis', x, z, farbe: new THREE.Color('#fbf6e8'), m: new THREE.Matrix4(), weg: 0, blaulicht: 0.01 }));
  const gold = stoff('#d6a23c', 0.35, 0.6);
  for (const w of liste) for (const s of [-1, 1]) {
    const t = tafel('HELIOS', 'RELIEF'); t.userData = { w, s, ab: 1.33, y: 2.15, dreh: s * Math.PI / 2 };
    const g = kiste(0.05, 0.22, 6.6, gold); g.userData = { w, s, ab: 1.31, y: 1.35, dreh: 0 }; halter.add(t, g);
  }
  const d = S.bild._dazu(halter, null, 'relief'); let park = null, t = still ? 9 : 0;
  if (typeof document !== 'undefined') ladeFahrzeuge().then((n) => { park = new Wagenpark(halter, n, { plaetze: 2, stoff: wagenStoff ||= fahrzeugStoff({ schmutz: 0.2 }) }); });
  d.lauf = (q, dt) => {
    t += dt; const rest = 20 * (1 - weich(klemm(t / 5)));
    for (const w of liste) { const y = S.bild.boden(w.x, w.z + rest); w.m.makeRotationY(Math.PI / 2).setPosition(w.x, y, w.z + rest); w.weg = -rest; w.blaulicht += dt * 2.3; }
    for (const o of halter.children) { const { w, s, ab, y, dreh } = o.userData; if (!w) continue; o.position.set(w.x + s * ab, S.bild.boden(w.x, w.z) + y, w.z + rest); o.rotation.y = dreh; }
    const c = S.d.kamera || S.d.spiel.kamera; if (park && c) park.zeichne(liste, c.position);
  };
  return d;
}
// the screens of the street: dark, then one after the other they flicker and stay on, changing what they promise
function schirme(S, still) {
  const rahmen = stoff('#2a2e3a', 0.5, 0.4);
  SCHIRME.forEach(([id, u], i) => {
    const haus = HAEUSER.find((h) => h.id === id), o = new THREE.Group(), kasten = kiste(5.24, 2.84, 0.16, rahmen); if (!haus) return;
    o.matrix.copy(wand(haus)); o.matrixAutoUpdate = false; kasten.position.set(u, 5.7, 0.45);
    const bilder = SCHIRMTEXTE.map(([a, b]) => tafel(a, b)), flaechen = bilder.map((m) => { m.scale.set(1.92, 4, 1); m.position.set(u, 5.7, 0.54); m.material.toneMapped = false; return m; });
    o.add(kasten, ...flaechen);
    const d = ding(S, o, 0, 0); o.position.set(0, 0, 0); d.eigen = true;
    let t = still ? 9 : -i * 0.7;
    d.lauf = (q, dt) => { t += dt; const an = t > 1.2 || (t > 0 && Math.sin(t * 40) > 0.2), nr = (Math.floor(Math.max(0, t) / 5) + i) % flaechen.length; flaechen.forEach((m, n) => { m.visible = n === nr; m.material.color.setScalar(an ? 1 : 0.03); }); };
    d.lauf(d, 0);
  });
}

const fest = (S, x, z, unten) => schraegerKasten(x, z, BLOCK[0], BLOCK[2], 0, S.bild.boden(x, z) + unten, S.bild.boden(x, z) + unten + BLOCK[1], { ding: true, deckung: false, prall: true, art: 'stein' });
// a broken piece of floor slab: the corners pushed out of true, steel sticking out of the ends
function bruchstueck(nr) {
  const o = new THREE.Group(), g = new THREE.BoxGeometry(...BLOCK, 4, 1, 2), p = g.attributes.position, eisen = stoff('#6a3a28', 0.7, 0.4);
  const wurf = (a, b, c) => { const v = Math.sin(a * 91.7 + b * 47.3 + c * 13.1 + nr * 5.9) * 43758.5; return v - Math.floor(v) - 0.5; };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + wurf(x, z, y) * 0.22, y + wurf(z, y, x) * 0.14, z + wurf(y, x, z) * 0.24); }
  const beton = stoff(nr % 2 ? '#a39c90' : '#8f8a82', 0.95); beton.flatShading = true; g.computeVertexNormals();
  const a = new THREE.Mesh(g, beton); a.position.y = BLOCK[1] / 2; a.castShadow = a.receiveShadow = true; o.add(a);
  for (const [x, y, z, k] of [[1.05, 0.34, 0.2, 0.25], [1.0, 0.2, -0.3, -0.4], [-1.05, 0.3, -0.1, 0.3]]) { const e = kiste(0.45, 0.035, 0.035, eisen); e.position.set(x, y, z); e.rotation.set(0, k, k); o.add(e); }
  return o;
}
// one robot takes the slabs off the avenue one by one and stacks them at the kerb; a lifted slab is not solid
function raeumer(S, still) {
  const y = (x, z) => S.bild.boden(x, z);
  const teile = BROCKEN.map(([x, z], i) => {
    const o = bruchstueck(i);
    const [hx, hz, h] = HAUFEN[i]; if (still) { ding(S, o, hx, hz, 0, h); return { o, box: fest(S, hx, hz, h) }; }
    ding(S, o, x, z, 0.5 - i * 0.6); return { o, box: fest(S, x, z, 0) };
  });
  const r = S.bild.roboter(still ? -4.6 : 1.5, still ? 44 : 40, 0); let n = still ? teile.length : 0, warte = 2, traegt = false;
  const lauf = r.lauf;
  r.lauf = (q, dt) => {
    lauf(q, dt); const T = teile[n]; if (!T) return;
    const p = r.o.position, [bx, bz] = BROCKEN[n], [hx, hz, h] = HAUFEN[n];
    if (traegt) { T.o.position.set(p.x + Math.cos(r.o.rotation.y) * 0.75, y(p.x, p.z) + 0.75, p.z - Math.sin(r.o.rotation.y) * 0.75); T.o.rotation.y = r.o.rotation.y + Math.PI / 2; }
    if (r.ziel || (warte -= dt) > 0) return;
    const bei = (x, z) => Math.hypot(p.x - x, p.z - z) < 1.6;
    if (!traegt) {
      if (!bei(bx, bz)) { r.ziel = [bx, bz - 1]; r.blick = [bx, bz]; return; }
      traegt = r.traegt = true; warte = 0.9; S.d.raum.raus(T.box); S.heliosKaesten = S.heliosKaesten?.filter((b) => b !== T.box);
      ton(S, 'sawtooth', 60, 40, 0.5, 0.12, { tp: 300 });
    } else {
      if (!bei(hx, hz)) { r.ziel = [hx - 1.2, hz - 0.4]; r.blick = [hx, hz]; return; }
      traegt = r.traegt = false; warte = 1.2; T.o.position.set(hx, y(hx, hz) + h, hz); T.o.rotation.y = n * 0.12;
      T.box = fest(S, hx, hz, h); S.d.raum.dazu(T.box); S.heliosKaesten?.push(T.box); n++;
      ton(S, 'sine', 90, 35, 0.35, 0.3);
    }
  };
  return teile.map((T) => T.box);
}

// solid things of the arrival: metal, so shots glance off and the heroes can take cover or climb
function kaesten(S) {
  const y = (x, z) => S.bild.boden(x, z), k = (x, z, w, d, h) => schraegerKasten(x, z, w, d, 0, y(x, z), y(x, z) + h, { ding: true, deckung: h >= 0.9, prall: true, stahl: true, art: 'stahl' });
  return [...WAGEN.map(([x, z]) => k(x, z, 2.6, 7, 3.3)), ...SPERREN.map(([x, z, w, h]) => k(x, z, w, 0.5, h)), ...STUFEN.map(([x, z, h]) => k(x, z, 1.4, 1.4, h))];
}

function aufbauen(S, still) {
  const B = S.bild, weiss = stoff('#eef1f4', 0.7), gold = stoff('#d6a23c', 0.4, 0.5);
  B.raeume('relief'); B.zelt(...ZELT); wagen(S, still); schirme(S, still);
  S.heliosSchutt = raeumer(S, still);
  for (const [x, z, w, h] of SPERREN) { const o = new THREE.Group(), a = kiste(w, h, 0.4, weiss), b = kiste(w + 0.02, 0.12, 0.42, gold); a.position.y = h / 2; b.position.y = h - 0.18; o.add(a, b); ding(S, o, x, z); }
  for (const [x, z, h] of STUFEN) { const o = new THREE.Group(), a = kiste(1.4, h, 1.4, weiss), b = kiste(1.42, 0.1, 1.42, gold); a.position.y = h / 2; b.position.y = h - 0.05; o.add(a, b); ding(S, o, x, z); }
  // the screen by the tent comes alive again
  const schirm = new THREE.Group(), fuss = kiste(0.12, 2.4, 0.12, stoff('#4a515c', 0.5)), bild = tafel('HELIOS', 'WE ARE HERE TO HELP'); fuss.position.y = 1.2; bild.position.y = 2.7; bild.material.side = THREE.DoubleSide; schirm.add(fuss, bild); const s = ding(S, schirm, 24.5, 39, 0.5); let an = still ? 9 : 0; s.lauf = (q, dt) => { an += dt; bild.material.color.setScalar(an > 2 || (an > 0.9 && Math.sin(an * 40) > 0.2) ? 1 : 0.03); }; s.lauf(s, 0);
  // medics kneel by the wounded, the one in charge stands
  for (const [x, z] of [[28.2, 40.4], [30.4, 40]]) { const m = B.mensch(x, z, 2, { gruppe: 'relief', gier: 2.6, farbe: '#eef1f4' }), w = B.mensch(x + 0.7, z - 0.6, 5, { gruppe: 'relief', gier: -0.6, farbe: '#7a6a5a' }); m.fig.userData.hocke?.(true); w.fig.userData.hocke?.(true); }
  B.steht(B.mensch(26.4, 40, 4, { gruppe: 'relief', gier: Math.PI, farbe: '#d6a23c' }), Math.PI);
  // two drones look the houses over
  [[-6, 45, 0], [16, 30, 3]].forEach(([x, z, p]) => { const o = baueDrohne(); if (!o) return; const licht = new THREE.Mesh(new THREE.ConeGeometry(1.3, 5, 16, 1, true).translate(0, -2.5, 0), new THREE.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); o.add(licht); const d = ding(S, o, x, z, 0, 7); d.eigen = false; const y = o.position.y; let t = p; d.lauf = (q, dt) => { t += dt * 0.4; o.position.set(x + Math.cos(t) * 5, y + Math.sin(t * 3) * 0.3, z + Math.sin(t) * 5); o.rotation.y = -t - Math.PI / 2; o.drehe(dt); }; d.ende = () => { licht.geometry.dispose(); licht.material.dispose(); }; });
  S.relief = PLATZ.map(([x, z], i) => { const r = B.roboter(still ? x : WAGEN[i % 2][0] + 2.4, still ? z : WAGEN[i % 2][1] - 2 + i, 0); r.ziel = still ? null : [x, z]; return r; });
}

function angriff(S, still) {
  if (still) return;
  const d = S.d, B = S.bild;
  S.relief?.forEach((r, i) => { r.ziel = [...DECKUNG[i]]; r.deckung = DECKUNG[i]; r.wechsel = TRUPP.wechsel[0] + i; r.feuer = i * 0.4; });
  ANGREIFER.forEach(([x, z], i) => {
    const huelle = B.mensch(x, z, 4 + i, { farbe: ['#4d5a66', '#8a5a3a', '#3a4a6a'][i] }), fig = huelle.fig; B.weg(huelle);
    d.gefecht.setze('erster', x, z, { y: B.boden(x, z), figur: () => alsGegner(fig) });
  });
}

// the wounded man on the stretcher (group 'mission': it goes when the step is left or started again)
function bahreBauen(S) {
  const holz = stoff('#c9ced6', 0.4, 0.6), tuch = stoff('#e8782c', 0.85), o = new THREE.Group(), flaeche = kiste(0.62, 0.05, 1.85, tuch);
  o.add(flaeche); for (const x of [-0.34, 0.34]) { const s = kiste(0.05, 0.05, 2.25, holz); s.position.x = x; o.add(s); }
  const mann = S.bild.mensch(0, 0, 3, { gruppe: 'mission', farbe: 0x7a4a3a }), f = mann.fig;
  S.bild.g.remove(f); o.add(f); f.position.set(0, 0.17, 0.85); f.rotation.set(-Math.PI / 2, 0, 0);
  const d = S.bild._dazu(o, null, 'mission'); d.eigen = true;
  return d;
}
const legen = (S, d, [x, z], gier, hoch) => { d.o.position.set(x, S.bild.boden(x, z) + hoch, z); d.o.rotation.y = gier; };

// carried by two: a robot takes one end, Jonas the other; he steers, but no faster than two can walk
const BAHRENSZENE = {
  an(S, s) {
    s.traegt = false; s.t = 0; s.gier = null; s.bahre = bahreBauen(S); legen(S, s.bahre, BAHRE.ort, 0.7, 0.12);
    S.d.lauf.kampagne.w.marke(BAHRE.ort);
    const r = S.relief?.[1]; if (r) { r.ziel = [BAHRE.ort[0] + 0.9, BAHRE.ort[1] + 1.1]; r.blick = [...BAHRE.ort]; r.g.az = 'marsch'; }
  },
  vor(S, s, druck) {
    const k = S.d.spieler.k; if (s.traegt || Math.hypot(k.x - BAHRE.ort[0], k.z - BAHRE.ort[1]) > 2.6) return false;
    S.karte.griff('Take the stretcher');
    if (druck) { s.traegt = true; s.gier = S.d.spieler.gier; S.karte.griff(null); S.d.klang.blech?.(0.25, false); S.d.spieler.beben = Math.max(S.d.spieler.beben, 0.25); S.d.lauf.kampagne.w.marke(s.d.ort); }
    return true;
  },
  schritt(S, s, dt) {
    if (!s.traegt) return false;
    const sp = S.d.spieler, k = sp.k, r = S.relief?.[1]; s.t += dt;
    s.gier += Math.atan2(Math.sin(sp.gier - s.gier), Math.cos(sp.gier - s.gier)) * Math.min(1, 5 * dt);   // it turns later than he does
    S.tempoF = BAHRE.tempo; if (sp.slide) sp.slideEnde();
    const P = bahrePunkte(k, s.gier), wippen = -Math.abs(Math.sin(s.t * 5)) * 0.025;
    legen(S, s.bahre, P.mitte, s.gier, 0.92 + wippen);
    if (r) {
      const p = r.o.position, weg = Math.hypot(P.traeger[0] - p.x, P.traeger[1] - p.z), q = weg > 0.7 ? Math.min(1, 6 * dt) : Math.min(1, 14 * dt);
      p.x += (P.traeger[0] - p.x) * q; p.z += (P.traeger[1] - p.z) * q; r.ziel = null; r.blick = [k.x, k.z]; r.traegt = true; r.tempo = weg > 0.02 ? 1.4 : 0;
    }
    if (Math.hypot(P.mitte[0] - s.d.ort[0], P.mitte[1] - s.d.ort[1]) > BAHRE.da) return false;
    this.ab(S); legen(S, s.bahre, s.d.ort, 1.2, 0.5); s.bahre.gruppe = 'nach'; ton(S, 'sine', 120, 50, 0.2, 0.25);
    return true;
  },
  // hands free again, the robot back to its place
  ab(S) { S.tempoF = 1; const r = S.relief?.[1]; if (r?.traegt) { r.traegt = false; r.tempo = 0; r.blick = null; r.ziel = [...PLATZ[1]]; } },
};
const bahre = (S) => { const s = schritt(S); return s && s.d.szene === 'bahre' ? s : null; };

// the squad fights: to cover, fire at the nearest Hollow, on to another place
function trupp(S, dt) {
  const d = S.d, G = d.gefecht.schlacht.gegner.filter((g) => g.leben > 0 && !g.friedlich);
  for (const r of S.relief || []) {
    const p = r.o.position, nah = G.reduce((a, g) => { const l = Math.hypot(g.k.x - p.x, g.k.z - p.z); return l < a[1] ? [g, l] : a; }, [null, TRUPP.weit]);
    if ((r.wechsel -= dt) <= 0 || (nah[1] < TRUPP.abstand && r.wechsel < 2)) {
      const neu = neueDeckung(p, S.relief.map((q) => q.deckung), G); r.wechsel = TRUPP.wechsel[0] + Math.random() * (TRUPP.wechsel[1] - TRUPP.wechsel[0]);
      if (neu) { r.deckung = neu; r.ziel = [...neu]; }
    }
    if (r.spur && (r.spur.t -= dt) <= 0) r.spur.visible = false;
    const g = nah[0]; r.blick = g ? [g.k.x, g.k.z] : null; r.g.az = g && !r.ziel ? 'zielen' : 'marsch'; if (g) r.g.fix = { x: g.k.x, y: g.k.y + g.a.h * 0.6, z: g.k.z };
    if (!g || r.ziel || (r.feuer -= dt) > 0) continue;
    r.feuer = TRUPP.takt;
    const von = [p.x, p.y + 1.45, p.z], nach = [g.k.x, g.k.y + g.a.h * 0.6, g.k.z];
    if (!d.raum.sicht(...von, ...nach)) {   // nothing to see from here: to a place that sees it, or closer
      const neu = neueDeckung(p, S.relief.map((q) => q.deckung), G, DECKUNG.filter(([x, z]) => d.raum.sicht(x, von[1], z, ...nach)));
      r.deckung = neu; r.ziel = neu ? [...neu] : [p.x + (g.k.x - p.x) * 0.6, p.z + (g.k.z - p.z) * 0.6]; r.wechsel = TRUPP.wechsel[0]; continue;
    }
    if (!r.spur) { r.spur = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: new THREE.Color(0.8, 2.2, 3) })); r.spur.frustumCulled = false; S.bild.g.add(r.spur); const alt = r.ende; r.ende = () => { alt?.(); S.bild.g.remove(r.spur); r.spur.geometry.dispose(); r.spur.material.dispose(); }; }
    const a = r.spur.geometry.attributes.position; a.array.set([...von, ...nach]); a.needsUpdate = true; r.spur.visible = true; r.spur.t = 0.09;
    ton(S, 'square', 900, 180, 0.09, 0.02); d.funken(...nach);
    d.gefecht.schlacht.treffe(g, TRUPP.schaden, false, false, 0);
  }
}

export const HELIOSTEIL = {
  ereignisse: {
    helios(S, e, still) {
      aufbauen(S, still);
      if (still) return;
      ton(S, 'sawtooth', 48, 62, 5, 0.09, { an: 1.5, tp: 400 }); ton(S, 'square', 31, 40, 5, 0.04, { an: 2, tp: 200 });
    },
    heliosangriff(S, e, still) { angriff(S, still); },
    // one of the squad comes over to help carry
    haende(S, e, still) { const r = S.relief?.[1]; if (!r) return; if (still) r.o.position.set(35, r.hoch, 34.2); else r.ziel = [35, 34.2]; r.blick = [34, 33.5]; r.g.az = 'marsch'; },
  },
  szeneAn(S, d, s) { if (d.szene === 'bahre') BAHRENSZENE.an(S, s); },
  szene(S, d, s, dt) { return d.szene === 'bahre' ? BAHRENSZENE.schritt(S, s, dt) : undefined; },
  vor(S, dt, druck) { const s = bahre(S); return !!s && BAHRENSZENE.vor(S, s, druck); },
  takt(S, dt) {
    // the solid things stand exactly as long as their pictures
    const da = S.bild.dinge.some((q) => q.gruppe === 'relief' && q.o.children.some((c) => c.userData.w));
    if (da && !S.heliosKaesten) { S.heliosKaesten = kaesten(S); for (const b of S.heliosKaesten) S.d.raum.dazu(b); }
    if (da && S.heliosSchutt) { for (const b of S.heliosSchutt) { S.d.raum.dazu(b); S.heliosKaesten.push(b); } S.heliosSchutt = null; }
    if (!da && S.heliosKaesten) { for (const b of S.heliosKaesten) S.d.raum.raus(b); S.heliosKaesten = null; }
    const s = schritt(S); if (!s) return;
    if (s.d.helios === 'kampf') trupp(S, dt);
    else if (s.d.helios === 'danach' && !s.heim) { s.heim = true; S.relief?.forEach((r, i) => { r.ziel = [...PLATZ[i]]; r.blick = null; r.g.az = 'marsch'; if (r.spur) r.spur.visible = false; }); }
    if (S.relief?.[1]?.traegt && !bahre(S)) BAHRENSZENE.ab(S);   // the mission was left or started again while carrying
  },
};
