// Faehrt jede Verbindung zwischen allen Zielen durch: node werkzeuge/stadtplanung/matrix.mjs
import {wege} from './plan.mjs';import {suche,daten,knoten} from './netz.mjs';
const {hoehe,kn}=daten,e=(id,w='bis')=>{const g=wege[id],p=g[w];return{k:kn(p,hoehe(g,w==='von'?0:g.L)).i,h:p.h+(w==='von'?0:180)};};
const Z={'Umland Nord (Güter)':['G2','von'],Stahlwerk:['Anschluss'],Schrottplatz:['Schrott'],Eisenwerk:['Eisen'],Kraftwerk:['Kraft2'],'Containerkai 1':['H0'],'Containerkai 2':['G1'],'Containerkai 3':['H2'],Kaigleis:['H3']};
const D={'Drehscheibe (nur Lok)':['Scheibe'],'Umland Nord (Regional)':['R1','von'],'Umland Süd (Regional)':['R1']};
let gut=0,alle=0,max=0;const nein=[];const lauf=(A,B,zug)=>{for(const a in A)for(const b in B){if(a===b)continue;alle++;const r=suche(e(...A[a]),[e(...B[b]).k],zug);if(r){gut++;max=Math.max(max,r.wechsel);}else nein.push(a+' -> '+b);}};
lauf(Z,Z,60);lauf(D,{...Z,...D},18);lauf(Z,D,18);
console.log(`${gut} von ${alle} Fahrten möglich, höchstens ${max} Richtungswechsel`);if(nein.length)console.log(nein);
// Werkstatt von beiden Seiten durchfahrbar: Anschluesse beider Enden
for(const w of ['Werk1','Werk2'])console.log(w,suche(e('H2'),[kn(wege[w].von,0).i],18),suche(e('Kraft2'),[kn(wege[w].bis,0).i],18));
