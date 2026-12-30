import { TRIO_IDS } from './heldenkonfig.js';
import { gueltig as gueltigeStufe } from './schwierigkeit.js';
import { wendeHeld, zurueck as heldZurueck } from './infinity_helden.js';
import { realitaet } from './infinitybau.js';
// Heldenstadt – Start, die Modi (Menü, Kampagne, Wellen, freies Erkunden) und die Hauptschleife.
import * as THREE from 'three';
import { Offenbild } from './offenbild.js';
import { zufall } from './zufall.js';
import { baueTexturen } from './texturen.js';
import { baueMaterial, G, WIND, BOE } from './material.js';
import { baueWelt } from './welt.js';
import { baueLichtbild } from './lichtbild.js';
import { baueBrooklyn } from './brooklyn.js';
import { bruchFuer, Bruchspiel } from './bruchspiel.js';
import { platzAufbau, platzKaesten } from './platzaufbau.js';
import { nutzeNetz, naechstesZiel } from './pfad.js';
import { Leitlicht } from './leitlicht.js';
import { Brenner, FUNKE, TATEN, flaschenKnall, flaschenSprung } from './funke.js';
import { Flaschen } from './flasche.js';
import { Feuerbild } from './feuerbild.js';
import { imBau } from './innen.js';
import { Ereignisse } from './ereignisse.js';
import { Glut, Freileitung, LEITUNG } from './glutleitung.js';
import { kampagneNachLichthafen } from './lichtkampagne.js';
import { vorlagen } from './strasse.js';
import { ladeGlb, ladeBemalt, flach, alsObjekt, leichteFiguren } from './modelle.js';
import PAKET, { HELDEN as HELDENPAKET } from './_paket.js';
import { ladePaket } from './paket.js';
import { setzeFiguren } from './figuren.js';
import { aegisFigur } from './aegisfigur.js';
import { Raum } from './kollision.js';
import { Unterwegs } from './unterwegs.js';
import { Verkehr, ampelPhase } from './verkehr.js';
import { Fuhrpark } from './autos.js';
import { Axtwurf } from './axtwurf.js';
import { planeAutos } from './autoplan.js';
import { Himmel, ZEITEN } from './himmel.js';
import { PHASEN } from './malerhimmel.js';
import { Himmelsleben } from './himmelsleben.js';
import { Wolkendampf } from './wolkendampf.js';
import { KARTE } from './stadtplan.js';
import { VIERTELAN, nullTiefe } from './viertelton.js';
import { Nullstaub } from './nullstaub.js';
import { Nullszenen } from './nullszenen.js';
import { Strassendampf } from './strassendampf.js';
import { Weltpuls, Schemen } from './weltpuls.js';
import { NULLPUNKT } from './viertelton.js';
import { Dimensionsriss, GROSS } from './dimensionsriss.js';
import { FERN } from './material.js';
import { Tagesuhr, Stadtwetter, WETTERLAGEN } from './tageszeit.js';
import { Windlaub } from './windlaub.js';
import { Laternenlicht } from './laternenlicht.js';
import { SKIZZE, SKIZZEZEIT } from './comic.js';
import { menueKlang } from './menueklang.js';
import { FractureKlang } from './fractureklang.js';
import { ANOMALIEN, setzeGross } from './brooklynplan.js';
import { Himmelsriss, aetherAdern, rissPuls } from './goldriss.js';
import { Bild } from './bild.js';
import { Eingabe, STANDARD, tausche, ladeBelegung, tastenName } from './eingabe.js';
import { COMIC, RISSLICHT } from './comic.js';
import { lies as liesWahl, schreib as schreibWahl, setze as setzeWahl, wende, comicKraft, sicht as sichtWahl, MASS as WAHLMASS } from './anzeigewahl.js';
import { intro } from './intro.js';
import { Spieler } from './spieler.js';
import { STUFEN, startStufe } from './stufen.js';
import { Leistung } from './leistungsbild.js';
import { leistungstest } from './leistungstest.js';
import { Lichtvorrat } from './lichtvorrat.js';
import { Kontaktschatten } from './kontaktschatten.js';
import { Gliederstapel } from './gliederstapel.js';
import { entmische } from './stoffzwilling.js';
import { sparshader } from './sparshader.js';
import { AegisLauf } from './aegislauf.js';
import { Training } from './training.js';
import { Entwickler } from './entwickler.js';
import { Patrouille } from './patrouille.js';
import { Gegnerlabor } from './warnbild.js';
import { PlatzLauf, PlatzGast } from './platzlauf.js';
import { InfinityLauf, SPEICHER as INFINITY_SPEICHER } from './infinityspiel.js';
import { leseSeed, liesRekord as liesInfinity } from './infinity.js';
import { merkeBasis, wendeKarten } from './infinity_karten.js';
import { fusionsShow } from './infinityzeichen.js';
import { Studio } from './comicstudio.js';
import { Comicende, Comicregal, Lager } from './comicregal.js';
import { ARTEN } from './gegner.js';
import { Infinitybild, putzroboter, echoFigur, bossFigur } from './infinitybild.js';
import { Kulisse as RissKulisse } from './infinity_kulisse.js';
import { finisherZiel, angeschlagen, finisherSpruch, FINISHER } from './finisher.js';
import { Axt, AXT, gross, geblockt } from './axt.js';
import { sterne as sterneVon, sternText } from './sterne.js';
import { BAEUME, lies as liesSkill, missionGeschafft, platzWelle as platzPunkte, naechste as naechsterSkill, kaufe as kaufeSkill, wende as wendeSkillRoh } from './fertigkeiten.js';
import { BLITZ as BLITZ_WERTE } from './helden.js';
import { Wetter } from './wetter.js';
import { Luft } from './luft.js';
import { Blaster } from './blaster.js';
import { Schuss, bolzenNetz } from './schuss.js';
import { Klang } from './klang.js';
import { FunkeKlang, bodenArt } from './funkeklang.js';
import { GegnerAudio } from './gegneraudio.js';
import { REGLER } from './audiomixer.js';
import { Kulisse } from './brooklynklang.js';
import { stoffVon } from './kollision.js';
import { Musikdirektor } from './musikdirektor.js';
import { Stimme } from './stimme.js';
import { Sendung } from './sendung.js';
import { Gefecht } from './gefecht.js';
import { kernHalo } from './kampfbild.js';
import { Anzeige, winkelZu } from './anzeige.js';
import { hitzeStufe } from './hudruhe.js';
import { Menue } from './menue.js';
import { Lobby } from './lobby.js';
import { Menuebuehne } from './menuebuehne.js';
import { Referenz } from './referenz.js';
import { Flakbild } from './flakbild.js';
import { LICHTHAFEN } from './lichthafen.js';
import { Bahn } from './bahn.js';
import { Wellen, welle as wellenPlan, punkteFuer } from './wellen.js';
import { Kampagne } from './kampagne.js';
import { MISSIONEN as ALLE_MISSIONEN, SPRECHER, KAPITEL as ALLE_KAPITEL } from './kampagne_daten.js';
import { LOCKDOWN, LOCKDOWN_SPRECHER } from './lockdown.js';
import { MISSION01, MISSION01_SPRECHER } from './mission01.js';
import { STURZ } from './brooklynstoff.js';
import { FOKUS, fokusAn, fokusMissionen } from './fokus.js';
import { gueltigerHeld, KOERPER } from './heldenkonfig.js';
import { ladeButton, buttonDa } from './buttonform.js';
import { buttonModell } from './buttonfigur.js';
import { baueHeldenspiel } from './heldenspiel.js';
import { ballastModell } from './ballastfigur.js';
import { chalkModell } from './chalkfigur.js';
import { Offenspiel } from './offenspiel.js';
import { OFFEN_SPRECHER } from './offenmissionen.js';
import { HELDEN, HELDEN_WAEHLBAR, HELDEN_ERLAUBT, Faeuste, FAUST, Blitz } from './helden.js';
import { GEFUEHL, schussFaktor, Gnade } from './gefuehl.js';
import { Gefuehlbild } from './gefuehlbild.js';
import { Heldenbild2 } from './heldenbild2.js';
import { baueKraefte } from './kraefte.js';
import { Heldenbild } from './heldenbild.js';
import { Physik, ladeJolt } from './physik.js';
import { Zahlen } from './zahlen.js';
import { Zahlenbild } from './zahlenbild.js';
import { Physikbild } from './physikbild.js';
import { strassendinge, freiIm } from './physikplan.js';
import { GRENZE } from './plan.js';
import { Netz, Nachlauf, sauberCode } from './netz.js';
import { Partnerbild } from './partnerbild.js';
import { SchwierigSpiel, eigenerRekord } from './schwierigspiel.js';
import { Lohnbild, Sprays } from './lohnbild.js';
import { SchwierigBild, HIMMEL_STUFE, lohnListe } from './schwierigbild.js';
import { ORI } from './ori.js';
import { CHALK } from './chalk.js';
import { PATCH } from './patch.js';
import { BALLAST } from './ballast.js';
import { Volta, VOLTA, stabFaengt, stabZiele, stabSchaden, imSprung, wolkenZiel } from './volta.js';
import { bildDerSchlacht, schuesse } from './koop.js';

