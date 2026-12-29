// Moteur : chaque lieu est une peinture à 360° posée sur un relief (carte de profondeur).
import * as THREE from 'three';

const NOISE = `
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n2(p)*.55+n2(p*2.1+3.)*.28+n2(p*4.3+7.)*.17;}`;

const VS = `
uniform sampler2D dmap; uniform float flat_; varying vec2 vUv; varying float vD;
void main(){ vUv=uv; float e=texture2D(dmap,vec2(uv.x,uv.y)).r; float d=.25*exp(e*5.0752); d=min(d,30.); d=mix(d,12.,flat_); vD=d;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position*d,1.); }`;

const FS = `
precision highp float; varying vec2 vUv; varying float vD;
uniform sampler2D map,map2; uniform float t,show,blur,mix2,wet,warm,expo,lid,sat,drunk,wipe,houle,cote,ivre,souffle; uniform vec2 res; uniform vec3 tint;
${NOISE}
#ifdef CAVE
uniform sampler2D vide,ids; uniform float pris[48]; uniform float brille[48]; uniform vec2 bande;
#endif
#if defined(HERBE)||defined(LAC)
uniform sampler2D ids;
#endif
vec3 lire(vec2 uv,float b){ vec3 c=texture2D(map,uv,b).rgb;
#ifdef CAVE
  vec2 bu=vec2(uv.x,(uv.y-bande.x)/(bande.y-bande.x));           // les bouteilles que l'on prend, et la place vide qu'elles laissent
  if(bu.y>0.&&bu.y<1.){ vec4 m=texture2D(ids,bu); int k=int(m.r*51.+.5); if(k>0){ k=k-1; c=mix(c,texture2D(vide,bu,b).rgb,m.g*pris[k]); float l=brille[k]*m.b*(1.-pris[k]); c+=l*(c*1.5+vec3(.15,.095,.045)); } }
#endif
  return c; }
void main(){
  vec2 q=vec2(vUv.x*2.,vUv.y);
  float st=floor(t*5.);                                   // la peinture respire, image par image
  vec2 wob=(vec2(n2(q*46.+st*3.7),n2(q*46.+19.+st*2.3))-.5)*.0011;
  wob+=(vec2(fbm(q*9.+t*.35),fbm(q*9.+31.-t*.3))-.5)*wet*.05;
  wob+=(vec2(n2(q*3.+t*.2),n2(q*3.+11.))-.5)*drunk*.03;
  if(houle>.001){ float bas=.5-vUv.y; float m=smoothstep(.004,.03,bas)*(1.-smoothstep(.17,.25,bas))*houle; if(cote>.5){ float la=max(.004,bas*3.14159),lo=(vUv.x-.5)*6.28318,rr=1.85/tan(la); vec2 pp=vec2(sin(lo),cos(lo))*rr; float rv=-3.6+(pp.y>0.?.0034:.0010)*pp.y*pp.y; m*=smoothstep(-.1,1.2,rv-pp.x)*.8; } 
#ifdef LAC
    m=(smoothstep(.004,.02,bas)*(1.-.65*smoothstep(.10,.30,bas)))*houle*texture2D(ids,vUv).g;
#endif
    vec2 g=vec2(q.x*(26.+60.*(1.-bas*3.)),bas*150.); wob+=vec2(n2(g+vec2(t*.5,-t*1.1))-.5,(n2(g*.6+vec2(-t*.4,-t*.9)+7.)-.5)*1.4)*m*(.0018+bas*.018); }
#ifdef HERBE
  { float hb=texture2D(ids,vUv).g; float raf=n2(q*2.4+vec2(t*.21,t*.04)); wob+=vec2(sin(t*1.2+q.x*37.+raf*6.)*.6+(raf-.5)*2.4,sin(t*1.05)*.55+sin(t*.8+q.x*23.)*.15)*hb*.0050*souffle; } // le vent dans l'herbe, et la pièce qui respire
#endif
  vec2 uv=vUv+vec2(wob.x*.5,wob.y);
  float edge=fbm(vec2(vUv.x*22.,vUv.y*7.)+fbm(q*5.)*3.);  // les coups de pinceau de la transition
  float k=show*1.35-edge; float a=smoothstep(0.,.10,k);
  if(a<.004) discard;
  float b=blur+(1.-smoothstep(0.,.5,k))*4.5*step(show,.999)+wet*2.;
  vec3 c=lire(uv,b);
  if(ivre>.01){ vec2 o=vec2(sin(t*.53)*.0070+sin(t*.29)*.0034,sin(t*.41)*.0038)*ivre; c=mix(c,lire(uv+o,b+ivre*.7),.46*min(1.,ivre*2.)); }
  if(mix2>.001){ float e2=fbm(vec2(vUv.x*14.,vUv.y*9.)+2.); float m=smoothstep(0.,.25,mix2*1.25-e2); c=mix(c,texture2D(map2,uv,b).rgb,m); }
  float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,sat);
  c=mix(c,c*vec3(1.16,1.0,.80)+vec3(.035,.012,0.),warm);
  c=mix(c,vec3(.05,.20,.27)+c*vec3(.35,.62,.70),wet*.8);
  c*=tint*expo;
  vec2 s=gl_FragCoord.xy/res; vec2 v=s-.5; 
  c*=1.-dot(v,v)*.62;
  float weave=.5+.25*(sin(gl_FragCoord.x*1.9)+sin(gl_FragCoord.y*1.9)); c*=.975+.045*weave*n2(gl_FragCoord.xy*.35);
  if(lid>.001){ float y=abs(v.y)*2.; float curve=1.02-lid*1.12-v.x*v.x*.9*lid; c*=1.-smoothstep(curve,curve+.16,y); }
  gl_FragColor=vec4(c,a);
}`;

