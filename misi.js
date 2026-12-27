// Misi 01: Prove Yourself. Cutscene, tutorial, lawan 4 orang, Game Over, tamat misi.
// Selepas itu: jalan bebas di Jalan Petaling, anak panah ke markas, dan checkpoint di markas. Misi 2 akan bermula di markas (belum dibina).
// Modul ini tidak mengubah mekanik lawan: ia mengambil alih kamera dan gerak-geri watak semasa cutscene, dan memulangkan
// semua yang disentuh bila misi berakhir (detach). Sambungan pada game.js: lihat pasang-misi.py.
import {filem,sari} from './filem.js';
import * as THREE from 'three';
import {CAM,CROWD,ROLES} from './tuning.js';
import * as area from './kawasan.js';

// ---------- nombor untuk dilaras. Kedudukan = [x,z] dalam kawasan.js, masa dalam saat
export const MISI={
 hold:.9,                                   // lama tekan untuk langkau cutscene
 along:0,jai:2,                             // watak: 0 Jeb, 1 Kai, 2 Bob
 meet:{along:[-1,4.9],jai:[-.3,6.3]},       // tempat berbual, bawah lampu tepi gelanggang
 walk:[3.8,1.6],start:[8.2,.3],watch:[3,3.5], // pintu pagar, tempat Along mula lawan, tempat Jai tengok
 rivals:[[11.4,-1],[11.9,.7],[13.3,1.5],[13.9,-.8]],
 end:{along:[11.8,-.4],from:[7.8,1.5],jai:[10.4,.1],fallen:[[14,1.3],[14,-2.7],[9,-2.6],[12.4,3.4]]},
 place:'Jalan Petaling',markas:{at:[-5,-4.1],jai:[-5.75,-6.75],door:-5.4,reach:1.3},   // markas: tempat checkpoint, tempat Jai tunggu, pintu kedai
 items:{kayu:[[6.6,-3.6],[15.2,2.6]],botol:[[8.4,4.6],[14.2,-4.6]],tong:[[16.6,-1.8]]},
 // lawan untuk orang baru: seorang menyerang pada satu masa, amaran lebih panjang, pukulan lebih ringan
 easy:{power:.75,block:.5,crowd:{bijak:.6,tokens:()=>1,breather:[.9,1.7],cool:[1.8,3.2],think:[.2,.34],warnLight:.36,warnHeavy:.65,warnGrab:.6,radius:2.9}},
 learn:{rivalHp:35,alongHp:30,gap:1.3,warnLight:.6,warnHeavy:.85}}; // semasa tutorial tiada siapa tumbang

const TEXT={
 l1:'Kau dah masuk geng ni, kau kena tahu satu benda. Kalau nak survive, kau kena tahu berlawan.',
 l2:'Kau nampak dorang tu? Aku nak kau belasah diorang.',l3:'Proceed.',
 l4:'Hahaha! Good job. Kau dah buktikan diri kau. Mulai hari ni, kau diterima masuk geng.'};
// satu pelajaran pada satu masa. hl = butang yang menyala, need = berapa kali
const LESSONS=[
 {k:'gerak',hl:['stick'],name:'Gerak',text:'Tolak joystick untuk bergerak.',need:1},
 {k:'tumbuk',hl:['punch'],name:'Tumbuk',text:'Dekati lawan, kemudian tekan Tumbuk.',need:3},
 {k:'berat',hl:['punch'],name:'Pukulan berat',text:'Tekan Tumbuk 3 kali berturut-turut. Pukulan ketiga paling berat.',need:1},
 {k:'tahan',hl:['block'],name:'Tahan',text:'Dia nak serang. Tekan Tahan dan jangan lepas untuk menahan pukulan.',need:2},
 {k:'elak',hl:['stick','block'],name:'Elak',text:'Tolak joystick ke tepi dan ketik Tahan sekejap untuk mengelak.',need:1},
 {k:'kombo',hl:['punch','kick'],name:'Kombo',text:'Campur Tumbuk dan Tendang. Kenakan 3 pukulan tanpa berhenti.',need:3}];

