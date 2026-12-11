// Story events of a mission (bible, chapter 1 "Events"): little things that happen without a fight.
// A mission step may carry  ereignis: [{ was, ... }]  – they start when the step starts.
//   einschlag  { ort:[x,z] }                 a Brask Bau pod falls out of the sky and sticks in the asphalt, slanted, steaming
//   kapseln    { orte:[[x,z],…] }            pods already standing in the street
//   striche    { strasse, anteil }           orange strokes on the doors of the marked houses along a street (and the tenement)
//   klopfen    { ort:[x,z,y], blick }        a Walker knocks on a door, waits three seconds, then opens it
//   bus        { ort:[x,z], dreh }           the 44 bus parked across the street
//   laternen   { ort:[x,z], r, n }           paper lanterns of the Festival of Lights on the ground, still glowing
//   figur      { ort:[x,z,y], blick, farbe, art }  a bystander (art 'fahrer', 'kommissar' or a passer-by) – at most six at a time
// Mission 1 "Tin on the Plaza" (night of the invasion):
//   invasion   { riese:[x,z], von:[x,z], halt:[x,z], n, begleit }   a giant robot far out at sea, n Skyhooks with robots and 'begleit' escort drones coming in
//   sirene     { an }                         air-raid sirens over the city
//   flak       { orte:[[x,z,y],…], treffer | zeiten:[s,…], drohnen, dAbstand }  the city fires from the quay; 'treffer' Skyhooks and 'drohnen' escorts go down in flames
//   strom      {}                             the power fails (the time of day goes to 'dunkel' in the same step)
//   zumPlatz   { ort:[x,z] }                  the drones fly on and circle over the plaza
//   abzug      {}                             the drones turn back to the sea
//   leute      { ort:[x,z], n, r }            civilians crouching around the plaza monument
//   leuteFort  { i, ziel:[x,z], tempo }      a Walker pair leads person i away (they stand up and walk)
//   leuteFrei  { i }                          freed: they run back to their place and crouch again
//   leuteWeg   { i }                          led away for good: gone
//   polizei    { ziel:[x,z], von:[[x,z],…] }  police officers come running (two from each point), take cover and fire at the robots
//   evakuieren { nach:[x,z] }                 the police lead the civilians away from the monument (half the officers walk with them)
//   funken     { ort:[x,z,y], dauer, farbe }  sparks spraying from a switchgear (Nour at the substation: a first hint of lightning)
//   aussteigen { von:[x,z], nach:[x,z], n }   passengers climb out of the bus one by one and run off (City Hall)
//   rettung    { ort:[x,z] }                  a burning car with someone trapped beside it: stand next to it ~2 s to pull them out
//   baustelle  { ort:[x,z], dreh }             the prologue's building site (Day Shift): fence, girders, crane, mixer, site trailer
//                                             with the fire cabinet, the Brask Bau screen and construction robots at work
//   fehlfunktion { nr, art }                  construction robot nr stops, its light turns orange – it becomes a real enemy
//   mischer    { an }                         the site's cement mixer turns (an) or stands still
//   starren    { nr }                         a construction robot stops and turns its head to the player (an omen)
//   kreisen    { n, orte:[[x,z],…] }          transport ships already over the city, circling high over points all across it (mission 2)
import * as THREE from 'three';
import { Flotte } from './flotte.js';
import { Flakbild } from './flakbild.js';
import { alsObjekt, flach } from './modelle.js';
import { figurNetz, polizistNetz, technikerNetz } from './leute.js';

const ORANGE = 0xff6a1a;
const MAENTEL = [0xb8402e, 0x2f6fb0, 0x3a8a4a, 0xc89020, 0x7a4aa0];   // coats of the crouching civilians
let _zeichen = null;
// the Brask Bau mark: a square bracket around a B over a stripe – printed on every pod
function zeichenTextur() {
  if (_zeichen) return _zeichen;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#5c6066'; x.fillRect(0, 0, 256, 128);
  x.fillStyle = '#e8e4da'; x.fillRect(0, 92, 256, 10);
  x.strokeStyle = '#e8e4da'; x.lineWidth = 8; x.strokeRect(18, 14, 64, 64);
  x.font = 'bold 52px sans-serif'; x.fillStyle = '#e8e4da'; x.textBaseline = 'middle'; x.fillText('B', 34, 48);
  x.font = 'bold 30px sans-serif'; x.fillText('BRASK BAU', 96, 36);
  x.font = '18px sans-serif'; x.fillText('CIVIL PROTECTION', 96, 66);
  _zeichen = new THREE.CanvasTexture(c); _zeichen.colorSpace = THREE.SRGBColorSpace;
  return _zeichen;
}

// a harbour flak gun (Justin, 10 Dec: the shots must not come out of nowhere): sandbag ring, a turning mount, twin barrels
// that follow the target, a muzzle flash. userData: { dreh (yaw group), rohr (pitch group), blitz (flash), rueck }
// a Brask Bau construction robot (prologue): yellow, a visor that glows blue – orange when it malfunctions
const BAU_GELB = new THREE.MeshStandardMaterial({ color: 0xe6b422, roughness: 0.5, metalness: 0.35 });
const BAU_DUNKEL = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.6, metalness: 0.6 });
function bauroboterNetz(modelle) {
  // the Walker's own model, repainted Brask Bau yellow – the same machine, still friendly (Justin: derived from the Walker)
  if (modelle && modelle.laeufer) {
    const auge = new THREE.MeshBasicMaterial({ color: 0x46d2ff });
    const o = alsObjekt(modelle.laeufer, (art) => art === 'panzer' ? BAU_GELB : art === 'lichtauge' ? auge : BAU_DUNKEL);
    const g = new THREE.Group(); g.add(o); o.rotation.y = Math.PI;
    const kopf = o.teil.rumpf || o, dummy = new THREE.Group();
    g.userData = { kopf, visier: { material: auge }, armL: dummy, armR: dummy };
    return g;
  }
  const g = new THREE.Group();
  const rumpf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.6), BAU_GELB); rumpf.position.y = 1.35; g.add(rumpf);
  const kopf = new THREE.Group(); kopf.position.y = 2.05; g.add(kopf);
  kopf.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.38, 0.45), BAU_GELB));
  const visier = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0x46d2ff })); visier.position.set(0, 0.02, 0.24); kopf.add(visier);
  for (const s of [-1, 1]) {
    const bein = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.85, 0.3), BAU_DUNKEL); bein.position.set(s * 0.25, 0.43, 0); g.add(bein);
    const arm = new THREE.Group(); arm.position.set(s * 0.58, 1.75, 0); g.add(arm);
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 0.2), BAU_DUNKEL); a.position.y = -0.35; arm.add(a);
    g.userData['arm' + (s < 0 ? 'L' : 'R')] = arm;
  }
  const streifen = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.62), BAU_DUNKEL); streifen.position.y = 1.55; g.add(streifen);
  g.userData.kopf = kopf; g.userData.visier = visier;
  return g;
}

// a burnt-out car on fire (rescue moment)
function wrackNetz() {
  const g = new THREE.Group(), lack = new THREE.MeshStandardMaterial({ color: 0x3a1c16, roughness: 0.85, metalness: 0.3 }), glas = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });
  const k = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 1.8), lack); k.position.y = 0.65; g.add(k);
  const d = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 1.6), glas); d.position.set(-0.2, 1.4, 0); g.add(d);
  const glut = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  glut.position.set(1.3, 1.1, 0); glut.scale.set(1.2, 1.6, 1.2); g.add(glut); g.userData.glut = glut;
  return g;
}

const FLAK_GRAU = new THREE.MeshStandardMaterial({ color: 0x4c5a52, roughness: 0.6, metalness: 0.5 });
const FLAK_DUNKEL = new THREE.MeshStandardMaterial({ color: 0x23272b, roughness: 0.5, metalness: 0.7 });
const SAND = new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.95 });
function flakNetz() {
  const g = new THREE.Group();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.6), SAND); b.position.set(Math.cos(a) * 2.2, 0.25 + (i % 2) * 0.05, Math.sin(a) * 2.2); b.rotation.y = -a; g.add(b); }
  const sockel = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.7, 12), FLAK_GRAU); sockel.position.y = 0.35; g.add(sockel);
  const dreh = new THREE.Group(); dreh.position.y = 0.8; g.add(dreh);
  const sitz = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 1.4), FLAK_GRAU); sitz.position.y = 0.3; dreh.add(sitz);
  const schild = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 0.12), FLAK_GRAU); schild.position.set(0, 0.8, 0.75); dreh.add(schild);
  const rohr = new THREE.Group(); rohr.position.y = 0.75; dreh.add(rohr);
  for (const sx of [-0.28, 0.28]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.4, 8), FLAK_DUNKEL); r.rotation.x = Math.PI / 2; r.position.set(sx, 0, 1.7); rohr.add(r);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.35, 8), FLAK_DUNKEL); m.rotation.x = Math.PI / 2; m.position.set(sx, 0, 3.35); rohr.add(m);
  }
  const blitz = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  blitz.position.set(0, 0, 3.8); blitz.visible = false; rohr.add(blitz);
  g.userData = { dreh, rohr, blitz, rueck: 0, ziel: null };
  return g;
}

function kapselNetz() {
  const g = new THREE.Group();
  const grau = new THREE.MeshStandardMaterial({ color: 0x6a6e74, roughness: 0.55, metalness: 0.5 });
  const schild = new THREE.MeshStandardMaterial({ map: zeichenTextur(), roughness: 0.6, metalness: 0.3 });
  const rumpf = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 1.7, 14), grau); rumpf.position.y = 0.85; g.add(rumpf);
  const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), grau); kopf.position.y = 1.7; g.add(kopf);
  const tafel = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), schild); tafel.position.set(0, 1.05, 0.83); g.add(tafel);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 6, 24), new THREE.MeshBasicMaterial({ color: ORANGE })); ring.rotation.x = Math.PI / 2; ring.position.y = 1.55; g.add(ring);
  return g;
}

