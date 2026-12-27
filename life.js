// What makes a fighter look alive between and around the blows: where they look, how they breathe and carry
// themselves, how a knock sways them, how tired or hurt they seem. It only shapes the pose and scales walking
// speed. Position, collisions, damage and the choice of attack all stay in game.js and director.js.
import * as THREE from 'three';
import {LIFE,PROFILES} from './tuning.js';
const {clamp,damp,lerp}=THREE.MathUtils,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const _f=V(),_l=V(),_v=V(),_u=V(0,1,0),_h=V(),_q=new THREE.Quaternion,_w=new THREE.Quaternion;
// how far the head may follow a target in each state; anything missing here leaves the authored clip alone
const LOOK={move:.85,block:.55,atk:.25,reach:.5,hold:.4,taunt:.45};
// share of each kind of movement taken by each bone: [bone, knock, sway and posture]
const BONES=[['Spine',0,.3],['Spine1',.22,.35],['Spine2',.2,.35]];
// one thing worth turning to look at, shared by everyone
export const event={x:0,z:0,who:null,until:-9};
export const happened=(o,now)=>{event.x=o.pos.x;event.z=o.pos.z;event.who=o;event.until=now+LIFE.eventTime};

export class Life{
 constructor(o,profile){this.o=o;this.vary=o.rival?rnd(.96,1.04):1;this.setProfile(profile);
  this.inj=this.fat=0;this.wince=this.stumble=this.bumpT=0;this.sway=V();this.swayV=V();this.hem=V();this.hemV=V();
  this.t=Math.random()*100;this.breath=Math.random()*6;this.still=0;this.drop=0;this.lat=0;
  this.yaw=this.pitch=this.w=0;this.target=null;this.glance=null;this.shift=rnd(1,3);this.thinkT=Math.random()*.2;this.idleT=rnd(2,6);this.gest=null;this.lastGest='';
  // which way the face points inside the head bone, read once from the rest pose
  const b=o.b;this.ok=!!(b.Head&&b.Neck);if(this.ok)this.face=V(0,0,1).applyQuaternion(b.Head.getWorldQuaternion(_q).invert())}
 setProfile(name){this.name=name;this.pr=PROFILES[name]||PROFILES.confident}
 reset(){this.inj=this.fat=0;this.wince=this.stumble=0;this.sway.set(0,0,0);this.swayV.set(0,0,0);this.gest=null;this.target=null;this.glance=null}
 // walking and running speed from character, wounds and tiredness: always enough left to play with
 get speed(){return this.pr.speed*this.vary*(1-this.inj*LIFE.hurtSlow-this.fat*LIFE.tiredSlow)*(this.stumble>0?LIFE.stumbleSlow:1)}
 get limp(){return clamp((this.inj-.45)/.4,0,1)}
 // a push on the body: dir is flat, k is how hard
 knock(dir,k,heavy){this.swayV.addScaledVector(dir,k*this.pr.give);this.wince=Math.max(this.wince,heavy?1.3:.7);if(heavy)this.stumble=LIFE.stumble}
 bump(dir,k,other){if(this.bumpT>0)return;this.bumpT=.8;this.swayV.addScaledVector(dir,k*this.pr.give);this.target=other;this.shift=.7;this.glance=null}
 // ----- slow thinking, a few times a second
 choose(all,player,now){const o=this.o,calm=o.ai?.calm;let best=null,d0=1e9;
  for(const e of all){if(e.rival===o.rival||!e.man.visible)continue;const d=o.dist(e);if((e.st==='atk'||e.st==='reach')&&e.phase!=='recovery'&&d<3.6&&(!e.d.tg||e.d.tg===o)&&d<d0){d0=d;best=e}} // someone is swinging at us
  if(best)return best;
  if(o.held||o.heldBy)return o.held||o.heldBy;
  if(o.d.tg&&o.st==='atk')return o.d.tg;
  if(now<event.until&&event.who!==o&&Math.hypot(event.x-o.pos.x,event.z-o.pos.z)<6)return event.who;
  if(!o.rival){for(const e of all){if(!e.rival||!e.man.visible||e.down)continue;const d=o.dist(e)-(e===this.target?.5:0);if(d<d0){d0=d;best=e}}
   if(best&&(d0<3.6||(d0<7&&this.shift>0&&!this.glance)))return best;if(!o.isP)return null;
   // no rival about: turn the head to a friend who is close and roughly in front, otherwise just walk
   best=null;d0=LIFE.friend;for(const e of all){if(e===o||e.rival||!e.man.visible||e.down)continue;const d=o.dist(e)-(e===this.target?.4:0);if(d<d0&&Math.abs(wrap(o.to(e)-o.yaw))<1.35){d0=d;best=e}}
   return best}
  if(!calm&&(o.dist(player)<2.2||o.ai?.mode==='press'))return player;
  if(this.glance)return this.glance;
  return calm&&o.dist(player)>4.2?null:player}
 think(all,player,now){if(this.o.vs)player=this.o.vs;const n=this.pr.nerves;
  if(this.shift<=0){ // look somewhere else for a moment, then back
   if(this.glance){this.glance=null;this.shift=lerp(3.8,.8,n)*rnd(.7,1.3)}
   else{const mates=all.filter(e=>e!==this.o&&e.rival===this.o.rival&&e.man.visible&&!e.down&&this.o.dist(e)<6);this.glance=mates.length&&Math.random()<.6?mates[Math.random()*mates.length|0]:{a:rnd(-1.1,1.1)};this.shift=rnd(.5,1.2)}}
  this.target=this.choose(all,player,now)}
 // ----- idle gestures: only when nothing is going on, never on a fixed beat, never twice running
 quiet(player){const o=this.o;return o.st==='move'&&!o.c.block&&Math.hypot(o.v.x,o.v.z)<.12&&Math.hypot(o.c.x,o.c.z)<.12&&o.guard<=0&&!o.item&&this.wince<=0}
 idle(dt,player){const o=this.o,q=this.quiet(player);if(this.gest){const a=o.A[this.gest];if(o.one!==a)this.gest=null;else if(!q||a.time>=a.getClip().duration-.25){o.stopOne();this.gest=null}}
  if(!q){this.idleT=Math.max(this.idleT,rnd(.8,1.8));return}
  this.idleT-=dt;if(this.idleT>0||this.gest||this.fat>.5)return;this.idleT=lerp(8,3,this.pr.nerves)+rnd(0,4);
  const l=this.pr.idles.filter(k=>k!==this.lastGest);this.gest=this.lastGest=l[Math.random()*l.length|0];o.play(this.gest,rnd(.92,1.08))}
 update(dt,all,player,now){const o=this.o;this.t+=dt;this.wince-=dt;this.stumble-=dt;this.bumpT-=dt;this.shift-=dt;
  this.inj=damp(this.inj,clamp((LIFE.hurtFrom-o.hp)/LIFE.hurtFrom,0,1),2,dt);this.fat=damp(this.fat,1-o.stam/100,1.5,dt);
  this.thinkT-=dt;if(this.thinkT<=0){this.thinkT=rnd(.1,.2);this.think(all,player,now)}
  this.idle(dt,player);
  // balance: a damped spring that always comes back to upright
  this.swayV.addScaledVector(this.sway,-LIFE.stiff*dt).multiplyScalar(Math.exp(-LIFE.damping*dt));this.sway.addScaledVector(this.swayV,dt);if(this.sway.length()>LIFE.maxSway)this.sway.setLength(LIFE.maxSway);
  if(this.sway.lengthSq()<1e-6&&this.swayV.lengthSq()<1e-5){this.sway.set(0,0,0);this.swayV.set(0,0,0)}
  // the hem of the vest trails behind the body
  _v.set(-o.v.x-o.kb.x,0,-o.v.z-o.kb.z).multiplyScalar(.013).addScaledVector(this.swayV,.02);this.hemV.addScaledVector(_v.sub(this.hem),130*dt).multiplyScalar(Math.exp(-8*dt));this.hem.addScaledVector(this.hemV,dt);if(this.hem.length()>.045)this.hem.setLength(.045)}
 // ----- the body as a whole, before the feet are pinned: weight from foot to foot, a lower stance when guarding, hurt or spent
 place(dt){const o=this.o,up=o.st==='move'||o.st==='block',sp=Math.hypot(o.v.x,o.v.z),g=o.guard>0?1:0;
  this.still=damp(this.still,up&&sp<.15&&!this.gest?1:0,4,dt);this.drop=damp(this.drop,up?this.pr.crouch*g+this.inj*.03+this.fat*.02:0,8,dt);o.dip=(o.dip||0)*Math.exp(-6*dt);
  const k=this.pr.fidget,s=Math.sin(this.t*.55*k)+.55*Math.sin(this.t*1.27*k+1);this.lat=s*this.still;
  o.man.position.x+=Math.cos(o.yaw)*this.lat*.016;o.man.position.z-=Math.sin(o.yaw)*this.lat*.016;o.man.position.y-=this.drop+(o.loadW||0)*.045+o.dip*.09}
 // ----- the pose, worked out afresh from the animated bones every frame so nothing can build up
 pose(dt,turnBone){const o=this.o,b=o.b,free=o.st==='move'||o.st==='block'||o.st==='taunt'||o.st==='reach'||o.st==='hold',f=_f.set(Math.sin(o.yaw),0,Math.cos(o.yaw)),l=_l.set(f.z,0,-f.x);
  this.breath+=dt*lerp(1.7,5.2,this.fat);const amp=(.011+this.fat*.05)*(free?1:0),br=Math.sin(this.breath);
  this.post=damp(this.post||0,free?this.pr.hunch*(o.guard>0?1:.6)+this.inj*.2+this.fat*.13+Math.max(0,Math.min(this.wince,.5))*.3:0,7,dt);
  const flat=o.st==='fall'?Math.max(o.d.lie?.12:0,1-o.sT*3):o.st==='getup'?0:1,ld=o.loadW||0; // no swaying while on the floor
  for(const [n,kn,sw] of BONES){if(!b[n])continue;_v.copy(o.jolt).multiplyScalar(kn*flat).addScaledVector(this.sway,sw*flat).addScaledVector(f,ld*.2*sw).addScaledVector(l,ld*.2*sw).addScaledVector(f,this.post*sw+(n==='Spine2'?-br*amp:0)).addScaledVector(l,-this.lat*.02*sw);bend(b[n],_v,turnBone)}
  if(amp>.02){const a=(br*.5+.5)*amp*1.1;if(b.L_Clavicle)turnBone(b.L_Clavicle,_q.setFromAxisAngle(f,a));if(b.R_Clavicle)turnBone(b.R_Clavicle,_q.setFromAxisAngle(f,-a))}
  if(!this.ok)return;
  // head: find where the clip already points it, then make up the difference to the target
  let want=0,pit=0,w=0;const T=this.target;
  if(T&&!this.gest&&!(o.st==='atk'&&o.phase!=='startup')){w=LOOK[o.st]||0;if(T.a!=null)want=T.a;else{const tb=T.b?.Head;b.Head.getWorldPosition(_h);if(tb)_v.setFromMatrixPosition(tb.matrixWorld).sub(_h);else _v.set(T.pos.x,1.5,T.pos.z).sub(_h);want=wrap(Math.atan2(_v.x,_v.z)-o.yaw);pit=clamp(Math.atan2(-_v.y,Math.hypot(_v.x,_v.z)),-.25,LIFE.pitch)}if(Math.abs(want)>2.5)w=0}
  const jauh=T?.jauh?1:0,lim=jauh?1.45:LIFE.neck;/* menoleh ke belakang sambil berlari: bahu ikut berpusing */this.toleh=damp(this.toleh||0,jauh?this.yaw*.42*this.w:0,6,dt);if(Math.abs(this.toleh)>.02&&b.Spine2)turnBone(b.Spine2,_q.setFromAxisAngle(_u,this.toleh));this.yaw=damp(this.yaw,clamp(want,-lim,lim),this.pr.look,dt);this.pitch=damp(this.pitch,pit,this.pr.look,dt);this.w=damp(this.w,w,LOOK[o.st]?7:16,dt);
  if(this.w>.02){_v.copy(this.face).applyQuaternion(b.Head.getWorldQuaternion(_w));const cy=wrap(Math.atan2(_v.x,_v.z)-o.yaw),cp=Math.asin(clamp(-_v.y,-1,1)),far=this.w*clamp(1.9-Math.abs(cy),0,1),dy=clamp(this.yaw-cy,-1,1)*far,dp=clamp(this.pitch-cp,-.6,.6)*far; // not while the blow itself has turned the body away
   for(const [n,k] of NECK)turnBone(b[n],_q.setFromAxisAngle(_u,dy*k).multiply(_w.setFromAxisAngle(l,dp*k)))}
  else if(flat&&o.jolt.lengthSq()>4e-4)bend(b.Head,_v.copy(o.jolt).multiplyScalar(.3),turnBone)}
}
const NECK=[['Neck',.4],['Head',.6]],_ax=V();
// lean a bone towards a flat direction by as many radians as the vector is long
function bend(bone,v,turnBone){const k=v.length();if(k<.002)return;turnBone(bone,_q.setFromAxisAngle(_ax.set(v.z/k,0,-v.x/k),Math.min(k,.9)))}
