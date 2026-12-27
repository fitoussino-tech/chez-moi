// Les recueils. Chaque poème est lu en entier, dans l'ordre : q.n(3) = trois vers de plus, q.st() = la strophe suivante, q.r() = tout le reste.
export function recits(A){
const {E,THREE,suite:s,tenir,glisser,touche,tel,toucheTel,heure,lieu,at,attends,signe,crochet,toile,mots,second,melange,regarde,tourne,tapote,vivant,down,P,part,calm,lueur,efface,tac}=A;
const W=()=>innerWidth,H=()=>innerHeight, secoue=k=>{E.shake=calm?0:k}, set=(o,v)=>E.set(o,v);
const coeur=(amp=.14,bpm=62)=>{let f=0;return crochet(dt=>{f+=dt*bpm/60;const b=f%1;E.par.expo=E.to.expo*(1-amp*(Math.exp(-((b-.08)**2)*260)+.7*Math.exp(-((b-.32)**2)*260)));});};
const roule=(k=1)=>calm?()=>{}:crochet((dt,t)=>{E.roll=Math.sin(t*1.3)*.012*k;E.bob=Math.sin(t*9)*.004*k;});
const pas=(k=1.4)=>({retour:.2,prog:(v,h)=>{E.dolly=v*k;if(h&&!calm)E.bob=Math.abs(Math.sin(E.t*4))*.022;}});
const yeux=async(l,sec=3)=>{await tenir(l,sec,{bloque:true,prog:k=>{E.par.lid=E.to.lid=k*1.05}});};
const ouvre=(v=2)=>set({lid:0},v);
// --- dessins posés sur la peinture
const fissures=(n=5,coul='#0a0c10')=>{ let k=0,vise=.2; const R=[]; const r=Math.random; for(let i=0;i<n;i++){ const o=[r()*.6+.2,r()*.5+.15]; for(let j=0;j<6;j++){ let a=j/6*6.28+r(),x=o[0],y=o[1],p=[[x,y]]; for(let q=0;q<16;q++){a+=(r()-.5)*.9; x+=Math.cos(a)*.035; y+=Math.sin(a)*.045; p.push([x,y]);} R.push({p,d:i/n}); } }
  const st=toile((x,w,h,t,dt)=>{ k+=(vise-k)*(1-Math.exp(-dt*1.2)); x.clearRect(0,0,w,h); x.lineCap='round'; for(const c of R){ const m=Math.max(0,(k-c.d*.75)/.25); if(m<=0)continue; const N=Math.min(c.p.length-1,m*c.p.length); for(const [lw,col,dx] of [[3.2,coul,0],[1,'#ffffff55',1.6]]){ x.strokeStyle=col; x.beginPath(); x.moveTo(c.p[0][0]*w+dx,c.p[0][1]*h+dx); for(let i=1;i<=N;i++)x.lineTo(c.p[i][0]*w+dx,c.p[i][1]*h+dx); x.lineWidth=lw; x.stroke(); } } }); return {va:v=>vise=v,fin:st}; };
const flammes=()=>{ const F=Array.from({length:90},()=>({x:Math.random(),l:Math.random(),s:.4+Math.random()})); let a=0; return toile((x,w,h,t,dt)=>{ a=Math.min(1,a+dt*.4); x.clearRect(0,0,w,h); x.globalCompositeOperation='lighter'; for(const f of F){ f.l+=dt*(.35+f.s*.4); if(f.l>1){f.l=0;f.x=Math.random();} const e=Math.sin(f.l*Math.PI)*a,X=(f.x+Math.sin(t*2+f.s*20)*.012)*w,Y=h*(1.06-f.l*.62*f.s),r=h*.13*f.s*(1-f.l*.55); const g=x.createRadialGradient(X,Y,0,X,Y,r); g.addColorStop(0,`rgba(255,190,80,${.34*e})`); g.addColorStop(.4,`rgba(255,90,15,${.24*e})`); g.addColorStop(1,'rgba(190,20,0,0)'); x.fillStyle=g; x.beginPath(); x.ellipse(X,Y,r*.62,r*1.5,0,0,7); x.fill(); } }); };
const etoiles=(n=120)=>{ const F=Array.from({length:n},()=>[Math.random(),Math.random(),Math.random(),Math.random()]); let a=0; return toile((x,w,h,t,dt)=>{ a=Math.min(1,a+dt*.5); x.clearRect(0,0,w,h); for(const f of F){ const X=((f[0]+t*.006*(f[2]-.5))%1+1)%1*w,Y=((f[1]-t*.004*f[3])%1+1)%1*h*.8,r=(1+f[2]*2.6)*(0.7+.3*Math.sin(t*2+f[3]*30)); x.globalAlpha=a*(.3+.7*Math.sin(t*(1+f[3])+f[2]*9)**2); x.fillStyle='#fff6dc'; x.beginPath(); for(let i=0;i<8;i++){const q=i%2?r*.35:r*1.7,g=i*Math.PI/4;x.lineTo(X+Math.cos(g)*q,Y+Math.sin(g)*q);} x.fill(); } x.globalAlpha=1; }); };
const pixels=()=>{ const C=['#ffb04a','#9fd0ff','#f4f0e2','#6fe08a','#ff6a3a'],F=Array.from({length:260},()=>({x:.5+(Math.random()-.5)*.6,y:.42+Math.random()*.2,c:C[Math.random()*5|0],s:2+Math.random()*5,v:.03+Math.random()*.1,a:Math.random()*6.3,d:Math.random()*3})); let T0=0; return toile((x,w,h,t,dt)=>{ T0+=dt; x.clearRect(0,0,w,h); for(const f of F){ const l=T0-f.d; if(l<0)continue; const Y=(f.y-l*f.v)*h,X=(f.x+Math.sin(l*1.4+f.a)*.03*l*.5)*w; if(Y<-20)continue; x.globalAlpha=Math.min(1,l*2)*.95; x.fillStyle=f.c; x.save(); x.translate(X,Y); x.rotate(f.a+l); x.fillRect(-f.s,-f.s,f.s*2,f.s*2); x.restore(); } x.globalAlpha=1; }); };
const courbe=()=>{ const Y=[.32]; let c=0,chute=false; const st=toile((x,w,h,t,dt)=>{ c+=dt; while(c>.03){c-=.03; const l=Y[Y.length-1]; Y.push(Math.min(1.1,l+(Math.random()-.5)*.018+(chute?.007+Math.random()*.012:0))); if(Y.length>240)Y.shift();} x.clearRect(0,0,w,h); x.lineWidth=3; x.strokeStyle=chute?'#ff5a3c':'#ffcf8a'; x.shadowBlur=18; x.shadowColor=x.strokeStyle; x.beginPath(); Y.forEach((v,i)=>x.lineTo(w*(i/240),h*v)); x.stroke(); x.shadowBlur=0; }); return {tombe:()=>chute=true,fin:st}; };
const petales=()=>{ const F=Array.from({length:120},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6]); return toile((x,w,h,t)=>{ x.clearRect(0,0,w,h); for(const f of F){ const Y=((f[1]+t*(.03+f[2]*.05))%1.1-.05)*h,X=((f[0]+Math.sin(t*.6+f[3])*.05+t*.01)%1+1)%1*w; x.save(); x.translate(X,Y); x.rotate(t*.8+f[3]); x.scale(1,.55+.4*Math.sin(t*1.6+f[3])); x.fillStyle=f[2]>.5?'#f7c9d6':'#fbe3e6'; x.beginPath(); x.ellipse(0,0,4+f[2]*6,3+f[2]*3,0,0,7); x.fill(); x.restore(); } }); };
const cligne=async()=>{ set({lid:.95},12); await attends(.16); set({lid:0},12); await attends(.12); };

// =================================== MONTRÉAL
const MTL=[
['15h','S_avion',async q=>{ await q.r(); await s(); }],
['En voyage','S_avion',async q=>{ await q.st(); await touche([[-1.0,0,1.22],'Le hublot']); await lieu('ciel'); await q.st(); await s(); await q.r(); await s(); }],
['J’ai croisé ton nom','B1_morning',async q=>{ part.poussiere.want=.8; await q.n(4); await s('Le relire'); await q.n(1); await q.n(8); await touche([[.45,-3.75,.72],'La chemise']); await q.r(); await s(); }],
['La tumeur d’amour','mtl',async q=>{ part.neige.want=1; set({sat:.55},.6); await q.r({pas:1.2}); await s(); }],
['Montreal','mtl',async q=>{ part.neige.want=.5; await A.frotte('Frotter pour enlever le givre'); await q.n(2); await s(); await q.n(2); part.neige.want=1; await tenir('Traverser la tempête',5,pas()); await q.r(); await s(); }],
['La tempête','V_neige',async q=>{ part.neige.want=1; const f=roule(1.4); await tenir('Tenir le volant',7,{retour:.15,prog:(k,h)=>{E.par.blur=h?.6:0; E.yaw+=h?0:Math.sin(E.t*2.3)*.0025;}}); await q.n(12); f(); E.roll=E.bob=0; part.neige.want=0; await lieu('hote'); await q.n(4); const c=coeur(.13,84); set({warm:.5},.8); await q.n(4); await s(); c(); set({warm:0},3); await q.n(4,{pas:.45}); for(let i=0;i<3;i++){secoue(1.6);await attends(.35);} await s('S’en aller'); await lieu('V_neige'); part.neige.want=1; roule(1); await q.r(); await s(); }],
['21h','bar',async q=>{ await heure('21h'); await touche([[-.16,.42,1.06],'Ton aperol']); await q.r(); await tenir('Le boire quand même',4,{prog:k=>{E.to.warm=k*.5;E.to.drunk=k*.6}}); }],
['Merci','pont',async q=>{ part.neige.want=.8; set({sat:.7}); await tenir('Tendre la main',4,{prog:k=>{E.to.warm=k;E.to.sat=.7+k*.4;E.to.expo=1+k*.2}}); await q.n(5); await s('Lâcher'); set({warm:0,sat:.6,expo:.8},1.2); part.neige.want=1; await q.r({pas:.8}); await s(); }],
['Miroir et désaccord','neig',async q=>{ part.neige.want=1; await q.n(2); await second('feu'); await q.r(); await glisser('Glisser pour regarder dans tes lunettes',Math.min(1200,W()*1.5),k=>{melange(k);part.neige.want=1-k;E.to.warm=k*.5}); await s(); }],
['Saturation','mtl',async q=>{ part.neige.want=1; set({blur:1.2}); await q.n(8); await q.r(); await glisser('Laisser partir les mots',Math.min(900,W()*1.1),k=>{ mots((w,i)=>{const v=Math.max(0,Math.min(1,k*1.6-((i*37)%60)/100));w.style.opacity=1-v;w.style.filter=`blur(${v*7}px)`;}); E.to.blur=1.2+k*1.6; }); }],
['Late night talk','hote',async q=>{ await q.n(3); await s(); await q.n(2,{pas:1}); await s(); await q.r({pas:1.1}); set({expo:.6},.5); await s(); }],
['Aftermath','hote',async q=>{ set({expo:.75}); await q.n(4); await s('Se taire'); await q.n(4); await lieu('pont'); part.neige.want=.7; await q.r(); set({warm:.4}); await tenir('Marcher',5,pas()); }],
['Morning','matin',async q=>{ part.neige.want=.35; await q.r(); await touche([[.20,.35,.75],'Un petit bracelet']); }]
];