function busNetz() {
  const g = new THREE.Group();
  const lack = new THREE.MeshStandardMaterial({ color: 0xd8a018, roughness: 0.45, metalness: 0.3 });
  const glas = new THREE.MeshStandardMaterial({ color: 0x1c2630, roughness: 0.15, metalness: 0.6, emissive: 0x2a3a48, emissiveIntensity: 0.5 });
  const k = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.6, 2.5), lack); k.position.y = 1.65; g.add(k);
  const f = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.9, 2.56), glas); f.position.y = 2.15; g.add(f);
  // the line number, lit
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#111'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#ffb020'; x.font = 'bold 46px monospace'; x.textBaseline = 'middle'; x.fillText('44', 34, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const nr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); nr.position.set(5.76, 2.75, 0); nr.rotation.y = Math.PI / 2; g.add(nr);
  for (const [x0, z0] of [[-3.8, 1.15], [3.8, 1.15], [-3.8, -1.15], [3.8, -1.15]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 12), new THREE.MeshStandardMaterial({ color: 0x151515 })); r.rotation.x = Math.PI / 2; r.position.set(x0, 0.5, z0); g.add(r); }
  return g;
}

// the giant at sea: a dark silhouette over a hundred metres tall, orange visor and core, red lights on the shoulders
function rieseNetz() {
  const g = new THREE.Group();
  const dunkel = new THREE.MeshBasicMaterial({ color: 0x10141b, fog: false });
  const glut = new THREE.MeshBasicMaterial({ color: 0xff7a1a, fog: false, toneMapped: false });
  const rot = new THREE.MeshBasicMaterial({ color: 0xff2210, fog: false, toneMapped: false });
  const b = (w, h, d, x, y, z, m = dunkel) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  b(14, 62, 16, -13, 31, 0); b(14, 62, 16, 13, 31, 0);            // legs
  b(46, 40, 26, 0, 80, 0); b(60, 12, 30, 0, 102, 0);               // hull and shoulders
  const la = b(11, 58, 12, -36, 72, 2), ra = b(11, 58, 12, 36, 72, 2); la.rotation.z = -0.08; ra.rotation.z = 0.12;
  b(20, 14, 18, 0, 115, -1);                                       // head
  b(16, 2.4, 1, 0, 116, -10.2, glut);                              // visor
  const kern = b(9, 9, 1, 0, 84, -13.3, glut);                     // core
  const l1 = b(2.2, 2.2, 2.2, -29, 109, 0, rot), l2 = b(2.2, 2.2, 2.2, 29, 109, 0, rot);
  g.userData = { kern, lichter: [l1, l2], la, ra };
  return g;
}
// the Foreman from legion.glb (front +x): arms la/ra swing about their local z, kern pulses, licht_a/licht_b blink
function rieseAusModell(m) {
  const koerper = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false });
  const glut = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false });
  const innen = alsObjekt(m, (art) => (art.startsWith('licht') ? glut : koerper)), T = innen.teil;
  innen.traverse((x) => { x.castShadow = false; });
  innen.rotation.y = Math.PI / 2;
  const g = new THREE.Group(); g.add(innen);
  g.userData = { kern: T.kern, lichter: [T.licht_a, T.licht_b], la: T.la, ra: T.ra, achse: 'z', mass: 3.8 };
  return g;
}
// a glowing tracer round
const TRUEMMER = new THREE.BoxGeometry(1, 1, 1), TRUEMMER_STOFF = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.6, metalness: 0.4 });
const SPUR = new THREE.BoxGeometry(0.2, 0.2, 9);
const SPUR_STOFF = new THREE.MeshBasicMaterial({ color: 0xffd890, toneMapped: false, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
// the invasion drones' position lights: no fog, so the swarm shows as red points far out over the water
const SPUR_BLAU = new THREE.MeshBasicMaterial({ color: 0xa0c8ff, toneMapped: false, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
const _a = new THREE.Vector3(), _b = new THREE.Vector3();

// Oskar's switch boxes (escort): a grey cabinet with a lamp on top – yellow for the street lamps, red for the traffic light.
// Off: the lamp glows faintly and a ring on the ground pulses; on: the effect stands in the street.
const KASTEN_GRAU = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.6, metalness: 0.4 });
const LATERNE_AN = new THREE.MeshBasicMaterial({ color: 0xffd890, toneMapped: false });
function kastenNetz(art) {
  const g = new THREE.Group();
  const k = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.4), KASTEN_GRAU); k.position.y = 0.6; g.add(k);
  const farbe = art === 'licht' ? 0xffc040 : 0xff3020;
  const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: farbe, toneMapped: false })); lampe.position.y = 1.32; g.add(lampe);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.3, 32), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
  g.userData = { lampe, ring, art };
  return g;
}
// the effect of a box: a row of street lamps (blinds Scouts) or a traffic light pole (red, halts Walkers)
function wirkungNetz(art, gier) {
  const g = new THREE.Group();
  if (art === 'licht') {
    const dx = Math.sin(gier || 0), dz = Math.cos(gier || 0);
    for (let i = -2; i <= 2; i++) {
      const p = new THREE.Group();
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5, 6), KASTEN_GRAU); mast.position.y = 2.5; p.add(mast);
      const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), LATERNE_AN); kopf.position.y = 5.1; p.add(kopf);
      const kegel = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      kegel.position.y = 2.6; p.add(kegel);
      p.position.set(dx * i * 7 + dz * 3.5, 0, dz * i * 7 - dx * 3.5); g.add(p);
    }
  } else {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.4, 6), KASTEN_GRAU); mast.position.y = 1.7; g.add(mast);
    const kasten = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.3), new THREE.MeshStandardMaterial({ color: 0x1a1c20 })); kasten.position.y = 3.6; g.add(kasten);
    const rot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2a10, toneMapped: false })); rot.position.set(0, 3.9, 0.16); rot.scale.setScalar(1.6); g.add(rot);
    g.userData.rot = rot;
    g.position.x = 1.2;
  }
  return g;
}

// health bar of the escorted figure: two sprites that keep their size on screen; the front one grows from the left edge
function lebensBalken() {
  const g = new THREE.Group(), breite = 0.075, hoch = 0.011;
  const stoff = (c, o) => new THREE.SpriteMaterial({ color: c, opacity: o, transparent: true, depthTest: false, fog: false, sizeAttenuation: false, toneMapped: false });
  const bg = new THREE.Sprite(stoff(0x0a0c10, 0.75)); bg.scale.set(breite + 0.004, hoch + 0.004, 1);
  const fg = new THREE.Sprite(stoff(0x40ff60, 1)); fg.scale.set(breite, hoch, 1);
  bg.renderOrder = 998; fg.renderOrder = 999;
  g.add(bg, fg); g.position.y = 2.35;
  g.userData = { fg, breite };
  return g;
}

export class Ereignisse {
  // w: { scene, raum, setze(art,x,z,opt), sag(wer,text), schuss, klang, spieler, teile (greybox parts), innen }
  // a landing ship leaves the fleet (player, 10 Dec: they must not pop out of nothing): the nearest Skyhook within 450 m
  // starts the flight; the fleet thins, but a core of eight always stays in the sky
  vonFlotte(x, z) {
    let best = -1, bw = 450, n = 0;
    for (let i = 0; i < this.drohnen.length; i++) {
      const d = this.drohnen[i];
      if (d.art !== 'skyhook' || d.zustand === 'faellt' || d.zustand === 'abzug') continue;
      n++; const p = d.netz.o.position, w = Math.hypot(p.x - x, p.z - z);
      if (w < bw) { bw = w; best = i; }
    }
    if (best < 0) return null;
    const d = this.drohnen[best], p = d.netz.o.position, von = { x: p.x, y: p.y, z: p.z };
    if (n > 8) { if (this.w.scene) this.w.scene.remove(d.netz.o); this.drohnen.splice(best, 1); }
    return von;
  }

  constructor(w) {
    this.w = w; this.netze = []; this.kaesten = []; this.laufend = []; this.figuren = [];
    this.drohnen = []; this.truemmer = []; this.spuren = []; this.leute = []; this.riese = null; this.zeit = 0; this.rettungen = [];
  }

  // weich (a mission was completed): people the police are leading away and Oskar stay and walk on – nobody vanishes in view
  leeren(weich = false) {
    const bleibt = weich ? new Set(this.netze.filter((n) => n.userData && n.userData.bleibt && !n.userData.weg)) : new Set();
    const lBleibt = weich ? this.laufend.filter((l) => l.art === 'polizei' && l.geleit) : [];
    const leuteBleibt = this.leute.filter((f) => bleibt.has(f));
    for (const n of this.netze) { if (!bleibt.has(n)) this.w.scene.remove(n); }
    for (const b of this.kaesten) b.aus = true;
    this.netze.length = 0; this.kaesten.length = 0; this.laufend.length = 0; this.figuren.length = 0;
    for (const d of this.drohnen) if (d.netz) this.w.scene.remove(d.netz.o);
    this.bauRobo = null; this.kran = null; this.baken = null; this.mischer = null; this.bauSchirm = null; this.bauTraeger = null; this.schrank = null; this.mischerAus = false;
    this.rettungen.length = 0; this.drohnen.length = 0; this.truemmer.length = 0; this.spuren.length = 0; if (this.gischtBild) this.gischtBild.leeren(); this.leute.length = 0; if (this.flakbild) this.flakbild.leeren(); if (this.kastenListe) this.kastenListe.clear(); this.riese = null; this.tech = null;
    if (this.flotte) this.flotte.zeichne([]);
    if (this.w.klang) { if (this.w.klang.sirene) this.w.klang.sirene(false); if (this.w.klang.polizei) this.w.klang.polizei(false); }
    if (weich) { this.netze.push(...bleibt); this.laufend.push(...lBleibt); this.leute.push(...leuteBleibt); }
  }

