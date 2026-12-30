// Gleisplan (Planung, vom Spiel nicht geladen). Beschreibung: doku/world/gleisplan.md
//  jede Strecke ist eine Folge aus Geraden und Kreisboegen. x Ost, z Sued, h Richtung in Grad (0 Ost, 90 Sued)
const G=Math.PI/180;
export const wege={};
function weg(id,art,x,z,h,ops,mehr={}){const P=[],S=[];let s=0;const add=()=>P.push({x,z,h,s});add();
 for(const o of ops){ if(typeof o==='number'){const n=Math.max(1,Math.ceil(o));for(let i=0;i<n;i++){x+=Math.cos(h*G)*o/n;z+=Math.sin(h*G)*o/n;s+=o/n;add();}S.push({l:o});}
  else{const[R,a]=o,sg=Math.sign(a),cx=x-Math.sin(h*G)*R*sg,cz=z+Math.cos(h*G)*R*sg,L=R*Math.abs(a)*G,n=Math.max(2,Math.ceil(L)),h0=h;for(let i=1;i<=n;i++){h=h0+a*i/n;x=cx+Math.sin(h*G)*R*sg;z=cz-Math.cos(h*G)*R*sg;s+=L/n;add();}S.push({R,a});}}
 wege[id]={id,art,P,S,L:s,...mehr};return wege[id];}
const ende=(w)=>w.P[w.P.length-1];
// S-Kurve: seitlicher Versatz d (rechts +), Laenge in Fahrtrichtung
const S=(d,R)=>{const a=Math.acos(1-Math.abs(d)/2/R)/G,s=Math.sign(d);return[[R,a*s],[R,-a*s]];},Sl=(d,R)=>2*R*Math.sin(Math.acos(1-Math.abs(d)/2/R));
// Versatz mit festem Winkel w
const V=(d,R,w)=>{const s=Math.sign(d),D=Math.abs(d),L=(D-2*R*(1-Math.cos(w*G)))/Math.sin(w*G);return{ops:[[R,w*s],L,[R,-w*s]],l:2*R*Math.sin(w*G)+L*Math.cos(w*G),L};};
export const TIEF=-6;
const F1=-424,F2=-419.5,PA=-410.5,PB=-406,ZN=171.75,ZS=176.25,T0=262,n=6,dz=4.5,T6=T0-n*dz;
// Regionalbahn, 5,5 m unter Strassenhoehe
weg('R1','regional',PA,-420,90,[420+91.25,[85,-90],220.5,[85,90],380-261.25],{y:TIEF,ein:'Umland Nord',aus:'Umland Süd'});
weg('R2','regional',PB,-420,90,[420+91.25,[80.5,-90],220.5,[89.5,90],380-261.25],{y:TIEF,ein:'Umland Nord',aus:'Umland Süd'});
{const d=10.4,l=Sl(d,70),x0=-325,x1=-105.5;weg('Gleis 1','bahnsteig',x0,ZN,0,[...S(-d,70),x1-x0-2*l,...S(d,70)],{y:TIEF});weg('Gleis 4','bahnsteig',x0,ZS,0,[...S(d,70),x1-x0-2*l,...S(-d,70)],{y:TIEF});}
const quer=(id,x0,z0,h,d,R,m)=>weg(id,m.art,x0,z0,h,S(d,R),m);
quer('RW1',PA,-262,90,-4.5,100,{art:'regional',y:TIEF});quer('RW2',PB,-214,90,4.5,100,{art:'regional',y:TIEF});
quer('RW3',-20,268,90,-4.5,100,{art:'regional',y:TIEF});quer('RW4',-15.5,318,90,4.5,100,{art:'regional',y:TIEF});
// Gueterbahn
weg('G1','gueter',F1,-420,90,[420+152,[110,-90],140+314],{ein:'Umland Nord',ziel:'Containerkai'});
weg('G2','gueter',F2,-420,90,[420+T6-110,[110,-90],(-160)-(-309.5)],{ein:'Umland Nord'});
quer('GW1',F1,-5,90,-4.5,100,{art:'gueter'});quer('GW2',F2,45,90,4.5,100,{art:'gueter'});
// Rampe Regionalbahn <-> Gueterbahn
{const l=Sl(4.5,100);weg('Rampe','rampe',F2,-50,90,[...S(-4.5,100),141.25-2*l,...S(-4.5,100)],{y:[0,TIEF]});}
// Gueterbahnhof
const W=12,RW=80,t=RW*Math.tan(W/2*G),ta=Math.tan(W*G);
const wl0=-300,ol0=-160; // Beginn der Weichenstrassen auf dem obersten Gleis
const v=V(n*dz,RW,W);
weg('Weststrang','gueter',wl0,T6,0,v.ops);weg('Oststrang','gueter',ol0,T6,0,v.ops);
export const RICHT=[];
for(let k=5;k>=1;k--){const z=T0-k*dz,q=(z-T6)/ta,xa=wl0+t+q,xb=ol0+t+q; const p=[xa-t*Math.cos(W*G),z-t*Math.sin(W*G)];
 weg('Y'+(6-k),'gueter',p[0],p[1],W,[[RW,-W],xb-xa-2*t,[RW,W]]);RICHT.push([xa+t,xb-t]);}