// =================================== TALES OF UNIDAYS
const ITA=[
['Septembre','como',async q=>{ part.poussiere.want=1; E.par.lid=E.to.lid=1; await tenir('Se réveiller',3,{prog:k=>{E.par.lid=E.to.lid=1-k}}); await q.r(); await s(); }],
['Martesana','terj',async q=>{ part.vapeur.u.org.value.set(.18,.80,-.66); part.vapeur.want=1; await q.st(); await s(); await touche([[-.08,.36,.80],'Le café']); await q.st(); await s(); await q.r(); await s(); }],
['Mercredi je suis allé à Rome','S_tou_jour',async q=>{ await touche([[-1.2,-2.4,1.1],'Tout plaquer']); await q.st(); await lieu('gare'); await q.n(1); await s('Sauter dans le train'); await lieu('colo'); await q.n(3); await s(); await lieu('alle'); await q.n(2); await lieu('veni'); await q.n(2); await s(); await lieu('borg'); part.poussiere.want=1; await q.st(); await lieu('ange'); await q.r(); await regarde(null,38,'Lever les yeux'); await s(); }],
['Gênes par hasard','S_tou_jour',async q=>{ await q.n(4); await lieu('gare'); await q.n(2); await s('Monter'); await lieu('ita'); await q.n(4); await lieu('egli'); await s('Ressortir'); await lieu('ruen'); await q.n(4); await s(); await q.r(); await tenir('Marcher encore',4,pas()); }],
['Bologne','gare',async q=>{ set({warm:.3}); const f=roule(1.6); set({lid:.35},.6); await q.st(); f(); E.roll=E.bob=0; ouvre(); await lieu('bolo'); set({warm:.75,expo:1.12,drunk:.5}); await q.st(); await s(); await q.r(); await tenir('Attendre que vendredi passe',5,{prog:k=>{E.par.expo=E.to.expo=1.12-k*.5}}); }],
['Brera','ruen',async q=>{ await tenir('Traverser Brera',5,pas(1.6)); await q.r(); set({drunk:.7}); await regarde(null,30,'Chercher de l’air'); }],
['Organization Theory','amph',async q=>{ await q.st(); set({lid:.8,blur:2},.5); await s('Garder les yeux ouverts'); set({lid:.05,blur:0},8); await q.st(); set({lid:.55,blur:1.4},.4); await q.r(); await tenir('Garder les yeux ouverts',4,{retour:1.2,prog:k=>{E.par.lid=E.to.lid=.75*(1-k)}}); }],
['Commotion cérébrale','hopi',async q=>{ set({drunk:1.4,blur:1.4}); const c=calm?()=>{}:crochet((dt,t)=>{E.roll=Math.sin(t*.7)*.05}); await q.n(5); await s(); await q.n(4); await s(); c(); E.roll=0; await lieu('ruen'); set({drunk:.9,blur:.8}); await q.st(); await s(); set({warm:.3}); await q.n(4); await s(); await lieu('B1_dark',{yaw:92}); set({drunk:0,blur:0,sat:.3}); await q.r({pas:1}); await s(); }],
['Au revoir milan','pist',async q=>{ await touche([[-.10,1.10,1.13],'Une pistache']); tac(); await q.n(2); await s(); await q.n(3); await s(); await q.n(5); await regarde(-24,-2,'Regarder Milan, au loin'); set({sat:.55},.4); await q.r({pas:1}); await tenir('Partir',4,{prog:k=>{E.to.expo=1-k*.7}}); }]
];
const PIE=[
['The Girl from the Umbrella City','omb',async q=>{ part.pluie.want=.8;part.pluie.speed=1; await q.n(5); await s('Rester encore un peu'); await q.n(4); set({sat:.4},.4); await q.r(); await s(); }],
['Télégramme urgent','B1_dark',async q=>{ secoue(1.2); const c=coeur(.3,110); for(let i=0;i<9;i++){ await q.n(1,{garder:i>0&&i!==5,pas:.05}); secoue(.5); await attends(.95);} await s(); c(); }],
['Dispute','ruen',async q=>{ await q.n(8); await s(); await q.n(8); await s(); await q.n(4); await q.n(4); A.mouchoir(true); await glisser('Tendre le mouchoir',700,k=>A.mouchoir(1-k)); A.mouchoir(false); await q.n(8); set({warm:.6},.8); await q.r(); set({warm:.8,expo:1.1},.8); await s(); }],
['Americano','amer',async q=>{ part.vapeur.u.org.value.set(-.15,.80,-.40); part.vapeur.want=1; await touche([[-.15,.40,.80],'Mon americano']); await q.n(5); await lieu('cour'); part.neige.want=.3; await q.r(); await tenir('Se balader',5,pas()); }],
['Nuit à deux','B2_night',async q=>{ await q.n(4); await s(); const f=calm?()=>{}:crochet((dt,t)=>{E.bob=Math.sin(t*1.7)*.012}); await q.r({pas:1.2}); await s(); f(); E.bob=0; }],
['Missionnaire','B1_night',async q=>{ await q.n(5,{pas:.9}); await s(); await q.n(4,{pas:.9}); await s(); set({warm:.4}); await q.r({pas:1.1}); set({warm:0,sat:.6},.4); await s(); }]
];
const MUE=[
['Défendu','rose',async q=>{ await q.n(3); await s(); await q.r(); await s(); }],
['Le Dôme','dome',async q=>{ await regarde(null,42,'Regarder le ciel'); await q.r({pas:.8}); await tourne(340,'Faire le tour du dôme',k=>{E.to.sat=1-k*.5}); }],
['La Mue','B1_morning',async q=>{ await touche([[-1.42,-2.9,.78],'La peau, sur le lit']); await q.n(6); set({sat:.35,expo:.7},.6); await s('La ranger'); const f=calm?()=>{}:crochet((dt,t)=>{E.shake=Math.max(E.shake,.09)}); await q.r(); await s(); f(); }],
['id','ruen',async q=>{ await tenir('Marcher tard',5,pas(1.5)); await q.r(); await s(); }],
['Décembre','neig',async q=>{ part.neige.want=1; await second('rose'); await q.r(); await glisser('Glisser pour rester en juin',Math.min(1100,W()*1.4),k=>{melange(k);part.neige.want=1-k;E.to.warm=k*.4}); const f=crochet(dt=>{ const a=E.A?.u.mix2; if(a)a.value=Math.max(0,a.value-dt*.25); part.neige.want=1; }); await s(); f(); }],
['Crier plus fort','vide',async q=>{ await q.n(2); await tenir('Crier',2.6,{on:h=>{},prog:(k,h)=>{if(h&&!calm)E.shake=k*1.4;E.par.blur=k*2}}); set({blur:0},.8); await attends(1.6); await q.r({pas:1.1}); await tenir('Écouter le silence',5,{prog:k=>{E.to.expo=1-k*.5}}); }]
];
const PIZ=[
['Visite','S_tou_jour',async q=>{ part.poussiere.want=1; await regarde(212,-4,'Regarder les livres'); await q.n(7); await s('Ranger un peu'); await vivant(E.lookAt(-1.5,-.35,1.2)); await q.n(5); await vivant(E.lookAt(-1.0,-.75,1.2)); await q.r(); await touche([[.60,-.72,.42],'Un élastique à cheveux']); await s('Ne pas le ranger'); }],
['La Théière','S_tou_jour',async q=>{ part.vapeur.u.org.value.set(.95,.60,.20); await touche([[.95,-.20,.52],'La théière']); part.vapeur.want=1; await tenir('Attendre que ça infuse',6,{retour:0,prog:k=>{E.to.warm=k*.7}}); await q.r(); await s(); }],
['Late night walk','ruen',async q=>{ await tenir('Walk her home',6,{retour:.2,prog:(k,h)=>{E.dolly=k*1.7;if(h&&!calm)E.bob=Math.abs(Math.sin(E.t*5))*.05}}); await q.r(); await s(); }],
["Ça s'est pas bien passé le spritz?",'bar',async q=>{ await q.n(8); await s('Revoir la scène'); for(let i=0;i<3;i++){ await vivant(E.lookAt(.3,-.25,.24)); await vivant(E.lookAt(-.22,-.3,.24)); secoue(.5); await vivant(E.lookAt(.02,-.28,.24)); } await q.n(3); await s(); await q.n(8); await s(); await lieu('S_tou_eve'); await q.r(); await s(); }],
['“J’aime pas ta musique”','S_tou_eve',async q=>{ await touche([[-.55,2.05,.80],'La platine']); const c=coeur(.1,120); await tapote(3,'Monter le son',i=>{E.to.drunk=i*.35;E.to.warm=i*.25;secoue(.3+i*.3)}); await q.n(8); await s('Retomber sur terre'); c(); set({drunk:0,warm:0,expo:1,blur:1.6,sat:.5},1.6); await q.r(); await s(); }],
['Panettone','amer',async q=>{ await touche([[.02,.36,.76],'Le goûter']); set({warm:.6,sat:1.25},1); await q.r(); await s(); }],
['A tes souhaits','amer',async q=>{ set({lid:.9},14); secoue(1.6); await vivant(new Promise(r=>setTimeout(r,200))); ouvre(9); await q.n(8); await s(); await q.n(6); set({lid:.9},14); secoue(1.2); await attends(.2); ouvre(9); await q.r(); await s(); }],
['Oui et non','gare',async q=>{ await touche([at(-28,-6,4),'Oui'],[at(28,-6,4),'Non']); await q.n(6); set({drunk:.8,blur:1.4},.8); await q.n(4); await s('Te laisser partir'); set({warm:0,sat:.5,blur:0}); await q.r(); await s(); }],
['Anticlimax','ruen',async q=>{ part.pluie.want=1;part.pluie.speed=1; await tenir('Courir sous la pluie',4,{retour:.4,prog:(k,h)=>{E.dolly=k*2.3;E.par.blur=k*1.3;if(h&&!calm){E.bob=Math.abs(Math.sin(E.t*11))*.05;E.roll=Math.sin(E.t*11)*.012}}}); E.roll=0; await q.n(2,{pas:.4}); secoue(.8); await s('Crier son nom'); set({blur:0},2); await q.n(3); await s(); await q.n(3); mots(w=>{if(Math.random()<.3)w.style.transform='rotate(180deg)'}); await s(); await q.r(); await s(); }],
['La tendresse et la peur','S_tou_eve',async q=>{ const c=coeur(.16,104); await q.r(); const D=[]; mots((w,i)=>{D[i]=[(Math.random()-.5)*170,(Math.random()-.5)*110,(Math.random()-.5)*24];w.style.transition='transform 1.6s';w.style.transform=`translate(${D[i][0]}px,${D[i][1]}px) rotate(${D[i][2]}deg)`;}); await vivant(new Promise(r=>setTimeout(r,1700))); await glisser('Remettre les mots en ordre',Math.min(900,W()*1.1),k=>mots((w,i)=>{w.style.transition='none';w.style.transform=`translate(${D[i][0]*(1-k)}px,${D[i][1]*(1-k)}px) rotate(${D[i][2]*(1-k)}deg)`;})); await s(); c(); }],
['Une pizza pour deux','S_tou_eve',async q=>{ await vivant(E.lookAt(-1.45,-.75,1.6)); await q.r({pas:.7}); await touche([[.70,-.60,.44],'La dernière part']); await s('La laisser là'); }]
];
const ACO=[
['La mer','bar',async q=>{ await touche([[.14,.55,1.05],'Le fond du verre']); await vivant(E.lookAt(-.22,-.45,1.5)); await second('mern'); await q.r(); await tenir('Regarder les vagues',5,{retour:.4,prog:(k,h)=>{melange(k*.8);E.to.drunk=k*.9;if(!calm)E.roll=Math.sin(E.t*1.6)*.03*k}}); E.roll=0; }],
['Bruit','vide',async q=>{ await q.n(1); await s(); await q.n(1); await attends(.8); secoue(2); set({blur:2},9); await q.n(1,{garder:true}); await attends(.4); set({blur:0},.7); await s(); }],
['Après la chute','alle',async q=>{ E.pitch=-1; await q.n(2); await s(); await q.n(1); await regarde(null,4,'Se relever'); await q.r({pas:1}); await s(); }],
['Au final','S_tou_jour',async q=>{ await q.r({pas:1.6}); await s(); }],
['Conversation','cafe',async q=>{ set({blur:.8}); await q.n(2); await s('Pardon ?'); set({blur:0}); await q.r(); await s(); }],
['Réveil','B2_dawn',async q=>{ E.par.lid=1; set({lid:.55}); tel('7:00','Réveil'); signe('Arrêter le réveil'); await toucheTel(); tel(null); signe(null); await q.r(); await tenir('Répondre',5,{retour:.8,prog:k=>{E.par.lid=E.to.lid=.55*(1-k)}}); }],
['Bachelor','B1_night',async q=>{ A.disque(true); await q.n(2); await s(); await q.r(); await s(); }],
['C’est fini','como',async q=>{ set({sat:.85}); await q.n(1); await lieu('terj'); set({sat:.7}); await q.n(1); await lieu('colo'); set({sat:.55}); await q.n(1); await lieu('ita'); set({sat:.45,blur:.6}); await q.n(2); await lieu('bolo'); set({sat:.32,blur:.9}); await q.n(2); await s(); await lieu('veni'); set({sat:.22,blur:1.2}); await q.n(4); await lieu('pist'); set({sat:.1,blur:.8}); await q.r(); await tenir('Partir',4,{prog:k=>{E.to.expo=1-k*.9}}); }]
];

