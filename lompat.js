// Serangan semasa lari pecut. Tendang = tendangan terbang. Pegang = lompat, tangkap kepala musuh, dan hempas dia bersama badan sendiri.
// Tiada rakaman baru dimuat turun: klip 'terbang' disusun semasa mula daripada klip 'side' dan 'roll', terkaman guna klip 'roll' dan 'fallb'.
import * as THREE from 'three';
const {clamp,lerp}=THREE.MathUtils,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ---------- nombor untuk dilaras (meter, saat)
export const LOMPAT={
 laju:3.1,                    // mesti berlari sekurang-kurangnya selaju ini (lari penuh 4.3)
 sudut:.6,                    // musuh mesti dalam sudut ini dari arah lari (radian)
 tendang:{dari:1.25,jauh:4.3,stam:16,tinggi:.52,laju:7,kosong:5.6,turun:.26,bangun:.42,lontar:6.4,naik:2.5,jatuh:6},
 terkam:{dari:1.2,jauh:4.0,stam:18,capai:.8,laju:6.8,tinggi:.3,bawa:.36,seret:1.5,angkat:.3,guling:.78,lepas:1.75,dmg:26,gegar:1.7,kuis:8},
 perlahan:{masa:.3,kadar:.3}}; // gerak perlahan sekejap semasa kena, dalam saat sebenar
const TERKAM={type:'tackle',dmg:4,kb:0,hitstun:.6,stop:.05,react:'hith',down:'fallb'};

// klip 'terbang': kaki kanan lurus ke depan dari klip side, kaki kiri dilipat di bawah badan, kemudian mendarat mencangkung dari klip roll
export function klipTerbang(proto,clips,{aimBone}){
 const man=proto,B=[],b={};man.traverse(o=>{if(o.isBone){B.push(o);b[o.name.replace('Bip01_','')]=o}});const rehat=B.map(o=>o.quaternion.clone()),rp=B[0].position.clone(),mp=man.position.clone(),mq=man.quaternion.clone();man.position.set(0,0,0);man.quaternion.identity();
 const S={},pasang=(n,t)=>{const tr=S[n]||(S[n]=clips.find(c=>c.name===n).tracks.map(k=>{const i=k.name.lastIndexOf('.'),e=B.find(x=>x.name===k.name.slice(0,i));return e&&{e,pos:k.name.endsWith('position'),i:k.createInterpolant()}}).filter(Boolean));for(const{e,pos,i}of tr){const r=i.evaluate(t);pos?e.position.fromArray(r):e.quaternion.fromArray(r)}man.updateMatrixWorld(true)};
 const peta=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const[a,x]=L[i],[c,y]=L[i+1];return lerp(x,y,clamp((t-a)/(c-a),0,1))};
 const D=1.2,N=36,ts=new Float32Array(N+1),Q=B.map(()=>[]),P=[];
 for(let f=0;f<=N;f++){const t=ts[f]=f*D/N,darat=ease((t-.56)/.16);pasang('roll',peta([[.6,1.2],[.78,1.24],[1.2,1.62]],t));const q2=B.map(o=>o.quaternion.clone()),p2=B[0].position.clone();
  pasang('side',peta([[0,.08],[.24,.36],[.34,.5],[.48,.58],[.66,.86]],t));
  const w=ease((t-.05)/.2)*(1-ease((t-.5)/.2));if(w>0){const th=b.L_Thigh.quaternion.clone(),cf=b.L_Calf.quaternion.clone(),ft=b.L_Foot.quaternion.clone();aimBone(b.L_Thigh,b.L_Calf,.3,-.62,.62);aimBone(b.L_Calf,b.L_Foot,-.25,-.35,-.9);b.L_Thigh.quaternion.copy(th.slerp(b.L_Thigh.quaternion,w));b.L_Calf.quaternion.copy(cf.slerp(b.L_Calf.quaternion,w));b.L_Foot.quaternion.copy(ft.slerp(rehat[B.indexOf(b.L_Foot)],w*.6))}
  B.forEach((o,i)=>{const q=o.quaternion.clone().slerp(q2[i],darat),l=Q[i];const n=l.length;if(n&&l[n-4]*q.x+l[n-3]*q.y+l[n-2]*q.z+l[n-1]*q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);l.push(q.x,q.y,q.z,q.w)});const p=B[0].position.clone().lerp(p2,darat);P.push(p.x,p.y,p.z)}
 B.forEach((o,i)=>o.quaternion.copy(rehat[i]));B[0].position.copy(rp);man.position.copy(mp);man.quaternion.copy(mq);man.updateMatrixWorld(true);
 return new THREE.AnimationClip('terbang',D,[...B.map((o,i)=>new THREE.QuaternionKeyframeTrack(o.name+'.quaternion',ts,Float32Array.from(Q[i]))),new THREE.VectorKeyframeTrack(B[0].name+'.position',ts,Float32Array.from(P))])}

