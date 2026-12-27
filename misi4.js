// Misi 04: Malam Pengisytiharan. Ucapan Samad di Tapak Perhimpunan > serbuan polis > Lorong Servis > Belakang Kedai (Lipan Bara) > Jalan Lama
// (lori sampah The Crow) > Celah Rumah Kedai > Flat Seri Perdana dan Atap Rumah Kedai (kamera sisi) > Jalan Raya Timur (Sun, kemudian geng Mat Moto) > tamat.
// Fail ini hanya cerita dan permainan misi 4. Enjin (cutscene, lawan, HUD, checkpoint) dipinjam dari misi2.js melalui M.mulaLuar, sama seperti misi3.js.
// Tempat: tempat4.js. Lori, motor, kereta polis: kenderaan.js. Orang ramai: ramai.js. Penunggang motor: penunggang.js. Simpanan: localStorage 'serigala-misi-4'.
import * as THREE from 'three';
import {PETAK} from './tempat4.js';
import {MOVE,CAM} from './tuning.js';
import * as area from './kawasan.js';
import {ramai} from './ramai.js';
import {kecoh} from './kecoh.js';
import {lori,LORI,motor,kereta,barang,silau,helmet,bunyiEnjin,hon,tepuk,cicit} from './kenderaan.js';
import {penunggang} from './penunggang.js';
import {tangkap} from './tangkap.js';

// ---------- nama dan warna geng. Tukar di sini sahaja: sarikata, HUD dan pakaian ikut
export const GENG={
 lipan:{nama:'Lipan Bara',ketua:'Ketua Lipan Bara',cat:[[3,18,8],[70,245,105]],rupa:{lipan1:['samseng1',1,2],lipan2:['samseng2',0,3],lipan3:['bouncer2',0,2],lipanK:['ahli',0,1]}},
 moto:{nama:'Mat Moto',cat:[[8,26,84],[64,138,255]],rupa:{moto1:['ahli',0,1],moto2:['bouncer1',1,1],moto3:['samseng2',0,3]}}};
// ---------- nombor untuk dilaras. Masa dalam saat, jarak dalam meter
export const MISI4={
 // gerak perlahan sebelum lompat/tunduk (1 = laju biasa): putih = sedia, hijau = tekan sekarang, sudah = butang sudah ditekan
 lambat:{jarak:4.2,putih:.45,hijau:.28,sudah:.7,maks:3.8},
 lari:4.3,pulih:15,orang:230,
 polis:{takes:1.5,power:.7,block:.6,ally:3,serentak:4,ganti:2.2,tumbang:[5,6],crowd:{tokens:n=>n>=3?2:1,breather:[.3,.7],cool:[.9,1.8],calm:[.2,.8],radius:2.75,warnLight:.32,warnHeavy:.55,warnGrab:.52}},
 // gelut: tetingkap setiap anak panah, silap yang dibenarkan, rehat sebelum boleh dipegang lagi
 gelut:{masa:1.5,mula:2.3,silap:3,rehat:4.2,rehatLawan:9,urutan:[['kiri','kanan','atas'],['kanan','bawah','kiri'],['atas','kiri','bawah','kanan'],['kiri','bawah','kanan','atas']]},
 // pengejar: kejar = laju bila sudah dekat, dekat = jarak orang pertama di belakang Along, selang = jarak antara mereka,
 // pecut = berapa kali ganda laju bila tertinggal jauh (tiada lagi yang dipindahkan atau ghaib), jeda = nafas selepas kena sekali
 servis:{kejar:4.12,dekat:2.0,selang:1.45,pecut:1.34,jeda:2.4,ramai:4},
 // buru: `serang` orang mengejar terus, yang lain memintas di depan dan di sisi pada jarak `kepung`; `ruang` = jarak sesama polis
 buru:{laju:1.06,sela:1.26,tangkap:1.2,serang:2,kepung:2.7,ruang:1.7},
 lipan:{looks:['lipanK','lipan1','lipan2','lipan3','lipan1'],arms:[null,'kayu',null,'paip'], // barisan dalam cutscene
  // setiap gelombang: [rupa, senjata]. Gelombang seterusnya masuk bila tinggal `sisa` orang
  gelombang:[[['lipan1','kayu'],['lipan2'],['lipan3','paip'],['lipan1']],[['lipan2'],['lipan3','kiu'],['lipan1'],['lipan2','botol']],[['lipan3','kayu'],['lipan1'],['lipan2','paip'],['lipan3'],['lipan1','botol']]],sisa:1,
  diri:[[10.4,-46.7],[10.6,-48.8],[14.2,-47.0],[14.8,-48.6]],masuk:[[-.7,-33],[.7,-34.2],[-.6,-35.6],[.6,-31.6],[0,-30]],takes:1.55,power:.72,block:.6,ally:4,tolak:6,crowd:{tokens:n=>n>=3?2:1,breather:[.6,1.2],cool:[1.5,2.6],warnLight:.32,warnHeavy:.6,warnGrab:.55}},
 // lori: jarak lori di belakang, laju lari. rempuh: amaran sebelum lori menerpa. Kena apa, hilang berapa nyawa
 lori:{lari:5.3,jarak:5.4,amaran:1.35,botol:16,kaca:8,halang:10,rempuh:34,ayun:.62,terbang:1.05,serpih:5,
  // [jarak dari mula, [x, benda] ...]. Satu tong dahulu, kemudian dua dan tiga serentak; sentiasa ada satu lorong kosong
  jalan:[[34,[0,'tong']],[48,[-1.8,'tong']],[62,[1.8,'tong']],[70,[0,'papan']],[80,[-2.7,'tong'],[0.9,'tong']],[94,[-0.9,'tong'],[2.7,'tong']],[108,[-2.7,'tong'],[2.7,'tong']],[134,[0,'basah']],[146,[-2.7,'tong'],[-0.9,'tong'],[0.9,'tong']],[160,[-0.9,'tong'],[0.9,'tong'],[2.7,'tong']],[174,[-2.7,'tong'],[0.9,'tong'],[2.7,'tong']],[186,[-2.7,'tong'],[-0.9,'tong'],[2.7,'tong']],[196,[0,'papan']],[218,[-2.7,'tong'],[-0.9,'tong'],[0.9,'tong']],[229,[0,'papan']],[240,[-0.9,'tong'],[0.9,'tong'],[2.7,'tong']],[249,[-2.7,'tong'],[-0.9,'tong'],[2.7,'tong']],[274,[-2.7,'tong'],[-0.9,'tong'],[0.9,'tong']],[286,[-0.9,'tong'],[0.9,'tong'],[2.7,'tong']],[297,[-2.7,'tong'],[-0.9,'tong'],[0.9,'tong']]],
  rempuhan:[118,201,257],semak:148},
 celah:{lari:4.5,kejar:4.05,dekat:2.3,selang:1.35,pecut:1.32,jeda:1.8,pukul:12},
 sisi:{lari:4.9,kejar:4.35,dekat:2.6,selang:1.3,pecut:1.3,jarak:4.4,lompat:5.3,graviti:13,luncur:.8,langgar:8,jatuh:22,pukul:14}};
const NAMA={21:'serbuan polis',22:'Lorong Servis',23:'Belakang Kedai',24:'lari dari Lipan Bara',25:'lori sampah',26:'Celah Rumah Kedai',27:'koridor flat',28:'atap rumah kedai'};
const BABAK=Object.keys(NAMA).map(Number);

const CSS=`.m4b{position:absolute;right:34px;bottom:46px;width:124px;height:124px;border-radius:50%;background:#e0a020;color:#140c06;font-weight:700;font-size:22px;padding:0;pointer-events:auto;box-shadow:inset 0 0 0 4px #0005,0 0 18px #0008;touch-action:none}.m4b:active{transform:scale(.93);filter:brightness(1.25)}.m4b[hidden],.cut .m4b{display:none!important}#m4aksi2{right:172px;bottom:22px;width:104px;height:104px;font-size:19px;background:#c9b48a}
#stage.aksi4 #act,#stage.lari4 #act,#stage.mis.mis2.aksi4:not(.cut):not(.pej) #ord:not([hidden]),#stage.mis.mis2.lari4:not(.cut):not(.pej) #ord:not([hidden]){display:none!important}
#m4panah{position:absolute;left:0;top:0;width:min(36vmin,150px);aspect-ratio:1;pointer-events:none;filter:drop-shadow(0 3px 8px #000)}#m4panah[hidden],.cut #m4panah{display:none}#m4panah.sisi{width:min(29vmin,120px)}#m4panah svg{width:100%;height:100%;overflow:visible}#m4panah.betul #m4an,#m4panah.sedia #m4an{fill:#55e23c}#m4panah.salah #m4an{fill:#e2331c}#m4panah.salah svg{animation:m4g .22s 2}@keyframes m4g{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
#m4arah{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);font-weight:700;font-size:clamp(17px,4.8vmin,24px);color:#fff;text-shadow:0 0 4px #000,0 2px 3px #000,0 0 12px #000;white-space:nowrap;text-align:center}.m4pn #m2bark{top:3%}.m4dua #m4arah{left:44%}#m4arah:empty,.cut #m4arah{display:none}#m4arah b{color:#ffc227}#m4arah i{display:inline-block;width:15px;height:15px;margin:0 3px;border-radius:50%;border:2px solid #fff;vertical-align:-2px}#m4arah i.k{background:#e2331c}
#m4{height:58px;padding-left:18px}#m4:disabled{color:#e6d6acb0;cursor:default;background:#140d0acc;border-color:#6d3a1c}#home #m4new{height:44px;background:#140d0acc}#m4new[hidden]{display:none}
#m4go{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:2;height:56px;border-left:0;border-bottom:4px solid #ffb347;text-align:center}#m4go[hidden]{display:none}
@media (max-height:460px){#home #hmis:not([hidden]){gap:3px 8px}#home #hmis .go{height:47px}#home #hmis .opt{height:38px}}
@media (prefers-reduced-motion:reduce){#m4panah.salah svg{animation:none}}`;

