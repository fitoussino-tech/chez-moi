import {Engine,particles,rain,plane,THREE} from './engine.js';
import {P,MAISON,BAR,CAVE,PIED,OBJETS,JEUDI,PIEDL} from './textes.js';
import {recits} from './recits.js';
const $=i=>document.getElementById(i), VT=+new URLSearchParams(location.search).get('vite')||1, sleep=s=>new Promise(r=>setTimeout(r,s*1000/VT));
const E=new Engine($('c')); const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sac={}; try{sac=JSON.parse(localStorage.getItem('chezmoi')||'{}')}catch{}
sac.o=Array.isArray(sac.o)?sac.o:[]; sac.lu=Array.isArray(sac.lu)?sac.lu:[];
const garde=()=>{try{localStorage.setItem('chezmoi',JSON.stringify(sac))}catch{}};
const V3=p=>new THREE.Vector3(p[0],p[2],-p[1]);

// ---- objets vivants
const poussiere=particles(E,0,170,{size:7,col:0xffe2b0}), neige=particles(E,1,1500,{size:34,col:0xf2f6ff}), fumee=particles(E,2,70,{size:210,col:0xcfd6e6,world:true}), vapeur=particles(E,2,26,{size:90,col:0xfff3e0,world:true}), pluie=rain(E);
let fan,disque,braise;
let fanV=1.1, fanW=1.1, disqueOn=true, fanA=0; const LUM={B1_night:.42,B2_dawn:.62,B1_morning:1,B2_night:.40,B1_dusk:.72,B1_dark:.2};
async function vivants(){
 fan=await plane(E,'img/fan.webp',1.5); fan.rotation.set(-Math.PI/2,0,0,'YXZ'); fan.position.copy(V3([-1.05,-2.25,2.49]));
 const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); x.translate(128,128); x.fillStyle='#0c0c0f'; x.beginPath(); x.arc(0,0,126,0,7); x.fill(); for(let i=0;i<70;i++){x.strokeStyle=`rgba(${150+Math.random()*90|0},150,130,${Math.random()*.13})`;x.lineWidth=1+Math.random()*2;x.beginPath();const a=Math.random()*7;x.arc(0,0,50+Math.random()*74,a,a+.4+Math.random());x.stroke();} x.fillStyle='#b4401d';x.beginPath();x.arc(0,0,42,0,7);x.fill();x.fillStyle='#f0c98a';x.fillRect(-26,10,50,7);x.fillRect(-18,-22,30,5);x.fillStyle='#222';x.beginPath();x.arc(0,0,4,0,7);x.fill();
 const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.NoColorSpace; disque=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,side:THREE.DoubleSide})); disque.rotation.order='YXZ'; disque.rotation.x=-Math.PI/2; disque.position.copy(V3([1.99,-2.21,.784])); E.fx.add(disque);
 const b=document.createElement('canvas'); b.width=b.height=64; const y=b.getContext('2d'),g=y.createRadialGradient(32,32,1,32,32,30); g.addColorStop(0,'#ffe0a0');g.addColorStop(.14,'#ff8a2a');g.addColorStop(.3,'#d8400a66');g.addColorStop(1,'#d8400a00');y.fillStyle=g;y.fillRect(0,0,64,64);
 braise=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(b),depthTest:false,blending:THREE.AdditiveBlending})); braise.scale.setScalar(.14); braise.position.copy(V3([-1.80,-2.2,1.18])); braise.visible=false; E.fx.add(braise);
}
E.hooks.push((dt,T)=>{ if(!disque)return; const n=E.name||'',ch=LUM[n]; fanW+=(fanV-fanW)*(1-Math.exp(-dt*.7)); fanA+=dt*fanW*2.6; const v=E.B?E.B.u.show.value:1;
 fan.visible=ch!=null&&v>.6; if(fan.visible){fan.rotation.y=fanA; fan.material.color.setScalar(ch*E.par.expo); fan.material.opacity=Math.min(1,(v-.6)*3)*(1-E.par.lid);}
 disque.visible=/^B1_/.test(n)&&v>.6; if(disque.visible){ if(disqueOn)disque.rotation.y-=dt*3.4; disque.material.color.setScalar(ch*1.15*E.par.expo); disque.material.opacity=1-E.par.lid;}
 if(braise.visible)braise.material.opacity=(.55+.45*Math.sin(T*.8)*Math.sin(T*2.1))*(1-E.par.lid);
 });

// ---- entrées
let down=null,moved=0,taps=[],holdFn=null,drags=[],activite=0;
const cv=$('c');
addEventListener('pointermove',e=>{E.swayT.set((e.clientX/innerWidth-.5)*2,-(e.clientY/innerHeight-.5)*2);
 if(!down||e.pointerId!==down.id)return; const dx=e.clientX-down.x,dy=e.clientY-down.y; down.x=e.clientX;down.y=e.clientY; moved+=Math.abs(dx)+Math.abs(dy); activite=E.t; for(const f of drags)f(dx,dy,e);
 const k=E.cam.fov*Math.PI/180/innerHeight*7.2; E.turn(dx*k,dy*k); });
cv.addEventListener('pointerdown',e=>{down={id:e.pointerId,x:e.clientX,y:e.clientY};moved=0;try{cv.setPointerCapture(e.pointerId)}catch{}});
const up=e=>{ if(down&&e.pointerId===down.id){down=null; if(moved<9&&e.type==='pointerup'&&e.target===cv){ const z=PT.find(o=>{ if(!o.aire)return false; const a=E.project(o.aire[0]),b=E.project(o.aire[1]),k=Math.hypot(b.x-a.x,b.y-a.y)*.75; return a.ok&&Math.abs(e.clientX-a.x)<k&&Math.abs(e.clientY-a.y)<k; }); if(z)z.f(); else taps.slice().forEach(f=>f()); }} };
addEventListener('pointerup',up); addEventListener('pointercancel',up);
addEventListener('keydown',e=>{ const k=e.key; if(k==='ArrowLeft')E.turn(.55,0);else if(k==='ArrowRight')E.turn(-.55,0);else if(k==='ArrowUp')E.turn(0,.4);else if(k==='ArrowDown')E.turn(0,-.4);
 else if((k===' '||k==='Enter')&&(document.activeElement===document.body||document.activeElement===cv)){e.preventDefault(); if(holdFn){if(!e.repeat)holdFn(true);}else if(!e.repeat)taps.slice().forEach(f=>f());} else if(k==='Escape')$('heures').hidden?0:$('heures').hidden=true; });
addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&holdFn)holdFn(false)});

// ---- annulation (quitter un récit à tout moment)
class Stop extends Error{} let jeton=0,stops=[]; let enJeudi=false;
const vivant=p=>{const j=jeton; return Promise.race([p,new Promise((_,n)=>stops.push(n))]).then(v=>{if(j!==jeton)throw new Stop();return v;});};
const attends=s=>vivant(sleep(s));
function coupe(){ lect=null; jeton++; const s=stops; stops=[]; s.forEach(n=>n(new Stop())); taps=[];drags=[];holdFn=null; vide(); }

// ---- texte
const T=$('texte');
let menage=[]; function propre(){ const m=menage; menage=[]; m.forEach(f=>f()); }
function vide(){ propre(); T.className=''; T.replaceChildren(); $('ombre').className=''; signe(null); points([]); tel(null); $('heure').className=''; $('frost').hidden=true; braise&&(braise.visible=false); }
async function efface(){ if(T.childElementCount){T.classList.add('out'); await vivant(sleep(.55)); T.replaceChildren(); T.classList.remove('out');} }
async function dis(txt,{titre,pas=.62,garder=false}={}){ if(!garder)await efface(); $('ombre').className='on'; if(titre){const h=document.createElement('h2');h.textContent=titre;T.append(h);}
 let vite=false; const f=()=>vite=true; taps.push(f); const L=[];
 for(const l of txt.split('\n')){ const p=document.createElement('p'); if(l==='/')p.className='s'; else p.textContent=l; T.append(p); L.push(p);} void T.offsetHeight;
 try{ for(const p of L){ p.classList.add('v'); if(!vite)await vivant(new Promise(r=>{let t0=E.t;const q=()=>{if(vite||E.t-t0>pas*(p.className.includes('s')?.6:1)*(1+(p.textContent.length>42?.35:0)))r();else setTimeout(q,40)};q();})); } } finally{ taps=taps.filter(x=>x!==f); } }
function silence(){ T.replaceChildren(); $('ombre').className=''; }
// ---- signe en bas de l'écran
const S=$('signe'),Sg=S.querySelector('.g'),Ss=S.querySelector('svg'),St=S.querySelector('span');
function signe(t,b=false,g='tap'){ S.dataset.g=t?(b?'hold':g):''; if(!t){S.className='';S.tabIndex=-1;return;} St.textContent=t; Ss.toggleAttribute('hidden',!b); S.tabIndex=b?0:-1; Sg.style.strokeDashoffset=1; S.className=b?'v b':'v'; }
// ================= LE FLOT : les poèmes coulent, les gestes sont rares =================
// Seuls ces poèmes demandent un geste, et chaque geste ne sert qu'une fois. Partout ailleurs, la peinture bouge toute seule pendant que le poème parle.
const GESTES={ 'mtl/Montreal':['frotte'],'mtl/Merci':['tenir'],'mtl/Morning':['touche'],
 'tou/Organization Theory':['tenir1'],'tou/La tendresse et la peur':['glisser1'],
 'tv/Excel':['signe','s'],'tv/Eteindre':['touche'],'tv/CTRL+Z':['s'],'tv/Stabilo':['glisser1'],'tv/A chaque tour, je tiens bon':['tourne1'],
 'adt/Accordage':['glisser0'],'adt/Azerty':['tapote0'],'adt/La fenêtre':['touche0'],'adt/Chaton banquier':['glisser1'],
 'conf/Boulangerie':['touche1','s'],'conf/Deauville':['tenir1'],'conf/Courage':['tel1','signe'],
 'rec/Bas les masques':['glisser1'] };
let lect=null;
const milieu=()=>!!lect&&lect.commence&&lect.reste()>0, avant=()=>!!lect&&!lect.commence, apres=()=>!!lect&&lect.commence&&!lect.reste();
const permis=g=>{ const a=GESTES[lect.k]; return !!a&&(a.includes(g)||(!lect.commence&&a.includes(g+'0'))||(apres()&&a.includes(g+'1'))); };
const doux=g=>!!lect&&!permis(g), acquis=()=>{ if(apres())lect.fin=true; };
const FOND=new Set();
// un mouvement qui se joue tout seul derrière les vers
function fond(sec,f,src='',retard=0){ let t=0,on=true; const b={src}; const g=dt=>{ if(!on)return; if(retard>0){retard-=dt;return;} t=Math.min(1,t+dt/sec); f(t*t*(3-2*t),true,dt); if(t>=1)b.fin(); }; b.fin=()=>{ if(!on)return; on=false; FOND.delete(b); setTimeout(()=>{const i=E.hooks.indexOf(g);if(i>=0)E.hooks.splice(i,1);},0); if(src.includes('E.bob='))E.bob=0; if(src.includes('E.roll='))E.roll=0; }; FOND.add(b); E.hooks.push(g); menage.push(b.fin); return b; }
{ const set0=E.set.bind(E); E.set=(o,v)=>{ for(const b of [...FOND])if(Object.keys(o).some(k=>b.src.includes('.'+k+'=')))b.fin(); set0(o,v); }; }
// tourner doucement la tête, sans jamais retenir la main du lecteur
function derive(dy,dp,sec,retard=0,cb,src=''){ let k0=0; if(calm){ if(cb)fond(sec,cb,src,retard); return; } return fond(sec,k=>{ const d=k-k0; k0=k; if(!down){E.yaw+=dy*d;E.pitch+=dp*d;} cb&&cb(k); },src,retard); }
const ecart=y=>Math.atan2(Math.sin(y-E.yaw),Math.cos(y-E.yaw));
const versPoint=(p,sec=2.6,retard=0)=>{ const d=E.dirTo(p); derive(ecart(d.yaw)*.8,(d.pitch*.8-E.pitch)*.7,sec,retard); };
// la seule touche d'un poème : quand on a fini de le lire
const page=async()=>{ if(lect.fin)return; lect.fin=true; await suite0(); };
const suite=async t=>{ if(!lect||permis('s')){ if(apres()){ if(t===undefined&&lect.fin)return; lect.fin=true; } else if(lect&&t===undefined&&milieu()){ lect.attente=true; return; } return suite0(t); }
 if(milieu()){ lect.attente=true; if(t!==undefined)await vivant(sleep(.7)); return; } if(avant()){ if(t!==undefined)await vivant(sleep(.6)); return; } return page(); };
const suite0=async(t='Toucher pour continuer')=>{ signe(t); let f; await vivant(new Promise(r=>{f=()=>r();taps.push(f)})).finally(()=>taps=taps.filter(x=>x!==f)); signe(null); if(lect)lect.depuis=0; };
async function tenirSeul(sec,{on,prog,bloque}={}){ const src=String(prog||''); on&&on(true);
 if(milieu()||(avant()&&bloque)){ if(prog)await vivant(E.tween(bloque?sec*.8:1.7,k=>prog(k,true,.016))); else await vivant(sleep(1)); on&&on(false); return; }
 if(avant()){ if(prog){fond(sec*1.7,prog,src);await vivant(sleep(.8));} else await vivant(sleep(1.2)); return; }
 if(prog)fond(sec*1.5,prog,src,1.4); await page(); }
async function glisserSeul(f){ const src=String(f); if(milieu()||avant()){ await vivant(E.tween(1.6,k=>f(k))); return; }
 if(/mots\(|masque\(/.test(src)){ await page(); await vivant(E.tween(1.5,k=>f(k))); return; } fond(4.5,k=>f(k),src,1.2); await page(); }
async function toucheSeul(L){ if(L.length===1)versPoint(L[0][0],2.8,apres()?1:0); if(!apres())await vivant(sleep(milieu()?.4:.9)); }
async function tenir(t,sec,{on,prog,retour=1.6,bloque}={}){ if(doux('tenir'))return tenirSeul(sec,{on,prog,bloque}); signe(t,true); let h=false,k=0,done; const set=v=>{if(h===v)return;h=v;on&&on(v)}; const dn=e=>{e.preventDefault?.();set(true)},u=()=>set(false); S.addEventListener('pointerdown',dn);addEventListener('pointerup',u);addEventListener('pointercancel',u);holdFn=set; const kd=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();set(true)}}; S.addEventListener('keydown',kd);
 let alive=true; const j=jeton; const p=new Promise(r=>done=r); const hk=dt=>{ if(!alive||j!==jeton)return; k=Math.max(0,Math.min(1,k+(h?dt/sec:-dt/sec*retour))); Sg.style.strokeDashoffset=1-k; prog&&prog(k,h,dt); if(k>=1){alive=false;done();} }; E.hooks.push(hk);
 try{await vivant(p)} finally{ E.hooks.splice(E.hooks.indexOf(hk),1); S.removeEventListener('pointerdown',dn);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);S.removeEventListener('keydown',kd);holdFn=null;signe(null);} acquis(); }
async function glisser(t,px,f){ if(doux('glisser'))return glisserSeul(f); signe(t,false,'drag'); let k=0,cb,ok; const p=new Promise(r=>ok=r); cb=(dx,dy)=>{k=Math.min(1,k+(Math.abs(dx)+Math.abs(dy))/px);f(k);if(k>=1)ok();}; drags.push(cb); const ky=e=>{if(e.key.startsWith('Arrow'))cb(px/9,0)}; addEventListener('keydown',ky); try{await vivant(p)}finally{drags=drags.filter(x=>x!==cb);removeEventListener('keydown',ky);signe(null);} acquis(); }

// ---- points à toucher
let PT=[];
function points(L){ $('pts').replaceChildren(); PT=L.map(o=>{ const b=document.createElement('button'); b.className='pt loin'+(o.pas?' pas':'')+(o.nu?' nu':'')+(o.bout!=null?' bout':'')+(o.obj?' obj':'')+(o.guide?' guide':'')+(o.clos?' clos':o.lu?' lu':''); b.append(document.createElement('i')); const s=document.createElement('span'); s.textContent=o.n; b.append(s); b.setAttribute('aria-label',o.n); b.onclick=()=>o.f(); b.onfocus=()=>{ if(b.matches(':focus-visible')&&!E.project(o.p).ok){const d=E.dirTo(o.p);E.lookAt(d.yaw,d.pitch*.7,.8);} }; $('pts').append(b); return {...o,b}; }); }
E.hooks.push(()=>{ let bord='',best=1e9; const cx=innerWidth/2,cy=innerHeight/2; let pres=null; for(const o of PT){ const q=E.project(o.p); o.b.classList.toggle('loin',!q.ok||(o.si&&!o.si())||(E.B&&E.B.u.show.value<.85)); if(q.ok){o.b.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; const d=Math.hypot(q.x-cx,q.y-cy); if(d<best){best=d;pres=o;}} o.b.classList.remove('pres'); }
 if(pres&&best<Math.min(innerWidth,innerHeight)*.42)pres.b.classList.add('pres');
 if(PT.length&&PT.some(o=>o.seul)&&!PT.some(o=>!o.b.classList.contains('loin'))&&!E.B){ const d=E.dirTo(PT.find(o=>o.seul).p); bord=Math.sin(d.yaw-E.yaw)>0?'g':'d'; } if($('bord').getAttribute('class')!==bord)$('bord').setAttribute('class',bord); });
const touche=async(...L)=>{ if(doux('touche'))return toucheSeul(L); await vivant(new Promise(r=>points(L.map(([p,n])=>({p,n,seul:true,f:()=>r()}))))); points([]); acquis(); };

// ---- téléphone
const Te=$('tel'); let telF=null; Te.onclick=()=>telF&&telF();
function tel(h,m,vib=true){ const L=$('lumtel'); if(!h){Te.className='';Te.tabIndex=-1;L.className='';return;} const b=Te.querySelector('b'); b.textContent=h.replace(':','h'); b.hidden=$('heure').classList.contains('v'); const e=Te.querySelector('em'); e.textContent=m||''; e.hidden=!m; Te.tabIndex=m||!b.hidden?0:-1; L.className='v'; Te.className=''; void Te.offsetWidth; Te.className='v'; if(vib){void L.offsetWidth;L.classList.add('vib');Te.classList.add('vib');if(!calm)E.shake=Math.max(E.shake,.10);} }
const toucheTel=async()=>{ if(doux('tel')){ if(apres())return page(); await vivant(sleep(1.7)); return; } let f; try{ await vivant(new Promise(r=>{f=()=>r();telF=f;taps.push(f);})); }finally{ telF=null; taps=taps.filter(x=>x!==f); } };
const heure=async h=>{ const e=$('heure'); e.className=''; await vivant(sleep(.35)); e.textContent=h; e.className='v'; };
const reset=()=>{ E.set({wet:0,warm:0,expo:1,lid:0,sat:1,drunk:0,blur:0,houle:0},2.2); E.stiff=0;{const d=E.dolly||0; if(d)E.tween(.9,k=>{E.dolly=d*(1-k)});} E.roll=0;E.bob=0; neige.want=fumee.want=vapeur.want=0; pluie.want=0;pluie.speed=0;poussiere.want=0; fanV=1.1; disqueOn=true; if(braise)braise.visible=false; };
const va=async(n,o)=>{ await vivant(E.go(n,o)); };
const B1=[.35,-2,1.5],B2=[-1.42,-3.45,.98],O=[0,.12,1.22],TJ=[0,0,1.25],RAD=Math.PI/180;
const lim=(yaw,pitch,dy,dp)=>({yaw:yaw*RAD,pitch:pitch*RAD,dy:dy*RAD,dp:dp*RAD}), vue=(yaw,pitch,dy=70,dp=34,o={})=>({yaw:yaw*RAD,pitch:pitch*RAD,lim:lim(yaw,pitch,dy,dp),...o});
const bureau=(o={})=>({pos:O,...vue(0,-12,75,30),...o});

