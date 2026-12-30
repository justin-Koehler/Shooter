// Writes the static copies of the logo: loading screen and tab icon in index.html, files in zeichen/.   node werkzeuge/logo.mjs
import fs from 'node:fs';
import { logoSvg, zeichenSvg, alsUrl } from '../quelle/logo.js';
const eng = (s) => s.replace(/\n/g, '');
let h = fs.readFileSync('index.html', 'utf8');
const setze = (was, mit) => { const n = h.replace(was, () => mit); if (n === h && !h.includes(mit)) throw new Error('index.html: ' + was); h = n; };
setze(/(<div id="lade" class="voll">)<h1>.*?<\/h1>/, `<div id="lade" class="voll"><h1>${eng(logoSvg('la'))}</h1>`);
if (/<link rel="icon"[^>]*>/.test(h)) setze(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${alsUrl(eng(zeichenSvg('ic', true)))}">`);
else setze('</title>', `</title>\n<link rel="icon" href="${alsUrl(eng(zeichenSvg('ic', true)))}">`);
fs.writeFileSync('index.html', h);
fs.mkdirSync('zeichen', { recursive: true });
fs.writeFileSync('zeichen/logo.svg', logoSvg()); fs.writeFileSync('zeichen/zeichen.svg', zeichenSvg()); fs.writeFileSync('zeichen/app.svg', zeichenSvg('ap', true));