const PLUS={S_cave:'CAVE',S_herbe:'HERBE',S_lac:'LAC'}; // deux lieux ont une carte en plus : qui est bouteille, qui est herbe
export class Engine {
  constructor(canvas){
    this.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
    this.r.autoClear=false; this.r.outputColorSpace=THREE.LinearSRGBColorSpace;
    this.scene=new THREE.Scene(); this.fx=new THREE.Scene();
    this.cam=new THREE.PerspectiveCamera(62,1,.05,80); this.cam.rotation.order='YXZ';
    this.yaw=0;this.pitch=0;this.vy=0;this.vp=0; this.pos=new THREE.Vector3(); this.base=new THREE.Vector3(); this.lim=null; this.stiff=0; this.sway=new THREE.Vector2(); this.swayT=new THREE.Vector2();
    this.par={wet:0,warm:0,expo:1,lid:0,sat:1,drunk:0,blur:0,houle:0,cote:0,ivre:0,souffle:0}; this.pris=new Float32Array(48); this.brille=new Float32Array(48); this.vac=1; this.bande=new THREE.Vector2(0,1); this.to={...this.par}; this.sp={}; this.shake=0; this.roll=0; this.t=0; this.maxTex=Math.min(this.r.capabilities.maxTextureSize, Math.min(screen.width,screen.height)<560?4096:8192);
    this.geo=this.sphere(300,150); this.cache=new Map(); this.A=null; this.B=null; this.tweens=[]; this.hooks=[];
    const px=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1); px.needsUpdate=true; this.px=px;
    this.resize(); addEventListener('resize',()=>this.resize());
  }
  sphere(w,h){ const g=new THREE.BufferGeometry(),p=[],u=[],ix=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const a=(i/w-.5)*Math.PI*2,b=(.5-j/h)*Math.PI;p.push(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));u.push(i/w,1-j/h);}
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,b=a+w+1;ix.push(a,b,a+1,b,b+1,a+1);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);return g; }
  resize(){ const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,w*h>1.6e6?1.25:1.6); this.r.setPixelRatio(d); this.r.setSize(w,h,false); this.cam.aspect=w/h; this.fov0=this.cam.fov=w<h?76:w/h>1.9?56:62; this.cam.updateProjectionMatrix(); this.res=new THREE.Vector2(w*d,h*d); }
  async tex(url,big,onp){
    const rs=await fetch(url); if(!rs.ok) throw Error(url); let bl;
    if(onp&&rs.body){ const rd=rs.body.getReader(),ch=[]; for(;;){const {done,value}=await rd.read(); if(done)break; ch.push(value); onp(value.length);} bl=new Blob(ch,{type:'image/webp'}); } else bl=await rs.blob();
    let bmp=await createImageBitmap(bl,{imageOrientation:'flipY'});
    if(bmp.width>this.maxTex) { const b2=await createImageBitmap(bmp,{resizeWidth:this.maxTex,resizeHeight:Math.round(bmp.height*this.maxTex/bmp.width),resizeQuality:'high'}); bmp.close(); bmp=b2; }
    const t=new THREE.Texture(bmp); t.flipY=false; t.wrapS=THREE.RepeatWrapping; t.colorSpace=THREE.NoColorSpace;
    if(big){t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=Math.min(4,this.r.capabilities.getMaxAnisotropy());}else{t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;}
    t.needsUpdate=true; return t; }
  load(name,onp){ // garde quelques peintures en mémoire, libère les plus anciennes
    let e=this.cache.get(name);
    if(!e){ e={p:Promise.all([this.tex(`img/${name}.webp`,true,onp),this.tex(`img/${name}.d.png`,false),...(PLUS[name]?[this.tex(`img/${name}.i.png`,false),PLUS[name]==='CAVE'?this.tex(`img/${name}_vide.webp`,true):null]:[])]).then(([m,d,i,v])=>{e.m=m;e.d=d;e.i=i;e.v=v;e.def=PLUS[name]; if(i&&v)i.minFilter=i.magFilter=THREE.NearestFilter;this.r.initTexture(m);return e;})}; e.p.catch(()=>this.cache.delete(name)); this.cache.set(name,e); }
    else { this.cache.delete(name); this.cache.set(name,e); }
    const max=this.maxTex<=4096?4:6; for(const [k,v] of this.cache){ if(this.cache.size<=max)break; if(v.m&&v.m!==this.A?.u.map.value&&v.m!==this.B?.u.map.value&&v.m!==this.A?.u.map2.value&&v.m!==this.B?.u.map2.value){v.m.source.data.close?.();v.m.dispose();v.d.dispose();v.i?.dispose();v.v?.dispose();this.cache.delete(k);} }
    return e.p; }
  mesh(e,pos){ const P=this.par,u={map:{value:e.m},map2:{value:this.px},dmap:{value:e.d},flat_:{value:0},t:{value:0},show:{value:1},mix2:{value:0},res:{value:this.res},tint:{value:new THREE.Color(1,1,1)},wipe:{value:0}};
    for(const k in P)u[k]={value:P[k]};
    if(e.i)u.ids={value:e.i}; if(e.v)Object.assign(u,{vide:{value:e.v},pris:{value:this.pris},brille:{value:this.brille},bande:{value:this.bande}});
    const m=new THREE.Mesh(this.geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,transparent:true,defines:e.def?{[e.def]:1}:{}})); m.frustumCulled=false; m.position.copy(pos); m.u=u; return m; }
  tween(dur,f,ease=x=>x*x*(3-2*x)){ return new Promise(ok=>this.tweens.push({t:0,dur,f,ease,ok})); }
  // passe d'une peinture à une autre ; walk = déplacement réel dans la maison
  async go(name,{pos=[0,0,0],yaw,pitch,dur=2.2,walk=false,lim=null,instant=false}={}){
    const tk=this.tk=(this.tk||0)+1; const e=await this.load(name); if(tk!==this.tk) return false; const P=new THREE.Vector3(pos[0],pos[2],-pos[1]);
    if(this.B){ this.drop(this.A); this.A=this.B; this.A.u.show.value=1; this.B=null; }
    const b=this.mesh(e,P); this.B=b; this.name=name; this.lim=null; this.vy=this.vp=0;
    if(!this.A||instant){ this.drop(this.A); this.A=b; this.B=null; this.base.copy(P); if(yaw!=null)this.yaw=yaw; if(pitch!=null)this.pitch=pitch; this.lim=lim; return true; }
    const p0=this.base.clone(),y0=this.yaw,q0=this.pitch; let y1=yaw??y0; y1=y0+Math.atan2(Math.sin(y1-y0),Math.cos(y1-y0)); const q1=pitch??q0;
    b.u.show.value=0;
    if(walk) await this.tween(dur,k=>{ this.base.lerpVectors(p0,P,k); this.yaw=y0+(y1-y0)*k; this.pitch=q0+(q1-q0)*k; this.bob=Math.sin(k*Math.PI*4)*.018*Math.sin(k*Math.PI); b.u.show.value=Math.max(0,Math.min(1,(k-.28)/.5)); });
    else { // la vue tourne et plonge vers la nouvelle peinture
      b.position.copy(p0); const f=new THREE.Vector3(-Math.sin(y0),0,-Math.cos(y0)).multiplyScalar(.35);
      await this.tween(dur,k=>{ b.u.show.value=k; this.A&&this.A!==b&&this.A.position.copy(p0).addScaledVector(f,-k); this.yaw=y0+(y1-y0)*k; this.pitch=q0+(q1-q0)*k; }); 
      b.position.copy(P); this.base.copy(P); }
    if(this.B===b){ this.drop(this.A); this.A=b; this.B=null; b.u.show.value=1; } this.lim=lim; return true; }
  async second(name){ const e=await this.load(name); if(this.A){this.A.u.map2.value=e.m;this.A.u.mix2.value=0;} }
  drop(m){ if(m){this.scene.remove(m);m.material.dispose();} }
  set(o,speed=1.6){ for(const k in o){this.to[k]=o[k];this.sp[k]=speed;} }
  turn(dy,dp){ const s=this.stiff?1-this.stiff:1; this.vy+=dy*s; this.vp+=dp*s; }
  async lookAt(yaw,pitch,dur=1.6){ const y0=this.yaw,p0=this.pitch,y1=y0+Math.atan2(Math.sin(yaw-y0),Math.cos(yaw-y0)); this.vy=this.vp=0; await this.tween(dur,k=>{this.yaw=y0+(y1-y0)*k;this.pitch=p0+(pitch-p0)*k;}); }
  dirTo(p){ const v=new THREE.Vector3(p[0],p[2],-p[1]).sub(this.base); return {yaw:Math.atan2(-v.x,-v.z),pitch:Math.atan2(v.y,Math.hypot(v.x,v.z))}; }
  project(p){ const v=new THREE.Vector3(p[0],p[2],-p[1]).project(this.cam); return {x:(v.x*.5+.5)*innerWidth,y:(-v.y*.5+.5)*innerHeight,ok:new THREE.Vector3(p[0],p[2],-p[1]).applyMatrix4(this.cam.matrixWorldInverse).z<-.05&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05}; }
  frame(dt){ this.t+=dt; const T=this.t;
    for(const w of this.tweens.slice()){ w.t+=dt; const k=Math.min(1,w.t/w.dur); w.f(w.ease(k)); if(k>=1){this.tweens.splice(this.tweens.indexOf(w),1);w.ok();} }
    for(const k in this.to){ const s=this.sp[k]||1.6; this.par[k]+=(this.to[k]-this.par[k])*(1-Math.exp(-dt*s)); }
    this.yaw+=this.vy*dt; this.pitch+=this.vp*dt; const f=Math.exp(-dt*5.5); this.vy*=f; this.vp*=f;
    if(this.lim){ const L=this.lim,dy=Math.atan2(Math.sin(this.yaw-L.yaw),Math.cos(this.yaw-L.yaw)); if(Math.abs(dy)>L.dy)this.yaw-=(dy-Math.sign(dy)*L.dy)*(1-Math.exp(-dt*7)); const dp=this.pitch-L.pitch; if(Math.abs(dp)>L.dp)this.pitch-=(dp-Math.sign(dp)*L.dp)*(1-Math.exp(-dt*7)); }
    this.pitch=Math.max(-1.35,Math.min(1.45,this.pitch)); this.sway.lerp(this.swayT,1-Math.exp(-dt*2.5));
    const c=this.cam,ry=new THREE.Vector3(Math.cos(this.yaw),0,-Math.sin(this.yaw)); c.position.copy(this.base).addScaledVector(ry,this.sway.x*.07+Math.sin(T*.31)*.012); c.position.y+=this.sway.y*.035+Math.sin(T*.9)*.006+(this.bob||0);
    c.position.addScaledVector(new THREE.Vector3(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),this.dolly||0);
    this.shake*=Math.exp(-dt*4); c.rotation.set(this.pitch+(Math.random()-.5)*this.shake*.05,this.yaw+(Math.random()-.5)*this.shake*.05,this.roll+Math.sin(T*.23)*.004+Math.sin(T*.47)*.050*this.par.ivre); { const f=this.fov0*(1+Math.sin(T*1.05)*.011*this.par.souffle); if(Math.abs(f-c.fov)>.001){c.fov=f;c.updateProjectionMatrix();} } c.updateMatrixWorld();
    const R=this.r; R.setClearColor(0x07090b,1); R.clear();
    for(const m of [this.A,this.B]) if(m){ for(const k in this.par)m.u[k].value=this.par[k]; m.u.expo.value*=this.vac; m.u.t.value=T; m.u.res.value=this.res; this.scene.add(m); R.clearDepth(); R.render(this.scene,c); this.scene.remove(m); }
    for(const h of this.hooks)h(dt,T); R.clearDepth(); R.render(this.fx,c); }
}