export async function createMission4(M3){
 const M=M3.M,{H,K2}=M,{scene,cam,cm,player,rivals,items,snd,say,buffer,inp,puts,set,goTo,act,dress,hide,run,to,song,ang,stage,root,mob}=H,{diri}=M;
 const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{clamp,damp,lerp}=THREE.MathUtils,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),pilih=l=>l[Math.random()*l.length|0],ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},wrap=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI,jarak=(o,p)=>Math.hypot(o.pos.x-p[0],o.pos.z-p[1]);
 // slot kelima dipakai Samad, kemudian Sun
 const jai=()=>H.hero()[1],zali=()=>H.hero()[2],botak=()=>H.hero()[3],bos=()=>H.hero()[4],kawan3=()=>H.hero().slice(1,4),semua=()=>[...H.hero(),...rivals],kata=K2.kata;
 // ---------- pakaian baru: warna baju pada gambar misi 2 ditukar sekali, kulit dan muka dikekalkan. Tiada muat turun
 function siapRupa(){for(const g of Object.values(GENG)){if(H.rupa[Object.keys(g.rupa)[0]])continue;const im=H.peta('ahli').image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const[a,b]=g.cat,looks={};
   for(const[n,[asal,kol,brs]]of Object.entries(g.rupa)){const w=im.width/4,h=im.height/4,D=x.getImageData(kol*w*2,brs*h,w,h),d=D.data;let puncak=1;for(let i=0;i<d.length;i+=4)puncak=Math.max(puncak,d[i]*.3+d[i+1]*.59+d[i+2]*.11);
    for(let i=0;i<d.length;i+=4){const r=d[i],G=d[i+1],B=d[i+2],mx=Math.max(r,G,B),mn=Math.min(r,G,B),s=(mx-mn)/(mx+.1);if(r>G&&G>B&&G/r>.42&&G/r<.88&&s>.2&&s<.78&&mx>46)continue;const l=Math.min(1,((r*.3+G*.59+B*.11)/255)**.62*1.12);for(let e=0;e<3;e++)d[i+e]=a[e]+(b[e]-a[e])*l}x.putImageData(D,kol*w*2,brs*h);looks[n]={...H.rupa[asal]}}
   M.watakLuar({looks},new THREE.CanvasTexture(c))}}

 // ---------- paparan
 {const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const d=document.createElement('div');d.innerHTML='<div id="m4panah" hidden><svg viewBox="-60 -60 120 120"><circle r="52" fill="#0c0908c8"/><circle id="m4cc" r="52" fill="none" stroke="#ffc227" stroke-width="8" stroke-dasharray="327" transform="rotate(-90)"/><path id="m4an" d="M0-40 34-4H14V36H-14V-4H-34Z" fill="#fff" stroke="#140c06" stroke-width="3" stroke-linejoin="round"/></svg></div><div id="m4arah" aria-live="polite"></div><button id="m4aksi" class="m4b" hidden></button><button id="m4aksi2" class="m4b" hidden></button>';root.append(...d.children)}
 const btn=$('m4aksi'),btn2=$('m4aksi2'),panahEl=$('m4panah'),cincinEl=$('m4cc'),anakEl=$('m4an'),arahEl=$('m4arah'),sirenEl=$('m3siren'),merah=$('m2kena');
 let label='',label2='',mobS='',mobB='',jauhT=0,arahS='';
 const butang=(t='',u='')=>{if(t!==label){label=t;btn.hidden=!t;btn.textContent=t}if(u!==label2){label2=u;btn2.hidden=!u;btn2.textContent=u}stage.classList.toggle('aksi4',!!(t||u));stage.classList.toggle('m4dua',!!u)},tulis=s=>{mobB=s},pesan=s=>{if(s!==arahS)arahEl.innerHTML=arahS=s||''};
 const tulisMob=()=>{const s=mobB&&mobB+(jauhT>1.5?`<br><b>▲ ${Math.round(jauhT)} m</b>`:'');if(s&&(s!==mobS||mob.innerHTML===''))mob.innerHTML=mobS=s};
 for(const[b,k]of[[btn,0],[btn2,1]]){b.addEventListener('pointerdown',e=>{e.preventDefault();aksi(k)});b.addEventListener('click',e=>{if(!e.detail)aksi(k)})}
 addEventListener('keydown',e=>{if(M.luar!==misi||e.repeat||!label)return;if(/^(Space|KeyJ|KeyL)$/.test(e.code))aksi(0);else if(e.code==='KeyK'&&label2)aksi(1)});
 const SUDUT={atas:0,kanan:90,bawah:180,kiri:270},kepala=V();
 // anak panah besar di sebelah kepala Along. baki 1..0 = masa yang tinggal
 function anakPanah(h,baki=1,o=player,sedia=false){panahEl.classList.toggle('sedia',sedia);panahEl.classList.toggle('sisi',cp>26);stage.classList.toggle('m4pn',!!h);if(!h){panahEl.hidden=true;return}panahEl.hidden=false;anakEl.setAttribute('transform',`rotate(${SUDUT[h]})`);cincinEl.setAttribute('stroke-dashoffset',327*(1-clamp(baki,0,1)));const w=stage.offsetWidth,t=stage.offsetHeight,s=panahEl.offsetWidth;kepala.set(o.pos.x,o.pos.y+2.15,o.pos.z).project(cam);const x=clamp((kepala.x*.5+.5)*w-s/2+(G||cm.buru&&cp<25||cp===26?w*.19:0),w*.2,w*.72),y=clamp((.5-kepala.y*.5)*t-s*1.12,t*.13,t*.42);panahEl.style.transform=`translate(${x|0}px,${y|0}px)`}

 // ---------- benda bantu
 const simpan=m=>{m.visible=false;m.frustumCulled=false;scene.add(m);return m},KUNING=0xffc860,rata=(p,c,o=.9)=>simpan(new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(p.map(q=>new THREE.Vector2(q[0],-q[1])))).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide})));
 const cincin=(a,b,c,o=.8)=>simpan(new THREE.Mesh(new THREE.RingGeometry(a,b,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false})));
 const tanda=cincin(.62,.78,KUNING),panah=rata([[0,.52],[.36,.02],[.14,.02],[.14,-.42],[-.14,-.42],[-.14,.02],[-.36,.02]],KUNING),jejak=Array.from({length:7},()=>rata([[0,.26],[.3,-.06],[.3,-.24],[0,.06],[-.3,-.24],[-.3,-.06]],KUNING)),penanda=simpan(new THREE.Mesh(new THREE.ConeGeometry(.17,.32,4).rotateX(PI),new THREE.MeshBasicMaterial({color:KUNING,transparent:true,opacity:.95,depthTest:false,depthWrite:false})));panah.renderOrder=3;penanda.renderOrder=9;
 const bulat=Array.from({length:10},()=>{const m=simpan(new THREE.Mesh(new THREE.CircleGeometry(.36,12).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.5,depthWrite:false})));m.renderOrder=2;return m});
 const penandaKe=(p,y=2.5)=>{const u=Math.sin(performance.now()*.005)*.5+.5;penanda.visible=true;penanda.position.set(p[0],y+u*.22,p[1]);penanda.rotation.y=performance.now()*.002};
 let arahT=null;
 // gaya sama seperti misi 3: anak panah di depan Along, jejak ikut jalan, dan penanda di tempat dituju
 const tuju=p=>{const o=player.pos,u=Math.sin(performance.now()*.005)*.5+.5,d=Math.hypot(p[0]-o.x,p[1]-o.z);tanda.visible=true;tanda.position.set(p[0],.04,p[1]);tanda.scale.setScalar(1+u*.15);penandaKe(p);jauhT=d;if(d<2)return;
  let x=o.x,z=o.z,sisa=1.1,n=0,a0=null;for(let k=0;k<9&&n<=jejak.length;k++){const q=area.way(x,z,p[0],p[1]),l=Math.hypot(q[0]-x,q[1]-z);if(l<.05)break;const a=Math.atan2(q[0]-x,q[1]-z);a0??=a;while(sisa<l&&n<=jejak.length){const X=x+Math.sin(a)*sisa,Z=z+Math.cos(a)*sisa;if(Math.hypot(X-p[0],Z-p[1])<.9){n=99;break}if(n){const j=jejak[n-1];j.visible=true;j.position.set(X,.05,Z);j.rotation.y=a;j.material.opacity=(.75-n*.075)*(.45+.55*Math.max(0,Math.sin(performance.now()*.006-n*.8)))}n++;sisa+=n===1?1.15:.85}sisa-=l;x=q[0];z=q[1];if(Math.hypot(x-p[0],z-p[1])<.1)break}
  if(a0!==null)panahDepan(a0)};
 const panahDepan=a=>{const o=player.pos,u=Math.sin(performance.now()*.005)*.5+.5;arahT=arahT===null?a:arahT+wrap(a-arahT)*.2;const s=1.45+u*.15;panah.visible=true;panah.position.set(o.x+Math.sin(arahT)*s,.055,o.z+Math.cos(arahT)*s);panah.rotation.y=arahT;panah.scale.setScalar(1.15);panah.material.opacity=.75+.25*u};
 const padamTuju=()=>{for(const m of[tanda,panah,penanda,...jejak])m.visible=false;jauhT=0};
 // gegar gema: letupan kaca, hon dan enjin semua pada ac muzik
 const ac=()=>{const a=song.ac;return a&&snd.on&&a.state==='running'?a:null};
 let sr=null;const siren=v=>{const a=ac();if(!v||!a){if(sr){const s=sr;sr=null;try{s.g.gain.setTargetAtTime(0,s.a.currentTime,.4);s.o.stop(s.a.currentTime+2);s.l.stop(s.a.currentTime+2)}catch{}}return}
  if(!sr){const o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain(),f=a.createBiquadFilter();o.type='square';o.frequency.value=760;l.type='square';l.frequency.value=.85;lg.gain.value=130;l.connect(lg).connect(o.frequency);f.type='lowpass';f.frequency.value=1500;g.gain.value=0;o.connect(f).connect(g).connect(a.destination);o.start();l.start();sr={o,l,g,a}}sr.g.gain.setTargetAtTime(v*.05,a.currentTime,.3)};
 let sirenK=0,sirenT=0;const lampuSiren=(k,bunyi=k)=>{sirenK=k;sirenB=bunyi;siren(bunyi);sirenEl.style.opacity=k*.7;if(!k){for(const s of T?.siren||[])s[3]=s[4]=s[5]=0;R?.siren(0,0,0)}};let sirenB=0;
 let enjin={};const deru=(n,jenis,k,r)=>{const a=ac();if(!a||k<=0){enjin[n]?.stop();delete enjin[n];return}(enjin[n]||(enjin[n]=bunyiEnjin(a,jenis))).set(k,r)},diamEnjin=()=>{for(const n in enjin)enjin[n].stop();enjin={}},sorak=(d,k)=>{const a=ac();if(a)tepuk(a,d,k)},bunyiHon=k=>{const a=ac();if(a)hon(a,k)};

 // ---------- benda besar, dibuat sekali semasa misi 4 bermula dan dibuang bila keluar
 const LAMBAT=MISI4.lambat;let R=null,B=null;
 function siapBenda(){siapRupa();if(B)return;B={lori:lori(),polis:[0,1,2].map(()=>kereta()),motor:[],botol:[],halang:[]};B.lori.visible=false;scene.add(B.lori);for(const p of B.polis){p.visible=false;scene.add(p)}
  const kaca=new THREE.MeshBasicMaterial({color:0x7fae5a});B.botol=Array.from({length:4},()=>{const g=new THREE.Group,m=new THREE.Mesh(new THREE.CylinderGeometry(.055,.06,.24,7),kaca),l=new THREE.Mesh(new THREE.CylinderGeometry(.02,.045,.13,6).translate(0,.18,0),kaca),h=silau('#a8d070',.8);g.add(m,l,h);simpan(g);return{g,aktif:false,cc:cincin(.62,.8,0xff4a2a,.95),isi:simpan(new THREE.Mesh(new THREE.CircleGeometry(.62,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xff3a1c,transparent:true,opacity:.28,depthWrite:false})))}});
  const sg=new THREE.BufferGeometry,q=[];let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<26;i++){const a=r()*7,d=Math.sqrt(r())*.72,x=Math.cos(a)*d,z=Math.sin(a)*d,b=r()*7,w=.05+r()*.09;q.push(x+Math.cos(b)*w,.03,z+Math.sin(b)*w,x+Math.cos(b+2)*w,.03+r()*.08,z+Math.sin(b+2)*w,x+Math.cos(b+4)*w,.03,z+Math.sin(b+4)*w)}sg.setAttribute('position',new THREE.Float32BufferAttribute(q,3));B.serpih=Array.from({length:8},()=>{const m=simpan(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:0xb9e08a,transparent:true,side:THREE.DoubleSide})));m.cc=cincin(.74,.8,0xff8a3a,.6);m.t=0;return m});
  B.lorong=simpan(new THREE.Mesh(new THREE.PlaneGeometry(2.5,15).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xff2412,transparent:true,opacity:.3,depthWrite:false})));
  const J=[['rx','#1c1d22','#a8322a'],['dream','#24508c','#d8d0bc'],['rx','#1f5a34','#c8bfa4'],['rx','#1f3f7a','#d8d0bc'],['dream','#a03a28','#e0d8c0'],['rx','#8c2018','#d8d0bc'],['dream','#2c6a58','#d8d0bc'],['rx','#2a2c33','#c8a04a']],L=Object.keys(GENG.moto.rupa),HC=['#1f3f7a','#c9c2ae','#8a1e1a','#22252a'];
  B.motor=J.map((j,i)=>{const g=new THREE.Group,m=motor(...j),n=L[i%3],o=penunggang(H,n),h=helmet(HC[i%4]),s=silau('#ffe6b0',2.2);h.position.copy(o.geometry.kepala);h.rotation.y=PI;s.position.set(0,.93,-.68);const b=new THREE.Mesh(new THREE.PlaneGeometry(2.6,6).rotateX(-PI/2).translate(0,.04,-3.8),new THREE.MeshBasicMaterial({map:B.lori.sinar.material.map,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.6}));b.renderOrder=3;g.add(m,o,h,s,b);g.orang=[o,h];g.silau=s;g.sinar=b;g.visible=false;scene.add(g);return g});B.helmet=simpan(helmet(HC[0]));B.helmetL=[B.helmet,simpan(helmet(HC[2])),simpan(helmet(HC[0]))]}
 function siapRamai(){if(!R)R=ramai(H,H.renderer,['ahli','samseng1','sazali','bouncer1'],MISI4.orang+10,{penuh:4,ringkas:10});if(!R.grp.parent)scene.add(R.grp);R.grp.visible=true}
 const buangBenda=()=>{H.awam?.tanggal();if(R){R.lepas();R=null}if(KC){KC.lepas();KC=null}if(B){for(const m of[B.lori,...B.polis,...B.motor])m.visible=false;for(const m of B.halang)scene.remove(m.g);B.halang=[]}};
 const sorokBenda=()=>{H.awam?.tanggal();if(R)R.grp.visible=false;if(KC)KC.tampak=false;if(!B)return;for(const m of[B.lori,...B.polis,...B.motor,B.lorong,...B.helmetL])m.visible=false;for(const b of B.botol){b.aktif=false;b.g.visible=b.cc.visible=b.isi.visible=false}for(const s of B.serpih){s.t=0;s.visible=s.cc.visible=false}for(const h of B.halang)scene.remove(h.g);B.halang=[];for(const m of bulat)m.visible=false};

 // ---------- keadaan permainan
 let cp=0,T=null,lawan=null,P=null,semak=0,cpLama=0,luka=0,masa=0,adegan=null,kam=null,kw=0,adaKam=false,G=null,jalur=null;const camP=V(),camL=V();let camF=40;
 const misi={K:null,kalah:null,store:o=>store(o),tamat:{},mula:n=>mulaMisi(n),keluar(){for(const o of semua()){o.ruang=0;delete o.skrip;delete o.tinggi;delete o.s4;o.buru=false}buangBenda()}};
 const bayang=(o,v)=>{o.tiadaBayang=!v};
 const taruk=(o,p,yaw,vis=true)=>{delete o.tinggi;o.s4=null;puts(o,p,yaw,vis);bayang(o,true)},atas=(o,y)=>{o.tinggi=y;o.pos.y=y;o.walls=()=>{};bayang(o,y<.05)};
 const kosong=()=>{for(const o of semua()){o.skrip=null;o.b4=null;o.buru=false;o.ruang=0;if(o!==player)taruk(o,[0,30],0,false);else{delete o.tinggi;o.s4=null;delete o.walls;o.loncat=null;bayang(o,true)}o.life.inj=0}};
 const letak=(p,yaw,...L)=>{[p,...L].forEach((q,i)=>{const o=H.hero()[i];if(!q)return;const hp=o.hp;taruk(o,q,yaw);o.hp=Math.max(hp,i?70:60)})};
 const gelar=()=>{const N=M.g.NAMES;[[player,'Along'],[jai(),'Jai'],[zali(),'Sazali'],[botak(),'Botak']].forEach(([o,n])=>N[o.who]=n)};
 function siap(n,baru,nama,kalah,laju=MISI4.lari){H.masuk();siapBenda();adegan=null;K2.bersih();buang();cp=n;H.wave=n;lawan=null;H.cfg=null;luka=0;masa=0;P={t:0};G=null;misi.kalah=kalah;MOVE.run=laju;if(!baru||cpLama!==n)semak=0;cpLama=n;if(baru===true){for(const o of H.hero())o.hp=100;player.rage=0}
  if(H.place!==nama)to(nama);T=H.tempat;lampuSiren(0);kosong();dress(zali(),'sazali');dress(botak(),'botak');gelar();for(const e of H.arms())hide(e);H.lantai({});mobS=mobB='';jalur=null}
 const jalan=(mod='lari')=>{H.mulaMain(mod);cm.yaw=0};
 // gerak perlahan sebelum halangan. game.js mendarab dt dengan `kadar`; dibaca hanya semasa bermain
 let kadar=1,zumAsal=0,pelanT=0;const jauhkan=()=>{zumAsal=cm.zoom;cm.zoom*=JAUH},lambatkan=(mau,dt)=>{if(mau<1){if((pelanT+=dt/kadar)>LAMBAT.maks)mau=1}else pelanT=0;kadar=damp(kadar,mau,mau<kadar?9:7,dt/kadar);if(kadar>.985&&mau===1)kadar=1},laju=()=>Math.hypot(player.v.x,player.v.z)>1.1||!!player.s4?.udara;
 function buang(){kadar=1;cm.buru=null;cm.rata=0;for(const o of semua())o.look2=null;if(zumAsal){cm.zoom=zumAsal;zumAsal=0}butang();pesan('');anakPanah(null);padamTuju();sorokBenda();diamEnjin();if(G)lepasGelut(false);G=null;stage.classList.remove('dtr','lari4','solo3');merah.style.opacity=0;kam=null;adegan=null;kw=0;adaKam=false;if(T?.siren)lampuSiren(0);else siren(0);sirenEl.style.opacity=0;for(const o of rivals)o.skrip=null}
 const sakit=(dmg,arah,bunyi='ph')=>{const p=player;p.hp=Math.max(0,p.hp-dmg);luka=1;snd.play(bunyi,1,p.pos);snd.play('dp',.7,p.pos);const d=V(Math.sin(arah),0,Math.cos(arah));p.life.knock(d,2.4,true);p.jolt.copy(d).multiplyScalar(.8);cm.kick.set(d.x*.12,-.05,d.z*.12);try{navigator.vibrate?.(35)}catch{}};

 // ---------- orang yang digerakkan skrip
 const gaya=o=>{const Q=o.pose;if(Q&&o.st==='taunt'){o.sT=Math.min(o.sT,4);const a=o.one;if(a&&a.time>=a.getClip().duration-.05){if(Q.loop)o.play(Q.clip,Q.rate,Q.from);else if(!Q.stay){o.pose=null;o.stopOne();o.force('move')}}}};
 const bangun=o=>{if(o.pose){o.pose=null;if(o.st==='taunt'){o.stopOne();o.force('move')}}},siaga=o=>{o.pose=null;o.stopOne();o.force('move')};
 // titik ini dalam gambar sekarang? Orang hanya boleh masuk atau dialihkan di luar gambar
 const n1=V(),nampak=(x,z,y=1)=>{n1.set(x,y,z).project(cam);return n1.z<1&&Math.abs(n1.x)<1.12&&Math.abs(n1.y)<1.25};
 function ke(o,c,p,laju=1,dt=.016,henti=.3){const x=p[0]-o.pos.x,z=p[1]-o.pos.z,l=Math.hypot(x,z);c.block=false;c.face=null;c.x=c.z=0;if(l<=henti||o.st!=='move')return l;const q=area.way(o.pos.x,o.pos.z,p[0],p[1]),a=q[0]-o.pos.x,b=q[1]-o.pos.z,m=Math.hypot(a,b)||1,k=laju*Math.min(1,.4+l);c.x=a/m*k;c.z=b/m*k;const h=area.hit(o.pos.x+c.x*.55,o.pos.z+c.z*.55,.42);if(h){const g=c.x*-h.nz+c.z*h.nx>=0?1:-1;c.x=-h.nz*g*k;c.z=h.nx*g*k}
  o.macet=Math.hypot(o.pos.x-(o.akhirX??1e9),o.pos.z-(o.akhirZ??1e9))<.25?(o.macet||0)+dt:0;if(!o.macet){o.akhirX=o.pos.x;o.akhirZ=o.pos.z}if(o.macet>.8){const u=(o.id.charCodeAt(1)+(o.macet/1.1|0))%2?1:-1,x=c.x;c.x=c.x*.2-c.z*u;c.z=c.z*.2+x*u}/* tersangkut: undur ke sisi dan cuba lagi */if(o.macet>5&&!nampak(o.pos.x,o.pos.z)&&!nampak(...p)){set(o,p,o.yaw);o.macet=0}return l}
 const pembantu=()=>P.bantu||(P.bantu=rivals.filter(o=>o.man.visible&&o.hp>0&&o.st==='move'&&o.dist(player)<7).sort((a,b)=>a.dist(player)-b.dist(player))[0]);
 // rakan: ikut di belakang atau di sisi Along
 const ikut=(i,r=1.7)=>(o,c,dt)=>{const a=player.yaw+PI+[.8,-.8,0][i],q=area.push({x:player.pos.x+Math.sin(a)*(r+(i>1)),z:player.pos.z+Math.cos(a)*(r+(i>1))},.5);const l=ke(o,c,[q.x,q.z],1,dt,.6);o.pecut=clamp(1+(l-3)*.05,1,1.3);if(l>18&&!nampak(o.pos.x,o.pos.z)&&!nampak(q.x,q.z))set(o,[q.x,q.z],player.yaw)};
 function pandu(o,c,dt){if(G||P?.tangkap){c.x=c.z=0;c.block=false;c.face=null;if(o===player){buffer.length=0;return}if(o.rival){if(o.st!=='move')return;bangun(o);const d=o.dist(player),q=!G||G.silap>0;/* polis lain merapat; seorang membantu menahan */const bantu=q&&P.polis&&o===pembantu();if(!bantu){const L=rivals.filter(r=>r.man.visible&&r.hp>0&&r!==G?.o&&r!==P.bantu),i=L.indexOf(o),y=player.yaw+PI+(i-(L.length-1)/2)*1.25,t=area.push({x:player.pos.x+Math.sin(y)*2.7,z:player.pos.z+Math.cos(y)*2.7},.45);if(ke(o,c,[t.x,t.z],d>4?1:.6,dt,.35)<=.35)c.face=o.to(player)}else if(d>1.15){const a=player.to(o);ke(o,c,[player.pos.x+Math.sin(a)*.7,player.pos.z+Math.cos(a)*.7],d>3?1:.55,dt,.3)}else{c.face=o.to(player);if(q&&P.polis&&o===pembantu())tangkap.bantu(o)}return}{/* rakan beri ruang: berdiri di sebelah sana supaya tidak menutup pandangan */bangun(o);const i=kawan3().indexOf(o),a=cm.yaw+PI+[-.8,.8,.15][i],q=area.push({x:player.pos.x+Math.sin(a)*2.9,z:player.pos.z+Math.cos(a)*2.9},.45);if(ke(o,c,[q.x,q.z],.7,dt,.5)<.6||P.tangkap&&o.dist(player)>3)c.x=c.z=0,c.face=o.to(player);o.guard=1;return}}
  if(o===player){if(P?.kawal){P.kawal(o,c,dt);return}bangun(o);return}
  if(o.skrip){o.skrip(o,c,dt);gaya(o);return}
  if(o.hantu||o.diam){c.x=c.z=0;c.block=false;c.face=null;if(!o.pose)c.face=o.to(player);gaya(o);return}if(o.pose)bangun(o)}

 // ---------- bergelut dengan polis: tolak joystick ikut anak panah. Urutan tetap, bukan rawak
 function mulaGelut(o,ajar){if(G||P.tangkap||player.hp<=0||player.s4)return;siaga(player);siaga(o);player.release();o.release();player.look2=null;player.inv=0;if(!tangkap.mula(o,player,{gelut:true}))return;
  const L=MISI4.gelut,q=L.urutan[(P.gelutN||0)%L.urutan.length];P.gelutN=(P.gelutN||0)+1;G={o,q,i:0,silap:0,t:0,T:ajar?L.mula:L.masa,ajar,arah:null,tahan:0,habuk:0,beku:.35};for(const r of rivals)if(r!==o)r.diam=true;o.diam=true;stage.classList.add('lari4');H.director.tokens.releaseAll();if(ajar)kata('Polis','Jangan melawan!')}
 const arahKini=()=>{const x=inp.x,y=inp.y,m=Math.hypot(x,y);return m<.5?null:Math.abs(x)>Math.abs(y)?x>0?'kanan':'kiri':y>0?'atas':'bawah'};
 function gelutTick(dt){const g=G,L=MISI4.gelut,a=arahKini();if(player.st!=='dicekup'||g.o.st!=='cekup'){lepasGelut(player.hp>0);return}
  if(g.beku>0){g.beku-=dt;if(g.beku<=0){panahEl.className='';g.t=0;g.arah=a}else if(!g.siap){anakPanah(g.q[g.i],1);return}}
  const mau=g.q[g.i];g.t+=dt;
  // arah yang sudah ditolak sebelum anak panah muncul tidak dikira salah
  if(a!==g.arah){g.arah=null;g.tahan=a?g.tahan+dt:0}if(a&&a===mau||a&&g.arah===null&&g.tahan>.13){g.tahan=0;g.arah=a;if(a===mau){snd.play('pr',.5);panahEl.className='betul';const s={kiri:[-1,0],kanan:[1,0],atas:[0,-1],bawah:[0,1]}[mau],y=cm.yaw,d=V(s[0]*Math.cos(y)+s[1]*Math.sin(y),0,-s[0]*Math.sin(y)+s[1]*Math.cos(y));tangkap.tarik(g.o,d,.8);g.o.life.knock(d.clone().negate(),2.6,true);snd.play('gr',.7,player.pos);g.i++;g.beku=.22;g.siap=0;if(g.i>=g.q.length){lepasGelut(true);return}}else salah()}
  else if(g.t>g.T)salah();
  function salah(){g.silap++;g.t=0;g.beku=.4;g.siap=1;panahEl.className='salah';snd.play('bl',.8,player.pos);snd.play('tn',.5,player.pos,1.6);cm.kick.set(.06,0,.06);if(g.silap>=L.silap){kenaTangkap(g.o);return}}
  if(!G)return;anakPanah(g.q[g.i],1-g.t/g.T);pesan(`Tolak joystick ikut <b>anak panah</b> &nbsp;${[0,1,2].map(i=>`<i class="${i<g.silap?'k':''}"></i>`).join('')}`)}
 // gagal melawan: direbahkan dan digari, barulah babak tamat. Ketik skrin memendekkannya
 function kenaTangkap(o){const g=G;G=null;anakPanah(null);panahEl.className='';pesan('');P.tangkap=1;misi.kalah='KENA TANGKAP';for(const r of rivals)if(r!==o)r.diam=true;kata('Polis','Dah. Tangan ke belakang.');player.look2=null;o.d.selesai=()=>{if(P?.tangkap&&player.hp>0)player.hp=0};tangkap.rebahkan(o)}
 function lepasGelut(menang){const g=G;G=null;anakPanah(null);panahEl.className='';pesan('');stage.classList.remove('lari4');if(!g)return;const o=g.o;tangkap.lepas(o);player.release();o.release();for(const r of rivals)if(r.man.visible&&(!r.skrip||r.buru)&&lawan)r.diam=false;if(menang){o.diam=false;if(g.skrip)o.skrip=g.skrip;o.stagger(player,1.7,4.6);if(!lawan)o.diam=true;player.inv=1.3;const reh=P.f==='lawan'?MISI4.gelut.rehatLawan:MISI4.gelut.rehat;P.rehat=reh;for(const r of rivals)r.grabCd=reh;snd.play('ph',1,o.pos);snd.play('dp',.8,o.pos);say('Lepas!',.8);g.lepas?.()}}

 // ---------- lawan
 const senjata=(o,n)=>{const i=H.arms().findIndex(e=>e.nama===n&&!e.by&&e.st==='simpan');if(i>=0)H.arm(o,i)};
 function serbu(c){lawan=c;H.cfg=c;H.atur(c);H.sifarAlly();for(const o of rivals)if(o.man.visible&&!o.skrip){o.diam=false;o.ai=null;o.vs=null;siaga(o)}H.director.reset([.2,.8])}

 // ---------- larian berhalang: laluan berpenjuru, dan halangan yang dilangkah dengan butang
 function bukaJalur(pts,halang){const n=[],a=[];let s=0;for(let i=0;i<pts.length;i++){n.push(s);if(i<pts.length-1){const dx=pts[i+1][0]-pts[i][0],dz=pts[i+1][1]-pts[i][1];a.push(Math.atan2(dx,dz));s+=Math.hypot(dx,dz)}}
  const di=q=>{q=clamp(q,0,s-.01);let i=0;while(i<a.length-1&&q>=n[i+1])i++;const k=q-n[i];return[pts[i][0]+Math.sin(a[i])*k,pts[i][1]+Math.cos(a[i])*k,a[i],i]},ukur=(x,z)=>{let b=1e9,r=0;for(let i=0;i<a.length;i++){const u=clamp((x-pts[i][0])*Math.sin(a[i])+(z-pts[i][1])*Math.cos(a[i]),0,n[i+1]-n[i]),d=Math.hypot(pts[i][0]+Math.sin(a[i])*u-x,pts[i][1]+Math.cos(a[i])*u-z);if(d<b-.01){b=d;r=n[i]+u}}return r};
  jalur={pts,n,a,s,di,ukur};jalur.halang=halang.map(h=>({...h,s:ukur(...h.p)})).sort((p,q)=>p.s-q.s);return jalur}
 // cahaya lembut yang mengikut Along dalam babak lompat dan tunduk, supaya dia dan rakan jelas nampak
 const sorot=(x,y,z,k=1)=>{let l=T.lamps.find(l=>l.ikut);if(!l){l=[0,0,0,0,0,0,0,0];l.ikut=1;T.lamps.push(l);T.sel=null}l[0]=x;l[1]=y;l[2]=z;l[3]=1.9*k;l[4]=1.75*k;l[5]=1.55*k;T.pilih?.(player.pos);T.pasang()};
 const JAUH=1.3; // zum kamera dalam lorong lompat dan tunduk
 const TEKS={lompat:'LOMPAT',jurang:'LOMPAT',tunduk:'TUNDUK',panjat:'PANJAT',celah:'SELIT'},GLIF={lompat:'atas',jurang:'atas',tunduk:'bawah',panjat:'atas'};
 // lalu: badan digerakkan sepanjang garis melepasi satu halangan. Dinding tidak menahan
 function lalu(o,h){if(o.s4||o.st!=='move'&&o.st!=='taunt')return false;o.pose=null;o.stopOne();const j=h.jenis,x=o.pos.x,z=o.pos.z,sx=Math.sin(h.arah),sz=Math.cos(h.arah),lagi=(h.p[0]-x)*sx+(h.p[1]-z)*sz+h.d+.75,tepi=(h.p[0]-x)*sz-(h.p[1]-z)*sx;
  const L=o.s4={h,x,z,sx,sz,l:Math.max(lagi,1.6),e:j==='celah'?tepi:0,t:0,T:j==='panjat'?1.75:j==='celah'?1.5:j==='jurang'?.8:j==='tunduk'?.85:.72};o.walls=()=>{};o.v.set(0,0,0);o.kb.set(0,0,0);o.yaw=h.arah;if(j==='celah')return true;o.force('getup');if(j==='tunduk')o.play('roll',1.95,.1);else if(j==='panjat')o.play('panjat',1.75,.2);else o.play('lompat',1.4,.1);snd.play(j==='panjat'?'gr':'wh',.9,o.pos);return true}
 function lalaTick(o,dt){const L=o.s4;if(!L)return false;if(L.y!==undefined)return false;const j=L.h.jenis;if(o.st!=='getup'&&j!=='celah'&&o.st!=='move'){o.s4=null;o.pos.y=0;delete o.walls;return false}L.t+=dt;const k=Math.min(1,L.t/L.T);o.sT=0;o.v.set(0,0,0);let u=k,y=0;
  if(j==='panjat'){u=k<.62?ease(k/.62)*.5:.5+(k-.62)/.38*.5;y=k<.62?ease(k/.62)*1.45:1.45*(1-((k-.62)/.38)**2);if(k>.62&&!L.b){L.b=1;o.play('lompat',1.1,.42);snd.play('wh',.7,o.pos)}}else if(j==='lompat')y=.42*Math.sin(PI*k);else if(j==='jurang')y=.5*Math.sin(PI*k);else if(j==='celah'){o.yaw=L.h.arah+PI/2*ease(Math.min(k,1-k)*6)}
  const e=L.e*ease(k*4);o.pos.x=L.x+L.sx*L.l*u+L.sz*e;o.pos.z=L.z+L.sz*L.l*u-L.sx*e;o.pos.y=j==='celah'?0:Math.max(.03,y*(L.h.t||1));
  if(k>=1){o.s4=null;o.pos.y=0;delete o.walls;o.yaw=L.h.arah;if(j!=='celah'){o.stopOne();o.force('move');snd.play('ft',1,o.pos);if(j!=='tunduk')snd.play('dp',.35,o.pos)}o.v.set(L.sx*3.8,0,L.sz*3.8);o.inv=Math.max(o.inv,.1)}return true}
 // orang lain di atas laluan yang sama: kekal pada jarak s yang diberi, langkah halangan sendiri
 function susur(o,c,dt,sasar,laju=1){c.x=c.z=0;c.face=null;c.block=false;if(o.s4||o.st!=='move')return;const s=jalur.ukur(o.pos.x,o.pos.z);o.sj=s;const h=jalur.halang.find(h=>h.s>s-.05);if(h&&h.s-h.d-s<1&&sasar>h.s){lalu(o,h);return}const q=jalur.di(Math.min(s+1.3,h?h.s:1e9)),beza=sasar-s;if(beza<.25){c.face=q[2];return}const x=q[0]+(o.sisi||0)*Math.cos(q[2])-o.pos.x,z=q[1]-(o.sisi||0)*Math.sin(q[2])-o.pos.z,l=Math.hypot(x,z)||1,k=laju*clamp(.45+beza*.5,.3,1);c.x=x/l*k;c.z=z/l*k}
 // ---------- pengejar dalam lorong. Mereka orang sebenar sepanjang masa: masuk dari hujung lorong di luar gambar, berlari dengan laju sendiri,
 // memecut bila tertinggal, melangkah halangan yang sama, dan tidak pernah berhenti kerana keluar dari gambar
 const lajuKe=(o,v)=>{o.pecut=v/(MOVE.run*o.life.speed)},toleh=(o,sisi)=>{o.look2={a:sisi*1.5,jauh:1}};
 function pengejar(L,masuk){P.L=L;P.jeda=2.6;/* masa untuk mula berlari, juga selepas RETRY */L.forEach((o,i)=>{const q=masuk[i]||masuk.at(-1);taruk(o,q.p,q.yaw,!q.t);o.diam=true;o.hp=100;o.sisi=q.sisi||0;o.b4={t:0,masuk:q.t||0,p:q.p,yaw:q.yaw,laju:0};o.skrip=kejarSkrip})}
 function kejar(L,K,dt,kena){const sp=jalur.ukur(player.pos.x,player.pos.z),bebas=player.st==='move'&&!player.s4;P.jeda-=dt;let dekat=1e9;L.forEach((o,i)=>{const b=o.b4;b.t-=dt;if(!o.man.visible){if((b.masuk-=dt)<=0&&(!nampak(...b.p)||b.masuk<-2.5)){taruk(o,b.p,b.yaw);o.v.set(Math.sin(b.yaw)*3.6,0,Math.cos(b.yaw)*3.6);o.diam=true}return}
   const s=o.sj=jalur.ukur(o.pos.x,o.pos.z),gap=sp-s,mau=K.dekat+i*K.selang+(P.jeda>0?1:0);dekat=Math.min(dekat,gap);b.laju=K.kejar*clamp(1+(gap-mau)*(gap>mau?.09:.13),P.jeda>0?.55:.92,K.pecut);b.rapat=P.jeda>0&&gap<1.5;lajuKe(o,b.laju);
   if(b.t<=0&&P.jeda<=0&&!P.tangkap&&!G&&jarak(o,[player.pos.x,player.pos.z])<1.15&&bebas&&!o.s4&&o.st==='move'&&player.inv<=0){P.jeda=K.jeda;kena(o)}});
  dengarKejar(L,dt,dekat)}
 const kejarSkrip=(o,c,dt)=>{const b=o.b4;/* orang ketiga tersadung selepas halangan, berguling, bangun dan memecut semula */if(o.s4)b.lompat=1;else if(b.lompat&&o.st==='move'){b.lompat=0;if(!b.jatuh&&P.L.indexOf(o)===2){b.jatuh=1;o.stopOne();o.force('getup');o.play('roll',1.5,.05);snd.play('bf',.9,o.pos);snd.play('gr',.6,o.pos);return}}if(b.t>0&&o.pose){c.x=c.z=0;c.face=o.to(player);return}bangun(o);if(b.rapat){c.x=c.z=0;c.face=o.to(player);c.block=false;o.guard=1;return}susur(o,c,dt,jalur.ukur(player.pos.x,player.pos.z)+1.2,1)};
 // wisel dari belakang ikut jarak; Along dan rakan menoleh ke belakang sekejap-sekejap semasa berlari
 function dengarKejar(L,dt,gap){const p=player;cm.buru=L;if((P.tw=(P.tw??1.2)-dt)<0){P.tw=rnd(2.6,4.6);const o=L.filter(o=>o.man.visible)[0];if(o&&P.polis)snd.wisel?.(o.pos,rnd(.9,1.1))}
  P.tl=(P.tl??1.6)-dt;if(P.tl<0){if(p.look2){p.look2=null;for(const o of kawan3())o.look2=null;P.tl=rnd(1.8,3.2)}else{if(gap<8){toleh(p,Math.random()<.5?1:-1);const o=pilih(kawan3());toleh(o,Math.random()<.5?1:-1)}P.tl=.75}}}
 // di tempat lapang: ikut cara jalan sebenar (dinding, tiang, pagar), pintas arah larian, kepung dari beberapa sisi, pegang bila sampai
 // dua yang paling dekat menyerbu, yang lain memotong jalan di depan dan di sisi. Semua menjaga jarak supaya tidak berhimpit
 const buruSkrip=i=>(o,c,dt)=>{const p=player,K=MISI4.buru,d=o.dist(p);bangun(o);if(P.rehat>0&&d<1.9||p.st!=='move'&&p.st!=='block'&&p.st!=='taunt'&&d<1.7){c.x=c.z=0;c.block=false;c.face=o.to(p);o.guard=1;return}
  if((P.gt=(P.gt||0)-dt)<0||!P.giliran){P.gt=1.1;P.giliran=rivals.filter(q=>q.man.visible&&q.hp>0&&q.skrip&&!q.down).sort((a,b)=>a.dist(p)-b.dist(p))}
  const n=P.giliran.indexOf(o),serang=n>=0&&n<K.serang&&!(P.rehat>0),v=Math.hypot(p.v.x,p.v.z),depan=v>.8?Math.atan2(p.v.x,p.v.z):p.yaw,t=Math.min(.7,d/6),a=serang?depan+PI+(n?1.1:0):depan+[.75,-.75,2.2,-2.2,PI][Math.max(0,n-(P.rehat>0?0:K.serang))%5],r=serang?d<5?.35:0:K.kepung;
  const q=area.push({x:p.pos.x+p.v.x*t+Math.sin(a)*r,z:p.pos.z+p.v.z*t+Math.cos(a)*r},.45),l=ke(o,c,[q.x,q.z],1,dt,serang?.25:.5);let m=Math.hypot(c.x,c.z);if(d>1.3&&m>.1&&(serang||l>1.2)){c.x/=m;c.z/=m}
  for(const e of rivals)if(e!==o&&e.man.visible&&e.hp>0){const x=o.pos.x-e.pos.x,z=o.pos.z-e.pos.z,k=Math.hypot(x,z);if(k<K.ruang&&k>.01){const w=(K.ruang-k)/K.ruang*(serang&&n<P.giliran.indexOf(e)?.35:1.1)/k;c.x+=x*w;c.z+=z*w}}m=Math.hypot(c.x,c.z);if(m>1){c.x/=m;c.z/=m}if(m<.25)c.face=o.to(p);
  o.pecut=d>5?K.sela:K.laju;
  if(d<K.tangkap&&!(P.rehat>0)&&!G&&!P.tangkap&&p.inv<=0&&p.st==='move'&&o.st==='move')mulaGelut(o)};
 const buruSemua=(n=9)=>{serbu(MISI4.polis);H.director.tokens.releaseAll();rivals.forEach((o,i)=>{if(i<n&&o.man.visible&&o.hp>0){o.diam=false;o.buru=true;o.skrip=buruSkrip(i)}});cm.buru=rivals};
 // butang sudah keluar sebaik anak panah nampak. Tekan awal diingat (P.niat) dan dibuat bila sampai; anak panah hijau = sekarang
 function halangButang(jauh=1.9){const s=jalur.ukur(player.pos.x,player.pos.z),h=jalur.halang.find(h=>h.s>s-.1),d=h?h.s-h.d-s:99;P.h=h&&d<jauh&&!player.s4&&player.st==='move'?h:null;const dekat=h&&d<5&&!player.s4;butang(dekat?TEKS[h.jenis]:'');if(!dekat||P.niat!==h)P.niat=null;P.nanti=dekat?h:null;if(P.h&&P.niat===P.h){P.niat=null;lalu(player,P.h)}if(dekat){const k=GLIF[h.jenis];if(k)anakPanah(k,clamp((d-jauh)/(5-jauh),0,1),player,!!P.h);else anakPanah(null)}else anakPanah(null);
  sorot(player.pos.x+Math.sin(cm.yaw)*2,2.9,player.pos.z+Math.cos(cm.yaw)*2);P.pelan=dekat&&d<LAMBAT.jarak&&GLIF[h.jenis]&&laju()?P.niat?LAMBAT.sudah:P.h?LAMBAT.hijau:LAMBAT.putih:1;return s}
 const lepasi=()=>{if(P.h)lalu(player,P.h);else P.niat=P.nanti};

 // ====================================================================== BABAK 21: serbuan polis
 const BAB={},PINTU21=[[-1.2,11.6],[14.8,2.6],[1.4,11.6],[14.8,-1.2],[-16.4,-9.4],[16.4,-9.2],[-16.4,11.4],[-16.6,2]];
 const rupaPolis=i=>i%2?'polis2':'polis1';
 const letakPolis=(kelip=true,di='tapak')=>{KERETA21[di].forEach(([p,y],i)=>{const k=B.polis[i];k.visible=true;k.position.set(p[0],0,p[1]);k.rotation.y=y;k.nyala=kelip})};
 const hidup=()=>rivals.filter(o=>o.man.visible&&o.hp>0&&!o.hantu).length;
 const isiRamai=(lubang=[])=>{siapRamai();const T=H.tempat,L=[];let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647,bebas=(x,z)=>!area.hit(x,z,.35)&&!L.some(o=>(o.x-x)**2+(o.z-z)**2<.34)&&!lubang.some(([a,b,q])=>(x-a)**2+(z-b)**2<q*q);
  const satu=(x,z,o={})=>{if(!bebas(x,z))return;const k=r(),n=k<.42?0:k<.64?1:k<.84?2:3;L.push({x,z,y:Math.atan2(-x,-10.6-z)+(r()-.5)*.5,r:n,tint:n===3?pilih([[1,.2,.16],[.85,.75,.62],[.32,.3,.32],[.9,.35,.25]]):[.75+r()*.35,.75+r()*.3,.75+r()*.3],m:r()<.16?2:0,...o})};
  // padat di depan pentas, makin jarang ke belakang; kumpulan kecil di tepi
  for(let n=0;n<4000&&L.length<MISI4.orang*.78;n++){const k=r(),z=-7.6+k*k*17,x=(r()*2-1)*(8+(z+8)*.45);satu(x,z)}for(let n=0;n<600&&L.length<MISI4.orang;n++){const a=pilih([[-13.6,-6],[-12.5,8.6],[13,7.4],[12.6,-7],[-15.6,.4],[14.6,4.4]]),q=r()*7;satu(a[0]+Math.sin(q)*(1+r()*.7),a[1]+Math.cos(q)*(1+r()*.7),{y:q+PI,m:2})}
  R.isi(T,L);R.sorak=0;return L};
 // jalan keluar semasa cutscene serbuan: pintu depan, pintu kenderaan dan belakang pentas
 const LUAR=[[0,15.6],[-3,15.6],[3,15.6],[19,3.4],[19,-1.4],[-14,-11.5],[14,-11.5]];
 const lariRamai=(l,luar=LUAR)=>{R.sorak=0;R.lari(luar,l,3)};
 // Tapak, Jalan Gudang dan Dataran Panggung ialah satu tempat: tiada muat semula di antaranya.
 // ajar (gelut pertama) > lawan di tapak > pagar (orang kita rempuh pintu) > SAMAD > jalan (lari ke dataran) > dataran (lawan lagi) > lorong. semak: 2 = pagar, 1 = jalan, 3 = dataran, 4 = lorong
 const KERETA21={tapak:[[[-3.9,12.2],PI*.02],[[4.1,12.5],-.12],[[17.2,1],PI/2]],kota:[[[17.6,23.6],PI/2],[[-26.6,31],PI*.96],[[-37.2,13.9],PI/2]]};
 // kedudukan orang ramai: di tepi, supaya tengah tapak dan tengah dataran kekal lapang untuk Along
 const KACAU={tapak:[{j:'rempuh',p:[0,12.9],n:6,lepas:[-3,24],ke:[4.5,21.4]},{j:'duel',p:[-10.4,-3.6]},{j:'duel',p:[9.8,6.4],gari:1},{j:'duel',p:[-8.8,8.4]},{j:'duel',p:[10.6,-5.2]},{j:'rusuh',p:[-13.4,2.6],n:5,ke:[-8.4,3.2],pol:2},{j:'tahan',p:[13.6,4.4],n:4,y:PI/2,d:[0,1.15]},{j:'kejar',l:[[-11.6,-6.4],[0,-6.9],[11.8,-7],[12.4,2.6],[7.4,9.8],[-6,9.9],[-11.8,6]]},{j:'giring',l:[[-11.4,9.6],[-4.4,8.6],[4.6,8.8],[11.4,3.6],[4.6,8.8],[-4.4,8.6]]},{j:'duel',p:[3.6,22.6]},{j:'tahan',p:[-8,24.9],n:3,y:0,d:[1.15,0]}],
  kota:[{j:'rusuh',p:[8.4,21.6],n:5,ke:[13.6,22],pol:2},{j:'duel',p:[4,20.9]},{j:'tahan',p:[-9.6,24.9],n:3,y:0,d:[1.15,0]},{j:'duel',p:[-13.6,22.6]},{j:'duel',p:[-18.4,23.6],gari:1},{j:'kejar',l:[[-6,22.8],[-20,21.2],[-27.6,18.2],[-29.4,25.4],[-20,23.2],[-7,21.6]]},
   {j:'duel',p:[-42.6,18.6]},{j:'duel',p:[-43,29.6],gari:1},{j:'rusuh',p:[-34.6,16.4],n:4,ke:[-39.6,17],pol:2},{j:'tahan',p:[-26.2,25.8],n:4,y:PI/2,d:[0,1.1]},{j:'kejar',l:[[-31,18],[-40.6,18.6],[-42.6,24],[-40.4,26.4],[-35.6,26.4],[-30,24.6]]},{j:'duel',p:[-34.4,31.2]},{j:'giring',l:[[-39.6,26.2],[-30.4,24.8],[-29.8,17.4],[-30.4,24.8]]}]};
 const ikutLari=()=>kawan3().forEach((o,i)=>{o.release();if(o.st==='fall')o.rise(true);o.hp=Math.max(o.hp,40);o.hantu=true;o.skrip=ikut(i)});
 let KC=null;const siapKecoh=()=>{if(!KC)KC=kecoh(H,H.renderer,snd);if(!KC.S.grp.parent)scene.add(KC.S.grp);KC.tampak=false};
 // pintu pagar dan kereta polis menghalang laluan sebenar: kawasan dibaca semula setiap kali ia berubah
 const rusuh21=v=>{for(const m of H.tempat.lapisan?.rusuh||[])m.visible=v};
 const pagar21=(buka,terus)=>{for(const k of['pagarL','pagarR']){const d=H.tempat.doors[k];d.to=buka?1:0;d.v=5;d.slam=false;if(terus)d.k=d.to}};
 const palang21=(buka,di,terus)=>{const T=H.tempat;rusuh21(true);pagar21(buka,terus);T.zone=[...KERETA21[di].map(([p,y])=>Math.abs(Math.sin(y))>.7?{x:p[0],z:p[1],w:2.2,d:1,h:1.4}:{x:p[0],z:p[1],w:1,d:2.2,h:1.4}),...(buka?[]:[{x:0,z:14.15,w:5.4,d:.25,h:3}])];area.use(T.plan)};
 // dua pertempuran: berapa polis perlu ditumbangkan, dari mana ganti masuk (di luar gambar sahaja), dan kata-kata di tengahnya
 const LAWAN21={lawan:{n:MISI4.polis.tumbang[0],masuk:PINTU21,kata:{3:['Polis','Panggil bantuan! Ramai lagi kat dalam ni!']}},dataran:{n:MISI4.polis.tumbang[1],masuk:[[-14,22.4],[-22.6,22.6],[-4,22.2],[-32,11.4],[-44.6,32],[-45.2,17.4],[-25.2,29],[-44.4,24.6]],kata:{2:['Botak','Budak kita pun tengah lawan! Jangan undur!'],4:['Sazali','Sikit lagi! Jangan bagi diorang rapat!']}}};
 BAB[21]={mula(b){siap(21,b,'himpun','KENA TANGKAP');const s=semak,kota=s===1||s>2,K=MISI4.polis;siapRamai();siapKecoh();P.tum=0;
   const[A,y]=s===1?[[-1.6,21.8],-PI/2]:s===3?[[-27.6,22],-PI/2]:s===4?[[-31.6,19.6],PI]:[[1.4,-4.6],0];letakPolis(true,kota?'kota':'tapak');palang21(s===2,kota?'kota':'tapak',true);
   letak(A,y,...(kota?[[1.4,-.9],[1.7,.8],[3,.1]].map(([a,c])=>[A[0]+(s===4?c:a),A[1]+(s===4?a:c)]):[[0,-5.6],[2.6,-5.8],[1.2,-6.4]]));ikutLari();R.grp.visible=false;KC.isi(H.tempat,KACAU[kota?'kota':'tapak']);if(s===2)KC.buka();
   const M0=s===1?[[4.6,20.8],[6.2,23.4],[-37.4,20.4],[-37.8,24.4]]:s===3?[[-37.4,20.4],[-37.8,24.4],[-31.4,18.4],[-32.4,25.8]]:s===4?[[-37.8,25.6],[-28,26.4]]:s===2?[[-6.4,1.4],[5.6,.6]]:[[2.6,1.6],[-4.4,3.4],[6.4,3.4],[-7,6.2]];M0.forEach((p,i)=>this.masuk(rivals[i],i,p));
   jalan();cm.yaw=y+PI;cm.rata=.2;/* kamera lawan lebih rendah di sini supaya kecoh di sekeliling nampak */song.set([1500,.3,'kejar']);lampuSiren(1);say('ESCAPE THE POLICE RAID',2.4);P.f=s===1?'jalan':s===2?'pagar':s===4?'lorong':'ajar';if(s===1)buruSemua(2);else if(s===2||s===4)buruSemua();else if(s===3)this.lawan('dataran');else{const o=rivals[0];rivals.forEach(o=>o.diam=true);o.skrip=(o,c,dt)=>{if(!G&&ke(o,c,[player.pos.x,player.pos.z],1.1,dt,.8)<.95){o.skrip=null;o.diam=false;mulaGelut(o,true)}}}},
  masuk(o,i,p){P.polis=1;dress(o,rupaPolis(i));taruk(o,p,0);o.yaw=o.to(player);o.diam=!lawan;o.vs=null;o.gt=0;o.kira=0;o.grabCd=2;o.ruang=1.6},
  lawan(f){P.f=f;P.tum=0;P.panas=0;cm.buru=null;for(const o of rivals){o.kira=o.hp>0?0:1;o.skrip=null;o.buru=false}for(const o of kawan3()){o.hantu=false;o.skrip=null;o.ai=null;siaga(o)}serbu(MISI4.polis);if(f==='lawan')kata('Jai','Diorang tutup pintu! Lawan dulu, buka jalan!');else{semak=3;kata('Jai','Kena kepung lagi! Habiskan diorang kat sini!')}},
  menang(){player.hp=Math.min(100,player.hp+MISI4.pulih);snd.play('pr',.5);ikutLari();if(P.f==='lawan'){P.f='pagar';semak=2;palang21(true,'tapak');KC.buka();snd.play('wk',1.1,{x:0,y:1,z:15});snd.play('tn',1,{x:0,y:1,z:15},.7);cm.kick.set(0,-.05,.08);kata('Jai','Budak-budak dah rempuh pintu! Along, lari!')}else{P.f='lorong';semak=4;kata('Sazali','Lorong servis kat hujung tu! Masuk!')}buruSemua()},
  tick(dt){P.rehat=(P.rehat||0)-dt;KC.tick(dt);const p=player,W=LAWAN21[P.f];
   if(P.f==='ajar'){if(!G&&(P.t>9||rivals[0].skrip===null))this.lawan('lawan');else if(!G)tulis('<b>Polis datang!</b>');return}
   // dipegang polis = bergelut, bukan dibelasah
   if(!G&&p.st==='held'&&p.heldBy?.rival){if(P.rehat>0&&W){const o=p.heldBy;p.release();o.stagger(p,.6,2)}else{mulaGelut(p.heldBy);return}}
   if(W){rivals.forEach((o,i)=>{if(o.hp<=0&&o.man.visible&&!o.kira){o.kira=1;P.tum++;if(W.kata[P.tum])kata(...W.kata[P.tum])}
     if((o.hp<=0||!o.man.visible)&&i<MISI4.polis.serentak+(P.panas?1:0)&&P.tum+hidup()<W.n){o.gt=(o.gt||0)+dt;if(o.gt>MISI4.polis.ganti){P.panas=1;/* masuk dari luar gambar sahaja, dari arah yang paling dekat */const jauh=q=>Math.hypot(q[0]-p.pos.x,q[1]-p.pos.z),L=W.masuk.filter(q=>jauh(q)>7&&!nampak(...q)&&!rivals.some(e=>e.man.visible&&jarak(e,q)<1.5)).sort((a,b)=>jauh(a)-jauh(b)),q=L[Math.min(i%2,L.length-1)];if(!q)return;this.masuk(o,i,q);o.diam=false;if(i===0)kata('Polis','Ada yang melawan! Tambah orang ke sini!')}}});
    const n=W.n-P.tum;tulis(`<b>${P.f==='lawan'?'Lawan polis!':'Lawan di Dataran Panggung!'}</b><br>${Math.max(0,n)} orang lagi`);if(n<=0&&!G)this.menang();return}
   if(P.f==='pagar'){tulis('<b>Lari keluar pintu depan</b><br>Elak polis, jangan lawan lama-lama');tuju([0,16.4]);if(p.pos.z>14.9&&!G&&p.st==='move'){P.f='tunggu';semak=1;H.wave=21;run(SAMAD,()=>misi.K.mula(21,'sambung'))}}
   else if(P.f==='jalan'){tulis('<b>Lari ke Dataran Panggung</b><br>Ikut Jalan Gudang');tuju([-29,22]);if(p.pos.x<-26.6&&!G&&p.st==='move'){p.hp=Math.min(100,p.hp+MISI4.pulih);this.lawan('dataran')}}
   else if(P.f==='lorong'){tulis('<b>Lari ke Lorong Servis</b><br>Elak polis');tuju(T.keluar);if(jarak(p,T.keluar)<1.7&&!G)H.tamatTempat()}}};

 // ====================================================================== BABAK 22: lorong servis
 BAB[22]={mula(b){siap(22,b,'servis','KENA TANGKAP');P.polis=1;letak([0,-1.6],PI,[-.7,-3.2],[.7,-3.7],[0,-4.8]);bukaJalur([[0,2.4],[0,-41]],T.halang);kawan3().forEach((o,i)=>{o.hantu=true;o.sisi=[-.6,.6,0][i];o.skrip=(o,c,dt)=>susur(o,c,dt,jalur.ukur(player.pos.x,player.pos.z)+[1.8,2.8,4.2][i])});
   {const L=rivals.slice(0,MISI4.servis.ramai);L.forEach((o,i)=>dress(o,rupaPolis(i)));pengejar(L,[{p:[.65,.9],yaw:PI,sisi:-.6},{p:[-.65,1.6],yaw:PI,sisi:.6},{p:[.6,2.3],yaw:PI,sisi:-.5},{p:[-.6,2.8],yaw:PI,sisi:.5}])}jalan();song.set([1100,.26,'kejar']);lampuSiren(.35,.5);jauhkan();stage.classList.add('lari4');say('Lorong Servis',1.6);kata('Polis','Sana! Dalam lorong!')},
  tick(dt){P.rehat=(P.rehat||0)-dt;const s=halangButang();tulis('<b>Lari ikut lorong</b><br>Polis di belakang');panahDepan(PI);penandaKe([0,-39.4]);jauhT=Math.max(0,player.pos.z+39);
   kejar(P.L,MISI4.servis,dt,o=>{const k=o.skrip;o.skrip=null;mulaGelut(o);if(G)G.skrip=k;else o.skrip=k});if(!P.a&&s>16){P.a=1;kata('Botak','Terus! Ada port kita kat belakang!')}if(player.pos.z<-39)H.tamatTempat()},
  aksi:lepasi};

 // ====================================================================== BABAK 23: cari jalan keluar dari halaman
 const PINTU23=[[[-5.6,-38.9],'Berkunci dari dalam.'],[[-2,-56],'Tak bergerak. Berkarat.']];
 BAB[23]={mula(b){siap(23,b,'servis',null);letak([.4,-44.6],0,[-1.2,-46.4],[1.8,-46.2],[2.6,-44.2]);kawan3().forEach((o,i)=>{o.hantu=true;o.skrip=(o,c,dt)=>{const q=[[-4.2,-51.6],[4.6,-42],[3.8,-49.6]][i];if(ke(o,c,q,.4,dt,.4)<.5)c.face=masa*.4+i*2}});jalan();song.set([190,.14]);siren(.12);stage.classList.add('lari4');P.cuba=[0,0];say('FIND A WAY OUT OF THE AREA',2.4)},
  tick(dt){const p=player,L=PINTU23.map((q,i)=>({q,i,d:jarak(p,q[0])})).filter(e=>!P.cuba[e.i]).sort((a,b)=>a.d-b.d)[0];tulis('<b>Cari jalan keluar</b>');P.di=L&&L.d<1.5?L:null;butang(P.di?'CUBA':'');if(L)tuju(L.q[0]);else{tuju([7,-47.7]);if(!P.dengar){P.dengar=1;P.dt=0;kata('Sazali','Shh. Ada orang.');for(let i=0;i<6;i++)snd.play('ft',.6,{x:13,z:-47.7},.9,.4+i*.32)}}
   if(P.dengar&&(P.dt+=dt)>5||p.pos.x>6.2&&p.pos.z<-45)H.tamatTempat()},
  aksi(){const L=P.di;if(!L||P.cuba[L.i])return;P.cuba[L.i]=1;player.yaw=L.i?PI:0;act(player,'tunjuk',{from:.9,rate:1.6});player.pose.sekali=1;setTimeout(()=>player.pose?.sekali&&siaga(player),0);snd.play('tn',.8,player.pos);snd.play('wd',.6,player.pos);kata('Along',L.q[1])}};

 // ====================================================================== BABAK 24: Lipan Bara. Ketua mereka memanjat pagar dan hilang, tidak boleh dipukul. Orangnya masuk bergelombang
 const ketuaLari=(o,c,dt)=>{const p=player;o.kt=(o.kt||0)+dt;c.x=c.z=0;c.block=false;if(o.s4)return;if(o.pos.x>18.4){o.pose=null;c.x=1;if(o.pos.x>21.5){o.man.visible=false;o.skrip=null;o.hantu=false;o.diam=true;o.hp=0;delete o.walls}return}
  if(o.kt<1.9){c.face=o.to(p);return}if(o.pose)siaga(o);if(o.pos.x>16.7){if(o.st==='move'){o.yaw=PI/2;lalu(o,{p:[18,-47.75],arah:PI/2,jenis:'panjat',d:.35,t:1.32});o.walls=tiada;snd.play('tn',.9,o.pos)}return}ke(o,c,[17.1,-47.75],1.1,dt,.2)};
 BAB[24]={mula(b){siap(24,b,'servis',null);const c=MISI4.lipan;letak([4.6,-47.6],PI/2,[3.4,-46.2],[3.4,-49],[2.4,-47.6]);P.g=semak;P.n=0;P.q=[];P.tg=0;
   const g=c.gelombang[P.g]||[];g.slice(0,4).forEach(([n,a],i)=>this.masuk(rivals[i+1],n,a,c.diri[i]));if(g[4])P.q.push(g[4]);P.f=g.length?'lawan':'pagar';
   if(!semak){const o=rivals[0];dress(o,'lipanK');taruk(o,[9.4,-47.7],-PI/2);o.hantu=true;o.kt=0;act(o,'tunjuk',{from:.6,rate:1.2});o.skrip=ketuaLari}
   H.lantai({kayu:[[1.4,-50.6]]});jalan();cm.yaw=-PI/2;song.set([1000,.32,'kejar']);say('ESCAPE THE LIPAN BARA',2.4);serbu(c);if(!semak)kata('Ketua Lipan Bara','Habihkan depa! Sorang pun jangan bagi lepaih!')},
  masuk(o,n,a,p){dress(o,n);taruk(o,p,0);o.yaw=o.to(player);o.kira=0;o.gt=0;o.vs=null;o.diam=!lawan;if(a)senjata(o,a);if(lawan){o.ai=null;siaga(o)}},
  tick(dt){const c=MISI4.lipan,p=player;if(P.buka){tulis('<b>Lari!</b>');tuju(T.keluar);butang();P.bt=(P.bt||0)+dt;for(const[i,o]of kawan3().entries())if(!o.skrip){o.hantu=true;o.release();o.hp=Math.max(o.hp,30);if(o.st==='fall')o.rise(true);o.skrip=(o,c,dt)=>ke(o,c,[24.8,-46.9-i*.7],1,dt)}if(p.pos.x>24)H.tamatTempat();return}
   // orang yang menunggu giliran masuk dari lorong servis, menggantikan mereka yang sudah tumbang
   for(const o of rivals)if(o.hp<=0)o.gt=(o.gt||0)+dt;
   if(P.q.length&&(P.tg-=dt)<0){const o=rivals.find(o=>!o.skrip&&(!o.man.visible||o.hp<=0&&o.gt>1.3));if(o){const[n,a]=P.q.shift(),jauh=p.pos.z>-42&&Math.abs(p.pos.x)<4;this.masuk(o,n,a,jauh?c.diri[P.q.length%4]:c.masuk[P.q.length%5]);P.tg=.55}}
   if(P.f==='lawan'){const g=c.gelombang,n=hidup()+P.q.length;tulis(`<b>Lawan Lipan Bara!</b><br>${n+g.slice(P.g+1).reduce((a,b)=>a+b.length,0)} orang lagi`);
    if(!P.q.length&&n<=(P.g<g.length-1?c.sisa:0)){P.g++;semak=P.g;p.hp=Math.min(100,p.hp+MISI4.pulih);snd.play('pr',.4);
     if(P.g<g.length){P.q=[...g[P.g]];P.tg=1.1;if(P.g===1){kata('Lipan Bara','Hoi! Depa ada kat sini! Mai semua!');P.kl=3.2}else kata('Botak','Ramai lagi! Dari lorong!')}
     else{P.f='pagar';kata('Sazali','Pagar tu! Tolak ramai-ramai, sebelum diorang datang lagi!')}}
    if(P.kl&&(P.kl-=dt)<=0){P.kl=0;kata('Jai','Mana ketua dia? Hilang! Panjat pagar!')}butang();return}
   const di=p.pos.x>16.2;tulis(di?`<b>Tolak pagar!</b> ${'■'.repeat(P.n)}${'□'.repeat(c.tolak-P.n)}`:'<b>Pergi ke pagar di hujung</b>');tuju([17,-47.75]);butang(di&&(p.st==='move'||p.st==='block')?'TOLAK':'')},
  aksi(){if(P.f!=='pagar'||player.pos.x<16.2||P.buka||player.st!=='move'||P.tt>masa)return;P.tt=masa+.22;P.n++;player.yaw=PI/2;player.jolt.set(1.3,0,0);snd.play('tn',1,player.pos,.8+P.n*.05);snd.play('gr',.5,player.pos);cm.kick.set(.05,0,0);if(P.n>=MISI4.lipan.tolak){P.buka=1;H.door('zink',1);H.plan(false);snd.play('wl',1,player.pos);snd.play('tn',1,player.pos,.6);kata('Along','Terbuka! Keluar, keluar!')}}};

 // ====================================================================== BABAK 25: lori sampah
 const KL=MISI4.lori,panjangL=()=>6+PETAK*3-T.hujung;
 BAB[25]={mula(b){siap(25,b,'lama','KENA LANGGAR',KL.lari);const d0=semak?KL.semak:0;P.d=d0;P.anjak=0;let z=6-d0;while(z<-90&&P.anjak<3){z+=PETAK;P.anjak++}letak([0,z],PI,[-1.3,z-2],[1.4,z-2.8],[0,z-4.6]);kawan3().forEach((o,i)=>{o.hantu=true;o.lx=[-1.3,1.4,0][i];o.skrip=(o,c,dt)=>this.rakan(o,c,dt,i)});
   [0,1].forEach(i=>{const o=rivals[i];dress(o,i?'crow2':'crow1');taruk(o,[0,z+9],PI);o.diam=true;o.skrip=(o,c)=>{c.x=c.z=0;c.face=PI}});
   B.halang=KL.jalan.filter(r=>r[0]>d0+8).flatMap(([d,...L])=>L.map(([x,n])=>{const g=barang(n);g.position.set(x,0,0);if(n==='motor')g.rotation.y=x>0?.5:-.4;scene.add(g);return{g,d,x,n,w:n==='papan'?4:n==='basah'?1:n==='motor'?.42:.72,p:n==='papan'?.16:n==='basah'?1.2:n==='motor'?.95:.4,v:null}}));
   Object.assign(P,{lx:0,jrk:semak?KL.jarak:16,bt:d0?2.2:1e9,bk:0,ram:KL.rempuhan.findIndex(r=>r>d0+12),f:'kejar',slip:0,lambat:0,kawal:(o,c,dt)=>this.along(o,c,dt)});if(P.ram<0)P.ram=9;jalan();song.set([2600,.34,'kejar']);kam=()=>this.kamera();const k=kam();camP.set(...k[0]);camL.set(...k[1]);camF=k[2];adaKam=true;kw=1;stage.classList.add('lari4');say('Jalan Lama',1.4);if(!semak)kata('Jai','Belakang! Lori tu!');this.benda(0)},
  zD(d){return 6-d+PETAK*P.anjak},
  along(o,c,dt){buffer.length=0;c.block=false;c.face=null;if(o.st==='taunt')siaga(o);const habis=P.f==='celah';P.slip=Math.max(0,P.slip-dt);P.lambat=Math.max(0,P.lambat-dt);let x=clamp(inp.x*1.25,-1,1);if(P.slip>0)x=P.slipX*.8;if(Math.abs(o.pos.x)>3.55&&Math.sign(x)===Math.sign(o.pos.x))x=0;const k=P.lambat>0?.6:1;c.x=x*.8*k;c.z=-k;if(habis&&o.pos.z<T.hujung+3&&o.pos.x<2.2){c.z=o.pos.x<1.7&&o.pos.z<T.hujung+1.2?0:-k*.5;c.x=Math.max(c.x,.5)}},
  // rakan berlari di depan Along dan memilih ruang yang kosong
  rakan(o,c,dt,i){const p=player.pos,mz=p.z-[2.2,3.2,5][i],d=6+PETAK*P.anjak-o.pos.z;if(o.s4)return;let x=[-1.4,1.5,.1][i]+(P.f==='celah'?0:0);if(P.f==='celah'&&o.pos.z<T.hujung+14)x=2.9;const buruk=X=>B.halang.some(h=>!h.v&&h.n!=='papan'&&h.d>d-.3&&h.d<d+6&&Math.abs(h.x-X)<h.w+.55)||B.botol.some(b=>b.aktif&&Math.abs(b.x-X)<1&&Math.abs(b.d-d)<3)||P.f==='rempuh'&&Math.abs(P.lx-X)<1.7;
   if(buruk(x)){x=[-3,-2,-1,0,1,2,3].filter(X=>!buruk(X)).sort((a,b)=>Math.abs(a-o.pos.x)-Math.abs(b-o.pos.x))[0]??x}o.lx=damp(o.lx,x,4,dt);const h=B.halang.find(h=>h.n==='papan'&&!h.v&&h.d>d&&h.d-d<1.7);if(h){this.lompat(o);return}
   c.x=clamp((o.lx-o.pos.x)*1.6,-.7,.7);c.z=-1;const beza=o.pos.z-mz;o.pos.z-=clamp(beza*1.1,-1.8,2.6)*dt;if(P.f==='celah'&&o.pos.z<T.hujung-2.4)o.man.visible=false},
  lompat(o){if(o.s4||o.st!=='move')return;o.stopOne();o.force('getup');o.play('lompat',1.5,.12);o.s4={y:1,t:0};snd.play('wh',.8,o.pos)},
  udara(o,dt){const L=o.s4;if(!L||L.y===undefined)return;L.t+=dt;const k=Math.min(1,L.t/.72),v=MOVE.run*(o===player?1:1);o.sT=0;o.yaw=PI;o.v.set(0,0,0);o.pos.z-=v*dt;o.pos.x=clamp(o.pos.x+(o===player?inp.x*2.2*dt:0),-3.7,3.7);o.pos.y=Math.max(.03,.62*Math.sin(PI*k));if(k>=1){o.s4=null;o.pos.y=0;o.stopOne();o.force('move');o.v.set(0,0,-v);snd.play('ft',1,o.pos)}},
  kamera(){const p=player.pos,u=P.f==='celah'?.3:0,g=P.f==='rempuh'?Math.sin(masa*38)*.03:0;return[[p.x*.55+g,9.4+u,p.z+11.2],[p.x*.62,0,p.z-.4],46]},
  benda(dt){const p=player;for(const h of B.halang){const z=this.zD(h.d);if(h.v){h.v.y-=12*dt;h.g.position.addScaledVector(h.v,dt);h.g.rotation.x+=dt*5;h.g.visible=h.g.position.y>-1}else{h.g.position.z=z;h.g.visible=Math.abs(z-p.pos.z)<34}}},
  baling(){const i=P.bk++%2,o=rivals[i],b=B.botol.find(b=>!b.aktif);if(!b)return;const T0=KL.ayun+KL.terbang,d=P.d+KL.lari*.97*T0+rnd(-.2,.5);if(B.halang.some(h=>!h.v&&h.n!=='basah'&&Math.abs(h.d-d)<4.5)||d>panjangL()-14){P.bt=.5;return}
   const x=clamp(P.bk%3===0?p2(player.pos.x):player.pos.x,-3.1,3.1);act(o,'throw',{from:0,rate:.37/KL.ayun});Object.assign(b,{aktif:true,o,x,d,t:-KL.ayun});b.cc.visible=b.isi.visible=true;snd.play('gl',.35,player.pos,1.6);if(P.bk<4||Math.random()<.3)kata(pilih(['Jai','Sazali','Botak']),P.bk===1?'Awas botol!':x>.4?'Kiri! Kiri!':x<-.4?'Kanan! Kanan!':'Awas botol!',1.3);function p2(v){return v+(v>0?-1.9:1.9)}},
  tick(dt){const p=player,D=panjangL();if(P.t>.01)for(const o of[p,...kawan3()])this.udara(o,dt);
   if(p.pos.z<-96&&P.anjak<3){P.anjak++;for(const o of[p,...kawan3(),...rivals.slice(0,2)])o.pos.z+=PETAK;for(const o of semua())for(const f of o.feet)f.lock=null;camP.z+=PETAK;camL.z+=PETAK;cm.look.z+=PETAK;for(const b of B.botol)if(b.a)b.a.z+=PETAK}
   P.d=6+PETAK*P.anjak-p.pos.z;this.benda(dt);
   // --- lori
   const L=B.lori;L.visible=true;let mau=KL.jarak;if(P.f==='rempuh'){P.rt+=dt;const w=KL.amaran;L.dx=P.lx;B.lorong.visible=true;B.lorong.position.set(P.lx,.05,p.pos.z-2);B.lorong.material.opacity=.18+.22*Math.max(0,Math.sin(P.rt*16));if(P.rt>w){mau=-2.6;P.jrk-=dt*9;if(P.jrk<-2.6)P.jrk=-2.6;if(!P.kena&&P.jrk<.55&&Math.abs(p.pos.x-P.lx)<1.42&&!p.s4){P.kena=1;sakit(KL.rempuh,PI,'sl');p.pos.x+=(p.pos.x>=P.lx?1:-1)*.9;P.lambat=.35;if(p.hp>0)p.inv=1}if(P.rt>w+1.25){P.f='undur';B.lorong.visible=false;if(!P.kena)kata('Botak',pilih(['Nyaris! Jangan berhenti!','Dia nak langgar betul-betul!']),1.6)}}else pesan('<b>LORI! Tukar lorong!</b>')}
   else{mau=P.f==='celah'?KL.jarak-1:KL.jarak;P.jrk=damp(P.jrk,mau,P.f==='undur'?1.5:.75,dt);if(P.f==='undur'&&P.jrk>KL.jarak-.7)P.f='kejar';P.lx=damp(P.lx,clamp(p.pos.x*.55+Math.sin(masa*.7)*.8,-2.4,2.4),1.1,dt)}
   let lz=p.pos.z+P.jrk;if(P.f==='celah')lz=Math.max(lz,T.hujung+.8);L.position.set(P.lx,Math.sin(masa*23)*.018,lz);L.rotation.z=Math.sin(masa*9)*.012;L.rotation.y=clamp((P.lx-(P.lx0??P.lx))/Math.max(dt,.001)*-.05,-.12,.12);P.lx0=P.lx;const lm=T.lamps.at(-1);lm[0]=P.lx;lm[1]=1.6;lm[2]=lz-3.2;lm[3]=2.6;lm[4]=2.1;lm[5]=1.2;T.pasang?.();
   rivals.slice(0,2).forEach((o,i)=>{o.pos.set(P.lx+(i?.55:-.55),LORI.atas+L.position.y,lz+1.02);o.tinggi=o.pos.y;o.walls=tiada;bayang(o,false);o.yaw=PI});
   deru('lori','lori',clamp(1.1-P.jrk*.05,.3,1),P.f==='rempuh'?1:.35);
   for(const h of B.halang)if(!h.v&&this.zD(h.d)>lz-.1&&Math.abs(h.x-P.lx)<1.2+h.w&&h.n!=='basah'){h.v=V(rnd(-3,3),rnd(3,5),2);snd.play('tn',.8,h.g.position);snd.play('wk',.6,h.g.position)}
   // --- botol dan kaca
   if(P.f==='kejar'&&(P.bt-=dt)<0&&P.d<D-18){P.bt=P.d<120?2.9:rnd(1.7,2.3);this.baling()}if(P.d>17&&P.bt>1e8)P.bt=0;
   for(const b of B.botol)if(b.aktif){b.t+=dt;const z=this.zD(b.d),k=b.t/KL.terbang,s=1+(1-clamp(k,0,1))*.9;b.cc.position.set(b.x,.06,z);b.cc.scale.setScalar(s);b.isi.position.set(b.x,.055,z);b.isi.scale.setScalar(clamp((b.t+KL.ayun)/(KL.ayun+KL.terbang),.1,1));if(b.t>=0){if(!b.a){b.a=b.o.b.R_Hand.getWorldPosition(V());b.g.visible=true;snd.play('wh',.8,p.pos)}const q=b.g.position;q.set(lerp(b.a.x,b.x,k),lerp(b.a.y,.1,k)+Math.sin(PI*k)*1.5,lerp(b.a.z,z,k));b.g.rotation.x-=dt*13;b.g.rotation.z+=dt*4;
     if(k>=1){b.aktif=false;b.a=null;b.g.visible=b.cc.visible=b.isi.visible=false;const w=V(b.x,0,z);snd.play('gl',1,w);snd.play('gl',.5,w,1.5);const s=B.serpih.find(s=>s.t<=0)||B.serpih[0];s.t=KL.serpih;s.d=b.d;s.x=b.x;s.k=0;if(Math.hypot(p.pos.x-b.x,p.pos.z-z)<.95){sakit(KL.botol,PI);P.lambat=.3;s.k=1}}}}
   for(const s of B.serpih){if(s.t<=0){s.visible=s.cc.visible=false;continue}s.t-=dt;const z=this.zD(s.d);s.visible=s.cc.visible=true;s.position.set(s.x,0,z);s.cc.position.set(s.x,.05,z);s.material.opacity=Math.min(1,s.t);s.cc.material.opacity=Math.min(.6,s.t);if(!s.k&&p.pos.y<.12&&Math.hypot(p.pos.x-s.x,p.pos.z-z)<.72){s.k=1;sakit(KL.kaca,p.yaw,'gl');P.lambat=.3}}
   // --- halangan
   for(const h of B.halang){if(h.v||h.k)continue;const dz=Math.abs(h.d-P.d);if(dz>h.p+.3||Math.abs(p.pos.x-h.x)>h.w+.26)continue;if(p.pos.y>.2&&h.n!=='motor'&&h.n!=='peti')continue;h.k=1;if(h.n==='basah'){P.slip=.55;P.slipX=p.v.x>0?1:-1;snd.play('wh',.7,p.pos);say('Licin!',.6);continue}sakit(KL.halang,PI,'kk');snd.play(h.n==='tong'||h.n==='motor'?'tn':'wk',1,p.pos);P.lambat=.5;P.jrk=Math.max(2.4,P.jrk-1.1);if(h.n!=='motor')h.v=V(rnd(-1.5,1.5),3.6,-4.5)}
   // --- rempuhan, checkpoint, dan celah di hujung
   if(P.f==='kejar'&&P.d>KL.rempuhan[P.ram]){P.ram++;P.f='rempuh';P.rt=0;P.kena=0;P.lx=clamp(p.pos.x,-2.3,2.3);bunyiHon(.12);snd.play('sl',.5,p.pos,.6);kata(pilih(['Jai','Sazali']),'Tepi! Tepi!',1.2)}else if(P.f!=='rempuh')pesan(P.d<16?'Joystick <b>kiri</b> dan <b>kanan</b> untuk mengelak':P.d>D-26&&P.f==='celah'?'<b>Masuk celah di KANAN!</b>':P.d<50&&P.bk&&P.bk<3?'Jauhi <b>bulatan merah</b>':'');
   if(!semak&&P.d>KL.semak){semak=1;p.hp=Math.min(100,p.hp+MISI4.pulih);snd.play('pr',.4);kata('Jai','Jangan berhenti!')}
   if(P.f!=='celah'&&P.d>D-34){P.f='celah';B.lorong.visible=false;kata('Sazali','Celah tu! Kanan! Lori tak muat!')}if(P.f==='celah')tuju([2.9,T.hujung]);
   const h=B.halang.find(h=>h.n==='papan'&&!h.v&&h.d>P.d);{const d=h?h.d-P.d:99,k=d<7&&!p.s4;anakPanah(k?'atas':null,clamp((d-2.3)/4.7,0,1),p,d<=2.3);P.awal=k&&d>2.3;if(!k)P.niat=null;else if(P.niat&&d<=2.3){P.niat=null;this.lompat(p)}}butang('LOMPAT');tulis(`<b>Lari dari lori!</b><br>${Math.max(0,D-P.d)|0} m lagi`);
   if(p.pos.z<T.hujung-1.6&&p.pos.x>1.9){p.hp=Math.max(p.hp,25);H.tamatTempat()}},
  aksi(){if(P.awal)P.niat=1;else this.lompat(player)}};
 const tiada=()=>{};

 // ====================================================================== BABAK 26: celah rumah kedai
 BAB[26]={mula(b){siap(26,b,'celah','KENA TANGKAP',MISI4.celah.lari);bukaJalur(T.laluan,T.halang);const s=semak?jalur.n[2]+1.6:3.0,q=jalur.di(s),d=x=>{const k=jalur.di(s+x);return[k[0],k[1]]};letak([q[0],q[1]],q[2],d(1.3),d(2.3),d(3.3));P.seg=q[3];P.kunciW=null;kawan3().forEach((o,i)=>{o.hantu=true;o.sisi=[-.4,.4,0][i];o.skrip=(o,c,dt)=>susur(o,c,dt,jalur.ukur(player.pos.x,player.pos.z)+[2,3.2,4.6][i])});
   {const L=rivals.slice(0,3),di=(x,m=0)=>{const k=jalur.di(Math.max(0,s-x));return{p:[k[0]+Math.cos(k[2])*m,k[1]-Math.sin(k[2])*m],yaw:k[2],sisi:m}};L.forEach((o,i)=>dress(o,['crow1','crow3','crow4'][i]));pengejar(L,semak?[di(3),di(4.4,.45),di(5.8,-.45)]:[di(2.3),di(3.1,.45),di(3.8,-.45)])}P.kawal=(o,c,dt)=>this.along(o,c,dt);jalan();cm.yaw=jalur.a[P.seg]-PI;jauhkan();song.set([2200,.32,'kejar']);stage.classList.add('lari4');say('Celah Rumah Kedai',1.5);if(!semak)kata('Crow','Diorang masuk celah! Turun! Kejar!')},
  // joystick mengikut kamera. Di simpang, tolak ke arah anak panah; selagi joystick tidak dilepaskan Along terus berlari walaupun kamera berpusing
  along(o,c,dt){buffer.length=0;c.block=false;c.face=null;c.x=c.z=0;if(o.s4||o.st!=='move'){if(o.st==='taunt')siaga(o);return}const m=Math.min(1,Math.hypot(inp.x,inp.y));if(m<.15){P.kunciW=null;return}const w=Math.atan2(inp.x,inp.y),seg=P.seg,a=jalur.a[seg],b=jalur.a[seg+1],s=jalur.ukur(o.pos.x,o.pos.z),sisa=jalur.n[seg+1]-s;if(P.kunciW!==null&&Math.abs(wrap(w-P.kunciW))>.6)P.kunciW=null;
   if(b!==undefined&&sisa<2.1){const mau=-wrap(b-a);if(P.kunciW===null&&Math.abs(wrap(w-mau))<.8){P.seg++;P.kunciW=w;snd.play('ft',1,o.pos);return}}
   const r=P.kunciW!==null?0:w,A=jalur.a[P.seg],arah=A-(Math.abs(r)<.75?r*.35:r),h=jalur.halang.find(h=>h.s>s-.05);let x=Math.sin(arah),z=Math.cos(arah);const q=jalur.di(Math.max(jalur.n[P.seg],Math.min(s,jalur.n[P.seg+1]-.02))),e=(q[0]-o.pos.x)*Math.cos(A)-(q[1]-o.pos.z)*Math.sin(A);x+=Math.cos(A)*e*.35;z-=Math.sin(A)*e*.35;if(h&&h.jenis==='jurang'&&h.s-h.d-s<.12&&Math.cos(arah-A)>0)return;c.x=x*m;c.z=z*m},
  tick(dt){const p=player,A=jalur.a[P.seg],s=halangButang(2);cm.yaw+=wrap(A-PI-cm.yaw)*(1-Math.exp(-5*dt));cm.rate=0;const b=jalur.a[P.seg+1],sisa=jalur.n[P.seg+1]-s;
   if(b!==undefined&&!P.h&&sisa<5.5&&!p.s4){const k=wrap(b-A)>0?'kiri':'kanan';anakPanah(k,sisa/5.5);if(sisa<3.6&&P.kunciW===null&&laju())P.pelan=LAMBAT.putih+.1;pesan(`Tolak ke <b>${k.toUpperCase()}</b>`)}else pesan(P.nanti&&!GLIF[P.nanti.jenis]?`Tekan <b>${TEKS[P.nanti.jenis]}</b>`:'');
   if(!semak&&P.seg>=2){semak=1;p.hp=Math.min(100,p.hp+MISI4.pulih);snd.play('pr',.4)}if(P.seg===1&&!P.a){P.a=1;kata('Botak','Bawah pintu tu! Tunduk!')}if(P.seg===2&&!P.b){P.b=1;kata('Sazali','Ada lubang! Lompat!')}if(P.seg===3&&!P.c){P.c=1;kata('Jai','Tangga flat! Naik!')}
   kejar(P.L,MISI4.celah,dt,o=>{o.b4.t=.55;o.yaw=o.to(p);act(o,pilih(['rjab','strR','hookL']),{rate:1.5});sakit(MISI4.celah.pukul,o.yaw);p.inv=1.6;p.v.set(Math.sin(o.yaw)*4,0,Math.cos(o.yaw)*4)});
   tulis('<b>Lari! The Crow di belakang</b>');const k=jalur.di(s+1.5);panahDepan(k[2]);jauhT=jalur.s-s;penandaKe(T.keluar);if(s>jalur.s-1.2)H.tamatTempat()},
  aksi:lepasi};

 // ====================================================================== BABAK 27, 28: larian pandangan sisi. Kanan skrin = -z
 const S4=MISI4.sisi;
 const sisi=(n,nama,tajuk,mulaKata)=>({mula(b){siap(n,b,nama,n===28?'TERJATUH':'KENA TANGKAP',S4.lari);const z=semak?P0(T):T.mula-(n===27?3.2:2.8);/* Along mula lebih ke depan supaya semua pengejar sudah nampak dari awal, bukan muncul kemudian */P.arasA=T.aras(z);letak([0,z],PI,[0,z-1.6],[0,z-2.7],[0,z-3.8]);[player,...kawan3()].forEach((o,i)=>{o.s4={y:T.aras(o.pos.z)??P.arasA,vy:0,ls:0,i};atas(o,o.s4.y);if(i){o.hantu=true;o.skrip=(o,c,dt)=>this.lain(o,c,dt,player.pos.z-[0,2.3,3.7,5.2][i],1)}});
    P.L=rivals.slice(0,3);P.L.forEach((o,i)=>{dress(o,['crow1','crow2','crow4'][i]);const q=semak?z+S4.jarak+i*1.3:T.mula+(n===27?1.6:1.2)-(2-i)*.9;taruk(o,[0,q],PI);o.s4={y:T.aras(q)??P.arasA,vy:0,ls:0,i:4+i};atas(o,o.s4.y);o.diam=true;o.b4={t:0};o.skrip=(o,c,dt)=>{if(o.b4.t>0){c.x=c.z=0;c.face=PI;return}const jrk=o.pos.z-player.pos.z,mau=S4.dekat+i*S4.selang+(P.jeda>0?1:0);this.lain(o,c,dt,player.pos.z+.5,S4.kejar/S4.lari*clamp(1+(jrk-mau)*(jrk>mau?.09:.13),P.jeda>0?.55:.92,S4.pecut))}});
    P.jeda=2.6;P.kawal=(o,c,dt)=>this.along(o,c,dt);jalan();cm.yaw=PI/2;kam=()=>this.kamera();const k=kam();camP.set(...k[0]);camL.set(...k[1]);camF=k[2];adaKam=true;kw=1;song.set([2600,.32,'kejar']);stage.classList.add('lari4');say(tajuk,1.5);if(!semak)kata(...mulaKata)},
  kamera(){const p=player,y=P.ky=damp(P.ky??p.pos.y,T.aras(p.pos.z)??P.arasA,3,1/60);return n===27?[[12,2.7+y,p.pos.z-2.2],[0,1.25+y,p.pos.z-2.6],37]:[[13.6,3.6+y,p.pos.z-2.4],[0,1.05+y,p.pos.z-2.9],39]},
  along(o,c,dt){buffer.length=0;c.x=c.z=0;c.block=false;c.face=null;if(o.st==='taunt')siaga(o);const u=inp.y>.62,d=inp.y<-.62;if(u&&!P.u)this.aksi(0);if(d&&!P.dn)this.aksi(1);P.u=u;P.dn=d;const x=Math.abs(inp.x)>.2?clamp(inp.x*1.3,-1,1):0;P.x=x;c.z=-x},
  // orang lain: sampai ke z yang diberi, lompat dan tunduk sendiri
  lain(o,c,dt,mau,laju){const L=o.s4;c.x=c.z=0;c.face=null;c.block=false;if(!L)return;const beza=o.pos.z-mau,r=T.rintang.find(r=>r.z<o.pos.z&&o.pos.z-r.z<1.75);if(L.vy===0&&o.st==='move'&&beza>.3){if(r&&o.pos.z-r.z>.7){if(r.jenis==='lompat')this.lompat(o);else if(!L.ls)this.luncur(o)}else if(T.aras(o.pos.z-.75)===null)this.lompat(o)}L.pandu=beza>.2?laju*clamp(.35+beza*.4,.3,o.rival?1.3:1.12):0;c.z=-L.pandu;if(!L.pandu)c.face=PI},
  lompat(o){const L=o.s4;if(!L||L.udara||o.st!=='move'&&!L.ls)return;L.ls=0;L.udara=1;L.vy=S4.lompat;o.stopOne();o.force('getup');o.play('lompat',1.2,.16);snd.play('wh',.8,o.pos)},
  luncur(o){const L=o.s4;if(!L||L.udara||L.ls||o.st!=='move')return;L.ls=S4.luncur;o.stopOne();o.force('getup');o.play('roll',2.05,.12);snd.play('bf',.4,o.pos)},
  fizik(o,dt){const L=o.s4;if(!L||!o.man.visible)return;const p=o===player,g=T.aras(o.pos.z),v=(p?P.x??0:L.pandu??0)*S4.lari;o.pos.x=damp(o.pos.x,[0,.35,-.35,.1,-.1,.4,-.45][L.i],5,dt);if(L.udara||L.ls){const u=L.ls?Math.max(Math.abs(v),S4.lari*.85)*(p&&P.x<0?-1:1):p?v:Math.max(v,S4.lari*.9);o.sT=0;o.v.set(0,0,0);o.yaw=p&&P.x<-.2&&!L.ls?0:PI;o.pos.z-=u*dt}
   if(L.ls){L.ls-=dt;if(L.ls<=0){L.ls=0;o.stopOne();o.force('move');o.v.set(0,0,-S4.lari*.8)}if(g===null){L.udara=1;L.vy=0;L.ls=0}}
   if(L.udara||g===null||L.y>g+.05){if(!L.udara){L.udara=1;L.vy=0}L.vy-=S4.graviti*dt;L.y+=L.vy*dt;if(g!==null&&L.y<=g&&L.vy<=0){if(L.y>g-.95||!p){const rendah=L.y<g-.3;L.y=g;L.vy=0;L.udara=0;o.stopOne();o.force('move');o.v.set(0,0,-Math.abs(v)*(rendah?.3:.9));snd.play('ft',1.1,o.pos);if(n===28)snd.play(rendah?'gr':'wk',.4,o.pos);if(rendah&&p)say('Nyaris!',.7)}}
     if(p&&L.y<(P.arasA-2.4)){this.jatuh();return}if(!p&&L.y<P.arasA-3){L.y=g??P.arasA;L.vy=0}}else{L.y=g;if(p&&o.st==='move'){P.arasA=g;P.selamat=o.pos.z}}
   o.tinggi=o.pos.y=L.y;o.walls=tiada},
  jatuh(){const p=player,L=p.s4;sakit(S4.jatuh,PI,'bf');let z=P.selamat??T.mula;while(T.aras(z+.9)===null||T.aras(z)===null)z+=.2;set(p,[0,Math.min(z+.9,T.mula)],PI);Object.assign(L,{y:T.aras(p.pos.z),vy:0,udara:0,ls:0});p.stopOne();p.force('move');p.inv=1.6;atas(p,L.y);P.jeda=2.4;say('Lompat dari hujung bumbung',1.4)},
  tick(dt){const p=player;P.jeda=(P.jeda||0)-dt;P.L.forEach(o=>{o.b4.t-=dt;if(o.b4.t<=0&&!o.man.visible){o.man.visible=true;o.s4.pandu=.8;snd.play('wd',.8,o.pos)}});dengarKejar(P.L,dt,Math.min(...P.L.map(o=>o.pos.z-p.pos.z)));for(const o of[p,...kawan3(),...P.L])this.fizik(o,dt);if(p.hp<=0)return;
   for(const o of P.L)if(o.man.visible&&o.b4.t<=0){if(P.jeda<=0&&Math.abs(o.pos.z-p.pos.z)<.85&&Math.abs(o.pos.y-p.pos.y)<1&&p.inv<=0&&!o.s4.udara){P.jeda=1.9;o.b4.t=.6;act(o,pilih(['rjab','strR']),{rate:1.5});sakit(S4.pukul,PI);p.inv=1.5;p.v.z=-4}}
   sorot(3.4,p.pos.y+2.6,p.pos.z-.8,1.5);const L=p.s4;for(const r of T.rintang){const dz=Math.abs(p.pos.z-r.z);if(r===P.abai){if(dz>1)P.abai=null;continue}if(dz>r.d+.2)continue;const g=T.aras(r.z)??0,ok=r.jenis==='lompat'?p.pos.y-g>r.h-.34:L.ls>0;if(!ok&&p.inv<=.05){P.abai=r;sakit(S4.langgar,PI,'kk');snd.play(r.jenis==='lompat'?'wk':'tn',1,p.pos);if(!L.udara){L.ls=0;p.stopOne();p.force('hit',{len:.38,face:PI,side:'front'});p.play('hitc',.9);p.v.set(0,0,-1.2)}else P.abai=r}}
   // petunjuk: anak panah besar sebelum halangan atau jurang
   const r=T.rintang.find(r=>r.z<p.pos.z-.2);let d=r?p.pos.z-r.z-r.d:99,k=r&&(r.jenis==='lompat'?'atas':'bawah');for(let q=.2;q<d&&q<6.2;q+=.3)if(T.aras(p.pos.z-q)===null){d=q;k='atas';break}{const m=!k?0:k==='bawah'?2.6:r&&d===p.pos.z-r.z-r.d?2.2:.9;anakPanah(d<6&&!L.udara&&!L.ls?k:null,clamp((d-m)/(6-m),0,1),p,!!k&&d<=m)}const had=!k?0:k==='bawah'?2.6:r&&d===p.pos.z-r.z-r.d?2.2:.9,sd=!!k&&d<=had;P.awal=k&&!sd&&d<6&&P.x>.3?k:null;P.pelan=k&&d<LAMBAT.jarak+.6&&!L.udara&&!L.ls&&laju()&&P.x>.3?P.niat?LAMBAT.sudah:sd?LAMBAT.hijau:LAMBAT.putih:1;if(P.niat&&P.niat!==k)P.niat=null;if(P.niat&&sd){P.niat=null;k==='bawah'?this.luncur(p):this.lompat(p)}butang('LOMPAT','TUNDUK');if(P.t<6)pesan('Joystick <b>kanan</b> untuk lari');else pesan('');penandaKe([p.pos.x,p.pos.z],p.pos.y+2.05);
   jauhT=Math.max(0,p.pos.z-T.habis);tulis(`<b>${n===27?'Lari ikut koridor':'Lari atas bumbung'}</b>`);if(!semak&&p.pos.z<(T.mula+T.habis)/2){semak=1;p.hp=Math.min(100,p.hp+MISI4.pulih);snd.play('pr',.4);kata(...(n===27?['Sazali','Hujung tu ada tangga ke atas!']:['Botak','Jangan pandang bawah!']))}if(p.pos.z<T.habis)H.tamatTempat();
   [p,...kawan3(),...P.L].forEach((o,i)=>{const m=bulat[i],y=T.aras(o.pos.z);m.visible=o.man.visible&&y!==null;m.position.set(o.pos.x,(y??0)+.03,o.pos.z)})},
  pijak(z){z=Math.min(z,T.mula+1);while(T.aras(z)===null)z+=.3;return z},
  // tekan awal selagi anak panah putih: diingat, dibuat bila anak panah hijau
  aksi(k){if(P.awal===(k?'bawah':'atas')&&!player.s4?.udara){P.niat=P.awal;return}k?this.luncur(player):this.lompat(player)}});
 const P0=T=>{let z=(T.mula+T.habis)/2-1;while(T.aras(z)===null||T.aras(z+1.4)===null||T.aras(z-1.4)===null||T.rintang.some(r=>Math.abs(r.z-z)<1.6))z-=.3;return z};
 BAB[27]=sisi(27,'flat','Flat Seri Perdana',['Sazali','Lari ikut koridor!']);BAB[28]=sisi(28,'atap','Atap Rumah Kedai',['Jai','Ikut bumbung! Lompat!']);

 // ---------- dipanggil enjin
 function aksi(k=0){if(H.st!=='lari'||player.hp<=0||G)return;BAB[cp]?.aksi?.(k)}
 function tick(dt){K2.barkTick(dt);masa+=dt;P.t+=dt;P.pelan=1;luka=Math.max(0,luka-dt*1.6);merah.style.opacity=luka*.8;padamTuju();for(const o of semua())if(o.s4&&o.s4.y===undefined)lalaTick(o,dt);if(G)gelutTick(dt);if(R)R.elak=G||P.tangkap?[{x:player.pos.x,z:player.pos.z,r:2.7}]:[];if(P.tangkap){R?.tick(dt,true);if(cp===21)KC?.tick(dt);butang();tulis('');cm.buru=null;}else BAB[cp].tick(dt);if(P)lambatkan(H.st==='lari'&&!G?P.pelan??1:1,dt);tulisMob();if(H.st==='win'){butang();pesan('');anakPanah(null);padamTuju()}}
 const q1=V(),q2=V();
 function view(dt){T=H.tempat||T;if(sirenK&&T?.siren){sirenT+=dt;const h=sirenT*7,a=Math.max(0,Math.sin(h)),b=Math.max(0,-Math.sin(h));T.siren.forEach((s,i)=>{const[r,u]=i%2?[b,a]:[a,b];s[3]=r*5*sirenK;s[4]=.15*sirenK;s[5]=u*6*sirenK});T.pasang?.();R?.siren(a*.16*sirenK,0,b*.22*sirenK);KC?.siren(a*.1*sirenK,0,b*.14*sirenK)}
  if(B)for(const p of B.polis)if(p.visible&&p.nyala)p.kelip(sirenT||masa);if(H.st==='cut'||H.st==='done')R?.grp.visible&&R.tick(dt,true);adegan?.(dt);
  for(const o of semua()){if(o.tinggi!==undefined&&H.st!=='lari')o.pos.y=o.tinggi;if(o.hantu||o.diam||o.tinggi)o.ring.visible=false}if(player.s4)player.ring.visible=false;
  if(H.st!=='lari'){adaKam=false;kw=0;return}
  const on=!!kam;kw=damp(kw,on?1:0,on?4:5,dt);if(!on&&kw<.02){kw=0;adaKam=false;if(cam.fov!==40){cam.fov=40;cam.updateProjectionMatrix()}return}if(on){const[p,l,f]=kam();q1.set(...p);q2.set(...l);q1.y=Math.max(.5,q1.y+(cm.pitch-CAM.pitch)*5);if(!adaKam){camP.copy(q1);camL.copy(q2);camF=f;adaKam=true}else{const r=cp===25||cp>26?11:5;for(const k of['x','y','z']){camP[k]=damp(camP[k],q1[k],r,dt);camL[k]=damp(camL[k],q2[k],r,dt)}camF=damp(camF,f,5,dt)}}
  const k=ease(kw),a=cam.position.clone(),q=cam.quaternion.clone();cam.position.copy(camP).add(cm.kick);cam.lookAt(camL);if(k<.999){cam.position.lerpVectors(a,cam.position.clone(),k);cam.quaternion.slerpQuaternions(q,cam.quaternion.clone(),k)}cam.fov=lerp(40,camF,k);cam.updateProjectionMatrix()}
 misi.K={mula:(n,b)=>BAB[n].mula(b),tick,pandu,view,buang,bersih:K2.bersih,fling:K2.fling,pistol:K2.pistol,pisau:K2.pisau,pegang:K2.pegang,kunci:null,lepas(){buang();K2.lepas();K2.bersih();T=null;P=null;lawan=null;for(const o of semua()){o.skrip=null;o.b4=null;o.s4=null;delete o.tinggi;delete o.walls;o.pos.y=0;bayang(o,true)}},get P(){return P},get G(){return G},get lawan(){return lawan},get semak(){return semak},set semak(v){semak=v},get label(){return label},get label2(){return label2},get T(){return T},get jalur(){return jalur},get B(){return B},get R(){return R},get KC(){return KC},BAB,aksi};
 // ====================================================================== CUTSCENE. Muka mesti di tengah: kotak hitam menutup 14% atas dan bawah
 const muka=(b,a,{s=1,j=1.15,fov=34,y=1.6,t=.14}={})=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,x=dx/l,z=dz/l,nx=-z*s,nz=x*s;const at=(j,n)=>[b[0]-x*j+nx*n,y+.04,b[1]-z*j+nz*n];return{a:at(j+t,.52),b:at(j,.46),l:[b[0],y,b[1]],fov:fov+3}};
 const hadap=(o,p,q)=>{taruk(o,p,ang(p,q));o.mark={x:p[0],z:p[1],go:0,face:ang(p,q)}},pandangan=(...l)=>{for(const[o,t]of l)o.look2=t},bicara=(o,f=.5,r=1.1)=>{diri(o);act(o,'cakap',{from:f,rate:r})};
 const bersihCut=()=>{adegan=null;for(const o of semua()){o.skrip=null;o.hands0=null;o.look2=null}},sorokSemua=()=>{bersihCut();sorokBenda();for(const o of semua())taruk(o,[0,30],0,false)};
 const baju=()=>{dress(zali(),'sazali');dress(botak(),'botak')},cahaya=(k,x,z,y=1.4)=>{const l=(H.tempat.siren||[])[0];if(l){l[0]=x;l[1]=y;l[2]=z;l[3]=2.6*k;l[4]=2.1*k;l[5]=1.2*k;H.tempat.pasang()}};
 // --- pembukaan: ucapan Samad. Satu pergerakan kamera dipecah kepada beberapa baris sarikata
 const SM=[0,-10.95],Y0=.8,depan=[[-.7,-6.7],[-1.9,-7.0],[1.7,-6.9],[.6,-6.6]];
 const pecah=(n,A,B)=>{const m=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);return Array.from({length:n},(_,i)=>({a:m(A.a,B.a,i/n),b:m(A.a,B.a,(i+1)/n),l:m(A.l,B.l,i/n),m:m(A.l,B.l,(i+1)/n),fov:A.fov}))};
 const dekatS=(x,z,fov=33,y=2.42)=>({a:[x,y+.12,z],l:[0,y,SM[1]],fov}),D=t=>+(1.25+t.length*.056).toFixed(1);
 const baris=(teks,sh,on={})=>teks.map((t,i)=>({d:D(t),line:['Samad',t],s:sh[i],on:on[i]}));
 const u1=pecah(3,dekatS(1.5,-7.9,36),dekatS(.75,-8.9,36)),u2=pecah(2,dekatS(-1.7,-8.4,34),dekatS(-1.0,-8.9,34)),u3=pecah(2,dekatS(.9,-8.7,30),dekatS(.55,-8.9,30)),u6=pecah(2,dekatS(.35,-8.6,34),dekatS(.1,-9.0,34));
 const cakapS=(f=.3)=>()=>{act(bos(),'cakap',{from:f,rate:.85})},pentas=o=>atas(o,Y0);
 const PIDATO=[
  {d:7.5,set:'himpun',s:{a:[11.5,8.6,12.5],b:[5.5,6.2,8.5],l:[-1,1,-6],m:[0,1.4,-9],fov:52},on(){sorokSemua();rusuh21(false);siapBenda();song.set([210,.2]);baju();dress(bos(),'samad');taruk(bos(),[4.8,-11.6],-PI/2,false);isiRamai([...depan.map(p=>[p[0],p[1],1.05]),[-2.4,-8,1.3],[0,-8,1.4],[2.2,-8,1.2],[-3.4,6,1],[-3,3.5,1],[-2.6,1.2,.95],[-2.2,-1,.95],[-1.8,-3,.9]]);R.sorak=.12;[player,jai(),zali(),botak()].forEach((o,i)=>{hadap(o,depan[i],SM);o.look2=bos()});act(botak(),'arms',{loop:true});sorak(5,.06)}},
  {d:6.5,s:{a:[-3.3,1.72,6],b:[-1.9,1.75,-2.4],l:[0,2.0,-11],fov:46},on(){R.sorak=.2},at:[[1.5,()=>snd.play('gl',.3)],[3.4,()=>snd.play('wd',.3)]]},
  {d:5,s:{a:[3.6,1.75,-7.0],b:[2.9,1.9,-7.4],l:[2.6,2.0,-11.2],m:[.6,2.2,-11],fov:42},on(){const o=bos();o.man.visible=true;taruk(o,[3.4,-11.4],-PI/2);pentas(o);goTo(o,SM,0,.45);R.sorak=.85;sorak(5.2,.3)},at:[[.3,()=>snd.play('ft',.8)],[1.2,()=>{const a=ac();if(a)bunyiHon(.03)}]]},
  {d:3.2,s:{a:[-4.6,3.4,-9.2],b:[-4.2,3.3,-9.4],l:[1.5,1.0,-3.5],fov:50},on(){R.sorak=.7},at:[[1.2,()=>{R.sorak=.25}],[2.2,()=>{R.sorak=0}]]},
  ...baris(['Korang semua tahu, geng kita ni bukan baru semalam wujud.','Sebelum negara ni merdeka lagi, orang kita dah bertapak.','Zaman berubah, bandar berubah, tapi kita masih berdiri.'],u1,{0:()=>{R.sorak=0;const o=bos();taruk(o,SM,0);pentas(o);cakapS(.2)()}}),
  {d:D('Kita bukan kuat sebab seorang dua orang. Kita kuat sebab kita ada satu sama lain.'),line:['Samad','Kita bukan kuat sebab seorang dua orang. Kita kuat sebab kita ada satu sama lain.'],s:u2[0]},
  {d:D('Ada yang dah lama bersama aku. Ada yang baru masuk, tapi semua ada tempat masing-masing.'),line:['Samad','Ada yang dah lama bersama aku. Ada yang baru masuk, tapi semua ada tempat masing-masing.'],s:{a:[-2.6,1.75,-9.0],b:[-1.2,1.7,-8.9],l:[-1.3,1.55,-6.8],m:[.5,1.55,-6.7],fov:38},on(){act(jai(),'angguk',{rate:.8})}},
  ...baris(['Aku nak tengok orang kita naik.','Aku nak orang yang selama ni bekerja di belakang tabir, yang setia,'],u3,{0:cakapS(2.2)}),
  {d:D('yang tak pernah tinggalkan kawan, dapat tempat yang sepatutnya.'),line:['Samad','yang tak pernah tinggalkan kawan, dapat tempat yang sepatutnya.'],s:{a:[.9,1.72,-8.3],b:[.6,1.7,-8.1],l:[-.65,1.58,-6.7],fov:34},on(){pandangan([zali(),bos()]);diri(player)}},
  ...baris(['Malam ni bukan tentang siapa paling besar, siapa paling digeruni.','Malam ni kita ingat siapa kita, dari mana kita datang, dan siapa yang berdiri bersama kita.'],pecah(2,{a:[-1.1,2.7,-12.95],l:[.5,1.9,-6],fov:50},{a:[-1.1,2.7,-12.9],l:[.6,1.8,-6],fov:50}),{0:cakapS(3)}),
  ...baris(['Biar orang luar cakap apa pun.','Selagi kita tak lupa orang kita sendiri, selagi tu kita takkan mudah tumbang.'],pecah(2,dekatS(-.9,-8.8,30),dekatS(-.5,-9.0,30)),{0:cakapS(1)}),
  ...baris(['Malam ni akan jadi sejarah. Bukan sebab nama aku.','Sebab nama kita semua!'],u6,{0:cakapS(.4),1:()=>act(bos(),'tunjuk',{from:.7,rate:1.1})}),
  {d:6.4,s:{a:[-5.2,4.2,-12.6],b:[-3.8,5.2,-12.9],l:[1.5,.8,-2],fov:52},on(){R.sorak=1;sorak(6.4,.42);for(const o of[player,jai(),zali()])act(o,'tepuk',{from:.8,rate:1.2,loop:true});act(botak(),'win',{rate:.9})},at:[[.8,()=>bunyiHon(.04)],[2.4,()=>bunyiHon(.03)]]},
  // bisikan: tiada sarikata, sengaja
  {d:4.8,s:{a:[1.5,2.62,-8.7],b:[1.15,2.6,-8.9],l:[.25,2.4,-10.95],fov:36},on(){R.sorak=.7;const o=rivals[0];dress(o,'ahli');taruk(o,[3.4,-11.6],-PI/2);pentas(o);goTo(o,[.62,-11.05],-PI/2,.75);diri(bos());taruk(bos(),SM,0);pentas(bos())},at:[[1.7,()=>{act(rivals[0],'terima',{from:1.2,rate:.8});bos().look2=rivals[0]}],[3.2,()=>{R.sorak=.3;song.set([120,.1])}]]},
  {d:3.6,s:{a:[.5,2.56,-9.2],b:[.32,2.54,-9.45],l:[0,2.46,-10.95],fov:28},on(){R.sorak=.12;bos().look2=null;act(bos(),'look',{from:.3,rate:.9})},at:[[1.4,()=>{R.sorak=0}]]},
  {d:3.4,line:['Samad','Dengar sini. Apa-apa pun yang jadi lepas ni... korang kena bersedia.'],s:{a:[.32,2.54,-9.4],b:[.25,2.53,-9.55],l:[0,2.46,-10.95],fov:28},on(){diri(bos())}},
  {d:4.6,line:['Samad','Jangan leka. Jangan tunggu arahan kalau keadaan dah jadi kecoh. Jaga kawan korang.'],s:{a:[-2.7,1.72,-8.6],b:[-2.3,1.7,-8.5],l:[.1,1.55,-6.7],fov:40},on(){for(const o of[player,jai(),zali(),botak()])diri(o);pandangan([jai(),botak()],[botak(),jai()],[player,bos()],[zali(),jai()])}},
  {d:4,s:{a:[.2,2.52,-9.5],b:[.1,2.5,-9.75],l:[0,2.46,-10.95],fov:26},on(){bos().look2=null},at:[[1,()=>siren(.18)],[2.4,()=>siren(.45)]]}];
 const masukPolis=(i,dari,ke,y)=>{const k=B.polis[i];k.visible=true;k.nyala=true;k.rotation.y=y;return c=>{const u=ease(c/1.9);k.position.set(lerp(dari[0],ke[0],u),0,lerp(dari[1],ke[1],u))}};
 let gerak=[];
 const SERBU=[
  {d:3.2,s:{a:[-6,2.2,2.6],b:[-5.6,2.1,3.2],l:[.4,1.2,13],fov:46},on(){pagar21(true,true);lampuSiren(1);song.set([1500,.3,'kejar']);R.isi(H.tempat,R.orang.map(o=>({...o,y:(o.x>8?PI/2:0)+rnd(-.5,.5)})));gerak=[masukPolis(0,[-2.6,19],[-3.9,12.2],.06),masukPolis(1,[2.8,22],[4.1,12.5],-.12)];snd.play('wl',.7)},each(c){for(const f of gerak)f(c)},at:[[1.7,()=>{snd.play('wk',.7);snd.play('tn',.7)}]]},
  {d:3.2,line:['Polis','Ini polis! Semua jangan bergerak! Kawasan ni dah dikepung!'],s:{a:[9.6,2.6,5.6],b:[10,2.4,5.0],l:[17,1.0,.6],fov:46},on(){gerak=[masukPolis(2,[24,1],[17.2,1],PI/2)];rivals.slice(0,4).forEach((o,i)=>{dress(o,rupaPolis(i));taruk(o,[16.4-(i%2),-1.2+i*1.5],-PI/2);goTo(o,[10.5-i*.6,-2+i*2.2],-PI/2,1)})},each(c){for(const f of gerak)f(c)}},
  {d:3.2,line:['Samad','Lari! Semua keluar! Jangan berkumpul satu tempat!'],s:{a:[1.1,2.6,-8.6],b:[1.0,2.55,-8.3],l:[0,2.35,-10.95],fov:38},on(){taruk(bos(),SM,0);pentas(bos());act(bos(),'lambai',{from:.3,rate:1.3});lariRamai(4)}},
  {d:3.4,s:{a:[7.6,5.6,-9.6],b:[5.4,5.2,-9.9],l:[-1,.6,3],fov:52},on(){rusuh21(true);rivals.slice(0,4).forEach((o,i)=>{taruk(o,[9-i*.9,-1+i*2.4],-PI/2);goTo(o,[2-i*2.2,-2+i*2],-PI/2,1)});for(const o of[player,jai(),zali(),botak()])diri(o);bos().man.visible=false;snd.play('wk',.8);snd.play('gl',.8)}},
  {d:2.2,line:['Jai','Along! Gerak! Gerak!'],s:muka(depan[1],depan[0],{s:1,j:1.35,fov:38}),on(){for(const o of rivals)o.man.visible=false;hadap(jai(),depan[1],depan[0]);hadap(player,depan[0],[0,0]);act(jai(),'tunjuk',{from:.8,rate:1.6})}}];
 // --- Samad ditangkap di bahagian lain tapak: dikejar, dipegang, direbahkan, digari, dibawa ke kereta polis
 const larik=(o,a,b,k=1)=>{taruk(o,a,ang(a,b));goTo(o,b,ang(a,b),k)};
 // pastikan dia sudah dipegang, walaupun babak sebelumnya dilangkau
 const pegangS=()=>{const o=rivals[2],e=bos();if(o.st==='cekup'&&e.st==='dicekup')return;taruk(e,[10.1,-7.2],PI/2);taruk(o,[9.5,-7.2],PI/2);siaga(e);siaga(o);tangkap.mula(o,e,{gelut:true})};
 const angkatS=()=>{const p=rivals[2],e=bos();if(e.st==='dicekup'&&p.st==='cekup'&&p.d.f===4){tangkap.tinggal(p);tangkap.bangunkan(e)}};
 const giringS=()=>{const e=bos(),[p,q]=[rivals[2],rivals[3]];angkatS();const a=[12.2,-4.2],b=[14.9,-1.2],y=ang(a,b),s=[Math.cos(y)*.52,-Math.sin(y)*.52];tangkap.iring(e,p,q);e.pos.set(a[0],0,a[1]);e.yaw=y;goTo(e,b,y,.42);larik(p,[a[0]+s[0]-.25,a[1]+s[1]],[b[0]+s[0]-.25,b[1]+s[1]],.42);larik(q,[a[0]-s[0]-.2,a[1]-s[1]],[b[0]-s[0]-.2,b[1]-s[1]],.42)};
 const SAMAD=[
  {d:2.6,s:{a:[13.2,1.5,-9.4],b:[13.6,1.45,-9.2],l:[7.4,1.15,-7.2],m:[10,1.15,-7.6],fov:40},on(){sorokSemua();letakPolis();rusuh21(true);pagar21(true,true);R.grp.visible=true;lampuSiren(1);song.set([1500,.34,'kejar']);dress(bos(),'samad');R.isi(H.tempat,R.orang.filter(o=>o.h>-9&&!(o.x>2&&o.z<-2.6)).map(o=>({...o,m:0})));lariRamai(3,LUAR.filter(([x,z])=>x<7&&z>0));larik(bos(),[5.4,-6.6],[14,-7.6]);['ahli','samseng1'].forEach((n,i)=>{dress(rivals[i],n);larik(rivals[i],[6.6-i*2.6,-8-i*.4],[15.4-i*1.4,-9.2-i*.4])});[2,3].forEach(i=>{dress(rivals[i],rupaPolis(i));larik(rivals[i],[1.9-(i-2)*1.7,-6.2-(i-2)*1.6],[11-(i-2)*1.7,-7.2-(i-2)*1.2])});snd.play('ft',1);snd.play('wk',.8)}},
  // dia berhenti supaya orangnya sempat lari, dan polis sampai dari belakang
  {d:3.1,line:['Samad','Jalan terus! Jangan pandang belakang!'],s:{a:[13.2,1.6,-8.6],b:[12.7,1.5,-8.3],l:[9.6,1.3,-7.2],fov:40},on(){larik(bos(),[8.6,-7.1],[10.2,-7.2],.6);larik(rivals[0],[10.6,-8.6],[16,-10.4]);larik(rivals[1],[9.2,-8.9],[15,-10.9]);larik(rivals[2],[3.6,-6.4],[9.55,-7.1],1);larik(rivals[3],[1.4,-8.2],[8.7,-8],1)},at:[[.7,()=>act(bos(),'lambai',{from:.4,rate:1.5})],[1.75,()=>pegangS()]]},
  // meronta: seorang di belakang, seorang lagi memegang sebelah tangan
  {d:2.6,line:['Samad','Lepaskan aku!'],s:{a:[11.7,1.5,-8.7],b:[11.4,1.45,-8.4],l:[10.05,1.22,-7.2],fov:36},on(){sorot(11.6,2.7,-8.2,1);for(const i of[0,1])rivals[i].man.visible=false;pegangS();larik(rivals[3],[8.7,-8.2],[9.7,-7.8],1)},at:[[.5,()=>{siaga(rivals[3]);tangkap.bantu(rivals[3])}],[.9,()=>snd.play('gr',1.1)],[1.8,()=>snd.play('gr',1)]]},
  // direbahkan, kamera rendah di depan
  {d:2.2,s:{a:[12.6,.75,-8.7],b:[12.35,.55,-8.55],l:[10.6,.6,-7.2],m:[10.8,.3,-7.2],fov:38},on(){pegangS();tangkap.rebahkan(rivals[2])}},
  // gari
  {d:3.3,line:['Polis','Samad. Kau ditangkap.'],s:{a:[8.7,1.55,-7.5],b:[8.95,1.4,-7.35],l:[10.5,.35,-7.2],fov:36},at:[[1.5,()=>snd.play('wl',.5)],[2.45,angkatS]]},
  // diangkat dan dibawa ke kereta, tangan di belakang
  {d:3.6,s:{a:[16.4,1.5,-1.6],b:[16.7,1.5,-.6],l:[12.5,1.15,-4],m:[14.2,1.1,-2],fov:36},on(){B.polis[2].rotation.y=-PI/2;giringS();sorot(14.6,2.8,-2.4,1.1);siren(.6)}},
  {d:3.2,s:{a:[13.5,1.7,3.4],b:[13.3,1.75,3.8],l:[17.2,.9,1],m:[17.6,.9,.6],fov:40},on(){for(const o of[bos(),...rivals])o.man.visible=false;B.polis[2].rotation.y=-PI/2;snd.play('wd',1);siren(.8);snd.play('wk',.7)},each(c){B.polis[2].position.x=17.2+Math.max(0,c-.9)**2*1.1}}];
 // --- berkumpul di belakang kedai
 const kA=[.7,-45.0],kJ=[-1.2,-46.0],kZ=[1.9,-46.8],kB=[.1,-48.0],penatS=o=>{act(o,'nerv',{from:rnd(.2,1),loop:true})};
 const KUMPUL=[
  {d:4.6,set:'servis',s:{a:[5.6,2.5,-41],b:[4.6,2.2,-41.8],l:[-.3,.9,-46.5],fov:46},on(){sorokSemua();baju();lampuSiren(0);siren(.12);song.set([160,.12]);larik(player,[.4,-39.4],kA,.8);larik(jai(),[-.6,-39.8],kJ,.8);larik(zali(),[.9,-40.4],kZ,.8);larik(botak(),[0,-41.4],kB,.7)},at:[[3.2,()=>{for(const o of[player,jai(),zali()])penatS(o)}]]},
  {d:2.4,s:{a:[-3.6,1.5,-44.4],b:[-3.3,1.5,-44.6],l:[-1.2,1.45,-46],fov:36},on(){hadap(jai(),kJ,kA);hadap(player,kA,kB);hadap(zali(),kZ,kJ);hadap(botak(),kB,kA);act(jai(),'look',{from:.4,rate:1.1})}},
  {d:4.6,line:['Jai','Macam mana ni? Bapak kena tangkap ke? Apa kita nak buat sekarang?'],s:muka(kJ,kZ,{s:1,j:1.35,fov:36}),on(){hadap(jai(),kJ,kZ);act(jai(),'marah',{from:1,rate:1});pandangan([zali(),jai()],[botak(),jai()],[player,jai()])}},
  {d:4.8,line:['Sazali','Aku tak tahu. Budak-budak kita pun dah berpecah. Aku tak nampak separuh daripada diorang.'],s:muka(kZ,kJ,{s:-1,j:1.3,fov:36}),on(){hadap(zali(),kZ,kJ);bicara(zali(),.4,1.2)}},
  {d:3.8,line:['Botak','Kalau polis dah masuk macam tu, memang susah nak cari sesiapa.'],s:muka(kB,kA,{s:1,j:1.35,fov:36}),on(){hadap(botak(),kB,kA);diri(zali());pandangan([zali(),botak()],[jai(),botak()],[player,botak()]);act(botak(),'cakap',{from:1.4})}},
  {d:4.2,line:['Jai','Kita tak boleh duduk sini lama. Kalau diorang jumpa tempat ni, habis kita.'],s:{a:[-3.4,1.65,-44.2],b:[-2.8,1.62,-44.6],l:[-.4,1.4,-46.4],fov:40},on(){diri(botak());hadap(jai(),kJ,kA);pandangan([player,jai()],[zali(),jai()],[botak(),jai()]);bicara(jai(),1.1)}}];
 // --- Lipan Bara
 const lK=[8.0,-47.7],lL=[[9.4,-46.5],[9.5,-49.0],[10.6,-47.2],[10.9,-48.4]],kami=[[4.4,-47.6],[3.4,-46.2],[3.3,-49.0],[2.3,-47.5]],KT=GENG.lipan.ketua;
 const LIPAN=[
  {d:4.2,s:{a:[-1.6,1.9,-45.0],b:[-.6,1.8,-45.5],l:[8.4,1.2,-47.8],fov:42},on(){sorokSemua();baju();siren(0);song.set([240,.2]);[player,jai(),zali(),botak()].forEach((o,i)=>hadap(o,kami[i],lK));MISI4.lipan.looks.forEach((n,i)=>{const o=rivals[i],p=i?lL[i-1]:lK;dress(o,n);larik(o,[p[0]+5,p[1]],p,.45);if(MISI4.lipan.arms[i])senjata(o,MISI4.lipan.arms[i])});for(let i=0;i<7;i++)snd.play('ft',.8,{x:9,z:-47.7},.9,i*.4)}},
  {d:9,card:[GENG.lipan.nama.toUpperCase(),'GENG BAJU HIJAU',1]},
  {d:4.8,line:[KT,'Hampa cari Samad? Tak payah dok cari. Bapak hang dah takdak.'],s:muka(lK,kami[0],{s:1,j:1.4,fov:36}),on(){rivals.slice(0,5).forEach((o,i)=>{const p=i?lL[i-1]:lK;o.mark={x:p[0],z:p[1],go:0,face:-PI/2}});set(rivals[0],lK,-PI/2);rivals[0].look2=player;act(rivals[0],'cakap',{from:.3,rate:.95})}},
  {d:2.2,line:['Jai','Kau cakap apa?'],s:muka(kami[1],lK,{s:-1,j:1.2,fov:34}),on(){act(jai(),'marah',{from:.8,rate:1.2})}},
  {d:3.6,line:[KT,'Awat, hang ingat ceq tak tau apa dia buat?'],s:muka(lK,kami[0],{s:-1,j:1.2,fov:33}),on(){diri(jai());act(rivals[0],'tunjuk',{from:.6,rate:1})}},
  {d:4.4,line:[KT,'Ketua kami mati pasai orang hampa. Samad yang bagi arahan!'],s:muka(lK,kami[0],{s:-1,j:1.02,fov:31}),on(){act(rivals[0],'marah',{from:.9,rate:1.1})}},
  {d:2.6,line:['Sazali','Kau jangan main tuduh!'],s:muka(kami[2],lK,{s:1,j:1.2,fov:34}),on(){act(zali(),'tunjuk',{from:.7,rate:1.3});pandangan([jai(),zali()],[botak(),rivals[0]])}},
  {d:4.8,line:[KT,'Hampa semua sama ja. Malam ni kami habaq mai, sorang pun tak lepaih.'],s:{a:[4.9,1.75,-45.9],b:[5.3,1.7,-46.2],l:[8.6,1.4,-47.8],fov:40},on(){diri(zali());act(rivals[0],'cakap',{from:1.6,rate:1})}},
  {d:2.8,s:{a:[1.4,2.5,-50.6],b:[1.8,2.3,-50.2],l:[7,1.0,-47.4],fov:46},on(){rivals.slice(0,5).forEach((o,i)=>{const p=i?lL[i-1]:lK;goTo(o,[p[0]-1.8,p[1]],-PI/2,.5)});snd.play('dp',.8);song.set([900,.3,'kejar'])}}];
 // --- lori sampah
 const LORI0=[
  {d:4,set:'lama',s:{a:[2.4,1.7,-4.6],b:[1.9,1.6,-5.4],l:[0,1.1,3],m:[0,1.1,.6],fov:44},on(){sorokSemua();baju();song.set([200,.14]);[player,jai(),zali(),botak()].forEach((o,i)=>larik(o,[[.3,6],[-1,5.2],[1.4,5.4],[-.2,7.4]][i],[[.3,-1],[-1,-2],[1.4,-1.8],[-.2,.4]][i],.75))},at:[[1.6,()=>deru('lori','lori',.25,.1)],[2.8,()=>deru('lori','lori',.45,.3)]]},
  {d:3.2,s:{a:[-.9,1.65,-3.6],b:[-.8,1.62,-3.4],l:[.3,1.5,-1],fov:40},on(){hadap(player,[.3,-1],[.3,9]);hadap(jai(),[-1,-1.8],[0,9]);hadap(zali(),[1.4,-1.6],[0,9]);player.yaw=PI;player.mark.face=0},at:[[.4,()=>bunyiHon(.1)]]},
  {d:3.8,s:{a:[.4,1.2,1.2],b:[.4,1.25,.6],l:[0,1.7,12],fov:44},on(){for(const o of[player,jai(),zali(),botak()])o.man.visible=false;const L=B.lori;L.visible=true;L.position.set(0,0,17);L.rotation.set(0,0,0);[0,1].forEach(i=>{const o=rivals[i];dress(o,i?'crow2':'crow1');taruk(o,[i?.55:-.55,18],PI);atas(o,LORI.atas);if(i)act(o,'taunt',{loop:true})})},each(c){const z=17-ease(c/3.8)*8;B.lori.position.set(0,Math.sin(c*21)*.02,z);rivals.slice(0,2).forEach((o,i)=>{o.pos.x=i?.55:-.55;o.pos.z=z+1.02});deru('lori','lori',.5+c*.12,c*.25)}},
  {d:3,line:['Crow','Along kan? Bapak korang dah tak ada nak jaga korang!'],s:{a:[1.5,3.0,5.6],b:[1.2,3.0,6.0],l:[0,3.7,10],fov:38},on(){act(rivals[0],'tunjuk',{from:.7,rate:1.2})},each(c){B.lori.position.y=Math.sin(c*21)*.02}},
  {d:2,line:['Botak','Lari! Lari!'],s:{a:[-1.6,1.7,-5.4],b:[-1.3,1.7,-5.8],l:[.2,1.2,-1],fov:46},on(){[player,jai(),zali(),botak()].forEach((o,i)=>{const p=[[.3,0],[-1,-1.4],[1.4,-1.8],[-.2,-.2]][i];larik(o,p,[p[0],p[1]-9],1)});bunyiHon(.12)}}];
 const CELAH0=[
  {d:3.4,s:{a:[-2.6,3.4,-157],b:[-2.2,3.0,-158],l:[1.6,1.0,-163],fov:50},on(){sorokSemua();const L=B.lori;L.visible=true;L.position.set(.4,0,-154);[0,1].forEach(i=>{const o=rivals[i];dress(o,i?'crow2':'crow1');taruk(o,[0,-153],PI);atas(o,LORI.atas)});B.t=0},each(c){const z=Math.max(-162.6,-154-c*9);B.lori.position.set(.4,0,z);B.lori.rotation.x=z<=-162.6?.02*Math.exp(-(c-.96)*5)*Math.sin(c*40):0;rivals.slice(0,2).forEach((o,i)=>{o.pos.x=.4+(i?.5:-.5);o.pos.z=z+1.02});deru('lori','lori',c<1?.9:.3,c<1?1:0);if(c>.95&&!B.t){B.t=1;snd.play('sl',1);snd.play('wl',1);snd.play('tn',1);snd.play('gl',1);cm.kick.set(0,-.1,0)}}},
  {d:2.6,line:['Crow','Turun! Ikut diorang!'],s:{a:[-1.1,4.1,-164.3],b:[-1.0,4.0,-164.4],l:[.4,3.65,-161.6],fov:46},on(){const l=H.tempat.lamps.at(-1);l[0]=-.6;l[1]=5.2;l[2]=-164;l[3]=2.4;l[4]=1.7;l[5]=.8;H.tempat.pasang();act(rivals[0],'tunjuk',{from:.8,rate:1.3});diamEnjin()}}];
 const tukarSisi=(tempat,on,a,b,l,m,line)=>[{d:2.9,set:tempat,s:{a,b,l,m,fov:42},on,line}];
 const beratur=(z,y=0,k=.9)=>[player,jai(),zali(),botak()].forEach((o,i)=>{larik(o,[0,z-i*1.25],[0,z-6-i*1.25],k);if(y)atas(o,y);else o.walls=tiada});
 const FLAT0=tukarSisi('flat',()=>{sorokSemua();baju();beratur(3.2);snd.play('wd',.9)},[.7,1.7,4.6],[8.8,2.5,1.2],[0,1.2,-4],[0,1.3,-1.5],['Botak','Naik, naik! Ikut koridor!']);
 const ATAP0=tukarSisi('atap',()=>{sorokSemua();baju();beratur(4.4,3.6);snd.play('tn',.8)},[1.2,5.5,6.4],[10.4,6.6,2.6],[0,4.6,-3],[0,4.8,.4],['Jai','Dah habis tangga. Atas bumbung!']);
 // --- akhir: dikepung, kemudian geng motor
 const aA=[.7,1.0],aJ=[-1.0,.7],aZ=[1.9,.2],aB=[-.2,2.2],SN=[0,-7.6],lumba=[[-6.4,8.0,.5],[-4.4,9.0,.32],[-2.3,8.4,.14],[0,7.4,0],[2.4,8.6,-.16],[4.5,8.8,-.34],[6.5,7.9,-.5],[1.1,11,0]];
 const crowR=()=>{const L=[];let s=31;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<16;i++)L.push({x:-6.4+(i%8)*1.8+r()*.5,z:-10.4-(i/8|0)*1.5-r()*.6,y:0,r:'crow2',m:2});for(let i=0;i<5;i++){L.push({x:-8.6-r()*1.6,z:-3+i*1.3,y:PI/2,r:'crow4',m:2});L.push({x:8.8+r()*1.6,z:-8.4+i*1.3,y:-PI/2,r:'crow1',m:2})}for(let i=0;i<6;i++)L.push({x:-4.4+i*1.75,z:9+r()*1.2,y:PI,r:i%2?'crow1':'crow4',m:2,belakang:1});return L};
 // tiba dengan laju sebenar: meluncur, condong bila menukar lorong, brek (hidung turun), melantun sedikit dan berhenti. k = saat sejak rombongan nampak
 const LAJU=10.5,motorDi=(k,i)=>{const[x,z,y]=lumba[i],g=B.motor[i],z0=25.5,D=z0-z,A=[6.6,5.6,7.4][i%3],t=k-(i===3?0:.16+((i*5)%8)*.15),tb=LAJU/A,tc=(D-LAJU*LAJU/2/A)/LAJU,u=clamp(t-tc,0,tb),s=Math.max(0,Math.min(t,tc))*LAJU+LAJU*u-A*u*u/2,v=t<0?0:LAJU-A*u,q=clamp(s/D,0,1),henti=t-tc-tb,X=x*.65;g.visible=t>0;
  const br=clamp((t-tc)*7,0,1)*(henti<0?1:Math.exp(-5*henti)*Math.cos(11*henti)),lengkung=X*(6-12*q)/D/D*v*v,arah=-Math.atan(X*6*q*(1-q)/D);g.rotation.order='YXZ';
  g.position.set(x*.35+X*q*q*(3-2*q),Math.sin(s*2.3+i)*.009*v/LAJU+Math.sin(k*47+i*2)*.0016-Math.max(0,br)*.018,z0-s);g.rotation.y=lerp(arah,y,ease((q-.72)/.28));g.rotation.z=-Math.atan(lengkung/9.8)*1.5;g.rotation.x=-.058*br;
  if(br>.5&&!g.brek){g.brek=1;const a=ac();if(a)cicit(a,.05+.03*(i%3),.9+i*.06)}if(k<.1)g.brek=0;return v};
 // turun dari motor: penunggang diam diganti watak penuh di tempat duduk, melangkah ke sisi, kemudian buka helmet
 const turunMotor=(o,i,sisi,tunda,helm)=>{const g=B.motor[i],y=g.rotation.y,p=[g.position.x+Math.cos(y)*sisi*.74+Math.sin(y)*.2,g.position.z-Math.sin(y)*sisi*.74+Math.cos(y)*.2],m=B.helmetL[helm];let t=-tunda,f=0;o.man.visible=false;return dt=>{t+=dt;if(t<0)return;if(!f){f=1;g.orang.forEach(m=>m.visible=false);taruk(o,[g.position.x,g.position.z+.2],y+PI);o.look2=player;act(o,'panjat',{from:.55,rate:.85});m.visible=true}const u=ease(t/.95);if(f===1){const a=Math.atan2(-(g.position.x-aA[0]),-(g.position.z-aA[1]));o.pos.x=lerp(g.position.x,p[0],u);o.pos.z=lerp(g.position.z+.2,p[1],u);o.tinggi=(1-u)*.3+Math.sin(PI*u)*.1;o.yaw=y+PI;if(t>=.95){f=2;delete o.tinggi;diri(o);set(o,p,a);o.look2=player;snd.play('ft',.9,o.pos)}}}};
 const kitaDi=()=>{hadap(player,aA,[0,-6]);hadap(jai(),aJ,[0,-6]);hadap(zali(),aZ,[0,-6]);hadap(botak(),aB,[0,-6])};
 const AKHIR=[
  {d:4.4,set:'raya',s:{a:[-3.2,1.75,-3.6],b:[-2.4,1.65,-2.6],l:[.3,1.1,2],m:[.3,1.15,1],fov:44},on(){sorokSemua();baju();song.set([140,.08]);crowSedia();R.grp.visible=false;larik(player,[.7,8],aA,.7);larik(jai(),[-1.4,7],aJ,.7);larik(zali(),[2.2,6.6],aZ,.7);larik(botak(),[-.2,9.6],aB,.6)}},
  {d:3.8,s:{a:[-1.9,1.5,-1.4],b:[-1.6,1.5,-1.1],l:[.3,1.35,1],fov:40},on(){kitaDi();for(const o of[player,jai(),zali(),botak()])penatS(o)},at:[[1.6,()=>deru('m0','motor',.1,.1)],[2.8,()=>{deru('m0','motor',.2,.4);zali().look2=null;act(zali(),'look',{from:.3})}]]},
  {d:3.4,s:{a:[1.2,1.7,3.4],b:[1.0,1.7,2.8],l:[0,1.1,-20],fov:36},on(){kitaDi();const L=B.lori;L.visible=true;L.position.set(0,0,-29);L.rotation.set(0,PI,0);L.silau.forEach(s=>s.scale.setScalar(.01))},each(c){const k=clamp((c-.7)*3,0,1);B.lori.sinar.visible=k>0;B.lori.silau.forEach(s=>s.scale.setScalar(.01+k*3.6));B.lori.position.z=-29+c*1.5;cahaya(k,0,-20,1.6);if(k>0&&!B.t2){B.t2=1;snd.play('dp',1);deru('m0','motor',0);deru('lori','lori',.4,.2)}}},
  {d:3.8,line:['Botak','Celaka... diorang dah tunggu kita.'],s:{a:[-.9,1.75,3.9],b:[-.8,1.7,3.6],l:[.1,1.35,-6],fov:44},on(){B.t2=0;R.grp.visible=true;rivals.slice(0,4).forEach((o,i)=>{const p=[[-2.4,-8.6],[2.4,-8.6],[-8.2,-1.2],[8.2,-5.8]][i];dress(o,['crow1','crow3','crow4','crow2'][i]);larik(o,[p[0]*1.5,p[1]-(i<2?5:0)],p,.5);o.look2=player;if(i%2===0)senjata(o,'paip')})}},
  {d:3.4,line:['Jai','Habis. Kita dah tak ada jalan.'],s:muka(aJ,[0,-6],{s:1,j:1.35,fov:38}),on(){hadap(jai(),aJ,[0,-6]);act(jai(),'look',{from:.6,rate:1.2})}},
  {d:5,line:['Sazali','Jangan panik. Rapat dengan aku.'],s:{a:[3.4,2.4,5.2],b:[8.6,8.6,12.4],l:[.4,1.1,0],m:[0,.4,-2],fov:48},on(){R.grp.visible=true;goTo(zali(),[1.4,.5],PI,.4);goTo(jai(),[-.5,.8],PI,.4);goTo(botak(),[.3,1.9],0,.4);snd.play('dp',.7)}},
  {d:4.4,s:{a:[-1.3,1.55,-4.6],b:[-1.0,1.55,-5.0],l:[0,1.45,-9],m:[0,1.5,-7.6],fov:38},on(){dress(bos(),'sun');larik(bos(),[0,-11],SN,.35);bos().look2=player;for(let i=0;i<5;i++)snd.play('ft',.9,{x:0,z:-6},.85,i*.55);deru('lori','lori',.15,0)}},
  {d:3.6,s:muka(SN,aA,{s:-1,j:1.15,fov:31}),on(){hadap(bos(),SN,aA);bos().look2=player;act(bos(),'dust',{from:.4,rate:.8})},at:[[2.3,()=>{deru('m1','motor',.25,.3)}]]},
  {d:3,s:{a:[2.0,1.7,-6.0],b:[1.8,1.68,-6.2],l:[-1.2,1.4,-8.4],fov:42},on(){diri(bos());for(const o of rivals.slice(0,4))o.look2=null;act(rivals[0],'look',{from:.4,rate:1.2});deru('m1','motor',.5,.5);deru('m2','motor',.3,.7)}},
  // enjin dahulu, kemudian lampu satu demi satu membelah gelap
  {d:3,s:{a:[.5,.5,16.6],b:[.3,.42,17.8],l:[0,.95,25],fov:38},on(){B.lori.visible=false;deru('lori','lori',0);R.lari([[-17,1],[17,-7]],.6);B.motor.forEach((g,i)=>{g.visible=false;g.orang.forEach(m=>m.visible=true);g.rotation.set(0,0,0)});H.awam?.pasang([[-9.4,9.6,PI/2],[-10.2,12.4,1.2],[-9.6,15.4,1.9],[9.5,6.4,-PI/2],[10.3,8.8,-1.2],[9.4,12.2,-1.9],[10,17.2,-2.2],[-10.6,7.6,.8]],H.tempat)},each(c){let n=0;for(const[i,x,t]of[[3,0,.15],[2,-1.7,.85],[4,1.9,1.35]]){const g=B.motor[i],k=clamp((c-t)*3,0,1);g.visible=k>0;g.position.set(x,Math.sin(c*47+i)*.0016,25.5-Math.max(0,c-t)*.8);g.silau.scale.setScalar(.1+k*(3.4+.5*Math.sin(c*9+i)));n+=k}cahaya(Math.min(1,n),0,19,1.3);const r=.35+.5*Math.max(0,Math.sin(c*5));deru('m1','motor',.45+n*.15,r);if(n>1)deru('m2','motor',.4+n*.1,.85-r*.6)}},
  // kamera rendah meluncur bersama ketua
  {d:1.9,s:{fov:50,f(c){const g=B.motor[3].position;return{p:[g.x-1.9+c*.25,.46,g.z-2.9+c*.5],l:[g.x+.35,.86,g.z+.5],fov:50}}},on(){for(const g of B.motor)g.silau.scale.setScalar(1.5);[player,jai(),zali(),botak()].forEach((o,i)=>{const p=[aA,aJ,aZ,aB][i];hadap(o,p,[0,12])});for(const i of[2,3])rivals[i].man.visible=false},each(c){B.motor.forEach((g,i)=>motorDi(c,i));tengokMotor();cahaya(1,0,20-c*5,1.5);deru('m1','motor',1,.95-c*.2);deru('m2','motor',.9,.7);deru('m3','motor',.8,.55)}},
  {d:3.1,s:{a:[-8.6,2.0,5.0],b:[-8.0,1.7,4.6],l:[1,1.0,15],m:[0,1.0,9.5],fov:48},on(){for(const g of B.motor)g.silau.scale.setScalar(2.2)},each(c){B.motor.forEach((g,i)=>motorDi(c+1.5,i));tengokMotor();cahaya(1,0,13-c,1.5);const r=c>1.7?.75*Math.max(0,Math.sin((c-1.7)*8)):.5-c*.2;deru('m1','motor',.9,r);deru('m2','motor',.8,.6-c*.15);deru('m3','motor',.7,.4)}},
  {d:2.4,s:{a:[-1.5,1.6,-1.2],b:[-1.3,1.6,-.9],l:[.5,1.4,1.2],fov:42},on(){B.motor.forEach((g,i)=>motorDi(9,i));pandangan([player,null],[jai(),null]);deru('m3','motor',0);deru('m1','motor',.45,.1);deru('m2','motor',.4,.15)}},
  // dua orang turun, helmet dibuka, setiap seorang dengan gaya sendiri
  {d:4.6,s:{a:[-.5,1.0,4.4],b:[.4,1.25,4.7],l:[-.3,.95,9],m:[.2,1.1,9],fov:46},on(){for(const g of B.motor)g.silau.scale.setScalar(.9);dress(rivals[2],'moto3');dress(rivals[3],'moto2');const a=turunMotor(rivals[2],2,-1,.15,1),b=turunMotor(rivals[3],4,1,.7,2);let h1=helmetIkut(0,rivals[2],B.helmetL[1]),h2=helmetIkut(0,rivals[3],B.helmetL[2]);B.t3=0;adegan=dt=>{B.t3+=dt;a(dt);b(dt);if(B.t3>1.5&&!B.h1){B.h1=1;act(rivals[2],'stl',{rate:.5});h1=helmetIkut(1,rivals[2],B.helmetL[1])}if(B.t3>2.2&&!B.h2){B.h2=1;act(rivals[3],'stl',{rate:.5});h2=helmetIkut(1,rivals[3],B.helmetL[2]);snd.play('wd',.4)}if(B.t3>3&&B.h1<2){B.h1=2;act(rivals[2],'neck',{from:.2,rate:1})}if(B.t3>3.6&&B.h2<2){B.h2=2;act(rivals[3],'arms',{from:.2,rate:1})}h1(dt);h2(dt)};B.h1=B.h2=0},each(){tengokMotor(.4)},at:[[.2,()=>deru('m2','motor',.2,0)],[1.9,()=>deru('m2','motor',0)],[2.6,()=>deru('m1','motor',.6,.8)],[2.95,()=>deru('m1','motor',.35,0)]]},
  {d:3.6,s:{a:[11.6,4.2,3.6],b:[11.9,6.6,2.4],l:[0,.9,1],m:[0,.4,.2],fov:56},on(){adegan=pegangHelmet();act(rivals[2],'neck',{loop:true});act(rivals[3],'arms',{loop:true});const L=crowR().filter(o=>!o.belakang);for(const x of[-3.4,3.6])L.push({x,z:-6.6,y:0,r:'crow4',m:2});R.isi(H.tempat,L);for(const o of rivals.slice(0,2))o.look2=null;cahaya(1,0,12,1.5)}},
  // ketua turun dan buka helmet
  {d:4.6,s:{a:[1.7,1.55,2.9],b:[1.35,1.6,3.4],l:[-.1,1.3,7],m:[0,1.52,5.6],fov:40},on(){const g=B.motor[3];g.orang.forEach(m=>m.visible=false);const o=rivals[4];dress(o,'moto1');taruk(o,[.75,7.2],PI);goTo(o,[0,5.6],PI,.35);o.look2=player;B.helmet.visible=true;const p=pegangHelmet(),h=helmetIkut(0);adegan=dt=>{p(dt);h(dt)}},at:[[.2,()=>deru('m2','motor',0)],[2.9,()=>{const p=pegangHelmet(),h=helmetIkut(1);adegan=dt=>{p(dt);h(dt)};act(rivals[4],'stl',{rate:.35});snd.play('wd',.6)}]]},
  {d:3.8,s:muka([0,5.6],aA,{s:1,j:1.15,fov:31}),on(){diri(rivals[4]);set(rivals[4],[0,5.6],PI);rivals[4].look2=player;{const p=pegangHelmet(),h=helmetIkut(2);adegan=dt=>{p(dt);h(dt)}}deru('m1','motor',.3,0)}},
  {d:3.2,s:muka(aA,[0,5.6],{s:1,j:1.2,fov:33}),on(){hadap(player,aA,[0,5.6]);player.look2=rivals[4]}},
  {d:4.4,s:{a:[-9.6,3.2,1.6],b:[-9.9,4.4,1.2],l:[0,1.0,1],fov:58},on(){bos().look2=null;deru('m1','motor',.6,.2);song.set(null)},at:[[3.3,()=>{deru('m1','motor',1,1);snd.play('dp',1)}]]}];
 const crowSedia=()=>{R?.lepas();R=ramai(H,H.renderer,['crow1','crow2','crow4'],60);scene.add(R.grp);R.isi(H.tempat,crowR())};
 const h1=V(),h2=V(),helmetIkut=(f,o=rivals[4],m=B.helmet)=>{let t=0;return dt=>{t+=dt;const b=o.b;b.Head.getWorldPosition(h1);h1.y+=.1;if(f){b.R_Hand.getWorldPosition(h2);h2.y-=.12;const k=f===2?1:ease(t/1.1);h1.y+=Math.sin(PI*k)*.22;h1.lerp(h2,k)}m.position.copy(h1);m.rotation.y=o.yaw}},pegangHelmet=()=>{const a=helmetIkut(2,rivals[2],B.helmetL[1]),b=helmetIkut(2,rivals[3],B.helmetL[2]);return dt=>{a(dt);b(dt)}},
  // orang di kaki lima nampak dan dengar motor: undur, tunjuk, berlindung
  tengokMotor=(k=1)=>{const W=H.awam?.W;if(!W)return;for(const i of[3,0,6])if(B.motor[i].visible){const p=B.motor[i].position;W.kejadian('motor',p.x,p.z,0,k>.9?-6:0)}};
 const main=(n,b=false)=>()=>misi.K.mula(n,b);
 Object.assign(misi.tamat,{21:()=>run(KUMPUL22,main(22)),22:()=>run(KUMPUL,main(23)),23:()=>run(LIPAN,main(24)),24:()=>run(LORI0,main(25)),25:()=>run(CELAH0,main(26)),26:()=>run(FLAT0,main(27)),27:()=>run(ATAP0,main(28)),
  28:()=>run(AKHIR,()=>{store({cp:0,done:true});if(H.place!=='raya')to('raya');bersihCut();M.habis('MALAM PENGISYTIHARAN','END OF MISSION 4',{a:[0,3,0],b:[0,3,0],l:[0,40,1],fov:40},()=>{sorokSemua();diamEnjin();snd.play('sl',1)})})});
 const KUMPUL22=[{d:2.6,set:'servis',line:['Jai','Masuk! Masuk! Jangan berhenti!'],s:{a:[.9,1.7,-6.4],b:[.8,1.7,-7.4],l:[-.1,1.2,1],fov:46},on(){sorokSemua();baju();lampuSiren(.3,.6);[jai(),player,zali(),botak()].forEach((o,i)=>larik(o,[[-.4,.8],[.4,1.6],[-.5,2.2],[.3,2.6]][i],[[-.4,-5],[.4,-4.2],[-.5,-3.6],[.3,-3]][i],1))}}];

 // ---------- simpanan, menu dan butang di markas
 const KEY='serigala-misi-4';let save={cp:0,done:false};try{save={...save,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
 function store(o){Object.assign(save,o);try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}badge()}
 function mulaMisi(n){siapBenda();if(!n||n===21)siapKecoh();if(n){misi.K.mula(n,true);return}to('himpun');T=H.tempat;run(PIDATO.concat(SERBU),main(21))}
 const start=(n=0)=>{if(M.active)return;cpLama=0;semak=0;M.mulaLuar(misi,n)};
 const open=()=>M3.save.done||save.done||save.cp>0||!!window.__bukaMisi4;
 $('m3new').insertAdjacentHTML('afterend','<button class="go" id="m4">4. Malam Pengisytiharan<small></small></button><button class="opt" id="m4new" hidden>Misi 4 dari mula</button>');{const b=document.createElement('button');b.id='m4go';b.className='go';b.hidden=true;stage.append(b)}
 function badge(){const b=$('m4');b.disabled=!open();b.querySelector('small').textContent=!open()?'Habiskan misi 3 dahulu':save.cp?'Sambung: '+NAMA[save.cp]:save.done?'Selesai ✓':'Belum selesai';$('m4new').hidden=!save.cp}badge();$('gomis').addEventListener('click',badge);
 $('m4').onclick=()=>start(save.cp);$('m4new').onclick=()=>start(0);const go=$('m4go');go.onclick=()=>{go.hidden=true;start(save.done?0:save.cp)};
 M.luar3=di=>{const on=!!di&&open()&&!M.save.cp&&!M3.save.cp;if(go.hidden===on){go.hidden=!on;go.textContent=save.done?'Ulang misi 4':save.cp?'Sambung misi 4':'Mula misi 4'}return on};
 return{get kadar(){return M.luar===misi&&H.st==='lari'?kadar:1},M,MISI4,GENG,misi,start,K:misi.K,BABAK,get save(){return save},get cp(){return cp},open,CUTS:{PIDATO,SERBU,SAMAD,KUMPUL22,KUMPUL,LIPAN,LORI0,CELAH0,FLAT0,ATAP0,AKHIR}}
}
