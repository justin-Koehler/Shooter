// Heldenstadt – Start und Hauptschleife.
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
  const handy = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);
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
  const [mStadt, mAutos, mKampf] = await Promise.all([lade('stadt'), lade('autos'), lade('kampf')]);
  const V = vorlagen();
  if (mStadt) for (const n in mStadt) V[n] = flach(mStadt[n]);

  melde('Stadt bauen …', 0.45); await warte();
  const W = baueWelt(scene, T, M, V, { fern: S.fern });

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
  bild.setze(stufe, scene, kamera);

  const eingabe = new Eingabe(canvas);
  const spieler = new Spieler(kamera, raum, eingabe);
  for (const k of ['x', 'y', 'z']) if (url.get(k)) spieler.k[k] = parseFloat(url.get(k));
  if (url.get('gier')) spieler.gier = parseFloat(url.get('gier'));
  if (url.get('nick')) spieler.nick = parseFloat(url.get('nick'));
  if (url.get('flug')) spieler.flug = true;

  const spiel = { scene, kamera, bild, himmel, spieler, verkehr, fuhrpark, raum, W, M, T, eingabe, zeit, stufe, uhr: 0, modelle: { stadt: mStadt, autos: mAutos, kampf: mKampf } };
  window.__spiel = spiel;

  addEventListener('resize', () => bild.groesse());

  const naechsteZeit = () => { const n = Object.keys(ZEITEN); spiel.zeit = n[(n.indexOf(spiel.zeit) + 1) % n.length]; himmel.setze(spiel.zeit); $('k-zeit').textContent = ZEITEN[spiel.zeit].name; };
  $('k-zeit').textContent = ZEITEN[zeit].name;
  $('k-zeit').onclick = naechsteZeit;
  const setzeStufe = (n) => { spiel.stufe = n; himmel.schatten(STUFEN[n].schatten); bild.setze(n, scene, kamera); $('k-stufe').textContent = 'Grafik: ' + n; merk.setz('stufe', n); };
  $('k-stufe').textContent = 'Grafik: ' + stufe;
  $('k-stufe').onclick = () => { const n = Object.keys(STUFEN); setzeStufe(n[(n.indexOf(spiel.stufe) + 1) % n.length]); };

  $('lade').style.display = 'none';
  $('start').style.display = 'flex';
  $('los').onclick = () => { $('start').style.display = 'none'; $('hud').style.display = 'block'; eingabe.aktiv = true; eingabe.sperren(); };
  if (url.get('auto')) $('los').onclick();

  // Hauptschleife
  let zuletzt = performance.now(), fpsZeit = 0, fpsBilder = 0, langsam = 0;
  const runde = (jetzt) => {
    requestAnimationFrame(runde);
    let dt = (jetzt - zuletzt) / 1000;
    zuletzt = jetzt;
    if (dt > 0.1) dt = 0.1;      // Tab war im Hintergrund: nicht nachholen
    if (dt <= 0) return;
    spiel.uhr += dt;
    if (eingabe.war('zeit')) naechsteZeit();
    const phase = ampelPhase(spiel.uhr);
    himmel.ampel(phase);
    spiel.hindernisse = [spieler.k];
    verkehr.schritt(dt, phase, spieler.flug ? null : spiel.hindernisse);
    fuhrpark.schritt(kamera.position, spieler.k);
    spieler.schritt(dt, fuhrpark.kaesten);
    himmel.schritt(dt, kamera, spieler.ort);
    bild.zeichne();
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
