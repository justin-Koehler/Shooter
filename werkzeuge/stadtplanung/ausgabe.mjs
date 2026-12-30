// Knoten und Gleise im Format des Gleisnetzes; schreibt doku/world/gleisplan.json: node werkzeuge/stadtplanung/ausgabe.mjs
import {SCHEIBE,TIEF,STR} from './plan.mjs';import {kanten,knoten,daten} from './netz.mjs';import fs from 'fs';
const {hoehe}=daten,G=Math.PI/180,rd=v=>Math.round(v*1000)/1000,mod=a=>((a%360)+360)%360;
// Stuecke an Bogengrenzen teilen
const N=[],K=[];const nk=(x,z,y,w)=>{let n=N.find(q=>Math.hypot(q.x-x,q.z-z)<.3&&Math.abs(q.y-y)<.3);if(!n){n={x,z,y,w:mod(w)};N.push(n);}return n;};
const at=(w,s)=>{const P=w.P;let i=P.findIndex(q=>q.s>=s-1e-6);if(i<1)i=1;const a=P[i-1],b=P[i],t=(s-a.s)/(b.s-a.s||1);return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,h:a.h+(b.h-a.h)*t};};
for(const e of kanten){const g=[];let s=0;for(const q of e.w.S){s+=q.l!==undefined&&!q.R?q.l:q.R*Math.abs(q.a)*G;if(s>e.s0+.6&&s<e.s1-.6)g.push(s);}
 const T=[e.s0,...g,e.s1];let v=null;for(let i=0;i<T.length;i++){const p=at(e.w,T[i]),k0=i===0?knoten[e.a]:i===T.length-1?knoten[e.b]:null,n=nk(k0?k0.x:p.x,k0?k0.z:p.z,hoehe(e.w,T[i]),p.h);
  if(v)K.push({w:e.w,a:v.n,b:n,ha:v.h,hb:p.h,l:T[i]-T[i-1],s0:T[i-1],s1:T[i]});v={n,h:p.h};}}
const seite=(n,h)=>Math.cos((n.w-h)*G)>0;const zahl=new Map();
K.forEach(k=>{k.sa=seite(k.a,k.ha)?'+':'-';k.sb=seite(k.b,k.hb)?'-':'+';for(const [n,s] of [[k.a,k.sa],[k.b,k.sb]]){n.u??={'+':0,'-':0};n.u[s]++;}});
N.sort((a,b)=>a.x-b.x||a.z-b.z).forEach((n,i)=>n.id='K'+String(i+1).padStart(3,'0'));
const sch=n=>Math.abs(Math.hypot(n.x-SCHEIBE.x,n.z-SCHEIBE.z)-SCHEIBE.r)<.4;
const probleme=[];for(const n of N){const {'+':p,'-':m}=n.u;if(p>2||m>2)probleme.push(['mehr als 2',n]);n.art=sch(n)?'drehscheibe':!p||!m?(n.z<-419||n.z>379?'rand':'prellbock'):p+m>2?'weiche':undefined;}
const sys={regional:['regional','haupt'],bahnsteig:['regional','bahnsteig'],gueter:['gueter','haupt'],rampe:['gueter','anschluss'],hafen:['gueter','anschluss'],werk:['werk','anschluss'],industrie:['gueter','anschluss']};
const zeile=(k,i)=>{const id=k.w.id;let [s,a]=sys[k.w.art];if(/^Y|strang/.test(id))a='rangier';if(/^Lokstand/.test(id))a='stand';let o={id:'G-'+String(i+1).padStart(3,'0'),name:id,von:[k.a.id,k.sa],nach:[k.b.id,k.sb],system:s,art:a};if((k.b.art==='prellbock'||id.startsWith('Lokstand'))&&k.w.ziel){o.ziel=k.w.ziel;if(o.art!=='stand')o.art='lade';}
 if(/^Werk/.test(id)&&Math.abs(Math.sin(k.ha*G))<.01&&k.l>20){o.art='werkstatt';o.ziel='Werkstatt';}
 const m=(hoehe(k.w,k.s0)+hoehe(k.w,k.s1))/2;o.bau=m<-1?'einschnitt':'boden';return o;};
