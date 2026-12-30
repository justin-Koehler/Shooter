// Grundstuecke und Gebaeude als Kloetze (Planung, vom Spiel nicht geladen). Beschreibung: doku/world/bebauungsplan.md
// node werkzeuge/stadtplanung/grundstuecke.mjs <ordner>  schreibt doku/world/bebauungsplan.json und ein Bild
import fs from 'fs';import {createRequire} from 'module';import {K} from './ausgabe.mjs';import {netz,BAHN,lauf,hoehe} from './strassen.mjs';
const S=await import('../../quelle/stadtplan.js'),T=await import('../../quelle/stadtteile.js');S.KARTE.gross=true;
const C=2,W=380,H=400,frei=new Uint8Array(W*H),idx=(x,z)=>Math.floor((z+420)/C)*W+Math.floor((x+430)/C),in_=(x,z)=>x>=-430&&x<330&&z>=-420&&z<380;
for(let x=-429;x<330;x+=C)for(let z=-419;z<380;z+=C)if(S.land(x,z,1))frei[idx(x,z)]=1;
const sperr=(x,z,r)=>{for(let a=x-r;a<=x+r;a+=C)for(let b=z-r;b<=z+r;b+=C)if(in_(a,b)&&Math.hypot(a-x,b-z)<=r+1)frei[idx(a,b)]=0;},kasten=(x0,x1,z0,z1,v=0)=>{for(let x=x0+1;x<x1;x+=C)for(let z=z0+1;z<z1;z+=C)if(in_(x,z))frei[idx(x,z)]=v;},ok=(x0,x1,z0,z1)=>{for(let x=x0+1;x<x1;x+=C)for(let z=z0+1;z<z1;z+=C)if(!in_(x,z)||!frei[idx(x,z)])return false;return true;};
for(const s of netz)if(s.name!=='Steg Güterbahnhof')for(const p of s.L)sperr(p.x,p.z,s.breite/2);
for(const k of K)for(const p of k.p)sperr(p.x,p.z,4);
for(const p of lauf(BAHN.WEG))sperr(p.x,p.z,6);
// Bestand, der bleibt
export const BESTAND=[['Station 9 und Fulton Avenue (gebaut)',-85,57,-75,75],['Kern Südost (gebaut)',-10,57,75,128],['Uferpark',57,128,-80,128],['Musterblock Grand Avenue',-172,-94,-33,31]];
for(const t of T.TEILE)if(/^(he_schule|he_garten|he_spielplatz|helios|metro9|aegishq|zero_|rv_)/.test(t.id))BESTAND.push([t.id,t.x0,t.x1,t.z0,t.z1]);
for(const b of BESTAND)kasten(b[1],b[2],b[3],b[4]);
// neue Orte: [Name, Viertel, Breite, Tiefe, Hoehe, Wunschpunkt]
const ORTE=[['Central Station, Halle (über den Gleisen)','depot',72,36,16,[-224,174],1],['Bahnhofsvorplatz','platz',50,28,0,[-222,139],1],
['Krankenhaus mit Notaufnahme','station',56,34,22,[-135,-90]],['Polizeipräsidium (Ruiz)','station',44,30,18,[-135,-165]],['Rettungswache','station',26,20,9,[-60,-105]],['Busbahnhof','station',40,24,5,[-50,110]],['Parkhaus','station',34,28,16,[-135,95]],
['The Lamplight','heights',16,14,11,[-225,-60]],['Blue Note','heights',16,14,11,[-150,-80]],['Paragon Kino','heights',24,20,13,[-215,70]],['Supermarkt','heights',28,20,8,[-240,70]],['Kirche','heights',18,30,24,[-240,-90]],['Basketballplatz','platz',28,16,0,[-310,-80]],['Spielerwohnung','heights',14,12,13,[-320,-10]],
['Bank','downtown',34,28,32,[40,-250]],['Rathaus','downtown',44,30,26,[-50,-340]],['Luxushotel','downtown',30,26,70,[130,-245]],['Einkaufszentrum','downtown',44,32,20,[140,-400]],['Daily Pulse','downtown',30,24,45,[-50,-250]],
['Autowerkstatt','iron',26,18,7,[-240,-270]],['Tankstelle','iron',24,18,5,[-150,-275]],['Lagerhallen','iron',50,30,11,[-180,-360]],['Untergrundarena','iron',36,28,10,[-340,-220]],['Verlassene Fabrik','iron',48,30,14,[-200,-400]],
['Turbinenhalle','kraft',70,30,22,[-375,308]],['Kühlturm','kraft',30,30,48,[-395,345]],['Kühlturm ','kraft',30,30,48,[-355,345]],['Umspannwerk','kraft',44,22,6,[-350,135]],['Güterschuppen','depot',60,12,9,[-160,212]],['Wartungshalle','depot',72,16,10,[-153,288],1],['Ringlokschuppen','depot',64,22,8,[-227,351],1],
['Bootswerft','hafen',30,30,10,[100,150]],['Zollstation','hafen',22,18,8,[110,200]],['Fischmarkt','hafen',30,40,7,[100,230]]];
export const bau=[],fehlt=[];
for(const [name,v,w,d,h,[x,z],fest] of ORTE){let best=fest?{name,v,x0:x-w/2,z0:z-d/2,w,d,h,ort:1}:null;for(let r=0;r<=90&&!best;r+=2)for(let dx=-r;dx<=r&&!best;dx+=2)for(const dz of dx===-r||dx===r?Array.from({length:r+1},(_,i)=>-r+2*i):[-r,r]){const x0=x+dx-w/2,z0=z+dz-d/2;if(ok(x0,x0+w,z0,z0+d)){best={name,v,x0,z0,w,d,h,ort:1};break;}}
 if(best){bau.push(best);kasten(best.x0,best.x0+w,best.z0,best.z0+d);}else fehlt.push(name);}
