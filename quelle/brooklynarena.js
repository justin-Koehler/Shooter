// Brooklyn: Transit Depot, the arena for Goliath.
import { S, F } from './brooklynform.js';

// Plain data without graphics, called once from planeBrooklyn(): push collision boxes with k(x0, x1, z0, z1, y0, y1, extra) or kaesten.push(schraegerKasten(...)),
// hero surfaces into haken / spiegel / magnet. Returns what the paths and the mission need: knoten { name: [x, z] }, kanten ['a-b-c'], ziele { name: { x, z } }.
export function planArena({ k, kaesten, haken, spiegel, magnet }) {
  return { knoten: {}, kanten: [], ziele: {} };
}

export function baueArena({ zelle, schilder, bilder, glas, bewegt, dunst, welt, stoff }) {
}
