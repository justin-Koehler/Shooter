// Strassen, Hoehen und Bruecken auf dem Gleisplan (Planung, vom Spiel nicht geladen). Beschreibung: doku/world/strassenplan.md
// node werkzeuge/stadtplanung/strassen.mjs prueft und schreibt doku/world/strassenplan.json
import fs from 'fs';import {K} from './ausgabe.mjs';
const prof=P=>t=>{if(t<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(t<=P[i][0]){const[a,u]=P[i-1],[b,v]=P[i];return u+(v-u)*(t-a)/(b-a);}return P[P.length-1][1];};
// Hoehen ueber der Fulton Avenue (0). The Heights: heutiger Huegel, Westrand auf 11 m; Downtown und Iron District steigen nach Norden
export const PR={orange:[[-430,11],[-393,11],[-351,14.5],[-279,8.4],[-261,8.4],[-206,4],[-154,4],[-99,0]],water:[[-430,4],[-388,4.5],[-375,4.5],[-279,0]],helios:[[-388,0],[-280,3],[-180,5],[-90,6],[160,6],[210,4],[330,2]],nord:[[-295,0],[-420,2.5]],
 station:[[-134,0],[-210,3.6],[-295,6]],park:[[-90,3.6],[110,3.6],[210,0]]};
const p=Object.fromEntries(Object.entries(PR).map(([k,v])=>[k,prof(k==='nord'||k==='station'?v.map(([a,b])=>[-a,b]):v)]));
export function hoehe(x,z){
 if(z<=-295)return p.helios(x)+p.nord(-z);
 if(z<-134){const h=p.helios(x);if(x<-99){const a=-250;return z>a?0:h*(a-z)/(295+a);}const s=p.station(-z)/6;return x<=104?h*s:z>-210?0:p.park(x)+(h-p.park(x))*(-210-z)/85;}
 if(x>=-99||z<=-51||z>=106)return 0;
 if(z<=-31)return p.water(x);if(z>27&&z<45)return p.orange(x);const w=p.water(x),o=p.orange(x);return z<=27?w+(o-w)*(z+31)/58:o*(106-z)/61;}
// [Name, Art, Gesamtbreite, Punkte, neu?, Steigungsgrenze, Hoehenprofil entlang des Weges (sonst Gelaende)]
export const BREIT={boulevard:'Boulevard',haupt:'Hauptstraße',sammel:'Sammelstraße',wohn:'Wohnstraße',service:'Betriebsstraße',gasse:'Gasse',fuss:'Fußweg'};
export const ST=[
['HELIOS Boulevard','boulevard',26,[[-388,-299],[330,-299]],'breiter, 8 m nach Norden'],
['Grand Avenue','haupt',24,[[-222,125],[-180,36],[-90,-125],[-4,-213]],'endet am Bahnhofsvorplatz'],
['Fulton Avenue','haupt',20,[[0,-420],[0,205]],0],
['Fulton Avenue, Unterführung','haupt',20,[[0,205],[0,255],[0,269],[0,362]],'Unterführung',.11,[0,-5.3,-5.3,0]],
['Water Street','haupt',20,[[-388,-40],[57,-40]],0],
['Harbor Road','haupt',20,[[-372,200],[57,200],[72,204],[80,218],[80,362]],'bis zum Kai, große Kurve'],
['Myrtle Avenue','sammel',18,[[57,-125],[-180,-125],[-235,-133],[-300,-133],[-345,-126],[-388,-126]],'westlich geschwungen'],
['Station Street','sammel',18,[[-90,-420],[-90,118]],0],
['Station Street, Brücke','sammel',14,[[-90,118],[-90,212],[-90,284],[-90,362]],'Brücke',.09,[0,6.6,6.6,0]],
['Park Avenue','sammel',18,[[-90,-210],[330,-210]],0],
['North Street','sammel',18,[[-90,-380],[192,-380]],'endet an der Sperre'],
['Meridian Street','sammel',18,[[-2,-299],[100,-380]],0],
['Tech Place','sammel',18,[[100,-420],[100,-210]],0],['Bridge Street','sammel',18,[[200,-420],[200,-210]],0],
['Depot Road','sammel',18,[[-385,115],[0,115]],0],
['Pier Street','service',16,[[-425,371],[125,371]],'an den Südrand verlegt'],
['Heights Avenue','wohn',14,[[-270,-420],[-270,195]],'schmaler, endet an der Harbor Road',.15],
['Willow Street','wohn',14,[[-180,-125],[-180,195]],'schmaler, endet an der Harbor Road',.09],
['Orange Street','wohn',14,[[-430,36],[-90,36]],'schmaler, Brücke über die Bahn',.09],
['Cranberry Street','wohn',12,[[-384,-40],[-384,36]],'schmaler',.13],
['Cranberry Hill','wohn',10,[[-360,41],[-360,55],[-366,62],[-384,66],[-389,73],[-384,80],[-350,84],[-344,91],[-350,98],[-360,102],[-362,112]],'Serpentinen statt gerader Rampe',.115,'gleich'],
['Alte Treppenstraße','fuss',8,[[-354,30],[-320,4],[-282,-34]],'neu, schräg durch den Block, Stufen',1],
['Foundry Loop','service',8,[[-274,-368],[-318,-364],[-352,-352],[-368,-332],[-370,-305]],'neu, alte Industriestraße',.09],
['Marktgasse','fuss',9,[[-46,-125],[-46,-213]],'neu, Station 9 nach Downtown',.09],
['Hofgasse West','gasse',5,[[-335,-118],[-335,-47]],'neu',1],['Hofgasse Mitte','gasse',5,[[-206,-118],[-206,-47]],'neu',1],['Hofgasse Ost','gasse',5,[[-128,-118],[-128,-47]],'neu',1],
['Gartengasse','gasse',5,[[-346,52],[-346,58],[-272,58]],'neu',1],['Werkstattgasse','gasse',5,[[-54,122],[-54,165]],'neu',1],
['Steg Güterbahnhof','fuss',3,[[-180,200],[-180,296]],'neu, Fußgängersteg',1,'steg'],
];
export const BAHN={WEG:[[-244,-40],[-270,-40],[-270,-295],[200,-295],[200,-52],[130,104],[130,290],[13.5,290],[13.5,230]],DECK:[[0,7.7],[26,7.7],[60,7.7],[281,11],[461,13.7],[701,13.7],[855,7.7],[2000,7.7]],HALTE:[['Downtown',-46,-295],['Helios',150,-295],['Riverside',200,-145],['Harbor',130,200],['Depot',13.5,240],['The Heights (neu)',-270,-80,1],['Iron District (neu)',-270,-195,1]]};
export const TUNNEL=[['U-Bahn nach Downtown',[[4,-8],[4,-180],[-40,-240]]],['Alte U-Bahn-Station The Heights',[[-43,2],[-120,2],[-225,2]]],['Tunnel zum Betriebswerk',[[4,20],[8,150],[8,300],[-110,330],[-200,330]]],['Schmugglertunnel zum Kai',[[8,300],[60,335],[110,335]]],['Wartungstunnel Kraftwerk, Iron District',[[-380,300],[-388,200],[-388,-140],[-340,-190]]],['AEGIS zum Labor in Ground Zero',[[150,-337],[270,-337]]]];
export const lauf=(P,H)=>{const o=[];let s=0;for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2));for(let k=i>1?1:0;k<=n;k++){const t=k/n;o.push({x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,s:s+l*t,y:Array.isArray(H)?H[i-1]+(H[i]-H[i-1])*t:0});}s+=l;}if(H==='gleich'){const h0=hoehe(...P[0]),h1=hoehe(...P[P.length-1]);o.forEach(q=>q.y=h0+(h1-h0)*q.s/s);}else if(H==='steg')o.forEach(q=>q.y=6.6);else if(!H)o.forEach(q=>q.y=hoehe(q.x,q.z));return o;};
export const netz=ST.map(([name,art,breite,P,neu,grenze=.07,H])=>({name,art,breite,P,neu,grenze,L:lauf(P,H)}));
if(process.argv[1].endsWith('strassen.mjs')){let gut=0;const schlecht=[];
 console.log('Steigung je Strasse (steilste 8 m)');for(const s of netz){let m=0,w;const L=s.L;for(let i=0;i<L.length;i++){const j=L.findIndex(q=>q.s>=L[i].s+8);if(j<0)break;const g=Math.abs(L[j].y-L[i].y)/(L[j].s-L[i].s);if(g>m){m=g;w=L[i];}}s.steil=m;if(m>.03||m>s.grenze)console.log(' ',s.name,(m*100).toFixed(1)+' %',w?Math.round(w.x)+','+Math.round(w.z):'');(m<=s.grenze+1e-6?gut++:schlecht.push(s.name));}
 console.log(gut,'von',netz.length,'in der Grenze',schlecht);
 // Querung Strasse / Gleis: Hoehenabstand
 const q=new Map();for(const s of netz)for(const a of s.L)for(const k of K)for(const g of k.p){if(Math.hypot(a.x-g.x,a.z-g.z)>1.5)continue;const n=s.name+' | '+k.w.id,d=a.y-g.y,v=q.get(n);if(v===undefined||Math.abs(d)<Math.abs(v))q.set(n,d);}
 console.log('Abstand Fahrbahn ueber Schiene');for(const [n,d] of q)console.log(' ',n,d.toFixed(1),Math.abs(d)<.3?'SCHRANKE':d>=5.7||d<=-5?'ok':'ZU KNAPP');
 // Strassen untereinander: Station-Street-Bruecke ueber Harbor Road
 const br=netz.find(s=>/Brücke/.test(s.name)).L.filter(q=>q.z>190&&q.z<210);console.log('Bruecke ueber Harbor Road, Hoehe',br.map(q=>q.y.toFixed(1)).join(' '));
 // Hochbahn
 const D=prof(BAHN.DECK),B=lauf(BAHN.WEG);let mi=1e9,wo,mg=0;for(const b of B){const h=D(b.s);const f=h-1.4-hoehe(b.x,b.z);if(f<mi){mi=f;wo=b;}}for(let i=1;i<BAHN.DECK.length;i++)mg=Math.max(mg,Math.abs(BAHN.DECK[i][1]-BAHN.DECK[i-1][1])/(BAHN.DECK[i][0]-BAHN.DECK[i-1][0]));console.log('Hochbahn: kleinste Durchfahrt',mi.toFixed(1),Math.round(wo.x),Math.round(wo.z),'groesste Steigung',(mg*100).toFixed(1)+' %');
 const ges=netz.filter(s=>s.art!=='gasse'&&s.name!=='Steg Güterbahnhof'),L=s=>s.L[s.L.length-1].s,su=a=>a.reduce((x,s)=>x+L(s),0);console.log('Strassen gesamt',Math.round(su(netz)),'m; neu oder veraendert gefuehrt',Math.round(su(netz.filter(s=>/neu|verlegt|geschwung|Serpent|Kurve|Unterf|Brücke/.test(s.neu||''))))+' m');
 fs.writeFileSync(new URL('../../doku/world/strassenplan.json',import.meta.url),JSON.stringify({stand:'Entwurf 1, World Designer',hoehenprofile:PR,strassen:netz.map(({name,art,breite,P,neu,grenze,steil})=>({name,art,breite,punkte:P,steigung:Math.round(steil*1000)/1000,...(neu?{aenderung:neu}:{})})),hochbahn:BAHN,untergrund:TUNNEL.map(([name,punkte])=>({name,punkte}))}).replace(/\},\{/g,'},\n{')+'\n');}