// Hafen
{const v1=V(-dz,RW,W),xh=24;weg('H0','gueter',xh,T0,0,[...v1.ops,140-xh-v1.l],{ziel:'Ladegleis 1'});
 const x2=60;const v2=V(2*dz,RW,W);weg('H3','hafen',xh-14,T0,0,[...v2.ops,69.5-(xh-14)-v2.l,[70,90],376-(T0+9+70)],{ziel:'Kaigleis'});
 const z=T0+dz,q=dz/ta,xa=xh-14+t+q;weg('H2','gueter',xa-t*Math.cos(W*G),z-t*Math.sin(W*G),W,[[RW,-W],140-(xa+t)],{ziel:'Ladegleis 3'});
 const l=Sl(dz,60);weg('HU','gueter',118-l,T0,0,S(dz,60));wege.HU.umfahr=1;}
// Betriebswerk
{const x0=-290,R=80,w=25,v1=V(24,R,w),v2=V(29.5,R,w);weg('Werk1','werk',x0,T0,0,[...v1.ops,-51-x0-2*v1.l,...V(-24,R,w).ops],{ziel:'Werkstatt'});
 const s1=[x0+R*Math.sin(w*G),T0+R*(1-Math.cos(w*G))],p=[s1[0]+v1.L*Math.cos(w*G),s1[1]+v1.L*Math.sin(w*G)];
 const e1=-51-v1.l,b=v2.L-v1.L;weg('Werk2','werk',p[0],p[1],w,[b,[R,-w],(e1)-(x0+v1.l)-2*b*Math.cos(w*G),[R,-w],b],{ziel:'Werkstatt'});
 weg('Scheibe','werk',s1[0],s1[1],w,[[50,90-w],1],{ziel:'Drehscheibe'});}
export const SCHEIBE=(()=>{const e=ende(wege.Scheibe);return{x:e.x,z:e.z+11,r:11,staende:[-66,-44,-22,0,22,44,66].map(a=>a+90)};})();
for(const [i,a] of SCHEIBE.staende.entries())weg('Lokstand '+(i+1),'werk',SCHEIBE.x+Math.cos(a*G)*11,SCHEIBE.z+Math.sin(a*G)*11,a,[21],{ziel:'Lokstand'});
// Kraftwerk
{const v1=V(-17,70,20);weg('Kraft1','industrie',-294,T0,180,[...v1.ops,425-294-v1.l],{ziel:'Kraftwerk'});
 const v2=V(-21.5,70,20),s=70*Math.sin(20*G),d=70*(1-Math.cos(20*G)),p=[-294-s-v1.L*Math.cos(20*G),T0+d+v1.L*Math.sin(20*G)],b=v2.L-v1.L;weg('KU','industrie',-381,T0+17,180,S(-4.5,50),{});weg('Kraft2','industrie',p[0],p[1],160,[b,[70,20],425-294-v2.l],{ziel:'Kraftwerk'});}
// Eisenviertel
{const X=-399,v1=V(X-F2,80,20);weg('Anschluss','industrie',F2,-55,-90,[...v1.ops,-55-v1.l+412],{ziel:'Stahlwerk'});
 const l=Sl(4.5,60);weg('Lade2','industrie',X,-290,-90,[...S(4.5,60),100-2*l+10-10,...S(-4.5,60)],{ziel:'Stahlwerk'});
 weg('Schrott','industrie',X,-140,-90,[[80,90],319-287],{ziel:'Schrottplatz'});
 weg('Eisen','industrie',X,-160,-90,[[80,90],319-190],{ziel:'Eisenwerk'});}
for(const w of Object.values(wege)){w.von=w.P[0];w.bis=ende(w);}
// Strassen nach dem Umbau: [achse, lage, halbe breite, von, bis, name, art]
export const STR=[['x',0,6,-420,362,'Fulton Avenue'],['x',-90,5,-420,362,'Station Street'],['x',-180,5,-134,195,'Willow Street'],['x',-270,5,-420,195,'Heights Avenue'],['x',-384,4,-40,36,''],['x',-360,4,36,110,''],['x',100,5,-420,-210,''],['x',200,5,-420,-210,''],
['z',-40,6,-388,57,'Water Street'],['z',-125,5,-388,57,'Myrtle Avenue'],['z',-210,5,-90,330,'Park Avenue'],['z',-295,6,-388,330,'HELIOS Boulevard'],['z',-380,5,-90,330,'North Street'],['z',36,5,-430,-90,'Orange Street'],['z',115,5,-385,0,'Depot Road'],['z',200,5,-372,57,'Harbor Road'],['z',371,5,-425,125,'Pier Street (verlegt)']];
