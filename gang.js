// Two friends who fight beside the player, and who each rival goes for. Orders change what the friends do:
// serang = go and fight, ikut = stay close and cover the player's back, pecah = scatter and draw rivals away.
import {BIJAK,GANG,CROWD,FIGHT} from './tuning.js';
import * as area from './kawasan.js';
const wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,rnd=([a,b])=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const up=o=>o.man.visible&&o.hp>0&&!(o.st==='fall'&&o.d.ko);
export class Gang{
 constructor(){this.on=true;this.order='serang';this.t=0}
 set(order){this.order=order;this.t=0;this.corner=null}
 brain(o){return o.duelB||(o.duelB={atk:rnd([.3,1.4]),think:0,side:Math.random()<.5?1:-1,block:0,seen:null,n:0,kind:'p',swap:0})}
 // spread the rivals over the player and the friends who are still standing
 allot(rivals,player,mates,dt,now){this.t-=dt;const live=mates.filter(up);
  if(this.t>0&&!rivals.some(o=>o.vs&&o.vs!==player&&!up(o.vs)))return;this.t=.5;
  if(!this.on||!live.length){for(const o of rivals)o.vs=player;return}
  const quota=new Map([[player,GANG.onPlayer[this.order]],...live.map(m=>[m,GANG.onMate[this.order]])]),load=new Map([...quota.keys()].map(k=>[k,0])),alive=rivals.filter(up);
  const keep=o=>o.vs&&quota.has(o.vs)&&now<(o.vsUntil||0);for(const o of alive)if(keep(o))load.set(o.vs,load.get(o.vs)+1);
  for(const o of alive){if(keep(o)&&load.get(o.vs)<=quota.get(o.vs))continue;if(keep(o))load.set(o.vs,load.get(o.vs)-1);if(o.st==='hold'||o.st==='atk'){load.set(o.vs||player,(load.get(o.vs||player)||0)+1);continue}
   let best=player,s0=1e9;for(const [t,q] of quota){const s=o.dist(t)+Math.max(0,load.get(t)+1-q)*6-(o.otak&&CROWD.bijak&&t===player?BIJAK.pilih:0);if(s<s0){s0=s;best=t}}o.vs=best;o.vsUntil=now+rnd(GANG.stick);load.set(best,load.get(best)+1)}}
 // struck by someone else: often turn on them
 provoked(o,from,now){if(this.on&&o.rival&&from.mate&&o.vs!==from&&!(o.otak&&CROWD.bijak)&&Math.random()<.6){o.vs=from;o.vsUntil=now+rnd(GANG.stick)}}
 go(o,c,x,z,run){const dx=x-o.pos.x,dz=z-o.pos.z,l=Math.hypot(dx,dz);if(l<.15)return l;const m=run?1:clamp(l,.4,.62);c.x=dx/l*m;c.z=dz/l*m;c.face=null;return l}
 // one fighter against another, used by friends and by the rivals who face them
 duel(o,e,dt,now,c,calm=1){const B=this.brain(o),d=o.dist(e),a=o.to(e),fx=Math.sin(a),fz=Math.cos(a);c.face=a;if(d<4.5)o.guard=Math.max(o.guard,.5);B.atk-=dt;B.think-=dt;const tick=B.think<=0;if(tick)B.think=rnd(CROWD.think);
  if(e.st==='atk'&&e.d.tg===o&&e.d!==B.seen){B.seen=e.d;if(e.phase==='startup'&&o.st==='move'){const r=Math.random();if(r<GANG.block)B.block=now+.45+Math.random()*.4;else if(r<GANG.block+GANG.dodge&&o.stam>40)o.dodge(a+Math.PI+(Math.random()-.5)*2)}}
  if(now<B.block){c.block=true;return}
  if(o.st==='atk'){if(B.n>0&&o.canChain&&o.d.landed&&o.combo(B.kind,a,.04))B.n--;return}
  if(o.st!=='move')return;
  if(e.down){if(e.lying&&e.hp>0&&!e.hitsDown&&B.atk<=0&&d<1.5&&o.strike('ground',a))B.atk=rnd(GANG.rest)*calm;else if(d<1.4){c.x=-fx*.7;c.z=-fz*.7}else if(d>2.6){c.x=fx*.8;c.z=fz*.8}return}
  if(B.atk<=0){if(d>2.8){c.x=fx;c.z=fz;c.face=null}else if(d>1.42){c.x=fx*.85;c.z=fz*.85}
   else if(tick&&Math.abs(wrap(a-o.yaw))<.6&&e.st!=='vic'&&e.st!=='up'){const r=Math.random();let ok;B.kind=Math.random()<.62?'p':'k';
    if(r<GANG.grab&&!o.item&&!e.heldBy)ok=o.grab(a,.15);else if(r<GANG.grab+GANG.heavy)ok=o.strike(o.pickMove(B.kind,2,a),a,.2);else{ok=o.combo(B.kind,a,.1);B.n=Math.random()*3|0}
    if(ok||o.stam<20)B.atk=rnd(GANG.rest)*calm}
   return}
  // between blows: circle, close or give ground
  if(tick&&Math.random()<.06)B.side*=-1;const r=d>2.3?.6:d<1.6?-.7:0;c.x=fx*r+fz*B.side*.42;c.z=fz*r-fx*B.side*.42;
  if(!area.free(o.pos.x+c.x*.6,o.pos.z+c.z*.6,.8)){B.side*=-1;c.x=fx*.4;c.z=fz*.4}}
 // what a friend wants to do now
 think(o,i,player,rivals,mates,dt,now,c,holding){c.x=c.z=0;c.face=null;c.block=false;if(o.down||o.hp<=0)return c;const B=this.brain(o);
  if(o.st==='held'){if(o.counterOpen&&Math.random()<dt*2.2)o.counter();return c}
  if(o.st==='hold'){ // hold him still for the player to hit, if the player is near enough to use it
   if(o.held&&!o.d.act&&player.dist(o.held)<GANG.tandem&&o.sT<FIGHT.holdMax-.5&&!player.down)return c;holding(o,o.held,now);return c}
  const foes=rivals.filter(r=>up(r)&&r.man.visible);if(!foes.length){const h=this.home(player,i);if(o.st==='move'&&Math.hypot(h[0]-o.pos.x,h[1]-o.pos.z)>1.4)this.go(o,c,h[0],h[1],o.dist(player)>4);return c}
  let e=null,s0=1e9;
  if(this.order==='serang'){for(const r of foes){const s=o.dist(r)+(r.down?2.5:0)+(mates.some(m=>m!==o&&m.vs===r)?2:0)+(r===o.vs?-1.2:0)+(r.vs===o?-.8:0)+(r.heldBy?3:0);if(s<s0){s0=s;e=r}}}
  else if(this.order==='ikut'){for(const r of foes){if(r.down||r.heldBy)continue;const behind=Math.abs(wrap(player.to(r)-player.yaw))>1.3,dp=player.dist(r),dm=o.dist(r);if(dm>2.3&&!(dp<2.7&&behind)&&!(dp<2&&r.phase==='startup'))continue;const s=dm+(behind?-1:0)+(mates.some(m=>m!==o&&m.vs===r)?1.5:0);if(s<s0&&o.dist(player)<3.3){s0=s;e=r}}}
  else{if(!this.corner||now>this.corner.until){const cs=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{const {x:px,z:pz}=area.push({x:player.pos.x+x*5,z:player.pos.z+z*5},.8);return{px,pz,s:Math.min(...foes.map(f=>Math.hypot(f.pos.x-px,f.pos.z-pz)))+Math.hypot(player.pos.x-px,player.pos.z-pz)*.4}}).sort((a,b)=>b.s-a.s);this.corner={until:now+4,at:mates.map((m,k)=>cs[k%4])}}
   const k=this.corner.at[i];for(const r of foes){const d=o.dist(r);if(!r.down&&d<s0){s0=d;e=r}}
   o.vs=e;const far=Math.hypot(k.px-o.pos.x,k.pz-o.pos.z)>1;if(far&&o.st==='move'){this.go(o,c,k.px,k.pz,true);return c}if(e&&s0<2.2)this.duel(o,e,dt,now,c,1.6);else if(e)c.face=o.to(e);return c}
  o.vs=e;if(e){this.duel(o,e,dt,now,c);return c}
  if(o.st==='move'){const h=this.home(player,i),l=Math.hypot(h[0]-o.pos.x,h[1]-o.pos.z);B.go=l>(B.go?.3:.8);if(B.go)this.go(o,c,h[0],h[1],l>2.2)}return c}
 home(p,i){const a=p.yaw+Math.PI+(i?-.75:.75),q=area.push({x:p.pos.x+Math.sin(a)*GANG.follow,z:p.pos.z+Math.cos(a)*GANG.follow},.6);return[q.x,q.z]}
}