// Rest: Haeuser an die Strassen reihen
let seed=7;const zuf=()=>(seed=(seed*48271)%2147483647)/2147483647;
const V=(x,z)=>z<-134&&x<-99?'iron':z<-210?(x>209?'zero':'downtown'):z<-75&&x>57?'riverside':x>57?'hafen':z>110?(x<-279?'kraft':'depot'):x<-99?'heights':'station';
const MASS={heights:[[8,13],[12,14],[9,16]],station:[[14,22],[14,18],[10,18]],downtown:[[20,30],[18,24],[20,60]],iron:[[24,40],[18,26],[8,14]],depot:[[16,28],[14,18],[7,12]],kraft:[[16,24],[12,18],[7,12]],hafen:[[20,30],[14,20],[7,10]],riverside:[[12,18],[12,14],[8,14]],zero:[[18,28],[18,22],[12,50]]};
const L=([a,b])=>Math.round((a+(b-a)*zuf())/2)*2;
for(const s of netz)if(!['fuss','gasse'].includes(s.art)&&!/Brücke|Unterf/.test(s.name))for(const sd of [-1,1]){const P=s.L;let frm=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;if(a.s<frm)continue;
  const v=V(a.x-dz*sd*20,a.z+dx*sd*20),m=MASS[v],w=L(m[0]),d=L(m[1]),mx=a.x+dx*w/2,mz=a.z+dz*w/2,quer=Math.abs(dx)>Math.abs(dz);
  for(const extra of [.6,2,4]){const e=s.breite/2+extra+d/2,cx=mx-dz*sd*e,cz=mz+dx*sd*e,bw=quer?w:d,bd=quer?d:w,x0=Math.round((cx-bw/2)/2)*2,z0=Math.round((cz-bd/2)/2)*2;
   if(ok(x0,x0+bw,z0,z0+bd)){bau.push({v,x0,z0,w:bw,d:bd,h:L(m[2]),an:s.name});kasten(x0,x0+bw,z0,z0+bd);frm=a.s+w+(v==='heights'?0:4);break;}}}}
