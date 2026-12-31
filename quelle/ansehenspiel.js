// The standing with the groups (ansehen.js) in the free city, without any bar: residents greet or keep away (volk.js), somebody
// says something in passing, chalk drawings for the hero appear on the pavement, Nora pours a coffee. Prices: handel.js;
// scanning robots: offenspiel.js.
import * as THREE from 'three';
import { Ansehen, GRUPPEN, SAETZE, STUFE } from './ansehen.js';

export const SPEICHER = 'ansehen';
const PAUSE = 75, ERST = 20, NAH = 8;
// pavement drawings: [x, z, turn, from which standing with the residents or the artists]
const BILDER = [[53, 26.5, -1.5, STUFE[0]], [-96.8, 12.5, 1.4, STUFE[1]], [40, 45, 0.6, STUFE[1]]];

function zeichnung(name) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = 14; g.textAlign = 'center';
  g.strokeStyle = '#ffd23a'; g.beginPath(); g.moveTo(166, 150); g.lineTo(176, 60); g.lineTo(216, 108); g.lineTo(256, 40); g.lineTo(296, 108); g.lineTo(336, 60); g.lineTo(346, 150); g.closePath(); g.stroke();   // a crown
  g.strokeStyle = '#ff5ea8'; g.beginPath(); g.moveTo(70, 130); g.bezierCurveTo(10, 80, 60, 40, 70, 80); g.bezierCurveTo(80, 40, 130, 80, 70, 130); g.stroke();   // a heart
  g.font = 'bold 74px sans-serif'; g.strokeStyle = '#5a3a6a'; g.lineWidth = 9;
  for (const [satz, y, farbe] of [['THANK YOU', 250, '#fffdf4'], [name, 340, '#2ed6c6']]) { g.strokeText(satz, 256, y); g.fillStyle = farbe; g.fillText(satz, 256, y); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Ansehenspiel extends Ansehen {
  // o: the open world (offenspiel.js)
  constructor(o) {
    super(o.d.merk.hol(SPEICHER)); this.o = o; this.uhr = ERST; this.bilder = []; this.stand = ''; this.kaffee = false; this.gemalt = o.d.gefecht.gemalt || 0;
    // for trying things out on the own machine only (?ansehen=volk:60,aegis:-60)
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG) for (const t of (new URLSearchParams(location.search).get('ansehen') || '').split(',')) { const [g, n] = t.split(':'); if (GRUPPEN.includes(g)) this.s[g] = +n || 0; }
  }
  ereignis(e) { const neu = super.ereignis(e); if (neu) this.o.d.merk.setz(SPEICHER, JSON.stringify(this.s)); return neu; }
  schritt(dt) {
    const o = this.o, d = o.d, V = d.spiel.volk?.leben, k = d.spieler.k;
    if (V) V.ruf = Math.max(-1, Math.min(1, this.s.volk / 50));   // greets from the first step up, keeps away from the first step down
    // Chalk has painted something (chalkspiel.js)
    const n = d.gefecht.gemalt || 0; if (n > this.gemalt) { this.gemalt = n; d.spiel.bus.sende('ART_PAINTED', { ort: k }); }
    this._bilder();
    if ((this.uhr -= dt) > 0) return;
    this.uhr = 4; if (!V || o.kampfUhr > 0 || o.alarm.stufe) return;
    const v = V.v.find((q) => !q.weg && !q.fort && !(q.sturz > 0) && !(q.angst > 0) && Math.hypot(q.x - k.x, q.z - k.z) < NAH);
    const L = GRUPPEN.flatMap((g) => (this.stufe(g) ? SAETZE[g][this.stufe(g) > 0 ? '+' : '-'] : []));
    if (!v || !L.length) return;
    const [wer, satz] = L[Math.floor(Math.random() * L.length)];
    v.schaut = 3; v.blick = Math.atan2(k.x - v.x, k.z - v.z); d.anzeige.rede(wer, satz, 3.4); this.uhr = PAUSE;
  }
  // chalk on the pavement, with the name of whoever is being played
  _bilder() {
    const B = this.o.bild, wert = Math.max(this.s.volk, this.s.kuenstler), name = String(this.o.d.spiel.heldId || '').toUpperCase(), soll = `${name}:${BILDER.filter((b) => wert >= b[3]).length}`;
    if (soll === this.stand && this.bilder.every((q) => B.dinge.includes(q))) return;
    this.stand = soll; for (const q of this.bilder) if (B.dinge.includes(q)) B.weg(q);
    this.bilder = BILDER.filter((b) => wert >= b[3]).map(([x, z, a]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.95).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: zeichnung(name), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.receiveShadow = true; B.ort(m, x, z, a, 0.025); const q = B._dazu(m, null, 'ansehen'); q.eigen = true; q.ende = () => m.material.map.dispose(); return q;
    });
  }
  // Nora pours one for a good customer, once per visit to the city
  begruesst(laden) {
    if (laden !== 'spaetschicht' || this.kaffee || this.stufe('haendler') < 1) return false;
    return (this.kaffee = true);
  }
}
