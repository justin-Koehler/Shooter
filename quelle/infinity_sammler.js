// FRACTURE: the menus of the quiet rooms – the Collector (buy, sell, upgrade, fuse, lift curses, reroll, reserve, artefacts, hints),
// the workshop of the rest stop, the altar and the events. menue(L) → [title, text, list] for menue.js wahl(); tu(L, answer) → what
// happens: 'fort' (room done) or anything else (the menu stays open). L: InfinityLauf. All rules: infinity.js.
import { passt, karte, RAENGE, FUSIONEN, angebot } from './infinity_karten.js';
import { zeichen } from './infinityzeichen.js';
import { sammlerSpruch, wuerfelPreis, mische, KARTEN_AUS_GRAB, REINIGEN, VERBESSERN, WINK, ARTEFAKT, VERSCHMELZEN, LEBEN_MAX } from './infinity.js';
import { zufall } from './zufall.js';

const ICH = 'ich', S_ = '◆', AUTOMAT = 50;
const zurueck = { id: 'zurueck', name: 'Back', text: 'What else do you have?', haupt: true }, fort = { id: 'fort', name: 'Leave', text: 'On to the next level', haupt: true };
const kbild = (L, k, mehr = {}) => ({ id: k.id, name: k.name, text: k.text, ...L._kartenBild(k), ...mehr });

function haendler(L) {
  const R = L.P.regeln, p = L.ich, hab = p.scherben, s = L.P.stand.seite, teuer = (n) => `${S_} ${n}${n > hab ? ' · too dear' : ''}`;
  const falsch = L.P.stand.art === 'falschhaendler';
  if (falsch) return ['The Collector', `“Welcome, dear friend, all must go! Cheap, cheap!” You have ${S_} ${hab}`, [...R.ware(ICH).map((x) => kbild(L, x.karte, { art: teuer(x.preis) })), { ...fort, text: 'His mask has a moustache. And only two arms.' }]];
  if (s === 'verkauf') return ['Sell a card', 'Half its price. He puts it on the wagon, next to the others.', [...R.verkaeuflich(ICH).slice(0, 11).map((v) => kbild(L, v.karte, { id: 'verkauf-' + v.karte.id, art: `+${S_} ${v.preis}`, werte: null, bund: [] })), zurueck]];
  if (s === 'besser') return ['Upgrade a card', 'Half as strong again, once per card.', [...R.verbesserbar(ICH).slice(0, 11).map((k) => kbild(L, k, { id: 'besser-' + k.id, art: teuer(VERBESSERN), werte: L._besser(k), bund: [] })), zurueck]];
  if (s === 'fusion') return ['Melt two cards into one', 'Two of one rarity become one of the next. Which one, he does not know either.', [...R.verschmelzbar(ICH).map(([a, b]) => ({ id: `fusion-${a.id}-${b.id}`, name: `${a.name} + ${b.name}`, text: `→ a card: ${RAENGE[a.rang + 1].name}`, art: teuer(VERSCHMELZEN), rang: RAENGE[a.rang + 1], bild: zeichen(a.id) })), zurueck]];
  if (s === 'fluch') return ['Lift a curse', 'He takes it out with three hands and does not want to know where it goes.', [...R.flueche(ICH).map((f) => ({ id: 'fluch-' + f.id, name: f.name, text: `Gone: ${f.text} – and ${f.preis}`, art: teuer(REINIGEN), rang: RAENGE[6], bild: zeichen(f.id) })), zurueck]];
  if (s === 'halten') return ['Reserve a card', 'It waits for your next visit, at today’s price.', [...R.ware(ICH).filter((x) => x.karte).map((x) => kbild(L, x.karte, { id: 'halten-' + x.id, art: teuer(x.preis) })), zurueck]];
  const M = [
    ...(R.verkaeuflich(ICH).length ? [{ id: 's-verkauf', name: 'Sell', text: 'A card for half its price', bild: zeichen('h_verkauf') }] : []),
    ...(R.verbesserbar(ICH).length ? [{ id: 's-besser', name: 'Upgrade', text: 'Make a card half as strong again', art: teuer(VERBESSERN), bild: zeichen('h_besser') }] : []),
    ...(R.verschmelzbar(ICH).length ? [{ id: 's-fusion', name: 'Melt', text: 'Two cards become a rarer one', art: teuer(VERSCHMELZEN), bild: zeichen('h_fusion') }] : []),
    ...(R.flueche(ICH).length ? [{ id: 's-fluch', name: 'Lift a curse', text: 'He knows a place for it', art: teuer(REINIGEN), bild: zeichen('h_fluch') }] : []),
    { id: 'wuerfel', name: 'New goods', text: 'Everything on the wagon changes', art: teuer(wuerfelPreis(p.wurf || 0)), bild: zeichen('h_wuerfel') },
    ...(p.reserviert ? [] : [{ id: 's-halten', name: 'Reserve', text: 'Keep a card for the next visit', bild: zeichen('h_halten') }]),
    ...(p.artefakt === L.P.welle ? [] : [{ id: 'artefakt', name: 'Unknown artefact', text: 'Shards, a life, a card. Or a curse', art: teuer(ARTEFAKT), bild: zeichen('h_artefakt') }]),
    ...(L.P.funde.length < FUSIONEN.length ? [{ id: 'wink', name: 'A hint', text: 'He has seen fusions you have not', art: teuer(WINK), bild: zeichen('h_wink') }] : []),
  ];
  return ['The Collector', `“${L.P.stand.spruch}” You have ${S_} ${hab}`, [...R.ware(ICH).map((x) => (x.karte ? kbild(L, x.karte, { art: `${x.fest ? 'Reserved · ' : ''}${teuer(x.preis)}` }) : { ...x, art: teuer(x.preis), bild: zeichen(x.id) })), ...M, fort], true];
}