// Particules et petits objets vivants
const VP=`attribute vec4 s; uniform float t,mode,amt,size,fall; uniform vec3 org; varying float a; varying float k;
void main(){ vec3 p; k=s.w; a=amt;
 if(mode<.5){ p=(s.xyz-.5)*vec3(5.,3.,5.)+vec3(sin(t*.13+s.w*40.),sin(t*.1+s.x*30.),cos(t*.11+s.y*30.))*.35; a*=.25+.75*pow(.5+.5*sin(t*.5+s.w*60.),3.); }
 else if(mode<1.5){ p=vec3((s.x-.5)*16.,mod(s.y*7.-t*(.55+s.w*.7),7.)-2.4,(s.z-.5)*16.); p.x+=sin(t*.7+s.w*30.)*.4+t*0.; p.xz+=vec2(sin(t*.25),cos(t*.2))*.6; a*=.95; }
 else { float l=fract(s.x+t*.06*(1.+s.y*.5)); p=org+vec3(sin(l*5.+s.z*9.+t*.4)*.07*l*(1.+l*2.),l*.95,cos(l*4.+s.w*9.+t*.3)*.05*l*(1.+l)); a*=smoothstep(0.,.08,l)*(1.-l)*.16; k=l; }
 vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float z=max(.35,-m.z); gl_PointSize=(mode>1.5?size*(.35+k*1.7):size*(.4+k))/z; }`;
