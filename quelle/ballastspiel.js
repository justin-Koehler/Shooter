// Ballast im Spiel: verbindet die Regeln (ballast.js) mit Eingabe, Gefecht, Ton und Bild. Schnittstelle: heldenspiel.js
import * as THREE from 'three';
import { Ballast, BALLAST, RAEDER } from './ballast.js';
import { Ballastbild } from './ballastbild.js';
import { GRENZE } from './plan.js';

const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _n = new THREE.Vector3();
const ORANGE = [1.0, 0.5, 0.12], WARM = [1.0, 0.8, 0.45], TUERKIS = [0.25, 0.9, 0.85];
const RADTEXT = { antrieb: 'DRIVE locked in', einschlag: 'IMPACT locked in', traegheit: 'INERTIA locked in' };

export function baueBallast(c) {
  const { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, scene, handy } = c, haken = c.haken || [];
  const b = new Ballast(), bild = new Ballastbild({ schuss, scene, haken, handy });
  let ziel = null, zug = null, rammTakt = 0, weg = 0, funke = 0, versuch = 0, shiftSeit = 9, hatDarf = true, geruettelt = 0, rammVon = null, chefDa = false;
  const k = spieler.k, S = () => gefecht.schlacht;
  const beben = (v, max = 1.6) => { spieler.beben = Math.min(max, spieler.beben + v); };
  const richtung = () => (b.tempo > 1 ? Math.atan2(-b.vx, -b.vz) : spieler.gier);
  const schirm = (w) => { const r = b.schirm(w); if (r < w) { bild.schildTreffer(); klang.geblockt(); } return r; };
  const leicht = (g) => !g.boss && !g.a.schwer && g.art !== 'koloss' && g.art !== 'turm';   // lässt sich schleudern und heranziehen
  const los = (g) => { b.loslassen(g); zug = null; };

  // Treffer eines Schlags melden: Marker, Pause, Klang, Bildschlag bei harten
  function getroffen(t, stark) {
    const g = t.filter((x) => x.g), tot = g.some((x) => x.tot), kern = g.some((x) => x.kern);
    if (g.length) {
      klang.faust(kern); klang.marker(tot); anzeige.treffer(kern, tot); c.halt(stark ? 0.065 : 0.035); beben(stark ? 0.55 : 0.22);
      if (stark && c.schlagbild) c.schlagbild();
      for (const x of g) if (stark) { schuss.funkenWurf(x.punkt, _n.set(0, 1, 0), 26, WARM, 12); gefecht.bild.rauch.puff(x.punkt.x, x.punkt.y, x.punkt.z, 0.7, 1.2); }
    } else if (t.length) { klang.geblockt(); c.halt(0.03); beben(0.2); }
    return g;
  }
  function welle(radius, schaden, stoss, farbe, wucht = 2) {
    heldenbild.ring(k.x, k.z, radius, farbe, 0.5, 0.1, k.y);
    gefecht.bild.rauch.staub(k.x, k.z, radius * 0.8, Math.max(3.5, radius * 0.7));
    return gefecht.wucht(k.x, k.y + 0.8, k.z, radius, schaden, stoss, wucht);
  }

  // Schulterramme und Entgleisung treffen alles auf dem Weg seit der letzten Prüfung (auch bei niedriger Bildrate), dazu ein Stück voraus
  function durchrammt() {
    const v = b.tempo, x = b.vx / v, z = b.vz / v, von = rammVon || k, lang = Math.min(6, (k.x - von.x) * x + (k.z - von.z) * z) + 1.2, sperre = b.gesperrte(), aus = [], w = b.rammSchaden(), stoss = b.aktiv ? 20 : BALLAST.ramme.stoss;
    rammVon = { x: k.x, z: k.z };
    for (const g of S().gegner) {
      if (g.leben <= 0 || sperre.has(g) || Math.abs(g.k.y - k.y) > 2.4) continue;
      const dx = g.k.x - k.x, dz = g.k.z - k.z, l = dx * x + dz * z, q = -dx * z + dz * x;   // längs und quer zur Fahrt
      if (l > 1.2 + g.a.r || l < -lang - g.a.r || Math.abs(q) > g.a.r + 1.1) continue;
      const s = Math.sign(q) || 1, fx = x * 0.9 - z * s * 0.45, fz = z * 0.9 + x * s * 0.45;
      S().treffe(g, w, false, false, 5, { x: fx * stoss, z: fz * stoss, y: 5 });
      if (g.stoss && leicht(g) && g.leben > 0) { g.geworfen = 0.6; g.mit = null; }
      aus.push({ g, tot: g.leben <= 0, kern: false, punkt: new THREE.Vector3(g.k.x, g.k.y + g.a.h * 0.6, g.k.z) });
    }
    for (const d of gefecht.dinge.liste) if (d.kasten && !d.weg && d.leben > 0 && !sperre.has(d) && Math.hypot(d.x - k.x - x, d.z - k.z - z) < 2.6) { b.sperren.set(d, BALLAST.ramme.sperre); gefecht.dinge.treffe(d.id, w); aus.push({ ding: d }); }
    if (gefecht.physik) gefecht.physik.stoss(k.x + x * 1.4, k.y + 0.7, k.z + z * 1.4, 2, 12, w * 0.5);
    return aus;
  }

  function seilwurf() {
    kamera.getWorldPosition(_o); kamera.getWorldDirection(_d);
    const Z = BALLAST.seil.ziehen, rob = b.ziehUhr <= 0 && b.seilUhr <= 0 ? gefecht.anvisiert(_o, _d, Z.weit, 0.07) : null;
    ziel = Ballast.ziel(haken, _o, _d, raum);
    // langsam und ein Roboter im Fadenkreuz: heranziehen; im Lauf geht das Schwingen vor
    if (rob && (!ziel || (b.tempo < 8 && k.boden))) {
      const g = rob.g; b.ziehUhr = Z.abklingen; b.seilUhr = BALLAST.seil.abklingen; bild.werfen(); klang.hakenFest();
      if (leicht(g) && S().ziehe(g, k.x, k.z, Z.tempo, 2.2 + g.a.r, k.y + 0.6)) { S().betaeube(g, 0.8 + rob.t / Z.tempo); zug = g; zug.bZug = rob.t / Z.tempo + 0.25; } else { bild.schwer(); zug = g; zug.bZug = 0.7; klang.kette(); anzeige.hinweis('Too heavy for the cable', 1.2); }
      schuss.funkenWurf(_p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), _n.set(0, 0.6, 0), 16, WARM, 7);
      return true;
    }
    if (ziel && b.anker(ziel, k)) { bild.werfen(); klang.hakenFest(); beben(0.15); spieler.fovKick = 2; schuss.funkenWurf(_p.set(b.seil.x, b.seil.y, b.seil.z), _n.set(k.x - b.seil.x, 1, k.z - b.seil.z).normalize(), 26, WARM, 8); return true; }
    return false;
  }

  const TU = {
    sprung: (e) => { klang._stoss && klang.ctx && klang._stoss(0.22, 1500, 0.22, 'bandpass', 0.7); if (e.tempo > 9) gefecht.bild.rauch.staub(k.x, k.z, 1.8, 0.6); },
    hopp: () => klang.schwung(false),
    anker: () => {}, los: (e) => { klang.schwung(e.tempo > 9); if (e.tempo > 9) beben(0.12); }, riss: () => { klang.kette(); anzeige.hinweis('Cable lost', 0.8); },
    landung: (e) => {
      klang.landung(e.welle ? 1.4 : 0.8); beben(e.welle ? 0.8 : 0.2);
      if (e.welle) { klang.erdstoss(false); welle(e.radius, e.schaden, e.stoss, ORANGE); }
    },
    wand: (e) => { klang.erdstoss(false); beben(0.6); gefecht.bild.rauch.puff(k.x - e.nx * 0.6, k.y + 1.2, k.z - e.nz * 0.6, 0.8, 0.8); schuss.funkenWurf(_p.set(k.x - e.nx * 0.5, k.y + 1.2, k.z - e.nz * 0.5), _n.set(e.nx, 0.5, e.nz), 24, WARM, 9); },
    abprall: (e) => { klang.erdstoss(false); klang.geblockt(); beben(0.55); c.halt(0.03); schuss.funkenWurf(_p.set(k.x - e.nx * 0.5, k.y + 1.2, k.z - e.nz * 0.5), _n.set(e.nx, 0.5, e.nz), 50, ORANGE, 14); gefecht.wucht(k.x, k.y + 0.8, k.z, 3.6, 45, 9, 2); },
    laden: () => klang.kette(),
    geladen: () => { if (klang.ctx) { klang._ton('triangle', 330, 660, 0.14, 0.16); klang._stoss(0.08, 2600, 0.2, 'bandpass', 4); } beben(0.1); },
    ausholen: (e) => { bild.ausholen(e.nr); klang.schwung(e.nr === 2); },
    schlag: (e) => {
      getroffen(gefecht.nahkampf(spieler.gier, e.reichweite, e.schaden, e.stoss, false, e.nr === 2 ? 4 : 2), e.nr === 2);
      if (e.welle) { klang.erdstoss(false); beben(0.45); welle(e.welle, 25, 7, ORANGE); }
    },
    nachwelle: (e) => { klang.erdstoss(false); beben(0.25); welle(e.radius, 15, 5, WARM); },
    schiene: (e) => {
      bild.schiene(e.f); klang.schwung(true); beben(0.2 + 0.5 * e.f); spieler.fovKick = 3 + 5 * e.f;
      const t = getroffen(gefecht.nahkampf(spieler.gier, e.reichweite, e.schaden, e.stoss, false, 3 + 3 * e.f), e.f > 0.6);
      if (e.f > 0.6) { klang.erdstoss(true); c.halt(t.length ? 0.07 : 0); if (t.length) b.einschlag(e.tempo); }
      // geschleudert: die ganze Straße hinunter, reißt andere mit
      for (const { g } of t) if (g.leben > 0 && g.stoss && leicht(g)) { g.stoss = { x: -Math.sin(spieler.gier) * e.stoss, z: -Math.cos(spieler.gier) * e.stoss, t: 0.4 + 0.5 * e.f }; g.k.vy = 3 + 3 * e.f; g.geworfen = 0.8; g.mit = null; }
    },
    ramme: () => { klang.ansturm(); beben(0.3); spieler.fovKick = 5; },
    sturz: () => klang.schwung(true),
    bremse: (e) => {
      bild.bremse(); if (spieler.wackeln) spieler.rueckstoss -= 0.03 + 0.05 * Math.min(1, e.tempo / 17); klang.erdstoss(e.bricht); beben(0.35 + e.tempo * 0.045); c.halt(e.bricht ? 0.06 : 0.02); if (e.bricht && c.schlagbild) c.schlagbild();
      const t = welle(e.radius, e.schaden, e.stoss, TUERKIS, e.bricht ? 4 : 2); heldenbild.ring(k.x, k.z, e.radius * 0.6, WARM, 0.4, 0.16, k.y);
      if (e.bricht) for (const g of t) S().betaeube(g, 0.8);
      if (t.length) { klang.marker(t.some((g) => g.leben <= 0)); anzeige.treffer(false, t.some((g) => g.leben <= 0)); }
      for (let i = 0; i < 10; i++) { const w = i / 10 * 6.283; schuss.funkenWurf(_p.set(k.x + Math.cos(w), k.y + 0.15, k.z + Math.sin(w)), _n.set(Math.cos(w), 0.5, Math.sin(w)), 4, WARM, 9); }
    },
    schildEnde: () => { if (klang.ctx) klang._ton('triangle', 620, 210, 0.25, 0.1); },
    rad: (e) => { klang.kette(); if (klang.ctx) klang._folge([[330, 0, 0.1], [440 + e.nr * 110, 80, 0.2]], 'triangle', 0.13); anzeige.hinweis(RADTEXT[e.id], 1.4); },
    bereit: () => { klang.superBereit(); anzeige.hinweis(handy ? 'Three flywheels – DERAILMENT ready' : 'Three flywheels – Q: DERAILMENT', 2.4); },
    ulti: () => {
      los('ulti'); klang.superkraft(); pfiff(); klang.erdstoss(true); beben(1); spieler.fovKick = 8; c.halt(0.08); if (c.schlagbild) c.schlagbild();
      anzeige.funk({ name: 'BALLAST', farbe: '#ffb21f' }, 'LAST STOP!'); welle(6, 60, 12, WARM, 4);
    },
    ultiEnde: () => { klang.superEnde(); gefecht.bild.rauch.staub(k.x, k.z, 3, 1); },
    leer: () => { klang.leer(); const f = RAEDER.filter((r) => !b.rad[r]).map((r) => ({ antrieb: 'DRIVE (keep moving fast)', einschlag: 'IMPACT (ram a robot)', traegheit: 'INERTIA (brake at speed, take hits)' })[r]); anzeige.hinweis('Missing: ' + f[0], 1.8); },
  };
  // Zugpfeife: zwei Töne, leicht verstimmt
  function pfiff() { if (klang.ctx) for (const f of [311, 370, 466]) { klang._ton('sawtooth', f, f * 1.01, 0.9, 0.05); klang._ton('triangle', f * 2, f * 2.01, 0.9, 0.05); } }
  function motor(an) {
    const v = an ? b.tempo : 0;
    klang._dauer('ballastRad', 95, 2.2, 0.05 + 0.35 * Math.min(1, v / 17), an && v > 3, 'lowpass', 0.15);
    klang._dauer('ballastPfeif', 1150, 9, 0.12 * Math.max(0, Math.min(1, (v - 9) / 10)), an && v > 9, 'bandpass', 0.15);
    klang._dauer('ballastLaden', 520, 5, 0.3 * b.ladung, an && b.laedt, 'bandpass', 0.05);
  }

  return {
    b, nahkampf: false,
    neu(ganz) { b.neu(ganz); ziel = zug = null; weg = 0; held.schirm = schirm; bild.zeige(true); },
    aufraeumen(grund) {
      motor(false);
      if (grund === 'pause') return;
      b.abbruch(); ziel = zug = null; spieler.fovPlus = 0;
      held.schildPunkte = 0; if (grund === 'wechsel') { held.schirm = null; bild.zeige(false); }
    },
    bewege(dt, vor, seit, extra) {
      const g = b.stossend ? extra && extra.filter((x) => !(x.robot && x.klein)) : extra;
      b.bewege(dt, { vor, seit, gier: spieler.gier, sprung: eingabe.war('sprung'), gesperrt: spieler.gesperrt }, k, raum, g, GRENZE);
      spieler.vx = b.vx; spieler.vz = b.vz; spieler.rennt = false;
      if (k.boden && b.tempo > 0.5) { const p = spieler.schritt_ += Math.min(12, b.tempo) * dt * 1.35; spieler.wippe = Math.sin(p * 2) * 0.04 * Math.min(1, b.tempo / 5) / 0.85; }
      return true;
    },
    schritt(dt, darf) {
      const umschalt = eingabe.war('umschalt'), knopf = eingabe.war('ausweichen'), kraft = eingabe.war('kraft'), ulti = eingabe.war('super'), schau = eingabe.war('schau'), nah = eingabe.war('nahkampf'); eingabe.war('rechts');
      if (schau) bild.ansehen();
      if (!darf) { if (hatDarf) { b.ruhe(); los('los'); } hatDarf = false; b.schritt(dt, { boden: k.boden }); }
      else {
        hatDarf = true;
        const haelt = eingabe.haelt('umschalt'), nein = () => { klang.leer(); anzeige.hinweis(b.seilUhr > 0 ? 'Cable reeling in' : 'No anchor – aim at a wall or a yellow hook', 1.1); };
        // Tastatur: halten, loslassen löst; kurz antippen lässt das Seil stehen, noch einmal tippen löst. Touch und Gamepad: antippen.
        if (knopf) { if (b.seil) los('los'); else if (!(b.touchSeil = seilwurf())) nein(); } else if (b.seil && !haelt && !b.touchSeil) { if (shiftSeit < 0.25) b.touchSeil = true; else los('los'); }
        shiftSeit += dt;
        if (umschalt) { if (b.seil) los('los'); else { versuch = 0.35; shiftSeit = 0; } b.touchSeil = false; }
        if (versuch > 0) { versuch -= dt; if (b.seil || seilwurf()) versuch = 0; else if (versuch <= 0) nein(); }
        b.schritt(dt, { feuer: eingabe.feuer, laden: eingabe.zweit, nah, bremse: kraft, ulti, boden: k.boden });
      }
      for (const e of b.ereignisse()) if (TU[e.typ]) TU[e.typ](e);
      if (zug && ((zug.bZug -= dt) <= 0 || zug.leben <= 0)) zug = null;
      // Schulterramme und Entgleisung
      rammTakt -= dt; if (!b.stossend) rammVon = null;
      if (b.stossend && rammTakt <= 0 && b.tempo > 5) {
        rammTakt = 0.05; const erst = b.ramme && !b.ramme.getroffen, w = b.rammSchaden(), g = getroffen(durchrammt(), true).map((x) => x.g);
        if (g.length) { klang.erdstoss(false); if (erst && BALLAST.karte.abriss) welle(4, w * BALLAST.karte.abriss, 12, WARM); b.gerammt(g); for (const e of b.ereignisse()) if (TU[e.typ]) TU[e.typ](e); }
      }
      // schwere Schritte, Funken unter den Sohlen bei hohem Tempo
      const v = b.tempo;
      if (k.boden && v > 1) { weg += v * dt; const lang = 1.9 + v * 0.09; if (weg > lang) { weg = 0; klang.roboSchritt(true, 22 - Math.min(10, v)); if (v > 9) beben(0.05, 0.4); } }
      if ((funke -= dt) <= 0 && k.boden && (v > 11 || b.aktiv)) { funke = b.aktiv ? 0.03 : 0.07; const s = Math.random() < 0.5 ? -1 : 1, x = b.vx / v, z = b.vz / v; schuss.funkenWurf(_p.set(k.x + x * 1.6 - z * s * 0.9, k.y + 0.08, k.z + z * 1.6 + x * s * 0.9), _n.set(-z * s * 0.5 + x * 0.3, 0.6, x * s * 0.5 + z * 0.3), b.aktiv ? 5 : 2, b.aktiv ? ORANGE : WARM, 6); }
      if (b.aktiv && (geruettelt -= dt) <= 0) { geruettelt = 0.1; beben(0.12, 0.6); }
      spieler.fovPlus = Math.min(18, Math.max(0, (v - 6) * 1.1)) - (b.laedt ? 3 * b.ladung : 0);
      motor(true);
    },
    bild(dt) {
      if (!b.seil && b.seilUhr <= 0) { kamera.getWorldPosition(_o); kamera.getWorldDirection(_d); ziel = Ballast.ziel(haken, _o, _d, raum); } else ziel = null;
      const da = gefecht.schlacht.gegner.filter((g) => g.leben > 0), chef = da.some((g) => g.boss); if (chefDa && !chef && !held.tot) bild.nachBoss = 1; chefDa = chef;
      bild.schritt(dt, b, kamera, spieler, ziel, zug, held.leben / held.max, !da.some((g) => Math.hypot(g.k.x - k.x, g.k.z - k.z) < 30));
    },
    anzeige() {
      held.schildPunkte = b.schild ? b.schild.punkte : 0;   // turquoise part of the life bar; held.schutz would make him invulnerable
      const kmh = Math.round(b.tempo * 3.6), B = BALLAST, da = RAEDER.filter((r) => b.rad[r]).length + (b.rad.antrieb ? 0 : b.antrieb * 0.99);
      return {
        munition: { zahl: kmh, einheit: ' KM/H', hitze: Math.min(1, b.tempo / B.lauf.max), marke: B.ramme.ab / B.lauf.max, stufe: b.aktiv ? 'weiss' : b.tempo >= B.ramme.ab ? 'heiss' : b.tempo > B.ramme.ab * 0.6 ? 'warm' : 'kalt' },
        chips: [{ a: b.laedt ? b.ladung : 1 - b.warte / B.schiene.pause, an: b.laedt }, { a: 1 - b.seilUhr / B.seil.abklingen, an: !!b.seil }, { a: 1 - b.bremsUhr / B.bremse.abklingen, s: b.bremsUhr, an: !!b.schild }],
        ulti: { teile: RAEDER.map((r, i) => (b.rad[r] ? 1 : i ? 0 : b.antrieb * 0.99)), voll: b.phase === 'abklingen' ? 0 : da / 3, bereit: b.bereit, aktiv: b.aktiv ? b.ultiRest / B.ulti.dauer : 0 },
        spalt: 12 + Math.min(12, b.tempo * 0.6), laedt: 0,
      };
    },
  };
}