// ================= JEUDI =================
const J=[
['6h15',async()=>{ E.par.lid=1; E.set({lid:.16},.5); poussiere.want=.35; await va('B2_dawn',{pos:B2,...vue(-10,64,26,20)}); E.stiff=.93; await heure('6h15');
  await dis(`Je me réveille les yeux fixés sur le plafond
Paralysie du corps, l’esprit est libre
C’est désagréable, mais au moins c’est honnête`,{pas:1.3});
  await tenir('Maintenir pour bouger',3.4,{on:h=>{E.shake=h?.12:0},prog:(k,h)=>{E.stiff=.93*(1-k);if(h)E.shake=Math.max(E.shake,.10);E.set({lid:.16*(1-k)},3)}}); }],
['7h35',async()=>{ poussiere.want=1; await va('B1_morning',{pos:B1,...vue(18,-6,180,45)}); await heure('7h35'); await dis(`Je sors du lit
Je vide ma bouteille d’eau`); await touche([[-.40,-3.76,.76],'La bouteille d’eau']); await dis(`Mes lèvres gercées
revivent un peu
La bouche déserte
Une oasis.`); await suite(); await dis(`J’éteins le ventilateur
Qui me caresse le corps`); await touche([[-1.05,-2.25,2.42],'Le ventilateur']); fanV=0; await attends(1.2); await dis(`Je me lève, j’ouvre la porte
La journée commence.`); await touche([[0,0,1.1],'La porte']); }],
['7h40',async()=>{ await va('bain',{pos:[0,0,1.5],...vue(0,-14,80,40)}); await heure('7h40'); await dis(`J’ai fait un café
qui refroidit.
L’eau tiède remplit mon bain.
Je regarde mes pieds.`); await suite(); await dis(`Je mets ma tête sous l’eau.
J’écoute mon cœur qui bat.`); let ph=0; await tenir('Maintenir la tête sous l’eau',6.5,{retour:.25,on:h=>E.set({wet:h?1:0},h?2.6:3.5),prog:(k,h,dt)=>{ if(h){ph+=dt;const b=ph%1.05;E.par.expo=1-.16*(Math.exp(-((b-.08)**2)*260)+.7*Math.exp(-((b-.32)**2)*260));} }}); E.set({wet:0},3); await attends(.7); }],
['8h02',async()=>{ await va('metro',{pos:[0,0,1.6],...vue(0,-2,85,28)}); await heure('8h02'); await dis(`Au métro, on attend la rame
avec les inconnus qui sont
comme nous. Voisins qui
ne se connaissent pas.`); await suite(); await dis(`Moi, je suis dans ma bulle
avec ma musique.
Je fredonne.
Je fais des pas de danse.`); const d={on:1}; const hk=(dt,t)=>{E.roll=Math.sin(t*3.1)*.022*d.on;E.bob=Math.abs(Math.sin(t*3.1))*.022*d.on}; if(!calm)E.hooks.push(hk); try{await suite();}finally{d.on=0;E.roll=0;E.bob=0;const i=E.hooks.indexOf(hk);if(i>=0)E.hooks.splice(i,1);} await dis(`Et quand les portes s’ouvrent enfin
le corps serré me bloque la porte.`); await touche([[0,5,1.5],'Monter dans la rame']); E.shake=calm?0:1.1; await dis(`Je quitte ces cons, et je prends un vélo.`); await suite(); }],
['8h12',async()=>{ await va('velo',{pos:[0,0,1.62],...vue(0,-14,60,26)}); await heure('8h12'); await efface(); let sp=0,phase=0; const txt=[`C’est facile le vélo jusqu’à Opéra,
c’est une descente, c’est pratique.`,`Mais si je lâche le guidon,
j’ai peur de lâcher le guidon.`]; await tenir('Tenir le guidon',10,{retour:.12,prog:(k,h,dt)=>{ sp+=((h?1:0)-sp)*(1-Math.exp(-dt*1.6)); E.dolly=k*2.4; if(!calm){E.bob=Math.sin(E.t*11)*.006*sp; E.roll=h?Math.sin(E.t*1.3)*.012:Math.sin(E.t*5)*.05*Math.min(1,k*6);} E.set({blur:sp*.9},4); if(k>.06&&phase===0){phase=1;dis(txt[0]).catch(()=>{});} if(k>.52&&phase===1){phase=2;dis(txt[1]).catch(()=>{});} }}); E.roll=0;E.bob=0; }],
['9h30',async()=>{ E.set({blur:0},3); E.dolly=0; await va('cafe',{pos:[0,0,1.6],...vue(0,-8,90,30)}); await heure('9h30'); await dis(`La salle de café.
Sous les LED au plafond
Potins et collègues.`); await touche([[-1.15,3.6,.75],'Laurent']); await dis(`Bonjour Laurent.`,{garder:true}); await touche([[.62,3.7,.8],'Julian']); await dis(`Good morning Julian.`,{garder:true}); await suite(); await dis(`C’est mon moment préféré.`); await suite(); }],
['10h32',async()=>{ await va('O_grey',bureau()); await heure('10h32'); const L=[`J’ai bâillé au bureau.`,`Mes yeux lourds
qui piquent un peu.`,`Les paupières rebelles.`]; for(const l of L){ await dis(l); E.set({lid:.86,blur:2.5},.42); await attends(1.6); await suite('Toucher pour garder les yeux ouverts'); E.set({lid:.05,blur:0},9); await attends(.5);} await dis(`Ce soir je me couche tôt.`); await suite(); }],
['11h02',async()=>{ E.set({lid:0,blur:0}); await va('O_grey',bureau({dur:1})); await heure('11h02'); tel('11:02','Notification'); await dis(`Notification.`); signe('Ne pas regarder'); const reg=()=>{E.shake=.15;}; telF=reg; await attends(1.2); await dis(`Mais je ne regarde
pas tout de suite.
/
Moi, j’ai des choses à faire.
Moi, j’ai une vie, tu sais.
Des KPIs, des objectifs.
Un rôle important.`,{pas:1.05}); telF=null; await suite('Regarder quand même'); tel(null); await dis(`De toute façon, j’ai déjà
aperçu que ce n’était
pas toi.`); await suite(); }],
['12h38',async()=>{ await va('terj',{pos:TJ,...vue(0,-14,110,34)}); vapeur.u.org.value.copy(V3([.18,.66,.80])); vapeur.want=1; await heure('12h38'); await dis(`Je mange dehors.
Le soleil chauffe
les tables en métal.
/
Les bureaux
se sont vidés
sur le trottoir.`); await suite(); await dis(`Des costumes.
Des badges.
Des cigarettes.
/
Les conversations
se mélangent
aux sirènes
et aux couverts.`); await suite(); await dis(`Je regarde les gens
qui retournent travailler.
/
Je prends mon temps.`,{pas:1}); await suite('Prendre son temps'); tel('12:38',''); await dis(`Mon téléphone vibre.
Je le laisse
dans ma poche.`); await suite('Le laisser'); tel(null); }],
['13h54',async()=>{ vapeur.want=0; await va('O_grey',bureau()); await heure('13h54'); await dis(`Je reviens de la pause déjeuner.
Le bureau sent encore
le café et le plastique chaud.`); await suite(); await dis(`Les écrans sont allumés.
Personne ne parle vraiment.
On échange des phrases
qui ne demandent pas de réponse.`); await suite(); await dis(`Je m’assois.
Mon café de ce matin
est toujours là.`); await touche([[.44,.70,.82],'Le café de ce matin']); const d=E.dirTo([.44,.70,.80]); await vivant(E.lookAt(d.yaw,d.pitch+.12,2)); await dis(`La mousse a disparu.
Une pellicule sombre
recouvre la surface.
/
Je le regarde quelques secondes
comme si j’attendais
qu’il redevienne chaud.`,{pas:1}); await tenir('Attendre',4); await dis(`Puis j’ouvre Outlook.`); await touche([[-.33,1.10,1.10],'Outlook']); }],
['15h41',async()=>{ await va('O_grey',bureau({dur:1})); vivant(E.second('O_ray')).catch(()=>{}); await heure('15h41'); await dis(`Le soleil traverse enfin
les stores du bureau.
Une bande de lumière
vient mourir sur mon clavier.`); await vivant(E.load('O_ray')); await glisser('Glisser pour laisser entrer le soleil',Math.min(1300,innerWidth*1.6),k=>{if(E.A)E.A.u.mix2.value=k}); poussiere.want=1; await vivant(E.go('O_ray',{pos:O,yaw:E.yaw,pitch:E.pitch,instant:true,lim:lim(0,-12,75,30)})); await dis(`Je retire mes écouteurs.
/
J’entends les respirations,
les soupirs,
les claviers mécaniques,
les notifications Bloomberg.`,{pas:.95}); await suite(); await dis(`Toute une journée
qui fait semblant
d’être importante.`); await suite(); }],
['16h20',async()=>{ await va('O_ray',bureau({dur:1})); poussiere.want=1; await heure('16h20'); tel('16:20','…'); await dis(`Mon téléphone vibre.
Cette fois,
c’est toi.`); signe('Lire ton message'); await toucheTel(); E.set({warm:.35},1.2); await dis(`Je lis ton message
une fois.`); signe('Le relire'); await toucheTel(); signe(null); E.set({warm:.85,expo:1.07},.8); await dis(`Puis une deuxième.`,{garder:true}); await suite(); tel(null); await dis(`Je souris sans m’en rendre compte.
Le bureau
a l’air un peu moins gris.`); await suite(); await dis(`Je remets mes écouteurs.
Il ne reste plus
que deux heures.`); await suite(); }],
['18h00',async()=>{ E.set({warm:0,expo:1}); await va('O_eve',bureau()); poussiere.want=.8; await heure('18h00'); await dis(`La journée est finie.
Les bureaux se vident
comme une salle de cinéma
quand le générique apparaît.`); await suite(); await dis(`Je passe devant la machine à café.
Le gobelet est toujours là.
Je le prends.`); await touche([[.44,.70,.82],'Le gobelet']); await dis(`Le café est froid.
Amer.
Il a attendu toute la journée,
comme moi.`,{pas:1}); await tenir('Le verser dans l’évier',3,{prog:k=>{E.par.sat=1-k*.45}}); E.set({sat:1},.5); await dis(`Je le verse dans l’évier.
L’eau devient noire
quelques secondes,
puis disparaît.`); await suite(); await dis(`J’éteins mon écran.`); await touche([[.33,1.10,1.10],'Éteindre l’écran']); E.set({expo:.45},2); await dis(`Je m’en vais.`); await suite(); }],
['18h12',async()=>{ E.set({expo:1}); poussiere.want=0; await va('roof',{pos:[0,0,1.65],...vue(-4,2,95,30)}); await heure('18h12'); await dis(`« Afterwork sur le toit ? »
M’a dit mon collègue.
Alors on monte.
Quelques verres.`); await suite(); await dis(`Le soleil est déjà
de l’autre côté des immeubles.
/
Au loin,
la tour Eiffel
dépasse des toits.`); await touche([[-150,900,190],'La tour Eiffel']); await dis(`La colonne
de la place Vendôme
n’a plus l’air
si grande vue d’ici.`); await touche([[95,330,7],'La colonne']); const d=E.dirTo([95,330,7]); await vivant(E.lookAt(d.yaw,d.pitch+.02,1.8)); await dis(`Il y a une statue
tout en haut.
Je ne l’avais
jamais remarquée.`); await suite(); }],
['19h48',async()=>{ poussiere.want=.9; await va('B1_dusk',{pos:B1,...vue(150,-12,180,45)}); await heure('19h48'); await dis(`Je rentre chez moi.
Je retire ma chemise.
Dedans,
je suis toujours
un peu à l’étroit.
Je la laisse tomber
sur une chaise.`); await touche([[.45,-3.75,.72],'La chaise']); await dis(`Puis c’est mon tour.
Je m’allonge
sur le lit.
Sans enlever mes chaussures.`); await touche([[-1.42,-2.9,.78],'Le lit']); await vivant(E.lookAt(E.yaw,1.0,2.2)); await dis(`Le plafond
est le même
que ce matin.
/
Je ferme les yeux
quelques minutes.`); await tenir('Fermer les yeux',3,{prog:k=>{E.par.lid=E.to.lid=k*1.05}}); await dis(`Je m’endors.`); await attends(1.6); }],
['21h00',async()=>{ E.par.lid=E.to.lid=1.05; poussiere.want=0; await va('B1_dark',{pos:B1,...vue(150,-8,180,45),instant:true}); await dis(`Putain.`,{pas:.3}); E.set({lid:0},9); E.shake=calm?0:1.4; await heure('21h00'); tel('21:00','3 appels manqués'); await dis(`Je suis en retard.
Je me réveille
en sursaut.
La chambre est noire.
Trois appels manqués.`,{pas:.3}); await suite('Vite'); tel(null); await dis(`Je saute
dans la douche.
L’eau est trop chaude.`,{pas:.26}); E.shake=calm?0:.6; await suite('Plus vite'); await dis(`Je cherche une chemise.
Les mêmes gestes
qu’à huit heures,
mais plus vite.`,{pas:.24}); await touche([[.45,-3.75,.72],'Une chemise']); E.shake=calm?0:.6; await dis(`Mes amis
m’attendent en terrasse.
Je regarde l’heure.
Je suis déjà essoufflé.`,{pas:.24}); await suite(); }],
['21h48',async()=>{ await va('tern',{pos:TJ,...vue(0,-12,110,34)}); await heure('21h48'); await dis(`Je suis avec eux.
Les verres s’entrechoquent.
Quelqu’un raconte
une histoire.
Je souris.
Je hoche la tête
quand on me parle.`); await suite(); await dis(`Mais j’ai un œil
sur mon téléphone.
/
J’attends
que tu me dises
quand tu te libères.`,{pas:1}); E.set({blur:1.6,drunk:.5},.6); await tenir('Attendre',4.5); tel('21:48','Notification'); await dis(`Notification.
Je bondis
sur mon téléphone.`,{pas:.3}); signe('Lire ton message'); await toucheTel(); signe(null); tel('21:48','« J’arrive. »',false); E.set({blur:0,drunk:0,warm:.3},2); await dis(`C’est toi.
« J’arrive. »
/
J’avoue,
j’ai décroché
de la conversation.`); await suite(); tel(null); }],
['22h23',async()=>{ await va('tern',{pos:TJ,...vue(20,2,110,34),dur:1.2}); await heure('22h23'); await dis(`Tu es arrivée.
Tu as dit bonsoir
à mes amis.
Puis nos regards se sont croisés.
Je me suis levé.`,{pas:.9}); await suite(); await dis(`Tu n’as pas voulu
t’asseoir.
/
Tu m’as demandé
si on pouvait y aller.
Alors on est partis.`); await tenir('Partir avec toi',4,{prog:k=>{E.dolly=k*1.1;E.par.expo=1-.35*k;E.par.blur=k*2}}); await dis(`La terrasse
était encore pleine.
Les verres,
les rires,
les cigarettes.
Tout est resté derrière nous.`); await suite(); await dis(`On est rentrés
chez moi.
C’est plus facile.`); await suite(); }],
['1h26',async()=>{ E.dolly=0; E.set({expo:1,blur:0,warm:.12}); poussiere.want=.5; fumee.u.org.value.copy(V3([-1.80,-2.2,1.20])); await va('B1_night',{pos:B1,...vue(96,-4,180,45)}); fumee.want=1; braise.visible=true; await heure('1h26'); await dis(`Assise à la fenêtre sur mon lit
Elle fume sa cigarette du bout des doigts
Elle regarde derrière moi, l’aiguille qui glisse
Sur le disque noir de R&B
Qui nous a servi de leitmotiv ces derniers jours`,{pas:1}); await suite(); await dis(`Je regarde ses yeux entre la fumée
Et les longues cendres grises
Je voudrais qu’elle cendre
Dans mon cœur ses sentiments`,{pas:1.1}); await suite(); await dis(`Mais elle ne bouge pas
Elle ne fume pas fort
Elle est gracieuse et solennelle
On est restés comme ça pendant longtemps`,{pas:1.1}); await suite(); disqueOn=false; await dis(`Alors le disque s’est terminé
Il a grésillé un peu dans mes enceintes`); await touche([[1.99,-2.21,.80],'Retourner le disque']); braise.visible=false; fumee.want=0; await dis(`Mais quand je me suis levé pour le retourner
Elle m’a dit qu’elle devait y aller`); await suite(); }],
['1h35',async()=>{ fumee.want=0; await va('B1_night',{pos:B1,...vue(9,-4,180,45),dur:1.4}); E.shake=calm?0:1.5; await heure('1h35'); await dis(`J’ai entendu
la porte claquer.
/
Le silence
est revenu
dans l’appartement.`,{pas:.9}); await suite(); fanV=.5; await va('B2_night',{pos:B2,...vue(-10,58,40,26),dur:3}); await dis(`J’aimerais bien
rentrer chez moi.
/
Mais je suis déjà
dans mon lit.`,{pas:1.2}); await suite(); await dis(`Alors je regarde le plafond,
Et je m’endors doucement`,{pas:1.4}); await tenir('Fermer les yeux',5,{prog:k=>{E.par.lid=E.to.lid=k*1.05}}); }]
];
async function jeudi(i=0){ coupe(); enJeudi=true; enCours=null; ouSalle=null; menu('Les heures','Jeudi',J.map(([h])=>h),jeudi); $('quitter').hidden=false; $('quitter').textContent='Quitter jeudi'; $('bheures').hidden=false; const j=jeton;
 try{ for(;i<J.length;i++){ if(E.par.lid<.9)reset(); $('heure').className=''; const nx={0:'B1_morning',1:'bain',2:'metro',3:'velo',4:'cafe',5:'O_grey',7:'terj',8:'O_grey',9:'O_ray',11:'O_eve',12:'roof',13:'B1_dusk',14:'B1_dark',15:'tern',17:'B1_night',18:'B2_night'}[i]; if(nx)setTimeout(()=>j===jeton&&E.load(nx).catch(()=>{}),2500); await J[i][1](); await efface(); }
  await rapporte('gobelet','B1'); }catch(e){ if(!(e instanceof Stop)) panne(e); } }

// ================= LA MAISON =================
// Le plan : chambre → couloir (Tales, cuisine, Londres, L’Art de Tomber, salle de bain, trappe, grenier) → salon (salle à manger) → couloir du fond (Recueil, la plage de Rio, le métro, et Montréal tout au bout)
const N={ B1:{t:'B1_night',p:B1,yaw:Math.PI*.72,v:[['B1','C1',[0,-.25,.05],'Sortir dans le couloir']]},
 C1:{t:'C1_night',p:[0,.75,1.55],v:[[0,'C2',[0,3.1,.03],'Avancer'],[0,'B1',[0,-.75,.05],'La chambre']]},
 C2:{t:'C2_night',p:[0,3.75,1.55],v:[[0,'C3',[0,5.5,.03],'Avancer'],[0,'C1',[0,1.6,.03],'Revenir vers la chambre']]},
 C3:{t:'C3_night',p:[0,6,1.55],v:[[0,'C2',[0,4.2,.03],'Revenir']]},
 K:{t:'H_cuis',p:[.10,-.85,1.5],yaw:.02,pitch:-.26,v:[],sortie:'C1',porte:[1.2,-2.0,1.05]},
 W:{t:'H_bain',p:[.10,-.55,1.5],yaw:0,pitch:-.20,v:[],sortie:'C3',porte:[-.7,-1.8,1.05]},
 SA:{t:'H_sal',p:[-.55,-.35,1.5],yaw:.30,pitch:-.10,v:[],sortie:'C3',porte:[-1.1,-2.54,1.05]},
 R:{t:'S_rio',p:[0,0,1.55],yaw:.02,pitch:.02,v:[],sortie:'F1',porte:[.45,-2.85,1.15],mer:true},
 M1:{t:'S_M1',p:[4.75,0,1.55],yaw:.10,pitch:.01,v:[[0,'M2',[4.4,4.2,.03],'Avancer sur le quai']],sortie:'F1',porte:[5.75,-2.80,1.12],quai:true},
 M2:{t:'S_M2',p:[4.75,8.6,1.55],v:[[0,'M3',[4.4,12.6,.03],'Avancer'],[0,'M1',[4.4,4.6,.03],'Revenir vers la porte']],quai:true},
 M3:{t:'S_M3',p:[4.75,17.2,1.55],v:[[0,'M2',[4.4,13.4,.03],'Revenir']],quai:true},
 CV:{t:'S_cave',p:[0,0,1.5],yaw:-1.42,pitch:-.30,v:[],sortie:'C3',porte:[0,-2.15,.75],libre:true},
 L:{t:'S_lac',p:[0,0,1.95],yaw:0,pitch:-.27,v:[],sortie:'K',porte:[0,-3.6,.45],libre:true},
 H:{t:'S_herbe',p:[0,-.5,1.38],yaw:.12,pitch:-.10,v:[],sortie:'CV',porte:[0,-2.5,.95],libre:true},
 F1:{t:'F1_night',p:[0,.95,1.55],v:[[0,'F2',[0,3.0,.03],'Avancer']],sortie:'SA',porte:[0,.20,1.15]},
 F2:{t:'F2_night',p:[0,3.75,1.55],v:[[0,'F1',[0,1.8,.03],'Revenir']],sortie:'F1'} };
const PORTE={ genes:[-.98,2.1,1.15,'Tales of Unidays'],cuisine:[.98,2.9,1.15,'La cuisine'],londres:[-.98,4.7,1.15,'Taux Variables et Sentiments Fixes'],tomber:[.98,5.5,1.15,'L’Art de Tomber'],bain:[-.98,7.3,1.15,'La salle de bain'],salon:[0,8.2,1.15,'Le salon'],parquet:[0,6.9,.05,'Descendre à la cave'],herbes:[.05,5.5,.95,'La porte entrouverte'],
 confiteor:[-2.95,-.75,1.10,'Le confiteor du bon vivant'],fond:[-1.93,2.72,1.05,'Plus loin dans la maison'],lac:[2.16,-1.42,1.10,'Le jardin'],recueil:[-.98,1.9,1.15,'Recueil'],rio:[.98,3.3,1.15,'La plage'],metro:[-.98,3.35,1.15,'Le métro'],montreal:[0,6.0,1.10,'Montréal'] };
const PRES={B1:[],C1:['genes','cuisine','salon'],C2:['genes','cuisine','londres','tomber','salon'],C3:['tomber','londres','bain','salon','parquet'],K:['lac'],W:[],SA:['confiteor','fond'],F1:['recueil','rio','metro'],F2:['rio','metro','montreal'],R:[],M1:[],M2:[],M3:[],CV:['herbes'],H:[],L:[]};
const nomDe=n=>({K:'à la cuisine',W:'à la salle de bain',SA:'au salon',B1:'à la chambre',CV:'à la cave'}[n]||'au couloir'), dehors=()=>'Revenir '+nomDe(retour);
let ici='B1',occupe=false;
const BIBLIO={B1:[1.45,-4.0,1.62],SA:[.15,-2.38,1.40]}; // les deux bibliothèques de la maison
const objetsDe=(n,f)=>OBJETS.filter(o=>o[1].includes(n)).map(([k,,p,nom])=>({p,n:nom,obj:true,lu:sac.lu.includes(k),f:()=>lire(k,p,f)}));
function placer(){ const n=N[ici],G=suggere(ici),L=n.v.map(([, vers,p,nom])=>({p,n:nom,pas:true,guide:G.vers===vers,f:()=>marche(vers)}));
 for(const k of PRES[ici]){const q=PORTE[k];L.push({p:q,n:q[3],lu:k==='montreal'&&sac.lu.includes('mtl0'),guide:G.porte===k,f:()=>seuil(k)});}
 L.push(...objetsDe(ici,placer)); if(n.quai)L.push({p:PTRAME,n:'La rame',si:rameLa,lu:sac.lu.includes('m_rame'),f:()=>lire('m_rame',PTRAME)}); for(const t of TABLEAUX)if(t.n.includes(ici))L.push({p:t.p,n:t.nom,obj:true,lu:sac.lu.includes('d_'+t.k),aire:t.aire,f:()=>tableau(t,placer)}); if(BIBLIO[ici])L.push({p:BIBLIO[ici],n:'La bibliothèque',f:()=>bibliotheque(placer)});
 if(ici==='CV')L.push(...bouteilles()); if(ici==='L')L.push(...auLac());
 if(n.porte)L.push({p:n.porte,n:'Revenir '+nomDe(n.sortie),pas:true,guide:!!G.sortie&&!n.mer&&!n.quai&&!n.libre,f:()=>{son('ferme');chambre(n.sortie);}});
 if(ici==='B1')L.push({p:[-1.42,-2.85,.80],n:'S’allonger',guide:!!G.lit,f:()=>{son('lit');jeudi(0);}}); if(ici==='C2'||ici==='C3')L.push({p:[.64,4.55,1.30],n:'Monter au grenier',f:()=>grenier()});
 if(n.sortie){retour=n.sortie;$('quitter').textContent=dehors();$('quitter').hidden=false;}
 points(L); prepare(OBJETS.filter(o=>o[1].includes(ici)).map(o=>BRUIT[o[0]])); if(ici==='CV')prepare(['tinte','bouchon','verse','repose_v']); if(ici==='CV'&&!VIDEES.size&&!sac.lu.some(k=>k.startsWith('bar/')))annonce('Prenez une bouteille.'); if(ici!=='L')peuple=false; else if(!peuple){ peuple=true; flotte().then(()=>{ if(ici!=='L'||!PT.length)return; if(FLOTTE.length)placer(); if(!FLOTTE.length)annonce('Une feuille vous attend près de la lanterne.'); else if(!sac.lu.includes('lac0')){ sac.lu.push('lac0'); garde(); annonce('Ouvrez un bateau, ou laissez un mot sur l’eau.'); } }).catch(()=>{}); } if(ici==='K'&&!sac.lu.includes('jar0')){ sac.lu.push('jar0'); garde(); annonce('À droite, la porte du jardin est ouverte.'); } if(ici==='L'){ prepare(['prend','page1','page2','page3','plouf']); } }