const CSS=`
#misi{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden}#misi[hidden]{display:none}#stage.home #misi{display:none!important}
#stage.mis #name,#stage.mis #info,#stage.mis #who,#stage.mis #foe,#stage.mis #crew,#stage.mis #dbg,#stage.mis #ord{display:none!important}
#stage.mis #say{top:40%}#top{transition:opacity .4s}
#stage.cut #top,#stage.cut #stick,#stage.cut #act,#stage.cut #say{opacity:0!important;pointer-events:none!important;visibility:hidden}
#stage:not(.mis) .monly{display:none}
#mnm{font-size:30px}#mob{font-size:17px;margin-top:5px;text-shadow:0 1px 3px #000}#mob b{color:#ffc46b}
#mskip{position:absolute;inset:0;pointer-events:auto;touch-action:none;display:none}.cut #mskip{display:block}
#mhint{position:absolute;right:18px;top:calc(var(--kotak) + 8px);display:flex;align-items:center;gap:9px;font-size:17px;opacity:.72;text-shadow:0 1px 3px #000;transition:opacity .2s,transform .2s;transform-origin:100% 50%}
#mhint.on{opacity:1;transform:scale(1.12)}#mhint i{width:28px;height:28px;border-radius:50%;background:radial-gradient(#120d0b 0 56%,#0000 58%),conic-gradient(#ffb347 calc(var(--h,0)*360deg),#fff5 0)}
#mblk{position:absolute;inset:0;background:#000;opacity:0}
#mles{position:absolute;left:47%;bottom:6px;transform:translateX(-50%);width:min(47%,430px);background:#140d0ae0;padding:8px 14px 9px;pointer-events:auto}#mles[hidden]{display:none}
#mles .r{display:flex;align-items:center;justify-content:space-between;gap:12px}#mles h3{font:400 24px/1 "Permanent Marker",cursive;color:#ffc46b}#mles p{font-size:18px;line-height:1.15;margin-top:2px}
#mles .n{display:flex;gap:5px;flex:1}#mles .n i{width:22px;height:5px;background:#e6d6ac3d}#mles .n i.on{background:#ffb347}
#mles.ok{background:#22401fe8}#mles.ok h3{color:#d7f5b8}
#mles button{flex:none;height:44px;margin:-8px -10px -6px 0;padding:0 12px;background:#0000;font-size:16px;text-decoration:underline;text-underline-offset:3px}
#stage .mhl{animation:mhl .9s ease-in-out infinite alternate}#stick.mhl{border-color:#ffc46b}
@keyframes mhl{from{box-shadow:0 0 0 3px #ffc46b,0 0 4px #ffb347}to{box-shadow:0 0 0 7px #ffc46b,0 0 26px #ffb347}}
#mend{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;pointer-events:auto;background:#0a0605b8}#mend[hidden]{display:none}
#mend.win{background:linear-gradient(#0000 0,#0a0605a8 45%,#0a0605a8 70%,#0000)}
#mend h2{font:400 clamp(38px,13vmin,72px)/1 "Permanent Marker",cursive;text-shadow:0 3px 0 #000,0 0 26px #e8780f66;transform:rotate(-2deg)}#mend.over h2{color:#e2553c}
#mend h3{font-size:clamp(22px,7vmin,34px);font-weight:700;color:#ffc46b;text-shadow:0 2px 4px #000}#mend .bs{display:flex;gap:12px;margin-top:16px}#mend .go{min-width:180px;text-align:center;border-left:0;border-bottom:4px solid #ffb347}#mend .go:hover,#mend .go:focus-visible{padding:0 18px}
#m1:not(:disabled){background:#140d0acc;color:#e6d6ac;cursor:pointer}#m1:not(:disabled):hover,#m1:not(:disabled):focus-visible,#m1:not(:disabled):active{background:var(--red);color:#fff}
#mplace{position:absolute;left:50%;top:13%;transform:translateX(-50%) rotate(-2deg);white-space:nowrap;font:400 clamp(34px,12vmin,62px)/1 "Permanent Marker",cursive;color:#e6d6ac;text-shadow:0 3px 0 #000,0 0 26px #e8780f66;opacity:0;transition:opacity .6s;text-align:center}#mplace.on{opacity:1}.cut #mplace{top:auto;bottom:calc(var(--kotak) + 2%)}
#mplace small{display:block;font:700 20px/1.3 "Barlow Condensed",sans-serif;color:#ffc46b;margin-top:8px;text-shadow:0 1px 3px #000}#mplace small:empty{display:none}
@media (prefers-reduced-motion:reduce){#stage .mhl{animation:none;box-shadow:0 0 0 6px #ffc46b}}`;
const HTML=`<div id="mplace" role="status"></div>${filem('msub')}
<div id="mles" role="status" hidden><div class="r"><h3></h3><div class="n"></div><button id="mlsk">Langkau tutorial</button></div><p></p></div>
<div id="mskip" aria-label="Tekan dan tahan untuk langkau"><div id="mhint"><i></i><span>Hold to Skip</span></div></div><div id="mblk"></div>
<div id="mend" role="dialog" hidden><h2></h2><h3></h3><div class="bs"></div></div>`;

const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{clamp}=THREE.MathUtils,ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const ang=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
function clipOf(name,d){const ts=n=>Float32Array.from({length:n},(_,i)=>n>1?i*d.dur/(n-1):0),tr=[];for(const k in d.rot){const q=new Int16Array(bytes(d.rot[k]));tr.push(new THREE.QuaternionKeyframeTrack(k+'.quaternion',ts(q.length/4),Float32Array.from(q,v=>v/32767)))}
 tr.push(new THREE.VectorKeyframeTrack('Bip01.position',ts(d.n),new Float32Array(bytes(d.pos))));return new THREE.AnimationClip(name,d.dur,tr)}