const F={heights:'#c8745a',station:'#e0563c',downtown:'#42a8da',iron:'#8d99a6',depot:'#b8703c',kraft:'#f0b52c',hafen:'#2f8f90',riverside:'#6fae4a',zero:'#a344ff',platz:'#3b4f7a'};
const s=1.75,X=x=>(x+430)*s,Z=z=>(z+420)*s,R=(x,z,w,d,f,m='')=>`<rect x="${X(x)}" y="${Z(z)}" width="${w*s}" height="${d*s}" fill="${f}" ${m}/>`;
let o=R(-430,-420,760,800,'#123a5c');for(let x=-430;x<330;x+=5)for(let z=-420;z<380;z+=5)if(S.land(x+2,z+2))o+=R(x,z,5.3,5.3,'#16213a');
const li=(p,c,w,m='')=>`<polyline points="${p.map(q=>X(q.x)+','+Z(q.z)).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" ${m}/>`;
for(const n of netz)o+=li(n.L,'#4a5a80',Math.max(3,n.breite*s*.7));
for(const k of K)o+=li(k.p,/regional|bahnsteig/.test(k.w.art)?'#4f9dff':'#a98a2c',2);
o+=li(lauf(BAHN.WEG),'#3fd6b0',3,'stroke-dasharray="10 5"');
for(const b of BESTAND)o+=R(b[1],b[3],b[2]-b[1],b[4]-b[3],'#ffffff18','stroke="#fff" stroke-width="1.5" stroke-dasharray="5 4"');
for(const b of bau){o+=R(b.x0,b.z0,b.w,b.d,F[b.v],`stroke="#0d1830" stroke-width="1.5" opacity="${b.ort?1:.55+Math.min(.35,b.h/120)}"`);}
const nr=bau.filter(b=>b.ort);nr.forEach((b,i)=>{o+=`<circle cx="${X(b.x0+b.w/2)}" cy="${Z(b.z0+b.d/2)}" r="11" fill="#fff"/><text x="${X(b.x0+b.w/2)}" y="${Z(b.z0+b.d/2)+4.5}" font-size="13" font-weight="800" fill="#0d1830" text-anchor="middle">${i+1}</text>`;});
const n2=nr.length/2|0,sp=a=>`<ol start="${a+1}">${nr.slice(a,a+n2+1*(a===0&&nr.length%2)||undefined).map(b=>'<li>'+b.name+'</li>').join('')}</ol>`;
const html=`<style>body{margin:0;background:#0d1830;color:#eef3ff;font-family:Inter,Arial,sans-serif;display:inline-block}header{padding:24px 32px 16px}h1{margin:0;font-size:34px}p{margin:6px 0 0;color:#a9b9d9;font-size:18px}main{display:flex}ol{width:250px;font-size:16px;line-height:1.6;margin:8px 0;padding-left:52px}svg{display:block}</style><header><h1>GRUNDSTÜCKE UND GEBÄUDE</h1><p>Erste Klötze auf Gleisen und Straßen. Weiß nummeriert: neue oder umgezogene Orte. Gestrichelt: bleibt wie gebaut</p></header><main><svg width="${760*s}" height="${800*s}">${o}</svg><div>${`<ol>${nr.map(b=>'<li>'+b.name+'</li>').join('')}</ol>`}</div></main>`;
fs.writeFileSync(new URL('../../doku/world/bebauungsplan.json',import.meta.url),JSON.stringify({stand:'Entwurf 1, World Designer',bestand:BESTAND.map(([n,...r])=>({name:n,x0:r[0],x1:r[1],z0:r[2],z1:r[3]})),gebaeude:bau.map(({an,ort,...b})=>({...b,...(ort?{}:{strasse:an})}))}).replace(/\},\{/g,'},\n{')+'\n');
console.log('Gebaeude',bau.length,'davon Orte',nr.length,'kein Platz:',fehlt);const z={};bau.forEach(b=>z[b.v]=(z[b.v]||0)+1);console.log(z);
for(const b of nr){const o0=ORTE.find(q=>q[0]===b.name)[5],d=Math.hypot(b.x0+b.w/2-o0[0],b.z0+b.d/2-o0[1]);if(d>30)console.log('weit verschoben',b.name,Math.round(d));}
const {chromium}=createRequire(import.meta.url)('playwright');const br=await chromium.launch(),pg=await br.newPage({viewport:{width:1800,height:1400},deviceScaleFactor:2});await pg.setContent(html);await(await pg.$('body')).screenshot({path:`${process.argv[2]}/6-bebauung.png`});await br.close();