// ---- les dessins de Noam, accrochés dans la maison : on s'approche, on regarde
const TABLEAUX=[{k:'oeil',n:['C1','C2'],nom:'Un tableau',p:[-.96,.95,1.28],aire:[[-.96,.95,1.62],[-.96,1.32,1.98]],r:.777},{k:'paysage',n:['C3','C2'],nom:'Un tableau',p:[.96,6.9,1.28],aire:[[.96,6.9,1.62],[.96,7.25,1.98]],r:.728},{k:'anatomie',n:['SA'],nom:'L’Anatomie d’un meurtrier',p:[2.05,2.56,1.50],aire:[[2.05,2.56,1.80],[2.3,2.56,2.1]],r:.749}];
async function tableau(t,apres){ if(occupe)return; coupe(); son('cadre'); try{ const d=E.dirTo(t.aire[0]); vivant(E.lookAt(d.yaw,d.pitch*.8,1.1)).catch(()=>{}); const i=document.createElement('img'); i.className='pochette dessin'; i.alt=t.nom; i.src=`img/n_${t.k}.webp`; menage.push(()=>i.remove()); await vivant(i.decode().catch(()=>{})); const h=Math.min(innerHeight*.76,innerWidth*.88/t.r),w=h*t.r; Object.assign(i.style,{width:w+'px',height:h+'px',left:(innerWidth-w)/2+'px',top:(innerHeight-h)*.40+'px'}); document.body.append(i); const o=E.project(t.aire[0]); await vivant(i.animate([{transform:`translate(${o.x-innerWidth/2}px,${o.y-innerHeight*.45}px) scale(.3)`,opacity:0},{transform:'none',opacity:1}],{duration:calm?200:1100,easing:'cubic-bezier(.3,.7,.2,1)',fill:'both'}).finished); E.set({expo:.55,blur:1.6},3); if(!sac.lu.includes('d_'+t.k)){sac.lu.push('d_'+t.k);garde();} await suite('Toucher pour refermer'); E.set({expo:1,blur:0},3); await vivant(i.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.94)'}],{duration:600,fill:'both'}).finished); i.remove(); apres(); }catch(e){ E.set({expo:1,blur:0},3); if(!(e instanceof Stop))panne(e); } }
async function lire(k,q,apres=placer){ if(occupe)return; coupe(); son(BRUIT[k]); const clair=N[ici].mer||N[ici].quai||ici==='H'; if(clair)E.set({expo:.50},1.8); try{ if(q){const d=E.dirTo(q); vivant(E.lookAt(d.yaw+(innerWidth>800?.18:0),d.pitch-(innerWidth>800?0:.12),1.3)).catch(()=>{});} const l=poeme(k==='m_rame'?'met/Trajet':MAISON[k]); lect=l; await l.r(); lect=null; if(!sac.lu.includes(k)){sac.lu.push(k);garde();} await suite('Toucher pour refermer'); await efface(); $('ombre').className=''; if(clair)E.set({expo:1},2.2); apres(); }catch(e){ if(!(e instanceof Stop))panne(e);} }
async function marche(vers){ if(occupe)return; son(N[ici].quai?'pasq':'pas',.9); occupe=true; points([]); silence(); signe(null); const a=N[ici],b=N[vers]; const dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1]; const y=Math.atan2(-dx,dy); let yaw=E.yaw,dif=Math.atan2(Math.sin(y-E.yaw),Math.cos(y-E.yaw)); yaw=E.yaw+dif; ici=vers; if(vers==='B1')yaw=Math.PI*.93;
 try{ await E.go(b.t,{pos:b.p,yaw,pitch:E.pitch*.3,walk:true,dur:calm?.6:2.3}); }catch(e){panne(e)} occupe=false; placer(); precharge(); }
function precharge(){ for(const [,v] of N[ici].v)E.load(N[v].t).catch(()=>{}); }
async function chambre(n='B1',yaw){ coupe(); enJeudi=false; enCours=null; ouSalle=null; tel(null); const jt=jeton; $('quitter').hidden=$('bheures').hidden=true; reset(); poussiere.want=N[n].mer?0:N[n].quai?.25:.8; if(N[n].mer){E.par.cote=E.to.cote=1;E.set({houle:1},9);} humeur(n); ici=n; try{ await E.go(N[n].t,{pos:N[n].p,yaw:yaw??N[n].yaw??0,pitch:N[n].pitch??-.08,dur:2.2}); }catch(e){return panne(e)} if(jt===jeton&&ici===n&&!enJeudi){placer();precharge();} }
async function rapporte(k,n){ const neuf=!sac.o.includes(k); if(neuf){sac.o.push(k);garde();} E.par.lid>.5&&E.set({lid:0},.8); await chambre(n); annonce(neuf?'Au grenier, désormais : le café froid.':'Vous êtes chez vous.'); }

// ================= OUTILS DES RECUEILS =================
const F=$('frost');
function givre(c='rgba(206,222,238,.93)'){ F.hidden=false; F.style.opacity=1; const w=F.width=Math.ceil(innerWidth/2),h=F.height=Math.ceil(innerHeight/2),x=F.getContext('2d'); x.globalCompositeOperation='source-over'; x.fillStyle=c; x.fillRect(0,0,w,h); for(let i=0;i<1700;i++){ const a=Math.random()*Math.PI,l=8+Math.random()*46,X=Math.random()*w,Y=Math.random()*h; x.strokeStyle=`rgba(${[255,170,232][i%3]},${[255,196,242][i%3]},${[255,224,250][i%3]},${.10+Math.random()*.25})`; x.lineWidth=1+Math.random()*6; x.lineCap='round'; x.beginPath(); x.moveTo(X,Y); x.quadraticCurveTo(X+Math.cos(a)*l*.5+6,Y+Math.sin(a)*l*.5,X+Math.cos(a)*l,Y+Math.sin(a)*l); x.stroke(); } x.globalCompositeOperation='destination-out'; return x; }
async function frotte(label,c){ if(doux('frotte')){ givre(c); F.style.transition='opacity 3.2s ease-in'; void F.offsetWidth; F.style.opacity=0; setTimeout(()=>{F.hidden=true;F.style.opacity=1;F.style.transition=''},3300); await vivant(sleep(.9)); return; } const x=givre(c); let last=null; const wipe=(dx,dy,e)=>{ const X=e?e.clientX/2:Math.random()*F.width,Y=e?e.clientY/2:Math.random()*F.height; x.lineWidth=Math.min(F.width,F.height)*.26; x.lineCap='round'; x.strokeStyle='rgba(0,0,0,.5)'; for(let i=0;i<3;i++){x.beginPath(); x.moveTo((last?.[0]??X)+(Math.random()-.5)*14,(last?.[1]??Y)+(Math.random()-.5)*14); x.lineTo(X,Y); x.stroke();} last=[X,Y]; }; const rl=()=>last=null; addEventListener('pointerup',rl); drags.push(wipe); try{ await glisser(label,innerWidth*2,k=>{if(!down&&k)wipe(0,0)}); }finally{removeEventListener('pointerup',rl);drags=drags.filter(f=>f!==wipe);} F.style.transition='opacity 1.6s'; F.style.opacity=0; setTimeout(()=>{F.hidden=true;F.style.opacity=1;F.style.transition=''},1700); }
const crochet=f=>{ let on=true; const g=(dt,t)=>{if(on)f(dt,t)}; E.hooks.push(g); const fin=()=>{ if(!on)return; on=false; setTimeout(()=>{const i=E.hooks.indexOf(g);if(i>=0)E.hooks.splice(i,1);},0); }; menage.push(fin); return fin; };
function toile(dessin){ const c=document.createElement('canvas'); c.className='toile'; const taille=()=>{c.width=innerWidth;c.height=innerHeight}; taille(); addEventListener('resize',taille); $('ombre').before(c); const x=c.getContext('2d'); let pv=true; const off=crochet((dt,t)=>dessin(x,c.width,c.height,t,dt)); let fini=false; const fin=()=>{ if(fini)return; fini=true; c.style.opacity=0; setTimeout(()=>{off();c.remove();removeEventListener('resize',taille);},900); }; menage.push(fin); return fin; }
const melange=k=>{ if(E.A)E.A.u.mix2.value=k; }, second=async n=>{ await vivant(E.second(n)); };
const mots=f=>{ let i=0; for(const p of T.querySelectorAll('p:not(.s)')){ if(!p.querySelector('span')){ const w=p.textContent.split(' '); p.replaceChildren(...w.flatMap((t,j)=>{const s=document.createElement('span');s.className='mot';s.textContent=t;return j?[' ',s]:[s];})); } for(const s of p.querySelectorAll('span'))f(s,i++); } };
const at=(yaw,pitch,d=5)=>{ const y=yaw*RAD,p=pitch*RAD; return [E.base.x-Math.sin(y)*Math.cos(p)*d,-E.base.z+Math.cos(y)*Math.cos(p)*d,E.base.y+Math.sin(p)*d]; };
const tac=()=>{ navigator.vibrate?.(10); E.shake=Math.max(E.shake,calm?0:.05); Sg.parentNode.parentNode.animate([{transform:'translateX(-50%) scale(1.07)'},{transform:'translateX(-50%) scale(1)'}],160); };
async function regarde(yaw,pitch,label){ if(doux('regarde')){ E.lim=null; const m=milieu(),a=apres(); derive(yaw==null?0:ecart(yaw*RAD),pitch*RAD-E.pitch,m?1.8:a?5:3.6,a?1.4:0); if(a)return page(); await vivant(sleep(m?1.6:1)); return; } E.lim=null; const p=()=>yaw==null?E.pitch-pitch*RAD:0; const s0=Math.sign(E.pitch-pitch*RAD)||1; const ok=()=>{ const dy=yaw==null?0:Math.abs(Math.atan2(Math.sin(yaw*RAD-E.yaw),Math.cos(yaw*RAD-E.yaw))); return dy<.22&&(Math.abs(E.pitch-pitch*RAD)<(yaw==null?.12:.4)||(yaw==null&&Math.sign(E.pitch-pitch*RAD)!==s0)); };
 self.__cible=[yaw,pitch]; signe(label,false,'look'); $('bord').dataset.v=yaw==null?(pitch*RAD>E.pitch?'h':'b'):''; if(yaw!=null)points([{p:at(yaw,pitch,6),n:label,seul:true,f:()=>E.lookAt(yaw*RAD,pitch*RAD,1.2)}]);
 const f=()=>{ E.lookAt(yaw==null?E.yaw:yaw*RAD,pitch*RAD,1.6); }; taps.push(f); try{ await vivant(new Promise(r=>{const q=()=>ok()?r():setTimeout(q,70);q();})); }finally{ taps=taps.filter(x=>x!==f); signe(null); if(yaw!=null)points([]); } await attends(.25); }
async function tourne(deg,label,cb){ if(doux('tourne')){ E.lim=null; const src=String(cb||''),a=apres(); derive(deg*RAD,0,src.includes('heureNue')?5:milieu()?4:Math.max(6,deg/15),a?1.2:0,cb,src); if(a)return page(); await vivant(sleep(milieu()?3.4:.9)); return; } E.lim=null; signe(label,false,'turn'); let k=0,y=E.yaw,auto=0; const f=()=>{auto=Math.min(auto+2.2,6.5)}; taps.push(f); let fini; const p=new Promise(r=>fini=r); const off=crochet(dt=>{ if(auto>0){E.yaw+=dt*1.5;auto-=dt*1.5;} const d=Math.abs(E.yaw-y); y=E.yaw; if(d<1.5)k+=d/RAD; cb&&cb(Math.min(1,k/deg)); Sg.style.strokeDashoffset=1-Math.min(1,k/deg); if(k>=deg)fini(); }); Ss.toggleAttribute('hidden',false); try{ await vivant(p); }finally{ off(); taps=taps.filter(x=>x!==f); signe(null); acquis(); } }
async function tapote(n,label,cb){ if(doux('tapote')){ const a=apres(),coup=async p=>{ for(let i=0;i<n;i++){ await vivant(sleep(p)); cb&&cb(i+1); } }; if(!a){ await coup(n>4?.18:.34); return; } let vif=true; menage.push(()=>vif=false); (async()=>{ await sleep(1.4); for(let i=0;i<n&&vif;i++){ cb&&cb(i+1); await sleep(.55); } })(); await page(); return; } for(let i=0;i<n;i++){ await suite0(Array.isArray(label)?label[i]:label); cb&&cb(i+1); } }
function surGlisse(f){ drags.push(f); return()=>{drags=drags.filter(x=>x!==f)}; }
async function surligne(label,cb){ const L=[...T.querySelectorAll('p:not(.s)')]; L.forEach(p=>p.classList.add('stab')); const n=L.length; await glisser(label,Math.min(900,innerWidth*1.1),k=>{ L.forEach((p,i)=>p.style.setProperty('--k',Math.max(0,Math.min(1,k*n-i))*100+'%')); cb&&cb(k); }); }
const flash=()=>{ E.par.expo=calm?1.4:4.2; E.to.expo=1; E.sp.expo=3; };
const heureNue=h=>{ const e=$('heure'); e.textContent=h; e.className='v'; };
let tpsFin=0; function temps(label,sec,min=60){ if(lect){tpsFin=E.t+1.2;return;} const t0=E.t; signe(label,true); S.dataset.g='wait'; const off=crochet(()=>{ const k=Math.min(1,(E.t-t0)/sec); Sg.style.strokeDashoffset=1-k; St.textContent=`${label} — ${Math.floor(k*min)} min`; if(k>=1)off(); }); tpsFin=t0+sec; }
const attendsL=s=>attends(milieu()?Math.min(s,1.4):lect?.fin?Math.min(s,1.6):s);
const fini=async()=>{ await vivant(new Promise(r=>{const q=()=>E.t>=tpsFin+.4?r():setTimeout(q,100);q();})); signe(null); };
let mouchoirS=null; function mouchoir(k){ if(k===false){ mouchoirS&&mouchoirS.f(); mouchoirS=null; return; } if(k===true||!mouchoirS){ const o={k:1,v:1}; o.f=toile((x,w,h,t)=>{ o.v+=(o.k-o.v)*.1; x.clearRect(0,0,w,h); const s=Math.min(w,h)*.34,X=w*.62,Y=h*(1.16-.62*(1-o.v)); x.save(); x.translate(X,Y); x.rotate(-.16+Math.sin(t)*.02); const g=x.createLinearGradient(-s,-s,s,s); g.addColorStop(0,'#fffaf0'); g.addColorStop(.5,'#e6ddcf'); g.addColorStop(1,'#bfb4a6'); x.fillStyle=g; x.shadowColor='#0008'; x.shadowBlur=30; x.beginPath(); x.moveTo(-s*.1,-s*.95); x.quadraticCurveTo(s*.55,-s*.55,s*.8,-s*.05); x.quadraticCurveTo(s*.5,s*.3,s*.35,s*.9); x.quadraticCurveTo(-s*.15,s*.62,-s*.6,s*.78); x.quadraticCurveTo(-s*.62,s*.1,-s*.85,-s*.2); x.quadraticCurveTo(-s*.4,-s*.4,-s*.1,-s*.95); x.fill(); x.shadowBlur=0; x.strokeStyle='#8d847a66'; x.lineWidth=s*.02; for(const [a,b,c,d] of [[-.1,-.9,-.12,.55],[-.1,-.9,.3,.6],[-.1,-.9,-.5,.5],[-.1,-.9,.6,.0]]){ x.beginPath(); x.moveTo(a*s,b*s); x.quadraticCurveTo((a+c)/2*s+s*.12,(b+d)/2*s,c*s,d*s); x.stroke(); } x.restore(); }); mouchoirS=o; } if(typeof k==='number')mouchoirS.k=k; }
let masqueS=null; function masque(k){ if(!masqueS||masqueS.mort){ const o={k:1,v:1}; const f=toile((x,w,h)=>{ o.v+=(o.k-o.v)*.14; x.clearRect(0,0,w,h); if(o.v<.01)return; x.save(); x.translate(0,-(1-o.v)*h*1.15); x.fillStyle='#0b0709'; x.fillRect(0,-h*.3,w,h*1.3); x.globalCompositeOperation='destination-out'; const r=Math.min(w*.23,h*.34); for(const s of [-1,1]){ const X=w/2+s*r*1.12,Y=h*.40; const g=x.createRadialGradient(X,Y,r*.72,X,Y,r*1.03); g.addColorStop(0,'#000'); g.addColorStop(1,'#0000'); x.fillStyle=g; x.beginPath(); x.ellipse(X,Y,r*1.03,r*.86,s*.12,0,7); x.fill(); } x.globalCompositeOperation='source-over'; x.strokeStyle='#c99a4a'; x.lineWidth=Math.max(3,r*.03); for(const s of [-1,1]){ x.beginPath(); x.ellipse(w/2+s*r*1.12,h*.40,r*1.08,r*.91,s*.12,0,7); x.stroke(); } x.restore(); }); masqueS=o; menage.push(()=>o.mort=true); } masqueS.k=k; }
function tableur(){ const C=26,L=[]; let P0=null; const f=toile((x,w,h)=>{ x.clearRect(0,0,w,h); x.strokeStyle='#bcd8c433'; x.lineWidth=1; const s=Math.max(30,w/C); x.beginPath(); for(let i=0;i<w/s;i++){x.moveTo(i*s,0);x.lineTo(i*s,h);} for(let j=0;j<h/(s*.5);j++){x.moveTo(0,j*s*.5);x.lineTo(w,j*s*.5);} x.stroke(); for(const [k,c] of cel){ const [i,j]=k.split(',').map(Number); x.fillStyle=c; x.fillRect(i*s+1,j*s*.5+1,s-2,s*.5-2); } P0=s; }); const cel=new Map(); const pose=(X,Y)=>{ const s=P0||40; for(const [a,b] of [[0,0],[1,0],[0,1],[1,1],[-1,0],[0,-1]]){ const i=Math.floor(X/s)+a,j=Math.floor(Y/(s*.5))+b; const t=(i*.09+j*.05+E.t*.12)%1; cel.set(i+','+j,`hsla(${(t*300+20)%360|0} ${60+Math.random()*20|0}% ${52+Math.random()*16|0}% / .82)`); } }; const off=surGlisse((dx,dy,e)=>{ e?pose(e.clientX,e.clientY):pose(Math.random()*innerWidth,Math.random()*innerHeight); }); return()=>{off();f();}; }
function oiseau(){ let bat=0; return toile((x,w,h,t,dt)=>{ x.clearRect(0,0,w,h); const s=Math.min(w,h)*.045; bat+=dt*(9+4*Math.sin(t*1.3)); const X=w*(.5+.17*Math.sin(t*1.7)+.05*Math.sin(t*4.1)),Y=h*(.34+.09*Math.sin(t*2.3)),a=Math.sin(bat)*.9; x.save(); x.translate(X,Y); x.scale(Math.cos(t*1.7)>0?1:-1,1); x.rotate(Math.sin(t*2.3)*.2); x.fillStyle='#2a1a12'; x.beginPath(); x.ellipse(0,0,s*.9,s*.42,-.15,0,7); x.fill(); x.beginPath(); x.arc(s*.85,-s*.3,s*.33,0,7); x.fill(); x.beginPath(); x.moveTo(s*1.15,-s*.35); x.lineTo(s*1.5,-s*.24); x.lineTo(s*1.13,-s*.18); x.fill(); x.fillStyle='#8a3d1f'; x.beginPath(); x.ellipse(s*.35,s*.08,s*.42,s*.28,-.3,0,7); x.fill(); x.fillStyle='#3a261a'; x.beginPath(); x.moveTo(-s*.7,-s*.05); x.lineTo(-s*1.9,s*.1); x.lineTo(-s*1.75,s*.4); x.lineTo(-s*.5,s*.25); x.fill(); x.fillStyle='#4a3021'; x.beginPath(); x.moveTo(s*.35,-s*.15); x.quadraticCurveTo(-s*.2,-s*(.4+a*1.7),-s*1.25,-s*(.3+a*1.9)); x.quadraticCurveTo(-s*.6,-s*.05,-s*.35,s*.1); x.fill(); x.restore(); }); }
function croix(){ let k=0; return toile((x,w,h,t,dt)=>{ k=Math.min(1,k+dt*1.1); x.clearRect(0,0,w,h); const X=w*.70,Y=h*.32,s=Math.min(w,h)*.045,c=s*3; x.strokeStyle='#f6ecd866'; x.lineWidth=1.5; for(let i=0;i<6;i++){x.beginPath();x.moveTo(X-c*2.4,Y-c*1.2+i*c*.6);x.lineTo(X+c*1.8,Y-c*1.2+i*c*.6+2);x.stroke();} for(let i=0;i<8;i++){x.beginPath();x.moveTo(X-c*2.4+i*c*.6,Y-c*1.2);x.lineTo(X-c*2.4+i*c*.6+2,Y+c*1.8);x.stroke();} const u=X-c*.3,v=Y+c*.3; x.strokeStyle='#e8452c'; x.lineWidth=s*.22; x.lineCap='round'; const l=(a,b,c2,d,q)=>{if(q<=0)return;x.beginPath();x.moveTo(a,b);x.lineTo(a+(c2-a)*Math.min(1,q),b+(d-b)*Math.min(1,q));x.stroke();}; l(u-s*.7,v-s*.6,u+s*.7,v+s*.6,k*2); l(u+s*.6,v-s*.7,u-s*.6,v+s*.7,k*2-1); }); }
function horloge(){ const o={k:0}; const f=toile((x,w,h,t)=>{ x.clearRect(0,0,w,h); const r=Math.min(w,h)*.15,X=w-r*1.5,Y=h*.13+r; x.save(); x.translate(X,Y); x.shadowColor='#0009'; x.shadowBlur=30; x.fillStyle='#efe5cd'; x.beginPath(); x.arc(0,0,r,0,7); x.fill(); x.shadowBlur=0; x.lineWidth=r*.09; x.strokeStyle='#3b2a1c'; x.stroke(); x.fillStyle='#2a1d14'; for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);x.fillRect(-r*.02,-r*.86,r*.04,i%3?r*.10:r*.18);x.restore();} const m=48+o.k*11.6,tr=Math.floor(t*1.0)/1.0; const a=(g,l,e,c)=>{x.save();x.rotate(g);x.fillStyle=c;x.fillRect(-e/2,-l,e,l*1.12);x.restore();}; a((4+m/60)*Math.PI/6,r*.5,r*.07,'#2a1d14'); a(m*Math.PI/30,r*.76,r*.05,'#2a1d14'); a((tr%60)*Math.PI/30,r*.8,r*.02,'#b4401d'); x.restore(); }); return k=>k==null?f():(o.k=k); }
function lunette(){ return toile((x,w,h,t)=>{ x.clearRect(0,0,w,h); const r=Math.min(w,h)*.40,X=w*.5,Y=h*.42; x.fillStyle='#030407'; x.fillRect(0,0,w,h); const g=x.createRadialGradient(X-r*.3,Y-r*.3,r*.1,X,Y,r); g.addColorStop(0,'#f2ecdc'); g.addColorStop(.7,'#c9c0ad'); g.addColorStop(1,'#6e675c'); x.save(); x.beginPath(); x.arc(X,Y,r,0,7); x.clip(); x.fillStyle=g; x.fillRect(X-r,Y-r,2*r,2*r); const q=(a,b,c,d,o)=>{x.fillStyle=`rgba(92,90,92,${o})`;x.beginPath();x.ellipse(X+a*r,Y+b*r,c*r,d*r,a*3,0,7);x.fill();}; for(let i=0;i<5;i++){ const e=1-i*.13; q(.15,.12,.52*e,.36*e,.16); q(-.45,-.35,.30*e,.24*e,.13); q(.52,-.38,.22*e,.18*e,.13); q(-.3,.55,.24*e,.15*e,.1);} for(let i=0;i<40;i++){const a=i*2.4,d=Math.sqrt(i/40)*r*.96,s=r*(.012+((i*37)%11)*.004); x.strokeStyle='#7d766a77'; x.lineWidth=r*.008; x.beginPath(); x.ellipse(X+Math.cos(a)*d,Y+Math.sin(a)*d,s,s*.8,0,0,7); x.stroke();} const j=Math.abs(Math.sin(t*1.5)),px=X+r*(.12+.12*Math.sin(t*.35)),py=Y+r*.18-j*r*.09,s=r*.034; x.fillStyle='#0004'; x.beginPath(); x.ellipse(px,Y+r*.215,s*(1.1-j*.5),s*.3,0,0,7); x.fill(); x.fillStyle='#fffdf4'; x.beginPath(); x.arc(px,py-s*1.5,s*.62,0,7); x.fill(); x.lineWidth=s*.5; x.lineCap='round'; x.strokeStyle='#fffdf4'; x.beginPath(); x.moveTo(px,py-s); x.lineTo(px,py); x.lineTo(px-s*.45*(1+j),py+s*.95); x.moveTo(px,py); x.lineTo(px+s*.45*(1+j),py+s*.95); x.moveTo(px-s*.8,py-s*(.5+j)); x.lineTo(px,py-s*.6); x.lineTo(px+s*.8,py-s*(.5+j)); x.stroke(); x.restore(); const v=x.createRadialGradient(X,Y,r*.8,X,Y,r); v.addColorStop(0,'#0000'); v.addColorStop(1,'#030407'); x.fillStyle=v; x.beginPath(); x.arc(X,Y,r*1.01,0,7); x.fill(); }); }
function cordes(casse){ const C=Array.from({length:6},(_,i)=>({a:0,d:casse?0:(Math.random()-.5)*2})); const f=toile((x,w,h,t,dt)=>{ x.clearRect(0,0,w,h); const y0=h*.24,e=h*.042; C.forEach((c,i)=>{ c.a*=Math.exp(-dt*2.2); const Y=y0+i*e,A=c.a*e*.5; x.lineWidth=1.2+(5-i)*.0+i*.55; x.strokeStyle=['#fff3d2','#ffe9bd','#f6d79c','#dcb274','#c99a5a','#b07f45'][i]; x.shadowColor='#000a'; x.shadowBlur=6; x.beginPath(); if(casse&&i===2){ x.moveTo(0,Y); x.lineTo(w*.40,Y); x.bezierCurveTo(w*.47,Y-e*1.6,w*.45,Y+e*2.2,w*.40,Y+e*1.4); x.moveTo(w,Y); x.lineTo(w*.63,Y); x.bezierCurveTo(w*.55,Y+e*1.8,w*.6,Y-e*1.9,w*.65,Y-e*1.1); } else for(let k=0;k<=60;k++){ const u=k/60,s=Math.sin(u*Math.PI); x[k?'lineTo':'moveTo'](u*w,Y+s*A*Math.sin(t*(38+i*7))+c.d*e*.55*Math.sin(u*Math.PI*3+t*2.4)*s); } x.stroke(); }); x.shadowBlur=0; });
 const joue=async(n,l)=>{ await tapote(n,l,i=>{C.forEach((c,q)=>setTimeout(()=>c.a=1,q*55));tac();}); }; return {fin:f,joue,desaccorde:()=>C.forEach(c=>{c.d=(Math.random()<.5?-1:1)*(1+Math.random());c.a=.6;}),accorde:async l=>{ const d=C.map(c=>c.d); await glisser(l,Math.min(900,innerWidth*1.1),k=>{ C.forEach((c,i)=>{c.d=d[i]*(1-k);c.a=Math.max(c.a,.35*(1-k)+.1);}); }); C.forEach((c,q)=>setTimeout(()=>c.a=1,q*60)); }}; }
