// Lackfarben der Autos (autos.js).
export const AUTOFARBEN = ['#b3262a', '#1f3f73', '#e9e4d6', '#1a1b1e', '#2f6b4f', '#d98c1f', '#5aa0c8', '#6e1f3a', '#8a8f96', '#c8b98e', '#2b8a8a', '#f2f2ee'];
export const LIEFERFARBEN = ['#f0f0ee', '#e8c020', '#7a4a2a', '#2a5a9a', '#c8302a'];
export const FARBE = { taxi: '#f2b70a', polizei: '#f4f4f2', bus: '#f2f2f0' };
// sRGB hex -> linear [r, g, b] (what THREE.Color holds)
export const linear = (hex) => [1, 3, 5].map((k) => { const c = parseInt(hex.slice(k, k + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