const EVENT = {
  opfer: (L) => ['The altar waits', 'What you give is gone until the run ends.', [...L.P.regeln.opferWahl(ICH).map((o) => ({ id: o.id, name: o.name, text: o.text, art: 'Sacrifice', rang: RAENGE[5], bild: zeichen(o.id) })), { ...fort, name: 'Keep everything' }]],
  rast: (L) => ['Rest stop', 'Full health. The workbench of Station 9 stands here, and it has power.', [...L.P.regeln.verbesserbar(ICH).slice(0, 11).map((k) => kbild(L, k, { id: 'gratis-' + k.id, art: 'Upgrade · free', werte: L._besser(k), bund: [] })), { ...fort, name: 'Move on', text: 'Without an upgrade' }]],
  funke2: (L) => ['The other Funke', '“I followed the order. Do not ask me how many. Take it – maybe you use it better.”', [...(L.ich.stufen.befehl ? [] : [kbild(L, karte('befehl'), { id: 'schenk-befehl', art: 'Only here' })]), { ...fort, name: 'Refuse again', text: `He nods. ${S_} 40 for the road` }]],
  automat: (L) => ['The vending machine', 'COLD DRINKS · 50 SHARDS · NO REFUNDS', [{ id: 'zahle', name: 'Pay', text: 'A can of something. Your life full, +1 rare card', art: `${S_} ${AUTOMAT}${L.ich.scherben < AUTOMAT ? ' · too dear' : ''}`, bild: zeichen('h_heil') }, { id: 'aufbrechen', name: 'Break it open', text: 'With the axe. It may hold shards – or an alarm', bild: zeichen('walkuere') }, { ...fort, name: 'Walk on', text: 'You are not thirsty' }]],
  geschuetz: () => ['The lost turret', 'It follows you with its lens. One leg is missing.', [{ id: 'reparieren', name: 'Repair it', text: 'It fights at your side for the next five levels', bild: zeichen('h_turm'), haupt: true }, { id: 'ausschlachten', name: 'Take it apart', text: `${S_} 45`, bild: zeichen('v_punkte') }]],
  grabstein: (L) => { const G = L.P.grab; return ['Your own grave', `HERE LIES ${(L.P.regeln.held).toUpperCase()} · LEVEL ${G.ebene} · “ONE MORE RUN”`, [...grabWahl(L).map((k) => kbild(L, k, { id: 'schenk-' + k.id, art: 'From your last run' })), { ...fort, name: 'Let it rest', text: 'Some things stay buried' }]]; },
  ultimativ: (L) => {
    const s = L.P.stand; if (!s.seite) return ['The ultimate sacrifice', 'Choose a legend. It will ask for a memory.', [...legenden(L).map((k) => kbild(L, k, { id: 'legende-' + k.id })), { ...fort, name: 'Keep your memories' }]];
    return ['What do you give?', 'This card is gone for the rest of the run.', [...L.P.regeln.verkaeuflich(ICH).slice(0, 11).map((v) => kbild(L, v.karte, { id: 'gib-' + v.karte.id, art: 'Give', werte: null, bund: [] })), { id: 'zurueck', name: 'Back', text: 'Another legend', haupt: true }]];
  },
};
const grabWahl = (L) => { const r = zufall(mische(L.P.regeln.seed, 59, L.P.welle)), F = L.P.grab.karten.map(karte).filter((k) => passt(k, L.P.regeln.held) && (L.ich.stufen[k.id] || 0) < k.max), aus = []; while (aus.length < KARTEN_AUS_GRAB && F.length) aus.push(F.splice(Math.floor(r() * F.length), 1)[0]); return aus; };
const legenden = (L) => angebot(zufall(mische(L.P.regeln.seed, 61, L.P.welle)), L.ich.stufen, { held: L.P.regeln.held, n: 3, ebene: 30, mindest: 4, alle: true }).filter((k) => !k.vorrat);