const voyant=()=>toile((x,w,h,t)=>{ x.clearRect(0,0,w,h); const X=w*.95,Y=h*.40,r=Math.min(w,h)*.16*(1+.05*Math.sin(t*2)); const g=x.createRadialGradient(X,Y,0,X,Y,r); g.addColorStop(0,'rgba(170,215,255,1)'); g.addColorStop(.06,'rgba(60,140,255,.95)'); g.addColorStop(.3,'rgba(40,110,255,.25)'); g.addColorStop(1,'rgba(40,110,255,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); });
const lueur=()=>toile((x,w,h,t)=>{ x.clearRect(0,0,w,h); const q=E.project(at(-20,10,8)); if(!q.ok)return; const s=Math.min(w,h)*.055,a=.55+.45*Math.sin(t*3); x.save(); x.translate(q.x,q.y); x.shadowColor='#3dff8a'; x.shadowBlur=40; x.lineWidth=s*.16; for(const [k,o] of [[1,1],[.62,a]]){ const e=s*k; x.globalAlpha=o; x.strokeStyle='#7dffb0'; x.beginPath(); x.moveTo(-e*.35,-e); x.lineTo(e*.35,-e); x.lineTo(e*.35,-e*.35); x.lineTo(e,-e*.35); x.lineTo(e,e*.35); x.lineTo(e*.35,e*.35); x.lineTo(e*.35,e); x.lineTo(-e*.35,e); x.lineTo(-e*.35,e*.35); x.lineTo(-e,e*.35); x.lineTo(-e,-e*.35); x.lineTo(-e*.35,-e*.35); x.closePath(); x.stroke(); } x.restore(); });
function feuilles(){ const C=['#c4561c','#d98a24','#8f3a16','#b8742a'],L=Array.from({length:60},(_,i)=>[Math.random(),Math.random(),Math.random(),Math.random()*6,C[i%4]]); return toile((x,w,h,t)=>{ x.clearRect(0,0,w,h); for(const f of L){ const Y=((f[1]+t*(.02+f[2]*.04))%1.1-.05)*h,X=((f[0]+Math.sin(t*.7+f[3])*.07)%1+1)%1*w,s=5+f[2]*10; x.save(); x.translate(X,Y); x.rotate(Math.sin(t*.9+f[3])*1.4+f[3]); x.scale(1,.35+.6*Math.abs(Math.sin(t*1.1+f[3]))); x.fillStyle=f[4]; x.beginPath(); x.moveTo(0,-s*1.3); x.quadraticCurveTo(s,-s*.2,0,s*1.2); x.quadraticCurveTo(-s,-s*.2,0,-s*1.3); x.fill(); x.restore(); } }); }
// la gravité des champignons : le regard tombe
const gravite=()=>{ let g=0; crochet(dt=>{ if(!down&&!E.tweens.length)E.pitch+=(-.62-E.pitch)*(1-Math.exp(-dt*.9*g)); }); return k=>g=k; };
let texC=null; function champis(n){ const G=[]; let vif=true; const pousse=m=>{ (async()=>{ texC=texC||await new THREE.TextureLoader().loadAsync('img/o_champignon.webp'); texC.colorSpace=THREE.NoColorSpace; if(!vif)return; for(let i=0;i<m;i++){ const a=E.yaw+(Math.random()-.5)*(i%3?1.5:6),d=1.3+Math.random()**1.6*5,s=(.10+Math.random()*.16)*(E.base.y<1?.7:1); const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texC,transparent:true,depthTest:false,depthWrite:false,toneMapped:false})); o.position.set(E.base.x-Math.sin(a)*d,s*.44,E.base.z-Math.cos(a)*d); o.renderOrder=-d; o.s=s; o.k=-Math.random()*1.6; o.fl=Math.random()<.5?-1:1; o.scale.setScalar(.001); E.fx.add(o); G.push(o); } })().catch(()=>{}); };
 const sol=E.name; const off=crochet(dt=>{ for(const o of G){ o.k=vif?Math.min(1,o.k+dt*.7):o.k-dt*2; const e=Math.max(.001,o.k)*(1.0+.12*Math.sin(Math.max(0,o.k)*3.14)); o.scale.set(o.s*e*o.fl,o.s*e,1); o.rotation.y=Math.atan2(E.cam.position.x-o.position.x,E.cam.position.z-o.position.z); o.material.color.setScalar((.55+.35*(LUMC[E.name]??.8))*Math.min(1.1,E.par.expo)); o.material.opacity=1-E.par.lid; o.visible=E.name===sol; } }); pousse(n);
 const fin=()=>{ if(!vif)return; vif=false; setTimeout(()=>{off();for(const o of G){E.fx.remove(o);o.geometry.dispose();o.material.dispose();}},700); }; menage.push(()=>{vif=false;for(const o of G)E.fx.remove(o);});
 return {plus:pousse,fin,chasse:async(k,l)=>{ if(lect)return; await vivant(new Promise(r=>{const q=()=>G.length?r():setTimeout(q,80);q();})); for(let i=0;i<k&&G.length;i++){ const o=G[i%G.length]; signe(l); await touche([[o.position.x,-o.position.z,o.s*.6],'Un champignon']); o.k=.35; } signe(null); }}; }
const LUMC={B1_night:.3,B2_night:.3,B1_dark:.1,B1_dusk:.6,ruen:.25,cham:.5,cour:.6};
async function cherche(n,label){ if(lect)n=1; const L=[[-.5,1.6],[.7,2.2],[-1.4,2.9],[1.7,3.4]]; for(let i=0;i<n;i++) await touche([[...L[i],.16],label]); }
const disqueMarche=v=>{disqueOn=v}, saute=()=>{ if(disque)disque.rotation.y+=.5+Math.random(); };

// ---- les lieux
const VUES={ S_rec:[[0,-.75,1.5],0,-1,180,64],H_cuis:[[.10,-.85,1.5],2,-15,180,50],H_bain:[[.10,-.55,1.5],-40,-14,180,50],H_sal:[[-.55,-.35,1.5],-20,-8,180,50],bal:[[0,0,1.6],0,0,180,50],lune:[[0,0,1.6],0,6,180,64],thea:[[0,0,1.6],0,6,180,44],pili:[[0,0,1.6],0,2,180,44],epav:[[0,0,1.6],0,-4,180,44],orag:[[0,0,1.6],0,10,180,60],etoi_:[[0,0,1.6],0,0,180,60],S_mer:[[0,0,1.42],0,-5,180,60],S_gren:[[0,-.45,1.5],0,-9,180,60],S_avion:[[-.55,-.72,1.18],58,2,120,40],V_neige:[[-.37,-.02,1.17],-5,-5,110,28],V_jour:[[.37,-.02,1.17],3,-3,130,30],ciel:[[0,0,1.6],0,12,180,60],hote:[[0,0,1.4],0,-3,180,40],bar:[[0,-.12,1.38],0,-15,180,40],pont:[[0,0,1.6],-2,2,180,38],amer:[[0,-.10,1.22],0,-20,180,44],matin:[[0,-.10,1.22],0,-20,180,44],como:[[0,0,.30],0,14,180,60],terj:[[0,0,1.25],0,-12,180,40],tern:[[0,0,1.25],0,-10,180,40],
 S_tou_jour:[[.05,-.35,1.5],4,-6,180,50],S_tou_eve:[[.05,-.35,1.5],-40,-22,180,54],S_tv:[[0,-.25,1.5],0,-4,180,48],S_adt:[[0,-.1,1.5],0,-6,180,50],S_conf_jour:[[.1,-1.05,1.45],0,-10,180,44],S_conf_nuit:[[.1,-1.05,1.45],0,-10,180,44],S_classe:[[-.72,-1.32,1.05],-10,2,180,38],S_asc:[[-.12,-.35,1.55],-16,-6,180,34],
 B1_night:[[.35,-2,1.5],20,-4,180,50],B1_morning:[[.35,-2,1.5],18,-6,180,50],B1_dusk:[[.35,-2,1.5],150,-8,180,50],B1_dark:[[.35,-2,1.5],150,-6,180,50],B2_night:[[-1.42,-3.45,.98],-10,58,46,34],B2_dawn:[[-1.42,-3.45,.98],-10,58,46,34],C1_night:[[0,.75,1.55],0,-4,180,44],
 lon:[[0,0,1.6],-66,6,180,44],roof:[[0,0,1.65],-4,-4,180,34],bon:[[0,0,1.25],0,-16,180,40],tom:[[0,0,1.6],0,-10,180,60],sea:[[0,0,1.15],0,-6,180,40],velo:[[0,0,1.62],0,-12,70,34],bain:[[0,0,1.5],0,-12,90,40],metro:[[0,0,1.6],0,-2,150,34],cafe:[[0,0,1.6],0,-8,180,34],ita:[[0,0,1.6],0,4,180,40],
 mern:[[0,0,1.5],0,2,180,40],io:[[0,0,1.5],4,4,180,60],banc:[[0,0,1.45],0,-14,180,40],pist:[[0,0,1.6],0,-10,140,40],hopi:[[0,0,1.3],0,2,180,44],quai:[[0,0,1.6],0,4,180,44],colo:[[0,0,1.6],0,12,180,50],ange:[[0,0,1.6],0,6,180,60],cham:[[0,0,1.6],0,-12,180,50],alle:[[0,0,1.6],0,2,180,44],etoi:[[0,0,1.6],0,16,180,60] };
const SECOND=n=>/^O_/.test(n)?[[0,.12,1.22],0,-10,100,46]:VUES[n]||[[0,0,1.6],0,2,180,44];
let suivants=[]; const pre=()=>{ const n=suivants.shift(); if(n){const j=jeton; setTimeout(()=>j===jeton&&E.load(n).catch(()=>{}),900);} };
const souffle=async sec=>{ let f; const p=new Promise(r=>{f=()=>r();taps.push(f);}); await vivant(Promise.race([sleep(sec),p])).finally(()=>taps=taps.filter(x=>x!==f)); };
async function lieu(n,o={}){ if(milieu()){ const n=lect.depuis; if(lect.attente&&n>3){ lect.attente=false; await suite0(); } else { lect.attente=false; await souffle(Math.min(3.4,.8+.7*(lect.dernier||1))); } } const [p,y,pi,dy,dp]=SECOND(n),yaw=(o.yaw??y)*RAD,pitch=(o.pitch??pi)*RAD,L=dy>=180?null:lim(o.yaw??y,pi,dy,dp); if(E.name===n&&!E.B){ melange(0); E.lim=null; if(Math.abs(Math.atan2(Math.sin(yaw-E.yaw),Math.cos(yaw-E.yaw)))>.3||Math.abs(pitch-E.pitch)>.3) await vivant(E.lookAt(yaw,pitch,calm?.4:1.4)); E.lim=L; }
 else { if(T.childElementCount&&!milieu()){await efface();$('ombre').className='';} if(n==='metro'||n==='gare')poussiere.want=0; { const d=E.dolly||0,b=E.bob||0; if(d)E.tween(1,k=>{E.dolly=d*(1-k)}); } await va(n,{pos:p,yaw,pitch,lim:L,dur:o.dur??2}); } pre(); }

// ---- le rythme de lecture : au milieu d'un poème, un simple clic suffit ; les vrais gestes vivent entre deux poèmes
// ---- lire un poème, sans jamais en sauter un mot
const TRACE=self.__trace={};
const rang=l=>l==='/'?.5:Math.max(1,Math.ceil(l.length/(innerWidth<600?38:64))), PAGE=()=>innerWidth<600?12:11;
function poeme(k){ const L=P[k].split('\n'); let i=0,premier=true; const N=L.length; const tr=TRACE[k]=TRACE[k]||new Set(); while(L[i]==='/')i++;
 const Q={k,fin:false,depuis:0,commence:false,attente:false,reste:()=>L.slice(i).filter(x=>x!=='/').length};
 const page=()=>[...T.querySelectorAll('p')].reduce((a,p)=>a+(p.className.includes('s')&&!p.textContent?.5:rang(p.textContent)),0);
 const pose=async(e,o)=>{ let f=e; while(f>i&&L[f-1]==='/')f--; const v=L.slice(i,f),g=page()>0,saut=g&&L[i-1]==='/'; for(let q=i;q<e;q++)tr.add(q); i=e; while(i<N&&L[i]==='/')i++; (self.__ecrans=self.__ecrans||[]).push([k,v.length]); Q.dernier=v.length; Q.depuis+=v.length; const t=premier?k.split('/')[1].replace(/~\d$/,''):undefined; premier=false; Q.commence=true; await dis((saut?'/\n':'')+v.join('\n'),{pas:.46,...o,...(o?.pas?{pas:Math.min(o.pas,.8)}:{}),garder:g,titre:t&&t[0]!=='_'?t:undefined}); };
 const montre=async(j,o)=>{ if(i>=j)return; const S=(a,b)=>L.slice(a,b).reduce((x,l)=>x+rang(l),0); if(page()>0&&page()+S(i,j)>PAGE()){ await suite0(); await efface(); } Q.attente=false;
  while(S(i,j)>PAGE()){ let e=i,x=0,m=0; while(e<j&&x+rang(L[e])<=PAGE()){x+=rang(L[e]);e++;if(e<j&&x>4&&(L[e]==='/'||/[.!?:;]$/.test(L[e-1])))m=e;} await pose(m||e,o); await suite0(); await efface(); } await pose(j,o); };
 const compte=n=>{ let j=i; while(j<N&&n>0){ if(L[j]!=='/')n--; j++; } return j; };
 return Object.assign(Q,{ n:(n,o)=>montre(compte(n),o), st:o=>{ let j=i; while(j<N&&L[j]!=='/')j++; return montre(j,o); }, r:o=>montre(N,o) }); }