// g = apa yang game.js pinjamkan. Pulangan: {start,quit,tick,view,active,state,done}
export async function createMission(g){
 const {all,rivals,mates,player,cm,cam,inp,buffer,director,gang,items,snd,say,clean,crew,foes,pick,ONE,play,goHome}=g,F=Object.getPrototypeOf(player),foe4=rivals.slice(0,4);
 const res=await fetch('./misi-klip.json');if(!res.ok)throw Error('misi-klip '+res.status);const data=await res.json();
 for(const n in data){const c=clipOf(n,data[n]);ONE.push(n);for(const o of all){const a=o.mx.clipAction(c);a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;a.w=0;o.A[n]=a}}
 {const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const m=document.createElement('div');m.id='misi';m.hidden=true;m.innerHTML=HTML;$('stage').append(m);
  $('name').insertAdjacentHTML('beforebegin','<h1 id="mnm" class="monly">Along</h1>');$('info').insertAdjacentHTML('afterend','<div id="mob" class="monly"></div>')}
 const root=$('misi'),stage=$('stage'),sub=$('msub'),blk=$('mblk'),hint=$('mhint'),card=$('mles'),end=$('mend');
 let st='off',t=0,jai=null,keep=null,cut=null,beat=-1,lesson=-1,learned=false,L=null,hold=0,press=null,tap=0,fade=null,blend=0,from=null,spar=null,down=0,moved=0,lastHit=-9,kinds=new Set,near0=9;
 // simpanan dalam pelayar phone ini. at: 'jalan' = misi 1 tamat, belum sampai markas; 'markas' = checkpoint markas
 const KEY='serigala-simpan';let save=null;try{save=JSON.parse(localStorage.getItem(KEY));if(!save&&localStorage.getItem('serigala-misi-1')==='1')save={misi:1,at:'jalan'}}catch{}
 const store=at=>{save={misi:1,at};try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}badge()};
 const cast=()=>[player,jai],active=()=>st!=='off',scripted=()=>st==='cut'||st==='win'||st==='dying',teaching=()=>st==='fight'&&lesson>=0;

 // ---------- mengambil alih, dan memulangkan
 function attach(){jai=mates.find(m=>m.who===MISI.jai)||mates[0];
  keep={crowd:{...CROWD},block:Object.fromEntries(Object.entries(ROLES).map(([k,r])=>[k,r.block])),crew:gang.on,foes:rivals[0].man.visible,who:player.who};
  pick(MISI.along);jai=mates.find(m=>m.who===MISI.jai);crew(false);foes(true);
  director.think=function(o,p,dt,now,c){if(scripted()||teaching()&&lesson===0){c.x=c.z=0;c.block=false;c.face=null;return c}
   const A=this.brain(o);if(teaching()&&o===spar&&L.k!=='tahan'&&L.k!=='elak'&&o.dist(p)<2.6&&o.st==='move'){c.x=c.z=0;c.block=false;c.face=o.to(p);return c}
   return Object.getPrototypeOf(this).think.call(this,o,p,dt,now,c)};
  director.update=function(f,p,dt,now){if(scripted())return;if(teaching())this.wait=1;Object.getPrototypeOf(this).update.call(this,f,p,dt,now)};
  gang.think=function(o,i,p,r,m,dt,now,c){c.x=c.z=0;c.face=null;c.block=false;return c}; // hanya Jai yang nampak, dan dia tidak berlawan
  for(const o of all){
   o.update=function(dt,c){if(this.rival)this.fetch=null;if(this===jai||scripted())puppet(this,c);F.update.call(this,dt,c)};
   o.rise=function(f){if(this.hp>0)F.rise.call(this,f)}; // yang tumbang kekal tumbang
   o.pickTarget=function(...a){if(scripted())return null;const v=jai.man.visible;jai.man.visible=false;try{return F.pickTarget.apply(this,a)}finally{jai.man.visible=v}};
   o.takeHit=function(by,a){if(scripted()||this===jai)return'miss';const r=F.takeHit.call(this,by,a);if(teaching())struck(this,by,a,r);return r};
   floorHp(o)}
  for(const o of foe4)Object.defineProperty(o,'power',{configurable:true,get:()=>MISI.easy.power});
  for(const o of cast()){const think=o.life.think;o.life.think=function(...a){if(scripted()||o===jai)this.target=o.look2||null;else Object.getPrototypeOf(this).think.apply(this,a)}}
  jai.ai={calm:1};stage.classList.add('mis');root.hidden=false}
 // nyawa tidak turun bawah had semasa tutorial
 function floorHp(o){let v=o.hp;Object.defineProperty(o,'hp',{configurable:true,enumerable:true,get:()=>v,set(x){v=teaching()&&(!o.rival||LESSONS[lesson].k!=='kombo')?Math.max(x,o.rival?MISI.learn.rivalHp:MISI.learn.alongHp):st==='win'||st==='cut'?(o===player?Math.max(1,x):x):x}})}
 function detach(){if(!keep)return;kota?.tamat();hideMarks();for(const o of all){const hp=o.hp;delete o.hp;o.hp=hp;for(const k of['update','rise','pickTarget','takeHit','power'])delete o[k];delete o.life.think;o.mark=o.look2=null;o.ai=null}
  delete director.think;delete director.update;delete gang.think;Object.assign(CROWD,keep.crowd);for(const k in ROLES)ROLES[k].block=keep.block[k];
  hl(null);card.hidden=end.hidden=true;end.className='';sub.textContent='';blk.style.opacity=0;stage.classList.remove('mis','cut');root.hidden=true;st='off';cut=null;lesson=-1;fade=null;blend=0;press=null;jai.inv=0;
  cam.fov=CAM.fov;cam.updateProjectionMatrix();
  // lawan bebas bermula semula di tempat asalnya
  const S=area.SPAWN;clean(player);place(player,S.player,Math.PI);player.rage=player.rageT=0;pick(keep.who);foes(keep.foes);crew(keep.crew);rivals.forEach((o,i)=>place(o,S.rivals[i],0));for(const o of rivals)o.yaw=o.to(player);cm.yaw=0;look(player);keep=null}
 const place=(o,p,yaw)=>{o.pos.set(p[0],0,p[1]);o.v.set(0,0,0);o.kb.set(0,0,0);o.jolt.set(0,0,0);o.yaw=yaw;o.guard=0;o.seen=false;for(const f of o.feet){f.lock=null;f.off.set(0,0,0)}o.mark=null};
 const look=o=>cm.look.set(o.pos.x,.85,o.pos.z);
 // boneka: berjalan ke mark, kemudian pandang ke arahnya
 function puppet(o,c){c.x=c.z=0;c.block=false;c.face=null;const m=o.mark;if(!m||o.st!=='move')return;const x=m.x-o.pos.x,z=m.z-o.pos.z,l=Math.hypot(x,z);if(m.go&&l>.14){const k=Math.min(m.go,.35+l);c.x=x/l*k;c.z=z/l*k}else{m.go=0;c.face=typeof m.face==='function'?m.face():m.face}}
 const goTo=(o,p,face,k=.6)=>{o.mark={x:p[0],z:p[1],face,go:k}},act=(o,k,len,rate=1)=>{o.force('taunt',{len});o.play(k,rate)};

 // ---------- cutscene: senarai babak. Setiap babak: lama, kamera dari a ke b, dialog, dan apa yang berlaku
 // kamera dari belakang bahu P memandang muka T
 const ots=(P,T,side,back,push=.35,fov=32,h=1.62)=>{const a=ang(P,T),s=Math.sin(a),c=Math.cos(a),q=b=>[P[0]-s*b-c*side,h,P[1]-c*b+s*side],l=[T[0]-c*side*.12,1.5,T[1]+s*side*.12];return{a:q(back),b:q(back-push),l,m:l,fov}};
 const A=MISI.meet.along,J=MISI.meet.jai,E=MISI.end;
 const INTRO=[
  {d:3.6,s:{a:[-6.6,1.5,8],b:[-5.3,1.55,7.3],l:[1.2,1.45,4.4],m:[.6,1.4,4.7],fov:36},on(){goTo(player,A,ang(A,J));goTo(jai,J,ang(J,A));player.look2=jai;jai.look2=player}},
  {d:6,s:ots(A,J,.56,1.35),line:['Jai',TEXT.l1],on(){act(jai,'cakap',5.9,1.12)}},
  {d:2.3,s:{a:[-2.9,1.5,4.2],b:[-2.6,1.5,4.4],l:[.3,1.35,6],m:[.5,1.35,5.8],fov:34},line:['Jai',TEXT.l2],on(){act(jai,'tunjuk',4.6);player.look2=foe4[1]}},
  {d:3,s:{a:[5,1.25,2.9],b:[6,1.25,2.4],l:[12,1,-.2],m:[12,1,-.2],fov:33},line:['Jai',TEXT.l2],on(){foe4[0].play&&act(foe4[2],'angry',2)}},
  {d:2.1,s:ots(J,A,-.56,1.3,.3),line:['Along',TEXT.l3],on(){player.look2=jai;act(player,'angguk',1.9)}},
  {d:3.5,s:{a:[.7,1.75,2.7],b:[4.3,2.6,2],l:[7,1.2,.6],m:[11,1,.1],fov:38},on(){player.stopOne();player.force('move');place(player,MISI.walk,ang(MISI.walk,MISI.start));player.look2=null;goTo(player,MISI.start,ang(MISI.start,MISI.rivals[1]),.62);jai.stopOne();jai.force('move');place(jai,MISI.watch,ang(MISI.watch,MISI.rivals[1]));jai.look2=player;for(const o of foe4)o.mark={x:o.pos.x,z:o.pos.z,go:0,face:()=>o.to(player)}}}];
 const OUTRO=[
  {d:3.4,s:{a:[9.1,1.5,5.2],b:[9.5,1.5,4.6],l:[10.5,1.05,.1],m:[10.9,1.1,0],fov:36},on(){goTo(jai,E.jai,ang(E.jai,E.along),.62);jai.look2=player;player.look2=jai},at:[[2.55,()=>act(jai,'tepuk',4.9)]]},
  {d:2,s:ots(E.along,E.jai,.56,1.35,.1)},
  {d:6.4,s:ots(E.along,E.jai,.56,1.25,.35),line:['Jai',TEXT.l4],at:[[1.7,()=>act(jai,'terima',4.6,1.25)]]},
  {d:2.9,s:ots(E.jai,E.along,-.56,1.3,.3),on(){act(player,'win',2.7)}}];
 function run(list,then){cut={list,then,t:0};beat=-1;st='cut';press=null;hold=0;stage.classList.add('cut');inp.block=false;nextBeat()}
 function nextBeat(){beat++;const b=cut.list[beat];cut.t=0;cut.i=0;if(!b){const f=cut.then;f(false);return}b.on?.();const l=b.line;if(l){const was=sub.dataset.k;sub.dataset.k=l[1];if(was!==l[1]||!sub.textContent)sari(sub,l)}else{sub.textContent='';sub.dataset.k=''}}
 const endCut=()=>{cut=null;sub.textContent='';stage.classList.remove('cut');hint.classList.remove('on');press=null;hold=0};
 const fadeTo=f=>{if(!fade?.f)fade={t:0,f}};
 function skip(){if(st!=='cut'||fade?.f)return;const f=cut.then;press=null;hold=0;fadeTo(()=>f(true))}

 // ---------- aliran misi
 function setTable(){for(const kind in MISI.items)items.list.filter(e=>e.kind===kind).forEach((e,i)=>{const p=MISI.items[kind][i];if(!p)return;if(e.by)e.by.item=null;e.by=e.from=null;e.st='floor';e.uses=e.k.uses;e.g.visible=true;e.vel.set(0,0,0);e.pos.set(p[0],e.k.lie,p[1]);e.yaw=i*2+1;e.g.position.copy(e.pos);e.g.rotation.set(kind==='tong'?0:Math.PI/2,0,kind==='tong'?0:e.yaw)})}
 const easy=()=>{Object.assign(CROWD,MISI.easy.crowd);for(const k in ROLES)ROLES[k].block=keep.block[k]*MISI.easy.block};
 // semua ke tempat mula lawan: nyawa, stamina, senjata, giliran serang
 function line(){buffer.length=0;inp.block=false;for(const o of all){if(!o.man.visible)continue;clean(o);o.stop=0;o.inv=0}player.rage=player.rageT=0;foe4.forEach((o,i)=>{place(o,MISI.rivals[i],0);o.vs=player});setTable();director.reset(CROWD.calmAgain);snd.play('wd',.4)}
 function start(){if(active())return;attach();line();place(player,A,ang(A,J));place(jai,J,ang(J,A));jai.man.visible=true;clean(jai);jai.ai={calm:1};foe4.forEach((o,i)=>{o.yaw=[.6,2.2,-1.2,-1.9][i];o.mark=null});learned=false;play();blk.style.opacity=1;fade={t:.3,f:()=>{}};run(INTRO,s=>s?fight(true,true):fight(true))}
 // teach: tunjuk tutorial. reset: bermula dari tempat mula (langkau cutscene atau RETRY)
 function fight(teach,reset){endCut();easy();if(reset){line();place(player,MISI.start,ang(MISI.start,MISI.rivals[1]));place(jai,MISI.watch,0);jai.stopOne();jai.force('move');foe4.forEach(o=>o.yaw=o.to(player));cm.yaw=player.yaw+Math.PI;cm.dist=CAM.near;cm.out=0;look(player);blend=0;cam.fov=CAM.fov;cam.updateProjectionMatrix()}
  else{for(const o of foe4)o.mark=null;blend=1.2;from={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov};cm.yaw=player.yaw+Math.PI;cm.dist=CAM.near;cm.out=0;look(player);cm.rate=0}
  player.mark=null;player.look2=null;jai.look2=player;jai.mark={x:MISI.watch[0],z:MISI.watch[1],go:.6,face:()=>jai.to(player)};end.hidden=true;end.className='';st='fight';t=0;down=-1;count();
  if(teach&&!learned)teachStep(0);else{lesson=-1;card.hidden=true;hl(null);say('Kalahkan mereka',1.2)}}
 function count(){const n=foe4.filter(o=>o.hp<=0).length;if(n!==down){down=n;$('mob').innerHTML='Kalahkan 4 orang: <b>'+n+'/4</b>'}return n}
 function win(){st='win';t=0;endLesson();director.tokens.releaseAll();buffer.length=0;inp.block=false;player.release()}
 function outro(){line2();run(OUTRO,()=>complete())}
 function line2(){clean(player);place(player,E.along,ang(E.along,E.from));player.mark={x:E.along[0],z:E.along[1],go:0,face:()=>player.to(jai)};clean(jai);jai.ai={calm:1};place(jai,E.from,ang(E.from,E.along));foe4.forEach((o,i)=>{o.pos.x=E.fallen[i][0];o.pos.z=E.fallen[i][1];o.pos.y=0;o.kb.set(0,0,0);o.seen=false})}
 function complete(){sub.textContent='';stage.classList.add('cut');$('mskip').style.display='none';st='done';t=0;if(save?.at!=='markas')store('jalan');
  if(cut){cut.list=[{d:1e9,s:{a:[8.2,2.1,4.4],b:[9,3.2,5],l:[11.2,1,-.1],m:[11.4,.9,-.4],fov:38,over:14}}];cut.t=0;beat=0}for(const o of cast())if(o.st==='taunt'){o.stopOne();o.force('move')}
  panel('win','MISSION COMPLETE','PROVE YOURSELF',[['Teruskan',()=>fadeTo(()=>roam(E.along,ang(E.along,E.from)))]]);snd.play('sl',.8);snd.play('dp',.7)}
 function over(){st='over';panel('over','GAME OVER','',[['RETRY',()=>{end.hidden=true;st='wait';fadeTo(()=>fight(false,true))}],['MAIN MENU',leave]])}
 function panel(cls,h,s,bs){end.className=cls;end.children[0].textContent=h;end.children[1].textContent=s;end.children[1].hidden=!s;const box=end.children[2];box.textContent='';for(const [n,f] of bs){const b=document.createElement('button');b.className='go';b.textContent=n;b.onclick=()=>{snd.play('wd',.6);f()};box.append(b)}end.hidden=false;box.firstChild.focus({preventScroll:true})}
 function leave(){quit();goHome()}
 function quit(){if(!active())return;$('mskip').style.display='';stage.classList.remove('cut');detach()}

 // ---------- jalan bebas: anak panah ke markas, dan checkpoint di sana
 const MK=MISI.markas,flat=(pts,c)=>{const g=new THREE.ShapeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)))).rotateX(-Math.PI/2).rotateY(Math.PI),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=3;m.visible=false;g_.scene.add(m);return m};
 const g_=g,arrow=flat([[0,.52],[.36,.02],[.14,.02],[.14,-.42],[-.14,-.42],[-.14,.02],[-.36,.02]],0xffc860);
 const ringM=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffc860,transparent:true,depthWrite:false})),pin=new THREE.Mesh(new THREE.ConeGeometry(.15,.32,4).rotateX(Math.PI),new THREE.MeshBasicMaterial({color:0xffc860}));
 for(const m of[ringM,pin]){m.visible=false;m.renderOrder=3;g.scene.add(m)}ringM.position.set(MK.at[0],.03,MK.at[1]);
 let kota=null,goal=false,inside=false,aim=0,wayT=0,left=0,placeT=0;
 const title=(a,b='',s=2.6)=>{const e=$('mplace');e.textContent=a;const m=document.createElement('small');m.textContent=b;e.append(m);e.classList.add('on');placeT=s};
 function roam(p,yaw){cut=null;end.hidden=true;end.className='';sub.textContent='';stage.classList.remove('cut');$('mskip').style.display='';endLesson();Object.assign(CROWD,keep.crowd);for(const k in ROLES)ROLES[k].block=keep.block[k];
  foes(false);clean(player);place(player,p,yaw);player.rage=player.rageT=0;player.look2=null;jai.man.visible=true;clean(jai);jai.ai={calm:1};place(jai,MK.jai,0);jai.look2=player;jai.mark={x:MK.jai[0],z:MK.jai[1],go:0,face:()=>jai.look2?jai.to(player):0};
  cm.yaw=yaw+Math.PI;cm.dist=CAM.walk.dist;cm.out=1;cm.rate=0;look(player);cam.fov=CAM.fov;cam.updateProjectionMatrix();blend=0;st='roam';t=0;inside=save?.at==='markas'&&player.pos.distanceTo(V(MK.at[0],0,MK.at[1]))<MK.reach+.6;goal=save?.at!=='markas';wayT=0;left=0;aim=yaw;title(MISI.place,goal?'Ikut anak panah ke markas':'Checkpoint: markas');roamHud();kota?.mula()}
 // Sambung dari skrin utama
 function resume(){if(active()||!save)return;attach();setTable();buffer.length=0;play();blk.style.opacity=1;fade={t:.1,f:()=>{}};const m=save.at==='markas';roam(m?MK.at:MISI.start,m?Math.PI:-Math.PI/2)}
 const roamHud=()=>{$('mob').innerHTML=kota?.jauh?'<b>'+kota.nama()+'</b>'+(goal?'<br>Ikut anak panah balik ke markas':''):goal?'Pergi ke markas: <b>'+Math.max(1,Math.round(left||1))+' m</b>':'<b>'+MISI.place+'</b>'};
 function roamTick(dt){if(player.hp<1)player.hp=1;const henti=kota?.tick(dt);if(kota?.jauh||henti)return henti;jai.inv=1;const near=jai.dist(player);jai.look2=near<(jai.look2?3.9:3.3)?player:null; // Jai pandang Along bila dekat sahaja
  if(player.hp<1)player.hp=1;const d=Math.hypot(player.pos.x-MK.at[0],player.pos.z-MK.at[1]);wayT-=dt;
  if(wayT<=0){wayT=.12;const w=area.way(player.pos.x,player.pos.z,...MK.at);roamTick.w=w;const l=Math.hypot(w[0]-player.pos.x,w[1]-player.pos.z)+Math.hypot(w[0]-MK.at[0],w[1]-MK.at[1]);if(Math.round(l)!==Math.round(left)){left=l;roamHud()}}
  const w=roamTick.w,to=Math.atan2(w[0]-player.pos.x,w[1]-player.pos.z);aim+=Math.atan2(Math.sin(to-aim),Math.cos(to-aim))*(1-Math.exp(-7*dt));
  if(d<MK.reach&&!inside){inside=true;checkpoint()}else if(d>MK.reach+1.5)inside=false;
  const u=Math.sin(t*5)*.5+.5,p=player.pos,o=1.5+u*.18;arrow.visible=goal&&d>2.2;if(arrow.visible){arrow.position.set(p.x+Math.sin(aim)*o,.05,p.z+Math.cos(aim)*o);arrow.rotation.y=aim;arrow.scale.setScalar(1.15);arrow.material.opacity=.7+.3*u}
  ringM.visible=true;pin.visible=goal&&d>3;ringM.material.opacity=goal?.55+.4*u:.3;ringM.scale.setScalar(goal?1+u*.06:1);pin.position.set(MK.at[0],2.55+u*.14,MK.at[1]);pin.rotation.y=t*1.6}
 function checkpoint(){const first=goal;goal=false;store('markas');player.hp=100;player.stam=100;title('Checkpoint disimpan','Markas, '+MISI.place,3);roamHud();snd.play('pr',.8);snd.play('dp',.5);
  if(first)run([{d:3.6,s:{a:[-3.7,1.3,.2],b:[-3.9,1.45,-.5],l:[-5.3,1.75,-7],m:[-5.3,1.95,-7],fov:42},on(){hideArrow();player.release();if(player.st!=='move'){player.stopOne();player.force('move')}player.mark={x:MK.at[0],z:MK.at[1],go:.5,face:()=>player.to(jai)};player.look2=jai}}],()=>{endCut();player.mark=player.look2=null;cm.yaw=player.yaw+Math.PI;cm.dist=CAM.walk.dist;cm.out=1;look(player);blend=1.2;from={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov};st='roam'})}
 const hideArrow=()=>{arrow.visible=ringM.visible=pin.visible=false};
 const hideMarks=()=>{arrow.visible=ringM.visible=pin.visible=false;placeT=0;$('mplace').classList.remove('on')};
 // papan tanda dan sepanduk markas, diterangi lampu jalan yang sama
 function board(w,h,x,y,z,ry,W,H,draw,bulb=0){const c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d'),tx=new THREE.CanvasTexture(c),L=area.lightAt(x,y,z,Math.sin(ry),0,Math.cos(ry),2.4),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(...L.map((v,i)=>Math.max(Math.min(bulb?1.6:.62,v*1.25),bulb*[1,.62,.34][i])))}));m.position.set(x,y,z);m.rotation.y=ry;g.scene.add(m);draw(k,()=>{tx.needsUpdate=true});return m}
 const lettering=(k,t,x,y,f,c)=>{k.font=f;k.textAlign='center';k.textBaseline='middle';k.fillStyle=c;k.fillText(t,x,y)},grime=(k,W,H)=>{for(let i=0;i<W*H/60;i++){k.fillStyle=`rgba(0,0,0,${Math.random()*.25})`;k.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*3,1+Math.random()*2)}};
 for(const e of[.02,-.02])board(1.5,.36,.2,2.75,3.9+(e>0?.12:-.12),e>0?0:Math.PI,256,62,(k,up)=>{k.fillStyle='#e9e6da';k.fillRect(0,0,256,62);k.fillStyle='#14436b';k.fillRect(4,4,248,54);lettering(k,'JALAN PETALING',128,33,'bold 27px "Barlow Condensed",sans-serif','#f4f1e6');grime(k,256,62);up()});
 board(3,.78,MK.door,3.72,-7.48,0,384,100,(k,up)=>{const d=()=>{k.fillStyle='#3a120d';k.fillRect(0,0,384,100);k.strokeStyle='#c8a25a';k.lineWidth=5;k.strokeRect(6,6,372,88);lettering(k,'MARKAS',192,54,'400 62px "Permanent Marker",cursive','#ecdcae');grime(k,384,100);up()};d();document.fonts?.load('62px "Permanent Marker"').then(d,()=>{})},.95);
 board(1.25,2,MK.door,1.72,-7.88,0,150,240,(k,up)=>{const im=new Image;im.onload=()=>{k.drawImage(im,0,0,150,240);grime(k,150,240);up()};im.src='./lambang.png'},.7);
 {const l=new THREE.Mesh(new THREE.BoxGeometry(1.5,.07,.16),new THREE.MeshBasicMaterial({color:0xffb45a}));l.position.set(MK.door,4.24,-7.35);g.scene.add(l)} // lampu oren kecil atas papan markas

 // ---------- tutorial
 const hl=ids=>{for(const e of document.querySelectorAll('.mhl'))e.classList.remove('mhl');for(const i of ids||[])$(i).classList.add('mhl')};
 function teachStep(i){lesson=i;L=LESSONS[i];L.n=0;L.ok=0;moved=0;kinds.clear();lastHit=-9;near0=.8;spar=null;hl(L.hl);card.classList.remove('ok');card.hidden=false;card.querySelector('h3').textContent=L.name;card.querySelector('p').textContent=L.text;pips();for(const k in ROLES)ROLES[k].block=0;CROWD.bijak=0;CROWD.warnLight=MISI.learn.warnLight;CROWD.warnHeavy=MISI.learn.warnHeavy;for(const o of foe4)if(i&&o.ai)o.ai.calm=0}
 const pips=()=>{card.querySelector('.n').innerHTML=[...Array(L.need)].map((_,k)=>`<i class="${k<L.n?'on':''}"></i>`).join('')};
 function good(){if(L.ok)return;L.n++;pips();if(L.n>=L.need){L.ok=.9;card.classList.add('ok');card.querySelector('h3').textContent=L.name+' ✓';hl(null);snd.play('pr',.45)}}
 function endLesson(){lesson=-1;learned=true;card.hidden=true;hl(null);if(keep)easy()}
 function struck(o,by,a,r){if(L.ok)return;const now=g.now();
  if(by===player&&o.rival&&r==='hit'){const k=/^(tackle|ground)$/.test(a.type)?'':player.lastKind;
   if(L.k==='tumbuk'&&k!=='k')good();else if(L.k==='berat'&&(a.type==='heavy'||a.type==='tackle'))good();
   else if(L.k==='kombo'){if(now-lastHit>1.5){kinds.clear();L.n=0}lastHit=now;if(k)kinds.add(k);if(L.n<L.need-1||kinds.size>1)good();else pips()}}
  else if(o===player&&L.k==='tahan'&&(r==='block'||r==='parry'))good()}
 function teachTick(dt){if(L.ok){L.ok-=dt;if(L.ok<=0){if(lesson+1<LESSONS.length)teachStep(lesson+1);else{endLesson();director.wait=1.2;say('Habiskan mereka!',1.3)}}return}
  const up=foe4.filter(o=>o.hp>0&&!o.down);spar=up.sort((a,b)=>a.dist(player)-b.dist(player))[0]||null;
  if(L.k==='gerak'){if(player.st==='move')moved+=Math.hypot(player.v.x,player.v.z)*dt;if(moved>2.4)good()}
  else if(L.k==='kombo'){if(L.n&&g.now()-lastHit>1.5){L.n=0;kinds.clear();pips()}}
  else if(L.k==='tahan'||L.k==='elak'){ // seorang sahaja menyerang, dengan amaran panjang
   if(L.k==='elak'&&player.st==='dodge'&&player.d!==L.seen){L.seen=player.d;good()}
   if(!director.tokens.owners.size&&!player.down&&player.st!=='hit'){near0-=dt;if(near0<=0&&spar&&spar.st==='move'&&director.tokens.request(spar.id,g.now())){near0=MISI.learn.gap;const B=director.brain(spar);B.mode='press';B.calm=0;B.cool=0;B.plan=L.k==='tahan'?{kind:'p',n:1}:{kind:'heavy',name:spar.pickMove('p',2),n:1}}}}}

 // ---------- dipanggil pada mula setiap langkah game. true = game berhenti
 function tick(dt){if(!active())return false;t+=dt;if(placeT>0){placeT-=dt;if(placeT<=0)$('mplace').classList.remove('on')}
  if(fade){fade.t+=dt;blk.style.opacity=clamp(fade.f?fade.t/.28:1-(fade.t)/.4,0,1);if(fade.f&&fade.t>=.3){const f=fade.f;fade.f=null;fade.t=0;f()}else if(!fade.f&&fade.t>=.4){fade=null;blk.style.opacity=0}if(!active())return true}
  if(st==='over'||st==='wait')return true;
  if(scripted()||st==='done'){buffer.length=0;inp.x=inp.y=0;inp.block=false;for(const o of cast())o.life.idleT=3}
  if(st==='cut'){if(press!=null&&!fade?.f){hold+=dt;if(hold>=MISI.hold)skip()}else hold=Math.max(0,hold-dt*4);tap-=dt;hint.classList.toggle('on',press!=null||tap>0);hint.firstChild.style.setProperty('--h',clamp(hold/MISI.hold,0,1));
   cut.t+=dt;const b=cut.list[beat];while(b.at&&cut.i<b.at.length&&cut.t>=b.at[cut.i][0])b.at[cut.i++][1]();if(cut.t>=b.d&&!(fade&&fade.f)){const last=beat===cut.list.length-1;nextBeat();if(last)return false}clap()}
  else if(st==='done'){cut.t+=dt}
  else if(st==='fight'){jai.inv=1;if(count()===4)win();else if(player.hp<=0){st='dying';t=0;endLesson();director.tokens.releaseAll();for(const o of foe4)if(o.st==='hold'||o.held)o.release()}else if(lesson>=0)teachTick(dt)}
  else if(st==='roam'){if(roamTick(dt))return true}
  else if(st==='win'){if(t>1.5&&!fade?.f)fadeTo(outro)}
  else if(st==='dying'&&t>1.1){over();return true}
  return false}
 // bunyi tepukan bila dua tapak tangan bertemu
 let cd=9,cv=0;const h1=V(),h2=V();function clap(){if(jai.one!==jai.A.tepuk){cd=9;return}const d=h1.setFromMatrixPosition(jai.b.L_Hand.matrixWorld).distanceTo(h2.setFromMatrixPosition(jai.b.R_Hand.matrixWorld)),v=d-cd;if(cv<-.002&&v>=0&&d<.24)snd.play('pl',.55,jai.pos,1.9);cv=v;cd=d}
 // selepas kamera biasa: kamera cutscene, atau peralihan balik kepada kamera biasa
 const p1=V(),p2=V(),q1=new THREE.Quaternion;
 function view(dt){if(!active())return;jai.ring.visible=false;if((st==='cut'||st==='done')&&cut){const b=cut.list[beat];if(!b)return;const s=b.s,k=s.over?ease(cut.t/s.over):ease(cut.t/b.d*.86+.07);cam.position.copy(p1.fromArray(s.a).lerp(p2.fromArray(s.b),k));cam.lookAt(p1.fromArray(s.l).lerp(p2.fromArray(s.m),k));if(cam.fov!==s.fov){cam.fov=s.fov;cam.updateProjectionMatrix()}for(const o of all)o.ring.visible=false}
  else if(blend>0){blend-=dt;const k=ease(1-blend/1.2);p1.copy(cam.position);q1.copy(cam.quaternion);cam.position.lerpVectors(from.p,p1,k);cam.quaternion.slerpQuaternions(from.q,q1,k);cam.fov=from.f+(CAM.fov-from.f)*k;cam.updateProjectionMatrix()}
  if(st==='roam'){player.ring.visible=false;kota?.view(dt)}cam.updateMatrixWorld()}

 // ---------- sentuhan
 const sk=$('mskip');sk.addEventListener('pointerdown',e=>{e.preventDefault();if(press!=null)return;press=e.pointerId;hold=0;try{sk.setPointerCapture(e.pointerId)}catch{}});
 for(const n of['pointerup','pointercancel','lostpointercapture'])sk.addEventListener(n,e=>{if(e.pointerId===press){press=null;tap=1}});
 addEventListener('blur',()=>press=null);
 // papan kekunci: tahan Space atau Enter. Kunci tukar watak dan arahan geng dimatikan semasa misi
 addEventListener('keydown',e=>{if(!active()||g.home.on)return;if(/^Digit|^Key[ZXC]$/.test(e.code)){e.stopImmediatePropagation();return}if(st==='cut'&&/^(Space|Enter)$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){press='kb';hold=0}}},true);
 addEventListener('keyup',e=>{if(press==='kb'&&/^(Space|Enter)$/.test(e.code)){press=null;tap=1}},true);
 $('mlsk').addEventListener('click',()=>{if(teaching()){snd.play('wd',.6);endLesson();director.wait=1;say('Kalahkan mereka',1.2)}});
 $('hm2').addEventListener('click',quit);
 $('gomis').insertAdjacentHTML('beforebegin','<button class="go" id="hcont" hidden>Sambung<small></small></button>');$('hcont').onclick=resume;
 function badge(){$('m1').querySelector('small').textContent=save?'Selesai ✓':'Belum selesai';$('hcont').hidden=!save;$('hcont').lastChild.textContent=save?.at==='markas'?'Markas, '+MISI.place:MISI.place}$('m1').disabled=false;badge();$('m1').onclick=start;
 return{start,resume,quit,arrow,tick,view,skip,MISI,LESSONS,get active(){return active()},get state(){return st==='roam'&&(kota?.jauh||kota?.sibuk)?'kota':st},
  // untuk bandar.js
  set kota(k){kota=k;if(st==='roam')k.mula()},get kota(){return kota},tajuk:title,hud:roamHud,jaiAda(v){jai.man.visible=v},get goal(){return goal},get lesson(){return lesson>=0?LESSONS[lesson].k:''},get beat(){return beat},get save(){return save},get jai(){return jai}}}