// =================================== TAUX VARIABLES
const NEON=()=>set({sat:.75});
const LON=[
['Le Vide','S_tv',async q=>{ await vivant(E.lookAt(-1.5,0,1.8)); await q.r({pas:1.2}); await touche([[-2.35,.60,1.15],'La lampe']); set({warm:.55,expo:1.12},1); await attends(1.2); }],
['Salle de marché','O_grey',async q=>{ await q.n(7); await second('riz'); const f=crochet(dt=>{const a=E.A?.u.mix2;if(a)a.value=Math.min(.9,a.value+dt*.45)}); part.poussiere.want=1; await q.n(4); await s('Revenir'); f(); const g=crochet(dt=>{const a=E.A?.u.mix2;if(a)a.value=Math.max(0,a.value-dt*.8)}); part.poussiere.want=0; await q.r(); await vivant(new Promise(r=>setTimeout(r,900))); g(); await glisser('Glisser pour retourner dans la rizière',Math.min(1300,W()*1.5),k=>{melange(k);part.poussiere.want=k}); await s(); }],
['Excel','O_grey',async q=>{ await vivant(E.lookAt(.29,-.13,1)); const st=A.tableur(); await q.r(); signe('Glisser pour peindre un tableau'); let px=0; const f=A.surGlisse((a,b)=>{px+=Math.abs(a)+Math.abs(b)}); await vivant(new Promise(r=>{const v=()=>px>1600?r():setTimeout(v,120);v()})); f(); await s('Enregistrer sous'); st(); }],
['Le code','O_grey',async q=>{ await q.r(); await s(); }],
['Day dream','lon',async q=>{ part.pluie.want=1;part.pluie.speed=0; await touche([[1.40,.72,1.80],'Une goutte, immobile']); part.pluie.speed=1; secoue(.1); await q.n(11); await s('Lever les yeux'); E.lim=null; await vivant(E.lookAt(E.yaw,.6,1.2)); set({warm:.3}); await q.r(); await s(); }],
['Vanille et dérivé','O_ray',async q=>{ part.poussiere.want=1; await q.n(4); await s(); for(let i=0;i<5;i++){ await q.n(1,{garder:i>0}); set({warm:.15*(i+1),sat:1+.05*i}); await attends(1.1);} await s(); }],
['Les nuances de bleu','ciel',async q=>{ await regarde(null,30,'Regarder le ciel'); await q.n(2); await s('Baisser les yeux'); await lieu('O_grey'); NEON(); await q.r(); await regarde(null,50,'Regarder en l’air'); }],
['Ascenseur','S_asc',async q=>{ await touche([[.63,.83,1.06],'Le bouton']); tac(); await q.r({pas:.8}); await touche([[.73,.83,1.28],'Un autre bouton']); tac(); await s(); }],
['Une Minute','O_grey',async q=>{ tel('15:07','',false); await attends(1.2); await q.n(1); signe('Regarder l’heure'); await toucheTel(); tel('15:07','',false); await attends(2.2); signe('Regarder encore'); await toucheTel(); await q.r({garder:true}); signe(null); await attends(1.5); tel('15:08','',false); await s(); tel(null); }],
['Rossignol','O_grey',async q=>{ const c=coeur(.12,96); const o=A.oiseau(); await q.r(); const f=calm?()=>{}:crochet((dt,t)=>{E.roll=Math.sin(t*2.1)*.04}); set({drunk:.8}); await s(); f(); E.roll=0; c(); o(); }],
['Quand le chat n’est pas là','O_eve',async q=>{ set({expo:.45}); await q.n(5); set({expo:.28}); await q.r(); await tourne(200,'Regarder autour de soi'); }],
['Calendrier','O_grey',async q=>{ await touche([[.44,.70,.82],'Le café']); tac(); await q.st(); const x=A.croix(); await q.st(); await s(); x(); await q.st(); part.pluie.want=1;part.pluie.speed=1; set({wet:.25,sat:.7}); await q.r(); await s(); }]
];
const SYM=[
['Migraine','O_grey',async q=>{ const c=coeur(.2,70); set({blur:1.2}); await second('rose'); await q.r(); await tenir('Fermer les yeux',5,{retour:.5,prog:k=>melange(k*.75)}); c(); }],
['Palpitations','O_grey',async q=>{ const c=coeur(.2,96); const g=courbe(); await q.n(2); await s(); await q.n(2); await s(); const f=calm?()=>{}:crochet(()=>{E.shake=Math.max(E.shake,.2)}); await q.r(); await s(); f(); g.fin(); c(); }],
['Blépharospasme','O_eve',async q=>{ set({expo:.5}); let ok=true; const f=crochet(()=>{ if(ok&&Math.random()<.006){ok=false;E.par.lid=.7;setTimeout(()=>ok=true,700);} }); await q.n(8); await s(); await q.st(); await s('Cligner des yeux'); await cligne(); const p=pixels(); set({expo:.9}); await vivant(E.lookAt(E.yaw,.35,1.2)); await q.st(); await s(); p(); set({expo:.5}); await vivant(E.lookAt(0,-.15,1.2)); await q.r(); await s(); f(); }],
['Nécrose','O_grey',async q=>{ let k=.05,v=.05; const st=toile((x,w,h,t,dt)=>{ k+=(v-k)*(1-Math.exp(-dt*.8)); x.clearRect(0,0,w,h); const c=E.project([.33,1.10,1.10]); if(!c.ok&&k<.3)return; const S=k*Math.max(w,h); const X=c.x*w/W(),Y=c.y*h/H(); x.fillStyle='#030304'; x.fillRect(X-S/2,Y-S/2,S,S); }); await q.n(3); await tapote(3,['Redémarrer','Ignorer','Recalibrer'],i=>{v=.05+i*.05;tac()}); await q.n(4); v=.34; await s(); await q.n(3); v=.5; await s(); v=.85; await q.r({pas:1.1}); await s(); st(); }],
['Myodésopsies','O_eve',async q=>{ const st=etoiles(); await q.n(3); await s(); await second('etoi'); await tenir('Rêver un peu',4,{retour:.2,prog:k=>melange(k*.7)}); await q.r({pas:1}); await s(); st(); }],
['Acouphènes','O_grey',async q=>{ set({blur:1.4}); await q.n(4); await s('Tendre l’oreille'); await q.n(2); set({warm:.5,blur:.6}); await s(); set({warm:0,blur:2.2,drunk:.6}); await q.r(); await s(); }],
['Parasyte','S_tv',async q=>{ await vivant(E.lookAt(Math.PI*.72,-.05,1.6)); await q.n(3); await s(); await q.r(); await tapote(6,'La décrocher',i=>{secoue(.5);E.to.expo=1-i*.09;E.to.sat=1-i*.11}); await s(); }],
['Flaque d’eau','O_grey',async q=>{ const f=fissures(3,'#0b2730'); await q.r(); f.va(1); await tenir('Laisser remplir',5,{retour:.2,prog:k=>{E.to.wet=k*.9}}); f.fin(); }],
['Inflation','ciel',async q=>{ await vivant(E.lookAt(E.yaw,-.2,1)); const g=crochet(dt=>{E.bob=Math.min(.9,(E.bob||0)+dt*.05)}); await q.n(9); await s(); await q.r(); g(); tel('19:30','',false); signe('Lui téléphoner'); await toucheTel(); tel('19:30','Appel…'); await vivant(new Promise(r=>setTimeout(r,2400))); tel(null); E.bob=0; }]
];
const CLO=[
['Print hello love','O_eve',async q=>{ await q.r({pas:1}); await s('Run'); set({warm:.5}); await attends(1); }],
['Demoli','S_tv',async q=>{ set({sat:.35,expo:.7}); for(let i=0;i<5;i++){ await q.n(1); set({sat:.35+.15*(i+1),expo:.7+.07*(i+1)}); await vivant(new Promise(r=>setTimeout(r,500))); } await s(); }],
['Eclair','lon',async q=>{ const fl=async()=>{E.par.expo=3;await attends(.09);E.par.expo=.6;await attends(.08);E.par.expo=2.2;set({expo:1},3);}; set({expo:.6}); await q.n(3); await s(); await fl(); part.pluie.want=1;part.pluie.speed=1; await q.r({pas:.4}); await fl(); await s(); }],
['Weekend','O_ray',async q=>{ set({warm:.9,expo:1.15}); await q.n(1); await s('S’en aller à la mer'); await lieu('plag'); set({warm:.5}); await q.n(3); await s(); await q.n(1); set({warm:0,sat:.3,expo:.8},1.5); part.neige.want=.8; await q.n(1,{garder:true}); await s(); part.neige.want=.15; set({sat:.85,expo:1}); await q.r(); await tenir('Rester encore un petit peu',4,{prog:k=>{E.to.warm=k*.5}}); }],
['Yeux grands ouverts','B2_night',async q=>{ await q.r(); await tenir('Garder les yeux ouverts',6,{retour:0,prog:(k,h)=>{E.to.lid=h?0:.75}}); ouvre(); }],
['Trader Serenade','O_eve',async q=>{ const g=courbe(); await q.st(); await q.st(); await s('Hedge'); await q.st(); g.tombe(); await q.r(); set({sat:.5}); await s(); g.fin(); }],
['Rideau','S_tv',async q=>{ await touche([[1.25,-.7,.62],'Parler aux meubles']); await q.st(); await vivant(E.lookAt(1.5,-.35,1.2)); await q.st(); await s('Crier'); secoue(1.4); await q.st(); await q.r(); await touche([[-2.0,.12,.80],'Le boire quand même']); }],
['Eteindre','S_tv',async q=>{ const L=[[[-2.35,.60,1.15],'La lampe'],[[2.58,.2,1.5],'Les lumières de la ville'],[[-2.44,-.38,1.10],'Les écrans']]; await touche(L[0]); set({expo:.8},1.4); await touche(L[1]); set({expo:.58},1.4); await touche(L[2]); set({expo:.36,sat:.6},1.4); await q.r({pas:.7}); await s(); }],
['CTRL+Z','O_eve',async q=>{ await q.n(1); await s('CTRL+Z'); await efface(); await attends(.3); await q.n(1); await s('CTRL+Z'); await q.n(2); await s('CTRL+Z'); await efface(); await attends(.9); set({warm:.4}); await q.r({pas:1}); await s('CTRL+Z'); secoue(.5); await s(); }]
];
const BAC=[
['Stabilo','O_grey',async q=>{ await second('S_classe'); await q.r(); await A.surligne('Glisser pour surligner',k=>melange(k*.8)); await s(); }],
['Mardi de CM2','S_classe',async q=>{ part.poussiere.want=1; const h=A.horloge(); await tenir('Attendre la fin de l’heure',7,{retour:0,prog:k=>h(k)}); await q.n(5); h(null); await s(); set({warm:.4}); await q.r(); await tenir('Rester encore un peu',5,{retour:0,prog:k=>{E.to.warm=.4+k*.5;E.to.expo=1+k*.15}}); }]
];
const MEM=[
['****','O_grey',async q=>{ await q.n(1); await s('Run'); await q.n(1); set({warm:.7}); await tenir('Garder son calme',3.5,{retour:.4,prog:(k,h)=>{if(!calm)E.shake=.15+k*.7}}); await q.n(3); secoue(1.6); await s(); set({warm:0}); await q.r(); await s(); }],
['Broken screen','O_eve',async q=>{ const f=fissures(4); f.va(.35); await q.n(2); await s(); f.va(.8); await q.n(2); set({expo:.5}); await s(); f.va(1); await q.r({pas:1}); await s('Se lever'); f.fin(); }],
['Error 404','O_eve',async q=>{ set({expo:.7}); await tapote(5,'Taper',()=>{tac();secoue(.12)}); await q.n(6); await s(); await q.n(4); await touche([[.44,.70,.82],'La canette']); set({expo:.42}); await q.n(4); await s('Enregistrer'); secoue(.8); set({warm:.6}); await q.r({pas:.3}); await s('Try again'); }],
['Surchauffe','O_ray',async q=>{ part.fumee.u.org.value.set(.0,1.05,-.75); await tenir('Se concentrer',4,{prog:k=>{part.fumee.want=k*1.6;E.to.warm=k*.8}}); part.fumee.want=1.6; await q.r(); await s(); }],
['Open space blues','O_grey',async q=>{ await second('etoi'); await q.r({pas:1.4}); await glisser('Glisser dans l’espace',Math.min(1200,W()*1.4),k=>{melange(k);E.par.sat=1;}); await attends(1.6); }],
['Late night','O_eve',async q=>{ set({expo:.5,drunk:.6}); await q.n(2); await s(); for(let i=0;i<2;i++) await q.n(1,{garder:i>0}); await s(); }],
['Dream logic','O_eve',async q=>{ set({lid:.7,blur:1.6},.6); await q.n(1); await attends(1.5); await s('Wake up'); set({lid:0,blur:0},9); secoue(.6); await q.r({garder:true}); await s(); }],
['Market Crash','O_grey',async q=>{ const g=courbe(); await attends(1.6); g.tombe(); await q.n(3); const f=calm?()=>{}:crochet((dt,t)=>{E.bob=Math.max(-.32,E.bob-dt*.05);E.shake=Math.max(E.shake,.12)}); await s(); await q.n(2); await s(); await q.r({pas:1.1}); f(); set({sat:.3,expo:.6}); await s(); E.bob=0; g.fin(); }]
];
const ACA=[
['Escape','O_grey',async q=>{ await q.r(); await tapote(3,['Ctrl','Alt','Esc'],()=>tac()); await lieu('plag',{dur:.9}); await attends(1.6); }],
['Patron','O_grey',async q=>{ await q.n(1); await s(); await q.r({garder:true}); await A.surligne('Surligner'); await s(); }],
['Vélo sans les mains','velo',async q=>{ await tenir('Tenir le guidon',5,{retour:.1,prog:(k,h,dt)=>{E.dolly=k*1.4;if(!calm)E.bob=Math.sin(E.t*11)*.006*k;E.to.blur=k*.6}}); const f=calm?()=>{}:crochet((dt,t)=>{E.roll=Math.sin(t*1.5)*.06;E.bob=Math.sin(t*11)*.006}); await q.r(); set({warm:.6,expo:1.08}); await regarde(null,26,'Lever la tête'); f(); E.roll=E.bob=0; }],
['Court circuit','O_eve',async q=>{ part.fumee.u.org.value.set(.3,1.1,-1.); part.fumee.want=1; set({warm:.8}); await q.n(1); const f=flammes(); set({warm:1.1,expo:1.15}); await q.n(5); await s('Grimper sur le bureau'); E.bob=.5; await q.r(); const d=calm?()=>{}:crochet((dt,t)=>{E.roll=Math.sin(t*4.4)*.07;E.bob=.5+Math.abs(Math.sin(t*4.4))*.07}); await tapote(8,'Danser',()=>secoue(.3)); d(); E.roll=E.bob=0; f(); }],
['Mer de tranquillité','io',async q=>{ await touche([[1.15,2.1,.5],'S’allonger']); await q.n(3); await s('Retirer ses lunettes de soleil'); set({expo:1.22},1.2); await q.n(2); await lieu('etoi'); E.set({expo:1.5}); const l=A.lunette(); await q.r(); await s(); l(); }],
['Office Lullaby','O_eve',async q=>{ for(const [n,k] of [[1,3],[1,0],[1,2],[1,0],[1,3]]){ if(k)await tapote(k,'Click',()=>tac()); await q.n(n,{garder:n&&E._gard}); E._gard=1; if(!k)await attends(1.3);} E._gard=0; await q.r({garder:true}); set({lid:.5},.4); await s(); }],
['A chaque tour, je tiens bon','etoi',async q=>{ await q.r(); await tourne(360,'Faire le tour',k=>{E.to.warm=k*.4}); set({expo:1.4}); }],
['Ai Limit','O_eve',async q=>{ await q.n(1); await s('Réessayer'); await q.n(1,{garder:true}); await s('Réessayer'); await attends(2); await q.r(); await s(); }],
['La fuite','mern',async q=>{ const f=calm?()=>{}:crochet((dt,t)=>{E.bob=Math.sin(t*.8)*.02}); set({expo:.7}); await q.n(8); await vivant(E.lookAt(.24,.2,1.5)); await q.n(3); await s(); await q.n(8); await s('Rouvrir les yeux'); set({lid:1},6); await vivant(new Promise(r=>setTimeout(r,500))); f(); E.bob=0; await lieu('O_eve'); set({expo:1}); ouvre(1.6); await q.n(4); set({expo:.45}); await s(); set({expo:1}); await lieu('S_asc'); await q.r(); await touche([[.63,.83,.95],'Le bouton']); tac(); await tenir('Attendre l’ascenseur',5,{prog:k=>{E.to.expo=1-k*.8}}); }]
];

