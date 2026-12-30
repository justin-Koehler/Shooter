// Ein Material, das three.js abwechselnd für einfache und instanzierte Netze benutzt, prüft es in jedem Bild neu (rund 5 KB Speichermüll
// und Rechenzeit je Wechsel). Der Zwilling erbt alle Werte vom Original (auch spätere Änderungen, etwa der Tageszeit), zählt für den
// Renderer aber als eigenes Material.
const ZWILLINGE = new WeakMap(); let nr = 1e6;
export function zwilling(m, art = 'stapel') {
  let z = ZWILLINGE.get(m); if (!z) ZWILLINGE.set(m, z = {});
  if (!z[art]) { z[art] = Object.create(m); Object.defineProperty(z[art], 'id', { value: nr++ }); z[art]._listeners = {}; }
  return z[art];
}
const farbe = (g) => (g.attributes.color ? g.attributes.color.itemSize : 0);
// auch Welt und Waffe dürfen kein Material teilen: jede Szene hat eigene Lichter
export function entmische(...scenes) {
  const erst = new Map(); let n = 0;
  scenes.forEach((scene, nr) => scene.traverse((o) => {
    if (!(o.isMesh || o.isPoints) || !o.material || Array.isArray(o.material)) return;
    if (o.material.isMeshBasicMaterial && o.material.transparent && o.material.side === 2) o.material.forceSinglePass = true;   // flat glow and dirt: three would draw back and front apart, two material checks each
    const art = [o.isInstancedMesh ? (o.instanceColor ? 'ic' : 'i') : 'm', farbe(o.geometry), o.receiveShadow ? 1 : 0, nr].join('');
    if (!erst.has(o.material)) erst.set(o.material, art);
    else if (erst.get(o.material) !== art) { o.material = zwilling(o.material, art); n++; }
  }));
  return n;
}