const $ = (id) => document.getElementById(id);
const url = new URLSearchParams(location.search);
// Fokus: ein Held, ein Kapitel (fokus.js) – ?fokus=aus zeigt alles
const fokus = fokusAn(location.search);
const MISSIONEN = fokus ? fokusMissionen(ALLE_MISSIONEN) : ALLE_MISSIONEN;
const KAPITEL = fokus ? ALLE_KAPITEL.slice(0, FOKUS.kapitel) : ALLE_KAPITEL;
const HELDEN_BALD = [], ONLINE_VERSION = 1;   // two players only meet with the same number: raise it when a message of the online mode changes its meaning
const KAMPAGNE_SPEICHER = fokus ? FOKUS.speicher : 'kampagne';
if (fokus) document.body.classList.add('fokus');
import { Regie } from './szenenregie.js';
import { SZENEN } from './szenen.js';
import { ruine } from './szene_befehl.js';
import { alsUrl, logoSvg } from './logo.js';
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
  if (!probe) throw new Error('This browser does not support WebGL 2. Please use a current browser.');
  const handy = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches);
  // Grafik: Adresse, dann die Wahl im Menü ('grafik'), sonst automatisch: das zuletzt gefundene Profil, beim ersten Start ein kurzer Leistungstest
  // ('profil2': die Zuordnung in stufen.js hat sich geändert, ältere Profile werden einmal neu bestimmt)
  const wahlGrafik = url.get('stufe') || merk.hol('grafik') || 'auto', grafikAuto = !STUFEN[wahlGrafik];
  let probe2 = null, stufe = wahlGrafik;
  if (grafikAuto) {
    stufe = merk.hol('profil2');
    if (!STUFEN[stufe]) { probe2 = leistungstest(probe); stufe = startStufe({ handy, kerne: navigator.hardwareConcurrency, speicher: navigator.deviceMemory, ...probe2 }); merk.setz('profil2', stufe); }
  }
  const S = STUFEN[stufe];
  leichteFiguren(stufe === 'kartoffel'); if (S.spar) sparshader({ kartoffel: stufe === 'kartoffel' });
  document.body.classList.toggle('handy', handy);

  // die Modelle kommen als eigene Datei und laden schon, während die Texturen entstehen
  let geladen = 0, wartet = false;
  const paket = ladePaket(PAKET, import.meta.url, (a) => { geladen = a; if (wartet) melde('Loading models …', 0.15 + 0.2 * a); });
  paket.catch(() => {});   // gemeldet wird der Fehler unten beim Warten
  melde('Preparing canvas …', 0.05); await warte();
  const bild = new Bild(canvas, { glatt: !S.nachbearbeitung });
  const scene = new THREE.Scene(), lichtvorrat = new Lichtvorrat(scene, S.lichter);
  const kamera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.12, 3200);
  const _bv = new THREE.Vector3();
  scene.add(kamera);

  melde('Painting textures …', 0.12); await warte();
  const T = baueTexturen(S.texturHoch, Math.min(S.aniso, bild.r.capabilities.getMaxAnisotropy()));
  const M = baueMaterial(T);

  wartet = true; melde('Loading models …', 0.15 + 0.2 * geladen); await warte();
  const MODELLDATEN = await paket; wartet = false;
  if (MODELLDATEN.figuren) setzeFiguren(MODELLDATEN.figuren);   // the enemies (werkzeuge/figuren)
  const lade = (n) => (MODELLDATEN[n] ? ladeGlb(MODELLDATEN[n]) : Promise.resolve(null)).catch((e) => { throw new Error(`Model ${n} is damaged: ${e.message}`); });
  const [mStadt, mAutos, mKampfAlt, mWaffe, mFassade, mNeon, mWache9, mBoden, mLegion, mHaeuser, mDinge, mStrasse] = await Promise.all(['stadt', 'autos', 'kampf', 'waffe', 'fassade', 'neon', 'wache9', 'boden', 'legion', 'haeuser', 'dinge', 'strasse'].map(lade));
  // legion.glb (werkzeuge/blender/legion.py): the designed robots, Skyhook and the Foreman replace the old ones of the same name
  const mHafen = await lade('hafen');   // harbour kit (hafenbild.js)
  const mLeute = await lade('leute');   // people of the story events (leute.js)
  let mOri = null, heldenDatei = null; const spaeter = (n) => (heldenDatei ||= ladePaket(HELDENPAKET, import.meta.url).catch((e) => { heldenDatei = null; console.warn('helden.paket', e); return {}; })).then((p) => p[n] || null);   // figures with painted sheets come when they are needed
  const mHelden = await lade('helden'), mAxt = await lade('axt'), mAxthand = await lade('axthand'), mBaustelle = await lade('baustelle'), mPatch = await lade('patch'); if (mHelden && mPatch) mHelden.held_patch = mPatch.held_patch; if (mHelden) { mHelden.held_ballast = ballastModell(); mHelden.held_chalk = chalkModell(); }   // + the prologue's site (werkzeuge/blender/baustelle.py)   // Funke's body for the shoulder view, the fire axe (werkzeuge/blender/axt.py)
  const mKampf = mKampfAlt || mLegion ? { ...(mKampfAlt || {}), ...(mLegion || {}) } : null;
  const V = vorlagen();
  if (mStadt) for (const n in mStadt) V[n] = flach(mStadt[n]);
  if (mNeon) for (const n in mNeon) V[n] = flach(mNeon[n]);

  melde('Building the city …', 0.45); await warte();
  let kit = null;
  if (mFassade) { kit = {}; for (const n in mFassade) kit[n] = flach(mFassade[n]); }
  // Lighthaven is the city of the game (player's choice, 9 December). The old grid city only opens with ?stadt=alt.
  const nurMenue = !['stadt', 'auto', 'modus', 'seite', 'beitreten'].some((k) => url.get(k));   // plain start: the menu stands in Brooklyn, a mode of the other city loads it
  const brooklyn = url.get('stadt') === 'brooklyn' || nurMenue, lichthafen = !brooklyn && url.get('stadt') !== 'alt';   // Brooklyn: the new hand-made block (Report.md, section 4)
  if (brooklyn && url.get('karte') === 'gross') setzeGross();   // the whole city (stadtplan.js) round the hand-made block
  const platzOrt = lichthafen || brooklyn;   // a map with a start and an open space: plaza waves, Infinity and the AEGIS trial run there
  // Story-Gebäude: wache9.glb und jede modelle/bau_<ort>.glb (Wurzelobjekt heißt wie der Ort in lichtgrau.js)
  const bauten = mWache9 && mWache9.wache9 ? { wache9: flach(mWache9.wache9) } : {};
  for (const [n, m] of await Promise.all(Object.keys(MODELLDATEN).filter((n) => n.startsWith('bau_')).map(async (n) => [n.slice(4), await lade(n)]))) {
    if (m && m[n]) bauten[n] = flach(m[n]);
  }
  const flachKit = (m) => (m ? Object.fromEntries(Object.entries(m).map(([k, v]) => [k, flach(v)])) : null);
  const W = brooklyn ? baueBrooklyn(scene, M, { schatten: stufe === 'hoch', strasse: flachKit(mStrasse), dinge: flachKit(mDinge) }) : lichthafen ? baueLichtbild(scene, M, { schatten: stufe === 'hoch', bauten,
    bodenteile: mBoden ? Object.fromEntries(Object.entries(mBoden).map(([k, v]) => [k, flach(v)])) : null,
    haeuser: mHaeuser ? Object.fromEntries(Object.entries(mHaeuser).map(([k, v]) => [k, flach(v)])) : null,
    dinge: mDinge ? Object.fromEntries(Object.entries(mDinge).map(([k, v]) => [k, flach(v)])) : null,
    strasse: mStrasse ? Object.fromEntries(Object.entries(mStrasse).map(([k, v]) => [k, flach(v)])) : null,
    hafen: mHafen ? Object.fromEntries(Object.entries(mHafen).map(([k, v]) => [k, flach(v)])) : null }) : baueWelt(scene, T, M, V, { fern: S.fern, kit });
  const GB = W.graubox;
  if (GB) { Object.assign(GRENZE, GB.grenze); nutzeNetz(GB.netz, GB.punkte); if (lichthafen) kampagneNachLichthafen(ALLE_MISSIONEN, GB.punkte); }
  if (GB && lichthafen && mAutos) Object.assign(W, planeAutos(GB, W.leben ? W.leben.plan.dinge : []));   // Lighthaven: parked cars and traffic loops

  melde('Traffic …', 0.75); await warte();
  const r = zufall(99);
  const verkehr = new Verkehr(W.spuren, r, { dichte: mAutos ? S.verkehr : 0 });
  const fuhrpark = new Fuhrpark(scene, mAutos || {}, M, mAutos ? W.parken : [], verkehr, r, W, W.koll);
  const bruch = brooklyn && url.get('bruch') !== '0' ? bruchFuer(W.koll) : null;   // breakable things of the street (bruch.js)
  let bruchspiel = null;
  const raum = new Raum(W.koll);
  // empty plaza: cover and a high point, only switched on in that mode
  const platzStuecke = GB && lichthafen ? platzAufbau(GB.start) : [], platzKoll = platzKaesten(platzStuecke);
  for (const b of platzKoll) raum.dazu(b);
  const platzBild = new THREE.Group(); platzBild.visible = false; scene.add(platzBild);
  {
    const farbe = { deckung: 0x8a8f99, hoch: 0x6f7c8f, stufe: 0x7a8494 };
    for (const t of platzStuecke) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.y1 - t.y0, t.d), new THREE.MeshStandardMaterial({ color: farbe[t.art], roughness: 0.85 }));
      m.position.set(t.cx, (t.y0 + t.y1) / 2, t.cz); m.rotation.y = -t.dreh; m.castShadow = m.receiveShadow = true;
      platzBild.add(m);
    }
    platzKoll.forEach((b, i) => { b.netz = platzBild.children[i]; b.art = platzStuecke[i].art; });
  }
  const platzAn = (an) => { platzBild.visible = an; for (const b of platzKoll) { b.aus = !an; b.netz.visible = true; } if (gefecht) gefecht.deckungNeu(); };

  melde('Lighting …', 0.88); await warte();
  const himmelFest = !!PHASEN[url.get('himmel')], HIMMEL_JE = { infinity: 'eskalation', platz: 'invasion', aegis: 'invasion', patrouille: 'invasion', kampagne: 'invasion' }; let himmelArt = null;
  const himmel = new Himmel(scene, bild.r, M, G); if (PHASEN[url.get('himmel')]) himmel.phase = url.get('himmel');   // ?himmel=prolog … danach: the sky of a story phase
  let himmelsleben = null, strassendampf = null, nullszenen = null, dampf = null, nullstaub = null, laub = null, laternen = null;   // birds, helicopters, aircraft, papers of the painted sky
  // the big map around the camera: steam of the power station, the other reality of Ground Zero (viertelton.js)
  // ?stunde=21&lage=gewitter hold hour and weather for pictures and tests
  const tag = new Tagesuhr(url.get('stunde') ? +url.get('stunde') : 17.4), lage = new Stadtwetter(), tagFest = !!url.get('stunde'), lageFest = WETTERLAGEN[url.get('lage')] ? url.get('lage') : ''; let donnerIn = 0, warFrei = false;
  tag.steht = tagFest; if (lageFest) lage.setze(lageFest, true, true);
  const stadtTag = () => KARTE.gross && lauf.art !== 'menue' && (tagFest || !!(offen && offen.stadtFrei));
  W.stadtWetter = (dt) => {
    const frei = KARTE.gross && (!!lageFest || !!(offen && offen.stadtFrei && !url.get('wetter'))), j = lage.jetzt; if (!frei) { if (warFrei) { warFrei = false; lage.setze('klar', true); wetter.erzwinge('trocken'); himmel.trueb = himmel.nebel = himmel.blitz = 0; } return; } warFrei = true;
    if (lage.schritt(dt)) { himmel.blitz = bild.blitze ? 1 : 0.25; donnerIn = 0.6 + Math.random() * 2.4; } if (donnerIn > 0 && (donnerIn -= dt) <= 0) klang.donner(true);
    wetter.ziel = j.regen; wetter.rest = 1e9; if (lageFest) { wetter.regen = j.regen; wetter.nass = j.regen > 0 ? 1 : 0; } himmel.trueb = j.trueb; himmel.nebelImStoff = !STUFEN[spiel.stufe].nachbearbeitung; himmel.nebel = j.nebel * (himmel.nebelImStoff ? 1 - 0.55 * Math.min(1, Math.max(0, (kamera.position.y - 20) / 80)) : 1);
    himmel.blitz = Math.max(0, himmel.blitz - dt * 3.2);
  };
  W.stadtZeit = (dt) => { if (!stadtTag()) return false; tag.schritt(dt); const l = tag.lage(); himmel.setzeTag(l.von, l.nach, l.k); return true; };
  // the tear into the other Brooklyn on Fulton Avenue: free city after mission 2 (Story Designer); ?echo=1 opens it for pictures and tests
  let echoRiss = null, nullRiss = null; const echoFest = url.get('echo') === '1'; W.risse = (dt = 0, vor = 0) => {
    const da = brooklyn && !lauf.pause && lauf.art !== 'menue' && (echoFest || !!(offen && offen.stadtFrei)); if (!echoRiss) { if (!da) return null; echoRiss = new Dimensionsriss(scene); }
    if (vor) echoRiss.vor(vor, kamera); echoRiss.schritt(dt, bild.r, kamera, spiel.stufe, da, { licht: FERN.licht.value, blitze: bild.blitze });
    if (KARTE.gross) { if (!nullRiss) nullRiss = new Dimensionsriss(scene, GROSS); if (vor) nullRiss.vor(vor, kamera); nullRiss.schritt(dt, bild.r, kamera, spiel.stufe, da, { licht: FERN.licht.value, blitze: bild.blitze }); } return echoRiss;
  };
  // Reality Pulse: free city only; ?puls=metres holds the front that far past the camera. W.beiPuls: what heroes and people do when it reaches the player (strength 0..1)
  const weltpuls = new Weltpuls(), pulsFest = parseFloat(url.get('puls')); let schemen = null; W.beiPuls = []; W.weltpuls = weltpuls;
  W.pulse = (dt = 0) => {
    if (!KARTE.gross) return; const p = bild.wirkung.puls, k = kamera.position, frei = !!(offen && offen.stadtFrei) && !bild.fx.includes('puls'), fest = !Number.isNaN(pulsFest); let trifft = false;
    if (fest) { weltpuls.r = Math.hypot(k.x - NULLPUNKT[0], k.z - NULLPUNKT[1]) + pulsFest; weltpuls.stark = 1; weltpuls.hier = pulsFest > 0 ? 1 : 0; trifft = !schemen || Math.hypot(schemen.mitte.x - k.x, schemen.mitte.z - k.z) > 4; } else trifft = weltpuls.schritt(dt, k.x, k.z, frei);
    p.x = NULLPUNKT[0]; p.z = NULLPUNKT[1]; p.r = weltpuls.r; p.stark = weltpuls.r < 0 ? 0 : weltpuls.stark; p.hier = weltpuls.hier;
    if (trifft) { if (!schemen) schemen = new Schemen(scene); schemen.stelle(k, (x, z) => (W.graubox && W.graubox.boden ? W.graubox.boden(x, z) : 0)); klang.echo(weltpuls.stark); for (const f of W.beiPuls) f(weltpuls.stark); } if (schemen) schemen.schritt(dt, weltpuls.hier);
  };
  W.umgebung = (dt = 0) => {
    if (!dampf) dampf = new Wolkendampf(scene, himmel.maler ? himmel.maler.u : null); else if (himmel.maler) dampf.himmel(himmel.maler.u); if (himmel.maler ? false : dampf) dampf.ohneMaler(himmel); if (dampf) { const w = lage.jetzt.wind; dampf.schritt(spiel.stufe, w); BOE.value = w; if (!strassendampf) strassendampf = new Strassendampf(scene, himmel.maler ? himmel.maler.u : null); if (himmel.maler) strassendampf.W.himmel(himmel.maler.u); else strassendampf.W.ohneMaler(himmel); strassendampf.schritt(spiel.stufe, w, kamera.position); if (!laub) laub = new Windlaub(scene); laub.schritt(dt, warFrei ? w : 0, dampf.boe.value, himmel.hemi.color, spiel.stufe); }
    if (!laternen && W.ferne && W.ferne.stadt) laternen = new Laternenlicht(scene, [...W.ferne.stadt.plan.dinge.filter((d) => d.art === 'lampe'), ...W.lichter.map((l) => ({ x: l.x, y: 0.15, z: l.z - 1.2, a: 0 }))]); if (laternen) laternen.schritt();
    VIERTELAN.value = 1; const k = kamera.position, n = nullTiefe(k.x, k.z), w = bild.wirkung; if (!nullstaub) nullstaub = new Nullstaub(scene); nullstaub.schritt(n, spiel.stufe, canvas.height); if (!nullszenen) nullszenen = new Nullszenen(scene); nullszenen.schritt(n, k, spiel.stufe); w.null = Math.max(n, 0.6 * (warFrei ? lage.jetzt.bruch : 0)); { const f = scene.fog.color; const h = Math.min(1, Math.max(0, (k.y - 20) / 80)), r = lage.jetzt.regen; w.nebel.set(f.r * (0.86 - 0.3 * r), f.g * (0.9 - 0.24 * r), f.b * (1.04 - 0.14 * r), himmel.nebel * (1 - 0.45 * h)); } w.uhr = WIND.value;
    SKIZZE.x = 235; SKIZZE.y = 20; SKIZZE.z = -262; SKIZZE.w = n > 0 ? 9.5 + 0.5 * Math.sin(WIND.value * 0.6) : 0; SKIZZEZEIT.value = WIND.value;   // one corner of the shop house that hangs in the air is still a drawing
  };
  const riss = new Himmelsriss(scene), rissFest = parseFloat(url.get('riss'));   // golden crack: a time of day shows it with riss: 0..1 (himmel.js); ?riss=1 for a look
  himmel.sichtweite = S.sichtweite;
  himmel.schatten(S.schatten);
  const ZEIT0 = brooklyn ? 'gold' : 'abend';
  let zeit = url.get('zeit') || ZEIT0;
  if (!ZEITEN[zeit]) zeit = ZEIT0;
  himmel.setze(zeit);
  const blaster = new Blaster(FUNKE.gewehr), klang = new Klang(), funkeKlang = new FunkeKlang(klang), kulisse = new Kulisse(klang), gegnerAudio = new GegnerAudio(klang), fracture = new FractureKlang(klang, kulisse);
  // the elevated railway on the viaduct (bahn.js): it runs on the city's power, so it stops and goes dark whenever the lamps go out
  const mBahn = lichthafen ? await lade('bahn') : null;
  if (mBahn) {
    W.bahn = new Bahn(scene, M, Object.fromEntries(Object.entries(mBahn).map(([k, v]) => [k, flach(v)])), { schatten: stufe === 'hoch', klang });
    const licht = W.innenLicht; W.innenLicht = (an) => { if (licht) licht(an); W.bahn.strom(an); };
    W.bahn.strom(zeit !== 'dunkel' && zeit !== 'stromlos');   // starting straight into a blackout (?zeit=stromlos) never calls innenLicht
  }
  // adaptive music (musik.js) and recorded voices (stimme.js, stimmen.mp3/.json): the music ducks under every voice
  const musik = new Musikdirektor(klang, { stufe }), stimme = new Stimme(klang), sendung = new Sendung();
  let belBasis = null;   // exposure before Brask's broadcast: the city's light flickers while he talks
  klang.duck = (t, d) => musik.duck(t, d);
  klang.herzTakt = (schnell) => musik.puls(schnell);
  stimme.lade();   // fetch the voices right away, so the first line of a mission already has one
  const schuss = new Schuss(scene, mWaffe, M);
  bild.vorn = { scene: schuss.szene, kamera: schuss.kamera, groesse: (w, h) => schuss.groesse(w, h) };
  bild.setze(stufe, scene, kamera);
  const wetter = new Wetter(zufall(Date.now() % 100000));
  if (url.get('wetter')) { wetter.erzwinge(url.get('wetter')); if (url.get('wetter') === 'regen') { wetter.regen = wetter.ziel; wetter.nass = 1; } wetter.rest = 1e9; }
  const luft = new Luft(scene, W.lichter, { viele: S.luft, staub: S.partikel * 0.5 });
  const weg = { g: new THREE.Group(), t: 0, still: 9, stand: 0, ziel: 'null', boden: () => spieler.k.y }; scene.add(weg.g);
  const leit = new Leitlicht(scene, W.lichter || [], naechstesZiel);   // lantern guidance to the next target

  const eingabe = new Eingabe(canvas);
  const spieler = new Spieler(kamera, raum, eingabe);
  eingabe.empf = parseFloat(merk.hol('empf')) || 1;
  eingabe.empfZiel = parseFloat(merk.hol('empfZiel')) || 1;
  eingabe.belegung = ladeBelegung(merk.hol('tasten'));
  spieler.sicht = Math.max(80, Math.min(110, parseFloat(merk.hol('sicht')) || spieler.sicht));
  spieler.sichtDynamisch = merk.hol('dynsicht') !== 'aus';
  Blaster.selbst = merk.hol('autolade') !== 'aus';
  let autoSprint = merk.hol('autosprint') !== 'aus', zielUm = merk.hol('zielart') === 'um';   // zielUm: Zielen umschalten statt halten
  spieler.wackeln = merk.hol('wackeln') !== 'aus';   // Bibel: Bildwackeln und Blitze lassen sich abschalten
  klang.laut(merk.hol('laut') === null ? 0.7 : parseFloat(merk.hol('laut')) || 0);
  klang.stufe(stufe);
  { let mix = {}; try { mix = JSON.parse(merk.hol('mix')) || {}; } catch (e) { /* noch nichts gemerkt */ } for (const n of REGLER) if (mix[n] !== undefined) klang.regler(n, mix[n]); }
  const anzeige = new Anzeige();
  anzeige.tasten(eingabe.belegung, tastenName);
  if (GB) {
    // minimap of Lighthaven: water, core, park, streets, plaza, key places
    anzeige.stadtKarte = (x, X, Z) => {
      const poly = (pts, f) => { x.fillStyle = f; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(X(p.x), Z(p.z)) : x.moveTo(X(p.x), Z(p.z)))); x.closePath(); x.fill(); };
      const linie = (pts, b, f) => { x.strokeStyle = f; x.lineWidth = Math.max(1, b * anzeige.kx); x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(X(p.x), Z(p.z)) : x.moveTo(X(p.x), Z(p.z)))); x.stroke(); };
      for (const t of GB.teile) if (t.art === 'meer') poly([...t.kueste, { x: 3000, z: 3000 }, { x: -3000, z: 3000 }], 'rgba(40, 80, 120, 0.7)');
      for (const t of GB.teile) if (t.art === 'fluss') linie(t.punkte, t.breite, 'rgba(40, 80, 120, 0.7)');
      for (const t of GB.teile) if (t.art === 'boden') poly(t.umriss, 'rgba(96, 108, 132, 0.55)');
      for (const t of GB.teile) if (t.art === 'park') poly(t.umriss, 'rgba(70, 140, 84, 0.75)');
      for (const t of GB.teile) if (t.art === 'strasse') linie(t.punkte, t.breite, 'rgba(20, 24, 32, 0.9)');
      for (const t of GB.teile) if (t.art === 'tunnel') poly(t.umriss, 'rgba(255, 196, 92, 0.22)');
      for (const t of GB.teile) if (t.art === 'haus' && t.farbe) { x.fillStyle = t.farbe; x.fillRect(X(t.cx) - 1.5 * anzeige.dpr, Z(t.cz) - 1.5 * anzeige.dpr, 3 * anzeige.dpr, 3 * anzeige.dpr); }
    };
  }
  const gefecht = new Gefecht({ scene, raum, modelle: mKampf || {}, leute: mLeute, M, schuss, klang, fuhrpark, spieler, kamera, r: zufall(Date.now() % 1000000), handy });
  gefecht.abreissbar = platzKoll.filter((b) => b.art === 'deckung');
  // game feel (gefuehlbild.js): shake, FOV kick, hit-stop, pickups, multi-kills, jump/sprint/menu/objective sounds – other modules call spiel.gefuehl
  const gefuehl = gefecht.gefuehl = new Gefuehlbild({ scene, spieler, klang, anzeige, halt: (s) => { haltBild = Math.max(haltBild, s); } });
  { const g = klang.geschafft.bind(klang); klang.geschafft = () => { g(); schuss.sieg(); }; }   // Funke dreht nach einem Sieg das Gewehr
  anzeige.beiZiel = () => gefuehl.ton('ziel'); anzeige.beiHeil = () => gefuehl.ton('heil'); anzeige.beiUlti = () => gefuehl.ton('einrasten'); anzeige.beiBereit = () => gefuehl.ton('bereit'); anzeige.beiBruch = () => gefuehl.ton('platte');
  // buildings you can enter: cellars and shafts below 0, and the walk graph for robots
  for (const b of W.innen || []) raum.gruben.push(...(b.gruben || [])); if (GB && GB.gelaende) raum.gelaende = GB.gelaende;
  gefecht.schlacht.innen = W.innen || [];
  gefecht.flaschen = null;   // set below, once Funke's tanks exist
  const held = gefecht.held, schlacht = gefecht.schlacht;
  const zahlen = new Zahlen(), zahlenbild = new Zahlenbild(document.getElementById('hud'));
  const heldenbild = new Heldenbild(schuss, scene, gefecht.bild.rauch);
  const faeuste = new Faeuste(), blitzK = new Blitz(), gnade = new Gnade(), volta = new Volta();
  const bild2 = new Heldenbild2(schuss, scene, heldenbild);

  // Was gerade läuft: 'menue', 'frei', 'wellen' oder 'kampagne'
  const lauf = { art: 'menue', pause: false, pauseSeit: 0, tot: 0, wellen: null, punkte: 0, roboter: 0, kampagne: null, marke: null, siegUhr: 0 };
  const spiel = { scene, kamera, bild, himmel, wetter, luft, blaster, schuss, klang, spieler, verkehr, fuhrpark, raum, W, M, T, eingabe, gefecht, anzeige, lauf, zeit, stufe, uhr: 0, riss, modelle: { stadt: mStadt, autos: mAutos, kampf: mKampf, leute: mLeute, helden: mHelden, axt: mAxt } };
  const adern = aetherAdern(schuss.halter);
  spiel.leit = leit; spiel.gegnerfigur = aegisFigur; spiel.lauf = lauf; spiel.gefuehl = gefuehl; window.__spiel = spiel;
  const kraefteC = { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, bild2, schuss, raum, lauf, blaster, faeuste, blitzK, handy };
  const kraefte = baueKraefte(kraefteC);
  const wurf = new Axtwurf(), brenner = spiel.brenner = new Brenner(), flaschen = spiel.flaschen = gefecht.flaschen = new Flaschen(), feuerbild = new Feuerbild(scene), qualm = new Flakbild(scene), glut = new Glut(), GLUT_WURF = 24;
  // story events of the campaign (pods, door strokes, the knocking Walker, the 44 bus, lanterns, bystanders)
  const sag = (wer, text) => {
    const st = { laeufer: 'Clearance crew', fahrer: 'Bus driver', kommissar: 'Inspector', schirm: 'Plaza screen' }[wer];
    if (st && !text.startsWith('*')) anzeige.rede(st, text, Math.max(2.8, 1.4 + text.length * 0.05), (SPRECHER[wer] || {}).farbe, true); else anzeige.hinweis(text.replace(/\*/g, ''), 2.8);
  };
  const ereignisse = new Ereignisse({ scene, raum, setze: (art, x, z, opt) => gefecht.setze(art, x, z, opt), sag,
    musik, modelle: mLegion || {}, leute: mLeute, drohne: () => gefecht.lbild._baue(), gegner: () => gefecht.schlacht.gegner, treffe: (g, s) => { if (!gefecht.fern) gefecht.schlacht.treffe(g, s, false, false); }, abziehen: () => { for (const q of gefecht.landungen.schiffe) q.fracht.length = 0; }, film: (e) => filmStart(e), entferne: (g) => { const a = gefecht.schlacht.gegner, i = a.indexOf(g); if (i >= 0) a.splice(i, 1); gefecht.bild.weg(g); }, schuss, klang, spieler, teile: (W.graubox && W.graubox.teile) || [], innen: W.innen || [] });
  spiel.buttonDa = buttonDa; const leitung = new Freileitung((W.lichter || []).filter((p) => p.y < 9).map((p) => ({ x: p.x, z: p.z })));
  Object.assign(spiel, { heldenbild, faeuste, blitzK, bild2, kraefte, volta });
  kraefteC.volta = volta;
  const heldenspiel = spiel.heldenspiel = baueHeldenspiel({ eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, lauf, scene, handy, stufe: () => spiel.stufe || stufe, brooklyn, modelle: { button: () => ladeButton(spaeter), helden: () => mHelden, patch: () => mPatch, ori: () => mOri || {}, oriHand: () => spaeter('ori_hand').then((d) => d && ladeGlb(d)), bemalt: (n) => ladeBemalt(new URL(`bemalt/${n}.glb?v=${PAKET.bemalt[n]}`, import.meta.url).href) }, wahl: (n) => merk.hol(n), viele: () => ({ hoch: 1, mittel: 0.55 }[spiel.stufe || stufe] || 0.2),
    halt: (s) => { haltBild = Math.max(haltBild, s); }, zeitlupe: (s) => { zeitlupe = Math.max(zeitlupe, s); }, schlagbild: () => bild.schlag(), zuZweit: () => netz.offen, haken: (GB && GB.haken) || [] });

  // Physik (Jolt) lädt im Hintergrund nach: Wrackteile und lose Dinge auf der Straße. Ohne sie läuft das Spiel wie bisher.
  const stelleDinge = () => {
    const P = gefecht.physik;
    if (!P) return;
    if (bruchspiel) { bruchspiel.stelleLose(); return; }
    P.leeren('dinge');
    if (!GB) for (const d of strassendinge(freiIm(raum, GRENZE), zufall(4711))) P.ding(d.art, d.x, d.y, d.z, d.gier);
    gefecht.pbild.dinge(P.dinge);
  };
  spiel.comicStudio = () => comicStudio(); spiel.ereignisse = ereignisse; spiel.THREE = THREE; spiel.kamera = kamera; spiel.szene = scene; spiel.gefecht = gefecht; spiel.welt = W; spiel.spieler = spieler;   // for tests (tests/rauch.mjs TUN)
  // landing ships come out of the fleet, else from far out over the sea; now and then one clamps onto a flat roof
  // near the target and sets its Walkers up there (player, 10 Dec)
  // short camera moments (player, 10 Dec: quick, only where the story needs them; Enter or a click skips). The camera rises
  // from Funke's eyes, looks over the city toward "ziel", and comes back. dunkel: the city is still dark for that many
  // seconds of the shot, then the light comes back (the grid restart).
  let film = null;
  const _fq = new THREE.Quaternion(), _fo = new THREE.PerspectiveCamera(), _fp = new THREE.Vector3();
  const filmStart = (e) => {
    if (lauf.art !== 'kampagne') return;
    if (e.szene && szene(e.szene)) return;   // a full scene (szenen.js); the shots below are the plain version without it
    film = { t: 0, dauer: e.dauer || 3.6, hoch: e.hoch || 28, ziel: e.ziel || [0, 0], dunkel: e.dunkel || 0, hell: !e.dunkel };
    // cutscene (29 Dec): a list of shots – each moves the camera from von to nach while it looks from blick to blick2,
    // fades through black between shots (hart: a straight cut), may show a title card and a line of radio/subtitle
    if (e.schnitte && e.schnitte.length) { film.schnitte = e.schnitte; film.nr = -1; film.st = 0; film.dauer = e.schnitte.reduce((a, q) => a + (q.dauer || 3), 0); film.hell = true; filmBlende(1, 0); }
    document.body.classList.add('film'); spieler.gesperrt = true; eingabe.feuer = false;
  };
  const blendeEl = document.getElementById('blende'), skipEl = document.getElementById('film-weiter');
  const filmBlende = (o, dauer = 0.35) => { if (!blendeEl) return; blendeEl.style.transition = `opacity ${dauer}s`; blendeEl.style.opacity = o; };
  const _fa = new THREE.Vector3(), _fb = new THREE.Vector3();
  const filmSchnitt = (dt) => {
    const q = film.schnitte;
    film.st += dt;
    if (film.nr < 0 || film.st >= (q[film.nr].dauer || 3)) {
      if (film.nr >= 0) film.st -= q[film.nr].dauer || 3; else film.st = 0;
      film.nr++;
      if (film.nr >= q.length) return false;
      const s = q[film.nr];
      if (s.titel) anzeige.banner(s.titel[0], s.titel[1] || '', Math.min(4, (s.dauer || 3) - 0.3), 'film');
      if (s.funk) welt.funk(s.funk.wer, s.funk.text, 'funk');   // queued: a cut must not swallow the line while the one before still talks
      if (s.zeit) setzeZeit(s.zeit);
      filmBlende(0, film.nr === 0 ? 0.6 : 0.25);
    }
    const s = q[film.nr], d = s.dauer || 3, p = Math.min(1, film.st / d), f = p * p * (3 - 2 * p);
    const ein = s.langsam === false ? p : 0.15 * p + 0.85 * f;   // mostly eased, never fully stopped
    _fa.fromArray(s.von).lerp(_fb.fromArray(s.nach || s.von), ein);
    kamera.position.copy(_fa);
    _fa.fromArray(s.blick).lerp(_fb.fromArray(s.blick2 || s.blick), ein);
    kamera.lookAt(_fa);
    // fade to black just before the next shot (not before a hard cut, not after the last one: it hands back softly)
    const naechste = q[film.nr + 1];
    if (naechste && !naechste.hart && d - film.st < 0.3) filmBlende(1, 0.25);
    schuss.gelenk.visible = false;
    return true;
  };
  const filmEnde = () => {
    if (!film) return;
    filmBlende(0, 0.5); if (skipEl) skipEl.classList.remove('an');
    if (!film.hell) { himmel.setze(spiel.zeit); kernHalo(false); if (W.innenLicht) W.innenLicht(true); if (W.schirme) W.schirme(spiel.schirme || 'an'); }
    film = null; document.body.classList.remove('film'); spieler.gesperrt = !!lauf.tot; schuss.gelenk.visible = true;
  };
  const filmSchritt = (dt) => {
    if (!film) return;
    if (film.t === 0 && film.dunkel) { himmel.setze('stromlos'); kernHalo(true); if (W.innenLicht) W.innenLicht(false); if (W.schirme) W.schirme('aus'); }
    film.t += dt;
    if (!film.hell && film.t >= film.dunkel) { film.hell = true; himmel.setze(spiel.zeit); kernHalo(false); if (W.innenLicht) W.innenLicht(true); if (W.schirme) W.schirme(spiel.schirme || 'an'); klang.stromAn(); }
    if (film.t >= film.dauer || eingabe.war('weiter') || lauf.tot || lauf.art !== 'kampagne') { filmEnde(); return; }
    if (film.schnitte) { if (skipEl && film.t > 1) skipEl.classList.add('an'); if (!filmSchnitt(dt)) filmEnde(); return; }
    const k = spieler.k, [zx, zz] = film.ziel, l = Math.hypot(zx - k.x, zz - k.z) || 1;
    const w = film.t < film.dauer - 0.8 ? Math.min(1, film.t / 1.1) : Math.max(0, (film.dauer - film.t) / 0.8), f = w * w * (3 - 2 * w);
    _fp.set(k.x - (zx - k.x) / l * 10, k.y + film.hoch, k.z - (zz - k.z) / l * 10);
    _fo.position.copy(_fp); _fo.lookAt(zx, 4, zz); _fq.copy(_fo.quaternion);
    kamera.position.lerp(_fp, f); kamera.quaternion.slerp(_fq, f);
    schuss.gelenk.visible = f < 0.05;
  };
  let dachBis = 0;
  gefecht.herkunft = (x, z, fracht) => {
    const von = ereignisse.vonFlotte(x, z) || { x: x * 0.8, y: 82, z: z + 280 }, jetzt = performance.now() / 1000;
    let dach = null;
    if (W.daecher && W.daecher.length && jetzt > dachBis && fracht.length <= 5 && fracht.includes('laeufer') && fracht.every((a) => a === 'laeufer' || a === 'spaeher') && Math.random() < 0.55) {
      let bw = 32;
      for (const d of W.daecher) { const w = Math.hypot(d.cx - x, d.cz - z); if (w < bw && w > 6) { bw = w; dach = d; } }
      if (dach) dachBis = jetzt + 18;
    }
    return { von, dach };
  };
  spiel.physik = null;
  if (url.get('physik') !== '0') {
    ladeJolt(() => import(new URL('./heldenphysik.js', import.meta.url).href)).then((J) => {
      const P = new Physik(J, { max: handy ? 36 : 90, koerper: W.koll.length + 1500 });
      P.welt(bruch ? [...W.koll, ...bruch.feste] : W.koll, 1200, raum.gruben);
      gefecht.physikAn(P, new Physikbild(scene, handy));
      stelleDinge();
      spiel.physik = P;
    }).catch((e) => { spiel.physik = false; console.warn('Physik nicht verfügbar: ' + (e && e.message)); });
  }

  // Der gewählte Held: Werte, Bewegung, Bild, Anzeige
  let zielAn = false, zielt = false;   // Zielen: am Handy umgeschaltet, sonst gehalten
  const setzeRennen = (h) => {   // am Handy rennt der Held immer von selbst (es gibt keinen Laufknopf)
    spieler.autoRennen = !!h.autoRennen && (autoSprint || eingabe.touch);
    eingabe.schiebtRennen = !h.autoRennen || autoSprint;
  };
  const waehleHeld = (id) => {
    id = gueltigerHeld(id, HELDEN_ERLAUBT);
    const h = HELDEN[id];
    spiel.heldId = id; if (HELDEN_WAEHLBAR.includes(id)) merk.setz('held', id);
    held.setze(h);
    Object.assign(spieler, { laufTempo: h.lauf, rennTempo: h.renn, luftZug: h.luftZug || 9, sprungKraft: h.sprungKraft || 7.4, schwebt: false, gleitet: false, fovPlus: 0, ruhig: false, antritt: h.antritt || 0, kannRollen: !!h.rollt, rolle: 0 });
    setzeRennen(h);
    zielAn = false; zielt = false; eingabe.zoomF = 1;
    spieler.koerper(h.koerper || KOERPER);
    heldenbild.setze(id); bild2.setze(id); schuss.lcdSichtbar(false); anzeige.held(h); if (spiel.nimmWahl) spiel.nimmWahl(); 
    faeuste.neu(); blitzK.neu(); volta.neu(); heldenbild.stab(null); kraefte.neu(); heldenspiel.waehle(id); if (spiel.maleWaffe) spiel.maleWaffe();
  };

  // resize (full screen fires a burst of them): one rebuild 150 ms after the last
  let groesseUhr = 0;
  addEventListener('resize', () => { clearTimeout(groesseUhr); groesseUhr = setTimeout(() => bild.groesse(), 150); });
  // a lost WebGL context (too little GPU memory, a driver reset) no longer kills the game: pause, wait, rebuild the passes
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); bild.verloren = true; if (lauf.art !== 'menue' && !lauf.pause) pause(true); anzeige.hinweis('Graphics reset – one moment', 3); });
  canvas.addEventListener('webglcontextrestored', () => { bild.verloren = false; setzeStufe(spiel.stufe); });

  const setzeZeit = (n) => { if (!ZEITEN[n] || n === spiel.zeit) return; spiel.zeit = n; himmel.setze(n); if (W.innenLicht) W.innenLicht(n !== 'dunkel' && n !== 'stromlos'); $('k-zeit').textContent = ZEITEN[n].name; };
  const naechsteZeit = () => { const n = Object.keys(ZEITEN); setzeZeit(n[(n.indexOf(spiel.zeit) + 1) % n.length]); };
  $('k-zeit').textContent = ZEITEN[zeit].name;
  $('k-zeit').onclick = naechsteZeit;
  const setzeStufe = (n) => { if (!STUFEN[n]) return; spiel.stufe = n; klang.stufe(n); himmel.schatten(STUFEN[n].schatten); bild.setze(n, scene, kamera); $('k-stufe').textContent = 'Grafik: ' + n; lichtvorrat.setze(STUFEN[n].lichter); if (spiel.unterwegs) spiel.unterwegs.stufe = n; leistung.neueStufe(n); };
  const naechsteStufeVon = () => { const n = Object.keys(STUFEN); setzeStufe(n[(n.indexOf(spiel.stufe) + 1) % n.length]); };
  // measures, regulates and shows (F3), stress test (F4): leistungsbild.js
  const kontakt = new Kontaktschatten(scene);
  const leistung = spiel.leistung = new Leistung({ spiel, probe: probe2, darfStufe: grafikAuto, fest: url.get('skala') === 'fest', beginne: (...a) => beginne(...a),
    setzeStufe: (n) => { merk.setz('profil2', n); setzeStufe(n); } });
  $('k-stufe').textContent = 'Grafik: ' + stufe;
  $('k-stufe').onclick = naechsteStufeVon;

  // Wie hart die Roboter treffen: Einstellung × Gerät × Fortschritt (frühe Kapitel und Wellen sind milder)
  const KAPITEL_STAERKE = [0.55, 0.7, 0.8, 0.9, 1, 1];
  // difficulty (schwierigspiel.js): the damage factor of a level sits in held.schaden, not here
  const schw = spiel.schwierig = new SchwierigSpiel({ fest: url.get('schwer'), merk, gefecht, held, spieler, blaster, lauf, T: { FUNKE, ORI, CHALK, PATCH, BALLAST, VOLTA } });
  gefecht.hilfe = () => schw.hilfe; gefecht.fracht = (L) => schw.fracht(L);
  const rekordMerk = { hol: (k) => merk.hol(eigenerRekord(k, schw.id, [INFINITY_SPEICHER])), setz: (k, v) => merk.setz(eigenerRekord(k, schw.id, [INFINITY_SPEICHER]), v) };   // CUSTOM keeps records of its own
  const staerke = () => {
    let f = handy ? 0.8 : 1;
    if (lauf.wellen) f *= 0.7 + 0.04 * Math.max(0, lauf.wellen.welle - 1);
    else if (lauf.platz && lauf.platz.plan) f *= lauf.platz.plan.schaden * lauf.platz.s.schutz;   // plaza waves: every wave hits harder, Plating softens it
    else if (lauf.kampagne && lauf.kampagne.aktuell) f *= KAPITEL_STAERKE[lauf.kampagne.aktuell.kapitel - 1] || 1;
    return f;
  };
  const kampagneStand = () => Math.max(0, Math.min(MISSIONEN.length, parseInt(merk.hol(KAMPAGNE_SPEICHER) || '0', 10) || 0));
  // missions of the new story, each on its own (own checkpoint, own ending); lauf.lockdown is the running one
  const EINZEL = { lockdown: LOCKDOWN, mission01: MISSION01 }, EINZEL_SPRECHER = { ...LOCKDOWN_SPRECHER, ...MISSION01_SPRECHER, ...OFFEN_SPRECHER };
  const lockdownStand = (m = MISSION01) => {
    const n = parseInt(url.get('schritt') || '', 10);   // for tests: begin right after safe point n
    if (n > 0) return { schritt: n, ort: (m.schritte.slice(0, n).reverse().find((d) => d.ort) || {}).ort || m.start };
    try { return JSON.parse(merk.hol(m.id) || '{}') || {}; } catch { return {}; }
  };   // { schritt, ort } of the last safe point
  const vollesMagazin = () => Object.assign(blaster, { magazin: blaster.groesse, rest: 0, warte: 0, streuung: 0 });

  const uebung = { zweit: 0, laufen: 0, umsehen: 0, rennen: 0, feuer: 0, gier: null };
  // skill tree (fertigkeiten.js): points from missions, side goals and plaza waves, spent in the Station 9 workshop
  let skill = liesSkill(merk.hol('fertigkeiten'));
  const skillTabellen = { funke: FUNKE, faust: FAUST, blitz: BLITZ_WERTE, axt: AXT };
  // permanent skills first, then the cards of the running Infinity run on top (they never reach the save)
  let infBoni = null, infBasis = null;
  let infIch = null;
  const infWende = () => { heldZurueck(); if (!infBoni) return; wendeKarten(infBoni, { FUNKE, AXT, blaster, spieler }, infBasis); if (spiel.heldId !== 'funke' && infIch) wendeHeld(spiel.heldId, infIch.stufen, infIch.plus, infBoni.tempo); };
  const wendeSkill = (st, T) => { schw.skala.zurueck(); wendeSkillRoh(st, T); infWende(); schw.skaliere(); };
  schw.tabellen = () => { schw.skaliere(); Blaster.endlos = schw.satz.munition; };
  const infAnwenden = (b, ich = null) => {
    infIch = ich;
    if (b && !infBasis) infBasis = merkeBasis({ blaster, spieler });
    if (!b && infBasis) { Object.assign(blaster, infBasis.blaster); Object.assign(spieler, infBasis.spieler); infBasis = null; }
    infBoni = b; wendeSkill(skill, skillTabellen);
  };
  wendeSkill(skill, skillTabellen);
  const skillFrei = () => ({ wendt: merk.hol('frei_wendt') === '1', zweit: merk.hol('frei_zweit') === '1' || kampagneStand() > MISSIONEN.findIndex((m) => m.id === 'wache9') });
  // 29 Dec (Justin: "mach den workshop raus"): no menu any more – upgrades unlock by themselves as the campaign goes on
  const skillAuto = () => {
    const neu = [];
    for (const h of [spiel.heldId || 'funke', 'funke', 'volta'].filter((q) => BAEUME[q])) { let r; while ((r = kaufeSkill(skill, h, skillFrei())).ok) { neu.push(BAEUME[h].stufen[(skill.gekauft[h] || 0)]); skill = r.st; } }
    if (!neu.length) return;
    merk.setz('fertigkeiten', JSON.stringify(skill)); wendeSkill(skill, skillTabellen);
    anzeige.hinweis(`Upgrade: ${neu[0].name} – ${neu[0].text}`, 3.2);
  };
  const skillPunkt = (r) => { skill = r.st; merk.setz('fertigkeiten', JSON.stringify(skill)); skillAuto(); };
  const werkstatt = () => {
    const frei = skillFrei(), L = $('w-liste');
    $('w-punkte').textContent = String(skill.punkte);
    L.textContent = '';
    for (const [held, B] of Object.entries(BAEUME)) {
      const n = skill.gekauft[held] || 0, k = naechsterSkill(skill, held, frei), box = document.createElement('div');
      box.className = 'ast' + (held === spiel.heldId ? ' mein' : '');
      box.innerHTML = `<h3>${HELDEN[held].name} · ${B.name}</h3>` + B.stufen.map((st, i) => `<div class="stufe ${i < n ? 'hat' : i === n ? 'naechste' : ''}"><b>${i + 1}. ${st.name}</b><small>${st.text}${st.frei && !frei[st.frei] ? ' – unlocked in the story' : ''}</small></div>`).join('');
      const b = document.createElement('button');
      b.dataset.a = 'skill'; b.dataset.w = held;
      b.innerHTML = k.geht ? `<b>Learn ${k.stufe.name}</b><small>1 point</small>` : `<b>${k.grund === 'complete' ? 'Complete' : k.grund === 'story' ? 'Locked' : 'Learn ' + k.stufe.name}</b><small>${k.grund === 'points' ? 'no points left' : k.grund === 'story' ? 'Mara builds it in mission 3' : 'every step learned'}</small>`;
      if (!k.geht) b.classList.add('zu');
      box.appendChild(b); L.appendChild(box);
    }
    menue.zeige('werkstatt');
  };
  // Die Kampagne spricht nur über diese schmale Schnittstelle mit dem Spiel.
  const welt = {
    // co-op: whichever player is closer to the mark counts (either of you can reach a place)
    ort: () => {
      const P = schlacht.partner, m = lauf.marke;
      if (P && !P.tot && m && Math.hypot(P.x - m[0], P.z - m[1]) < Math.hypot(spieler.k.x - m[0], spieler.k.z - m[1])) return P;
      return spieler.k;
    },
    lebend: () => gefecht.lebend(),
    milde: () => gnade.milde(spieler.k.x, spieler.k.z) * schw.satz.anzahl, besetze: (L) => schw.besetze(L), rast: () => schw.satz.rast,
    setze: (art, x, z, opt) => gefecht.setze(art, x, z, opt),
    landen: (x, z, fracht) => gefecht.landen(x, z, fracht),
    nahe: (x, z, r) => gefecht.schlacht.gegner.filter((g) => g.leben > 0 && !g.a.flug && Math.hypot(g.k.x - x, g.k.z - z) < r).length,
    plaetze: (n, um, min, max) => gefecht.plaetze(n, um, min, max),
    griffe: (L, nach) => offen.setzeGriffe(L, nach), griffeOffen: () => offen.griffeOffen(),   // things to do with [F] held (open world)
    raeume: () => { if (offen && offen.an) offen.raeumeMission(); gefecht.raeume(); ereignisse.begleiter(null); gefecht.schlacht.schuetzlinge = []; },
    weg: (von, nach) => naechstesZiel(von, nach),
    begleiter: (o) => ereignisse.begleiter(o),
    schuetzlinge: (L) => { gefecht.schlacht.schuetzlinge = L || []; },
    // Oskar (escort): the nearest robot he has not called out yet, where the player looks, and his switch boxes
    naechsterGegner: (x, z, r, schon) => {
      let best = null, bw = r;
      for (const g of gefecht.schlacht.gegner) { if (g.leben <= 0 || g.zustand === 'landet' || (schon && schon.has(g.nr))) continue; const d = Math.hypot(g.k.x - x, g.k.z - z); if (d < bw) { bw = d; best = g; } }
      return best && { nr: best.nr, x: best.k.x, z: best.k.z, flug: !!best.a.flug };
    },
    richtung: () => ({ x: spieler.richtung.x, z: spieler.richtung.z }),
    wirke: (art, x, z) => gefecht.schlacht.zone(art, x, z),
    objekt: (typ, x, z, leben) => gefecht.objekt(typ, x, z, leben),
    entferne: (id) => gefecht.dinge.entferne(id),
    // Lockdown: the squad turns, the power awakens, the shop burns
    feindlich: () => gefecht.schlacht.feindlich(),
    erwache: () => { brenner.zellen = FUNKE.zellen.anzahl; eingabe.einmal.add('super'); bild.schlag(); spieler.beben = Math.min(2, spieler.beben + 1); },
    brand: (x, z, r, t = 45) => { const da = (gefecht.schlacht.felder || []).find((f) => f.x === x && f.z === z); if (da) da.t = t; else gefecht.schlacht.feuerfeld(x, z, r, t); },
    // mission 01: a breakable thing of the street, and the heat in rifle and axe
    zerbrochen: (art, o) => { let best = null, bw = 3; for (const q of bruch ? bruch.liste : []) if (q.art === art) { const w = Math.hypot(q.x - o[0], q.z - o[1]); if (w < bw) { bw = w; best = q; } } return !best || best.stufe === 2; },
    hitze: () => brenner.stufen,
    objektLebt: (id) => gefecht.dinge.lebt(id),
    sammler: (typ, x, z, y, name, satz) => gefecht.sammler(typ, x, z, 0, y, name, satz),
    ereignis: (e) => { if (!(offen && offen.an && offen.ereignis(e))) ereignisse.starte(e); },
    invasionNah: () => ereignisse.invasionNah,
    gesammelt: (id) => gefecht.dinge.gesammelt(id),
    funk: (wer, text, art) => {
      anzeige.funk(((lauf.lockdown || lauf.art === 'offen') && EINZEL_SPRECHER[wer]) || SPRECHER[wer] || { name: wer }, text, wer); klang.funk(); stimme.sag(wer, text, art);
      // the Architect is on the plaza screens (not in the HUD), the song too slow and too big, the lights flicker
      if (wer === 'architekt') { const d = stimme.dauer(wer, text) || Math.max(2.4, 1.2 + text.length * 0.06); sendung.zeige(d + 0.8, text); musik.brask(d); }
    },
    sprechzeit: (wer, text) => stimme.dauer(wer, text),
    bisPause: () => musik.bisPause(),
    ziel: (text) => anzeige.ziel(text),
    marke: (o) => { lauf.marke = o; leit.setze(o, spieler.k); const L = gefecht.bild.marken; L.length = 0; if (o) L.push({ x: o[0], z: o[1] }); },
    // power cut: every lamp, window and sign goes dark – only the screens stay lit (Brask's own power; Justin, 10 Dec)
    zeit: (n) => { const aus = n === 'dunkel' || n === 'stromlos'; setzeZeit(n); kernHalo(aus); if (W.schirme) W.schirme(n === 'dunkel' ? 'aus' : spiel.schirme || 'an'); },
    // tutorial (step 'lerne'): how much of an action the player has done so far, and the key for it on this hero
    uebung: (was) => {
      const z = eingabe.zahl, chip = (HELDEN[spiel.heldId] || HELDEN.funke).chips[0] || {};
      if (was === 'springen') return z.sprung || 0;
      if (was === 'kraft') return z.kraft || 0;
      if (was === 'zweit' && spiel.heldId === 'funke') return uebung.zweit;   // Hitze wirklich abgelassen
      if (was === 'zweit') return (z.rechts || 0) + (chip.taste === 'Shift' ? z.umschalt || 0 : 0) + (chip.taste === 'C' ? z.ausweichen || 0 : 0);
      return uebung[was] || 0;
    },
    lerneText: (was) => {
      const H = HELDEN[spiel.heldId] || HELDEN.funke, chip = H.chips[0] || {};
      if (was === 'zweit' && chip.name) return handy ? `Second attack – tap ${chip.touch || chip.name}: ${chip.name}` : `Second attack – ${chip.taste === 'RMB' ? 'right click' : chip.taste}: ${chip.name}`;
      if (was === 'rennen' && spiel.heldId === 'volta') return handy ? 'Fly – hold UP' : 'Fly – hold Space';
      if (handy) return { laufen: 'Walk along the Harbor Front – left thumb', umsehen: 'Look around – right thumb', springen: 'Jump – tap UP', rennen: 'Run – push the stick forward', feuer: 'Fire a few rounds over the water – hold FIRE' }[was] || null;
      return null;
    },
    // key prompt of a tutorial step; on a phone the keys become the on-screen buttons
    filmLaeuft: () => !!film || regie.an,   // a cutscene step waits for this (Enter skips)
    lehre: (art) => { lauf.lehre = art || null; },   // a teaching step (prologue: the slow first duel strikes)
    taste: (liste, fertig) => {
      const TOUCH = { W: 'STICK', A: null, S: null, D: null, Shift: 'SLIDE', R: 'RELOAD', E: 'POWER', LMB: 'FIRE', RMB: 'HEAVY', Space: 'JUMP', Maus: 'SWIPE' };
      if (liste && handy) liste = liste.map((p) => ({ k: [].concat(p.k).map((k) => (k in TOUCH ? TOUCH[k] : k)).filter(Boolean), t: p.t }));
      anzeige.taste(liste, fertig);
    },
    gelernt: () => {},   // the key prompt ticks itself off
    hinweis: (t, s) => anzeige.hinweis(t, s),
    // which weapons the story allows (prologue: none, then only the axe); 'alle' afterwards
    waffen: (art) => { lauf.waffen = art; if (art === 'axt') { waffe = 'axt'; axt.ziehe(); } if (art === 'keine') waffe = 'gewehr'; },
    // something Mara builds in the story (chapter 1, mission 3: the pressure valve on the right mouse button)
    frei: (was) => { merk.setz('frei_' + was, '1'); if (was !== 'wendt') anzeige.hinweis(was === 'zweit' ? handy ? 'New: vent the heat – RELOAD while hot' : 'New: vent the heat – R while hot' : 'New ability', 2.4); setTimeout(skillAuto, 2600); },
    // line of sight from a guard to the player (sneaking): nothing solid in between
    sichtFrei: (x1, z1, x2, z2) => { const dx = x2 - x1, dz = z2 - z1, d = Math.hypot(dx, dz) || 1; return raum.strahl(x1, 1.6, z1, dx / d, 0, dz / d, d - 0.6) === null; },
    schirme: (art) => { spiel.schirme = art; if (W.schirme) W.schirme(art); },
    wetter: (was) => { wetter.erzwinge(was); wetter.rest = 1e9; },
    // back to a point: inside a building, onto the nearest floor of it (the mission start: its own start point)
    versetze: (x, z, gier) => {
      for (const b of W.innen || []) {
        // shops you can walk into (laeden.js) have no start point – only the story buildings do (crash: 'y0.start.x', 10 Dec)
        if (b.start && Math.hypot(x - b.start.x, z - b.start.z) < 1) return spieler.setzeOrt(b.start.x, b.start.z, b.start.gier, b.start.y + 0.05);
        if (imBau(b, x, z, 0)) return spieler.setzeOrt(x, z, spieler.gier, 0.05);
      }
      spieler.setzeOrt(x, z, gier);
    },
    weiter: () => { const w = eingabe.war('weiter'); if (w) stimme.weiter(); return w; },   // a skipped line: its voice stops too
    boss: (an, d) => { gefecht.bossPlan = an && d ? { mitte: d.ort, name: d.name, titel: d.titel, radius: d.radius, rueckzug: d.rueckzug, ausgang: d.ausgang } : null; },
  };

  // --- Co-op (netz.js): the host plays Funke and runs the world, the guest joins by code and plays Volta
  const netz = spiel.netz = new Netz(url.get('netz') === 'lokal' ? 'lokal' : 'peer');
  const partnerbild = Object.assign(new Partnerbild(scene), { raum, gegner: () => gefecht.schlacht.gegner }), partnerSpur = new Nachlauf(0.1);
  const koop = spiel.koop = {
    uhr: 0, zuletzt: 0,
    gast: () => netz.offen && netz.rolle === 'gast', online: () => lauf.art === 'infinity' && !!infinity.kp, fern: () => lauf.art === 'mit' || (lauf.art === 'infinity' && !!infinity.kp && infinity.kp.gast), partner: null, wartet: null,
    wirt: () => netz.offen && netz.rolle === 'wirt',
    status: (t) => { $('z-status').textContent = t || ''; },
    startDaten: () => ({ art: lauf.art, x: spieler.k.x, y: spieler.k.y, z: spieler.k.z, gier: spieler.gier, zeit: spiel.zeit, marke: lauf.marke, ziel: koop.ziel }),
    zeige: () => {
      const an = netz.offen || netz.zustand === 'warte' || netz.zustand === 'suche';
      $('m-zusammen').classList.toggle('verbunden', an);
      const platz = $('m-platz');   // the lobby's "+" slot shows who is with you
      if (platz) {
        const partner = HELDEN[(koop.partner && koop.partner.held) || 'funke'] || HELDEN.funke;
        platz.classList.toggle('besetzt', netz.offen); platz.style.setProperty('--partner', partner.farbe);
        platz.querySelector('b').textContent = netz.offen ? partner.name : 'Invite';
        platz.querySelector('small').textContent = netz.offen ? 'is with you' : 'or join a friend';
      }
      const zeigCode = netz.rolle === 'wirt' && netz.code && netz.zustand !== 'fehler';
      $('z-code').textContent = zeigCode ? netz.code : '';
      $('z-link').textContent = zeigCode ? koop.adresse(netz.code) : '';
      if (netz.zustand === 'fehler') koop.status(koop.fehlerText + ' – try again in a moment.');
      else if (!an) koop.status('One of you hosts, the other one joins with the code. Everybody picks their own hero.');
      $('z-start').style.display = netz.offen && netz.rolle === 'wirt' ? '' : 'none'; $('z-wirt').style.display = netz.offen ? 'none' : ''; $('z-held').textContent = `You: ${HELDEN[spiel.heldId].name}${netz.offen && koop.partner ? ` · Partner: ${(HELDEN[koop.partner.held] || HELDEN.funke).name}` : ''}`;
      menue.zeige('zusammen');
    },
    oeffne: () => {
      netz.zu(); koop.partner = null;
      netz.gastgeber().then(() => koop.zeige(), () => koop.zeige());
      koop.zeige();
    },
    tritt: (roh) => {
      const code = sauberCode(roh);
      if (code.length < 4) { koop.status('Type the code your partner sees'); return; }
      netz.zu(); koop.partner = null;
      netz.beitreten(code).then(() => koop.zeige(), () => koop.zeige());
      koop.zeige();
    },
  };
  // Infinity online: both need the same map and the same game. The guest's page goes to the host's map if it has to
  koop.adresse = (code, o = { stadt: brooklyn ? 'brooklyn' : 'lichthafen', karte: url.get('karte') || '' }) => { const u = new URL(location.origin + location.pathname); u.searchParams.set('stadt', o.stadt); if (o.karte) u.searchParams.set('karte', o.karte); if (url.get('netz')) u.searchParams.set('netz', url.get('netz')); u.searchParams.set('beitreten', code); return u.href; };
  koop.vorstellen = () => netz.sende('hi', { v: ONLINE_VERSION, held: spiel.heldId, stadt: brooklyn ? 'brooklyn' : 'lichthafen', karte: url.get('karte') || '' });
  netz.an('hi', (m) => {
    koop.partner = { held: gueltigerHeld(m.held, HELDEN_ERLAUBT) };
    if (m.v !== ONLINE_VERSION) { koop.status('You two have different versions of the game – both reload the page (Ctrl + F5)'); koop.partner = null; return; }
    if (netz.rolle === 'gast' && (m.stadt !== (brooklyn ? 'brooklyn' : 'lichthafen') || (m.karte || '') !== (url.get('karte') || '')) && /^(brooklyn|lichthafen)$/.test(m.stadt) && /^\w{0,12}$/.test(m.karte || '')) { const code = netz.code; netz.zu(); location.href = koop.adresse(code, m); return; }
    if (netz.rolle === 'wirt' && koop.online() && !infinity.kp.da()) koop.ruf();   // a run is already on: come in
    if (lauf.art === 'menue' && menue.seite === 'zusammen') koop.zeige();
  });
  // the host's run, for the guest to come in
  koop.ruf = () => netz.sende('io', { seed: infinity.P.regeln.seed, stand: infinity.kp.stand(), stufe: schw.id, x: spieler.k.x, y: spieler.k.y, z: spieler.k.z, gier: spieler.gier });
  koop.beiMir = () => { const p = partnerSpur.proben[partnerSpur.proben.length - 1]; if (!p || performance.now() / 1000 - koop.zuletzt > 2.5) return { x: 1e9, y: 0, z: 1e9, r: 0.36, h: 1.8, tot: false, liegt: false, pause: true }; return Object.assign(koop.nachbar || (koop.nachbar = { r: 0.36, h: 1.8, partner: true }), { x: p.p.x, y: p.p.y, z: p.p.z, tot: !!p.p.tot, liegt: !!p.p.liegt, pause: !!p.p.pause, mass: p.p.mass || 1 }); };
  netz.an('io', (m) => { if (netz.rolle === 'gast' && Number.isFinite(m.seed)) beginne('infinity', { online: m }); });
  netz.an('in', (m) => { if (!koop.online()) return; if (m.k === 'ib') { if (koop.wirt()) infinity.kp.kommt(); } else if (m.k === 'iw') infinity.kp.geht(); else infinity.nachricht(m); });
  netz.an('status', (s) => { if (s.zustand === 'fehler') koop.fehlerText = s.text; koop.status(s.text); });
  addEventListener('pagehide', () => netz.zu());
  setInterval(() => netz.wache(), 1000);   // heartbeat apart from the frames: a paused game or a hidden tab stays connected
  $('z-codebox').addEventListener('click', () => { if (!netz.code || !navigator.clipboard) return; navigator.clipboard.writeText(koop.adresse(netz.code)).then(() => koop.status('Link copied – send it to your friend'), () => {}); });
  $('z-eingabe').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') koop.tritt(e.target.value); });
  netz.an('p', (m) => { koop.zuletzt = performance.now() / 1000; partnerSpur.dazu(koop.zuletzt, m); });
  netz.an('auf', () => {
    klang.marker(true);
    if (netz.rolle === 'wirt') {
      koop.status('Your partner is here – start Infinity');
      if (lauf.art !== 'menue') { anzeige.hinweis('Your partner joined the game', 3); if (lauf.art !== 'infinity') netz.sende('start', koop.startDaten()); }
    } else koop.status('Connected – waiting for the host to start');
    koop.vorstellen();
  });
  netz.an('zu', () => {
    partnerSpur.proben.length = 0;
    if (lauf.art !== 'menue') anzeige.hinweis('Your partner left the game', 3);
    koop.partner = null; if (koop.online()) infinity.kp.geht();
    if (lauf.art === 'mit') zumMenue();
    if (menue.seite === 'zusammen') koop.zeige();
  });
  netz.an('start', (m) => { if (netz.rolle === 'gast') { beginne('mit', m); if (m.marke) welt.marke(m.marke); if (m.ziel) anzeige.ziel(m.ziel); } });
  // the story: the host's campaign talks to the world through 'welt'; these calls go to the guest as well
  const FERN_WELT = ['funk', 'ziel', 'marke', 'zeit', 'schirme', 'wetter', 'ereignis', 'versetze', 'sammler', 'begleiter'];
  let begleiterUhr = 0;   // the escorted figure moves every frame: send it ten times a second
  for (const n of FERN_WELT) { const f = welt[n]; welt[n] = (...a) => { if (koop.wirt() && lauf.art !== 'menue' && (n !== 'begleiter' || !a[0] || performance.now() - begleiterUhr > 100)) { if (n === 'begleiter') begleiterUhr = performance.now(); netz.sende('kw', { n, a }); } if (n === 'ziel') koop.ziel = a[0]; return f(...a); }; }
  netz.an('kw', (m) => {
    if (lauf.art !== 'mit' || !FERN_WELT.includes(m.n)) return;
    if (m.n === 'versetze') welt.versetze(m.a[0] + 1.2, m.a[1] + 1.2);   // never on top of Funke
    else welt[m.n](...m.a);
  });
  netz.an('sw', (m) => { if (lauf.art === 'mit') gefecht.fernGenommen(m.x, m.z); });
  netz.an('ke', (e) => {
    if (lauf.art !== 'mit') return;
    if (e.typ === 'start') { anzeige.mission(e.kapitel, e.titel); anzeige.banner(e.titel, `Chapter ${e.kapitel} · ${KAPITEL[e.kapitel - 1] || ''}`, 3.4); klang.fanfare(); }
    else if (e.typ === 'geschafft') { anzeige.banner('Mission complete', e.titel, 3.4, 'blau'); klang.geschafft(); held.heile(100); ereignisse.leeren(); }
    else if (e.typ === 'gesichert') anzeige.hinweis('Secured', 1.6);
    else if (e.typ === 'leuteWeg') anzeige.hinweis(e.rest > 0 ? `They took a civilian – ${e.rest} left. Stop the pairs at the monument!` : 'The civilians are gone', 2.4);
    else if (e.typ === 'ende') anzeige.banner('The city is free', 'Campaign complete', 6, 'blau');
    else if (e.typ === 'gescheitert') anzeige.hinweis('Funke fell – back at the last safe point', 3);
  });
  // the battle: the host sends pictures and shots, the guest sends its hits; robot blows on the guest come back as 'aua'
  netz.an('w', (m) => { if (koop.fern()) gefecht.spiegelBild(m); });
  netz.an('gs', (m) => { if (koop.fern()) gefecht.spiegelSchuesse(m.l); });
  netz.an('tr', (m) => { if (koop.wirt() && lauf.art !== 'menue') gefecht.fernTreffer(m.m, m.nr, m.a); });
  // Funke's pressure tank in co-op: the host shows the guest where it lies ('fl'); Volta's lightning sets it off ('fz'); both see the blast ('fk')
  netz.an('fl', (m) => {
    if (lauf.art !== 'mit') return;
    flaschen.liste.length = 0;
    for (const [nr, x, y, z, r] of m.l) if (!flascheGezuendet.has(nr)) flaschen.liste.push({ nr, zustand: r ? 'rakete' : 'liegt', t: 1, p: { x, y, z }, v: { x: 0, y: 0, z: 0 }, weg: 0, getroffen: new Set(), dreh: 0 });
  });
  netz.an('fz', (m) => {
    if (!koop.wirt() || lauf.art === 'menue') return;
    const f = flaschen.liste.find((q) => q.nr === m.nr);
    if (f) { const q = flaschen.platzt(f); flaschenKnallt(q.x, q.y, q.z, flaschenKnall(0, true)); anzeige.hinweis('Volta lit your tank!', 1.2); }
  });
  netz.an('fk', (m) => {
    if (lauf.art !== 'mit' && !koop.online()) return;
    const w = Math.hypot(m.x - spieler.k.x, m.z - spieler.k.z);
    gefecht.bild.explosion(m.x, m.y + 0.5, m.z, 0.8 + m.r / 4); klang.explosion(w / 30, 0.9 + m.f * 1.2);
    gefecht.bild.knall.zeige(m.x, m.y + 0.8, m.z, 0.9 + m.r * 0.3, 0.95 + m.f * 0.35); qualm.knall(_o.set(m.x, m.y + 1.2 + m.r * 0.15, m.z), 0.55 + m.r * 0.12);
    spieler.beben = Math.min(2, spieler.beben + Math.max(0.15, (0.5 + m.f) * (1 - w / (m.r * 4))));
  });
  netz.an('aua', (m) => { if (koop.fern() && infinity.P) m.schaden *= infinity.P.s.schutz; if (koop.fern() && !lauf.tot) gefecht.fernAua.push(m); });
  netz.an('menue', () => { if (netz.rolle !== 'gast' || lauf.art === 'menue') return; if (koop.online()) { infinity.kp.geht(); return; } zumMenue(); koop.status('The host is back in the menu – waiting'); });
  // Plaza waves (platzlauf.js, 11 Dec): the run on the host, PlatzGast plays it on the co-op guest; both talk through 'pl'
  const platzD = (mehr) => Object.assign({ gefecht, anzeige, klang, held, spieler, merk: rekordMerk, handy, get menue() { return menue; }, mitte: GB ? [GB.start.blick.x, GB.start.blick.z] : [0, 0],
    haltMit: (s) => haltMit(s), vollesMagazin: () => vollesMagazin(), platzAn: (an) => platzAn(an), zeitlupe: (t) => { zeitlupe = Math.max(zeitlupe, t); },
    skillPunkt: (w) => skillPunkt(platzPunkte(skill, w), `plaza wave ${w}`), marke: (m) => { lauf.marke = m; }, gerettet: () => lauf.gerettet || 0 }, mehr);   // menue is a getter: it is made further down
  // the wave mode's big moments get the shared game feel (shake, kick, sounds)
  const platzFx = { welle: [0.35, 'ziel'], geschafft: [0.5, 'ziel'], combo: [0.12, null], kraft: [0.25, null], bake: [0.6, null] };
  const plaza = new PlatzLauf(platzD({ fern: (m) => { if (koop.wirt()) netz.sende('pl', m); },
    gefuehl: (art) => { const f = platzFx[art]; if (!f) return; gefuehl.beben(f[0]); gefuehl.kick(f[0]); if (f[1]) gefuehl.ton(f[1]); } }));
  // Infinity (infinityspiel.js): one player, Funke
  const infBild = new Infinitybild(scene);
  let wunschSeed = null;   // 'Play this seed' from the comic shelf
  // the photographer of the comic page (comicstudio.js): made when the first run ends
  let studio = null;
  const comicStudio = () => studio || (studio = new Studio({ renderer: bild.r, scene, himmel: himmel.kuppel, modell: () => mHelden && (mHelden['held_' + spiel.heldId] || mHelden.held_funke), wer: () => spiel.heldId, axt: () => (spiel.heldId === 'funke' ? axtModell() : null), raum, extra: () => gefecht.extra, werte: (art) => ARTEN[art],
    gegner: (art) => { const a = ARTEN[art] || ARTEN.trooper; return art === 'krabbler' || art === 'koloss' ? null : a.aegis ? aegisFigur(art) : gefecht.bild._figur(a.basis || art, a); },
    boss: (wer) => (wer === 'schrott' ? bossFigur('schrott', aegisFigur('breacher'), 1.5) : wer === 'echo' ? echoFigur(mHelden && mHelden.held_funke) : bossFigur(wer, aegisFigur(wer === 'schaffner' ? 'commander' : 'engineer'), 1.7)),
    verstecke: () => [gefecht.bild.gruppe, selbstFigur, ...infBild.alles()], plaetze: (x, z) => gefecht.plaetze(5, [x, z], 3, 26) }));
  const rissKulisse = new RissKulisse(scene, raum, gefecht); rissKulisse.himmel = himmel.kuppel;
  const infinity = new InfinityLauf(platzD({ gefuehl: plaza.d.gefuehl, brenner, blaster, anwenden: infAnwenden, bild: infBild,
    marke: (m) => { lauf.marke = m; const L = gefecht.bild.marken; L.length = 0; if (m) L.push({ x: m[0], z: m[1] }); },   // with the light column
    zone: (x, z, r, farbe, dauer = 0.7) => heldenbild.ring(x, z, r, farbe, dauer, 0.1),
    schade: (w, x, z) => gefecht.eigenAua.push({ typ: 'spielerTreffer', schaden: w * schlacht.staerke, x, z, art: 'feuer' }),
    knallBild: (x, z, r) => { gefecht.bild.explosion(x, 0.8, z, r / 4); gefecht.bild.knall.zeige(x, 1, z, r * 0.3, 1); klang.explosion(Math.hypot(x - spieler.k.x, z - spieler.k.z) / 25, 1); },
    strahl: (x, y, z, g) => infBild.strahl(x, y, z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z),
    figur: (n) => (n === 'putz' ? putzroboter : n === 'echo' ? () => echoFigur(mHelden && mHelden.held_funke) : () => bossFigur(n, aegisFigur({ schaffner: 'commander', architekt: 'engineer', laeufer: 'trooper', schrott: 'breacher' }[n]), { schaffner: 1.7, architekt: 1.75, schrott: 1.5 }[n] || 1)),
    studio: () => comicStudio(), kulisse: rissKulisse, raum, bahn: brooklyn && GB ? GB.linie : null, versetze: (x, y, z, gier) => { Object.assign(spieler.k, { x, y, z, vy: 0 }); spieler.vx = spieler.vz = 0; if (spieler.slide) spieler.slideEnde(); if (gier !== undefined) { spieler.gier = gier; spieler.nick = 0; } }, hand: (w) => { waffe = w; }, bossMusik: (an) => { lauf.scheinboss = an; },
    held1: () => spiel.heldId, sag: (t) => { if (spiel.heldId === 'funke') stimme.sag('funke', t, 'leise'); anzeige.hinweis(t, 3); }, gewehrSchaden: () => FUNKE.gewehr.schaden * brenner.faktor,
    mitAxt: () => waffe === 'axt', zeit: (n) => setzeZeit(url.get('zeit') || (n === 'abend' ? ZEIT0 : n)),
    seed: () => { const w = wunschSeed; wunschSeed = null; return w ?? leseSeed(url.get('seed'), Date.now()); }, wahlMenue: (...a) => menue.wahl(...a), fusionZeigen: (f, neu) => fusionsShow(f, neu),
    blitz: (x, y, z, art) => { _o.set(x, y, z); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, art === 'wand' ? 10 : 24, FEUER, 9); klang.blech(Math.hypot(x - spieler.k.x, z - spieler.k.z) / 20, art !== 'wand'); if (art !== 'wand') haltBild = Math.max(haltBild, 0.03); }, knall: (x, y, z, K) => flaschenKnallt(x, y, z, K),
    imSlide: () => slideUhr > 0, bau: (t) => bauZeigen(t),
    grund: () => ({ gewehr: FUNKE.gewehr.schaden, takt: blaster.takt, magazin: blaster.groesse, laden: blaster.ladezeit, prall: FUNKE.gewehr.prall.max, weit: FUNKE.weissglut.reichweite, flamme: FUNKE.weissglut.dps, flaschen: 1 + FUNKE.flasche.reserve, axt: AXT.leicht.schaden, axtWeit: AXT.schwer.radius, leben: held.max, tempo: spieler.rennTempo }) }));
  // Tab in Infinity: the build overview. The game stands still, the mouse stays caught, so one key press brings the fight back
  let bauAn = false;
  const bauZeigen = (t) => { $('inf-bau').classList.toggle('an', !!t); if (t) $('inf-bau').innerHTML = t; else bauAn = false; };
  addEventListener('keydown', (e) => {
    if (e.repeat || !(e.code === 'Tab' || (bauAn && (e.code === 'Escape' || e.code === 'Enter'))) || !infinity.P || lauf.tot || (lauf.pause && !bauAn)) return;
    e.preventDefault(); const an = !bauAn;
    bauZeigen(an ? infinity.bauText() : null); bauAn = an; lauf.pause = an; eingabe.aktiv = !an; eingabe.feuer = false; eingabe.einmal.clear();
    if (an) { leiseKraefte(); if (document.pointerLockElement) document.exitPointerLock(); } else if (!eingabe.gesperrt) eingabe.sperren();
  });
  $('inf-bau').addEventListener('mouseover', (e) => { const g = e.target.closest('[data-t]'), t = $('inf-tipp'); if (g && t) t.textContent = g.dataset.t; });
  // one key after a run and the next one starts (the first second belongs to the keys still held down)
  addEventListener('keydown', (e) => {
    if (e.repeat || e.code !== 'KeyR' || menue.seite !== 'ende' || !menue.offen || performance.now() - menue.endeSeit < 150 || $('b-nochmal').style.display === 'none') return;
    e.preventDefault(); $('b-nochmal').click();
  });
  let platz = plaza;   // the run that is on: plaza waves or Infinity
  const platzGast = new PlatzGast(platzD({ sende: (m) => { if (koop.gast()) netz.sende('pl', m); } }));
  netz.an('pl', (m) => { if (koop.wirt() && lauf.platz) platz.vomGast(m); else if (lauf.art === 'mit') platzGast.nachricht(m); });

  // the open world's saved game in one line (the small map has no controller: read the save directly)
  const offenInfo = () => Offenspiel.info(merk.hol('offen'));
  const hauptInfo = () => {
    const st = kampagneStand(), bw = parseInt(rekordMerk.hol('bestwelle') || '0', 10) || 0, bp = parseInt(rekordMerk.hol('bestpunkte') || '0', 10) || 0;
    const ld = lockdownStand().schritt;
    menue.haupt({
      offen: offenInfo(),
      lockdown: ld ? 'Continue from the last checkpoint' : 'Break the door, drink the fire, get everyone out', gesichert: !!ld,
      kampagne: st === 0 ? `${KAPITEL.length > 1 ? KAPITEL.length + ' chapters' : 'Chapter 1 · ' + KAPITEL[0]}, ${MISSIONEN.length} missions: Funke against the Steel Legion` : st >= MISSIONEN.length ? 'Completed – replay missions' : `Continue with mission ${st + 1}: ${MISSIONEN[st].titel}`,
      wellen: bw ? `Best: wave ${bw} · ${bp.toLocaleString('en-US')} points` : 'Hold the city as long as you can',
      infinity: (() => { const r = liesInfinity(rekordMerk.hol(INFINITY_SPEICHER)); return r.ebene ? `Best: level ${r.ebene} · ${r.punkte.toLocaleString('en-US')} points` : 'Draw your cards, build something absurd, get out in time'; })(),
      platz: (() => { const w = parseInt(rekordMerk.hol('platzRekord') || '0', 10) || 0, p = parseInt(rekordMerk.hol('platzPunkte') || '0', 10) || 0; return w ? `Best: wave ${w}${p ? ` · ${p.toLocaleString('en-US')} points` : ''}` : 'Wave after wave, each one harder'; })(),
    });
  };
  let wahl = liesWahl(merk.hol('anzeige'));
  const nimmWahl = (w) => { wahl = w; wende(sichtWahl(w, spiel.heldId), document.documentElement); anzeige.masse(WAHLMASS[w.hud]); anzeige.dauernd(w.hudArt === 'immer'); [bild.raster, bild.effekte] = comicKraft(w); };
  spiel.nimmWahl = () => nimmWahl(wahl); nimmWahl(wahl);
  const einstellInfo = () => menue.einstellungen({ auto: leistung.auto, wahl: sichtWahl(wahl, spiel.heldId), flugsicht: merk.hol('flugsicht') || 'hinten', wackeln: spieler.wackeln, stufe: spiel.stufe, schwer: schw.name, hilfe: schw.hilfeAn, empf: eingabe.empf, laut: klang.pegel, mix: klang.mix.pegel,
    empfZiel: eingabe.empfZiel, sicht: spieler.sicht, dynsicht: spieler.sichtDynamisch, autosprint: autoSprint, autolade: Blaster.selbst, zielart: zielUm ? 'um' : 'halten', tasten: eingabe.belegung });
  const setzeTasten = (b) => { eingabe.belegung = b; merk.setz('tasten', JSON.stringify(b)); anzeige.tasten(b, tastenName); einstellInfo(); };

  const aegisD = { gefecht, anzeige, klang, held, spieler, fertig: () => zumMenue(), marke: (p) => { lauf.marke = p; }, glut: () => spiel.heldId === 'funke' && brenner.weiss, lebenVoll: () => held.max };
  const aegisTest = new AegisLauf(aegisD), patrouille = new Patrouille(aegisD); let aegisLauf = aegisTest;   // both share lauf.aegis
  const gegnerLabor = url.get('debug') === 'gegner' ? new Gegnerlabor() : null;
  const training = new Training({ gefecht, raum, anzeige, spieler, grenze: GRENZE });   // the training street (training.js), only in Brooklyn
  // cars, trains and traffic lights of the big map (unterwegs.js)
  const unterwegs = spiel.unterwegs = brooklyn && url.get('karte') === 'gross' && url.get('verkehr') !== '0' ? new Unterwegs({ W, raum, scene, spieler, klang, gefecht, hinweis: (t, s) => { if (lauf.art !== 'menue') anzeige.hinweis(t, s); }, stufe: spiel.stufe }) : null;
  // the open world (offenspiel.js): only on the big map
  const offen = spiel.offen = brooklyn && url.get('karte') === 'gross' ? new Offenspiel({
    GB, scene, kamera, raum, spieler, eingabe, anzeige, klang, musik, gefecht, held, lauf, spiel, welt, merk, verkehr, schw, bild, handy, leute: mLeute, helden: mHelden, figurStoff: (a) => figurStoff(a), hole: (n) => partnerbild.hole(n), waehlbar: HELDEN_WAEHLBAR, waehleHeld, setzeZeit,
    taste: (a) => tastenName(eingabe.belegung[a]), name: (h) => HELDEN[h].name, netz: () => netz.offen, film: () => !!film || regie.an, blende: (o, t) => filmBlende(o, t), leitAus: () => leit.aus(), leise: () => leiseKraefte(),
    leere: () => { gefecht.raeume(); ereignisse.leeren(); gefecht.schlacht.felder = []; flaschen.leeren(); brenner.neu(); gefecht.bossPlan = null; },
    entferneGegner: (g) => { const L = gefecht.schlacht.gegner, i = L.indexOf(g); if (i >= 0) { L.splice(i, 1); gefecht.bild.weg(g); } },
    funken: (x, y, z) => schuss.funkenWurf(new THREE.Vector3(x, y, z), new THREE.Vector3(0, 1, 0), 3, [1.0, 0.7, 0.3], 4), glut: () => { brenner.stufen = FUNKE.ueberhitzen.stufen; axtGlut = 1; schuss.axtGlut(1); },
    szenen: (m) => { for (const id of m.szenen || []) regie.lade(SZENEN[id]); if ((m.szenen || []).includes('befehl')) regie.requisite('ruine', ruine); }, bereit: (id) => regie.bereit(SZENEN[id]), fracture: () => beginne('infinity'), leuteNah: ([x, z]) => !!(spiel.volk && spiel.volk.nah && spiel.volk.nah(x, z, 7)),
  }) : null;
  if (offen) { const B = gefecht.bild, knall = B.explosion.bind(B); B.explosion = (x, y, z, g) => { offen.knall(x, y, z, g); return knall(x, y, z, g); }; }   // the residents hear it
  const beginne = (art, opt = {}) => {
    comicende.schliesse();
    const lockdown = EINZEL[art] || null; if (lockdown) art = 'kampagne'; STURZ.value = 0;   // its own mission, run by the campaign machine
    const online = art === 'infinity' && netz.offen ? { gast: netz.rolle === 'gast', sende: (m) => netz.sende('in', m), partner: () => koop.beiMir(), ...(opt.online || {}) } : null;
    if (online && online.gast && !opt.online) { koop.status('The host starts the run'); return; }
    if (online && lauf.art === 'menue' && online.gast) koop.eigeneStufe = schw.id; if (online && online.gast) { schw.id = online.stufe === 'custom' ? 'hero' : gueltigeStufe(online.stufe); schw.wende(); }
    if (spiel.entwickler) spiel.entwickler.werte.loesen(); if (offen) offen.schluss();
    klang.start(); stimme.lade(); stimme.still(); platz.weg(); platzGast.weg(); aegisLauf.weg(); training.weg();
    platz = art === 'infinity' ? infinity : plaza;
    if ((lockdown && spiel.heldId !== 'funke') || (art === 'infinity' && !TRIO_IDS.includes(spiel.heldId))) waehleHeld('funke');
    if (fokus && art === 'kampagne' && spiel.heldId !== FOKUS.held) waehleHeld(FOKUS.held);   // the focus chapter is Funke's story
    if (gefecht.fern && art !== 'mit') gefecht.gastEnde();
    if (bruchspiel) bruchspiel.neu();
    gefecht.raeume(); ereignisse.leeren(); held.neu(); brenner.neu(); wurf.leeren(); funkeKlang.neu(); flaschen.leeren(); gefecht.schlacht.felder = []; klang.flammen(false); glut.neu(); leitung.neu(); vollesMagazin(); klang.musik(0); musik.beginne(); gefecht.bossPlan = null; stelleDinge(); zahlen.leeren(); schlacht.zahlen.length = 0;
    faeuste.neu(); blitzK.neu(); volta.neu(); heldenbild.stab(null); heldenbild.wolke(null); heldenbild.kettenblitz(null); kraefte.neu(); heldenspiel.neu(true);
    spiel.schirme = 'an'; if (W.schirme) W.schirme('an');
    Object.assign(lauf, { art, lockdown, tode: 0, pause: false, tot: 0, marke: null, siegUhr: 0, kampagne: null, wellen: null, platz: null, aegis: null, punkte: 0, roboter: 0, waffen: 'alle' });
    schw.beginne(lockdown && !opt.neu ? lockdownStand(lockdown) : null);
    gefecht.bild.marken.length = 0; leit.aus(); platzAn(art === 'platz' || art === 'infinity' || (art === 'mit' && opt.art === 'platz'));
    Object.assign(spieler, { gesperrt: false, auge: spieler.augeGrund, flug: false, flugErlaubt: art === 'frei', nick: 0.02, beben: 0 });
    verkehr.fuellen();
    if (!url.get('wetter')) { wetter.erzwinge('trocken'); wetter.rest = 50 + Math.random() * 120; }
    anzeige.modus(art);
    // Lighthaven: start on the street west of the plaza, looking at it
    const startOrt = () => { if (GB) spieler.setzeOrt(GB.start.x, GB.start.z, Math.atan2(GB.start.x - GB.start.blick.x, GB.start.z - GB.start.blick.z)); else return false; return true; };
    if (art === 'frei') { if (!startOrt()) spieler.setzeOrt(-12, 13.5, -0.5); }
    else if (art === 'offen') offen.beginne(opt);
    else if (art === 'wellen') {
      if (!startOrt()) spieler.setzeOrt(0, 10, 0);
      lauf.wellen = new Wellen(zufall(Date.now() % 1000000), { gleichzeitig: handy ? 8 : 11 });
      if (opt.welle > 1) lauf.wellen.welle = opt.welle - 1;
      verkehr.raeumen = true;
      setzeZeit(url.get('zeit') || ZEIT0);
      anzeige.ziel('Hold the city as long as you can');
    } else if (art === 'platz' || art === 'infinity') {
      // Bibel, Spielgefühl: der Test auf dem leeren Platz – laufen, schießen, ein einzelner Läufer, immer wieder
      if (!startOrt()) spieler.setzeOrt(0, 10, 0);
      if (online && online.gast) spieler.setzeOrt((+online.x || 0) + 1.6, (+online.z || 0) + 1.2, +online.gier || 0, (+online.y || 0) + 0.3);
      lauf.platz = platz.beginne(opt.welle || 0, online); gefecht.fernRegel = null;
      if (online && online.gast) { gefecht.gastWerden((m, nr, a) => netz.sende('tr', { m, nr, a }), { figur: (n) => infinity.d.figur(n), partner: () => koop.beiMir(), schutz: () => infinity.P.s.schutz }); infinity.kp.sende('ib'); }
      else if (online) { infinity.kp.dabei = true; gefecht.fernRegel = (g, w) => infinity.P.wunder.fernTreffer(g, w, koop.beiMir()); }
      verkehr.raeumen = true;
      setzeZeit(url.get('zeit') || ZEIT0);
      anzeige.ziel(art === 'infinity' ? 'Win the room, take a card, go on. The way out opens after every tenth level.' : 'Plaza waves – use the cover and the high point. Every wave is harder.');
    } else if (art === 'aegis' || art === 'patrouille') {
      // the new enemies one after another, on the plaza with its cover
      if (!startOrt()) spieler.setzeOrt(0, 10, 0);
      aegisLauf = art === 'aegis' ? aegisTest : patrouille; lauf.aegis = aegisLauf.beginne(opt.welle || 0); platzAn(true);
      verkehr.raeumen = true;
      setzeZeit(url.get('zeit') || (brooklyn ? 'gold' : 'tag'));
    } else if (art === 'training') {
      training.beginne();
      verkehr.raeumen = true;
      setzeZeit(url.get('zeit') || ZEIT0);
    } else if (art === 'mit') {
      // co-op guest: the host runs the world; start next to Funke
      if (spiel.heldId !== 'volta') waehleHeld('volta');
      gefecht.gastWerden((m, nr, a) => netz.sende('tr', { m, nr, a }));
      spieler.setzeOrt((opt.x ?? 0) + 2, (opt.z ?? 0) + 2, opt.gier, (opt.y ?? 0) + 0.5);
      verkehr.raeumen = opt.art !== 'frei';
      if (opt.zeit) setzeZeit(opt.zeit);
    } else {
      const K = lauf.kampagne = lockdown ? new Kampagne([lockdown], welt, opt.neu ? {} : lockdownStand(lockdown)) : new Kampagne(MISSIONEN, welt, { mission: opt.mission || 0 });
      const m = K.aktuell;
      if (m) {
        // ein Stück vor dem Treffpunkt absetzen, Blick zur Marke
        const bau = m.innen && (W.innen || []).find((b) => b.name === m.innen);
        if (bau) { const d = bau.draussen || bau.start; spieler.setzeOrt(d.x, d.z, d.gier, d.y + 0.05); }   // in front of the door, never inside
        else if (m.blick) spieler.setzeOrt(m.start[0], m.start[1], Math.atan2(m.start[0] - m.blick[0], m.start[1] - m.blick[1]));   // exactly here, looking that way
        else {
          const p = gefecht.plaetze(1, m.start, 20, 34)[0] || { x: m.start[0], z: m.start[1] + 20 };
          spieler.setzeOrt(p.x, p.z, Math.atan2(p.x - m.start[0], p.z - m.start[1]));
        }
        setzeZeit(m.zeit || 'tag');
        if (m.wetter && !url.get('wetter')) welt.wetter(m.wetter);
      }
    }
    regie.raeume(); if (lockdown && brooklyn) { for (const id of lockdown.szenen) regie.lade(SZENEN[id]); regie.requisite('ruine', ruine); }
    menue.zu(); $('hud').style.display = 'block';
    eingabe.einmal.clear(); eingabe.feuer = false; eingabe.aktiv = true; eingabe.sperren();
    if (online && !online.gast) koop.ruf(); else if (koop.wirt()) netz.sende('start', koop.startDaten());
  };

  const leiseKraefte = () => { if (offen) offen.leise(); funkeKlang.leise(); kulisse.aus(); fracture.aus(); klang._dauer('hitzeZisch', 3000, 1, 0, false); klang.blitzSummen(false); klang.schweben(false); heldenbild.kettenblitz(null); kraefte.leise(); heldenspiel.aufraeumen('pause'); };
  const zumMenue = () => {
    if (offen) offen.schluss();
    klang.musik(0); musik.schnitt(); stimme.still(); sendung.aus(); if (W.sendung) W.sendung(null, false); leiseKraefte();
    if (koop.online() && netz.offen && koop.gast()) netz.sende('in', { k: 'iw' });
    if (gefecht.fern) gefecht.gastEnde();
    if (koop.eigeneStufe) { schw.id = koop.eigeneStufe; koop.eigeneStufe = null; schw.wende(); } gefecht.fernRegel = null;
    platz.weg(); platzGast.weg(); training.weg();
    regie.ende(true); regie.raeume();
    Object.assign(lauf, { art: 'menue', pause: false, tot: 0, kampagne: null, wellen: null, platz: null, aegis: null, marke: null });
    menue.zeigeHeld(HELDEN, spiel.heldId);   // after a preview the lobby shows the playable hero again
    kraefte.neu(); heldenspiel.aufraeumen('menue'); gefecht.raeume(); ereignisse.leeren(); gefecht.bild.marken.length = 0; leit.aus(); leit.schritt(0, spieler.k, false); platzAn(false);
    klang.flammen(false); gefecht.schlacht.felder = []; flaschen.leeren(); feuerbild.schritt(0, [], []); verkehr.fuellen();   // no fire left behind the menu
    eingabe.aktiv = false; eingabe.feuer = false; eingabe.freigeben();
    spieler.flug = false;
    $('hud').style.display = 'none';
    if (!url.get('zeit')) setzeZeit(brooklyn ? 'gold' : 'abend');
    if (!url.get('wetter') && wetter.rest > 1e6) { wetter.erzwinge('trocken'); wetter.rest = 60; }
    menue.vorher.length = 0; hauptInfo(); menue.zeige('haupt', false);
    if (koop.wirt()) netz.sende('menue');
    musik.menue();
    if (netz.offen) { menue.zeige('zusammen'); }
  };

  const pause = (an) => {
    if (lauf.art === 'menue' || lauf.pause === an) return;
    if (an) klang.flammen(false);
    lauf.pause = an; lauf.pauseSeit = performance.now();
    if (an) leiseKraefte();
    eingabe.aktiv = !an; eingabe.feuer = false; eingabe.einmal.clear();
    if (an) { eingabe.freigeben(); menue.pause(!!lauf.kampagne && lauf.kampagne.zustand === 'laeuft', schw.name + (schw.rest === null ? '' : ` · ${schw.rest} revivals left`)); menue.vorher.length = 0; menue.zeige('pause', false); const IP = infinity && infinity.P; document.getElementById('p-lauf').textContent = IP ? `Seed ${IP.regeln.seed}  ·  ${realitaet(IP.regeln.seed, IP.welle)}  ·  ${Math.floor(IP.s.zeit / 60)}:${String(Math.floor(IP.s.zeit % 60)).padStart(2, '0')}` : ''; }
    else { menue.zu(); eingabe.sperren(); }
  };
  const sichereStand = () => { const K = lauf.kampagne; if (offen && offen.an) { offen.gesichert(); return; } if (lauf.lockdown && K.sicherOrt) merk.setz(lauf.lockdown.id, JSON.stringify({ schritt: K.sicherNr, ort: K.sicherOrt, tode: lauf.verbraucht || 0, stufe: lauf.stufe })); };
  const siegText = (titel, text, aktion, knopf) => { const m = $('m-sieg'), b = m.querySelector('.haupt'); m.querySelector('h2').textContent = titel; $('i-sieg').textContent = text; b.dataset.a = aktion; b.querySelector('b').textContent = knopf; };
  // Menü über dem angehaltenen Spiel (Ende einer Wellen-Runde, Abspann)
  const haltMit = (seite) => { lauf.pause = true; eingabe.aktiv = false; eingabe.feuer = false; eingabe.freigeben(); menue.vorher.length = 0; menue.zeige(seite, false); };

  // the main theme starts with the first click or key (before that the browser keeps the page silent)
  for (const art of ['pointerdown', 'keydown']) addEventListener(art, () => { if (lauf.art === 'menue') { klang.start(); musik.menue(); } });
  // the training street is part of Brooklyn: from another city, load that map first
  const zurStrasse = () => { const u = new URL(location.href); u.search = ''; u.searchParams.set('stadt', 'brooklyn'); u.searchParams.set('modus', 'training'); location.href = u.href; };

  // my pose for the partner, 20 times a second; also from behind a menu
  koop.haltung = (imMenue = false) => {
    if (imMenue || koop.uhr < 0.05) return; koop.uhr = 0; const k = spieler.k;
    const m = { x: +k.x.toFixed(2), y: +k.y.toFixed(2), z: +k.z.toFixed(2), gier: +spieler.gier.toFixed(3), tempo: lauf.pause ? 0 : +spieler.tempo.toFixed(1), held: spiel.heldId, tot: !!held.tot, luft: spieler.schwebt || spieler.gleitet ? 1 : 0 };
    if (spiel.heldId === 'ori' && heldenspiel.aktiv && heldenspiel.aktiv.drache.an) m.drache = 1;   // nur fürs Bild: Sen fliegt los
    if (koop.online()) Object.assign(m, { nick: +spieler.nick.toFixed(2), feuer: eingabe.feuer && !lauf.pause ? 1 : 0, leben: +(held.leben / held.max).toFixed(2), liegt: infinity.kp.liegt ? 1 : 0, pause: lauf.pause ? 1 : 0, mass: +schlacht.mass.toFixed(2) });
    netz.sende('p', m);
  };

  let neuSicher = 0;
  const liesOrden = () => { try { return JSON.parse(merk.hol('orden') || '{}') || {}; } catch (e) { return {}; } };
  // every fight that starts from the menu passes the difficulty screen; "Again" after a run keeps the level
  const VORWAHL = { 'offen-neu': 'New Game · Brooklyn', mission01: 'Story · The Refused Order', 'mission01-neu': 'Story · from the start', lockdown: 'Lockdown', infinity: 'Infinity · FRACTURE', platz: 'Plaza Waves', aegis: 'AEGIS Trial', patrouille: 'AEGIS Patrol', wellen: 'Waves', mission: 'Campaign', fortsetzen: 'Campaign' };
  let gewaehlt = false;
  const stufenton = () => { if (lauf.art === 'menue') musik.stimmung(menue.seite === 'schwierig' ? schw.id : null); };
  const menue = new Menue((a, w) => {
    klang.start(); stimme.lade();
    if (VORWAHL[a] && lauf.art === 'menue' && !gewaehlt) { schwBild.zeige({ a, w, name: VORWAHL[a] }); return; }
    // the campaign plays in Lighthaven: from the old city, switch over first
    if (a === 'kampagne' && !lichthafen) { const u = new URL(location.href); u.searchParams.set('stadt', 'lichthafen'); u.searchParams.set('seite', 'kampagne'); location.href = u.href; return; }
    if (a === 'kampagne') { menue.kampagne(MISSIONEN, KAPITEL, kampagneStand(), JSON.parse(merk.hol('sterne') || '{}')); if (lauf.art !== 'menue') zumMenue(); menue.zeige('kampagne'); }
    else if (a === 'fortsetzen') beginne('kampagne', { mission: kampagneStand() });
    else if (a === 'mission') beginne('kampagne', { mission: parseInt(w, 10) || 0 });
    else if (a === 'neu') {
      // zweimal drücken, damit der Fortschritt nicht aus Versehen weg ist
      const b = document.querySelector('[data-a="neu"] b');
      if (kampagneStand() > 0 && performance.now() - neuSicher > 4000) { neuSicher = performance.now(); b.textContent = 'Sure? Erase progress'; setTimeout(() => { b.textContent = 'Start over'; }, 4000); return; }
      b.textContent = 'Start over'; neuSicher = 0;
      merk.setz(KAMPAGNE_SPEICHER, '0'); beginne('kampagne', { mission: 0 });
    }
    else if (a === 'helden') { menue.helden(HELDEN, HELDEN_WAEHLBAR, spiel.heldId, HELDEN_BALD); menue.zeige('helden'); }
    else if (a === 'heldtausch') { if (w !== spiel.heldId) { waehleHeld(w); klang.sammeln(); menue.zeigeHeld(HELDEN, w); if (spiel.buehne) spiel.buehne.held(w); } }   // the switch under the hero's name
    else if (a === 'vorschau') { klang.sammeln(); menue.zeigeHeld(HELDEN, w, true); setTimeout(() => { if (menue.seite === 'helden') menue.zurueck(); }, 260); }
    else if (a === 'heldzeige') { klang.sammeln(); menue.heldBlatt(HELDEN, w); menue.zeigeHeld(HELDEN, w); if (spiel.buehne) spiel.buehne.held(w); menue.zeige('heldblatt'); }   // look at one, not chosen yet
    else if (a === 'kraftzeig') { const t = menue.zeigKraft(w); if (spiel.buehne) spiel.buehne.kraft(t); }
    else if (a === 'heldstory') menue.heldStory();
    else if (a === 'held' || a === 'heldprobe') { waehleHeld(w); klang.sammeln(); menue.helden(HELDEN, HELDEN_WAEHLBAR, spiel.heldId, HELDEN_BALD); if (a === 'heldprobe') menue.tu('training'); else { menue.vorher.length = 0; menue.zeige('haupt', false); } }
    else if (a === 'arcade') { hauptInfo(); menue.zeige('arcade'); }
    else if (a === 'wellen') beginne('wellen');
    else if (a === 'gabe') { if (lauf.art === 'mit') platzGast.nimm(w); else platz.nimm(w); pause(false); }
    else if (a === 'platz') { if (!platzOrt) { const u = new URL(location.href); u.searchParams.set('stadt', 'lichthafen'); u.searchParams.set('modus', 'platz'); location.href = u.href; return; } beginne('platz'); }
    else if (a === 'infinity') { if (!brooklyn) { const u = new URL(location.href); u.searchParams.set('stadt', 'brooklyn'); u.searchParams.set('modus', 'infinity'); location.href = u.href; return; } beginne('infinity'); }
    else if (a === 'inf') { if (!infinity.antwort(w)) pause(false); }
    else if (a === 'training') { if (!brooklyn) { zurStrasse(); return; } beginne('training'); }
    else if (a === 'aegis' || a === 'patrouille') { if (!platzOrt) { const u = new URL(location.href); u.searchParams.set('stadt', 'lichthafen'); u.searchParams.set('modus', a); location.href = u.href; return; } beginne(a); }
    // the open world lives on the big map: load it, then go straight in
    else if (a === 'offen' || a === 'offen-neu') { const neu = a === 'offen-neu'; if (!offen) { const u = new URL(location.href); u.search = ''; for (const [k, v] of [['stadt', 'brooklyn'], ['karte', 'gross'], ['modus', 'offen'], ...(neu ? [['neu', '1']] : [])]) u.searchParams.set(k, v); location.href = u.href; return; } beginne('offen', { neu }); }
    else if (a === 'frei') { if (brooklyn && url.get('karte') !== 'gross') { const u = new URL(location.href); u.search = ''; for (const [k, v] of [['stadt', 'brooklyn'], ['karte', 'gross'], ['modus', 'frei']]) u.searchParams.set(k, v); location.href = u.href; return; } beginne('frei'); }   // free roam: the whole city
    else if (a === 'zusammen') { if (!brooklyn) { const u = new URL(location.href); u.searchParams.set('stadt', 'brooklyn'); u.searchParams.set('seite', 'zusammen'); location.href = u.href; return; } koop.zeige(); }
    else if (a === 'wirt') koop.oeffne();
    else if (a === 'beitreten') koop.tritt($('z-eingabe').value);
    else if (a === 'trennen') { netz.zu(); koop.zeige(); }
    else if (a === 'einstellungen') { einstellInfo(); menue.zeige('einstellungen'); }
    else if (a === 'zugang') { einstellInfo(); menue.zeige('zugang'); }
    else if (a === 'credits' || a === 'neues') menue.zeige(a);
    else if (a === 'film') zeigFilm();
    else if (a === 'regal') { comicende.schliesse(); regal.oeffne().then(() => menue.zeige('regal')); }
    else if (a === 'sammlung') { const n = (k) => parseInt(merk.hol(k) || '0', 10) || 0, I = liesInfinity(merk.hol(INFINITY_SPEICHER)); const E = (k) => parseInt(merk.hol(k + '.custom') || '0', 10) || 0, EI = liesInfinity(merk.hol(INFINITY_SPEICHER + '.custom')), eigen = [['Plaza, best wave', E('platzRekord')], ['Infinity, deepest level', EI.ebene || 0], ['Best score', Math.max(E('platzPunkte'), EI.punkte || 0).toLocaleString('en-US')]]; menue.sammlung({ lohn: lohnListe(schw), eigen: eigen.some((x) => x[1] !== 0 && x[1] !== '0') ? eigen : [], orden: liesOrden(), werte: [['Plaza, best wave', n('platzRekord')], ['Infinity, deepest level', I.ebene || 0], ['Infinity, ways out', I.ausstiege || 0], ['Best score', Math.max(n('platzPunkte'), I.punkte || 0).toLocaleString('en-US')]] }); menue.zeige('sammlung'); }
    else if (a === 'werkstatt') werkstatt();
    else if (a === 'skill') { const r = kaufeSkill(skill, w, skillFrei()); if (r.ok) { skill = r.st; merk.setz('fertigkeiten', JSON.stringify(skill)); wendeSkill(skill, skillTabellen); klang.sammeln(); } menue.zeige('werkstatt', false); werkstatt(); }
    else if (a === 'opt') { nimmWahl(setzeWahl(wahl, w, spiel.heldId)); merk.setz('anzeige', schreibWahl(wahl)); einstellInfo(); }
    else if (a === 'spielen') { hauptInfo(); menue.zeige('spielen'); }
    else if (a === 'grafik') {
      merk.setz('grafik', w); leistung.auto = w === 'auto'; setzeStufe(w === 'auto' ? merk.hol('profil2') || spiel.stufe : w); einstellInfo();
      if (STUFEN[spiel.stufe].spar !== S.spar || STUFEN[spiel.stufe].texturHoch !== S.texturHoch) anzeige.hinweis('Fully applied after reloading the page', 3);
    }
    else if (a === 'wackeln') { spieler.wackeln = w === 'an'; merk.setz('wackeln', w); einstellInfo(); }
    else if (a === 'flugsicht') { merk.setz('flugsicht', w); einstellInfo(); }
    else if (a === 'schwierig') schwBild.zeige(null);
    else if (a === 'stufe') { schw.waehle(w); klang.sammeln(); schwBild.zeichne(); stufenton(); }
    else if (a === 'eigen') { const [k, v] = w.split(':'); schw.setzeEigen(k, typeof schw.eigen[k] === 'boolean' ? v === '1' : +v); schwBild.zeichne(); }
    else if (a === 'stufeStart') schwBild.d.starte();
    else if (a === 'look') { schw.setzeLook(w); lohnbild.setze(schw.look); klang.sammeln(); $('s-lohn').innerHTML = lohnListe(schw); }
    else if (a === 'hilfe') { schw.setzeHilfe(w === 'an'); einstellInfo(); }
    else if (a === 'dynsicht') { spieler.sichtDynamisch = w === 'an'; merk.setz('dynsicht', w); einstellInfo(); }
    else if (a === 'autosprint') { autoSprint = w === 'an'; merk.setz('autosprint', w); setzeRennen(HELDEN[spiel.heldId]); einstellInfo(); }
    else if (a === 'autolade') { Blaster.selbst = w === 'an'; merk.setz('autolade', w); einstellInfo(); }
    else if (a === 'zielart') { zielUm = w === 'um'; zielAn = false; merk.setz('zielart', w); einstellInfo(); }
    else if (a === 'taste') { einstellInfo(); menue.warteTaste(w); eingabe.fang = (code) => setzeTasten(code ? tausche(eingabe.belegung, w, code) : eingabe.belegung); }
    else if (a === 'tastenReset') setzeTasten({ ...STANDARD });
    else if (a === 'weiter') pause(false);
    else if (a === 'abbrechen' && offen && offen.an) { pause(false); offen.abbrechen(); }
    else if (a === 'abbrechen' && lauf.lockdown) zumMenue();
    else if (EINZEL[a.replace(/-neu$/, '')]) {
      const id = a.replace(/-neu$/, ''), neu = id !== a;
      if (!brooklyn) { const u = new URL(location.href); u.searchParams.set('stadt', 'brooklyn'); u.searchParams.set('modus', id); if (neu) merk.setz(id, ''); location.href = u.href; return; }
      beginne(id, { neu });
    }
    else if (a === 'abbrechen') { lauf.waffen = 'alle'; if (lauf.kampagne) lauf.kampagne.abbrechen(); verkehr.fuellen(); pause(false); }
    else if (a === 'hauptmenue') zumMenue();
  });
  // every Infinity run becomes an issue: the page at the end, the shelf in the collection (comicregal.js)
  const lager = new Lager(), comicende = new Comicende($('z-comic'), lager, { studio: () => { if (studio) studio.rest(); }, ruhig: () => matchMedia('(prefers-reduced-motion: reduce)').matches, ton: (n) => { if (n === 'titel') gefuehl.ton('platte'); klang.erdstoss(n === 'titel' ? 5 : 3); } });
  const regal = new Comicregal($('m-regal'), $('m-heft'), lager, { zeige: (n) => menue.zeige(n, false), spiele: (seed) => { if (!brooklyn) { const u = new URL(location.href); u.searchParams.set('stadt', 'brooklyn'); u.searchParams.set('modus', 'infinity'); u.searchParams.set('seed', seed); location.href = u.href; return; } wunschSeed = seed; beginne('infinity'); } });
  menue.comic = (A) => comicende.zeige(A); spiel.comicende = comicende; spiel.regal = regal;
  $('e-empf').oninput = (e) => { eingabe.empf = parseFloat(e.target.value) || 1; merk.setz('empf', String(eingabe.empf)); };
  $('e-ziel').oninput = (e) => { eingabe.empfZiel = parseFloat(e.target.value) || 1; merk.setz('empfZiel', String(eingabe.empfZiel)); };
  $('e-sicht').oninput = (e) => { spieler.sicht = parseFloat(e.target.value) || 95; merk.setz('sicht', String(spieler.sicht)); $('e-sicht-wert').textContent = spieler.sicht + '°'; };
  $('e-laut').oninput = (e) => { klang.start(); klang.laut(parseFloat(e.target.value) || 0); merk.setz('laut', String(klang.pegel)); klang.marker(false); };
  for (const n of REGLER) $('e-mix-' + n).oninput = (e) => { klang.start(); klang.regler(n, parseFloat(e.target.value)); merk.setz('mix', JSON.stringify(klang.mix.pegel)); klang.marker(false); };
  $('k-pause').onclick = () => pause(true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); if (klang.ctx && !netz.offen) klang.ctx[document.hidden ? 'suspend' : 'resume'](); });   // a hidden tab is silent and costs nothing (co-op runs on)

  // Der Held ist gefallen und die Zeitlupe vorbei.
  const nachTod = () => {
    if (lauf.art === 'wellen') {
      const Wl = lauf.wellen, bw = parseInt(rekordMerk.hol('bestwelle') || '0', 10) || 0, bp = parseInt(rekordMerk.hol('bestpunkte') || '0', 10) || 0;
      const rekord = lauf.punkte > bp && lauf.punkte > 0;
      if (Wl.welle > bw) rekordMerk.setz('bestwelle', String(Wl.welle));
      if (rekord) rekordMerk.setz('bestpunkte', String(lauf.punkte));
      menue.ende({ welle: Wl.welle, punkte: lauf.punkte, roboter: lauf.roboter, rekord, bestWelle: Math.max(bw, Wl.welle), bestPunkte: Math.max(bp, lauf.punkte) });
      haltMit('ende');
      return;
    }
    if (lauf.platz && platz.ende()) return;   // plaza: no extra life left – end screen
    held.neu(); brenner.gefallen(); vollesMagazin(); klang.musik(0); musik.beginne(); faeuste.neu(); blitzK.neu(); kraefte.neu(false); heldenspiel.neu(false);
    lauf.tot = 0; spieler.gesperrt = false; spieler.auge = spieler.augeGrund; anzeige.gefallen(false);
    const wieder = lauf.platz || lauf.art === 'mit' || ['frei', 'offen'].includes(lauf.art) ? 'weiter' : schw.gefallen();
    if (wieder === 'aus' && !(offen && offen.an)) { if (lauf.lockdown) merk.setz(lauf.lockdown.id, ''); siegText('Permadeath', `One life, and it is over. ${lauf.roboter} enemies down.`, lauf.lockdown ? lauf.lockdown.id + '-neu' : lauf.aegis ? lauf.art : 'kampagne', 'Try again'); haltMit('sieg'); return; }
    if (lauf.kampagne && lauf.kampagne.zustand === 'laeuft' && schw.rest !== null) sichereStand();
    if (lauf.art === 'offen') { offen.aufgestanden(); return; }
    if (lauf.aegis) { aegisLauf.nochmal(); anzeige.hinweis('Once more', 2); return; }
    if (lauf.platz) { platz.aufgestanden(); return; }   // Second Wind: up where you fell
    if (lauf.art === 'mit') {   // co-op guest: back on your feet next to Funke
      const q = partnerSpur.proben[partnerSpur.proben.length - 1];
      if (q) spieler.setzeOrt(q.p.x + 1.5, q.p.z + 1.5, spieler.gier, q.p.y + 0.5);
      anzeige.hinweis('Back next to Funke', 2.5);
      return;
    }
    if (lauf.kampagne && lauf.kampagne.zustand === 'laeuft') { if (wieder === 'vorn' || wieder === 'aus') { lauf.kampagne.vonVorn(); if (offen && offen.an) offen.w.s.sicher = null; else if (lauf.lockdown) merk.setz(lauf.lockdown.id, ''); anzeige.banner('No revivals left', 'The mission starts over', 3.4, 'rot'); } else { lauf.kampagne.gescheitert(); anzeige.hinweis(schw.rest === null ? 'Back at the last safe point' : schw.rest ? `Back at the last safe point · ${schw.rest} ${schw.rest === 1 ? 'revival' : 'revivals'} left` : 'Back at the last safe point · last chance', 3); } if (koop.wirt()) netz.sende('ke', { typ: 'gescheitert' }); }
    else gefecht.raeume();
  };

  waehleHeld(url.get('held') ? gueltigerHeld(url.get('held'), HELDEN_ERLAUBT) : gueltigerHeld(merk.hol('held')));   // alte Speicherwerte (volta …) fallen auf Funke zurück
  menue.ton = () => klang.tick(); menue.heldenListe = [...HELDEN_WAEHLBAR, ...HELDEN_BALD];
  const schwBild = new SchwierigBild({ spiel: schw, menue, starte: () => { const z = schwBild.ziel; if (!z) { einstellInfo(); if (menue.vorher.length) menue.zurueck(); menue.pause(!!lauf.kampagne && lauf.kampagne.zustand === 'laeuft', schw.name); return; } gewaehlt = true; try { menue.tu(z.a, z.w); } finally { gewaehlt = false; } } });
  const zeigeAlt = menue.zeige.bind(menue); menue.zeige = (...a) => { zeigeAlt(...a); stufenton(); };
  menue.neueOrden = (L) => { const o = liesOrden(); for (const n of L) o[n] = (o[n] || 0) + 1; merk.setz('orden', JSON.stringify(o)); };
  menue.lobby = spiel.lobby = new Lobby($('m-held').querySelector('.bild'), MODELLDATEN.helden || null, MODELLDATEN.patch || null, spaeter);
  // in Brooklyn the hero stands in the city itself; the lobby's own little picture is only for the other maps and the end screens
  const buehne = brooklyn ? new Menuebuehne(scene, MODELLDATEN.helden || null, { patch: MODELLDATEN.patch || null, ori: spaeter, sonne: himmel.dir, werfe: (was) => { if (was === 'puls') riss.pulse(); else if (himmel.maler) himmel.maler.blitzUhr = 0; } }) : null; spiel.buehne = buehne;
  // earned looks: weapon and hands in view, the hero in the menu, the own figure from outside
  const lohnbild = spiel.lohnbild = new Lohnbild(), sprays = new Sprays(scene, raum), stadtStoffe = new Set(Object.values(M)), geteilt = (m) => stadtStoffe.has(m) || Object.values(figurStoffe).includes(m); lohnbild.setze(schw.look);
  spiel.maleWaffe = () => lohnbild.nimm(schuss.halter, geteilt); if (buehne) buehne.maler = (f) => lohnbild.nimm(f, null, true);
  // ?modus=referenz: the reference scene of the look, all figures under one light (referenz.js); it lives in the menu, which stays hidden
  const referenz = brooklyn && url.get('modus') === 'referenz' ? new Referenz(scene, MODELLDATEN, { sonne: himmel.dir, hole: spaeter }) : null; spiel.referenz = referenz;
  if (referenz) {
    document.body.classList.add('referenz'); let x0 = null, y0 = 0;
    addEventListener('keydown', (e) => referenz.taste(e.key.toLowerCase())); addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; }); addEventListener('pointerup', () => { x0 = null; });
    addEventListener('pointermove', (e) => { if (x0 === null) return; referenz.dreh -= (e.clientX - x0) * 0.005; referenz.kipp -= (e.clientY - y0) * 0.004; x0 = e.clientX; y0 = e.clientY; }); addEventListener('wheel', (e) => { referenz.nah = Math.max(-0.4, Math.min(1, referenz.nah - e.deltaY * 0.001)); }, { passive: true });
  }
  const buehneAn = () => !referenz && !!(buehne && buehne.bereit && lauf.art === 'menue' && menue.offen);
  if (buehne) { buehne.held(spiel.heldId); let x0 = null, weit = 0; const el = $('m-held');
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; weit = 0; }); addEventListener('pointermove', (e) => { if (x0 === null) return; weit += Math.abs(e.clientX - x0); buehne.zieh(e.clientX - x0); x0 = e.clientX; }); addEventListener('pointerup', () => { x0 = null; });
    addEventListener('wheel', (e) => { if (menue.seite === 'heldblatt') buehne.naeher(-e.deltaY * 0.0012); }, { passive: true });
    el.addEventListener('click', (e) => { if (weit > 5 || menue.seite === 'heldblatt') { e.stopPropagation(); e.preventDefault(); } }, true); }
  menue.lobby.an(menue.seite === 'haupt');
  menue.helden(HELDEN, HELDEN_WAEHLBAR, spiel.heldId, HELDEN_BALD);
  $('lade').style.display = 'none';
  // Daumen-Stick sichtbar machen
  const stick = $('stick'), knauf = $('knauf');
  eingabe.stickZeigen = (an, x, y, dx, dy) => {
    stick.style.display = an ? 'block' : 'none';
    if (an) { stick.style.left = x + 'px'; stick.style.top = y + 'px'; knauf.style.transform = `translate(${dx}px, ${dy}px)`; }
  };
  schuss.treffer = (p, n, k, robot) => robot ? klang.blech(p.distanceTo(kamera.position), robot > 1) : klang.einschlag(p.distanceTo(kamera.position));
  const kreuz = $('kreuz');
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _m = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();
  let bildNr = 0;
  spiel.sendung = sendung; spiel.musik = musik; spiel.stimme = stimme; spiel.kraefte = kraefte;
  spiel.weg = (x, z, zx, zz) => naechstesZiel({ x, z }, { x: zx, z: zz });   // for the automatic tests
  menue.ton = menueKlang(klang);
  spiel.platz = plaza; spiel.infinity = infinity; spiel.beginne = beginne; spiel.waehleHeld = waehleHeld; spiel.stimme = stimme; spiel.ereignisse = ereignisse; spiel.zumMenue = zumMenue; spiel.pause = pause; spiel.menue = menue;
  // --- Kräfte von Granit und Volta (Funke schießt oben mit dem Blaster)
  const flascheGezuendet = new Set();   // tanks her lightning already set off (the guest waits for the host to confirm)
  let ansturmSchon = null, voltaZiel = null, voltaSchon = null, voltaVon = null, voltaBasis = 0;
  const _hv = new THREE.Vector3(), _hd = new THREE.Vector3(); const _sonne = new THREE.Vector3(), _blick = new THREE.Vector3();
  // one frame of the axe: stance from the look movement, strikes, the duel with a big robot
  const axtSchritt = (dt, darf) => {
    let bx = 0, by = 0;
    if (axtGier !== null) { bx = -Math.atan2(Math.sin(spieler.gier - axtGier), Math.cos(spieler.gier - axtGier)); by = -(spieler.nick - axtNick); }
    axtGier = spieler.gier; axtNick = spieler.nick;
    const leicht = darf && eingabe.feuer && !feuerAlt; feuerAlt = eingabe.feuer;
    const schwer = darf && eingabe.war('rechts');
    eingabe.einmal.delete('nachladen');
    // lock on: the nearest big robot in front
    if (!duell || !gross(duell) || Math.hypot(duell.k.x - spieler.k.x, duell.k.z - spieler.k.z) > AXT.duellWeit + 3) {
      duell = null; let bd = AXT.duellWeit;
      for (const g of gefecht.schlacht.gegner) {
        if (!gross(g)) continue;
        const dx = g.k.x - spieler.k.x, dz = g.k.z - spieler.k.z, d = Math.hypot(dx, dz);
        if (d < bd && (dx * -Math.sin(spieler.gier) + dz * -Math.cos(spieler.gier)) / (d || 1) > 0.5) { bd = d; duell = g; }
      }
      if (duell) { duell.deckung = duell.deckung || 'oben'; duell.deckUhr = 1; duell.angriffUhr = 1.5; duell.ausholen = null; klang.marker(true); anzeige.hinweis('Duel – match their strike to block, switch late to parry', 2); }
    }
    const weich = darf && !!duell && (eingabe.war('ausweichen') || eingabe.war('umschalt'));
    // guard break (V up close to the duel robot, unless it can be finished): its guard is gone for a moment
    if (darf && duell && !angeschlagen(duell) && eingabe.einmal.has('nahkampf')) {
      eingabe.einmal.delete('nahkampf');
      const g = duell, d = Math.hypot(g.k.x - spieler.k.x, g.k.z - spieler.k.z);
      if (g.packt) { g.packt = null; gefecht.schlacht.betaeube(g, 0.9); klang.geblockt(); anzeige.taste(null, true); anzeige.hinweis('COUNTERED', 1); haltBild = 0.06; }
      else if (d < AXT.brechen.weit && !(g.brechAb > 0)) {
        g.offen = AXT.brechen.offen; g.brechAb = AXT.brechen.abklingen + AXT.brechen.offen; g.ausholen = null; gefecht.schlacht.betaeube(g, AXT.brechen.offen);
        klang.blech(0, false); haltBild = 0.07; spieler.beben = Math.min(1.4, spieler.beben + 0.4); anzeige.hinweis('GUARD BROKEN – hit it!', 1.2);
      }
    }
    if (weichBahn) { weichBahn.t -= dt; spieler.k.x += weichBahn.x * dt; spieler.k.z += weichBahn.z * dt; if (weichBahn.t <= 0) weichBahn = null; }
    for (const e of axt.schritt(dt, { leicht, schwer, bx, by, ausweichen: weich })) {
      if (e.typ === 'ausweichen') {
        // a side step away from the strike: to the side the mouse leans, else to the right
        const seite = bx < -0.01 ? -1 : 1, T = AXT.ausweichen.tempo;
        weichBahn = { t: AXT.ausweichen.dauer, x: Math.cos(spieler.gier) * seite * T, z: -Math.sin(spieler.gier) * seite * T };
        klang.schwung(false); continue;
      }
      const A = AXT[e.art], f = (e.doppelt ? 2 : 1) * (e.mal || 1) * (1 + AXT.glut.mehr * axtGlut);
      klang.schwung(e.art === 'schwer'); bild.hieb(e.art === 'schwer' ? 0 : e.kette % 2 ? -0.5 : 0.5);
      if (e.kette === 2) { anzeige.hinweis('CHAIN FINISHER', 0.7); spieler.beben = Math.min(1.6, spieler.beben + 0.5); haltBild = Math.max(haltBild, 0.07); }
      if (e.art === 'leicht') {
        const schon = new Set();
        if (duell && !(duell.offen > 0) && geblockt(duell, e.richtung) && Math.hypot(duell.k.x - spieler.k.x, duell.k.z - spieler.k.z) < A.reichweite + 1.5) {
          schon.add(duell); klang.geblockt(); _o.set(duell.k.x, duell.k.y + 1.6, duell.k.z); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 20, [1, 0.9, 0.6], 8); anzeige.hinweis('Blocked – strike where the guard is not', 0.8);
        }
        const t = gefecht.nahkampf(spieler.gier, A.reichweite, A.schaden * f, A.stoss, false, 3, schon);
        if (axtGlut > 0.05) for (const x of t) if (x.g) { gefecht.schlacht.zuende(x.g, AXT.glut.brand * axtGlut); _o.set(x.g.k.x, x.g.k.y + 1.2, x.g.k.z); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 14, [1, 0.5, 0.1], 6); }
        if (!t.some((x) => x.g) && t.some((x) => x.ding)) { klang.geblockt(); haltBild = Math.max(haltBild, 0.04); spieler.beben = Math.min(1.4, spieler.beben + 0.2); const D = t.find((x) => x.ding).ding; _o.set(D.x, 1.3, D.z); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 8, [0.85, 0.75, 0.55], 4); }
        if (t.some((x) => x.g)) { klang.blech(0.2, t.some((x) => x.tot)); haltBild = Math.max(haltBild, 0.05); spieler.beben = Math.min(1.4, spieler.beben + 0.3); meldeTreffer(t); }
      } else {
        // heavy sweep: everything around, knocked back
        let n = 0;
        for (const g of gefecht.schlacht.gegner) {
          const dx = g.k.x - spieler.k.x, dz = g.k.z - spieler.k.z, d = Math.hypot(dx, dz);
          if (g.leben <= 0 || d > A.radius + (g.a.r || 0.5)) continue;
          gefecht.schlacht.treffe(g, A.schaden * f, false, false, 5, { x: dx / (d || 1) * A.stoss, z: dz / (d || 1) * A.stoss, y: 3 }); n++;
        }
        for (const d of gefecht.dinge.liste) if (d.kasten && !d.weg && d.leben > 0 && Math.hypot(d.x - spieler.k.x, d.z - spieler.k.z) < A.radius + 0.6) { gefecht.dinge.treffe(d.id, A.schaden * f); n++; }   // dummies, jammers
        if (bruch) n += bruch.rundum(spieler.k.x, spieler.k.y, spieler.k.z, A.radius * 0.8, A.schaden * f, axtGlut);
        _o.set(spieler.k.x, spieler.k.y + 0.4, spieler.k.z); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 40, [1, 0.55, 0.15], 9);
        klang.explosion(0.3, 0.7); spieler.beben = Math.min(1.8, spieler.beben + 0.6); if (n) haltBild = Math.max(haltBild, 0.08);
      }
    }
    // the big one: its guard moves, it winds up from a direction you can see, then strikes
    if (duell) {
      const g = duell; g.feuerUhr = 9;   // its own melee is replaced by the duel strikes
      g.offen = Math.max(0, (g.offen || 0) - dt); g.brechAb = Math.max(0, (g.brechAb || 0) - dt);
      // their guard break: block three times in a row and they grab you – V in the window counters
      if (g.packt) {
        g.packt.t -= dt;
        if (g.packt.t <= 0) { g.packt = null; anzeige.taste(null); if (gefecht.held.schaden(AXT.ihrBrechen.schaden * (schlacht.staerke || 1), false)) { klang.aua(); anzeige.schaden(0, 0.8); bild.wirkung.treffer = 0.8; spieler.beben = 1.2; } axt.blocks = 0; g.angriffUhr = 0.6; }
      } else if (!g.ausholen && !(g.offen > 0) && axt.blocks >= AXT.ihrBrechen.nachBlocks && Math.hypot(g.k.x - spieler.k.x, g.k.z - spieler.k.z) < 3.5) {
        g.packt = { t: AXT.ihrBrechen.fenster }; axt.blocks = 0; klang.warnung && klang.warnung(1); anzeige.taste([{ k: ['V'], t: 'They grab you – counter!' }]);
      }
      g.deckUhr -= dt; if (g.deckUhr <= 0) { g.deckUhr = AXT.deckungWechsel[0] + Math.random() * (AXT.deckungWechsel[1] - AXT.deckungWechsel[0]); g.deckung = ['links', 'oben', 'rechts'][Math.floor(Math.random() * 3)]; }
      const d = Math.hypot(g.k.x - spieler.k.x, g.k.z - spieler.k.z);
      if (g.ausholen) {
        g.ausholen.t -= dt;
        if (g.ausholen.finte && g.ausholen.t < AXT.angriff.ausholen * (1 - AXT.finte.bei)) { g.ausholen.finte = false; const n = ['links', 'oben', 'rechts'].filter((x) => x !== g.ausholen.richtung); g.ausholen.richtung = n[Math.floor(Math.random() * 2)]; g.ausholen.t += 0.25; }
        if (g.ausholen.t <= 0) {
          const r = d < 4.2 ? axt.abwehr(g.ausholen.richtung, g.ausholen.unblockbar) : 'weit';
          if (r === 'ausgewichen') anzeige.hinweis('DODGED', 0.6);
          if (g.ausholen.lehre && !g.ausholen.zu) anzeige.taste(null);
          if (r === 'block' && g.ausholen.lehre && g.lehrN === 3) anzeige.hinweis('Now strike where its red guard is not', 2.4);
          if (r === 'treffer') { if (gefecht.held.schaden((g.ausholen.unblockbar ? AXT.unblockbar.schaden : AXT.angriff.schaden) * (schlacht.staerke || 1), false)) { klang.aua(); klang.schwerTreffer(1); anzeige.schaden(0, 1); bild.wirkung.treffer = 1; spieler.beben = 1.4; } }
          else if (r === 'block') { klang.geblockt(); _o.set(spieler.k.x - Math.sin(spieler.gier), spieler.k.y + 1.4, spieler.k.z - Math.cos(spieler.gier)); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 18, [1, 0.9, 0.6], 6); haltBild = 0.06; }
          else if (r === 'parade') { gefuehl.ton('parade'); klang.blech(0, true); gefecht.schlacht.betaeube(g, AXT.konter); haltBild = 0.1; zeitlupe = Math.max(zeitlupe, 0.5); anzeige.hinweis('PARRY! Next strike hits double', 1.4); }
          g.ausholen = null; g.angriffUhr = AXT.angriff.alle[0] + Math.random() * (AXT.angriff.alle[1] - AXT.angriff.alle[0]);
        }
      } else if (d < 5 && (g.angriffUhr -= dt) <= 0) {
        g.ausholen = { richtung: ['links', 'oben', 'rechts'][Math.floor(Math.random() * 3)], t: AXT.angriff.ausholen }; klang.warnung && klang.warnung(0);
        if (!(lauf.lehre === 'duell' && (g.lehrN || 0) < 3)) {
          if (Math.random() < AXT.unblockbar.anteil) { g.ausholen.unblockbar = true; anzeige.hinweis('UNBLOCKABLE – dodge (C)', 0.9); }
          else if ((g.art === 'brecher' || g.art === 'koloss') && Math.random() < AXT.finte.anteil) g.ausholen.finte = true;
        }
        // teaching duel (prologue): the first strikes come slowly, the game slows down and shows where to turn the guard
        if (lauf.lehre === 'duell' && (g.lehrN || 0) < 3) {
          g.ausholen.t = 2.2; g.ausholen.lehre = true; zeitlupe = Math.max(zeitlupe, 1.6);
          anzeige.taste([{ k: ['Mouse ' + { links: '←', oben: '↑', rechts: '→' }[g.ausholen.richtung]], t: 'Block – turn your guard into its strike' }]);
        }
      }
      if (g.ausholen && g.ausholen.lehre && axt.richtung === g.ausholen.richtung && !g.ausholen.zu) { g.ausholen.zu = true; g.lehrN = (g.lehrN || 0) + 1; anzeige.taste(null, true); }
    }
    // indicator
    for (const el of document.querySelectorAll('#axt i')) {
      const r = el.dataset.r;
      el.classList.toggle('mein', r === axt.richtung); el.classList.toggle('deckung', !!duell && duell.deckung === r); el.classList.toggle('kommt', !!duell && !!duell.ausholen && duell.ausholen.richtung === r); el.classList.toggle('orange', !!duell && !!duell.ausholen && !!duell.ausholen.unblockbar && duell.ausholen.richtung === r);
    }
    axtGlut = Math.max(0, axtGlut - dt / AXT.glut.dauer); schuss.axtGlut(Math.round(axtGlut * 40) / 40);
    const s = axt.schlag;
    schuss.axtStellung(true, axt.richtung, s ? { art: s.art, richtung: s.richtung, f: s.t / AXT[s.art].dauer } : null, axt.ziehUhr / AXT.ziehen);
  };
  const meldeTreffer = (t) => {
    const r = t.filter((x) => x.g);
    if (!r.length && t.some((x) => x.ding)) { anzeige.treffer(false, false); return; }
    if (!r.length) return;
    const tot = r.some((x) => x.tot), kern = r.some((x) => x.kern);
    anzeige.treffer(kern, tot); klang.marker(tot);
  };
  const heldenKraefte = (dt, darf, H) => {
    const k = spieler.k, frei = lauf.art === 'frei';
    if (H === 'granit') {
      const ev = faeuste.schritt(dt, { feuer: darf && eingabe.feuer, block: darf && eingabe.zweit, ansturm: darf && eingabe.war('ausweichen'), kraft: darf && (eingabe.war('kraft') || eingabe.war('nachladen')), boden: k.boden, held: frei ? null : held });
      eingabe.einmal.delete('rechts');
      held.block = faeuste.block;
      for (const e of ev) {
        if (e.typ === 'ausholen') { heldenbild.ausholen(e.nr); klang.schwung(e.nr === 2); }
        else if (e.typ === 'schlag') {
          const t = gefecht.nahkampf(spieler.gier, e.reichweite, e.schaden, e.stoss, e.hoch, e.nr === 2 ? 4 : 2.5);
          if (e.nr === 2 && t.length) {
            const g = t.map((x) => x.g).find((g) => g.leben > 0 && g.art !== 'koloss' && !g.boss);
            if (g && glut.packt()) {   // Bibel: weiße Glut – sie packt ihn und wirft ihn, wohin sie zielt
              kamera.getWorldDirection(_hd); const l = Math.hypot(_hd.x, _hd.z) || 1;
              g.stoss = { x: _hd.x / l * GLUT_WURF, z: _hd.z / l * GLUT_WURF, t: 0.8 }; g.k.vy = 6; g.geworfen = 0.8; g.mit = null;
              klang.erdstoss(false); haltBild = 0.09; anzeige.hinweis('Grabbed!', 0.8);
            }
          }
          if (e.hoch) { kamera.getWorldDirection(_hd); heldenbild.ring(k.x + _hd.x * 3, k.z + _hd.z * 3, 3.2, [1, 0.5, 0.12], 0.35, 0.18); }
          if (t.length) { klang.faust(t.some((x) => x.kern)); spieler.beben = Math.min(1.4, spieler.beben + (e.nr === 2 ? 0.55 : 0.22)); meldeTreffer(t); }
          kraefte.granitSchlag(e);
        }
        else if (e.typ === 'ansturm') { spieler.ausweichen(e.tempo, e.dauer, true, true); ansturmSchon = new Set(); klang.ansturm(); }
        else if (e.typ === 'sturz') { k.vy = -26; }
        else if (e.typ === 'erdstoss') {
          const t = gefecht.wucht(k.x, k.y + 0.6, k.z, e.radius, e.schaden, e.hoch ? 16 : 12, 3);
          heldenbild.erdstoss(k.x, k.z, e.radius, e.hoch); klang.erdstoss(e.hoch); if (t.length) haltBild = 0.07;
          spieler.beben = Math.min(2.4, spieler.beben + (e.hoch ? 1.8 : 1.2));
          meldeTreffer(t.map((g) => ({ g, tot: g.leben <= 0 })));
        }
      }
      if (faeuste.ansturm > 0 && ansturmSchon) {
        const t = gefecht.nahkampf(spieler.gier, 2.0, FAUST.ansturm.schaden, 13, false, 3, ansturmSchon);
        if (t.length) { klang.faust(false); spieler.beben = Math.min(1.4, spieler.beben + 0.4); meldeTreffer(t); }
      }
      spieler.fovPlus = faeuste.ansturm > 0 ? 10 : 0;
    } else if (H === 'volta') {
      const inLuft = !k.boden, hoch = darf && eingabe.hoch();
      // flight (passive): hold Space – she lifts off and stays up; let go – she glides down
      if (k.boden) voltaBasis = k.y;
      const ueber = k.y - voltaBasis;
      spieler.schwebt = hoch && inLuft && ueber < VOLTA.flug.hoehe;
      if (hoch && inLuft && !spieler.schwebt) k.vy = Math.max(0, Math.min(k.vy, 0.5));   // at the top: she hangs in the air
      spieler.gleitet = inLuft && !spieler.schwebt;
      const ev = volta.schritt(dt, { feuer: darf && eingabe.feuer, sprung: darf && (eingabe.war('umschalt') || eingabe.war('ausweichen')), kraft: darf && eingabe.war('kraft') });
      eingabe.einmal.delete('rechts');   // right click is free
      for (const e of ev) {
        if (e.typ === 'blitz') {
          kamera.getWorldDirection(_hd);
          const o = _hv.copy(kamera.position);
          const wand = raum.strahl(o.x, o.y, o.z, _hd.x, _hd.y, _hd.z, VOLTA.reichweite, gefecht.extra);
          const st = volta.stab, pin = st && st.g && st.g.leben > 0;
          const tS = stabFaengt(st, o, _hd, pin ? VOLTA.reichweite : wand ? wand.t : VOLTA.reichweite, pin ? VOLTA.stab.pin.fang : undefined);
          // Funke's pressure tank in the beam: her lightning sets it off, full force
          const fl = flaschen.liste.length ? flaschen.strahl(o, _hd, wand ? wand.t : VOLTA.reichweite) : null;
          if (fl && !flascheGezuendet.has(fl.f.nr)) {
            flascheGezuendet.add(fl.f.nr);
            const q = flaschen.platzt(fl.f);
            if (lauf.art === 'mit') netz.sende('fz', { nr: fl.f.nr }); else flaschenKnallt(q.x, q.y, q.z, flaschenKnall(0, true));
            voltaZiel = { ziele: [], punkt: new THREE.Vector3(q.x, q.y + 0.3, q.z) };
          } else if (tS !== null) {
            // the rod draws the beam: the robot it is nailed into takes it much harder, the neighbours get their share
            const T = stabSchaden(st, schlacht.gegner, e.schaden);
            for (const x of T) schlacht.treffe(x.g, x.schaden, false, false, 0.5);
            voltaZiel = { stab: st, ziele: T.map((x) => x.g).filter((g) => g !== st.g), punkt: null, stark: pin };
          } else voltaZiel = gefecht.blitz(o, _hd, e.schaden);
          if (voltaZiel.ziele.length || voltaZiel.stark) {
            klang.blitzTakt();
            const tot = voltaZiel.ziele.some((g) => g.leben <= 0) || (voltaZiel.stark && voltaZiel.stab.g && voltaZiel.stab.g.leben <= 0);
            if (tot) { anzeige.treffer(voltaZiel.kern, true); klang.marker(true); } else if (Math.random() < 0.35) anzeige.treffer(voltaZiel.kern, false);
          } else if (voltaZiel.ding) anzeige.treffer(false, false);
        }
        else if (e.typ === 'sprung') {
          // lightning dash: a fast leap, untouchable; robots in the way take a jolt
          voltaVon = { x: k.x, z: k.z }; voltaSchon = new Set();
          const von = kamera.position.clone();
          spieler.ausweichen(VOLTA.sprung.weit / VOLTA.sprung.dauer, VOLTA.sprung.dauer, true); held.schutz = Math.max(held.schutz, VOLTA.sprung.schutz);
          const nach = von.clone().add(_hv.set(spieler.dashX, 0, spieler.dashZ).multiplyScalar(VOLTA.sprung.dauer));
          heldenbild.sprung(von.add(_hv.set(0, -0.4, 0)), nach.add(_hv.set(0, -0.4, 0)), true);
          klang.blitzsprung();
        }
        else if (e.typ === 'stabWurf') {
          // the rod flies where she looks and sticks: wall, roof or street
          kamera.getWorldDirection(_hd);
          const o = kamera.position, R = VOLTA.stab.reichweite;
          const w = raum.strahl(o.x, o.y, o.z, _hd.x, _hd.y, _hd.z, R, gefecht.extra);
          let t = w ? w.t : R, n = { x: -_hd.x, y: -_hd.y, z: -_hd.z };
          { const tb = raum.bodenStrahl(o.x, o.y, o.z, _hd.x, _hd.y, _hd.z); if (tb < t) { t = tb; n = { x: 0, y: 1, z: 0 }; } }
          const px = o.x + _hd.x * t, py = Math.max(raum.grund(o.x + _hd.x * t, o.z + _hd.z * t), o.y + _hd.y * t), pz = o.z + _hd.z * t;
          if (w && t === w.t && w.kasten && w.kasten.x0 !== undefined) {
            const b = w.kasten, f = [[Math.abs(px - b.x0), -1, 0, 0], [Math.abs(px - b.x1), 1, 0, 0], [Math.abs(py - b.y1), 0, 1, 0], [Math.abs(py - b.y0), 0, -1, 0], [Math.abs(pz - b.z0), 0, 0, -1], [Math.abs(pz - b.z1), 0, 0, 1]].sort((a, c) => a[0] - c[0])[0];
            n = { x: f[1], y: f[2], z: f[3] };
          }
          // a robot in the way: the rod goes through him into the ground – he is nailed there
          const rob = schlacht.strahl(o.x, o.y, o.z, _hd.x, _hd.y, _hd.z, t);
          if (rob && rob.g && rob.g.leben > 0) {
            const g = rob.g;
            volta.setzeStab(g.k.x, g.k.y, g.k.z, { x: 0, y: 1, z: 0 }, g);
            schlacht.treffe(g, VOLTA.sprung.schaden * 0.5, false, false, 1); schlacht.betaeube(g, VOLTA.stab.pin.starr);
            anzeige.treffer(false, g.leben <= 0); klang.blech(0.8, g.leben <= 0);
            anzeige.hinweis('Nailed! Your lightning goes to him – E again to strike there', 1.6);
          } else { volta.setzeStab(px, py, pz, n); anzeige.hinweis('Lightning rod set – E again to strike there', 1.4); }
          heldenbild.stab(volta.stab, kamera.position.clone());
          klang.blitzTakt();
        }
        else if (e.typ === 'teleport') {
          // she leaps to the rod as lightning and lands with a thunderclap
          const s = e.stab, von = kamera.position.clone();
          const x = s.x + s.n.x * 0.9, z = s.z + s.n.z * 0.9, y = s.n.y > 0.5 ? s.y : Math.max(raum.grund(x, z), s.y - 0.9);
          spieler.setzeOrt(x, z, spieler.gier, y + 0.05); voltaBasis = Math.min(voltaBasis, y);
          held.schutz = Math.max(held.schutz, 0.4);
          const T = VOLTA.stab.teleport;
          const t = gefecht.wucht(x, y + 0.6, z, T.radius, T.schaden, T.stoss, 2);
          heldenbild.sprung(von, kamera.position.clone(), true);
          heldenbild.donner(x, z, T.radius, t.map((g) => ({ x: g.k.x, y: g.k.y + g.a.h * 0.5, z: g.k.z })), y);
          heldenbild.stab(null);
          klang.donner(true); spieler.beben = Math.min(2.4, spieler.beben + 1.5); haltBild = 0.07;
          meldeTreffer(t.map((g) => ({ g, tot: g.leben <= 0 })));
        }
        else if (e.typ === 'stabWeg') heldenbild.stab(null);
        else if (e.typ === 'nochNicht' || e.typ === 'leer') klang.leer();
      }
      // the nailed robot cannot move while the rod stands (a Colossus shrugs it off)
      if (volta.stab && volta.stab.g) {
        const st = volta.stab, g = st.g;
        if (g.leben <= 0 || !schlacht.gegner.includes(g)) st.g = null;
        else {
          st.pinUhr -= dt;
          if (st.pinUhr <= 0) { st.pinUhr = VOLTA.stab.pin.takt; if (!schlacht.betaeube(g, VOLTA.stab.pin.starr)) st.g = null; }
          st.x = g.k.x; st.y = g.k.y; st.z = g.k.z; heldenbild.stabOrt(st.x, st.y, st.z);
        }
      }
      // the dash hits what it passes; a robot falling to it makes the dash ready at once
      // checked until the dash is really over, so a slow frame cannot skip the robots in between
      if (voltaVon) {
        for (const g of imSprung(schlacht.gegner, voltaVon, k)) {
          if (voltaSchon.has(g)) continue;
          voltaSchon.add(g); schlacht.treffe(g, VOLTA.sprung.schaden, false, false, 1);
          if (g.leben <= 0) { volta.sprungFrei(); anzeige.hinweis('Dash ready!', 0.9); klang.marker(true); }
          else anzeige.treffer(false, false);
        }
        voltaVon = volta.imSprung || spieler.dash > 0 ? { x: k.x, z: k.z } : null;
      }
      // Q: the storm cloud – a bolt every second, first at the rod
      heldenbild.wolke(volta.wolke ? { x: k.x, y: k.y + VOLTA.wolke.hoehe, z: k.z } : null);
      for (let i = volta.wolkeSchritt(dt); i > 0; i--) {
        const z = wolkenZiel(volta.stab, schlacht.gegner, k), W2 = VOLTA.wolke, oben = { x: k.x, y: k.y + W2.hoehe, z: k.z };
        if (!z) { heldenbild.himmelsblitz(oben, { x: k.x + (Math.random() - 0.5) * 16, y: 0, z: k.z + (Math.random() - 0.5) * 16 }); klang.donner(false); continue; }
        if (z.stab) {
          const S2 = z.stab, ziele = stabZiele(S2, schlacht.gegner, VOLTA.stab.radius, 4);
          heldenbild.himmelsblitz(oben, S2, ziele.map((g) => ({ x: g.k.x, y: g.k.y + g.a.h * 0.6, z: g.k.z })));
          for (const g of ziele) schlacht.treffe(g, W2.schaden, false, false, 1);
          meldeTreffer(ziele.map((g) => ({ g, tot: g.leben <= 0 })));
        } else {
          const g = z.g;
          heldenbild.himmelsblitz(oben, { x: g.k.x, y: g.k.y + g.a.h * 0.6, z: g.k.z });
          schlacht.treffe(g, W2.schaden, false, false, 1);
          meldeTreffer([{ g, tot: g.leben <= 0 }]);
        }
        klang.donner(false); spieler.beben = Math.min(1.6, spieler.beben + 0.5);
      }
      // the beam: hand → first robot → next…, or hand → rod → each neighbour
      if (volta.feuert && voltaZiel) {
        const von = heldenbild.handOrt(kamera, new THREE.Vector3());
        const P = (g) => new THREE.Vector3(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), paare = [];
        if (voltaZiel.stab) {
          const s = new THREE.Vector3(voltaZiel.stab.x, voltaZiel.stab.y + 0.6, voltaZiel.stab.z);
          const s2 = voltaZiel.stab.g ? new THREE.Vector3(voltaZiel.stab.x, voltaZiel.stab.y + 1.3, voltaZiel.stab.z) : s;
          paare.push([von, s2]); for (const g of voltaZiel.ziele) paare.push([s2, P(g)]);
        } else if (voltaZiel.ziele.length) { let a = von; for (const g of voltaZiel.ziele) { const b = P(g); paare.push([a, b]); a = b; } }
        else paare.push([von, voltaZiel.punkt.clone()]);
        heldenbild.kettenblitz(paare, !!voltaZiel.stark);
      } else heldenbild.kettenblitz(null);
      if (!volta.feuert) voltaZiel = null;
      klang.blitzSummen(volta.feuert); klang.schweben(spieler.schwebt);
      spieler.fovPlus = spieler.schwebt ? 4 : volta.imSprung ? 12 : 0;
    }
  };

  // Hauptschleife
  let zuletzt = performance.now(), pauseBild = 0, zeitlupe = 0, finUhr = 0, finAlt = null, finZahl = 0;
  // Funke's axe (axt.js): weapon, stance, duel with a big robot, shoulder camera while locked on
  const axt = new Axt(), selbstbild = new Partnerbild(scene);
  // the models (vertex colours, like the lobby): the axe in the first-person hand and on Funke's body in the shoulder view
  const figurStoffe = {}, figurStoff = (art) => figurStoffe[art] || (figurStoffe[art] = /^(leucht|licht|glimm)/.test(art) ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
    : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: { metall: 0.3, lack: 0.35, stahl: 0.5, leder: 0.55, stoff: 0.9, gummi: 0.85, auge: 0.12 }[art] || 0.65, metalness: { metall: 0.8, gold: 0.7, stahl: 0.5 }[art] ?? 0.05 }));
  const axtModell = () => { if (!mAxt || !mAxt.axt) return null; const o = alsObjekt(mAxt.axt, figurStoff); o.traverse((q) => { q.frustumCulled = false; }); return o; }; spiel.axtfigur = axtModell;
  // story pickups as real props: the fire axe from the cabinet, Jonas' coffee mug on the trailer's table
  const kaffeeTasse = () => {
    const g = new THREE.Group(), weiss = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.5 });
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 14), weiss); t.position.y = 0.06; g.add(t);
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 12), weiss); h.position.set(0.065, 0.065, 0); g.add(h);
    const k = new THREE.Mesh(new THREE.CircleGeometry(0.052, 14), new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.2 })); k.rotation.x = -Math.PI / 2; k.position.y = 0.112; g.add(k);
    return g;
  };
  gefecht.bild.extra = { axt: () => { const o = axtModell(); if (o) o.rotation.z = Math.PI / 2; return o; }, kaffee: () => { const t = ereignisse.kaffee && ereignisse.kaffee.teil && ereignisse.kaffee.teil.tasse; if (t) t.visible = false; return kaffeeTasse(); } };   // the pickup replaces the table's own mug
  { const m = axtModell(); if (m) schuss.setzeAxtModell(m, mAxthand && mAxthand.axthand ? alsObjekt(mAxthand.axthand, schuss.handStoff) : null); } infBild.setzeAxt(() => axtModell());
  ereignisse.w.bauModelle = mBaustelle; ereignisse.w.figurStoff = figurStoff;
  partnerbild.hole = async (n) => { const f = 'held_' + n; if ((n !== 'ori' && n !== 'chalk' && n !== 'button') || !mHelden || (mHelden[f] && (mHelden[f].haut || mHelden[f].baue && n === 'button'))) return null; if (n === 'button') { if (!await ladeButton(spaeter)) return null; mHelden[f] = buttonModell(false, 0); return true; } const b = await spaeter(n); if (b) { const m = await ladeGlb(b); mHelden[f] = m[f]; if (n === 'ori') mOri = m; } return b; };   // the painted figures load when their hero joins
  partnerbild.nutzeModelle(mHelden, figurStoff);   // the co-op partner as the real hero model (capsules without it)
  let selbstFigur = null, selbstAxt = null;
  if (mHelden && mHelden.held_funke) {
    selbstFigur = alsObjekt(mHelden.held_funke, figurStoff); selbstFigur.visible = false; scene.add(selbstFigur);
    const am = axtModell(), hand = selbstFigur.teil.arm_r;
    if (am && selbstFigur.teil.axt) selbstFigur.teil.axt.visible = false;   // he has one axe: it is in his hand, not on his back
    const wa = selbstFigur.teil.waffe; if (wa) wa.visible = false;   // both hands are for the axe here
    if (am && hand) { if (wa) am.position.copy(wa.position).sub(hand.position); else am.position.set(0, -0.7, 0.1); am.rotation.set(Math.PI / 2, 0, 0); hand.add(am); selbstAxt = am; }
    lohnbild.nimm(selbstFigur, geteilt, true);
  }
  spiel.selbstfigur = () => ({ fig: selbstFigur, axt: selbstAxt });
  spiel.maleWaffe();
  const BAU_SPERRE = [77, 133].flatMap((z) => [-4.5, -1.5, 1.5, 4.5].map((x) => ({ x, z })));
  let waffe = 'gewehr', feuerAlt = false, axtGier = null, axtNick = null, duell = null, schulter = 0, weichBahn = null, axtGlut = 0;
  bruchspiel = spiel.bruch = bruch ? new Bruchspiel({ scene, bruch, raum, luft, gefecht, klang, schuss, spieler, anzeige, brenner, lauf, schattenNeu: () => { if (W.fest) W.fest.neu(); }, stufe: () => spiel.stufe, held, schlag: () => bild.schlag(), stil: (name) => stilRuf(name), axtHitze: () => (waffe === 'axt' ? axtGlut : 0), axtKuehle: (f) => { axtGlut = Math.max(0, axtGlut - f); } }) : null;
  // rescue moments (ereignisse.js 'rettung'): now and then a burning car with someone trapped – in fights and in the city
  let rettUhr = 25;
  ereignisse.w.gerettet = () => { lauf.gerettet = (lauf.gerettet || 0) + 1; held.heile(20); klang.sammeln(); anzeige.hinweis('Saved! +20 health', 1.8); stimme.sag('funke', 'Got you. Run – that way, away from the street.', 'leise'); };
  ereignisse.w.rettungLauf = (f) => { if (f !== null && f < 1) anzeige.hinweis(`Pulling them out… ${Math.round(f * 100)} %`, 0.3); };
  const LICHT = { tag: 1, abend: 0.62, nacht: 0.34 };
  // --- Funke (player's table, 9 December): overheat, vent pressure (RMB), pressure tank (E), Halligan (V), flamethrower ultimate
  // a pressure tank goes off: the blast was worked out from the rifle's heat (or full force when a Breaker tore it open)
  // footsteps by distance walked (wood on the piers, splashy in the rain), a thump when landing, the robots' feet nearby
  let schrittNr = 0, warBoden = true, fallV = 0, roboUhr = 0;
  const PIERS = LICHTHAFEN.wasser.piers;
  const schrittTon = (dt) => {
    const k = spieler.k;
    if (spieler.gelandet) {
      const h = spieler.gelandet; spieler.gelandet = 0;
      if (h > 0.7) klang.landung(Math.min(1.4, 0.25 + h * 0.17));
      if (h >= 3) {   // Staub, ab 6 m die Heldenlandung mit Druckwelle
        const n = h >= 6 ? 12 : 7; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; schuss.funkenWurf(_o.set(k.x + Math.cos(a) * 0.5, k.y + 0.06, k.z + Math.sin(a) * 0.5), { x: Math.cos(a), y: 0.35, z: Math.sin(a) }, 5, [0.78, 0.74, 0.66], h >= 6 ? 6 : 3.5); }
        if (h >= 6 && !spieler.rolle) { klang.erdstoss(h); bild.schlag(); schuss.hexWelle(_o.set(k.x, k.y + 0.15, k.z), 1.8); if (gefecht.physik) gefecht.physik.stoss(k.x, k.y + 0.4, k.z, 3.5, 7, 0); }
      }
    }
    warBoden = k.boden; fallV = k.boden ? 0 : Math.min(fallV, k.vy);
    if (k.boden && spieler.tempo > 0.8 && !spieler.flug) {
      if (spieler.schritte !== schrittNr && !spieler.slide) {
        schrittNr = spieler.schritte;
        const steg = PIERS.some((p) => Math.abs(k.x - p.x) < 4 && k.z > p.z && k.z < p.z + p.laenge);
        klang.schritt(bodenArt(k, { brooklyn, steg, nass: wetter.nass > 0.4 }), spieler.tempo > 7.5 ? 1.2 : 0.85);
        if (spieler.rennt && spiel.heldId === 'funke') gefuehl.ton('ausruestung');
      }
    }
    if ((roboUhr -= dt) <= 0) {   // the nearest walking robot's feet, about twice a second
      roboUhr = 0.42;
      let best = null, bw = 40;
      for (const g of gefecht.schlacht.gegner) { if (g.leben <= 0) continue; const w = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (w < bw && g.tempo > 0.5 && g.k.boden) { bw = w; best = g; } }
      if (best) klang.roboSchritt(best.art === 'brecher' || best.art === 'koloss', bw);
    }
  };
  const flaschenKnallt = (x, y, z, K) => {
    const k = spieler.k, w = Math.hypot(x - k.x, z - k.z);
    const t = gefecht.wucht(x, y + 0.4, z, K.radius, K.schaden, K.stoss, 3);
    if (lauf.platz && platz.tankKnall) platz.tankKnall(x, y, z, K);
    if ((koop.wirt() && lauf.art !== 'menue') || koop.online()) netz.sende('fk', { x, y, z, r: K.radius, f: K.f });
    gefecht.bild.explosion(x, y + 0.5, z, 0.8 + K.radius / 4);
    // Overwatch-sized blast (player, 10 Dec): a big drawn fireball growing with the rifle's heat, a dark smoke cloud that hangs on
    gefecht.bild.knall.zeige(x, y + 0.8, z, 0.9 + K.radius * 0.3, 0.95 + K.f * 0.35);
    qualm.knall(_o.set(x, y + 1.2 + K.radius * 0.15, z), 0.55 + K.radius * 0.12);
    for (let i = 0; i < 3 + K.f * 5; i++) schuss.funkenWurf(_o.set(x, y + 0.5, z), { x: 0, y: 1, z: 0 }, 30, FEUER, 8 + K.radius * 1.5);
    klang.explosion(w / 30, 0.9 + K.f * 1.2); funkeKlang.knall(w);
    spieler.beben = Math.min(2, spieler.beben + Math.max(0.15, (0.5 + K.f) * (1 - w / (K.radius * 4))));
    if (t.length) { anzeige.treffer(false, t.some((g) => g.leben <= 0)); haltBild = 0.05 + K.f * 0.05; }
    if (spiel.heldId === 'funke' && !lauf.tot) {
      if (t.length >= 2) { tat('flasche'); if (K.f > 0.5) bild.schlag(); }
      // feuerfest: die eigene Druckwelle trägt ihn hoch
      const s = flaschenSprung(k, { x, y, z });
      if (s) { funkeKlang.drucksprung(); k.vy = Math.max(k.vy, s.vy); k.boden = false; spieler.vx += s.vx; spieler.vz += s.vz; spieler.schwungUhr = 0.8; if (spieler.slide) spieler.slideEnde(); }
    }
  };
  const W_ = FUNKE.weissglut; let werferAn = false;
  // Glutzellen am Gewehr (Ulti): direkter Schaden oder ein Kunststück füllt sie
  const zellenRuf = (text) => { if (brenner.bereit) { anzeige.hinweis(`WHITE HEAT READY – ${handy ? 'SUPER' : 'Q'}`, 2.2); } else if (text) anzeige.hinweis(text, 0.9); };
  const tat = (art) => { musik.tat('trick', art); if (brenner.tat(art)) { gefuehl.ton('zelle', brenner.zellen); zellenRuf(TATEN[art] + ' · ember cell'); } };
  // Treffer mit der Umwelt (bruch.js STIL): Punkte im Wellenmodus und eine Glutzelle, höchstens alle paar Sekunden je Kunststück
  const stilRuf = (name) => { if (lauf.art === 'menue' || lauf.tot) return; const pk = lauf.platz && platz.P && platz.P.s; if (pk) pk.dazu(300); const da = brenner.tat(name); musik.tat('trick', name); gefuehl.ton('zelle', brenner.zellen); zellenRuf(name + (da ? ' · ember cell' : '') + (pk ? ' · +300' : '')); };
  const zelle = (w) => { if (brenner.schaden(w)) { gefuehl.ton('zelle', brenner.zellen); zellenRuf(null); } };
  // vor spieler.schritt: Zielen, Powerslide, Rennen von selbst
  const spurAb = { x: 0, z: 0 }, gerempelt = new Set(); let slideUhr = 0;
  const funkeBewegung = (dt) => {
    const darf = eingabe.aktiv && !spieler.gesperrt && !spieler.flug && !film, k = spieler.k, gewehr = waffe === 'gewehr' && lauf.waffen === 'alle', V = FUNKE.gewehr.visier;
    const um = eingabe.touch || zielUm;
    if (gewehr) { const r = eingabe.war('rechts'); if (um && r && (eingabe.touch || !brenner.weiss)) zielAn = !zielAn; }
    else if (!eingabe.touch) zielAn = false;
    zielt = gewehr && darf && (um ? zielAn : eingabe.zweit) && !brenner.weiss && !blaster.laedt;
    spieler.tempoF = zielt ? V.tempo : (brenner.weiss ? W_.tempo : 1) * (bruchspiel ? bruchspiel.tempoF : 1); spieler.fovPlus = zielt ? V.fov : 0; eingabe.zoomF = zielt ? V.blick * eingabe.empfZiel : 1;
    spieler.ruhig = zielt || eingabe.feuer;
    slideUhr = Math.max(0, slideUhr - dt);
    // im Axtduell bleiben Shift und C der Seitschritt (axtSchritt)
    if (!(waffe === 'axt' && duell)) for (const t of ['umschalt', 'ausweichen']) if (eingabe.war(t)) {
      if (!darf || !k.boden || spieler.slide) { eingabe.halte(t); continue; }
      const R = brenner.rutsche();
      if (!R) { klang.leer(); continue; }
      if (hiebLauf || blaster.laedt || schuss.schau) brichAb();
      spieler.rutsche(R); gerempelt.clear(); slideUhr = R.dauer + 0.4; spurAb.x = k.x; spurAb.z = k.z; funkeKlang.rutschen(undefined, bodenArt(k, { brooklyn, nass: wetter.nass > 0.4 }), brenner.ueberhitzt); uebung.slide = (uebung.slide || 0) + 1;
    }
    // Slide, Sprung, Taste gehalten: bei der Landung gleitet er mit dem Schwung weiter, ohne eine neue Ladung
    if (spieler.gesprungen && (hiebLauf || blaster.laedt || schuss.schau)) brichAb();
    if (spieler.slideSprung && k.boden && !spieler.slide && k.vy <= 0) {
      spieler.slideSprung = false;
      if (darf && eingabe.haelt('umschalt') && Math.hypot(spieler.vx, spieler.vz) > FUNKE.rutschen.weiterAb) { spieler.rutsche({ ...FUNKE.rutschen, dauer: FUNKE.rutschen.dauer * 0.6, weiter: true }); slideUhr = FUNKE.rutschen.dauer; funkeKlang.rutschen(); }
    }
    // der Slide geht mitten durch kleine Roboter und wirft sie zur Seite
    if (spieler.slide) {
      const s = spieler.slide, Q = FUNKE.rutschen.rempeln;
      for (const g of gefecht.schlacht.gegner) {
        if (g.leben <= 0 || g.a.r >= 0.7 || gerempelt.has(g) || Math.abs(g.k.y - k.y) > 1.2 || Math.hypot(g.k.x - k.x, g.k.z - k.z) > Q.weit) continue;
        gerempelt.add(g);
        const seite = Math.sign((g.k.x - k.x) * -s.dz + (g.k.z - k.z) * s.dx) || 1;
        gefecht.schlacht.treffe(g, Q.schaden, false, false, 1, { x: (s.dx - s.dz * seite * 0.7) * Q.stoss, z: (s.dz + s.dx * seite * 0.7) * Q.stoss, y: 3 });
        _o.set(g.k.x, g.k.y + 0.6, g.k.z); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 10, [1.0, 0.8, 0.45], 6); schuss.knall(_o, _d.set(s.dx, 0, s.dz), 0.5);
        klang.blech(0.1, g.leben <= 0); anzeige.treffer(false, g.leben <= 0); spieler.beben = Math.min(1.2, spieler.beben + 0.12);
      }
    }
    if (spieler.slide && k.boden) {
      const s = spieler.slide, T = FUNKE.rutschen.spur;
      _o.set(k.x + s.dx * 0.5, k.y + 0.08, k.z + s.dz * 0.5);
      schuss.funkenWurf(_o, { x: -s.dx, y: 0.5, z: -s.dz }, brenner.ueberhitzt ? 4 : 2, brenner.ueberhitzt ? FEUER : [0.9, 0.8, 0.65], 4);
      if ((brenner.ueberhitzt || T.immer) && Math.hypot(k.x - spurAb.x, k.z - spurAb.z) > T.abstand) { spurAb.x = k.x; spurAb.z = k.z; gefecht.schlacht.feuerfeld(k.x, k.z, T.r, T.dauer, T.dps); }
    }
  };
  // Zielen zeigt, wohin der Schuss abprallt: ein kurzer Strich ab der Wand, hell, wenn dahinter ein Roboter steht
  const prallStrich = bolzenNetz(1, [0.2, 0.95, 0.85], 0.35); prallStrich.netz.visible = false; scene.add(prallStrich.netz);
  const zeigeAbprall = () => {
    let w = null;
    if (zielt && wahl.abprall !== 'aus') { kamera.getWorldDirection(_d); let e = gefecht.abfrage(kamera.position, _d, FUNKE.gewehr.prall.weit), d = _d;
      for (let i = 0; i < 3; i++) { w = gefecht.weiter(e, d); if (!w || !w.durch) break; d = w.d; e = gefecht.abfrage(w.o, d, FUNKE.gewehr.prall.weit); } if (w && w.durch) w = null; }
    prallStrich.netz.visible = !!w; if (!w) return;
    const b = gefecht.abfrage(w.o, w.d, 25), l = b.art === 'robot' ? b.t : Math.min(b.t, 3), e = w.d.multiplyScalar(l).add(w.o);
    prallStrich.setze(0, w.o.x, w.o.y, w.o.z, e.x, e.y, e.z, b.art === 'robot' ? 1.6 : 0.5); prallStrich.fertig();
  };
  // Ein Schuss (oder sein Stück nach dem Abprallen) ist angekommen
  // Trefferart (Justins Gameplay-Design): normal weiß, kritisch gelb, Rüstung blaue Funken, Bruch Splitter, Schild Welle, Abpraller türkis
  let praezise = 0;
  const BLAU = [0.4, 0.72, 1.0];
  const gewehrTrifft = (z, prall, rein) => {
    if (z.robot) {
      const voll = z.robot.kopf || z.robot.kern;
      const zl = gefecht.schlacht.zahlen[gefecht.schlacht.zahlen.length - 1], H = zl && zl.g === z.robot.g ? zl : null;
      const art = !H ? '' : H.bruch ? 'bruch' : H.schild ? 'schild' : H.art === 'panzer' ? 'panzer' : '';
      anzeige.treffer(voll, z.tot, art, prall); klang.marker(z.tot, voll);
      const G = z.robot.g, ton = H && H.w < 1 && !z.tot ? 'immun' : art === 'bruch' && G.a.schild && G.schild <= 0 && !G.ruestung ? 'schildbruch' : art || (z.robot.kern && !z.robot.kopf ? 'schwach' : '');
      if (ton && (!z.tot || art === 'bruch')) gefuehl.ton(ton);
      if (art === 'bruch') { schuss.platten(z.punkt, rein, 11); haltBild = Math.max(haltBild, 0.03); }
      else if (art === 'schild') schuss.hexWelle(_o.copy(z.punkt).addScaledVector(rein, -0.3), 1.5);
      else if (art === 'panzer') schuss.funkenWurf(z.punkt, { x: -rein.x, y: 0.4, z: -rein.z }, 9, BLAU, 7);
      if (voll || z.tot) schuss.knall(z.punkt, rein, z.tot ? 1.1 : 0.55);
      praezise = voll ? praezise + 1 : 0; if (praezise >= 4 && tat('praezision')) praezise = 0;
      // weight (Justin, 10 Dec: the hits felt like toys): the metal rings, sparks fly back, the view kicks a little
      klang.blech(z.punkt.distanceTo(kamera.position) / 10, false);
      schuss.funkenWurf(z.punkt, z.normale || { x: 0, y: 1, z: 0 }, voll ? 14 : 7, [1.0, 0.75, 0.35], voll ? 9 : 6);
      spieler.beben = Math.min(1.2, spieler.beben + (voll ? 0.07 : 0.035)); if (voll) haltBild = Math.max(haltBild, 0.018);
      if (prall) tat('abpraller');
      if (slideUhr > 0 && brenner.trefferImSlide()) tat('rutschen');
      if (lauf.platz && platz.gewehrTreffer) platz.gewehrTreffer(voll, z.robot.g, prall);
    } else if (z.schiff) { praezise = 0; anzeige.treffer(false, z.tot); klang.marker(z.tot); }
    else if (z.ding) { anzeige.treffer(false, false); klang.marker(false); }
  };
  const FEUER = [1.0, 0.5, 0.12];
  // White Heat: drei Abpraller ohne Verlust; Karten in Infinity zählen dazu
  const WEISS_SCHUSS = { prall: { get max() { return W_.abpraller + FUNKE.gewehr.prall.max - 1; }, f: 1, voll: true, weit: 60, get je() { return FUNKE.gewehr.prall.je; }, get lenkt() { return FUNKE.gewehr.prall.lenkt; }, get sprung() { return FUNKE.gewehr.prall.sprung; } } };
  // Wo steht er? Dach über dem Kopf, enge Straße oder freies Feld – der Schuss klingt überall anders (klang.js)
  let ortUhr = 0;
  const hoerOrt = (dt) => {
    if ((ortUhr -= dt) > 0) return; ortUhr = 0.4;
    const k = spieler.k, y = k.y + 1.5; let summe = 0, eng = 0;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, t = raum.strahl(k.x, y, k.z, Math.cos(a), 0, Math.sin(a), 40), l = t ? t.t : 40; summe += l; if (l < 22) eng++; }
    klang.ort.dach = raum.strahl(k.x, y, k.z, 0, 1, 0, 9) ? 1 : 0; klang.ort.eng = eng / 6; klang.ort.weit = summe / 6;
  };
  // R mit heißem Gewehr: die ganze Glut als Feuerstoß, dabei springt das Magazin heraus. In der Kampagne baut Mara das Ventil
  // in Mission 3 (Back to Station 9); vorher lädt R nur nach. Liefert true, wenn abgelassen wurde.
  const funkeAblassen = () => {
    if (!(lauf.art !== 'kampagne' || lauf.lockdown || merk.hol('frei_zweit') === '1' || kampagneStand() > MISSIONEN.findIndex((m) => m.id === 'wache9'))) return false;
    const p = brenner.ablassen();
    if (!p) return false;
    const S = gefecht.schlacht;
    kamera.getWorldDirection(_d);
    const t = gefecht.kegelTreffer(kamera.position, _d, p.reichweite, p.kegel, p.schaden, p.stoss, false);
    for (const g of t) S.zuende(g, 2 + p.stufe * 0.3);
    schuss.muendungsOrt(kamera, _m);
    for (let i = 0; i < 26 + p.stufe * 4; i++) feuerbild.flamme(_m, _d, 1 / 60, p.reichweite);
    for (let i = 1; i <= 5; i++) schuss.funkenWurf(_o.copy(kamera.position).addScaledVector(_d, i * 1.5), _d, 6 + p.stufe, FEUER, 12);
    schuss.blitzAn = 1; schuss.tritt = 1.3;
    klang.ansturm(); gefuehl.ton('druck'); spieler.beben = Math.min(1.6, spieler.beben + 0.3 + p.stufe * 0.04);
    if (t.length) { anzeige.treffer(false, t.some((g) => g.leben <= 0)); haltBild = 0.04 + p.stufe * 0.004; }
    if (t.length >= 2) { tat('ablassen'); if (p.stufe >= 6) bild.schlag(); }
    uebung.zweit++; blaster.lade(FUNKE.gewehr.ladezeitHeiss);
    return true;
  };
  // Der Axtschlag kommt an: Ventil der Flasche, Roboter vor ihm, Feuerwelle
  const hiebFolge = { n: 0, uhr: 0 };
  let hiebLauf = null, ladeAlt = false, ladeOffen = false;
  // Infinity (Valkyrie): the held strike throws the axe instead
  const valkyrieWurf = (L) => {
    if (!(FUNKE.hieb.valkyrie && L.f > 0 && lauf.platz && platz.wirfAxt)) return false;
    const h = brenner.hieb(L.f, L.art, 0); if (!h) return true;
    kamera.getWorldDirection(_d); klang.schwung(true); platz.wirfAxt(h, kamera.position, _d); schuss.axt.visible = false; return true;
  };
  // Die Klinge trifft einen Roboter: reißt Rüstung ab, zündet an. Liefert true, wenn die Rüstung bricht
  const axtTrifft = (g, h, d, lh, art) => {
    const S = gefecht.schlacht, r = Math.min(g.ruestung || 0, FUNKE.hieb.reisst); g.ruestung = (g.ruestung || 0) - r;
    S.treffe(g, h.schaden, false, false, h.schmelz ? 5 : 2, { x: d.x / lh * h.stoss, z: d.z / lh * h.stoss, y: h.schmelz || art === 'rutsch' ? 4 : art === 'sprung' ? 5 : 2 });
    if (h.brand) S.zuende(g, h.brand);
    _o.set(g.k.x - d.x / lh * g.a.r * 0.7, g.k.y + g.a.h * 0.6, g.k.z - d.z / lh * g.a.r * 0.7);
    schuss.funkenWurf(_o, { x: -d.x, y: 0.4, z: -d.z }, h.schmelz ? 34 : 18, h.brand ? FEUER : [1.0, 0.8, 0.45], 9); schuss.knall(_o, d, h.schmelz ? 1.3 : 0.7);
    if (r > 0) schuss.platten(_o, d, 8);
    return r > 0 && g.ruestung <= 0;
  };
  // Zielen + V: die Axt fliegt, trifft Roboter oder Druckflasche und kommt zurück in die Hand
  spiel.axtwurf = () => wurf.unterwegs;
  const wurfBild = new THREE.Group(); wurfBild.visible = false; scene.add(wurfBild);
  { const m = axtModell(); if (m) { m.rotation.x = Math.PI / 2; m.position.y = -0.35; wurfBild.add(m); } }
  const axtWurf = () => {
    const K = brenner.knall(), h = brenner.hieb(0, 'wurf'); if (!h) return;   // die Flasche platzt mit der Hitze, die die Klinge mitnimmt
    kamera.getWorldDirection(_d); h.knall = K; wurf.wirf(_o.copy(kamera.position).addScaledVector(_d, 0.5), _d, h); schuss.axt.visible = false; funkeKlang.wurf();
    uebung.axt = (uebung.axt || 0) + 1;
  };
  const axtFlug = (dt) => {
    if (!wurf.unterwegs) { wurfBild.visible = false; return; }
    const p = kamera.position, d = wurf.d, e = wurf.schritt(dt, raum, gefecht.schlacht.gegner, flaschen, { x: p.x, y: p.y - 0.4, z: p.z });
    if (e && e.typ === 'robot') {
      const kaputt = axtTrifft(e.g, wurf.h, d, Math.hypot(d.x, d.z) || 1, 'wurf'), tot = e.g.leben <= 0;
      klang.blech(0.3, tot); anzeige.treffer(false, tot, kaputt ? 'bruch' : ''); if (kaputt) gefuehl.ton('bruch'); haltBild = Math.max(haltBild, FUNKE.hieb.halt);
    } else if (e && e.typ === 'flasche') { const q = flaschen.platzt(e.f); flaschenKnallt(q.x, q.y, q.z, wurf.h.knall); }
    else if (e && e.typ === 'wand') { klang.blech(1, false); schuss.funkenWurf(_o.set(wurf.p.x, wurf.p.y, wurf.p.z), { x: -d.x, y: 0.4 - d.y, z: -d.z }, 14, wurf.h.brand ? FEUER : [1.0, 0.8, 0.45], 7); }
    else if (e && e.typ === 'da') { gefuehl.ton('axtgriff'); schuss.stoss(0.6); }
    wurfBild.visible = wurf.unterwegs; if (!wurf.unterwegs) return;
    wurfBild.position.set(wurf.p.x, wurf.p.y, wurf.p.z); wurfBild.rotation.set(0, Math.atan2(-d.x, -d.z), 0); wurfBild.rotateX(-wurf.dreh);
    if (wurf.h.brand && wurf.zustand !== 'steckt') schuss.funkenWurf(_o.set(wurf.p.x, wurf.p.y, wurf.p.z), { x: 0, y: 0.4, z: 0 }, 1, FEUER, 1.5);
  };
  // Sinnvolles Unterbrechen: sitzt das Magazin, brechen Slide, Sprung, Axt und Flasche den Rest des Nachladens ab; nach dem Treffer auch das Ausschwingen
  const brichAb = () => { schuss.ruhe(); blaster.abbrechen(); if (hiebLauf && hiebLauf.getan && hiebLauf.schlag > FUNKE.hieb.abbrechen) hiebEnde(); };
  const hiebEnde = () => { const L = hiebLauf; hiebLauf = null; hiebFolge.n = L.art === 'seite' || L.art === 'rueck' ? hiebFolge.n + 1 : 0; hiebFolge.uhr = FUNKE.hieb.fenster; };
  const axtHieb = (L) => {
    const k = spieler.k, S = gefecht.schlacht, H = FUNKE.hieb, h = brenner.hieb(L.f, L.art, L.fall || 0);
    if (!h) return;
    kamera.getWorldDirection(_d);
    const d = _d.clone(), lh = Math.hypot(d.x, d.z) || 1;
    funkeKlang.axtSchlag(h.schmelz, L.glut / FUNKE.ueberhitzen.stufen); bild.hieb({ seite: 0.5, rueck: -0.5, oben: 0.1, sprung: 0.05, rutsch: 0.7 }[L.art]);
    const tank = flaschen.nahe(k.x, k.z, h.reichweite + 0.6, d);
    if (tank && h.schmelz) { const f = tank; flaschen.platzt(f); flaschenKnallt(f.p.x, f.p.y, f.p.z, flaschenKnall(h.stufe)); }   // the melt strike blows it up on the spot
    else if (tank) {   // rips the valve off: the tank shoots like a rocket through the robots' line
      flaschen.zuende(tank, d); klang.blech(0.8, false); klang.ansturm();
      _o.set(tank.p.x, tank.p.y, tank.p.z); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 20, [0.95, 0.97, 1.0], 9);
      anzeige.hinweis('Valve off!', 0.7); haltBild = Math.max(haltBild, H.halt); spieler.beben = Math.min(1.4, spieler.beben + 0.3);
    }
    let n = 0, tot = 0, weg = 0, gebrochen = false, dingHin = 0;
    for (const g of S.gegner) {
      if (g.leben <= 0 || g.friedlich || Math.abs(g.k.y - k.y) > 3) continue;
      const dx = g.k.x - k.x, dz = g.k.z - k.z, l = Math.hypot(dx, dz) - g.a.r;
      if (l > h.reichweite || (l > 0.3 && (dx * d.x + dz * d.z) / ((l + g.a.r) * lh) < Math.cos(h.kegel))) continue;
      if (n >= h.ziele) break;
      { const r = Math.min(g.ruestung || 0, H.reisst); weg += r; } gebrochen = axtTrifft(g, h, d, lh, L.art) || gebrochen;
      n++; if (g.leben <= 0) tot++;
    }
    const dinge = gefecht.dinge.liste.filter((q) => q.kasten && !q.weg && q.leben > 0 && Math.hypot(q.x - k.x, q.z - k.z) < h.reichweite + 0.8 && ((q.x - k.x) * d.x + (q.z - k.z) * d.z) > 0);
    for (const q of dinge) {
      if (q.art !== 'stahltuer') { gefecht.dinge.treffe(q.id, h.schaden, 'axt'); continue; }
      gefecht.dinge.treffe(q.id, h.schmelz ? 3 : 1, 'axt');   // the steel door of Lockdown: three blows, or one melt strike
      schuss.funkenWurf(_o.set(q.x + Math.sign(k.x - q.x) * 0.2, 1.4, q.z), { x: Math.sign(k.x - q.x), y: 0.5, z: 0 }, 30, [1.0, 0.75, 0.35], 10);
      spieler.beben = Math.min(1.4, spieler.beben + 0.35);
    }
    if (bruch) dingHin = bruch.hieb(k.x, k.y, k.z, spieler.gier, h.reichweite, h.schaden, h.schmelz ? L.glut / 10 : h.brand ? 0.3 : 0).length;   // doors, glass, hydrants; only a hot blade melts metal
    if (gefecht.physik) gefecht.physik.stoss(k.x + d.x / lh * 1.6, k.y + 0.7, k.z + d.z / lh * 1.6, 2, h.schmelz ? 11 : 6, h.schaden * 0.4);
    if (n) { funkeKlang.axtTreffer({ heiss: h.brand > 0, schwer: h.schmelz || L.art === 'oben', bruch: gebrochen }); if (h.schmelz || h.brand) gefuehl.ton('schmelz'); anzeige.treffer(false, tot > 0, gebrochen ? 'bruch' : ''); if (gebrochen) gefuehl.ton('bruch'); haltBild = Math.max(haltBild, h.schmelz ? H.haltSchmelz : H.halt); }
    else if (dinge.length || dingHin) { klang.geblockt(); haltBild = Math.max(haltBild, 0.04); }
    spieler.beben = Math.min(1.6, spieler.beben + (h.schmelz ? 0.55 : n ? 0.3 : 0.06));
    // Feuerwelle: läuft vor ihm her
    if (h.welle) {
      const W = H.welle, t = gefecht.kegelTreffer(kamera.position, d, W.reichweite, W.kegel, W.schaden, W.stoss);
      for (const g of t) S.zuende(g, W.brand);
      n += t.length; klang.ansturm(); klang.explosion(0.4, 0.6);
      for (let i = 1; i <= 7; i++) { _o.copy(kamera.position).addScaledVector(d, i * 1.35); _o.y = Math.max(k.y + 0.3, _o.y - 0.7); schuss.funkenWurf(_o, { x: d.x, y: 0.6, z: d.z }, 9, FEUER, 9); }
      _o.copy(kamera.position).addScaledVector(d, 2.2); for (let i = 0; i < 9; i++) feuerbild.flamme(_o, d, 1 / 60, W.reichweite);
      if (h.schmelz && !brenner.weiss) for (let i = 1; i <= 3; i++) S.feuerfeld(k.x + d.x / lh * i * 2, k.z + d.z / lh * i * 2, 1.1, 2, 25);
    }
    if (h.schmelz && n && h.stufe >= H.schmelz.tatAb) { tat('axt'); if (h.stufe >= 7) bild.schlag(); }
    if (h.schmelz && n && brenner.ladungen < FUNKE.rutschen.ladungen) brenner.ladungen++;   // a melt strike that lands gives a slide back: strike, slide on
    if (L.art === 'sprung') { klang.erdstoss(L.fall || 1); schuss.hexWelle(_o.set(k.x + d.x / lh, k.y + 0.2, k.z + d.z / lh), 1.6); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; schuss.funkenWurf(_o.set(k.x + d.x / lh + Math.cos(a), k.y + 0.1, k.z + d.z / lh + Math.sin(a)), { x: Math.cos(a), y: 0.7, z: Math.sin(a) }, 6, h.brand ? FEUER : [0.85, 0.8, 0.7], 6); } }
    if (h.schmelz && h.stufe >= 2.5 && blaster.laedt) { blaster.rest = Math.min(blaster.rest, 0.35); }   // the heat is gone: the magazine slips in at once
    if (lauf.platz && platz.axtHieb) platz.axtHieb(h, n);
    uebung.axt = (uebung.axt || 0) + 1;
  };
  let schmolz = false;
  // darfHieb: V geht auch, wenn nur die Axt erlaubt ist (erster Kampf in Mission 02); Tank und White Heat brauchen darf
  const funkeKraefte = (dt, darf, darfHieb) => {
    const k = spieler.k, S = gefecht.schlacht;
    const imFeuer = S.imFeuer(k.x, k.z), b = brenner.schritt(dt, imFeuer);
    if (imFeuer && lauf.lockdown && lauf.lockdown.saugt && !brenner.weiss && brenner.stufen < 9) { brenner.stufen = Math.min(9, brenner.stufen + dt * 3.2); if (Math.random() < dt * 20) schuss.funkenWurf(_o.set(k.x + Math.random() - 0.5, k.y + 0.3, k.z + Math.random() - 0.5), { x: 0, y: 1, z: 0 }, 2, FEUER, 5); }   // mission 01: he drinks the fire
    if (b === 'ende' || b === 'erstarrt') { vollesMagazin(); funkeKlang.weissglutAus(); }
    if (brenner.schmilzt && !schmolz) { klang.zuendflamme(); anzeige.hinweis('MELTING POINT – hold fire', 1.2); } schmolz = brenner.schmilzt;
    // the reload has to end before the next one may begin, else a rifle that opened by itself would load for ever
    if (ladeAlt && !blaster.laedt) { brenner.geladen(ladeOffen); ladeOffen = false; }
    else if (b === 'offen' && !hiebLauf && !blaster.laedt) { ladeOffen = true; blaster.lade(FUNKE.gewehr.ladezeitHeiss); gefuehl.ton('druck'); anzeige.hinweis('OVERHEATED', 0.8); }
    ladeAlt = blaster.laedt;
    const kraft = eingabe.war('kraft'), hieb = eingabe.war('nahkampf');
    const schwingt = waffe === 'axt' && !!axt.schlag;   // der Schlag mit der Maus läuft erst zu Ende
    if (!darf && kraft) eingabe.halte('kraft');
    if (hieb && (!darfHieb || schwingt || brenner.hiebUhr > 0)) eingabe.halte('nahkampf');   // vorgemerkte Eingabe
    // Q: White Heat
    if (eingabe.war('super') && darf && !brenner.weiss) {
      if (brenner.zuende()) { waffe = 'gewehr'; zielAn = false; vollesMagazin(); }
      else { klang.leer(); anzeige.hinweis(`Ember cells ${brenner.zellen}/${FUNKE.zellen.anzahl} – hit them, or show off`, 1.2); }
    }
    // E: pressure tank (Justin, 9 December) – thrown far, lies there until a round, the Halligan or a Breaker sets it off
    if (darf && kraft && !brenner.weiss) {
      const w = brenner.flasche();
      if (!w) klang.leer();
      else {
        kamera.getWorldDirection(_d); const p = kamera.position;
        flaschen.wirf({ x: p.x + _d.x * 0.7, y: p.y - 0.2, z: p.z + _d.z * 0.7 }, _d, w);
        brichAb(); schuss.schlag = 0.6; funkeKlang.wurf();
      }
    }
    for (const e of flaschen.schritt(dt, raum, S.gegner)) {
      if (e.typ === 'rakete') {
        // the rocket ploughs through the line
        const R = FUNKE.flasche.rakete, l = Math.hypot(e.f.v.x, e.f.v.z) || 1;
        S.treffe(e.g, R.schaden, false, false, 3, { x: e.f.v.x / l * 9, z: e.f.v.z / l * 9, y: 3 });
        _o.set(e.g.k.x, e.g.k.y + e.g.a.h * 0.5, e.g.k.z); schuss.funkenWurf(_o, { x: 0, y: 0.5, z: 0 }, 22, [1.0, 0.8, 0.45], 10);
        klang.blech(1, e.g.leben <= 0); anzeige.treffer(false, e.g.leben <= 0);
      } else if (e.typ === 'knall') flaschenKnallt(e.x, e.y, e.z, brenner.knall());
    }
    for (const f of flaschen.liste) if (f.zustand === 'rakete') {
      // white jet of air out of the torn valve
      _o.set(f.p.x, f.p.y, f.p.z); schuss.funkenWurf(_o, { x: -f.v.x / 36, y: 0.15, z: -f.v.z / 36 }, 3, [0.95, 0.97, 1.0], 8);
    }
    // V: the axe. A tap strikes at once, held it is drawn back and becomes the melt strike that burns up all the heat
    if (hiebFolge.uhr > 0 && !hiebLauf && (hiebFolge.uhr -= dt) <= 0) hiebFolge.n = 0;
    if (hieb && lauf.platz && platz.axtRuf && platz.axtRuf()) { /* the thrown axe is still out: it comes back at once */ } else if (darfHieb && hieb && !schwingt && !hiebLauf && brenner.hiebUhr <= 0 && !werferAn && !wurf.unterwegs) {
      brichAb();
      const art = zielt && !(lauf.platz && FUNKE.hieb.valkyrie) ? 'wurf' : !k.boden ? 'sprung' : spieler.slide ? 'rutsch' : ['seite', 'rueck', 'oben'][hiebFolge.n % 3];
      hiebLauf = { t: 0, schlag: 0, f: 0, getan: false, art, erst: hiebFolge.n === 0, glut: brenner.weiss ? 10 : brenner.stufen, hoch: k.y }; gefuehl.ton('axtgriff');
    }
    spieler.neigung = spieler.beugung = 0;
    if (hiebLauf) {
      const L = hiebLauf, H = FUNKE.hieb, gehalten = darfHieb && eingabe.haelt('nahkampf');
      L.t += dt; L.hoch = Math.max(L.hoch, k.y);
      if (!L.schlag) {
        if (L.art === 'sprung') {   // aus der Luft: er reißt die Axt hoch und kracht mit ihr herunter
          if (L.t > 0.16) k.vy = Math.min(k.vy, -13);
          if (k.boden || L.t > 1.4) { L.fall = Math.max(0, L.hoch - k.y); L.schlag = 0.06; if (gehalten && L.t > H.halten) L.f = 1; }
        } else if (L.art === 'wurf') { if (L.t > 0.13) L.schlag = 1e-6; }
        else if (gehalten) {
          const f = Math.min(1, Math.max(0, (L.t - H.halten) / H.voll));
          if (f > 0) L.art = spieler.slide ? 'rutsch' : 'oben';
          if (f > 0 && L.glut > 1 && Math.random() < 0.5) { _r.set(1, 0, 0).applyQuaternion(kamera.quaternion); kamera.getWorldDirection(_d); _o.copy(kamera.position).addScaledVector(_d, 0.7).addScaledVector(_r, 0.3); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 2, FEUER, 2); }
          if (f >= 1 && L.f < 1) gefuehl.ton('axtvoll');
          L.f = f;
        } else if (L.t > 0.09) L.schlag = 1e-6;
      }
      if (L.schlag) {
        L.schlag += dt;
        if (!L.getan && L.schlag > 0.07) { L.getan = true; if (L.art === 'wurf') axtWurf(); else if (!valkyrieWurf(L)) axtHieb(L); }
        const p = Math.sin(Math.min(1, L.schlag / 0.3) * Math.PI), st = L.f > 0 || L.art === 'sprung' ? 1.6 : 1;
        if (L.art === 'seite' || L.art === 'rutsch') spieler.neigung = 0.045 * p; else if (L.art === 'rueck') spieler.neigung = -0.045 * p; else spieler.beugung = 0.05 * p * st;
        if (L.schlag > 0.34 || (L.getan && L.schlag > H.abbrechen && eingabe.feuer && darfHieb)) hiebEnde();
      }
    }
    axtFlug(dt);
    if (eingabe.war('schau') && darf && !hiebLauf && !blaster.laedt && !eingabe.feuer) schuss.inspiziere();
    // Hitze hört man: das Zischen wächst mit, die heiße Klinge knackt
    klang._dauer('hitzeZisch', 3000 + brenner.stufen * 260, 1.1, 0.012 * Math.max(0, brenner.stufen - 2.5), brenner.stufen > 2.6 && !brenner.weiss && darf, 'bandpass', 0.15);
    if ((hiebLauf || waffe === 'axt') && Math.random() < dt * (hiebLauf ? hiebLauf.glut : axtGlut * 10)) gefuehl.ton('knacks');
    // in der Luft lädt er schneller: Flasche, hochspringen, nachladen, weiterschießen
    if (blaster.laedt && !k.boden) blaster.rest = Math.max(0, blaster.rest - dt * FUNKE.gewehr.luftLaden);
    // White heat: the rifle is the flamethrower – flames out of its openings while LMB is held; für 8 Sekunden
    const werfer = werferAn = brenner.flammenwerfer && darf && ((eingabe.touch ? zielAn : eingabe.zweit) || (brenner.schmilzt && eingabe.feuer));
    klang.flammen(werfer);
    if (werfer) {
      kamera.getWorldDirection(_d);
      const t = gefecht.kegelTreffer(kamera.position, _d, W_.reichweite, W_.kegel, W_.dps * dt, 0);   // burns, doesn't push
      for (const g of t) S.zuende(g, W_.brand);
      schuss.muendungsOrt(kamera, _m);
      feuerbild.flamme(_m, _d, dt, W_.reichweite);
      // the heat window and the vents along the barrel spit flame too
      for (const [ox, oy, oz] of SCHLITZE) {
        _o.set(ox, oy, oz).applyQuaternion(kamera.quaternion).add(kamera.position);
        _u.set(0, 1, 0).applyQuaternion(kamera.quaternion).multiplyScalar(0.8).add(_d).normalize();
        if (Math.random() < 0.7) schuss.funkenWurf(_o, _u, 2, FEUER, 3);
      }
      if (Math.random() < 0.5) schuss.funkenWurf(_m, _d, 2, FEUER, 18);
      spieler.beben = Math.max(spieler.beben, 0.18);
    }
    feuerbild.schritt(dt, S.felder || [], flaschen.liste); qualm.schritt(dt);
  };
  const SCHLITZE = [[0.15, -0.13, -0.5], [0.12, -0.115, -0.62]];   // openings on the rifle (camera space)
  spiel.brenner = brenner; kraefteC.brenner = brenner; kraefteC.leitung = leitung;

  let haltBild = 0, roboTon = 0, roboSchlag = 0;
  // melee for every hero (V): 35 damage, 2.4 m, every 0.8 s
  const NAH = { schaden: 35, reichweite: 2.4, stoss: 4, abklingen: 0.8 };
  let nahUhr = 0; let warHeiss = false;
  // the work crews talk (player's table): a short subtitle, and the browser's own voice if it has one
  let sprachUhr = 0, musikUhr = 0, warUlti = false;
  // the hero's big moment: Funke's white heat (earned by hits, no key), the others' Q
  const grossAn = () => (spiel.heldId === 'funke' ? brenner.weiss : heldenspiel.aktiv ? heldenspiel.aktiv.anzeige().ulti.aktiv > 0 : kraefte.superK.aktiv > 0);
  const STIMME = { laeufer: { wer: 'Clearance crew', hoehe: 0.8, tempo: 0.9 }, spaeher: { wer: 'Survey drone', hoehe: 1.5, tempo: 1.15 } };
  const AEGIS_STIMME = { commander: { wer: 'Commander', hoehe: 0.7, tempo: 1.05 }, engineer: { wer: 'Engineer', hoehe: 1.2, tempo: 1.15 } };
  const sprich = (art, text, vorrang) => {   // vorrang: an order – it may cut in on small talk
    const jetzt = performance.now() / 1000;
    if (jetzt < sprachUhr - (vorrang ? 4 : 0)) return;
    sprachUhr = jetzt + 6;
    const st = STIMME[art] || AEGIS_STIMME[art] || { wer: art[0].toUpperCase() + art.slice(1), hoehe: 0.9, tempo: 1.15 };
    anzeige.rede(st.wer, text, 1.9, '#ff4059');
    if (stimme.sag(art, text, 'ruf')) return;
    try {
      if (window.speechSynthesis && klang.pegel > 0) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-GB'; u.pitch = st.hoehe; u.rate = st.tempo; u.volume = Math.min(1, 0.6 * klang.pegel);
        window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
      }
    } catch (e) { /* no voice: the subtitle is enough */ }
  };
  // F10 (entwickler.js): only in development builds, the website is built without it (bauen.sh) and stays without it even if the checked-in build gets copied there
  const dev = ENTWICKLUNG && !location.hostname.endsWith('justinyourdreams.de') ? new Entwickler({ spiel, held, merk, zeiten: ZEITEN, setzeZeit, beginne: (art) => { if (art === 'training' && !brooklyn) zurStrasse(); else beginne(art); } }) : null;
  if (dev) spiel.entwickler = dev;
  // --- cutscenes: szenenregie.js plays them, szenen.js lists them
  const himmelBild = (dt, imMenue) => {
    regie.umgebung(spiel.uhr); himmel.kuppel.position.copy(kamera.position);   // the sky follows the film camera too (else the dome is seen from outside)
    if (!himmelFest && !regie.haelt) {   // the menu shows the strongest sky, normal missions the invasion, a boss darkens it (Justin, 30 Dec, 04:27)
      if (lohnbild.schritt(dt)) spiel.maleWaffe(); const p = lauf.art === 'menue' ? (referenz ? 'invasion' : menue.seite === 'schwierig' ? HIMMEL_STUFE[schw.id] : 'finale') : anzeige.alt.bossKampf ? 'vorfinale' : offen && offen.an ? offen.himmelsphase() : lauf.lockdown ? 'invasion' : HIMMEL_JE[lauf.art] || 'fulton', gleich = himmelArt === lauf.art || !!(offen && offen.an && himmelArt && himmelArt !== 'menue'); himmelArt = lauf.art;
      if (!W.stadtZeit || !W.stadtZeit(dt)) himmel.setzePhase(p, gleich ? (lauf.art === 'menue' ? 1.4 : 6) : 0);
    }
    const rissKraft = rissFest >= 0 ? rissFest : regie.an && regie.riss !== null ? regie.riss : himmel.riss;
    himmel.setzeRiss(riss.feld, rissKraft); if (himmel.maler && himmel.maler.wolken.visible) { himmel.maler.schritt(dt, bild.blitze); riss.blitz = himmel.maler.u.uBlitz.value; }
    if (brooklyn) { if (himmel.maler && !himmelsleben) himmelsleben = new Himmelsleben(scene, { luft: himmel.maler.u.uLuft.value[3], riss: riss.dir }); if (himmelsleben) himmelsleben.schritt(dt, himmel.maler.wolken.visible, rissKraft); if (KARTE.gross) W.umgebung(dt); } bild.wirkung.ferne = rissKraft > 0 ? 1 : 0;
    { const v = _blick.copy(riss.dir).transformDirection(kamera.matrixWorldInverse); RISSLICHT.x = v.x; RISSLICHT.y = v.y; RISSLICHT.z = v.z; RISSLICHT.w = rissKraft * (0.16 + 0.9 * Math.sin(rissPuls.value * Math.PI)); }
    if (referenz) { referenz.schritt(dt, bild.r, himmel); bild.wirkung.weich = referenz.weich || 0; bild.wirkung.schaerfe = referenz.weit || 3; riss.neige(33, 172); bild.andere = null; }
    else if (buehne && !regie.an) { const an = buehneAn(); if (an !== buehne.an) { document.body.classList.toggle('buehne', an); menue.lobby.an(!an && ['haupt', 'heldblatt', 'ende', 'sieg'].includes(menue.seite)); } buehne.zeige(an, menue.seite); buehne.schritt(dt); bild.wirkung.weich = an ? buehne.cam.scharf : 0; bild.wirkung.schaerfe = buehne.weit || 3; const [az, el] = an ? buehne.S.riss : [172, 33]; riss.neige(el, az); bild.andere = buehne.szene; if (an && !bild.andere) buehne.schatten.schritt(bild.r, buehne.figur, buehne.S.fuss[1], himmel.dir); if (bild.andere) { bild.wirkung.sonne.stark = 0; bild.wirkung.ferne = 0; } } else bild.andere = null;
    riss.stark = rissKraft; if (riss.schritt(dt, kamera) && !imMenue && !lauf.pause) klang.donner(false);   // a surge: a deep rumble
  };
  // the world without the game's rules: what a scene that holds the game shows (szenenregie.js calls it once a frame)
  const filmWelt = (dt) => {
    spiel.uhr += dt; bildNr++; WIND.value += dt; himmel.ampel(ampelPhase(spiel.uhr)); himmel.schritt(dt, kamera, W.fest ? W.fest.mitte : kamera.position); { const k = regie.fuell / (regie.fuellAlt || 1); if (k !== 1) himmel.hemi.intensity *= k; regie.fuellAlt = regie.fuell; }   // a scene may lift the shadows on a face
    if (W.fest) { const k = regie.riss !== null ? regie.riss : himmel.riss; W.rissDa(regie.truemmer !== null ? regie.truemmer : k > 0.6); W.stufe((regie.adern !== null ? regie.adern : himmel.stufe ?? 0.5) * 2); W.fest.schritt(himmel, bild.r, scene, kamera, spiel.stufe); W.ferne.schritt(kamera.position, spiel.stufe); W.boden.anfang(); if (regie.boden) regie.boden(W.boden); W.boden.ende(); }
    if (W.haeuser) W.haeuser.schritt(kamera.position);
    if (regie.stadtton && brooklyn) kulisse.schritt(dt, { x: kamera.position.x, y: 0, z: kamera.position.z }, false, { x: kamera.matrixWorld.elements[0], z: kamera.matrixWorld.elements[2] }); else { kulisse.aus(); fracture.aus(); }
    adern.value = Math.max(0, adern.value - dt * 4);
    himmelBild(dt, true);
  };
  const regie = new Regie({ scene, kamera, bild, himmel, riss, W, klang, musik, stimme, spieler, eingabe, schuss, gefecht, anzeige, lauf, luft, spiel, modelle: spiel.modelle, figurStoff, hole: (n) => partnerbild.hole(n), welt: filmWelt, nimmAxt: () => { waffe = 'axt'; axt.ziehe(); axtGlut = 1; schuss.axtGlut(1); }, sprecher: { ...SPRECHER, ...EINZEL_SPRECHER } });
  spiel.regie = regie; spiel.SZENEN = SZENEN;
  // plays a scene; what was seen before in this session begins at its short entry
  const gesehen = new Set(), szene = (id, opt = {}) => { const ok = regie.spiele(SZENEN[id], { kurz: gesehen.has(id), ...opt }); if (ok) gesehen.add(id); return ok; };
  // the long film "The City That Broke" runs only when asked for (menu, "Intro film"); the first start has the short opening (Justin, 30 Dec)
  const zeigFilm = () => {
    const fertig = () => { himmelArt = null; menue.zeige('haupt'); };
    menue.zu(); klang.start(); musik.vonVorn();
    regie.lade(SZENEN.stadt).then(() => { if (!szene('stadt', { kurz: false, ende: fertig })) fertig(); }, fertig);
  };
  // ?szene=stadt|befehl|goliath: one scene alone, for looking at it
  const szeneProbe = (s) => { regie.requisite('ruine', ruine); regie.lade(s).then(() => { if (s.id !== 'stadt') { beginne('frei'); spieler.setzeOrt(38.5, 33.5, -2.35, 0.2); } regie.spiele(s, { ende: () => { if (s.id === 'stadt') menue.zeige('haupt'); } }); }); };
  // Goliath waits unseen until its scene can play; without the scene (guest, not loaded) it enters as before
  const goliathAuftritt = () => {
    const b = gefecht.bosse.find((q) => q.zustand === 'wartet' && q.g.art === 'goliath'); if (!b || b.vorgestellt || netz.offen || !regie.bereit(SZENEN.goliath)) return;
    const f = gefecht.bild.bilder.get(b.g.nr); if (f) f.o.visible = false;
    if (!regie.an && b.arena && b.arena.drin({ x: spieler.k.x, z: spieler.k.z }, -3) && !szene('goliath') && f) f.o.visible = true;
  };
  if (url.get('auto')) {
    beginne(url.get('modus') || 'frei', { neu: url.get('neu') === '1', mission: parseInt(url.get('mission') || '0', 10) || 0, welle: parseInt(url.get('welle') || '0', 10) || 0 });
    for (const k of ['x', 'y', 'z']) if (url.get(k)) spieler.k[k] = parseFloat(url.get(k));
    if (url.get('gier')) spieler.gier = parseFloat(url.get('gier'));
    if (url.get('nick')) spieler.nick = parseFloat(url.get('nick'));
    if (url.get('flug')) spieler.flug = true;
  } else {
    zumMenue();
    // the opening: long once, short afterwards; never when something else was asked for, or with reduced motion
    const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, will = url.get('intro'), nr = SZENEN[url.get('szene')];
    if (nr) szeneProbe(nr);
    else if (will !== '0' && (nurMenue || will) && !ruhig && !referenz) {
      // the opening: in full (eight seconds) the very first time, under three seconds afterwards
      const lang = will === '1' || !merk.hol('intro'); merk.setz('intro', '1'); document.fonts.load('italic 900 80px "Barlow Condensed"').catch(() => {}).then(() => { spiel.intro = intro({ kurz: !lang, knacks: () => klang.donner(false) }); });
    }
    if (url.get('seite') === 'kampagne') { menue.kampagne(MISSIONEN, KAPITEL, kampagneStand()); menue.zeige('kampagne'); }
    if (brooklyn && url.get('modus') === 'frei') beginne('frei');
    if (offen && url.get('modus') === 'offen') { const neu = url.get('neu') === '1'; if (neu) { const u = new URL(location.href); u.searchParams.delete('neu'); history.replaceState(null, '', u.href); } beginne('offen', { neu }); }
    if (['platz', 'infinity'].includes(url.get('modus')) && platzOrt) beginne(url.get('modus'), { welle: parseInt(url.get('welle') || '0', 10) || 0 });
    if (url.get('modus') === 'training' && brooklyn) beginne('training');
    if (EINZEL[url.get('modus')] && brooklyn) beginne(url.get('modus'));
    if (['aegis', 'patrouille'].includes(url.get('modus')) && platzOrt) beginne(url.get('modus'), { welle: parseInt(url.get('welle') || '0', 10) || 0 });
    if (url.get('seite') === 'zusammen') koop.zeige();
    if (url.get('beitreten')) { $('z-eingabe').value = url.get('beitreten'); koop.tritt(url.get('beitreten')); }
  }

  const runde = (jetzt) => {
    requestAnimationFrame(runde);
    leistung.an();
    let dt = (jetzt - zuletzt) / 1000;
    zuletzt = jetzt;
    if (dt > 0.1) dt = 0.1;      // Tab war im Hintergrund: nicht nachholen
    if (dt <= 0) return;
    if (dev) dt = dev.vor(dt);
    if (regie.haelt && !lauf.pause) { eingabe.lesen(); eingabe.einmal.clear(); regie.bildlauf(dt); return; }
    // Zeitlupe nach dem Sieg über einen Boss
    // Wucht (Bibel): bei schweren Schlägen steht das Bild einen Sekundenbruchteil
    if (haltBild > 0) { haltBild -= dt; if (!netz.offen) dt *= 0.06; }   // zu zweit läuft die Welt weiter
    if (zeitlupe > 0 && !lauf.pause) { zeitlupe -= dt; dt *= 0.28 + 0.72 * Math.max(0, 1 - zeitlupe / 1.8) ** 3; }
    if (heldenspiel.aktiv && heldenspiel.aktiv.weltzeit && !lauf.pause) dt *= heldenspiel.aktiv.weltzeit;   // Chalk draws: everything slows down
    if (offen && offen.an && !lauf.pause) dt = offen.zeit(dt);   // choosing a hero slows the world
    const imMenue = lauf.art === 'menue';
    if (imMenue) eingabe.einmal.clear();
    else {
      const p = eingabe.war('pause'), e = eingabe.war('entsperrt');
      if (!lauf.pause && (p || (e && !(dev && dev.offen))) && !lauf.tot) pause(true);
      else if (lauf.pause && p && menue.seite === 'pause' && jetzt - lauf.pauseSeit > 500) pause(false);
    }
    if (lauf.pause) { if (koop.online() && netz.offen) { koop.uhr += dt; koop.haltung(); } leistung.pause(); eingabe.lesen(); if (jetzt - pauseBild > 100 || jetzt < pauseBild) { pauseBild = jetzt; bild.zeichne(); } return; }   // nothing moves behind the menu: ten pictures a second are enough
    spiel.uhr += dt; bildNr++; WIND.value += dt;
    if (lauf.art === 'frei') {
      if (eingabe.war('zeit')) naechsteZeit();
      if (eingabe.war('wetter')) wetter.erzwinge(wetter.ziel > 0 ? 'trocken' : 'regen');
      if (eingabe.war('qualitaet')) naechsteStufeVon();
    }
    W.stadtWetter(dt); wetter.schritt(dt);
    himmel.wetter(wetter.regen, wetter.nass);
    const phase = ampelPhase(spiel.uhr);
    himmel.ampel(phase);
    spiel.hindernisse = [spieler.k];
    if (ereignisse.bauRobo) spiel.hindernisse.push(...BAU_SPERRE);
    fuhrpark.sperre = ereignisse.bauRobo ? (x, z) => Math.abs(x) < 9 && z > 76 && z < 134 : null;   // and no car inside the site   // the building site closes Plaza Street (prologue): traffic stops at the fence
    verkehr.schritt(dt, phase, spieler.flug || imMenue ? null : spiel.hindernisse);
    fuhrpark.schritt(kamera, imMenue ? null : spieler.k, dt);
    W.detailSchritt(kamera.position, STUFEN[spiel.stufe].fassade * leistung.w.fern);
    gefecht.vorbereiten();
    if (offen && offen.an) { offen.vor(offen.tempo < 1 ? dt / offen.tempo : dt); if (lauf.pause || !offen.an) return; }   // may open the map or leave for FRACTURE
    if (unterwegs) unterwegs.vor(dt, kamera, imMenue, spiel.zeit);
    const blick = { bx: eingabe.bx, by: eingabe.by };
    if (imMenue) {
      // langsame Kamerafahrt über die Avenue als Hintergrund des Menüs
      const t = spiel.uhr;
      kamera.position.set(3.5 * Math.sin(t * 0.11), 6.5 + 1.8 * Math.sin(t * 0.07), 84 + 34 * Math.sin(t * 0.045));
      kamera.rotation.set(0, 0, 0); kamera.lookAt(-9 + 5 * Math.sin(t * 0.05), 15, -30);
      if (referenz) referenz.kamera(kamera);
      else if (buehneAn()) buehne.kamera(kamera, dt, menue.seite);
      else if (brooklyn) { kamera.position.set(2.2 + 0.8 * Math.sin(t * 0.09), 2.3 + 0.35 * Math.sin(t * 0.07), 62 + 3 * Math.sin(t * 0.05)); kamera.lookAt(5.5 + 0.8 * Math.sin(t * 0.06), 14.5, 20); }   // down the street, the rift in the middle
      if (!referenz && !buehneAn() && kamera.fov !== 58) { kamera.fov = 58; kamera.updateProjectionMatrix(); }
      spieler.ort.copy(kamera.position); spieler.tempo = 0;
    } else {
      // Ausweichen und Ausdauer (im freien Erkunden ohne Grenze)
      spieler.darfRennen = spiel.heldId !== 'volta' && (lauf.art === 'frei' || lauf.art === 'offen' || HELDEN[spiel.heldId].ausdauer === false || !held.erschoepft);   // Volta does not sprint   // bible v2: Funke has no stamina
      if (spiel.heldId === 'funke') { funkeBewegung(dt); hoerOrt(dt); }
      spieler.schritt(dt, gefecht.extraSpieler); if (unterwegs) unterwegs.nach();
      schrittTon(dt);
      // tutorial counters (kampagne.js, step 'lerne')
      if (eingabe.vor || eingabe.seit) uebung.laufen += dt;
      if (spieler.rennt || (spiel.heldId === 'volta' && eingabe.hoch())) uebung.rennen += dt;
      if (eingabe.feuer) uebung.feuer += dt;
      if (uebung.gier !== null) { let a = spieler.gier - uebung.gier; a = Math.atan2(Math.sin(a), Math.cos(a)); uebung.umsehen += Math.abs(a); }
      uebung.gier = spieler.gier;
      if (lauf.art !== 'frei' && lauf.art !== 'offen' && HELDEN[spiel.heldId].ausdauer !== false && spieler.tempo > 6.5 && spieler.k.boden && spieler.dash <= 0) held.rennt(dt);
      if (gefecht.arena) gefecht.arena.halte(spieler.k);
    }

    // Schießen
    const darf = !imMenue && eingabe.aktiv && !spieler.gesperrt && !spieler.flug;
    const H = spiel.heldId, istFunke = H === 'funke';
    const lud = blaster.laedt;
    // weapon switch (Funke): 1 rifle, 2 axe, the wheel toggles
    if (istFunke) {
      const w1 = eingabe.war('waffe1'), w2 = eingabe.war('waffe2'), rad = eingabe.war('waffeRad');
      let neu = w1 ? 'gewehr' : w2 ? 'axt' : rad ? (waffe === 'gewehr' ? 'axt' : 'gewehr') : waffe;
      if (brenner.weiss) neu = 'gewehr';
      if (lauf.waffen === 'axt') neu = 'axt'; else if (lauf.waffen === 'keine') neu = 'gewehr';
      if (neu !== waffe) { waffe = neu; if (waffe === 'axt' && brenner.stufen >= AXT.glut.ab && !brenner.weiss) { axtGlut = Math.max(axtGlut, brenner.stufen / FUNKE.ueberhitzen.stufen); brenner.stufen = 0; anzeige.hinweis('The heat runs into the blade', 1.2); funkeKlang.glutInKlinge(); } if (waffe === 'axt') axt.ziehe(); klang.schwung(false); anzeige.hinweis(waffe === 'axt' ? 'Fire axe – left click strike, right click sweep, flick the mouse to guard' : 'Rifle', 1.4); }
    } else waffe = 'gewehr';
    const mitAxt = istFunke && waffe === 'axt' && lauf.waffen !== 'keine';
    const ohneWaffe = lauf.waffen === 'keine';   // prologue: Jonas starts with empty hands
    $('hud').classList.toggle('axt', mitAxt && !imMenue);
    $('hud').classList.toggle('leer', lauf.waffen === 'keine');
    if (ohneWaffe) { schuss.axtStellung(false); schuss.gelenk.visible = false; }
    if (istFunke && !mitAxt && lauf.waffen === 'alle' && darf && eingabe.einmal.has('nachladen') && funkeAblassen()) eingabe.war('nachladen');
    const n = istFunke && !mitAxt && !ohneWaffe ? blaster.schritt(brenner.weiss ? dt * W_.feuerrate : dt, darf && eingabe.feuer && !werferAn && !brenner.gesperrt && !brenner.schmilzt && !hiebLauf, darf && eingabe.war('nachladen') && !brenner.weiss) : 0;
    if (istFunke && !mitAxt && blaster.klick) klang.leer();
    if (brenner.weiss && istFunke) blaster.magazin = blaster.groesse;   // White Heat: endlose Munition
    if (mitAxt) { const vor = gefecht.schlacht.schadenSumme; axtSchritt(dt, darf && !hiebLauf); zelle(gefecht.schlacht.schadenSumme - vor); }
    if (hiebLauf && istFunke && !ohneWaffe) {
      const L = hiebLauf; if (!mitAxt) duell = null;
      schuss.axtGlut(Math.round((L.getan && L.f > 0 && !brenner.weiss ? L.glut * Math.max(0, 1 - (L.schlag - 0.07) * 6) : Math.max(L.glut, mitAxt ? axtGlut * FUNKE.ueberhitzen.stufen : 0)) * 4) / 40);
      schuss.axtHieb(L.art === 'wurf' ? 'oben' : L.art, L.t, L.schlag, L.f, L.erst);
      if (mitAxt) schuss.gelenk.visible = false;   // reine Axthaltung: kein Gewehr in der linken Hand
    }
    else if (!mitAxt) { duell = null; schuss.axtStellung(false); if (ohneWaffe) schuss.gelenk.visible = false; }
    { const weg = wurf.unterwegs || !!(lauf.platz && platz.axtWeg); if (weg && schuss.axt) schuss.axt.visible = false; if (selbstAxt) selbstAxt.visible = !weg; }   // es gibt nur eine Axt: fliegt sie, ist die Hand leer
    if (blaster.laedt && !lud) { if (istFunke) funkeKlang.nachladen(blaster.dauer); else klang.nachladen(); }
    for (let k = 0; k < n; k++) {
      kamera.getWorldDirection(_d);
      _r.set(1, 0, 0).applyQuaternion(kamera.quaternion); _u.set(0, 1, 0).applyQuaternion(kamera.quaternion);
      const w = Math.random() * 6.283, a = Math.sqrt(Math.random()) * blaster.streuung * (zielt ? FUNKE.gewehr.visier.streu : 1);
      _d.addScaledVector(_r, Math.cos(w) * a).addScaledVector(_u, Math.sin(w) * a).normalize();
      const fall = kraefte.funkeSchaden(), sf = schussFaktor(blaster.magazin + n - k);   // Bibel: der letzte Schuss trifft härter
      const fl = flaschen.liste.length ? flaschen.strahl(kamera.position, _d) : null;
      const vorS = gefecht.schlacht.schadenSumme;
      const z = gefecht.feuer(_o.copy(kamera.position), _d, (w, t) => fall(w, t) * sf * (t && t.kopf && t.g.a.kopf > 1 ? FUNKE.gewehr.krit / t.g.a.kopf : 1), brenner.weiss ? WEISS_SCHUSS : FUNKE.gewehr);
      // the round hits Funke's pressure tank first: it blows up, as big as the rifle is hot
      if (fl && fl.t < kamera.position.distanceTo(z.punkt) + 0.3) { z.prall = null; const q = flaschen.platzt(fl.f); flaschenKnallt(q.x, q.y, q.z, brenner.knall()); }
      schuss.feuer(schuss.muendungsOrt(kamera, _m), z.punkt, z.normale, z.kasten, z.robot ? (z.tot ? 2 : 1) : 0);
      schuss.huelse(kamera); brenner.schuss();   // jeder Schuss heizt das Gewehr
      gewehrTrifft(z, false, _d);
      // jedes weitere Stück: abgeprallt (türkisfarbener Winkel, Ping) oder durch Glas und Holz hindurch
      const rein = _d.clone();
      for (let v = z, p = z.prall; p; v = p, p = p.prall) {
        const raus = p.punkt.clone().sub(v.punkt).normalize();
        schuss.feuer(v.punkt, p.punkt, p.normale, p.kasten, p.robot ? (p.tot ? 2 : 1) : 0, true);
        if (!p.durch && v.normale && lauf.platz && platz.abprall) platz.abprall(v.punkt.x, v.punkt.y, v.punkt.z);
        if (p.durch) { schuss.funkenWurf(v.punkt, raus, 8, [0.8, 0.95, 1.0], 5); funkeKlang.querschlag(v.kasten ? stoffVon(v.kasten) : 'glas'); }
        else { schuss.winkelBlitz(v.punkt, rein, raus); schuss.funkenWurf(v.punkt, v.normale || raus, 5, [0.3, 1.0, 0.85], 5); funkeKlang.querschlag(v.robot ? 'stahl' : stoffVon(v.kasten)); }
        const w = flaschen.liste.length ? flaschen.strahl(v.punkt, raus) : null;
        if (w && w.t < p.weit + 0.3) { const q = flaschen.platzt(w.f); flaschenKnallt(q.x, q.y, q.z, brenner.knall()); }
        gewehrTrifft(p, p.nr > 0, raus); rein.copy(raus);
      }
      if (lauf.platz && platz.schussEnde) { let v = z, da = !!z.robot; while (v.prall) { v = v.prall; da = da || !!v.robot; } platz.schussEnde(da, v.nr || 0, v.punkt); }
      zelle(gefecht.schlacht.schadenSumme - vorS);
      spieler.rueckstoss += zielt ? 0.006 : 0.01; gefuehl.kick(0.4);
      spieler.gier += (Math.random() - 0.5) * 0.004;
      klang.schuss();
      if (istFunke && !brenner.weiss) funkeKlang.schuss(brenner.stufen / FUNKE.ueberhitzen.stufen, blaster.magazin + n - 1 - k);
    }
    if (!brooklyn && !imMenue && !lauf.tot && (lauf.kampagne || lauf.art === 'frei' || lauf.platz)) {   // not in Brooklyn: Justin does not want the burning car there (30 Dec)
      rettUhr -= dt;
      if (rettUhr <= 0) {
        rettUhr = 70 + Math.random() * 50;
        if (!(lauf.platz && platz === infinity && infinity.P.raum && infinity.P.raum.fern) && ereignisse.rettungen.filter((r) => !r.fertig).length === 0) { const q = gefecht.plaetze(1, [spieler.k.x, spieler.k.z], 14, 28)[0]; if (q) { ereignisse.starte({ was: 'rettung', ort: [q.x, q.z] }); anzeige.hinweis('Someone is trapped by a burning car – get them out!', 3); } }
      }
    }
    // Finisher (finisher.js): a badly damaged robot sparks; up close and in front, V takes it apart in slow motion
    if (!imMenue && !lauf.tot) {
      finUhr -= dt;
      if (finUhr <= 0) {
        finUhr = 0.25;
        for (const g of gefecht.schlacht.gegner) if (angeschlagen(g) && Math.hypot(g.k.x - spieler.k.x, g.k.z - spieler.k.z) < 35) { _o.set(g.k.x, g.k.y + (g.a.h || 1.6) * 0.7, g.k.z); schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 3, [1.0, 0.6, 0.2], 3); }
      }
      const fz = darf ? finisherZiel(gefecht.schlacht.gegner, spieler.k, spieler.gier) : null;
      if (fz && fz !== finAlt) anzeige.hinweis(handy ? 'Tap MELEE – finish it!' : 'V – finish it!', 1.0);
      finAlt = fz;
      if (fz && eingabe.einmal.has('nahkampf')) {
        eingabe.einmal.delete('nahkampf');
        const g = fz; _o.set(g.k.x, g.k.y + (g.a.h || 1.6) * 0.6, g.k.z);
        g.ruestung = 0; gefecht.schlacht.treffe(g, (g.leben + 1) * 4, false, true, 6);
        gefecht.bild.knall.zeige(_o.x, _o.y, _o.z, g.art === 'brecher' ? 1.8 : 1.1, 1.1); qualm.knall(_o, 0.8);
        schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, 60, [1.0, 0.6, 0.2], 16); schuss.schlag = 1; bild.schlag();
        klang.blech(0, true); klang.explosion(0.4, 1.4);
        zeitlupe = Math.max(zeitlupe, FINISHER.zeitlupe); haltBild = Math.max(haltBild, 0.08); spieler.beben = Math.min(2, spieler.beben + 0.9);
        stimme.sag(H, finisherSpruch(H, finZahl), 'leise'); anzeige.hinweis(finisherSpruch(H, finZahl++), 1.4);
        lauf.finisher = (lauf.finisher || 0) + 1; if (istFunke) tat('finisher');
      }
    }
    if (!imMenue) { kraefte.schritt(dt, darf, H); if (H === 'granit' || H === 'volta') heldenKraefte(dt, darf, H); if (istFunke) funkeKraefte(dt, darf && lauf.waffen === 'alle', darf && lauf.waffen !== 'keine'); if (heldenspiel.aktiv) heldenspiel.aktiv.schritt(dt, darf && lauf.waffen !== 'keine'); }
    // V: every hero has a melee blow (Funke's is the Halligan tool, in funkeKraefte)
    nahUhr = Math.max(0, nahUhr - dt);
    if (!imMenue && !istFunke && !(heldenspiel.aktiv && heldenspiel.aktiv.nahkampf === false) && eingabe.war('nahkampf')) {
      if (darf && nahUhr <= 0) {
        nahUhr = NAH.abklingen; schuss.schlag = 1; klang.schwung(false);
        const t = gefecht.nahkampf(spieler.gier, NAH.reichweite, NAH.schaden, NAH.stoss, false, 2.5);
        if (t.some((x) => x.g)) { klang.blech(1, t.some((x) => x.tot)); anzeige.treffer(false, t.some((x) => x.tot)); haltBild = 0.05; spieler.beben = Math.min(1.2, spieler.beben + 0.25); }
      } else if (!darf) eingabe.halte('nahkampf');
    }

    if (bruchspiel) bruchspiel.schritt(lauf.pause ? 0 : dt);
    if (!imMenue) {
      // Gefecht: Roboter, Geschosse, Aufsammler
      if (eingabe.war('spray') && eingabe.aktiv && !spieler.gesperrt && !held.tot && schw.hat('recruit')) { kamera.getWorldDirection(_hd); if (sprays.spruehe(spiel.heldId, kamera.position, _hd, spieler.gier)) klang.zischen(0); }
      schlacht.staerke = staerke(); schw.schritt(dt, lauf.art === 'frei' ? 0 : gefecht.lebend()); if (schw.satz.elite) { const m = schw.nenne(schlacht.gegner); if (m) anzeige.hinweis(`${m.name} elite: ${m.text}`, 3.2); } schlacht.heldGlut = spiel.heldId === 'funke' && brenner.weiss;
      gefecht.licht = LICHT[spiel.zeit] || 1;
      goliathAuftritt();
      for (const e of gefecht.schritt(dt)) {
        if (lauf.platz) platz.ereignis(e);
        if (heldenspiel.aktiv && heldenspiel.aktiv.ereignis) heldenspiel.aktiv.ereignis(e);
        if (e.typ === 'gesammelt' && koop.wirt()) netz.sende('sw', { x: e.ding.x, z: e.ding.z });   // co-op: the guest's copy goes too
        if (e.typ === 'bossErwacht') { if (!e.boss.vorgestellt) { const gesehen = 'boss_' + e.boss.name.toLowerCase(); anzeige.bossAuftritt(e.boss, merk.hol(gesehen) === '1'); merk.setz(gesehen, '1'); } klang.ducke('boss', 2); }   // vorgestellt: its cutscene (szene_goliath.js) has shown it; the scene before the title card: Zwischensequenzen
        else if (e.typ === 'bossPhase') { anzeige.hinweis((e.boss.sprueche && e.boss.sprueche.phase[e.boss.phase]) || e.boss.name + ' unleashes its full power', 2.8); }
        else if (e.typ === 'bossTaumelt') anzeige.hinweis((e.boss.sprueche && e.boss.sprueche.taumelt) || 'Stance broken – aim for the core!', 2.6);
        else if (e.typ === 'kuehlungZu') { anzeige.hinweis('COOLING CLOSED – it opens when Goliath overheats', 2); klang.geblockt(); }
        else if (e.typ === 'teilAb') { anzeige.hinweis({ schild: 'SHIELD DESTROYED', antrieb: 'DRIVE DAMAGED – it limps', kuehlung: 'COOLING DESTROYED' }[e.teil], 1.8); klang.marker(true); if (e.teil !== 'schild') gefecht.bild.explosion(e.g.k.x, e.g.k.y + (e.teil === 'antrieb' ? 1 : 3.8), e.g.k.z, 1.5); }
        else if (e.typ === 'seitenroute') { lauf.marke = [e.x, e.z]; anzeige.hinweis('A side route is open – finish it or slip past', 3.2); }
        else if (e.typ === 'bossUmgangen') { lauf.marke = null; if (!musik.finale()) { musik.schnitt(2); klang.sieg(); } anzeige.sieg('Slipped past ' + e.boss.name); }
        else if (e.typ === 'schildBruch') { anzeige.hinweis('STANCE BROKEN', 1); klang.marker(true); }
        else if (e.typ === 'heilungAus') anzeige.hinweis('Repair interrupted', 0.9);
        else if (e.typ === 'schildWeg') { anzeige.hinweis('SHIELD SHATTERED', 1); klang.marker(true); }
        else if (e.typ === 'zielAus') { anzeige.hinweis('Shot interrupted', 0.8); klang.marker(true); }
        else if (e.typ === 'lueftet') { if (Math.hypot(e.g.k.x - spieler.k.x, e.g.k.z - spieler.k.z) < 30) anzeige.hinweis('It vents – strike now', 1.2); }
        else if (e.typ === 'markiert') anzeige.hinweis(e.t ? 'MARKED – break the Commander’s line of sight' : 'Mark lost', e.t ? 2 : 0.9);
        else if (e.typ === 'rufAus') { anzeige.hinweis('Call for help cut off', 1); klang.marker(true); }
        else if (e.typ === 'feldAus') { anzeige.hinweis('FIELD DOWN – full power', 1.2); klang.marker(true); }
        else if (e.typ === 'gedaempft') { if (spiel.uhr - (lauf.dampfUhr || -9) > 6) { lauf.dampfUhr = spiel.uhr; anzeige.hinweis('Dampened by the Warden’s field', 1.2); } }
        else if (e.typ === 'abgefangen') { anzeige.hinweis('INTERCEPTED', 0.8); klang.marker(true); }
        else if (e.typ === 'rissBruch') { anzeige.hinweis('RIFT BROKEN', 0.9); klang.marker(true); }
        else if (e.typ === 'kernAus') { anzeige.hinweis('CORE BROKEN', 0.7); klang.marker(true); }
        else if (e.typ === 'schreiAus') { anzeige.hinweis('Scream cut off', 0.9); klang.marker(true); }
        else if (e.typ === 'schrei') { const d = Math.hypot(e.x - spieler.k.x, e.z - spieler.k.z); if (d < 40) bild.wirkung.schrei = { ort: new THREE.Vector3(e.x, e.g.k.y + 1.1, e.z), t: 0, stark: Math.min(1, 14 / Math.max(d, 1)) }; if (e.hoert) { klang.taub(3); spieler.beben = Math.min(1.6, spieler.beben + 0.7); } }
        else if (e.typ === 'ruestungAb') klang.blech(Math.hypot(e.g.k.x - spieler.k.x, e.g.k.z - spieler.k.z) / 10, true);
        else if (e.typ === 'bossTot') {
          if (e.boss.ausgang) lauf.marke = null;
          if (!gefecht.bosse.length) { if (!musik.finale()) { musik.schnitt(2); klang.sieg(); } anzeige.sieg(e.boss.name + (e.boss.titel ? ' · ' + e.boss.titel : '')); zeitlupe = 1.8; }
          if (lauf.wellen) lauf.punkte += 2000;
        }
        else if (e.typ === 'spricht') {
          if (e.g && e.g.regel) continue;
          if (e.g && e.g.a.aegis) {   // first time you meet a kind: one line on how to beat it
            const R = { trooper: 'TROOPER – leave its red aim line', bulwark: 'BULWARK – flank the shield or break its stance', hound: 'HOUND – it crouches before it leaps', engineer: 'ENGINEER – cut the repair beam or take it out first', drifter: 'DRIFTER – watch where the rift opens',
              marksman: 'MARKSMAN – break the laser: cover, or hit it while it aims', breacher: 'BREACHER – leave the marked lane, strike while its gun vents', commander: 'COMMANDER – take him down and the squad falls apart', warden: 'WARDEN – its field halves your blasts. Shoot the generator on its back',
              crawler: 'CRAWLERS – they leap from the walls', splinter: 'SPLINTER – break the glowing cores first', screamer: 'SCREAMER – hurt it while it loads, or take cover' }[e.g.art];
            if (R && !lauf.aegis && merk.hol('aegis_' + e.g.art) !== '1') { merk.setz('aegis_' + e.g.art, '1'); anzeige.hinweis(R, 3.2); }
            continue;
          }
          sprich('laeufer', 'Please step back.');
          // the first time a role turns up: one line on what it does and how to beat it
          const R = { schildtraeger: 'SHIELD BEARER – flank it, hit the head, or break its guard (V)', scharfschuetze: 'SNIPER – the red beam is its aim: break the line or rush it',
            reparateur: 'REPAIRER – it fixes the others. Take it out first', rufer: 'CALLER – it brings more robots. Silence it fast', anfuehrer: 'LEADER – take it down and the squad falls apart' };
          const ty = e.g && e.g.typ;
          if (ty && R[ty] && merk.hol('rolle_' + ty) !== '1') { merk.setz('rolle_' + ty, '1'); anzeige.hinweis(R[ty], 3.2); }
        }
        else if (e.typ === 'ruft') sprich(e.g.art, e.text, !!e.befehl);   // squad barks (taktik.js): the robots say what they plan
        else if (e.typ === 'partnerTreffer') netz.sende('aua', { schaden: e.schaden / (koop.online() ? infinity.P.s.schutz : 1), x: e.x, z: e.z, art: e.art });
        else if (e.typ === 'abriss') {
          if (e.d.art === 'platz') e.d.ref.netz.visible = false;
          // a Breaker tore open Funke's pressure tank: full blast, right in its hands
          if (e.d.art === 'flasche' && flaschen.liste.includes(e.d.ref)) {
            const q = flaschen.platzt(e.d.ref);
            // the tank goes off in its hands: the Breaker blows itself up (armour and all), the blast takes the rest
            if (e.g && e.g.leben > 0) { e.g.ruestung = 0; gefecht.schlacht.treffe(e.g, e.g.leben + 1, false, false, 3); }
            flaschenKnallt(q.x, q.y, q.z, flaschenKnall(0, true)); anzeige.hinweis('The Breaker grabbed your tank – and blew itself up!', 1.8);
          }
        }
        else if (e.typ === 'verwirrt') { anzeige.hinweis('LEADER DOWN – they are confused!', 1.8); klang.marker(true); }
        else if (e.typ === 'ruf' && e.g && e.g.regel) { /* a boss says its own things */ }
        else if (e.typ === 'ruf') anzeige.hinweis(e.art ? 'The Commander called for more' : 'A caller is bringing more – take it out!', 1.6);
        else if (e.typ === 'ab') anzeige.hinweis({ kopf: 'HEAD OFF – it shoots blind', arm_r: 'GUN ARM OFF', arm_l: 'ARM OFF', bein: 'LEG OFF – it crawls' }[e.teil] || '', 0.9);
        else if (e.typ === 'gemeldet') { sprich('spaeher', 'Position measured. Crews, to this point.'); klang.marker(false); }
        else if (e.typ === 'anlegen') { const w = Math.hypot(e.g.k.x - spieler.k.x, e.g.k.z - spieler.k.z); if (w < 45) gegnerAudio.warnung(e.g.typ === 'scharfschuetze' ? 'marksman' : e.g.art, w); }
        else if (e.typ === 'treffer') { gnade.getroffen(); bild.wirkung.kampf = 1.6; musik.getroffen(e.schaden); if (klang.ctx) klang.letzterSchuss = klang.ctx.currentTime; if (e.schaden >= 9) klang.schwerTreffer(e.schaden / 22); if (e.art === 'schlag' || e.art === 'stampf') haltBild = 0.08; anzeige.schaden(winkelZu(spieler, e.x, e.z), e.schaden / 25); bild.wirkung.treffer = Math.min(1.2, bild.wirkung.treffer + (0.04 + e.schaden / 45) * (spieler.wackeln ? 1 : 0.3)); spieler.beben = Math.min(1.6, spieler.beben + Math.min(0.5, 0.06 + e.schaden / 40)); }
        else if (e.typ === 'geblockt') { glut.geblockt(e.schaden); kraefte.superK.ladung = Math.min(100, kraefte.superK.ladung + e.schaden * 0.9); heldenbild.schildTreffer(); spieler.beben = Math.min(1.2, spieler.beben + 0.25); anzeige.schaden(winkelZu(spieler, e.x, e.z), 0.15); }
        else if (e.typ === 'beben') spieler.beben = Math.min(2.2, spieler.beben + e.stark);
        else if (e.typ === 'tot') {
          musik.tat(e.g.a.knall >= 1.8 || e.g.art === 'brecher' || e.g.art === 'koloss' ? 'elite' : e.kopf ? 'kopf' : 'abschuss');
          gefuehl.abschuss(e.g);   // multi-kill: sound and lettering
          // every kill bangs: a blast at the robot, a fan of sparks, the view shakes with distance, a short freeze
          if (!e.g.leise) { const g = e.g, w = Math.hypot(g.k.x - spieler.k.x, g.k.z - spieler.k.z), gross = g.a.knall ? Math.min(3, g.a.knall) : g.art === 'brecher' ? 1.8 : g.art === 'koloss' ? 3 : g.art === 'krabbler' ? 0.3 : 1;
            _o.set(g.k.x, g.k.y + (g.a.h || 1.5) * 0.6, g.k.z);
            schuss.funkenWurf(_o, { x: 0, y: 1, z: 0 }, Math.round((g.a.hollow ? 12 : 30) * gross), g.a.hollow ? [0.8, 0.35, 1.0] : [1.0, 0.55, 0.15], 12 + 4 * gross);   // a Hollow falls to splinters (kampfbild.zerfall), no fire
            if (gross >= 1 && !g.a.hollow && !g.gefaltet) { gefecht.bild.knall.zeige(_o.x, _o.y, _o.z, 0.75 * gross, 0.8 + 0.15 * gross); qualm.knall(_o, 0.5 * gross); }   // fireball, light flash, smoke
            klang.explosion(w / 18, 0.8 * gross); gegnerAudio.zerstoert(e.g.art, w); if ((e.g.max || 0) >= 500) gefuehl.ton('elite');
            if (w < 40) { spieler.beben = Math.min(2, spieler.beben + 0.35 * gross * (1 - w / 40)); haltBild = Math.max(haltBild, gross >= 1 ? 0.045 : 0.02); if (gross >= 1.8) bild.schlag(); } }
          // Funke: every robot that falls charges the flamethrower (slowly – it should stay something special)

          if (Math.hypot(e.g.k.x - spieler.k.x, e.g.k.z - spieler.k.z) < GEFUEHL.nah && !held.tot) {   // Bibel: vorwärts statt Deckung – der Kern gibt etwas zurück
            held.heile(GEFUEHL.nahLeben);
            if (spiel.heldId === 'volta') volta.energie = Math.min(volta.energie + GEFUEHL.nahEnergie, 100);
            else if (spiel.heldId === 'granit') held.ausdauer = Math.min(held.ausdauerMax, held.ausdauer + GEFUEHL.nahEnergie);
          }
          if (lauf.abschuesse) lauf.abschuesse.push(lauf.missionUhr || 0);
          lauf.roboter++; if (offen && offen.an) offen.abschuss(e.g); if (lauf.wellen) { const pk = punkteFuer(e.g.art, lauf.wellen.welle, e.kopf); lauf.punkte += pk; anzeige.hinweis(`+${pk}${e.kopf ? '  Headshot' : ''}`, 0.9); } }
        else if (e.typ === 'schiffAbgeschossen') { if (lauf.wellen) lauf.punkte += 400; anzeige.hinweis('Landing ship down  +400', 1.6); }
        else if (e.typ === 'haelt') anzeige.hinweis(`The steel holds – use the axe${handy ? '' : ' (V)'}`, 1.8);
        else if (e.typ === 'gesammelt' && e.ding.art === 'herz') anzeige.hinweis('+35 health', 1.2);
        else if (e.typ === 'gesammelt' && e.ding.art === 'kaffee') { anzeige.hinweis('Coffee. Hot, black, too sweet – Ruiz made it', 2.5); }
        else if (e.typ === 'gesammelt' && e.ding.art === 'axt') { lauf.waffen = 'axt'; waffe = 'axt'; axt.ziehe(); klang.blech(0, false); klang.schwung(true); anzeige.hinweis('The fire axe – left click strike, right click sweep, flick the mouse to change your guard', 4); }
        else if (e.typ === 'gesammelt' && e.ding.art === 'akte') { anzeige.hinweis(e.ding.satz || 'A document', 5); klang.marker(true); }
        else if (e.typ === 'gesammelt' && (e.ding.art === 'bewohner' || e.ding.art === 'kater')) {
          const n = e.ding.name || 'Resident';
          anzeige.hinweis(e.ding.satz ? `${n[0].toUpperCase() + n.slice(1)}: “${e.ding.satz}”` : `${n[0].toUpperCase() + n.slice(1)}: out of the flat, down the stairs, out the door.`, 3.2); klang.marker(true);
        }
        else kraefte.ereignis(e);
      }
      if (held.tot && !lauf.tot) { lauf.gefallen = true; lauf.tode++; gnade.tod(spieler.k.x, spieler.k.z); kraefte.neu(false); heldenspiel.aufraeumen('tod'); lauf.tot = 0.0001; if (lauf.platz && platz.gefallen) platz.gefallen(); spieler.gesperrt = true; eingabe.feuer = false; anzeige.gefallen(true, lauf.art === 'kampagne' ? 'Back to the last safe point' : ''); klang.gefallen(); musik.schnitt(); stimme.still(); }
      if (lauf.tot) { lauf.tot += dt; spieler.auge = Math.max(0.5, spieler.augeGrund - lauf.tot * 2); if (lauf.tot > (lauf.platz && infinity.P && infinity.P.panels ? 0.9 : 2.6)) nachTod(); }

      const k = spieler.k;
      // Wellen-Modus
      if (lauf.wellen && !lauf.tot) {
        const Wl = lauf.wellen, a = Wl.schritt(dt, gefecht.lebend(), gefecht.schwarmLebend());
        if (a.neu) {
          anzeige.banner('Wave ' + a.neu, wellenPlan(a.neu).koloss ? 'A Colossus approaches!' : 'The Steel Legion is coming', 2.6, wellenPlan(a.neu).koloss ? 'rot' : '');
          klang.fanfare();
        }
        if (a.setze.length) {
          // Landeschiffe: ein Rudel Krabbler je Schiff, große Roboter zu fünft; der Koloss kommt selbst herab
          const schw = a.setze.filter((x) => x === 'krabbler'), gross = a.setze.filter((x) => x !== 'krabbler' && x !== 'koloss');
          const fracht = schw.length ? [schw] : [];
          for (let i = 0; i < gross.length; i += 5) fracht.push(gross.slice(i, i + 5));
          const p = gefecht.plaetze(fracht.length, [k.x, k.z], 26, 62);
          fracht.forEach((f, i) => { const q = p[i] || p[0]; if (q) gefecht.landen(q.x, q.z, f); });
          for (const art of a.setze) if (art === 'koloss') { const q = gefecht.plaetze(1, [k.x, k.z], 16, 26)[0]; if (q) gefecht.setze(art, q.x, q.z); }
        }
        if (a.geschafft) {
          zeitlupe = Math.max(zeitlupe, 0.9);   // Bibel: der letzte Abschuss einer Welle läuft kurz langsamer
          lauf.wellen.pause *= gnade.wellenende();   // Bibel: wer ohne Treffer bleibt, bekommt die nächste Welle früher
          lauf.wellen.milde = gnade.milde(spieler.k.x, spieler.k.z);   // the difficulty's count works on the ships (gefecht.fracht)
          const bonus = 200 * a.geschafft;
          lauf.punkte += bonus;
          anzeige.banner(`Wave ${a.geschafft} cleared`, `+${bonus} points`, 2.4, 'blau'); klang.geschafft();
          const p = gefecht.plaetze(1, [k.x, k.z], 6, 16)[0];
          if (p && held.leben < held.max) gefecht.sammler('herz', p.x, p.z, 40);
        }
        const uebrig = Wl.offen.length + gefecht.lebend();
        anzeige.welle('Wave ' + Math.max(1, Wl.welle), Wl.zustand === 'kampf' ? (uebrig === 1 ? '1 robot left' : `${uebrig} robots left`) : Wl.welle ? `Next wave in ${Math.max(1, Math.ceil(Wl.pause))} s` : 'Get ready');
        anzeige.punkte(lauf.punkte);
      }
      // Kampagne
      // Plaza waves (platzlauf.js): themes, beacon, combo, upgrades between waves
      if (lauf.platz && (!lauf.tot || platz.kp)) platz.schritt(dt);   // online the world goes on while one of the two is down
      if (lauf.platz && platz === infinity) { infBild.schritt(dt, infinity.P.wunder, schlacht.gegner, spieler.k, infinity.P, kamera); rissKulisse.leben(dt); }
      if (lauf.aegis && !lauf.tot) aegisLauf.schritt(dt);
      if (training.an && !lauf.tot) training.schritt(dt);
      // the music listens to the situation: robots near, shots, boss, ultimate (layer changes wait for the bar)
      musikUhr -= dt;
      if (eingabe.feuer && !lauf.tot && klang.ctx) klang.letzterSchuss = klang.ctx.currentTime;   // every hero's fire counts, not only the gun sound
      if (musikUhr <= 0) {
        musikUhr = 0.25; let nah = Infinity, viele = 0;
        for (const g of gefecht.schlacht.gegner) if (g.leben > 0 && g.zustand !== 'tot') { const w = Math.hypot(g.k.x - spieler.k.x, g.k.z - spieler.k.z); nah = Math.min(nah, w); if (w < 45) viele++; }
        musik.lage({ viele, bereit: spiel.heldId === 'funke' && brenner.bereit, boss: gefecht.bosse.length > 0 || !!lauf.scheinboss, ulti: grossAn(), leben: lauf.art === 'frei' ? 1 : held.leben / held.max, kampf: klang.ctx && klang.letzterSchuss ? klang.ctx.currentTime - klang.letzterSchuss : Infinity, nah });
      }
      if (grossAn() !== warUlti) {
        warUlti = !warUlti;
        if (warUlti) {
          musik.ulti(spiel.heldId);   // his motif with the full orchestra, from the next bar
          // bible: Funke's big moment (white heat) – "Backfire." spoken quietly, the pilot flame hisses, then his horn
          if (spiel.heldId === 'funke') { stimme.sag('funke', 'Backfire.', 'leise'); anzeige.hinweis('WHITE HEAT', 1.4); funkeKlang.weissglutAn(); klang.ducke('ulti', 2.5); }
        }
      }
      if (lauf.art === 'mit') { ereignisse.schritt(dt); feuerbild.schritt(dt, [], flaschen.liste); qualm.schritt(dt); }   // co-op guest: the host's story events and Funke's tank, as pictures
      if (lauf.kampagne && !lauf.tot) {
        lauf.missionUhr = (lauf.missionUhr || 0) + dt;
        ereignisse.schritt(dt);
        for (const e of lauf.kampagne.schritt(dt)) {
          if (koop.wirt() && ['start', 'geschafft', 'gesichert', 'leuteWeg', 'ende'].includes(e.typ)) netz.sende('ke', { typ: e.typ, titel: e.mission && e.mission.titel, kapitel: e.mission && e.mission.kapitel, rest: e.rest });
          if (e.typ === 'start') { lauf.gefallen = false; lauf.verloren = false; lauf.missionUhr = 0; lauf.abschuesse = []; lauf.finisher = 0; lauf.gerettet = 0; }
          if (e.typ === 'geschafft' && !lauf.lockdown && !koop.gast()) {
            // stars (sterne.js): time, combo, saved – the best result per mission is kept; all three the first time: a skill point
            const st = sterneVon(e.mission, { dauer: lauf.missionUhr || 0, finisher: lauf.finisher, abschuesse: lauf.abschuesse, verloren: lauf.verloren, gefallen: lauf.gefallen, gerettet: lauf.gerettet });
            const alle = JSON.parse(rekordMerk.hol('sterne') || '{}'), vorher = alle[e.mission.id] || 0;
            if (st.n > vorher) { alle[e.mission.id] = st.n; rekordMerk.setz('sterne', JSON.stringify(alle)); }
            setTimeout(() => anzeige.hinweis(`${sternText(st.n)}  ${st.zeit ? 'Time ✓' : 'Time ✗'} · ${st.kombo ? 'Combo ✓' : 'Combo ✗'} · ${st.gerettet ? 'Saved ✓' : 'Saved ✗'}`, 4), 1500);
            if (st.n === 3 && vorher < 3) { skill = { ...skill, punkte: skill.punkte + 1 }; merk.setz('fertigkeiten', JSON.stringify(skill)); setTimeout(skillAuto, 5800); }
          }
          if (e.typ === 'leuteWeg') lauf.verloren = true;
          if (e.typ === 'geschafft' && !lauf.lockdown && !koop.gast()) { const neben = !lauf.gefallen && !lauf.verloren; skillPunkt(missionGeschafft(skill, e.mission.id, neben), neben ? 'side goal: nobody lost, never fell' : 'mission complete'); }
          if (e.typ === 'start') { verkehr.raeumen = true; anzeige.mission(e.mission.nummer ?? e.mission.kapitel, e.mission.titel); if (!lauf.lockdown) anzeige.banner(e.mission.titel, `Chapter ${e.mission.kapitel} · ${KAPITEL[e.mission.kapitel - 1] || ''}`, 3.4); klang.fanfare(); musik.beginne({ summen: e.mission.licht === 'fest' }); }
          else if (e.typ === 'geschafft') {
            anzeige.banner('Mission complete', e.mission.titel, 3.4, 'blau'); if (!musik.finale(false)) { musik.schnitt(3); klang.geschafft(); }
            held.heile(100); gefecht.raeume(); verkehr.fuellen(); ereignisse.leeren(true);
            if (!url.get('wetter') && wetter.rest > 1e6) wetter.rest = 30 + Math.random() * 60;
          }
          else if (e.typ === 'speichern' && lauf.lockdown) merk.setz(lauf.lockdown.id, '');
          else if (e.typ === 'speichern') { if (e.stand.mission > kampagneStand()) merk.setz(KAMPAGNE_SPEICHER, String(e.stand.mission)); }
          else if (e.typ === 'gesichert') { anzeige.hinweis(lauf.lockdown ? 'Checkpoint' : 'Secured', 1.6); if (lauf.lockdown) { sichereStand(); held.heile(60); } }
          else if (e.typ === 'leuteWeg') anzeige.hinweis(e.rest > 0 ? `They took a civilian – ${e.rest} left. Stop the pairs at the monument!` : 'The civilians are gone', 2.4);
          else if (e.typ === 'leuteFort') anzeige.hinweis('A Walker pair is leading someone away – stop them!', 2.4);
          else if (e.typ === 'ende' && offen && offen.an) { offen.missionFertig(); break; }
          else if (e.typ === 'ende' && lauf.lockdown) {
            const t = Math.round(lauf.missionUhr || 0), neu = schw.geschafft(lauf.lockdown.id);
            siegText(lauf.lockdown.sieg.titel, `Time ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} · ${lauf.roboter} enemies down · you fell ${lauf.tode} ${lauf.tode === 1 ? 'time' : 'times'}. ${lauf.lockdown.sieg.text}${neu.length ? ` New reward: ${neu.map((x) => x.name).join(', ')}.` : ''}`, lauf.lockdown.id + '-neu', 'Play again');
            lauf.siegUhr = 5;
          }
          else if (e.typ === 'ende') { schw.geschafft('campaign'); siegText('The city is free', 'You finished the campaign. Every mission can be replayed from the campaign list.', 'kampagne', 'Missions'); anzeige.banner('The city is free', 'Campaign complete', 6, 'blau'); lauf.siegUhr = 7; }
        }
        if (lauf.siegUhr > 0) { lauf.siegUhr -= dt; if (lauf.siegUhr <= 0) haltMit('sieg'); }
      }
      if (offen && offen.an) { if (lauf.art === 'offen') ereignisse.schritt(dt); offen.schritt(dt); }
      eingabe.einmal.delete('weiter');
      // Anzeige
      let nah = null, nd = 1e9;
      for (const g of schlacht.gegner) {
        const d = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (d < nd) { nd = d; nah = g; }
      }
      anzeige.boss(gefecht.bosse.find((b) => b.zustand !== 'wartet') || (lauf.platz && platz.bossBild && platz.bossBild()) || null);
      // the goal with its distance stands in the world, not in the corner
      if (lauf.marke) anzeige.zielmarke({ x: lauf.marke[0], y: k.y + 1.7, z: lauf.marke[1] }, Math.hypot(lauf.marke[0] - k.x, lauf.marke[1] - k.z), false, kamera, _bv);
      else if (nah && schlacht.gegner.length <= 3 && (lauf.wellen ? !lauf.wellen.offen.length : lauf.platz && lauf.platz.laeuft && !lauf.platz.drops.length)) anzeige.zielmarke({ x: nah.k.x, y: nah.k.y + nah.a.h + 0.9, z: nah.k.z }, nd, true, kamera, _bv);
      else anzeige.zielmarke(null);
      if (lauf.kampagne) anzeige.fortschritt(lauf.kampagne.anteil);
      anzeige.lage(nd, spiel.lage); if (eingabe.feuer) anzeige.ruhe.regung();
      // lantern guidance: only on the way, not while robots are close
      leit.schritt(dt, k, lauf.art === 'kampagne' && !!lauf.marke && nd > 30 && spiel.zeit !== 'dunkel' && spiel.zeit !== 'stromlos');   // no lantern guidance while the power is out
      // missions on the small map: the same beam and golden cracks as in the open world (N shows the cracks again)
      if (lauf.art !== 'offen') {
        weg.t += dt; const frei = document.documentElement.dataset.sicht !== 'voll', z = frei && lauf.art === 'kampagne' && !film && !regie.an ? lauf.marke : null, neu = '' + z !== weg.ziel, los = Math.hypot(spieler.vx, spieler.vz) > 1;
        weg.still = los ? 0 : weg.still + dt; if (neu || eingabe.war('wo') || (los && weg.stand > 3)) weg.zeig = true; weg.stand = weg.still; weg.ziel = '' + z;
        Offenbild.prototype.fuehrung.call(weg, k, z, weg.zeig, (a, b) => raum.sicht(a[0], k.y + 0.5, a[2], b[0], k.y + 0.5, b[2])); weg.zeig = false;
      } else weg.g.visible = false;
      anzeige.leben(held);
      anzeige.gegnerBalken(schlacht.gegner, kamera, _bv);
      if (istFunke && bildNr % 4 === 0) {
        schuss.hitze(brenner.hitze / 100, brenner.weiss);
        // overheating you can see: sparks and embers spit from the vents, more the hotter it is; a call-out when RMB is ready
        const hh = brenner.hitze / 100, bereit = brenner.ueberhitzt && !brenner.weiss;
        // the rifle's LCD: the damage bonus of the heat, SEC when the vent is ready, MAX at white heat
        // the rifle's LCD counts the rounds (Justin, 30 Dec); the heat stays a glow without a number (10 Dec)
        schuss.lcdSichtbar(true); schuss.lcdZeige(brenner.weiss ? '∞' : blaster.laedt ? '--' : String(blaster.magazin).padStart(2, '0'), blaster.magazin <= 8 && !brenner.weiss ? '#ff5a3c' : '#5ff0dc');
        schuss.weiss = brenner.weiss; schuss.schwach = bild.wirkung.not;
        // vent ready (Justin, 10 Dec): the rifle sprays sparks from its openings all the time – that is the signal, not a ring
        if (bereit && bildNr % 3 === 0) for (const [ox, oy, oz] of SCHLITZE) {
          _o.set(ox, oy, oz).applyQuaternion(kamera.quaternion).add(kamera.position);
          _u.set((Math.random() - 0.5) * 0.8, 1, (Math.random() - 0.5) * 0.8).applyQuaternion(kamera.quaternion).normalize();
          schuss.funkenWurf(_o, _u, 1, [1.0, 0.7 + 0.25 * hh, 0.3], 3.2);
        }
        if (hh > 0.35 && Math.random() < (hh - 0.3) * 1.6) for (const [ox, oy, oz] of SCHLITZE) {
          _o.set(ox, oy, oz).applyQuaternion(kamera.quaternion).add(kamera.position);
          _u.set((Math.random() - 0.5) * 0.4, 1, (Math.random() - 0.5) * 0.4).applyQuaternion(kamera.quaternion).normalize();
          schuss.funkenWurf(_o, _u, hh > 0.9 ? 3 : 1, hh > 0.9 ? [1.0, 0.85, 0.5] : FEUER, 2.5);
        }
        const sehrHeiss = brenner.stufen >= FUNKE.hieb.welleAb;
        if (sehrHeiss && !warHeiss && !brenner.weiss) { anzeige.hinweis(handy ? 'HOT – AXE or RELOAD' : 'HOT – V axe, R vent', 1.0); gefuehl.ton('heiss'); }
        warHeiss = sehrHeiss;
      }
      // Geräusch je Robotertyp: der nächste jeder Art meldet sich im Takt (Läufer im Gleichschritt alle 0,5 s)
      if ((roboTon -= dt) <= 0) {
        roboTon = 0.5; roboSchlag++;
        const naechst = {};
        for (const g of schlacht.gegner) { if (g.zustand === 'tot' || g.zustand === 'landet') continue; const d = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (!naechst[g.art] || d < naechst[g.art]) naechst[g.art] = d; }
        for (const [art, d] of Object.entries(naechst)) if (art === 'laeufer' || art === 'krabbler' || roboSchlag % 2 === 0) gegnerAudio.praesenz(art, d);
      }
      anzeige.schritt(dt);
    }

    gefuehl.schritt(dt, schuss.uF.uHoehe.value);
    const hA = heldenspiel.aktiv && !imMenue ? heldenspiel.aktiv.anzeige() : null;
    schuss.schritt(dt, kamera, spieler, himmel, istFunke ? blaster.fortschritt : hA ? hA.laedt || 0 : kraefte.laedt(H), blick, raum);
    if (hA && heldenspiel.aktiv.bild) heldenspiel.aktiv.bild(dt);
    heldenbild.schritt(dt, kamera, spieler, { block: faeuste.block, ansturm: faeuste.ansturm > 0, sturz: H === 'granit' ? faeuste.sturz : false, feuert: volta.feuert, schwebt: spieler.schwebt, energie: volta.energie / 100, sprung: volta.imSprung });
    bild2.schritt(dt, kamera, spieler, kraefte.Z);
    const waffeAn = !spieler.flug && !imMenue && !(offen && offen.an && offen.ohneHaende);
    bild.vorn.sichtbar = waffeAn; schuss.halter.visible = waffeAn;
    const spalt = istFunke ? (zielt ? 3 : 7 + Math.min(10, spieler.tempo * 0.9)) + blaster.streuung * (zielt ? 160 : 520) : H === 'volta' ? 11 + (volta.feuert ? 4 : 0) : H === 'granit' ? 6 : hA ? hA.spalt : kraefte.spalt(H);
    kreuz.style.setProperty('--spalt', spalt.toFixed(1) + 'px');
    // the weapon corner: rounds and heat, or the axe with its combo and the heat stored in the blade
    if (!imMenue) {
      if (istFunke) {
        const h = brenner.hitze / 100;
        anzeige.waffe(ohneWaffe ? null : mitAxt || hiebLauf && !brenner.weiss ? { axt: true, kombo: mitAxt ? (axt.schlag ? axt.kette + 1 : 0) : hiebFolge.n % 3 + 1, hitze: mitAxt ? axtGlut : Math.max(axtGlut, hiebLauf.glut / FUNKE.ueberhitzen.stufen), stufe: hitzeStufe(mitAxt ? axtGlut : Math.max(axtGlut, hiebLauf.glut / FUNKE.ueberhitzen.stufen)) }
          : { zahl: brenner.weiss ? '∞' : blaster.magazin, max: brenner.weiss ? 0 : blaster.groesse, knapp: blaster.magazin <= 6 && !brenner.weiss, laedt: blaster.laedt ? blaster.fortschritt : 0, hitze: brenner.weiss ? 1 : h, stufe: hitzeStufe(h, brenner.weiss, brenner.ueberhitzt && brenner.stufen >= FUNKE.ueberhitzen.stufen * 0.9) });
        anzeige.neben([{ heiss: brenner.stufen >= FUNKE.hieb.welleAb && !brenner.weiss }, { an: mitAxt }]);
      } else if (H === 'volta') anzeige.waffe({ zahl: Math.round(volta.energie), knapp: volta.leer, hitze: volta.energie / 100, stufe: 'kalt' });
      else if (H === 'granit') anzeige.waffe(null);
      else { const m = hA ? hA.munition : kraefte.munition(H); anzeige.waffe(m ? { zahl: m.zahl, max: m.max, knapp: m.knapp, hitze: m.hitze ?? null, stufe: m.stufe || 'kalt', laedt: m.laedt ?? m.balken, einheit: m.einheit, marke: m.marke, bild: m.bild } : null); }
    }
    // Schadenszahlen: jeder Treffer dieser Runde; die Zahl folgt dem Roboter, solange er lebt
    if (!imMenue) {
      // Funke's heat shows in his numbers: warm, hot, glowing (plain hits only; head and core keep their colours)
      const heiss = istFunke ? (brenner.stufe >= 7 ? 'glut' : brenner.stufe >= 4 ? 'heiss' : brenner.stufe >= 2 ? 'warm' : null) : null;
      if (schlacht.zahlen.length) bild.wirkung.kampf = Math.min(1.6, bild.wirkung.kampf + 0.5);
      if (lauf.platz && platz.hiebe && schlacht.zahlen.length) platz.hiebe(schlacht.zahlen);
      for (const t of schlacht.zahlen) { const g = t.g; zahlen.treffer(g, t.w, heiss && t.art === 'normal' ? heiss : t.art, t.tot, g.k.x, g.k.y + g.a.h + 0.35, g.k.z); }
      schlacht.zahlen.length = 0;
      for (const z of zahlen.liste()) if (!z.tot && z.g.leben > 0) { z.x = z.g.k.x; z.y = z.g.k.y + z.g.a.h + 0.35; z.z = z.g.k.z; }
      zahlen.schritt(dt);
    } else if (zahlen.liste().length) zahlen.leeren();
    zahlenbild.zeige(zahlen.liste(), kamera);
    if (!imMenue) {
      const sk = kraefte.superK;
      anzeige.chips(hA ? hA.chips : kraefte.chips(H));
      if (hA) anzeige.superkraft(hA.ulti.voll * 100, hA.ulti.bereit, hA.ulti.aktiv, handy ? '!' : 'Q', hA.ulti.teile);
      else if (istFunke) {
        const st = brenner.zellenStand;
        anzeige.superkraft(st / FUNKE.zellen.anzahl * 100, brenner.bereit, brenner.weiss ? st / FUNKE.zellen.anzahl : 0, 'Q');
        if (anzeige.zellen) anzeige.zellen(st, brenner.weiss ? 'aktiv' : brenner.bereit ? 'bereit' : 'laden');
        $('hud').classList.toggle('zielt', zielt); $('t-schild').classList.toggle('aktiv', zielt);
        schuss.zielt = zielt; schuss.zellen(st, brenner.weiss ? 'aktiv' : brenner.bereit ? 'bereit' : 'laden', dt); zeigeAbprall();
      } else anzeige.superkraft(sk.ladung, sk.bereit, sk.aktiv > 0 ? sk.aktiv / sk.dauer : 0, handy ? '!' : 'Q');
    }
    himmel.schritt(dt, kamera, W.fest ? W.fest.mitte : spieler.ort);
    if (W.fest) {   // Brooklyn: the city's shadow is drawn once, what moves gets a soft spot
      W.rissDa(himmel.riss > 0.6); W.stufe((himmel.stufe ?? 0.5) * 2); W.fest.schritt(himmel, bild.r, scene, kamera, spiel.stufe); W.ferne.schritt(kamera.position, spiel.stufe); W.boden.anfang();
      for (const g of gefecht.schlacht.gegner) if (g.k && g.zustand !== 'landet') { const h = W.graubox.boden ? W.graubox.boden(g.k.x, g.k.z) : 0; W.boden.setze(g.k.x, g.k.boden ? g.k.y : h, g.k.z, (g.a.r || 0.45) * 1.5, g.k.boden ? 0 : Math.max(0, g.k.y - h)); }
      if (bruchspiel) bruchspiel.flecken(W.boden);
      W.boden.ende();
    }
    if (imMenue || lauf.pause) { funkeKlang.leise(); kulisse.aus(); fracture.aus(); }
    else {
      if (spiel.heldId === 'funke') funkeKlang.schritt({ dt, brenner, axt: waffe === 'axt', glut: axtGlut, spieler, flaschen: flaschen.liste });
      if (brooklyn) kulisse.schritt(dt, spieler.k, klang.ctx && klang.ctx.currentTime - (klang.letzterSchuss || -9) < 4, { x: kamera.matrixWorld.elements[0], z: kamera.matrixWorld.elements[2] });
      fracture.schritt(dt, { stark: riss.netz.visible ? riss.stark : 0, puls: rissPuls.value, ort: spieler.k, orte: brooklyn ? ANOMALIEN : [] });
    }
    // street life: only what is near is drawn; pigeons walk, peck and fly off from the player and from shots
    const dtFern = leistung.hinter(dt);   // decoration runs less often under load (0: not in this picture)
    if (W.leben && dtFern) W.leben.schritt(dtFern, kamera.position);
    if (W.haeuser) W.haeuser.schritt(kamera.position);
    if (W.bahn) W.bahn.schritt(dt, kamera.position);
    if (W.schritt) W.schritt(dt, spiel.uhr);
    if (unterwegs) unterwegs.bild(dt);
    if (W.hafen) W.hafen.schritt(kamera.position);
    if (W.tauben) { if (eingabe.feuer && !lauf.tot) W.tauben.schreck(spieler.k.x, spieler.k.z); if (dtFern) W.tauben.schritt(dtFern, spieler.k, kamera.position); }
    luft.schritt(dt, kamera, ZEITEN[spiel.zeit], wetter.regen, wetter.nass, himmel.dir, G.uNass.value);
    bild.wirkung.not = imMenue || lauf.art === 'frei' ? 0 : Math.max(0, Math.min(1, (40 - held.leben / held.mass) / 32));
    if (bild.wirkung.not > 0.05 && !lauf.tot && !lauf.pause) { klang.herz(bild.wirkung.not); if (bild.wirkung.not > 0.5) klang.ducke('knapp', 0.3); }   // low health: the heart pounds
    {
      // Sonne auf dem Bildschirm für die Lichtstrahlen; schwächer bei Regen und wenn sie nicht im Bild ist
      const so = bild.wirkung.sonne, zt = ZEITEN[spiel.zeit];
      _sonne.copy(himmel.dir).multiplyScalar(2000).add(kamera.position).project(kamera);
      kamera.getWorldDirection(_blick);
      const vorn = _blick.dot(himmel.dir);
      const rand = Math.max(Math.abs(_sonne.x), Math.abs(_sonne.y));
      so.x = _sonne.x * 0.5 + 0.5; so.y = _sonne.y * 0.5 + 0.5;
      so.stark = (himmel.strahlen ?? zt.strahlen ?? 0) * (1 - 0.9 * Math.max(wetter.regen, himmel.trueb * 0.8, himmel.nebel)) * Math.max(0, Math.min(1, (vorn - 0.05) * 3)) * Math.max(0, Math.min(1, (1.6 - rand) * 1.5));
      so.farbe = so.farbe || new THREE.Color(); so.farbe.set(zt.sonne);
      // comic effects (bild.js): colour split around the rift, speed lines when dashing or charging
      const ri = bild.wirkung.riss; _sonne.copy(riss.dir).multiplyScalar(2000).add(kamera.position).project(kamera);
      ri.x = _sonne.x * 0.5 + 0.5; ri.y = _sonne.y * 0.5 + 0.5; ri.stark = riss.netz.visible && _blick.dot(riss.dir) > 0.1 ? 0.45 + 1.0 * Math.sin(rissPuls.value * Math.PI) : 0;
      bild.wirkung.tag = Math.min(1, (zt.sonneStark || 0) / 5);   // by day lamps hardly bloom
      bild.blitze = !!spieler.wackeln;
      bild.wirkung.tempo = imMenue || lauf.pause ? 0 : Math.max(spieler.dash > 0 ? 1 : 0, spieler.slide ? 0.7 : 0, Math.min(1, Math.max(0, (spieler.tempo - 10) / 6)));
    }
    // co-op host: the partner is a target for the robots; snapshots go out ~15 times a second
    const wirtLaeuft = koop.wirt() && !imMenue;
    const pq = partnerSpur.proben[partnerSpur.proben.length - 1];
    if (wirtLaeuft && pq && performance.now() / 1000 - koop.zuletzt < 1.5) {
      const P = koop.partnerK || (koop.partnerK = { r: 0.36, h: 1.8, vx: 0, vz: 0, boden: true, partner: true });
      const v = pq.p, dtp = 0.05;
      if (P.x !== undefined) { P.vx = (v.x - P.x) / dtp * 0.5 + P.vx * 0.5; P.vz = (v.z - P.z) / dtp * 0.5 + P.vz * 0.5; }
      P.x = v.x; P.y = v.y; P.z = v.z; P.tot = !!v.tot || !!v.pause; P.mass = v.mass || 1; P.selbst = koop.online(); P.nur = koop.online() ? 'aether' : '';
      schlacht.partner = P;
    } else schlacht.partner = null;
    if (wirtLaeuft) {
      if (!schlacht.neuGeschosse) { schlacht.neuGeschosse = []; gefecht.toteNr = []; }
      if (schlacht.neuGeschosse.length) { netz.sende('gs', { l: schuesse(schlacht.neuGeschosse, koop.online() ? 1 / infinity.P.s.schutz : 1) }); schlacht.neuGeschosse.length = 0; }
      koop.bildUhr = (koop.bildUhr || 0) + dt;
      if (koop.bildUhr >= 1 / 15) {
        koop.bildUhr = 0; netz.sende('w', bildDerSchlacht(schlacht, gefecht.landungen.schiffe, gefecht.toteNr, koop.online())); gefecht.toteNr.length = 0;
        if (flaschen.liste.length || koop.hatteFlasche) netz.sende('fl', { l: flaschen.liste.map((f) => [f.nr, +f.p.x.toFixed(2), +f.p.y.toFixed(2), +f.p.z.toFixed(2), f.zustand === 'rakete' ? 1 : 0]) });
        koop.hatteFlasche = flaschen.liste.length > 0;
      }
    } else if (schlacht.neuGeschosse) { schlacht.neuGeschosse = null; gefecht.toteNr = null; }
    // co-op: send my pose ~20 times a second, draw the partner 100 ms behind
    if (netz.offen) {
      koop.uhr += dt; koop.haltung(imMenue);
      const jetzt = performance.now() / 1000;
      partnerbild.zeige(!imMenue && jetzt - koop.zuletzt < 1.5 ? partnerSpur.bei(jetzt) : null, dt);
    } else partnerbild.zeige(null, dt);
    { const lief = sendung.an, neu = sendung.schritt(dt); if (W.sendung && (neu || lief)) W.sendung(sendung.c, sendung.an); }
    if (sendung.an) {
      const r = himmel.renderer; if (belBasis === null) belBasis = r.toneMappingExposure;
      r.toneMappingExposure = belBasis * (Math.random() < 0.06 ? 0.5 : 0.86 + 0.1 * Math.sin(performance.now() / 90));
    } else if (belBasis !== null) { himmel.renderer.toneMappingExposure = belBasis; belBasis = null; }
    // shoulder camera while locked on with the axe (Justin, 10 Dec: first person, over the shoulder in a duel)
    schulter += ((duell && !imMenue && !lauf.tot ? 1 : 0) - schulter) * Math.min(1, dt * 5);
    if (schulter > 0.02) {
      const s = schulter, fx = -Math.sin(spieler.gier), fz = -Math.cos(spieler.gier);
      kamera.position.x += (-fx * 3.2 + fz * 0.9) * s; kamera.position.z += (-fz * 3.2 - fx * 0.9) * s; kamera.position.y += 0.45 * s;
      if (duell) { const q = kamera.quaternion.clone(); kamera.lookAt(duell.k.x, duell.k.y + 1.4, duell.k.z); kamera.quaternion.slerp(q, 1 - s); }
      if (selbstFigur) {
        // Funke's own model (helden.glb) with the axe in the right hand; the arm follows the strike
        selbstFigur.visible = true; selbstFigur.position.set(spieler.k.x, spieler.k.y, spieler.k.z); selbstFigur.rotation.y = spieler.gier + Math.PI;
        const ar = selbstFigur.teil.arm_r, sl = axt.schlag, f = sl ? sl.t / AXT[sl.art].dauer : 0;
        if (ar) { ar.rotation.x = sl ? -2.2 * Math.sin(Math.min(1, f) * Math.PI) : -0.6; ar.rotation.z = sl && sl.richtung !== 'oben' ? (sl.richtung === 'links' ? 0.8 : -0.8) * Math.sin(f * Math.PI) : 0; }
      } else {
        selbstbild.zeige({ held: 'funke', x: spieler.k.x, y: spieler.k.y, z: spieler.k.z, gier: spieler.gier + Math.PI, tempo: spieler.tempo || 0 }, dt);
        selbstbild.gruppe.traverse((o) => { if (o.isSprite) o.visible = false; });   // no name tag over your own head
      }
      schuss.halter.visible = s < 0.5 && lauf.art !== 'menue';
    } else { selbstbild.zeige(null, dt); if (selbstFigur) selbstFigur.visible = false; schuss.halter.visible = lauf.art !== 'menue' && !(offen && offen.an && offen.ohneHaende); }   // no gun in the main menu
    filmSchritt(dt); if (offen && offen.an) offen.kamera(dt); if (regie.an && held.tot) regie.ende(true); if (regie.an) regie.begleite(dt);
    himmelBild(dt, imMenue);
    if (bild.fx.includes('puls')) rissPuls.value = 0.35;
    { const z = (spiel.adernTest || (!imMenue && grossAn())) ? 1 : 0; if (z || adern.value > 0) adern.value = Math.abs(z - adern.value) < 0.01 ? z : adern.value + (z - adern.value) * Math.min(1, dt * 4); }   // ultimate: gold veins over weapon and arms
    if (gegnerLabor) gegnerLabor.schritt(schlacht, kamera);
    if (echoRiss && !lauf.pause) echoRiss.halte(spieler.k); lichtvorrat.schritt(kamera); kontakt.schritt(STUFEN[spiel.stufe].kontakt ? schlacht.gegner : null, kamera);
    anzeige.randNot = bild.composer ? 0 : bild.wirkung.not * 0.4;
    W.risse(dt); W.pulse(dt);
    if (studio && studio.offen && lauf.tot) studio.schritt();   // the comic page's pictures, one a frame
    bild.zeichne(dt);
    if (dev) dev.nach();
    leistung.aus(imMenue);
    if (!window.__bereit) { spiel.bilder = (spiel.bilder || 0) + 1; if (spiel.bilder > 2) window.__bereit = true; }
  };
  entmische(scene, schuss.szene);
  bild.stapel = [new Gliederstapel(scene, gefecht.bild.gruppe)];
  // every shader the scene can need, before the first fight (bild.js, warm)
  if (url.get('warm') !== '0') { melde('Preparing shaders …', 0.97); lichtvorrat.schritt(kamera);
    const probe3 = ['trooper', 'bulwark', 'hound', 'drifter'].map((a) => aegisFigur(a)); for (const o of probe3) { o.position.set(0, -50, 0); gefecht.bild.gruppe.add(o); }   // the robots' shaders too, single and stacked
    scene.updateMatrixWorld(); for (const x of bild.stapel) x.schritt(kamera, true);
    await bild.warm(); for (const o of probe3) gefecht.bild.gruppe.remove(o); }
  zuletzt = performance.now();
  requestAnimationFrame(runde);
}

start().catch(fehler);
// keeps the model file in the browser for the next start (sw.js); not while testing on this machine
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
addEventListener('error', (e) => fehler(e.error || e.message));
addEventListener('unhandledrejection', (e) => fehler(e.reason));
