// Page of fahrzeugbilder.mjs: vehicles on a street in the game's golden hour, drawn with the game's own picture chain.
import * as THREE from 'three';
import { Bild } from '../quelle/bild.js';
import { ladeBemalt } from '../quelle/modelle.js';
import { bereite, fahrzeugStoff, Wagenpark, FAHRZEUGE } from '../quelle/fahrzeuge.js';
window.__los = async (A) => {
  const canvas = document.getElementById('bild'), bild = new Bild(canvas, { glatt: false }), s = new THREE.Scene(), k = new THREE.PerspectiveCamera(A.fov || 38, innerWidth / innerHeight, 0.05, 900);
  const el = 25 * Math.PI / 180, az = (A.sonne ?? 122) * Math.PI / 180, dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const so = new THREE.DirectionalLight('#ffb45c', 7.4); so.position.copy(dir).multiplyScalar(60); so.castShadow = true; so.shadow.mapSize.set(4096, 4096); Object.assign(so.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 }); so.shadow.bias = -0.0004; so.shadow.normalBias = 0.03; so.shadow.radius = 1.6; so.shadow.intensity = 0.86; s.add(so, new THREE.HemisphereLight('#8494ee', '#b8747c', 1.3));
  const h = new THREE.Scene(), hm = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }', fragmentShader: 'varying vec3 v; void main() { vec3 d = normalize( v ); gl_FragColor = vec4( d.y < 0. ? vec3( .28, .2, .26 ) : mix( vec3( 1., .62, .55 ), vec3( .05, .3, .85 ), smoothstep( 0., .6, d.y ) ), 1. ); }' }); h.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), hm));
  s.environment = new THREE.PMREMGenerator(bild.r).fromScene(h).texture; s.environmentIntensity = 0.32; s.background = new THREE.Color('#e8a890'); s.fog = new THREE.FogExp2('#c3c6ee', 0.001); bild.r.toneMappingExposure = 0.82;
  const bo = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a4c5c', roughness: 0.9 })); bo.receiveShadow = true; s.add(bo);
  const wa = new THREE.Mesh(new THREE.BoxGeometry(120, 7, 1).translate(0, 3.5, -9), new THREE.MeshStandardMaterial({ color: '#a8433a', roughness: 0.9 })), ge = new THREE.Mesh(new THREE.BoxGeometry(120, 0.16, 5).translate(0, 0.08, -6), new THREE.MeshStandardMaterial({ color: '#d2c0ab', roughness: 0.9 })); if (A.wand !== 0) s.add(wa); wa.receiveShadow = ge.receiveShadow = true; if (A.wand !== 0) s.add(ge);
  const plan = await (await fetch('/m.json')).json().catch(() => ({})); Object.assign(FAHRZEUGE, plan);
  const netze = bereite(await ladeBemalt('/m.glb')), park = new Wagenpark(s, netze, { weiten: A.stufe === undefined ? [24, 62, 400] : A.stufe === 0 ? [900, 900, 999] : A.stufe === 1 ? [-99, 900, 999] : [-99, -99, 999] }), stoff = A.bahn ? fahrzeugStoff({ bahn: true }) : park.stoff;
  bild.setze('hoch', s, k);
  window.__bild = (B) => {
    const L = (B.wagen || []).map(([typ, x, z, a, farbe, zu = {}]) => ({ typ, m: new THREE.Matrix4().makeRotationY(a || 0).setPosition(x, zu.y || 0, z), farbe: new THREE.Color(farbe || '#2f5d78'), licht: 0, ...zu })); for (const o of [...s.children]) if (o.userData.einzel) s.remove(o);
    for (const [n, x, y, z, a] of B.netze || []) { const me = new THREE.Mesh(netze[n], stoff); me.position.set(x, y, z); me.rotation.y = a || 0; me.renderOrder = B.ordnung ? 1 : 0; me.castShadow = me.receiveShadow = true; me.userData.einzel = true; s.add(me); }
    k.fov = B.fov || 38; k.updateProjectionMatrix(); k.position.set(...B.von); k.lookAt(...B.nach); k.updateMatrixWorld(); park.zeichne(L, k.position); bild.wirkung.sonne.stark = 0; bild.zeichne(0.016); bild.zeichne(0.016); bild.zeichne(0.001); return canvas.toDataURL('image/jpeg', 0.92);
  };
  window.__info = Object.fromEntries(Object.entries(netze).map(([n, g]) => [n, g.index.count / 3])); window.__bereit = true;
};
