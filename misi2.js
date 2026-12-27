// Misi 02: Settle the Debt. Bilik geng > jalan > luar kelab > tiga gelombang dalam kelab > pejabat taukeh > Botak ditikam
// > kejar taukeh melalui tiga lorong > babak pistol di dataran hotel > baling botol > dia jatuh > wang dikutip.
// Bahagian selepas pejabat: kejar.js (permainan) dan lorong.js (tempat). Semua babak dan dialog ada dalam fail ini.
// Modul ini tidak mengubah mekanik lawan. Semasa misi ia menukar tempat (kelab.js), cahaya pada watak dan jumlah rakan;
// detach() memulangkan semuanya. Sambungan pada game.js dan kawasan.js: lihat pasang-misi2.py.
import {filem,sari} from './filem.js';
import * as THREE from 'three';
import {CAM,CROWD,ROLES,GANG,WEAPONS} from './tuning.js';
import * as area from './kawasan.js';
import {tempat,van as makeVan,LIT,CAST,uni,moving} from './kelab.js';
import './lorong.js';
import {kejar,namaCp} from './kejar.js';
import {MOVE,NYAWA} from './tuning.js';

// ---------- nombor untuk dilaras. Kedudukan [x,z] dalam tempat masing-masing (kelab.js), masa dalam saat
export const MISI2={
 hold:.9,          // lama tekan untuk langkau cutscene
 card:2.3,         // lama gambar beku kad nama
 heal:20,          // nyawa yang pulang sebelum setiap gelombang
 allyPower:.5,     // kuat pukulan rakan
 allyBusy:2,       // paling ramai rakan memukul serentak
 allyFloor:14,     // rakan tidak boleh turunkan nyawa lawan di bawah ini bila bahagian mereka sudah habis
 // takes = lembut mana lawan, power = kuat pukulan mereka, ally = berapa orang rakan boleh tumbangkan
 waves:[
  {looks:['bouncer1','bouncer2','bouncer1'],takes:1.8,power:.6,block:.5,ally:1,crowd:{tokens:()=>1,breather:[.8,1.6],cool:[1.8,3],warnLight:.36,warnHeavy:.65,warnGrab:.6}},
  {looks:['bouncer1','bouncer2','bouncer1','bouncer2','bouncer1'],takes:1.5,power:.8,block:.9,ally:2,crowd:{tokens:n=>n>=3?2:1,breather:[.5,1.1],cool:[1.3,2.5],warnLight:.26,warnHeavy:.5,warnGrab:.45}},
  {looks:['samseng1','samseng2','samseng1','samseng2'],arms:['paip','kiu','kayu','botol'],takes:1.35,power:.8,block:.8,ally:2,crowd:{tokens:n=>n>=3?2:1,breather:[.7,1.4],cool:[1.5,2.8],warnLight:.42,warnHeavy:.72,warnGrab:.6}}],
 boss:{looks:['tauke'],takes:2.6,power:.35,block:.1,ally:0,crowd:{bijak:0,tokens:()=>1,breather:[1,1.8],cool:[2,3.2],warnLight:.45,warnHeavy:.8,warnGrab:.8}},
 // tempat berdiri setiap gelombang: [Along, Jai, ahli 1, Botak, ahli 2], kemudian lawan, dan arah pandang geng
 line:[{us:[[0,3.4],[-1.5,4.0],[-2.4,5.4],[1.4,3.9],[2.3,5.4]],them:[[-1.5,-.9],[.4,-1.7],[2.1,-.6]],yaw:Math.PI},
  {us:[[.2,-.4],[-1.5,.2],[-2.6,-1.2],[1.8,.7],[-.6,1.6]],them:[[3.4,-4.4],[4.9,-3.5],[5.9,-4.7],[2.5,-3.4],[6.4,-2.9]],yaw:2.25},
  {us:[[1.6,-.2],[.6,1.2],[-.4,-1.7],[2.2,-2.3],[-.8,.4]],them:[[7.3,-.7],[7.9,1.0],[6.6,.7],[7.2,-2.0]],yaw:Math.PI/2}],
 office:{us:[[0,1.6],[-1.5,2.7],[-2.4,2.9],[1.4,2.7],[2.3,2.9]],them:[[0,-.6]],yaw:Math.PI},
 items:{kayu:[[-7.7,.6]],botol:[[2.6,-5.6],[-4,2.9]],tong:[]}};
// senjata samseng: kiu patah dan paip dibina di sini, cara guna sama seperti kayu baseball
const ARMS={katana:{...WEAPONS.kayu,name:'katana',dmg:1.9,reach:.5,uses:1e9,back:1e9},kayu:{...WEAPONS.kayu,dmg:1.25,uses:14,back:1e9},botol:{...WEAPONS.botol,uses:6,back:1e9},kiu:{...WEAPONS.kayu,name:'kiu',dmg:1.05,reach:.55,uses:9,back:1e9},paip:{...WEAPONS.kayu,name:'paip',dmg:1.35,reach:.36,uses:16,back:1e9}};
const T={s1:'Mula dah dia buat perangai.',b1:'Aku kata dah dia ni tak boleh biar, mulalah.',b2:'Siapa Jai bawak ni?',j1:'Budak baru.',s2:'Dah, aku nak kau pergi tempat dia. Kau mintak terus dengan taukeh dia.',b3:'Mana boss kau?'};

const CSS=`
#misi2{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden}#misi2[hidden]{display:none}#stage.home #misi2{display:none!important}
#stage.mis.mis2:not(.cut):not(.pej) #ord:not([hidden]){display:flex!important}#stage.mis2.cut #ord,#stage.mis2.pej #ord{display:none!important}
#m2skip{position:absolute;inset:0;pointer-events:auto;touch-action:none;display:none}.cut #m2skip{display:block}
#m2hint{position:absolute;right:18px;top:calc(var(--kotak) + 8px);display:flex;align-items:center;gap:9px;font-size:17px;opacity:.72;text-shadow:0 1px 3px #000;transition:opacity .2s,transform .2s;transform-origin:100% 50%}#m2hint.on{opacity:1;transform:scale(1.12)}#m2hint i{width:28px;height:28px;border-radius:50%;background:radial-gradient(#120d0b 0 56%,#0000 58%),conic-gradient(#ffb347 calc(var(--h,0)*360deg),#fff5 0)}
#m2blk{position:absolute;inset:0;background:#000;opacity:0}
#m2card{position:absolute;inset:0;display:none}#m2card.on{display:block}
#stage.beku #c{filter:brightness(2.3) contrast(1.3) saturate(.3) sepia(.35)}
#m2card::before{content:'';position:absolute;left:-6%;right:-6%;bottom:15%;height:min(33%,150px);background:#8d1712;transform:rotate(-3deg) scaleX(0);transform-origin:0 50%;animation:m2w .16s .05s cubic-bezier(.2,.8,.3,1) forwards;clip-path:polygon(0 9%,7% 0,19% 7%,33% 1%,52% 8%,71% 0,88% 6%,100% 2%,100% 93%,91% 100%,74% 94%,58% 100%,39% 93%,24% 99%,11% 92%,0 98%)}
#m2card.r::before{transform-origin:100% 50%}
#m2card div{position:absolute;left:7%;bottom:calc(15% + min(4.5%,18px));transform:rotate(-3deg);opacity:0;animation:m2n .14s .18s ease-out forwards}#m2card.r div{left:auto;right:7%;text-align:right}
#m2card b{display:block;font:400 clamp(60px,24vmin,128px)/.86 "Permanent Marker",Impact,sans-serif;color:#efe2ba;text-shadow:4px 5px 0 #000}#m2card i{display:block;font:italic 700 clamp(22px,7.5vmin,40px)/1 "Barlow Condensed",sans-serif;letter-spacing:.14em;color:#ffc46b;text-shadow:2px 2px 0 #000;margin-top:6px}
@keyframes m2w{to{transform:rotate(-3deg) scaleX(1)}}@keyframes m2n{from{opacity:0;transform:rotate(-3deg) scale(1.5)}to{opacity:1;transform:rotate(-3deg)}}
#m2end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;pointer-events:auto;background:#0a0605b8}#m2end[hidden]{display:none}#m2end.win{background:linear-gradient(#0000 0,#0a0605a8 45%,#0a0605a8 70%,#0000)}
#m2end h2{font:400 clamp(38px,13vmin,72px)/1 "Permanent Marker",cursive;text-shadow:0 3px 0 #000,0 0 26px #e8780f66;transform:rotate(-2deg)}#m2end.over h2{color:#e2553c}#m2end h3{font-size:clamp(22px,7vmin,34px);font-weight:700;color:#ffc46b;text-shadow:0 2px 4px #000}#m2end .bs{display:flex;gap:12px;margin-top:16px}#m2end .go{min-width:180px;text-align:center;border-left:0;border-bottom:4px solid #ffb347}#m2end .go:hover,#m2end .go:focus-visible{padding:0 18px}
#m2{height:58px;padding-left:18px}#m2:disabled{color:#e6d6acb0;cursor:default;background:#140d0acc;border-color:#6d3a1c}#home #m2new{height:44px;background:#140d0acc}#m2new[hidden]{display:none}
#m2go{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:2;height:56px;border-left:0;border-bottom:4px solid #ffb347;text-align:center}#m2go[hidden]{display:none}
@media (prefers-reduced-motion:reduce){#m2card::before,#m2card div{animation-duration:.01s}}`;
const HTML=`${filem('m2sub')}<div id="m2card" role="status"><div><b></b><i></i></div></div>
<div id="m2skip" aria-label="Tekan dan tahan untuk langkau"><div id="m2hint"><i></i><span>Hold to Skip</span></div></div><div id="m2blk"></div><div id="m2end" role="dialog" hidden><h2></h2><h3></h3><div class="bs"></div></div>`;

const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{clamp,damp}=THREE.MathUtils,PI=Math.PI,ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},rnd=(a,b)=>a+Math.random()*(b-a);
const ang=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,json=async n=>{const r=await fetch('./'+n);if(!r.ok)throw Error(n+' '+r.status);return r.json()};
function clipOf(name,d){const ts=n=>Float32Array.from({length:n},(_,i)=>n>1?i*d.dur/(n-1):0),tr=[];for(const k in d.rot){const q=new Int16Array(bytes(d.rot[k]));tr.push(new THREE.QuaternionKeyframeTrack(k+'.quaternion',ts(q.length/4),Float32Array.from(q,v=>v/32767)))}
 tr.push(new THREE.VectorKeyframeTrack('Bip01.position',ts(d.n),new Float32Array(bytes(d.pos))));return new THREE.AnimationClip(name,d.dur,tr)}

// ---------- muzik kelab: satu gelung pendek yang disintesis di sini, dilalukan pada penapis supaya bunyi dari balik dinding
function music(snd){let ac=null,gain,lp,src={},buf={},kini=null,want=null,on=false;
 const render=async(rate,kejar)=>{const bpm=kejar?142:124,b=60/bpm,len=b*16,o=new OfflineAudioContext(1,Math.ceil(len*rate),rate),env=(t,a,d,to)=>{const g=o.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(to||o.destination);return g},osc=(t,type,fr,a,d,to)=>{const s=o.createOscillator();s.type=type;s.frequency.setValueAtTime(fr,t);s.connect(env(t,a,d,to));s.start(t);s.stop(t+d+.05);return s};
  const nb=o.createBuffer(1,rate*.3,rate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;const noise=(t,a,d,fr)=>{const s=o.createBufferSource(),f=o.createBiquadFilter();s.buffer=nb;f.type='bandpass';f.frequency.value=fr;s.connect(f).connect(env(t,a,d));s.start(t)};
  const root=[45,45,41,43];if(kejar){const hz=n=>440*2**((n-69)/12),akar=[40,40,43,38];for(let i=0;i<16;i++){const t=i*b,k=osc(t,'sine',120,.9,.34);k.frequency.exponentialRampToValueAtTime(38,t+.13);if(i%4===3){const q=osc(t+b*.75,'sine',105,.7,.26);q.frequency.exponentialRampToValueAtTime(40,t+b*.75+.1)}if(i%2)noise(t,.32,.1,1100);for(let j=0;j<4;j++){noise(t+j*b/4,j===2?.12:.055,.035,6500);osc(t+j*b/4,'sawtooth',hz(akar[i>>2]+(j===3&&i%2?12:0)),j?.2:.3,.1)}}for(let i=0;i<4;i++)for(const n of[0,1,7]){const g=o.createGain(),q=o.createOscillator(),t=i*4*b;q.type='sawtooth';q.frequency.value=hz(akar[i]+24+n);g.gain.setValueAtTime(.0008,t);g.gain.linearRampToValueAtTime(.03,t+b*2);g.gain.linearRampToValueAtTime(.0008,t+b*4);q.connect(g).connect(o.destination);q.start(t);q.stop(t+b*4)}return o.startRendering()}for(let i=0;i<16;i++){const t=i*b,k=osc(t,'sine',150,.95,.3);k.frequency.exponentialRampToValueAtTime(44,t+.11);if(i%2)noise(t,.5,.16,1700);noise(t+b/2,.22,.05,8000);const m=root[i>>2],hz=n=>440*2**((n-69)/12);for(const[q,n]of[[.5,0],[.75,12],[i%4===3?.25:.5,0]])osc(t+q*b,'sawtooth',hz(m+n-12),.3,.16);if(i%4===0||i%4===2)for(const n of[0,3,7,10])osc(t+(i%4?b*.75:0),'square',hz(m+24+n),.055,.32)}return o.startRendering()};
 const main=()=>{const n=want?.[2]||'kelab';if(!want||n===kini||!buf[n])return;src[kini]?.stop();const s=src[n]=ac.createBufferSource();s.buffer=buf[n];s.loop=true;s.connect(lp);s.start();delete src[kini];kini=n};
 const apply=()=>{if(!ac||!lp)return;main();const w=want&&snd.on&&on?want:null,t=ac.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(w?w[1]:0,t,w?.25:.04);if(w)lp.frequency.setTargetAtTime(w[0],t,.2)};
 const api={start(){on=true;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();gain=ac.createGain();gain.gain.value=0;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=250;lp.Q.value=.8;lp.connect(gain).connect(ac.destination);render(ac.sampleRate).then(b=>{buf.kelab=b;api.ready=true;apply();return render(ac.sampleRate,1)}).then(b=>{buf.kejar=b;apply()}).catch(e=>console.warn('muzik',e.message))}if(ac.state==='suspended')ac.resume();apply()}catch{}},
  // letupan pistol (1) atau peluru dimasukkan (0), dibuat di sini kerana bank bunyi tiada pistol
  letup(k){if(!ac||!snd.on||ac.state!=='running')return;const t=ac.currentTime,n=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const bunyi=(t,a,len,type,fr)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=n;f.type=type;f.frequency.value=fr;g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(ac.destination);s.start(t);s.stop(t+len)};if(k){bunyi(t,1,.05,'highpass',900);bunyi(t,.95,.2,'lowpass',1500);bunyi(t+.09,.25,.4,'lowpass',620)}else for(let i=0;i<4;i++)bunyi(t+.5+i*.45,.22,.03,'bandpass',2600+i*150)},
  get ac(){return on?ac:null},set(w){want=w;apply()},apply,stop(){on=false;apply();const a=ac;setTimeout(()=>{if(!on)a?.suspend()},400)},get want(){return want}};
 let was=null;api.poll=()=>{if(snd.on!==was){was=snd.on;apply()}};document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(on)ac.resume()});return api}

