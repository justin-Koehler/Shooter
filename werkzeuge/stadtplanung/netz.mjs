import {wege,RICHT,SCHEIBE} from './plan.mjs';
const G=Math.PI/180,L=Object.values(wege),hoehe=(w,s)=>Array.isArray(w.y)?w.y[0]+(w.y[1]-w.y[0])*s/w.L:(w.y||0);
// Knoten: Enden, und wo ein Ende auf einem anderen Weg liegt
const K=[];const kn=(p,y)=>{let k=K.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<0.3&&Math.abs(q.y-y)<0.3);if(!k){k={i:K.length,x:p.x,z:p.z,y};K.push(k);}return k;};
const auf=(w,p)=>{let b=null;for(let i=0;i+1<w.P.length;i++){const a=w.P[i],c=w.P[i+1],dx=c.x-a.x,dz=c.z-a.z,l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(!b||d<b.d)b={d,s:a.s+(c.s-a.s)*t,h:a.h+(c.h-a.h)*t};}return b;};
const teil=new Map(L.map(w=>[w.id,[[0,kn(w.von,hoehe(w,0))],[w.L,kn(w.bis,hoehe(w,w.L))]]]));
const fehler=[];
for(const w of L)for(const [e,s] of [[w.von,0],[w.bis,w.L]])for(const q of L){if(q===w)continue;const a=auf(q,e);if(a.d<0.12&&Math.abs(hoehe(q,a.s)-hoehe(w,s))<0.3){let d=Math.abs(((a.h-e.h)%180+180)%180);d=Math.min(d,180-d);if(d>1.2)fehler.push(`Knick ${d.toFixed(1)} Grad: ${w.id} an ${q.id}`);if(a.s>0.3&&a.s<q.L-0.3)teil.get(q.id).push([a.s,kn(e,hoehe(w,s))]);}}
export const kanten=[];for(const w of L){const T=teil.get(w.id).sort((a,b)=>a[0]-b[0]);for(let i=0;i+1<T.length;i++)if(T[i+1][0]-T[i][0]>0.2)kanten.push({id:w.id+(T.length>2?'.'+(i+1):''),w,a:T[i][1].i,b:T[i+1][1].i,s0:T[i][0],s1:T[i+1][0],l:T[i+1][0]-T[i][0]});}
export const knoten=K;
const rh=(w,s)=>{const p=w.P;let i=p.findIndex(q=>q.s>=s-1e-6);if(i<0)i=p.length-1;return p[i].h;};
// Zustand: Knoten + Richtung (Fahrtrichtung in Grad)
const weg=(k,h)=>kanten.flatMap(e=>[[e.a,e.b,rh(e.w,e.s0),rh(e.w,e.s1)],[e.b,e.a,rh(e.w,e.s1)+180,rh(e.w,e.s0)+180]].filter(([a,,h0])=>a===k&&Math.cos((h0-h)*G)>0.998).map(([,b,,h1])=>({e,b,h:h1})));
const frei=(k,h,l,t=0)=>l<=0||(t<12&&weg(k,h).some(q=>frei(q.b,q.h,l-q.e.l,t+1)))||rand(k,h);
const rand=(k,h)=>{const q=K[k];return (q.z<-419&&Math.sin(h*G)<-.9)||(q.z>379&&Math.sin(h*G)>.9);};
export function suche(start,ziele,zug){ // kuerzester Weg; Richtungswechsel nur, wenn der ganze Zug hinter der Weiche Platz hat
 const D=new Map(),Q=[[0,0,start.k,start.h,null]],hk=(k,h)=>k+'|'+Math.round(((h%360)+360)%360);const fertig=new Map();
 while(Q.length){Q.sort((a,b)=>a[0]-b[0]);const [d,w,k,h,v]=Q.shift(),s=hk(k,h);if(fertig.has(s))continue;fertig.set(s,{d,w,v});
  if(ziele.includes(k))return{d:Math.round(d-w*150),wechsel:w};
  for(const q of weg(k,h))Q.push([d+q.e.l,w,q.b,q.h,s]);
  if(frei(k,h,zug))Q.push([d+150,w+1,k,h+180,s]);}
 return null;}