// ---- enchaîner les poèmes d'un chapitre
let enCours=null,ouSalle=null;
function menu(bouton,titre,noms,f){ $('bheures').hidden=false; $('bheures').textContent=bouton; const H=$('heures'); H.querySelector('h2').textContent=titre; const D=H.querySelector('div'); D.className=bouton==='Les heures'?'':'long'; D.replaceChildren(...noms.map((h,i)=>{const b=document.createElement('button');b.textContent=h;b.onclick=()=>{H.hidden=true;E.set({lid:0},4);E.par.lid=0;f(i)};return b;})); }
$('bheures').onclick=()=>{$('heures').hidden=false;$('heures').scrollTop=0;$('heures').querySelector('button').focus()}; $('ferme').onclick=()=>$('heures').hidden=true;
const API={E,THREE,suite,tenir,glisser,touche,tel,toucheTel,heure,lieu,at,attends:attendsL,signe:(t)=>{ if(t&&lect&&!permis('signe'))return; signe(t,false,t==='Glisser pour peindre un tableau'?'drag':'wait'); },crochet,toile,mots,second,melange,regarde,tourne,tapote,vivant,part:{poussiere,neige,fumee,vapeur,pluie},calm,lueur,efface,tac,frotte,mouchoir,masque,tableur,surGlisse,oiseau,croix,horloge,lunette,cordes,voyant,flash,gravite,champis,cherche,feuilles,surligne,temps,fini,heureNue,disque:disqueMarche,saute};
const R=recits(API);
const CHAP={ mtl:['Montréal'], tou:['Italie','Ma Piémontaise','La Mue','Une pizza pour deux','Acouphènes'], tv:['Un été à Londres','Symptômes','Collaterized Love Obligation','Backup Folder','Memory Overload','Acapulco'], adt:['La musique guérit-elle les cœurs brisés ?','Es-tu déjà tombé à Paris ?','Les e-mails remplacent-ils les cartes postales ?','As-tu déjà remarqué les champignons de Paris ?'], conf:['Le confiteor du bon vivant','Les fissures','Souvenirs d’enfance','Les vertues du bon vivant','Santorin'], rec:['Ennui','Ambitions','Caprices','Paysages état d’âme','Ivresse','Révolution'] };
async function joue(col,c,i=0){ coupe(); enJeudi=false; const L=col==='mtl'?R.mtl:R[col][c]; enCours=[col,c]; const j=jeton; $('quitter').hidden=false; $('quitter').textContent=ouSalle==='grenier'?'Revenir au grenier':ouSalle?'Revenir dans la pièce':dehors(); if(L.length>1)menu('Les poèmes',CHAP[col][c],L.map(x=>x[0].replace(/[“”_]/g,'')),n=>joue(col,c,n)); else $('bheures').hidden=true; points([]);
 try{ for(;i<L.length;i++){ const [t,s,f]=L[i]; if(E.par.lid<.9||s!=='x')reset(); $('heure').className=''; if(E.par.lid>.5&&!/^B2/.test(s))E.set({lid:0},1.2); const src=f.toString(); suivants=[...src.matchAll(/(?:lieu|second)\('(\w+)'/g)].map(m=>m[1]); if(L[i+1])suivants.push(L[i+1][1]); await lieu(s); const q=poeme(col+'/'+t); lect=q; await f(q); if(q.reste()){ (self.__oubli=self.__oubli||[]).push(t); await q.r(); await suite0(); } else if(!q.fin)await suite0(); lect=null; propre(); tel(null); $('ombre').className=''; await efface(); }
  const cl=col+c,neuf=!aSouvenir(cl); if(!sac.lu.includes(cl)){sac.lu.push(cl);garde();} const mot=neuf?`Au grenier, désormais : ${NOMS[cl].toLowerCase()}${CHAP[col].some((_,i)=>i!==c&&sac.lu.includes(col+i))?'':', et le livre'}.`:null; E.par.lid>.5&&E.set({lid:0},.8);
  if(ouSalle)await revient(mot); else { await chambre(retour); if(mot)annonce(mot); }
 }catch(e){ if(!(e instanceof Stop))panne(e); } }
function annonce(m){ const j=jeton; signe(m); setTimeout(()=>j===jeton&&signe(null),6500); }

// ---- les pièces, une par recueil
const mur=(x,y,z,s,axe)=>axe==='n'?[[x,y,z],[x+s/2,y,z+s/2]]:[[x,y,z],[x,y+s/2,z+s/2]];
const SALLES={
 tou:{t:'S_tou_jour',nom:'Tales of Unidays',porte:[-1.2,-2.36,1.05],o:[0,1,2,3,4].map(i=>({p:[-1.62+i*.81,2.36,1.22],img:'p_tou'+(i+1),mur:[-1.62+i*.81,2.355,1.72,.60,'n']})),album:{img:'p_tou0',mur:[2.375,-.42,1.72,1.02,'e'],p:[2.36,-.42,1.12]}},
 tv:{t:'S_tv',nom:'Taux Variables et Sentiments Fixes',porte:[1.4,-2.46,1.05],o:[0,1,2,3,4,5].map(i=>({p:[-1.98+i*.79,2.46,1.22],img:'p_tv'+(i+1),mur:[-1.98+i*.79,2.455,1.72,.60,'n']})),album:{img:'p_tv0',mur:[-2.575,-.38,1.92,.80,'w'],p:[-2.56,-.38,1.44]}},
 adt:{t:'S_adt',nom:'L’Art de Tomber',porte:[0,-2.26,1.05],o:[{p:[-2.18,.15,.84]},{p:[.3,2.2,1.45]},{p:[2.0,.12,.86]},{p:[-1.95,-1.8,.16]}],livre:[2.0,-.30,.76,.30,.9],preface:[1.2,-1.45,.62]},
 conf:{t:'S_conf_jour',nom:'Le confiteor du bon vivant',porte:[-1.5,-2.46,1.05],o:[{p:[-.1,.45,.9]},{p:[-2.62,.9,1.6]},{p:[-2.62,-1.0,1.75]},{p:[-1.25,2.16,.66]},{p:[2.66,.2,1.4]}],livre:[.62,.12,.77,.27,.95]},
 rec:{t:'S_rec',nom:'Recueil',porte:[1.0,-2.62,1.05],o:[{p:[-2.2,-.12,1.35]},{p:[-1.70,1.62,1.02]},{p:[-.55,2.36,1.10]},{p:[.85,2.10,1.36]},{p:[1.70,1.08,.92]},{p:[2.22,-.35,1.18]}],livre:[-1.88,1.06,.95,.30,1.05],preface:[.10,1.75,2.40]} };
SALLES.tou.objets='tou'; SALLES.tv.objets='tv';
const PREF={adt:['adt/Attention, lecteur.','adtp','Attention, lecteur.',0],rec:['rec/Ode au Surréalisme','recp','La lune',-1]};
const TOILES=[]; const LUMS={S_tou_jour:.96,S_tou_eve:.66,S_tv:.62};
async function accroche(k){ const s=SALLES[k]; if(s.pret||!s.o[0].img)return; s.pret=true; for(const o of [...s.o,s.album]){ const [x,y,z,d,ax]=o.mur; const m=await plane(E,`img/${o.img}.webp`,d); m.material.map.anisotropy=4; m.position.set(x,z,-y); m.rotation.y=ax==='e'?-Math.PI/2:ax==='w'?Math.PI/2:0; m.salle=s.t.slice(0,5); m.clef=o===s.album?null:[k,s.o.indexOf(o)]; m.jour=1; TOILES.push(m); } }
E.hooks.push(()=>{ const n=E.name||'',v=E.B?E.B.u.show.value:1; for(const m of TOILES){ m.visible=n.startsWith(m.salle)&&v>.55; if(m.visible){ m.jour+=((m.clef&&suitChap(m.clef[0])!==m.clef[1]?.84:1.06)-m.jour)*.05; const l=(LUMS[n]||.8)*E.par.expo*m.jour; m.material.color.setRGB(l,l*(n==='S_tou_eve'?.86:.97),l*(n==='S_tou_eve'?.68:n==='S_tv'?1.02:.90)); m.material.opacity=Math.min(1,(v-.55)*4)*(1-E.par.lid); if(E.A?.u.mix2.value>.3)m.visible=false; } } });
async function pochette(o,titre){ const [x,y,z,d,ax]=o.mur,i=document.createElement('img'); i.className='pochette'; i.src=`img/${o.img}.webp`; i.alt=titre; const a=E.project(ax==='n'?[x-d/2,y,z+d/2]:[x,y+(ax==='e'?d/2:-d/2),z+d/2]),b=E.project(ax==='n'?[x+d/2,y,z-d/2]:[x,y+(ax==='e'?-d/2:d/2),z-d/2]); const c=Math.min(innerWidth*.80,innerHeight*.66); i.style.width=i.style.height=c+'px'; i.style.left=(innerWidth-c)/2+'px'; i.style.top=(innerHeight-c)*.42+'px'; document.body.append(i); menage.push(()=>i.remove()); await i.decode?.().catch(()=>{});
 const k=Math.max(.05,Math.abs(b.x-a.x)/c),dx=(a.x+b.x)/2-innerWidth/2,dy=(a.y+b.y)/2-(innerHeight-c)*.42-c/2; await vivant(i.animate([{transform:`translate(${dx}px,${dy}px) scale(${k})`,opacity:a.ok||b.ok?1:0},{transform:'none',opacity:1}],{duration:calm?200:1300,easing:'cubic-bezier(.3,.7,.2,1)',fill:'both'}).finished); return async()=>{ await vivant(i.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'scale(1.12)',filter:'blur(10px)'}],{duration:900,fill:'both'}).finished); i.remove(); }; }
async function carton(t){ const d=document.createElement('div'); d.className='carton'; d.textContent=t; document.body.append(d); menage.push(()=>d.remove()); await vivant(d.animate([{opacity:0,filter:'blur(8px)'},{opacity:1,filter:'none'}],{duration:1200,fill:'both'}).finished); await souffle(1.5); await vivant(d.animate([{opacity:1},{opacity:0}],{duration:800,fill:'both'}).finished); d.remove(); }
async function ouvreChap(k,i){ if(occupe)return; son(SALLES[k].o[i].img?'pochettes':BCHAP[k]?.[i]); const s=SALLES[k],o=s.o[i],t=CHAP[k][i]; coupe(); $('quitter').hidden=false; const j=jeton; try{ const d=E.dirTo(o.p); vivant(E.lookAt(d.yaw,d.pitch*.7,1.1)).catch(()=>{}); if(o.img){ await attends(calm?.1:.5); const f=await pochette(o,t); await souffle(1.5); await f(); } else { E.set({expo:.5,blur:2},2); await carton(t); E.set({expo:1,blur:0},3); } joue(k,i); }catch(e){ if(!(e instanceof Stop))panne(e); } }
// ---- aucun ordre imposé : une lueur un peu plus vive suggère un chemin, c'est tout
const CHEMIN=['jeudi','tou','tv','adt','conf','rec','mtl'],OU={jeudi:'B1',tou:'C1',tv:'C2',adt:'C2',conf:'SA',rec:'F1',mtl:'F2'},CLEF={tou:'genes',tv:'londres',adt:'tomber',conf:'confiteor',rec:'recueil',mtl:'montreal'},FILE=['B1','C1','C2','C3','SA','F1','F2'];
const suitChap=k=>PREF[k]&&!sac.lu.includes(PREF[k][1])?-1:CHAP[k].findIndex((_,i)=>!sac.lu.includes(k+i));
const faitCol=k=>k==='jeudi'?sac.o.includes('gobelet'):CHAP[k].every((_,i)=>sac.lu.includes(k+i));
function suggere(n){ const c=CHEMIN.find(k=>!faitCol(k)); if(!c)return {}; if(c==='jeudi'&&n==='B1')return {lit:true}; if(c!=='jeudi'&&(PRES[n]||[]).includes(CLEF[c]))return {porte:CLEF[c]}; const i=FILE.indexOf(n),b=FILE.indexOf(OU[c]); if(i<0)return {sortie:true}; if(b>i)return n==='C3'?{porte:'salon'}:n==='SA'?{porte:'fond'}:{vers:FILE[i+1]}; return N[n].sortie?{sortie:true}:{vers:FILE[i-1]}; }
function placeSalle(k){ const s=SALLES[k]; const L=s.o.map((o,i)=>({p:o.p,n:CHAP[k][i],lu:sac.lu.includes(k+i),guide:suitChap(k)===i,aire:o.mur?mur(...o.mur):null,f:()=>ouvreChap(k,i)})); L.push({p:s.porte,n:'Revenir '+nomDe(retour),pas:true,f:()=>chambre(retour)}); if(s.objets&&E.name!=='S_tou_eve')L.push(...objetsDe(s.objets,()=>placeSalle(k))); if(s.album)L.push({p:s.album.p,n:'Feuilleter le recueil',aire:mur(...s.album.mur),f:()=>livre(k,()=>placeSalle(k))}); if(s.livre&&POSES[k])L.push({p:[s.livre[0],s.livre[1],s.livre[2]+.02],n:'Feuilleter le recueil',nu:true,aire:[[s.livre[0],s.livre[1],s.livre[2]+.14],[s.livre[0]+.13,s.livre[1],s.livre[2]+.26]],f:()=>livre(k,()=>placeSalle(k))}); if(s.preface)L.push({p:s.preface,n:PREF[k][2],lu:sac.lu.includes(PREF[k][1]),guide:suitChap(k)===-1,f:()=>preface(k)}); points(L); if(s.objets)prepare(OBJETS.filter(o=>o[1].includes(s.objets)).map(o=>BRUIT[o[0]])); }
async function preface(k){ coupe(); const [cle,vu]=PREF[k]; try{ const d=E.dirTo(SALLES[k].preface); vivant(E.lookAt(d.yaw,k==='rec'?d.pitch*.55:-.1,1.6)).catch(()=>{}); await poeme(cle).r({pas:.85}); await suite(); await efface(); $('ombre').className=''; if(!sac.lu.includes(vu)){sac.lu.push(vu);garde();} await vivant(E.lookAt(0,-.1,1.8)); placeSalle(k); }catch(e){ if(!(e instanceof Stop))panne(e); } }
async function salle(k,mot){ coupe(); enJeudi=false; enCours=null; ouSalle=k; const s=SALLES[k]; $('bheures').hidden=true; $('quitter').hidden=false; $('quitter').textContent=dehors(); points([]); reset(); poussiere.want=.8; accroche(k).catch(()=>{}); poseSalle(k).then(()=>ouSalle===k&&PT.length&&placeSalle(k)).catch(()=>{}); const j=jeton,[p,y,pi]=VUES[s.t]; try{ await vivant(E.go(s.t,{pos:p,yaw:y*RAD,pitch:pi*RAD,dur:2.2})); placeSalle(k); if(mot)annonce(mot); else if(!sac.lu.includes('s_'+k)){ sac.lu.push('s_'+k); garde(); annonce('Commencez où vous voulez.'); } }catch(e){ if(!(e instanceof Stop))panne(e); } }

