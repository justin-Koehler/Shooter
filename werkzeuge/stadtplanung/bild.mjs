// Zeichnet den Gleisplan als Bilder: node werkzeuge/stadtplanung/bild.mjs <ordner>
import {createRequire} from 'module';import {K,N,plan} from './ausgabe.mjs';import {SCHEIBE,STR} from './plan.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const P='../../quelle/';const bp=await import(P+'brooklynplan.js');bp.setzeGross?.(true);const S=await import(P+'stadtplan.js'),T=await import(P+'stadtteile.js');S.KARTE.gross=true;
const F={regional:'#4f9dff',gueter:'#f2b431',werk:'#ff7a66',hoch:'#6fe3c1',fern:'#8fa3c4',text:'#eef3ff'};
const OUT=process.argv[2];
const WEG=[[-244,-40],[-270,-40],[-270,-295],[200,-295],[200,-52],[130,104],[130,290],[13.5,290],[13.5,230]],HALTE=[['Downtown',-46,-295],['Helios',150,-295],['Riverside',200,-145],['Harbor',130,200],['Depot',14,240]];
const esc=s=>s.replace(/&/g,'&amp;');
function svg({x0,z0,x1,z1,s,detail,umbau}){const X=x=>(x-x0)*s,Z=z=>(z-z0)*s,W=(x1-x0)*s,H=(z1-z0)*s;let o='';const li=(p,c,w,m='')=>`<polyline points="${p.map(q=>X(q[0]).toFixed(1)+','+Z(q[1]).toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${m}/>`;
 const re=(a,b,c,d,f,m='')=>`<rect x="${X(a)}" y="${Z(c)}" width="${(b-a)*s}" height="${(d-c)*s}" fill="${f}" ${m}/>`;
 const tx=(x,z,t,g=15,c=F.text,m='')=>t.split('|').map((q,i)=>`<text x="${X(x)}" y="${Z(z)+i*g*1.2}" font-size="${g}" fill="${c}" ${m} paint-order="stroke" stroke="#0d1830" stroke-width="${g*.3}" stroke-linejoin="round">${esc(q)}</text>`).join('');
 o+=re(x0,x1,z0,z1,'#0d1830');
 // Wasser
 const uf=[];for(let z=-420;z<=380;z+=4){let e=330;for(let x=330;x>0;x-=2)if(S.land(x,z)){e=x;break;}uf.push([e,z]);}
 o+=`<polygon points="${[...uf,[x1+5,380],[x1+5,-420]].map(q=>X(q[0])+','+Z(q[1])).join(' ')}" fill="#123a5c"/>`;
 for(const [a,l,h,v,b] of STR)o+=a==='x'?re(l-h,l+h,v,b,'#22314f'):re(v,b,l-h,l+h,'#22314f');
 for(const d of S.DIAGONALEN){let p=d[2];if(d[0]==='Grand Avenue')p=[[-222,128],[-180,36],[-90,-125],[-4,-213]];if(p)o+=li(p,'#22314f',d[1]*2*s);}
 for(const t of T.TEILE){if(/bahn/i.test(t.id))continue;const weg=/umspann|turbine|kuehl|gueter|rundsch|wartung|abstell|gleisfeld|container|fischmarkt/.test(t.id);if(weg&&!umbau)continue;if(weg&&umbau)o+=re(t.x0,t.x1,t.z0,t.z1,'#ff5a5a22','stroke="#ff7a7a" stroke-width="2" stroke-dasharray="8 6"');else o+=re(t.x0,t.x1,t.z0,t.z1,'#1a2947');}
 if(umbau)for(const b of S.BLOECKE){if(b.art!=='wohnen'&&b.art!=='laeden')continue;if(b.z0>120&&b.z1<200&&b.x1<0)o+=re(b.x0,b.x1,b.z0,b.z1,'#ff5a5a22','stroke="#ff7a7a" stroke-width="2" stroke-dasharray="8 6"');}
 // Platz fuer Bauten
 const fl=(a,b,c,d,t,g=13)=>re(a,b,c,d,'#ffffff0d','stroke="#7f92b8" stroke-width="1.5" stroke-dasharray="6 5"')+(t?tx((a+b)/2,(c+d)/2+3,t,g,'#b9c7e4','text-anchor="middle"'):'');
 if(!umbau){o+=fl(-250,-200,125,150,detail?'Vorplatz':'');o+=fl(-425,-330,292,322,detail?'Platz für Turbinenhalle':'');o+=fl(-425,-330,326,358,detail?'Platz für zwei Kühltürme':'');o+=fl(-374,-326,123,146,detail?'Umspannwerk':'');}
 // Bahnsteige
 for(const [a,c] of [[-273,163.05],[-273,177.85]])o+=re(a,a+114,c,c+7.1,'#dfe8ff',"opacity='.85'");
 const breit=Math.max(1.6,1.5*s*.55);
 // Einschnitt
 for(const k of K)if(k.w.art==='regional'||k.w.art==='bahnsteig')o+=li(k.p.map(p=>[p.x,p.z]),'#0a2a55',7*s);
 const f=k=>k.w.art==='regional'||k.w.art==='bahnsteig'?F.regional:k.w.art==='werk'?F.werk:F.gueter;
 const zeich=k=>li(k.p.map(p=>[p.x,p.z]),f(k),breit*(detail?1.15:1.3))+(detail?li(k.p.map(p=>[p.x,p.z]),'#0d1830',breit*.28,'stroke-dasharray="1.5 3"'):'');
 for(const t of [1,0])for(const k of K)if(((k.w.art==='regional'||k.w.art==='bahnsteig')?1:0)===t)o+=zeich(k);
 for(const [a,b,c,e] of [[-74,-34,195,205],[-95,-85,166,182],[-34,-2,366,376],[-275,-265,157,191],[-185,-175,157,191],[-430,-398,31,41]])o+=re(a,b,c,e,'#5a6a8c','opacity=".8" stroke="#c8d3ea" stroke-width="1.2"');
 o+=`<circle cx="${X(SCHEIBE.x)}" cy="${Z(SCHEIBE.z)}" r="${11*s}" fill="#0d1830" stroke="${F.werk}" stroke-width="3"/>`+li([[SCHEIBE.x,SCHEIBE.z-11],[SCHEIBE.x,SCHEIBE.z+11]],F.werk,breit*1.3);
 for(const n of N){if(n.art==='prellbock'||(n.u&&n.art==='drehscheibe'&&0))o+=`<rect x="${X(n.x)-4}" y="${Z(n.z)-4}" width="8" height="8" fill="#fff"/>`;}
 // Strassenbruecke, Unterfuehrung, Steg
 o+=re(-95,-85,232,284,'#8693ad','opacity=".9" stroke="#fff" stroke-width="1.5"');o+=re(-6,6,254,270,'#0d1830','opacity=".0"');o+=li([[-6,254],[-6,270]],'#fff',2.5)+li([[6,254],[6,270]],'#fff',2.5);o+=re(-181.5,-178.5,205,296,'#c8d3ea','opacity=".9"');
 // Hochbahn
 o+=li(WEG,F.hoch,3*s*.9,'opacity=".85" stroke-dasharray="14 5"')+li([[-244,-40],[13.5,-40]],F.hoch,3*s*.9,'opacity=".85" stroke-dasharray="14 5"');for(const h of HALTE){o+=`<circle cx="${X(h[1])}" cy="${Z(h[2])}" r="${detail?9:7}" fill="#fff" stroke="${F.hoch}" stroke-width="4"/>`+tx(h[1]+7,h[2]-7,h[0],13,F.hoch);}
 const nr=(x,z,n,c)=>`<circle cx="${X(x)}" cy="${Z(z)}" r="15" fill="${c}" stroke="#0d1830" stroke-width="3"/><text x="${X(x)}" y="${Z(z)+6}" font-size="17" font-weight="800" fill="#0d1830" text-anchor="middle">${n}</text>`;
 if(!detail){for(const [x,z,t] of [[-330,15,'THE HEIGHTS'],[-45,15,'STATION 9'],[-60,-345,'DOWNTOWN'],[120,-150,'RIVERSIDE'],[235,-345,'GROUND ZERO'],[75,185,'HAFEN'],[-300,-340,'IRON DISTRICT']])o+=tx(x,z,t,21,'#5d74a3','text-anchor="middle" font-weight="800" letter-spacing="2"');
  o+=nr(-388,-350,1,F.gueter)+nr(-300,-208,2,F.gueter)+nr(-205,-228,3,F.gueter)+nr(-393,60,4,F.regional)+nr(-215,152,5,F.regional)+nr(-215,222,6,F.gueter)+nr(-255,318,7,F.werk)+nr(-402,268,8,F.gueter)+nr(75,245,9,F.gueter)+nr(-40,315,10,F.regional);
  o+=tx(-386,-407,'↑ Umland',15,F.text)+tx(-9,356,'↓ Süd',15,F.text);}
 else{const c='text-anchor="middle"';
  if(!umbau){o+=tx(-216,157.5,'CENTRAL STATION · Gleise 6 m tief, Bahnsteige 114 m',15,F.regional,c+' font-weight="700"')+tx(-165,229,'GÜTERBAHNHOF · 6 Gleise, je 123 m gerade nutzbar',15,F.gueter,c+' font-weight="700"')+tx(-135,302,'WERKSTATT · 2 durchgehende Gleise',14,F.werk,c)+tx(-285,331,'DREHSCHEIBE|7 Lokstände',14,F.werk,c)+tx(-376,274,'KRAFTWERK · 2 Entladegleise',14,F.gueter,c)+tx(88,249,'CONTAINERKAI · 3 Ladegleise',14,F.gueter,c)+tx(163,340,'Kaigleis',14,F.gueter)+tx(-82,320,'Straßenbrücke|Station Street',13,F.text)+tx(22,277,'Unterführung|Fulton Avenue',13,F.text)+tx(-176,216,'Steg',13,F.text)+tx(-50,345,'Süd: Regionalbahn|verlässt die Karte',13,F.regional,c)+tx(-342,166,'Einschnitt',13,F.regional)+tx(-60,255,'',12);}
  else{o+=tx(-355,232,'Kraftwerk rückt|nach Südwesten',16,'#ffb0b0',c)+tx(-216,142,'Wohnblöcke weichen dem Bahnhof',16,'#ffb0b0',c)+tx(-46,150,'Laden-|block',15,'#ffb0b0',c)+tx(-225,300,'Drehscheibe 80 m|weiter südlich',15,'#ffb0b0',c)+tx(-135,302,'Wartungshalle neu|an den Werkstattgleisen',15,'#ffb0b0',c)+tx(-46,330,'Abstellhof wird|Teil des Bahnhofs',15,'#ffb0b0',c)+tx(105,235,'Fischmarkt endet|weiter nördlich',15,'#ffb0b0',c);}
  for(const [x,z,t] of [[-320,117,'Depot Road'],[-310,202,'Harbor Road'],[-300,373,'Pier Street (verlegt)']])o+=tx(x,z,t,12,'#8fa3c4');}
 for(const q of [-1]){const l=detail?50:100,a=x1-l-(detail?2:14),b=z1-10;o+=li([[a,b],[a+l,b]],'#fff',4)+tx(a,b-(detail?3:5),l+' m',15);}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Inter,Arial,sans-serif">${o}</svg>`;}
const leg=[['Regionalbahn, 6 m tief',F.regional],['Güterbahn, ebenerdig',F.gueter],['Betriebswerk',F.werk],['Hochbahn wie heute',F.hoch]].map(([t,c])=>`<span><i style="background:${c}"></i>${t}</span>`).join('');
const seite=(titel,unter,bild,rest='')=>`<style>*{box-sizing:border-box}body{margin:0;background:#0d1830;color:#eef3ff;font-family:Inter,Arial,sans-serif;display:inline-block}header{padding:26px 34px 16px;border-bottom:2px solid #2a3c62}h1{margin:0;font-size:34px;letter-spacing:.5px}p{margin:6px 0 0;color:#a9b9d9;font-size:18px}.l{display:flex;gap:30px;padding:14px 34px;font-size:17px}.l i{display:inline-block;width:34px;height:6px;border-radius:3px;margin-right:9px;vertical-align:middle}main{display:flex}ol{margin:0;padding:22px 26px 22px 52px;width:390px;font-size:17px;line-height:1.35}li{margin-bottom:13px}li b{display:block}svg{display:block}</style><header><h1>${titel}</h1><p>${unter}</p></header><div class="l">${leg}</div><main>${bild}${rest}</main>`;
const liste=`<ol>${[['Stahlwerk','zwei Ladegleise mit Umfahrung, ersetzt den oberen Güterbahnhof'],['Schrottplatz','eigenes Gleis'],['Eisenwerk','Gleis in die Produktionshalle'],['Westtrasse','zwei Gleise Güter, zwei Gleise Regional'],['Central Station','vier Gleise, zwei Mittelbahnsteige, Ende der Grand Avenue'],['Güterbahnhof','sechs Gleise mit Weichenstraße an beiden Enden'],['Betriebswerk','Werkstatt, Drehscheibe, sieben Lokstände'],['Kraftwerk','zwei Entladegleise mit Umfahrung'],['Containerkai','drei Ladegleise, Umfahrung, Kaigleis'],['Ausfahrt Süd','Regionalbahn fährt unter der Güterbahn hindurch']].map(([a,b])=>`<li><b>${a}</b>${b}</li>`).join('')}</ol>`;
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1800,height:1400},deviceScaleFactor:2});
const g={x0:-430,z0:-420,x1:330,z1:380,s:1.55},d={x0:-430,z0:108,x1:200,z1:380,s:2.75,detail:1};
for(const [n,h] of [['1-gesamtplan',seite('PANTHEON · GLEISPLAN BROOKLYN','Reiner Gleisplan ohne Gebäude, maßstäblich auf der echten Karte (800 × 800 m). Entwurf 1',svg(g),liste)],['2-sueden',seite('SÜDLICHES BAHNGELÄNDE','Bahnhof, Güterbahnhof, Betriebswerk, Kraftwerk und Hafenbahn, maßstäblich. Gestrichelt: Platz für spätere Bauten',svg(d))],['3-was-weicht',seite('WAS IM SÜDEN WEICHEN ODER UMZIEHEN MUSS','Rot gestrichelt: heutige Gebäudeflächen unter den neuen Gleisen',svg({...d,umbau:1}))]]){await pg.setContent(h);await(await pg.$('body')).screenshot({path:`${OUT}/${n}.png`});}
await b.close();