// K = {all,area,snd,shake,buzz,puff,spark,say,koed,happened,at,reach,ATTACKS,RAGE,perlahan(masa,kadar)}
export function createLompat(K){
 const{all,area,snd,at,reach}=K,h=V(),g=V();
 const laju=o=>Math.hypot(o.v.x,o.v.z);
 // musuh di depan larian
 function cari(o,yaw,dari,jauh){let b=null,s0=1e9;for(const e of all){if(e.rival===o.rival||!e.man.visible||e.down||e.hp<=0||e.busy||e.st==='up'||e.inv>0||Math.abs(e.pos.y-o.pos.y)>.6)continue;const d=o.dist(e),a=Math.abs(wrap(o.to(e)-yaw));if(d<dari||d>jauh||a>LOMPAT.sudut||!area.clear(o.pos.x,o.pos.z,e.pos.x,e.pos.z,.2))continue;const s=d+a*2.2;if(s<s0){s0=s;b=e}}return b}
 // apa yang boleh dibuat sekarang: 'k' tendangan terbang, 'g' terkaman
 function boleh(o,k){if(!o.isP||o.st!=='move'||o.load||laju(o)<LOMPAT.laju)return null;const Z=k==='k'?LOMPAT.tendang:LOMPAT.terkam;if(k==='g'&&o.item||o.item?.k.two)return null;return cari(o,o.yaw,Z.dari,Z.jauh)}
 function mula(o,k){if(k!=='k'&&k!=='g'||!o.isP||o.st!=='move'||o.load||o.item?.k.two||laju(o)<LOMPAT.laju)return false;const tg=boleh(o,k);
  if(k==='g'){if(!tg||!o.pay(LOMPAT.terkam.stam))return false;const Z=LOMPAT.terkam,T=clamp((o.dist(tg)-Z.capai)/Z.laju,.2,.5);if(!o.set('terkam',{tg,T,f:0,y0:0}))return false;o.play('roll',0,.04);snd.play('wb',.9,o.pos);o.v.set(0,0,0);o.guard=3;return true}
  // tiada musuh di depan: tetap boleh melompat dan menendang angin, kecuali ada orang yang terlalu dekat (itu kerja tendangan biasa)
  if(!tg&&o.pickTarget(LOMPAT.tendang.dari,o.yaw))return false;if(!tg&&o.pickTarget(1.5,o.yaw,true))return false;if(!o.pay(LOMPAT.tendang.stam))return false;const Z=LOMPAT.tendang,a=K.ATTACKS.terbang,T=tg?clamp((o.dist(tg)-1.05)/Z.laju,.24,.48):.36;
  if(!o.set('lompat',{name:'terbang',a,tg,T,A:T+Z.turun,aim:tg?o.to(tg):o.yaw,hit:new Set,lama:new Set,landed:false}))return false;o.play('terbang',0,0);o.recent.unshift('terbang');if(o.recent.length>4)o.recent.pop();o.lastKind='k';snd.play('wb',1,o.pos);o.guard=3;return true}
 const maju=(o,s)=>{const f=o.fwd(h);o.v.set(f.x*s,0,f.z*s)};
 // orang yang kena tendangan terbang melayang ke belakang, dan merempuh kawan sendiri
 function layang(o,e){const Z=LOMPAT.tendang,f=o.fwd(V());e.d.air=1;e.d.toss=1;e.d.from=o;e.d.dmg=Z.jatuh*(o.power??1);e.d.boom=1;e.d.hit=new Set([o,e]);e.yaw=o.yaw+Math.PI;e.vy=Z.naik;e.kb.copy(f).multiplyScalar(Z.lontar);e.play('fallb',.95,.06)}
 // babak cutscene boleh memindahkan orang di tengah lompatan: berhenti di situ, jangan sambung
 const dialih=(o,d)=>{const j=d.pz!==undefined&&Math.hypot(o.pos.x-d.px,o.pos.z-d.pz)>1.2;d.px=o.pos.x;d.pz=o.pos.z;if(j){o.pos.y=0;o.stopOne();o.force('move')}return j};
 const STEP={
  lompat(o,dt,c,d){if(dialih(o,d))return;const Z=LOMPAT.tendang,t=o.sT,{T,A}=d;o.guard=2;
   if(t<A)o.inv=Math.max(o.inv,.04);
   o.one.time=t<T?.34*t/T:t<A?lerp(.34,.64,(t-T)/(A-T)):Math.min(1.2,lerp(.64,1.2,(t-A)/Z.bangun));
   const u=clamp(t/A,0,1);o.pos.y=4*Z.tinggi*u*(1-u);
   if(t<T){if(d.tg&&!d.tg.down&&d.tg.man.visible){d.aim=o.to(d.tg);maju(o,clamp((o.dist(d.tg)-1)/Math.max(.03,T-t),0,Z.laju*1.25))}else maju(o,Z.kosong);o.yaw+=wrap(d.aim-o.yaw)*(1-Math.exp(-16*dt))}
   else if(t<A)maju(o,d.landed?1.5:Z.kosong*.8);else maju(o,(d.landed?.9:1.8)*(1-ease((t-A)/.2)));
   if(t>T-.05&&t<T+.12&&!d.tamat){o.sweep(d.a);for(const e of d.hit)if(!d.lama.has(e)){d.lama.add(e);if(e.st==='fall'){layang(o,e);o.stop=Math.min(o.stop,.035);e.stop=Math.min(e.stop,.03);if(!d.kuat){d.kuat=1;K.perlahan();K.shake(o.yaw,1.8);K.buzz(45);snd.play('dp',1,e.pos)}}}if(o.st!=='lompat')return}
   if(t>=A&&!d.darat){d.darat=1;o.pos.y=0;K.puff(o.pos,.6);snd.play('bf',.45,o.pos,1.25)}
   if(t>A+Z.bangun||t>A+.2&&Math.hypot(c.x,c.z)>.4){o.pos.y=0;o.stopOne();o.set('move')}},
  terkam(o,dt,c,d){if(dialih(o,d))return;const Z=LOMPAT.terkam,e=d.tg,t=o.sT;o.guard=2;o.inv=Math.max(o.inv,.05);
   if(d.f===0){ // melompat ke arah kepala
    const u=clamp(t/d.T,0,1);o.one.time=lerp(.04,.32,u);o.pos.y=Z.tinggi*ease(u);const ok=!e.down&&e.man.visible&&!e.busy;if(ok){o.yaw+=wrap(o.to(e)-o.yaw)*(1-Math.exp(-18*dt));maju(o,clamp((o.dist(e)-Z.capai)/Math.max(.03,d.T-t),0,Z.laju*1.25))}
    if(t<d.T)return;let r='miss';if(ok&&o.dist(e)<Z.capai+.35){r=e.takeHit(o,TERKAM)}
    if(r!=='hit'||e.st!=='fall'){o.pos.y=0;o.force('dodge',{a:o.yaw,clip:'roll',len:.7});o.one.timeScale=1.9;return} // terlepas: berguling terus ke depan
    const ko=e.d.ko;e.force('kena',{by:o,ko});e.play('fallb',0,.04);e.kb.set(0,0,0);e.v.set(0,0,0);e.pos.y=0;e.yaw=o.yaw+Math.PI;d.f=1;d.t=0;d.y0=o.pos.y;d.g0=o.dist(e);d.fw=o.fwd(V());o.v.set(0,0,0);snd.play('gr',1.1,e.pos);snd.play('pl',.7,e.pos);K.shake(o.yaw,.7);K.buzz(20);o.stop=e.stop=.05;return}
   d.t+=dt;o.v.set(0,0,0);o.kb.set(0,0,0);
   if(d.f===1){ // terbang bersama, musuh di bawah
    if(e.st!=='kena'||e.d.by!==o){o.pos.y=0;o.stopOne();o.set('move');return}
    const u=clamp(d.t/Z.bawa,0,1),s=Z.seret*dt/Z.bawa;e.pos.x+=d.fw.x*s;e.pos.z+=d.fw.z*s;e.pos.y=Z.angkat*Math.sin(Math.PI*Math.min(1,u*1.02));e.one.time=lerp(.04,.6,u*u*.45+u*.55);e.yaw=o.yaw+Math.PI;
    const j=lerp(d.g0,.12,ease(u));o.pos.x=e.pos.x-d.fw.x*j;o.pos.z=e.pos.z-d.fw.z*j;o.one.time=lerp(.32,.42,u);o.pos.y=lerp(d.y0,-.32,u*u)+e.pos.y*.7;
    if(u>.72&&!d.p){d.p=1;K.perlahan()}
    if(u<1)return;d.f=2;d.t=0;d.y1=o.pos.y;e.pos.y=0;const ko=e.d.ko;e.hp=Math.max(0,e.hp-Z.dmg*(o.power??1)*(e.takes??1));e.barT=4;e.force('fall',{clip:'fallb',from:o,lie:0,boom:1,ko});e.play('fallb',1,.6);if(e.hp<=0&&!e.d.ko){e.d.ko=true;K.koed()}e.kds.push(K.now());
    at(e.b.Spine2,g);K.spark(g,1.9);snd.play('sl',1.1,e.pos);snd.play('ph',1,e.pos);snd.play('dp',1,e.pos);K.puff(e.pos,1.9);K.shake(o.yaw,2.4);K.buzz(70);K.happened(e,K.now());o.gain(K.RAGE.fling);o.stop=.09;e.stop=.1;
    for(const q of all)if(q!==e&&q.rival!==o.rival&&q.man.visible&&!q.down&&!q.busy&&q.inv<=0&&q.dist(e)<Z.gegar&&Math.abs(q.pos.y-e.pos.y)<1){q.hp=Math.max(0,q.hp-Z.kuis*(q.takes??1));q.barT=3;if(q.hp<=0)q.fall(o,'falls');else q.stagger(e,.7,2.6)}return}
   // berguling melepasi kepala dia dan bangun
   const u=clamp(d.t/Z.guling,0,1),m=x=>1-(1-x)*(1-x);const s=Z.lepas*(m(u)-m(clamp((d.t-dt)/Z.guling,0,1)));o.pos.x+=d.fw.x*s;o.pos.z+=d.fw.z*s;o.one.time=lerp(.42,1.62,u);o.pos.y=lerp(d.y1,0,ease(u/.3))+.2*Math.sin(Math.PI*clamp(u/.4,0,1));
   if(u>=1||u>.8&&Math.hypot(c.x,c.z)>.4){o.pos.y=0;o.stopOne();o.set('move')}},
  kena(o,dt,c,d){o.v.set(0,0,0);o.kb.set(0,0,0);if(!d.by||d.by.st!=='terkam'||d.by.d.tg!==o){o.pos.y=0;o.stopOne();if(o.hp<=0)o.fall(null,'fallb');else o.set('move')}}};
 // kedua-dua tangan pada kepala musuh
 function tangan(o,dt){const d=o.d,on=o.st==='terkam';o.tkW=THREE.MathUtils.damp(o.tkW||0,on&&(d.f===1||d.f===0&&o.sT>d.T*.55)?1:0,on?22:14,dt);if(o.tkW<.02||!on)return;const e=d.tg,f=o.fwd(V()),l=V(f.z,0,-f.x);at(e.b.Head,h);h.y+=.07;for(const[k,s]of[['L',1],['R',-1]])reach(o.b[k+'_UpperArm'],o.b[k+'_Forearm'],o.b[k+'_Hand'],g.copy(h).addScaledVector(l,s*.11).addScaledVector(f,-.04),o.tkW,V(l.x*s*.8,-.5,l.z*s*.8))}
 return{mula,boleh,STEP,tangan}}