const CH=$('choix');
function choix(L){ CH.replaceChildren(...L.map(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;return b;})); CH.hidden=!L.length; }
const feuilleMesh=(tex,o={})=>new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,...o}));
// ================= LA CAVE DE L’IVRESSE : chaque bouteille est un poème =================
E.bande.set(CAVE.bande[0],CAVE.bande[1]); const VIDEES=new Set(), CONTENU={}; let PXY=null; addEventListener('pointerup',e=>{PXY={x:e.clientX,y:e.clientY,t:performance.now()};},true);
const LIQ={bordeaux:[.50,.02,.05],bourgogne:[.56,.04,.07],claire:[.95,.34,.30],champagne:[.85,.62,.22],rhum:[.82,.36,.06],flute:[.90,.68,.22],bleue:[.55,.72,.92]}, VERRE={bordeaux:[.10,.30,.14],bourgogne:[.26,.30,.08],claire:[.30,.34,.32],champagne:[.10,.24,.10],rhum:[.30,.26,.18],flute:[.42,.18,.05],bleue:[.08,.18,.52]};
const ETIQ={bordeaux:[.285,.805,.487,.795,'#e9e1d6'],bourgogne:[.262,.832,.600,.829,'#e9e1d6'],claire:[.290,.795,.515,.802,'#e98a72'],champagne:[.268,.836,.582,.825,'#e9e1d6'],flute:[.322,.662,.645,.850,'#ecdfa6'],bleue:[.272,.820,.502,.798,'#e9e1d6']};
const titreB=k=>k.split('/')[1].replace(/~\d$/,'');
const FLAC={}; async function flacon(k){ if(FLAC[k])return FLAC[k]; const L=new THREE.TextureLoader(),[p,v]=await Promise.all(['p','v'].map(e=>L.loadAsync(`img/v_${k}_${e}.webp`))); p.colorSpace=v.colorSpace=THREE.NoColorSpace; const r=ETIQ[k]||[0,1e-4,0,1e-4];
 const u={p:{value:p},v:{value:v},et:{value:null},r:{value:new THREE.Vector4(r[0],1-r[3],r[1],1-r[2])},niv:{value:.7},pente:{value:0},bouche:{value:1},opa:{value:0},expo:{value:1},t:{value:0},liq:{value:new THREE.Vector3(...LIQ[k])},gl:{value:new THREE.Vector3(...VERRE[k])}};
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.375,1),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,vertexShader:`varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`precision highp float; varying vec2 q; uniform sampler2D p,v,et; uniform vec4 r; uniform float niv,pente,bouche,opa,expo,t; uniform vec3 liq,gl;
 void main(){ float s=niv+(q.x-.5)*.375*pente+.0035*sin(q.x*38.+t*7.)*min(1.,abs(pente)*6.); vec4 a=texture2D(p,q),b=texture2D(v,q); float h=smoothstep(s-.004,s+.004,q.y); vec4 c=mix(a,b,h); if(q.y>.80)c=mix(b,a,bouche*smoothstep(.80,.82,q.y));
  float l=dot(c.rgb,vec3(.3,.59,.11)),w=1.-smoothstep(.34,.62,l); c.rgb+=w*mix(liq*.42,gl*.42,h); c.rgb+=w*liq*.75*smoothstep(.007,0.,abs(q.y-s))*step(q.y,.8);
  vec2 e=(q-r.xy)/(r.zw-r.xy); if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.){ vec4 k=texture2D(et,e); c.rgb=mix(c.rgb,k.rgb,k.a); }
  gl_FragColor=vec4(c.rgb*expo,c.a*opa); }`})); m.frustumCulled=false; m.visible=false; m.renderOrder=20; E.fx.add(m);
 return FLAC[k]={m,u,k,forme:CAVE.F[k],q:0,b:null,cible:()=>null}; }
// l'étiquette porte le titre du poème
function etiquette(F,titre){ const r=ETIQ[F.k]; if(!r)return; const W=360,H=Math.round(W*(r[3]-r[2])/((r[1]-r[0])*.375)),c=document.createElement('canvas'); c.width=W;c.height=H; const x=c.getContext('2d'); x.fillStyle=r[4]; x.fillRect(4,4,W-8,H-8); for(let i=0;i<900;i++){ x.fillStyle=Math.random()<.5?'#fff2':'#6a503014'; x.fillRect(Math.random()*W,Math.random()*H,6+Math.random()*26,1.4); } x.strokeStyle='#4a2a1c'; x.lineWidth=2.5; x.strokeRect(20,20,W-40,H-40); x.fillStyle='#3a2018'; x.textAlign='center'; x.textBaseline='middle';
 let t=112,L; for(;t>22;t-=3){ x.font=`${t}px "Libre Caslon Display",Georgia,serif`; L=['']; for(const w of titre.split(' ')){ const e=L[L.length-1]; if(e&&x.measureText(e+' '+w).width>W-74)L.push(w); else L[L.length-1]=e?e+' '+w:w; } if(L.every(l=>x.measureText(l).width<W-66)&&L.length*t*1.08<H-96)break; } L.forEach((l,i)=>x.fillText(l,W/2,H/2-14+(i-(L.length-1)/2)*t*1.08)); x.font='italic 24px "Libre Caslon Text",Georgia,serif'; if(H>240)x.fillText('Noam Fitoussi',W/2,H-46);
 F.u.et.value?.dispose(); const n=new THREE.CanvasTexture(c); n.colorSpace=THREE.NoColorSpace; F.u.et.value=n; }
let TENUE=null;
E.hooks.push((dt,T)=>{ const F=TENUE; if(!F)return; const c=E.cam,m=F.m,q=F.q,u=F.u,larg=innerWidth>800&&innerWidth>innerHeight; u.t.value=T; const ny=F.cible(); if(ny!=null){ const a=F.forme.fond,b=F.forme.col; const z=a+(b-a)*ny; u.niv.value+=(z-u.niv.value)*(1-Math.exp(-dt*.9)); }
 const vh=Math.tan(c.fov*Math.PI/360),d=1.2,H=larg?d*vh*2*.80:d*vh*2*.40,X=larg?d*vh*c.aspect*.50:d*vh*c.aspect*.42,Y=larg?-.01:d*vh*.40; const plein=(u.niv.value-F.forme.fond)/(F.forme.col-F.forme.fond);
 const verse=F.ouverte?(.10+.30*(1-plein))+.022*Math.sin(T*.9):.02*Math.sin(T*.8); F.a+=(verse-F.a)*(1-Math.exp(-dt*1.6)); const tenu=new THREE.Vector3(X,Y+.008*Math.sin(T*.7),-d).applyMatrix4(c.matrixWorld); const s=F.b.p,g=new THREE.Vector3(s[0],s[2],-s[1]); m.position.lerpVectors(g,tenu,q); m.position.y+=Math.sin(q*Math.PI)*.16;
 const f=1-q,h0=F.h0*f+H*q; m.scale.set(h0,h0,1); m.quaternion.copy(c.quaternion); m.rotateZ(F.a0*f*f+F.a*q); u.pente.value=-Math.tan(Math.max(-1,Math.min(1,F.a*q+c.rotation.z))); u.opa.value=Math.min(1,F.op)*(1-E.par.lid); u.expo.value=.62+.24*q; });
const plusPres=i=>{ if(!PXY||performance.now()-PXY.t>500)return i; let b=i,m=1e9; CAVE.B.forEach((B,k)=>{ const P=E.project(B.b),Q=E.project(B.g); if(!P.ok&&!Q.ok)return; const dx=Q.x-P.x,dy=Q.y-P.y,z=Math.max(0,Math.min(1,((PXY.x-P.x)*dx+(PXY.y-P.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(P.x+dx*z-PXY.x,P.y+dy*z-PXY.y); if(d<m){m=d;b=k;} }); return b; };
const luB=k=>sac.lu.includes(k);
function verseur(i){ if(CONTENU[i])return CONTENU[i]; const pris=new Set(Object.values(CONTENU)); let L=BAR.filter(k=>!luB(k)&&!pris.has(k)); if(!L.length)L=BAR.filter(k=>!pris.has(k)); if(!L.length)L=BAR; return CONTENU[i]=L[Math.random()*L.length|0]; }
const bouteilles=()=>CAVE.B.map((B,i)=>({p:B.p,n:'Une bouteille',nu:true,bout:i,lu:VIDEES.has(i),aire:[B.p,B.b],f:()=>prendre(plusPres(i))}));
async function prendre(i){ if(occupe)return; coupe(); const B=CAVE.B[i],k=verseur(i); son('tinte'); try{ E.lim=null; const F=await vivant(flacon(B.k)); await vivant(document.fonts.load('60px "Libre Caslon Display"').catch(()=>{})); etiquette(F,titreB(k)); if(TENUE)TENUE.m.visible=false;
  const P=E.project(B.b),Q=E.project(B.g),v=new THREE.Vector3(B.p[0],B.p[2],-B.p[1]),dist=v.distanceTo(E.cam.position),px=Math.hypot(Q.x-P.x,Q.y-P.y); Object.assign(F,{b:B,q:0,op:0,a:0,ouverte:false,cible:()=>null,a0:Math.atan2(-(Q.x-P.x),-(Q.y-P.y)),h0:Math.max(.12,px*2*dist*Math.tan(E.cam.fov*Math.PI/360)/innerHeight*1.1)}); F.u.niv.value=F.forme.col; F.u.bouche.value=1; F.m.visible=true; TENUE=F;
  const rend=()=>{ F.m.visible=false; if(TENUE===F)TENUE=null; E.pris[i]=0; E.set({expo:1,blur:0},2); }; menage.push(rend); vivant(E.tween(.3,z=>{F.op=z;E.pris[i]=z;})).catch(()=>{}); const larg=innerWidth>800&&innerWidth>innerHeight,d=E.dirTo(B.p); vivant(E.lookAt(d.yaw+(larg?.30:0),larg?-.20:-.34,1.4)).catch(()=>{});
  await vivant(E.tween(calm?.3:1.35,z=>{F.q=z;})); son('bouchon'); E.set({expo:.50,blur:1.1},2.2); await vivant(E.tween(.18,z=>{F.u.bouche.value=1-z;})); await vivant(sleep(calm?.1:.45)); F.ouverte=true; son('verse',.8);
  const l=poeme(k); lect=l; const tot=l.reste(); F.cible=()=>.06+.94*l.reste()/tot; await l.r(); lect=null; F.cible=()=>0; if(!luB(k)){sac.lu.push(k);garde();} await suite('Toucher pour reposer'); await efface(); $('ombre').className=''; E.set({expo:1,blur:0,...(calm?{}:{ivre:Math.min(.95,E.to.ivre+.17)})},1.4); F.ouverte=false; son('repose_v',.9); await vivant(E.tween(calm?.3:1.05,z=>{F.q=1-z;})); await vivant(E.tween(.22,z=>{F.op=1-z;E.pris[i]=1-z;})); VIDEES.add(i); E.brille[i]=0; propre(); placer(); const n=BAR.filter(k=>!luB(k)).length; if(n===0&&!sac.lu.includes('bar_fin')){sac.lu.push('bar_fin');garde();annonce('Elles sont toutes vides.');} }catch(e){ if(!(e instanceof Stop))panne(e); } }
// un reflet passe de bouteille en bouteille ; celle qu'on vise s'éclaire
E.hooks.push((dt,T)=>{ if(E.name!=='S_cave')return; const actif=!TENUE&&!occupe; for(let i=0;i<CAVE.B.length;i++){ const o=PT.find(o=>o.bout===i); const vise=o&&(o.b.matches(':hover')||o.b.matches(':focus-visible')); const w=Math.pow(Math.max(0,Math.sin(T*.75+i*2.399)),18); const z=!actif?0:vise?.95:VIDEES.has(i)?0:.10+w*.62; E.brille[i]+=(z-E.brille[i])*(1-Math.exp(-dt*(vise?9:3.5))); } });
// les bougies
const FEUX=[]; { const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'),g=x.createRadialGradient(64,70,2,64,64,62); g.addColorStop(0,'#fff4d8'); g.addColorStop(.12,'#ffd88a'); g.addColorStop(.34,'#ff9a3a66'); g.addColorStop(1,'#ff7a1a00'); x.fillStyle=g; x.fillRect(0,0,128,128); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.NoColorSpace;
 for(const p of CAVE.FEU){ const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending})); m.position.set(p[0],p[2]+.012,-p[1]); m.visible=false; m.ph=Math.random()*9; E.fx.add(m); FEUX.push(m); }
 E.hooks.push((dt,T)=>{ const v=E.B?E.B.u.show.value:1,ok=E.name==='S_cave'&&v>.5; E.vac=E.name==='S_cave'&&!calm?1+.035*Math.sin(T*7.3)*Math.sin(T*2.1)+.02*Math.sin(T*11.7+1):1; for(const m of FEUX){ m.visible=ok; if(!ok)continue; const s=.20+.022*Math.sin(T*8.1+m.ph)+.016*Math.sin(T*13.7+m.ph*3); m.scale.set(s*.86,s*1.25,1); m.quaternion.copy(E.cam.quaternion); m.material.opacity=(.62+.12*Math.sin(T*9.3+m.ph*2))*(v-.5)*2*E.par.expo*(1-E.par.lid); } }); }
// ================= LA CHAMBRE AUX HERBES : les aigrettes qui partent =================
const AIGR=[]; { const c=document.createElement('canvas'); c.width=c.height=96; const x=c.getContext('2d'); x.strokeStyle='#fffdf4'; x.lineCap='round'; x.lineWidth=1.5; for(let i=0;i<13;i++){ const a=-Math.PI*(.06+.88*i/12); x.beginPath(); x.moveTo(48,46); x.quadraticCurveTo(48+Math.cos(a)*16,46+Math.sin(a)*13,48+Math.cos(a)*36,40+Math.sin(a)*30); x.stroke(); } x.lineWidth=1.3; x.beginPath(); x.moveTo(48,46); x.lineTo(48,80); x.stroke(); x.lineWidth=4; x.strokeStyle='#8a6a42'; x.beginPath(); x.moveTo(48,80); x.lineTo(48,88); x.stroke(); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.NoColorSpace;
 for(let i=0;i<11;i++){ const m=feuilleMesh(t); m.visible=false; m.i=i; E.fx.add(m); AIGR.push(m); }
 E.hooks.push((dt,T)=>{ const v=E.B?E.B.u.show.value:1,ok=E.name==='S_herbe'&&v>.6; for(const m of AIGR){ m.visible=ok; if(!ok)continue; const l=(T*.032*(calm?.4:1)+m.i/11)%1,w=m.i*2.1; const a=w+l*2.2,R=l*(1.1+.6*Math.sin(w)); m.position.set(.40+Math.cos(a)*R*1.1+Math.sin(T*.5+w)*.05,.42+l*(1.15+.3*Math.sin(w*2))+Math.sin(T*.7+w)*.04,-(.36+Math.sin(a)*R*.7+l*.9)); const s=.050; m.scale.set(s,s,1); m.quaternion.copy(E.cam.quaternion); m.rotateZ(Math.sin(T*.8+w)*.5); m.material.opacity=Math.min(1,l*9)*Math.min(1,(1-l)*4)*.95*(v-.6)*2.5*E.par.expo*(1-E.par.lid); } }); }
function humeur(n){ if(n==='L'){ poussiere.want=0; E.par.cote=E.to.cote=0; E.set({houle:.8},9); } E.set({souffle:n==='H'&&!calm?1:0},.9); if(n!=='CV')E.set({ivre:0},.22); if(n==='CV')poussiere.want=.9; if(n==='H'){ poussiere.want=1; vapeur.u.org.value.set(1.47,.69,-.85); vapeur.want=.85; } }
// ================= LE LAC : des bateaux en papier, les poèmes de Noam et les mots des visiteurs =================
// Pour relier la base : l'adresse du projet Supabase et sa clé « publishable ». Vides, les mots restent dans le navigateur.
const BASE={url:'',cle:''}, RELIE=()=>!!(BASE.url&&BASE.cle);
const FLOT=[]; // le lac est aux visiteurs : aucun poème de Noam ici
sac.mots=Array.isArray(sac.mots)?sac.mots:[]; let AUTRES=[],lusA=0;
const entetes=()=>({apikey:BASE.cle,'Content-Type':'application/json'});
async function envoie(m){ if(!RELIE())return; const r=await fetch(BASE.url+'/rest/v1/mots',{method:'POST',headers:{...entetes(),Prefer:'return=minimal'},body:JSON.stringify({texte:m.texte,prenom:m.prenom||null,prive:m.prive}),signal:AbortSignal.timeout?.(12000)}); if(!r.ok)throw Error('envoi '+r.status); }
// les mots écrits avant que la base existe : ils partent à la visite suivante
let postier=null; const poste=()=>postier||=(async()=>{ if(!RELIE())return; for(const m of sac.mots.filter(m=>m.attente)){ try{ await envoie(m); }catch{ break; } delete m.attente; garde(); } })().finally(()=>postier=null);
setTimeout(poste,5000);
async function releve(){ poste(); if(!RELIE()||performance.now()-lusA<60000&&lusA)return; try{ const r=await fetch(BASE.url+'/rest/v1/mots_du_lac?select=id,texte,prenom&order=cree_le.desc&limit=150',{headers:entetes(),signal:AbortSignal.timeout?.(8000)}); if(r.ok){ AUTRES=(await r.json()).filter(m=>m&&typeof m.texte==='string'); lusA=performance.now(); } }catch{} }
const FE=$('feuille'), PAPIER=['#efe6cf','#f1f1ee','#d9bd94','#eec9bf','#c3d3d6','#f0dc9c'];
const texB=[]; async function texBateaux(){ await Promise.all([0,1,2,3,4,5].map(async i=>{ if(texB[i])return; const t=await new THREE.TextureLoader().loadAsync(`img/o_b${i}.webp`); t.colorSpace=THREE.NoColorSpace; texB[i]=t; })); }
let FLOTTE=[], peuple=false; const YL_=1.95, NB=()=>innerWidth<700?9:13;
const oteBateau=b=>{ E.fx.remove(b.m,b.r); b.m.material.dispose(); b.r.material.dispose(); const i=FLOTTE.indexOf(b); if(i>=0)FLOTTE.splice(i,1); };
const cleM=m=>m.k||('v'+(m.id||m.texte)); // un poème, ou un mot
function pioche(){ const pris=new Set(FLOTTE.map(b=>cleM(b.c))); const poemes=FLOT.filter(k=>!pris.has(k)).map(k=>({k})), mots=[...sac.mots.filter(m=>!m.prive).map(m=>({...m,moi:true})),...AUTRES].filter(m=>!pris.has(cleM(m))); const nv=FLOTTE.filter(b=>!b.c.k).length; let L=mots.length&&(nv<NB()*.55||!poemes.length)&&Math.random()<.62?mots:poemes; if(!L.length)L=mots; const neuf=L.filter(m=>!sac.lu.includes(cleM(m))); if(neuf.length)L=neuf; return L[Math.random()*L.length|0]||null; }
function lance(a,d,c=pioche(),but){ if(!c)return null; const k=c.k?[0,2,5][Math.random()*3|0]:c.f??Math.random()*6|0, m=feuilleMesh(texB[k]), r=feuilleMesh(texB[k],{opacity:.2}); m.renderOrder=2; r.renderOrder=1; m.visible=r.visible=false; E.fx.add(r,m); const b={k,c,m,r,a,d,but:but??d,v:(Math.random()-.5)*.010,ph:Math.random()*6,s:.60+Math.random()*.12,k0:0,pt:[0,0,0],a0:[0,0,0],a1:[0,0,0],prise:0,op:1}; FLOTTE.push(b); return b; }
const FACE=1.30; // les bateaux restent devant le ponton, à gauche comme à droite
E.hooks.push((dt,T)=>{ if(!FLOTTE.length)return; const v=E.B?E.B.u.show.value:1, ici=E.name==='S_lac'&&v>.45; const fx=-Math.sin(E.yaw)*Math.cos(E.pitch), fz=-Math.cos(E.yaw)*Math.cos(E.pitch), fy=Math.sin(E.pitch);
 for(const b of [...FLOTTE]){ b.m.visible=b.r.visible=ici; if(!ici)continue; b.k0=Math.min(1,b.k0+dt*.55); if(b.part)b.d+=dt*(.35+b.d*.13); else b.d+=(b.but-b.d)*(1-Math.exp(-dt*.16)); if(!b.prise){ b.a+=b.v*dt; if(Math.abs(b.a)>FACE)b.v=-Math.sign(b.a)*Math.abs(b.v); }
  const s=b.s, x=-Math.sin(b.a)*b.d, z=-Math.cos(b.a)*b.d, h=.030*Math.sin(T*.9+b.ph)+.012*Math.sin(T*2.1+b.ph*2), y=.135*s+h, q=b.prise, C=E.cam.position; const mx=C.x+fx*1.05,my=C.y+fy*1.05-.06,mz=C.z+fz*1.05;
  b.m.position.set(x+(mx-x)*q,y+(my-y)*q+Math.sin(q*Math.PI)*.30,z+(mz-z)*q); b.r.position.set(x,-.140*s-h*.6,z); const e=b.k0*b.k0*(3-2*b.k0), S=s*(1+(.62/s-1)*q); b.m.scale.set(S,S,1); b.r.scale.set(s,-s*.8,1); const ry=Math.atan2(C.x-b.m.position.x,C.z-b.m.position.z); b.m.rotation.set(0,ry,0); b.m.rotateZ(.06*Math.sin(T*1.1+b.ph)*(1-q)); b.r.rotation.set(0,Math.atan2(C.x-x,C.z-z),0);
  const f=Math.min(1,Math.max(0,(26-b.d)/12))*e*Math.min(1,(v-.45)*4)*(1-E.par.lid)*b.op, c=E.par.expo; b.m.material.opacity=f; b.r.material.opacity=.26*f*(1-q); b.m.material.color.setRGB(.93*c,.80*c,.80*c); b.r.material.color.setRGB(.50*c,.42*c,.50*c); b.m.renderOrder=q>0?6:2;
  b.pt[0]=x;b.pt[1]=-z;b.pt[2]=y-.01; b.a0[0]=x;b.a0[1]=-z;b.a0[2]=y; b.a1[0]=x+Math.cos(ry)*s*.42;b.a1[1]=-z+Math.sin(ry)*s*.42;b.a1[2]=y+.12;
  if(b.part&&b.d>25)oteBateau(b); } });
// les lucioles, au ras des roseaux et du ponton
const LUCI=[]; { const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31); g.addColorStop(0,'#fffbd8'); g.addColorStop(.16,'#f4e27a'); g.addColorStop(.42,'#c9b84a55'); g.addColorStop(1,'#8a8a2000'); x.fillStyle=g; x.fillRect(0,0,64,64); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.NoColorSpace;
 for(let i=0;i<22;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending})); const a=i*2.399, d=3.4+(i*1.37)%5.5; m.o=[Math.sin(a)*d,.55+(i*.61)%1.35,-Math.cos(a)*d]; m.ph=i*1.7; m.visible=false; m.renderOrder=4; E.fx.add(m); LUCI.push(m); }
 E.hooks.push((dt,T)=>{ const v=E.B?E.B.u.show.value:1, ok=E.name==='S_lac'&&v>.6; for(const m of LUCI){ m.visible=ok; if(!ok)continue; const u=T*(calm?.05:.22)+m.ph; m.position.set(m.o[0]+Math.sin(u)*.8+Math.sin(u*2.3)*.25,m.o[1]+Math.sin(u*1.4+m.ph)*.22,m.o[2]+Math.cos(u*.8+m.ph)*.8); const s=.075; m.scale.set(s,s,1); m.quaternion.copy(E.cam.quaternion); m.material.opacity=Math.pow(Math.max(0,Math.sin(T*.8+m.ph*2.7)),3)*.95*E.par.expo*(1-E.par.lid); } }); }
const auLac=()=>[...FLOTTE.filter(b=>!b.part).map(b=>({p:b.pt,n:b.c.k?'Un bateau':b.c.moi?'Votre mot':b.c.prenom?`Un mot ${/^[aeiouyhàâäéèêëîïôöùûü]/i.test(b.c.prenom)?'d’':'de '}${b.c.prenom}`:'Un mot',nu:true,lu:sac.lu.includes(cleM(b.c)),aire:[b.a0,b.a1],f:()=>ouvre(b)})),{p:[.40,1.36,.70],n:'Écrire un mot',guide:!sac.mots.length,f:()=>ecrire()}];
async function flotte(){ await texBateaux(); await Promise.race([releve(),sleep(2.5)]); const n=Math.min(NB(),FLOT.length+sac.mots.filter(m=>!m.prive).length+AUTRES.length), large=FACE*Math.min(1,(n+.5)/8); for(let i=FLOTTE.length;i<n;i++){ const u=(i+.5)/n*2-1, c=pioche(); if(!c)break; lance(-u*large+(Math.random()-.5)*.16,(i%2?6.2:4.1)+Math.random()*2.2,c).k0=-Math.random()*.9; } }
const tientB=(b,a,z,d)=>vivant(E.tween(calm?.3:d,k=>{ b.prise=a+(z-a)*k; }));
// la feuille
function deploieF(papier,...noeuds){ FE.replaceChildren(...noeuds); FE.style.setProperty('--papier',PAPIER[papier]); FE.className=papier===1?'lignes':''; FE.scrollTop=0; FE.hidden=false; void FE.offsetWidth; FE.classList.add('v'); menage.push(rangeF); }
function rangeF(){ FE.hidden=true; FE.className=''; FE.replaceChildren(); }
const noeud=(t,c,x)=>{ const e=document.createElement(t); if(c)e.className=c; if(x!=null)e.textContent=x; return e; };
async function ouvre(b){ if(occupe||b.part)return; coupe(); son('prend'); $('ombre').className=''; try{ E.lim=null; const d=E.dirTo(b.pt); vivant(E.lookAt(d.yaw,-.12,1.2)).catch(()=>{}); await tientB(b,0,1,1.25); son('page2'); E.set({expo:.62,blur:.8},2.4); vivant(E.tween(.35,k=>{b.op=1-k;})).catch(()=>{}); menage.push(()=>{b.op=1;b.prise=0;E.set({expo:1,blur:0},2);});
  const N_=[]; if(b.c.k){ const t=b.c.k.slice(4); if(t[0]!=='_')N_.push(noeud('h2','',t)); for(const l of P[b.c.k].split('\n'))N_.push(l==='/'?noeud('p','s'):noeud('p','',l)); } else { N_.push(noeud('p','mot',b.c.texte)); if(b.c.prenom)N_.push(noeud('p','sig',b.c.prenom)); }
  deploieF(b.k,...N_); FE.classList.toggle('court',N_.length<6); FE.focus({preventScroll:true}); if(!sac.lu.includes(cleM(b.c))){ sac.lu.push(cleM(b.c)); garde(); }
  let fin; const cl=()=>{ if(!String(getSelection()))fin(); }; await vivant(Promise.race([new Promise(r=>{fin=r; FE.addEventListener('click',cl); menage.push(()=>FE.removeEventListener('click',cl)); }),suite0('Toucher pour replier')])).finally(()=>signe(null));
  FE.classList.add('out'); son('page3'); await attends(calm?.1:.45); rangeF(); b.op=1; E.set({expo:1,blur:0},2); await tientB(b,1,0,1.2); son('plouf',.7); const c=pioche(); let n=null; if(c){ b.part=true; b.v*=.3; n=lance(b.a>0?b.a-1.1-Math.random()*.4:b.a+1.1+Math.random()*.4,9.5,c,4.2+Math.random()*3); } if(n)n.k0=-.4; placer(); }catch(e){ if(!(e instanceof Stop))panne(e); } }
// écrire, plier, laisser partir
let brouillon={texte:'',prenom:'',prive:false};
async function ecrire(){ if(occupe)return; coupe(); son('page1'); try{ E.lim=null; const d=E.dirTo([.40,1.36,.62]); await vivant(E.lookAt(d.yaw,d.pitch*.86,1.1)); E.set({expo:.60,blur:1},2.4); menage.push(()=>E.set({expo:1,blur:0},2));
  const f=Math.random()*6|0, F=noeud('form'); F.noValidate=true; F.innerHTML=`<label for="motT">Votre mot</label><textarea id="motT" maxlength="200" rows="5" placeholder="Écrivez ici…" aria-describedby="motE"></textarea><label for="motP">Prénom, si vous voulez</label><input id="motP" maxlength="40" autocomplete="off"><fieldset><legend>Pour qui ?</legend><label><input type="radio" name="qui" value="0"><span>Le laisser sur le lac<small>Les autres pourront le lire, quand Noam l’aura accepté.</small></span></label><label><input type="radio" name="qui" value="1"><span>Seulement pour Noam<small>Personne d’autre ne le verra sur le lac.</small></span></label></fieldset><p id="motE" role="status" aria-live="polite"></p><div class="gestes"><button type="submit">Plier le bateau</button><button type="button">Reposer la feuille</button></div>`;
  const t=F.querySelector('textarea'), p=F.querySelector('#motP'), er=F.querySelector('#motE'), R_=[...F.querySelectorAll('[name=qui]')], [go,non]=F.querySelectorAll('.gestes button'); t.value=brouillon.texte; p.value=brouillon.prenom; if(R_[1])R_[brouillon.prive?1:0].checked=true;
  const lit=()=>{ brouillon={texte:t.value,prenom:p.value,prive:!!R_[1]?.checked}; const r=200-t.value.length; er.className=''; er.textContent=r<=40?`Encore ${r} caractère${r>1?'s':''}`:''; }; F.addEventListener('input',lit); for(const k of ['keydown','keyup','keypress'])F.addEventListener(k,e=>{ if(e.key==='Escape'){ if(k==='keydown')non.click(); } else e.stopPropagation(); });
  deploieF(f,F); FE.classList.add('ecrit'); if(matchMedia('(hover:hover)').matches)t.focus({preventScroll:true});
  let m; for(;;){ const c=await vivant(new Promise(r=>{ F.onsubmit=e=>{e.preventDefault();r(1);}; non.onclick=()=>r(0); })); if(!c){ FE.classList.add('out'); await attends(.45); rangeF(); E.set({expo:1,blur:0},2); await vivant(E.lookAt(0,-.26,1.2)); placer(); return; }
   m={texte:t.value.trim().replace(/\n{3,}/g,'\n\n'),prenom:p.value.trim(),prive:!!R_[1]?.checked,f}; if(!m.texte){ er.className='non'; er.textContent='Écrivez un mot avant de plier la feuille.'; t.focus(); continue; }
   go.disabled=non.disabled=true; go.textContent='La feuille se plie…'; try{ await vivant(envoie(m)); break; }catch(e){ if(e instanceof Stop)throw e; go.disabled=non.disabled=false; go.textContent='Plier le bateau'; er.className='non'; er.textContent='Votre mot n’est pas parti. Vérifiez votre connexion, puis réessayez.'; } }
  brouillon={texte:'',prenom:'',prive:false}; m.id='m'+Date.now(); if(!RELIE())m.attente=true; sac.mots.push(m); if(sac.mots.length>30)sac.mots.shift(); garde();
  await plie(m); }catch(e){ if(!(e instanceof Stop))panne(e); } }
async function plie(m){ document.activeElement?.blur?.(); // la feuille redevient un bateau : en deux, les coins, puis la coque
  const q=noeud('div','motplie'); q.append(noeud('p','mot',m.texte)); if(m.prenom)q.append(noeud('p','sig',m.prenom)); FE.replaceChildren(q); FE.classList.remove('ecrit'); FE.classList.add('court','plie'); FE.scrollTop=0; vivant(E.lookAt(0,-.20,2.2)).catch(()=>{}); await attends(calm?.2:.9);
  const b=lance(0,3.6,{...m,moi:true},m.prive?3.6:5.4); b.k0=1; b.prise=1; b.op=0; b.s=.66; menage.push(()=>{b.prise=0;b.op=1;});
  if(!calm){ const P_=[ '0 0,50% 0,100% 0,100% 50%,100% 100%,50% 100%,0 100%,0 50%', '0 50%,50% 50%,100% 50%,100% 75%,100% 100%,50% 100%,0 100%,0 75%', '8% 88%,50% 50%,92% 88%,92% 93%,92% 100%,50% 100%,8% 100%,8% 93%', '4% 72%,42% 72%,50% 52%,58% 72%,96% 72%,76% 100%,24% 100%,14% 86%' ].map(p=>`polygon(${p})`), h=FE.getBoundingClientRect().height, D=[720,640,620];
   for(let i=0;i<3;i++){ son(i?'page3':'page1',.8,1+.1*i); q.style.opacity=i?0:.0; await vivant(FE.animate([{clipPath:P_[i],transform:`translateY(${[0,-.25,-.27][i]*h}px) scale(${[1,1,.86][i]})`,filter:`brightness(${[1,.90,.97][i]})`},{clipPath:P_[i+1],transform:`translateY(${i<2?[-.25,-.27][i]*h:innerHeight*.055-.135*h}px) scale(${[1,.86,.52][i]})`,filter:`brightness(${[.90,.97,.92][i]})`}],{duration:D[i],easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'}).finished); } }
  vivant(E.tween(.35,k=>{b.op=k;})).catch(()=>{}); await vivant(FE.animate([{opacity:1},{opacity:0}],{duration:340,fill:'forwards'}).finished); FE.getAnimations().forEach(a=>a.cancel()); rangeF(); b.op=1; E.set({expo:1,blur:0},1.4); await attends(calm?.2:.7); await tientB(b,1,0,1.7); son('plouf',.85); b.v=.006; if(m.prive)b.part=true;
  placer(); annonce(m.prive?(RELIE()?'Il part vers Noam.':'Votre bateau s’éloigne.'):'Votre bateau est sur l’eau.'); }

// ================= LE GRENIER : un souvenir par chapitre terminé =================
const etage=(z,n,l,L)=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*(l*2/n),2.16,z,L]);
const SOUV=[ ...etage(.015,6,1.62).map((p,i)=>['rec'+i,['sablier','plume','lune','coquillage','caipi','cesar'][i],['Un sablier','Une plume','Une petite lune','Un coquillage','Un caipivodka','Un César de plâtre'][i],p]),
 ...etage(.50,6,1.62).map((p,i)=>['tv'+i,['goutte','lunettes','touche','stabilo','disquette','sonnette'][i],['Une goutte de pluie','Des lunettes noires','La touche Z','Un Stabilo','Une disquette','Une sonnette de vélo'][i],p]),
 ...etage(.96,5,1.45).map((p,i)=>['tou'+i,['citron','mouchoir','chemise','pizza','reveil'][i],['Un citron de Gênes','Un mouchoir','Une chemise pliée','La dernière part','Un réveil'][i],p]),
 ...etage(1.42,5,1.12).map((p,i)=>['conf'+i,['croissant','eclat','voiture','montre','valise'][i],['Un croissant','Un éclat de miroir','Une petite voiture','Une montre','Une valise'][i],p]),
 ...etage(1.86,4,.72).map((p,i)=>['adt'+i,['vinyle','ticket','carte','champignon'][i],['Un vinyle','Deux tickets de métro','Une carte postale','Un champignon'][i],p]),
 ['jeudi','gobelet','Le café froid',[1.28,.55,.575]],['mtl0','bracelet','Un petit bracelet',[1.32,.90,.575]] ];
const NOMS=Object.fromEntries(SOUV.map(([k,,n])=>[k,n])), TAILLE={sablier:.27,plume:.32,lune:.25,coquillage:.40,caipi:.27,cesar:.33,goutte:.20,lunettes:.32,touche:.20,stabilo:.26,disquette:.26,sonnette:.24,citron:.21,mouchoir:.26,chemise:.32,pizza:.30,reveil:.29,croissant:.29,eclat:.25,voiture:.28,montre:.24,valise:.34,vinyle:.36,ticket:.24,carte:.31,champignon:.26,gobelet:.24,bracelet:.24};
const aSouvenir=k=>k==='jeudi'?sac.o.includes('gobelet'):sac.lu.includes(k)||(k==='mtl0'&&sac.o.includes('bracelet')); const titreDe=k=>{ if(k==='jeudi')return 'Jeudi'; const [,c,i]=k.match(/^([a-z]+)(\d)$/); return CHAP[c][+i]; };
const LIVG={},RANG=[['jeu',-.95],['tou',-.64],['tv',-.31],['adt',0],['conf',.29],['rec',.58],['mtl',.87]],YL=1.52; // les recueils explorés, debout sur le tapis
async function poseLivres(){ await Promise.all(RANG.filter(([k])=>explore(k)&&!LIVG[k]).map(async([k,x])=>{ const t=await new THREE.TextureLoader().loadAsync(`img/l_${k}.webp`); t.colorSpace=THREE.NoColorSpace; const s=.345,m=feuilleMesh(t); m.scale.set(s,s,1); m.y0=s*(.5-(PIEDL[k]||0)); m.position.set(x,m.y0,-YL); m.s0=s; m.leve=0; m.visible=false; m.sombre=1; m.renderOrder=4; E.fx.add(m); LIVG[k]=m; })); }
// un exemplaire dans la pièce de chaque recueil qui n'a pas de pochette au mur
const POSES={}; async function poseSalle(k){ const s=SALLES[k]; if(!s.livre||POSES[k])return; const t=await new THREE.TextureLoader().loadAsync(`img/l_${k}.webp`); t.colorSpace=THREE.NoColorSpace; const z=s.livre[3]||.30,m=feuilleMesh(t); m.scale.set(z,z,1); m.position.set(s.livre[0],s.livre[2]+z*(.5-(PIEDL[k]||0)),-s.livre[1]); m.t=s.t; m.l=s.livre[4]||.9; m.visible=false; E.fx.add(m); POSES[k]=m; }
E.hooks.push(()=>{ const v=E.B?E.B.u.show.value:1; for(const m of Object.values(POSES)){ m.visible=E.name===m.t&&v>.6; if(!m.visible)continue; m.rotation.y=Math.atan2(E.cam.position.x-m.position.x,E.cam.position.z-m.position.z); const c=m.l*E.par.expo; m.material.color.setRGB(c,c*.95,c*.88); m.material.opacity=Math.min(1,(v-.6)*4)*(1-E.par.lid); } });
const OBJS={}; async function poseSouvenirs(){ await Promise.all(SOUV.filter(([k])=>aSouvenir(k)&&!OBJS[k]).map(async([k,img,,p])=>{ const t=await new THREE.TextureLoader().loadAsync(`img/o_${img}.webp`); t.colorSpace=THREE.NoColorSpace; const s=TAILLE[img]*1.14,m=feuilleMesh(t); m.scale.set(s,s,1); m.position.set(p[0],p[2]+s*(.5-(PIED[img]||0)),-p[1]); m.y0=m.position.y; m.s0=s; m.leve=0; m.visible=false; m.sombre=p[1]<1.5?.80:1.04; E.fx.add(m); OBJS[k]=m; }));
 await poseLivres(); }
E.hooks.push((dt,T)=>{ const ici=E.name==='S_gren',v=E.B?E.B.u.show.value:1; for(const m of [...Object.values(OBJS),...Object.values(LIVG)]){ m.visible=ici&&v>.6; if(!m.visible)continue; m.rotation.y=Math.atan2(E.cam.position.x-m.position.x,E.cam.position.z-m.position.z); m.position.y=m.y0+m.leve*(.05+.012*Math.sin(T*1.6)); const s=m.s0*(1+m.leve*.18); m.scale.set(s,s,1); const c=(m.sombre+m.leve*.3)*E.par.expo; m.material.color.setRGB(c,c*.93,c*.80); m.material.opacity=Math.min(1,(v-.6)*4)*(1-E.par.lid); } });
const leve=(m,z)=>{ const a=m.leve; return E.tween(.6,k=>{m.leve=a+(z-a)*k}); };
function placeGrenier(){ const L=SOUV.filter(([k])=>OBJS[k]).map(([k,,n,p])=>({p:[p[0],p[1],p[2]+.03],n,nu:true,aire:[[p[0],p[1],p[2]+.13],[p[0]+.15,p[1],p[2]+.28]],f:()=>souvenir(k)})); for(const [k,x] of RANG)if(LIVG[k])L.push({p:[x,YL,.03],n:NOML[k],nu:true,aire:[[x,YL,.165],[x+.13,YL,.28]],f:()=>livre(k,()=>grenierLa())});  L.push({p:[0,-1.2,.04],n:'Redescendre',pas:true,f:()=>chambre(retour)}); points(L); }
const grenierLa=()=>{ placeGrenier(); };
async function souvenir(k){ coupe(); son(BSOUV[SOUV.find(s=>s[0]===k)[1]]); try{ const m=OBJS[k],p=SOUV.find(s=>s[0]===k)[3],d=E.dirTo([p[0],p[1],p[2]+.12]); E.lookAt(d.yaw,d.pitch-.10,1.0); leve(m,1); menage.push(()=>leve(m,0)); $('ombre').className='on'; const h=document.createElement('h2'),q=document.createElement('p'); h.textContent=titreDe(k); q.textContent=NOMS[k]; T.replaceChildren(h,q); void T.offsetWidth; q.classList.add('v'); let r; const pr=new Promise(x=>r=x); choix([['Relire',()=>r(1)],['Reposer',()=>r(0)]]); menage.push(()=>choix([])); const n=await vivant(pr); choix([]); if(n){ if(k==='jeudi')return jeudi(0); const [,c,i]=k.match(/^([a-z]+)(\d)$/); ouSalle='grenier'; return joue(c,+i); } await efface(); $('ombre').className=''; propre(); placeGrenier(); }catch(e){ if(!(e instanceof Stop))panne(e); } }
async function grenier(mot){ const d0=ouSalle; if(E.name!=='S_gren'&&!d0)son('echelle'); coupe(); enJeudi=false; enCours=null; ouSalle='grenier'; if(!d0&&N[ici])retour=ici==='B1'?'C2':ici; $('bheures').hidden=true; $('quitter').hidden=false; $('quitter').textContent=dehors(); points([]); reset(); poussiere.want=1; try{ const [p,y,pi]=VUES.S_gren; await Promise.all([poseSouvenirs(),vivant(E.go('S_gren',{pos:p,yaw:y*RAD,pitch:pi*RAD,dur:2.4}))]); await vivant(Promise.resolve()); placeGrenier(); const n=Object.keys(OBJS).length; const nl=Object.keys(LIVG).length; annonce(typeof mot==='string'?mot:n||nl?`${n} ${n>1?'souvenirs':'souvenir'} sur ${SOUV.length}, ${nl} ${nl>1?'recueils':'recueil'} sur ${LIVRES.length}.`:'Chaque chapitre terminé laissera un souvenir ici, et son livre.'); }catch(e){ if(!(e instanceof Stop))panne(e); } }
const revient=m=>ouSalle==='grenier'?grenier(m):salle(ouSalle,m);

// ---- les portes du couloir
const SEUIL={rio:'F1',metro:'F1',genes:'C1',londres:'C2',tomber:'C2',confiteor:'SA',parquet:'C3',herbes:'CV',recueil:'F1',montreal:'F2'}, VERS={genes:'tou',londres:'tv',tomber:'adt',confiteor:'conf',recueil:'rec'}, PIECE={cuisine:'K',bain:'W',salon:'SA',fond:'F1',rio:'R',metro:'M1',parquet:'CV',herbes:'H',lac:'L'};
async function seuil(k){ if(occupe)return; coupe(); enJeudi=false; enCours=null; ouSalle=null; $('bheures').hidden=true; const d=E.dirTo(PORTE[k]); points([]); try{ await vivant(E.lookAt(d.yaw,d.pitch*.6,1)); son(k==='parquet'?'trappe':k==='fond'||(k==='salon'&&ici!=='C3')?'pas':'porte'); if(k==='montreal')son('bottes',.5); if(PIECE[k])return chambre(PIECE[k]); reset(); retour=SEUIL[k]; $('quitter').hidden=false; $('quitter').textContent=dehors(); if(VERS[k])return salle(VERS[k]); if(k==='montreal')return joue('mtl',0); }catch(e){ if(!(e instanceof Stop))panne(e);} }
let retour='B1';
$('quitter').onclick=()=>{ if(enJeudi)chambre('B1'); else if(enCours&&ouSalle)revient(); else chambre(retour); };
// ================= LES RECUEILS À FEUILLETER =================
const LIVRES=['jeu','tou','tv','adt','conf','rec','mtl'], NOML={jeu:'Jeudi',tou:'Tales of Unidays',tv:'Taux Variables et Sentiments Fixes',adt:'L’Art de Tomber',conf:'Le confiteor du bon vivant',rec:'Recueil',mtl:'Montréal',mer:'Confiteor'};
const CARRE={tou:'p_tou0',tv:'p_tv0'}, couvDe=k=>`img/${CARRE[k]||'c_'+k}.webp`;
const TRANCHE={jeu:'#4a2b18',tou:'#33451d',tv:'#a8141c',adt:'#3a322a',conf:'#5c1512',rec:'#0f2350',mtl:'#1a2748',mer:'#17457e'};
// le contenu : [titre du chapitre, pochette, [[titre du poème, vers]…]]
const titreP=n=>n[0]==='_'?'':n;
const contenu=k=>{ if(k==='jeu')return [['','',JEUDI.map(([h,t])=>[h,t.split('\n')])]]; const de=L=>L.map(x=>[titreP(x[0]),P[k+'/'+x[0]].split('\n')]); if(k==='mtl')return [['','',de(R.mtl)]];
 const C=R[k].map((L,i)=>[CHAP[k][i],CARRE[k]?`p_${k}${i+1}`:'',de(L)]); if(PREF[k]){ const c=PREF[k][0]; C.unshift(['','',[[titreP(c.split('/')[1]),P[c].split('\n')]]]); } return C; };
const explore=k=>k==='jeu'?sac.o.includes('gobelet'):sac.lu.some(x=>x.startsWith(k)&&/^\d$/.test(x.slice(k.length)))||(k==='mtl'&&sac.o.includes('bracelet'));
sac.pg=sac.pg&&typeof sac.pg==='object'?sac.pg:{};
const BI=$('biblio'),LI=$('livre'),TB=$('table'); let flou=null, apresBiblio=null, avantLivre=null;
const el=(t,c,x)=>{ const e=document.createElement(t); if(c)e.className=c; if(x!=null)e.textContent=x; return e; };
function voile(on){ if(on){ if(!flou){flou={blur:E.to.blur,expo:E.to.expo}; E.set({blur:2.6,expo:.42},3);} } else if(flou){ E.set(flou,2.4); flou=null; } $('pts').hidden=on; $('haut').hidden=on; S.style.visibility=on?'hidden':''; }
function bibliotheque(apres){ if(apres)son('bois'); coupe(); if(apres)apresBiblio=apres; voile(true); const D=$('rayons'); if(!D.childElementCount) D.replaceChildren(...LIVRES.map(k=>{ const b=el('button','ouvrage'+(CARRE[k]?' carre':'')); b.style.setProperty('--t',TRANCHE[k]); const v=el('span','vol'),i=el('img'); i.src=couvDe(k); i.alt=''; i.draggable=false; v.append(i); b.append(v,el('span','nom',NOML[k])); b.setAttribute('aria-label','Feuilleter '+NOML[k]); b.onclick=()=>{ BI.hidden=true; livre(k,()=>{bibliotheque();D.querySelector(`[data-k=${k}]`).focus({preventScroll:true});}); }; b.dataset.k=k; return b; }));
 BI.hidden=false; $('fermeB').focus({preventScroll:true}); }
function fermeBiblio(){ BI.hidden=true; voile(false); const f=apresBiblio; apresBiblio=null; f&&f(); }
$('fermeB').onclick=fermeBiblio; BI.onclick=e=>{ if(e.target===BI||e.target.id==='rayons')fermeBiblio(); };

// ---- la mise en page : chaque poème commence une page, et les strophes restent entières quand elles tiennent
let L_=null; // {k,pages,double,w,h,v}
function corps(titre,lignes,suiteP){ const c=el('div','corps'); if(titre&&!suiteP)c.append(el('h3','',titre)); for(const l of lignes){ if(l==='/'){c.append(el('div','blanc'));continue;} c.append(el('p',l[0]==='\t'?'r':'',l.trim())); } return c; }
function compose(k,double,w,h){ const PG=[]; const M=el('div','page mesure'); M.style.width=w+'px'; M.style.visibility='hidden'; M.style.height=h+'px'; const Z=el('div','zone'); M.append(Z); TB.append(M); const haut=Z.clientHeight-1; const C=contenu(k);
 PG.push({t:'couv'}); if(double)PG.push({t:'garde'}); PG.push({t:'titre'}); const som={t:'som',C:[]}; PG.push(som);
 let s0=0; for(const [ch,img,L] of C){ const e={ch,L:[]}; som.C.push(e); if(ch){ if(double&&PG.length%2)PG.push({t:'blanche'}); e.p=PG.length; PG.push({t:'chap',ch,img}); }
  for(const [t,v] of L){ e.L.push([t||'« '+v.find(x=>x!=='/').trim().replace(/[,;:.]$/,'')+' »',PG.length,!t]); let i=0,un=true; while(i<v.length){ while(v[i]==='/')i++; if(i>=v.length)break; const c=corps(t,v.slice(i),!un); Z.replaceChildren(c); const N=[...c.children].slice(un&&t?1:0); let f=N.length; const depasse=N.findIndex(n=>n.offsetTop+n.offsetHeight>haut); if(depasse>=0){ f=Math.max(1,depasse); let q=f; while(q>f*.45&&v[i+q]!=='/'&&v[i+q-1]!=='/')q--; if(q>f*.45)f=q; else if(v.length-(i+f)<2&&f>3)f-=1; }
    let z=i+f; while(z>i&&v[z-1]==='/')z--; PG.push({t:'poeme',titre:un?t:'',v:v.slice(i,z),ch,cle:s0+'.'+(un?0:i),court:un&&depasse<0}); i+=f; un=false; } s0++; } }
 if(double){ if(PG.length%2===0)PG.push({t:'blanche'}); PG.push({t:'dos'}); } M.remove(); return PG; }
function page_(n){ const g=L_.pages[n],e=el('div','page'); if(!g){e.classList.add('rien');return e;} e.dataset.n=n; const k=L_.k; e.classList.add(L_.double?(n%2?'gauche':'droite'):'droite'); e.classList.add('g-'+g.t);
 if(g.t==='couv'||g.t==='dos'){ e.style.setProperty('--t',TRANCHE[k]); if(g.t==='couv'){ const i=el('img'); i.src=couvDe(k); i.alt=NOML[k]; i.draggable=false; e.append(i); if(CARRE[k])e.classList.add('carre'); } return e; }
 if(g.t==='garde'){ e.style.setProperty('--t',TRANCHE[k]); return e; } const z=el('div','zone'); e.append(z);
 if(g.t==='titre'){ z.append(el('h2','',NOML[k]),el('em','','Noam Fitoussi')); }
 else if(g.t==='chap'){ if(g.img){const i=el('img');i.src=`img/${g.img}.webp`;i.alt='';i.draggable=false;z.append(i);} z.append(el('h2','',g.ch)); }
 else if(g.t==='poeme'){ z.append(corps(g.titre,g.v,!g.titre)); if(g.court)z.classList.add('court'); }
 else if(g.t==='som'){ z.append(el('h3','','Sommaire')); const u=el('div','table'); const li=(t,p,c='')=>{ const b=el('button',c); b.append(el('span','',t),el('i','',p)); b.dataset.p=p; u.append(b); }; if(g.C.some(c=>c.ch))for(const c of g.C)c.ch?li(c.ch,c.p):c.L.forEach(([t,p])=>li(t,p)); else g.C[0].L.slice(0,20).forEach(([t,p])=>li(t,p,'petit')); if(!g.C.some(c=>c.ch)&&g.C[0].L.length>20){const b=el('button','tout','Tous les poèmes');b.dataset.tous=1;u.append(b);} z.append(u); }
 if(g.t!=='titre'&&g.t!=='blanche'&&g.t!=='som')e.append(el('span','folio',n)); return e; }
// ---- la feuille qui tourne : dix lames qui se courbent
const LAMES=10; function feuille(recto,verso){ const w=L_.w,l=w/LAMES,F=el('div','feuillet'); let pere=F; const B=[]; for(let i=0;i<LAMES;i++){ const d=el('div','lame'); d.style.width=l+'px'; d.style.left=i?l+'px':'0'; for(const [q,c] of [[recto,'recto'],[verso,'verso']]){ const f=el('div','face '+c),x=q.cloneNode(true); f.style.width=l+.7+'px'; x.style.left=(c==='recto'?-i*l:-(LAMES-1-i)*l)+'px'; f.append(x,el('div','lumiere')); d.append(f); } pere.append(d); pere=d; B.push(d); } F.B=B; return F; }
function courbe_(F,k){ // k : 0 à droite, 1 à gauche
 const T=k*180,b=Math.sin(k*Math.PI)*(F.sens>0?1:-1)*-6.6; let a=0; F.B.forEach((d,i)=>{ const r=(i?0:-T+b*(LAMES-1)/2*1)+(i?-b:0); a+=r; d.style.transform=`rotateY(${r.toFixed(3)}deg)`; const c=Math.cos(a*Math.PI/180); const [x,y]=[d.children[0].lastChild,d.children[1].lastChild]; x.style.opacity=Math.max(0,.62*(1-Math.max(0,c))).toFixed(3); y.style.opacity=Math.max(0,.62*(1-Math.max(0,-c))).toFixed(3); });
 const o=Math.sin(k*Math.PI); F.ombre.style.opacity=(o*.85).toFixed(3); F.ombre.style.transform=`scaleX(${Math.cos(k*Math.PI).toFixed(3)})`; }
const maxV=()=>L_.double?(L_.pages.length)/2:L_.pages.length-1;
const vue2=v=>L_.double?[2*v-1,2*v]:[-1,v];
function etale(v){ L_.v=v; L_.F=null; const [g,d]=vue2(v); TB.replaceChildren(...(L_.double?[page_(g)]:[]),page_(d)); const [a,b]=L_.double?TB.children:[null,TB.children[0]]; if(a)a.style.left='0'; b.style.left=L_.double?L_.w+'px':'0'; b.style.right='auto'; decale(v); suivi(); }
function decale(v,sec=.7){ if(!L_.double)return; const x=v<=0?-L_.w/2:v>=maxV()?L_.w/2:0; TB.style.transition=`transform ${calm?0:sec}s cubic-bezier(.3,.7,.2,1)`; TB.style.transform=`translateX(${x}px)`; }
function suivi(){ const v=L_.v; $('precL').disabled=v<=0; $('suivL').disabled=v>=maxV(); const [g,d]=vue2(v),q=[g,d].map(n=>L_.pages[n]).find(x=>x&&x.cle); if(q)sac.pg[L_.k]=q.cle; else if(v<=0)delete sac.pg[L_.k]; garde(); $('ouL').textContent=q&&q.ch||NOML[L_.k]; }
function souleve(sens){ const v=L_.v,n=v+sens; if(n<0||n>maxV()||L_.F)return null; son('page'+(1+Math.random()*3|0),.8); const [g0,d0]=vue2(v),[g1,d1]=vue2(n); const F=sens>0?feuille(page_(d0),L_.double?page_(g1):envers()):feuille(page_(d1),L_.double?page_(g0):envers()); F.sens=sens; F.vers=n; const D=[]; // dessous
 if(L_.double){ const a=page_(sens>0?g0:g1),b=page_(sens>0?d1:d0); a.style.left='0'; b.style.left=L_.w+'px'; D.push(a,b); F.style.left=L_.w+'px'; } else { const b=page_(sens>0?d1:d0); b.style.left='0'; D.push(b); F.style.left='0'; }
 const o=el('div','ombreF'); o.style.left=L_.double?L_.w+'px':'0'; o.style.width=L_.w+'px'; F.ombre=o; TB.replaceChildren(...D,o,F); L_.F=F; decale(n,.9); courbe_(F,sens>0?0:1); return F; }
const envers=()=>el('div','page g-blanche gauche');
function finit(F,de,a,sec){ const t0=performance.now(); const j=L_; const vers=(F.sens>0?a===1:a===0)?F.vers:L_.v; if(vers===L_.v)decale(vers); return new Promise(ok=>{ const q=n=>{ if(L_!==j||L_.F!==F)return ok(); const k=Math.min(1,(n-t0)/(sec*1000)),e=1-(1-k)**3; courbe_(F,de+(a-de)*(sec>.5?k*k*(3-2*k):e)); k<1?requestAnimationFrame(q):(etale(vers),ok()); }; requestAnimationFrame(q); }); }
async function tourneP(sens){ if(!L_)return; if(calm){ const n=L_.v+sens; if(n>=0&&n<=maxV())etale(n); return; } const F=souleve(sens); if(F)await finit(F,sens>0?0:1,sens>0?1:0,.95); }
async function vaPage(p){ const v=L_.double?Math.floor((p+1)/2):p; if(v===L_.v)return; const s=Math.sign(v-L_.v); if(calm||Math.abs(v-L_.v)<1)return etale(v); const F=(()=>{ const a=L_.v; const f=souleve(s); if(!f)return null; return f; })(); if(!F)return; // une seule feuille tourne, le livre s'ouvre à la bonne page
 F.vers=v; const [g1,d1]=vue2(v); if(s>0){ const w=page_(d1); w.style.left=L_.double?L_.w+'px':'0'; TB.children[L_.double?1:0].replaceWith(w); if(L_.double)F.B.forEach((d,i)=>{const x=page_(g1);x.style.left=-(LAMES-1-i)*L_.w/LAMES+'px';d.children[1].firstChild.replaceWith(x);}); } else { if(L_.double){const w=page_(g1);w.style.left='0';TB.children[0].replaceWith(w);} F.B.forEach((d,i)=>{const x=page_(d1);x.style.left=-i*L_.w/LAMES+'px';d.children[0].firstChild.replaceWith(x);}); } decale(v,.9); await finit(F,s>0?0:1,s>0?1:0,1.05); }
function dimensions(k){ const W=innerWidth,H=innerHeight,double=W>=820&&W>H*1.05,ar=CARRE[k]?1:.72; if(double){ const h=Math.floor(Math.min(H-116,(W-120)/2/ar,900)); return {double,w:Math.floor(h*ar),h}; } const w=Math.min(W-28,560); return {double,w,h:Math.floor(Math.min(H-138,w*1.62))}; }
function monte(k,cle,v){ const d=dimensions(k); LI.style.setProperty('--w',d.w+'px'); LI.style.setProperty('--hp',d.h+'px'); LI.dataset.k=k; LI.classList.toggle('carre',!!CARRE[k]); LI.style.setProperty('--c',Math.max(15,Math.min(21,d.double?(CARRE[k]?d.w*.030:d.w*.034):d.w*.046)).toFixed(2)+'px'); TB.replaceChildren(); TB.style.width=d.w*(d.double?2:1)+'px'; TB.style.height=d.h+'px'; L_={k,...d,v:0,F:null}; L_.pages=compose(k,d.double,d.w,d.h); let n=0; if(cle!=null){ n=L_.pages.findIndex(p=>p.cle===cle); if(n<0){const s=String(cle).split('.')[0]; n=L_.pages.findIndex(p=>p.cle&&p.cle.split('.')[0]===s);} } const V=v??(n>0?(d.double?Math.floor((n+1)/2):n):0); etale(Math.min(V,maxV())); TB.style.transition='none'; return V; }
async function livre(k,apres){ son('ouvre'); prepare(['page1','page2','page3','repose']); coupe(); BI.hidden=true; avantLivre=apres; voile(true); LI.hidden=false; LI.classList.remove('pret'); await Promise.all(['400 20px "Libre Caslon Text"','italic 400 20px "Libre Caslon Text"','400 30px "Libre Caslon Display"'].map(f=>document.fonts.load(f).catch(()=>{}))); await new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=couvDe(k);}); const cle=sac.pg[k]; monte(k,null,0); LI.classList.add('pret'); $('suivL').focus({preventScroll:true}); const j=L_; if(cle){ await sleep(calm?.1:.75); if(L_===j)await vaPage(Math.max(1,j.pages.findIndex(p=>p.cle===cle||p.cle?.split('.')[0]===cle.split('.')[0]))); } }
function fermeLivre(){ son('repose'); LI.hidden=true; $('indexL').hidden=true; L_=null; TB.replaceChildren(); const f=avantLivre; avantLivre=null; if(!f||!String(f).includes('bibliotheque'))voile(false); f&&f(); }
$('fermeL').onclick=fermeLivre; $('precL').onclick=()=>tourneP(-1); $('suivL').onclick=()=>tourneP(1);
function index(){ const D=$('indexL'),B=D.querySelector('div'); const s=L_.pages.find(p=>p.t==='som'); B.replaceChildren(...s.C.flatMap(c=>[...(c.ch?[el('h3','',c.ch)]:[]),...c.L.map(([t,p,sans])=>{ const b=el('button',sans?'sans':'',t); b.onclick=()=>{D.hidden=true;$('suivL').focus({preventScroll:true});vaPage(p);}; return b; })])); D.scrollTop=0; D.hidden=false; D.querySelector('button').focus({preventScroll:true}); }
$('somL').onclick=index; $('fermeI').onclick=()=>{$('indexL').hidden=true;};
// le doigt tient la feuille
{ let p=null; TB.addEventListener('pointerdown',e=>{ if(!L_||L_.F||e.button)return; p={id:e.pointerId,x:e.clientX,y:e.clientY,b:e.target.closest('button'),t:performance.now()}; });
 addEventListener('pointermove',e=>{ if(!p||e.pointerId!==p.id||!L_)return; const dx=e.clientX-p.x; if(!p.F){ if(Math.abs(dx)<8||Math.abs(e.clientY-p.y)>Math.abs(dx)*1.6)return; if(calm){p.saute=dx<0?1:-1;return;} p.F=souleve(dx<0?1:-1); if(!p.F){p=null;return;} p.port=L_.w*(L_.double?1.7:1.05); } const k=Math.min(.98,Math.abs(dx)/p.port)*((dx<0)===(p.F.sens>0)?1:0); p.k=p.F.sens>0?k:1-k; p.v=(e.clientX-(p.lx??e.clientX))*.4+(p.v||0)*.6; p.lx=e.clientX; courbe_(p.F,p.k); });
 const fin=e=>{ if(!p||e.pointerId!==p.id)return; const q=p; p=null; if(!L_)return; if(q.saute)return tourneP(q.saute); if(q.F){ const av=q.F.sens>0?q.k:1-q.k,ok=av>.32||(Math.abs(q.v||0)>5&&(q.v<0)===(q.F.sens>0)); const a=ok===(q.F.sens>0)?1:0; finit(q.F,q.k,a,.45); return; } if(e.type==='pointercancel'||Math.hypot(e.clientX-q.x,e.clientY-q.y)>9)return; if(q.b){ q.b.dataset.tous?index():vaPage(+q.b.dataset.p); return; } const r=TB.getBoundingClientRect(),m=(e.clientX-r.left)/r.width; const v=L_.v; tourneP(L_.double?(v<=0?1:v>=maxV()?-1:m<.5?-1:1):m<.30?-1:1); };
 addEventListener('pointerup',fin); addEventListener('pointercancel',fin); TB.addEventListener('click',e=>{const b=e.target.closest('button'); if(b&&e.detail===0){b.dataset.tous?index():vaPage(+b.dataset.p);}}); }
addEventListener('keydown',e=>{ if(BI.hidden&&LI.hidden)return; const k=e.key; if(k==='Escape'){ if(!$('indexL').hidden)$('indexL').hidden=true; else if(!LI.hidden)fermeLivre(); else fermeBiblio(); } else if(!LI.hidden&&$('indexL').hidden&&(k==='ArrowRight'||k==='PageDown'))tourneP(1); else if(!LI.hidden&&$('indexL').hidden&&(k==='ArrowLeft'||k==='PageUp'))tourneP(-1); else if(k==='Tab'){ const Z=!$('indexL').hidden?$('indexL'):!LI.hidden?LI:BI,B=[...Z.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent); const i=B.indexOf(document.activeElement); e.preventDefault(); B[(i+(e.shiftKey?-1:1)+B.length)%B.length]?.focus(); } else return e.stopImmediatePropagation(); e.stopImmediatePropagation(); if(k.startsWith('Arrow')||k==='Escape')e.preventDefault(); },true);
let rz=0; addEventListener('resize',()=>{ if(!L_)return; clearTimeout(rz); rz=setTimeout(()=>{ if(!L_)return; const [g,d]=vue2(L_.v),q=[g,d].map(n=>L_.pages[n]).find(x=>x&&x.cle); monte(L_.k,q?.cle,q?undefined:L_.v>0?1:0); },160); });

// ================= LES BRUITS : un pour chaque objet =================
const AC={c:null,m:null,b:new Map(),on:sac.son!==false,amb:null};
function ouie(){ if(!AC.on)return null; if(!AC.c){ const K=self.AudioContext||self.webkitAudioContext; if(!K)return null; AC.c=new K(); AC.m=AC.c.createGain(); AC.m.gain.value=.85; AC.m.connect(AC.c.destination); } if(AC.c.state!=='running')AC.c.resume().catch(()=>{}); return AC.c; }
for(const t of ['pointerup','keydown'])addEventListener(t,()=>{if(AC.c&&AC.c.state!=='running')ouie();},{passive:true});
document.addEventListener('visibilitychange',()=>{ if(AC.c)document.hidden?AC.c.suspend():AC.on&&AC.c.resume(); });
function tampon(n){ if(!AC.b.has(n))AC.b.set(n,fetch(`son/${n}.mp3`).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer();}).then(a=>AC.c?new Promise((o,x)=>AC.c.decodeAudioData(a,o,x)):Promise.reject(Error('muet'))).catch(e=>{AC.b.delete(n);return null;})); return AC.b.get(n); }
async function son(n,v=1,r=1){ if(!n||!ouie())return; const t=AC.c.currentTime,b=await tampon(n); if(!b||!AC.on||AC.c.currentTime-t>1.2)return; const s=AC.c.createBufferSource(),g=AC.c.createGain(); s.buffer=b; s.playbackRate.value=r*(.985+Math.random()*.03); g.gain.value=v; s.connect(g).connect(AC.m); s.start(); return {s,g}; }
const prepare=L=>{ if(AC.c&&AC.on)for(const n of L)n&&tampon(n); };
// les lieux qui bougent ont un fond : la mer respire
const FONDS={S_M1:['station',.5],S_M2:['station',.5],S_M3:['station',.5],metro:['station',.4],S_rio:['vagues',.55],S_mer:['vagues',.34],S_cave:['cave',.55],S_herbe:['prairie',.50],S_lac:['lac',.55],plag:['vagues',.30],sea:['vagues',.30],deau:['vagues',.26]};
function ambiance(n,v){ if(AC.amb&&AC.amb.n===n){ if(AC.amb.g)AC.amb.g.gain.setTargetAtTime(v,AC.c.currentTime,.6); return; } const x=AC.amb; AC.amb=null; if(x&&x.g){ x.g.gain.setTargetAtTime(0,AC.c.currentTime,.5); setTimeout(()=>{try{x.s.stop()}catch{}},3000); } if(!n||!ouie())return; const a=AC.amb={n}; tampon(n).then(b=>{ if(!b||AC.amb!==a)return; const s=AC.c.createBufferSource(),g=AC.c.createGain(); s.buffer=b; s.loop=true; g.gain.value=0; s.connect(g).connect(AC.m); s.start(0,Math.random()*b.duration*.8); g.gain.setTargetAtTime(v,AC.c.currentTime,1.2); a.s=s;a.g=g; }); }
let fondDe=''; E.hooks.push(()=>{ if(!AC.c||!AC.on)return; const n=E.B?fondDe:E.name||''; if(n===fondDe)return; fondDe=n; const f=FONDS[n]; ambiance(f?f[0]:null,f?f[1]:0); });
const BRUIT={livres:'visite',guitare:'guitare',cartes:'cartes',radio:'radio',reveil:'reveil',pochettes:'pochettes',valise:'valise',miroir:'miroir',k_cafe:'cafe',k_croissants:'croissants',k_tulipes:'tulipes',k_telephone:'telephone',k_gamelle:'gamelle',w_planche:'surf',w_miroir:'goutte',w_peigne:'peigne',w_lunettes:'lunettes',w_pharmacie:'pharmacie',s_tele:'tele',s_neige:'neige',s_bateau:'bateau',s_papillon:'papillon',s_pont:'jardins',s_echecs:'echecs',s_boussole:'boussole',s_canape:'canape',s_fenetre:'vent',f_cle:'cle',f_parapluie:'parapluie',f_cadre:'cadre',f_bottes:'bottes',t_livres:'pile',t_cerveau:'cerveau',t_pizza:'pizza',t_panettone:'panettone',t_telegramme:'telegramme',t_toque:'toque',t_theiere:'theiere',
 r_caipi:'glacons',r_canga:'serviette',r_planche:'surf',r_soleil:'houle',r_vautour:'ailes',r_masque:'masque',r_chaises:'chaise',r_drapeau:'drapeau',r_bouteille:'bouteille',v_fenetre:'vent',m_portique:'portique',m_ticket:'page3',m_navigo:'navigo',m_siege:'siege',m_ecouteurs:'ecouteurs',m_etui:'pieces',m_ecran:'annonce',m_eiffel:'pochettes',m_plan:'cartes',m_rame:'portes',chemise:'toque',k_caipi:'glacons',w_baleine:'baleine',w_bain:'bain',s_cage:'cage',r_coco:'coco',m_photo:'photo',h_fenetre:'vent',h_creux:'froisse',h_aigrette:'souffle',h_oreiller:'lit',h_chemise:'toque',h_lettre:'page3',h_bijoux:'bijoux',h_verre:'verre',h_miroir:'miroir',h_roses:'tulipes',h_potions:'fioles',h_cendrier:'allumette'};
const BSOUV={sablier:'sable',plume:'page2',lune:'verre',coquillage:'houle',caipi:'glacons',cesar:'cadre',goutte:'goutte',lunettes:'lunettes',touche:'lunettes',stabilo:'bois',disquette:'boussole',sonnette:'sonnette',citron:'bois',mouchoir:'toque',chemise:'toque',pizza:'pizza',reveil:'reveil',croissant:'croissants',eclat:'verre',voiture:'bois',montre:'tictac',valise:'valise',vinyle:'pochettes',ticket:'page3',carte:'cartes',champignon:'tulipes',gobelet:'bois',bracelet:'masque'};
const BCHAP={adt:['pochettes','vent','cartes','tulipes'],conf:['verre','miroir','cadre','tictac','vent'],rec:['tictac','page2','miroir','verre','glacons','cadre']};
{ const b=$('son'); const maj=()=>{ b.setAttribute('aria-pressed',AC.on); b.setAttribute('aria-label',AC.on?'Couper le son':'Remettre le son'); b.classList.toggle('muet',!AC.on); }; maj(); b.onclick=()=>{ AC.on=!AC.on; sac.son=AC.on; garde(); maj(); if(AC.on){ ouie(); fondDe=''; son('bois'); } else { ambiance(null); fondDe=''; AC.c&&AC.c.suspend(); } }; }

// ================= LA PLAGE : les vautours qui tournent =================
const URUBU=[]; { const c=document.createElement('canvas'); c.width=256; c.height=128; const x=c.getContext('2d'),t=new THREE.CanvasTexture(c); t.colorSpace=THREE.NoColorSpace;
 const aile=b=>{ const s=58; x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,256,128); x.translate(128,70); x.fillStyle='#1a1512'; x.beginPath(); x.moveTo(-s*1.9,-s*(.34+b)); x.quadraticCurveTo(-s,-s*(.42+b),-s*.25,-s*.05); x.quadraticCurveTo(0,-s*.16,s*.25,-s*.05); x.quadraticCurveTo(s,-s*(.42+b),s*1.9,-s*(.34+b)); for(let k=0;k<4;k++){x.lineTo(s*(1.78-.13*k),-s*(.10+b*.8)+s*.03*k);x.lineTo(s*(1.68-.13*k),-s*(.24+b*.8)+s*.03*k);} x.quadraticCurveTo(s*.6,s*.12,s*.2,s*.20); x.lineTo(s*.16,s*.46); x.lineTo(-s*.16,s*.46); x.lineTo(-s*.2,s*.20); x.quadraticCurveTo(-s*.6,s*.12,-s*1.2,-s*(.10+b*.6)); for(let k=3;k>=0;k--){x.lineTo(-s*(1.68-.13*k),-s*(.24+b*.8)+s*.03*k);x.lineTo(-s*(1.78-.13*k),-s*(.10+b*.8)+s*.03*k);} x.closePath(); x.fill(); t.needsUpdate=true; };
 for(let i=0;i<3;i++){ const m=feuilleMesh(t); m.visible=false; m.i=i; E.fx.add(m); URUBU.push(m); }
 E.hooks.push((dt,T)=>{ const v=E.B?E.B.u.show.value:1,ok=E.name==='S_rio'&&v>.6; if(ok)aile(Math.sin(T*1.1)*.10+.04); for(const m of URUBU){ m.visible=ok; if(!ok)continue; const a=T*(.20+.03*m.i)+m.i*2.2,R=1.7+m.i*.8; m.position.set(3.2+Math.cos(a)*R,7.4+m.i*.55+Math.sin(a*2)*.18,-(12.8+Math.sin(a)*R)); m.lookAt(E.cam.position); m.rotateZ(Math.cos(a)*.35); const s=.95-.14*m.i; m.scale.set(s*(.72+.28*Math.abs(Math.sin(a))),s*.5,1); m.material.opacity=Math.min(1,(v-.6)*4)*.92*(1-E.par.lid); m.material.color.setScalar(E.par.expo); } }); }

// ================= LE MÉTRO : une rame passe de temps en temps =================
const PTRAME=[2.72,0,1.25],RA={G:null,etat:'loin',t:0,voie:1,y:-80,attente:7}; const rameLa=()=>RA.etat==='quai'&&RA.voie===1;
// le nez du quai cache le bas de la motrice
const QUAI=[2.80,-.01],PQ=[new THREE.Plane(new THREE.Vector3(0,1,0),0)];
const CAIS=14.4,NCA=3,BAS=-1.0,HAUTR=2.56;
async function creeRame(){ if(RA.G)return; RA.G=[]; const [f,a,d]=await Promise.all(['t_flanc','t_face','t_dos'].map(async n=>{const t=await new THREE.TextureLoader().loadAsync(`img/${n}.webp`);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;return t;})); const M=t=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}); const G=[]; for(let i=0;i<NCA;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(CAIS,HAUTR-BAS),M(f)); m.rotation.y=Math.PI/2; m.i=i; G.push(m); } for(const [t,q] of [[a,1],[d,-1]]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(3.56,3.56),M(t)); m.bout=q; G.push(m); } for(const m of G){m.visible=false;m.renderOrder=-20;E.fx.add(m);} RA.G=G; }
// le flanc est coupé au ras du quai quand la rame est sur notre voie
function coupeBas(m,z){ const g=m.geometry; if(m.z0===z)return; m.z0=z; const h=HAUTR-z,k=(z-BAS)/(HAUTR-BAS); const p=g.attributes.position,u=g.attributes.uv; for(let i=0;i<4;i++){ const haut=i<2; p.setY(i,haut?h/2:-h/2); u.setY(i,haut?1:k); } p.needsUpdate=u.needsUpdate=true; m.hz=z+h/2; }
E.hooks.push((dt,T)=>{ const la=/^S_M\d/.test(E.name||'')&&!enJeudi,v=E.B?E.B.u.show.value:1; if(la&&!RA.G)creeRame().catch(()=>{}); if(!RA.G||!RA.G.length)return; if(!la){ if(RA.etat!=='loin'){RA.etat='loin';RA.t=0;RA.attente=6;} for(const m of RA.G)m.visible=false; return; }
 RA.t+=dt; const L=CAIS*NCA,s=RA.voie===1?1:-1,yc=9,loin=66;
 if(RA.etat==='loin'){ if(RA.t>RA.attente&&!lect){ RA.etat='arrive'; RA.t=0; son('arrive',RA.voie===1?.9:.6); } for(const m of RA.G)m.visible=false; if(RA.etat==='loin')return; }
 let y; if(RA.etat==='arrive'){ const k=Math.min(1,RA.t/7.5); y=yc-s*loin*(1-k)**2.1; E.shake=Math.max(E.shake,calm?0:.05*k*(1-k)*4*(RA.voie===1?1:.5)); if(k>=1){RA.etat='quai';RA.t=0;son('portes',RA.voie===1?.7:.35);} } else if(RA.etat==='quai'){ y=yc; if(RA.t>9&&!lect){RA.etat='part';RA.t=0;son('depart',RA.voie===1?.8:.5);} } else { const k=Math.min(1,RA.t/7); y=yc+s*loin*k**2.2; if(k>=1){RA.etat='loin';RA.t=0;RA.attente=16+Math.random()*18;RA.voie=RA.voie===1?2:1;} }
 { const h=E.cam.position.y-QUAI[1],dx=E.cam.position.x-QUAI[0],n=PQ[0].normal.set(-h,dx,0).normalize(); PQ[0].constant=-(n.x*E.cam.position.x+n.y*E.cam.position.y); E.r.localClippingEnabled=true; }
 const x=RA.voie===1?2.72:-.12,cx=E.cam.position.x,cz=E.cam.position.z,lu=E.par.expo*.98,op=Math.min(1,(v-.6)*4)*(1-E.par.lid),z0=RA.voie===1?-.13:BAS; PTRAME[1]=Math.max(y-L/2+3,Math.min(y+L/2-3,-cz+.6));
 for(const m of RA.G){ let yy; if(m.bout){ yy=y+s*m.bout*L/2; m.position.set(x-1.2,.78,-yy); m.rotation.y=s*m.bout>0?Math.PI:0; const face=s*m.bout>0?-cz>yy:-cz<yy; m.visible=v>.6&&face; m.material.clippingPlanes=RA.voie===1?PQ:null; } else { yy=y+(m.i-(NCA-1)/2)*CAIS; coupeBas(m,z0); m.position.set(x,m.hz,-yy); m.visible=v>.6; } const tun=Math.max(0,yy-(m.bout?0:CAIS/2)-35,-17-yy-(m.bout?0:CAIS/2)); const o=Math.max(0,1-tun/7); if(o<=0)m.visible=false; m.material.color.setRGB(lu*o,lu*.985*o,lu*.95*o); m.material.opacity=op; } });
function panne(e){ console.error(e); signe('Une peinture n’a pas pu se charger. Toucher pour réessayer.'); const f=()=>{taps=taps.filter(x=>x!==f);chambre()}; taps.push(f); }

// ================= ENTRÉE =================
let prev=performance.now(); function boucle(n){ const dt=Math.min(.05*VT,(n-prev)/1000*VT); prev=n; E.frame(dt); requestAnimationFrame(boucle); } requestAnimationFrame(boucle);
(async()=>{ const b=$('entrer'); let o=0; try{ await Promise.all([E.load('C1_night',n=>{o+=n;b.textContent=`La peinture sèche… ${(o/1048576).toFixed(1)} Mo`;}),vivants()]); await E.go('C1_night',{pos:N.C1.p,yaw:0,pitch:.02,instant:true}); poussiere.want=.8; b.disabled=false; b.textContent='Entrer'; E.load('B1_night').catch(()=>{});
 b.onclick=async()=>{ ouie(); prepare(['pas','porte','bois']); b.disabled=true; $('titre').className='out'; setTimeout(()=>$('titre').hidden=true,1700); await sleep(.4); await E.lookAt(Math.PI,-.05,calm?.3:2.6); await marche('B1'); const j=jeton; signe(matchMedia('(pointer:coarse)').matches?'Glissez pour regarder. Touchez les lueurs.':'Faites glisser pour regarder. Cliquez sur les lueurs.'); setTimeout(()=>{ if(j!==jeton||!St.textContent.includes('lueurs'))return; signe(null); if(sac.lu.includes('sugg')||faitCol('mtl'))return; sac.lu.push('sugg'); garde(); setTimeout(()=>j===jeton&&!lect&&annonce('Allez où vous voulez. La lueur la plus vive suggère un chemin.'),900); },7000); };
 }catch(e){ console.error(e); b.textContent='Le chargement a échoué. Réessayer'; b.disabled=false; b.onclick=()=>location.reload(); } })();
self.__E=E; self.__jeudi=jeudi; self.__seuil=seuil; self.__joue=joue; self.__salle=salle; self.__R=R; self.__P=P; self.__CAVE=CAVE; self.__prendre=prendre; self.__VID=VIDEES; self.__lac={get F(){return FLOTTE},ouvre,ecrire,lance}; self.__grenier=grenier; self.__livre=livre; self.__biblio=bibliotheque; self.__suggere=suggere; self.__RA=RA; Object.defineProperty(self,'__L',{get:()=>L_});
