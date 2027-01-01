// The camera in the game (rules: fotos.js): the phone's CAMERA app raises a viewfinder, one walks and looks as always, a click
// or [F] takes the picture, J or the right button puts the camera away. The Brooklyn Signal buys on the spot; a good one shows
// a little later on the paper's screen outside Fire Station 9.
import * as THREE from 'three';
import { Fotos, MOTIVE, GUT } from './fotos.js';
import { ORTE as WAENDE } from './wandkunstspiel.js';
import { belohne } from './geld.js';

export const SPEICHER = 'fotos';
const AUSHANG = 45;                      // seconds from the sale to the city screen
const SCHIRM = [47.5, 36, -0.5];         // x, z, turn of the screen
// fixed motifs: [motif, x, height, z]
const FEST = [['manhattan', 485, 130, -414], ['manhattan', 297, 120, -633], ['bruecke', 389, 60, -167], ['wache', 43, 5, 44], ['bank', -18.9, 5, -57]];
const SZENEN = new Set(['dieb', 'musiker', 'auktion', 'haendler', 'brieftasche', 'hund', 'kind', 'wagen', 'automat']);
const _v = new THREE.Vector3(), _k = new THREE.Vector3(), _d = new THREE.Vector3();
const c = (n) => `${n} ₵`;