  get leuteZahl() { return this.leute.filter((f) => !f.userData.weg && !f.userData.aus).length; }

  _spur(von, nach, stoff = SPUR_STOFF, tempo = 320, knall = false) {
    const m = this._netz(new THREE.Mesh(SPUR, stoff));
    m.position.copy(von); m.lookAt(nach);
    this.spuren.push({ m, von: von.clone(), nach: nach.clone(), t: 0, dauer: Math.max(0.05, von.distanceTo(nach) / tempo), knall });
  }

  // a flak shell bursts in the sky: flash ball, sparks, a dull thump far away
  _knall(p, gross = 1) {
    const W = this.w;
    this._rauch.knall(p, gross * (0.85 + Math.random() * 0.4));
    if (W.schuss) W.schuss.funkenWurf(p, { x: 0, y: 0.2, z: 0 }, 10, [1.0, 0.7, 0.3], 16);
    if (W.klang && W.klang.explosion && W.spieler && Math.random() < 0.4) W.klang.explosion(p.distanceTo(_a.set(W.spieler.k.x, 1.6, W.spieler.k.z)) / 18, 0.35);
  }

  // the first drone is close to where it stops: the story cuts the power now (step 'warte' with bis: 'nah')
  get invasionNah() {
    return this.drohnen.some((d) => d.zustand === 'anflug' && Math.hypot(d.ziel.x - d.netz.o.position.x, d.ziel.z - d.netz.o.position.z) < 150);
  }

  get _rauch() { return this.flakbild || (this.flakbild = new Flakbild(this.w.scene)); }
  get _gischt() { return this.gischtBild || (this.gischtBild = new Flakbild(this.w.scene, [0.82, 0.9, 0.95])); }

