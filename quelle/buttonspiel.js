// Button im Spiel: verbindet die Regeln (button.js) mit Eingabe, Gefecht, Ton und Bild. Schnittstelle: heldenspiel.js
import * as THREE from 'three';
import { Button, BUTTON, plumps } from './button.js';
import { Buttonbild } from './buttonbild.js';
import { GRENZE } from './plan.js';

const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _n = new THREE.Vector3();
const GOLD = [1.0, 0.68, 0.22], WATTE = [1.0, 0.95, 0.86];
// Sperrmüll in Brooklyn: Sofas, aus denen er sich ganz auffüllen kann. Das erste steht an der Feuerwache 9 und ist ihm viel zu klein.
export const SOFAS = [[40.5, 43.5, 3.14], [-10.5, 62.5, 1.57], [10, 45, -1.57], [17, 14, -1.57], [-14, 47.5, 3.14]].map(([x, z, a], i) => ({ x, y: 0.14, z, a, wache: !i }));
const SPRUCH = {
  schuetzt: ['Behind me. All of you.', 'I have got you.', 'Stay close to the fur.'], halb: ['That was just an ear. I have another one.', 'I can still hug with one arm.'], leer: ['Still here. Still here.', 'You can have my cotton. Not my friends.'],
  naeht: ['Needle. Thread. Mia showed me how.', 'In, out, and a knot.'], sofa: ['Sorry, sofa.', 'Fresh cotton!'], wache: ['This one is just my size.'], knuddel: ['Hug.', 'You need a hug. A big one.'], kugel: ['Wheee!', 'Out of the way, please!'], wieder: ['Mia? … I am still looking.', 'Dropped me. Picked me up again.'], nass: ['I am NOT machine washable!'], trocken: ['And I am not going in the dryer.'],
};

