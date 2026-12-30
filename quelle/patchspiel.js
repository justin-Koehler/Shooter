// Patch im Spiel: verbindet die Regeln (patch.js, patchhaft.js) mit Eingabe, Gefecht, Ton und Bild. Schnittstelle: heldenspiel.js
import * as THREE from 'three';
import { PATCH, ARTEN_G, WAHL, BONI, Nagler, Geraete, Eigenbau, mediZiel, buddyZiel, buddyFeuer, trifftKuppel, trifftKugel, gesicht } from './patch.js';
import { Haft, HAFT } from './patchhaft.js';
import { Patchbild } from './patchbild.js';
import { GRENZE } from './plan.js';

const V = () => new THREE.Vector3(), _o = V(), _d = V(), _p = V(), _q = V(), _n = V(), OBEN = new THREE.Vector3(0, 1, 0);
const MINT = [0.26, 0.96, 0.75], ORANGE = [1, 0.5, 0.12], STAHL = [0.8, 0.9, 1], G = PATCH.geraete, F_MINT = 0x42f5be, F_ORANGE = 0xffa040;
const TEILTEXT = { antrieb: 'DRIVE built', waffe: 'WEAPON built', modul: 'MODULE built' };
const TIPP = { medi: 'Flies after you and heals', buddy: 'Shoots at robots', bumper: 'Throws you where it points', dome: 'Stops shots from outside – nails keep it up longer' };
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function bauePatch(c) {
  const { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, scene, handy } = c, k = spieler.k;
  const boni = BONI, nagler = new Nagler(), geraete = new Geraete(boni), bau = new Eigenbau(), haft = new Haft();
  const bild = new Patchbild({ schuss, scene, modelle: c.modelle.patch() || {}, handy });
  const S = () => gefecht.schlacht, meins = (w) => w / held.mass;
  let nahUhr = 0, kraftUhr = -1, offen = false, magnetUhr = 0, magnetAn = 0, feuert = false, mg = 0, anlauf = 0, raketen = [], hoechst = null, flugY = 0, zeit = 0, tasten = '', selbst = 0, ohneHilfe = 0;
  let zielHeil = null, heilt = null, getroffen = 0, freude = 0, trauer = 0, verwirrt = 0, sterne = 0, fern = 0, leben = 0, laufweg = 0, mechKlein = false, vorschau = null, klick = null, schrittNr = 0, warnUhr = 0;
  const beben = (v, max = 1.3) => { spieler.beben = Math.min(max, spieler.beben + v); };
  const ton = (...a) => { if (klang.ctx) klang._ton(...a); }, stoss = (...a) => { if (klang.ctx) klang._stoss(...a); }, folge = (...a) => { if (klang.ctx) klang._folge(...a); };
  const blick = () => { kamera.getWorldPosition(_o); kamera.getWorldDirection(_d); };
  const sprich = (t) => anzeige.funk({ name: 'P.A.T.C.H.', farbe: '#4fe0b0' }, t);
  const repariert = (r) => { if (r > 0) bau.fuelle('modul', r / PATCH.bauteile.reparatur); };

  // ---------- Heilen: Patch selbst (Medi, Mech) und Verbündete. Liefert die wirklich geheilten Punkte
  function heile(w) { const l = held.leben; held.heile(meins(w)); return held.leben - l; }
  function schirm(w) { if (!bau.aktiv) return w; const r = bau.schirm(w); if (bau.wahl.modul === 'schild') klang.geblockt(); beben(0.15); return r; }

  // ---------- Nagelpistole
  // Das nächste eigene Gerät auf der Schusslinie: { g, t }
  function geraetImWeg(o, d, bis) {
    let best = null; for (const g of geraete.liste) {
      const y = g.art === 'medi' ? 0 : 0.3, x = g.x + g.n.x * y - o.x, h = g.y + g.n.y * y - o.y, z = g.z + g.n.z * y - o.z, t = x * d.x + h * d.y + z * d.z; if (t < 0.3 || t > bis) continue;
      if (x * x + h * h + z * z - t * t < (G[g.art].r + 0.12) ** 2) { bis = t; best = { g, t }; }
    } return best;
  }
  function nagelSchuss() {
    blick(); gefecht.zielhilfe(_o, _d);
    const s = 0.004 + Math.min(0.012, spieler.tempo * 0.0012); _d.x += (Math.random() - 0.5) * s; _d.y += (Math.random() - 0.5) * s; _d.z += (Math.random() - 0.5) * s; _d.normalize();
    const a = gefecht.abfrage(_o, _d, 90), e = geraetImWeg(_o, _d, a.t), H = PATCH.nagel; bild.mundung(kamera, _p); bild.schuss1(); nagelTon();
    if (e) {
      _q.copy(_o).addScaledVector(_d, e.t); bild.nagel(_p, _q); const r = geraete.repariere(e.g.id, H.heilung); schuss.funkenWurf(_q, _n.copy(_d).negate(), 5, MINT, 3);
      if (r > 0) { repariert(r); bild.heilzeichen(_q); ton('sine', 880, 1320, 0.09, 0.07); bild.tut(e.g, 'freude'); } return;
    }
    const P = S().partner; if (P && !P.tot && c.heilePartner) { const x = P.x - _o.x, y = P.y + (P.h || 1.8) * 0.55 - _o.y, z = P.z - _o.z, t = x * _d.x + y * _d.y + z * _d.z; if (t > 0 && t < a.t && x * x + y * y + z * z - t * t < 0.5) { repariert(c.heilePartner(H.heilung * (1 + boni.heilung)) || 0); bild.nagel(_p, _q.copy(_o).addScaledVector(_d, t)); bild.heilzeichen(_q); return; } }
    const t = gefecht.feuer(_o, _d, (w, r) => H.schaden * (r && (r.kopf || r.kern) ? H.kopf : 1) * (w > 30 ? Math.max(0.6, 1 - (w - 30) / 60) : 1), { ohneHilfe: true, stoss: 0.5, farbe: STAHL, wucht: 0.5 });
    bild.nagel(_p, t.punkt, F_MINT, !t.robot && !!t.normale); treffer(t, H.schaden);
  }
  function treffer(t, w) {
    if (t.robot) { const kopf = t.robot.kopf || t.robot.kern; anzeige.treffer(kopf, t.tot); klang.marker(t.tot, kopf); bau.fuelle('waffe', w / PATCH.bauteile.schaden); if (t.tot) { freude = 1.4; c.halt(0.02); } }
    else if (t.normale) { schuss.funkenWurf(t.punkt, t.normale, 4, STAHL, 4); if (Math.random() < 0.4) klang.einschlag(t.weit); }
  }
  let tonAlt = 0;
  function nagelTon() { if (!klang.ctx) return; klang.letzterSchuss = klang.ctx.currentTime; tonAlt = 1 - tonAlt; klang.wumms(0.6, 1.25); stoss(0.035, 2900 + tonAlt * 260, 0.3, 'bandpass', 2.2); ton('square', 210, 90, 0.05, 0.1); stoss(0.09, 5200, 0.07, 'highpass', 0.6); }
  function schlag() {
    nahUhr = PATCH.nah.pause; klang.schwung(true); schuss.schlag = 1; const N = PATCH.nah, t = gefecht.nahkampf(spieler.gier, N.weit + (bau.aktiv ? 1.4 : 0), N.schaden * (bau.aktiv ? 2 : 1), N.stoss, false, 2).filter((x) => x.g);
    if (t.length) { klang.faust(false); c.halt(0.045); beben(0.25); anzeige.treffer(false, t.some((x) => x.tot)); bau.fuelle('waffe', t.length * N.schaden / PATCH.bauteile.schaden); heldenbild.ring(k.x, k.z, 2.6, MINT, 0.3, 0.1, k.y); for (const x of t) { S().betaeube(x.g, 0.4); schuss.funkenWurf(x.punkt, OBEN, 14, MINT, 8); } }
  }

  // ---------- Bauen: wohin zeigt der Blick, und geht es dort?
  function platz(art) {
    blick(); const weit = PATCH.bauen.weit, a = gefecht.abfrage(_o, _d, weit), v = { art, x: 0, y: 0, z: 0, n: { x: 0, y: 1, z: 0 }, gier: spieler.gier, gut: false, warum: '' };
    if (art === 'medi') { const t = Math.min(a.t - 0.5, 2.6); if (t < 0.4) { v.warum = 'No room here'; Object.assign(v, { x: _o.x, y: _o.y, z: _o.z }); return v; } _q.copy(_o).addScaledVector(_d, t); return Object.assign(v, { x: _q.x, y: Math.max(0.8, _q.y), z: _q.z, gut: true }); }
    let p = a.art === 'welt' ? a.punkt : null, n = a.art === 'welt' ? a.normale : null, b = a.kasten;
    if (!n || a.t >= weit) {   // ins Leere gezeigt: auf den Boden unter dem Punkt
      _q.copy(_o).addScaledVector(_d, Math.min(a.t, 5) - 0.3); const u = raum.strahl(_q.x, _q.y, _q.z, 0, -1, 0, 9, gefecht.extra), y = u ? _q.y - u.t : 0; if (_q.y - y > 9) { Object.assign(v, { x: _q.x, y: _q.y, z: _q.z, warum: 'Too far from the ground' }); return v; }
      p = _q.clone().setY(y); n = OBEN; b = u && u.kasten;
    }
    Object.assign(v, { x: p.x, y: p.y, z: p.z, n: { x: n.x, y: n.y, z: n.z } });
    if (b && (b.robot || b.auto || typeof b.ding === 'number')) { v.warum = 'It would not hold there'; return v; }
    if (n.y < 0.7 && art === 'dome') { v.warum = 'The dome needs the floor'; return v; }
    const r = 0.4, x = p.x + n.x * (r + 0.05), y = p.y + n.y * 0.4, z = p.z + n.z * (r + 0.05);   // Platz ringsum
    for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3; if (Math.abs(n.y) > 0.7 && raum.strahl(x, y, z, Math.cos(w), 0, Math.sin(w), r, gefecht.extra)) { v.warum = 'No room here'; return v; } }
    for (const g of S().gegner) if (g.leben > 0 && Math.hypot(g.k.x - x, g.k.z - z) < g.a.r + r && Math.abs(g.k.y - p.y) < 2) { v.warum = 'A robot is in the way'; return v; }
    v.gut = true; return v;
  }
  function setze() {
    const art = geraete.wahl, v = platz(art), alt = geraete.weicht(art);
    if (!(alt && alt.art === art) && !geraete.bereit(art)) { klang.leer(); verwirrt = 0.8; anzeige.hinweis(`${G[art].name} ready in ${Math.ceil(geraete.kuehl[art])} s`, 1); return; }
    if (!v.gut) { klang.leer(); verwirrt = 0.8; anzeige.hinweis(v.warum, 1); return; }
    geraete.baue(art, v);
  }
  // Rechte Maustaste: das angepeilte, sonst das nächste eigene Gerät zurückziehen
  function magnet() {
    if (magnetUhr > 0) return; blick(); let best = null, wert = -1; const weit = PATCH.bauen.magnetWeit * (1 + boni.magnetWeit);
    for (const g of geraete.liste) { const x = g.x - _o.x, y = g.y - _o.y, z = g.z - _o.z, l = Math.hypot(x, y, z) || 1; if (l > weit) continue; const w = (x * _d.x + y * _d.y + z * _d.z) / l + (l < 3 ? 0.5 : 0); if (w > wert) { wert = w; best = g; } }
    if (!best) { klang.leer(); if (geraete.liste.length) anzeige.hinweis('Too far away for the magnet', 1); return; }
    magnetUhr = PATCH.bauen.magnetPause; geraete.zurueck(best.id);
  }

  // ---------- Geräte arbeiten
  function medi(g, dt) {
    const L = [{ x: k.x, y: k.y + 0.6, z: k.z, leben: held.leben, max: held.max, ich: true }]; for (const q of geraete.liste) if (q !== g) L.push({ x: q.x, y: q.y + 0.3, z: q.z, leben: q.leben, max: q.max, ding: q });
    const z = held.tot ? null : mediZiel(g, L), seit = g.id % 2 ? 1 : -1, w = spieler.gier; g.flucht = Math.max(0, (g.flucht || 0) - dt); let x, y, zz;
    if (z && !z.ich) { x = z.x + Math.cos(zeit * 0.9) * 0.9; y = z.y + 0.9; zz = z.z + Math.sin(zeit * 0.9) * 0.9; }
    else { const vor = g.flucht > 0 ? -1.1 : 1.35, s = 0.95 * seit; x = k.x - Math.sin(w) * vor + Math.cos(w) * s; zz = k.z - Math.cos(w) * vor - Math.sin(w) * s; y = k.y + (haft.decke ? 0.2 : 1.15); }   // bei Beschuss versteckt er sich hinter Patch
    const f = 1 - Math.exp(-4.5 * dt), nx = g.x + (x - g.x) * f, ny = g.y + (y - g.y) * f, nz = g.z + (zz - g.z) * f, l = Math.hypot(nx - g.x, ny - g.y, nz - g.z);
    if (l > 1e-4 && raum.strahl(g.x, g.y, g.z, (nx - g.x) / l, (ny - g.y) / l, (nz - g.z) / l, l + 0.15)) { g.fest = (g.fest || 0) + dt; if (g.fest > 1.2) { g.fest = 0; g.x = k.x; g.y = k.y + 1.3; g.z = k.z; } } else { g.x = nx; g.y = ny; g.z = nz; g.fest = 0; }
    g.gier = z ? Math.atan2(g.x - z.x, g.z - z.z) : w; g.heilt = false;
    if (!z || Math.hypot(z.x - g.x, z.z - g.z) > 5) return;
    const m = G.medi.heilung * (1 + boni.heilung) * dt, r = z.ich ? heile(m) : geraete.repariere(z.ding.id, m); if (r <= 0) return;
    g.heilt = true; repariert(r); heilt = { von: _p.set(g.x, g.y, g.z).clone(), bis: new THREE.Vector3(z.x, z.y - (z.ich ? 0.05 : 0), z.z), ich: !!z.ich };
    if ((g.piep = (g.piep || 0) - dt) <= 0) { g.piep = 0.55; bild.heilzeichen(z.ich ? _p.set(k.x - Math.sin(w) * 1.3, k.y + 0.6, k.z - Math.cos(w) * 1.3) : z, 2); ton('sine', 1040, 1240, 0.12, 0.035); ton('sine', 1560, 1580, 0.1, 0.02, { bei: 0.08 }); }
  }
  function buddy(g, dt) {
    const sy = 0.55, ox = g.x + g.n.x * sy, oy = g.y + g.n.y * sy, oz = g.z + g.n.z * sy;
    if ((g.such = (g.such || 0) - dt) <= 0 || (g.ziel && g.ziel.leben <= 0)) { g.such = 0.2; g.ziel = buddyZiel({ x: ox, y: oy, z: oz }, S().gegner, (q) => raum.sicht(ox, oy, oz, q.k.x, q.k.y + q.a.h * 0.55, q.k.z, gefecht.extra), g.ziel); }
    const z = g.ziel; if (!z) { g.kopfGier = Math.sin(zeit * 0.7 + g.id) * 0.9; g.kopfNick = 0; buddyFeuer(g, dt, false); return; }
    const x = z.k.x - ox, y = z.k.y + z.a.h * 0.55 - oy, zz = z.k.z - oz, l = Math.hypot(x, y, zz); g.kopfGier = Math.atan2(-x, -zz) - g.gier; g.kopfNick = Math.asin(klemm(y / l, -1, 1));
    if ((g.dreh = (g.zielAlt === z ? (g.dreh || 0) + dt : 0)) < 0.25) { g.zielAlt = z; return; }
    for (let n = buddyFeuer(g, dt, true, boni.buddyTempo); n > 0 && z.leben > 0; n--) {
      bild.kopfOrt(g, _p); _q.set(z.k.x + (Math.random() - 0.5) * z.a.r, z.k.y + z.a.h * (0.45 + Math.random() * 0.25), z.k.z + (Math.random() - 0.5) * z.a.r); bild.nagel(_p, _q, F_ORANGE); bild.tut(g, 'schuss'); klang.turmSchuss(Math.hypot(g.x - k.x, g.z - k.z));
      S().treffe(z, G.buddy.schaden, false, false, 0.5, { x: x / l * 0.5, z: zz / l * 0.5 }); schuss.funkenWurf(_q, _n.set(-x / l, 0.2, -zz / l), 4, ORANGE, 5); bau.fuelle('waffe', G.buddy.schaden / PATCH.bauteile.schaden); if (z.leben <= 0) { bild.tut(g, 'freude'); ton('sine', 700, 1400, 0.16, 0.05); freude = 1.2; }
    }
  }
  function bumper(g) {
    if (g.uhr > 0 || bau.aktiv || haft.an || spieler.gesperrt) return; const n = g.n, dx = k.x - g.x, dy = k.y + 0.05 - g.y, dz = k.z - g.z, h = dx * n.x + dy * n.y + dz * n.z, q = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - h * h));
    if (Math.abs(n.y) > 0.7 ? q > 0.62 || h < -0.1 || h > 0.42 || k.vy > 1 : q > 0.9 + (dy < 0 ? 0.9 : 0) || h > k.r + 0.4) return;   // an der Wand: dagegenlaufen genügt
    const B = G.bumper, sx = -Math.sin(spieler.gier), sz = -Math.cos(spieler.gier), v = eingabe.vor > 0.2 ? B.vor : 0; g.uhr = g.ladung > 1 && !g.doppelt ? 0.15 : B.sperre; g.doppelt = !g.doppelt;
    k.vy = n.y > 0.7 ? B.kraft : n.y < -0.7 ? -6 : 7.5; k.boden = false; spieler.kante = 0; const x = (n.y > 0.7 ? spieler.vx : 0) + n.x * 12 + sx * v, z = (n.y > 0.7 ? spieler.vz : 0) + n.z * 12 + sz * v, l = Math.min(1, HAFT.max / Math.max(1e-6, Math.hypot(x, z))); spieler.vx = x * l; spieler.vz = z * l; spieler.schwungUhr = 0.9; haft.bereit = Math.max(haft.bereit, 0.9);
    bild.tut(g, 'feder'); spieler.fovKick = 5; beben(0.12); ton('sine', 150, 620, 0.28, 0.3); ton('triangle', 90, 420, 0.4, 0.22, { bei: 0.02 }); for (let i = 0; i < 4; i++) ton('sine', 620 - i * 60, 500 - i * 50, 0.09, 0.1 - i * 0.02, { bei: 0.24 + i * 0.09 }); bau.fuelle('antrieb', PATCH.bauteile.sprungfeder, `b${g.id}:${Math.floor(zeit / 2.5)}`);
  }
  // Schüsse der Gegner bleiben in der Kuppel und in den Geräten hängen; wer danebensteht, schlägt drauf
  function schuetze(dt) {
    const Q = S().geschosse, L = geraete.liste;
    for (let i = Q.length - 1; i >= 0; i--) {
      const s = Q[i]; let weg = false; if (s.freund) continue;
      for (const g of L) {
        if (g.bau > 0) continue; const y = g.art === 'medi' ? 0 : 0.35, o = { x: g.x + g.n.x * y, y: g.y + g.n.y * y, z: g.z + g.n.z * y };
        if (g.art === 'dome' && trifftKuppel(g, s, dt)) { bild.tut(g, 'treffer', s); const w = geraete.treffe(g.id, s.schaden * 2); repariert(w * 0.35); weg = true; ton('sine', 520, 300, 0.12, 0.06); break; }
        if (trifftKugel(o, G[g.art].r, s, dt)) { g.flucht = 2; bild.tut(g, 'treffer'); geraete.treffe(g.id, s.schaden * (s.art === 'rakete' ? 2.5 : 1.5)); weg = true; break; }
      }
      if (!weg && bau.aktiv && bau.wahl.modul === 'schild' && trifftKuppel(k, s, dt, PATCH.mech.schild.radius)) { bau.schirm(s.schaden * held.mass); weg = true; ton('sine', 420, 260, 0.12, 0.06); }
      if (weg) { schuss.funkenWurf(_p.set(s.x, s.y, s.z), _n.set(-s.vx, -s.vy, -s.vz).normalize(), 8, MINT, 5); Q.splice(i, 1); }
    }
    for (const g of [...L]) if (g.art !== 'medi' && g.bau <= 0) for (const q of S().gegner) if (q.leben > 0 && !q.a.flug && !q.friedlich && Math.hypot(q.k.x - g.x, q.k.z - g.z) < q.a.r + 0.6 && Math.abs(q.k.y - g.y) < 1.5) { geraete.treffe(g.id, 14 * S().staerke * dt); if (Math.random() < dt * 3) bild.tut(g, 'treffer'); }
  }

  // ---------- Mech
  const genutzt = new Set();   // Geräte seit dem letzten Mech: ihre Teile sitzen am nächsten
  const nahe = () => S().gegner.reduce((n, g) => n + (g.leben > 0 && !g.friedlich && Math.hypot(g.k.x - k.x, g.k.z - k.z) < 16 ? 1 : 0), 0);
  function mechAn() {
    if (!bau.starte()) { klang.leer(); verwirrt = 1; const f = { antrieb: 'DRIVE (walls, springs)', waffe: 'WEAPON (damage)', modul: 'MODULE (repairs)' }; anzeige.hinweis('Still missing: ' + Object.keys(f).filter((x) => bau.teil[x] < 1).map((x) => f[x]).join(' · '), 2); return; }
    haft.los('mech'); eingabe.war('sprung'); const M = PATCH.mech[bau.wahl.antrieb]; mechPasst(true); Object.assign(spieler, { laufTempo: M.lauf, rennTempo: M.renn, sprungKraft: M.sprung, antritt: bau.wahl.antrieb === 'beine' ? 0.12 : 0.18, luftZug: bau.wahl.antrieb === 'duesen' ? 6 : 3 });
    bild.module = new Set(genutzt); genutzt.clear();
    bau.max = PATCH.mech.leben * (1 + 0.25 * boni.mechModul); bau.leben = bau.max; flugY = k.y; hoechst = null; anlauf = 0; spieler.fovKick = 8; beben(0.9); c.halt(0.06); if (c.schlagbild) c.schlagbild(); klang.superkraft(); klang.kette(); folge([[196, 0, 0.2], [247, 110, 0.2], [294, 220, 0.2], [392, 330, 0.5]], 'sawtooth', 0.1);
    heldenbild.ring(k.x, k.z, 5, MINT, 0.6, 0.14, k.y); gefecht.bild.rauch.staub(k.x, k.z, 3, 1); if (Math.random() < 0.6) sprich('Repair mode disabled.');
  }
  // so groß wie Platz ist; wächst nach, sobald über ihm frei ist
  function mechPasst(erst = false) {
    for (const [h, r, auge] of [[3.4, 0.75, 3.0], [2.4, 0.6, 2.05], [1.7, 0.45, 1.45]]) if (raum.kopffrei({ ...k, r }, h, gefecht.extra)) { if (!erst && k.h >= h) return; const a = spieler.augeY - k.y; spieler.koerper({ h, r, auge }); if (!erst) spieler.augeY = k.y + a; return; }
    if (erst) spieler.koerper({ h: 1.2, r: 0.32, auge: 1.05 });
  }
  function koerperZurueck() { spieler.koerper({ h: 1.2, r: 0.32, auge: 1.05 }); spieler.schwebt = false; Object.assign(spieler, { laufTempo: PATCH.lauf, rennTempo: PATCH.renn, sprungKraft: PATCH.sprung, antritt: PATCH.antritt, luftZug: 3.5 }); raeumeRaketen(); }
  function raeumeRaketen() { for (const r of raketen) bild.welt.remove(r.m); raketen = []; }
  function mechAus(grund) {
    const x = k.x, y = k.y, z = k.z; koerperZurueck(); bild.mechBleibt(x + Math.sin(spieler.gier) * 0.2, y, z + Math.cos(spieler.gier) * 0.2, spieler.gier, bau.wahl, grund === 'zerstoert' ? 'RUN!' : Math.random() < 0.5 ? 'OOPS' : 'HELP');
    // aussteigen nach hinten, wenn dort Platz ist; sonst bleibt er, wo er steht
    const p = { ...k }; raum.bewege(p, Math.sin(spieler.gier) * 1.6, Math.cos(spieler.gier) * 1.6, 1e-4, gefecht.extraSpieler, GRENZE); if (raum.sicht(x, y + 0.6, z, p.x, p.y + 0.6, p.z)) { k.x = p.x; k.z = p.z; } k.vy = 5; k.boden = false;
    klang.superEnde(); beben(0.5); if (grund === 'zerstoert') { klang.explosion(2, 1.4); gefecht.bild.explosion(x, y + 1.6, z, 1.2); held.schutz = Math.max(held.schutz, 0.6); } if (Math.random() < 0.6) sprich('Warranty void.');
  }
  function mechKampf(dt, darf) {
    const M = PATCH.mech, w = bau.wahl; mechPasst(); mg -= dt; feuert = darf && eingabe.feuer; anlauf = feuert ? Math.min(1, anlauf + dt / M.minigun.anlauf) : Math.max(0, anlauf - dt * 2);
    if (w.waffe === 'minigun') {
      for (let n = 0; feuert && anlauf >= 1 && mg <= 0 && n < 4; n++) { mg = Math.max(mg, -0.05) + M.minigun.takt; blick(); gefecht.zielhilfe(_o, _d); _d.x += (Math.random() - 0.5) * 0.03; _d.y += (Math.random() - 0.5) * 0.03; _d.z += (Math.random() - 0.5) * 0.03; _d.normalize(); const t = gefecht.feuer(_o, _d, M.minigun.schaden, { ohneHilfe: true, stoss: 1.2, farbe: ORANGE, wucht: 1 }); bild.nagel(bild.mechMundung(kamera, _p), t.punkt, F_ORANGE); bild.kick = 1; if (klang.ctx) klang.wumms(0.55, 0.85); treffer(t, 0); stoss(0.05, 900 + Math.random() * 300, 0.3, 'lowpass', 0.6); ton('square', 130, 60, 0.05, 0.12); beben(0.04, 0.35); }
      if (mg < 0) mg = Math.max(mg, -0.05);
    } else if (feuert && mg <= 0 && raketen.length < 10) { mg = M.raketen.takt; blick(); gefecht.zielhilfe(_o, _d); const a = gefecht.abfrage(_o, _d, 90); _q.copy(_o).addScaledVector(_d, a.t); bild.mechMundung(kamera, _p); const d = _q.clone().sub(_p).normalize(), m = bild.rakete(_p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); raketen.push({ m, p: _p.clone(), d, t: 0 }); bild.kick = 1; if (klang.ctx) klang.wumms(1.1, 0.7); stoss(0.35, 700, 0.35, 'lowpass', 0.6, { bis: 200 }); ton('sawtooth', 300, 90, 0.25, 0.1); beben(0.2); }
    for (let i = raketen.length - 1; i >= 0; i--) {
      const r = raketen[i], s = M.raketen.tempo * dt, a = gefecht.abfrage(r.p, r.d, s + 0.2); r.t += dt; if (a.t <= s + 0.15 || r.t > 3) { r.p.addScaledVector(r.d, Math.min(a.t, s)); bild.welt.remove(r.m); raketen.splice(i, 1); const n = gefecht.wucht(r.p.x, r.p.y, r.p.z, M.raketen.radius, M.raketen.schaden, 8, 2); gefecht.bild.explosion(r.p.x, r.p.y, r.p.z, 0.9); klang.explosion(r.p.distanceTo(spieler.ort), 0.9); if (n.length) { const tot = n.some((g) => g.leben <= 0); anzeige.treffer(false, tot); klang.marker(tot); } continue; }
      r.p.addScaledVector(r.d, s); r.m.position.copy(r.p); schuss.funkenWurf(r.p, _n.copy(r.d).negate(), 2, ORANGE, 2);
    }
    if (w.antrieb === 'beine') {   // Landung nach einem hohen Sprung stampft
      if (!k.boden) hoechst = Math.max(hoechst === null ? k.y : hoechst, k.y); else { const h = hoechst === null ? 0 : hoechst - k.y; hoechst = null; if (h > 1.3) { klang.erdstoss(true); beben(0.7); c.halt(0.04); heldenbild.ring(k.x, k.z, M.beine.radius, MINT, 0.45, 0.14, k.y); gefecht.bild.rauch.staub(k.x, k.z, 3.5, 1); gefecht.wucht(k.x, k.y + 0.6, k.z, M.beine.radius, M.beine.stampfer, 10, 3); } }
    } else {
      if (k.boden) flugY = k.y; const auf = darf && eingabe.hoch() && k.y < flugY + 9; spieler.schwebt = auf; spieler.gleitet = !auf && !k.boden; if (!k.boden && Math.random() < dt * 40) schuss.funkenWurf(_p.set(k.x + (Math.random() - 0.5), k.y, k.z + (Math.random() - 0.5)), _n.set(0, -1, 0), 1, MINT, 5);
    }
    if (spieler.schritte !== schrittNr) { schrittNr = spieler.schritte; if (k.boden && spieler.tempo > 1 && w.antrieb === 'beine') { klang.roboSchritt(true, 14); beben(0.06, 0.4); } }
    if (w.modul === 'heilung') { const m = M.heilung.jeSek * dt; bau.leben = Math.min(bau.max, bau.leben + m); heile(m * 0.6); for (const g of geraete.liste) if (Math.hypot(g.x - k.x, g.z - k.z) < M.heilung.weit) geraete.repariere(g.id, m); if ((selbst -= dt) <= 0) { selbst = 0.7; bild.heilzeichen(_p.set(k.x - Math.sin(spieler.gier) * 2, k.y + 1.8, k.z - Math.cos(spieler.gier) * 2), 2); } }
  }

  // ---------- Magnetstiefel
  const blickEben = () => { kamera.getWorldDirection(_d); const l = Math.hypot(_d.x, _d.z) || 1; return { x: _d.x / l, y: 0, z: _d.z / l }; };
  const fest = () => gefecht.extra.filter((b) => !b.robot && !b.auto);
  function stiefel(dt, druck) {
    const haelt = eingabe.tasten.has('ShiftLeft') || eingabe.tasten.has('ShiftRight'); haft.sperre = Math.max(0, haft.sperre - dt); haft.bereit = Math.max(0, haft.bereit - dt);
    if (druck) { if (haft.an) { haft.los('los'); haft.bereit = 0; return; } const s = haft.suche(raum, k, (blick(), { x: _d.x, y: _d.y, z: _d.z }), fest()); if (s) { haft.hafte(k, s); return; } haft.bereit = HAFT.bereit; ton('sine', 220, 330, 0.12, 0.08); if (k.boden) ohneHilfe++; if (ohneHilfe === 3) anzeige.hinweis('Magnet boots hold on steel: girders, pillars, containers', 2.4); return; }
    if (haft.an || haft.sperre > 0 || (haft.bereit <= 0 && !haelt) || k.boden) return;
    const s = haft.suche(raum, k, blickEben(), fest(), 0.55); if (s) haft.hafte(k, s);
  }

  // ---------- Was die Regeln melden
  const TU = {
    gebaut: ({ g }) => { klang.aufbau ? klang.aufbau() : klang.kette(); ton('triangle', 392, 784, 0.18, 0.12); sterne = 0.8; bau.fuelle('antrieb', 0.02, 'g' + g.id); },
    fertig: ({ g }) => { genutzt.add(g.art); schuss.funkenWurf(_p.set(g.x + g.n.x * 0.2, g.y + g.n.y * 0.2, g.z + g.n.z * 0.2), _n.set(g.n.x, g.n.y, g.n.z), 14, MINT, 4); folge([[523, 0, 0.08], [784, 70, 0.14]], 'triangle', 0.1); heldenbild.ring(g.x, g.z, g.art === 'dome' ? G.dome.radius : 1, MINT, 0.4, 0.1, g.y); },
    zurueck: ({ g, still }) => { bild.geraetWeg(g); magnetAn = 0.3; if (!still) { klang.abbau ? klang.abbau() : klang.hakenFest(); ton('sine', 300, 900, 0.2, 0.12); } bild.kopfOrt(g, _p); bild.nagel(_p.set(g.x, g.y + 0.3, g.z), _q.set(k.x, k.y + 0.7, k.z), F_MINT); },
    weg: ({ g, grund }) => {
      bild.geraetWeg(g); if (grund === 'raeumen') return; _p.set(g.x, g.y + 0.3, g.z); schuss.funkenWurf(_p, OBEN, grund === 'kaputt' ? 26 : 10, grund === 'kaputt' ? ORANGE : MINT, 6);
      if (grund === 'kaputt') { klang.explosion(_p.distanceTo(spieler.ort), 0.5); trauer = 3; folge([[392, 0, 0.18], [311, 160, 0.3]], 'triangle', 0.1); anzeige.hinweis(`${G[g.art].name} destroyed`, 1.2); } else ton('triangle', 520, 220, 0.3, 0.08);
      if (g.art === 'dome' && boni.domeKnall) gefecht.wucht(g.x, g.y + 0.8, g.z, G.dome.radius + 1, 60, 10, 2);
    },
    warnung: ({ g }) => { for (let i = 0; i < 3; i++) ton('square', 740, 700, 0.07, 0.05, { bei: i * 0.13 }); if (Math.hypot(g.x - k.x, g.z - k.z) < 6) anzeige.hinweis('Dome failing – nails keep it up', 1.4); },
    teil: (e) => { klang.kette(); folge([[440, 0, 0.1], [440 + e.nr * 110, 90, 0.22]], 'triangle', 0.13); anzeige.hinweis(TEILTEXT[e.teil], 1.4); sterne = 1.5; },
    bereit: () => { klang.superBereit(); anzeige.hinweis(handy ? 'SOME ASSEMBLY REQUIRED – ready' : 'Q: SOME ASSEMBLY REQUIRED', 2.4); },
    start: () => {}, ende: (e) => mechAus(e.grund),
    haftet: (e) => { klang.hakenFest(); ton('sine', 160, 80, 0.12, 0.25); beben(0.1); schuss.funkenWurf(_p.set(e.p.x, e.p.y, e.p.z), _n.set(e.n.x, e.n.y, e.n.z), 14, MINT, 4); if (haft.bekannt !== haft.kasten) { haft.bekannt = haft.kasten; bau.fuelle('antrieb', 0.03); } },
    ecke: (e) => { ton('sine', 190, 110, 0.07, 0.14); schuss.funkenWurf(_p.set(e.p.x, e.p.y, e.p.z), _n.set(e.n.x, e.n.y, e.n.z), 6, MINT, 3); },
    los: (e) => { if (e.grund === 'abstoss') { ton('sine', 120, 420, 0.18, 0.28); stoss(0.12, 1400, 0.2, 'bandpass', 1); spieler.fovKick = 4; bau.fuelle('antrieb', PATCH.bauteile.abstoss, 'a' + Math.floor(zeit / 1.2)); } else ton('sine', 260, 140, 0.09, 0.1); },
  };
  const melde = () => { for (const Q of [geraete, bau, haft]) for (const e of Q.ereignisse()) if (TU[e.typ]) TU[e.typ](e); };

  // ---------- Auswahl
  function waehle(p, m) { if (p) { geraete.wahl = p; ton('triangle', 660, 700, 0.05, 0.08); } if (m) { if (bau.stelleUm(m)) { klang.kette(); } } }
  bild.klick = (p, m) => { klick = [p, m]; };
  function auswahl(dt, darf) {
    const kraft = eingabe.war('kraft'), haelt = eingabe.haeltKraft(), jetzt = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'].filter((t) => eingabe.tasten.has(t)).join(); eingabe.war('waffe1'); eingabe.war('waffe2'); const rad = eingabe.war('waffeRad');
    if (!darf) { kraftUhr = -1; offen = false; tasten = jetzt; eingabe.zoomF = 1; return; }
    if (klick) { waehle(...klick); klick = null; if (handy) kraftUhr = 5; }
    if (jetzt && jetzt !== tasten) { const n = +jetzt.split(',').pop().slice(5) - 1; if (n < 4) { waehle(ARTEN_G[n]); if (!offen) anzeige.hinweis(G[ARTEN_G[n]].name, 0.8); } else waehle(null, Object.keys(WAHL)[n - 4]); } tasten = jetzt;
    if (rad) waehle(ARTEN_G[(ARTEN_G.indexOf(geraete.wahl) + 1) % 4]);
    if (kraft && kraftUhr < 0) { kraftUhr = 0; eingabe.mx = 0; }
    if (offen && handy && !haelt) { if (kraft) { offen = false; kraftUhr = -1; } return; }   // Touch: bleibt offen, bis BUILD noch einmal getippt wird
    if (kraftUhr >= 0) {
      kraftUhr += dt; if (!offen && haelt && kraftUhr > PATCH.bauen.halten) { offen = true; eingabe.mx = 0; }
      if (offen) { eingabe.zoomF = 0.06; if (Math.abs(eingabe.mx) > 70) { const i = klemm(ARTEN_G.indexOf(geraete.wahl) + Math.sign(eingabe.mx), 0, 3); eingabe.mx = 0; if (ARTEN_G[i] !== geraete.wahl) waehle(ARTEN_G[i]); } }
      if (!haelt && !(offen && handy)) { if (!offen) setze(); offen = false; kraftUhr = -1; eingabe.zoomF = 1; }
    }
  }

  function raeume() { haft.los('raeumen'); haft.neu(); geraete.raeume(); geraete.ereignisse().forEach((e) => e.typ === 'weg' && bild.geraetWeg(e.g)); if (bau.aktiv) { koerperZurueck(); bau.neu(false); bau.ereignisse(); } raeumeRaketen(); eingabe.zoomF = 1; offen = false; kraftUhr = -1; heilt = null; spieler.fovPlus = 0; spieler.schwebt = spieler.gleitet = false; }

  return {
    boni, geraete, bau, haft, nagler, ansicht: bild, nahkampf: false,
    neu(ganz) {
      raeume(); nagler.neu(); if (ganz) { geraete.neu(); bau.neu(true); genutzt.clear(); } else bau.neu(false); nahUhr = 0; getroffen = freude = trauer = verwirrt = sterne = fern = 0; leben = held.leben; held.schirm = schirm; bild.zeige(true);
      Object.assign(spieler, { antritt: PATCH.antritt, kanteZeit: PATCH.kante, rueck: PATCH.rueck, quer: PATCH.quer }); schuss.tritt = 0;
    },
    aufraeumen(grund) {
      eingabe.zoomF = 1; if (grund === 'pause') return; raeume();
      if (grund === 'wechsel') { held.schirm = null; bild.zeige(false); Object.assign(spieler, { kanteZeit: 0.12, rueck: 0.85, quer: 0.95 }); if (bild.kreuzEl) bild.kreuzEl.classList.remove('p-heil', 'p-mechkreuz'); }
    },
    bewege(dt, vor, seit, extra) {
      if (!haft.an) return false;
      const e = extra ? extra.filter((b) => !b.robot) : null;
      if (eingabe.war('sprung') && !spieler.gesperrt) { const v = haft.abstoss(k, blickEben(), vor); spieler.vx = v.x; spieler.vz = v.z; spieler.schwungUhr = 0.9; raum.bewege(k, v.x * dt, v.z * dt, dt, e, GRENZE); return true; }
      haft.schritt(dt, { vor, seit, gier: spieler.gier, nick: spieler.nick, sprint: vor > 0.3 && !eingabe.feuer }, k, raum, e, GRENZE);
      if (!haft.an && haft.drueber) { spieler.vx = haft.drueber.x; spieler.vz = haft.drueber.z; spieler.schwungUhr = 0.35; haft.drueber = null; } else { spieler.vx = haft.vx; spieler.vz = haft.vz; }
      bau.fuelle('antrieb', Math.hypot(haft.vx, haft.vy, haft.vz) * dt / PATCH.bauteile.wandweg); spieler.rennt = false;
      if (haft.an) { const v = Math.hypot(haft.vx, haft.vy, haft.vz); if (v > 1) { spieler.schritt_ += v * dt * 2; const n = Math.floor(spieler.schritt_ / Math.PI); if (n !== schrittNr) { schrittNr = n; ton('sine', 210 + (n % 2) * 40, 120, 0.05, 0.1); stoss(0.02, 3000, 0.1, 'bandpass', 5); } } }
      return true;
    },
    schritt(dt, darf) {
      zeit += dt; nahUhr -= dt; magnetUhr = Math.max(0, magnetUhr - dt); magnetAn = Math.max(0, magnetAn - dt); getroffen -= dt; freude -= dt; trauer -= dt; verwirrt -= dt; sterne -= dt; heilt = null; feuert = false;
      const um = eingabe.war('umschalt') | eingabe.war('ausweichen'), rechts = eingabe.war('rechts'), nah = eingabe.war('nahkampf'), ulti = eingabe.war('super'), lade = eingabe.war('nachladen');
      const rege = eingabe.vor || eingabe.seit || eingabe.feuer || um || rechts || nah || Math.abs(eingabe.bx || 0) > 1e-4; fern = rege ? 0 : fern + dt;
      if (held.leben < leben - 1) getroffen = 0.35; leben = held.leben;
      auswahl(dt, darf && !bau.aktiv);
      if (darf) {
        if (ulti && !bau.aktiv) mechAn();
        if (!bau.aktiv) { stiefel(dt, um); if (rechts) magnet(); }
        if (nah && nahUhr <= 0) schlag();
      }
      spieler.ruhig = !!(darf && (eingabe.feuer || nagler.laedt > 0)) && !bau.aktiv;
      if (bau.aktiv) mechKampf(dt, darf);
      else for (const e of nagler.schritt(dt, { feuer: darf && eingabe.feuer && !offen && nahUhr < PATCH.nah.pause - 0.35, nachladen: darf && lade })) {
        if (e === 'schuss') { feuert = true; nagelSchuss(); if (nagler.zahl <= 8 && nagler.zahl > 0) ton('sine', 1500, 1450, 0.03, 0.05); } else if (e === 'leer') klang.leer(); else if (e === 'laden') klang.nachladen(); else klang.marker(false);
      }
      geraete.schritt(dt); schuetze(dt);
      for (const g of [...geraete.liste]) { if (g.bau > 0) continue; if (g.art === 'medi') medi(g, dt); else if (g.art === 'buddy') buddy(g, dt); else if (g.art === 'bumper' && darf) bumper(g); }
      bau.schritt(dt);
      if (k.boden && spieler.tempo > 3 && S().gegner.length) bau.fuelle('antrieb', spieler.tempo * dt / PATCH.bauteile.laufweg);
      melde();
    },
    bild(dt) {
      blick(); const a = bau.aktiv ? null : geraetImWeg(_o, _d, 40); zielHeil = a && a.g.leben < a.g.max - 0.5 && raum.sicht(_o.x, _o.y, _o.z, a.g.x + a.g.n.x * 0.4, a.g.y + a.g.n.y * 0.4, a.g.z + a.g.n.z * 0.4) ? a.g : null;
      vorschau = kraftUhr >= 0 && !(offen && handy) && !bau.aktiv ? platz(geraete.wahl) : null; bild.vorschau(vorschau);
      if (offen) { const art = geraete.wahl, alt = geraete.weicht(art), kz = geraete.bereit(art) || (alt && alt.art === art) ? 0 : Math.ceil(geraete.kuehl[art]); bild.auswahl(true, art, kz ? `Ready in ${kz} s` : (alt ? (alt.art === art ? 'Moves the one you have · ' : `Replaces ${G[alt.art].name} · `) : '') + TIPP[art], Object.fromEntries(ARTEN_G.map((x) => [x, geraete.bereit(x) ? 1 : 1 - geraete.kuehl[x] / G[x].abklingen])), bau.wahl, !bau.aktiv); } else if (!bild.r.hidden) bild.auswahl(false);
      const art = gesicht({ tot: held.tot, mech: bau.aktiv, leben: held.leben / held.max, getroffen, buddyWeg: trauer, freude, verwirrt, sterne, zielt: eingabe.feuer, fern, bereit: bau.bereit, baut: kraftUhr >= 0, viele: nahe() });
      bild.schritt(dt, { kamera, spieler, nagler, geraete, bau, feuert, zielHeil, gesicht: art, gegner: nahe(), heilt: heilt && !(heilt.ich) ? heilt : heilt && { ich: true, von: heilt.von, bis: _q.set(0.12, -0.42, -0.5).applyQuaternion(kamera.quaternion).add(kamera.position) }, blick: eingabe.bx });
    },
    anzeige() {
      const w = geraete.wahl, M = PATCH.mech;
      return {
        munition: bau.aktiv ? { bild: 'minigun', zahl: Math.ceil(bau.leben), einheit: ' ARMOR', knapp: bau.leben < bau.max * 0.25, hitze: bau.leben / bau.max, marke: 0.25, stufe: 'kalt' } : { zahl: nagler.zahl, max: PATCH.nagel.groesse, knapp: nagler.zahl <= 8, laedt: nagler.laedt > 0 ? nagler.fortschritt : 0 },
        chips: [{ a: geraete.liste.length ? 1 - magnetUhr / PATCH.bauen.magnetPause : 0, s: magnetUhr, an: magnetAn > 0 }, { a: 1, an: haft.an }, { a: geraete.bereit(w) ? 1 : 1 - geraete.kuehl[w] / G[w].abklingen, s: geraete.kuehl[w], symbol: w, an: kraftUhr >= 0 }],
        ulti: { teile: bau.phase === 'abklingen' ? null : [bau.teil.antrieb, bau.teil.waffe, bau.teil.modul], voll: bau.phase === 'abklingen' ? 0 : bau.anteil, bereit: bau.bereit, aktiv: bau.aktiv ? bau.rest / M.dauer : 0 }, spalt: bau.aktiv ? 16 : 12 + Math.min(6, spieler.tempo * 0.5), laedt: nagler.fortschritt,
      };
    },
  };
}
