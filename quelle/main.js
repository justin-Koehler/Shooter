// Heldenstadt – Start, die Modi (Menü, Kampagne, Wellen, freies Erkunden) und die Hauptschleife.
import * as THREE from 'three';
import { zufall } from './zufall.js';
import { baueTexturen } from './texturen.js';
import { baueMaterial, G } from './material.js';
import { baueWelt } from './welt.js';
import { vorlagen } from './strasse.js';
import { ladeGlb, flach } from './modelle.js';
import MODELLDATEN from './_modelldaten.js';
import { Raum } from './kollision.js';
import { Verkehr, ampelPhase } from './verkehr.js';
import { Fuhrpark } from './autos.js';
import { Himmel, ZEITEN } from './himmel.js';
import { Bild } from './bild.js';
import { Eingabe } from './eingabe.js';
import { Spieler } from './spieler.js';
import { STUFEN, naechsteStufe, startStufe } from './stufen.js';
import { Wetter } from './wetter.js';
import { Luft } from './luft.js';
import { Blaster } from './blaster.js';
import { Schuss } from './schuss.js';
import { Klang } from './klang.js';
import { Gefecht } from './gefecht.js';
import { Anzeige, winkelZu } from './anzeige.js';
import { Menue } from './menue.js';
import { Wellen, welle as wellenPlan, punkteFuer } from './wellen.js';
import { Kampagne } from './kampagne.js';
import { MISSIONEN, SPRECHER, KAPITEL } from './kampagne_daten.js';

const $ = (id) => document.getElementById(id);
const url = new URLSearchParams(location.search);
const warte = () => new Promise((r) => setTimeout(r, 0));
// Der Speicher des Browsers kann fehlen oder gesperrt sein (eingebettete Seiten): dann geht es ohne.
const merk = {
  hol(k) { try { return localStorage.getItem('heldenstadt.' + k); } catch (e) { return null; } },
  setz(k, v) { try { localStorage.setItem('heldenstadt.' + k, v); } catch (e) { /* ohne Speicher weiter */ } },
};

function melde(text, anteil) {
  $('lade-text').textContent = text;
  $('lade-balken').style.width = Math.round(anteil * 100) + '%';
}
function fehler(e) {
  console.error(e);
  $('fehler').style.display = 'flex';
  $('fehler-text').textContent = String(e && e.message ? e.message : e);
  window.__fehler = String(e);
  window.__bereit = true;
}