const gl=K.map(zeile);
// Kreuzungen ohne gemeinsamen Knoten
const schnitt=(a,b,c,d)=>{const r=(b.x-a.x)*(d.z-c.z)-(b.z-a.z)*(d.x-c.x);if(Math.abs(r)<1e-9)return null;const t=((c.x-a.x)*(d.z-c.z)-(c.z-a.z)*(d.x-c.x))/r,u=((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/r;return t>=0&&t<=1&&u>=0&&u<=1?t:null;};
K.forEach(k=>{k.p=[];const n=Math.max(1,Math.ceil(k.l));for(let i=0;i<=n;i++){const s=k.s0+k.l*i/n;k.p.push({...at(k.w,s),y:hoehe(k.w,s)});}});
export const kreuz=[],ueber=[];for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const A=K[i],B=K[j];if([A.a,A.b].some(n=>n===B.a||n===B.b))continue;let f=0;for(let a=1;a<A.p.length&&!f;a++)for(let b=1;b<B.p.length&&!f;b++){const p=A.p[a],q=B.p[b];if(Math.abs(p.x-q.x)+Math.abs(p.z-q.z)>4)continue;if(schnitt(A.p[a-1],p,B.p[b-1],q)!==null){const o={gleise:[gl[i].id,gl[j].id],n:A.w.id+' / '+B.w.id,x:Math.round(p.x),z:Math.round(p.z),dy:Math.round(Math.abs(p.y-q.y)*10)/10};(o.dy<4.5?kreuz:ueber).push(o);f=1;}}}
export {K,N,gl};
const n2={};for(const n of N)n2[n.id]={x:rd(n.x),z:rd(n.z),y:rd(n.y),w:rd(n.w),...(n.art?{art:n.art}:{})};
const querungen=[];for(const [ax,l,h,v,b,name] of STR)for(const [i,k] of K.entries()){if(!k.p.some(p=>{const q=ax==='x'?p.x:p.z,r=ax==='x'?p.z:p.x;return Math.abs(q-l)<h&&r>v&&r<b;}))continue;const tief=k.p.some(p=>p.y<-3);querungen.push({gleis:gl[i].id,name:k.w.id,strasse:name,art:tief||name==='Orange Street'||name==='Station Street'?'bruecke':name==='Fulton Avenue'?'unterfuehrung':'schranke'});}
export const plan={stand:'Entwurf 1, World Designer',tief:TIEF,knoten:n2,gleise:gl,kreuzungen:kreuz.map(k=>({kreuzt:k.gleise})),querungen,drehscheiben:[{id:'DS',x:rd(SCHEIBE.x),z:rd(SCHEIBE.z),y:0,r:11,zufahrt:gl.filter(g=>g.name==='Scheibe').slice(-1).map(g=>g.nach[0]),staende:gl.filter(g=>g.art==='stand').map(g=>g.von[0])}]};
if(process.argv[1].endsWith('ausgabe.mjs')){console.log(N.length,'Knoten',K.length,'Gleise','Probleme',probleme);console.log('kreuz',kreuz.map(k=>k.n+' '+k.x+','+k.z));console.log('ueber',ueber.map(k=>k.n+' '+k.x+','+k.z+' dy'+k.dy));
 const arts={};N.forEach(n=>arts[n.art||'stoss']=(arts[n.art||'stoss']||0)+1);console.log(arts);
 // Bezier gegen Bogen
 let mx=0,rmin={};K.forEach((k,i)=>{const d=Math.hypot(k.b.x-k.a.x,k.b.z-k.a.z),wa=k.a.w+(k.sa==='+'?0:180),wb=k.b.w+(k.sb==='-'?0:180);let th=((wb-wa)%360+540)%360-180;const L=d/(3*Math.cos(th*G/4)**2),p1=[k.a.x+Math.cos(wa*G)*L,k.a.z+Math.sin(wa*G)*L],p2=[k.b.x-Math.cos(wb*G)*L,k.b.z-Math.sin(wb*G)*L];const m={x:(k.a.x+3*p1[0]+3*p2[0]+k.b.x)/8,z:(k.a.z+3*p1[1]+3*p2[1]+k.b.z)/8},q=at(k.w,(k.s0+k.s1)/2);const f=Math.hypot(m.x-q.x,m.z-q.z);if(f>.15)console.log('Bezier weicht ab',gl[i].id,k.w.id,f.toFixed(2),th.toFixed(1));});
 // Karte
 const P='../../quelle/';const bp=await import(P+'brooklynplan.js');bp.setzeGross?.(true);const S=await import(P+'stadtplan.js'),T=await import(P+'stadtteile.js');S.KARTE.gross=true;
 const inR=(p,r,b)=>p.x>r.x0-b&&p.x<r.x1+b&&p.z>r.z0-b&&p.z<r.z1+b;
 for(const t of T.TEILE){if(/bahn/i.test(t.id))continue;const w=new Set(K.filter(k=>k.p.some(p=>inR(p,t,2))).map(k=>k.w.id));if(w.size)console.log('Ort',t.id,[t.x0,t.x1,t.z0,t.z1].map(Math.round).join(' '),'|',[...w].join(', '));}
 const Bl={};for(const b of S.BLOECKE){const w=K.filter(k=>k.p.some(p=>inR(p,b,2)));if(w.length)(Bl[b.v]??=[]).push(`${b.art}[${Math.round(b.x0)}..${Math.round(b.x1)},${Math.round(b.z0)}..${Math.round(b.z1)}]`);}
 console.log('Bloecke',Object.fromEntries(Object.entries(Bl).map(([k,v])=>[k,v.length+': '+v.slice(0,60).join(' ')])),'von',S.BLOECKE.length);
 const z=o=>'{\n'+Object.entries(o).map(([k,v])=>'    '+JSON.stringify(k)+': '+JSON.stringify(v)).join(',\n')+'\n  }',l=v=>'[\n'+v.map(q=>'    '+JSON.stringify(q)).join(',\n')+'\n  ]';
 fs.writeFileSync(new URL('../../doku/world/gleisplan.json',import.meta.url),'{\n'+Object.entries(plan).map(([k,v])=>'  '+JSON.stringify(k)+': '+(k==='knoten'?z(v):Array.isArray(v)&&v.length?l(v):JSON.stringify(v))).join(',\n')+'\n}\n');
 const q={};querungen.forEach(o=>(q[o.strasse+' '+o.art]??=new Set()).add(o.name));for(const k in q)console.log(k,[...q[k]].join(', '));}
