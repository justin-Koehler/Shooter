// Story events of a mission (bible, chapter 1 "Events"): little things that happen without a fight.
// A mission step may carry  ereignis: [{ was, ... }]  – they start when the step starts.
//   einschlag  { ort:[x,z] }                 a Brask Bau pod falls out of the sky and sticks in the asphalt, slanted, steaming
//   kapseln    { orte:[[x,z],…] }            pods already standing in the street
//   striche    { strasse, anteil }           orange strokes on the doors of the marked houses along a street (and the tenement)
//   klopfen    { ort:[x,z,y], blick }        a Walker knocks on a door, waits three seconds, then opens it
//   bus        { ort:[x,z], dreh }           the 44 bus parked across the street
//   laternen   { ort:[x,z], r, n }           paper lanterns of the Festival of Lights on the ground, still glowing
//   figur      { ort:[x,z,y], blick }        a bystander (bus driver, inspector) – at most six at a time
import * as THREE from 'three';

const ORANGE = 0xff6a1a;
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

function figurNetz(farbe = 0x3a4a6a) {
  const g = new THREE.Group();
  const m = (geo, c, x, y, z) => { const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })); o.position.set(x, y, z); g.add(o); return o; };
  m(new THREE.CylinderGeometry(0.24, 0.3, 1.0, 10), farbe, 0, 0.95, 0);
  m(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), 0x2a2a30, -0.12, 0.25, 0); m(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), 0x2a2a30, 0.12, 0.25, 0);
  m(new THREE.SphereGeometry(0.17, 12, 10), 0xd9b08c, 0, 1.62, 0);
  const arm = m(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 6), farbe, 0.32, 1.55, 0); arm.rotation.z = -0.5;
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

export class Ereignisse {
  // w: { scene, raum, setze(art,x,z,opt), sag(wer,text), schuss, klang, spieler, teile (greybox parts), innen }
  constructor(w) {
    this.w = w; this.netze = []; this.kaesten = []; this.laufend = []; this.figuren = [];
  }

  leeren() {
    for (const n of this.netze) { this.w.scene.remove(n); }
    for (const b of this.kaesten) b.aus = true;
    this.netze.length = 0; this.kaesten.length = 0; this.laufend.length = 0; this.figuren.length = 0;
  }

  _netz(o) { this.w.scene.add(o); this.netze.push(o); return o; }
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
    } else if (e.was === 'figur') {
      if (this.figuren.length >= 6) return;   // bible: at most six bystanders at once
      const f = this._netz(figurNetz(e.farbe || 0x3a4a6a)), [x, z, y] = e.ort;
      f.position.set(x, y || 0, z); f.rotation.y = e.blick || 0; this.figuren.push(f);
    }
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
    for (let i = this.laufend.length - 1; i >= 0; i--) {
      const l = this.laufend[i]; l.t += dt;
      if (l.art === 'fall') {
        const f = Math.min(1, l.t / l.dauer), k = l.k;
        k.position.set(l.x - 30 * (1 - f), 90 * (1 - f * f) - 0.35 * f, l.z - 60 * (1 - f));
        if (W.schuss && Math.random() < 0.8) W.schuss.funkenWurf(k.position, { x: 0.3, y: 1, z: 0.6 }, 2, [1.0, 0.5, 0.15], 4);
        if (f >= 1) {
          this._kasten(l.x, l.z, 0.8, 1.6);
          if (W.schuss) for (let q = 0; q < 3; q++) W.schuss.funkenWurf(k.position, { x: 0, y: 1, z: 0 }, 30, [1.0, 0.6, 0.2], 10);
          if (W.klang) W.klang.explosion(Math.hypot(l.x - W.spieler.k.x, l.z - W.spieler.k.z) / 30, 0.8);
          if (W.spieler) W.spieler.beben = Math.min(1.6, (W.spieler.beben || 0) + 0.6);
          if (W.sag) W.sag('', '*A car alarm starts wailing.*');
          this.laufend.splice(i, 1);
        }
      } else if (l.art === 'klopfen') {
        // bible: the Walker is polite – that is scarier than force
        if (!l.a && l.t > 0.2) { l.a = true; if (W.sag) W.sag('laeufer', '*Knock. Knock. Knock.*'); if (W.klang && W.klang.blech) W.klang.blech(0.4, false); }
        if (!l.b && l.t > 3.2) { l.b = true; if (W.sag) W.sag('laeufer', 'Please open the door. This building is being secured.'); }
        if (l.t > 3.4 || l.g.leben <= 0 || l.g.getroffen > 0) { l.g.fest = false; l.g.wacht = false; l.g.drehFix = false; this.laufend.splice(i, 1); }
      }
    }
  }
}