  _drohneWeg(d) {
    // hit: explodes, plates break off, it falls burning with a trail of black smoke and blasts on the way down (player: "the crash must look wild")
    const W = this.w;
    d.zustand = 'faellt'; d.rauchUhr = 0; d.knallUhr = 0.4;
    if (d.art !== 'drohne') for (let k = 0; k < 6; k++) {
      const m = this._netz(new THREE.Mesh(TRUEMMER, TRUEMMER_STOFF)), pp = d.netz.o.position;
      m.position.copy(pp); m.scale.set(0.6 + Math.random() * 1.6, 0.25 + Math.random() * 0.5, 0.5 + Math.random() * 1.2);
      this.truemmer.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 16, 4 + Math.random() * 8, (Math.random() - 0.5) * 16), w: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6) });
    } d.v = { x: d.v.x * 0.4, y: 2, z: d.v.z * 0.4 }; d.dreh = (Math.random() - 0.5) * 3;
    if (W.schuss) for (let q = 0; q < 4; q++) W.schuss.funkenWurf(d.netz.o.position, { x: 0, y: 0.6, z: 0 }, 40, [1.0, 0.55, 0.15], 22);
    this._knall(d.netz.o.position, d.art === 'drohne' ? 1.3 : 2.2);
    if (W.klang && W.spieler) W.klang.explosion(d.netz.o.position.distanceTo(_a.set(W.spieler.k.x, 1.6, W.spieler.k.z)) / 18, 1.6);
  }

  _netz(o) { this.w.scene.add(o); this.netze.push(o); return o; }
  // far enough from the player that nobody sees someone vanish
  _weit(p) { const k = this.w.spieler && this.w.spieler.k; return !k || Math.hypot(p.x - k.x, p.z - k.z) > 55; }

  // The escorted figure (kampagne.js, step 'begleite'): o = { wer, x, z, gier, laeuft, duckt, arbeitet, leben } or null.
  begleiter(o) {
    if (!o) { if (this.tech) { this.w.scene.remove(this.tech.netz); const k = this.netze.indexOf(this.tech.netz); if (k >= 0) this.netze.splice(k, 1); } this.tech = null; return; }
    if (this.oskar) { this.w.scene.remove(this.oskar); const k = this.netze.indexOf(this.oskar); if (k >= 0) this.netze.splice(k, 1); this.oskar = null; }   // the static Oskar from the plaza becomes the escorted one
    if (!this.tech || !this.netze.includes(this.tech.netz)) this.tech = { netz: this._netz(technikerNetz(this.w.leute)), ph: 0, balken: lebensBalken() };
    const T = this.tech, n = T.netz, u = n.userData;
    if (T.balken.parent !== n) n.add(T.balken);
    // bible: no life bar. Only while a Walker pair leads him away: the time left to get him back, orange → red, blinking at the end
    const F = o.frist, B = T.balken.userData;
    T.balken.visible = F !== null && F !== undefined;
    if (T.balken.visible) {
      const L = Math.max(0, Math.min(1, F));
      B.fg.scale.x = Math.max(0.0005, B.breite * L); B.fg.center.x = B.breite * 0.5 / B.fg.scale.x;
      const blink = L < 0.3 && Math.sin(this.zeit * 14) > 0;
      B.fg.material.color.setRGB(1, 0.25 + 0.4 * L, 0.05).multiplyScalar(blink ? 2 : 1);
    }
    n.position.set(o.x, 0, o.z); n.rotation.y = (o.gier || 0) + Math.PI;
    if (o.laeuft) T.ph += 0.22;
    const sw = o.laeuft ? Math.sin(T.ph) * 0.6 : 0;
    u.stelle(o, sw, this.zeit);   // walks; ducks with an arm over the helmet when robots are close; kneels and works at the gate
  }
  _kasten(x, z, r, h) { const b = { x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0: 0, y1: h }; this.w.raum.dazu(b); this.kaesten.push(b); return b; }

  _kapsel(x, z, neig = 0.25, dreh = Math.random() * 6.28) {
    const k = this._netz(kapselNetz());
    k.position.set(x, -0.35, z); k.rotation.set(neig, dreh, neig * 0.4, 'YXZ');
    this._kasten(x, z, 0.8, 1.6);
    return k;
  }

  starte(e) {
    const W = this.w;
    if (e.was === 'einschlag') {
      // falls in two seconds from high over the harbour, slams in, a car alarm goes off
      const k = this._netz(kapselNetz()), [x, z] = e.ort;
      k.position.set(x - 30, 90, z - 60); k.rotation.set(0.25, 1.2, 0.1, 'YXZ');
      this.laufend.push({ art: 'fall', k, x, z, t: 0, dauer: 1.8 });
    } else if (e.was === 'kapseln') {
      for (const [x, z] of e.orte) this._kapsel(x, z);
    } else if (e.was === 'striche') {
      this._striche(e);
    } else if (e.was === 'klopfen') {
      const [x, z, y] = e.ort;
      const g = W.setze('laeufer', x, z, { y, wache: true });
      g.k.y = y; g.zustand = 'jagt'; g.uhr = 0; g.fest = true; g.wacht = true; g.gier = e.blick || 0; g.drehFix = true;
      this.laufend.push({ art: 'klopfen', g, t: 0 });
    } else if (e.was === 'bus') {
      const b = this._netz(busNetz()), [x, z] = e.ort, d = e.dreh || 0;
      b.position.set(x, 0, z); b.rotation.y = d;
      // collision: the bus as a row of boxes along its length
      for (let i = -2; i <= 2; i++) this._kasten(x + Math.cos(d) * i * 2.2, z - Math.sin(d) * i * 2.2, 1.25, 2.9);
    } else if (e.was === 'laternen') {
      this._laternen(e);
    } else if (e.was === 'invasion') {
      if (e.riese) {
        const r = this.riese = this._netz(W.modelle && W.modelle.riese ? rieseAusModell(W.modelle.riese) : rieseNetz());
        r.position.set(e.riese[0], -6, e.riese[1]); r.scale.setScalar(r.userData.mass || 1.8);
        r.rotation.y = Math.atan2(-e.riese[0], -e.riese[1]) + Math.PI;   // faces the city
        r.userData.ziel = e.riese[1] - 160;
      }
      // the fleet is drawn instanced (flotte.js): a ship here is only an invisible Object3D that moves
      const n = e.n || 14, b = e.begleit || 0, [vx, vz] = e.von, [hx, hz] = e.halt, weit = Math.sqrt(Math.max(1, (n + b) / 16));
      if (W.scene && !this.flotte) this.flotte = new Flotte(W.scene, W.modelle);
      for (let i = 0; i < n + b && this.flotte; i++) {
        const netz = { o: new THREE.Object3D(), lichter: [] }, art = i < n ? 'skyhook' : 'drohne';
        const a = i * 2.399, r = (18 + 70 * Math.sqrt(i / (n + b))) * weit;
        const p = { x: vx + Math.cos(a) * r * 1.6, y: (art === 'drohne' ? 62 : 70) + (i % 5) * 9, z: vz + Math.sin(a) * r };
        netz.o.position.set(p.x, p.y, p.z);
        this.drohnen.push({ art, netz, zustand: 'anflug', ziel: { x: hx + Math.cos(a) * r, y: p.y - 10, z: hz + Math.sin(a) * r * 0.6 }, v: { x: 0, y: 0, z: 0 }, tempo: (e.tempo || 14) + (i % 3) * 2, a, r, nr: i });
      }
    } else if (e.was === 'sirene') {
      if (W.klang && W.klang.sirene) W.klang.sirene(e.an !== false);
    } else if (e.was === 'flak') {
      // the guns stand where the shots come from (on the quay or on a roof, y = height)
      const geschuetze = e.orte.map(([x, z, y]) => { const n = this._netz(flakNetz()); n.position.set(x, Math.max(0, (y || 0) - 1.5), z); n.userData.dreh.rotation.y = Math.PI; n.userData.rohr.rotation.x = -0.9; return n; });
      this.laufend.push({ art: 'flak', geschuetze, orte: e.orte, t: 0, takt: 0, treffer: e.zeiten ? e.zeiten.length : e.treffer || 2, zeiten: e.zeiten, getroffen: 0, drohnen: e.drohnen || 0, dGetroffen: 0, erst: e.erst, abstand: e.abstand, dAbstand: e.dAbstand, knalle: e.knalle || 0 });
    } else if (e.was === 'strom') {
      if (W.klang) { if (W.klang.sirene) W.klang.sirene(false); if (W.klang.strom) W.klang.strom(); }
      if (W.musik) W.musik.abbruch();   // bible: the city's song breaks off in its pause – the high note never comes
      for (const l of this.laufend) if (l.art === 'flak') l.ende = true;
      if (W.sag) W.sag('', '*The power fails. Street by street, Lighthaven goes dark.*');
    } else if (e.was === 'zumPlatz') {
      const da = this.drohnen.filter((d) => d.zustand !== 'faellt'), [ox, oz] = e.ort;
      da.sort((a, b) => Math.hypot(a.netz.o.position.x - ox, a.netz.o.position.z - oz) - Math.hypot(b.netz.o.position.x - ox, b.netz.o.position.z - oz));
      const n = e.n === undefined ? da.length : e.n, fern = e.verteilt || [];
      da.forEach((d, k) => {
        d.zustand = 'kreisen'; d.tempo = 22;
        d.mitte = k < n || !fern.length ? e.ort : fern[(k - n) % fern.length];
        if (k >= n && fern.length) { d.fern = true; d.tempo = 30; }
      });
    } else if (e.was === 'film') {
      if (W.film) W.film(e);   // a short camera moment (main.js)
    } else if (e.was === 'rueckzug') {
      // the fight is over: the robots still standing hold their fire and fall back toward the sea; ships drop nothing more
      if (W.abziehen) W.abziehen();
      const gs = (W.gegner ? W.gegner() : []).filter((g) => g.leben > 0);
      for (const g of gs) { g.still = true; g.dach = null; g.rueck = 99; g.rueckOrt = { x: g.k.x * 0.6, z: 520 }; }
      if (gs.length) this.laufend.push({ art: 'rueckzug', gs, t: 0 });
    } else if (e.was === 'abzug') {
      for (const d of this.drohnen) if (d.zustand !== 'faellt') { d.zustand = 'abzug'; d.tempo = 26; }
    } else if (e.was === 'leute') {
      const [x, z] = e.ort, n = e.n || 8, r = e.r || 5.5;
      const bleiben = this.leute.filter((f) => f.userData.aus);   // passengers leaving the bus are not the crowd
      for (const f of this.leute) { if (f.userData.aus) continue; W.scene.remove(f); const k = this.netze.indexOf(f); if (k >= 0) this.netze.splice(k, 1); }
      this.leute.length = 0;   // a restart of the step brings them back whole
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + 0.3, f = this._netz(figurNetz(MAENTEL[(i * 3 + (i >> 2)) % MAENTEL.length], W.leute, null, i));
        f.position.set(x + Math.cos(a) * r, 0, z + Math.sin(a) * r); f.userData.hocke(true);   // crouching
        f.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); this.leute.push(f);
      }
      this.leute.push(...bleiben);
    } else if (e.was === 'kasten') {
      // Oskar's switch boxes: aus (new), an (switched: the effect appears), weg (the other of the pair goes dark)
      const K = this.kastenListe || (this.kastenListe = new Map());
      let k = K.get(e.id);
      if (!k && e.zustand === 'aus') { const n = this._netz(kastenNetz(e.art)); n.position.set(e.x, 0, e.z); k = { netz: n, zustand: 'aus' }; K.set(e.id, k); }
      if (!k) return;
      k.zustand = e.zustand; const u = k.netz.userData;
      if (e.zustand !== 'aus') { u.ring.visible = false; u.lampe.material.color.multiplyScalar(e.zustand === 'an' ? 1 : 0.15); }
      if (e.zustand === 'an') {
        const n = this._netz(wirkungNetz(e.art, e.gier)); n.position.set(e.x, 0, e.z);
        k.wirkung = n;
        if (W.klang && W.klang.marker) W.klang.marker(true);
      }
    } else if (e.was === 'leuteFort') {
      const f = this.leute[e.i];
      if (f) { const u = f.userData; u.platz = u.platz || { x: f.position.x, z: f.position.z, gier: f.rotation.y }; u.fort = { ziel: { x: e.ziel[0], z: e.ziel[1] }, tempo: e.tempo || 1.4 }; u.hocke(false); f.position.y = 0; }
    } else if (e.was === 'leuteFrei') {
      const f = this.leute[e.i];
      if (f && f.userData.platz) { const u = f.userData; u.fort = { ziel: u.platz, tempo: 4.2, heim: true }; }
    } else if (e.was === 'leuteWeg') {
      const f = e.i !== undefined ? this.leute[e.i] : this.leute.find((q) => !q.userData.weg);
      if (f) { f.userData.weg = true; f.userData.fort = null; f.visible = false; if (W.klang && W.klang.marker) W.klang.marker(false); }
    } else if (e.was === 'polizei') {
      const [tx, tz] = e.ziel;
      (e.von || []).forEach(([x, z], i) => {
        for (let k = 0; k < 2; k++) {
          const o = this._netz(polizistNetz(W.leute)), l = Math.hypot(tx - x, tz - z) || 1, ex = (tz - z) / l, ez = -(tx - x) / l, quer = (k - 0.5) * 2.4;
          const halt = { x: tx - (tx - x) / l * (14 + i * 2) + ex * quer, z: tz - (tz - z) / l * (14 + i * 2) + ez * quer };
          o.position.set(x + ex * quer, 0, z + ez * quer); o.rotation.y = Math.atan2(x - tx, z - tz);
          this.laufend.push({ art: 'polizei', o, halt, t: 0, takt: 0.8 + i * 0.25 + k * 0.4, tempo: 5.6 + Math.random() * 1.2, ph: Math.random() * 6 });
        }
      });
      if (W.klang && W.klang.polizei) W.klang.polizei(true, 1);
    } else if (e.was === 'evakuieren') {
      // Justin, 10 Dec: the police lead the people away – they stand up and walk off in a loose line, officers beside them
      const [nx, nz] = e.nach;
      this.leute.filter((f) => !f.userData.weg).forEach((f, k) => {
        const u = f.userData; u.hocke(false); f.position.y = 0; u.bleibt = true;
        u.fort = { ziel: { x: nx + ((k % 3) - 1) * 1.4, z: nz + Math.floor(k / 3) * 1.6 }, tempo: 1.7 + (k % 4) * 0.12, sicher: true };
      });
      this.laufend.filter((l) => l.art === 'polizei').forEach((l, k) => {
        if (k % 2) return;
        l.halt = { x: nx + (k % 4 ? 2.4 : -2.4), z: nz + 1 + k * 0.8 }; l.tempo = 1.9; l.geleit = true; l.o.userData.bleibt = true;
      });
    } else if (e.was === 'baustelle') {
      this._baustelle(e);
    } else if (e.was === 'wachen') {
      // The Depot: guard robots with their light cones on the ground (kampagne.js, step 'schleiche')
      for (const g of this.wachen || []) { this.w.scene.remove(g.n); this.w.scene.remove(g.k); }
      const SW = 15, WI = 0.42;
      this.wachen = e.liste.map((w) => {
        const n = this._netz(W.modelle && W.modelle.laeufer ? alsObjekt(W.modelle.laeufer, (a) => a === 'lichtauge' ? new THREE.MeshBasicMaterial({ color: 0xff3a2a }) : a === 'panzer' ? new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.5, metalness: 0.5 }) : new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.6 })) : bauroboterNetz());
        n.position.set(w[0], 0, w[1]);
        const k = this._netz(new THREE.Mesh(new THREE.CircleGeometry(SW, 24, Math.PI / 2 - WI, 2 * WI), new THREE.MeshBasicMaterial({ color: 0xff4a2a, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })));
        k.rotation.x = -Math.PI / 2; k.position.set(w[0], 0.06, w[1]);
        this._kasten(w[0], w[1], 0.5, 2);
        return { w, n, k };
      });
    } else if (e.was === 'wachenBlick') {
      for (const g of this.wachen || []) { const w = g.w, a = w[2] + Math.sin(e.t * 0.55 + (w[4] || 0)) * (w[3] === undefined ? 0.8 : w[3]); g.n.rotation.y = a + Math.PI; g.k.rotation.z = a - Math.PI / 2; }
    } else if (e.was === 'reihen') {
      // rows of switched-off robots in the depot, all with the same core (instanced: one mesh per part)
      const [x0, z0] = e.ort, nx = e.nx || 8, nz = e.nz || 6, ab = e.abstand || 2.6;
      const M = W.modelle && W.modelle.laeufer;
      if (M) {
        const teile = flach(M);
        const mats = { panzer: new THREE.MeshStandardMaterial({ color: 0x4a4f58, roughness: 0.5, metalness: 0.5 }), lichtauge: new THREE.MeshBasicMaterial({ color: 0xff7a2a }), metall: new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.6, metalness: 0.6 }) };
        const o = new THREE.Object3D();
        for (const t of teile) {
          const im = this._netz(new THREE.InstancedMesh(t.geo, mats[t.art] || mats.metall, nx * nz)); let i = 0;
          for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { o.position.set(x0 + a * ab, 0, z0 + b * ab); o.rotation.y = e.blick || 0; o.updateMatrix(); im.setMatrixAt(i++, o.matrix); }
          im.instanceMatrix.needsUpdate = true; im.frustumCulled = false;
        }
      }
    } else if (e.was === 'mischer') {
      this.mischerAus = !e.an;   // the prologue's mixer stands still until Jonas presses its button (tutorial)
    } else if (e.was === 'bauschirm') {
      this.bauSchirmText(e.zeilen || ['MALFUNCTION', 'PLEASE STAY CALM']);
    } else if (e.was === 'starren') {
      const B = this.bauRobo && this.bauRobo[e.nr]; if (B) { B.starrt = 3.5; B.netz.userData.visier.material.color.setHex(0xff8a2a); }
    } else if (e.was === 'fehlfunktion') {
      // the construction robot turns hostile: its model goes, a real robot stands in its place (armoured: the big one)
      const B = this.bauRobo && this.bauRobo[e.nr];
      if (B && !B.weg) {
        B.weg = true; B.netz.visible = false;
        const p = B.netz.position, g = W.setze(e.art || 'laeufer', p.x, p.z, {});
        if (g && e.ruestung) { g.ruestung = e.ruestung; g.a = { ...g.a, ruestung: e.ruestung }; }
        if (W.schuss) { _a.set(p.x, 2, p.z); W.schuss.funkenWurf(_a, { x: 0, y: 1, z: 0 }, 30, [1.0, 0.55, 0.15], 8); }
        if (W.klang && W.klang.blech) W.klang.blech(1, true);
      }
    } else if (e.was === 'rettung') {
      // rescue moment (Justin, 10 Dec: feels heroic, not only fighting) – Funke was a firefighter
      const [x, z] = e.ort, a = Math.random() * Math.PI * 2;
      const auto = this._netz(wrackNetz()); auto.position.set(x, 0, z); auto.rotation.y = a;
      const f = this._netz(figurNetz(MAENTEL[Math.floor(Math.random() * MAENTEL.length)], W.leute, null, 40 + this.rettungen.length));
      f.position.set(x + Math.cos(a) * 1.6, 0, z - Math.sin(a) * 1.6); f.rotation.y = a; f.userData.hocke(true);
      f.userData.aus = true; this.leute.push(f);   // walks with the people (and is not part of a crowd at a monument)
      this._kasten(x, z, 1.1, 1.4);
      this.rettungen.push({ auto, f, x, z, zieh: 0, fertig: false, t: 0 });
    } else if (e.was === 'oskar') {
      // Oskar among the people at the monument (Justin, 10 Dec); he stays on the plaza – mission 2 starts with him there
      if (!this.oskar || !this.netze.includes(this.oskar)) { this.oskar = this._netz(technikerNetz(W.leute)); this.oskar.userData.bleibt = true; }
      this.oskar.position.set(e.ort[0], 0, e.ort[1]); this.oskar.rotation.y = e.blick || 0;
      if (this.oskar.userData.stelle) this.oskar.userData.stelle({ laeuft: false, duckt: !!e.duckt, arbeitet: false }, 0, this.zeit);
    } else if (e.was === 'funken') {
      this.laufend.push({ art: 'funken', ort: e.ort, t: 0, dauer: e.dauer || 8, farbe: e.farbe || [0.7, 0.85, 1.0] });
    } else if (e.was === 'aussteigen') {
      const [vx, vz] = e.von, [nx, nz] = e.nach, n = e.n || 10;
      for (let i = 0; i < n; i++) {
        const f = this._netz(figurNetz(MAENTEL[(i * 3 + 1) % MAENTEL.length], W.leute, null, 20 + i));
        f.position.set(vx, 0, vz); f.visible = false; f.userData.aus = true; this.leute.push(f);
        this.laufend.push({ art: 'aussteigen', f, t: 0, ab: i * 1.3, ziel: { x: nx + ((i % 3) - 1) * 2, z: nz + (i % 4) * 1.5 }, tempo: 3.6 + (i % 3) * 0.5 });
      }
    } else if (e.was === 'kreisen') {
      // Justin, 10 Dec: in mission 2 the ships hang over the whole city, not only over the plaza
      if (W.scene && !this.flotte) this.flotte = new Flotte(W.scene, W.modelle);
      const orte = e.orte || [[0, 0]], n = e.n || orte.length;
      for (let i = 0; i < n && this.flotte; i++) {
        const [mx, mz] = orte[i % orte.length], a = i * 2.399;
        const netz = { o: new THREE.Object3D(), lichter: [] };
        netz.o.position.set(mx + Math.cos(a) * 40, 70 + (i % 5) * 7, mz + Math.sin(a) * 40);
        this.drohnen.push({ art: 'skyhook', netz, zustand: 'kreisen', mitte: [mx, mz], fern: true, v: { x: 0, y: 0, z: 0 }, tempo: 16 + (i % 3) * 3, a, r: 40, nr: i });
      }
    } else if (e.was === 'figur') {
      if (this.figuren.length >= 6) return;   // bible: at most six bystanders at once
      const f = this._netz(figurNetz(e.farbe || 0x3a4a6a, W.leute, e.art, this.figuren.length)), [x, z, y] = e.ort;
      f.position.set(x, y || 0, z); f.rotation.y = e.blick || 0; this.figuren.push(f);
    }
  }

  // Day Shift (prologue): a Brask Bau building site on Plaza Street – they are building the festival stage
  _baustelle(e) {
    if (this.w.bauModelle && this.w.bauModelle.bauroboter) return this._baustelleModelle(e);
    const [cx, cz] = e.ort, d = e.dreh || 0, c = Math.cos(d), sn = Math.sin(d);
    const at = (u, v) => ({ x: cx + u * c - v * sn, z: cz + u * sn + v * c });
    const box = (u, v, w, h, t, mat, y = 0, koll = true) => { const p = at(u, v), m = this._netz(new THREE.Mesh(new THREE.BoxGeometry(w, h, t), mat)); m.position.set(p.x, y + h / 2, p.z); m.rotation.y = -d; if (koll) this._kasten(p.x, p.z, Math.max(w, t) / 2, y + h); return m; };
    const zaun = new THREE.MeshStandardMaterial({ color: 0xd8d8d0, roughness: 0.4, metalness: 0.6, transparent: true, opacity: 0.55 });
    const rot = new THREE.MeshStandardMaterial({ color: 0xc8261a, roughness: 0.5 }), stahl = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.7, metalness: 0.4 });
    const holz = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.9 }), grau = new THREE.MeshStandardMaterial({ color: 0x8c8c88, roughness: 0.9 });
    // fence on both sides, a gate at the north end
    for (let v = -26; v <= 26; v += 3.4) { box(-6.2, v, 0.1, 2.0, 3.3, zaun, 0, false); box(6.2, v, 0.1, 2.0, 3.3, zaun, 0, false); }
    // girder stacks, pallets, the mixer, scaffolding, the stage frame they are building
    for (let i = 0; i < 4; i++) box(-3.6, -14 + i * 0.01, 0.4, 0.4, 6, stahl, i * 0.42);
    box(3.8, -8, 1.2, 0.3, 1.2, holz); box(3.8, -6.2, 1.2, 0.3, 1.2, holz);
    const mp = at(3.5, 4), misch = this._netz(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.8, 12), new THREE.MeshStandardMaterial({ color: 0xe07a1a, roughness: 0.5 })));
    misch.position.set(mp.x, 1.6, mp.z); misch.rotation.z = Math.PI / 2.6; this._kasten(mp.x, mp.z, 1.1, 2.4); this.mischer = misch;
    for (const u of [-4.5, -1.5, 1.5, 4.5]) for (const y of [0, 3]) box(u, 14, 0.12, 3, 0.12, stahl, y, false);
    box(0, 14, 9.2, 0.2, 1.4, holz, 3); box(0, 14, 9.2, 0.2, 1.4, holz, 6);
    // crane: a tower and a jib that slowly turns, a pallet on the hook
    const kp = at(-4.2, 22), turm = this._netz(new THREE.Mesh(new THREE.BoxGeometry(1, 18, 1), BAU_GELB)); turm.position.set(kp.x, 9, kp.z); this._kasten(kp.x, kp.z, 0.6, 18);
    const ausleger = this._netz(new THREE.Group()); ausleger.position.set(kp.x, 18, kp.z);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(16, 0.6, 0.6), BAU_GELB); arm.position.x = 5; ausleger.add(arm);
    const seil = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 9, 4), BAU_DUNKEL); seil.position.set(10, -4.5, 0); ausleger.add(seil);
    const last = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 1.4), holz); last.position.set(10, -9.2, 0); ausleger.add(last);
    this.kran = ausleger;
    // site trailer with the red fire cabinet (the axe)
    box(-4.6, -20, 2.6, 2.6, 6, grau, 0);
    const sp = at(-3.25, -18.5), schrank = this._netz(new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.7), rot)); schrank.position.set(sp.x, 1.3, sp.z); schrank.rotation.y = -d; this.schrank = schrank;
    // the Brask Bau screen: an advert and the countdown to the Festival of Lights
    const tc = document.createElement('canvas'); tc.width = 512; tc.height = 256; const x = tc.getContext('2d');
    x.fillStyle = '#10161e'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#e6b422'; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.fillText('BRASK BAU', 256, 86);
    x.fillStyle = '#f0f0f0'; x.font = '28px sans-serif'; x.fillText('building tomorrow, today', 256, 130); x.fillStyle = '#ffb02e'; x.font = 'bold 30px sans-serif'; x.fillText('FESTIVAL OF LIGHTS · TONIGHT 20:00', 256, 200);
    const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace;
    const schirm = this._netz(new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide })));
    const bp = at(0, 26); schirm.position.set(bp.x, 5.5, bp.z); schirm.rotation.y = Math.PI - d; this.bauSchirm = { netz: schirm, c: tc, tex };
    box(-2.6, 26, 0.2, 4.2, 0.2, BAU_DUNKEL, 0, false); box(2.6, 26, 0.2, 4.2, 0.2, BAU_DUNKEL, 0, false);
    // construction robots at work: two carry a girder, one welds the stage frame, one feeds the mixer
    this.bauRobo = [[-1.8, -10, 'tragen'], [1.8, -10, 'tragen'], [-2.5, 12.6, 'schweissen'], [2.2, 4, 'mischen'], [2.6, 12.6, 'schweissen']].map(([u, v, art], i) => {
      const n = this._netz(bauroboterNetz(this.w.modelle)), p = at(u, v); n.position.set(p.x, 0, p.z); n.rotation.y = -d + (art === 'schweissen' ? 0 : Math.PI / 2);
      return { netz: n, art, u, v, ph: i * 1.3, at };
    });
    this.bauTraeger = box(0, -10, 0.3, 0.3, 4.6, stahl, 1.5, false);
  }

  // the site from modelle/baustelle.glb (werkzeuge/blender/baustelle.py): stylised, chunky, bevelled, Brask yellow
  _baustelleModelle(e) {
    const W = this.w, Mo = W.bauModelle, stoff = W.figurStoff;
    const [cx, cz] = e.ort, d = e.dreh || 0, c = Math.cos(d), sn = Math.sin(d);
    const at = (u, v) => ({ x: cx + u * c - v * sn, z: cz + u * sn + v * c });
    const setze = (n, u, v, rot = 0, koll = null) => {
      if (!Mo[n]) return null;
      const o = this._netz(alsObjekt(Mo[n], stoff)), p = at(u, v);
      o.position.set(p.x, 0, p.z); o.rotation.y = -d + rot;
      o.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
      if (koll) this._kasten(p.x, p.z, koll[0], koll[1]);
      return o;
    };
    const Q = Math.PI / 2;
    for (let v = -24.4; v <= 24.4; v += 3.2) { setze('zaun', -6.3, v, Q); setze('zaun', 6.3, v, Q); }
    for (const u of [-4.8, -1.6, 1.6, 4.8]) setze('zaun', u, 27.8, 0);
    setze('bauwagen', -4.2, -19, Q, [1.4, 2.8]);
    setze('geruest', 4.7, -2, -Q, [0.8, 9]);
    setze('buehne', 0, 16.5, Math.PI, [3.5, 1.1]);
    const kran = setze('kran', -4.6, 24, 0, [1.5, 22]);
    this.kran = kran && (kran.teil.ausleger || null);
    setze('traeger', -3.7, -10, Q, [0.6, 0.6]); setze('traeger', 3.9, -13, Q, [0.6, 0.6]);
    setze('kabeltrommel', 4.0, -7.5, 0.3, [0.6, 1.2]); setze('kabeltrommel', 4.4, 7, -0.4, [0.6, 1.2]);
    setze('dixi', 4.9, -22, -Q, [0.7, 2.4]); setze('schubkarre', 2.6, -4.5, 0.6); setze('schubkarre', -3.2, 9, -0.9);
    setze('kiste', -3.9, 2, 0.2); setze('kiste', 3.7, 10, -0.3); setze('kiste', -2.2, -15.5, 1.2);
    for (const [u, v] of [[-2.8, -25.6], [-1, -25.6], [1, -25.6], [2.8, -25.6], [-2.4, 25.6], [2.4, 25.6]]) setze('bake', u, v, 0);
    for (const [u, v] of [[-1.4, -6], [1.6, -8.5], [0.2, 5.5], [-2.5, 11], [2.0, 21], [-0.8, -22]]) setze('pylon', u, v, v);
    const mi = setze('mischer', 3.5, 4, -Q, [0.9, 2]);
    this.mischer = mi && (mi.teil.trommel || null);
    this.schrank = null;
    this.baken = this.netze.filter((n) => n.name === 'bake');
    // the Brask Bau screen over the far end: the advert and the countdown
    const tc = document.createElement('canvas'); tc.width = 512; tc.height = 256; const x = tc.getContext('2d');
    x.fillStyle = '#20242b'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#f2b82a'; x.fillRect(0, 0, 512, 18); x.fillRect(0, 238, 512, 18);
    x.font = 'bold 60px sans-serif'; x.textAlign = 'center'; x.fillText('BRASK BAU', 256, 98);
    x.fillStyle = '#f4f4f0'; x.font = 'italic 30px sans-serif'; x.fillText('building tomorrow, today', 256, 142); x.fillStyle = '#2fe0d0'; x.font = 'bold 30px sans-serif'; x.fillText('FESTIVAL OF LIGHTS · TONIGHT 20:00', 256, 204);
    const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace;
    const schirm = this._netz(new THREE.Mesh(new THREE.PlaneGeometry(7, 3.5), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide })));
    const bp = at(0, 20.2); schirm.position.set(bp.x, 10.2, bp.z); schirm.rotation.y = Math.PI - d; this.bauSchirm = { netz: schirm, c: tc, tex };
    // the worker robots (their own model: compact, hard-hat head, teal visor)
    this.bauRobo = [[-1.8, -10, 'tragen'], [1.8, -10, 'tragen'], [-2.5, 12.2, 'schweissen'], [2.3, 4, 'mischen'], [2.6, 12.2, 'schweissen']].map(([u, v, art], i) => {
      const n = this._netz(new THREE.Group()), o = alsObjekt(Mo.bauroboter, stoff); n.add(o);
      o.traverse((q) => { if (q.isMesh) q.castShadow = true; });
      const p = at(u, v); n.position.set(p.x, 0, p.z); n.rotation.y = -d + (art === 'schweissen' ? Math.PI : art === 'mischen' ? -Math.PI / 2 : Math.PI / 2);
      const visier = { material: { color: { setHex: (h) => { o.traverse((q) => { if (q.isMesh && q.material && q.material.toneMapped === false) { q.material = q.material.clone(); q.material.color.setHex(h); } }); } } } };
      n.userData = { kopf: o.teil.kopf || o, visier, armL: o.teil.arm_l || new THREE.Group(), armR: o.teil.arm_r || new THREE.Group() };
      return { netz: n, art, u, v, ph: i * 1.3, at };
    });
    if (Mo.traeger) { this.bauTraeger = this._netz(alsObjekt(Mo.traeger, stoff)); this.bauTraeger.scale.set(0.55, 0.45, 0.45); }
  }

  bauSchirmText(zeilen, farbe = '#ff7a2a') {
    const B = this.bauSchirm; if (!B) return;
    const x = B.c.getContext('2d'); x.fillStyle = '#10161e'; x.fillRect(0, 0, 512, 256); x.fillStyle = farbe; x.font = 'bold 40px sans-serif'; x.textAlign = 'center';
    zeilen.forEach((t, i) => x.fillText(t, 256, 100 + i * 60)); B.tex.needsUpdate = true;
  }

  _striche(e) {
    const W = this.w, teile = W.teile || [], st = teile.find((t) => t.art === 'strasse' && t.name === e.strasse);
    const strich = (x, y, z, nx, nz) => {
      const m = this._netz(new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.5), new THREE.MeshBasicMaterial({ color: ORANGE, toneMapped: false })));
      m.position.set(x + nx * 0.06, y + 1.35, z + nz * 0.06); m.rotation.y = Math.atan2(nx, nz);
    };
    // the tenement's own front door has one (bible: "his own house has one")
    for (const b of W.innen || []) if (b.lot) {
      // the front wall is the +v side of the lot; the door sits at u = 0, the stroke just right of it
      const L = b.lot, c = Math.cos(L.dreh), sn = Math.sin(L.dreh), u = 1.05, v = L.d / 2 + 0.2;
      strich(L.x + u * c - v * sn, 0, L.z + u * sn + v * c, -sn, c);
    }
    if (!st) return;
    let n = 0;
    for (const h of teile) {
      if (h.art !== 'haus') continue;
      // nearest point of the street to the house
      let best = null;
      for (let i = 0; i + 1 < st.punkte.length; i++) {
        const P = st.punkte[i], Q = st.punkte[i + 1], dx = Q.x - P.x, dz = Q.z - P.z, L = dx * dx + dz * dz;
        const u = Math.max(0, Math.min(1, ((h.cx - P.x) * dx + (h.cz - P.z) * dz) / L)), px = P.x + dx * u, pz = P.z + dz * u, d = Math.hypot(px - h.cx, pz - h.cz);
        if (!best || d < best.d) best = { d, px, pz };
      }
      if (!best || best.d > Math.max(h.w, h.d) / 2 + st.breite / 2 + 6) continue;
      if (((n++ * 0.618) % 1) > (e.anteil || 0.6)) continue;   // not every house is marked
      const nx = (best.px - h.cx) / best.d, nz = (best.pz - h.cz) / best.d;
      // walk from the centre toward the street until we leave the house box
      const c = Math.cos(h.dreh || 0), s = Math.sin(h.dreh || 0);
      let t = 0; for (; t < 40; t += 0.25) { const rx = nx * t, rz = nz * t, u = rx * c + rz * s, v = -rx * s + rz * c; if (Math.abs(u) > h.w / 2 || Math.abs(v) > h.d / 2) break; }
      strich(h.cx + nx * t, 0, h.cz + nz * t, nx, nz);
    }
  }

  _laternen(e) {
    const [cx, cz] = e.ort, n = e.n || 120, r = e.r || 24;
    const geo = new THREE.CylinderGeometry(0.18, 0.22, 0.34, 8);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffd8a0, emissive: 0xffa040, emissiveIntensity: 1.6, roughness: 0.9 });
    const im = this._netz(new THREE.InstancedMesh(geo, mat, n)), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = i * 2.399, d = Math.sqrt((i + 0.5) / n) * r;
      o.position.set(cx + Math.cos(a) * d, 0.12, cz + Math.sin(a) * d);
      o.rotation.set(Math.PI / 2 * ((i * 7) % 3 === 0 ? 1 : 0.1), a, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  }

  schritt(dt) {
    const W = this.w;
    this.zeit += dt;
    // the building site at work: robots carry, weld, feed the mixer; the crane turns, the drum spins
    if (this.bauRobo) {
      for (const B of this.bauRobo) {
        if (B.weg) continue;
        const u = B.netz.userData; B.ph += dt;
        if (B.starrt > 0) { B.starrt -= dt; u.kopf.rotation.y = Math.min(1.2, u.kopf.rotation.y + dt * 2); if (B.starrt <= 0) u.visier.material.color.setHex(0x46d2ff); continue; }
        u.kopf.rotation.y *= 0.9;
        if (B.art === 'tragen') { const v = B.v + Math.sin(B.ph * 0.35) * 6, p = B.at(B.u, v); B.netz.position.set(p.x, Math.abs(Math.sin(B.ph * 4)) * 0.05, p.z); u.armL.rotation.x = u.armR.rotation.x = -1.4; }
        else if (B.art === 'schweissen') { u.armR.rotation.x = -1.2 + Math.sin(B.ph * 3) * 0.1; if (W.schuss && Math.random() < 0.6) { const p = B.netz.position; _a.set(p.x + Math.sin(B.netz.rotation.y) * 0.8, 1.6, p.z + Math.cos(B.netz.rotation.y) * 0.8); W.schuss.funkenWurf(_a, { x: 0, y: 0.5, z: 0 }, 3, [0.7, 0.85, 1.0], 3); } }
        else { u.armL.rotation.x = u.armR.rotation.x = -0.8 + Math.sin(B.ph * 2) * 0.5; }
      }
      if (this.bauTraeger && this.bauRobo[0] && !this.bauRobo[0].weg) { const p = this.bauRobo[0].netz.position, q = this.bauRobo[1].netz.position; this.bauTraeger.position.set((p.x + q.x) / 2, 1.75, (p.z + q.z) / 2); this.bauTraeger.rotation.y = Math.atan2(q.x - p.x, q.z - p.z) + Math.PI / 2; }
      else if (this.bauTraeger && this.bauRobo[0] && this.bauRobo[0].weg && this.bauTraeger.position.y > 0.1) { this.bauTraeger.position.y = 0.1; }   // dropped when the carrier malfunctions
      if (this.kran) this.kran.rotation.y += dt * 0.12;
      if (this.baken) { const an = Math.sin(this.zeit * 5) > 0; for (const b of this.baken) b.traverse((q) => { if (q.isMesh && q.material && q.material.toneMapped === false) q.visible = an; }); }
      if (this.mischer && !this.mischerAus) this.mischer.rotation.y += dt * 1.5;
    }
    // rescue moments: fire and smoke at the car; standing right next to it pulls the person out (about two seconds)
    for (let i = this.rettungen.length - 1; i >= 0; i--) {
      const R = this.rettungen[i]; R.t += dt;
      if (!R.fertig) {
        if (W.schuss && Math.random() < 0.5) { _a.set(R.x + (Math.random() - 0.5) * 2, 1.3, R.z + (Math.random() - 0.5) * 1.2); W.schuss.funkenWurf(_a, { x: 0, y: 1, z: 0 }, 2, [1.0, 0.5, 0.12], 2.5); }
        if (Math.random() < dt * 2.5) this._rauch.knall(_a.set(R.x, 2.2, R.z), 0.6, { blitz: false, n: 1, dauer: 2.5 });
        R.auto.userData.glut.scale.setScalar(1.1 + Math.sin(this.zeit * 9) * 0.15);
        const k = W.spieler && W.spieler.k, nah = k && Math.hypot(k.x - R.f.position.x, k.z - R.f.position.z) < 2.8;
        R.zieh = nah ? R.zieh + dt : Math.max(0, R.zieh - dt * 0.5);
        if (W.rettungLauf) W.rettungLauf(nah ? Math.min(1, R.zieh / 1.8) : null);
        if (R.zieh >= 1.8) {
          R.fertig = true; const u = R.f.userData; u.hocke(false);
          u.fort = { ziel: { x: R.x + (Math.random() - 0.5) * 40, z: R.z + 30 + Math.random() * 20 }, tempo: 3.6, sicher: true };
          if (W.gerettet) W.gerettet();
        }
      }
      if (R.t > 90) { this.w.scene.remove(R.auto); this.rettungen.splice(i, 1); }
    }
    this._invasion(dt);
    // people being led away walk with their escort; freed ones run back and crouch again
    for (const f of this.leute) {
      const u = f.userData, z = u.fort;
      if (!z) continue;
      const dx = z.ziel.x - f.position.x, dz = z.ziel.z - f.position.z, l = Math.hypot(dx, dz), v = z.tempo * dt;
      if (l <= v) { f.position.x = z.ziel.x; f.position.z = z.ziel.z; f.position.y = 0; u.gehe(0); if (z.heim) { u.fort = null; u.hocke(true); f.rotation.y = u.platz.gier; } else if (z.sicher && this._weit(f.position)) { u.fort = null; u.weg = true; f.visible = false; } continue; }
      f.position.x += dx / l * v; f.position.z += dz / l * v; f.rotation.y = Math.atan2(dx, dz);
      f.position.y = Math.abs(Math.sin(this.zeit * z.tempo * 4)) * 0.05; u.gehe(Math.sin(this.zeit * z.tempo * 4) * 0.6);
    }
    if (this.kastenListe) for (const k of this.kastenListe.values()) {
      const u = k.netz.userData;
      if (k.zustand === 'aus') { const p = 0.5 + 0.5 * Math.sin(this.zeit * 4); u.ring.material.opacity = 0.25 + 0.45 * p; u.ring.scale.setScalar(1 + p * 0.25); }
      if (k.wirkung && k.wirkung.userData.rot) k.wirkung.userData.rot.visible = Math.sin(this.zeit * 6) > -0.6;
    }
    if (this.flakbild) this.flakbild.schritt(dt);
    if (this.gischtBild) this.gischtBild.schritt(dt);
    for (let i = this.truemmer.length - 1; i >= 0; i--) {
      const q = this.truemmer[i]; q.v.y -= 9.8 * dt; q.m.position.addScaledVector(q.v, dt);
      q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt;
      if (W.schuss && Math.random() < 0.5) W.schuss.funkenWurf(q.m.position, { x: 0, y: 1, z: 0 }, 1, [1.0, 0.5, 0.15], 2);
      if (q.m.position.y < 0) {
        if (q.m.position.z > 215) this._gischt.knall(q.m.position, 0.5, { blitz: false, n: 2, saeule: true, dauer: 1.4 });
        W.scene.remove(q.m); const k = this.netze.indexOf(q.m); if (k >= 0) this.netze.splice(k, 1); this.truemmer.splice(i, 1);
      }
    }
    for (let i = this.spuren.length - 1; i >= 0; i--) {
      const q = this.spuren[i]; q.t += dt;
      const f = q.t / q.dauer;
      if (f >= 1) { if (q.knall) this._knall(q.nach); W.scene.remove(q.m); const k = this.netze.indexOf(q.m); if (k >= 0) this.netze.splice(k, 1); this.spuren.splice(i, 1); continue; }
      q.m.position.lerpVectors(q.von, q.nach, f);
    }
    for (let i = this.laufend.length - 1; i >= 0; i--) {
      const l = this.laufend[i]; l.t += dt;
      if (l.art === 'rueckzug') {
        // after 7 s the stragglers are gone (out of the player's way; they are not counted as kills)
        if ((l.t += dt) < 7) continue;
        for (const g of l.gs) if (g.leben > 0 && W.entferne) W.entferne(g);
        this.laufend.splice(i, 1); continue;
      }
      if (l.art === 'fall') {
        const f = Math.min(1, l.t / l.dauer), k = l.k;
        k.position.set(l.x - 30 * (1 - f), 90 * (1 - f * f) - 0.35 * f, l.z - 60 * (1 - f));
        if (W.schuss && Math.random() < 0.8) W.schuss.funkenWurf(k.position, { x: 0.3, y: 1, z: 0.6 }, 2, [1.0, 0.5, 0.15], 4);
        if (f >= 1) {
          this._kasten(l.x, l.z, 0.8, 1.6);
          this._rauch.knall(_a.set(l.x, 1.2, l.z), 2.2, { n: 6 });
          if (W.schuss) for (let q = 0; q < 3; q++) W.schuss.funkenWurf(k.position, { x: 0, y: 1, z: 0 }, 30, [1.0, 0.6, 0.2], 10);
          if (W.klang) W.klang.explosion(Math.hypot(l.x - W.spieler.k.x, l.z - W.spieler.k.z) / 30, 0.8);
          if (W.spieler) W.spieler.beben = Math.min(1.6, (W.spieler.beben || 0) + 0.6);
          if (W.sag) W.sag('', '*A car alarm starts wailing.*');
          this.laufend.splice(i, 1);
        }
      } else if (l.art === 'flak') {
        // the city answers: tracers from the quay, now and then a drone goes down
        for (const G of l.geschuetze || []) { const u = G.userData; if (u.blitz.visible && (u.rueck -= dt) <= 0) u.blitz.visible = false; u.rohr.position.z = -Math.max(0, u.rueck) * 3; }
        if (l.ende) { this.laufend.splice(i, 1); continue; }
        l.takt -= dt;
        const ziele = this.drohnen.filter((d) => d.zustand !== 'faellt');
        if (l.takt <= 0 && ziele.length) {
          l.takt = 0.12;
          const gi = Math.floor(Math.random() * l.orte.length), [x, z, y] = l.orte[gi], d = ziele[Math.floor(Math.random() * ziele.length)];
          const G = l.geschuetze && l.geschuetze[gi];
          if (G) {   // turn to the target, kick back, flash
            const u = G.userData, tp = d.netz.o.position, dx = tp.x - G.position.x, dz = tp.z - G.position.z;
            u.dreh.rotation.y = Math.atan2(dx, dz); u.rohr.rotation.x = -Math.atan2(tp.y - G.position.y - 1.5, Math.hypot(dx, dz));
            u.rueck = 0.08; u.blitz.visible = true; u.blitz.scale.setScalar(0.7 + Math.random() * 0.6);
          }
          // Skyhooks fall on a fixed beat (the radio counts them); escort drones are easier and go down in between
          const p = d.netz.o.position, klein = d.art === 'drohne', ab = klein
            ? l.dGetroffen < l.drohnen && l.t > (l.erst || 3) + 1.5 + l.dGetroffen * (l.dAbstand || 2.5)
            : l.getroffen < l.treffer && l.t > (l.zeiten ? l.zeiten[l.getroffen] : (l.erst || 3) + l.getroffen * (l.abstand || 3.5));
          if (G) { G.userData.blitz.getWorldPosition(_a); } else _a.set(x, y || 2, z);
          _b.set(p.x + (ab ? 0 : (Math.random() - 0.5) * 30), p.y + (ab ? 0 : (Math.random() - 0.3) * 20), p.z + (ab ? 0 : (Math.random() - 0.5) * 30));
          this._spur(_a, _b, SPUR_STOFF, 320, !ab && Math.random() < (l.knalle || 0));
          if (W.schuss && Math.random() < 0.3) W.schuss.funkenWurf(_a, { x: 0, y: 1, z: 0 }, 4, [1.0, 0.8, 0.4], 6);
          if (W.klang && W.klang.flak && Math.random() < 0.35 && W.spieler) W.klang.flak(Math.hypot(x - W.spieler.k.x, z - W.spieler.k.z));
          if (ab) { if (klein) l.dGetroffen++; else l.getroffen++; this._drohneWeg(d); }
        }
      } else if (l.art === 'polizei') {
        const o = l.o, dx = l.halt.x - o.position.x, dz = l.halt.z - o.position.z, d = Math.hypot(dx, dz), u = o.userData;
        // running in on foot: legs and arms swing; there: stand, both hands on the pistol, aim
        if (d > 0.5) {
          const v = Math.min(d, l.tempo * dt); o.position.x += dx / d * v; o.position.z += dz / d * v; o.rotation.y = Math.atan2(-dx, -dz);
          l.ph += dt * l.tempo * 2.2; const sw = Math.sin(l.ph) * 0.8;
          u.renne(sw); o.position.y = Math.abs(Math.cos(l.ph)) * 0.06;
        } else {
          u.ziele(); o.position.y = 0;
          if (l.ziel) o.rotation.y = Math.atan2(o.position.x - l.ziel.k.x, o.position.z - l.ziel.k.z);
        }
        const an = Math.floor(this.zeit * 6) % 2 === 0;
        u.licht.material.color.setHex(an ? 0x3060ff : 0xff3030);
        if (W.klang && W.klang.polizei && W.spieler) W.klang.polizei(true, Math.min(1, Math.hypot(o.position.x - W.spieler.k.x, o.position.z - W.spieler.k.z) / 120));
        if (l.geleit && d <= 0.5) { if (this._weit(o.position)) { o.visible = false; o.userData.weg = true; this.laufend.splice(i, 1); } continue; }   // gone with the people, out of sight
        // parked: the officers fire at the nearest robot
        l.takt -= dt;
        if (!l.geleit && d <= 0.5 && l.takt <= 0 && W.gegner) {
          l.takt = 0.55 + Math.random() * 0.4;
          let ziel = null, best = 60;
          for (const g of W.gegner()) { if (g.leben <= 0) continue; const w = Math.hypot(g.k.x - o.position.x, g.k.z - o.position.z); if (w < best) { best = w; ziel = g; } }
          l.ziel = ziel;
          if (ziel) {
            _a.set(o.position.x, 1.45, o.position.z); _b.set(ziel.k.x, ziel.k.y + ziel.a.h * 0.6, ziel.k.z);
            this._spur(_a, _b, SPUR_BLAU, 260);
            if (W.treffe) W.treffe(ziel, 45);
            if (W.klang && W.spieler) W.klang.roboSchuss(Math.hypot(o.position.x - W.spieler.k.x, o.position.z - W.spieler.k.z));
          }
        }
      } else if (l.art === 'funken') {
        if (l.t > l.dauer) { this.laufend.splice(i, 1); continue; }
        if (W.schuss && Math.random() < 0.35) { _a.set(l.ort[0], l.ort[2] || 1.2, l.ort[1]); W.schuss.funkenWurf(_a, { x: 0, y: 0.6, z: 0 }, 6 + Math.floor(Math.random() * 10), l.farbe, 8); }
      } else if (l.art === 'aussteigen') {
        // the passenger appears at the door after 'ab' seconds and runs off; gone once there
        if (l.t < l.ab) continue;
        const f = l.f, u = f.userData;
        if (!f.visible && !u.weg) { f.visible = true; u.hocke(false); u.fort = { ziel: l.ziel, tempo: l.tempo, sicher: true }; }
        if (u.weg || !u.fort) this.laufend.splice(i, 1);
      } else if (l.art === 'klopfen') {
        // bible: the Walker is polite – that is scarier than force
        if (!l.a && l.t > 0.2) { l.a = true; if (W.sag) W.sag('laeufer', '*Knock. Knock. Knock.*'); if (W.klang && W.klang.blech) W.klang.blech(0.4, false); }
        if (!l.b && l.t > 3.2) { l.b = true; if (W.sag) W.sag('laeufer', 'Please open the door. This building is being secured.'); }
        if (l.t > 3.4 || l.g.leben <= 0 || l.g.getroffen > 0) { l.g.fest = false; l.g.wacht = false; l.g.drehFix = false; this.laufend.splice(i, 1); }
      }
    }
  }

  // the giant wades closer, the drones fly in formation (then circle over the plaza, or leave)
  _invasion(dt) {
    const W = this.w, t = this.zeit;
    const r = this.riese;
    if (r) {
      const u = r.userData;
      if (r.position.z > u.ziel) r.position.z -= 1.6 * dt;
      r.position.y = -6 + Math.sin(t * 0.7) * 1.2;
      const ax = u.achse || 'x'; u.la.rotation[ax] = Math.sin(t * 0.7) * 0.15; u.ra.rotation[ax] = -Math.sin(t * 0.7) * 0.15;
      const an = Math.sin(t * 3) > 0.3; for (const l of u.lichter) l.visible = an;
      u.kern.scale.setScalar(1 + Math.sin(t * 2) * 0.12);
    }
    for (let i = this.drohnen.length - 1; i >= 0; i--) {
      const d = this.drohnen[i], o = d.netz.o, p = o.position;
      let zx, zy, zz;
      if (d.zustand === 'faellt') {
        d.v.y -= 9.8 * dt; p.x += d.v.x * dt; p.y += d.v.y * dt; p.z += d.v.z * dt;
        o.rotation.z += d.dreh * dt; o.rotation.x += d.dreh * 0.5 * dt;
        const gross = d.art === 'drohne' ? 0.45 : 1;
        if (W.schuss && Math.random() < 0.9) W.schuss.funkenWurf(p, { x: 0, y: 1, z: 0 }, 3, [1.0, 0.45, 0.1], 5);
        if ((d.rauchUhr -= dt) <= 0) { d.rauchUhr = 0.09 / gross; this._rauch.knall(p, 0.75 * gross, { blitz: false, n: 1, dauer: 3.2 }); }   // black trail
        if (gross === 1 && (d.knallUhr -= dt) <= 0) { d.knallUhr = 0.45 + Math.random() * 0.4; _a.set(p.x + (Math.random() - 0.5) * 6, p.y + (Math.random() - 0.5) * 3, p.z + (Math.random() - 0.5) * 6); this._rauch.knall(_a, 1.1, { n: 3 }); }
        if (p.y < 0) {
          if (p.z > 215) {   // into the harbour: a column of spray, a ring of foam
            this._gischt.knall(_a.set(p.x, 0.5, p.z), 1.4 * gross, { blitz: false, n: 6, saeule: true, dauer: 2 });
            this._gischt.knall(_a.set(p.x, 0.4, p.z), 1.2 * gross, { blitz: false, n: 5, dauer: 2.6 });
            if (W.schuss) W.schuss.funkenWurf(p, { x: 0, y: 1, z: 0 }, 40, [0.8, 0.9, 1.0], 16);
          } else {           // on land: one more blast
            this._rauch.knall(_a.set(p.x, 1.5, p.z), 2.4 * gross, { n: 6 });
            if (W.schuss) W.schuss.funkenWurf(p, { x: 0, y: 1, z: 0 }, 40, [1.0, 0.6, 0.2], 14);
          }
          if (W.klang && W.spieler && gross === 1) W.klang.explosion(p.distanceTo(_b.set(W.spieler.k.x, 1.6, W.spieler.k.z)) / 18, 1.2);
          W.scene.remove(o); this.drohnen.splice(i, 1);
        }
        continue;
      }
      if (d.zustand === 'anflug') { zx = d.ziel.x; zy = d.ziel.y; zz = d.ziel.z; }
      else if (d.zustand === 'kreisen') { const a = d.a + t * 0.12, rr = d.fern ? 35 + (d.nr % 4) * 12 : 20 + d.r * 0.4; zx = d.mitte[0] + Math.cos(a) * rr; zz = d.mitte[1] + Math.sin(a) * rr; zy = (d.fern ? 70 : 45) + (d.nr % 5) * 7; }
      else { zx = p.x + (p.x - 0) * 0.2; zy = 110; zz = 900; }
      const dx = zx - p.x, dy = zy - p.y, dz = zz - p.z, l = Math.hypot(dx, dy, dz);
      if (d.zustand === 'abzug' && p.z > 800) { W.scene.remove(o); this.drohnen.splice(i, 1); continue; }
      const v = Math.min(l, d.tempo * dt);
      if (l > 0.01) { d.v.x = dx / l * d.tempo; d.v.z = dz / l * d.tempo; p.x += dx / l * v; p.y += dy / l * v; p.z += dz / l * v; }
      // nose into the flight direction, a slight bank
      if (Math.hypot(dx, dz) > 1) { const g = Math.atan2(dx, dz); o.rotation.set(0, g + Math.PI, 0); o.rotateX(0.12); }
    }
    if (this.flotte) this.flotte.zeichne(this.drohnen, t, W.spieler && W.spieler.k);
  }
}
