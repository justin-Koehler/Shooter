// Zeichen der Anzeige unten rechts: ein Symbol je Fähigkeit, ein Umriss je Waffe.
// Alles selbst gezeichnet, eine Farbe (currentColor), damit Kachel und Zustand die Farbe bestimmen.
// (bible: no information in colour only – every ability gets its own shape)
const SVG = (inhalt) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inhalt}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="currentColor"';

export const MAUS_RECHTS = `<svg viewBox="0 0 16 20" aria-label="right mouse button"><rect x="1.2" y="1.2" width="13.6" height="17.6" rx="6.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 1.500h1a5.8 5.8 0 0 1 5.8 5.8V9H8z" fill="currentColor"/></svg>`;

// Funke's signs (Justin's HUD design, section 5): white shape, hero colour as accent
const Z = (i) => `<svg viewBox="0 0 48 48" aria-hidden="true">${i}</svg>`, AKZ = 'fill="var(--akzent, #ff7628)"', DUNKEL = 'fill="#101627"';
export const SYMBOL = {
  // Button: open arms, a rolling bear, needle and thread, a hug, a paw, cotton
  beschuetzer: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 45Q6 36 5 17Q10 13 15 14L24 26 33 14Q38 13 43 17Q42 36 24 45Z" fill="var(--akzent, #f2a53c)"/><circle cx="10" cy="11" r="8" fill="currentColor"/><circle cx="38" cy="11" r="8" fill="currentColor"/><circle cx="24" cy="17" r="8" fill="currentColor"/><circle cx="17" cy="10" r="3.4" fill="currentColor"/><circle cx="31" cy="10" r="3.4" fill="currentColor"/><path d="M24 30v9M19 34h10" stroke="#101627" stroke-width="3"/></svg>',
  kugelrund: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M2 16h9M0 25h8M3 34h9" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><circle cx="29" cy="25" r="17" fill="var(--akzent, #f2a53c)"/><path d="M16 20Q28 30 44 18" fill="none" stroke="#101627" stroke-width="2.6"/><path d="M20 20l2 6M27 22l0 6M34 20l2 6M40 17l3 5" stroke="#101627" stroke-width="2.2"/><circle cx="20" cy="8" r="5.5" fill="currentColor"/><circle cx="38" cy="8" r="5.5" fill="currentColor"/><circle cx="27" cy="37" r="4" fill="currentColor"/></svg>',
  nadel: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 42L36 8Q41 3 44 6 46 10 41 14L9 44Z" fill="currentColor"/><path d="M37 11l3 2" stroke="#101627" stroke-width="2.6"/><path d="M40 9Q26 1 20 12T8 20Q2 28 14 32T30 40Q38 44 45 34" fill="none" stroke="var(--akzent, #f2a53c)" stroke-width="3.6" stroke-linecap="round"/></svg>',
  knuddler: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 44Q3 29 5 16 8 5 18 8 23 10 24 15 25 10 30 8 40 5 43 16 45 29 24 44Z" fill="var(--akzent, #f2a53c)"/><path d="M3 30Q12 22 24 27 36 22 45 30L41 39Q32 32 24 35 16 32 7 39Z" fill="currentColor"/></svg>',
  tatze: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M3 9Q8 5 11 1M37 1q4 4 8 8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M10 34Q9 20 24 20T38 34Q37 46 24 46T10 34Z" fill="var(--akzent, #f2a53c)"/><circle cx="8" cy="20" r="5.5" fill="currentColor"/><circle cx="18" cy="11" r="6" fill="currentColor"/><circle cx="30" cy="11" r="6" fill="currentColor"/><circle cx="40" cy="20" r="5.5" fill="currentColor"/></svg>',
  stopfwatte: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 38Q1 36 3 27 5 20 12 21 13 10 24 10 34 10 36 20 45 20 45 29 44 38 35 38Z" fill="currentColor"/><path d="M4 45h40" stroke="var(--akzent, #f2a53c)" stroke-width="4" stroke-dasharray="6 4"/></svg>',
  // Ballast: a fist through a rail; cable with claw; a braking wheel throwing sparks under the shield
  schienenbrecher: Z(`<path d="M34 2L42 2 40 17 45 20 40 24 44 46H35L36 28 31 24 36 18Z" ${AKZ}/><path d="M41 20l6-5M42 25l6 3M41 14l4-7" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/><path d="M1 17H10V35H1Z" ${F}/><path d="M12 14Q14 11 18 11H28Q32 12 32 16V34Q31 38 27 38H18Q13 37 12 34Z" ${F}/><path d="M22 18H32M22 24H32M22 30H32M14 27L20 21" stroke="#101627" stroke-width="2.4"/>`),
  stahlseil: Z(`<path d="M3 44Q22 42 17 29 12 17 28 15" fill="none" stroke="currentColor" stroke-width="5"/><path d="M3 44Q22 42 17 29 12 17 28 15" fill="none" stroke="#101627" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M26 9L35 7 38 20 29 23Z" ${F}/><path d="M33 7Q38-1 47 4L45 9Q40 7 38 12ZM38 13Q48 12 47 23L42 23Q43 17 38 18ZM34 21Q40 29 34 35L30 32Q33 28 29 23Z" ${AKZ}/>`),
  notbremse: Z(`<path d="M5 24Q5 4 25 4 43 5 45 22" fill="none" stroke="var(--akzent, #ff7628)" stroke-width="5"/><circle cx="26" cy="27" r="14" ${F}/><circle cx="26" cy="27" r="8.5" fill="#101627"/><circle cx="26" cy="27" r="3.5" ${F}/><path d="M26 19v5M26 30v5M18 27h5M29 27h5" stroke="currentColor" stroke-width="2.6"/><path d="M12 41H46V46H8Z" ${F}/><path d="M13 39L1 34 6 39 0 41 7 43 3 47 13 44Z" fill="#ffe27a"/>`),
  // Patch: horseshoe magnet pulling a nut; boot with a glowing sole on steel; the four devices
  magnet: Z(`<g transform="rotate(-38 20 26)"><path d="M6 12H16V28Q16 34 21 34 26 34 26 28V12H36V28Q36 44 21 44 6 44 6 28Z" ${F}/><path d="M6 12H16V20H6ZM26 12H36V20H26Z" ${AKZ}/></g><path d="M36 2L44 5 46 13 40 19 32 16 30 8Z" ${AKZ}/><circle cx="38" cy="10.5" r="3.5" fill="#101627"/><path d="M29 17l-3 3M34 20l-2 4M26 11l-4 1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`),
  magnetstiefel: Z(`<path d="M14 3H30V20L42 26Q46 29 45 34H12V16Z" ${F}/><path d="M12 10H30M25 24l7-5" stroke="#101627" stroke-width="2.6"/><path d="M10 34H46V40H10Z" ${AKZ}/><path d="M2 43H48V47H2Z" ${F}/><path d="M7 30Q2 35 6 40M3 26Q-3 34 2 41" fill="none" stroke="var(--akzent, #42e8b4)" stroke-width="2.6" stroke-linecap="round"/>`),
  medi: Z(`<path d="M12 17Q1 3 0 14 0 24 12 27ZM36 17Q47 3 48 14 48 24 36 27Z" ${AKZ}/><path d="M14 10H34Q40 10 40 17V29Q40 36 34 36H14Q8 36 8 29V17Q8 10 14 10Z" ${F}/><path d="M21 14H27V20H33V26H27V32H21V26H15V20H21Z" fill="#101627"/><path d="M17 5H31V9H17Z" ${F}/><path d="M18 38l-3 8M30 38l3 8M24 38v7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`),
  buddy: Z(`<path d="M8 4H28L31 8H46V14H31L28 16H8Z" ${AKZ}/><path d="M9 14H31Q35 14 35 18V29Q35 33 31 33H9Q5 33 5 29V18Q5 14 9 14Z" ${F}/><path d="M10 19H30V28H10Z" fill="#101627"/><path d="M14 21h3v5h-3zM23 21h3v5h-3z" fill="#42e8b4"/><path d="M11 33L7 42M29 33l4 9" stroke="currentColor" stroke-width="4"/><path d="M1 41H12V46H1ZM28 41H40V46H28Z" ${AKZ}/>`),
  bumper: Z(`<path d="M24 0L36 12H29V19H19V12H12Z" ${AKZ}/><path d="M5 21H43L46 27H2Z" ${F}/><path d="M12 29L36 33 12 37 36 41" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round"/><path d="M4 42H44V47H4Z" ${F}/>`),
  dome: Z(`<path d="M3 40Q3 6 24 6 45 6 45 40" fill="none" stroke="var(--akzent, #42e8b4)" stroke-width="4.5"/><path d="M10 38Q11 14 25 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M18 27H30L33 40H15Z" ${F}/><path d="M20 21H28V26H20Z" ${F}/><path d="M21 31H27V35H21Z" fill="#101627"/><path d="M1 41H47V46H1Z" ${F}/>`),
  // vent: a valve wheel on a pipe, the wave of fire bursts out to the right
  ventil: Z(`<path d="M27 25Q33 12 46 8 40 15 44 19 38 20 40 26 46 26 47 32 39 31 38 36 42 39 41 45 29 41 27 31Z" ${AKZ}/><path d="M30 27Q34 20 39 18 36 23 38 26 34 28 36 33 32 32 30 30Z" fill="#ffe27a"/><path d="M1 24H12V21H22L28 18V38L22 35H12V32H1Z" ${F}/><path d="M14 21V12H19V21Z" ${F}/><path d="M6 8Q16 2 27 8V13Q16 8 6 13Z" ${F}/><path d="M5 27H22" stroke="#101627" stroke-width="2.4"/>`),
  // pressure tank in flight: leaning bottle, gauge, speed lines
  gasflasche: Z(`<path d="M2 30L13 26M1 38L11 34M8 20L15 17" stroke="var(--akzent, #ff7628)" stroke-width="3.4" stroke-linecap="round"/><g transform="rotate(32 28 26)"><path d="M19 16Q19 10 25 9H31Q37 10 37 16V40Q37 44 33 44H23Q19 44 19 40Z" ${F}/><path d="M25 3H31V9H25Z" ${F}/><path d="M20 1.5H36V5H20Z" ${F}/><path d="M19 33H37V38H19Z" ${AKZ}/><circle cx="28" cy="22" r="6.5" ${DUNKEL}/><path d="M28 22L31.5 18.5" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/></g>`),
  // power slide: a firefighter low on one leg, a trail of flames behind
  powerslide: Z(`<path d="M0 45Q1 36 6 33 6 38 10 38 10 31 16 29 15 35 19 37 22 33 26 34 25 40 34 45Z" ${AKZ}/><path d="M7 45Q9 40 12 41 14 37 18 38 19 42 25 45Z" fill="#ffe27a"/><g transform="rotate(-14 16 11)"><path d="M9 11Q9 3 17 3 24 3 24 10L28 12V15H6V12Z" ${F}/><path d="M11 16H23Q23 21 17 22 11 21 11 16Z" ${F}/></g><path d="M14 23L24 20 31 32 20 36 14 32Z" ${F}/><path d="M22 23L33 25 38 20" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 33L36 36 45 42" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 34L33 29 34 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 28L27 25" stroke="var(--akzent, #ff7628)" stroke-width="2.6"/>`),
  // V: the axe breaks a plate apart
  panzerbruch: Z(`<path d="M25 20L45 14 46 26 38 24 40 31 33 29 34 36 25 33Z" ${F} opacity=".6"/><path d="M30 40L38 35 45 42 36 46Z" ${F} opacity=".6"/><path d="M27 30L31 24 36 27M31 34L38 31" stroke="var(--akzent, #ff7628)" stroke-width="2.6" fill="none"/><path d="M3 41L23 14 27 17 7 44Z" ${F}/><path d="M16 5Q28 0 35 8L30 20Q27 13 20 15L14 11Z" ${F}/><path d="M29 3.5Q34 5 36 9L31 21 29 17Q32 11 29 3.5Z" ${AKZ}/>`),
  // 2: the glowing fire axe
  glutaxt: Z(`<path d="M7 43L29 12 34 15 12 46Z" ${F}/><path d="M22 6L38 17 34 23 18 12Z" ${F}/><path d="M34 14Q43 12 47 20 45 33 32 36 35 27 29 21Z" ${AKZ}/><path d="M42 16Q46 24 37 32 41 24 38 17Z" fill="#ffe27a"/><path d="M20 8L11 5 17 14Z" ${F}/><path d="M10 38L15 42M13 34L18 38" stroke="#101627" stroke-width="1.8"/>`),
  beil: '<svg viewBox="0 0 32 32" fill="currentColor"><path d="M20 5l3 3L8 29l-4-2z"/><path d="M15 4q8-3 14 3 1 6-3 11l-5-6-6-1 3-4z"/></svg>',
  visier: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="16" cy="16" r="9"/><path d="M16 3v7M16 22v7M3 16h7M22 16h7"/></svg>',
  // shots, jump, the golden crack (ultimate)
  feuer: SVG(`<path d="M2 12h9M2 7.5h5M2 16.5h5" ${L} stroke-width="2.2"/><path d="M12 8h5l5 4-5 4h-5z" ${F}/>`),
  sprung: SVG(`<path d="M12 17V5M6 10l6-6 6 6" ${L} stroke-width="3"/><path d="M5 21h14" ${L} stroke-width="2.4"/>`),
  riss: SVG(`<path d="M12 12l-3-4 1-6M12 12l5-3 2-5M12 12l6 3 4-1M12 12l-1 5 3 5M12 12l-5 1-5-2M7 13l-3 5M17 9l5 0" ${L} stroke-width="2"/>`),
  heilung: SVG(`<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" ${F}/>`),
  // power slide: a low figure, legs first, dust behind
  slide: SVG(`<circle cx="8.5" cy="6.5" r="2.7" ${F}/><path d="M7.5 11l3 5 5 .5 6 2.5" ${L} stroke-width="3.4"/><path d="M8.5 11.500l5.5.5 2-2.5" ${L} stroke-width="2.2"/><path d="M2 21.500h14M1.5 17.500h4.5" ${L} stroke-width="1.8"/>`),
  // Funke
  flasche: SVG(`<rect x="8" y="7" width="8" height="14" rx="3" ${F}/><rect x="10.5" y="3" width="3" height="4" ${F}/><path d="M8.5 2.5h7" ${L} stroke-width="2"/>`),
  druck: SVG(`<path d="M2.5 12h5" ${L} stroke-width="3"/><path d="M10 12l11-7v14z" ${F}/><path d="M8.5 6.5l2 2M8.5 17.5l2-2" ${L} stroke-width="2"/>`),
  sprint: SVG(`<path d="M9 4l8 8-8 8" ${L} stroke-width="3.4"/><path d="M15.5 4l6 8-6 8" ${L} stroke-width="2.2" opacity=".55"/><path d="M2 8h5M2 12h3.5M2 16h5" ${L} stroke-width="2.2"/>`),
  // Granit
  schild: SVG(`<path d="M12 2.5l8 2.8v6.2c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V5.3z" ${F}/><path d="M12 6v12M8 10.5h8" fill="none" stroke="#10131b" stroke-width="2" stroke-linecap="round"/>`),
  ansturm: SVG(`<path d="M2.5 7h6M2.5 12h4M2.5 17h6" ${L} stroke-width="2.2"/><path d="M10 5h5l6.5 7-6.5 7h-5l5-7z" ${F}/>`),
  erd: SVG(`<path d="M12 2v9" ${L} stroke-width="3.6"/><path d="M6.5 8.5l5.5 6 5.5-6z" ${F}/><path d="M2 17.5h20" ${L} stroke-width="2.4"/><path d="M8 17.5l-1.8 4M12 17.5v4M16 17.5l1.8 4" ${L} stroke-width="1.8"/>`),
  // Volta
  blitz: SVG(`<path d="M13.5 2L5 13.5h5.5L9 22l9.5-12.5H13z" ${F}/><path d="M17.5 3.5h4M19 7.5h3" ${L} stroke-width="1.8"/>`),
  stab: SVG(`<path d="M12 9v12" ${L} stroke-width="3"/><path d="M7.5 21h9" ${L} stroke-width="2.6"/><circle cx="12" cy="6" r="3.2" ${F}/><path d="M4 3.5l2.5 2M20 3.5l-2.5 2M3 9.5h3M21 9.5h-3" ${L} stroke-width="1.8"/>`),
  // die vier Geparkten
  greif: SVG(`<path d="M12 2v10" ${L} stroke-width="2.6"/><path d="M5 12c0 5 3 8 7 8s7-3 7-8" ${L} stroke-width="3"/><path d="M2.5 13.5L5 9.5l2.8 4z M16.2 13.5L19 9.5l2.5 4z" ${F}/>`),
  zug: SVG(`<rect x="2" y="9" width="9" height="6" rx="3" ${L} stroke-width="2.4"/><rect x="8.5" y="9" width="9" height="6" rx="3" ${L} stroke-width="2.4"/><path d="M19 7l3.5 5-3.5 5" ${L} stroke-width="2.4"/>`),
  zapfen: SVG(`<path d="M7 3h10l-5 19z" ${F}/><path d="M3 5l2 2.5M21 5l-2 2.5" ${L} stroke-width="1.8"/>`),
  bahn: SVG(`<path d="M3 20c4-1 5-5 9-6s6-5 9-10" ${L} stroke-width="3.4"/><path d="M4 9l3 0M5.5 7.5v3M16 17l3 0M17.5 15.5v3" ${L} stroke-width="1.6"/>`),
  wand: SVG(`<path d="M3 21V9l3-5 3 4 3-6 3 6 3-4 3 5v12z" ${F}/><path d="M9 21v-7M15 21v-9" fill="none" stroke="#10131b" stroke-width="1.6"/>`),
  geschuetz: SVG(`<rect x="7" y="8" width="10" height="7" rx="1.5" ${F}/><rect x="1.5" y="10" width="7" height="3" ${F}/><path d="M12 15v3M6 21.5l6-3.5 6 3.5" ${L} stroke-width="2.2"/>`),
  mine: SVG(`<circle cx="12" cy="13" r="5.5" ${F}/><path d="M12 3v4M4.2 6.8l2.6 2.6M19.8 6.8l-2.6 2.6M2.5 14h3M21.5 14h-3M6 20.5h12" ${L} stroke-width="2"/>`),
  zoom: SVG(`<circle cx="12" cy="12" r="7.5" ${L} stroke-width="2.4"/><path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6" ${L} stroke-width="2"/><circle cx="12" cy="12" r="1.4" ${F}/>`),
  tarn: SVG(`<path d="M12 3c4 0 6 3 6 7v11l-3-2-3 2-3-2-3 2V10c0-4 2-7 6-7z" ${L} stroke-width="2.2" stroke-dasharray="3.2 2.6"/><circle cx="9.5" cy="10.5" r="1.3" ${F}/><circle cx="14.5" cy="10.5" r="1.3" ${F}/>`),
  // ältere Zeichen (Menü, Karten)
  granate: SVG(`<circle cx="11" cy="14.5" r="6.5" ${F}/><rect x="8.5" y="5" width="5" height="3.5" ${F}/><path d="M14 6.5l5.5-3" ${L} stroke-width="2.2"/><path d="M11 11.5c-2 2-1 4.5 0 5 1-.6 2.2-2.6 0-5z" fill="#10131b"/>`),
  rolle: SVG(`<path d="M18.5 9A7.5 7.5 0 1 0 19 15" ${L} stroke-width="3"/><path d="M21 4.5v6.5h-6.5z" ${F}/>`),
  halligan: SVG(`<path d="M5 20L17.5 7.5" ${L} stroke-width="3"/><path d="M13 5.5l3-2.5 5 1.5-2.5 2.5 2 5-3-1z" ${F}/><path d="M3.5 21.5l3-1.5" ${L} stroke-width="2"/>`),
};

// Waffen-Umrisse: Blick von der Seite, Mündung links, 120 × 40.
const BILD = (inhalt) => `<svg viewBox="0 0 120 40" aria-hidden="true">${inhalt}</svg>`;
export const WAFFENBILD = {
  // Ballast's piston fists and Patch's FIX-IT 9000; the mech's minigun
  button: BILD(`<path d="M2 14Q14 8 30 12L34 32Q14 36 2 30Z" ${F}/><path d="M30 10Q52 2 64 14T60 34Q46 42 32 34Z" ${F}/><path d="M34 12q-4 10 0 21" stroke="#101627" stroke-width="2" stroke-dasharray="3 3" fill="none"/><circle cx="68" cy="8" r="6" ${F}/><circle cx="76" cy="18" r="6" ${F}/><circle cx="72" cy="30" r="6" ${F}/>`),
  ballast: BILD(`<path d="M2 10H28V30H2Z" ${F}/><path d="M28 15H52V25H28Z" ${F}/><path d="M52 7H64V33H52Z" ${F}/><path d="M66 9Q68 4 75 4H96Q104 5 104 13V28Q103 36 95 36H76Q67 36 66 30Z" ${F}/><path d="M8 10v20M16 10v20M34 15v10M42 15v10M84 12H104M84 20H104M84 28H104M70 26L82 17" stroke="#101627" stroke-width="2.6"/><path d="M108 10l9-5M109 20h10M108 30l9 5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`),
  patch: BILD(`<path d="M2 14H14V26H2Z" ${F}/><path d="M14 11H22V29H14Z" ${F}/><path d="M24 8H80Q92 8 96 14L112 12Q118 13 118 20 118 27 112 28L96 26Q92 31 80 31H24Z" ${F}/><path d="M44 1H70V7H44Z" ${F}/><path d="M32 13H72V20H32Z" fill="#101627"/><path d="M36 15h4v3h-4zM44 15h4v3h-4zM52 15h4v3h-4zM60 15h4v3h-4z" ${F}/><path d="M34 32H48L46 40H36ZM74 32H86L92 40H80Z" ${F}/><circle cx="84" cy="16" r="4" fill="#101627"/>`),
  minigun: BILD(`<path d="M2 8H60V13H2ZM2 16H64V22H2ZM2 25H60V30H2Z" ${F}/><path d="M8 5H14V33H8ZM40 5H46V33H40Z" ${F}/><path d="M62 5H96L104 12V28L96 34H62Z" ${F}/><path d="M104 15H118V25H104Z" ${F}/><path d="M70 11H90V17H70Z" fill="#101627"/><path d="M70 34H84L82 40H72Z" ${F}/>`),
  // Funke's Ember Rifle: muzzle brake, vented barrel, open sight, six cells, magazine, stock
  funke: BILD(`<path d="M2 12H12V10H15V22H12V20H2Z" ${F}/><path d="M16 13H26V11H58L60 9H84L88 12H118V27L106 29 100 22H88L86 25H40L38 21H16Z" ${F}/><path d="M29 14h4l-3 4h-4ZM36 14h4l-3 4h-4ZM43 14h4l-3 4h-4ZM50 14h4l-3 4h-4Z" fill="#101627"/><path d="M58 0H72V9H69V3H61V9H58Z" ${F}/><path d="M42 26.500H84V29H42Z" ${F}/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${43 + i * 7}" y="30" width="5" height="7" rx="1" fill="#42d9e8"/>`).join('')}<path d="M88 24H97L102 39H92Z" ${F}/><path d="M62 13H82V16H62Z" fill="#101627"/>`.replace('26.500', '26.5')),
  // Feuerwehraxt: Klinge links, Dorn hinten, langer Stiel mit Griffband
  axt: BILD(`<path d="M15 17L11 3Q23-1 35 3L31 17z" ${F}/><rect x="13" y="16" width="20" height="10" rx="1.5" ${F}/><path d="M17 26l6 13 6-13z" ${F}/>
    <rect x="33" y="18" width="82" height="6" rx="3" ${F}/><path d="M94 17.5v7M100 17.5v7M106 17.5v7" fill="none" stroke="#10131b" stroke-width="2"/>`),
  // Granits Steinfäuste: Handschuh mit Knöchelplatten
  granit: BILD(`<path d="M24 9h34l6 4v15l-6 5H26l-8-6V15z" ${F}/><path d="M64 13h30l8 2v14l-8 2H64z" ${F}/><rect x="104" y="12" width="9" height="20" rx="2" ${F}/>
    <path d="M30 9v8M39 9v9M48 9v9M26 23h30" fill="none" stroke="#10131b" stroke-width="2.2" stroke-linecap="round"/><path d="M6 14l8 3M4 21h9M6 28l8-3" ${L} stroke-width="2.4"/>`),
  // Voltas Kettenblitz: Spule am Handgelenk, Blitz nach vorn
  volta: BILD(`<path d="M2 21l22-9-5 8 17-5-6 9 16-5v6l-24 9 6-9-17 5 5-8z" ${F}/><rect x="52" y="9" width="6" height="22" rx="2" ${F}/><rect x="61" y="7" width="6" height="26" rx="2" ${F}/><rect x="70" y="9" width="6" height="22" rx="2" ${F}/>
    <path d="M78 13h26l10 4v6l-10 4H78z" ${F}/>`),
  haken: BILD(`<rect x="4" y="11" width="62" height="4" ${F}/><rect x="4" y="17" width="54" height="4" ${F}/><rect x="34" y="20" width="22" height="7" rx="2" ${F}/><path d="M62 9h26l4 4 24 3v12l-22-4h-6l-4 12h-8l2-12H62z" ${F}/>`),
  frost: BILD(`<path d="M3 20l14-9v18z" ${F}/><rect x="19" y="14" width="22" height="12" ${F}/><path d="M43 10h44l6 4h20v12H93l-4 4H43z" ${F}/><rect x="54" y="30" width="20" height="8" rx="4" ${F}/><path d="M92 26l8 0 3 12h-8z" ${F}/><path d="M24 5v6M21 8h6M33 4v6M30 7h6" ${L} stroke-width="1.8"/>`),
  kurbel: BILD(`<rect x="6" y="13" width="26" height="6" ${F}/><path d="M32 7h46l6 5v14H32z" ${F}/><rect x="40" y="26" width="16" height="12" rx="1.5" ${F}/><path d="M66 26l12 0 5 12H72z" ${F}/><circle cx="96" cy="16" r="9" ${L} stroke-width="3"/><path d="M96 16l10-8" ${L} stroke-width="3"/>`),
  schatten: BILD(`<rect x="2" y="15" width="48" height="3.4" ${F}/><rect x="2" y="13" width="8" height="7.4" ${F}/><path d="M50 12h34l6 3 26 2v10l-20-3H88l-3 11h-8l2-11H50z" ${F}/><rect x="52" y="3.5" width="30" height="6" rx="3" ${F}/><rect x="58" y="9" width="3" height="4" ${F}/><rect x="74" y="9" width="3" height="4" ${F}/>`),
};

// Mission signs, top left
const MZ = (i) => `<svg viewBox="0 0 32 32" aria-hidden="true">${i}</svg>`;
export const MISSIONSZEICHEN = {
  mission: MZ('<path d="M16 2L27 13 22 14 22 22H10V14L5 13Z" fill="currentColor" transform="rotate(180 16 14)"/><path d="M4 26L16 30 28 26" fill="none" stroke="currentColor" stroke-width="3"/>'),
  infinity: MZ('<path d="M16 16Q22 7 27 11 31 16 27 21 22 25 16 16 10 7 5 11 1 16 5 21 10 25 16 16Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>'),
  platz: MZ('<path d="M3 9L16 3 29 9 16 15ZM3 17L16 23 29 17M3 24L16 30 29 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'),
  aegis: MZ('<path d="M4 6L16 2 28 6 27 19 16 30 5 19Z" fill="currentColor"/><path d="M9 13H23L21 18H11Z" fill="#101627"/>'),
  training: MZ('<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="16" cy="16" r="5" fill="currentColor"/>'),
};
MISSIONSZEICHEN.patrouille = MISSIONSZEICHEN.aegis; MISSIONSZEICHEN.wellen = MISSIONSZEICHEN.platz;
