// The director decides who may attack and where everyone stands. It never touches animation or damage.
import {BIJAK,GARANG,CROWD,ROLES,ATTACKS,FIGHT,LIFT} from './tuning.js';
import * as area from './kawasan.js';
const wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,rnd=([a,b])=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;

export class AttackTokenManager{
 constructor(max=1){this.maxTokens=max;this.owners=new Map}
 has(id){return this.owners.has(id)}
 request(id,now){if(this.owners.has(id))return true;if(this.owners.size>=this.maxTokens)return false;this.owners.set(id,now);return true}
 release(id){return this.owners.delete(id)}
 releaseAll(){this.owners.clear()}
}
// what a token holder may be doing without losing the token
const BUSY=new Set(['move','atk','reach','hold','block']);

export class CombatDirector{
 constructor(){this.tokens=new AttackTokenManager(1);this.base=Math.random()*6.28;this.key='';this.wait=1.2;this.poll=0;this.log=[];this.calm=CROWD.calm}
 brain(o){return o.ai||(o.ai={mode:'circle',timer:Math.random()*.2,cool:rnd([.4,1.6]),last:-9,slot:0,plan:null,tx:o.pos.x,tz:o.pos.z,walk:0,seen:null,block:0,calm:rnd(this.calm)*(o.garang?GARANG.calm:1)})}
 // calm: how long they loiter before squaring up
 reset(calm=CROWD.calm){this.calm=calm;this.tokens.releaseAll();this.key='';this.wait=1.2}
 drop(o,now){if(this.tokens.release(o.id)){const A=this.brain(o);A.cool=rnd(CROWD.cool)*(this.bijak(o)?1-(1-BIJAK.giat)*CROWD.bijak:1)*(o.garang?GARANG.cool:1);A.last=now;A.mode='circle';A.plan=null;this.wait=Math.max(this.wait,rnd(CROWD.breather)*(this.garang?GARANG.nafas:1))}}
 update(foes,p,dt,now){
  const near=foes.filter(o=>o.man.visible&&o.hp>0&&o.dist(p)<CROWD.near),up=near.filter(o=>!o.down);this.garang=up.some(o=>o.garang);
  this.tokens.maxTokens=p.st==='held'||p.held?1:CROWD.tokens(up.length);
  for(const o of foes){const A=this.brain(o);A.cool-=dt;if(!this.tokens.has(o.id))continue;
   // safety releases: hurt, fallen, too far, player already down, plan finished, or simply too long
   const old=now-this.tokens.owners.get(o.id)>CROWD.tokenTime&&o.st!=='hold'&&o.st!=='atk';
   if(!BUSY.has(o.st)||o.hp<=0||!o.man.visible||o.dist(p)>6.5||old||(p.down&&A.plan?.kind!=='ground'&&o.st==='move')||(A.plan?.done&&(o.st==='move'||o.st==='block')))this.drop(o,now)}
  // the limit just fell: whoever has not started a blow gives the turn back
  if(this.tokens.owners.size>this.tokens.maxTokens)for(const o of near)if(this.tokens.owners.size>this.tokens.maxTokens&&this.tokens.has(o.id)&&o.st==='move')this.drop(o,now);
  this.assign(up,p,dt);
  if(p.busy||p.rageT>0&&Math.random()<.5)this.wait=Math.max(this.wait,.3); // nobody walks into a roar
  this.wait-=dt;this.poll-=dt;if(this.poll>0||this.wait>0)return;this.poll=.15;
  if(this.tokens.owners.size>=this.tokens.maxTokens)return;
  let best=null,score=-1e9;for(const o of up){if(this.tokens.has(o.id)||o.st!=='move'||this.brain(o).calm||this.brain(o).cool>0||o.dist(p)>5)continue;const s=this.score(o,p,now);if(s>score){score=s;best=o}}
  if(!best||(p.down&&!(best.role==='opportunist'&&p.lying&&!p.hitsDown&&p.hp>0)))return;
  if(this.tokens.request(best.id,now)){const A=this.brain(best);A.mode='press';A.plan=this.plan(best,p);this.log.push(best.id);if(this.log.length>60)this.log.shift()}}
 score(o,p,now){const A=this.brain(o),d=o.dist(p),behind=Math.abs(wrap(p.to(o)-p.yaw)),busy=p.phase==='recovery'||p.st==='hit'||p.held;
  let s=-d*.6+Math.min(6,now-A.last)*.45; // whoever has waited longest gets a turn
  if(o.role==='pressurer')s+=.6;if(o.garang)s+=GARANG.giliran;if(this.bijak(o))s+=busy?1.8:.6;if(o.role==='flanker'&&behind>1.2)s+=1.2;if(o.role==='opportunist')s+=busy?2.5:-.4;if(o.role==='grappler')s+=p.st==='block'?2.5:.2;
  return s}
 plan(o,p){const R=ROLES[o.role];if(p.down)return{kind:'ground',n:1};if(o.role==='grappler'&&Math.random()<.7||p.st==='block'&&Math.random()<.4)return{kind:'grab',n:1};
  if(Math.random()<R.heavy)return{kind:'heavy',name:o.pickMove(Math.random()<.55?'p':'k',2),n:1};return{kind:Math.random()<.65?'p':'k',n:1+(Math.random()*R.combo|0)+(o.garang?GARANG.kombo:0)}}
 // one lasting place in the ring for each, with an opening left between the first and the last
 assign(up,p,dt){this.base+=dt*.1;const n=up.length;
  // near a wall only part of the ring is usable: find the widest usable stretch and share that out instead
  const r0=CROWD.radius,ok=[];for(let i=0;i<36;i++){const a=i*Math.PI/18,x=p.pos.x+Math.sin(a)*r0,z=p.pos.z+Math.cos(a)*r0;ok.push(area.free(x,z,.5)&&area.clear(p.pos.x,p.pos.z,x,z,.1))}const open=a=>ok[Math.round(a*18/Math.PI)%36];let best=0,from=0,run=0;for(let i=0;i<72;i++){if(open(i*Math.PI/18)){run++;if(run>best){best=run;from=i-run+1}}else run=0;if(run>=36)break}
  const free=best>=36,arc=best*Math.PI/18,start=free?this.base:from*Math.PI/18,span=free?2*Math.PI-(n>2?CROWD.gap:0):arc,step=free?span/Math.max(1,n):span/Math.max(1,n-1),ang=i=>start+i*step+(free||n>1?0:arc/2);
  const key=up.map(o=>o.id).join()+(free?'':'w'+Math.round(from/6));if(key!==this.key){this.key=key;
   const free=[...Array(n).keys()];
   for(const o of [...up].sort((a,b)=>(b.role==='flanker')-(a.role==='flanker'))){const want=o.role==='flanker'?p.yaw+2:p.to(o);free.sort((a,b)=>Math.abs(wrap(ang(a)-want))-Math.abs(wrap(ang(b)-want)));this.brain(o).slot=free.shift()}}
  for(const o of up){const A=this.brain(o),a=ang(A.slot)+Math.sin(this.base*3+A.slot*2)*.18,r=CROWD.radius+ROLES[o.role].radius-(o.garang?GARANG.rapat:0)+Math.sin(this.base*5+A.slot*4)*.2,q=area.push({x:p.pos.x+Math.sin(a)*r,z:p.pos.z+Math.cos(a)*r},.6);A.sx=q.x;A.sz=q.z}}
 bijak(o){return o.otak&&CROWD.bijak>0}
 // he has just blocked a blow from the player: perhaps he answers it
 ditahan(o,now){const A=this.brain(o);if(!this.bijak(o)||now<(A.balasLagi||0)||Math.random()>BIJAK.balas*CROWD.bijak)return;A.balas=now+rnd(BIJAK.lewat)}
 // returns what this rival wants to do now: x,z = direction, face = angle to keep facing
 think(o,p,dt,now,c){c.x=c.z=0;c.face=null;c.block=false;const A=this.brain(o);if(o.down||o.st==='held'||o.hp<=0)return c;
  const d=o.dist(p),a=o.to(p),fx=Math.sin(a),fz=Math.cos(a);if(A.calm){ // not squared up yet: until time is up, the player comes close, or anyone gets hit
   A.calm-=dt;if(A.calm<=0||d<2.4||o.hp<100||o.st!=='move'||p.st==='atk'&&d<3.5)A.calm=0;else return c;if(Math.random()<.3)o.taunt('angry')}
  c.face=a;if(d<5)o.guard=Math.max(o.guard,.5);
  if(o.st==='hold'){this.holding(o,p,now);return c}
  A.timer-=dt;const decide=A.timer<=0;if(decide)A.timer=rnd(d<CROWD.near?CROWD.think:CROWD.thinkFar);
  // notice a blow coming, once per blow
  if(p.st==='atk'&&p.d.tg===o&&p.d!==A.seen){A.seen=p.d;let k=ROLES[o.role].block;
   if(this.bijak(o)){const m=A.ingat||(A.ingat=[]);m.unshift(p.lastKind||p.d.name);m.length=Math.min(m.length,4);let n=0;while(n<m.length&&m[n]===m[0])n++;k=Math.max(k,Math.min(BIJAK.maks,BIJAK.tahan+BIJAK.hafal*(n-1))*CROWD.bijak)}
   const sempat=o.st==='move'||o.st==='block'||this.bijak(o)&&o.st==='hit'&&o.sT>.12&&!o.d.dizzy; // yang bijak sempat menutup diri di tengah kombo
   if(sempat&&p.phase==='startup'&&Math.random()<k){A.block=now+.5+Math.random()*.4;if(o.st==='hit'){o.stopOne();o.force('move')}}}
  if(this.bijak(o)){ // covers up when he gets out from under two blows, and answers the blow he has just blocked
   if(o.st==='hit'){if(A.kena!==o.d){A.kena=o.d;A.kali=(A.kali||0)+1}}else if(o.st==='move'&&A.kena){A.kena=null;if(A.kali>1&&Math.random()<BIJAK.lindung*CROWD.bijak){A.block=now+.5+Math.random()*.4;A.kali=0}}
   if(A.balas){if(now>A.balas+.7||o.st!=='block'&&o.st!=='move'||d>2.2)A.balas=0;
    else if(now>=A.balas){if(this.tokens.owners.size>=CROWD.tokens(9)&&!this.tokens.has(o.id))A.balas=0;
     else if(o.strike(o.pickMove(Math.random()<.6?'p':'k',Math.random()<.5?2:1),a,BIJAK.amaran)){o.d.balas=1;A.balas=A.block=0;A.balasLagi=now+BIJAK.rehat;this.tokens.owners.set(o.id,now);A.mode='press';A.plan=Math.random()<BIJAK.sambung?{kind:'p',n:1}:{kind:'p',n:0,done:true};this.balasan?.(o);return c}}}}
  if(now<A.block&&d<5){c.block=true;return c}
  if(A.mode==='press'&&A.plan){const P=A.plan,range=P.kind==='grab'?1.5:P.kind==='ground'?1.35:P.kind==='heavy'?ATTACKS[P.name].reach+.25:1.45;
   if(o.st==='move'){const g=o.garang?GARANG.laju:1;if(d>2.7){c.x=fx;c.z=fz;c.face=null}else if(d>range){c.x=fx*Math.min(1,.85*g);c.z=fz*Math.min(1,.85*g)}
    else if(decide&&Math.abs(wrap(a-o.yaw))<.5){let ok=false;
     if(P.kind==='grab')ok=p.st!=='dodge'&&o.grab(a,CROWD.warnGrab);
     else if(P.kind==='heavy')ok=o.strike(P.name,a,CROWD.warnHeavy);
     else if(P.kind==='ground')ok=o.strike('ground',a,0);
     else ok=o.combo(P.kind,a,CROWD.warnLight);
     if(ok){P.n--;if(P.n<=0)P.done=true}else if(o.stam<20)P.done=true}}
   else if(o.st==='atk'&&P.n>0&&o.canChain&&o.d.landed){if(o.combo(P.kind,a,.05))P.n--;if(P.n<=0)P.done=true}
   else if(o.st==='atk'&&o.phase==='recovery'&&!o.d.landed)P.done=true;
   return c}
  // no token: keep to the ring, shift about, threaten, taunt
  const x=A.sx-o.pos.x,z=A.sz-o.pos.z,l=Math.hypot(x,z);
  if(decide){A.go=l>(A.go?.18:.55);if(o.st==='move'&&!A.go&&d>1.9&&d<4.4&&now>(A.fidget||0)){A.fidget=now+1.6+Math.random()*3;const q=o.garang?.65+Math.random()*.35:Math.random();if(q<.4||p.down)o.taunt(q<.2?'taunt':'angry');else if(q<.65)A.block=now+.5;else A.feint=now+.28}}
  if(d>4.4){c.x=fx;c.z=fz;c.face=null}
  else if(d<1.45){c.x=-fx*.8;c.z=-fz*.8}
  else if(now<(A.feint||0)){c.x=fx*.9;c.z=fz*.9}
  else if(A.go&&l>.05){ // walk round the player, not through them
   let ux=x/l,uz=z/l;const into=ux*fx+uz*fz;if(into>.2&&d<CROWD.radius){ux-=fx*into;uz-=fz*into;const k=Math.hypot(ux,uz)||1;ux/=k;uz/=k}const m=clamp(l,.45,.95);c.x=ux*m;c.z=uz*m}
  return c}
 holding(o,p,now){const h=o.d;if(h.act)return;if(h.n===0&&o.sT>FIGHT.counter.to+.15)o.holdDo('k');else if(h.n>=1&&o.sT>(h.after||0)+.9){if(o.life.pr.fight==='mauler'&&h.lift===undefined)h.lift=Math.random()<LIFT.ai;if(!h.lift||!o.hoist(o.held))o.holdDo('g',Math.atan2(o.pos.x,o.pos.z)+Math.PI*(Math.abs(o.pos.x)+Math.abs(o.pos.z)>7?0:1))}}
}