const FP=`precision highp float; uniform vec3 col; uniform float mode; varying float a; varying float k; void main(){ vec2 q=gl_PointCoord-.5; float r=length(q*vec2(1.,mode>.5&&mode<1.5?1.15:1.)); float d=mode>1.5?exp(-r*r*14.):smoothstep(.5,mode<.5?0.:.18,r); if(d*a<.004)discard; gl_FragColor=vec4(col,d*a); }`;
export function particles(E,mode,n,o){ const g=new THREE.BufferGeometry(),s=new Float32Array(n*4).map(()=>Math.random()); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute('s',new THREE.BufferAttribute(s,4));
  const u={t:{value:0},mode:{value:mode},amt:{value:0},size:{value:o.size*E.res.y/900},fall:{value:1},org:{value:new THREE.Vector3()},col:{value:new THREE.Color(o.col)}};
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:u,vertexShader:VP,fragmentShader:FP,transparent:true,depthTest:false,depthWrite:false})); m.frustumCulled=false; E.fx.add(m); m.want=0;
  E.hooks.push((dt,T)=>{u.t.value=T; u.amt.value+=(m.want-u.amt.value)*(1-Math.exp(-dt*1.4)); m.visible=u.amt.value>.004; if(!o.world)m.position.copy(E.base);}); m.u=u; return m; }
