import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {NYAWA,BIJAK,GARANG,CANGKUNG,ROOM,MOVE,CAM,FIGHT,ATTACKS,COMBO,HOLD,CROWD,ROLES,LIFE,PLAYER_PROFILE,PICK,THROW,WEAPONS,RAGE,FINISH,GANG,ORDERS,LIGHT,LIFT} from './tuning.js';
import * as area from './kawasan.js';
import {createItems} from './items.js';
import {Gang} from './gang.js';
import {Life,happened} from './life.js';
import {CombatDirector} from './director.js';
import {createSound} from './sound.js';
import {createDebug} from './debug.js';
import {createHome} from './home.js';
import {createTema} from './tema.js';
import {createMission} from './misi.js';
import {createMission2} from './misi2.js';
import {createMission3} from './misi3.js';
import {createMission4} from './misi4.js';
import {createBandar} from './bandar.js';
import {awamJalan} from './awam.js';
import {createLompat,klipTerbang,LOMPAT} from './lompat.js';
import {createTangkap} from './tangkap.js';
import {createBayang} from './bayang.js';
const $=i=>document.getElementById(i),{clamp,damp,lerp}=THREE.MathUtils,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const NAMES=['Jeb','Kai','Bob'];

// ---------- renderer: draws small like a PS2, then stretches to the screen
const r=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});r.outputColorSpace=THREE.LinearSRGBColorSpace;r.autoClear=false;
const rt=new THREE.WebGLRenderTarget(640,448,{stencilBuffer:true,samples:0});
const post=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:rt.texture},on:{value:1},gain:{value:1},rage:{value:0},px:{value:new THREE.Vector2},time:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float on,time,gain,rage;uniform vec2 px;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec3 c=texture2D(t,u).rgb;if(on>.5){
  c=mix(c,texture2D(t,u+vec2(0.,.5/px.y)).rgb,.5); // interlace flicker filter
  vec3 b=texture2D(t,u+2.5/px).rgb+texture2D(t,u-2.5/px).rgb+texture2D(t,u+vec2(2.5,-2.5)/px).rgb+texture2D(t,u+vec2(-2.5,2.5)/px).rgb;
  c+=max(b*.25-.5,0.)*.35;
  c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.88)*vec3(1.05,1.0,.88);c=(c-.5)*1.08+.49;
  vec2 g=floor(u*px);c+=(h(g+floor(time*24.))-.5)*.045;
  float d=mod(g.x+g.y*2.,4.)/4.-.375;c=floor(c*31.+.5+d)/31.; // 16-bit colour with dither
  c*=1.-.24*pow(length(u-.5)*1.25,2.4);}
  c=pow(max(c,0.),vec3(1./gain));c=mix(c,vec3(c.r+.12,c.g*.45,c.b*.4),rage*smoothstep(.28,.75,length(u-.5)));
  gl_FragColor=vec4(c,1.);}`});
const pScene=new THREE.Scene,pCam=new THREE.Camera;const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),post);quad.frustumCulled=false;pScene.add(quad);
const scene=new THREE.Scene,cam=new THREE.PerspectiveCamera(CAM.fov,1,.2,60);
// always landscape: a phone held upright gets the picture turned on its side, a tall desktop window gets bars
let lukisSemula=true,paused=false;let SW=1,SH=1,turned=false,ox=0,oy=0,big=null;
// the fight is drawn at PS2 size and the browser stretches it; only the home picture gets a sharper canvas
const fit=h=>{if(big!==h){big=h;size()}};
const local=e=>turned?[e.clientY,innerWidth-e.clientX]:[e.clientX-ox,e.clientY-oy];
function size(){const vw=innerWidth,vh=innerHeight,tall=vh>vw;turned=tall&&matchMedia('(pointer:coarse)').matches;ox=oy=0;
 if(turned){SW=vh;SH=vw}else if(tall){SW=vw;SH=Math.round(vw*9/16);oy=(vh-SH)>>1}else{SW=vw;SH=vh}
 const g=$('stage');g.style.width=SW+'px';g.style.height=SH+'px';g.style.transform=turned?`translate(${vw}px,0) rotate(90deg)`:`translate(${ox}px,${oy}px)`;g.classList.toggle('low',SH<460);safe();
 const w=SW,h=SH,k=post.uniforms.on.value>.5?Math.sqrt(640*448/(w*h)):Math.min(devicePixelRatio,2);const W=Math.round(w*k),H=Math.round(h*k);r.setPixelRatio(1);if(big){const q=Math.min(devicePixelRatio,1.5);r.setSize(Math.round(w*q),Math.round(h*q),false)}else r.setSize(W,H,false);rt.setSize(W,H);post.uniforms.px.value.set(W,H);cam.setViewOffset(w,h,w*.035,0,w,h);cam.updateProjectionMatrix();lukisSemula=true}
// the picture runs under the camera hole; only the controls step aside (--sl, --sr). A turned stage has its left edge at the top of the phone
const hole=document.createElement('div');hole.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';document.body.append(hole);
function safe(){const c=getComputedStyle(hole),g=$('stage').style;g.setProperty('--sl',turned?c.paddingTop:c.paddingLeft);g.setProperty('--sr',turned?c.paddingBottom:c.paddingRight)}
addEventListener('resize',size);size();

// ---------- lighting worked out per vertex, like the hardware did
const LIT=area.LIT;
// rival: swaps the vest quarter of the texture for the other gang's, darkens the trousers, turns red cloth yellow
const charMat=(map,vest,rival)=>new THREE.ShaderMaterial({uniforms:{map:{value:map},v2:{value:vest},rv:{value:rival},flash:{value:0},sw:{value:V()},rim:{value:V()},tint:{value:0},...area.UNI},
 vertexShader:`#include <common>
 #include <skinning_pars_vertex>
 varying vec2 u;varying vec3 l,rm;uniform vec3 sw,rim;${LIT}
 void main(){u=uv;
 #include <beginnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 vec4 w=modelMatrix*vec4(transformed,1.);w.xyz+=sw*step(.5,uv.y)*step(uv.x,.5)*(1.-smoothstep(.98,1.22,position.y)); // loose hem of the vest
 vec3 N=normalize(mat3(modelMatrix)*objectNormal);l=lit(N,w.xyz);rm=rim*pow(1.-abs(dot(N,normalize(cameraPosition-w.xyz))),2.2)*smoothstep(-.5,.6,N.y+.3);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec2 u;varying vec3 l,rm;uniform sampler2D map,v2;uniform float rv,flash,tint;void main(){vec3 c=texture2D(map,u).rgb;
 if(rv>.5){if(u.y>.5&&u.x<.5)c=texture2D(v2,vec2(u.x*2.,u.y*2.-1.)).rgb;else if(u.y>.5&&c.r>c.g*2.2)c=c.rrg*vec3(1.35,1.1,.8);else if(u.x<.5&&c.b>=c.r*.95)c*=.62;}
 c*=l*(1.+flash);gl_FragColor=vec4(mix(c,c*vec3(1.5,.7,.6)+vec3(.05,0.,0.),tint)+rm,1.);}`});
const shadowMat=new THREE.ShaderMaterial({uniforms:{...area.UNI},transparent:true,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp,side:THREE.DoubleSide,
 vertexShader:`#include <common>
 varying float dk;${area.CAST}
 #include <skinning_pars_vertex>
 void main(){
 #include <skinbase_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 vec4 w=modelMatrix*vec4(transformed,1.);vec4 q=cast4(w.xyz,modelMatrix[3].xyz);w.xyz=q.xyz;dk=q.w;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:'varying float dk;void main(){gl_FragColor=vec4(0.,0.,0.,dk);}'});

area.build(scene,r);

// ---------- two-bone reach, used to pin feet to the floor and hands to an opponent
const _a=V(),_b=V(),_c=V(),_t=V(),_x=V(),_y=V(),_z=V(),_q=new THREE.Quaternion,_p=new THREE.Quaternion,_o=new THREE.Quaternion;
const turnBone=(b,q)=>{b.parent.getWorldQuaternion(_p);_o.copy(_p).invert().multiply(q).multiply(_p);b.quaternion.premultiply(_o);b.updateMatrixWorld(true)};
const at=(b,v)=>v.setFromMatrixPosition(b.matrixWorld),_ra=new THREE.Quaternion,_rb=new THREE.Quaternion,_ra2=new THREE.Quaternion,_rt=V();
// turn a bone so that its child lies in the given direction
const aimBone=(b,c,x,y,z)=>{at(b,_a);at(c,_b);turnBone(b,_q.setFromUnitVectors(_b.sub(_a).normalize(),_c.set(x,y,z).normalize()))};
function reach(A,B,C,target,w,pole){if(w<.01)return;if(w<.995){const a=_ra.copy(A.quaternion),b=_rb.copy(B.quaternion),t=_rt.copy(target);reach(A,B,C,t,1,pole);A.quaternion.slerpQuaternions(a,_ra2.copy(A.quaternion),w);B.quaternion.slerpQuaternions(b,_ra2.copy(B.quaternion),w);A.updateMatrixWorld(true);return}
 at(A,_a);at(B,_b);at(C,_c);_t.copy(target);
 const ab=_a.distanceTo(_b),bc=_b.distanceTo(_c),d=clamp(_a.distanceTo(_t),Math.abs(ab-bc)+.01,(ab+bc)*.998),ac=_a.distanceTo(_c);
 const ang=(p,q,s)=>Math.acos(clamp((p*p+q*q-s*s)/(2*p*q),-1,1));
 _x.copy(_c).sub(_a);_y.copy(_b).sub(_a);_z.crossVectors(_x,_y);if(pole){_y.copy(pole);_z.crossVectors(_x,_y)}if(_z.lengthSq()<1e-8)return;_z.normalize();
 const n=_z.clone();turnBone(A,_q.setFromAxisAngle(n,ang(ab,d,bc)-ang(ab,ac,bc)));turnBone(B,_q.setFromAxisAngle(n,ang(ab,bc,d)-ang(ab,bc,ac)));
 at(C,_c);turnBone(A,_q.setFromUnitVectors(_x.copy(_c).sub(_a).normalize(),_y.copy(_t).sub(_a).normalize()))}

// ---------- health ring on the floor: an arc that shortens and goes from green to red. White edge = player, blue edge = friend
const ringGeo=new THREE.PlaneGeometry(1.24,1.24).rotateX(-Math.PI/2),ringMat=kind=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{hp:{value:1},kind:{value:kind},glow:{value:0},ko:{value:0}},
 vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;uniform float hp,kind,glow,ko;void main(){float r=length(p),a=atan(p.x,-p.y)/6.28318+.5;float w=smoothstep(.40,.415,r)*(1.-smoothstep(.485,.5,r)),e=smoothstep(.52,.535,r)*(1.-smoothstep(.565,.58,r))*step(.5,kind);
 vec3 c=mix(mix(vec3(.85,.12,.06),vec3(.92,.72,.1),smoothstep(.1,.5,hp)),vec3(.25,.75,.2),smoothstep(.5,.9,hp));float on=step(a,hp);
 vec3 edge=kind>1.5?vec3(.35,.62,1.):vec3(.95,.92,.8);edge=mix(edge,vec3(1.,.25,.08),glow);if(kind<.5)c=mix(c,vec3(1.,.12,.03),glow);if(ko>.5){c=vec3(1.);}
 gl_FragColor=vec4(mix(mix(vec3(.05),c,on),edge,e),max(w*mix(.45,.9,on),e*mix(.6,1.,max(glow,ko-.5)))*${area.NIGHT.ring.toFixed(2)});}`});

// ---------- fighters
let proto,clips,maps,vest2;const all=[];let player,time=0,kos=0,foesOn=true,lullT=0;const director=new CombatDirector;
const LOCO=['idle','guard','walk','walkn','walkb','run','stl','str','back','hurt','batg'],GEST=['look','nerv','neck','arms','dust'],ONE=[...new Set([...Object.values(ATTACKS).map(a=>a.clip),...GEST,'hitc','hith','fallb','falls','ko','kof','getup','swing','knee','dodl','dodr','dodb','roll','taunt','angry','throw','slam','pick','win','lift','fallb','spin'])];
// what each state may lead to by choice. Being hit, grabbed or knocked down can interrupt anything (see force)
const NEXT={cekup:['move'],cekup2:['move'],dicekup:['move'],lompat:['move'],terkam:['move'],kena:['move'],move:['lompat','terkam','atk','block','dodge','reach','taunt','move','pick','throw','rage','fin','lift'],block:['move','dodge','reach','atk','pick','throw','rage','fin'],atk:['move','atk','rage'],pick:['move'],throw:['move'],lift:['carry','move'],carry:['heave','move'],heave:['move','rec'],up:['move'],rage:['move','fin'],fin:['move'],vic:['move'],reach:['move','hold'],hold:['move','rec','fin','rage','lift'],rec:['move'],dodge:['move'],taunt:['move','atk','block'],hit:['move'],fall:['getup'],getup:['move'],held:['move']};
let ids=0;
class Fighter{
 constructor(look,rival,role,mate){this.mate=!!mate;this.isP=!rival&&!mate;this.item=null;this.rage=0;this.rageT=0;this.id=(rival?'R':'P')+ids++;this.rival=rival;this.role=role;this.man=clone(proto);this.man.rotation.order='YXZ';this.mesh=[];const ms=[];this.man.traverse(m=>{if(m.isSkinnedMesh)ms.push(m)});
  for(const m of ms){const i=+m.name.match(/\d/)[0];m.material=charMat(maps[i],vest2,rival?1:0);m.frustumCulled=false;const s=new THREE.SkinnedMesh(shade[i],shadowMat);s.bind(m.skeleton,m.bindMatrix);s.frustumCulled=false;s.renderOrder=1;this.body=m.parent;this.mesh.push([i,m,s])}
  this.b={};this.bl=[];this.man.traverse(o=>{if(o.isBone){this.b[o.name.replace('Bip01_','')]=o;this.bl.push(o)}});const nb=this.bl.length;this.raw=null;this.shown=[...Array(nb)].map(()=>new THREE.Quaternion);this.off=[...Array(nb)].map(()=>new THREE.Quaternion);this.shownP=V();this.offP=V();this.offT=9;this.offL=1;
  this.mx=new THREE.AnimationMixer(this.man);this.A={};this.w={};for(const c of clips)this.A[c.name]=this.mx.clipAction(c);
  for(const k of LOCO){this.w[k]=k==='idle'?1:0;this.A[k].play()}for(const k in PACE)this.A[k].timeScale=0;for(const k of['idle','guard','hurt'])this.A[k].time=Math.random()*this.A[k].getClip().duration;
  for(const k of ONE){const a=this.A[k];a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;a.w=0}
  this.pos=V();this.v=V();this.kb=V();this.yaw=0;this.turn=0;this.ph=Math.random();this.guard=0;this.leanX=this.leanZ=0;this.jolt=V();this.blockW=0;this.grabW=0;this.flash=0;this.c={x:0,z:0,face:null,block:false};this.recent=[];this.man.updateMatrixWorld(true);this.life=new Life(this,rival?ROLES[role].profile:PLAYER_PROFILE[look]);
  this.feet=['L','R'].map(k=>({k,off:V(),lock:null}));this.fresh();this.hipR=0;this.load=null;this.vy=0;this.look(look);scene.add(this.man);
  this.ring=new THREE.Mesh(ringGeo,ringMat(rival?0:mate?2:1));this.ring.renderOrder=2;this.ring.position.y=.014;scene.add(this.ring);this.barT=0;for(const m of this.mesh)m[1].material.uniforms.rim.value.set(...(rival?[.42,.36,.16]:[.2,.23,.28]))}
 fresh(){this.hp=100;this.stam=FIGHT.stamMax;this.inv=0;this.stop=0;this.kds=[];this.grabCd=0;this.st='move';this.sT=0;this.d={};this.one=null;this.ai=null;this.pecut=1;this.duelB=null;this.vs=null;this.pos.y=0;this.vy=0;this.help=0;this.life.reset()}
 look(i){this.who=i;if(!this.rival)this.life.setProfile(PLAYER_PROFILE[i]);for(const [k,m,s] of this.mesh)m.visible=s.visible=k===i}
 // chosen change of state: refused if NEXT does not list it
 set(s,d){if(!NEXT[this.st].includes(s)){stats.refused++;return false}return this.force(s,d)}
 force(s,d){this.st=s;this.sT=0;this.d=d||{};return true}
 get down(){return this.st==='fall'||this.st==='getup'}
 get busy(){return this.st==='cekup'||this.st==='cekup2'||this.st==='dicekup'||this.st==='terkam'||this.st==='kena'||this.st==='up'||this.st==='fin'||this.st==='vic'||this.st==='rage'}
 // how hard this one hits, and how much of a blow gets through to them
 get power(){return this.rageT>0?RAGE.power:this.mate?GANG.power:1}
 get takes(){return this.rival?1:FIGHT.playerTakes*(this.rageT>0?RAGE.takes:1)}
 gain(n){if(this.isP&&this.rageT<=0){const r=this.rage;this.rage=Math.min(RAGE.max,r+n);if(r<RAGE.max&&this.rage>=RAGE.max){say('RAGE sedia',1.1);snd.play('pr',.7);buzz(30)}}}
 get club(){return !!this.item?.k.club}
 get lying(){return this.st==='fall'&&!!this.d.lie}
 get hitsDown(){return this.d.gh||0}
 get phase(){if(this.st!=='atk')return'';const t=this.one?.time??9,a=this.d.a;return t<a.t-.02?'startup':t<=a.t+a.act?'active':'recovery'}
 // may the next blow of a combo start now?
 get canChain(){if(this.st!=='atk'||!this.one)return false;const a=this.d.a,t=this.one.time;return a.type==='light'&&t>a.t+(this.d.landed?.13:.22)}
 get free(){return this.st==='move'||this.st==='block'||this.st==='taunt'}
 fwd(v=V()){return v.set(Math.sin(this.yaw),0,Math.cos(this.yaw))}
 play(k,rate=1,from=0){const a=this.A[k];a.reset();a.time=from;a.timeScale=rate;a.play();this.one=a;this.fresh1=true;return a}
 stopOne(){this.one=null}
 dist(o){return Math.hypot(o.pos.x-this.pos.x,o.pos.z-this.pos.z)}
 to(o){return Math.atan2(o.pos.x-this.pos.x,o.pos.z-this.pos.z)}
 pay(n){if(this.stam<n){if(this.rageT>0)return true;if(this.isP)tired();return false}if(this.rageT<=0)this.stam-=n;this.restT=.7;return true}
 // who a blow is meant for: near, in front, and where the stick points
 pickTarget(max,wish,fallen=false){let best=null,s0=1e9;for(const o of all){if(o===this||o.rival===this.rival||!o.man.visible||(fallen?!(o.lying&&o.hp>0&&o.hitsDown<FIGHT.groundMax):o.down||o.st==='held'&&o.heldBy===this))continue;const d=this.dist(o);if(d>max||!area.clear(this.pos.x,this.pos.z,o.pos.x,o.pos.z,0))continue;const a=Math.abs(wrap(this.to(o)-(wish??this.yaw)));if(a>(wish!=null&&!this.rival?1.25:d<1.3?2.6:1.5)||o.st==='vic'||o.st==='up')continue;const s=d+a*.9+(o.heldBy&&o.heldBy!==this?-.4:0);if(s<s0){s0=s;best=o}}return best}

 // ----- choosing the action from the situation. Returns true once something has started
 act(k,wish){
  if(k==='r')return this.rageGo();
  if(this.st==='up')return this.wriggle();
  if(this.st==='lift'||this.st==='heave')return false;
  if(this.st==='carry')return k==='d'?false:this.heave(k!=='g',wish);
  if(this.st==='held')return this.counterOpen?this.counter():false; // any blow, thrown in time, breaks a hold
  if(this.st==='hold')return k==='d'?false:k==='g'?!this.d.act&&this.hoist(this.held):this.holdDo(k,wish);
  if(k==='d')return this.dodge(wish);
  if(lompat.mula(this,k))return true; // berlari pecut
  if(this.item&&(k==='g'||this.item.k.two))return this.toss(wish);
  if(k==='g'){const it=items.near(this,PICK.range);if(!this.pickTarget(1.15,wish)){const f=this.fallenNear(wish);if(f&&!(it&&Math.hypot(it.pos.x-this.pos.x,it.pos.z-this.pos.z)<this.dist(f)-.3))return this.hoist(f);if(it)return this.pickUp(it)}return this.grab(wish)}
  if(!this.free&&!this.canChain)return false;
  const off=wish==null?0:wrap(wish-this.yaw);const club=this.club&&k==='p';if((club||!this.item)&&this.free&&Math.abs(off)>1.45&&this.pickTarget(club?2:1.7,wish))return this.strike(club?'swS':off>0?'snapL':'snapR',wish);
  const run=Math.hypot(this.v.x,this.v.z),stand=this.pickTarget(1.5,wish);
  if(!stand&&this.pickTarget(FIGHT.groundRange,wish,true))return this.strike(club?'swG':'ground',wish);
  if(this.st==='move'&&run>FIGHT.tackleSpeed&&this.pickTarget(FIGHT.tackleRange,this.yaw))return this.strike(club?'swR':k==='k'?'dash':'tackle',wish);
  return this.combo(k,wish)}
 combo(kind,wish,warn=0){if(kind!=='p'&&kind!=='k')return false;if(!this.free&&!this.canChain)return false;const n=(this.canChain||time-(this.lastAt??-9)<.5)&&this.lastKind===kind?((this.chain||0)+1)%3:0;
  if(!this.strike(this.pickMove(kind,n,wish),wish,warn))return false;this.chain=n;this.lastKind=kind;return true}
 // one blow from this fighter's own list: not one just used, the other hand if possible, short ones up close
 pickMove(kind,n,wish){const l=(this.item&&!this.item.k.two&&kind==='p'?this.club?COMBO.club:COMBO.bat:COMBO[this.life.pr.fight])[kind][n],tg=this.pickTarget(2.4,wish),d=tg?this.dist(tg):1.5,last=ATTACKS[this.recent[0]]?.hand;let best=l[0],s0=-9;
  for(const k of l){const a=ATTACKS[k],i=this.recent.indexOf(k),s=Math.random()*1.1-(i<0?0:i<2?1.6:.7)+(a.hand!==last?.5:0)+(a.near?(d<1?.5:-.6):0);if(s>s0){s0=s;best=k}}return best}
 strike(name,wish,warn=0){let a=ATTACKS[name];const chain=this.canChain;if(a.wpn){if(!this.item||this.item.k.two)return this.strike(a.type==='heavy'?'cross':'rjab',wish,warn);const w=this.item.k,m=w.moves||(w.moves={});a=m[name]||(m[name]={...a,dmg:a.dmg*w.dmg,reach:a.reach+w.reach})}if(!this.free&&!chain)return false;if(!this.pay(a.stam))return false;
  const run=Math.hypot(this.v.x,this.v.z),tg=a.type==='ground'?this.pickTarget(FIGHT.groundRange,wish,true):this.pickTarget(a.type==='tackle'||a.run?FIGHT.tackleRange:2.4+run*.25,wish);
  const aim=tg?this.to(tg):wish??this.yaw,wind=(a.t-(a.from||0))/a.in+warn;let step=.22+run*.12;if(tg)step=clamp(this.dist(tg)-a.reach+.22,-.12,1.5);if(a.type==='tackle')step=tg?clamp(this.dist(tg)-.55,.6,2.6):1.6;if(a.run)step=tg?clamp(this.dist(tg)-1.1,.5,2.4):1.4;if(a.type==='ground')step=tg?clamp(this.dist(tg)-(a.two?1.15:.75),-.3,.9):0;
  if(!this.set('atk',{name,a,tg,aim,step:step/wind,hit:new Set,warn,landed:false}))return false;this.play(a.clip,a.in*rnd(.96,1.05),a.from||0);this.recent.unshift(name);if(this.recent.length>4)this.recent.pop();this.lastKind=null;this.chain=0;this.v.set(0,0,0);this.guard=3;return true}
 // heavy blows are slower to pull back when tired
 outRate(a){return a.out*(a.type==='light'?1:1-this.life.fat*.18)}
 // the blow is live for a short window, and catches each person once
 sweep(a){const d=this.d;for(const o of all){if(d.hit.size>=a.hits)return;if(o===this||o.rival===this.rival||!o.man.visible||o===this.held||o.st==='vic'||o.st==='up'||d.hit.has(o))continue;
   if(a.type==='ground'?!(o.lying&&o.hp>0&&o.hitsDown<FIGHT.groundMax):o.down)continue;
   if(Math.abs(o.pos.y-this.pos.y)>1||this.dist(o)>a.reach+.2||Math.abs(wrap(this.to(o)-this.yaw))>a.arc*Math.PI/360)continue;
   d.hit.add(o);const res=o.takeHit(this,a);if(res==='miss')continue;const real=res==='hit';if(a.wpn&&!d.worn){d.worn=1;items.wear(this)}if(real)this.gain((a.type==='ground'?RAGE.ground:a.type==='light'?RAGE.light:RAGE.heavy)+(this.recent.indexOf(d.name,1)<0?RAGE.fresh:0));else if(res==='parry')o.gain(RAGE.parry);d.landed=d.landed||real;if(this.st==='atk')this.one.timeScale=this.outRate(a);this.stop=Math.max(this.stop,a.stop);o.stop=Math.max(o.stop,a.stop*1.2);
   if(a.type==='ground')at(o.b.Spine2,_h);else{at(o.b[a.low?'L_Thigh':a.fold?'Spine1':a.react==='hith'?'Head':'Spine2'],_f);let m=9;for(const k of LIMBS){const q=at(this.b[k],_g).distanceTo(_f);if(q<m){m=q;_h.copy(_g)}}_h.lerp(_f,.35)} // at the fist or foot that struck
   const heavy=a.type!=='light';spark(_h,res==='parry'?1.5:real?(heavy?1.4:1):.6);hitSound(res,a,this.item,o,_h);
   if(real||res==='parry'){if(this.isP||o.isP){shake(this.yaw,heavy?1:.4);buzz(heavy?28:12)}}}}
 takeHit(from,a){if(this.inv>0||this.busy||!area.clear(from.pos.x,from.pos.z,this.pos.x,this.pos.z,0))return'miss';const dmg=a.dmg*(from.power??1)*this.takes;gang.provoked(this,from,time);this.gain(RAGE.taken);const dir=V(this.pos.x-from.pos.x,0,this.pos.z-from.pos.z).normalize(),back=wrap(this.to(from)-this.yaw),side=Math.abs(back)<.85?'front':Math.abs(back)>2.3?'back':back>0?'left':'right';this.barT=3;this.guard=4;this.lastSide=side;
  if(a.type==='ground'){this.hp=Math.max(this.rival?0:1,this.hp-dmg);this.d.gh=(this.d.gh||0)+1;this.d.lie=Math.min(this.d.lie,.15);this.jolt.set(0,0,0).addScaledVector(dir,.8);puff(this.pos,.5);if(this.hp<=0&&!this.d.ko){this.d.ko=true;if(this.rival)koed()}return'hit'}
  // held by a friend of the attacker: he takes it where he stands, and it hurts more
  if(this.st==='held'&&this.heldBy&&this.heldBy.rival===from.rival&&this.hp>dmg*1.25&&a.type!=='tackle'){this.hp-=dmg*1.25;this.jolt.copy(dir).multiplyScalar(1.1);this.life.knock(dir,1.6);stats.tandem++;return'hit'}
  if(this.st==='block'&&Math.abs(back)<1.4&&a.type!=='tackle'){
   if(this.sT<FIGHT.parry&&!this.d.spent){this.d.spent=1;from.stagger(this,FIGHT.parryStun,2.2);this.stam=Math.min(100,this.stam+12);if(this.isP)say('Tangkis!');return'parry'}
   this.hp=Math.max(1,this.hp-dmg*.1);this.stam-=a.dmg*1.1;this.restT=.8;this.kb.copy(dir).multiplyScalar(a.kb*.6);this.jolt.copy(dir).multiplyScalar(.35);this.life.knock(dir,.9);from.kb.addScaledVector(dir,-1.1);
   if(this.stam<=0){this.stam=0;this.stagger(from,.9,1.5);if(this.isP)say('Tahanan pecah')}else if(this.rival&&from.isP)director.ditahan(this,time);return'block'}
  // his answer to a blocked blow is not stopped by a light one: block it, step aside or grab him
  if(this.d.balas&&this.st==='atk'&&this.phase==='startup'&&a.type==='light'&&this.hp>dmg){this.hp-=dmg;this.jolt.copy(dir).multiplyScalar(.5);this.life.knock(dir,1);return'hit'}
  // in a rage blows do not stop you
  if((this.rageT>0||this.load&&a.type==='light')&&this.hp>dmg){this.hp-=dmg;this.jolt.copy(dir).multiplyScalar(.5);this.kb.addScaledVector(dir,.6);return'hit'}
  this.release();this.hp=Math.max(0,this.hp-dmg);this.kb.copy(dir).multiplyScalar(a.kb);
  // where the blow sends the body: round with a hook, over a body blow, otherwise straight back
  const heavy=a.type!=='light',way=V().copy(dir);if(a.tw)way.applyAxisAngle(UP,a.tw);if(a.fold)way.multiplyScalar(-.7*a.fold);this.life.knock(way,heavy?3.4:2.1,heavy);
  const drop=this.hp<=0||a.type==='tackle'||(a.type==='heavy'&&(this.kds=this.kds.filter(t=>time-t<FIGHT.kdWindow)).length<FIGHT.kdMax);
  if(drop)this.fall(from,side==='back'?(this.hp<=0?'kof':'ko'):a.down||'falls',side);
  else{this.jolt.copy(way).multiplyScalar((side==='front'?1:1.7)*(heavy?1.4:1));this.force('hit',{len:a.hitstun,face:side==='front'?this.to(from):this.yaw,side});this.play(a.react,(side==='front'?1:1.25)*rnd(.88,1.1))}
  return'hit'}
 stagger(from,len,push){this.release();const dir=V(this.pos.x-from.pos.x,0,this.pos.z-from.pos.z).normalize();this.kb.copy(dir).multiplyScalar(push);this.jolt.copy(dir).multiplyScalar(1.5);this.life.knock(dir,3,true);this.force('hit',{len,face:this.yaw,dizzy:len>.7,side:'front'});this.play('hitc',.8)}
 fall(from,clip='falls',side='front'){const ko=this.hp<=0;this.release();items.drop(this);if(from&&side!=='back')this.yaw=this.to(from);this.force('fall',{clip,ko,from,lie:0});this.play(clip,{fallb:1.2,falls:1.6,ko:1.5,kof:2.2}[clip]);this.v.set(0,0,0);this.kds.push(time);happened(this,time);if(this.isP)buffer.length=0;if(ko&&this.rival)koed();if(ko&&this.mate)say(NAMES[this.who]+' tumbang',1.2)}
 rise(fast){if(!this.set('getup'))return;this.play('getup',fast?1.95:1.35);this.guard=3;this.inv=2;if(this.hp<=0){this.hp=this.mate?GANG.backHp:100;this.kds.length=0}this.help=0}
 taunt(k){if(this.set('taunt',{len:rnd(.9,1.5)}))this.play(k,1)}
 dodge(wish){if(this.st!=='move'&&this.st!=='block')return false;const D=FIGHT.dodge;if(!this.pay(D.stam))return false;const a=wish??this.yaw+Math.PI,r=wrap(a-this.yaw),clip=Math.abs(r)<.8?'roll':Math.abs(r)>2.35?'dodb':r>0?'dodl':'dodr';
  this.set('dodge',{a,clip,len:clip==='roll'?.74:D.time});this.play(clip,clip==='roll'?1.9:1.75);this.guard=2;return true}

 // ----- grappling
 grab(wish,warn=0){if(this.st!=='move'&&this.st!=='block'||this.grabCd>0)return false;if(!this.pay(FIGHT.grabCost))return false;const tg=this.pickTarget(1.9,wish);this.set('reach',{tg,aim:tg?this.to(tg):wish??this.yaw,warn});this.v.set(0,0,0);this.guard=3;return true}
 seize(o){if(o.heldBy||o.held||o.inv>0||o.busy||o.rageT>0||this.item||!this.set('hold',{n:0}))return false;if(o.load)o.dropLoad();o.stopOne();this.held=o;o.heldBy=this;o.force('held');o.v.set(0,0,0);o.kb.set(0,0,0);o.barT=4;snd.play('gr',1,o.pos);items.drop(o);if(o.isP)buffer.length=0;if(this.mate&&o.dist(player)<4)say(NAMES[this.who]+' pegang dia!',1);return true}
 release(){if(this.load)this.dropLoad();if(this.held){const o=this.held;this.held=null;o.heldBy=null;if(o.st==='held')o.force('move')}if(this.heldBy){const h=this.heldBy;h.held=null;this.heldBy=null;h.grabCd=FIGHT.grabCool;if(h.st==='hold'){h.force('move');h.stopOne()}}}
 let(o){this.held=null;o.heldBy=null;this.grabCd=FIGHT.grabCool}
 holdDo(k,wish){const d=this.d,h=HOLD[k];if(!h||d.act||!this.held)return false;if(!this.pay(h.stam))return false;d.act=h;d.k=k;d.done=false;d.wish=wish??this.yaw;d.gave=0;this.play(h.clip,h.in);return true}
 // the way out of a hold is only open for a moment, and a wrong press costs a short wait
 get counterOpen(){const h=this.heldBy;return this.st==='held'&&!!h&&!h.d.act&&this.sT>FIGHT.counter.from&&this.sT<FIGHT.counter.to&&!(this.d.lock>0)}
 counter(){if(!this.counterOpen){this.d.lock=FIGHT.counter.lock;return true}const h=this.heldBy;h.let(this);this.force('move');this.guard=2;this.inv=.4;h.stagger(this,FIGHT.parryStun,2.8);spark(at(h.b.Spine2,_h),1.3);snd.play('pr',.9,h.pos);if(this.isP)say('Lepas!');return true}

 // ----- picking up and throwing
 pickUp(it){if(this.st!=='move'&&this.st!=='block'||this.item)return false;if(!this.set('pick',{it,aim:Math.atan2(it.pos.x-this.pos.x,it.pos.z-this.pos.z)}))return false;this.v.set(0,0,0);this.play('pick',PICK.rate,PICK.from);return true}
 toss(wish){if(!this.item||this.st!=='move'&&this.st!=='block')return false;const h=this.item.k.two?THROW.two:THROW.one;let tg=null,s0=1e9;const y=wish??this.yaw;for(const o of all){if(o.rival===this.rival||o.down||!o.man.visible||o.st==='vic')continue;const d=this.dist(o),a=Math.abs(wrap(this.to(o)-y));if(d>THROW.range||a>THROW.cone&&d>1.3||a>1.6)continue;const s=d*.5+a*3;if(s<s0){s0=s;tg=o}}
  if(!this.set('throw',{h,tg,aim:tg?this.to(tg):y}))return false;this.v.set(0,0,0);this.play(h.clip,h.rate,h.from);this.guard=2;return true}

 // ----- lifting a man: from a hold or off the floor, over the shoulder, then thrown or slammed down
 fallenNear(wish){let b=null,s0=1e9;for(const o of all){if(o.rival===this.rival||!o.man.visible||!o.lying||o.hp<=0||o.d.ko)continue;const h=at(o.b.Spine1,_h),d=Math.hypot(h.x-this.pos.x,h.z-this.pos.z);if(Math.min(d,this.dist(o))>LIFT.range)continue;const s=d+(wish!=null?Math.abs(wrap(Math.atan2(h.x-this.pos.x,h.z-this.pos.z)-wish))*.4:0);if(s<s0){s0=s;b=o}}return b}
 hoist(e){if(!e||this.item||e.rageT>0||e.busy||e.hp<=0||!(this.st==='hold'||this.st==='move'||this.st==='block'))return false;const floor=this.st!=='hold',L=floor?LIFT.floor:LIFT.hold;if(!this.pay(LIFT.stam))return false;if(!floor)this.let(e);if(e.heldBy||e.held)e.release();
  const h=at(e.b.Spine1,V());this.force('lift',{e,L,aim:Math.atan2(h.x-this.pos.x,h.z-this.pos.z)});this.load=e;this.play('lift',L.rate,L.from);this.offW=1;this.v.set(0,0,0);e.stopOne();e.force('up',{by:this,k:0,fight:0});e.v.set(0,0,0);e.kb.set(0,0,0);e.barT=5;items.drop(e);director.tokens.release(e.id);if(e.isP){buffer.length=0;say('Tekan laju untuk lepas!',1.4)}snd.play('gr',1,e.pos);return true}
 heave(slam,wish){const S=slam?LIFT.slam:LIFT.fling;if(!this.load)return false;let tg=null,s0=1e9;const y=wish??this.yaw;if(!slam)for(const o of all){if(o===this.load||o.rival===this.rival||o.down||o.busy||!o.man.visible)continue;const d=this.dist(o),a=Math.abs(wrap(this.to(o)-y));if(d>6.5||a>.6)continue;const s=d*.4+a*3;if(s<s0){s0=s;tg=o}}
  if(!this.set('heave',{S,slam,aim:tg?this.to(tg):y}))return false;this.v.set(0,0,0);this.play(S.clip,S.rate,S.from);return true}
 // the load leaves the hands: v flat speed, up speed, damage when it lands
 letGo(v,up,dmg,o={}){const e=this.load;if(!e)return;this.load=null;this.bl.forEach((b,i)=>{if(/Arm|Forearm|Hand/.test(b.name))this.shown[i].copy(b.quaternion)});this.joinT=.22;if(e.st!=='up')return;const f=this.fwd(V());e.force('fall',{clip:'fallb',from:this,lie:0,air:1,toss:o.toss||0,dmg,quake:o.quake||0,hit:new Set([this])});{const c=at(e.b.Pelvis,_g),t=o.at||0;e.pos.set(c.x,Math.max(.02,c.y-hipsAt('fallb',t)),c.z);e.yaw=this.yaw+Math.PI;e.play('fallb',o.rate||1.1,t)}e.vy=up;e.kb.copy(f).multiplyScalar(v);e.barT=5;e.kds.push(time);this.grabCd=.4;return e}
 dropLoad(){this.letGo(.6,0,LIFT.drop)}
 // carried off by someone: keep pressing to get loose
 wriggle(){const d=this.d,h=d.by;if(!h||h.load!==this||h.st==='heave')return true;d.fight+=LIFT.struggle;this.jolt.set(rnd(-1,1),0,rnd(-1,1));if(d.fight>=1){h.letGo(.8,0,0);h.stagger(this,.8,2);if(this.isP)say('Lepas!')}return true}

 // ----- rage: roar, throw everyone back, then hit harder for a while. Pressed again near someone it is the finishing move
 rageGo(){if(this.rageT>0)return this.finish();if(this.rage<RAGE.max||this.down||this.busy||this.hp<=0)return false;this.release();this.force('rage');this.play('spin',(.62-.12)/(RAGE.roar*.7),.12);snd.play('wb',1.2,this.pos);this.rage=0;this.rageT=RAGE.time+RAGE.roar;this.stam=100;this.v.set(0,0,0);say('RAGE!',1);return true}
 finishTarget(){let b=this.held;if(b)return b;const w=this.isP?wishYaw():undefined;let s0=1e9;for(const o of all){if(o.rival===this.rival||o.down||!o.man.visible||o.hp<=0||o.busy)continue;const d=this.dist(o);if(d>RAGE.finishRange)continue;const s=d+Math.abs(wrap(this.to(o)-(w??this.yaw)))*.5;if(s<s0){s0=s;b=o}}return b}
 finish(){if(!this.free&&this.st!=='hold')return false;const e=this.finishTarget();if(!e)return false;if(this.held)this.let(e);if(e.heldBy)e.release();if(e.held)e.release();items.drop(this);items.drop(e);const F=FINISH[this.life.pr.fight];if(!this.set('fin',{F,i:-1,e}))return false;e.stopOne();e.force('vic',{by:this});e.kb.set(0,0,0);this.v.set(0,0,0);director.tokens.release(e.id);say(F.name,1.3);return true}

 // ----- movement: x,z = direction in the world, face = angle to keep facing (side steps) or null
 move(dt,wx,wz,face){const mag=Math.min(1,Math.hypot(wx,wz)),M=MOVE,L=this.life,k1=(this.pecut||1)*L.speed*(this.load?LIFT.slow:this.item?.k.slow||1)*(this.rageT>0?1.06:1);let turn=0;
  if(face!=null){turn=wrap(face-this.yaw)*(1-Math.exp(-10*dt));const k=mag?M.strafeMax*k1/Math.max(mag,.6):0;this.approach(wx*k,wz*k,dt)}
  else{const sp=Math.hypot(this.v.x,this.v.z);let want=mag<.12?0:mag<.7?M.walk*clamp(mag/.55,.6,1.15):M.run*clamp(mag,.85,1);want*=k1;
   if(mag>=.12){const d=wrap(Math.atan2(wx,wz)-this.yaw),ad=Math.abs(d);
    if(ad>M.skidAngle&&sp>1.7)want=0; // plant the feet and brake before turning back
    else{const rate=lerp(M.turnWalk,M.turnRun,clamp((sp-1)/2,0,1))*L.pr.turn;turn=clamp(d*(1-Math.exp(-14*dt)),-rate*dt,rate*dt);want*=clamp(1.15-ad*.55,.15,1)}}
   const s=sp+clamp(want-sp,-M.brake*dt,M.accel*L.pr.accel*dt*(1-.45*sp/M.run));this.yaw+=turn;const f=this.fwd(_x);const ax=(s-sp)/dt;this.v.set(f.x*s,0,f.z*s);
   this.leanX=damp(this.leanX,clamp(ax*.011,-.1,.09)+s*.012,7,dt);this.leanZ=damp(this.leanZ,clamp(-turn/dt*s*.011,-.13,.13),8,dt);this.turn=turn/dt;return}
  this.yaw+=turn;this.leanX=damp(this.leanX,0,8,dt);this.leanZ=damp(this.leanZ,0,8,dt)}
 approach(x,z,dt){const dx=x-this.v.x,dz=z-this.v.z,l=Math.hypot(dx,dz),m=MOVE.accel*dt*1.1,k=l>m?m/l:1;this.v.x+=dx*k;this.v.z+=dz*k}
 swing(aim,rate,dt){const d=wrap(aim-this.yaw);if(this.d.a?.snap)rate=34;this.yaw+=this.rival?clamp(d*(1-Math.exp(-rate*dt)),-CROWD.turnWhileHitting*dt,CROWD.turnWhileHitting*dt):d*(1-Math.exp(-rate*dt))}
 update(dt,c){const real=dt;if(this.stop>0){this.stop-=dt;dt*=.12}this.sT+=dt;this.inv=Math.max(0,this.inv-dt);this.grabCd-=dt;this.guard-=dt;if(this.rageT>0)this.rageT=Math.max(this.st==='fin'?.05:0,this.rageT-dt);this.restT=(this.restT||0)-dt;this.flash=Math.max(0,this.flash-dt*4);
  if(this.restT<0)this.stam=Math.min(FIGHT.stamMax,this.stam+(this.st==='move'&&Math.hypot(this.v.x,this.v.z)<.3?FIGHT.stamRest:FIGHT.stamRegen)*dt);
  STEP[this.st](this,dt,c,this.d);
  if(this.sT>8&&!FREE[this.st]&&!(this.st==='fall'&&this.d.ko)){stats.stuck++;this.release();this.stopOne();this.force('move')} // last resort, should never run
  if(this.st!=='move'&&this.st!=='block'){this.leanX=damp(this.leanX,0,8,dt);this.leanZ=damp(this.leanZ,0,8,dt)}
  this.pos.x+=(this.v.x+this.kb.x)*dt;this.pos.z+=(this.v.z+this.kb.z)*dt;this.walls();const kl=this.kb.length();if(kl>0)this.kb.multiplyScalar(Math.max(0,kl-(this.d.air?.4:this.st==='fall'?7:9)*dt)/kl);
  this.life.update(dt,all,player,time);this.animate(dt)}
 // walls stop everyone. Someone knocked into one hard is hurt by it, once per blow
 walls(){const rad=this.load?1.05:.45,p=this.pos,k=this.kb,mid=this.d.air||this.st==='fall'&&this.d.toss?at(this.b.Spine1,_m).sub(this.man.position):_m.set(0,0,0);for(let i=0,c;i<3&&(c=area.hit(p.x+mid.x,p.z+mid.z,rad,p.y));i++){const nx=c.nx,nz=c.nz;p.x+=nx*(c.depth+1e-4);p.z+=nz*(c.depth+1e-4);const v=-(k.x*nx+k.z*nz);if(v>2&&(this.st==='fall'||this.st==='hit')&&!this.d.wall){this.d.wall=1;this.hp=Math.max(this.d.ko||!this.rival?Math.min(this.hp,1):0,this.hp-Math.min(12,v*2.2)*this.takes);if(this.rival&&this.dist(player)<4)player.gain(RAGE.wall);this.barT=3;k.multiplyScalar(-.18);this.jolt.set(0,0,0);this.jolt.set(-nx*1.6,0,-nz*1.6);_h.set(p.x-nx*(rad-.08),1.1,p.z-nz*(rad-.08));puff(_h,1);snd.play('wl',1,this.pos);shake(this.yaw,.8);this.stop=.06;stats.wall++;happened(this,time);
    if(this.st==='hit')this.d.len=Math.max(this.d.len,this.sT+.55);if(this.hp<=0&&!this.d.ko){if(this.st==='fall'){this.d.ko=true;if(this.rival)koed()}else this.fall(null,'falls')}}else if(v>0){k.x+=nx*v;k.z+=nz*v}}}
 animate(dt){const f=this.fwd(_x),sp=Math.hypot(this.v.x,this.v.z),fv=this.v.x*f.x+this.v.z*f.z,lv=this.v.x*f.z-this.v.z*f.x,loco=this.st==='move'||this.st==='block'||this.st==='carry',club=this.club?1:0;
  const mv=loco?clamp(sp/.6,0,1):0,run=clamp((sp-MOVE.walk*1.15)/(MOVE.run-MOVE.walk*1.5),0,1),n=sp*sp||1,ff=fv>0?fv*fv/n:0,bb=fv<0?fv*fv/n:0,l=lv>0?lv*lv/n:0,rr=lv<0?lv*lv/n:0,g=this.guard>0||this.st==='block'?1:0,held=this.st==='held'||this.st==='dicekup'||this.d.dizzy?1:0,T=this.T||(this.T={});
  const L=this.life,lp=L.limp*.85,ache=held?1:clamp(Math.max(L.inj*.35,L.wince>0?.5:0),0,.6),wk=mv*ff*(1-run);
  T.hurt=(1-mv)*ache;T.idle=(1-mv)*(1-g)*(1-ache);T.guard=(1-mv)*g*(1-ache);T.batg=club*T.guard;T.guard-=T.batg;if(this.load){T.idle+=T.guard+T.hurt;T.guard=T.hurt=0}T.walk=T.walkn=0;T[L.pr.walk]=wk*(1-lp);T.walkb=wk*lp;this.A.idle.timeScale=1+L.fat*.7;this.A.guard.timeScale=L.pr.bounce*(1-L.inj*.25);T.run=mv*ff*run;T.back=mv*bb;T.str=mv*l;T.stl=mv*rr;
  // one move at a time drives the body. The join to the last one is carried by join() below
  const on=this.one;if(on!==this.was||this.fresh1){this.joinT=this.joinFor();this.was=on;this.fresh1=false;for(const k of ONE){const a=this.A[k];if(a!==on&&a.w){a.w=0;a.stop()}}}
  if(on){on.w=1;on.setEffectiveWeight(1)}
  let rate=0,ws=0;for(const k of LOCO){this.w[k]=damp(this.w[k],T[k],11,dt);this.A[k].setEffectiveWeight(on?0:this.w[k]);if(PACE[k]){rate+=T[k]*sp/PACE[k]/this.A[k].getClip().duration*(k==='walkb'?2:1);ws+=T[k]}}
  this.ph=(this.ph+(ws>.01?rate/ws:0)*dt)%2;for(const k in PACE)this.A[k].time=(k==='walkb'?((this.ph-.3)/2+1.1)%1:(this.ph+(STEP0[k]||0)+1)%1)*this.A[k].getClip().duration; // one shared step cycle, left foot leading together
  if(this.st==='up'){this.skin();return} // his body is posed by the man carrying him
  // the mixer only writes what changed, so hand it back its own pose before asking for the next one
  if(this.raw)this.bl.forEach((b,i)=>b.quaternion.copy(this.raw[i]));else this.raw=this.bl.map(b=>b.quaternion.clone());
  this.mx.update(dt);this.bl.forEach((b,i)=>this.raw[i].copy(b.quaternion));this.man.position.copy(this.pos);this.man.rotation.set(this.leanX,this.yaw,this.leanZ);this.join(dt);L.place(dt);this.skin();
  this.jolt.multiplyScalar(Math.exp(-7*dt));this.man.updateMatrixWorld(true);
  L.pose(dt,turnBone);if(this.d.air)this.flail();
  this.plant(dt);this.stomp();this.crouch(dt)}
 // berjalan, diam dan membaling sambil mencangkung: badan diturunkan atas gerakan biasa, kaki kekal di tempatnya. Misi menetapkan `cangkung` (0 hingga 1) setiap bingkai
 crouch(dt){const want=this.st==='move'||this.st==='throw'||this.st==='pick'?this.cangkung||0:0;this.cangkung=0;this.cgW=damp(this.cgW||0,want,want>(this.cgW||0)?9:7,dt);const w=this.cgW;if(w<.01||this.down)return;
  const b=this.b,f=this.fwd(V()),l=V(f.z,0,-f.x),sp=clamp(Math.hypot(this.v.x,this.v.z)/1.2,0,1),T=this.st==='throw',C=CANGKUNG,K=[];for(const k of['L','R']){const t=b[k+'_Foot'];K.push([k,at(t,V()),t.getWorldQuaternion(new THREE.Quaternion)])}
  this.man.position.y-=w*lerp(lerp(C.diam,C.jalan,sp),C.baling,this.cgB=damp(this.cgB||0,T?1:0,T?9:6,dt));this.man.position.addScaledVector(f,-w*C.undur);this.man.updateMatrixWorld(true);const lean=w*C.condong*(1-this.cgB);turnBone(b.Spine,_q.setFromAxisAngle(l,lean*.5));turnBone(b.Spine1,_q.setFromAxisAngle(l,lean*.5));turnBone(b.Neck,_q.setFromAxisAngle(l,-lean*.45));turnBone(b.Head,_q.setFromAxisAngle(l,-lean*.4));
  for(const[k,p,q]of K){const s=k==='L'?1:-1,t=b[k+'_Foot'];p.addScaledVector(l,s*.05*w).addScaledVector(f,s*C.langkah*w*(1-sp));reach(b[k+'_Thigh'],b[k+'_Calf'],t,p,1,V().copy(f).addScaledVector(l,s*.35).setY(.25));t.parent.getWorldQuaternion(_p);t.quaternion.copy(_p.invert().multiply(q));t.updateMatrixWorld(true)}
  // tangan bersedia di depan lutut; tangan yang membaling bebas
  this.cgT=damp(this.cgT??1,T?0:1,14,dt);const c=at(b.Spine2,V());for(const[k,s]of SIDES){const sw=Math.sin((this.ph+(s>0?0:.5))*Math.PI*2)*.09*sp,h=V().copy(c).addScaledVector(f,.3+sw).addScaledVector(l,s*.17);h.y-=.3;reach(b[k+'_UpperArm'],b[k+'_Forearm'],b[k+'_Hand'],h,w*C.tangan*this.cgT,V(l.x*s*.6,-.7,l.z*s*.6).addScaledVector(f,-.4))}}
 skin(){for(const m of this.mesh)if(m[1].visible){const u=m[1].material.uniforms;u.flash.value=this.flash*.9;u.sw.value.copy(this.life.hem);u.tint.value=this.rageT>0?.32+.18*Math.sin(time*9):0}}
 // seconds taken to flow from one move into the next: a blow lands at once, standing up takes its time
 joinFor(){if(this.life.gest)return .45;if(!this.one)return .28;return JOIN[this.st]||.14}
 // instead of mixing two moves, start the new one at once and let the difference to the old pose fade away. Nothing jumps, and no joint takes a short cut
 join(dt){const m=this.man,q=m.quaternion,iq=_jq.copy(q).invert(),root=this.bl[0];
  if(this.joinT!=null){this.offL=this.joinT;this.offT=0;this.joinT=null;if(!this.seen)this.offT=9;else{this.bl.forEach((b,i)=>{const o=this.off[i].copy(this.shown[i]);if(!i)o.premultiply(iq);o.multiply(_jp.copy(b.quaternion).invert());if(o.w<0)o.set(-o.x,-o.y,-o.z,-o.w)});this.offP.copy(this.shownP).sub(m.position).applyQuaternion(iq).sub(root.position)}}
  if(this.offT<this.offL){this.offT+=dt;const u=1-Math.min(1,this.offT/this.offL),w=u*u*(3-2*u);this.bl.forEach((b,i)=>b.quaternion.premultiply(_jp.identity().slerp(this.off[i],w)));this.rootP=(this.rootP||V()).copy(this.offP).multiplyScalar(w)}else this.rootP?.set(0,0,0);
  this.seen=true;if(this.rootP)m.position.add(_jv.copy(this.rootP).applyQuaternion(q));this.keep(_jv.copy(root.position).applyQuaternion(q).add(m.position))}
 // remember the pose on screen, the hips in world terms
 keep(p){this.bl.forEach((b,i)=>this.shown[i].copy(b.quaternion));this.shown[0].premultiply(this.man.quaternion);this.shownP.copy(p)}
 // a kick at a man on the floor goes down to him
 stomp(){if(this.st!=='atk'||this.d.a.type!=='ground'||this.d.a.two||!this.d.tg||!this.one)return;const a=this.d.a,t=this.one.time-a.t,w=t<0?clamp(1+t/.2,0,1):clamp(1-(t-.05)/.22,0,1);if(w<=0)return;at(this.d.tg.b.Spine1,_h);_h.y+=.13;reach(this.b.R_Thigh,this.b.R_Calf,this.b.R_Foot,V().copy(_h),w*w*(3-2*w),this.fwd(V()).setY(.3))}
 // thrown: arms and legs trail loosely
 flail(){const t=time*9+this.ph*6,k=.38,h=at(this.b.Pelvis,_f),c=at(this.b.Spine2,_g).sub(h).normalize(),ax=_v1.set(-c.z,0,c.x);if(ax.lengthSq()<.1)return;ax.normalize();
  for(const [s,p] of [['L',0],['R',2.6]]){turnBone(this.b[s+'_Thigh'],_q.setFromAxisAngle(ax,(Math.sin(t+p)*.55)*k));turnBone(this.b[s+'_Calf'],_q.setFromAxisAngle(ax,-(Math.sin(t+p+1)*.5+.5)*k));turnBone(this.b[s+'_UpperArm'],_q.setFromAxisAngle(c,(Math.sin(t*.8+p*1.7)*.7)*k))}}
 // keep a foot that is on the floor exactly where it was put down
 plant(dt){const ok=!this.down&&!(this.st==='dicekup'&&this.d.S.f>1)&&this.pos.y<.02&&this.st!=='terkam'&&this.st!=='kena'&&this.st!=='held'&&this.st!=='dodge'&&this.st!=='vic'&&this.st!=='up';for(const F of this.feet){const foot=this.b[F.k+'_Foot'],p=at(foot,_f),low=p.y<.15;
  if(F.lock){F.off.set(F.lock.x-p.x,0,F.lock.z-p.z);if(!ok||p.y>.165||F.off.length()>.2)F.lock=null}
  else{F.off.multiplyScalar(Math.exp(-13*dt));if(ok&&low&&F.off.length()<.05){F.lock=V(p.x+F.off.x,0,p.z+F.off.z);this.tread()}}
  if(ok){p.add(F.off);p.y=Math.max(p.y,.1);if(F.off.lengthSq()>1e-6||p.y<=.1){foot.getWorldQuaternion(_fq);reach(this.b[F.k+'_Thigh'],this.b[F.k+'_Calf'],foot,p,1);foot.parent.getWorldQuaternion(_p);foot.quaternion.copy(_p.invert().multiply(_fq));foot.updateMatrixWorld(true)}}}}
 tread(){const s=Math.hypot(this.v.x,this.v.z);if(s<.6||time-(this.stepT||0)<.14)return;this.stepT=time;snd.play('ft',(this.isP?1:.55)*clamp(s/2.4,.45,1.15),this.pos,this.life.pr.speed<1?.88:1)}
 // arms round a man on the shoulder, or both hands on the bat
 grip(dt){const f=this.fwd(V()),l=V(f.z,0,-f.x);this.loadW=damp(this.loadW||0,this.load?1:0,this.load?16:12,dt);
  // the near arm is wrapped round his legs; the other one helps on the way up and on the way out
  if(this.loadW>.02&&this.load){const e=this.load,b=e.b,k=e.d.k,th=at(b.L_Thigh,V()).add(at(b.R_Thigh,_t)).multiplyScalar(.5),kn=at(b.L_Calf,V()).add(at(b.R_Calf,_t)).multiplyScalar(.5),down=V(0,-.7,0).addScaledVector(f,-.35);this.offW=damp(this.offW??1,this.st==='carry'?0:1,9,dt);
   const hug=V().lerpVectors(th,kn,.62).addScaledVector(f,.1).addScaledVector(l,.06),low=V().copy(th).addScaledVector(f,-.02),early=clamp(1.4-k*2,0,1);hug.lerp(_h.copy(low).addScaledVector(l,-.17),early);
   reach(this.b.R_UpperArm,this.b.R_Forearm,this.b.R_Hand,hug,this.loadW*Math.min(1,k*5),_v1.copy(down).addScaledVector(l,-.8));
   reach(this.b.L_UpperArm,this.b.L_Forearm,this.b.L_Hand,_h.copy(low).lerp(kn,k*.35).addScaledVector(l,.17),this.loadW*this.offW*Math.min(1,k*5),_v1.copy(down).addScaledVector(l,.8))}
  const loco=this.st==='move'||this.st==='block'||this.st==='pick'&&false,sp=Math.hypot(this.v.x,this.v.z),c=this.club,blk=this.st==='block',mv=clamp(sp/.5,0,1);
  // bat: over the shoulder when at ease, up and ready when moving in a fight, across the body to block
  this.shW=damp(this.shW||0,c&&loco&&!blk&&this.guard<=0?1:0,9,dt);this.rdW=damp(this.rdW||0,c&&loco&&!blk&&this.guard>0?mv:0,10,dt);this.bbW=damp(this.bbW||0,c&&blk?1:0,18,dt);this.swW=damp(this.swW||0,c&&this.st==='atk'&&this.d.a.two?1:0,20,dt);this.batW=0;if(!c)return;
  const s2=at(this.b.Spine2,V()),dir=this.batDir||(this.batDir=V()),put=(R,w,d,L)=>{const down=V(0,-1,0);reach(this.b.R_UpperArm,this.b.R_Forearm,this.b.R_Hand,R,w,_v1.copy(down).addScaledVector(l,-.5));if(L)reach(this.b.L_UpperArm,this.b.L_Forearm,this.b.L_Hand,L,w,_v1.copy(down).addScaledVector(l,.3));if(w>this.batW){this.batW=w;dir.copy(d).normalize()}};
  if(this.shW>.02)put(V().copy(s2).addScaledVector(l,-.2).addScaledVector(f,.2).setY(s2.y-.04),this.shW,V(0,.62,0).addScaledVector(f,-.75).addScaledVector(l,.12));
  if(this.rdW>.02){const R=V().copy(s2).addScaledVector(l,-.16).addScaledVector(f,.2).setY(s2.y+.02),d=V(0,.95,0).addScaledVector(f,-.3).addScaledVector(l,-.12);put(R,this.rdW,d,V().copy(R).addScaledVector(d,-.1).addScaledVector(f,.03))}
  if(this.bbW>.02){const h=at(this.b.Head,V()),R=V().copy(h).addScaledVector(f,.36).addScaledVector(l,-.24).setY(h.y-.12);put(R,this.bbW,V(0,.3,0).addScaledVector(l,1),V().copy(R).addScaledVector(l,.4).setY(h.y+.02))}
  // through the hit the bat sweeps level across the front, from one side to the other
  if(this.swW>.02&&this.st==='atk'&&this.one&&this.d.a.clip!=='slam'){const a=this.d.a,dt0=this.one.time-a.t,w=clamp(1.25-Math.abs(dt0)/.13,0,1);if(w>0){const p=clamp(dt0*9,-1.35,1.35)*(a.clip==='swB'?-1:1);this.batW=w;dir.set(0,-.12,0).addScaledVector(f,Math.cos(p)).addScaledVector(l,Math.sin(p)).normalize()}}
  // during a swing the left hand stays on the handle just below the right one
  if(this.swW>.02){const g=gripAxis(this,V());const R=at(this.b.R_Hand,V());reach(this.b.L_UpperArm,this.b.L_Forearm,this.b.L_Hand,_h.copy(R).addScaledVector(g,-.105),this.swW*.9)}}
 // hands: block in front of the face, or hold on to someone
 hands(dt){this.blockW=damp(this.blockW,this.st==='block'&&!this.item?.k.two&&!this.club?1:0,18,dt);const holding=this.st==='hold'&&this.held,act=this.d.act;this.grabW=damp(this.grabW,holding?1:this.st==='reach'&&this.sT<.4+(this.d.warn||0)?.9:0,16,dt);this.rW=damp(this.rW??1,holding&&act?.clip==='rjab'?0:1,22,dt);this.heldW=damp(this.heldW||0,this.st==='held'?1:0,10,dt);
  this.binW=damp(this.binW||0,this.item?.k.two&&this.st!=='throw'&&this.st!=='pick'?1:0,14,dt);if(this.blockW<.02&&this.grabW<.02&&this.heldW<.02&&this.binW<.02)return;
  const f=this.fwd(V()),l=V(f.z,0,-f.x),down=V(0,-1,0).addScaledVector(f,-.2);
  if(this.blockW>.02){const h=at(this.b.Head,V());for(const [k,s] of SIDES)reach(this.b[k+'_UpperArm'],this.b[k+'_Forearm'],this.b[k+'_Hand'],_h.copy(h).addScaledVector(f,.24).addScaledVector(l,s*.085).setY(h.y-.02),this.blockW,down)}
  if(this.binW>.02){const c=at(this.b.Spine1,V());for(const [k,s] of SIDES)reach(this.b[k+'_UpperArm'],this.b[k+'_Forearm'],this.b[k+'_Hand'],_h.copy(c).addScaledVector(f,.43).addScaledVector(l,s*.25),this.binW,down)}
  if(this.grabW>.02){const o=this.held;for(const [k,s] of SIDES){const t=o?at(o.b.Spine2,_h).addScaledVector(f,-.13).addScaledVector(l,s*.13):at(this.b.Spine2,_h).addScaledVector(f,.55).addScaledVector(l,s*.14);t.y+=.09;reach(this.b[k+'_UpperArm'],this.b[k+'_Forearm'],this.b[k+'_Hand'],t,this.grabW*(k==='R'?this.rW:1),down)}}
  if(this.heldW>.02&&this.heldBy)for(const k of['L','R']){const o=k==='L'?'R':'L',t=at(this.heldBy.b[o+'_Forearm'],_h).lerp(at(this.heldBy.b[o+'_Hand'],_g),.55);t.y-=.03;reach(this.b[k+'_UpperArm'],this.b[k+'_Forearm'],this.b[k+'_Hand'],t,this.heldW*.9,down)}}
 showRing(dt){const R=this.ring,u=R.material.uniforms,ko=this.hp<=0;R.visible=this.man.visible&&(!this.rival||!ko)&&this.st!=='cekup'&&this.st!=='cekup2'&&this.st!=='dicekup';if(!R.visible)return;R.position.x=this.pos.x;R.position.z=this.pos.z;if(this.down){const h=at(this.b.Spine,_h);R.position.x=h.x;R.position.z=h.z}R.rotation.y=cm.yaw;
  this.hpS=damp(this.hpS??1,ko&&this.mate?clamp(this.help/GANG.helpTime,.02,1):this.hp/100,10,dt);u.hp.value=this.hpS;u.ko.value=ko&&this.mate?.6+.4*Math.sin(time*6):0;u.glow.value=this.rageT>0||this.isP&&this.rage>=RAGE.max?.6+.4*Math.sin(time*8):0;let s=1+Math.max(0,this.flash)*.15;
  // about to answer a blocked blow: his ring swells and burns, and the edge of his body lights up
  if(this.rival){const b=this.d.balas&&this.st==='atk'&&this.phase==='startup'?1:0;if(b||this.nyala){this.nyala=b;for(const m of this.mesh)m[1].material.uniforms.rim.value.set(...(b?BIJAK.nyala:[.42,.36,.16]))}u.glow.value=b;if(b){s=1.45+.12*Math.sin(time*26)}}
  R.scale.set(s,1,s)}
}
const _m=V(),_v1=V(),mid=(e,v)=>at(e.b.Pelvis,v).lerp(at(e.b.Spine2,_t),.5);
// direction of a stick held in the right hand: out on the thumb's side
const gripAxis=(o,v)=>{const p=at(o.b.R_Finger2,_x).sub(at(o.b.R_Hand,_y)).normalize();v.copy(at(o.b.R_Finger1,_z)).sub(at(o.b.R_Finger4,_y)).normalize();return v.addScaledVector(p,-v.dot(p)).normalize()};
// ---------- a man over the right shoulder: bent double, belly down, head and arms hanging behind, legs in front.
// The poses are worked out once from the skeleton. stand: slumped on his feet, facing the one who lifts him. drape: over the shoulder
let LIMP=null;
function limp(o){if(LIMP)return LIMP;const m=o.man,b=o.b,X=V(1,0,0),keep=o.bl.map(x=>x.quaternion.clone()),mp=m.position.clone(),mr=m.rotation.clone(),idle=clips.find(c=>c.name==='idle');
 const base=()=>{for(const t of idle.tracks){const i=t.name.lastIndexOf('.');if(t.name.slice(i)==='.quaternion'){const x=o.bl.find(q=>q.name===t.name.slice(0,i));x&&x.quaternion.fromArray(t.values,0)}}m.position.set(0,0,0);m.rotation.set(0,0,0);m.updateMatrixWorld(true)},bend=(n,a)=>turnBone(b[n],_q.setFromAxisAngle(X,a)),read=()=>{const q=o.bl.map(x=>x.quaternion.clone());q[0].premultiply(m.quaternion);return q};
 base();m.rotation.x=.12;m.updateMatrixWorld(true);for(const n of['Spine','Spine1','Spine2'])bend(n,.17);bend('Neck',.3);bend('Head',.2);for(const [k,s] of SIDES){aimBone(b[k+'_Thigh'],b[k+'_Calf'],s*.1,-1,.4);aimBone(b[k+'_Calf'],b[k+'_Foot'],s*.02,-1,-.5);aimBone(b[k+'_UpperArm'],b[k+'_Forearm'],s*.3,-1,.3);aimBone(b[k+'_Forearm'],b[k+'_Hand'],s*.05,-1,.5)}const stand=read();
 base();m.rotation.x=1.32;m.updateMatrixWorld(true);bend('Spine',.3);bend('Spine1',.34);bend('Spine2',.3);bend('Neck',.12);bend('Head',.1);for(const [k,s] of SIDES){aimBone(b[k+'_Thigh'],b[k+'_Calf'],s*.07,-.9,-.42);aimBone(b[k+'_Calf'],b[k+'_Foot'],s*.03,-.84,-.54-s*.06);aimBone(b[k+'_UpperArm'],b[k+'_Forearm'],s*.22,-1,.12+s*.1);aimBone(b[k+'_Forearm'],b[k+'_Hand'],s*-.05,-1,.28)}const drape=read();
 const back=stand.map(q=>q.clone());back[0].premultiply(_q.setFromAxisAngle(X,-1));o.bl.forEach((x,i)=>x.quaternion.copy(keep[i]));m.position.copy(mp);m.rotation.copy(mr);m.updateMatrixWorld(true);return LIMP={stand,drape,back}}
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const LIFTING={lift:1,carry:1,heave:1};
function carryLoads(dt){for(const o of all){const e=o.load;if(!e||e.st!=='up'){if(e)o.load=null;continue}if(!LIFTING[o.st]){o.dropLoad();continue} // a carrier who was stopped lets go
 const d=e.d,f=o.fwd(V()),l=V(f.z,0,-f.x),k=d.k,P=limp(e),m=e.man;
 if(!d.q0){d.q0=e.bl.map(x=>x.quaternion.clone());d.q0[0].premultiply(m.quaternion).premultiply(_q.setFromAxisAngle(UP,-(o.yaw+Math.PI)));d.p0=at(e.b.Pelvis,V())}
 const s1=ease(k/.52),s2=ease((k-.36)/.64),sh=at(o.b.R_UpperArm,V()).addScaledVector(f,.05).addScaledVector(l,-.02);sh.y+=.135;
 const T=V().copy(o.pos).addScaledVector(f,.5).addScaledVector(l,-.16).setY(.84);T.lerpVectors(d.p0,T,s1).lerp(sh,s2);T.y+=Math.sin(s2*Math.PI)*.07;
 let hv=0,slam=false;if(o.st==='heave'){const S=o.d.S,q=clamp((o.one.time-S.from)/(S.t-S.from),0,1);slam=o.d.slam;hv=ease((q-.3)/.7);T.y+=Math.sin(Math.min(1,q/.5)*Math.PI)*.07;_h.copy(o.pos).addScaledVector(f,slam?.8:.68).addScaledVector(l,-.08).setY(slam?.86:1.4);T.lerp(_h,hv);T.y+=Math.sin(hv*Math.PI)*(slam?.3:.12)}
 // weight swings with every step; now and then he kicks
 d.kick=(d.kick??.6)-dt;if(d.kick<0){d.kick=rnd(.9,1.8);d.wild=1}d.wild=(d.wild||0)*Math.exp(-3*dt);const sp=Math.hypot(o.v.x,o.v.z),st=Math.sin(o.ph*Math.PI*4),A=s2*(1-hv),jo=e.jolt.length();e.jolt.multiplyScalar(Math.exp(-5*dt));
 m.position.set(0,0,0);m.rotation.set(0,o.yaw+Math.PI,0);
 e.bl.forEach((b,i)=>{b.quaternion.copy(d.q0[i]).slerp(P.stand[i],s1).slerp(P.drape[i],s2);if(hv)b.quaternion.slerp((slam?P.back:P.stand)[i],hv)});m.updateMatrixWorld(true);
 const side=l,w=(d.wild*.3+jo*.35)*A,bob=st*Math.min(1,sp)*.05*A;turnBone(e.b.Spine1,_q.setFromAxisAngle(side,bob+Math.sin(time*9)*w*.4));for(const [n,p] of [['L',0],['R',2.2]]){turnBone(e.b[n+'_Thigh'],_q.setFromAxisAngle(side,-bob+Math.sin(time*12+p)*w*.8));turnBone(e.b[n+'_Calf'],_q.setFromAxisAngle(side,-Math.max(0,Math.sin(time*12+p+1))*w));turnBone(e.b[n+'_UpperArm'],_q.setFromAxisAngle(side,bob*2.4+Math.sin(time*7+p)*w))}
 m.position.copy(T).sub(at(e.b.Pelvis,_g));e.pos.set(T.x,0,T.z);e.yaw=o.yaw+Math.PI;m.updateMatrixWorld(true);e.keep(at(e.bl[0],_g))}}
// height of the hips in a clip at a given moment
const hipsAt=(name,t)=>{const k=clips.find(c=>c.name===name).tracks.find(t=>/position$/.test(t.name)),n=k.times.length;let i=0;while(i<n-1&&k.times[i]<t)i++;return k.values[i*3+1]};
const _f=V(),_g=V(),_h=V(),SIDES=[['L',1],['R',-1]],UP=V(0,1,0),_fq=new THREE.Quaternion,STEP0={run:-.05,walkn:-.075},PACE={walk:MOVE.walk,walkn:1.402,walkb:.713,run:4.0,stl:MOVE.strafe,str:MOVE.strafe,back:MOVE.back},FREE={move:1,block:1,carry:1,up:1,cekup:1,cekup2:1,dicekup:1};
const LIMBS=['L_Hand','R_Hand','L_Foot','R_Foot'],JOIN={cekup:.24,cekup2:.24,dicekup:.2,lompat:.13,terkam:.12,kena:.1,hit:.07,fall:.12,atk:.13,dodge:.11,getup:.34,lift:.3,heave:.2,vic:.08,fin:.13,throw:.14,pick:.22,hold:.12,rage:.13,taunt:.3},_jq=new THREE.Quaternion,_jp=new THREE.Quaternion,_jv=V(),BUMP={move:1,block:1,taunt:1};
const koed=()=>{kos++;player.gain(RAGE.ko)};
const stats={tandem:0,refused:0,stuck:0,wall:0};

// ---------- what happens in each state, every step
const STEP={
 lift(o,dt,c,d){o.v.set(0,0,0);o.guard=1;const e=d.e,t=o.one.time;if(o.load!==e||e.st!=='up'){o.load=null;o.stopOne();o.set('move');return}o.yaw+=wrap(d.aim-o.yaw)*(1-Math.exp(-14*dt));e.d.k=clamp((t-d.L.at)/(LIFT.end-d.L.at),0,1);
  if(d.L===LIFT.floor&&t<d.L.at){const h=mid(e,_h),r=Math.hypot(h.x-o.pos.x,h.z-o.pos.z)-.5;const m=clamp(r,-2.4*dt,3.2*dt),f=o.fwd(_x);o.pos.x+=f.x*m;o.pos.z+=f.z*m}
  if(e.d.k>=1){o.dip=1;snd.play('gr',.8,o.pos,.8);o.stopOne();o.set('carry',{wait:rnd(.5,1.3)});if(o.isP)say('Baling atau hempas',.9)}},
 carry(o,dt,c,d){if(!o.load){o.set('move');return}const e=o.load;o.guard=1;if(o.rageT<=0){o.stam=Math.max(0,o.stam-LIFT.drain*dt);o.restT=.5}
  if(o.isP)o.move(dt,c.x,c.z,null);
  else{ // look for the nearest of the others to throw him at, otherwise towards the middle of the room
   let t=null,s0=6;for(const q of all)if(q!==e&&q.rival!==o.rival&&q.man.visible&&!q.down&&!q.busy&&o.dist(q)<s0){s0=o.dist(q);t=q}const a=t?o.to(t):Math.atan2(-o.pos.x,-o.pos.z);o.move(dt,Math.sin(a)*.4,Math.cos(a)*.4,null);d.wait-=dt;if(d.wait<0&&Math.abs(wrap(a-o.yaw))<.4){o.heave(!t&&Math.random()<.6,a);return}}
  if(o.sT>LIFT.max||o.stam<=0){if(o.isP)say('Terlalu berat',.8);o.dropLoad();o.set('move');return}},
 heave(o,dt,c,d){o.v.set(0,0,0);o.guard=2;const t=o.one.time,S=d.S;if(t<S.t){o.yaw+=wrap(d.aim-o.yaw)*(1-Math.exp(-12*dt));if(!o.load){o.stopOne();o.set('move')}return}
  if(!d.out){d.out=1;const p=o.power;if(d.slam)o.letGo(1.6,-5,S.dmg*p,{quake:S.quake,toss:1,at:S.fall,rate:S.fallRate});else o.letGo(S.speed,S.up,S.dmg*p,{toss:1,at:S.fall,rate:S.fallRate});o.gain(RAGE.fling);snd.play('wb',1,o.pos);if(o.isP)shake(o.yaw,.5)}
  if(t>S.t+.4){o.stopOne();o.set('move')}},
 up(o,dt,c,d){o.v.set(0,0,0);o.kb.set(0,0,0);const h=d.by;if(!h||h.load!==o){o.pos.y=0;o.stopOne();o.set('move');return}},
 pick(o,dt,c,d){o.v.set(0,0,0);o.yaw+=wrap(d.aim-o.yaw)*(1-Math.exp(-14*dt));const t=o.one.time;if(!d.got&&t>=PICK.t){d.got=1;o.one.timeScale=PICK.out;if(d.it.st==='floor'&&Math.hypot(d.it.pos.x-o.pos.x,d.it.pos.z-o.pos.z)<PICK.range+.3){items.take(d.it,o);snd.play(d.it.kind==='tong'?'tn':'wd',.35,o.pos,1.2)}}if(t>1.45){o.stopOne();o.set('move')}},
 throw(o,dt,c,d){o.v.set(0,0,0);const t=o.one.time,h=d.h;if(t<h.t){if(d.tg&&!d.tg.down)d.aim=o.to(d.tg);o.swing(d.aim,16,dt)}else if(!d.out){d.out=1;items.fling(o,d.aim,d.tg);snd.play('wb',1,o.pos)}if(t>h.t+.4){o.stopOne();o.set('move')}},
 rage(o,dt,c,d){o.v.set(0,0,0);o.flash=.5;if(!d.out&&o.sT>=RAGE.roar*.7){d.out=1;const B=RAGE.burst;for(const e of all)if(e.rival!==o.rival&&e.man.visible&&!e.down&&!e.busy&&o.dist(e)<B.range){const v=V(e.pos.x-o.pos.x,0,e.pos.z-o.pos.z).normalize();e.hp=Math.max(0,e.hp-B.dmg);e.fall(o,'fallb');e.kb.copy(v).multiplyScalar(B.kb)}snd.play('sl',1,o.pos);puff(o.pos,1.4);shake(o.yaw,2);buzz(60)}if(o.sT>RAGE.roar+.3){o.stopOne();o.set('move')}},
 // the finishing move: each blow in the list, with the other one kept at the right distance
 fin(o,dt,c,d){o.v.set(0,0,0);o.guard=3;const L=d.F.list,e=d.e,k=L[d.i];if(d.i<0||d.done&&!k.last&&o.one.time>k.t+.12){d.i++;d.done=false;const n=L[d.i];o.play(n.clip,n.in,n.from);snd.play(n.last?'wb':'wh',1,o.pos);return}
  if(!d.freed){o.yaw+=wrap(o.to(e)-o.yaw)*(1-Math.exp(-14*dt));const f=o.fwd(_x);if(e.st==='vic'){e.pos.x=damp(e.pos.x,o.pos.x+f.x*k.d,16,dt);e.pos.z=damp(e.pos.z,o.pos.z+f.z*k.d,16,dt)}else{const l=o.dist(e)-k.d;if(l>0){o.pos.x+=f.x*Math.min(l,4*dt);o.pos.z+=f.z*Math.min(l,4*dt)}}}
  if(!d.done&&o.one.time>=k.t){d.done=true;o.one.timeScale=k.last?1:1.3;const f=o.fwd(V());e.hp=Math.max(0,e.hp-k.dmg);e.barT=3;o.stop=k.last?.12:.06;e.stop=k.last?.14:.07;at(e.b[k.low?'L_Thigh':k.fold||k.quake?'Spine1':'Head'],_h);spark(_h,k.last?1.8:1.2);snd.play(k.quake?'sl':/low|mid|spin|knee/.test(k.clip)?'kk':k.last?'ph':'pl',1,e.pos);if(k.last)snd.play('dp',1,e.pos);shake(o.yaw,k.last?1.6:.7);buzz(k.last?50:18);
   if(k.fall){e.fall(o,k.fall);e.kb.copy(f).multiplyScalar(k.kb)}else if(e.st==='vic'){const w=V().copy(f);if(k.tw)w.applyAxisAngle(UP,k.tw);if(k.fold)w.multiplyScalar(-.7*k.fold);e.jolt.copy(w).multiplyScalar(1.2);e.life.knock(w,2.6);e.play(k.fold?'hitc':'hith',.9)}
   if(k.quake){if(e.hp<=0&&e.st==='fall'&&!e.d.ko){e.d.ko=true;koed()}e.d.lie=0;puff(e.pos,1.6);for(const q of all)if(q!==e&&q.rival!==o.rival&&q.man.visible&&!q.down&&!q.busy&&q.dist(e)<k.quake){const v=V(q.pos.x-e.pos.x,0,q.pos.z-e.pos.z).normalize();q.hp=Math.max(0,q.hp-10);q.fall(e,'falls');q.kb.copy(v).multiplyScalar(3.4)}}
   if(k.last)d.freed=1}
  if(k?.last&&d.done&&o.one.time>k.t+.42){o.stopOne();o.rageT=0;o.set('move')}},
 vic(o,dt,c,d){o.v.set(0,0,0);if(!d.by||d.by.st!=='fin'||d.by.d.e!==o){o.stopOne();o.set('move');return}o.yaw+=wrap(o.to(d.by)-o.yaw)*(1-Math.exp(-14*dt));if(o.one&&o.one.time>=o.one.getClip().duration-.03)o.stopOne()},
 move(o,dt,c){o.move(dt,c.x,c.z,c.face);if(c.block)o.set('block')},
 block(o,dt,c){o.guard=1.5;let f=c.face;if(f==null){const t=o.pickTarget(4);f=t?o.to(t):o.yaw}o.move(dt,c.x*.7,c.z*.7,f);if(!c.block&&o.sT>.1)o.set('move')},
 atk(o,dt,c,d){const a=d.a,t=o.one.time;
  if(d.tg&&t<a.t&&!d.tg.down||a.type==='ground'&&d.tg)d.aim=o.to(d.tg);
  // the warning: the first part of the wind-up is drawn out, and the attacker lights up
  const s=a.from||0,w=(a.t-s)*.45;if(d.warn&&t<s+w){o.one.timeScale=w/(d.warn+w/a.in);o.flash=Math.max(o.flash,d.balas?.9:a.type==='heavy'?.55:.25)}else if(d.warn){d.warn=0;o.one.timeScale=a.in}
  if(t<a.t)o.swing(d.aim,16,dt);
  const f=o.fwd(_x),k=t<a.t+(a.type==='tackle'?a.act:0)?d.step:t<a.t+.12&&a.type!=='ground'?.5:0;o.v.set(f.x*k,0,f.z*k);
  if(!d.air&&t>a.t-.12){d.air=1;snd.play(a.two||a.type!=='light'?'wb':'wh',a.two?1.2:1,o.pos,a.two?1.1:1)}
  if(t>=a.t-.02&&!d.past){o.sweep(a);if(o.st!=='atk')return;if(t>a.t+a.act){d.past=1;o.one.timeScale=o.outRate(a)}}
  const end=a.to?a.t+a.to:o.one.getClip().duration*.84;
  if(t>=end||o.canChain&&t>a.t+.3&&Math.hypot(c.x,c.z)>.3){o.lastAt=time;o.stopOne();o.set('move')}},
 hit(o,dt,c,d){if(d.side==='front'&&!d.dizzy)o.yaw+=wrap(d.face-o.yaw)*(1-Math.exp(-14*dt));o.v.set(0,0,0);if(o.sT>d.len){o.stopOne();o.set('move')}},
 fall(o,dt,c,d){const a=o.one,dur=a.getClip().duration;if(d.air&&flying(o,dt,d))return;if(d.thrown)for(const e of all)if(e!==o&&e!==d.from&&e.rival===o.rival&&!e.busy&&!e.down&&e.inv<=0&&e.man.visible&&o.sT<.7&&o.dist(e)<.8){e.hp=Math.max(0,e.hp-(e.rival?10:4));e.barT=3;_h.copy(o.kb).multiplyScalar(.6);e.fall(o,'falls');e.kb.copy(_h);snd.play('ph',.9,e.pos)}
  if(!d.boom&&a.time>dur*({falls:.6,fallb:.3}[d.clip]||.45)){d.boom=1;snd.play('bf',o.isP?1:.85,o.pos);puff(o.pos,.8)}
  if(a.time>=dur-.02){d.lie+=dt;if(d.ko){if(o.isP){if(d.lie>2.5)o.rise()}else if(o.mate){ // a friend stays down until the player stands over them, or long enough passes
     const by=!player.down&&player.dist(o)<GANG.help;o.help=clamp(o.help+(by?dt:-dt),0,GANG.helpTime);if(o.help>=GANG.helpTime||d.lie>GANG.down){if(by)say('Bangun, '+NAMES[o.who]+'!',1);o.rise(true)}}}else if(!o.rival&&d.lie>.12&&(c.block||Math.hypot(c.x,c.z)>.4))o.rise(true);else if(d.lie>(o.rival?1.15:1.1))o.rise()}},
 getup(o){o.v.set(0,0,0);if(o.one.time>o.one.getClip().duration*.93){o.stopOne();o.inv=.35;o.set('move')}},
 taunt(o,dt,c,d){o.v.set(0,0,0);const p=o.pickTarget(6);if(p)o.yaw+=wrap(o.to(p)-o.yaw)*(1-Math.exp(-5*dt));if(c.block||o.sT>d.len){o.stopOne();o.set('move')}},
 dodge(o,dt,c,d){const D=FIGHT.dodge,k=o.sT/d.len;if(o.sT>D.safeFrom&&o.sT<D.safeTo)o.inv=Math.max(o.inv,.03);const s=D.speed*Math.max(0,1-k*k*1.25)*(d.clip==='roll'?.9:1);o.v.set(Math.sin(d.a)*s,0,Math.cos(d.a)*s);if(k>=1){o.stopOne();o.set('move')}},
 reach(o,dt,c,d){const w=d.warn||0;if(o.sT<w){o.flash=Math.max(o.flash,.4);o.v.set(0,0,0)}o.swing(d.tg?o.to(d.tg):d.aim,16,dt);const t=o.sT-w,f=o.fwd(_x),far=d.tg?clamp((o.dist(d.tg)-.7)*6,0,3.6):1.2,k=t>0&&t<.3?far:0;if(t>0)o.v.set(f.x*k,0,f.z*k);
  if(d.tg&&!d.tg.down&&t>.14&&t<.42&&o.dist(d.tg)<FIGHT.grabRange&&Math.abs(wrap(o.to(d.tg)-o.yaw))<.8&&o.seize(d.tg))return;if(t>.6){o.grabCd=FIGHT.grabCool*.5;o.set('move')}},
 hold(o,dt,c,d){const e=o.held;o.v.set(0,0,0);if(!e){o.stopOne();o.set('move');return}o.guard=2;const h=d.act;
  if(h){const t=o.one.time;
   if(d.k==='g'){o.yaw+=wrap(d.wish-o.yaw)*(1-Math.exp(-7*dt));if(t>=h.t){const f=o.fwd(V());o.let(e);o.gain(RAGE.fling);e.hp=Math.max(0,e.hp-h.dmg*o.power*e.takes);e.barT=3;e.fall(o,'fallb');e.d.thrown=1;e.kb.copy(f).multiplyScalar(h.push);snd.play('wb',1,o.pos);o.set('rec',{len:.45})}return}
   if(!d.done&&t>=h.t){d.done=true;d.n++;d.after=o.sT;o.gain(RAGE.hold);e.hp=Math.max(0,e.hp-h.dmg*o.power*e.takes);e.barT=3;e.jolt.copy(o.fwd(_g)).multiplyScalar(1.1);o.stop=.06;e.stop=.07;spark(at(e.b[d.k==='k'?'Spine1':'Head'],_h),1);snd.play(d.k==='k'?'kk':'pl',1,e.pos);if(o.isP||e.isP){shake(o.yaw,.5);buzz(16)}
    if(e.hp<=0||d.n>=FIGHT.holdHits){const f=o.fwd(V());o.let(e);e.fall(o,'falls');e.kb.copy(f).multiplyScalar(2.6);o.set('rec',{len:.4});return}}
   if(t>h.t+h.free){d.act=null;o.stopOne()}}
  else{if(Math.hypot(c.x,c.z)>.3)o.yaw+=clamp(wrap(Math.atan2(c.x,c.z)-o.yaw),-2.4*dt,2.4*dt);if(o.sT>FIGHT.holdMax+d.n*.5){const f=o.fwd(V());o.let(e);e.force('move');o.set('move');o.kb.copy(f).multiplyScalar(-2);e.kb.copy(f).multiplyScalar(2);snd.play('gr',.7,o.pos)}}},
 rec(o,dt,c,d){o.v.set(0,0,0);if(o.sT>d.len){o.stopOne();o.set('move')}},
 held(o,dt,c,d){o.v.set(0,0,0);if(d.lock>0)d.lock-=dt;const h=o.heldBy;if(!h){o.set('move');return}const f=h.fwd(_x);o.pos.x=damp(o.pos.x,h.pos.x+f.x*.66,14,dt);o.pos.z=damp(o.pos.z,h.pos.z+f.z*.66,14,dt);o.yaw+=wrap(h.yaw+Math.PI-o.yaw)*(1-Math.exp(-12*dt))}};
// thrown through the air: bowls over his own friends, then hits the floor. True while still flying
function flying(o,dt,d){o.v.set(0,0,0);o.vy-=9.8*dt;o.pos.y+=o.vy*dt;const c=mid(o,_g);
 if(d.toss&&d.from)for(const e of all)if(e!==o&&!d.hit.has(e)&&e.rival===o.rival&&e.man.visible&&!e.down&&!e.busy&&e.inv<=0&&d.hit.size<=LIFT.fling.hits&&c.y<1.9&&Math.hypot(c.x-e.pos.x,c.z-e.pos.z)<.85){d.hit.add(e);e.hp=Math.max(0,e.hp-LIFT.fling.hitDmg*d.from.power*e.takes);e.barT=3;_m.copy(o.kb).multiplyScalar(.65);const b=V().copy(_m);e.fall(d.from,'fallb');e.kb.copy(b);o.kb.multiplyScalar(.75);d.from.gain(RAGE.fling);spark(at(e.b.Spine2,_h),1.4);snd.play('ph',1,e.pos);if(d.from.isP){shake(d.from.yaw,.8);buzz(24)}}
 if(o.pos.y>0)return true;o.pos.y=0;d.air=0;d.boom=1;o.vy=0;const from=d.from,mine=o.isP||from?.isP;o.hp=Math.max(0,o.hp-d.dmg*o.takes);o.kb.multiplyScalar(.6);o.barT=4;const big=d.dmg>10;snd.play(big?'sl':'bf',1,o.pos);puff(mid(o,_h).setY(0),big?1.5:.7);if(mine&&big){shake(from?.yaw||0,1.5);buzz(45)}happened(o,time);if(o.hp<=0&&!d.ko){d.ko=true;if(o.rival)koed()}
 if(d.quake)for(const e of all)if(e!==o&&e.rival===o.rival&&e.man.visible&&!e.down&&!e.busy&&e.dist(from)<d.quake+.4){e.hp=Math.max(0,e.hp-8*e.takes);e.stagger(o,.7,2.4);if(e.hp<=0)e.fall(o,'falls')}
 return false}
// what a blow sounds like
function hitSound(res,a,it,o,p){if(res==='parry')snd.play('pr',1,p);else if(res==='block'){snd.play('bl',1,p);if(a.wpn)snd.play(it?.k.club?'wd':'gl',.6,p)}
 else if(a.wpn){snd.play(it?.k.club||!it?'bt':'ph',1,p);if(it&&!it.k.club)snd.play('wd',.4,p,1.5)}
 else{const foot=/terbang|kick|lowR|frR|round|midL|puntR|side|yokR|rnL|spin|knee/.test(a.clip);snd.play(foot?'kk':a.type==='light'?'pl':'ph',a.type==='light'?.9:1,p,a.type==='ground'?.85:1);if(a.type!=='light'||o.hp<=0)snd.play('dp',o.st==='fall'?1:.6,p)}}
// steer clear of other gang members, but not while closing in to strike
// mahu berjalan tetapi badan tidak bergerak (tersekat pada orang atau perabot): melangkah ke sisi sekejap, bergilir kiri dan kanan
function lepasSekat(o,c,dt){const S=o.sekat||={x:0,z:0,t:0,s:0,a:1},m=Math.hypot(c.x,c.z);if(o.st!=='move'||m<.4||Math.hypot(o.pos.x-S.x,o.pos.z-S.z)>.22){S.x=o.pos.x;S.z=o.pos.z;S.t=0;if(!(S.s>0))return c}
 S.t+=dt;if(S.s<=0&&S.t>.7){S.s=.5;S.a*=-1;S.t=0}if(S.s>0){S.s-=dt;const k=S.a*1.35,x=c.x*Math.cos(k)+c.z*Math.sin(k);c.z=-c.x*Math.sin(k)+c.z*Math.cos(k);c.x=x}return c}
function space(o,c){if(o.st!=='move'||o.vs===player&&o.ai?.mode==='press'||o.rival&&o.dist(player)>4.6)return c;let x=0,z=0;for(const e of o.rival?rivals:mates){if(e===o||e.down||!e.man.visible)continue;const d=o.dist(e);if(d<(o.ruang||LIFE.space)&&d>.01){const k=((o.ruang||LIFE.space)-d)/LIFE.space/d;x+=(o.pos.x-e.pos.x)*k;z+=(o.pos.z-e.pos.z)*k}}const l=Math.hypot(x,z);if(l>.08){c.x+=x/l*LIFE.spaceWeight;c.z+=z/l*LIFE.spaceWeight}return c}
// round walls, cars and columns, and through the gates
function find(o,c,goal){if(o.st==='move'&&!o.fetch)area.guide(o.pos,c,goal?.pos);return c}
// a friend left too far behind breaks off and runs back to the player
function leash(o,c){const d=o.dist(player);o.far=d>(o.far?4:9);if(o.far){c.x=(player.pos.x-o.pos.x)/d;c.z=(player.pos.z-o.pos.z)/d;c.face=null;c.block=false}return c}
function separate(){for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(!a.man.visible||!b.man.visible||a.down||b.down||a.held===b||b.held===a||a.st==='up'||b.st==='up'||a.busy&&b.busy)continue;let x=b.pos.x-a.pos.x,z=b.pos.z-a.pos.z,d=Math.hypot(x,z);if(d<.001){x=.01;d=.01}const m=a.rival&&b.rival?.8:.62;if(d<m){const cl=((a.v.x-b.v.x)*x+(a.v.z-b.v.z)*z)/d;if(cl>1.5&&BUMP[a.st]&&BUMP[b.st]){_h.set(x/d,0,z/d);b.life.bump(_h,cl*.55,a);a.life.bump(_h.negate(),cl*.3,b)}const k=(m-d)/d,s=a.busy||a.isP&&b.mate?0:b.busy?1:.5;a.pos.x-=x*k*s;a.pos.z-=z*k*s;b.pos.x+=x*k*(1-s);b.pos.z+=z*k*(1-s)}} // a friend steps aside for the player
 for(const o of all)if(!(o.pos.y>.05||o.s4))area.push(o.pos)}

// ---------- impact: flash, dust, thud, a nudge of the camera, a buzz. All pooled
const pool=(n,tex,color,blend)=>[...Array(n)].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({map:tex,color,transparent:true,depthWrite:false,blending:blend}));m.visible=false;m.t=0;m.renderOrder=4;scene.add(m);return m});
const paint=fn=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');x.translate(16,16);fn(x);return new THREE.CanvasTexture(cv)};
const sparks=pool(4,paint(x=>{x.fillStyle='#fff';for(let i=0;i<8;i++){x.rotate(Math.PI/4);x.beginPath();x.moveTo(-2.2,0);x.lineTo(0,i%2?-15:-9);x.lineTo(2.2,0);x.fill()}}),0xffe3a0,THREE.AdditiveBlending),dust=pool(8,paint(x=>{const g=x.createRadialGradient(0,0,1,0,0,15);g.addColorStop(0,'#fff8');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(-16,-16,32,32)}),0xb09a80,THREE.NormalBlending);
let sk=0,dk=0;const spark=(p,s)=>{const m=sparks[sk++%4];m.position.copy(p);m.s=s;m.t=.1;m.r=Math.random()*3;m.visible=true};
const puff=(p,s)=>{const lum=Math.min(1,area.lightAt(p.x,.3,p.z)[0]*1.1+.04);for(let i=0;i<3;i++){const m=dust[dk++%8];m.material.color.set(0xb09a80).multiplyScalar(lum);m.position.set(p.x+rnd(-.3,.3),(p.y||0)+.15,p.z+rnd(-.3,.3));m.s=s;m.t=.45;m.visible=true}};
const effects=dt=>{for(const s of sparks)if(s.visible){s.t-=dt;s.visible=s.t>0;s.scale.setScalar(s.s*(.6+(.1-s.t)*8));s.quaternion.copy(cam.quaternion);s.rotateZ(s.r)}for(const s of dust)if(s.visible){s.t-=dt;s.visible=s.t>0;const k=1-s.t/.45;s.scale.setScalar(s.s*(1+k*2.6));s.position.y+=dt*.35;s.material.opacity=.55*(1-k);s.quaternion.copy(cam.quaternion)}};
const shake=(yaw,s)=>{const k=CAM.kick*s;cm.kick.set(Math.sin(yaw)*k,-k*.5,Math.cos(yaw)*k)},buzz=ms=>{try{navigator.vibrate?.(ms)}catch{}};
const snd=createSound(),wake=()=>snd.wake();
const lompat=createLompat({all,area,snd,at,reach,shake,buzz,puff,spark,ATTACKS,RAGE,koed,happened:(o,t)=>happened(o,t),now:()=>time,perlahan(){gerakT=LOMPAT.perlahan.masa}});Object.assign(STEP,lompat.STEP);
const tangkap=createTangkap({area,snd,at,reach,turnBone,scene,puff,shake,buzz,jatuh:o=>items.drop(o)});Object.assign(STEP,tangkap.STEP);
let sayT=0;const say=(t,s=.9)=>{$('say').textContent=t;$('say').style.opacity=1;sayT=s},tired=()=>{$('st').classList.add('low');say('Penat',.6)};

// ---------- camera: high three-quarter view from behind that drifts round slowly and backs off for a crowd
const cm={yaw:0,pitch:CAM.pitch,pitchT:CAM.pitch,buru:null,bw:0,tw:0,zoom:1,dist:CAM.near,look:V(0,.9,0),rate:0,hand:0,kick:V(),out:1};
function camera(dt){const p=player,foes=all.filter(o=>o.rival&&o.man.visible&&o.hp>0&&o.dist(p)<6.5);cm.hand-=dt;cm.pitch=damp(cm.pitch,cm.pitchT,14,dt);
 const sp=Math.hypot(p.v.x,p.v.z);let want=0;if(p.st==='move'&&sp>.6&&cm.hand<0){const d=wrap(p.yaw+Math.PI-cm.yaw),near=foes.some(o=>o.dist(p)<3.2)?.35:1;want=Math.sin(d)*CAM.turn*clamp(sp/MOVE.run,0,1)*near}
 cm.rate=damp(cm.rate,want,2.5,dt);cm.yaw+=cm.rate*dt;
 const t=V(p.pos.x-Math.sin(cm.yaw)*.45,.85,p.pos.z-Math.cos(cm.yaw)*.45);let spread=0;if(foes.length){const m=V();foes.forEach(o=>m.add(o.pos));m.divideScalar(foes.length).sub(p.pos).setY(0);m.multiplyScalar(CAM.crowd);if(m.length()>1.1)m.setLength(1.1);t.add(m)}
 if(p.st==='move')t.add(V(p.v.x,0,p.v.z).multiplyScalar(CAM.lookAhead));foes.forEach(o=>spread=Math.max(spread,Math.hypot(o.pos.x-t.x,o.pos.z-t.z)));
 // two views: close, low and tilted ahead while no rival is about, high and wide for a fight. out: 1 = walking view
 const go=all.some(o=>o.rival&&o.man.visible&&o.hp>0&&o.dist(p)<(cm.out>.5?6.5:8.5))?0:1;cm.out=damp(cm.out,go,go?1.1:2,dt);const W=CAM.walk,e=cm.out*cm.out*(3-2*cm.out);const base=lerp(CAM.near,W.dist,e);t.x-=Math.sin(cm.yaw)*W.ahead*e;t.z-=Math.cos(cm.yaw)*W.ahead*e;
 // dikejar: bingkai melebar dan ditarik ke belakang, tetapi ruang di depan Along kekal
 const buru=cm.buru?cm.buru.filter(o=>o.man.visible&&o.hp>0&&o.dist(p)<CAM.kejar.dalam):[],K=CAM.kejar;cm.bw=damp(cm.bw,buru.length?1:0,buru.length?K.masuk:K.keluar,dt);if(buru.length){const m=V();buru.forEach(o=>m.add(o.pos));m.divideScalar(buru.length).sub(p.pos).setY(0).multiplyScalar(K.belakang);if(m.length()>K.maks)m.setLength(K.maks);cm.bv=(cm.bv||V()).lerp(m,1-Math.exp(-3*dt))}else cm.bv?.multiplyScalar(Math.exp(-2*dt));if(cm.bv)t.addScaledVector(cm.bv,cm.bw);
 // ditangkap: pusat gambar ialah kedua-dua badan, dilihat dari sisi
 const F=tangkap.fokus(p),J=CAM.tangkap;cm.tw=damp(cm.tw,F?1:0,F?3.2:2.4,dt);if(F){cm.fx=F.x;cm.fz=F.z;if(F.f>1){const a=F.yaw+J.sudut,b=F.yaw-J.sudut,d1=wrap(a-cm.yaw),d2=wrap(b-cm.yaw);cm.pilih??=Math.abs(d1)<Math.abs(d2)?1:-1;cm.yaw+=wrap((cm.pilih>0?a:b)-cm.yaw)*(1-Math.exp(-J.putar*dt));cm.rate=0}cm.td=damp(cm.td||J.ronta,F.f>1?J.rebah:J.ronta,2,dt)}else{cm.pilih=null}if(cm.tw>.01&&cm.fx!=null){t.x=lerp(t.x,cm.fx,cm.tw);t.z=lerp(t.z,cm.fz,cm.tw)}
 cm.look.x=damp(cm.look.x,t.x,4.2,dt);cm.look.z=damp(cm.look.z,t.z,4.2,dt);cm.look.y=lerp(lerp(.85,W.y,e),.55,cm.tw);
 let over=0;for(const o of foes)if(o.dist(p)<5.5){_t.set(o.pos.x,1.8,o.pos.z).project(cam);over=Math.max(over,Math.abs(_t.x)-.74,_t.y-.66);_t.set(o.pos.x,0,o.pos.z).project(cam);over=Math.max(over,-_t.y-.8)}
 const wd=clamp(Math.max(base+Math.max(0,spread-1.7)*.7,over>0?cm.dist*(1+over*1.6):over>-.12&&foes.length&&cm.bw<.5?cm.dist:0),base,CAM.far)+K.undur*cm.bw;cm.dist=damp(cm.dist,wd,wd>cm.dist?2.6:1.1,dt);const k=lerp(cm.dist*cm.zoom,cm.td||0,cm.tw),q=lerp(Math.max(CAM.rendah,cm.pitch+Math.max(0,cm.dist-CAM.near)*.018-W.tilt*e-(cm.rata||0)*(1-e)),J.pitch+(cm.pitch-CAM.pitch)*.6,cm.tw),c=Math.cos(q);
 cam.position.set(cm.look.x+Math.sin(cm.yaw)*c*k,cm.look.y+Math.sin(q)*k,cm.look.z+Math.cos(cm.yaw)*c*k);cam.lookAt(cm.look);cm.kick.multiplyScalar(Math.exp(-16*dt));cam.position.add(cm.kick)}

// ---------- one tick of the game
const inp={x:0,y:0,block:false},buffer=[];let hud='';
const bufferInput=k=>{if(player?.down)return;buffer.push({k,until:time+FIGHT.buffer});if(buffer.length>4)buffer.shift()};
const wishYaw=()=>Math.hypot(inp.x,inp.y)>.25?cm.yaw+Math.PI-Math.atan2(inp.x,inp.y):undefined;
let orangJalan=null,bandar=null,mission4=null,mission3=null,mission2=null,mission=null; // misi yang sedang dimainkan, lihat misi.js
let gerakT=0; // gerak perlahan sekejap, lompat.js
function step(dt){dt*=mission4?.kadar??1;if(gerakT>0){gerakT-=dt;dt*=LOMPAT.perlahan.kadar}if(mission?.tick(dt)||mission2?.tick(dt))return;time+=dt;const m=Math.min(1,Math.hypot(inp.x,inp.y)),a=cm.yaw+Math.PI-Math.atan2(inp.x,inp.y),c=player.c;c.face=null;c.x=m>.12?Math.sin(a)*m:0;c.z=m>.12?Math.cos(a)*m:0;c.block=inp.block;
 while(buffer.length&&buffer[0].until<time)buffer.shift();if(buffer.length&&player.act(buffer[0].k,wishYaw()))buffer.shift();
 let near=false,left=false;for(const o of all)if(o.rival&&o.man.visible){if(!o.down&&o.dist(player)<3.6)near=true;if(o.hp>0)left=true}if(near)player.guard=Math.max(player.guard,.6);
 player.update(dt,c);
 if(foesOn){gang.allot(rivals,player,mates,dt,time);onP.length=0;for(const o of rivals){if(o.vs===player||!gang.on)onP.push(o);else director.tokens.release(o.id)}director.update(onP,player,dt,time)}
 for(const o of rivals)if(o.man.visible){let k=o.c;if(gang.on&&o.vs&&o.vs!==player&&!director.brain(o).calm){k.x=k.z=0;k.face=null;k.block=false;if(!o.down&&o.hp>0&&o.st!=='held'){if(o.st==='hold')director.holding(o,o.held,time);else gang.duel(o,o.vs,dt,time,k,1.25)}}else k=director.think(o,player,dt,time,k);k=lepasSekat(o,arm(o,dt,space(o,k)),dt);o.update(dt,find(o,k,o.vs||player))}
 mates.forEach((o,i)=>{if(o.man.visible)o.update(dt,find(o,leash(o,arm(o,dt,space(o,gang.think(o,i,player,rivals,mates,dt,time,o.c,director.holding)))),!o.far&&gang.order==='serang'&&o.vs||player))});separate();carryLoads(dt);for(const o of all)if(o.man.visible){o.hands(dt);if(o.isP)lompat.tangan(o,dt);o.grip(dt)}tangkap.tangan(dt);items.update(dt,all);snd.listen(player.pos.x,player.pos.z,cm.yaw);
 if(foesOn&&!left){if(!lullT)for(const m of mates)if(m.man.visible&&m.st==='move'){m.set('taunt',{len:rnd(1.6,2.3)});m.play('win',1.1)}lullT+=dt;if(lullT>4){lullT=0;director.reset(CROWD.calmAgain);for(const o of rivals){o.ai=null;if(o.st==='fall')o.rise()}for(const o of mates)if(o.st==='fall'&&o.d.ko)o.rise()}}else lullT=0;
 if(player.guard<0&&player.hp>0&&player.hp<NYAWA.had)player.hp=Math.min(NYAWA.had,player.hp+NYAWA.pulih*dt);
 for(const o of mates)if(o.guard<0&&o.hp>0)o.hp=Math.min(100,o.hp+GANG.regen*dt);
 orangJalan?.tick(dt,mission2.active?null:mission.active?mission.state==='roam'||mission.state==='kota'?bandar.di:null:'petaling',all,player);effects(dt);camera(dt);for(const o of all)o.showRing(dt);mission?.view(dt);mission2?.view(dt);{const u=post.uniforms.rage;u.value=damp(u.value,player.rageT>0?.45:0,5,dt)}
 if(sayT>0){sayT-=dt;if(sayT<=0){$('say').style.opacity=0;$('st').classList.remove('low')}}
 const open=player.counterOpen;if(open!==cue){cue=open;$('block').classList.toggle('cue',open);if(open){say('Tekan Tahan!',.6);snd.play('bl',.5)}}
 // what the grab button does here, and whether rage or the finishing move is ready
 const lari=!player.item&&lompat.boleh(player,'g');const gl=lari?'Terkam':player.item||player.st==='carry'?'Baling':player.st==='hold'?'Angkat':player.st==='move'&&!player.pickTarget(1.15)?player.fallenNear()?'Angkat':items.near(player,PICK.range)?'Ambil':'Pegang':'Pegang';if(gl!==glab){glab=gl;$('grab').textContent=gl;$('grab').classList.toggle('cue',gl==='Ambil'||gl==='Angkat'||gl==='Terkam')}
 const kl=lompat.boleh(player,'k')?'Terbang':'Tendang';if(kl!==klab){klab=kl;$('kick').textContent=kl;$('kick').classList.toggle('cue',kl==='Terbang')}
 const pl=player.st==='carry'?'Hempas':'Tumbuk';if(pl!==plab){plab=pl;$('punch').textContent=pl}
 const rg=player.rageT>0?(!player.busy&&player.finishTarget()?'Penamat':''):player.rage>=RAGE.max?'RAGE':'';if(rg!==rlab){rlab=rg;$('rage').textContent=rg;$('rage').hidden=!rg}
 const h=Math.round(player.rageT>0?player.rageT*20:player.rage*2)+'|'+Math.round(player.hp)+'|'+Math.round(player.stam/2)+'|'+kos+'|'+player.who;if(h!==hud){hud=h;$('hp').firstChild.style.width=player.hp+'%';$('st').firstChild.style.width=player.stam+'%';$('rg').firstChild.style.width=(player.rageT>0?player.rageT/RAGE.time*100:player.rage)+'%';$('rg').classList.toggle('on',player.rageT>0||player.rage>=RAGE.max);$('info').textContent='Lawan tumbang: '+kos;$('name').textContent=NAMES[player.who]}}
// now and then someone nearby grabs what is lying there, one on each side at most
function arm(o,dt,c){if(o.item||o.st!=='move'||o.ai?.calm||o.vs===player&&o.ai?.mode==='press'||player.busy)return c;const side=o.rival?rivals:mates;if(o.fetch){const e=o.fetch;if(e.st!=='floor'||time>o.fetchT||side.some(q=>q.item)){o.fetch=null;return c}if(Math.hypot(e.pos.x-o.pos.x,e.pos.z-o.pos.z)<.75){o.fetch=null;o.pickUp(e)}else gang.go(o,c,e.pos.x,e.pos.z,true);return c}
 if(Math.random()<dt*.45&&!side.some(q=>q.item||q.fetch)){const e=items.near(o,3.8);if(e&&!e.k.two&&player.dist(o)>1.2){o.fetch=e;o.fetchT=time+3}}return c}
let cue=false,klab='Tendang',plab='',glab='',rlab='';const rivals=[],mates=[],onP=[],gang=new Gang,items=createItems({THREE,scene,LIT,UNI:area.UNI,shadowMat,
 onHit(e,o){const T=e.k.thrown,by=e.from,v=V().copy(e.vel).setY(0).normalize(),src={pos:V(o.pos.x-v.x,0,o.pos.z-v.z),rival:by.rival,mate:by.mate,power:by.power,kb:V(),stagger(){}},res=o.takeHit(src,T);if(res==='miss')return false;o.stop=.07;spark(e.pos,res==='hit'?1.4:.7);snd.play(e.kind==='kayu'?'bt':e.kind==='botol'?'pl':'tn',1,o.pos);if(e.kind==='tong')snd.play('ph',.8,o.pos);if(res==='hit'){by.gain(RAGE.heavy);if(by.isP)shake(by.yaw,1)}return true},
 onLand(e,v){snd.play(e.kind==='tong'?'tn':'wd',.8*v,e.pos,e.kind==='botol'?1.6:1);puff(e.pos,.4)},onBreak(e){snd.play(e.kind==='botol'?'gl':e.kind==='tong'?'tn':'wk',1,e.pos)}}),debug=createDebug(THREE,scene,cam,$('stage'));
// people outside the picture are not drawn at all: neither skinned, nor shaded, nor their shadow
const _fr=new THREE.Frustum,_m4=new THREE.Matrix4,_sp=new THREE.Sphere(V(),2.4);
const bayang=createBayang(scene);scene.matrixWorldAutoUpdate=false; // draw() mengemas kini kedudukan sekali, sebelum bayang dikira
function draw(){fit(false);cam.updateMatrixWorld();_fr.setFromProjectionMatrix(_m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(const o of all){_sp.center.set(o.pos.x,o.pos.y+.9,o.pos.z);o.body.visible=_fr.intersectsSphere(_sp)}
 area.update(cam,player.pos);r.setRenderTarget(rt);r.setClearColor(area.NIGHT.sky);r.clear(true,true,true);scene.updateMatrixWorld();bayang.kemas(all);r.render(scene,cam);r.setRenderTarget(null);post.uniforms.time.value=time;r.clear();r.render(pScene,pCam)}
function pick(i){player.look(i);mates.forEach((m,k)=>m.look([0,1,2].filter(j=>j!==i)[k]));[...$('who').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
const clean=o=>{o.release();items.drop(o);o.fresh();o.fetch=null;for(const k of ONE){o.A[k].stop();o.A[k].w=0}};
function foes(on){foesOn=on;$('foe').setAttribute('aria-pressed',on);player.release();if(player.st==='held'||player.st==='hold'||player.st==='fin'||player.st==='up'||player.st==='carry'||player.st==='lift'||player.st==='heave'){player.stopOne();player.force('move')}director.reset();rivals.forEach((o,i)=>{clean(o);o.man.visible=on&&(i<4||gang.on)})}
// the player's own gang on or off. Alone, there is one rival fewer
function crew(on){gang.on=on;$('crew').setAttribute('aria-pressed',on);$('ord').hidden=!on;mates.forEach((o,i)=>{clean(o);o.man.visible=on;const h=gang.home(player,i);o.pos.set(h[0],0,h[1]);area.push(o.pos);o.yaw=player.yaw});const e=rivals[4];if(e){clean(e);e.man.visible=on&&foesOn}for(const o of rivals)o.vs=null}
function order(k){if(!gang.on)return;gang.set(k);say(ORDERS[k],1);for(const b of $('ordl').children)b.setAttribute('aria-pressed',b.dataset.k===k);$('ordb').textContent='Geng: '+ORDERS[k].replace(/ aku|!/g,'');$('ordl').hidden=true}

// ---------- touch, mouse and keyboard
const joy={id:null,x:0,y:0},drag={id:null,x:0,y:0},pts=new Map;let pinch=0;const cv=$('c'),knob=$('knob'),stick=$('stick');
const setJoy=(x,y)=>{const R=52,l=Math.hypot(x,y),k=l>R?R/l:1;x*=k;y*=k;knob.style.transform=`translate(${x}px,${y}px)`;inp.x=x/R;inp.y=-y/R};
// kanan skrin: joystick kamera, atas bawah sahaja. Tolak ke atas = kamera mendongak, ke bawah = menunduk. Kiri kanan tidak memusing kamera
const tiltEl=$('tilt'),lukisTilt=()=>{const k=(cm.pitchT-CAM.pitchMin)/(CAM.pitchMax-CAM.pitchMin);tiltEl.style.cssText=`opacity:1;left:${clamp(drag.ox,40,SW-40)}px;top:${clamp(drag.oy,76,SH-76)}px`;tiltEl.firstElementChild.style.transform=`translateY(${(k*2-1)*46}px)`};
const zoom=k=>{cm.zoom=clamp(cm.zoom*k,.75,1.25)};
cv.addEventListener('pointerdown',e=>{const [X,Y]=local(e);e.preventDefault();wake();try{cv.setPointerCapture(e.pointerId)}catch{}
 if(e.pointerType!=='mouse'&&joy.id===null&&X<SW*.45&&Y>SH*.3){joy.id=e.pointerId;joy.x=Math.max(X,64);joy.y=Math.min(Y,SH-64);stick.style.cssText=`left:${joy.x-64}px;top:${joy.y-64}px;bottom:auto`;setJoy(X-joy.x,Y-joy.y);return}
 pts.set(e.pointerId,[X,Y]);if(drag.id===null){drag.id=e.pointerId;drag.x=X;drag.y=Y;drag.ox=X;drag.oy=Y}tangkap?.langkau();pinch=0});
cv.addEventListener('pointermove',e=>{const [X,Y]=local(e);if(e.pointerId===joy.id)return setJoy(X-joy.x,Y-joy.y);if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[X,Y]);
 if(pts.size>1){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;return}
 if(e.pointerId===drag.id){cm.pitchT=clamp(cm.pitchT+(Y-drag.y)*CAM.tilt,CAM.pitchMin,CAM.pitchMax);drag.x=X;drag.y=Y;lukisTilt()}});
const up=e=>{if(e.pointerId===joy.id){joy.id=null;setJoy(0,0);stick.style.cssText=''}pts.delete(e.pointerId);pinch=0;if(e.pointerId===drag.id){const n=[...pts][0];drag.id=n?n[0]:null;if(n){drag.x=n[1][0];drag.y=n[1][1]}}if(drag.id===null)tiltEl.style.opacity=0};
for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,up);
cv.addEventListener('wheel',e=>zoom(1+e.deltaY*.0008),{passive:true});addEventListener('contextmenu',e=>e.preventDefault());
// Tahan: hold to block. A quick tap with the stick pushed is a dodge. While grabbed it is the way out
let blockAt=-9;const press=k=>{if(!player)return;tangkap.langkau();if(k==='b'){if(player.st==='held'){player.counter();return}inp.block=true;blockAt=time}else bufferInput(k)};
const unblock=()=>{if(!inp.block)return;inp.block=false;if(time-blockAt<FIGHT.dodgeTap&&wishYaw()!==undefined)bufferInput('d')};
for(const [id,k] of[['punch','p'],['kick','k'],['grab','g'],['block','b'],['rage','r']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();wake();b.classList.add('on');press(k)});for(const t of['pointerup','pointercancel','pointerleave'])b.addEventListener(t,()=>{b.classList.remove('on');if(k==='b')unblock()});b.addEventListener('click',e=>{if(!e.detail&&k!=='b')press(k)})}
const keys=new Set,kb=()=>{let x=0,y=0;if(keys.has('KeyA')||keys.has('ArrowLeft'))x--;if(keys.has('KeyD')||keys.has('ArrowRight'))x++;if(keys.has('KeyW')||keys.has('ArrowUp'))y++;if(keys.has('KeyS')||keys.has('ArrowDown'))y--;const l=Math.hypot(x,y)||1,k=keys.has('ShiftLeft')||keys.has('ShiftRight')?.5:1;inp.x=x/l*k;inp.y=y/l*k};
const KEY={KeyJ:'p',KeyK:'k',KeyL:'g',Space:'d',KeyI:'b',KeyQ:'r'},ORD={KeyZ:'serang',KeyX:'ikut',KeyC:'pecah'};
addEventListener('keydown',e=>{if(home.on||paused)return;if(e.repeat)return;wake();keys.add(e.code);if(KEY[e.code])press(KEY[e.code]);if(ORD[e.code])order(ORD[e.code]);if(e.code==='F3'){e.preventDefault();flipDebug()}if(/^Digit[123]$/.test(e.code)&&player)pick(+e.code[5]-1);kb()});addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyI')unblock();kb()});addEventListener('blur',()=>{keys.clear();inp.block=false;setJoy(0,0)});
$('stage').classList.toggle('uji',/[?&]uji/.test(location.search)); // butang ujian hanya dengan ?uji
$('foe').onclick=()=>foes(!foesOn);$('crew').onclick=()=>crew(!gang.on);$('ordb').onclick=()=>{wake();$('ordl').hidden=!$('ordl').hidden};for(const b of $('ordl').children)b.onclick=()=>order(b.dataset.k);
let lum=0;$('lum').onclick=()=>{lum=(lum+1)%LIGHT.length;post.uniforms.gain.value=LIGHT[lum][1];lukisSemula=true;showSet()};
const flipDebug=()=>$('dbg').setAttribute('aria-pressed',debug.toggle());$('dbg').onclick=flipDebug;
$('fx').onclick=()=>{const u=post.uniforms.on;u.value=u.value?0:1;$('fx').setAttribute('aria-pressed',!!u.value);size()};
// full screen also asks Android to hold landscape; where that is refused the turned picture still works
const app=matchMedia('(display-mode:fullscreen)').matches&&!document.fullscreenElement;let auto=matchMedia('(pointer:coarse)').matches&&!app; // app: opened from the home screen icon, already full
const full=async()=>{try{await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch{}size()};
$('fs').hidden=!document.fullscreenEnabled||app;$('fs').onclick=async()=>{if(!document.fullscreenElement){auto=true;return full()}auto=false;try{await document.exitFullscreen()}catch{}size()};
// a browser only allows full screen after a tap, so on a phone the first tap anywhere does it, and so does the next one after Back or another app. The button turns this off
document.addEventListener('click',e=>{if(auto&&document.fullscreenEnabled&&!document.fullscreenElement&&!e.target.closest?.('#fs,a'))full()},true);
document.addEventListener('fullscreenchange',()=>{showSet();if(!document.fullscreenElement)jeda();size()});$('cr').onclick=()=>$('cred').hidden=false;$('cx').onclick=()=>$('cred').hidden=true;

// ---------- home screen: shown while the characters load, and again from the menu. The fight stands still behind it
const home=createHome({THREE,renderer:r,el:$('home')});let wantPlay=false;
const goHome=()=>{lepasKawalan();paused=false;$('stage').classList.remove('jeda');$('jeda').hidden=true;diam(false);home.on=true;page('hm');utama();$('home').hidden=false;$('stage').classList.add('home')};
const lepasKawalan=()=>{inp.block=false;joy.id=drag.id=null;pts.clear();setJoy(0,0);stick.style.cssText='';tiltEl.style.opacity=0;keys.clear();buffer.length=0;for(const b of $('act').children)b.classList.remove('on')};
const page=k=>{for(const s of['hm','hmis'])$(s).hidden=s!==k;$('hkecil').hidden=k!=='hm';$('home').classList.toggle('senarai',k!=='hm')};
const play=()=>{wake();if(!player){wantPlay=true;$('msg').textContent='Sekejap, memuatkan watak…';return}snd.play('wk',.6);home.on=false;tema.tutup();$('home').hidden=true;$('stage').classList.remove('home');document.activeElement?.blur?.()};
const click=()=>{wake();snd.play('wd',.6)};
// Sambung: misi yang tergantung dahulu (yang terakhir dimainkan), kemudian jalan bebas dari checkpoint, kemudian misi 1 bagi pemain baru
const JUDUL=['','Prove Yourself','Settle the Debt','The Crow','Malam Pengisytiharan'],siap=()=>!!bandar,misiKe=n=>[,mission,mission2,mission3,mission4][n];let mahuSambung=false;
function pilihan(){let n=0,t=-1;for(const i of[2,3,4]){const s=misiKe(i).save;if(s.cp>0&&(s.t||0)>=t){t=s.t||0;n=i}}
 if(n){const m=misiKe(n),cp=m.save.cp;return{nama:'Sambung',kata:`Misi ${n}: ${(n===2?cp>4?mission2.namaCp(cp):cp===4?'pejabat taukeh':'gelombang '+cp:m.NAMA[cp])||JUDUL[n]}`,mula:()=>m.start(cp)}}
 if(mission.save)return{nama:'Sambung',kata:mission.save.at==='markas'?'Checkpoint: markas':'Jalan Petaling, ke markas',mula:mission.resume,jalan:true};
 return{nama:'Mula',kata:'Misi 1: '+JUDUL[1],mula:()=>mission.start()}}
function utama(){const b=$('hcont');if(!siap()){b.lastChild.textContent='Memuatkan…';return}const p=pilihan();b.firstChild.data=p.nama;b.lastChild.textContent=p.kata;b.onclick=()=>{click();p.mula()};$('hroam').hidden=!mission.save||!!p.jalan}
$('hcont').onclick=()=>{click();mahuSambung=true;$('hcont').lastChild.textContent='Sekejap, memuatkan…'};$('hroam').onclick=()=>{click();mission.resume()};
$('gofree').onclick=play;$('gomis').onclick=()=>{click();page('hmis')};$('misback').onclick=()=>{click();page('hm')};$('hcr').onclick=()=>{click();$('cred').hidden=false};
const showSet=()=>{const v=(i,k,p)=>{$(i).lastChild.textContent=k;if(p!==undefined)$(i).setAttribute('aria-pressed',p)};v('snd',snd.on?'Hidup':'Mati',snd.on);v('lum',LIGHT[lum][0]);v('fs',document.fullscreenElement?'Hidup':'Mati',!!document.fullscreenElement);$('hsnd').textContent='Bunyi: '+(snd.on?'hidup':'mati');$('hsnd').setAttribute('aria-pressed',snd.on)};
$('hsnd').onclick=$('snd').onclick=()=>{wake();snd.toggle();showSet()};$('htet').onclick=$('jtet').onclick=()=>{showSet();$('tet').hidden=false};$('tetx').onclick=()=>$('tet').hidden=true;showSet();
const tema=createTema(snd);$('home').addEventListener('pointerdown',()=>wake());

// ---------- pause: masa game berhenti, gambar terakhir kekal, semua bunyi berhenti di tempatnya
const diam=v=>{snd.jeda(v);mission2?.song.jeda(v)};
const nomborMisi=()=>mission2?.active?mission2.luar===mission3?.misi&&mission3?3:mission2.luar===mission4?.misi&&mission4?4:2:mission?.active?mission.state==='roam'||mission.state==='kota'?0:1:-1;
function jeda(){if(paused||home.on||!player)return;paused=lukisSemula=true;lepasKawalan();diam(true);const n=nomborMisi();
 $('jdi').textContent=n>0?`Misi ${n}: ${JUDUL[n]}`:n===0?bandar?.nama()||'Jalan Petaling':'Lawan bebas';$('jul').textContent=n<0?'Mula semula':n===0||n>1&&misiKe(n).save.cp?'Ulang checkpoint':'Ulang dari mula';$('jeda').hidden=false;$('stage').classList.add('jeda');$('jsam').focus({preventScroll:true})}
function sambung(){if(!paused)return;paused=false;$('stage').classList.remove('jeda');$('jeda').hidden=$('tet').hidden=true;diam(false);wake();document.activeElement?.blur?.()}
function ulang(){const n=nomborMisi();sambung();if(n>1){const m=misiKe(n),cp=m.save.cp;mission2.quit();m.start(cp)}else if(n===1){mission.quit();mission.start()}else if(n===0){mission.quit();mission.resume()}
 else{clean(player);player.pos.set(area.SPAWN.player[0],0,area.SPAWN.player[1]);player.yaw=Math.PI;player.v.set(0,0,0);player.kb.set(0,0,0);rivals.forEach((o,i)=>{const p=area.SPAWN.rivals[i%5];o.pos.set(p[0],0,p[1]);o.yaw=o.to(player)});foes(foesOn);crew(gang.on)}}
$('menu').onclick=jeda;$('jsam').onclick=sambung;$('jul').onclick=ulang;$('hm2').onclick=goHome;
// panggilan masuk, tukar app atau skrin terkunci
document.addEventListener('visibilitychange',()=>{if(document.hidden){jeda();snd.jeda(true)}else if(!paused)snd.jeda(false)});addEventListener('blur',()=>setTimeout(()=>{if(!document.hasFocus())jeda()},250));
// papan kekunci untuk skrin utama dan pause. Didaftar sebelum misi, supaya misi tidak menerima kekunci semasa pause
addEventListener('keydown',e=>{const tutup=!$('cred').hidden?'cred':!$('tet').hidden?'tet':'',esc=e.code==='Escape';if(!home.on&&!paused&&!tutup){if((esc||e.code==='KeyP')&&!e.repeat&&player){e.stopImmediatePropagation();jeda()}return}
 e.stopImmediatePropagation();if(tutup&&esc)$(tutup).hidden=true;else if(esc||paused&&e.code==='KeyP'){if(paused)sambung();else page('hm')}
 else if(/^Arrow/.test(e.code)){const b=[...$(tutup||(paused?'jeda':'home')).querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent),i=b.indexOf(document.activeElement),d=/Down|Right/.test(e.code)?1:-1;b[i<0?0:(i+d+b.length)%b.length]?.focus();e.preventDefault()}},true);
home.load.then(()=>$('load')?.classList.add('mini'));
{let l=performance.now();const f=t=>{requestAnimationFrame(f);const dt=Math.min(.1,(t-l)/1000);l=t;if(home.on&&!window.__hold){fit(true);home.tick(dt,t/1000);home.draw(SW,SH,t/1000);tema.tick(home.ch[0].v);const v=Math.round(Math.min(1,home.ch[0].v)*25)/25;if(v!==f.v)$('home').style.setProperty('--lampu',f.v=v)}};requestAnimationFrame(f)}

const shade=[];
// ---------- load and start
async function start(){
 const TL=new THREE.TextureLoader,tex=['c0','c1','c2','v2'].map(i=>TL.loadAsync(`./${i}.png`));
 const res=await fetch('./serigala.json');if(!res.ok)throw Error('fail watak '+res.status);const rd=res.body.getReader(),ch=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;$('bar').firstChild.style.width=Math.min(96,n/10300)+'%'}
 const D=JSON.parse(await new Blob(ch).text()),raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,g=await new GLTFLoader().parseAsync(raw(D.glb),'');const T=await Promise.all(tex);
 T.forEach(t=>{t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapNearestFilter});vest2=T.pop();maps=T;proto=g.scene;clips=Object.entries(D.klip).map(([name,k])=>{const ts=k.t.map(s=>new Float32Array(raw(s))),q=new Int16Array(raw(k.q)),tr=[];for(let i=0,o=0;i<k.r.length;i+=2){const t=ts[k.r[i+1]],e=o+t.length*4;tr.push(new THREE.QuaternionKeyframeTrack(D.tulang[k.r[i]]+'.quaternion',t,Float32Array.from(q.subarray(o,e),v=>v/32767)));o=e}if(k.p)tr.push(new THREE.VectorKeyframeTrack(k.p[0]+'.position',ts[k.p[1]],new Float32Array(raw(k.p[2]))));return new THREE.AnimationClip(name,k.d,tr)});clips.push(klipTerbang(proto,clips,{aimBone}));
 // shadows use the same points as the body with about a quarter of the triangles
 proto.traverse(m=>{if(m.isSkinnedMesh){const q=new THREE.BufferGeometry;for(const a of['position','skinIndex','skinWeight'])q.setAttribute(a,m.geometry.attributes[a]);q.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(D.bayang[m.name])),1));shade[+m.name.match(/\d/)[0]]=q}});
 player=new Fighter(0,false);player.yaw=Math.PI;player.pos.set(area.SPAWN.player[0],0,area.SPAWN.player[1]);cm.look.set(player.pos.x,.9,player.pos.z);all.push(player);for(const [w,x,z] of [[1,...area.SPAWN.mates[0]],[2,...area.SPAWN.mates[1]]]){const m=new Fighter(w,false,null,true);m.pos.set(x,0,z);m.yaw=Math.PI;all.push(m);mates.push(m)}[[2,-1.9,-2.6,'pressurer'],[1,.3,-3.4,'flanker'],[0,2.2,-2.3,'grappler'],[2,3.4,-3.6,'opportunist'],[1,-3.4,-4,'flanker']].forEach(([w,x,z,role],i)=>{[x,z]=area.SPAWN.rivals[i%5];const o=new Fighter(w,true,role);o.vs=player;o.otak=i%BIJAK.tiap===0;o.garang=GARANG.siapa(i);o.pos.set(x,0,z);o.yaw=o.to(player);all.push(o);rivals.push(o)});{let n=0;director.balasan=o=>{snd.play('pr',.7,o.pos,.75);if(n++<BIJAK.petua)say('Dia balas! Tahan!',1)}}
 $('who').innerHTML=NAMES.map(x=>`<button>${x}</button>`).join('');[...$('who').children].forEach((b,i)=>b.onclick=()=>pick(i));items.setup(all);pick(0);order('serang');sayT=.01;size();home.gang({proto,clips,maps,clone});for(let i=0;i<30;i++)camera(.1);step(.001);$('load').remove();
 let last=performance.now();const loop=t=>{requestAnimationFrame(loop);if(paused&&!home.on){if(lukisSemula){draw();lukisSemula=false}}else if(!window.__hold&&!home.on){let dt=Math.min(.1,(t-last)/1000);while(dt>1e-4){const h=Math.min(dt,1/40);step(h);dt-=h}draw();debug.update(all,director,SW,SH,(t-last)/1000)}last=t};requestAnimationFrame(loop);if(wantPlay)play();window.area=area;createMission({scene:area.group,all,rivals,mates,player,cm,cam,inp,buffer,director,gang,items,snd,say,clean,crew,foes,pick,ONE,play,goHome,home,now:()=>time}).then(m=>{mission=m;return createMission2({scene,renderer:r,all,rivals,mates,player,cm,cam,inp,buffer,director,gang,items,snd,say,clean,crew,foes,pick,ONE,NAMES,play,goHome,home,m1:m,now:()=>time})}).then(m=>{mission2=m;return createMission3(m)}).then(m=>{mission3=m;return createMission4(m)}).then(m=>{mission4=m;bandar=createBandar(mission2);orangJalan=mission2.H.awam=awamJalan(mission2.H,scene);orangJalan.cahaya=()=>bandar.jauh?bandar.T:null;utama();if(mahuSambung&&home.on&&!$('hm').hidden)$('hcont').click()}).catch(e=>console.error('misi',e.stack));window.__game={jeda,sambung,ulang,tema,nomborMisi,get paused(){return paused},get mission(){return mission},get mission2(){return mission2},get mission3(){return mission3},get mission4(){return mission4},get bandar(){return bandar},get orangJalan(){return orangJalan},r,home,play,goHome,all,rivals,cm,inp,step,draw,pick,foes,press,unblock,buffer,cam,V,director,stats,debug,ATTACKS,COMBO,FIGHT,LIFE,RAGE,FINISH,WEAPONS,items,gang,mates,LIFT,LOMPAT,snd,crew,order,flipDebug,now:()=>time,get player(){return player}}}
start().catch(e=>{console.error(e.stack);$('msg').textContent='Tak dapat muatkan watak. Cuba buka semula halaman ini. ('+e.message+')'});
