// What the menu does not need waits until it stands on screen: recorded voices, physics, painted cars, fight music
// (the first download up to the menu is meant to stay under 15 MB).
let los;
export const nachMenue = new Promise((r) => { los = r; });
export const menueSteht = () => setTimeout(los, 300);   // one picture of the menu first