// =================================== L'ART DE TOMBER
const vus=(L)=>L;
const MUS=[
['Vinyles','S_adt',async q=>{ await touche([[-2.18,.15,.80],'La platine']); await q.n(9); const c=coeur(.05,80); set({warm:.6}); await s('Poser l’aiguille'); await q.r(); await s(); c(); }],
['Playlist','B1_morning',async q=>{ A.disque(true); await q.n(5); await s(); await q.n(2); await touche([[2.02,-1.30,.90],'La relancer']); await q.r({pas:1}); await s(); }],
['Mille deux cent disques','S_adt',async q=>{ await touche([[-1.98,-1.3,.32],'Les disques']); await q.n(5); await s(); await q.n(2); await s(); await q.r(); await s(); }],
['Percussions','S_adt',async q=>{ const c=coeur(.16,100); await q.n(5); await s(); set({drunk:.6,warm:.4}); await q.n(2); await s('Arrêter la musique'); set({drunk:0,warm:0,sat:.6}); await q.n(2); await attends(.9); await q.r({garder:true}); await s(); c(); }],
['Cage à son','B2_night',async q=>{ const f=calm?()=>{}:crochet((dt,t)=>{E.roll=Math.sin(t*1.2)*.05}); await q.n(3); await s(); set({sat:.4,drunk:.8}); await q.r(); await s(); f(); E.roll=0; }],
['Guitare cassée','S_adt',async q=>{ await touche([[-2.25,1.5,.55],'La guitare']); const c=A.cordes(1); await c.joue(3,'Pincer les cordes'); await q.r(); await s(); c.fin(); }],
['A cappella','S_adt',async q=>{ await q.n(7); await s(); await q.r(); await s(); }],
['Ver d’oreille','B1_dark',async q=>{ let b=null; await q.n(3); await tenir('Se couvrir les oreilles',3.5,{prog:k=>{E.par.blur=k*2.4}}); await q.n(2); await yeux('Fermer les yeux',2.4); await q.r({garder:true}); await attends(1.4); set({blur:0}); ouvre(); await s(); }],
['Brouhaha','bar',async q=>{ set({drunk:.5,blur:.8}); await q.n(1); await tapote(3,'Monter le son',i=>{secoue(.4*i);E.to.drunk=.5+i*.3}); await q.n(1,{garder:true}); await s(); const c=coeur(.25,110); await q.r(); await s(); c(); }],
['Face B','B1_night',async q=>{ A.disque(true); await touche([[1.99,-2.21,.80],'Retourner le disque']); A.disque(false); await attends(.6); A.disque(true); await q.n(5); await s(); await q.r(); await s(); }],
['Gospel','S_adt',async q=>{ set({warm:.6}); await q.n(5); await attends(2); await s(); set({warm:0,sat:.5}); await q.n(1); await tenir('Écouter le silence',4); await q.r(); await s(); }],
['Casque','rue',async q=>{ await tenir('Marcher dans la rue',5,pas()); set({blur:.7,sat:.8}); await q.n(8); const v=A.voyant(); await q.r(); await s(); v(); }],
['Accordage','S_adt',async q=>{ await touche([[-2.25,1.5,.55],'La guitare']); const c=A.cordes(0); await c.accorde('Glisser pour accorder'); await q.n(4); c.desaccorde(); await q.n(1); await q.r(); await c.accorde('Accorder encore'); await s(); c.fin(); }],
['Balance','B1_night',async q=>{ A.disque(true); const d=E.dirTo([1.99,-2.21,.80]); await vivant(E.lookAt(d.yaw,d.pitch+.1,1.8)); await q.n(4,{pas:1.1}); await s('Regarder tourner'); await q.r({pas:1.1}); await s(); }]
];
const FLA=[
['Obscurité','B1_dark',async q=>{ set({expo:.35}); await tenir('Attendre que les yeux s’habituent',5,{prog:k=>{E.to.expo=.35+k*.25}}); set({expo:.25}); await q.r(); await s(); }],
['Pain au chocolat','bon',async q=>{ set({warm:.5}); await touche([[-.10,.66,.92],'Le goût du possible']); await q.n(3); set({warm:0,sat:.45}); await q.n(7); await lieu('metro'); set({sat:.6}); await q.r(); await s(); }],
['Rue du Chat-qui-Pêche','alle',async q=>{ tel('11:30','Vu',false); await q.n(2); await s('Attendre'); tel('9:12','Photo : un chat dans la rue'); await q.n(1); signe('Regarder le chat'); await toucheTel(); tel(null); await q.r(); await s(); }],
['Trocadéro','roof',async q=>{ const f=calm?()=>{}:crochet((dt,t)=>{E.roll=Math.sin(t*3.2)*.03;E.bob=Math.abs(Math.sin(t*3.2))*.03}); await tapote(6,'Danser',()=>{}); f(); E.roll=E.bob=0; await q.r(); await s(); }],
['Plan de table','dine',async q=>{ await touche([at(-24,-16,3),'Cette chaise'],[at(4,-14,3.4),'Cette chaise'],[at(34,-16,3),'Cette chaise']); await q.r(); await s(); }],
['Chargeur','B1_dark',async q=>{ tel('23:58','3 %',false); await q.n(2); await s('Le laisser s’éteindre'); tel('23:59','1 %',false); await q.n(1); await attends(1.2); tel(null); set({expo:.5}); await s(); await lieu('B1_morning'); set({expo:1}); await q.r(); await s(); }],
['Clichy','clic',async q=>{ await q.r(); await regarde(4,2,'Regarder par la fenêtre'); await s(); }],
['Réservation','dine',async q=>{ await q.n(4); tel('20:41','',false); await q.n(1); signe('Regarder le téléphone'); await toucheTel(); tel(null); await q.n(1,{garder:true}); await s(); await q.r(); await s(); }],
['Terrasse','terj',async q=>{ await q.n(5); part.vapeur.u.org.value.set(.18,.80,-.66); part.vapeur.want=1; await q.r(); await tenir('Attendre quelque chose',4); }],
['Pluie','rue',async q=>{ part.pluie.want=1;part.pluie.speed=1; set({sat:.7,expo:.75}); await tenir('Marcher sans parapluie',5,pas()); await q.r(); await s(); }],
['L’aube','cham',async q=>{ set({warm:.2}); await tenir('Rentrer à pied',4,pas(1)); secoue(1.6); await q.r(); set({warm:.7,sat:1.2},.6); await regarde(null,34,'Lever les yeux'); }],
['Airbnb','hote',async q=>{ for(let i=0;i<3;i++) await touche([[at(40,-20),'Sous le lit'],[at(-60,-6),'Derrière le rideau'],[at(150,-8),'Dans l’entrée']][i]); await q.r(); await s('Rendre les clés'); }],
['Pharmacie','rue',async q=>{ lueur('vert'); await q.n(3); await s(); await q.r({garder:true}); await s(); }],
['Centimes','bar',async q=>{ await tapote(2,'Compter les pièces',()=>tac()); await q.n(6); await lieu('metro'); await q.r(); await s(); }],
['Antony','metro',async q=>{ await tenir('Rester jusqu’au bout',6,{retour:.2,prog:(k,h)=>{E.par.blur=h?1.6*Math.sin(k*3.14):0;if(h&&!calm)E.shake=Math.max(E.shake,.08)}}); set({blur:0}); await lieu('gare'); await q.n(3); await s(); await q.r(); await s(); }],
['Métro','metro',async q=>{ await q.n(2); await s(); await q.n(1); await tenir('Te regarder',2.4,{prog:k=>{E.to.warm=k*.4}}); set({blur:3,warm:0},8); secoue(.9); await q.r({garder:true}); await attends(.7); set({blur:0},1); await s(); }],
['Saint-Germain','tern',async q=>{ part.pluie.want=.8;part.pluie.speed=1; await regarde(58,-4,'Regarder les gens'); await q.r(); await s(); }],
['La danse sans nom','clic',async q=>{ set({warm:.4}); const f=calm?()=>{}:crochet((dt,t)=>{E.roll=Math.sin(t*3)*.05;E.bob=Math.abs(Math.sin(t*3))*.04}); await tapote(7,'Danser',()=>{E.vy+=.8}); f(); E.roll=E.bob=0; await q.n(4); await s(); await q.r(); await s(); }],
['Les excuses','tern',async q=>{ part.pluie.want=1;part.pluie.speed=1; await q.n(2); await s('Rester'); set({warm:.4}); await q.n(1); await s(); await q.r(); await s(); }],
['En avance','amph',async q=>{ await tenir('Attendre',4); await q.n(3); set({drunk:.4}); await q.r(); await s(); }],
['Quai de Seine','quai',async q=>{ await q.n(6); set({warm:.8},.5); await q.r(); await s('Le photographier'); A.flash(); await s(); }],
['Pont des Arts','pont',async q=>{ await q.n(3); await s(); await q.n(2); await s(); await q.n(2); await s('Faire semblant d’y croire'); set({warm:.5}); await q.r(); await s(); }],
['Caipiroska','roof',async q=>{ await touche([[.38,1.16,1.18],'Une caipiroska']); await second('plag'); await q.n(6); const f=crochet(dt=>{const a=E.A?.u.mix2;if(a)a.value=Math.min(.6,a.value+dt*.2)}); await q.n(3); await s('Trinquer'); f(); melange(0); set({sat:.6}); await q.r(); await s(); }],
['Banque','cafe',async q=>{ await q.n(2); await s('Parler de voyage'); await second('ariz'); const f=crochet(dt=>{const a=E.A?.u.mix2;if(a)a.value=Math.min(.7,a.value+dt*.35)}); await q.n(1,{garder:true}); await attends(2); f(); const g=crochet(dt=>{const a=E.A?.u.mix2;if(a)a.value=Math.max(0,a.value-dt*1.4)}); await s('Parler d’épargne'); await q.r({garder:true}); await s(); g(); }],
['J’aime le métro','metro',async q=>{ set({warm:.4}); await q.n(3); await s(); await q.r({garder:true}); await s(); }],
['Afterparty','tern',async q=>{ set({drunk:.7}); await q.n(3); await s('Demander'); await q.r(); secoue(.5); await s(); }],
['Terrasse (II)','terj',async q=>{ await touche([at(62,-10,3),'La table d’à côté']); await touche([at(172,-10,3),'La table derrière']); await q.r(); await s(); }],
['Correspondance','metro',async q=>{ await q.n(5); await s('Remonter dans la rue'); await lieu('rue'); set({warm:.35}); await q.r(); await tenir('Rentrer à pied',5,pas()); }],
['Photomaton','gare',async q=>{ for(let i=0;i<4;i++){ await s(['Première photo','Deuxième','Troisième','Quatrième'][i]); A.flash(); await vivant(new Promise(r=>setTimeout(r,350))); } await q.r(); await s('Choisir la moins pire'); }],
['Ticket','metro',async q=>{ await tapote(3,'Essayer le ticket',()=>{tac();secoue(.4)}); await q.n(7); await s('Changer de file'); await vivant(E.lookAt(E.yaw+.7,E.pitch,1)); await q.r(); await s(); }]
];
const BUR=[
['La Défense','O_grey',async q=>{ await q.n(1); await s(); await q.n(1); await s(); await q.n(1); await lieu('O_ray'); await regarde(null,6,'Regarder par la fenêtre'); await q.n(2,{garder:true}); await s(); await lieu('O_eve'); await q.r({pas:1.1}); await s(); }],
['Azerty','O_grey',async q=>{ await tapote(6,['A','Z','E','R','T','Y'],()=>tac()); await q.r(); await s(); }],
['Bip bip','O_ray',async q=>{ await tapote(4,['Bip','Bap','Olàlà','Putain'],()=>{tac();secoue(.2)}); await q.r(); await s(); }],
['Cœur illiquide','O_eve',async q=>{ const c=coeur(.16,58); await q.r({pas:1.1}); await s(); c(); }],
['Surchauffe','B1_morning',async q=>{ set({warm:1,expo:1.1,drunk:.5}); await q.n(3); await s('Sauter hors du lit'); await q.n(1); await s(); await lieu('metro'); set({warm:.7}); await q.n(2); await tapote(5,'Taper du pied',()=>{secoue(.2)}); await q.n(3); secoue(.7); await s('Sauter hors du métro'); await lieu('rue'); set({warm:1.1,expo:1.15}); await q.n(3); await s(); await lieu('S_asc'); set({warm:.5}); await q.n(1); await s(); await q.n(1,{garder:true}); await s(); await lieu('O_grey'); set({warm:0,sat:.6,drunk:0}); await q.n(1); part.neige.want=.25; await q.r({garder:true}); secoue(1.8); await s('Éternuer'); part.neige.want=0; }],
['Un peu','terj',async q=>{ await q.n(5); await s(); await q.r({garder:true}); await s(); }],
['Retour de performance','O_grey',async q=>{ await q.n(3); await lieu('terj'); await q.n(2); await lieu('quai'); set({warm:.7}); await q.n(1); await lieu('metro'); await q.n(2); await s(); await lieu('O_grey'); set({warm:0}); await q.r(); await s(); }],
['CV','O_ray',async q=>{ await q.n(2); await s(); await q.n(2); await s(); await q.n(2); await s(); await q.r(); await s('Envoyer'); }],
['Chaton banquier','B1_dark',async q=>{ secoue(1.4); await q.n(2,{pas:.4}); await s(); await q.n(3,{pas:.35}); await s(); await q.n(3); await s(); await q.r({garder:true}); await glisser('Caresser le chat',900,k=>{E.to.warm=k*.8}); }]
];
const CHA=[
['Les champignons','tom',async q=>{ const g=A.gravite(); g(0); await touche([[-.45,1.55,.14],'Un champignon']); await q.n(6); g(1); set({sat:.6,expo:.86},.5); await q.r(); await tenir('Continuer son chemin',5,pas(1.6)); }],
['Les mots qu’on découvre','rue',async q=>{ const c=A.champis(6); await q.n(4); await s(); c.plus(8); await q.n(4); await s(); c.plus(14); await q.r({pas:1.1}); await s(); c.fin(); }],
['Vendredi soir','B1_dusk',async q=>{ tel('19:02','Appel d’un ami'); await q.n(6); signe('Décrocher'); await toucheTel(); tel('19:02','En ligne',false); await q.n(2); tel(null); const c=A.champis(5); await q.r(); await touche([[1.0,-3.6,1.5],'Non']); c.fin(); }],
['Dans mon lit','B2_night',async q=>{ await q.n(2); await s('Ouvrir la fenêtre'); set({expo:1.3}); await q.n(1); await s('La refermer'); set({expo:.8}); await q.n(1,{garder:true}); await s(); const c=A.champis(3); await q.r(); await s(); c.fin(); }],
['Pour un fou','S_adt',async q=>{ const d=E.dirTo([-1.9,-1.8,.1]); await vivant(E.lookAt(d.yaw,d.pitch,2)); await q.n(2); await s(); await q.r(); await s('Ne pas en parler'); }],
['Les faux sourires','cafe',async q=>{ await q.n(1); await s('Répondre'); await q.n(1,{garder:true}); await s('Sourire'); await q.n(1,{garder:true}); await s(); const c=A.champis(9); await q.r(); await touche([at(-30,-14,4),'Derrière eux']); c.fin(); }],
['Promenade','quai',async q=>{ const g=A.gravite(),c=A.champis(8); g(1); await q.r(); await c.chasse(4,'Les trouver'); c.fin(); }],
['Les fleurs','rose',async q=>{ await q.n(2); set({sat:.35},.4); await s(); await q.n(3); const c=A.champis(12); await s(); await q.r(); await s(); c.fin(); }],
['La pluie','ruen',async q=>{ part.pluie.want=1;part.pluie.speed=1; const c=A.champis(5); await tenir('Attendre la fin de la pluie',5); part.pluie.want=0; c.plus(18); await q.r(); await s(); c.fin(); }],
['L’automne','cham',async q=>{ set({warm:.4}); const f=A.feuilles(); await q.n(4,{pas:1}); await s(); const c=A.champis(14); await q.n(4,{pas:.8}); await s(); await q.r(); await s(); c.fin(); f(); }],
['Les chaussures','rue',async q=>{ const g=A.gravite(); g(1); const c=A.champis(10); await tenir('Marcher les yeux baissés',5,pas()); await q.r(); await s(); c.fin(); }],
['Les fenêtres','B1_dusk',async q=>{ await touche([[-2.3,-2.45,1.75],'La fenêtre']); await q.n(3); await s(); await q.n(3); await s('Chercher son reflet'); await q.r({pas:1}); await s(); }],
['Les poches','tom',async q=>{ await q.n(4); await s('Vider ses poches'); await q.r(); await s(); }],
['Le premier','tom',async q=>{ set({sat:.6}); await A.cherche(3,'Celui-ci ?'); await q.r(); set({sat:1},.5); await s(); }],
['Bouquet','cham',async q=>{ await touche([[-.38,2.0,.22],'Un champignon']); await touche([[.60,2.6,.25],'Une fleur']); set({sat:1.15,warm:.25},.8); await q.r(); await s(); }],
['Trébuché','rue',async q=>{ await tenir('Marcher sans regarder le sol',4,pas(1.6)); await q.n(3); secoue(2); E.vp-=1.2; await q.r(); set({warm:.6,expo:1.12},.8); await regarde(null,8,'Sourire'); }],
['Samedi','B1_dusk',async q=>{ tel('18:30','Appel d’un ami'); await q.n(4); signe('Décrocher'); await toucheTel(); tel('18:30','En ligne',false); await q.r(); await touche([[1.0,-3.6,1.5],'Oui']); tel(null); set({warm:.6}); await s(); }],
['La fenêtre','B1_morning',async q=>{ part.poussiere.want=1; await touche([[-2.3,-2.45,1.75],'Ouvrir la fenêtre']); set({expo:1.2,warm:.3}); await tenir('Longtemps',6,{retour:0}); await q.r(); await s(); }],
['Les mots','cham',async q=>{ set({warm:.5,sat:1.2}); await q.r({pas:.7}); await regarde(null,22,'Lever les yeux'); await s(); }]
];