export class Fotospiel extends Fotos {
  // o: the open world (offenspiel.js)
  constructor(o) { super(o.d.merk.hol(SPEICHER)); this.o = o; this.an = false; this.frei = 0; this.aushang = null; this.schirm = null; this.neu = this.album.find((f) => f.sterne >= GUT) || null; }
  auf() {
    if (this.an || this.o.d.lauf.art !== 'offen' || this.o.unterwelt?.pit?.drin) return;
    this.an = true; document.body.classList.add('of-foto'); this.frei = 0.3;
    const e = document.createElement('div'); e.id = 'of-sucher'; const h = this.o.d.handy;
    e.innerHTML = `<i></i><b>THE BROOKLYN SIGNAL</b><p>${h ? 'Fire: take the picture · PHONE: put away' : `Click or ${this.o.d.taste('schau')}: take the picture · J: put away`}</p><output></output><span></span>`;
    document.body.append(e); this.e = e;
  }
  zu() { if (!this.an) return; this.an = false; document.body.classList.remove('of-foto'); this.e.remove(); }
  // before the player moves; the camera has the buttons, the weapons stay down
  vor(druck) {
    const e = this.o.d.eingabe, schuss = e.feuer || druck, weg = e.war('telefon') || e.war('rechts');
    e.feuer = false; e.zweit = false; for (const t of ['kraft', 'super', 'nahkampf', 'spray', 'nachladen', 'schau']) e.war(t);
    if (weg) this.zu(); else if (schuss && this.frei <= 0) this.knips();
  }
  // what is in the frame right now
  sicht() {
    const o = this.o, d = o.d, cam = d.kamera, raum = d.raum, aus = [];
    cam.updateMatrixWorld(); _k.setFromMatrixPosition(cam.matrixWorld);
    // dick: how much of the thing itself may be in the way of the ray to its middle
    const da = (motiv, x, y, z, dick = 2) => {
      _v.set(x, y, z); const l = _v.distanceTo(_k); if (l > MOTIVE[motiv].weit) return;
      _d.copy(_v).sub(_k).divideScalar(l || 1);
      // the unseen walls at the edge of the map (kasten.rand) do not hide anything
      for (let ab = 0; ab < Math.min(l - dick, 120);) {
        const h = raum.strahl(_k.x + _d.x * ab, _k.y + _d.y * ab, _k.z + _d.z * ab, _d.x, _d.y, _d.z, Math.min(l - dick, 120) - ab); if (!h) break;
        if (!h.kasten.rand) return; ab += h.t + 1.5;
      }
      _v.project(cam); if (_v.z < 1 && Math.abs(_v.x) < 0.8 && Math.abs(_v.y) < 0.8) aus.push({ motiv, x: _v.x, y: _v.y, d: l });
    };
    for (const [m, x, y, z] of FEST) da(m, x, y, z, m === 'wache' || m === 'bank' ? 8 : 2);
    for (const id of Object.keys(o.kunst?.werke || {})) { const p = WAENDE[id]?.p; if (p) da('wandbild', p.x, p.y, p.z, 0.6); }
    for (const g of d.gefecht.schlacht.gegner) if (g.leben > 0) da(g.a.hollow ? 'hollow' : 'aegis', g.k.x, g.k.y + (g.a.h || 1.8) / 2, g.k.z, 1);
    for (const s of d.gefecht.landungen.schiffe) da('carrier', s.x, s.y, s.z, 6);
    const q = o.strasse?.jetzt;
    if (q) {
      const m = q.art === 'unfall' || q.art === 'aegis' ? 'unfall' : q.art === 'foto' ? 'hollow' : q.art === 'riss' ? 'riss' : q.art === 'roboter' ? 'aegis' : SZENEN.has(q.art) ? 'szene' : null;
      if (m && q.art !== 'foto') da(m, q.ort[0], o.boden(...q.ort) + 1, q.ort[1], 1.5);
      if (q.art === 'foto' && !q.dran) { const n = aus.length; da('hollow', q.ort[0], o.boden(...q.ort) + 0.4, q.ort[1], 1); if (aus.length > n) aus[n].fuchs = true; }
    }
    const R = d.spiel.riss;
    if (R?.netz.visible) { _v.copy(R.dir).multiplyScalar(1000).add(_k); da('riss', _v.x, _v.y, _v.z); }
    return aus;
  }
  knips() {
    const o = this.o, d = o.d, sicht = this.sicht(); this.frei = 1.2;
    d.klang.tick(); this.e.classList.remove('blitz'); void this.e.offsetWidth; this.e.classList.add('blitz');
    // the fox of the street event: the Daily Pulse pays its own price for it (strassespiel.js)
    if (sicht.some((s) => s.fuchs)) { o.strasse.getan(); return; }
    const w = this.werte(sicht);
    if (!w) return this._sag('Nothing the paper would print', '');
    if (!w.lohn) return this._sag(w.name, 'The Signal already has that one');
    this.verkaufe(w, this._bild()); belohne(o.handel.s, w.lohn); o.handel.sichere(); d.klang.sammeln(); this.sichere();
    this._sag(`${w.name} ${'★'.repeat(w.sterne)}`, `Sold for ${c(w.lohn)}`);
    if (w.sterne >= GUT) this.aushang = { f: this.album[0], t: AUSHANG };
  }
  _sag(titel, unter) { this.e.querySelector('output').innerHTML = `<b>${titel}</b>${unter}`; this.textUhr = 3; }
  // the picture as it is on the screen, small (drawn again so that the buffer is still there)
  _bild() {
    const e = document.createElement('canvas'); e.width = 320; e.height = 200;
    this.o.d.bild.zeichne(0); const q = document.getElementById('bild'), s = Math.max(320 / q.width, 200 / q.height);
    e.getContext('2d').drawImage(q, (320 - q.width * s) / 2, (200 - q.height * s) / 2, q.width * s, q.height * s);
    return e.toDataURL('image/webp', 0.7);
  }
  sichere() { this.o.d.merk.setz(SPEICHER, JSON.stringify(this.stand())); }
  // every picture of the open world
  schritt(dt) {
    this.uhr += dt; this.frei -= dt;
    if (this.an) { if (this.o.d.lauf.art !== 'offen' || this.o.d.lauf.tot) this.zu(); else if (this.textUhr > 0 && (this.textUhr -= dt) <= 0) this.e.querySelector('output').textContent = ''; }
    const a = this.aushang;
    if (a && (a.t -= dt) <= 0) { this.aushang = null; this.neu = a.f; if (this.schirm) this.o.bild.weg(this.schirm); this.schirm = null; this.o.d.anzeige.hinweis('Your photo is on the Signal screen at Station 9', 3.4); }
    if (this.neu && !(this.schirm && this.o.bild.dinge.includes(this.schirm))) this._haengAuf(this.neu);
  }
  _haengAuf(f) {
    const B = this.o.bild, e = document.createElement('canvas'); e.width = 512; e.height = 400; const g = e.getContext('2d');
    const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace;
    g.fillStyle = '#151a2c'; g.fillRect(0, 0, 512, 400); g.fillStyle = '#f5e9d3'; g.textAlign = 'center'; g.font = '900 34px sans-serif'; g.fillText('THE BROOKLYN SIGNAL', 256, 46);
    g.font = 'bold 26px sans-serif'; g.fillStyle = '#ffbe1a'; g.fillText(`${MOTIVE[f.motiv].name} ${'★'.repeat(f.sterne)}`, 256, 382);
    const bild = new Image(); bild.onload = () => { g.drawImage(bild, 16, 64, 480, 286); t.needsUpdate = true; }; bild.src = f.bild;
    const o = new THREE.Group(), rahmen = new THREE.MeshStandardMaterial({ color: '#2a2e3a', roughness: 0.5, metalness: 0.4 });
    const kasten = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.52, 0.12), rahmen), fuss = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1, 0.1), rahmen);
    kasten.position.y = 1.72; fuss.position.y = 0.5;
    const flaeche = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.39), new THREE.MeshBasicMaterial({ map: t })); flaeche.position.set(0, 1.72, 0.065);
    o.add(kasten, fuss, flaeche); B.ort(o, SCHIRM[0], SCHIRM[1], SCHIRM[2]);
    const q = B._dazu(o, null, 'foto'); q.eigen = true; q.ende = () => t.dispose(); this.schirm = q;
  }
}
