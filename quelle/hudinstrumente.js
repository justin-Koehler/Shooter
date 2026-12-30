// The charge of the ultimate: a thin line under the life bar, one part per ember cell, turbine or mech part.
// (Justin, 30 Dec 2026: no portrait and no ultimate symbol in the HUD.)
const TEILE = { funke: 6, ballast: 3, patch: 3, button: 4 };
export const teileFuer = (id) => TEILE[id] || 6;
// fill of each part for a stand of 0..1
export const fuellungen = (stand, teile) => Array.from({ length: teile }, (_, i) => Math.max(0, Math.min(1, Math.round((stand * teile - i) * 20) / 20)));