// =================================== LE CONFITEOR DU BON VIVANT
const BON=[
['Le confiteor du bon vivant','S_conf_jour',async q=>{ part.poussiere.want=.7; await touche([[-.10,.62,1.0],'Le vin']); set({warm:.35}); await q.r(); await s('Cueillir le jour'); }],
['A mon rythme','metro',async q=>{ await q.n(7); secoue(1.8); await q.r(); set({warm:.4}); await tenir('Marcher à son rythme',5,{retour:0,prog:(k,h)=>{E.dolly=k*1.2;if(h&&!calm)E.bob=Math.abs(Math.sin(E.t*2.4))*.022}}); }],
['Vinyle','B1_night',async q=>{ A.disque(true); await q.n(2); await touche([[1.99,-2.21,.80],'Le disque']); let i=0; const f=crochet((dt,t)=>{ if(Math.random()<.02){A.saute();} }); await q.n(4); await s(); await q.r(); await s(); f(); }],
['Halloween','hall',async q=>{ A.masque(1); await q.n(2); await s('Retirer son masque'); A.masque(0); await q.r(); await s(); }],
['Sushi','dine',async q=>{ await q.n(1); await s('Ouvrir le bouton du jean'); tac(); await q.n(3,{garder:true}); await s(); await q.n(3); E.dolly=-.25; await s(); set({expo:.85}); await q.n(1); await s('Le refermer'); E.dolly=0; await q.r({garder:true}); await s(); }],
['Metro','metro',async q=>{ await s('Frauder'); await q.n(2); await s(); secoue(2); await vivant(E.lookAt(E.yaw,1.0,.5)); await q.n(1); await tenir('Se laisser relever',2.6,{prog:k=>{E.pitch=1.0*(1-k)}}); await q.n(2); await s(); await q.r({garder:true}); await s(); }],
['Répu','metro',async q=>{ part.fumee.u.org.value.set(0,.4,-1.6); part.fumee.want=6; set({blur:1.4,warm:.3}); await A.frotte('Se frotter les yeux','rgba(214,206,186,.90)'); part.fumee.want=3; await q.n(9); set({blur:0,warm:.5}); await q.r(); await s(); }],
['Eustache','S_classe',async q=>{ await touche([[.7,-.85,.95],'Lui ?'],[[-2.1,.25,.95],'Lui ?'],[[2.1,.25,.95],'Lui ?']); await q.r(); await s(); }],
['Euphorie','bar',async q=>{ set({warm:.4,drunk:.4}); await tapote(4,'Rire',()=>secoue(.5)); await q.n(7); set({warm:0,drunk:0,sat:.6},1.6); await q.r(); await s(); }],
['Boulangerie','bon',async q=>{ await q.r(); await touche([[-.10,.66,.92],'Celui-ci'],[[.06,.60,.92],'Celui-là']); await s('Prendre les deux'); }],
['Banc de jardin','banc',async q=>{ await q.r(); await touche([[.02,1.44,.55],'Le bouquet']); set({warm:.5}); await s(); }],
['Europe','metro',async q=>{ await q.n(6); secoue(.4); await lieu('rue'); await q.r(); await tenir('Rentrer à pied',5,pas()); }],
['Clé','ruen',async q=>{ part.pluie.want=1;part.pluie.speed=1; await tapote(5,'Sauter entre les flaques',()=>{E.dolly+=.3;if(!calm){E.bob=.12;setTimeout(()=>E.bob=0,180)}}); await q.n(7); await s('Le digicode'); tac(); part.pluie.want=0; await lieu('C1_night',{yaw:0}); await q.n(1); await s('Tourner la clé'); tac(); secoue(1.6); await q.r(); await s(); }]
];
const FIS=[
['Marta','terj',async q=>{ await q.n(8); part.vapeur.u.org.value.set(.18,.80,-.66); part.vapeur.want=1; await q.n(3); await s('L’attendre'); part.vapeur.want=0; await q.n(9); await vivant(E.lookAt(1.0,-.07,1.4)); await q.n(1); set({warm:.4}); await q.n(4); await s(); set({warm:.8}); await q.r(); await s(); }],
['Fissures','B1_dark',async q=>{ await tenir('Attendre',5); await q.n(2); await lieu('B2_night'); await q.n(2); const f=fissures(6); f.va(.4); set({lid:.3}); await q.r(); f.va(1); await s(); f.fin(); }],
['Deauville','deau',async q=>{ await q.r(); set({sat:1.1}); await tenir('Respirer',6,{retour:.3,prog:(k,h)=>{E.bob=(h?1:0)*Math.sin(E.t*.9)*.03;E.to.expo=1+k*.12}}); }],
['Téléphone','B1_morning',async q=>{ tel('10:14','Elle m’appelle'); signe('Décrocher'); await toucheTel(); tel(null); await q.n(2); await lieu('bain'); set({wet:.35}); await q.n(10); await s('Je vais m’y mettre'); await q.n(3); set({wet:0}); await q.r(); await s(); }],
['Répondre','O_eve',async q=>{ tel('18:07','1 message'); await q.n(6); tel(null); await lieu('S_conf_nuit'); await q.n(1); await lieu('B1_night'); await q.n(1); await s('Dormir'); await lieu('B1_morning'); tel('8:20','Message supprimé',false); await q.r(); await tenir('Prendre tout son temps',5,{retour:0}); tel(null); }],
['Excuses','dine',async q=>{ await q.n(9); await s(); await vivant(E.lookAt(.06,.1,1)); await q.n(5); await s(); set({blur:1.4}); await q.n(4); await s('Pardon'); set({blur:0}); await q.r(); await tenir('Prendre sa main',3,{prog:k=>{E.to.warm=k*.3}}); }],
['Les hauts et les bas','cour',async q=>{ await q.n(3); await s(); await q.n(2); await s(); await q.n(1); await s(); set({warm:.8,expo:1.25}); await q.n(3); await s(); set({warm:0,expo:.65,sat:.35}); part.neige.want=.6; await q.n(3); await s(); await q.r(); await s(); }]
];
const ENF=[
['En voiture','V_jour',async q=>{ set({warm:.4,expo:.74}); const f=roule(.8); await q.n(4); f(); E.roll=E.bob=0; await q.n(1); E.lim=null; await vivant(E.lookAt(1.35,-.03,1.4)); await q.n(5); await s(); await q.n(4); await s(); set({blur:1.4}); await vivant(E.lookAt(-.6,0,1.4)); await q.r(); set({blur:0}); await s(); }],
['Le grand rabbin','S_conf_jour',async q=>{ await q.st(); await s(); await q.st(); set({warm:.4}); await s('Demander pour quelle raison'); set({warm:0}); await q.r(); await attends(2.5); await s(); }],
['Je comprends maintenant','S_conf_nuit',async q=>{ await q.st(); await s(); await q.st(); await s(); await q.st({pas:1.2}); await s(); set({warm:.4}); await q.r({pas:1.1}); await s(); }],
['Je mens mal','S_conf_nuit',async q=>{ set({warm:.3}); await tapote(3,['Raconter n’importe quoi','En rajouter','S’enfoncer'],()=>{}); await q.r(); set({warm:.7}); await s(); }],
['Dans la vie','S_conf_jour',async q=>{ await q.n(1); await s(); await q.n(3); await s('Attendre qu’il rigole'); await attends(2.2); await q.n(1); await s(); await q.r({pas:1.2}); await s('Se taire'); }],
['Moins pere','S_conf_nuit',async q=>{ await q.n(5); await vivant(E.lookAt(-2.15,-.3,1.4)); await q.n(3); await s(); set({warm:.5}); await q.r(); await s(); }],
['Comment était ta journée?','S_conf_nuit',async q=>{ await q.n(2); await s('Comment était ta journée ?'); await q.n(3); set({warm:.4}); await s('Comment était ta journée ?'); await q.n(2); set({warm:0,expo:.85}); await s(); await q.r({pas:1.3}); await s(); }]
];
const VER=[
['Ponctualité','rue',async q=>{ await heure('8h30'); await tourne(340,'Faire le tour du pâté de maisons',k=>{const m=30+Math.floor(k*30);A.heureNue(m<60?`8h${m}`:'9h00')}); await q.n(6); await vivant(new Promise(r=>setTimeout(r,4200))); A.heureNue('9h01'); await q.r(); await s(); }],
['Tempérance','bar',async q=>{ await heure('00h00'); set({drunk:.3}); await q.n(3); await s('Un dernier verre'); set({drunk:1,blur:.6}); await q.n(2); await s('Regarder sa montre'); set({drunk:.2,blur:0}); await q.n(9); set({warm:.5}); await q.r(); await s(); }],
['Courage','S_conf_nuit',async q=>{ tel('20:16','Papa'); await q.n(7); await s('Rappeler plus tard'); tel('20:16','Papa'); await q.n(2); await q.n(4); await s(); await q.n(2); tel('20:16','Papa'); await q.r(); set({warm:.5}); signe('Décrocher'); await toucheTel(); tel('00:01','Papa',false); await s(); tel(null); }],
['Fiabilité','S_conf_jour',async q=>{ await q.n(4); await lieu('B2_dawn'); set({lid:.3}); await q.n(5); A.temps('Rester au lit : huit minutes',16,8); await A.fini(16); ouvre(); await q.n(1); await lieu('S_conf_jour'); await q.n(2); secoue(1.2); await s(); await lieu('S_tou_eve',{yaw:-85,pitch:-32}); await q.r(); await s(); }],
['Stabilité','cafe',async q=>{ await q.n(1); await lieu('terj'); await q.n(1); await lieu('bar'); await q.n(2); await s(); await lieu('amer'); await q.n(3); await s('Oui'); set({warm:.6}); await q.r(); await s(); }]
];
const SAN=[
['Santorin','S_avion',async q=>{ await touche([[-1.0,0,1.22],'La fenêtre']); await lieu('vill'); await q.n(3); await lieu('veni'); await q.st(); await lieu('ciel'); await q.st(); await s('Rêver'); await lieu('chin'); await q.n(2); await lieu('phil'); await q.n(1); await lieu('como'); await q.n(1); await lieu('ariz'); await q.n(1); await lieu('neig'); part.neige.want=1; await q.n(1); await s(); part.neige.want=0; await lieu('etoi'); await q.n(3); await lieu('tasm'); await q.st(); await lieu('plag'); set({warm:.8,expo:1.12}); await q.n(2); await lieu('lon'); set({warm:0,expo:1}); await q.n(2); await lieu('phil'); await q.n(1); await lieu('riz'); await q.n(1); await lieu('cour'); await q.n(2); await lieu('berl'); part.pluie.want=1;part.pluie.speed=1; await q.st(); await s(); part.pluie.want=0; await lieu('colo'); await q.n(2); await lieu('sea'); await q.n(2); await lieu('japo'); const f=petales(); await q.st(); await s(); f(); await lieu('S_conf_jour',{yaw:88,pitch:-8}); part.poussiere.want=1; await q.r({pas:1.3}); await yeux('Fermer un peu les yeux',5); }]
];
// =================================== RECUEIL
const vautours=(n=3)=>toile((x,w,h,t)=>{ x.clearRect(0,0,w,h); for(let i=0;i<n;i++){ const a=t*(.16+.03*i)+i*2.3,X=w*(.5+.30*Math.cos(a)),Y=h*(.24+.05*i+.07*Math.sin(a)),s=Math.min(w,h)*(.050-.010*i)*(1+.35*Math.sin(a)),b=Math.sin(t*1.1+i*2)*.18; x.save(); x.translate(X,Y); x.rotate(Math.sin(a+1.57)*.25); x.scale(Math.sin(a)>0?-1:1,1); x.fillStyle='#17130f'; x.globalAlpha=.86; x.beginPath(); x.moveTo(-s*1.9,-s*(.34+b)); x.quadraticCurveTo(-s*1.0,-s*(.42+b),-s*.25,-s*.05); x.quadraticCurveTo(0,-s*.16,s*.25,-s*.05); x.quadraticCurveTo(s*1.0,-s*(.42+b),s*1.9,-s*(.34+b)); for(let k=0;k<4;k++){x.lineTo(s*(1.78-.13*k),-s*(.10+b*.8)+s*.03*k);x.lineTo(s*(1.68-.13*k),-s*(.24+b*.8)+s*.03*k);} x.quadraticCurveTo(s*.6,s*.12,s*.2,s*.20); x.lineTo(s*.16,s*.46); x.lineTo(-s*.16,s*.46); x.lineTo(-s*.2,s*.20); x.quadraticCurveTo(-s*.6,s*.12,-s*1.2,-s*(.10+b*.6)); for(let k=3;k>=0;k--){x.lineTo(-s*(1.68-.13*k),-s*(.24+b*.8)+s*.03*k);x.lineTo(-s*(1.78-.13*k),-s*(.10+b*.8)+s*.03*k);} x.closePath(); x.fill(); x.restore(); } });
const avion=()=>{ let k=-.1; return toile((x,w,h,t,dt)=>{ k+=dt*.028; x.clearRect(0,0,w,h); const X=w*k*1.1,Y=h*(.20+.035*Math.sin(k*21)),s=Math.min(w,h)*.017; const g=x.createLinearGradient(X-w*.5,0,X,0); g.addColorStop(0,'#ffffff00'); g.addColorStop(1,'#ffffffb0'); x.strokeStyle=g; x.lineWidth=s*.35; x.beginPath(); for(let i=0;i<=40;i++){const q=k-.45*(1-i/40);x.lineTo(w*q*1.1,h*(.20+.035*Math.sin(q*21)));} x.stroke(); x.save(); x.translate(X,Y); x.rotate(Math.cos(k*21)*.35); x.fillStyle='#fbfbf8'; x.beginPath(); x.ellipse(0,0,s*1.5,s*.24,0,0,7); x.fill(); x.beginPath(); x.moveTo(s*.4,0); x.lineTo(-s*.5,s*1.25); x.lineTo(-s*.75,s*1.25); x.lineTo(-s*.2,0); x.lineTo(-s*.6,-s*.8); x.lineTo(-s*.8,-s*.8); x.fill(); x.beginPath(); x.moveTo(-s*1.0,0); x.lineTo(-s*1.5,-s*.55); x.lineTo(-s*1.3,0); x.fill(); x.restore(); }); };
const marche=(l='Marcher',sec=5,k=1.5)=>tenir(l,sec,pas(k));
const RE0=[
['_Exergue de l’ennui','S_rec',async q=>{ part.poussiere.want=.8; await q.r({pas:1}); await touche([[-2.2,-.12,1.75],'L’horloge arrêtée']); }],
['Lune','lune',async q=>{ const e=etoiles(90); await q.r(); await regarde(null,36,'Regarder la lune'); e(); }],
['Malédiction','S_conf_nuit',async q=>{ await touche([[-.62,.22,.92],'Le verre à vin']); set({expo:.8}); await q.st(); await q.st(); await q.r(); await tenir('Le boire quand même',4,{prog:k=>{E.to.warm=k*.4;E.to.drunk=k*.5}}); }],
['Printemps','rose',async q=>{ const f=petales(); await q.r(); await s(); set({sat:.35,expo:.85},1); f(); await attends(.6); }],
['Été cannibale','dese',async q=>{ set({warm:.7,expo:1.25}); await q.r(); await tenir('Attendre l’hiver',5,{retour:.4,prog:k=>{part.neige.want=k;E.to.warm=.7*(1-k);E.to.sat=1-k*.45;E.to.expo=1.25-k*.35}}); }],
['Vendanges','orag',async q=>{ set({sat:.85,expo:.72}); await q.st(); await q.st(); await q.r(); part.pluie.want=.7;part.pluie.speed=1; await regarde(null,30,'Regarder le ciel'); }],
['Reflet','mirr',async q=>{ set({expo:.72,sat:.7}); const f=fissures(4); f.va(.25); await q.r(); f.va(1); await tourne(160,'Se retourner'); f.fin(); }],
['Le Cheveu','H_bain',async q=>{ await touche([[1.21,.19,.90],'Le peigne']); await q.r({pas:.9}); await s(); }],
['L’Insomnie','B2_night',async q=>{ await yeux('Essayer de dormir',3); ouvre(3); await q.r(); await yeux('Essayer encore',4); }],
['Vanité','cite',async q=>{ const v=vautours(1); set({expo:.85}); await q.r(); await s(); v(); }],
['Surmoi','hall',async q=>{ set({expo:.55}); const c=coeur(.10,58); await q.r(); await tourne(220,'Chercher qui regarde'); c(); }],
['Fièvre nocturne','hote',async q=>{ set({drunk:.6,warm:.3}); await q.r(); await s(); }],
['Expatrié','S_avion',async q=>{ await touche([[-1.0,0,1.22],'Le hublot']); await lieu('ciel'); await q.st(); await lieu('gare'); await q.st(); await lieu('ariz'); await q.st(); await lieu('quai'); await q.r(); await marche('Continuer',5); }],
['Nostalgie','B1_morning',async q=>{ await second('plag'); await q.r(); await glisser('Glisser pour y retourner',Math.min(1100,W()*1.4),k=>{melange(k);E.to.warm=k*.4}); await s(); }]
];
const RE1=[
['A propos du Karma','H_cuis',async q=>{ part.vapeur.u.org.value.set(-.12,.92,-.22); part.vapeur.want=1; await touche([[-.12,.22,.87],'Le troisième café']); await q.r(); part.vapeur.want=0; set({sat:.6,expo:.85},.8); await s(); }],
['Poète','rue',async q=>{ await marche('Marcher à contre-courant',5,-1.2); await q.r(); await s(); }],
['Sombre Jasmin','ruin',async q=>{ set({sat:.8}); await q.r(); await s(); }],
['Le cumulonimbus','orag',async q=>{ set({expo:.62,sat:.7}); A.flash(); secoue(.6); part.pluie.want=1;part.pluie.speed=1; await q.r(); await regarde(null,34,'Lever la tête vers lui'); A.flash(); secoue(.9); await attends(.6); }],
['La Muse','vide',async q=>{ part.poussiere.want=1; set({expo:.8}); await q.r(); await glisser('Essayer de l’approcher',Math.min(900,W()*1.1),k=>{E.dolly=k*1.6;E.to.expo=.8+k*.5}); set({expo:.6},1); }],
['Méduse','casc',async q=>{ await q.r({pas:.9}); await s(); }],
['Inspiration','bar',async q=>{ set({drunk:.6}); await q.r(); await s(); }],
['Révolte','pili',async q=>{ await q.r(); await tenir('Lui tendre la plume',4,{prog:k=>{E.to.warm=k*.5;E.to.expo=1+k*.2}}); }],
['Invitation au Voyage','dese',async q=>{ await marche('Partir loin d’ici',5,1.8); set({warm:.6}); await q.r(); const f=calm?()=>{}:crochet((dt,t)=>{E.par.drunk=E.to.drunk=.35+.25*Math.sin(t*.8)}); set({expo:1.25}); await s(); f(); }],
['Bas les masques','thea',async q=>{ A.masque(1); await q.r(); await glisser('Ôter le masque',Math.min(700,W()),k=>A.masque(1-k)); A.masque(0); await attends(.6); }]
];
const RE2=[
['Toi et la lune','lune',async q=>{ await regarde(null,34,'Regarder la lune'); await q.r(); await s(); }],
['Idylle','fleu',async q=>{ set({warm:.5,expo:1.1}); part.poussiere.want=1; await q.r(); await tenir('Rester dans les herbes',5,{retour:0,prog:k=>{E.to.warm=.5+k*.3}}); }],
['A une amie charmante','phil',async q=>{ set({warm:.3}); await q.r(); await regarde(null,-2,'Regarder la mer'); }],
['Cœur Carioca','ruen',async q=>{ const f=coeur(.08,76); await q.r(); await s(); f(); }],
['Réveil','B2_dawn',async q=>{ E.par.lid=E.to.lid=1; await tenir('Ouvrir les yeux',3,{prog:k=>{E.par.lid=E.to.lid=1-k}}); set({warm:.4}); await q.r({pas:.9}); await s(); }],
['Vous méduse','bal',async q=>{ await q.r(); await tourne(200,'Chercher parmi les visages'); }],
['Elle traverse mon esprit','etoi',async q=>{ const f=etoiles(150); await q.r(); await glisser('Essayer de la retenir',Math.min(900,W()*1.1),k=>{ mots((w,i)=>{const v=Math.max(0,Math.min(1,k*1.6-((i*37)%60)/100));w.style.opacity=1-v;w.style.filter=`blur(${v*7}px)`;}); }); f(); }],
['For a blessed morning','B1_morning',async q=>{ part.poussiere.want=1; await q.r(); await s(); }],
['La belle du miroir','S_rec',async q=>{ await touche([[-.55,2.38,1.05],'Le miroir']); await q.r(); await s(); }],
['L’Amour Mort','neig',async q=>{ part.neige.want=.8; set({sat:.55}); await q.r(); await tenir('Fermer les yeux',4,{retour:.5,prog:k=>{E.par.lid=E.to.lid=k*.9}}); }],
['Stendhal','mern',async q=>{ await q.st(); await q.r(); await regarde(null,-22,'Se pencher sur l’eau'); }],
['À la Dérive','S_mer',async q=>{ set({houle:1}); E.lim=null; await q.r(); await tourne(140,'Se laisser dériver'); set({houle:0},1); }],
['Les amants réunis','pist',async q=>{ part.pluie.want=.5;part.pluie.speed=1; await q.r(); await s(); }],
['Au bal','bal',async q=>{ set({warm:.4}); await tourne(420,'Valser'); await q.r({pas:.9}); await s(); }],
['La lune et toi','lune',async q=>{ await q.r(); await regarde(null,36,'Regarder la lune'); }]
];
const RE3=[
['_Le jardin','jard',async q=>{ part.poussiere.want=.8; await q.r(); await marche('Entrer dans le jardin',5,1.6); }],
['Babylone','cite',async q=>{ set({warm:.4}); await q.r(); await regarde(null,22,'Chercher la tour'); }],
['Saison des pluies','riz',async q=>{ part.pluie.want=1;part.pluie.speed=1; await q.r(); await marche('Courir sous la pluie',4,2.2); }],
['Nuages','quai',async q=>{ await regarde(null,30,'Entre deux arbres'); await q.r({pas:.8}); await s(); }],
['Le bateau nuage','ciel',async q=>{ set({houle:.0}); await q.r(); await tourne(120,'Suivre le nuage'); }],
['Les jardins suspendus','S_rec',async q=>{ await q.r(); await regarde(null,40,'Lever les yeux'); }],
['Caligula','pili',async q=>{ set({warm:.3}); await q.r(); await s(); }],
['Coccinelle','como',async q=>{ part.poussiere.want=1; await q.r(); await tenir('Attendre qu’elle s’envole',4,{prog:k=>{E.to.expo=1+k*.2}}); }],
['Rio double face','ruen',async q=>{ await second('plag'); await q.r(); await glisser('Glisser pour voir l’autre face',Math.min(1000,W()*1.3),k=>melange(k)); await s(); }],
['Paradis à Janeiro','plag',async q=>{ await q.r(); set({sat:.5,expo:.8},.6); await s(); }],
['Plage','plag',async q=>{ set({warm:.4,expo:1.15}); await q.n(18); await lieu('sea'); await q.r(); await s(); }],
['Sol de Rio','sea',async q=>{ await q.st(); await q.st(); await q.r(); await tenir('Attendre que le soleil se couche',5,{retour:0,prog:k=>{E.to.expo=1-k*.45;E.to.warm=k*.6}}); }],
['Été Indien','ariz',async q=>{ set({warm:.6,expo:1.15}); await q.r(); part.pluie.want=1;part.pluie.speed=1; set({warm:0,sat:.7,expo:.8},.8); await s(); }],
['Balade Urbaine','bolo',async q=>{ await marche('Flâner un peu',5,1.6); await q.r(); await s(); }],
['Paris','cour',async q=>{ set({sat:.6}); part.pluie.want=.4;part.pluie.speed=1; await q.r(); await s(); }],
['Aveu','metro',async q=>{ await marche('Marcher à contre-courant',4,-1.2); await q.r(); await s(); }],
['Balade nocturne','tern',async q=>{ part.pluie.want=1;part.pluie.speed=1; await q.r({pas:.8}); await s(); }],
['Nuit d\'été','cham',async q=>{ set({warm:.4}); await q.r(); await s(); }],
['Fluctuat nec mergitur','epav',async q=>{ await q.r(); await regarde(null,-8,'Écouter la mer'); }]
];
const RE4=[
['_Exergue de l’ivresse','bar',async q=>{ await q.r(); await s(); }],
['Espoir','plag',async q=>{ set({warm:.4,expo:1.1}); await q.r({pas:1}); await s(); }],
['L’ivrogne','bar',async q=>{ await touche([[-.16,.42,1.06],'Le premier verre']); set({drunk:.5,warm:.4}); await q.r(); set({drunk:0,warm:0,sat:.6},.6); await s(); }],
['Alcools','dine',async q=>{ set({drunk:.4,warm:.3}); await q.r(); await s(); }],
['Épiphanie','bal',async q=>{ await tourne(180,'Errer parmi les fous'); await q.r(); await s(); }],
['Roof Bar','roof',async q=>{ await regarde(null,24,'Regarder le ciel'); await q.r(); await s(); }],
['CaipiVodka','bar',async q=>{ await touche([[.14,.55,1.06],'Caipivodka']); set({drunk:.3,warm:.3}); await q.n(17); await lieu('ruen'); set({drunk:.7,warm:.5}); await q.r(); set({drunk:0,warm:0,sat:.55},.5); await s(); }],
['Hypocrisie','bal',async q=>{ set({expo:.8}); A.masque(1); await q.r(); await glisser('Montrer son visage',Math.min(700,W()),k=>A.masque(1-k)); A.masque(0); await attends(.5); }],
['La Dormeuse','B2_night',async q=>{ await q.r({pas:.7}); await s(); }],
['Le Jardin','ruin',async q=>{ set({expo:.62,sat:.8}); const f=petales(); await q.r(); await s(); f(); }],
['Fatigue','B1_night',async q=>{ set({lid:.35,blur:.6}); await q.r(); await tenir('Garder les yeux ouverts',4,{retour:1.2,prog:k=>{E.par.lid=E.to.lid=.55*(1-k)}}); }],
['Le lecteur','lect',async q=>{ set({expo:.7}); part.poussiere.want=1; await q.r(); await glisser('Tourner la page',Math.min(600,W()*.8),k=>{E.to.expo=.7+Math.sin(k*3.14)*.35}); }],
['Entracte','thea',async q=>{ await q.st(); await lieu('ruen'); set({sat:.8}); await q.st(); await q.st(); await q.st(); await q.st(); await lieu('sea'); set({warm:.4,sat:1}); await q.r(); await s(); }],
['Crise de foie','clic',async q=>{ set({drunk:.4,expo:.85}); await q.r(); await s(); }],
['_Exergue de fin','clic',async q=>{ await q.r(); await s(); }]
];
const RE5=[
['_Exergue de la révolution','S_rec',async q=>{ await touche([[2.25,-.35,1.15],'César']); await q.r({pas:1}); await s(); }],
['Tabou','etoi',async q=>{ const f=etoiles(120); await q.r(); await regarde(null,40,'Lever les yeux'); f(); }],
['Miroir Miroir','mirr',async q=>{ await q.r(); await s(); }],
['Souvenirs','pont',async q=>{ part.neige.want=.4; await marche('Suivre le fleuve',5); await q.r(); await s(); }],
['Solitude','phil',async q=>{ const a=avion(); await q.r(); await tenir('Faire signe à l’avion',4,{retour:.6}); a(); }],
['Man in the moon','lune',async q=>{ const e=etoiles(70); await q.r(); await regarde(null,36,'Look for him'); e(); }],
['Exile','S_mer',async q=>{ set({houle:1}); E.lim=null; await q.r(); await tourne(120,'Prendre la mer'); set({houle:0},1); }],
['Le Menteur','dese',async q=>{ A.masque(1); await q.r(); A.masque(0); await s(); }],
['Hors le siècle','hall',async q=>{ set({sat:.4,expo:.8}); await q.r(); const h=A.horloge(); await tenir('Attendre un autre siècle',5,{retour:0,prog:k=>h(k)}); h(null); }],
['L’Etranger','pili',async q=>{ await q.r(); await s(); }],
['Hubris','jard',async q=>{ const v=vautours(1); set({expo:.8,sat:.75}); await q.r(); v(); set({expo:1.15,sat:1.1,warm:.4},.7); await s(); }],
['Lassitude','metro',async q=>{ set({sat:.4}); await q.r(); await s(); }],
['Je demi vie','B1_dark',async q=>{ const h=A.horloge(); set({lid:.25}); await q.r(); await tenir('Courir contre la montre',5,{retour:.8,prog:k=>h(k)}); h(null); ouvre(); }],
['Demi vivre','lune',async q=>{ await q.r(); await second('sea'); await glisser('Glisser jusqu’au matin',Math.min(1200,W()*1.5),k=>{melange(k);E.to.warm=k*.4}); await s(); }]
];
return { mtl:MTL, tou:[ITA,PIE,MUE,PIZ,ACO], tv:[LON,SYM,CLO,BAC,MEM,ACA], adt:[MUS,FLA,BUR,CHA], conf:[BON,FIS,ENF,VER,SAN], rec:[RE0,RE1,RE2,RE3,RE4,RE5] };
}