export function rain(E,n=900){ const g=new THREE.BufferGeometry(),p=new Float32Array(n*6),s=new Float32Array(n*8); for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random(),Math.random()];s.set(a,i*8);s.set(a,i*8+4);p[i*6+3]=1;} g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,4));
  const u={t:{value:0},len:{value:.03},amt:{value:0}}; const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,vertexShader:`attribute vec4 s;uniform float t,len;varying float a;void main(){vec3 p=vec3((s.x-.5)*12.,mod(s.y*8.-t*(6.5+s.w*2.),8.)-2.5+position.x*len*(1.+s.w),(s.z-.5)*12.);a=.25+.75*s.w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`precision highp float;uniform float amt;varying float a;void main(){gl_FragColor=vec4(.82,.90,1.,a*amt*.62);}`})); m.frustumCulled=false; E.fx.add(m); m.want=0; m.speed=0; m.sp=0; let T=0;
  E.hooks.push(dt=>{ m.sp+=(m.speed-m.sp)*(1-Math.exp(-dt*1.2)); T+=dt*m.sp; u.t.value=T; u.len.value=.025+.34*m.sp; u.amt.value+=(m.want-u.amt.value)*(1-Math.exp(-dt*2)); m.visible=u.amt.value>.004; m.position.copy(E.base);}); return m; }
export async function plane(E,url,size,o={}){ const t=await new THREE.TextureLoader().loadAsync(url); t.colorSpace=THREE.NoColorSpace; const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size*(o.ratio||1)),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,color:0xffffff,toneMapped:false})); m.visible=false; E.fx.add(m); return m; }
export { THREE };