export function baueButton(c) {
  const { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, scene, handy } = c, sofas = c.brooklyn ? SOFAS : [];
  const b = new Button(), bild = new Buttonbild({ schuss, scene, stufe: () => (c.stufe ? c.stufe() : 'mittel'), sofas }), k = spieler.k, S = () => gefecht.schlacht;
  const kaesten = sofas.map((q) => { const w = Math.abs(Math.cos(q.a)) * 0.98 + Math.abs(Math.sin(q.a)) * 0.48, d = Math.abs(Math.sin(q.a)) * 0.98 + Math.abs(Math.cos(q.a)) * 0.48, y = q.y || 0, x = { x0: q.x - w, x1: q.x + w, z0: q.z - d, z1: q.z + d, y0: y, y1: y + 0.8, sofa: true, aus: true }; raum.dazu(x); return x; });
  let hoch = 0, boden = true, rollVon = null, spruchUhr = 0, weg = 0, hatDarf = true, rumpel = 0, form = '', yAlt = null;
  const beben = (v, max = 1.4) => { spieler.beben = Math.min(max, spieler.beben + v); };
  const leicht = (g) => !g.boss && !g.a.schwer && g.art !== 'koloss' && g.art !== 'turm';
  const sag = (n, sicher = 0.5, sofort = false) => { if ((!sofort && spruchUhr > 0) || Math.random() > sicher) return; spruchUhr = 14; const L = SPRUCH[n]; anzeige.funk({ name: 'BUTTON', farbe: '#f2a53c' }, L[Math.floor(Math.random() * L.length)]); };
  const stoff = (laut = 0.3, tief = 300) => { if (klang.ctx) { klang._stoss(0.16, tief, laut, 'lowpass', 0.6); klang._stoss(0.09, 1900, laut * 0.25, 'bandpass', 0.8); } };
  const quietsch = (hoehe = 1, laut = 0.09) => { if (klang.ctx) { klang._ton('triangle', 620 * hoehe, 940 * hoehe, 0.09, laut); klang._ton('triangle', 940 * hoehe, 560 * hoehe, 0.14, laut, { bei: 0.09 }); } };
  const flocken = (n, wucht = 2, hoehe = 1.3) => bild.watte(k.x - Math.sin(spieler.gier) * 0.6, k.y + hoehe, k.z - Math.cos(spieler.gier) * 0.6, n, wucht);
  const schirm = (w) => { const vor = b.voll, r = b.schirm(w * 1); if (b.voll < vor) stoff(0.14, 420); return r; };

  function getroffen(t, stark, w) {
    const g = t.filter((x) => x.g), tot = g.some((x) => x.tot);
    if (g.length) { b.lade(w * g.length); klang.marker(tot); stoff(stark ? 0.6 : 0.42, stark ? 180 : 260); anzeige.treffer(false, tot); c.halt(stark ? 0.05 : 0.028); beben(stark ? 0.4 : 0.18); if (stark && c.schlagbild) c.schlagbild(); for (const x of g) bild.watte(x.punkt.x, x.punkt.y, x.punkt.z, 2, 1.6, 0.11); }
    else if (t.length) { stoff(0.35, 240); beben(0.1); }
    return g;
  }
  const welle = (radius, schaden, stoss, farbe, wucht = 2, vorn = 0) => { const x = k.x - Math.sin(spieler.gier) * vorn, z = k.z - Math.cos(spieler.gier) * vorn; heldenbild.ring(x, z, radius, farbe, 0.5, 0.1, k.y); gefecht.bild.rauch.staub(x, z, radius * 0.7, Math.max(3, radius * 0.6)); const t = gefecht.wucht(x, k.y + 0.8, z, radius, schaden, stoss, wucht); if (t.length) { const tot = t.some((g) => g.leben <= 0); b.lade(schaden * 0.7 * t.length); klang.marker(tot); anzeige.treffer(false, tot); } return t; };

  // Kugel: alles auf dem Weg wird zur Seite gekegelt, auch bei niedriger Bildrate
  function kegeln() {
    const R = b.rolle, K = BUTTON.kugel, v = Math.hypot(R.vx, R.vz); if (v < 3) return; const x = R.vx / v, z = R.vz / v, von = rollVon || k, lang = Math.min(5, (k.x - von.x) * x + (k.z - von.z) * z) + 1; rollVon = { x: k.x, z: k.z }; const aus = [], w = K.schaden * (0.6 + 0.4 * v / K.tempo);
    for (const g of S().gegner) {
      if (g.leben <= 0 || g.friedlich || R.getroffen.has(g) || Math.abs(g.k.y - k.y) > 2.2) continue; const dx = g.k.x - k.x, dz = g.k.z - k.z, l = dx * x + dz * z, q = -dx * z + dz * x; if (l > 1.1 + g.a.r || l < -lang - g.a.r || Math.abs(q) > g.a.r + 1) continue;
      R.getroffen.add(g); const s = Math.sign(q) || 1, fx = x - z * s * 0.6, fz = z + x * s * 0.6; S().treffe(g, w, false, false, 3, { x: fx * K.stoss, z: fz * K.stoss, y: 5 }); if (g.stoss && leicht(g) && g.leben > 0) { g.geworfen = 0.6; g.mit = null; } aus.push({ g, tot: g.leben <= 0, punkt: new THREE.Vector3(g.k.x, g.k.y + g.a.h * 0.6, g.k.z) });
    }
    for (const d of gefecht.dinge.liste) if (d.kasten && !d.weg && d.leben > 0 && !R.getroffen.has(d) && Math.hypot(d.x - k.x - x, d.z - k.z - z) < 2.2) { R.getroffen.add(d); gefecht.dinge.treffe(d.id, w); aus.push({ ding: d }); }
    if (gefecht.physik) gefecht.physik.stoss(k.x + x, k.y + 0.7, k.z + z, 1.8, 10, w * 0.4); if (aus.length) { getroffen(aus, true, w); quietsch(0.9 + Math.random() * 0.3, 0.06); }
  }
  // Beschützer: Schüsse in Reichweite landen im Bauch statt bei den anderen; Raketen verpuffen ohne Explosion
  function fange() {
    if (!b.schutz && !b.aktiv) return; const Q = S().geschosse, R = b.aktiv ? BUTTON.ulti.radius : BUTTON.schutz.radius, y = k.y + (b.aktiv ? 2.4 : 1.2), sx = -Math.sin(spieler.gier), sz = -Math.cos(spieler.gier);
    for (let i = Q.length - 1; i >= 0; i--) { const s = Q[i], dx = s.x - k.x, dz = s.z - k.z; if (s.freund || dx * dx + dz * dz + (s.y - y) ** 2 > R * R || (!b.aktiv && dx * sx + dz * sz < -0.35 * Math.hypot(dx, dz))) continue; if (!b.fange(s.schaden * held.mass)) return; bild.watte(s.x, s.y, s.z, s.art === 'rakete' ? 9 : 2, s.art === 'rakete' ? 3 : 1.4, s.art === 'rakete' ? 0.24 : 0.12); if (s.art === 'rakete') { stoff(0.8, 130); beben(0.35); } Q.splice(i, 1); }
  }
  // Gepackt: der Gegner hängt vor der Brust
  function halte(g) { const w = spieler.gier, r = 1.15 + g.a.r; const p = { ...g.k }; p.x = k.x; p.z = k.z; p.y = Math.max(k.y, g.k.y); raum.bewege(p, -Math.sin(w) * r, -Math.cos(w) * r, 1e-4, gefecht.extra, GRENZE); g.k.x = p.x; g.k.z = p.z; g.k.y = k.y + 0.45; g.k.vy = 0; g.gier = w + Math.PI; g.gesteuert = true; if (g.zustand === 'landet') g.zustand = 'jagt'; }
  const greifbar = () => { kamera.getWorldPosition(_o); kamera.getWorldDirection(_d); const z = gefecht.anvisiert(_o, _d, BUTTON.knuddler.weite + 0.8, 0.5); if (!z || z.g.friedlich) return null; if (!leicht(z.g)) { anzeige.hinweis('Too big to hug', 1); return null; } return z.g; };
  const sofaNah = () => { let n = null; for (const q of sofas) if (Math.hypot(q.x - k.x, q.z - k.z) < 2.6 && Math.abs((q.y || 0) - k.y) < 1.5) n = q; return n; };

  // Körpergröße: prall, schmal (leer), Kugel, fünf Meter; nur wachsen, wo Platz ist
  function koerper(sofort) {
    const N = BUTTON.koerper, wahl = b.aktiv ? [['riese', 4.7, 0.95, 4.35], ['gross', 3.3, 0.75, 2.95], ['prall', N.h, N.r, N.auge]] : b.rolle ? [['kugel', 1.75, 0.5, 1.45]] : b.duenn ? [['duenn', BUTTON.duenn.h, BUTTON.duenn.r, BUTTON.duenn.auge]] : [['prall', N.h, N.r, N.auge], ['duenn', BUTTON.duenn.h, BUTTON.duenn.r, BUTTON.duenn.auge]];
    for (const [n, h, r, auge] of wahl) { if (n === form) return; if (sofort || h <= k.h && r <= k.r || raum.kopffrei({ ...k, r }, h, gefecht.extra)) { const a = spieler.augeY - k.y; form = n; spieler.koerper({ h, r, auge }); if (!sofort) spieler.augeY = k.y + a; return; } }
  }
  const TU = {
    // nach oben gezielt erwischt die Tatze auch Drohnen: ohne das hingen Räume fest, in denen nur noch Flieger leben
    ausholen: (e) => { bild.ausholen(e.nr); klang.schwung(b.aktiv); },
    hieb: (e) => { const T = BUTTON.tatze; getroffen(gefecht.nahkampf(spieler.gier, T.weite, e.schaden, T.stoss, spieler.nick > 0.3, 2), false, e.schaden); },
    stampf: () => { const U = BUTTON.ulti; klang.erdstoss(false); stoff(0.9, 110); beben(0.6); c.halt(0.04); welle(U.stampfRadius, U.stampfSchaden * U.schaden, 12, GOLD, 4, 2.6); },
    schuetzt: () => { stoff(0.3, 350); sag('schuetzt', 0.4); }, gefangen: () => { bild.gefangen(); stoff(0.3, 330); },
    watte: (e) => { if (e.w > 3) flocken(Math.min(7, 1 + Math.round(e.w / 14)), 2.4); },
    platzt: (e) => { if (klang.ctx) { klang._stoss(0.28, 2300, 0.3, 'bandpass', 1.4); klang._stoss(0.2, 900, 0.22, 'bandpass', 1); } flocken(12, 3.4); if (e.stufe === 2) sag('halb', 0.8); if (e.stufe === 4) { sag('leer', 1, true); anzeige.hinweis(handy ? 'Out of stuffing – sew yourself up' : 'Out of stuffing – E: sew yourself up', 2); } },
    kugel: () => { rollVon = null; quietsch(1.1); stoff(0.5, 220); beben(0.15); spieler.fovKick = 4; sag('kugel', 0.25); }, kugelEnde: () => { rollVon = null; stoff(0.4, 240); const v = 5; spieler.vx = -Math.sin(spieler.gier) * v; spieler.vz = -Math.cos(spieler.gier) * v; },
    abprall: (e) => { quietsch(0.8, 0.08); stoff(0.6, 170); beben(0.35); flocken(4, 2); gefecht.wucht(k.x - e.nx * 0.8, k.y + 0.8, k.z - e.nz * 0.8, 2.2, 25, 7, 1); },
    naeht: (e) => { sag(e.polster ? (e.polster.wache ? 'wache' : 'sofa') : 'naeht', 0.6); if (e.polster) { bild.watte(e.polster.x, (e.polster.y || 0) + 0.8, e.polster.z, 16, 3, 0.18); if (klang.ctx) klang._stoss(0.35, 1700, 0.35, 'bandpass', 1.2); } },
    heilt: (e) => held.heile(e.w / held.mass), fertig: () => { if (klang.ctx) klang._folge([[523, 0, 0.1], [659, 90, 0.1], [784, 180, 0.2]], 'triangle', 0.12); stoff(0.3, 300); },
    gepackt: (e) => { quietsch(0.7); stoff(0.5, 260); if (e.g.a.flug) e.g.warFlug = true; S().betaeube(e.g, 1.2); halte(e.g); sag('knuddel', 0.7); },
    drueckt: (e) => { const w = BUTTON.knuddler.drueckt; stoff(0.6, 160); quietsch(0.6, 0.07); S().treffe(e.g, w, false, false, 1, null); b.lade(w); anzeige.treffer(false, e.g.leben <= 0); klang.marker(e.g.leben <= 0); schuss.funkenWurf(_p.set(e.g.k.x, e.g.k.y + e.g.a.h * 0.6, e.g.k.z), _n.set(0, 1, 0), 18, WATTE, 6); if (e.g.leben <= 0) e.g.gesteuert = false; },
    wirft: (e) => { const g = e.g, N = BUTTON.knuddler; bild.wirft(); g.gesteuert = false; klang.schwung(true); beben(0.3); S().treffe(g, N.schaden, false, false, 3, { x: -Math.sin(spieler.gier) * N.wurf, z: -Math.cos(spieler.gier) * N.wurf, y: 6 }); b.lade(N.schaden); if (g.leben > 0) { g.stoss = { x: -Math.sin(spieler.gier) * N.wurf, z: -Math.cos(spieler.gier) * N.wurf, t: 0.7 }; g.k.vy = 5 + 5 * Math.max(0, spieler.nick); g.k.boden = false; g.geworfen = 0.9; g.mit = null; } },
    losgelassen: (e) => { e.g.gesteuert = false; },
    nass: () => { sag('nass', 1, true); anzeige.hinweis('Soaked: tougher, but heavy', 1.8); },
    bereit: () => { klang.superBereit(); anzeige.hinweis(handy ? 'NOBODY HURTS YOU ready' : 'Q: NOBODY HURTS YOU', 2.4); },
    ulti: () => { klang.superkraft(); klang.erdstoss(true); beben(0.9); spieler.fovKick = 8; c.halt(0.06); if (c.schlagbild) c.schlagbild(); spruchUhr = 14; anzeige.funk({ name: 'BUTTON', farbe: '#f2a53c' }, 'NOBODY HURTS YOU!'); flocken(24, 5, 2); welle(BUTTON.ulti.radius, 40, 14, GOLD, 4); },
    ultiEnde: () => { klang.superEnde(); stoff(0.7, 160); flocken(26, 4, 2.6); },
    leer: (e) => { klang.leer(); if (e.was === 'schutz') anzeige.hinweis('No stuffing left', 1.2); },
  };
  const melde = () => { for (const e of b.ereignisse()) if (TU[e.typ]) TU[e.typ](e); };
  const auf = (an) => { for (const q of kaesten) q.aus = !an; };
  return {
    b, sofas, nahkampf: false,
    neu(ganz) { if (c.modelle.button) c.modelle.button().catch(() => {}); b.neu(ganz); held.schirm = schirm; bild.zeige(true); auf(true); form = ''; koerper(true); hoch = k.y; yAlt = null; if (!ganz) sag('wieder', 0.8, true); },
    aufraeumen(grund) { klang._dauer('buttonRoll', 120, 1.4, 0, false, 'lowpass', 0.1); if (grund === 'pause') return; if (b.griff) b.griff.g.gesteuert = false; b.abbruch(); spieler.fovPlus = 0; if (grund === 'wechsel' || grund === 'menue') { held.schirm = null; bild.zeige(false); auf(false); form = ''; } if (grund === 'wechsel') Object.assign(spieler, { laufTempo: 5, rennTempo: 8.6 }); },
    bewege(dt, vor, seit, extra) {
      const R = b.rolle; if (!R) { yAlt = null; return false; } const fall = yAlt === null ? 0 : kap(yAlt - k.y); yAlt = k.y;
      const g = extra && extra.filter((x) => !x.robot); b.rollen(dt, { vor, seit, gier: spieler.gier }, fall, (dx, dz) => { const x = k.x, z = k.z; raum.bewege(k, dx, dz, dt, g, GRENZE); return [k.x - x, k.z - z]; });
      if (eingabe.war('sprung') && k.boden) { k.vy = BUTTON.sprung; k.boden = false; quietsch(1.2, 0.05); } spieler.vx = R.vx; spieler.vz = R.vz; spieler.rennt = false; return true;
    },
    schritt(dt, darf) {
      spruchUhr -= dt; const umschalt = eingabe.war('umschalt') || eingabe.war('ausweichen'), kraft = eingabe.war('kraft'), ulti = eingabe.war('super'), nah = eingabe.war('nahkampf'); eingabe.war('rechts'); if (eingabe.war('schau')) bild.zeigBand = 0;
      if (!darf) { if (hatDarf && b.griff) { b.griff.g.gesteuert = false; b.griff = null; } hatDarf = false; b.schritt(dt, {}); }
      else { hatDarf = true; b.schritt(dt, { hieb: eingabe.feuer, schutz: eingabe.zweit, kugel: umschalt, flicken: kraft, knuddeln: nah, greifbar: nah && b.haende && b.griffUhr <= 0 ? greifbar() : null, ulti, vor: eingabe.vor, seit: eingabe.seit, gier: spieler.gier, polster: kraft ? sofaNah() : null }); }
      melde(); if (b.griff) halte(b.griff.g); if (b.rolle) kegeln(); fange(); melde(); koerper(false);
      if (gefecht.bruch) for (const w of gefecht.bruch.wasser) if (w.r > 0.6 && Math.hypot(w.x - k.x, w.z - k.z) < w.r) { b.nassMachen(); melde(); break; }
      // weiche Landung: der Bauch federt, wer daneben steht, fliegt
      if (!k.boden) hoch = boden ? k.y : Math.max(hoch, k.y); else if (!boden) { const f = plumps(hoch - k.y); if (f) { const L = BUTTON.landung; stoff(0.9, 130); quietsch(0.55, 0.08); bild.stauch = 1; beben(0.35 * f); flocken(6, 2.5, 0.4); welle(L.radius * Math.sqrt(f), L.schaden * f, L.stoss, WATTE); melde(); } } boden = k.boden;
      const v = Math.hypot(spieler.vx, spieler.vz), F = b.tempo; Object.assign(spieler, { laufTempo: BUTTON.renn * F, rennTempo: BUTTON.renn * F, sprungKraft: b.aktiv ? 8 : BUTTON.sprung });
      if (k.boden && v > 1 && !b.rolle) { weg += v * dt; if (weg > (b.aktiv ? 3.4 : 1.7)) { weg = 0; stoff(b.aktiv ? 0.7 : 0.16, b.aktiv ? 90 : 210); if (b.aktiv) { beben(0.14, 0.5); gefecht.bild.rauch.staub(k.x, k.z, 1.6, 1); } } }
      const rv = b.rolle ? Math.hypot(b.rolle.vx, b.rolle.vz) : 0; klang._dauer('buttonRoll', 120, 1.4, 0.35 * Math.min(1, rv / 13), rv > 2 && k.boden, 'lowpass', 0.1); if (b.rolle && k.boden && (rumpel -= dt) <= 0) { rumpel = 0.12; beben(0.05, 0.4); if (rv > 14) flocken(1, 1, 0.5); }
      spieler.fovPlus = b.rolle ? 6 + Math.max(0, rv - 13) * 1.5 : 0;
    },
    ereignis(e) { if (e.typ === 'tot' && b.griff && b.griff.g === e.g) b.griff = null; },
    bild(dt) { anzeige.neben([{ an: b.griffUhr <= 0 }]); bild.schritt(dt, b, { kamera, spieler, raum, extra: gefecht.extra, ruhig: !S().gegner.some((g) => g.leben > 0 && Math.hypot(g.k.x - k.x, g.k.z - k.z) < 30) }); },
    anzeige() {
      const B = BUTTON, voll = Math.round(b.aktiv ? 100 : b.voll * 100), a = (uhr, ganz) => 1 - uhr / ganz;
      return {
        munition: { zahl: voll, einheit: ' % STUFFING', hitze: b.voll, marke: 0.25, knapp: b.voll < 0.25, stufe: b.aktiv ? 'weiss' : 'kalt' },
        chips: [{ a: b.voll > B.schutz.mindest ? 1 : 0, an: b.schutz }, { a: a(b.rollUhr, B.kugel.abklingen), s: b.rollUhr, an: !!b.rolle }, { a: a(b.flickUhr, B.flicken.abklingen), s: b.flickUhr, an: !!b.flick }],
        ulti: { voll: b.ladung, bereit: b.bereit, aktiv: b.aktiv ? b.ultiRest / B.ulti.dauer : 0 }, spalt: 14, laedt: 0,
      };
    },
  };
}
const kap = (x) => Math.max(0, Math.min(0.4, x));
