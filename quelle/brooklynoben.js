// Brooklyn: the high way: roofs, stairs, footbridge, elevated platform, open train.
import { S, F } from './brooklynform.js';

// Plain data without graphics, called once from planeBrooklyn(): push collision boxes with k(x0, x1, z0, z1, y0, y1, extra) or kaesten.push(schraegerKasten(...)),
// hero surfaces into haken / spiegel / magnet. Returns what the paths and the mission need: knoten { name: [x, z] }, kanten ['a-b-c'], ziele { name: { x, z } }.
export function planOben({ k, kaesten, haken, spiegel, magnet }) {
  return { knoten: {}, kanten: [], ziele: {} };
}

export function baueOben({ zelle, schilder, bilder, glas, bewegt, dunst, welt, stoff }) {
}