// g = apa yang game.js pinjamkan
export async function createMission2(g){
 const {scene,renderer,all,rivals,mates,player,cm,cam,inp,buffer,director,gang,items,snd,say,clean,crew,foes,pick,ONE,NAMES,play,goHome,m1}=g,F=Object.getPrototypeOf(player);
 const [w2,k1,k2,k3,sheet]=await Promise.all([json('misi2-watak.json'),json('misi-klip.json'),json('misi2-klip.json'),json('misi2-klip2.json'),new THREE.TextureLoader().loadAsync('./misi2-watak.webp')]);
 sheet.flipY=false;sheet.generateMipmaps=true;sheet.minFilter=THREE.LinearMipmapNearestFilter;const clips={};for(const d of[k1,k2,k3])for(const n in d)clips[n]=clipOf(n,d[n]);for(const d of[k2,k3])for(const n in d)ONE.push(n);
 const teach=o=>{for(const n in clips)if(!o.A[n]){const a=o.mx.clipAction(clips[n]);a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;a.w=0;o.A[n]=a}};all.forEach(teach);

 // ---------- watak baru: bentuk baru pada rangka yang sama
 const LOOK=['c0','c1','c2',...Object.keys(w2.looks)],geo={},id=n=>LOOK.indexOf(n);
 const shape=n=>{if(geo[n])return geo[n];const d=w2.looks[n],G=new THREE.BufferGeometry,sk=player.mesh[0][1].skeleton,re=w2.bones.map(b=>sk.bones.findIndex(x=>x.name===b)),P=new Int16Array(bytes(d.p)),N=new Int8Array(bytes(d.n));
  G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(P,v=>v/32767*2),3));const N4=new Int8Array(N.length/3*4);for(let i=0;i<N.length/3;i++)N4.set(N.subarray(i*3,i*3+3),i*4);G.setAttribute('normal',new THREE.BufferAttribute(N4,4,true));G.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(bytes(d.u)),2,true));G.setAttribute('skinIndex',new THREE.BufferAttribute(Uint8Array.from(new Uint8Array(bytes(d.i)),v=>re[v]),4));G.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(bytes(d.w)),4,true));// indeks: badan dahulu, kemudian versi ringkas untuk bayang
  const f=new Uint16Array(bytes(d.f)),b=new Uint16Array(bytes(d.s)),I=new Uint16Array(f.length+b.length);I.set(f);I.set(b,f.length);G.setIndex(new THREE.BufferAttribute(I,1));G.setDrawRange(0,f.length);G.userData.badan=f.length;G.userData.bayang=b.length;return geo[n]=G};
 const VS=player.mesh[0][1].material.vertexShader,FS=player.mesh[0][1].material.fragmentShader,shadowMat=player.mesh[0][2].material;
 const bright=[1,.9,1.05,.84,.95];
 function dress(o,n){const i=id(n);if(!o.mesh.some(m=>m[0]===i)){const[,a,b]=o.mesh[0],u=a.material.uniforms,m=new THREE.SkinnedMesh(shape(n),new THREE.ShaderMaterial({uniforms:{map:{value:w2.looks[n].sheet||sheet},v2:{value:u.v2.value},rv:{value:0},flash:{value:0},sw:{value:V()},rim:{value:u.rim.value},tint:{value:0},...uni},vertexShader:VS.replace(area.LIT,LIT),fragmentShader:FS.replace('c*=l*(1.+flash);',`c*=l*(${bright[(o.rival?rivals.indexOf(o):0)%5].toFixed(2)}+flash);`)}));
   m.bind(a.skeleton,a.bindMatrix);m.frustumCulled=false;const s=new THREE.SkinnedMesh(m.geometry,shadowMat);s.bind(a.skeleton,a.bindMatrix);s.frustumCulled=false;s.renderOrder=1;s.onBeforeRender=(r,c,k,g)=>g.setDrawRange(g.userData.badan,g.userData.bayang);s.onAfterRender=(r,c,k,g)=>g.setDrawRange(0,g.userData.badan);a.parent.add(m);o.mesh.push([i,m,s])}o.look(i)}
 let extra=null;const makeExtra=()=>{if(extra)return;const one=[...ONE];ONE.length=0;ONE.push(...one.filter(n=>!clips[n]));extra=[0,1].map(()=>{const o=new player.constructor(1,false,null,true);teach(o);o.man.visible=o.ring.visible=false;return o});ONE.length=0;ONE.push(...one)};
 // cahaya pada watak dan barang mengikut tempat misi 2
 const mats=new Map;function relight(on){scene.traverse(o=>{const m=o.material;if(!m?.vertexShader)return;if(!mats.has(m)&&(m.vertexShader.includes(area.LIT)||m.vertexShader.includes(area.CAST)))mats.set(m,m.vertexShader)});
  for(const[m,vs]of mats){m.vertexShader=on?vs.replace(area.LIT,LIT).replace(area.CAST,CAST):vs;if(on)Object.assign(m.uniforms||(m.uniforms={}),uni);m.needsUpdate=true}}

 // ---------- paparan
 {const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const m=document.createElement('div');m.id='misi2';m.hidden=true;m.innerHTML=HTML;$('stage').append(m);const b=document.createElement('button');b.id='m2go';b.className='go';b.hidden=true;$('stage').append(b)}
 const root=$('misi2'),stage=$('stage'),sub=$('m2sub'),blk=$('m2blk'),hint=$('m2hint'),cardEl=$('m2card'),end=$('m2end'),mob=$('mob'),song=music(snd);
 let st='off',t=0,keep=null,cut=null,beat=-1,hold=0,press=null,tap=0,fade=null,blend=0,from=null,frozen=0,place0=null,W=null,wave=0,down=-1,allyKo=0,cause=null,hero=[],lite=0,slow=0,lastDraw=0,shot=null;
 let jai,ahli,botak,ahli2;const KEY='serigala-misi-2';let save={cp:0,done:false};try{save={...save,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
 const store=o=>{if(M3){M3.store(o);return}Object.assign(save,o);try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}badge()};
 const active=()=>st!=='off',MAIN={fight:1,lari:1,tembak:1},scripted=()=>!MAIN[st],office=()=>wave===4,cfg=()=>wave>4?H.cfg:office()?MISI2.boss:MISI2.waves[wave-1];

 // ---------- tukar tempat
 function plan(open){if(!place0)return;const p=place0.plan;area.use(open?{AREA:{x0:p.AREA.x0-3,x1:p.AREA.x1+3,z0:p.AREA.z0-3,z1:p.AREA.z1+3},SOLIDS:[],LAMPS:p.LAMPS}:p)}
 function to(name){if(place0?.name===name)return;place0?.show(false);place0=tempat(name);if(!place0.built){place0.build(renderer);scene.add(place0.group)}for(const k in place0.doors){const d=place0.doors[k];d.k=d.to=0;d.slam=false}if(place0.gate)place0.zone=Object.values(place0.gate);place0.show(true);plan(true);for(const e of items.list)hide(e);cigar.visible=money.visible=phone.visible=van.visible=false;for(const s of smoke)s.visible=false;song.set({luar:[230,.55],dalam:[720,.34],pejabat:[170,.4],lorong1:[900,.2,'kejar'],lorong2:[900,.2,'kejar'],lorong3:[900,.2,'kejar'],dataran:[500,.2,'kejar']}[name]||null)}
 const door=(id,o,slam)=>{const d=place0.doors[id];d.to=o;d.slam=slam;if(place0.gate?.[id])place0.zone=o?place0.zone.filter(z=>z!==place0.gate[id]):[...new Set([...place0.zone,place0.gate[id]])]};

 // ---------- barang kecil: rokok, wang, gagang telefon, van
 const cigar=new THREE.Group,add=(p,geo,c)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:c}));p.add(m);return m};add(cigar,new THREE.CylinderGeometry(.0045,.0045,.07,6),0x8f8570);const ember=add(cigar,new THREE.SphereGeometry(.0065,6,5),0xff5a18);ember.position.y=.037;
 const paperT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=32;const x=c.getContext('2d');x.fillStyle='#8aa0ae';x.fillRect(0,0,64,32);x.strokeStyle='#33505f';x.lineWidth=2;x.strokeRect(3,3,58,26);x.fillStyle='#4b6a78';x.beginPath();x.arc(46,16,8,0,7);x.fill();x.fillStyle='#243b46';x.font='bold 13px sans-serif';x.fillText('50',7,20);x.fillStyle='#c9b98a';x.fillRect(26,0,9,32);return new THREE.CanvasTexture(c)})();
 const money=new THREE.Mesh(new THREE.BoxGeometry(.17,.036,.082),moving(paperT)),phone=new THREE.Group;{const k=new THREE.MeshBasicMaterial({color:0x17141a});for(const[y,s]of[[0,[.03,.2,.03]],[.09,[.05,.05,.055]],[-.09,[.05,.05,.055]]]){const m=new THREE.Mesh(new THREE.BoxGeometry(...s),k);m.position.set(0,y,y?.02:0);phone.add(m)}}
 const van=makeVan();const smokeT=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),q=x.createRadialGradient(16,16,1,16,16,15);q.addColorStop(0,'#ffffff90');q.addColorStop(1,'#ffffff00');x.fillStyle=q;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
 const smoke=[...Array(10)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeT,color:0xa89c88,transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=6;s.t=9;scene.add(s);return s});let puffT=0;for(const m of[cigar,money,phone,van]){m.visible=false;scene.add(m)}
 // senjata tambahan, mesh sendiri
 let arms=null;function makeArms(){if(arms)return;const src=items.list.find(e=>e.kind==='kayu').g.children,mat=src[0].material,sh=src[1].material,bot=items.list.find(e=>e.kind==='botol').g.children[0].geometry,kay=src[0].geometry;
  const rod=(pts,fn)=>{const q=new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),7);q.computeVertexNormals();const p=q.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)c.set(fn(p.getY(i),.85+.15*Math.sin(i*2.7)),i*3);q.setAttribute('color',new THREE.BufferAttribute(c,3));return q};
  const G={kayu:kay,botol:bot,kiu:rod([[0,-.2],[.017,-.2],[.016,.1],[.012,.5],[.009,.82],[.002,.9],[0,.9]],(y,k)=>y<.12?[.12*k,.05*k,.04*k]:y<.16?[.8,.75,.6]:[.66*k,.46*k,.24*k]),paip:rod([[0,-.14],[.018,-.14],[.018,.62],[.027,.62],[.027,.7],[0,.7]],(y,k)=>y<.05?[.2*k,.17*k,.15*k]:[.46*k,.44*k,.42*k]),katana:(()=>{const q=rod([[0,-.17],[.016,-.17],[.015,.11],[.04,.115],[.04,.13],[.017,.135],[.016,.6],[.012,.8],[0,.86]],(y,k)=>y<.112?(Math.sin(y*130)>0?[.8*k,.58*k,.08*k]:[.1,.08,.06]):y<.132?[.5,.38,.12]:[.86,.9,.98]),p=q.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>.132){p.setZ(i,p.getZ(i)*.28+Math.max(0,p.getY(i)-.2)**2*.16)}q.computeVertexNormals();return q})()};
  arms=[...MISI2.waves[2].arms,'botol','botol','botol','katana','katana','katana'].map(n=>{const q=new THREE.Group;for(const mm of[mat,sh]){const m=new THREE.Mesh(G[n],mm);m.frustumCulled=false;m.renderOrder=mm===sh?1:0;q.add(m)}scene.add(q);q.visible=false;return{nama:n,kind:n==='botol'?'botol':'kayu',k:ARMS[n],g:q,pos:V(),vel:V(),yaw:0,spin:0,uses:ARMS[n].uses,st:'simpan',by:null,t:0,hit:new Set,mine:true}})}
 const hide=e=>{if(e.by)e.by.item=null;e.by=e.from=null;e.st='simpan';e.g.visible=false};
 function floorItems(peta=MISI2.items){for(const kind of['kayu','botol','tong'])items.list.filter(e=>e.kind===kind&&!e.mine).forEach((e,i)=>{hide(e);const p=peta[kind]?.[i];if(!p)return;e.st='floor';e.uses=e.k.uses;e.g.visible=true;e.vel.set(0,0,0);e.pos.set(p[0],e.k.lie,p[1]);e.yaw=i*2+1;e.g.position.copy(e.pos);e.g.rotation.set(PI/2,0,e.yaw)})}

 // ---------- mengambil alih, dan memulangkan
 function attach(){makeExtra();makeArms();H.lariAsal=MOVE.run;const lemparAsal=items.fling;items.fling=function(o,...a){return o.item?.mine&&st==='tembak'&&K.P?.fasa==='botol'?K.fling(o):lemparAsal(o,...a)};keep={fling:lemparAsal,crowd:{...CROWD},block:Object.fromEntries(Object.entries(ROLES).map(([k,r])=>[k,r.block])),crew:gang.on,order:gang.order,foes:rivals[0].man.visible,who:player.who,names:[...NAMES],looks:rivals.map(o=>o.who),power:GANG.power,plan:area.use({AREA:{...area.AREA},SOLIDS:[...area.SOLIDS],LAMPS:[...area.LAMPS]})};
  pick(0);crew(true);jai=mates.find(m=>m.who===2);ahli=mates.find(m=>m.who===1);[botak,ahli2]=extra;for(const o of extra){scene.add(o.man,o.ring);all.push(o);mates.push(o)}dress(botak,'botak');dress(ahli2,'ahli');botak.life.setProfile('heavy');ahli2.life.setProfile('agile');items.list.push(...arms);
  hero=[player,jai,ahli,botak,ahli2];NAMES[2]='Jai';NAMES[1]=NAMES[id('ahli')]='Ahli geng';NAMES[id('botak')]='Botak';GANG.power=MISI2.allyPower;foes(true);gang.set('serang');area.group.visible=false;relight(true);
  director.think=function(o,p,dt,now,c){if(scripted()||o.diam||o.buru){c.x=c.z=0;c.block=false;c.face=null;return c}return Object.getPrototypeOf(this).think.call(this,o,p,dt,now,c)};
  director.update=function(f,p,dt,now){if(!scripted()&&(wave<5||K.lawan))Object.getPrototypeOf(this).update.call(this,f,p,dt,now)};
  // yang bersenjata lebih suka mengayun
  director.plan=function(o,p){const q=Object.getPrototypeOf(this).plan.call(this,o,p);if(o.item&&!p.down&&q.kind!=='ground')return Math.random()<.4?{kind:'heavy',name:o.pickMove('p',2),n:1}:{kind:'p',n:1+(Math.random()*2|0)};if(office()&&q.kind==='grab')return{kind:'p',n:1};return q};
  gang.allot=function(r,p,m,dt,now){if(scripted())return;if(office()){for(const o of r)o.vs=p;return}if(wave>4){if(!K.lawan){for(const o of r)o.vs=p;return}m=m.filter(o=>!o.hantu&&!(K.kunci&&o===jai))}Object.getPrototypeOf(this).allot.call(this,r,p,m,dt,now)};
  gang.think=function(o,...a){const c=a[6];if(scripted()||office()){c.x=c.z=0;c.block=false;c.face=office()&&!scripted()?o.to(player):null;return c}
   if(wave>4&&!K.lawan){c.x=c.z=0;c.block=false;c.face=null;if(o.st==='move'){const h=this.home(player,o===jai?0:1),l=Math.hypot(h[0]-o.pos.x,h[1]-o.pos.z);if(l>.5)this.go(o,c,h[0],h[1],l>1.2||Math.hypot(player.v.x,player.v.z)>2)}return c}return Object.getPrototypeOf(this).think.call(this,o,...a)};
  // rakan bergilir memukul, dan tidak merampas lawan yang sedang dihadapi Along
  gang.duel=function(o,e,dt,now,c,calm){if(scripted()||o.diam||o.buru)return;if(o.mate){const B=this.brain(o),busy=mates.filter(m=>m!==o&&(m.st==='atk'||m.st==='reach'||m.st==='hold')).length;if(busy>=MISI2.allyBusy||e.dist(player)<1.7&&e.vs===player||e.hp<=MISI2.allyFloor&&spent())B.atk=Math.max(B.atk,.35)}Object.getPrototypeOf(this).duel.call(this,o,e,dt,now,c,calm)};
  gang.home=function(p,i){const a=p.yaw+PI+[.7,-.7,1.35,-1.35][i%4],r=[1.7,1.7,2.3,2.3][i%4],q=area.push({x:p.pos.x+Math.sin(a)*r,z:p.pos.z+Math.cos(a)*r},.6);return[q.x,q.z]};
  for(const o of all){
   o.update=function(dt,c){if(scripted()){this.fetch=null;if(this.guard<=.61)this.guard=0;puppet(this,c,dt)}else if(office()&&this.mate)this.fetch=null;else if(wave>4)K.pandu(this,c,dt);if(this.baring&&this.st==='fall')this.sT=0;if(this.rival&&this.hp<=0&&this.st==='fall'&&this.d.lie>.5&&!this.d.air)return;F.update.call(this,dt,c)}; // yang sudah tumbang tidak dikira lagi
   o.set=function(s,d){return s==='taunt'&&this.mate&&(wave>4||scripted())?false:F.set.call(this,s,d)};o.play=function(k,...a){return k==='win'&&this.mate&&(wave>4||scripted())?this.one:F.play.call(this,k,...a)};
   o.rise=function(f){if(this.baring)return;if(this.hp>0||!this.rival&&!this.isP)F.rise.call(this,f)};
   o.pickTarget=function(...a){return scripted()?null:F.pickTarget.apply(this,a)};
   o.takeHit=function(by,a){if(scripted()||office()&&(this.mate||by.mate)||this.hantu||this.diam||K.kunci&&this===jai)return'miss';const was=cause;cause=by;try{return F.takeHit.call(this,by,a)}finally{cause=was}};
   const think=o.life.think;o.life.think=function(...a){if(scripted()||office()&&o.mate||o.look2?.jauh)this.target=o.look2||(scripted()?null:player);else Object.getPrototypeOf(this).think.apply(this,a)};
   let v=o.hp;Object.defineProperty(o,'hp',{configurable:true,enumerable:true,get:()=>v,set(x){if(!this.rival){v=scripted()&&st!=='dying'?Math.max(1,x):x;return}if(x<v&&x<MISI2.allyFloor&&v>0&&byMate(this)){if(spent())x=Math.max(x,Math.min(v,MISI2.allyFloor));else if(x<=0)allyKo++}v=x}});
   if(o.rival){Object.defineProperty(o,'power',{configurable:true,get:()=>cfg()?.power??1});Object.defineProperty(o,'takes',{configurable:true,get:()=>cfg()?.takes??1})}}
  stage.classList.add('mis','mis2');root.hidden=false}
 const spent=()=>allyKo>=(cfg()?.ally??0),byMate=o=>!!(cause?.mate||cause?.from?.mate||o.heldBy?.mate||o.st==='fall'&&o.d.from?.mate||o.st==='up'&&o.d.by?.mate);
 function detach(){if(!keep)return;st='off';K.lepas();items.fling=keep.fling;for(const o of all){const hp=o.hp;delete o.hp;o.hp=hp;for(const k of['update','rise','pickTarget','takeHit','power','takes','set','play','walls'])delete o[k];o.baring=false;delete o.life.think;o.mark=o.look2=o.pose=null;o.ai=null}
  for(const k of['think','update','plan'])delete director[k];for(const k of['allot','think','duel','home'])delete gang[k];Object.assign(CROWD,keep.crowd);for(const k in ROLES)ROLES[k].block=keep.block[k];GANG.power=keep.power;keep.names.forEach((n,i)=>NAMES[i]=n);NAMES.length=keep.names.length;
  for(const e of arms)hide(e);for(const e of arms)items.list.splice(items.list.indexOf(e),1);for(const o of extra){clean(o);o.man.visible=o.ring.visible=false;scene.remove(o.man,o.ring);all.splice(all.indexOf(o),1);mates.splice(mates.indexOf(o),1)}
  song.stop();thaw();place0?.show(false);place0=null;area.use(keep.plan);area.group.visible=true;relight(false);lighten(0);for(const m of[cigar,money,phone,van,...smoke])m.visible=false;
  end.hidden=true;end.className='';sub.textContent='';blk.style.opacity=0;stage.classList.remove('mis','mis2','cut','pej');$('m2skip').style.display='';root.hidden=true;cut=null;fade=null;blend=0;press=null;cam.fov=CAM.fov;cam.updateProjectionMatrix();
  const S=area.SPAWN;clean(player);set(player,S.player,PI);player.rage=player.rageT=0;pick(keep.who);rivals.forEach((o,i)=>o.look(keep.looks[i]));foes(keep.foes);crew(keep.crew);gang.set(keep.order);rivals.forEach((o,i)=>set(o,S.rivals[i],0));for(const o of rivals)o.yaw=o.to(player);for(const e of items.list){const p=area.spot(player.pos);e.uses=e.k.uses;e.st='floor';e.g.visible=true;e.pos.set(p[0],e.k.lie,p[1]);e.g.position.copy(e.pos);if(e.kind==='tong')e.g.rotation.set(0,0,0);else e.g.rotation.set(PI/2,0,1)}cm.yaw=0;aim();keep=null}

 // ---------- boneka: berjalan ke tanda, kemudian buat gaya
 const set=(o,p,yaw)=>{o.pos.set(p[0],0,p[1]);o.v.set(0,0,0);o.kb.set(0,0,0);o.jolt.set(0,0,0);o.yaw=yaw;o.guard=0;o.seen=false;for(const f of o.feet){f.lock=null;f.off.set(0,0,0)}o.mark=o.pose=null},aim=()=>cm.look.set(player.pos.x,.85,player.pos.z);
 const puts=(o,p,yaw,vis=true)=>{o.baring=o.diam=o.hantu=false;o.loncat=null;delete o.walls;o.isP=o===player;clean(o);set(o,p,yaw);o.look2=null;o.man.visible=vis;o.ai={calm:1};o.hands0=null};
 const goTo=(o,p,face,k=.6)=>{o.pose=null;if(o.st!=='move'){o.stopOne();o.force('move')}o.mark={x:p[0],z:p[1],face,go:k}},act=(o,clip,{rate=1,from=0,loop=false}={})=>{o.pose={clip,rate,from,loop};o.force('taunt',{len:99});o.play(clip,rate,from)};
 function puppet(o,c){c.x=c.z=0;c.block=false;c.face=null;const P=o.pose;if(P&&o.st==='taunt'){o.sT=Math.min(o.sT,4);const a=o.one;if(a&&a.time>=a.getClip().duration-.05){if(P.loop)o.play(P.clip,P.rate,P.from);else if(!P.stay){o.pose=null;o.stopOne();o.force('move')}}return}
  const m=o.mark;if(!m||o.st!=='move'&&o.st!=='carry')return;const x=m.x-o.pos.x,z=m.z-o.pos.z,l=Math.hypot(x,z);if(m.go&&l>.14){const k=Math.min(m.go,.35+l);c.x=x/l*k;c.z=z/l*k}else{m.go=0;c.face=typeof m.face==='function'?m.face():m.face??null}}

 // ---------- cutscene: senarai babak {d lama, set tempat, s kamera, line dialog, on, at, card kad nama}
 const S={a:[0,1.5,3],b:[0,1.5,3],l:[0,1,0]};
 let bawa=100; // nyawa Along dibawa merentas cutscene, tidak diisi penuh
 function run(list,lepas){if(st!=='cut'&&player.hp>0)bawa=player.hp;const then=s=>{lepas(s);if(MAIN[st]&&player.hp>0)player.hp=clamp(bawa+NYAWA.babak,NYAWA.had,100)};cut={list,then,t:0,k:0};beat=-1;st='cut';press=null;hold=0;blend=0;stage.classList.add('cut');inp.block=false;plan(true);nextBeat()}
 function nextBeat(){const b=cut.list[beat+1];if(b?.set&&place0?.name!==b.set&&!fade?.f){fadeTo(()=>{to(b.set);enter()});return}enter()}
 function enter(){thaw();beat++;const b=cut.list[beat];cut.t=0;cut.i=0;if(!b){const f=cut.then;f(false);return}b.on?.();if(b.card){frozen=MISI2.card;cardEl.className='on'+(b.card[2]?' r':'');cardEl.querySelector('b').textContent=b.card[0];cardEl.querySelector('i').textContent=b.card[1];stage.classList.add('beku');sub.textContent='';snd.play('dp',.9);snd.play('sl',.55);return}
  const l=b.line;sari(sub,l)}
 const thaw=()=>{frozen=0;cardEl.className='';stage.classList.remove('beku')};
 const endCut=()=>{thaw();cut=null;sub.textContent='';stage.classList.remove('cut');hint.classList.remove('on');press=null;hold=0;for(const o of all){o.mark=o.look2=o.pose=null;o.hands0=null;if(o.st==='taunt'){o.stopOne();o.force('move')}}};
 const fadeTo=f=>{if(!fade?.f)fade={t:0,f}};
 function skip(){if(st!=='cut'||fade?.f)return;const f=cut.then;press=null;hold=0;fadeTo(()=>f(true))}

 // --- babak 1: bilik geng
 const SM=[0,-2.12],BT=[1.75,-1.3],JI=[1.35,1.05],AL=[2.35,1.7],DR=[5.25,1.45];
 const INTRO=[
  {d:4.2,set:'bilik',s:{a:[-3.5,1.85,2.7],b:[-2.5,1.6,1.9],l:[.4,1.05,-1.6],m:[.3,1.05,-1.7],fov:42},on(){dress(ahli2,'samad');puts(ahli2,SM,0);act(ahli2,'rokok',{from:.6,loop:true});puts(botak,BT,ang(BT,SM));botak.mark={x:BT[0],z:BT[1],go:0,face:ang(BT,[.4,-.2])};puts(jai,DR,-PI/2,false);puts(player,[5.6,1.45],-PI/2,false);puts(ahli,[0,0],0,false);for(const o of rivals)puts(o,[0,0],0,false);cigar.visible=true;botak.look2=ahli2}},
  {d:3,s:{a:[.62,1.22,-.62],b:[.5,1.2,-.85],l:[0,1.12,-2.1],fov:36},line:['Samad',T.s1],on(){ahli2.look2=botak}},
  {d:9,card:['SAMAD','BAPAK']},
  {d:3.7,s:{a:[.55,1.6,.1],b:[.75,1.6,-.05],l:[1.78,1.52,-1.35],fov:34},line:['Botak',T.b1],on(){botak.mark.face=ang(BT,[.6,.2]);act(botak,'marah',{from:.9,rate:1.1})}},
  {d:9,card:['BOTAK','ORANG KUAT',1]},
  {d:3.4,s:{a:[-1.7,1.5,-.4],b:[-1.4,1.5,-.2],l:[3.6,1.3,1.3],m:[2.4,1.3,1.2],fov:44},line:['Samad','Hah, sampai pun. Masuk, Jai.'],on(){door('masuk',1);snd.play('wd',.8);jai.man.visible=player.man.visible=true;goTo(jai,JI,()=>jai.to(ahli2),.6);goTo(player,AL,()=>player.to(ahli2),.6);botak.stopOne();botak.force('move');botak.pose=null;botak.mark={x:BT[0],z:BT[1],go:0,face:()=>botak.to(jai)};botak.look2=jai;ahli2.look2=jai;jai.look2=ahli2;player.look2=ahli2}},
  {d:2.4,s:{a:[2.15,1.62,1.75],b:[2.05,1.62,1.55],l:[1.72,1.5,-1.3],fov:36},line:['Botak',T.b2],on(){botak.look2=player;act(botak,'tunjuk',{from:.8,rate:1.2})}},
  {d:2.2,s:{a:[.35,1.55,-.55],b:[.45,1.55,-.4],l:[1.65,1.45,1.25],fov:38},line:['Jai',T.j1],on(){jai.look2=botak;player.look2=botak;act(jai,'cakap',{from:.6,rate:1.15})}},
  {d:5.4,s:{a:[1.55,1.45,-.55],b:[1.3,1.4,-.75],l:[0,1.1,-2.1],fov:36},line:['Samad',T.s2],on(){ahli2.look2=botak;botak.look2=ahli2;botak.stopOne();botak.force('move');botak.mark={x:BT[0],z:BT[1],go:0,face:()=>botak.to(ahli2)}}},
  {d:2.6,line:['Botak','Kalau dia buat bodoh, aku yang ajar.'],s:{a:[.2,1.5,-1.15],b:[.35,1.5,-1.1],l:[1.75,1.52,-1.3],fov:34},on(){act(botak,'angguk',{rate:1.1})}},
  {d:3.4,line:['Jai','Budak baru, kau dengan aku. Jangan jadi hero.'],s:{a:[-3.1,1.9,-2.4],b:[-3.3,1.95,-2.6],l:[1.5,1.05,.6],m:[2.4,1.05,1],fov:46},on(){botak.stopOne();goTo(player,DR,-PI/2,.55);goTo(jai,[4.6,1.45],-PI/2,.5);goTo(botak,[3.9,1.2],-PI/2,.62)}},
 // --- perjalanan
  {d:3.8,line:['Botak','Tiga bulan dia culas. Malam ni aku kira sampai ke sen.'],set:'jalan',s:{f:c=>{const x=-19+c*8.5;return{p:[x+3.6-c*.5,1.05,3.4],l:[x-.2,1.15,0],fov:42}}},on(){for(const o of all)o.man.visible=false;van.visible=true;van.lamps(true);van.rotation.y=0},each(c){van.position.set(-19+c*8.5,Math.sin(c*21)*.008,0)}},
  {d:3.6,line:['Jai','Kau takut ke, Along?'],s:{f:c=>{return{p:[21-c*.5,1.5+c*.2,3.3],l:[-5.5+c*7,1.05,-.2],fov:38}}},each(c){van.position.set(-9+c*7,Math.sin(c*21)*.008,-.2)}},
  {d:3.8,line:['Along','Takut. Sebab tu aku nak masuk dulu.'],s:{f:c=>({p:[-7+c*7.6,1.5,4.2],l:[-9.6+c*7.6,1.1,-.2],fov:36})},each(c){van.position.set(-9+c*7.6,Math.sin(c*21)*.008,-.2)}},
  {d:2.8,line:['Jai','Kau ni gila. Suka hati kaulah.'],s:{f:c=>({p:[-2.5+c*8,.62,2.9],l:[-6.5+c*8,1.2,-.2],fov:44})},each(c){van.position.set(-6+c*8,Math.sin(c*21)*.008,-.2)}},
 // --- luar kelab
  {d:4,line:['Botak','Tu dia. Masuk elok-elok, keluar nanti tak tentu lagi.'],set:'luar',s:{a:[4.9,.75,6.2],b:[4.2,1.25,5.4],l:[-.4,2.7,-5],m:[-.3,2.5,-5],fov:46},on(){van.visible=true;van.lamps(true);for(const o of all)o.man.visible=false},each(c){const k=1-(1-Math.min(1,c/3))**2;van.position.set(-15+k*17.4,0,.7)}},
  {d:3.7,line:['Jai','Tengok pintu, tengok tangan orang. Faham?'],s:{a:[-1.1,.62,3.6],b:[-.8,1.0,2.6],l:[.1,1.9,-6],fov:46},on(){van.lamps(false);van.position.set(3.6,0,.9);dress(ahli2,'ahli');[[0,-1.2],[-1.0,-.6],[-1.7,.4],[.7,-1.0],[1.5,.0]].forEach((p,i)=>{const o=hero[i];puts(o,p,PI);goTo(o,[p[0]*.72,p[1]-3.1],PI,.55)})}},
  {d:3.1,line:['Botak','Ketuk pun tak payah.'],s:{a:[-1.75,1.5,-2.9],b:[-1.5,1.5,-3.2],l:[.1,1.4,-6],fov:42},on(){puts(botak,[.05,-5.2],PI);act(botak,'pintu',{from:.3});[[0,-3.6],[-.95,-3.7],[-1.6,-2.8],null,[1.1,-3.3]].forEach((p,i)=>{if(p){puts(hero[i],p,PI);hero[i].look2=botak}})},at:[[1.05,()=>{door('kiri',1);door('kanan',1);snd.play('wk',.8);song.set([900,.6])}],[1.5,()=>goTo(botak,[0,-7],PI,.6)]]},
 // --- dalam: Botak bertanya, bouncer bangun
  {d:3,set:'dalam',s:{a:[1.15,1.42,2.6],b:[.95,1.42,3.0],l:[0,1.5,5.7],fov:38},line:['Botak',T.b3],on(){van.visible=false;door('masukL',1);door('masukR',1);[[-.75,6.5],[.95,6.5],[-1.2,7.9],[0,7.3],[.95,7.9]].forEach((p,i)=>{puts(hero[i],p,PI);goTo(hero[i],[p[0]*1.25,p[1]-(i===3?1.7:.5)],PI,.55)});foe(1);rivals.forEach((o,i)=>{if(i<3){o.yaw=[.4,-2.4,2.6][i];o.look2=botak}});for(const o of hero)o.look2=rivals[1]}},
  {d:3.2,line:['Bouncer','Boss tak nak jumpa sampah macam korang.'],s:{a:[-.75,1.75,6.9],b:[-.6,1.7,6.3],l:[.4,1.05,-1.2],fov:40},on(){rivals.slice(0,3).forEach((o,i)=>{o.mark={x:o.pos.x,z:o.pos.z,go:0,face:()=>o.to(player)}});snd.play('wd',.7)},at:[[.35,()=>act(rivals[1],'angry')],[.7,()=>{act(rivals[0],'taunt')}],[1,()=>{goTo(rivals[2],[1.6,.4],()=>rivals[2].to(player),.7);snd.play('gl',.5)}]]},
  {d:1.7,line:['Botak','Pukul.'],s:{a:[1.0,1.5,4.0],b:[.8,1.5,4.3],l:[0,1.5,5.8],fov:34},on(){botak.look2=rivals[1]}}];
 // --- antara gelombang: bunyi dari dalam, pintu terbuka, mereka masuk berlari
 const T2=[
  {d:2.2,line:['Bouncer','Woi! Diorang belasah budak kita!'],s:{a:[3.3,1.5,-3.6],b:[3.0,1.5,-3.2],l:[0,1.35,-.1],fov:40},on(){ours(2);foe(2,false);for(const o of rivals)o.pos.set(rnd(4.6,5.8),0,rnd(-8.6,-7.8));for(const o of hero)o.look2={pos:V(5.2,0,-7),b:{}}},at:[[.35,()=>{snd.play('wl',1);snd.play('dp',.7)}],[.8,()=>act(botak,'neck')],[.95,()=>snd.play('wl',.9)]]},
  {d:2.9,line:['Botak','Ramai lagi rupanya. Bagus, aku baru panas badan.'],s:{a:[-.9,1.75,1.5],b:[-.5,1.65,.9],l:[5,1.05,-7],m:[4.7,1.0,-5.6],fov:42},on(){door('utara',1,true);snd.play('wk',1);for(const o of hero)o.guard=9;rivals.forEach((o,i)=>{o.man.visible=true;goTo(o,MISI2.line[1].them[i],()=>o.to(player),1)})}}];
 const T3=[
  {d:3.6,line:['Bouncer','Boss, diorang dah masuk! Hantar orang, bawak barang sekali!'],s:{a:[-3.1,1.55,-3.6],b:[-3.5,1.5,-3.9],l:[-5.35,1.4,-5.8],fov:40},on(){ours(3);foe(3,false);const s=rivals[4];dress(s,'bouncer2');puts(s,[-5.4,-5.95],.5);act(s,'telefon',{loop:true});phone.visible=true;for(const o of hero)o.look2={pos:V(10.5,0,1.1),b:{}}},at:[[.5,()=>snd.play('wd',.6)],[3.1,()=>song.set(null)]]},
  {d:2,line:['Along','Lagi ramai, lagi senang kira.'],s:{a:[3.9,1.5,-1.6],b:[3.6,1.5,-1.4],l:[1.2,1.4,-.1],fov:38},on(){rivals[4].man.visible=false;phone.visible=false},at:[[.25,()=>{snd.play('wl',1);snd.play('tn',.7)}]]},
  {d:3.2,line:['Jai','Kau ni gila. Diorang bawak besi! Jaga kepala.'],s:{a:[-1.2,1.6,-1.7],b:[-.2,1.5,-1.3],l:[10.4,1.1,1.1],m:[8.2,1.05,.5],fov:40},on(){door('staf',1,true);snd.play('wk',1);for(const o of hero)o.guard=9;rivals.slice(0,4).forEach((o,i)=>{set(o,[11.2+i%2*.8,.7+(i>>1)*.7],-PI/2);o.man.visible=true;arm(o,i);goTo(o,MISI2.line[2].them[i],()=>o.to(player),i<2?.62:.85)})},at:[[1.5,()=>snd.play('tn',.6)]]}];
 // --- semua tumbang: ambil nafas, Botak ajak masuk
 const LAST=[
  {d:3.4,line:['Jai','Hidup lagi kau, budak baru?'],s:{a:[-3.4,1.5,-3.4],b:[-2.9,1.45,-3],l:[.4,1.05,-.3],fov:44},on(){[[-.4,-.6],[-1.7,.4],[-2.4,-1.3],[1.3,-.8],[.7,.9]].forEach((p,i)=>{const o=hero[i];puts(o,p,ang(p,[3,-3])+rnd(-.5,.5));o.stam=0;o.life.fat=1;o.life.inj=.35});bodies()},each(){for(const o of hero){o.life.fat=1;o.stam=0}}},
  {d:2.8,line:['Along','Hidup, bang. Sikit je ni.'],s:{a:[.5,1.55,-1.9],b:[.35,1.55,-1.7],l:[-.5,1.5,-.55],fov:34}},
  {d:3,line:['Botak','Rehat kat kubur. Taukeh kat belakang ni.'],s:{a:[-.9,1.65,1.3],b:[-.6,1.65,1.0],l:[1.8,1.35,-1.9],fov:40},on(){botak.stopOne();goTo(botak,[2.3,-2.4],()=>botak.to(player),.6);for(const o of hero)if(o!==botak)o.look2=botak},at:[[1.05,()=>act(botak,'lambai',{rate:1.25,from:.4})]]},
  {d:2.9,line:['Botak','Ikut aku.'],s:{a:[-.2,2.2,.8],b:[.4,2.0,-.4],l:[5,1.1,-6.6],fov:42},on(){door('utara',1);snd.play('wd',.8);goTo(botak,[5.2,-8.6],PI,.62);hero.forEach((o,i)=>{o.look2=null;if(o!==botak)goTo(o,[5.2,-7.6+i*.7],PI,.72)})}}];
 // --- pejabat: taukeh ketakutan
 const BOSS=[
  {d:3.4,line:['Taukeh','Mana diorang ni! Kenapa senyap je kat luar?'],set:'pejabat',s:{a:[1.35,1.25,-.1],b:[1.05,1.35,-.35],l:[0,1.4,-2.5],fov:36},on(){foe(4);const o=rivals[0];puts(o,[.05,-2.5],0);act(o,'takut',{from:.3,rate:1.15});MISI2.office.us.forEach((p,i)=>puts(hero[i],[p[0]*.3,4.4+i*.35],PI))},at:[[1.6,()=>{door('masuk',1,true);snd.play('wk',1)}]]},
  {d:3.4,line:['Taukeh','Eh, Botak! Kenapa sampai macam ni? Kita kan kawan lama...'],s:{a:[-1.6,1.7,-2.9],b:[-1.3,1.6,-2.7],l:[.1,1.25,2.6],fov:44},on(){const o=rivals[0];o.look2=botak;hero.forEach((h,i)=>{h.look2=o;goTo(h,MISI2.office.us[i],()=>h.to(o),.6)})}},
  {d:3.2,line:['Botak','Kawan bayar hutang. Kau bayar apa? Janji.'],s:{a:[-.75,1.5,.2],b:[-.55,1.5,.35],l:[1.3,1.5,2.7],fov:34}},
  {d:2.6,line:['Taukeh','Kau ingat aku takut? Ini tempat aku!'],s:{a:[1.9,1.5,1.5],b:[1.6,1.5,1.2],l:[-.1,1.2,-1.6],fov:40},on(){const o=rivals[0];o.stopOne();goTo(o,[-1.55,-1.6],0,.8)},at:[[.85,()=>goTo(rivals[0],[-.5,-.6],()=>rivals[0].to(player),.8)],[1.6,()=>act(rivals[0],'angry',{rate:1.2})]]}];
 // --- taukeh berpura-pura mengalah, menikam Botak dan lari. Along, Jai dan seorang ahli tinggal
 // senjataKe: pisau atau pistol dalam tangan siapa, dan ke arah mana
 let senjataKe=null;const rebah=(o,clip='falls')=>{o.baring=true;o.pose=null;o.fall(null,clip);o.d.ko=false},baring=o=>{o.baring=true;o.pose=null;o.force('fall',{clip:'ko',lie:1,boom:1,from:null});o.play('ko',1,1.2);o.one.time=o.one.getClip().duration-.02},diri=o=>{o.pose=null;o.stopOne();o.force('move')};
 const OW=[0,-.55],BK=[0,.14],PB=[4.6,-1.3];
 const TIKAM=[
  {d:3.7,set:'pejabat',line:['Botak','Mana duit Samad? Cakap!'],s:{a:[2.05,1.55,1.35],b:[1.7,1.5,1.0],l:[0,1.2,-.2],fov:40},on(){stage.classList.remove('pej');const o=rivals[0];foe(4);puts(o,OW,0);o.life.inj=.6;puts(botak,BK,PI);puts(player,[1.75,-.3],ang([1.75,-.3],OW));puts(jai,[-1.4,.7],ang([-1.4,.7],OW));puts(ahli,[-2.0,1.7],ang([-2,1.7],OW));puts(ahli2,[1.9,1.9],ang([1.9,1.9],OW));for(const h of hero)h.look2=o;o.look2=botak;botak.force('reach',{tg:o,aim:PI,warn:0});botak.seize(o)},each(){if(botak.st==='hold')botak.sT=.5;if(rivals[0].st==='held')rivals[0].sT=.1},at:[[1.0,()=>jerk(1)],[1.45,()=>jerk(-1)],[2.5,()=>jerk(1.2)]]},
  {d:3.6,line:['Taukeh','Ada, ada! Dalam laci tu. Kau lepaskan aku dulu, boleh?'],s:{a:[-.75,1.5,.45],b:[-.6,1.5,.3],l:[.05,1.45,-.8],fov:36},on(){const o=rivals[0];botak.release();for(const h of[botak,o]){h.stopOne();h.force('move')}botak.kb.set(0,0,0);o.kb.set(0,0,0);set(o,[0,-.92],0);set(botak,[0,.12],PI)},at:[[.45,()=>act(rivals[0],'takut',{from:2.2,rate:1.1})]]},
  {d:3.2,line:['Botak','Cepat sikit. Tangan aku gatal lagi ni.'],s:{a:[-1.55,1.55,-1.0],b:[-1.35,1.55,-.75],l:[.35,1.35,.1],fov:38},on(){const o=rivals[0];diri(o);goTo(o,[.62,-1.02],PI-.5,.5);botak.mark={x:0,z:.12,go:0,face:2.4}},at:[[1.3,()=>{botak.look2=jai;botak.mark.face=-1.2}]],each(c){give(rivals[0],'R',[.42,.74,-1.42],ease((c-1.4)/.7))}},
  {d:1.7,line:['Along','Bang, tangan dia!'],s:{a:[-.55,1.4,-1.75],b:[-.42,1.36,-1.65],l:[.5,1.12,-1.05],fov:42},on(){K.pisau.visible=true;senjataKe={o:rivals[0],p:()=>[rivals[0].pos.x-.3,1.0,rivals[0].pos.z+.8]};player.look2=rivals[0];snd.play('tn',.5)},each(c){give(rivals[0],'R',[.42,.74+.3*ease(c/1),-1.42+.2*ease(c)],1)}},
  {d:3,line:['Taukeh','Nah! Ambik bunga dia sekali!'],s:{a:[-1.95,1.45,-.35],b:[-1.65,1.42,-.3],l:[.12,1.22,-.25],fov:42},on(){const o=rivals[0];set(o,[.5,-.95],-.4);set(botak,[0,.12],-1.0);botak.look2=o;senjataKe={o,p:()=>[botak.pos.x,1.02,botak.pos.z]};o.v.set(0,0,0)},each(c){const o=rivals[0],k=ease((c-.25)/.28);o.pos.x=.5-.42*k;o.pos.z=-.95+.42*k;o.yaw=ang([o.pos.x,o.pos.z],[botak.pos.x,botak.pos.z]);const q=c<.4?[.25,1.05,-.75]:[botak.pos.x+.03,1.03,botak.pos.z-.2];give(o,'R',q,c<.4?ease(c/.2):1)},at:[[.5,()=>{snd.play('ph',1);snd.play('gr',1);botak.life.knock(V(0,0,1),4,true);botak.jolt.set(0,0,1.8);botak.play('hitc',.7);botak.force('hit',{len:1.6,face:botak.yaw,side:'front'});cm.kick.set(0,.05,.06)}],[1.5,()=>snd.play('dp',.7)]]},
  {d:3,line:['Botak','Sial... dia tikam aku...'],s:{a:[-.75,1.6,-1.15],b:[-.65,1.5,-1.0],l:[0,1.05,.3],m:[0,.45,.95],fov:44},on(){const o=rivals[0];o.hands0=null;goTo(o,[1.5,-1.0],PI/2,.7);set(botak,[0,.2],PI);for(const h of[player,jai,ahli,ahli2])h.look2=botak},at:[[.7,()=>{rebah(botak,'fallb');botak.kb.set(0,0,.6)}],[1.5,()=>snd.play('sl',.8)]]},
  {d:2.6,line:['Jai','Abang Botak! Woi, jangan lari kau!'],s:{a:[-1.9,1.7,.4],b:[-1.5,1.65,.2],l:[3.6,1.15,-1.2],fov:44},on(){const o=rivals[0];o.look2=null;door('belakang',1,true);snd.play('wk',1);set(o,[2.2,-1.1],PI/2);goTo(o,[6.2,-1.3],PI/2,1);goTo(jai,[1.2,-.4],()=>jai.to(o),.9);goTo(player,[2.2,-.6],()=>player.to(o),.6)},at:[[1.5,()=>{rivals[0].man.visible=K.pisau.visible=false;senjataKe=null}]]},
  {d:3.3,line:['Botak','Jangan tengok aku! Kejar jahanam tu!'],s:{a:[1.35,.95,-.55],b:[1.2,.9,-.35],l:[-.2,.62,.95],fov:46},on(){baring(botak);set(botak,[0,.35],PI);puts(jai,[-.75,1.15],1.4);act(jai,'jongkok',{loop:true});jai.look2=botak;puts(player,[1.35,1.5],ang([1.35,1.5],[0,.9]));player.look2=botak}},
  {d:4.8,line:['Jai','Kau, angkat dia. Bawak klinik, jangan hospital. Polis nanti tanya macam-macam.'],s:{a:[.95,1.35,2.3],b:[.75,1.3,2.15],l:[-.7,.85,.95],fov:38},on(){jai.look2=ahli2;puts(ahli2,[.95,.5],ang([.95,.5],[0,.9]));ahli2.look2=jai}},
  {d:3.4,line:['Ahli geng','Beres, bang. Korang jangan balik tangan kosong.'],s:{a:[-2.0,1.5,-.6],b:[-1.8,1.5,-.45],l:[.2,1.0,.8],fov:42},on(){diri(jai);jai.mark={x:-.75,z:1.15,go:0,face:1.6};ahli2.look2=null;set(ahli2,[.35,.35],-.4);ahli2.isP=true;ahli2.stam=100;botak.hp=60;ahli2.hoist(botak)},each(){ahli2.stam=100}},
  {d:2.8,line:['Botak','Pelan-pelan... aku bukan guni beras...'],s:{a:[1.9,1.6,.6],b:[1.7,1.6,.9],l:[-.1,1.25,3.0],fov:44},on(){door('masuk',1);snd.play('wd',.8);goTo(ahli2,[0,5.2],0,.5);jai.look2=player.look2=ahli2},each(){ahli2.stam=100;if(ahli2.st==='carry')ahli2.sT=.5}},
  {d:3.2,line:['Along','Duit Samad ada dengan dia. Sorang pun aku kejar.'],s:{a:[-.15,1.55,.55],b:[0,1.55,.6],l:[1.5,1.5,-.1],fov:34},on(){ahli2.release();for(const o of[ahli2,botak]){puts(o,[0,30],0,false)}puts(player,[1.6,-.2],ang([1.6,-.2],[-.4,.6]));puts(jai,[-.4,.7],ang([-.4,.7],[1.6,-.2]));puts(ahli,[.7,1.6],2.6);player.look2=jai;jai.look2=player;ahli.look2=player}},
  {d:2.6,line:['Jai','Sorang? Kau ni memang gila.'],s:{a:[1.0,1.55,-.35],b:[.85,1.55,-.2],l:[-.45,1.5,.75],fov:34},on(){act(jai,'cakap',{from:.5,rate:1.1})}},
  {d:2.8,line:['Jai','Tinggal kita tiga orang. Jom.'],s:{a:[-2.4,1.7,1.4],b:[-2.1,1.65,1.1],l:[3.2,1.1,-1.0],fov:44},on(){diri(jai);for(const o of[jai,player,ahli])o.look2=null;goTo(player,[3.2,-1.25],PI/2,.95)},at:[[.35,()=>goTo(jai,[2.6,-1.2],PI/2,.95)],[.6,()=>goTo(ahli,[2.0,-1.0],PI/2,.95)]],each(){for(const o of[player,jai,ahli])if(o.mark&&o.pos.x>3&&o.mark.x<5)o.mark={x:6.5,z:-1.3,face:PI/2,go:.95}}}];
 // --- pembuka setiap tempat baru. bosnya dimainkan oleh rangka Botak yang sudah dibawa pergi
 const orang=(l)=>{foe5();[player,jai,ahli].forEach((o,i)=>puts(o,l[i],PI));puts(ahli2,[0,30],0,false)},foe5=()=>{for(const o of rivals)puts(o,[0,30],0,false)},bosDi=(p,yaw)=>{dress(botak,'tauke');puts(botak,p,yaw);return botak},atas=(x,yaw=0)=>{const o=bosDi([x,K.ZB],yaw);o.pos.y=K.BUMBUNG;o.walls=()=>{};for(const m of o.mesh)m[2].visible=false;K.pistol.visible=true;return o},larik=(l,z,k=.95)=>[player,jai,ahli].forEach((o,i)=>goTo(o,[l[i][0],z-i*.4],PI,k));
 const bidik=(k=1)=>{const o=botak,g=senjataKe?.p()||[0,1,6],d=V(...g).sub(V(o.pos.x,o.pos.y+1.42,o.pos.z)).normalize();give(o,'R',[o.pos.x+d.x*.55,o.pos.y+1.42+d.y*.55,o.pos.z+d.z*.55],k)};
 const MASUK={
  5:[{d:3.2,set:'lorong1',line:['Taukeh','Halang diorang! Siapa halang aku bagi lima ratus!'],s:{a:[-1.5,1.1,-7.6],b:[-1.3,1.2,-8],l:[.3,1.2,-1],fov:46},on(){orang([[0,2.6],[-1,2.8],[1,2.8]]);for(const o of[player,jai,ahli])o.man.visible=false;bosDi([.6,1.6],PI);goTo(botak,[.6,-8.4],PI,1);snd.play('wk',1)}},
   {d:3,line:['Jai','Perut besar pun laju jugak dia lari!'],s:{a:[1.6,1.0,-4.4],b:[1.4,1.1,-5.2],l:[-.2,1.2,1],fov:46},on(){botak.man.visible=false;const l=[[.2,2.4],[-.9,2.7],[1.1,2.8]];orang(l);larik(l,-4)}}],
  6:[{d:3.4,set:'lorong2',line:['Jai','Pasar dah tutup. Dia nak hilang dalam gelap ni.'],s:{a:[1.7,.8,3.2],b:[1.5,1.3,2.9],l:[-.5,2.1,-6],m:[-.4,1.6,-6],fov:50},on(){const l=[[.1,1.6],[-1.0,1.2],[-.4,2.6]];orang(l);larik(l,-2.4,.5)}},
   {d:2.8,line:['Along','Aku nampak dia, bang. Depan tu!'],s:{a:[.75,1.75,2.7],b:[.65,1.7,2.5],l:[.3,1.1,-9],fov:42},on(){puts(player,[-.1,.4],PI);puts(jai,[-1.2,.9],PI);puts(ahli,[1.5,.3],PI);bosDi([.5,-7],PI);goTo(botak,[.5,-15],PI,1);player.look2=jai.look2=botak},at:[[.3,()=>act(player,'tunjuk',{from:.7,rate:1.3})]]},
   {d:3.3,line:['Along','Dia ada sorang, kita bertiga. Aku potong depan dia.'],s:{a:[-.45,1.5,-1.3],b:[-.35,1.5,-1.15],l:[-.1,1.5,.5],fov:34},on(){botak.man.visible=false;diri(player);player.look2=jai;jai.look2=player;jai.mark={x:-1.2,z:.9,go:0,face:()=>jai.to(player)};player.mark={x:-.1,z:.4,go:0,face:()=>player.to(jai)}}},
   {d:2.8,line:['Jai','Kau ni gila. Lari jelah, aku ikut.'],s:{a:[.15,1.55,-.5],b:[0,1.55,-.35],l:[-1.25,1.5,.95],fov:34},on(){act(jai,'angguk',{rate:1.1})}}],
  7:[{d:3.2,set:'lorong3',line:['Along','Dia masuk belakang hotel tu. Kita ikut bumbung?'],s:{a:[-1.6,1.4,-2.6],b:[-1.4,1.4,-2.2],l:[.3,1.3,1],fov:42},on(){const l=[[.4,2.2],[-.7,2.5],[1.4,2.7]];orang(l);larik(l,.8,.55);player.look2=jai;jai.look2=player}},
   {d:3,line:['Jai','Bumbung? Kau ni gila. Aku gayat.'],s:{a:[.7,1.5,-1.4],b:[.6,1.5,-1.25],l:[-.6,1.45,.6],fov:36},on(){diri(jai);act(jai,'cakap',{from:.4,rate:1.1})}},
   {d:2.4,line:['Along','Okay, bawah pun boleh.'],s:{a:[-.5,1.5,-.9],b:[-.4,1.5,-.8],l:[.4,1.5,.8],fov:34}},
   {d:2.6,line:['Jai','Jalan dulu. Aku jaga belakang kau.'],s:{a:[1.4,2.1,4.2],b:[1.2,2.0,3.6],l:[0,1.1,-5],fov:44},on(){diri(jai);jai.look2=player.look2=null;larik([[.3],[-.7],[1.2]],-7,.9)}}],
  8:[{d:3.4,set:'dataran',line:['Jai','Senyap. Dia ada kat sini lagi.'],s:{a:[2.6,1.3,7.4],b:[2.2,1.4,7.0],l:[0,1.3,11],fov:42},on(){const l=[[.2,12.4],[-1.0,12.8],[1.2,12.9]];orang(l);[player,jai,ahli].forEach((o,i)=>goTo(o,[[.3,10.6],[-.9,10.9],[1.4,11.1]][i],PI,.5));atas(.6);botak.man.visible=false;K.pistol.visible=false}},
   {d:3.6,line:['Taukeh','Naiklah kalau berani! Enam biji peluru, korang bertiga je!'],s:{a:[1.9,6.9,-9.6],b:[1.5,7.1,-10.1],l:[.5,7.7,-13.8],fov:38},on(){atas(.6);senjataKe={o:botak,p:()=>[0,1.2,10]};song.set([500,.2,'kejar'])},each(c){bidik(ease((c-.4)/.5))},at:[[2.9,()=>{song.letup(1);botak.life.knock(V(0,0,-1),2)}]]},
   {d:2.5,line:['Jai','Pistol! Menyorok tempat gelap!'],s:{a:[-2.4,1.6,7.9],b:[-2.2,1.5,8.1],l:[.2,.9,10.8],fov:44},on(){song.letup(1);snd.play('wk',1);[player,jai,ahli].forEach((o,i)=>{const p=[[.1,10.4],[-1.3,10.6],[1.35,10.8]][i];puts(o,p,PI);act(o,'jongkok',{loop:true})});senjataKe={o:botak,p:()=>[0,1,10]}},each(){bidik()}},
   {d:4.4,line:['Jai','Dia pakai enam biji. Habis je, dia kena isi balik. Masa tu kita gerak.'],s:{a:[.5,1.0,8.75],b:[.35,1.0,8.9],l:[-1.0,.85,10.6],fov:40},on(){jai.look2=player;player.look2=jai}},
   {d:3.6,line:['Along','Aku lari dulu. Dia tembak aku, korang boleh rapat.'],s:{a:[-1.15,1.0,9.3],b:[-1.0,1.0,9.35],l:[.15,.85,10.5],fov:40}},
   {d:3.4,line:['Jai','Kau ni memang gila. Okay. Tapi jangan mati.'],s:{a:[.45,1.0,9.2],b:[.3,1.0,9.3],l:[-1.25,.9,10.6],fov:36}}],
  9:[{d:3.2,set:'dataran',line:['Jai','Dah dekat ni. Tapi nak naik macam mana?'],s:{a:[1.0,1.15,-4.6],b:[1.2,1.1,-4.9],l:[3.0,.9,-7.5],fov:42},on(){K.pistol.visible=true;foe5();puts(ahli2,[0,30],0,false);const p=[[3.45,-7.3],[2.5,-7.15],[-2.6,-7.2]];[player,jai,ahli].forEach((o,i)=>{puts(o,p[i],PI);act(o,'jongkok',{loop:true})});atas(.6);senjataKe={o:botak,p:()=>[3,1,-7]};jai.look2=player;player.look2=jai},each(){bidik()}},
   {d:3,line:['Along','Tak payah naik. Kita bagi dia turun.'],s:{a:[2.35,1.0,-8.0],b:[2.45,1.0,-7.95],l:[3.55,.9,-7.2],fov:40},each(){bidik()}},
   {d:3,line:['Jai','Botol lawan pistol? Kau ni gila, Along.'],s:{a:[3.75,1.05,-8.0],b:[3.6,1.05,-7.95],l:[2.4,.9,-7.1],fov:38},each(){bidik()}},
   {d:2.4,line:['Along','Abang ada idea lain?'],s:{a:[2.35,1.0,-8.0],b:[2.45,1.0,-7.95],l:[3.55,.9,-7.2],fov:36},each(){bidik()}},
   {d:2.8,line:['Jai','...Hulur aku satu.'],s:{a:[3.75,1.05,-8.0],b:[3.6,1.05,-7.95],l:[2.4,.9,-7.1],fov:34},on(){snd.play('gl',.3)},each(){bidik()}}]};
 // --- dia jatuh dari bumbung
 const JATUH=[
  {d:3.8,set:'dataran',line:['Taukeh','Kejap! Kejap! Kita boleh bincang. Aku bayar dua kali ganda!'],s:{a:[1.8,7.0,-10.2],b:[1.5,7.2,-10.6],l:[.55,7.55,-13.8],fov:38},on(){foe5();puts(player,[2.4,-6.7],ang([2.4,-6.7],[.6,-13]));puts(jai,[1.2,-6.2],ang([1.2,-6.2],[.6,-13]));puts(ahli,[-2.2,-6.6],ang([-2.2,-6.6],[.6,-13]));for(const o of[player,jai,ahli])o.look2=botak;atas(.6);botak.life.inj=.8;act(botak,'takut',{from:1,rate:1.1});senjataKe={o:botak,p:()=>[botak.pos.x-1,K.BUMBUNG+.4,-12]}}},
  {d:2.6,line:['Along','Dua kali? Botak kena sekali je.'],s:{a:[1.2,1.3,-9.4],b:[1.35,1.3,-9.1],l:[2.4,1.5,-6.6],fov:36},on(){player.mark={x:2.4,z:-6.7,go:0,face:ang([2.4,-6.7],[.6,-13])}},at:[[1.7,()=>{const e=arms.find(e=>e.nama==='botol'&&e.st==='simpan');diri(player);if(e){items.take(e,player);e.g.visible=true;player.set('throw',{h:{clip:'throw',t:.37,from:.04,rate:1.2},tg:null,aim:player.yaw});player.play('throw',1.2,.04)}}]]},
  {d:1.5,s:{a:[2.4,6.2,-9.8],b:[2.2,6.3,-10],l:[.5,7.5,-13.7],fov:40},on(){K.pistol.visible=false;senjataKe=null;act(botak,'hith',{rate:.8});botak.life.knock(V(0,0,-1),5,true);snd.play('gl',1);snd.play('ph',1);const e=arms.find(e=>e.nama==='botol'&&e.st==='simpan');if(e){e.st='air';e.pos.set(botak.pos.x,K.BUMBUNG+1.6,K.ZB+.2);items.smash(e);e.st='simpan'}},at:[[.8,()=>{botak.jolt.set(0,0,2)}]]},
  {d:2.5,line:['Taukeh','AAAAAH!'],s:{a:[1.3,.8,-7.4],b:[1.1,.8,-7.8],l:[.4,6.3,-13],m:[.3,1.0,-11.2],fov:52},on(){const o=botak;o.baring=true;o.pose=null;o.pos.set(.6,K.BUMBUNG+.1,K.ZB+.35);o.force('fall',{clip:'fallb',from:null,lie:0,air:1,dmg:0,toss:0,hit:new Set});o.yaw=PI;o.play('fallb',.55,.1);o.vy=1.6;o.kb.set(0,0,1.75);for(const m of o.mesh)m[2].visible=m[1].visible;snd.play('wh',1)},each(c){const o=botak;if(o.d.air&&o.pos.y<2.6&&!cut.kain){cut.kain=1;o.vy=.4;snd.play('wk',1);snd.play('dp',1);cm.kick.set(0,.04,0)}if(!o.d.air&&!cut.bum){cut.bum=1;snd.play('sl',1.3);snd.play('dp',1);cm.kick.set(0,-.07,.03)}}}];
 // --- wang, dan Jai dengan Along
 const TB=[.45,-11.1],wang=o=>{money.visible=true;money.by=o};
 const AKHIR=[
  {d:3.4,set:'dataran',line:['Taukeh','Ambik... ambiklah duit tu...'],s:{a:[2.1,1.15,-9.7],b:[1.8,1.05,-9.9],l:[.4,.45,-11.2],fov:38},on(){foe5();K.pistol.visible=false;senjataKe=null;if(botak.look)dress(botak,'tauke');puts(botak,TB,0);baring(botak);puts(jai,[-.75,-9.9],0);puts(player,[.9,-8.9],PI);puts(ahli,[2.2,-9.6],PI+.8);puts(ahli2,[0,30],0,false);jai.mark={x:-.75,z:-9.9,go:0,face:ang([-.75,-9.9],TB)};for(const o of[jai,player,ahli])o.look2=botak}},
  {d:4.2,line:['Jai','Ini hutang Samad. Ini bunga dia, untuk pisau tadi.'],s:{a:[1.5,1.2,-9.3],b:[1.2,1.2,-9.5],l:[-.35,.95,-10.4],fov:38},on(){jai.pose=null;set(jai,[-.35,-10.35],ang([-.35,-10.35],TB));act(jai,'jongkok',{loop:true});wang(jai)},each(c){const k=ease((c-.4)/.6);give(jai,'R',c<1.4?[TB[0]-.25,.42,TB[1]+.45]:[-.02,.7,-10.66],k)},at:[[1.2,()=>{snd.play('ft',.8)}]]},
  {d:3.2,line:['Jai','Lepas ni Samad cakap bayar, kau bayar. Faham?'],s:{a:[1.3,.75,-11.9],b:[1.15,.8,-11.8],l:[-.45,1.3,-10.2],fov:42},on(){diri(jai);jai.mark={x:-.35,z:-10.35,go:0,face:ang([-.35,-10.35],TB)}},each(){give(jai,'R',[-.06,1.18,-10.66],1)}},
  {d:2.6,line:['Ahli geng','Aku ambik van dulu, bang.'],s:{a:[-.5,1.6,-8.2],b:[-.3,1.6,-8.0],l:[2.2,1.3,-9.4],fov:40},on(){ahli.look2=jai;money.visible=false},at:[[1.2,()=>{ahli.look2=null;goTo(ahli,[3.4,-2],0,.62)}]]},
  {d:3,line:['Along','Abang Botak macam mana?'],s:{a:[-.7,1.55,-9.6],b:[-.6,1.55,-9.45],l:[.85,1.5,-8.6],fov:34},on(){ahli.man.visible=false;puts(jai,[-.35,-8.9],ang([-.35,-8.9],[.85,-8.6]));puts(player,[.85,-8.6],ang([.85,-8.6],[-.35,-8.9]));player.look2=jai;jai.look2=player}},
  {d:3.4,line:['Jai','Dia tu liat. Pisau tu yang patut pergi klinik.'],s:{a:[1.25,1.55,-7.75],b:[1.1,1.55,-7.85],l:[-.4,1.5,-8.95],fov:34},on(){act(jai,'cakap',{from:.5,rate:1})}},
  {d:4,line:['Jai','Kau lari depan pistol. Lepas tu baling botol. Memang gila kau ni.'],s:{a:[.3,1.5,-6.5],b:[.28,1.48,-6.75],l:[.25,1.4,-8.8],fov:36},on(){diri(jai)}},
  {d:2.6,line:['Along','Abang ikut jugak.'],s:{a:[-.7,1.55,-9.6],b:[-.6,1.55,-9.45],l:[.85,1.5,-8.6],fov:32}},
  {d:4.6,line:['Jai','Itu yang aku pelik. Kau gila, aku pun layan.'],s:{a:[1.25,1.55,-7.75],b:[1.05,1.55,-7.9],l:[-.4,1.5,-8.95],fov:32},on(){act(jai,'angguk',{rate:.9})}},
  {d:4.2,line:['Jai','Kau malam ni bukan budak baru dah. Kau adik aku.'],s:{a:[.25,1.6,-6.6],b:[.25,1.55,-6.95],l:[.25,1.4,-8.8],fov:34},on(){diri(jai);puts(jai,[-.02,-8.75],ang([-.02,-8.75],[.85,-8.6]));jai.look2=player;player.look2=jai;act(jai,'tepuk',{rate:.85})},at:[[1.2,()=>snd.play('gr',.4)]]},
  {d:3,line:['Along','...Baik, bang.'],s:{a:[-.55,1.55,-9.5],b:[-.45,1.55,-9.35],l:[.85,1.5,-8.6],fov:30},at:[[.7,()=>act(player,'angguk',{rate:1})]]},
  {d:4.6,line:['Jai','Jom balik. Samad tunggu. Lepas tu aku belanja kau makan.'],s:{a:[.2,1.25,-11.4],b:[.2,1.5,-11.0],l:[.1,1.3,-3],m:[.1,1.5,-1],fov:42},on(){akhir()}}];
 // Jai dan Along berjalan pulang bahu ke bahu; taukeh terbaring di belakang
 function akhir(){foe5();puts(ahli,[0,30],0,false);puts(ahli2,[0,30],0,false);dress(botak,'tauke');puts(botak,TB,0);baring(botak);K.pistol.visible=K.pisau.visible=false;senjataKe=null;puts(player,[.5,-7.6],0);puts(jai,[-.28,-7.65],0);goTo(player,[.7,14],0,.42);goTo(jai,[-.1,14],0,.42);player.look2=jai;jai.look2=player}
 const jerk=k=>{const o=rivals[0];o.jolt.set(rnd(-.3,.3),0,-1.7*k);o.life.knock(V(0,0,-1),1.8);botak.jolt.set(0,0,-.5*k);snd.play('gr',1)};
 // tangan ke satu titik: dikira selepas animasi, lihat view()
 const give=(o,side,p,w)=>{o.hands0={side,p:V(...p),w}};
 const _q=new THREE.Quaternion,_p=new THREE.Quaternion,_o=new THREE.Quaternion,at=(b,v)=>v.setFromMatrixPosition(b.matrixWorld),turn=(b,q)=>{b.parent.getWorldQuaternion(_p);_o.copy(_p).invert().multiply(q).multiply(_p);b.quaternion.premultiply(_o);b.updateMatrixWorld(true)},e1=V(),e2=V(),e3=V(),e4=V(),e5=V();
 function arm2(o){const h=o.hands0;if(!h||h.w<.01)return;const k=h.side,A=o.b[k+'_UpperArm'],B=o.b[k+'_Forearm'],C=o.b[k+'_Hand'];at(A,e1);at(B,e2);at(C,e3);const a=e1.distanceTo(e2),b=e2.distanceTo(e3),tg=e4.copy(e3).lerp(h.p,h.w),d=clamp(e1.distanceTo(tg),.05,(a+b)*.99),dir=e5.copy(tg).sub(e1).normalize(),x=(a*a+d*d-b*b)/(2*d),y=Math.sqrt(Math.max(0,a*a-x*x)),s=k==='R'?-1:1,pole=V(Math.cos(o.yaw)*s*.5,-1,-Math.sin(o.yaw)*s*.5);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  const el=V().copy(e1).addScaledVector(dir,x).addScaledVector(pole,y),end=V().copy(e1).addScaledVector(dir,d);turn(A,_q.setFromUnitVectors(e2.sub(e1).normalize(),V().copy(el).sub(e1).normalize()));at(B,e2);at(C,e3);turn(B,_q.setFromUnitVectors(e3.sub(e2).normalize(),end.sub(e2).normalize()))}

 // ---------- susunan orang
 const ours=n=>{const L=n===4?MISI2.office:MISI2.line[n-1];hero.forEach((o,i)=>{const hp=o.hp,r=o.rage;puts(o,L.us[i],L.yaw);o.hp=clamp(hp+(o.isP?MISI2.heal:60),o.isP?1:60,100);if(o.isP)o.rage=r})};
 const bodies=()=>rivals.forEach((o,i)=>{if(i<4){dress(o,MISI2.waves[2].looks[i]);puts(o,[[3.4,.6],[4.9,-1.4],[-3.9,.9],[2.2,-3.7]][i],i*1.7);o.force('fall',{clip:'ko',ko:true,lie:1,boom:1});o.play('ko',1,1.2);o.pose=null;o.one.time=o.one.getClip().duration-.05}else o.man.visible=false});
 // lawan untuk gelombang n. Yang lebih disembunyikan, jadi tiada salinan berganda
 function foe(n,vis=true){wave=n;stage.classList.toggle('pej',n===4);const c=cfg(),L=n===4?MISI2.office:MISI2.line[n-1];allyKo=0;down=-1;for(const e of arms)hide(e);rivals.forEach((o,i)=>{const k=c.looks[i];if(k)dress(o,k);puts(o,k?L.them[i]:[0,0],0,!!k&&vis);if(k)o.yaw=o.to(player);o.vs=player;o.mark=null})}
 const arm=(o,i)=>{const e=arms[i];hide(e);e.uses=e.k.uses;e.st='floor';items.take(e,o);e.g.visible=true;o.batW=0};
 // mula satu gelombang. reset: dari tempat mula (langkau, RETRY atau Sambung)
 function fight(n,reset){endCut();const c=n===4?MISI2.boss:MISI2.waves[n-1],where=n===4?'pejabat':'dalam';if(place0?.name!==where)to(where);wave=n;
  Object.assign(CROWD,keep.crowd,c.crowd);for(const k in ROLES)ROLES[k].block=keep.block[k]*c.block;buffer.length=0;inp.block=false;van.visible=cigar.visible=phone.visible=money.visible=false;for(const d in place0.doors){const x=place0.doors[d];if(reset)x.k=0;door(d,0)}dress(ahli2,'ahli');
  if(reset){ours(n);foe(n);if(c.arms)c.arms.forEach((_,i)=>arm(rivals[i],i));if(n<4)floorItems()}
  else{const L=n===4?MISI2.office:MISI2.line[n-1];rivals.forEach((o,i)=>{if(!c.looks[i]){o.man.visible=false;return}if(o.st!=='move'){o.stopOne();o.force('move')}if(n===2&&o.pos.z<-6.3||n===3&&o.pos.x>9.8||n===4)set(o,L.them[i],0);o.yaw=o.to(player)});if(n===1){ours(1);floorItems()}}
  plan(false);for(const o of all){o.ai=null;o.duelB=null;o.stop=0;o.inv=o.rival?0:.5}player.rageT=0;director.reset([.1,.6]);gang.t=0;for(const o of rivals)o.vs=null;player.stam=100;song.set(n===3?null:n===4?[170,.4]:[720,.34]);if(n===3)place0.tvs=1;
  cm.yaw=player.yaw+PI;cm.dist=CAM.near;cm.out=0;cm.rate=0;aim();if(reset||n===1){blend=0;cam.fov=CAM.fov;cam.updateProjectionMatrix()}else{blend=1;from={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov}}
  end.hidden=true;end.className='';st='fight';t=0;store({cp:n});snd.play('wd',.4);say(n===4?'Taukeh kelab':'Gelombang '+n,1.6);count()}
 function count(){const l=cfg().looks.length,n=rivals.slice(0,l).filter(o=>o.hp<=0).length;if(n!==down){down=n;mob.innerHTML=office()?'<b>Selesaikan dengan taukeh</b>':`Gelombang ${wave}/3: <b>${n}/${l}</b>`}return n>=l}
 function won(){st='win';t=0;director.tokens.releaseAll();buffer.length=0;inp.block=false;for(const o of hero)o.release()}
 const NEXT=[null,()=>run(T2,s=>fight(2,s)),()=>run(T3,s=>fight(3,s)),()=>run([...LAST,...BOSS],s=>fight(4,s)),()=>run([...TIKAM,...MASUK[5]],()=>K.mula(5))];
 const TAMAT={5:()=>run(MASUK[6],()=>K.mula(6)),6:()=>run(MASUK[7],()=>K.mula(7)),7:()=>run(MASUK[8],()=>K.mula(8)),8:()=>run(MASUK[9],()=>K.mula(9)),9:()=>run([...JATUH,...AKHIR],()=>complete())};
 function complete(){thaw();K.buang();K.bersih();if(place0.name!=='dataran')to('dataran');sub.textContent='';stage.classList.add('cut');$('m2skip').style.display='none';st='done';t=0;store({cp:0,done:true});money.visible=false;akhir();cut={t:0,k:0,list:[{d:1e9,s:{...AKHIR.at(-1).s,over:30}}]};beat=0;
  panel('win','MISSION COMPLETE','SETTLE THE DEBT',[['Teruskan',()=>{fadeTo(()=>{quit();if(m1?.save)m1.resume();else goHome()})}]]);snd.play('sl',.8);snd.play('dp',.7)}
 function over(){st='over';panel('over',M3?.kalah||'GAME OVER','',[['RETRY',()=>{end.hidden=true;st='wait';fadeTo(()=>{for(const o of hero)o.hp=100;player.rage=0;wave>4?K.mula(wave,true):fight(wave,true);for(const o of hero)o.hp=100})}],['MAIN MENU',()=>{quit();goHome()}]])}
 function panel(cls,h,s,bs){end.className=cls;end.children[0].textContent=h;end.children[1].textContent=s;end.children[1].hidden=!s;const box=end.children[2];box.textContent='';for(const[n,f]of bs){const b=document.createElement('button');b.className='go';b.textContent=n;b.onclick=()=>{snd.play('wd',.6);f()};box.append(b)}end.hidden=false;box.firstChild.focus({preventScroll:true})}
 function start(cp=0){if(active())return;if(m1?.active)m1.quit();attach();song.start();play();blk.style.opacity=1;player.rage=0;for(const o of hero)o.hp=100;if(cp>0){cp>4?K.mula(cp,true):fight(cp,true);fade={t:.1,f:null}}else{to('bilik');fade={t:0,f:null};run([...INTRO],()=>{fight(1,true)})}}
 function quit(){if(active()||keep){detach();M3?.keluar?.();K=K2;M3=null}}

 // ---------- phone perlahan: jika purata melebihi 40 ms sebingkai, buang bayang watak (kecuali Along) dan kabus
 function lighten(k){lite=k;for(const o of all)for(const m of o.mesh)m[2].material===shadowMat&&(m[2].layers.mask=k&&o!==player?0:1);for(const m of place0?.mist||[])m.visible=!k}
 function meter(){const n=performance.now(),d=n-lastDraw;if(d<4)return;lastDraw=n;if(d>250)return;slow+=(d-slow)*.02;if(!lite&&t>4&&slow>40)lighten(1)}

 // ---------- dipanggil pada mula setiap langkah game. true = game berhenti
 function tick(dt){if(!active()){near();return false}t+=dt;song.poll();
  if(fade){fade.t+=dt;blk.style.opacity=clamp(fade.f?fade.t/.28:1-fade.t/.4,0,1);if(fade.f&&fade.t>=.3){const f=fade.f;fade.f=null;fade.t=0;f()}else if(!fade.f&&fade.t>=.4){fade=null;blk.style.opacity=0}if(!active())return true}
  if(st==='over'||st==='wait')return true;
  if(scripted()){buffer.length=0;inp.x=inp.y=0;inp.block=false;for(const o of all)o.life.idleT=3}
  if(st==='cut'){if(press!=null&&!fade?.f){hold+=dt;if(hold>=MISI2.hold)skip()}else hold=Math.max(0,hold-dt*4);tap-=dt;hint.classList.toggle('on',press!=null||tap>0);hint.firstChild.style.setProperty('--h',clamp(hold/MISI2.hold,0,1));
   if(st!=='cut')return false;if(frozen>0){frozen-=dt;cam.position.addScaledVector(V(0,0,-1).applyQuaternion(cam.quaternion),dt*.03);cam.updateMatrixWorld();if(frozen<=0)nextBeat();return true}
   cut.t+=dt;const b=cut.list[beat];if(!b)return false;while(b.at&&cut.i<b.at.length&&cut.t>=b.at[cut.i][0])b.at[cut.i++][1]();b.each?.(Math.min(cut.t,b.d+.4));if(cut.t>=b.d&&!fade?.f)nextBeat()}
  else if(st==='done')cut&&(cut.t+=dt);
  else if(st==='lari'||st==='tembak'){if(player.hp<=0){st='dying';t=0;player.loncat=null;delete player.walls;director.tokens.releaseAll();for(const o of rivals)if(o.st==='hold'||o.held)o.release()}else K.tick(dt)}
  else if(st==='fight'){if(t>1.3&&place0.gate)for(const k in place0.gate)if(place0.doors[k].to&&!all.some(o=>o.man.visible&&(o.pos.z<-6.6||o.pos.x>10.1))){door(k,0);plan(false)}
   if(count())won();else if(player.hp<=0){st='dying';t=0;director.tokens.releaseAll();for(const o of rivals)if(o.st==='hold'||o.held)o.release()}}
  else if(st==='win'){if(wave>4){if(!fade?.f)fadeTo(()=>{K.buang();K.bersih();(M3?M3.tamat:TAMAT)[wave]()})}else if(t>1.5&&!fade?.f)fadeTo(NEXT[wave])}
  else if(st==='dying'&&t>1.1){over();return true}
  return false}
 // di Jalan Petaling: butang mula bila Along berdiri di markas
 let shown=false;function near(){const p=m1?.MISI.markas.at,di=!!m1&&m1.state==='roam'&&m1.save?.at==='markas'&&!g.home.on&&Math.hypot(player.pos.x-p[0],player.pos.z-p[1])<m1.MISI.markas.reach+.9,on=di&&!luar3?.(di);if(!di)luar3?.(false);if(on!==shown){shown=on;$('m2go').hidden=!on;$('m2go').textContent=save.done?'Ulang misi 2':save.cp?'Sambung misi 2':'Mula misi 2'}}
 const look=V(),hv=V(),f1=V(),f2=V(),m4=new THREE.Matrix4;
 function view(dt){if(!active())return;meter();const cutting=st==='cut'||st==='done';
  if(cutting&&cut){const b=cut.list[beat];if(!b?.s&&shot){cam.position.copy(shot.p).addScaledVector(hv.set(0,0,-1).applyQuaternion(shot.q),(MISI2.card-frozen)*.03);cam.quaternion.copy(shot.q);cam.fov=shot.f;cam.updateProjectionMatrix()}else if(b?.s){const s=b.s;let fov=s.fov;if(s.f){const q=s.f(cut.t);cam.position.set(...q.p);look.set(...q.l);fov=q.fov}else{const k=s.over?ease(cut.t/s.over):ease(cut.t/b.d*.86+.07);cam.position.fromArray(s.a).lerp(hv.fromArray(s.b),k);look.fromArray(s.l).lerp(hv.fromArray(s.m||s.l),k)}cam.lookAt(look);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}shot={p:cam.position.clone(),q:cam.quaternion.clone(),f:fov}}for(const o of all)o.ring.visible=false}
  else if(blend>0){blend-=dt;const k=ease(1-blend),p=cam.position.clone(),q=cam.quaternion.clone();cam.position.lerpVectors(from.p,p,k);cam.quaternion.slerpQuaternions(from.q,q,k);cam.fov=from.f+(CAM.fov-from.f)*k;cam.updateProjectionMatrix()}
  if(st==='win'&&office())for(const o of all)o.ring.visible=false;
  K.view(dt);cam.updateMatrixWorld();K2.panduan.gambar(dt);for(const o of all)if(o.hands0&&o.man.visible&&!(st==='tembak'&&o===botak))arm2(o);if(scripted()&&senjataKe)for(const m of[K.pisau,K.pistol])if(m.visible)K.pegang(m,senjataKe.o,V(...senjataKe.p()));
  if(cigar.visible){const h=ahli2.b;at(h.R_Finger1,f1);at(h.R_Finger2,f2);const root=at(h.R_Hand,e1),out=f1.clone().add(f2).multiplyScalar(.5).sub(root).normalize(),ax=f1.clone().sub(f2).normalize(),n=ax.cross(out).normalize();cigar.position.copy(root).addScaledVector(out,.13);cigar.quaternion.setFromUnitVectors(hv.set(0,1,0),n.multiplyScalar(-.75).addScaledVector(out,.65).normalize());cigar.updateMatrixWorld(true);ember.material.color.setRGB(1,.3+.15*Math.sin(t*3),.08);
   puffT-=dt;if(puffT<0){puffT=.28;const s=smoke.find(s=>!s.visible);if(s){s.visible=true;s.t=0;ember.getWorldPosition(s.position);s.dx=rnd(-.05,.05)}}}
  for(const s of smoke)if(s.visible){s.t+=dt;s.position.y+=dt*.2;s.position.x+=dt*(s.dx+Math.sin(s.t*3)*.05);s.scale.setScalar(.03+s.t*.09);s.material.opacity=.34*(1-s.t/2.4);if(s.t>2.4)s.visible=false}
  if(money.visible&&money.by){const h=money.by.b;at(h.R_Hand,e1);at(h.R_Finger2,f2).sub(e1).normalize();money.position.copy(e1).addScaledVector(f2,.12);const y=at(h.R_Finger1,f1).sub(at(h.R_Finger4,e2)).normalize(),z=e3.crossVectors(f2,y).normalize();y.crossVectors(z,f2);money.quaternion.setFromRotationMatrix(m4.makeBasis(f2.clone(),z,y.clone().negate()));money.updateMatrixWorld(true)}
  if(phone.visible){const h=rivals[4].b;at(h.R_Hand,e1);at(h.Head,e2);phone.position.copy(e1).lerp(e2,.3);phone.position.y=e2.y+.03;phone.lookAt(e2.x,phone.position.y,e2.z);phone.updateMatrixWorld(true)}
  place0.tick(dt);place0.view(cam,player.pos,!cutting)}

 // ---------- sentuhan, papan kekunci, menu
 const sk=$('m2skip');sk.addEventListener('pointerdown',e=>{e.preventDefault();if(press!=null)return;press=e.pointerId;hold=0;try{sk.setPointerCapture(e.pointerId)}catch{}});for(const n of['pointerup','pointercancel','lostpointercapture'])sk.addEventListener(n,e=>{if(e.pointerId===press){press=null;tap=1}});addEventListener('blur',()=>press=null);
 addEventListener('keydown',e=>{if(!active()||g.home.on)return;if(/^Digit/.test(e.code)){e.stopImmediatePropagation();return}if(st==='cut'&&/^(Space|Enter)$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){press='kb';hold=0}}},true);addEventListener('keyup',e=>{if(press==='kb'&&/^(Space|Enter)$/.test(e.code)){press=null;tap=1}},true);
 $('hm2').addEventListener('click',quit);$('m1').insertAdjacentHTML('afterend','<button class="go" id="m2">2. Settle the Debt<small></small></button><button class="opt" id="m2new" hidden>Misi 2 dari mula</button>');
 $('m2').onclick=()=>start(save.cp);$('m2new').onclick=()=>start(0);$('m2go').onclick=()=>{$('m2go').hidden=true;shown=false;start(save.done?0:save.cp)};
 const open=()=>m1?.save?.at==='markas'||save.done||save.cp>0||!!window.__bukaMisi2;
 const H={rupa:w2.looks,renderer,peta:n=>w2.looks[n].sheet||sheet,relight,shape,klip:clips,clean,scene,cam,cm,player,mates,rivals,items,snd,say,gang,director,buffer,inp,puts,set,goTo,act,arm,dress,foe,hide,give,door,run,fadeTo,to,plan,F,song,MISI2,ang,stage,root,mob,cfg:null,hero:()=>hero,arms:()=>arms,lantai:floorItems,lengan:arm2,sifarAlly:()=>{allyKo=0},
  atur:c=>{Object.assign(CROWD,keep.crowd,c.crowd);for(const k in ROLES)ROLES[k].block=keep.block[k]*c.block},masuk:()=>{endCut();stage.classList.remove('pej');van.visible=cigar.visible=phone.visible=money.visible=false;senjataKe=null},
  mulaMain(n){plan(false);for(const o of all){o.ai=null;o.duelB=null;o.stop=0;o.inv=o.rival?0:.5}player.rageT=0;player.stam=100;director.reset([.1,.6]);gang.t=0;buffer.length=0;inp.block=false;cm.yaw=0;cm.dist=CAM.near;cm.out=1;cm.rate=0;aim();blend=0;cam.fov=CAM.fov;cam.updateProjectionMatrix();end.hidden=true;end.className='';st=n;t=0;store({cp:wave})},
  tamatTempat(){st='win';t=0;buffer.length=0;inp.block=false;player.release()},
  get st(){return st},get t(){return t},get wave(){return wave},set wave(v){wave=v},get place(){return place0?.name},get tempat(){return place0}};
 const K2=kejar(H);let K=K2,M3=null,luar3=null;
 // misi lain meminjam enjin ini. m: {K, store(o), tamat{gelombang:fn}, kalah, mula(cp)}. Gelombangnya mesti bermula dari 11
 function mulaLuar(m,cp){if(active())return;if(m1?.active)m1.quit();M3=m;K=m.K;attach();song.start();play();blk.style.opacity=1;player.rage=0;for(const o of hero)o.hp=100;fade={t:cp?.1:0,f:null};m.mula(cp)}
 function habis(judul,anak,shot,on){thaw();K.buang();K.bersih();sari(sub);stage.classList.add('cut');$('m2skip').style.display='none';st='done';t=0;on();cut={t:0,k:0,list:[{d:1e9,s:{...shot,over:30}}]};beat=0;panel('win',judul,anak,[['Teruskan',()=>fadeTo(()=>{quit();if(m1?.save)m1.resume();else goHome()})]]);snd.play('sl',.8);snd.play('dp',.7)}
 const watakLuar=(w,s)=>{s.flipY=false;s.generateMipmaps=true;s.minFilter=THREE.LinearMipmapNearestFilter;for(const n in w.looks){w.looks[n].sheet=s;w2.looks[n]=w.looks[n];LOOK.push(n)}};
 function badge(){const b=$('m2');if(!b)return;b.disabled=!open();b.querySelector('small').textContent=!open()?'Sampai ke markas dahulu':save.cp?'Sambung: '+(save.cp>4?namaCp(save.cp):save.cp===4?'pejabat taukeh':'gelombang '+save.cp):save.done?'Selesai ✓':'Belum selesai';$('m2new').hidden=!save.cp}badge();$('gomis').addEventListener('click',badge);
 return{K2,H,mulaLuar,habis,watakLuar,kad:{cigar,money,phone,van},baring,rebah,diri,set luar3(f){const lama=luar3;luar3=lama?d=>{const a=f(d),b=lama(d&&!a);return a||b}:f},get luar(){return M3},open,g,dress,fight,start,quit,tick,view,skip,to,run,MISI2,hero:()=>hero,song,get active(){return active()},get state(){return st},get beat(){return beat},get wave(){return wave},tamat:()=>{H.tamatTempat()},get place(){return place0?.name},get tempat(){return place0},get frozen(){return frozen>0},get save(){return save},get allyKo(){return allyKo},get lite(){return lite},lighten,get cut(){return cut},K,CUTS:{INTRO,T2,T3,LAST,BOSS,TIKAM,M5:MASUK[5],M6:MASUK[6],M7:MASUK[7],M8:MASUK[8],M9:MASUK[9],JATUH,AKHIR}}}