const ziel=(t)=>L.filter(w=>w.ziel===t||w.id===t).map(w=>kn(w.bis,hoehe(w,w.L)).i);
const st=(id,e='von')=>{const w=wege[id],p=w[e];return{k:kn(p,hoehe(w,e==='von'?0:w.L)).i,h:p.h+(e==='von'?0:180)};};
export const daten={L,hoehe,rh,auf,suche,ziel,st,kn};
if(process.argv[1].endsWith('netz.mjs')){
 console.log('Fehler:',fehler);console.log('Knoten',K.length,'Kanten',kanten.length,'Gleis gesamt m',Math.round(L.reduce((a,w)=>a+w.L,0)));
 const Rmin={};for(const w of L)for(const s of w.S)if(s.R)Rmin[w.art]=Math.min(Rmin[w.art]||1e9,s.R);console.log('kleinster Radius',Rmin);
 const grad={};K.forEach(k=>grad[k.i]=0);kanten.forEach(e=>{grad[e.a]++;grad[e.b]++;});console.log('Enden:',K.filter(k=>grad[k.i]===1).map(k=>kanten.find(e=>e.a===k.i||e.b===k.i).id+` (${Math.round(k.x)},${Math.round(k.z)})`).join('; '));
 // Drehscheibe: Zufahrt und Staende verbinden
 console.log('Scheibe',SCHEIBE,'Richtungsgleise gerade',RICHT.map(([a,b])=>Math.round(b-a)));
 const T=[['Güterzug Umland Nord','G2','von',105,['Containerkai','Ladegleis 1','Ladegleis 3','Kaigleis','Kraftwerk','Stahlwerk','Schrottplatz','Eisenwerk']],['Güterzug Umland Nord (Gleis G1)','G1','von',105,['Containerkai','Ladegleis 1']],['Rangierlok + 3 Wagen vom Stahlwerk','Anschluss','bis',60,['Containerkai','Kaigleis','Kraftwerk','Schrottplatz','Eisenwerk']],['Rangierlok + 3 Wagen vom Hafen','H2','bis',60,['Stahlwerk','Schrottplatz','Eisenwerk','Kraftwerk','Werkstatt']],['Rangierlok vom Hafen','H3','bis',18,['Drehscheibe']],['Lok aus der Drehscheibe','Scheibe','bis',18,['Containerkai','Kaigleis','Kraftwerk','Stahlwerk','Schrottplatz','Eisenwerk','Werkstatt']],['Regionalzug Nord','R1','von',100,['R1','R2','Werkstatt','Drehscheibe']],['Regionalzug Süd','R1','bis',100,['Werkstatt']],['Güterzug vom Kai zum Umland','G1','bis',105,[]]];
 for(const [n,id,e,zug,Z] of T)for(const z of Z){const r=suche(st(id,e),ziel(z),zug);console.log(`${n} -> ${z}: `+(r?`${r.d} m, ${r.wechsel} Richtungswechsel`:'NICHT ERREICHBAR'));}
 const nord=['G1','G2'].map(i=>kn(wege[i].von,0).i);for(const id of ['G1','H2','H3','Kraft1','Lade2','Schrott','Eisen'])console.log(id,'-> Umland Nord',suche(st(id,'bis'),nord,60));
 for(const id of ['Gleis 1','Gleis 4']){const w=wege[id],m=w.L/2;console.log(id,'gerade am Bahnsteig',Math.round(w.S.find(s=>s.l).l));}
 // Mindestabstand fremder Gleise (gleiche Hoehe), ausserhalb der Weichen
 const nah=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j];let kreuz=null;for(const p of A.P){const q=auf(B,p);if(q.d<0.6&&Math.abs(hoehe(A,p.s)-hoehe(B,q.s))<4.5){let d=Math.abs(((q.h-p.h)%180+180)%180);d=Math.min(d,180-d);if(d>5)kreuz=[Math.round(p.x),Math.round(p.z),Math.round(d)];}}if(kreuz)nah.push(A.id+' x '+B.id+' '+kreuz);}console.log('Kreuzungen auf gleicher Höhe:',nah);
}