export function oeffne(L, art) { L.P.stand = { art, seite: null, spruch: sammlerSpruch(L.P.regeln.seed, L.P.welle, L.P.echo) }; }
export const menue = (L) => (EVENT[L.P.stand.art] || haendler)(L);

export function tu(L, was) {
  const P = L.P, R = P.regeln, s = P.stand, [a, b, c] = was.split('-'), K = L.K, sag = (t) => L.A.hinweis(t, 3), gut = () => K.superBereit();
  const nimm = (k) => { L._genommen(k); sag(`${k.name} – ${k.text}`); gut(); };
  if (was === 'fort') { if (s.art === 'funke2') L._scherben(40); return 'fort'; }
  if (was === 'zurueck') { s.seite = null; return ''; }
  if (a === 's') { s.seite = b; return ''; }
  if (a === 'verkauf') { if (R.verkaufe(ICH, b)) { K.marker(true); L._boni(); s.seite = null; } return ''; }
  if (a === 'besser' || a === 'gratis') { const k = R.verbessere(ICH, b, a === 'gratis'); if (!k) return ''; L._boni(); K.superkraft(); sag(`${k.name} upgraded`); s.seite = null; return a === 'gratis' ? 'fort' : ''; }
  if (a === 'fusion') { const k = R.verschmelze(ICH, b, c); if (k) nimm(k); s.seite = null; return ''; }
  if (a === 'fluch') { const k = R.reinige(ICH, b); if (k) { L._boni(); gut(); sag(`${k.name} is lifted`); } s.seite = null; return ''; }
  if (a === 'halten') { if (R.reserviere(ICH, b)) sag('It waits for you'); s.seite = null; return ''; }
  if (was === 'wuerfel') { if (R.wuerfle(ICH)) K.marker(true); return ''; }
  if (was === 'artefakt') {
    const x = R.artefakt(ICH); if (!x) return '';
    if (x.karte) nimm(x.karte); else if (x.art === 'leben') { P.s.extra = Math.min(LEBEN_MAX, P.s.extra + 1); sag('One extra life'); gut(); } else { sag(`${S_} ${x.n}`); gut(); }
    return '';
  }
  if (was === 'wink') { if (L.ich.scherben < WINK) return ''; const F = FUSIONEN.filter((f) => !P.funde.includes(f.id)), f = F[Math.floor(zufall(mische(R.seed, 67, P.welle, L.ich.scherben))() * F.length)]; L.ich.scherben -= WINK; s.spruch = `${f.wink} Look for ${karte(f.aus[0]).name}. And for a friend of it.`; return ''; }
  if (a === 'schenk') { const k = R.schenke(ICH, b); if (k) nimm(k); return 'fort'; }
  if (was === 'zahle') { if (L.ich.scherben < AUTOMAT) return ''; L.ich.scherben -= AUTOMAT; L.H(999); const k = angebot(zufall(mische(R.seed, 71, P.welle)), L.ich.stufen, { held: L.P.regeln.held, n: 1, ebene: 10, mindest: 2 })[0]; if (!k.vorrat) { R.schenke(ICH, k.id); nimm(k); } return 'fort'; }
  if (was === 'aufbrechen') { if (zufall(mische(R.seed, 73, P.welle))() < 0.5) { L._scherben(70); sag(`${S_} 70 fall out of it`); gut(); return 'fort'; } P.alarm = true; return 'fort'; }
  if (was === 'reparieren') { P.turmBis = P.welle + 5; gut(); sag('It blinks twice. That means yes'); return 'fort'; }
  if (was === 'ausschlachten') { L._scherben(45); K.marker(true); return 'fort'; }
  if (a === 'legende') { s.seite = b; return ''; }
  if (a === 'gib') { const k = karte(s.seite); if (b !== k.id && R.opfereKarte(ICH, b)) { R.schenke(ICH, k.id); nimm(k); return 'fort'; } return ''; }
  if (s.art === 'opfer') { const o = R.opfere(ICH, was); if (!o) return ''; L._boni(); K.superkraft(); L.A.hinweis(`${o.name} – ${o.text}`, 3.5); return 'fort'; }
  const x = R.kaufe(ICH, was);
  if (x) { gut(); if (x.karte) nimm(x.karte); else if (x.id === 'h_heil') L.H(999); else if (x.id === 'h_leben') P.s.extra = Math.min(LEBEN_MAX, P.s.extra + 1); if (x.fluch) { L._boni(); L.A.banner(x.fluch.name, `A gift from the house. ${x.fluch.preis}`, 4, 'rot'); } }
  return '';
}
