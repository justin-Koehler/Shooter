// Die Kräfte im Spiel: verbindet die Regeln der vier neuen Helden (helden2.js) und die Superkraft aller sieben
// mit Welt, Bild, Ton und Anzeige. Funke, Granit und Volta behalten ihre Waffen in main.js; hier kommt nur ihre Superkraft dazu.
import { VOLTA } from './volta.js';
import { FUNKE } from './funke.js';
import { GLUT } from './glutleitung.js';
import * as THREE from 'three';
import { HELDEN, FAUST, BLITZ } from './helden.js';
import { Superkraft, SUPER, Haken, HAKEN, Frost, FROST, Kurbel, KURBEL, Schatten, SCHATTEN } from './helden2.js';
import { ziele } from './schuss.js';

const V = () => new THREE.Vector3();
const GELB = [1.0, 0.78, 0.3], EIS = [0.55, 0.9, 1.0], ROT = [1.0, 0.55, 0.22], GRUEN = [0.45, 1.0, 0.68];

// c: { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, bild2, schuss, raum, lauf, blaster, faeuste, blitzK, handy }
export function baueKraefte(c) {
  const { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, bild2, schuss, raum, lauf, blaster, faeuste, blitzK, handy } = c;
  const S = gefecht.schlacht, B = gefecht.bauten;
  const superK = new Superkraft(), haken = new Haken(), frost = new Frost(), kurbel = new Kurbel(), schatten = new Schatten();
  const _o = V(), _d = V(), _r = V(), _u = V(), _m = V(), _p = V(), _q = V();
  let schadenAlt = 0, warBereit = false, takt = 0, anker = null, zugRob = null, zoomAn = false, spurUhr = 0, superHeld = null;
  const Z = { haken, frost, kurbel, schatten, superK, bauten: B, anker: null, zugRob: null, wirbel: false, sturm: false, mech: false, zeitlupe: false, gewitter: false, bergzorn: false, ueberladung: false };

  // --- Helfer
  const blick = () => { kamera.getWorldDirection(_d); _o.copy(kamera.position); _r.set(1, 0, 0).applyQuaternion(kamera.quaternion); _u.set(0, 1, 0).applyQuaternion(kamera.quaternion); return _d; };
  // Richtung mit Streuung (Halbwinkel a) – nach blick()
  const streu = (a) => { const w = Math.random() * 6.283, s = Math.sqrt(Math.random()) * a; return _p.copy(_d).addScaledVector(_r, Math.cos(w) * s).addScaledVector(_u, Math.sin(w) * s).normalize(); };
  const marker = (robot, tot, ding) => {
    if (robot) { anzeige.treffer(robot.kopf || robot.kern, tot); klang.marker(tot); }
    else if (ding) { anzeige.treffer(false, false); klang.marker(false); }
  };
  const markerListe = (L) => { if (L && L.length) { const tot = L.some((g) => g.leben <= 0); anzeige.treffer(false, tot); klang.marker(tot); } };
  // Ein Platz vor dem Helden auf dem Boden (höchstens 'weit' Meter, nicht in einer Wand)
  const vorn = (weit) => {
    const k = spieler.k, fx = -Math.sin(spieler.gier), fz = -Math.cos(spieler.gier);
    const t = raum.strahl(k.x, k.y + 1, k.z, fx, 0, fz, weit + 1, gefecht.fuhrpark.kaesten);
    const d = t ? Math.max(1.6, t.t - 1) : weit;
    return { x: k.x + fx * d, z: k.z + fz * d, y: k.y, fx, fz };
  };
  const ringe = (x, z, radius, farbe) => { heldenbild.ring(x, z, radius, farbe, 0.6, 0.1); heldenbild.ring(x, z, radius * 0.55, [farbe[0] * 1.2, farbe[1] * 1.2, farbe[2] * 1.2], 0.4, 0.18); };
  const gefriert = (g) => { klang.gefriert(); schuss.funkenWurf(_q.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), { x: 0, y: 0.5, z: 0 }, 18, EIS, 5); };

  // --- Superkraft: zünden und beenden
  let sprengung = null;
  const startSuper = (H) => {
    const k = spieler.k, sup = HELDEN[H].super;
    superHeld = H; takt = 0;
    anzeige.banner(sup.name.toUpperCase(), sup.text, 2.2, 'super'); klang.superkraft(); spieler.beben = Math.min(2, spieler.beben + 0.8);
    ringe(k.x, k.z, 7, new THREE.Color(HELDEN[H].farbe).toArray());
    if (H === 'kurbel') {
      const t = gefecht.wucht(k.x, k.y + 0.5, k.z, KURBEL.mech.stampf.radius, KURBEL.mech.stampf.schaden, 12, 3);
      ringe(k.x, k.z, KURBEL.mech.stampf.radius, ROT); klang.erdstoss(true); spieler.beben = 2.2; markerListe(t);
      kurbel.niete.neu();
    }
    if (H === 'schatten') klang.zeitlupe(true);
    if (H === 'volta' && c.volta) c.volta.wolkeAn();   // the storm cloud (main.js lets it strike)
    if (H === 'granit') {
      const fx = -Math.sin(spieler.gier), fz = -Math.cos(spieler.gier), m = { x: k.x + fx * 5, z: k.z + fz * 5 };
      sprengung = { t: GLUT.sprengung.zaehlen, m, p: [0, 1, 2].map((i) => { const a = i / 3 * Math.PI * 2; return { x: m.x + Math.cos(a) * 3, z: m.z + Math.sin(a) * 3 }; }) };
      for (const p of sprengung.p) ringe(p.x, p.z, 1.2, [1.0, 0.5, 0.12]);
    }
    if (sup.ansage) anzeige.funk({ name: HELDEN[H].name, farbe: HELDEN[H].farbe }, sup.ansage);
  };
  const endeSuper = () => {
    const H = superHeld; superHeld = null;
    held.faktor = 1; gefecht.zeitF = 1; spieler.auge = spieler.augeGrund;
    if (H === 'schatten') klang.zeitlupe(false);
    if (H) klang.superEnde();
  };

  const neu = (ganz = true) => {
    if (superHeld) endeSuper();
    if (ganz) { superK.neu(); warBereit = false; } else { superK.aktiv = 0; }
    haken.neu(); frost.neu(); kurbel.neu(); schatten.neu();
    schadenAlt = S.schadenSumme; anker = null; zugRob = null; zoomAn = false; takt = 0;
    spieler.zug = null; spieler.tempoF = 1; spieler.rutscht = false; spieler.fovPlus = 0; spieler.auge = spieler.augeGrund; eingabe.zoomF = 1;
    held.faktor = 1; gefecht.zeitF = 1; gefecht.blind = null;
    B.leeren(); bild2.leise(); klang.froststrahl(false); klang.zeitlupe(false);
    Object.assign(Z, { anker: null, zugRob: null, wirbel: false, sturm: false, mech: false, zeitlupe: false, gewitter: false, bergzorn: false, ueberladung: false });
    anzeige.zustand({});
  };
  // Pause, Tod: Dauertöne aus, Zielfernrohr weg
  const leise = () => { klang.froststrahl(false); bild2.leise(); eingabe.zoomF = 1; };

  // --- je Runde
  const schritt = (dt, darf, H) => {
    const k = spieler.k, frei = lauf.art === 'frei';
    if (HELDEN[H].mass) { schadenAlt = S.schadenSumme; superK.ladung = 0; spieler.tempoF = 1; if (!superHeld) held.faktor = 1; if (H !== 'funke') return; }   // das Trio lädt selbst (heldenspiel.js, funke.js)
    const neuH = H !== 'funke' && H !== 'granit' && H !== 'volta', q = H !== 'funke' && eingabe.war('super');   // Funkes Q: main.js
    // die alten drei lesen Rechtsklick, C und R selbst (main.js); bei den neuen hier
    const rechts = neuH ? eingabe.war('rechts') : false, cT = neuH ? eingabe.war('ausweichen') : false, rT = neuH ? eingabe.war('nachladen') : false;

    // Superkraft: lädt durch ausgeteilten Schaden
    const sum = S.schadenSumme;
    // Bibel: Funke lädt durch Volltreffer, Granit durch geblockten Schaden (beides main.js), Volta durch Treffer aus der Luft
    if (sum > schadenAlt && H !== 'funke' && H !== 'granit' && H !== 'volta') superK.laden(sum - schadenAlt);
    if (sum > schadenAlt && H === 'volta') superK.laden((sum - schadenAlt) * VOLTA.wolke.lade);   // player (9 Dec): her storm is harder to get
    schadenAlt = sum;
    // Funke has no Q (Justin, 9 Dec): his flamethrower is the white heat of the rifle. The others charge in free mode.
    if (H === 'funke') superK.ladung = 0;
    else if (frei && superK.aktiv <= 0) superK.ladung = Math.min(SUPER.voll, superK.ladung + 8 * dt);
    for (const e of superK.schritt(dt, H === 'funke' || H === 'volta' ? 0 : undefined)) if (e.typ === 'ende') endeSuper();   // Funke and Volta earn it, time alone gives nothing extra
    if (H !== 'funke' && superK.bereit && !warBereit) { klang.superBereit(); anzeige.hinweis(`${HELDEN[H].super.name} ready – ${handy ? 'SUPER' : 'Q'}`, 2.2); }
    warBereit = superK.bereit;
    if (q && !darf) eingabe.halte('super');   // vorgemerkt
    if (q && darf && H !== 'funke') { if (superK.zuende(HELDEN[H].super.dauer)) startSuper(H); else klang.leer(); }
    const an = superK.aktiv > 0 && superHeld === H;
    Z.ueberladung = an && H === 'funke'; Z.bergzorn = an && H === 'granit'; Z.gewitter = an && H === 'volta';
    Z.wirbel = an && H === 'haken'; Z.sturm = an && H === 'frost'; Z.mech = an && H === 'kurbel'; Z.zeitlupe = an && H === 'schatten';
    takt -= dt;
    let tempoF = 1;

    // --- Superkräfte, die jede Runde wirken
    // Granit: Kontrollierte Sprengung – drei Ladungen, 3-2-1, dann hebt es alles aus dem Feld
    if (Z.bergzorn && sprengung) {
      const vorher = Math.ceil(sprengung.t); sprengung.t -= dt; const jetzt = Math.ceil(sprengung.t);
      if (jetzt !== vorher && jetzt > 0) { anzeige.hinweis(['', 'ONE', 'TWO', 'THREE'][jetzt], 0.9); klang.warnung(0); for (const p of sprengung.p) ringe(p.x, p.z, 1.2, [1.0, 0.5, 0.12]); }
      if (sprengung.t <= 0) {
        const G2 = GLUT.sprengung, m = sprengung.m;
        const t = gefecht.wucht(m.x, 0.6, m.z, G2.radius, G2.schaden, G2.stoss, 4);
        for (const p of sprengung.p) { ringe(p.x, p.z, G2.radius * 0.6, [1.0, 0.45, 0.1]); schuss.funkenWurf(_q.set(p.x, 0.4, p.z), { x: 0, y: 1, z: 0 }, 40, [1.0, 0.55, 0.15], 14); }
        heldenbild.erdstoss(m.x, m.z, G2.radius, true); klang.explosion(Math.hypot(m.x - k.x, m.z - k.z), 3); spieler.beben = 2.4;
        markerListe(t); sprengung = null;
      }
    }
    // Volta: Dunkle Minute – der Block ohne Strom: die Roboter verlieren ihren Takt, ihre Energie geht nicht aus
    // Volta's storm cloud strikes in main.js (volta.js)
    anzeige.dunkel(false);
    if (Z.wirbel) {
      held.faktor = HAKEN.wirbel.ruestung; tempoF *= HAKEN.wirbel.tempoF;
      if (takt <= 0) {
        takt = HAKEN.wirbel.takt;
        const t = gefecht.wucht(k.x, k.y + 1, k.z, HAKEN.wirbel.radius, HAKEN.wirbel.schaden, 6, 1.5);
        if (t.length) { klang.faust(false); markerListe(t); spieler.beben = Math.min(1.2, spieler.beben + 0.2); }
        klang.schwung(true);
      }
    }
    if (Z.sturm) {
      if (takt <= 0) {
        takt = FROST.sturm.takt;
        let n = 0;
        for (const g of S.gegner) {
          if (g.leben <= 0 || Math.hypot(g.k.x - k.x, g.k.z - k.z) > FROST.sturm.radius) continue;
          S.treffe(g, FROST.sturm.schaden, false, false, 0.5); n++;
          if (S.kuehle(g, FROST.sturm.kuehlt)) gefriert(g);
        }
        if (n && Math.random() < 0.4) anzeige.treffer(false, false);
      }
    }
    if (Z.mech) { held.faktor = KURBEL.mech.ruestung; spieler.auge = 2.4; tempoF *= 0.92; }
    if (Z.zeitlupe) gefecht.zeitF = SCHATTEN.zeit.faktor;

    // --- Haken
    if (H === 'haken') {
      const ev = haken.schritt(dt, { feuer: darf && eingabe.feuer, nachladen: darf && rT, greif: darf && rechts, zug: darf && cT });
      for (const e of ev) {
        if (e.typ === 'schuss') {
          blick(); gefecht.zielhilfe(_o, _d, 0.1);
          const F = HAKEN.flinte, von = bild2.muendung(kamera, _m);
          const abfall = (w) => e.schaden * (w <= F.nah ? 1 : w >= F.fern ? F.fernF : 1 - (1 - F.fernF) * (w - F.nah) / (F.fern - F.nah));
          let rob = null, tot = false, ding = false;
          for (let i = 0; i < e.kugeln; i++) {
            const z = gefecht.feuer(_o, streu(e.streu), abfall, { ohneHilfe: true, stoss: F.stoss, farbe: GELB, wucht: 0.6 });
            bild2.spur(von, z.punkt, 'gelb', 0.07, 0.75);
            if (z.normale) { schuss.funkenWurf(z.punkt, z.normale, 3, GELB, 4); if (i % 3 === 0) schuss.fleck(z.punkt, z.normale, 0.55); }
            if (z.robot) { if (!rob || z.robot.kopf || z.robot.kern) rob = z.robot; tot = tot || z.tot; } else if (z.ding) ding = true;
          }
          marker(rob, tot, ding);
          bild2.kick(1.5, GELB); spieler.rueckstoss += 0.05; spieler.gier += (Math.random() - 0.5) * 0.01; klang.flinte();
        }
        else if (e.typ === 'laden') klang.nachladen();
        else if (e.typ === 'greifWurf') {
          blick();
          const G = HAKEN.greif, rob = gefecht.anvisiert(_o, _d, G.weit, 0.04), z = ziele(raum, _o, _d, G.weit, gefecht.extra);
          let p = null, fest = null;
          if (rob && rob.t <= z.t + 0.5) { const g = rob.g; p = new THREE.Vector3(g.k.x, g.k.y + g.a.h * 0.7, g.k.z); fest = p.clone(); }
          else if (z.normale) {
            p = z.punkt.clone(); fest = z.punkt.clone();
            if (z.kasten && Math.abs(z.normale.y) < 0.5 && z.kasten.y1 - p.y < 8) { fest.y = z.kasten.y1; p.y = z.kasten.y1 + 1.5; p.x -= z.normale.x * 1.3; p.z -= z.normale.z * 1.3; }   // nah an der Dachkante: hinauf aufs Dach
            else if (z.normale.y > 0.5) p.y += 1.1;
          }
          const weit = p ? p.distanceTo(_o) : 0;
          if (p && weit > 3.5) { haken.haenge(weit); spieler.zug = { x: p.x, y: p.y, z: p.z, tempo: G.tempo }; spieler.zugSteht = 0; anker = fest; klang.hakenFest(); }
          else { haken.haenge(0); bild2.ketteKurz(_q.copy(_o).addScaledVector(_d, Math.min(G.weit, 26))); klang.kette(); }
        }
        else if (e.typ === 'greifEnde') { spieler.zug = null; anker = null; }
        else if (e.typ === 'zugWurf') {
          blick();
          const Zg = HAKEN.zug, t = gefecht.anvisiert(_o, _d, Zg.weit, 0.12);
          klang.kette();
          if (!t) { haken.zugTraf(false); bild2.ketteKurz(_q.copy(_o).addScaledVector(_d, 20)); }
          else {
            const g = t.g;
            haken.zugTraf(true);
            S.treffe(g, Zg.schaden, false, false, 2);
            if (g.leben > 0) {
              if (S.ziehe(g, k.x, k.z, Zg.tempo, 2.3 + g.a.r, k.y + 1)) S.betaeube(g, Zg.starr + t.t / Zg.tempo);
              else anzeige.hinweis('Too heavy for the chain', 1.4);
            }
            zugRob = { g, rest: t.t / Zg.tempo + 0.3 };
            marker({ kopf: false, kern: false }, g.leben <= 0);
          }
        }
      }
      // angekommen oder hängen geblieben: der Haken löst sich
      if (haken.zieht > 0 && !spieler.zug) haken.zieht = Math.min(haken.zieht, 0.0005);
      if (zugRob) { zugRob.rest -= dt; if (zugRob.rest <= 0 || zugRob.g.leben <= 0) zugRob = null; }
      Z.anker = haken.zieht > 0 ? anker : null; Z.zugRob = zugRob ? zugRob.g : null;
      spieler.fovPlus = haken.zieht > 0 ? 9 : 0;
    }

    // --- Frost
    else if (H === 'frost') {
      const F = FROST;
      const ev = frost.schritt(dt, { feuer: darf && eingabe.feuer, zapfen: darf && rechts, bahn: darf && cT, wand: darf && rT });
      for (const e of ev) {
        if (e.typ === 'frost') {
          blick();
          const L = gefecht.kegel(_o, _d, F.strahl.weit, F.strahl.winkel + (handy ? 0.07 : 0));
          for (const g of L) {
            S.treffe(g, e.schaden, false, false, 0.3);
            if (S.kuehle(g, e.kuehlt * (g.art === 'brecher' ? 0.6 : 1))) gefriert(g);
          }
          if (L.length) { if (L.some((g) => g.leben <= 0)) { anzeige.treffer(false, true); klang.marker(true); } else if (Math.random() < 0.3) anzeige.treffer(false, false); }
          else { const z = ziele(raum, _o, _d, F.strahl.weit, gefecht.extra); if (z.kasten && z.kasten.ding) { gefecht.dinge.treffe(z.kasten.ding, e.schaden); anzeige.treffer(false, false); } }
        }
        else if (e.typ === 'leer') klang.leer();
        else if (e.typ === 'zapfen') {
          blick();
          let splitter = false;
          const von = bild2.muendung(kamera, _m);
          const z = gefecht.feuer(_o, _d, (w, t) => { if (t && t.g.frost) splitter = true; return e.schaden * (t && t.g.frost ? F.zapfen.eisF : 1); }, { farbe: EIS, stoss: 6, wucht: 2.5 });
          bild2.spur(von, z.punkt, 'eis', 0.16, 2.2);
          if (z.normale) { schuss.funkenWurf(z.punkt, z.normale, 14, EIS, 5); schuss.fleck(z.punkt, z.normale, 0.7); }
          if (splitter) {
            // Gefrorenes zersplittert: Splitter treffen auch die Nachbarn
            schuss.funkenWurf(z.punkt, { x: 0, y: 0.6, z: 0 }, 46, EIS, 11); klang.klirr();
            gefecht.wucht(z.punkt.x, z.punkt.y, z.punkt.z, 4.5, 34, 5, 1);
            heldenbild.ring(z.punkt.x, z.punkt.z, 4.5, EIS, 0.4, 0.14);
            spieler.beben = Math.min(1.2, spieler.beben + 0.3);
          }
          marker(z.robot, z.tot, z.ding);
          bild2.kick(1.1, EIS); spieler.rueckstoss += 0.02; klang.zapfen();
        }
        else if (e.typ === 'bahn') { spieler.rutscht = true; klang.eisbahn(); spurUhr = 0; }
        else if (e.typ === 'bahnEnde') spieler.rutscht = false;
        else if (e.typ === 'wand') {
          const p = vorn(7.5);
          B.wand(p.x, p.z, spieler.gier, p.y);
          klang.eiswand(); spieler.beben = Math.min(1.2, spieler.beben + 0.3);
          schuss.funkenWurf(_q.set(p.x, p.y + 0.4, p.z), { x: 0, y: 1, z: 0 }, 30, EIS, 7);
        }
      }
      if (frost.rutscht > 0) {
        tempoF *= F.bahn.tempoF;
        spurUhr -= dt;
        if (spurUhr <= 0 && k.boden) { spurUhr = 0.04; bild2.eisSpur(k.x, k.y, k.z, spieler.gier); }
      }
      klang.froststrahl(frost.strahlt);
      spieler.fovPlus = frost.rutscht > 0 ? 8 : 0;
    }

    // --- Kurbel
    else if (H === 'kurbel') {
      const K = KURBEL;
      const ev = kurbel.schritt(dt, { feuer: darf && eingabe.feuer, nachladen: darf && rT, geschuetz: darf && rechts, mine: darf && cT, mech: Z.mech });
      for (const e of ev) {
        if (e.typ === 'schuss') {
          blick();
          const z = gefecht.feuer(_o, streu(e.streu + Math.min(0.02, spieler.tempo * 0.0016)), e.schaden, { farbe: ROT });
          bild2.spur(bild2.muendung(kamera, _m), z.punkt, 'rot', 0.06, 0.9);
          if (z.normale) { schuss.funkenWurf(z.punkt, z.normale, 5, ROT, 4); schuss.fleck(z.punkt, z.normale, 0.5); }
          marker(z.robot, z.tot, z.ding);
          bild2.kick(0.55, ROT); spieler.rueckstoss += 0.007; spieler.gier += (Math.random() - 0.5) * 0.003; klang.niete();
        }
        else if (e.typ === 'laden') klang.nachladen();
        else if (e.typ === 'geschuetz') { const p = vorn(3.4); B.geschuetz(p.x, p.z, p.y); B.turm.gier = spieler.gier; klang.aufbau(); schuss.funkenWurf(_q.set(p.x, p.y + 0.5, p.z), { x: 0, y: 1, z: 0 }, 16, ROT, 5); }
        else if (e.typ === 'mine') { const p = vorn(5.5); B.mine(p.x, p.z, p.y); klang.mine(); }
        else if (e.typ === 'kanone') {
          blick();
          const z = gefecht.feuer(_o, streu(0.012), e.schaden, { farbe: ROT, stoss: 3, wucht: 2 });
          bild2.spur(bild2.muendung(kamera, _m, e.seite), z.punkt, 'rot', 0.09, 2.4);
          gefecht.wucht(z.punkt.x, z.punkt.y, z.punkt.z, K.mech.flaeche, K.mech.flaechenSchaden, 3, 1);
          schuss.funkenWurf(z.punkt, z.normale || { x: 0, y: 0.6, z: 0 }, 16, ROT, 8);
          if (z.normale) schuss.fleck(z.punkt, z.normale, 1.3);
          heldenbild.wuchtLicht.position.copy(z.punkt); heldenbild.wuchtLicht.intensity = Math.max(heldenbild.wuchtLicht.intensity, 40);
          marker(z.robot, z.tot, z.ding);
          bild2.kick(1.2, ROT, e.seite); spieler.rueckstoss += 0.012; spieler.beben = Math.min(0.9, spieler.beben + 0.12); klang.kanone();
        }
      }
      // Reparaturdrohne: flickt, sobald kurz Ruhe ist
      Z.flickt = !frei && !held.tot && held.ruhe > K.drohne.ruhe && held.leben < held.max;
      if (Z.flickt) held.heile(K.drohne.heilt * dt);
      spieler.fovPlus = 0;
    }

    // --- Schatten
    else if (H === 'schatten') {
      const G = SCHATTEN;
      if (handy && rechts) zoomAn = !zoomAn;
      const zoom = darf && (handy ? zoomAn : eingabe.zweit);
      const ev = schatten.schritt(dt, { feuer: darf && eingabe.feuer, nachladen: darf && rT, zoom, tarn: darf && cT });
      for (const e of ev) {
        if (e.typ === 'schuss') {
          blick();
          const z = gefecht.feuer(_o, streu(e.streu + (e.zoom ? 0 : Math.min(0.03, spieler.tempo * 0.003))), e.schaden, { farbe: GRUEN, stoss: 8, wucht: 3 });
          bild2.spur(bild2.muendung(kamera, _m), z.punkt, 'gruen', 0.32, 2.6);
          if (z.normale) { schuss.funkenWurf(z.punkt, z.normale, 18, GRUEN, 7); schuss.fleck(z.punkt, z.normale, 1); }
          marker(z.robot, z.tot, z.ding);
          bild2.kick(2, GRUEN); spieler.rueckstoss += e.zoom ? 0.035 : 0.06; klang.gewehr();
          if (e.ausTarnung && z.robot) anzeige.hinweis('Ambush', 0.9);
        }
        else if (e.typ === 'laden') klang.nachladen();
        else if (e.typ === 'tarn') {
          gefecht.blind = { x: k.x, y: k.y, z: k.z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, falsch: true };
          B.koederAn(k.x, k.y, k.z, spieler.gier, e.dauer + 0.2);
          klang.tarnung(true);
        }
        else if (e.typ === 'tarnEnde') {
          gefecht.blind = null;
          const b = B.koederAus();
          if (b) { markerListe(gefecht.koederPlatzt(b)); ringe(b.x, b.z, G.koeder.radius, GRUEN); }
          klang.tarnung(false);
        }
      }
      if (schatten.getarnt) tempoF *= G.tarn.tempoF;
      spieler.fovPlus = schatten.zoom ? -41 : 0;
      eingabe.zoomF = schatten.zoom ? 0.4 * eingabe.empfZiel : 1;
    }

    spieler.tempoF = tempoF;
    if (!an && !superHeld) { held.faktor = 1; }
    anzeige.zustand({ zoom: H === 'schatten' && schatten.zoom, getarnt: H === 'schatten' && schatten.getarnt, zeitlupe: Z.zeitlupe, sturm: Z.sturm, mech: Z.mech, super: an });
  };

  // Was das Gefecht meldet (Geschütz, Minen, Eiswand, Köder)
  const ereignis = (e) => {
    if (e.typ === 'gSchuss') {
      const g = e.g;
      bild2.spur(_q.set(e.von.x, e.von.y, e.von.z), _p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), 'rot', 0.06, 0.8);
      schuss.funkenWurf(_p, { x: 0, y: 0.5, z: 0 }, 3, ROT, 4);
      bild2.turmFeuer(); klang.turmSchuss(Math.hypot(e.von.x - spieler.k.x, e.von.z - spieler.k.z));
      if (e.tot) { anzeige.treffer(false, true); klang.marker(true); }
    }
    else if (e.typ === 'gWeg') { schuss.funkenWurf(_q.set(e.x, e.y + 0.8, e.z), { x: 0, y: 1, z: 0 }, 20, ROT, 5); klang.abbau(); }
    else if (e.typ === 'mineBumm') { ringe(e.x, e.z, e.radius, ROT); markerListe(e.getroffen); }
    else if (e.typ === 'wandWeg') { const w = e.w; schuss.funkenWurf(_q.set(w.x, w.y + 1.5, w.z), { x: 0, y: 0.3, z: 0 }, 36, EIS, 6); klang.klirr(0.5); }
    else if (e.typ === 'koederBumm') { ringe(e.x, e.z, SCHATTEN.koeder.radius, GRUEN); markerListe(e.getroffen); }
  };

  // --- Zuschläge für die alten drei Helden (main.js fragt hier nach)
  // Impulsblaster: voller Schaden bis 22 m, dann Abfall bis 55 % bei 50 m
  const funkeSchaden = () => { const b = FUNKE.gewehr.schaden * (c.brenner ? c.brenner.faktor : 1); return (w) => b * (w <= 22 ? 1 : w >= 50 ? 0.55 : 1 - 0.45 * (w - 22) / 28); };   // Hitze: bis +60 %
  // Granit im Bergzorn: jeder Schlag schickt eine Druckwelle hinterher
  const granitSchlag = (e) => {
    return;   // Bergzorn gibt es nach der Bibel nicht mehr (Überkraft ist jetzt die Kontrollierte Sprengung)
    const k = spieler.k, fx = -Math.sin(spieler.gier), fz = -Math.cos(spieler.gier), x = k.x + fx * 3.5, z = k.z + fz * 3.5;
    const t = gefecht.wucht(x, k.y + 0.8, z, 6.5, e.nr === 2 ? 70 : 45, 9, 2.5);
    ringe(x, z, 6.5, [1.0, 0.5, 0.12]); klang.erdstoss(false); spieler.beben = Math.min(1.8, spieler.beben + 0.5);
    markerListe(t);
  };

  // --- für die Anzeige
  const ab = (uhr, voll) => 1 - Math.min(1, Math.max(0, uhr / voll));
  // je Fähigkeit: { a: 0..1 (1 = bereit), an: läuft gerade, n: Stückzahl }
  const chips = (H) => {
    if (H === 'funke') {
      const b = c.brenner; if (!b) return [{ a: 1 }, { a: 1 }, { a: 1 }];
      const R = FUNKE.rutschen, F = FUNKE.flasche, tank = b.reserveWeg < F.reserve || b.flaschenUhr <= 0;
      return [{ a: b.ueberhitzt ? ab(b.ablassUhr, FUNKE.ablassen.abklingen) : Math.min(0.99, b.stufen / FUNKE.ablassen.ab), s: b.ueberhitzt ? b.ablassUhr : 0, ruhig: b.stufen < 0.5 },
        { a: tank ? 1 : ab(b.flaschenUhr, F.abklingen), s: tank ? 0 : b.flaschenUhr, n: F.reserve ? (b.flaschenUhr <= 0 ? 1 : 0) + F.reserve - b.reserveWeg : undefined, max: F.reserve ? 1 + F.reserve : undefined, t: ab(b.flaschenUhr, F.abklingen) },
        { a: b.ladungen > 0 ? 1 : ab(b.rutschUhr, R.laden), s: b.ladungen > 0 ? 0 : b.rutschUhr, an: !!spieler.slide, n: b.ladungen, max: R.ladungen, t: ab(b.rutschUhr, R.laden) }];
    }
    if (H === 'granit') return [{ a: held.erschoepft ? 0.2 : 1, an: faeuste.block }, { a: ab(faeuste.ansturmUhr, FAUST.ansturm.abklingen), an: faeuste.ansturm > 0 }, { a: ab(faeuste.erdUhr, FAUST.erdstoss.abklingen) }];
    if (H === 'volta') { const v = c.volta; return v ? [{ a: ab(v.sprungUhr, VOLTA.sprung.abklingen), an: v.imSprung }, { a: v.stab ? 1 : ab(v.stabUhr, VOLTA.stab.abklingen), an: !!v.stab }] : []; }
    if (H === 'haken') return [{ a: ab(haken.greifUhr, HAKEN.greif.abklingen), an: haken.zieht > 0 }, { a: ab(haken.zugUhr, HAKEN.zug.abklingen) }];
    if (H === 'frost') return [{ a: ab(frost.zapfenUhr, FROST.zapfen.abklingen) }, { a: ab(frost.bahnUhr, FROST.bahn.abklingen), an: frost.rutscht > 0 }, { a: ab(frost.wandUhr, FROST.wand.abklingen) }];
    if (H === 'kurbel') return [{ a: ab(kurbel.geschuetzUhr, KURBEL.geschuetz.abklingen), an: !!B.turm }, { a: kurbel.minen > 0 ? 1 : kurbel.minenUhr / KURBEL.mine.nachschub, n: kurbel.minen }];
    return [{ a: 1, an: schatten.zoom }, { a: ab(schatten.tarnUhr, SCHATTEN.tarn.abklingen), an: schatten.getarnt }];
  };
  // Munition oder Energie der neuen Helden: { zahl, knapp, balken (0..1) }
  const munition = (H) => {
    const mag = (m, knapp) => ({ zahl: String(m.magazin), knapp: m.magazin <= knapp, balken: m.laedt ? 1 - m.rest / m.ladezeit : 0 });
    if (H === 'haken') return mag(haken.flinte, 1);
    if (H === 'frost') return { zahl: String(Math.round(frost.energie)), knapp: frost.leer, balken: frost.energie / FROST.max };
    if (H === 'kurbel') return Z.mech ? { zahl: '∞', knapp: false, balken: superK.aktiv / superK.dauer } : mag(kurbel.niete, 8);
    return mag(schatten.gewehr, 1);
  };
  // Fortschritt des Nachladens 0..1 (bewegt die Waffe)
  const laedt = (H) => {
    const m = H === 'haken' ? haken.flinte : H === 'kurbel' ? (Z.mech ? null : kurbel.niete) : H === 'schatten' ? schatten.gewehr : null;
    return m && m.laedt ? 1 - m.rest / m.ladezeit + 0.001 : 0;
  };
  const spalt = (H) => (H === 'haken' ? 17 : H === 'frost' ? 10 + (frost.strahlt ? 3 : 0) : H === 'kurbel' ? (Z.mech ? 12 : 7 + Math.min(8, spieler.tempo * 0.8)) : schatten.zoom ? 1 : 6 + Math.min(12, spieler.tempo * 1.2));

  return { superK, haken, frost, kurbel, schatten, Z, neu, leise, schritt, ereignis, funkeSchaden, granitSchlag, chips, munition, laedt, spalt };
}
