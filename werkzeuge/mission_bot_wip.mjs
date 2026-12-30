// WIP, never run yet (30 Dec): bot that plays one campaign mission in the browser with virtual time. Paths are hard-coded for the cloud container.
// node spiel.mjs <missionNr> [maxSek] [bild 0|1] : plays one mission with virtual time, a picture per step
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire('/home/user/lindenau/heldenstadt/')('playwright');
const W='/home/user/lindenau/heldenstadt', typ={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.glb':'model/gltf-binary'};
const srv=http.createServer((q,a)=>{const p=path.join(W,decodeURIComponent(q.url.split('?')[0].replace(/^\/$/,'/index.html')));if(!p.startsWith(W)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){a.statusCode=404;return a.end()}a.setHeader('content-type',typ[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(a)}).listen(0);
const N=+process.argv[2], MAX=+(process.argv[3]||900), BILD=process.argv[4]!=='0', NUR=process.env.NUR?process.env.NUR.split(',').map(Number):null, t00=Date.now();
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const s=await b.newPage({viewport:{width:960,height:540}}); const F=[];
s.on('pageerror',e=>F.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' <- ').slice(0,300))); s.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load/.test(m.text()))F.push('CON '+m.text().slice(0,300))});
await s.addInitScript(()=>{const R=requestAnimationFrame.bind(window),P=performance.now.bind(performance);const V=window.__V={an:false,T:0,q:[]};window.requestAnimationFrame=cb=>V.an?(V.q.push(cb),1):R(cb);performance.now=()=>V.an?V.T:P();V.start=()=>{V.T=P();V.an=true}});
await s.goto(`http://localhost:${srv.address().port}/?auto=1&stufe=${process.env.STUFE||'mittel'}&skala=fest&modus=kampagne&mission=${N}`);
await s.waitForFunction('window.__bereit===true',null,{timeout:200000}); const lade=Date.now()-t00;
await s.evaluate(()=>{const S=window.__spiel,V=window.__V;V.start();const z=S.bild.zeichne.bind(S.bild);S.bild.zeichne=(d)=>{if(V.mal){z(d)}else if(S.bild.scene)S.scene.updateMatrixWorld&&0};
 S.eingabe.aktiv=true;
 const B=window.__B={t:0,log:[],nr:-1,seit:0,bild:null,gemalt:new Set(),fall:0};
 const L=(x)=>B.log.push(`${B.t.toFixed(0)}s ${x}`);
 const K=S.lauf.kampagne,of=K.w.funk;K.w.funk=(w,t,j)=>{L(`   ${w}: ${t}`);B.sagt=B.t;return of(w,t,j)};
 const og=K.gescheitert.bind(K);K.gescheitert=()=>{L('!! FAILED step '+(K.schrittNr+1));B.fehl=(B.fehl||0)+1;return og()};
 B.bot=(dt)=>{const K=S.lauf.kampagne,k=S.spieler.k;if(S.lauf.pause){L('paused!');document.querySelector('[data-a=weiter]')?.click();S.lauf.pause=false}
  if(!K||K.zustand==='ende'){B.aus='ende';return}
  if(B.start===undefined&&K.zustand==='laeuft'){B.start=K.mission}
  if(B.start!==undefined&&(K.mission!==B.start||K.zustand==='frei')){B.nachUhr=(B.nachUhr||0)+dt;if(B.nachUhr>1&&!B.ende2){B.ende2=true;B.bild='zz_ende'}if(B.nachUhr>4){B.aus='geschafft';return}}
  const H=S.gefecht.held;H.leben=H.max||H.leben;
  if(K.zustand==='frei'&&B.start===undefined){const m=K.aktuell;k.x=m.start[0];k.z=m.start[1];return}
  if(K.zustand!=='laeuft')return;
  const d=K.aktuell.schritte[K.schrittNr],st=K.s||{};if(!d)return;
  if(K.schrittNr!==B.nr){B.nr=K.schrittNr;B.seit=0;B.sch=0;L(`#${B.nr+1} ${d.typ}${d.art?':'+d.art:''} "${d.text||d.titel||''}" @${k.x.toFixed(0)},${k.z.toFixed(0)},${k.y.toFixed(1)}`)}
  B.seit+=dt;const key=B.nr;
  if(d.typ==='film'){const Z=d.schnitte.length;if(B.seit>1.2+B.sch*4){B.bild=`${String(key+1).padStart(2,'0')}_film${B.sch}`;B.sch++}B.sagt=B.t;return}
  if(!B.gemalt.has(key)&&B.seit>(d.typ==='funk'?1.4:2.2)){B.gemalt.add(key);B.bild=`${String(key+1).padStart(2,'0')}_${d.typ}`}
  else if(!B.gemalt.has(key+'b')&&B.seit>11&&d.typ!=='funk'){B.gemalt.add(key+'b');B.bild=`${String(key+1).padStart(2,'0')}_${d.typ}_b`}
  if(S.spieler.gesperrt||S.lauf.tot)return;
  // E
  const T=S.eingabe.tasten,hold=(d.typ==='nutze'||d.typ==='endkampf'||d.typ==='bagger')||(d.typ==='loslassen'&&B.seit<6);if(hold)T.add('KeyE');else T.delete('KeyE');
  if(d.typ==='standhalt'){S.eingabe.zweit=true}else S.eingabe.zweit=false;
  // walk
  let z=S.lauf.marke;if(d.typ==='funkweg'&&d.punkte)z=(d.punkte[(K.zu||{}).i??B.fw??0]||{}).ort;
  if(d.typ==='sprung')z=d.ort;if(d.typ==='einsturz')z=d.ort;if(d.typ==='befehl'){const ds=[...S.gefecht.dinge.L||[]];}
  if(B.zielFn){const q=B.zielFn(d,K);if(q)z=q}
  if(z&&B.seit>3){const dx=z[0]-k.x,dz=z[1]-k.z,l=Math.hypot(dx,dz);S.spieler.gier=Math.atan2(-dx,-dz);if(l>1.2){const v=Math.min(l-1,(l>60?30:9)*dt);k.x+=dx/l*v;k.z+=dz/l*v;if(z.length>2&&Math.abs((z[2]||0)-k.y)>0.4&&l<3)k.y=(z[2]||0)+0.05}}
  // fight
  B.hau=(B.hau||0)-dt;if(B.hau<=0&&B.seit>5){B.hau=0.5;const g=S.gefecht.schlacht.gegner.filter(g=>g.leben>0).sort((p,q)=>Math.hypot(p.k.x-k.x,p.k.z-k.z)-Math.hypot(q.k.x-k.x,q.k.z-k.z))[0];if(g){const boss=d.typ==='endkampf'&&g.max>=800;S.gefecht.schlacht.treffe(g,boss?45:g.art==='koloss'?90:400,false,false)}
   const D=S.gefecht.dinge;for(const o of (D.objekte||D.liste||D.L||[]).values?[...(D.objekte||D.liste||D.L||[]).values()]:[]){if(o.leben>0&&Math.hypot(o.x-k.x,o.z-k.z)<30&&D.treffe)D.treffe(o,60)}}
  if(B.seit>150&&!B.haengt){B.haengt=true;L(`?? step ${key+1} ${d.typ} hangs; marke ${z} at ${k.x.toFixed(1)},${k.z.toFixed(1)},${k.y.toFixed(1)} enemies ${S.gefecht.schlacht.gegner.filter(g=>g.leben>0).map(g=>g.art+'@'+g.k.x.toFixed(0)+','+g.k.z.toFixed(0)+' L'+Math.round(g.leben)).join(' ')}`);B.bild=`${String(key+1).padStart(2,'0')}_haengt`}
  if(B.seit>200){L('SKIP');K.schrittNr++;K._beginne?K._beginne(K.schrittNr):0;B.haengt=false}
 };
 B.lauf=(ms,maxT)=>{const e=Date.now()+ms;while(Date.now()<e&&!B.aus&&!B.bild&&B.t<maxT){V.T+=50;B.t+=0.05;const q=V.q;V.q=[];for(const f of q)f(V.T);B.bot(0.05)}return{log:B.log.splice(0),bild:B.bild,aus:B.aus,t:B.t}};
});
const out=[]; let n=0; const frist=Date.now()+ +(process.env.FRIST||240000);
while(Date.now()<frist){const r=await s.evaluate(m=>window.__B.lauf(900,m),MAX).catch(e=>({log:['EVAL '+e.message.slice(0,300)],aus:'crash'}));for(const l of r.log)out.push(l);while(F.length)out.push('!! '+F.shift());
 if(r.bild){const nr=parseInt(r.bild);if(BILD&&(!NUR||NUR.includes(nr))){const i=await s.evaluate(()=>{const V=window.__V,S=window.__spiel;V.mal=true;for(let i=0;i<2;i++){V.T+=30;const q=V.q;V.q=[];for(const f of q)f(V.T)}V.mal=false;const f=S.bild.r.info;return `${f.render.calls} calls ${Math.round(f.render.triangles/1000)}k`});await s.screenshot({path:`/tmp/bot/b/m${N}_${r.bild}.png`,timeout:120000});out.push(`      [${r.bild} ${i}]`);n++}await s.evaluate(()=>{window.__B.bild=null})}
 if(r.aus||r.t>=MAX){out.push('END '+(r.aus||'time')+' '+r.t.toFixed(0)+'s game');break}await new Promise(q=>setTimeout(q,20))}
out.push(`load ${lade} ms, total ${Date.now()-t00} ms, ${n} pictures`);fs.writeFileSync(`/tmp/bot/m${N}.log`,out.join('\n'));console.log(out.join('\n'));await b.close();srv.close();