async function start() {
  const canvas = $('bild');
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe) throw new Error('Dieser Browser kann kein WebGL 2. Bitte einen aktuellen Browser benutzen.');
  const handy = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches);
  let stufe = url.get('stufe') || merk.hol('stufe') || startStufe({ handy, kerne: navigator.hardwareConcurrency, speicher: navigator.deviceMemory });
  if (!STUFEN[stufe]) stufe = 'mittel';
  const S = STUFEN[stufe];
  document.body.classList.toggle('handy', handy);

  melde('Leinwand vorbereiten …', 0.05); await warte();
  const bild = new Bild(canvas);
  const scene = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.12, 3200);
  scene.add(kamera);

  melde('Texturen malen …', 0.12); await warte();
  const T = baueTexturen(S.texturHoch, Math.min(S.aniso, bild.r.capabilities.getMaxAnisotropy()));
  const M = baueMaterial(T);

  melde('Modelle laden …', 0.3); await warte();
  const lade = (n) => (MODELLDATEN[n] ? ladeGlb(MODELLDATEN[n]) : Promise.resolve(null)).catch((e) => { throw new Error(`Modell ${n} ist beschädigt: ${e.message}`); });
  const [mStadt, mAutos, mKampf, mWaffe, mFassade, mNeon] = await Promise.all(['stadt', 'autos', 'kampf', 'waffe', 'fassade', 'neon'].map(lade));
  const V = vorlagen();
  if (mStadt) for (const n in mStadt) V[n] = flach(mStadt[n]);
  if (mNeon) for (const n in mNeon) V[n] = flach(mNeon[n]);

  melde('Stadt bauen …', 0.45); await warte();
  let kit = null;
  if (mFassade) { kit = {}; for (const n in mFassade) kit[n] = flach(mFassade[n]); }
  const W = baueWelt(scene, T, M, V, { fern: S.fern, kit });

  melde('Verkehr …', 0.75); await warte();
  const r = zufall(99);
  const verkehr = new Verkehr(W.spuren, r, { dichte: mAutos ? S.verkehr : 0 });
  const fuhrpark = new Fuhrpark(scene, mAutos || {}, M, mAutos ? W.parken : [], verkehr, r, W, W.koll);
  const raum = new Raum(W.koll);

  melde('Licht …', 0.88); await warte();
  const himmel = new Himmel(scene, bild.r, M, G);
  himmel.sichtweite = S.sichtweite;
  himmel.schatten(S.schatten);
  let zeit = url.get('zeit') || 'abend';
  if (!ZEITEN[zeit]) zeit = 'abend';
  himmel.setze(zeit);
  const blaster = new Blaster(), klang = new Klang();
  const schuss = new Schuss(scene, mWaffe, M);
  bild.vorn = { scene: schuss.szene, kamera: schuss.kamera, groesse: (w, h) => schuss.groesse(w, h) };
  bild.setze(stufe, scene, kamera);
  const wetter = new Wetter(zufall(Date.now() % 100000));
  if (url.get('wetter')) { wetter.erzwinge(url.get('wetter')); if (url.get('wetter') === 'regen') { wetter.regen = wetter.ziel; wetter.nass = 1; } wetter.rest = 1e9; }
  const luft = new Luft(scene, W.lichter, { viele: stufe === 'hoch' ? 1 : stufe === 'mittel' ? 0.6 : 0.3 });

  const eingabe = new Eingabe(canvas);
  const spieler = new Spieler(kamera, raum, eingabe);
  eingabe.empf = parseFloat(merk.hol('empf')) || 1;
  klang.laut(merk.hol('laut') === null ? 0.7 : parseFloat(merk.hol('laut')) || 0);
  const anzeige = new Anzeige();
  const gefecht = new Gefecht({ scene, raum, modelle: mKampf || {}, M, schuss, klang, fuhrpark, spieler, kamera, r: zufall(Date.now() % 1000000), handy });
  const held = gefecht.held, schlacht = gefecht.schlacht;

  // Was gerade läuft: 'menue', 'frei', 'wellen' oder 'kampagne'
  const lauf = { art: 'menue', pause: false, pauseSeit: 0, tot: 0, wellen: null, punkte: 0, roboter: 0, kampagne: null, marke: null, siegUhr: 0 };
  const spiel = { scene, kamera, bild, himmel, wetter, luft, blaster, schuss, klang, spieler, verkehr, fuhrpark, raum, W, M, T, eingabe, gefecht, anzeige, lauf, zeit, stufe, uhr: 0, modelle: { stadt: mStadt, autos: mAutos, kampf: mKampf } };
  window.__spiel = spiel;

  addEventListener('resize', () => bild.groesse());

  const setzeZeit = (n) => { if (!ZEITEN[n] || n === spiel.zeit) return; spiel.zeit = n; himmel.setze(n); $('k-zeit').textContent = ZEITEN[n].name; };
  const naechsteZeit = () => { const n = Object.keys(ZEITEN); setzeZeit(n[(n.indexOf(spiel.zeit) + 1) % n.length]); };
  $('k-zeit').textContent = ZEITEN[zeit].name;
  $('k-zeit').onclick = naechsteZeit;
  const setzeStufe = (n) => { if (!STUFEN[n]) return; spiel.stufe = n; himmel.schatten(STUFEN[n].schatten); bild.setze(n, scene, kamera); $('k-stufe').textContent = 'Grafik: ' + n; merk.setz('stufe', n); };
  const naechsteStufeVon = () => { const n = Object.keys(STUFEN); setzeStufe(n[(n.indexOf(spiel.stufe) + 1) % n.length]); };
  $('k-stufe').textContent = 'Grafik: ' + stufe;
  $('k-stufe').onclick = naechsteStufeVon;

  // Wie hart die Roboter treffen: Einstellung × Gerät × Fortschritt (frühe Kapitel und Wellen sind milder)
  const SCHWER = { leicht: 0.6, normal: 1, schwer: 1.45 }, KAPITEL_STAERKE = [0.55, 0.7, 0.8, 0.9, 1, 1];
  spiel.schwer = SCHWER[merk.hol('schwer')] ? merk.hol('schwer') : 'normal';
  const staerke = () => {
    let f = SCHWER[spiel.schwer] * (handy ? 0.8 : 1);
    if (lauf.wellen) f *= 0.7 + 0.04 * Math.max(0, lauf.wellen.welle - 1);
    else if (lauf.kampagne && lauf.kampagne.aktuell) f *= KAPITEL_STAERKE[lauf.kampagne.aktuell.kapitel - 1] || 1;
    return f;
  };
  const kampagneStand = () => Math.max(0, Math.min(MISSIONEN.length, parseInt(merk.hol('kampagne') || '0', 10) || 0));
  const vollesMagazin = () => Object.assign(blaster, { magazin: blaster.groesse, rest: 0, warte: 0, streuung: 0 });

  // Die Kampagne spricht nur über diese schmale Schnittstelle mit dem Spiel.
  const welt = {
    ort: () => spieler.k,
    lebend: () => gefecht.lebend(),
    setze: (art, x, z, opt) => gefecht.setze(art, x, z, opt),
    plaetze: (n, um, min, max) => gefecht.plaetze(n, um, min, max),
    raeume: () => gefecht.raeume(),
    objekt: (typ, x, z, leben) => gefecht.objekt(typ, x, z, leben),
    objektLebt: (id) => gefecht.dinge.lebt(id),
    sammler: (typ, x, z) => gefecht.sammler(typ, x, z),
    gesammelt: (id) => gefecht.dinge.gesammelt(id),
    funk: (wer, text) => { anzeige.funk(SPRECHER[wer] || { name: wer }, text); klang.funk(); },
    ziel: (text) => anzeige.ziel(text),
    marke: (o) => { lauf.marke = o; const L = gefecht.bild.marken; L.length = 0; if (o) L.push({ x: o[0], z: o[1] }); },
    zeit: (n) => setzeZeit(n),
    wetter: (was) => { wetter.erzwinge(was); wetter.rest = 1e9; },
    versetze: (x, z) => spieler.setzeOrt(x, z),
    weiter: () => { const a = eingabe.war('weiter'), b = eingabe.war('benutzen'); return a || b; },
    boss: (an, d) => { gefecht.bossPlan = an && d ? { mitte: d.ort, name: d.name, titel: d.titel, radius: d.radius } : null; },
  };

  const hauptInfo = () => {
    const st = kampagneStand(), bw = parseInt(merk.hol('bestwelle') || '0', 10) || 0, bp = parseInt(merk.hol('bestpunkte') || '0', 10) || 0;
    menue.haupt({
      kampagne: st === 0 ? `${KAPITEL.length} Kapitel, ${MISSIONEN.length} Aufträge: Funke gegen die Stahllegion` : st >= MISSIONEN.length ? 'Abgeschlossen – Aufträge noch einmal spielen' : `Weiter mit Auftrag ${st + 1}: ${MISSIONEN[st].titel}`,
      wellen: bw ? `Rekord: Welle ${bw} · ${bp.toLocaleString('de-DE')} Punkte` : 'Halte die Stadt, so lange du kannst',
    });
  };
  const einstellInfo = () => menue.einstellungen({ stufe: spiel.stufe, schwer: spiel.schwer, empf: eingabe.empf, laut: klang.pegel });

  const beginne = (art, opt = {}) => {
    klang.start();
    gefecht.raeume(); held.neu(); vollesMagazin(); klang.musik(0); gefecht.bossPlan = null;
    Object.assign(lauf, { art, pause: false, tot: 0, marke: null, siegUhr: 0, kampagne: null, wellen: null, punkte: 0, roboter: 0 });
    gefecht.bild.marken.length = 0;
    Object.assign(spieler, { gesperrt: false, auge: 1.66, flug: false, flugErlaubt: art === 'frei', nick: 0.02, beben: 0 });
    verkehr.fuellen();
    if (!url.get('wetter')) { wetter.erzwinge('trocken'); wetter.rest = 50 + Math.random() * 120; }
    anzeige.modus(art);
    if (art === 'frei') spieler.setzeOrt(-12, 13.5, -0.5);
    else if (art === 'wellen') {
      spieler.setzeOrt(0, 10, 0);
      lauf.wellen = new Wellen(zufall(Date.now() % 1000000), { gleichzeitig: handy ? 8 : 11 });
      if (opt.welle > 1) lauf.wellen.welle = opt.welle - 1;
      verkehr.raeumen = true;
      setzeZeit(url.get('zeit') || 'abend');
      anzeige.ziel('Halte die Stadt, so lange du kannst');
    } else {
      const K = lauf.kampagne = new Kampagne(MISSIONEN, welt, { mission: opt.mission || 0 });
      const m = K.aktuell;
      if (m) {
        // ein Stück vor dem Treffpunkt absetzen, Blick zur Marke
        const p = gefecht.plaetze(1, m.start, 20, 34)[0] || { x: m.start[0], z: m.start[1] + 20 };
        spieler.setzeOrt(p.x, p.z, Math.atan2(p.x - m.start[0], p.z - m.start[1]));
        setzeZeit(m.zeit || 'tag');
        if (m.wetter && !url.get('wetter')) welt.wetter(m.wetter);
      }
    }
    menue.zu(); $('hud').style.display = 'block'; anzeige._karteBauen();
    eingabe.einmal.clear(); eingabe.feuer = false; eingabe.aktiv = true; eingabe.sperren();
  };

  const zumMenue = () => {
    klang.musik(0);
    Object.assign(lauf, { art: 'menue', pause: false, tot: 0, kampagne: null, wellen: null, marke: null });
    gefecht.raeume(); gefecht.bild.marken.length = 0; verkehr.fuellen();
    eingabe.aktiv = false; eingabe.feuer = false; eingabe.freigeben();
    spieler.flug = false;
    $('hud').style.display = 'none';
    if (!url.get('zeit')) setzeZeit('abend');
    if (!url.get('wetter') && wetter.rest > 1e6) { wetter.erzwinge('trocken'); wetter.rest = 60; }
    menue.vorher.length = 0; hauptInfo(); menue.zeige('haupt', false);
  };

  const pause = (an) => {
    if (lauf.art === 'menue' || lauf.pause === an) return;
    lauf.pause = an; lauf.pauseSeit = performance.now();
    eingabe.aktiv = !an; eingabe.feuer = false; eingabe.einmal.clear();
    if (an) { eingabe.freigeben(); menue.pause(!!lauf.kampagne && lauf.kampagne.zustand === 'laeuft'); menue.vorher.length = 0; menue.zeige('pause', false); }
    else { menue.zu(); eingabe.sperren(); }
  };
  // Menü über dem angehaltenen Spiel (Ende einer Wellen-Runde, Abspann)
  const haltMit = (seite) => { lauf.pause = true; eingabe.aktiv = false; eingabe.feuer = false; eingabe.freigeben(); menue.vorher.length = 0; menue.zeige(seite, false); };

  let neuSicher = 0;
  const menue = new Menue((a, w) => {
    klang.start();
    if (a === 'kampagne') { menue.kampagne(MISSIONEN, KAPITEL, kampagneStand()); if (lauf.art !== 'menue') zumMenue(); menue.zeige('kampagne'); }
    else if (a === 'fortsetzen') beginne('kampagne', { mission: kampagneStand() });
    else if (a === 'mission') beginne('kampagne', { mission: parseInt(w, 10) || 0 });
    else if (a === 'neu') {
      // zweimal drücken, damit der Fortschritt nicht aus Versehen weg ist
      const b = document.querySelector('[data-a="neu"] b');
      if (kampagneStand() > 0 && performance.now() - neuSicher > 4000) { neuSicher = performance.now(); b.textContent = 'Sicher? Fortschritt löschen'; setTimeout(() => { b.textContent = 'Von vorn beginnen'; }, 4000); return; }
      b.textContent = 'Von vorn beginnen'; neuSicher = 0;
      merk.setz('kampagne', '0'); beginne('kampagne', { mission: 0 });
    }
    else if (a === 'wellen') beginne('wellen');
    else if (a === 'frei') beginne('frei');
    else if (a === 'einstellungen') { einstellInfo(); menue.zeige('einstellungen'); }
    else if (a === 'grafik') { setzeStufe(w); einstellInfo(); }
    else if (a === 'schwer') { if (SCHWER[w]) { spiel.schwer = w; merk.setz('schwer', w); } einstellInfo(); }
    else if (a === 'weiter') pause(false);
    else if (a === 'abbrechen') { if (lauf.kampagne) lauf.kampagne.abbrechen(); verkehr.fuellen(); pause(false); }
    else if (a === 'hauptmenue') zumMenue();
  });
  $('e-empf').oninput = (e) => { eingabe.empf = parseFloat(e.target.value) || 1; merk.setz('empf', String(eingabe.empf)); };
  $('e-laut').oninput = (e) => { klang.start(); klang.laut(parseFloat(e.target.value) || 0); merk.setz('laut', String(klang.pegel)); klang.marker(false); };
  $('k-pause').onclick = () => pause(true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });

  // Der Held ist gefallen und die Zeitlupe vorbei.
  const nachTod = () => {
    if (lauf.art === 'wellen') {
      const Wl = lauf.wellen, bw = parseInt(merk.hol('bestwelle') || '0', 10) || 0, bp = parseInt(merk.hol('bestpunkte') || '0', 10) || 0;
      const rekord = lauf.punkte > bp && lauf.punkte > 0;
      if (Wl.welle > bw) merk.setz('bestwelle', String(Wl.welle));
      if (rekord) merk.setz('bestpunkte', String(lauf.punkte));
      menue.ende({ welle: Wl.welle, punkte: lauf.punkte, roboter: lauf.roboter, rekord, bestWelle: Math.max(bw, Wl.welle), bestPunkte: Math.max(bp, lauf.punkte) });
      haltMit('ende');
      return;
    }
    held.neu(); vollesMagazin(); klang.musik(0);
    lauf.tot = 0; spieler.gesperrt = false; spieler.auge = 1.66; anzeige.gefallen(false);
    if (lauf.kampagne && lauf.kampagne.zustand === 'laeuft') { lauf.kampagne.gescheitert(); anzeige.hinweis('Zurück am letzten sicheren Punkt', 3); }
    else gefecht.raeume();
  };

  $('lade').style.display = 'none';
  // Daumen-Stick sichtbar machen
  const stick = $('stick'), knauf = $('knauf');
  eingabe.stickZeigen = (an, x, y, dx, dy) => {
    stick.style.display = an ? 'block' : 'none';
    if (an) { stick.style.left = x + 'px'; stick.style.top = y + 'px'; knauf.style.transform = `translate(${dx}px, ${dy}px)`; }
  };
  schuss.treffer = (p) => klang.einschlag(p.distanceTo(kamera.position));
  const kreuz = $('kreuz'), munition = $('munition'), ladeAnzeige = $('ladebalken');
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _m = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();
  let munAlt = -1, bildNr = 0;
  spiel.beginne = beginne; spiel.zumMenue = zumMenue; spiel.pause = pause; spiel.menue = menue;
  if (url.get('auto')) {
    beginne(url.get('modus') || 'frei', { mission: parseInt(url.get('mission') || '0', 10) || 0, welle: parseInt(url.get('welle') || '0', 10) || 0 });
    for (const k of ['x', 'y', 'z']) if (url.get(k)) spieler.k[k] = parseFloat(url.get(k));
    if (url.get('gier')) spieler.gier = parseFloat(url.get('gier'));
    if (url.get('nick')) spieler.nick = parseFloat(url.get('nick'));
    if (url.get('flug')) spieler.flug = true;
  } else zumMenue();

  // Hauptschleife
  let zuletzt = performance.now(), fpsZeit = 0, fpsBilder = 0, langsam = 0, zeitlupe = 0;
  const LICHT = { tag: 1, abend: 0.62, nacht: 0.34 };
  const runde = (jetzt) => {
    requestAnimationFrame(runde);
    let dt = (jetzt - zuletzt) / 1000;
    zuletzt = jetzt;
    if (dt > 0.1) dt = 0.1;      // Tab war im Hintergrund: nicht nachholen
    if (dt <= 0) return;
    // Zeitlupe nach dem Sieg über einen Boss
    if (zeitlupe > 0 && !lauf.pause) { zeitlupe -= dt; dt *= 0.28 + 0.72 * Math.max(0, 1 - zeitlupe / 1.8) ** 3; }
    const imMenue = lauf.art === 'menue';
    if (imMenue) eingabe.einmal.clear();
    else {
      const p = eingabe.war('pause'), e = eingabe.war('entsperrt');
      if (!lauf.pause && (p || e) && !lauf.tot) pause(true);
      else if (lauf.pause && p && menue.seite === 'pause' && jetzt - lauf.pauseSeit > 500) pause(false);
    }
    if (lauf.pause) { bild.zeichne(); return; }
    spiel.uhr += dt; bildNr++;
    if (lauf.art === 'frei') {
      if (eingabe.war('zeit')) naechsteZeit();
      if (eingabe.war('wetter')) wetter.erzwinge(wetter.ziel > 0 ? 'trocken' : 'regen');
      if (eingabe.war('qualitaet')) naechsteStufeVon();
    }
    wetter.schritt(dt);
    himmel.wetter(wetter.regen, wetter.nass);
    const phase = ampelPhase(spiel.uhr);
    himmel.ampel(phase);
    spiel.hindernisse = [spieler.k];
    verkehr.schritt(dt, phase, spieler.flug || imMenue ? null : spiel.hindernisse);
    fuhrpark.schritt(kamera.position, imMenue ? null : spieler.k);
    W.detailSchritt(kamera.position, STUFEN[spiel.stufe].fassade);
    gefecht.vorbereiten();
    const blick = { bx: eingabe.bx, by: eingabe.by };
    if (imMenue) {
      // langsame Kamerafahrt über die Avenue als Hintergrund des Menüs
      const t = spiel.uhr;
      kamera.position.set(3.5 * Math.sin(t * 0.11), 6.5 + 1.8 * Math.sin(t * 0.07), 84 + 34 * Math.sin(t * 0.045));
      kamera.rotation.set(0, 0, 0); kamera.lookAt(-9 + 5 * Math.sin(t * 0.05), 15, -30);
      if (kamera.fov !== 58) { kamera.fov = 58; kamera.updateProjectionMatrix(); }
      spieler.ort.copy(kamera.position); spieler.tempo = 0;
    } else {
      // Ausweichen und Ausdauer (im freien Erkunden ohne Grenze)
      if (eingabe.war('ausweichen') && !spieler.flug && !spieler.gesperrt && spieler.k.boden && spieler.dash <= 0 && (lauf.art === 'frei' || held.ausweichen())) { spieler.ausweichen(); klang.ausweichen(); }
      spieler.darfRennen = lauf.art === 'frei' || !held.erschoepft;
      spieler.schritt(dt, gefecht.extraSpieler);
      if (lauf.art !== 'frei' && spieler.tempo > 6.5 && spieler.k.boden && spieler.dash <= 0) held.rennt(dt);
      if (gefecht.arena) gefecht.arena.halte(spieler.k);
    }

    // Schießen
    const darf = !imMenue && eingabe.aktiv && !spieler.gesperrt && !spieler.flug;
    const lud = blaster.laedt;
    const n = blaster.schritt(dt, darf && eingabe.feuer, darf && eingabe.war('nachladen'));
    if (blaster.laedt && !lud) klang.nachladen();
    for (let k = 0; k < n; k++) {
      kamera.getWorldDirection(_d);
      _r.set(1, 0, 0).applyQuaternion(kamera.quaternion); _u.set(0, 1, 0).applyQuaternion(kamera.quaternion);
      const w = Math.random() * 6.283, a = Math.sqrt(Math.random()) * blaster.streuung;
      _d.addScaledVector(_r, Math.cos(w) * a).addScaledVector(_u, Math.sin(w) * a).normalize();
      const z = gefecht.feuer(_o.copy(kamera.position), _d);
      schuss.feuer(schuss.muendungsOrt(kamera, _m), z.punkt, z.normale, z.kasten);
      if (z.robot) { anzeige.treffer(z.robot.kopf || z.robot.kern, z.tot); klang.marker(z.tot); }
      else if (z.ding) { anzeige.treffer(false, false); klang.marker(false); }
      spieler.rueckstoss += 0.011;
      spieler.gier += (Math.random() - 0.5) * 0.004;
      klang.schuss();
    }

    if (!imMenue) {
      // Gefecht: Roboter, Geschosse, Aufsammler
      schlacht.staerke = staerke();
      gefecht.licht = LICHT[spiel.zeit] || 1;
      for (const e of gefecht.schritt(dt)) {
        if (e.typ === 'bossErwacht') { klang.musik(1); anzeige.hinweis(e.boss.name.toUpperCase() + ' ERWACHT', 2.4); }
        else if (e.typ === 'bossPhase') { klang.musik(2); anzeige.hinweis(e.boss.name + ' entfesselt seine ganze Kraft', 2.8); }
        else if (e.typ === 'bossTaumelt') anzeige.hinweis('Haltung gebrochen – ziel auf den Kern!', 2.6);
        else if (e.typ === 'bossTot') {
          if (!gefecht.bosse.length) { klang.musik(0); klang.sieg(); anzeige.sieg(e.boss.name + (e.boss.titel ? ' · ' + e.boss.titel : '')); zeitlupe = 1.8; }
          if (lauf.wellen) lauf.punkte += 2000;
        }
        else if (e.typ === 'treffer') { anzeige.schaden(winkelZu(spieler, e.x, e.z), e.schaden / 25); bild.wirkung.treffer = Math.min(1.4, bild.wirkung.treffer + 0.35 + e.schaden / 40); spieler.beben = Math.min(1.6, spieler.beben + 0.5); }
        else if (e.typ === 'beben') spieler.beben = Math.min(2.2, spieler.beben + e.stark);
        else if (e.typ === 'tot') { lauf.roboter++; if (lauf.wellen) { const pk = punkteFuer(e.g.art, lauf.wellen.welle, e.kopf); lauf.punkte += pk; anzeige.hinweis(`+${pk}${e.kopf ? '  Volltreffer' : ''}`, 0.9); } }
        else if (e.typ === 'gesammelt' && e.ding.art === 'herz') anzeige.hinweis('+35 Energie', 1.2);
      }
      if (held.tot && !lauf.tot) { lauf.tot = 0.0001; spieler.gesperrt = true; eingabe.feuer = false; anzeige.gefallen(true, lauf.art === 'kampagne' ? 'Zurück zum letzten sicheren Punkt' : ''); klang.gefallen(); klang.musik(0); }
      if (lauf.tot) { lauf.tot += dt; spieler.auge = Math.max(0.5, 1.66 - lauf.tot * 2); if (lauf.tot > 2.6) nachTod(); }

      const k = spieler.k;
      // Wellen-Modus
      if (lauf.wellen && !lauf.tot) {
        const Wl = lauf.wellen, a = Wl.schritt(dt, gefecht.lebend());
        if (a.neu) {
          anzeige.banner('Welle ' + a.neu, wellenPlan(a.neu).koloss ? 'Ein Koloss rückt an!' : 'Die Stahllegion rückt an', 2.6, wellenPlan(a.neu).koloss ? 'rot' : '');
          klang.fanfare();
        }
        if (a.setze.length) {
          const p = gefecht.plaetze(a.setze.length, [k.x, k.z], 24, 58);
          a.setze.forEach((art, i) => {
            const q = art === 'koloss' ? gefecht.plaetze(1, [k.x, k.z], 16, 26)[0] : p[i] || p[0];
            if (q) gefecht.setze(art, q.x, q.z);
          });
        }
        if (a.geschafft) {
          const bonus = 200 * a.geschafft;
          lauf.punkte += bonus;
          anzeige.banner(`Welle ${a.geschafft} geschafft`, `+${bonus} Punkte`, 2.4, 'blau'); klang.geschafft();
          const p = gefecht.plaetze(1, [k.x, k.z], 6, 16)[0];
          if (p && held.leben < held.max) gefecht.sammler('herz', p.x, p.z, 40);
        }
        const uebrig = Wl.offen.length + gefecht.lebend();
        anzeige.welle('Welle ' + Math.max(1, Wl.welle), Wl.zustand === 'kampf' ? (uebrig === 1 ? 'Noch 1 Roboter' : `Noch ${uebrig} Roboter`) : Wl.welle ? `Nächste Welle in ${Math.max(1, Math.ceil(Wl.pause))} s` : 'Mach dich bereit');
        anzeige.punkte(lauf.punkte);
      }
      // Kampagne
      if (lauf.kampagne && !lauf.tot) {
        for (const e of lauf.kampagne.schritt(dt)) {
          if (e.typ === 'start') { verkehr.raeumen = true; anzeige.banner(e.mission.titel, `Kapitel ${e.mission.kapitel} · ${KAPITEL[e.mission.kapitel - 1] || ''}`, 3.4); klang.fanfare(); }
          else if (e.typ === 'geschafft') {
            anzeige.banner('Auftrag erfüllt', e.mission.titel, 3.4, 'blau'); klang.geschafft();
            held.heile(100); gefecht.raeume(); verkehr.fuellen();
            if (!url.get('wetter') && wetter.rest > 1e6) wetter.rest = 30 + Math.random() * 60;
          }
          else if (e.typ === 'speichern') { if (e.stand.mission > kampagneStand()) merk.setz('kampagne', String(e.stand.mission)); }
          else if (e.typ === 'gesichert') anzeige.hinweis('Gesichert', 1.6);
          else if (e.typ === 'ende') { anzeige.banner('Die Stadt ist frei', 'Kampagne abgeschlossen', 6, 'blau'); lauf.siegUhr = 7; }
        }
        if (lauf.siegUhr > 0) { lauf.siegUhr -= dt; if (lauf.siegUhr <= 0) haltMit('sieg'); }
      }
      eingabe.einmal.delete('weiter'); eingabe.einmal.delete('benutzen');
      // Anzeige
      let nah = null, nd = 1e9;
      for (const g of schlacht.gegner) {
        const d = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (d < nd) { nd = d; nah = g; }
      }
      anzeige.boss(gefecht.bosse.find((b) => b.zustand !== 'wartet') || null);
      if (lauf.marke) anzeige.weg(winkelZu(spieler, lauf.marke[0], lauf.marke[1]), Math.hypot(lauf.marke[0] - k.x, lauf.marke[1] - k.z));
      else if (lauf.wellen && nah && schlacht.gegner.length <= 3 && !lauf.wellen.offen.length) anzeige.weg(winkelZu(spieler, nah.k.x, nah.k.z), nd, true);
      else anzeige.weg(null);
      anzeige.leben(held);
      if (bildNr % 3 === 0 && lauf.art !== 'frei') anzeige.karte({ x: k.x, z: k.z, gier: spieler.gier, gegner: schlacht.gegner, dinge: gefecht.dinge.liste, marke: lauf.marke });
      anzeige.schritt(dt);
    }

    schuss.schritt(dt, kamera, spieler, himmel, blaster.laedt ? 1 - blaster.rest / blaster.ladezeit + 0.001 : 0, blick, raum);
    const waffeAn = !spieler.flug && !imMenue;
    bild.vorn.sichtbar = waffeAn; schuss.halter.visible = waffeAn;
    const spalt = 7 + blaster.streuung * 520 + Math.min(10, spieler.tempo * 0.9);
    kreuz.style.setProperty('--spalt', spalt.toFixed(1) + 'px');
    if (blaster.magazin !== munAlt) { munAlt = blaster.magazin; munition.textContent = blaster.magazin; munition.classList.toggle('knapp', blaster.magazin <= 6); }
    ladeAnzeige.style.width = blaster.laedt ? Math.round((1 - blaster.rest / blaster.ladezeit) * 100) + '%' : '0';
    klang.regen(wetter.regen);
    himmel.schritt(dt, kamera, spieler.ort);
    luft.schritt(dt, kamera, ZEITEN[spiel.zeit], wetter.regen, wetter.nass, himmel.dir);
    bild.wirkung.not = imMenue || lauf.art === 'frei' ? 0 : Math.max(0, Math.min(1, (40 - held.leben) / 32));
    bild.zeichne(dt);
    // Bildrate messen, bei Ruckeln eine Stufe herunter
    fpsZeit += dt; fpsBilder++;
    if (fpsZeit >= 2) {
      const fps = fpsBilder / fpsZeit;
      spiel.fps = fps; fpsZeit = 0; fpsBilder = 0;
      $('k-fps').textContent = Math.round(fps) + ' B/s';
      if (eingabe.aktiv && !url.get('stufe')) {
        langsam = fps < 26 ? langsam + 1 : 0;
        if (langsam >= 2) { const n = naechsteStufe(spiel.stufe, fps); if (n !== spiel.stufe) setzeStufe(n); langsam = 0; }
      }
    }
    if (!window.__bereit) { spiel.bilder = (spiel.bilder || 0) + 1; if (spiel.bilder > 2) window.__bereit = true; }
  };
  requestAnimationFrame(runde);
}

start().catch(fehler);
addEventListener('error', (e) => fehler(e.error || e.message));
addEventListener('unhandledrejection', (e) => fehler(e.reason));
