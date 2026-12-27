// Misi 03: The Crow. Bilik geng > Lorong Kasturi (tolong Sazali) > Simpang Tiga (Along sorang lawan tiga) > Bumbung Rumah Kedai
// (baling botol bantu Jai dan Sazali di bawah) > buka mangga > Stor The Crow (cari dan tolong mereka) > Pasar Belakang (Sun, katana, polis)
// > Jalan Besar (alihkan polis dengan botol) > tamat.
// Fail ini hanya cerita dan permainan misi 3. Enjin (cutscene, lawan, HUD, checkpoint) dipinjam dari misi2.js melalui M.mulaLuar;
// tempat dalam tempat3.js; watak dalam misi3-watak.json/.webp. Simpanan: localStorage 'serigala-misi-3'.
import * as THREE from 'three';
import {BAWAH} from './tempat3.js';
import {MOVE,CANGKUNG,CAM} from './tuning.js';
import {tangkap} from './tangkap.js';
import * as area from './kawasan.js';
import {tarikan} from './kejar.js';

// ---------- nombor untuk dilaras. Kedudukan [x,z] dalam tempat masing-masing, masa dalam saat
const G1={tokens:()=>1,breather:[.6,1.3],cool:[1.6,2.8],warnLight:.32,warnHeavy:.6,warnGrab:.55},G2={tokens:n=>n>=3?2:1,breather:[.5,1.1],cool:[1.3,2.4],warnLight:.27,warnHeavy:.52,warnGrab:.45},GK={tokens:n=>n>=4?2:1,breather:[.6,1.2],cool:[1.4,2.6],warnLight:.55,warnHeavy:.75,warnGrab:.5};
export const MISI3={
 lari:4.3,pulih:15, // laju lari Along, nyawa pulang selepas setiap kumpulan
 // takes = lembut mana lawan, power = kuat pukulan mereka, ally = berapa rakan boleh tumbangkan
 kasturi:{mula:{looks:['crow1','crow2','crow3'],diri:[[-1.3,-9.4],[1.0,-9.8],[0,-11.6]],had:[-17.5,1.5],takes:1.6,power:.7,block:.6,ally:1,crowd:G1},
  temu:[{pada:-26,had:[-37.5,-20.5],looks:['crow2','crow4','crow1','crow3'],diri:[[-1.2,-32],[1.2,-32.6],[-.3,-34],[1.0,-35]],arms:[null,'kayu'],takes:1.45,power:.78,block:.8,ally:1,crowd:G2,kata:[['Crow','Patah balik. Lorong ni dah tukar tuan.'],['Along','Tuan lama tak bagi.']]},
   {pada:-43,had:[-57,-37],looks:['crow1','crow3','crow2','crow4','crow1'],diri:[[-2.7,-47.2],[2.7,-45.4],[-2.6,-50.6],[2.5,-49.6],[0,-53]],arms:['botol',null,'paip'],sorok:true,takes:1.4,power:.8,block:.8,ally:2,crowd:G2,kata:[['Sazali','Bang! Dalam gelap tu!'],['Jai','Aku nampak bandana kuning. Rapat!']]}],
  kata:[[-15,'Sazali','Diorang masuk ikut pasar, bang. Malam-malam je.'],[-19,'Jai','Berapa orang?'],[-22,'Sazali','Aku berhenti kira lepas dua puluh.'],[-39,'Along','Lampu ni semua diorang yang pecahkan?'],[-55,'Jai','Hujung tu simpang. Berhenti sekejap.']],habis:-57.2},
 simpang:{looks:['crow1','crow4','crow2'],diri:[[-1.7,-3.4],[1.6,-3.6],[0,-5]],arms:[null,'kayu'],takes:1.5,power:.75,block:.8,ally:0,crowd:G2,kata:[['Crow','Sorang je yang tinggal? Kesian.'],['Along','Baris elok-elok. Aku tak ada masa.']]},
 // bumbung: urutan dari mula ke hujung. tepi = tempat baling botol (ke berapa), temu = lawan di atas bumbung
 bumbung:{langkah:[{tepi:0,z:-6.6},{temu:0,z:-18.4},{tepi:1,z:-23},{temu:1,z:-37.6},{tepi:2,z:-41.6},{temu:2,z:-50.8}],
  tepi:[{jumlah:4,serentak:2,atas:0,sakit:2.6},{jumlah:6,serentak:3,atas:1,sakit:2.4},{jumlah:8,serentak:4,atas:1,sakit:2.3}],
  temu:[{pada:-12.6,had:[-19.8,-10.4],looks:['crow3','crow1'],diri:[[.4,-16],[1.9,-17]],takes:1.5,power:.78,block:.7,ally:0,crowd:G1,kata:[['Crow','Woi! Siapa atas bumbung tu?'],['Along','Juruteknik antena.']]},
   {pada:-33.6,had:[-39,-32.6],looks:['crow2','crow4','crow1'],diri:[[-.6,-36.6],[1.4,-36.4],[2.6,-38]],arms:['paip'],takes:1.5,power:.78,block:.8,ally:0,crowd:G2,kata:[['Crow','Tolak dia ke bawah!']]},
   {pada:-44,had:[-52,-42],looks:['crow1','crow3','crow2'],diri:[[0,-47.6],[1.8,-48],[.8,-50]],arms:[null,'kiu'],takes:1.45,power:.8,block:.8,ally:0,crowd:G2,kata:[['Along','Berapa ramai korang ni sebenarnya?'],['Crow','Cukup untuk kau.']]}]},
 // baling dari atas. hala: m sesaat. lekat: jarak bidikan mula ditarik. picu: jarak garisan jadi hijau
 baling:{hala:5.2,lekat:1.8,picu:.95,terbang:.62,amaran:1.15,sakit:15},
 kunci:{pin:4,tol:[.40,.32,.25,.20],tahan:.75,bising:4.5}, // tol = lebar kawasan hijau (radian), bising = saat dalam merah sebelum bunyi terlalu kuat
 stor:{mula:[8.6,9.2],dekat:3.6,temu:[{jauh:17,looks:['crow3','crow1'],kata:[['Crow','Eh? Macam mana kau masuk?'],['Along','Mangga kau murah sangat.']]},{jauh:9.5,looks:['crow4','crow2'],kata:[['Crow','Tikus dah masuk stor.']]}],lawan:{takes:1.5,power:.75,block:.7,ally:0,crowd:G1},
  gelombang:[{looks:['crow1','crow4','crow2','crow3','crow1'],diri:[[-6.8,-6.0],[-3.9,-6.2],[-8.4,-8.0],[-3.4,-8.6],[-6.2,-9.7]],takes:1.45,power:.78,block:.8,ally:2,crowd:G2},
   {looks:['crow3','crow2','crow4','crow1'],diri:[[-2.8,-3.4],[-2.9,-4.6],[-10.8,-2.9],[-9.6,-2.9]],arms:['kiu',null,'paip','botol'],sorok:true,takes:1.4,power:.8,block:.8,ally:1,crowd:G2,kata:[['Crow','Tutup pintu! Jangan bagi keluar!'],['Jai','Ada lagi? Diorang ni tak ada rumah ke?']]}]},
 pasar:{gelombang:[{looks:['crow1','crow4','crow2','crow3'],diri:[[-2.2,-3.6],[2.2,-3.6],[-4,-5],[4,-4.8]],arms:['katana',null,'katana'],takes:1.45,power:.72,block:.8,ally:1,crowd:GK,kata:[['Jai','Tengok mata pedang tu! Dia berkilat dulu sebelum tetak!'],['Along','Pukul kuat sikit. Bagi terlepas dari tangan.']]},
  {looks:['crow3','crow1','crow4','crow2','crow1'],diri:[[-5.4,-3.6],[5.4,-3.2],[-1.4,-6.6],[1.4,-6.6],[0,-5]],arms:['katana','katana',null,'katana'],sorok:true,takes:1.4,power:.72,block:.8,ally:2,crowd:GK,kata:[['Crow','Habiskan diorang!'],['Sazali','Bang, banyak lagi pedang!']]}],siren:3},
 polis:{masuk:4.5,semak:4,singgah:2.5,laju:.62,jauh:5.6,sudut:.52,isi:1.15}, // semak = berapa tempat gelap diperiksa, isi = saat sebelum nampak penuh
 besar:{jauh:7.5,leka:3,sudut:.56,isi:.5,pudar:.3,alih:7.5,terbang:.95,hala:9,picu:1.25,lekat:2.6,
  lintas:[{pol:[[[-2.6,-9.4],[-2.6,-15.6]],[[2.8,-15.2],[2.8,-8.6]]],bunyi:[[-5,-14.8],[4.4,-14]]},
   {pol:[[[-3.4,-30],[-3.4,-37]],[[3.2,-36],[3.2,-29.4]],[[0,-34.8],[0,-30.6]]],bunyi:[[-4.6,-35.3],[4.8,-35.4]]},
   {pol:[[[-3.6,-51],[-1,-59.6]],[[3.6,-59.4],[1.4,-51]],[[0,-56.6],[4,-54.6]]],bunyi:[[-5.2,-56],[3.9,-58.9]]}],habis:-65.4}};
const NAMA={11:'tolong Sazali',12:'Lorong Kasturi',13:'Simpang Tiga',14:'atas bumbung',15:'buka mangga',16:'dalam stor',17:'tolong Jai dan Sazali',18:'katana',19:'menyorok dari polis',20:'Jalan Besar'};
const BABAK=Object.keys(NAMA).map(Number);

const CSS=`#m3aksi{position:absolute;right:34px;bottom:46px;width:124px;height:124px;border-radius:50%;background:#e0a020;color:#140c06;font-weight:700;font-size:22px;padding:0;pointer-events:auto;box-shadow:inset 0 0 0 4px #0005,0 0 18px #0008;touch-action:none}#m3aksi:active{transform:scale(.93);filter:brightness(1.25)}#m3aksi[hidden],.cut #m3aksi{display:none!important}#stage.aksi3 #act,#stage.mis.mis2.aksi3:not(.cut):not(.pej) #ord:not([hidden]){display:none!important}
#stage.solo3 #ord,#stage.mis.mis2.solo3:not(.cut):not(.pej) #ord:not([hidden]){display:none!important}#m3siren{position:absolute;inset:0;opacity:0;transition:opacity .4s;background:linear-gradient(90deg,#1238ff48,#0000 15% 85%,#ff101840);animation:m3s .9s steps(2,jump-none) infinite}@keyframes m3s{from{transform:scaleX(1)}to{transform:scaleX(-1)}}
#m3nampak{position:absolute;left:50%;top:14%;transform:translateX(-50%);width:min(34%,300px);height:12px;background:#0c0908d0;opacity:0;transition:opacity .15s}#m3nampak i{display:block;height:100%;width:0;background:#ffd34a}#m3nampak.kuat i{background:#e2331c}
#m3kunci{position:absolute;left:50%;top:50%;transform:translate(-50%,-54%);width:min(60vmin,250px);display:flex;flex-direction:column;align-items:center;gap:8px}#m3kunci[hidden],.cut #m3kunci{display:none}#m3kunci svg{width:100%;height:auto;display:block;filter:drop-shadow(0 4px 12px #000)}#m3kunci .bis{width:80%;height:8px;background:#0c0908d0}#m3kunci .bis i{display:block;height:100%;width:0;background:#c8602a}#m3kunci small{font-weight:700;font-size:15px;text-shadow:0 1px 3px #000}
#m3{height:58px;padding-left:18px}#m3:disabled{color:#e6d6acb0;cursor:default;background:#140d0acc;border-color:#6d3a1c}#home #m3new{height:44px;background:#140d0acc}#m3new[hidden]{display:none}
#home #hmis:not([hidden]){display:grid;grid-template-columns:auto auto;justify-items:start;align-items:center;gap:6px 8px}#hmis h2{grid-column:1/-1}#hmis .go{grid-column:1}#hmis .opt,#home #hmis #misback{grid-column:2}.low #hmis h2{font-size:30px;margin:0}
#m3go{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:2;height:56px;border-left:0;border-bottom:4px solid #ffb347;text-align:center}#m3go[hidden]{display:none}
@media (prefers-reduced-motion:reduce){#m3siren{animation:none}}`;

export async function createMission3(M){
 const {H,K2}=M,{scene,cam,cm,player,rivals,items,snd,say,buffer,inp,puts,set,goTo,act,dress,hide,give,run,fadeTo,to,song,ang,stage,root,mob}=H,{baring,diri}=M;
 {const r=await fetch('./misi3-watak.json');if(!r.ok)throw Error('misi3-watak '+r.status);const w=await r.json();M.watakLuar(w,await new THREE.TextureLoader().loadAsync('./misi3-watak.webp'))}
 const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{clamp,damp,lerp}=THREE.MathUtils,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),pilih=l=>l[Math.random()*l.length|0],ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},wrap=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI,jarak=(o,p)=>Math.hypot(o.pos.x-p[0],o.pos.z-p[1]);
 const jai=()=>H.hero()[1],zali=()=>H.hero()[2],sun=()=>H.hero()[3],samad=()=>H.hero()[4],kata=K2.kata;
 // ---------- paparan
 {const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const d=document.createElement('div');d.innerHTML='<div id="m3siren"></div><div id="m3nampak"><i></i></div><div id="m3kunci" hidden></div><button id="m3aksi" hidden></button>';root.prepend(d.children[0],d.children[1]);root.append(...d.children)}
 const btn=$('m3aksi'),sirenEl=$('m3siren'),lihatEl=$('m3nampak'),kunciEl=$('m3kunci'),halaEl=$('m2hala'),chip=$('m2lihat'),gelap=$('m2gelap'),merah=$('m2kena'),hala=K2.hala;
 kunciEl.innerHTML='<svg viewBox="-110 -110 220 220"><circle r="100" fill="#0c0908e0"/><circle id="m3w" r="92" fill="none" stroke="#a03020" stroke-width="12"/><circle r="70" fill="#4d4a44" stroke="#1a1816" stroke-width="5"/><circle r="70" fill="none" stroke="#8a857a" stroke-width="2"/><g id="m3s"><circle r="34" fill="#a98d4c" stroke="#3a2d12" stroke-width="4"/><path d="M-5-20h10l3 34h-16z" fill="#120e08"/></g><g id="m3p"><path d="M-3 0h6l1-84-4-8-4 8z" fill="#d8dce2" stroke="#33363c" stroke-width="1.5"/></g><g id="m3d"></g></svg><div class="bis"><i></i></div><small>Bising</small>';
 {const d=$('m3d');for(let i=0;i<MISI3.kunci.pin;i++)d.insertAdjacentHTML('beforeend',`<circle cx="${(i-(MISI3.kunci.pin-1)/2)*20}" cy="54" r="6" fill="#1a1816" stroke="#8a857a" stroke-width="2"/>`)}
 let label='',mobS='',mobB='',jauhT=0;const butang=t=>{t=t||'';if(t===label)return;label=t;btn.hidden=!t;btn.textContent=t;stage.classList.toggle('aksi3',!!t)},tulis=s=>{mobB=s},tulisMob=()=>{const s=mobB&&mobB+(jauhT>1.5?`<br><b>▲ ${Math.round(jauhT)} m</b>`:'');if(s&&(s!==mobS||mob.innerHTML===''))mob.innerHTML=mobS=s};
 let cs='';const cip=(s,kuat)=>{const k=s?s+(kuat?'!':''):'';if(k===cs)return;cs=k;chip.hidden=!s;chip.className=kuat?'nampak':'';chip.children[1].textContent=s||'';chip.children[2].textContent=''};
 btn.addEventListener('pointerdown',e=>{e.preventDefault();aksi()});btn.addEventListener('click',e=>{if(!e.detail)aksi()});

 // ---------- benda bantu: tanda tempat dituju, bulatan bidikan, kerucut lampu suluh, kilat mata pedang
 const cv=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));return new THREE.CanvasTexture(c)},simpan=m=>{m.visible=false;m.frustumCulled=false;scene.add(m);return m};
 const cincin=(r0,r1,c,o=.7)=>simpan(new THREE.Mesh(new THREE.RingGeometry(r0,r1,28).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false})));
 const tanda=cincin(.62,.78,0xffc227);const tumpu=[0,1].map(()=>cincin(.7,.95,0xffc227,.8));
 const panduan=K2.panduan;
 // petunjuk arah, gaya anak panah kuning misi 1: anak panah di depan Along, jejak di lantai, dan penanda di tempat dituju
 const KUNING=0xffc860,rata=(p,c,o=.9)=>{const s=new THREE.Shape(p.map(q=>new THREE.Vector2(q[0],-q[1])));return simpan(new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide})))};
 const panah=rata([[0,.52],[.36,.02],[.14,.02],[.14,-.42],[-.14,-.42],[-.14,.02],[-.36,.02]],KUNING);panah.renderOrder=3;
 const jejak=Array.from({length:7},()=>rata([[0,.26],[.3,-.06],[.3,-.24],[0,.06],[-.3,-.24],[-.3,-.06]],KUNING));
 const penanda=simpan(new THREE.Mesh(new THREE.ConeGeometry(.17,.32,4).rotateX(PI),new THREE.MeshBasicMaterial({color:KUNING,transparent:true,opacity:.95,depthTest:false,depthWrite:false})));penanda.renderOrder=9;
 const tiangT=simpan(new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,2.6,20,1,true).translate(0,1.3,0),new THREE.MeshBasicMaterial({color:KUNING,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,alphaMap:cv(32,x=>{const g=x.createLinearGradient(0,0,0,32);g.addColorStop(0,'#000');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,32,32)})})));
 // tempat gelap: lantai biru dengan sempadan putus-putus, dan tanda mata tertutup di atasnya
 const BIRU=0x6fb4ff,mataT=cv(64,x=>{x.fillStyle='#0b1420e6';x.beginPath();x.arc(32,32,30,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(14,30);x.quadraticCurveTo(32,46,50,30);for(const[a,b,c,d]of[[19,37,14,43],[32,40,32,48],[45,37,50,43]]){x.moveTo(a,b);x.lineTo(c,d)}x.stroke()});
 const gelapM=[0,1,2,3].map(()=>{const g=new THREE.Group,isi=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x2f6fd0,transparent:true,opacity:.22,depthWrite:false})),tepi=new THREE.LineSegments(new THREE.BufferGeometry,new THREE.LineBasicMaterial()),jalur=new THREE.Mesh(new THREE.BufferGeometry,new THREE.MeshBasicMaterial({color:BIRU,transparent:true,opacity:.8,depthWrite:false})),ikon=new THREE.Sprite(new THREE.SpriteMaterial({map:mataT,color:BIRU,transparent:true,depthTest:false,depthWrite:false}));tepi.visible=false;ikon.renderOrder=9;ikon.scale.setScalar(.95);isi.position.y=.022;jalur.position.y=.03;g.add(isi,jalur,ikon);g.isi=isi;g.jalur=jalur;g.ikon=ikon;return simpan(g)});
 function pasangGelap(){const S=T?.sorok||[];gelapM.forEach((g,i)=>{const s=S[i];g.visible=false;g.s=s;if(!s)return;const w=Math.min(s.w,7.7),d=s.d;g.position.set(s.x,0,s.z);g.isi.scale.set(w*2,1,d*2);const q=[],r=.055,kot=(x0,z0,x1,z1)=>q.push(x0,0,z0,x0,0,z1,x1,0,z1,x0,0,z0,x1,0,z1,x1,0,z0),l=.42,j=.24;g.isi.visible=!s.hujung;for(let x=-w;x<w-.05;x+=l+j)for(const k of[-d,d])kot(x,k-r,Math.min(w,x+l),k+r);if(!s.hujung)for(let z=-d;z<d-.05;z+=l+j)for(const k of[-w,w])kot(k-r,z,k+r,Math.min(d,z+l));g.jalur.geometry.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.ikon.position.set(0,2.15,0)})}
 // bahaya = zon yang sedang diperiksa polis: bertukar merah
 function lukisGelap(tunjuk,bahaya=-1,dalam=-1){const u=Math.sin(performance.now()*.004)*.5+.5;gelapM.forEach((g,i)=>{g.visible=!!g.s&&tunjuk(i);if(!g.visible)return;const b=i===bahaya,c=b?0xff5238:BIRU;g.jalur.material.color.setHex(c);g.ikon.material.color.setHex(c);g.isi.material.color.setHex(b?0xc02a18:0x2f6fd0);g.jalur.material.opacity=.6+.35*u;g.ikon.visible=i!==dalam;g.ikon.position.y=2.15+u*.12})}
 const kipas=sud=>{const n=10,p=[0,0,0],c=[.5,.5,.5],ix=[];for(let i=0;i<=n;i++){const a=(i/n*2-1)*sud,e=Math.min(1,(1-Math.abs(i/n*2-1))*5);for(const[r,k]of[[.55,.22],[1,0]]){p.push(Math.sin(a)*r,0,Math.cos(a)*r);const q=k*(.4+.6*e);c.push(q,q,q)}if(i<n){const b=1+i*2;ix.push(0,b,b+2,b,b+1,b+3,b,b+3,b+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);return g};
 const suluh=[0,1,2].map(()=>simpan(new THREE.Mesh(kipas(MISI3.besar.sudut),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}))));for(const m of suluh)m.renderOrder=2;
 const silau=cv(64,x=>{x.translate(32,32);for(const[a,l]of[[0,30],[PI/2,30],[PI/4,14],[-PI/4,14]]){x.save();x.rotate(a);const g=x.createLinearGradient(-l,0,l,0);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(-l,-1.6,l*2,3.2);x.restore()}});
 const kilat=[0,1,2].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:silau,color:0xeaf2ff,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false}));s.t=0;s.renderOrder=9;return simpan(s)});
 const lenyap=()=>{for(const m of[tanda,panah,penanda,tiangT,...jejak,...gelapM,...tumpu,...suluh,...kilat])m.visible=false;panduan.tutup()};

 // ---------- siren: dua nada, disintesis
 let sr=null;const siren=v=>{const ac=song.ac;if(!v||!ac||!snd.on||ac.state!=='running'){if(sr){const s=sr;sr=null;try{s.g.gain.setTargetAtTime(0,s.ac.currentTime,.4);s.o.stop(s.ac.currentTime+2);s.l.stop(s.ac.currentTime+2)}catch{}}return}
  if(!sr){const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='square';o.frequency.value=760;l.type='square';l.frequency.value=.85;lg.gain.value=130;l.connect(lg).connect(o.frequency);f.type='lowpass';f.frequency.value=1500;g.gain.value=0;o.connect(f).connect(g).connect(ac.destination);o.start();l.start();sr={o,l,g,ac}}sr.g.gain.setTargetAtTime(v*.055,ac.currentTime,.3)};
 let sirenK=0,sirenT=0;const lampuSiren=k=>{sirenK=k;siren(k);sirenEl.style.opacity=k*.8;const T=H.tempat,s=T?.siren;if(s&&!k){s[3]=s[4]=s[5]=0}};

 // ---------- keadaan permainan
 let cp=0,T=null,lawan=null,P=null,semak=0,cpLama=0,kIdx=0,luka=0,jeda=0,adegan=null,kam=null,kw=0,adaKam=false,masa=0,bl=null;const camP=V(),camL=V();let camF=40,botol=[];
 const misi={K:null,kalah:null,store:o=>store(o),tamat:{},mula:n=>mulaMisi(n),keluar(){for(const o of[...H.hero(),...rivals]){delete o.skrip;delete o.plant}}};
 // semua orang balik kepada keadaan biasa, yang tidak disebut disembunyikan
 const kosong=()=>{for(const o of rivals){o.skrip=null;puts(o,[0,30],0,false);o.life.inj=0}for(const o of H.hero()){o.skrip=null;delete o.walls;o.loncat=null;if(o!==player)puts(o,[0,30],0,false);o.life.inj=0}};
 const letak=(p,yaw,j,z)=>{const L=[[player,p,60],[jai(),j,70],[zali(),z,70]];for(const[o,q,min]of L){if(!q)continue;const hp=o.hp;puts(o,q,yaw);o.hp=Math.max(hp,min)}};
 function siap(n,baru,nama,mod='lari'){H.masuk();adegan=null;bl=null;K2.bersih();buang();cp=n;H.wave=n;lawan=null;H.cfg=null;luka=0;jeda=0;masa=0;P=null;misi.kalah=null;MOVE.run=MISI3.lari;if(!baru||cpLama!==n)semak=0;cpLama=n;if(baru){for(const o of H.hero())o.hp=100;player.rage=0}
  if(H.place!==nama)to(nama);T=H.tempat;lampuSiren(0);kosong();dress(zali(),'sazali');gelar();for(const e of H.arms())hide(e);H.lantai({});H.mod3=mod;mobS=mobB='';pasangGelap()}
 // nama yang muncul bila rakan tumbang atau bangun
 const gelar=()=>{const N=M.g.NAMES;[[player,'Along'],[jai(),'Jai'],[zali(),'Sazali']].forEach(([o,n])=>N[o.who]=n)};
 const jalan=()=>{H.mulaMain(H.mod3);cm.yaw=0};
 function buang(){bayang(player,true);lepasBotol();butang('');cip('');kunciEl.hidden=true;halaEl.hidden=true;K2.halaSedia(false);if(hala.id!==null){hala.id=null;K2.halaSet(0,0)}lenyap();stage.classList.remove('dtr','lwn','solo3');gelap.style.opacity=merah.style.opacity=0;lihatEl.style.opacity=0;kam=null;adegan=null;kw=0;adaKam=false;if(T?.siren)lampuSiren(0);else siren(0);sirenEl.style.opacity=0;for(const o of rivals)o.skrip=null}
 function lepasBotol(){for(const b of botol){b.e.g.visible=false;b.e.st='simpan'}botol=[];if(player.item?.mine&&player.item.nama==='botol')hide(player.item)}

 // ---------- lawan
 const senjata=(o,n)=>{const i=H.arms().findIndex(e=>e.nama===n&&!e.by&&e.st==='simpan');if(i>=0)H.arm(o,i)};
 function sediakan(c){rivals.forEach((o,k)=>{const n=c.looks[k];o.skrip=null;if(!n){puts(o,[0,30],0,false);return}dress(o,n);puts(o,c.diri[k],0,!c.sorok);o.diam=true;o.vs=null;o.yaw=o.to(player);if(!c.sorok&&c.arms?.[k])senjata(o,c.arms[k])})}
 function serbu(c){lawan=c;H.cfg=c;H.atur(c);H.sifarAlly();for(const[n,t]of c.kata||[])kata(n,t);rivals.forEach((o,k)=>{if(!c.looks[k])return;if(c.sorok){set(o,c.diri[k],o.to(player));o.man.visible=true;o.seen=false;if(c.arms?.[k])senjata(o,c.arms[k]);snd.play('wd',.5,o.pos)}o.skrip=null;o.diam=false;o.ai=null;o.vs=null;o.pose=null;if(o.st==='taunt'){o.stopOne();o.force('move')}o.yaw=o.to(player)});H.director.reset([.2,.8]);snd.play('wd',.6)}
 const tumbang=()=>rivals.slice(0,lawan.looks.length).filter(o=>o.hp<=0).length;
 function menang(){lawan=null;H.cfg=null;jeda=0;for(const o of H.hero().slice(0,3)){o.release();if(o.hp>0||o!==player)o.hp=Math.min(100,Math.max(1,o.hp)+(o===player?MISI3.pulih:70))}snd.play('wd',.4)}
 // true sebaik sahaja kumpulan ini habis
 const bertarung=()=>{const l=lawan.looks.length,n=tumbang(),h=lawan.had;if(h)for(const o of[player,jai(),zali(),...rivals])if(o.man.visible&&!o.hantu&&!o.loncat)o.pos.z=clamp(o.pos.z,h[0]+.5,h[1]-.4);butang('');tulis(`The Crow: <b>${n}/${l}</b>`);if(n<l)return false;menang();return true};
 // katana berkilat dan berdesing sebelum ditetak; bila terlepas ia tinggal di lantai dan tiada siapa boleh kutip
 const hujung=(e,v)=>v.set(0,.72,0).applyQuaternion(e.g.quaternion).add(e.g.position);
 function katanaTick(dt){for(const e of H.arms())if(e.nama==='katana'){if(e.st==='floor'){e.st='jatuh';e.from=null;snd.play('tn',.8,e.pos,1.9)}const o=e.by;if(o&&o.st==='atk'&&o.d!==e.d0){e.d0=o.d;const s=kilat.find(s=>!s.visible);if(s){s.visible=true;s.t=.42;s.e=e;s.scale.setScalar(.1)}snd.play('pr',.55,o.pos,1.9)}}
  for(const s of kilat)if(s.visible){s.t-=dt;s.visible=s.t>0;hujung(s.e,s.position);s.scale.setScalar(.25+Math.sin(PI*clamp(1-s.t/.42,0,1))*1.25);s.material.rotation+=dt*2.4}}

 // ---------- orang yang digerakkan skrip semasa bermain
 const gaya=o=>{const Q=o.pose;if(Q&&o.st==='taunt'){o.sT=Math.min(o.sT,4);const a=o.one;if(a&&a.time>=a.getClip().duration-.05){if(Q.loop)o.play(Q.clip,Q.rate,Q.from);else if(!Q.stay){o.pose=null;o.stopOne();o.force('move')}}}};
 const bangun=o=>{if(o.pose){o.pose=null;if(o.st==='taunt'){o.stopOne();o.force('move')}}};
 // berjalan ke [x,z]; pulangkan jarak yang tinggal. laju 1 = lari
 function ke(o,c,p,laju=1,dt=.016,henti=.3){const x=p[0]-o.pos.x,z=p[1]-o.pos.z,l=Math.hypot(x,z);c.block=false;c.face=null;c.x=c.z=0;if(l<=henti||o.st!=='move')return l;let q=o.pos.y<-1?p:area.way(o.pos.x,o.pos.z,p[0],p[1]);const a=q[0]-o.pos.x,b=q[1]-o.pos.z,m=Math.hypot(a,b)||1,k=laju*Math.min(1,.4+l);c.x=a/m*k;c.z=b/m*k;const h=o.pos.y<-1?null:area.hit(o.pos.x+c.x*.55,o.pos.z+c.z*.55,.42);if(h){const g=c.x*-h.nz+c.z*h.nx>=0?1:-1;c.x=-h.nz*g*k;c.z=h.nx*g*k}
  o.macet=Math.hypot(o.pos.x-(o.akhirX??1e9),o.pos.z-(o.akhirZ??1e9))<.25?(o.macet||0)+dt:0;if(!o.macet){o.akhirX=o.pos.x;o.akhirZ=o.pos.z}if(o.macet>5&&o!==player){set(o,p,o.yaw);o.macet=0}return l}
 function pandu(o,c,dt){if(P?.tangkap){const g=P.tangkap;c.x=c.z=0;c.block=false;c.face=null;if(o===player){buffer.length=0;c.face=o.to(g.o);gaya(o);return}if(o===g.o||o===g.o2){if(o.st!=='move')return;const d=o.dist(player);if(d>1.1)ke(o,c,[player.pos.x,player.pos.z],1.25,dt,.8);else{c.face=o.to(player);if(o===g.o2&&g.f)tangkap.bantu(o)}return}if(!o.pose)c.face=o.to(player);gaya(o);return}if(o===player){if(cp===14&&P?.fasa==='botol'&&!P.tiba){bangun(o);buffer.length=0;P.jt=(P.jt||0)+dt;o.cangkung=1;const q=[-2.85,T.tepi[P.i]-.35];if(ke(o,c,q,.9,dt,.12)<.16||P.jt>4){if(P.jt>4)o.pos.set(q[0],0,q[1]);P.tiba=1;c.x=c.z=0}return}if(cp===14&&P?.fasa==='botol'){c.x=c.z=0;c.block=false;buffer.length=0;o.cangkung=P.bidik||o.st==='throw'?.8:1;if(!P.bidik){c.face=-PI/2;gaya(o);return}}if(P?.pegun!==undefined){c.x=c.z=0;c.block=false;c.face=P.pegun;gaya(o);buffer.length=0;return}if(P?.bidik){bangun(o);o.cangkung=o.cangkung||1;c.x=c.z=0;c.block=false;c.face=P.bidik();o.sorokT=0;return}
   bangun(o);if(P?.sorok&&!lawan){const m=Math.hypot(c.x,c.z),z=zon(o.pos.x,o.pos.z)>=0;c.block=false;o.cangkung=z||m<.75||o.st==='throw'?1:CANGKUNG.buru;if(z&&m>CANGKUNG.zon){c.x*=CANGKUNG.zon/m;c.z*=CANGKUNG.zon/m}}return}
  if(o.skrip){o.skrip(o,c,dt);gaya(o);return}
  if(o.hantu||o.diam){c.x=c.z=0;c.block=false;c.face=null;if(!o.pose)c.face=o.to(player);gaya(o);return}if(o.pose)bangun(o)}
 const duduk=(o,c)=>{c.x=c.z=0;c.block=false;c.face=null;if(!o.pose&&o.st==='move')act(o,'jongkok',{loop:true})};

 // ---------- membelasah: digunakan dalam cutscene, semasa mencari dalam stor, dan pergaduhan di bawah bumbung
 const PK=['rjab','strR','kick','puntR','bodR','hookL','frR'];
 const pukul=(o,v,kuat=1)=>{o.yaw=o.to(v);act(o,pilih(PK),{rate:1.5});return{t:.3,o,v,kuat}};
 const kena=h=>{const{o,v,kuat}=h,d=V(v.pos.x-o.pos.x,0,v.pos.z-o.pos.z).normalize();v.life.knock(d,2.2*kuat,true);v.jolt.copy(d).multiplyScalar(.8*kuat);snd.play(Math.random()<.5?'ph':'kk',.9*kuat,v.pos);if(Math.random()<.4)snd.play('bf',.6*kuat,v.pos)};
 const belasah=(list,v,rapat=1.2)=>{const L=list.map((o,i)=>({o,t:.3+i*.55})),q=[];return dt=>{for(const a of L){a.t-=dt;if(a.t<0&&a.o.st==='move'||a.t<-1.5){a.t=rnd(1.0,1.8);q.push(pukul(a.o,v))}}for(let i=q.length;i--;)if((q[i].t-=dt)<0)kena(q.splice(i,1)[0])}};

 // ====================================================================== BABAK 11, 12: Lorong Kasturi
 const BAB={};
 BAB[11]={mula(b){siap(11,b,'kasturi');letak([0,-5],PI,[-1.4,-4.2],[2.5,-15.2]);const z=zali();z.hantu=true;z.life.inj=.8;z.skrip=duduk;H.lantai({kayu:[[-2.2,-7.2]]});sediakan(MISI3.kasturi.mula);jalan();song.set([520,.3]);say('Lorong Kasturi',1.8);serbu(MISI3.kasturi.mula);kata('Along','Lepaskan dia.')},
  tick(){if(lawan){if(bertarung())jeda=1.2}else if(jeda>0&&(jeda-=1/60)<=0)H.tamatTempat()}};
 BAB[12]={mula(b){siap(12,b,'kasturi');const D=MISI3.kasturi,z=semak?D.temu[semak-1].had[0]+1.8:-11;letak([0,z],PI,[-1.3,z+.8],[1.3,z+1]);H.lantai({botol:[[2.2,-19.6]],kayu:[[-2.3,-29.5]]});kIdx=D.kata.findIndex(k=>k[0]<z);if(kIdx<0)kIdx=D.kata.length;if(D.temu[semak])sediakan(D.temu[semak]);jalan();song.set([430,.24]);say('Lorong Kasturi',1.6)},
  tick(){const D=MISI3.kasturi,z=player.pos.z;while(kIdx<D.kata.length&&z<D.kata[kIdx][0]){const[,n,t]=D.kata[kIdx++];kata(n,t)}
   if(lawan){if(bertarung()){semak++;kata('Jai',pilih(['Jalan. Sebelum yang lain bangun.','Bersih. Terus ke hujung.']))}return}
   const c=D.temu[semak];if(c&&rivals[0].hp<=0&&z<D.temu[semak-1]?.had[0]+3)sediakan(c);if(c&&z<c.pada){if(rivals[0].hp<=0)sediakan(c);serbu(c)}tulis('<b>Ikut lorong sampai simpang</b>');tuju([0,D.habis-.4]);if(z<D.habis)H.tamatTempat()}};

 // ====================================================================== BABAK 13: Simpang Tiga
 BAB[13]={mula(b){siap(13,b,'simpang');letak([0,1.4],PI);H.lantai({botol:[[-7.6,-3]],kayu:[[6.4,.6]]});sediakan(MISI3.simpang);jalan();song.set([620,.32]);say('Along, seorang diri',1.8);serbu(MISI3.simpang)},
  tick(){if(lawan){if(bertarung()){semak=1;kata('Along','Tiga. Okay. Mana tangga tadi?')}return}tulis('<b>Naik tangga ke bumbung</b>');tuju(T.tangga);butang(jarak(player,T.tangga)<1.35&&player.st==='move'?'NAIK':'')},
  aksi(){H.tamatTempat()}};

 // ====================================================================== BABAK 14: bumbung, baling botol ke bawah
 const lompat=()=>{const r=T.rintang.find(r=>r.z<player.pos.z-.05);return r&&player.pos.z-r.z-r.d<1.9?r:null};
 BAB[14]={mula(b){siap(14,b,'bumbung','tembak');P={fasa:'jalan'};const z=semak?MISI3.bumbung.langkah[semak-1].z:.6;letak([.8,z],PI);H.lantai({kayu:[[2.2,-13.6],[3,-34.4]]});this.sedia();jalan();song.set([380,.22]);say('Bumbung Rumah Kedai',1.8)},
  sedia(){const l=MISI3.bumbung.langkah[semak];if(l?.temu!==undefined)sediakan(MISI3.bumbung.temu[l.temu])},
  tick(dt){const l=MISI3.bumbung.langkah[semak],z=player.pos.z;
   if(P.fasa==='botol'){bawahTick(dt);return}
   if(lawan){if(bertarung()){semak++;kata('Along',pilih(['Cepat. Jai tengah tunggu.','Bunyi gaduh lagi kat bawah.']))}return}
   const r=player.loncat?null:lompat();butang(r?'LOMPAT':'');if(buffer.length&&r){buffer.length=0;this.aksi()}
   if(l?.tepi!==undefined){const zt=T.tepi[l.tepi];if(z<zt+5.4){mulaBawah(l.tepi);return}tulis('<b>Ikut bumbung, cari Jai dan Sazali</b>');tuju([-2.3,zt])}
   else if(l){const c=MISI3.bumbung.temu[l.temu];tulis('<b>Terus ikut bumbung</b>');tuju([.8,c.pada-1]);if(rivals[0].pos.y<-1&&z<T.tepi[l.temu]-2.6||!rivals[0].man.visible||rivals[0].pos.y>-1&&rivals[0].hp<=0){for(const o of[jai(),zali()]){o.skrip=null;puts(o,[0,30],0,false)}pulihBayang();sediakan(c)}if(z<c.pada&&!player.loncat&&rivals[0].pos.y>-1)serbu(c)}
   else{tulis('<b>Pintu stor di hujung bumbung</b>');tuju(T.pintu);if(jarak(player,T.pintu)<1.1)H.tamatTempat()}},
  aksi(){if(P.fasa==='botol'){ambil();return}const r=lompat();if(r&&!player.loncat)K2.mulaLoncat(player,r)}};
 const bayang=(o,v)=>{for(const m of o.mesh)if(m[1].visible)m[2].visible=v},pulihBayang=()=>{for(const o of[player,...rivals,jai(),zali()])bayang(o,true)};
 // tapak kaki dalam game.js dipijak pada y=0. Untuk orang di jalan bawah, badan dinaikkan ke aras itu, kaki dipijak, kemudian diturunkan semula
 const pijak=o=>{if(!Object.hasOwn(o,'plant'))o.plant=function(dt){const b=this.pos.y<-1,m=this.man,F=Object.getPrototypeOf(this).plant;if(!b)return F.call(this,dt);m.position.y-=BAWAH;m.updateMatrixWorld(true);F.call(this,dt);m.position.y+=BAWAH;m.updateMatrixWorld(true)}};
 const turunkan=(o,p,yaw)=>{pijak(o);puts(o,p,yaw);o.hantu=true;o.pos.y=BAWAH;bayang(o,false)};
 function mulaBawah(i){const c=MISI3.bumbung.tepi[i],z=T.tepi[i]-.4;P={fasa:'botol',i,c,z,nyawa:100,keluar:0,jatuh:0,hala:{x:-8.6,z,k:0},atas:[],q:[],t:0,mula:0,ajar:i===0};
  turunkan(jai(),[-8.7,z+.7],PI);turunkan(zali(),[-9.5,z-.8],0);dress(zali(),'sazali');bayang(zali(),false);for(const o of[jai(),zali()]){o.b3={t:rnd(.4,1.2)};o.skrip=kawanBawah}rivals.forEach((o,k)=>{if(k<c.serentak)hantar(o,k,.6);else puts(o,[0,30],0,false)});
  kata(...[['Jai','Along! Kau kat atas tu? Tolong sikit!'],['Sazali','Bang Along! Diorang kepung kitorang!'],['Jai','Ramai gila ni! Baling apa-apa je!']][i]);if(i===0)kata('Along','Ada peti botol. Sekejap!')}
 const LK=['crow1','crow2','crow3','crow4'];
 function hantar(o,k,jauh=1){const c=P.c;if(P.keluar>=c.jumlah)return false;P.keluar++;dress(o,LK[(P.keluar+k)%4]);const s=(P.keluar%2?1:-1);turunkan(o,[rnd(-9.6,-8.4),P.z+s*rnd(7,9)*jauh],0);const baling=c.atas&&P.keluar%4===3;o.b3={f:'datang',k,sasar:P.keluar%2?jai():zali(),sud:rnd(0,6.28),t:rnd(.5,1.2),baling,kena:0};o.skrip=musuhBawah;return true}
 function kawanBawah(o,c,dt){o.pos.y=BAWAH;c.x=c.z=0;c.block=false;const b=o.b3,m=rivals.filter(r=>r.man.visible&&r.b3&&r.b3.f==='pukul').sort((x,y)=>x.dist(o)-y.dist(o))[0];c.face=m?o.to(m):null;b.t-=dt;if(m&&b.t<0&&o.st==='move'&&m.dist(o)<1.9){b.t=rnd(1.1,1.9);P.q.push({...pukul(o,m,.8),kawan:1})}}
 function musuhBawah(o,c,dt){o.pos.y=BAWAH;const b=o.b3;c.x=c.z=0;c.block=false;c.face=null;b.t-=dt;if(!P||P.fasa!=='botol'){if(b.f!=='jatuh')ke(o,c,[o.pos.x,o.pos.z-20],1,dt);return}
  if(b.f==='jatuh'){if(b.t<0){o.pose=null;if(!hantar(o,b.k))b.t=1e9}return}
  if(b.baling){const p=[-8.2,P.z+(b.k%2?3:-3)];if(ke(o,c,p,1,dt)>.4)return;c.face=PI/2;b.f='baling';b.am=(b.am??2.6)-dt;if(b.am<MISI3.baling.amaran&&!b.siap){b.siap=1;P.amaran=o;snd.play('gl',.35,player.pos,1.6)}if(b.am<0){b.am=rnd(3.4,4.8);b.siap=0;P.amaran=null;act(o,'throw',{rate:1.5});P.atas.push({t:-.24,o,e:null})}return}
  const v=b.sasar,p=[clamp(v.pos.x+Math.sin(b.sud)*1.05,-9.75,-8.1),v.pos.z+Math.cos(b.sud)*1.05];const l=ke(o,c,p,1,dt,.35);if(l>.6){b.f='datang';return}b.f='pukul';c.face=o.to(v);if(b.t<0&&o.st==='move'){b.t=rnd(1.3,2.3);P.q.push(pukul(o,v))}}
 const adaBotol=()=>!!(player.item?.mine&&player.item.nama==='botol');
 function ambil(){if(player.st!=='move'&&player.st!=='taunt'||adaBotol())return false;if(player.item)items.drop(player);const e=H.arms().find(e=>e.nama==='botol'&&e.st==='simpan');if(!e)return false;bangun(player);e.uses=1;items.take(e,player);e.g.visible=true;snd.play('gl',.2,player.pos,1.5);return true}
 function lontar(aim){const o=player;if(o.st!=='move')return false;o.yaw=aim;if(!o.set('throw',{h:{clip:'throw',t:.37,from:.04,rate:1.7},tg:null,aim}))return false;o.play('throw',1.7,.04);return true}
 // satu bidikan di atas satah y: joystick menggerakkannya dan sasaran terdekat menariknya sedikit. Garisan merah = jauh, hijau = dekat.
 // Pulangkan true bila joystick DILEPASKAN semasa hijau
 function bidikan(dt,S,y,sasaran,had,dir,naik){const B=P.hala,on=hala.id!==null,m=Math.hypot(hala.x,hala.y);let q=null,d=1e9;for(const s of sasaran){const l=Math.hypot(s.x-B.x,s.z-B.z);if(l<d){d=l;q=s}}
  const w=q?tarikan(d,S.lekat):0,v=on&&m>.08?S.hala*(m*m+.12)*(1-.4*w)/m:0,[a,b]=dir(hala.x*v,hala.y*v);B.vx=damp(B.vx||0,a,16,dt);B.vz=damp(B.vz||0,b,16,dt);if(on){B.x+=B.vx*dt;B.z+=B.vz*dt;if(q){const k=1-Math.exp(-4.5*w*dt);B.x+=(q.x-B.x)*k;B.z+=(q.z-B.z)*k}}else B.vx=B.vz=0;
  B.x=clamp(B.x,had[0],had[1]);B.z=clamp(B.z,had[2],had[3]);d=q?Math.hypot(q.x-B.x,q.z-B.z):1e9;const hijau=on&&d<S.picu*(B.hijau?1.18:1);if(hijau){B.k=.16;B.q=q}else if(on)B.k=Math.max(0,(B.k||0)-dt);const lepas=!on&&B.on&&B.k>0&&!!B.q;B.on=on;B.hijau=hijau;if(!on)B.k=0;K2.halaSedia(hijau);
  panduan.hala({dari:V().setFromMatrixPosition(player.b.R_Hand.matrixWorld),ke:V(B.x,y,B.z),naik,dekat:tarikan(d,4),hijau,kuat:on?1:.5,rata:true,jejari:.62});return lepas}
 const tamatBidik=()=>{if(P?.hala)P.hala.on=P.hala.hijau=false;K2.halaSedia(false)};
 function bawahTick(dt){const c=P.c,z=T.tepi[P.i],p=player,S=MISI3.baling;P.t+=dt;P.mula=Math.max(P.mula,p.pos.z<z+3?1:0);p.pos.z=Math.max(p.pos.z,z-1.7);const di=!!P.tiba;
  for(let i=P.q.length;i--;){const h=P.q[i];if((h.t-=dt)>0)continue;P.q.splice(i,1);if(h.v.b3?.f==='jatuh'||h.o.b3?.f==='jatuh')continue;kena(h);if(!h.kawan)P.nyawa-=c.sakit*(P.t<6?.4:1)}
  const siapB=di&&adaBotol()&&p.st!=='throw'&&P.jatuh<c.jumlah,on=siapB&&hala.id!==null;if(P.tiba&&!p.down){p.pos.z=damp(p.pos.z,z-.35,7,dt);p.pos.x=damp(p.pos.x,-2.85,6,dt)}halaEl.hidden=!siapB;P.bidik=on?()=>Math.atan2(P.hala.x-p.pos.x,P.hala.z-p.pos.z):null;kam=kamTepi;P.turun=!on;bayang(p,!di);p.ring.visible=!di;
  butang(!adaBotol()&&di&&p.st==='move'&&!P.ambil?'AMBIL':'');if(di&&!adaBotol()&&P.ambil&&p.st==='move'&&(P.tg=(P.tg||0)+dt)>.45){P.tg=0;ambil()}if(adaBotol())P.ambil=1;
  
  if(siapB){const L=rivals.filter(o=>o.man.visible&&o.b3&&o.b3.f!=='jatuh').map(o=>({x:o.pos.x,z:o.pos.z,o}));if(bidikan(dt,S,BAWAH+.06,L,[-10.4,-7.9,z-4.6,z+4.6],(x,y)=>[y*1.05,-x*1.05],1.1)){if(lontar(Math.atan2(P.hala.x-p.pos.x,P.hala.z-p.pos.z)))P.kunci=P.hala.q.o}}else tamatBidik();
  // botol mereka dari bawah: selamat jika joystick dilepaskan (Along tunduk di balik tembok)
  for(let i=P.atas.length;i--;){const a=P.atas[i];a.t+=dt/.75;if(a.t<0)continue;if(!a.e){a.e=H.arms().filter(e=>e.nama==='botol'&&e.st==='simpan').at(-1);if(!a.e||a.o.b3.f==='jatuh'){P.atas.splice(i,1);continue}a.e.st='misi';a.e.g.visible=true;a.a=V(a.o.pos.x+.3,BAWAH+1.6,a.o.pos.z);a.b=V(p.pos.x,1.25,p.pos.z)}const k=Math.min(1,a.t);a.e.g.position.lerpVectors(a.a,a.b,k);a.e.g.position.y+=Math.sin(PI*k)*1.2;a.e.g.rotation.set(k*12,0,k*8);if(k<1)continue;P.atas.splice(i,1);pecah(a.e,a.b);if(hala.id!==null&&di&&p.hp>0){p.hp=Math.max(0,p.hp-S.sakit);p.guard=3;luka=1;p.life.knock(V(1,0,0),3,true);snd.play('ph',1,p.pos);say('Kena! Lepas joystick untuk tunduk',1.2)}}
  const am=P.amaran&&P.amaran.b3?.f==='baling';cip(di?am?'BOTOL! Lepas joystick':siapB?P.hala.hijau?'HIJAU: lepas joystick!':on?'Merah: hala dekat bandana kuning':'Pegang joystick kanan untuk hala':'':'',am);
  const pc=Math.max(0,Math.ceil(P.nyawa));tulis(`Jai dan Sazali: <b>${pc}%</b><br>The Crow tumbang: <b>${P.jatuh}/${c.jumlah}</b>`);if(P.nyawa<50&&!P.k1){P.k1=1;kata('Sazali',pilih(['Bang... cepat sikit bang!','Aku tak tahan lama ni!']))}
  if(P.nyawa<=0){misi.kalah='JAI DAN SAZALI TUMBANG';p.hp=0;return}
  if(P.jatuh>=c.jumlah&&!botol.length){P.siap=(P.siap||0)+dt;halaEl.hidden=true;if(!P.k2){P.k2=1;K2.bersih();const L=[[['Jai','Cantik! Lagi sikit kena kepala aku!'],['Along','Dua-dua kepala keras, bang.']],[['Sazali','Bang Along ni lempar ke tembak?'],['Jai','Jangan puji. Nanti dia jadi hero.']],[['Jai','Kitorang masuk ikut pintu bawah! Jumpa dalam!'],['Along','Jangan masuk dulu! Tunggu aku!'],['Jai','Apa? Tak dengar!']]][P.i];for(const l of L)kata(...l)}
   if(P.siap>1.4){bayang(p,true);p.ring.visible=true;lepasBotol();kam=null;cip('');butang('');halaEl.hidden=true;if(hala.id!==null){hala.id=null;K2.halaSet(0,0)}const i=P.i;P={fasa:'jalan'};semak++;for(const o of[jai(),zali()])o.skrip=(o,c,dt)=>{o.pos.y=BAWAH;ke(o,c,[-8.6,T.tepi[i]-26],1,dt)};for(const o of rivals)if(o.b3)o.b3.t=1e9;BAB[14].lepasB=1}}}
 // botol pecah tepat di p
 const pecah=(e,p)=>{e.pos.copy(p);e.g.position.copy(p);e.st='air';items.smash(e);e.st='simpan';e.t=0};
 function fling(o){const e=o.item;o.item=null;e.by=null;e.st='misi';const a=e.g.position.clone(),q=P.kunci,B=P.hala;botol.push({e,a,b:q?V(q.pos.x,BAWAH+1.5,q.pos.z):V(B.x,.1,B.z),q,t:0,T:q?MISI3.baling.terbang:MISI3.besar.terbang,naik:q?1.1:2.6});P.kunci=null}
 function botolFisik(dt){for(let i=botol.length;i--;){const b=botol[i];b.t+=dt/b.T;const k=Math.min(1,b.t),g=b.e.g;if(b.q&&k<.8)b.b.set(b.q.pos.x,BAWAH+1.5,b.q.pos.z);g.position.lerpVectors(b.a,b.b,k);g.position.y+=Math.sin(PI*k)*b.naik;g.rotation.set(b.t*13,0,b.t*7);b.e.pos.copy(g.position);if(k<1)continue;botol.splice(i,1);pecah(b.e,b.b);snd.play('gl',.9);
   if(b.q&&P?.fasa==='botol'){const o=b.q,s=o.b3;if(s&&s.f!=='jatuh'){s.f='jatuh';s.t=2.4;P.jatuh++;if(P.amaran===o)P.amaran=null;snd.play('ph',1);snd.play('dp',.6);const y=o.yaw;act(o,pilih(['falls','fallb']),{rate:1.4});o.pose.stay=true;o.yaw=y;o.life.knock(V(-1,0,0),4,true);say(pilih(['Kena!','Tepat!','Tumbang!']),.7);player.gain?.(0)}}else if(!b.q)dengar(b.b)}}
 // kamera baling dari atas: SATU kedudukan tetap bagi setiap tempat, tidak ikut bidikan atau pergerakan. Lebar pandangan ikut nisbah skrin supaya
 // seluruh kawasan bawah (5.2 m ke kiri dan kanan) sentiasa nampak. Along di tepi kiri
 const kamTepi=()=>{const z=T.tepi[P.i]-.35;return[[-.9,4.3,z-.72],[-9,BAWAH+1.05,z-.1],clamp(2*Math.atan(5.3/(12.2*cam.aspect))*57.3,22,34)]};

 // ====================================================================== BABAK 15: buka mangga
 BAB[15]={mula(b){siap(15,b,'bumbung');letak(T.pintu,PI);P={pegun:PI,pin:semak,k:0,bis:0,s:rnd(-PI,PI),a:-PI/2,buka:0};jalan();song.set([170,.12]);act(player,'pintu',{from:.3,rate:.7,loop:true});kunciEl.hidden=halaEl.hidden=false;halaEl.firstChild.textContent='Pusing perlahan';kam=()=>[[3.15,1.95,-59.7],[1.35,1.15,-62.4],42];kw=1;kata('Along','Mangga lama. Dengar bunyi dia, baru pusing.')},
  tick(dt){const K=MISI3.kunci,m=Math.hypot(hala.x,hala.y);masa+=dt;if(P.buka){P.buka+=dt;if(P.buka>1.3)H.tamatTempat();return}
   const on=hala.id!==null&&m>.5;if(on){const t=Math.atan2(hala.y,hala.x),d=wrap(t-P.a);P.a=wrap(P.a+d*Math.min(1,14*dt));P.klik=(P.klik||0)+Math.abs(d);if(P.klik>.5){P.klik=0;snd.play('tn',.12,player.pos,2.4)}}
   const tol=K.tol[P.pin],beza=Math.abs(wrap(P.a-P.s)),hijau=on&&beza<tol,kuning=beza<tol*3.4;if(P.pin>=2)P.s=wrap(P.s+Math.sin(masa*.9)*.16*dt);
   if(hijau&&!P.h){try{navigator.vibrate?.(18)}catch{}snd.play('tn',.3,player.pos,1.7)}P.h=hijau;P.k=clamp(P.k+(hijau?dt/K.tahan:-dt*1.8),0,1);P.bis=clamp(P.bis+(on&&!kuning?dt/K.bising:-dt*.3),0,1);
   if((P.dum=(P.dum??2)-dt)<0){P.dum=rnd(1.6,2.8);snd.play('ph',.28,null,.7);if(!P.d1&&masa>7){P.d1=1;kata('Along','Ada orang kena belasah kat dalam...')}}
   if(P.bis>=1){P.bis=.25;P.k=0;if(P.pin)P.pin--;P.s=rnd(-PI,PI);snd.play('wk',.5,player.pos);say('Terlalu bising!',1);kata('Along',pilih(['Alamak. Perlahan, perlahan.','Jangan kasar sangat.']),1.6)}
   if(P.k>=1){P.pin++;P.k=0;semak=P.pin;snd.play('pr',.6,player.pos,1.3);snd.play('tn',.8,player.pos,1.2);try{navigator.vibrate?.(45)}catch{}if(P.pin>=K.pin){P.buka=.01;snd.play('wk',.9);snd.play('wd',.9);kata('Along','Dapat.',1.2);kunciEl.hidden=halaEl.hidden=true}else{const s=P.s;do P.s=rnd(-PI,PI);while(Math.abs(wrap(P.s-s))<1)}}
   $('m3w').setAttribute('stroke',!on?'#5a544a':hijau?'#5fd04a':kuning?'#ffc227':'#c03a22');$('m3p').setAttribute('transform',`rotate(${(P.a*57.3+90).toFixed(1)})`);$('m3s').setAttribute('transform',`rotate(${(P.pin*12+P.k*12).toFixed(1)})`);[...$('m3d').children].forEach((c,i)=>c.setAttribute('fill',i<P.pin?'#5fd04a':'#1a1816'));kunciEl.children[1].firstChild.style.width=P.bis*100+'%';
   tulis(`Buka mangga: <b>${Math.min(P.pin,K.pin)}/${K.pin}</b><br>Merah jauh, hijau tahan`)}};

 // ====================================================================== BABAK 16, 17: Stor The Crow
 const dalamStor=()=>{const m=H.tempat.mereka,z=zali(),j=jai();puts(z,[m[0]+.9,m[1]-.7],PI/2);puts(j,[m[0]-.7,m[1]+.1],0);z.life.inj=j.life.inj=.9;z.hantu=j.hantu=true;[['crow1',[m[0]+1.9,m[1]-.5]],['crow4',[m[0]-.9,m[1]+1.3]],['crow2',[m[0]-1.9,m[1]-.2]]].forEach(([n,p],i)=>{const o=rivals[2+i];dress(o,n);puts(o,p,0);o.diam=true;o.yaw=o.to(i?j:z)})};
 const duaPukul=()=>{const a=belasah([rivals[2]],zali()),b=belasah([rivals[3],rivals[4]],jai());return dt=>{a(dt);b(dt)}};
 BAB[16]={mula(b){siap(16,b,'stor');letak(MISI3.stor.mula,PI);dalamStor();for(const o of[jai(),zali()])o.skrip=duduk;for(let i=2;i<5;i++)rivals[i].skrip=(o,c)=>{c.x=c.z=0;c.block=false;c.face=o.to(i===2?zali():jai())};adegan=duaPukul();this.siapT=[];jalan();song.set([140,.14]);say('Stor The Crow',1.8);kata('Along','Gelap. Ikut bunyi.')},
  tick(dt){const S=MISI3.stor,m=T.mereka,d=jarak(player,m);if(lawan){if(bertarung()){for(const o of[rivals[0],rivals[1]])o.diam=true;kata('Along',pilih(['Bukan sini.','Salah lorong.']))}return}
   S.temu.forEach((c,i)=>{if(this.siapT[i]||d>c.jauh||lawan)return;this.siapT[i]=1;const diri=c.looks.map(()=>{let p;for(let k=0;k<30;k++){p=area.spot(player.pos,4.5);if(jarak(player,p)>2.4&&Math.hypot(p[0]-m[0],p[1]-m[1])>3.5)break}return p}),q={...S.lawan,...c,diri,sorok:true};diri.forEach((p,k)=>{const o=rivals[k];dress(o,c.looks[k]);puts(o,p,0,false)});serbu(q)});if(lawan)return;
   const w=area.way(player.pos.x,player.pos.z,...m),a=wrap(Math.atan2(m[0]-player.pos.x,m[1]-player.pos.z)-cm.yaw-PI),ar=Math.abs(a)<.7?'depan':Math.abs(a)>2.4?'belakang':a>0?'kiri':'kanan';cip(`Bunyi orang kena pukul: ${d>12?'jauh':d>7.5?'makin dekat':'dekat sangat'}, ${ar}`,d<7.5);tulis('<b>Cari Jai dan Sazali</b><br>Ikut anak panah dan bunyi');tuju([m[0]+1,m[1]+1.2]);
   if(d<S.dekat&&area.clear(player.pos.x,player.pos.z,m[0]+1,m[1]+1.6,.05)||d<2.4)H.tamatTempat()}};
 BAB[17]={mula(b){siap(17,b,'stor');letak([-3.2,-3.6],-2.4,[-6.6,-7.4],[-4.6,-8.2]);H.lantai({kayu:[[-9.8,-4.4]]});const c=MISI3.stor.gelombang[semak];sediakan(c);jalan();cm.yaw=.6;song.set([720,.34]);serbu(c)},
  tick(dt){if(lawan){if(bertarung()){semak++;jeda=semak>1?1.4:2.2}return}if(jeda>0&&(jeda-=dt)<=0){if(semak>1)H.tamatTempat();else{const c=MISI3.stor.gelombang[1];sediakan(c);serbu(c)}}}};

 // ====================================================================== BABAK 18: Pasar Belakang, katana
 BAB[18]={mula(b){siap(18,b,'pasar');letak([0,1.4],PI,[-1.9,2.2],[1.9,2.4]);H.lantai({kayu:[[-6,4.6],[5.4,3.6]],botol:[[-4.6,-1.6]]});const c=MISI3.pasar.gelombang[semak];sediakan(c);jalan();song.set([900,.32,'kejar']);say('Pasar Belakang',1.6);serbu(c)},
  tick(dt){katanaTick(dt);if(lawan){if(semak&&tumbang()>=MISI3.pasar.siren){P={siren:(P?.siren||0)+dt};if(!sirenK){lampuSiren(.6);K2.bersih();kata('Sazali','Bang... bunyi apa tu?')}if(P.siren>2.4){menang();H.tamatTempat()}tulis('<b>...</b>');return}if(bertarung()){semak++;jeda=2.4}return}
   if(jeda>0&&(jeda-=dt)<=0){const c=MISI3.pasar.gelombang[1];if(semak>1)H.tamatTempat();else{sediakan(c);serbu(c)}}}};

 // ====================================================================== polis: lampu suluh, apa yang mereka nampak
 const zon=(x,z,m=.05)=>T?.sorok?T.sorok.findIndex(s=>Math.abs(x-s.x)<s.w+m&&Math.abs(z-s.z)<s.d+m):-1;
 function suluhan(i,o,jauh){const m=suluh[i];m.visible=o.man.visible;m.position.set(o.pos.x,.035,o.pos.z);m.rotation.y=o.yaw;m.scale.setScalar(jauh);const v=P.lihat>.05;m.material.color.setRGB(1,v?.55:.9,v?.35:.72)}
 // pandangan lurus: sekatan berjeriji (tembus) tidak menutup sesiapa, kereta dan dinding menutup
 const tampak=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.2);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;for(const s of area.SOLIDS)if(!s.tembus&&(s.r?Math.hypot(x-s.x,z-s.z)<s.r:Math.abs(x-s.x)<s.w&&Math.abs(z-s.z)<s.d))return false}return true};
 function terlihat(o,S,semakZon=-1){const p=player,d=o.dist(p),z=zon(p.pos.x,p.pos.z);if(!o.man.visible)return 0;const a=Math.abs(wrap(o.to(p)-o.yaw)),jelas=()=>cp===20?tampak(o.pos,p.pos):area.clear(o.pos.x,o.pos.z,p.pos.x,p.pos.z,.02);if(z>=0){if(z===semakZon&&d<3.4)return 1.2;return d<1.15&&a<1.7?1:0}if(d<1.5&&a<2)return 1.6;const J=o.b3?.f==='siasat'?S.leka:S.jauh;return d<J&&a<(cp===20&&d<3.4&&J>4?1.2:S.sudut)&&jelas()?1.5-d/J:0}
 // sudah nampak: polis terdekat berlari ke Along, pegang, rebahkan dan gari. Seorang lagi datang membantu. Barulah babak tamat
 function tangkapAlong(L){misi.kalah='KENA TANGKAP';const N=L.filter(o=>o.man.visible).sort((a,b)=>a.dist(player)-b.dist(player));if(!N.length){player.hp=0;return}kata('Polis','Jangan bergerak!');snd.wisel?.(N[0].pos,1);P.tangkap={o:N[0],o2:N[1],t:0,f:0};bangun(player);player.cangkung=0;act(player,'takut',{from:1.5,rate:.7});for(const o of N){bangun(o);o.cangkung=0}kam=null;lihatEl.style.opacity=gelap.style.opacity=0;halaEl.hidden=true;for(const m of[...suluh,...tumpu,...gelapM])m.visible=false;butang('');cip('');tulis('<b>Kena tangkap</b>');jauhT=0;cm.yaw=player.to(N[0])+PI+.5;cm.buru=null}
 function tangkapTick(dt){const g=P.tangkap;g.t+=dt;player.cangkung=0;if(g.f===0&&g.o.dist(player)<1.2&&g.o.st==='move'){g.f=1;bangun(player);if(!tangkap.mula(g.o,player,{selesai:()=>{if(player.hp>0)player.hp=0}}))player.hp=0}if(g.t>(g.f?9:6))player.hp=0}
 function pandang(dt,L,S,sz){let k=0;for(const o of L)k=Math.max(k,terlihat(o,S,sz));P.lihat=clamp((P.lihat||0)+(k?k*dt/S.isi:-dt*(S.pudar||.7)),0,1);lihatEl.style.opacity=P.lihat>.02?1:0;lihatEl.className=P.lihat>.6?'kuat':'';lihatEl.firstChild.style.width=P.lihat*100+'%';if(k&&!P.siul){P.siul=1;snd.play('pr',.4,player.pos,1.7)}if(!P.lihat)P.siul=0;const z=zon(player.pos.x,player.pos.z);gelap.style.opacity=z>=0?cp===20?.3:.6:0;if(P.lihat>=1){tangkapAlong(L);return true}return false}

 // kamera menyorok: rendah di belakang Along, menghadap polis yang paling dekat. Di tempat terang ia ikut dari belakang, lebih tinggi
 let yawS=PI,dalamS=0;
 function kamPasar(){const p=player.pos,A=area.AREA,z=zon(p.x,p.z),dt=1/60;dalamS=damp(dalamS,z>=0?1:0,5,dt);let t=yawS,k=1.1;
  if(z>=0){const tengah=Math.atan2(-p.x,-p.z),L=pol().filter(o=>o.man.visible).sort((a,b)=>a.dist(player)-b.dist(player))[0];t=L?tengah+clamp(wrap(player.to(L)-tengah),-.8,.8):tengah;k=2.4}
  else{const v=Math.hypot(inp.x,inp.y);if(v>.2){const b=wrap(player.yaw-yawS);if(Math.abs(b)<2.2)t=yawS+b;k=1.5*v}}
  yawS=wrap(yawS+wrap(t-yawS)*Math.min(1,k*dt));cm.yaw=wrap(yawS-PI);const f=[Math.sin(yawS),Math.cos(yawS)],u=dalamS,j=lerp(4.6,2.7,u),s=lerp(.3,.75,u);
  return[[clamp(p.x-f[0]*j-f[1]*s,A.x0+.35,A.x1-.35),lerp(3.1,1.9,u),clamp(p.z-f[1]*j+f[0]*s,A.z0+.35,A.z1-.35)],[p.x+f[0]*3.2,lerp(.7,.35,u),p.z+f[1]*3.2],lerp(50,56,u)]}

 // ====================================================================== BABAK 19: menyorok semasa polis menyerbu
 const pol=()=>[rivals[3],rivals[4]];
 BAB[19]={mula(b){siap(19,b,'pasar');const A=MISI3.polis,ys=Math.atan2(T.sorok[1].x-.4,T.sorok[1].z-.6);letak([.4,.6],ys,[-1.6,1.6],[1.8,1.8]);P={sorok:true,lihat:0,f:'lari',semak:0,sz:-1,t:0,habis:0};lampuSiren(1);jai().hantu=zali().hantu=true;[[jai(),1],[zali(),3]].forEach(([o,i])=>{const s=T.sorok[i],p=[s.x+(i===1?-.7:.6),s.z+.2];o.skrip=(o,c,dt)=>{if(ke(o,c,p,1.15,dt)<.5)duduk(o,c)}});
   ['crow3','crow2','crow1'].forEach((n,i)=>{const o=rivals[i];dress(o,n);puts(o,[[-3,-4],[3.4,-3.4],[0,-6]][i],0);o.diam=true;o.b3={t:rnd(.4,1.2),i:0,f:'lari'};const L=[[[-6,-1],[-5,4.4],[-1,5],[-1.4,-2]],[[5,1.4],[4.8,5],[1,4],[4,-3]],[[2.6,-5.4],[-4.6,-5.6],[-1,2],[3,-1]]][i];o.skrip=(o,c,dt)=>{const s=o.b3;if(s.f==='kena'){c.x=c.z=0;c.face=null;if(P.f==='balik'){if(o.st==='dicekup')tangkap.bangunkan(o);if(ke(o,c,[0,12],.45,dt)<1||o.pos.z>9)o.man.visible=false}return}if(ke(o,c,L[s.i],1.1,dt)<.6)s.i=(s.i+1)%L.length}});
   ['polis1','polis2'].forEach((n,i)=>{const o=rivals[3+i];dress(o,n);puts(o,[i?1.4:-1.4,9],PI,false);o.diam=true;o.b3={};o.skrip=(o,c,dt)=>this.polis(o,c,dt,i)});jalan();yawS=ys;dalamS=0;cm.yaw=wrap(ys-PI);kam=kamPasar;kw=1;song.set([300,.2,'kejar']);say('MENYOROK!',1.8);kata('Jai','Masuk tempat gelap! Yang biru tu!')},
  polis(o,c,dt,i){const b=o.b3,A=MISI3.polis;c.x=c.z=0;c.face=null;c.block=false;if(P.f==='balik'){if(ke(o,c,[i?1:-1,12.5],.7,dt)<1||o.pos.z>8.8){o.man.visible=false;suluh[i].visible=false}return}
   if(P.f==='tangkap'){const m=rivals.slice(0,3).filter(r=>r.b3.f==='lari').sort((x,y)=>x.dist(o)-y.dist(o))[b.t>0?9:i&&rivals.slice(0,3).filter(r=>r.b3.f==='lari').length>1?1:0];b.t=(b.t||0)-dt;if(b.t>0){c.face=b.yaw;return}if(!m)return;if(ke(o,c,[m.pos.x,m.pos.z],1.32,dt,.9)<1.15){m.b3.f='kena';bangun(m);b.t=5;b.yaw=o.yaw;tangkap.mula(o,m,{selesai:()=>{tangkap.tinggal(o);b.t=.4}});kata('Polis',pilih(['Jangan gerak! Tangan atas kepala!','Duduk! Duduk!','Sorang lagi! Sana!']))}return}
   // memeriksa: seorang ke tempat gelap, seorang lagi meronda tengah
   if(i===0&&P.sz>=0){const s=T.sorok[P.sz],k=[Math.abs(s.x)>6&&s.d>1.5?s.x-Math.sign(s.x)*.0:s.x,s.z],q=P.depan;if(ke(o,c,q,A.laju,dt)<.5){P.singgah=(P.singgah||0)+dt;c.face=Math.atan2(k[0]-o.pos.x,k[1]-o.pos.z)+Math.sin(P.t*1.6)*.25}return}
   const L=[[-3,3.4],[3.4,3.6],[3.4,-4.4],[-3.8,-3.8]];b.i??=i*2;if(ke(o,c,L[b.i],A.laju*.85,dt)<.6)b.i=(b.i+1)%4},
  cari(){const pz=zon(player.pos.x,player.pos.z),L=[0,1,2,3].filter(i=>i!==P.lama);P.sz=pz>=0&&pz!==P.lama&&Math.random()<.6?pz:pilih(L);P.lama=P.sz;P.singgah=0;const s=T.sorok[P.sz];let q=null,d=1e9;for(let a=0;a<6.28;a+=.26)for(const r of[1.9,2.4,2.9]){const x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;if(area.free(x,z,.5)&&area.clear(x,z,s.x,s.z,.02)){const k=Math.hypot(x,z)+r;if(k<d){d=k;q=[x,z]}}}P.depan=q||[s.x,s.z];kata('Polis',['Tengok belakang gerai merah tu.','Cek hujung sana, bawah khemah biru.','Suluh belakang gerai hijau.','Tepi pintu besar tu, dah tengok?'][P.sz],2.4)},
  tick(dt){P.t+=dt;const A=MISI3.polis,z=zon(player.pos.x,player.pos.z),L=pol();
   if(P.f==='lari'){const s=Math.max(0,A.masuk+2.5-P.t);tulis(`<b>Menyorok!</b> ${Math.ceil(s)}`);if(P.t>A.masuk&&!L[0].man.visible)for(const o of L){o.man.visible=true;snd.play('wd',.7,o.pos)}if(P.t>A.masuk+1){P.f='tangkap'}}
   else if(P.f==='tangkap'){tulis('<b>Jangan bergerak</b><br>Polis tangkap The Crow');if(rivals.slice(0,3).every(o=>o.b3.f==='kena')&&(P.j=(P.j||0)+dt)>2.2){P.f='cari';kata('Polis','Tadi ada tiga lagi. Baju merah.');this.cari()}}
   else if(P.f==='cari'){tulis(`<b>Polis memeriksa</b> ${P.semak+1}/${A.semak}<br>${z===P.sz&&z>=0?'Mereka ke sini! Pindah!':'Pindah bila suluh jauh'}`);if(P.singgah>A.singgah){P.semak++;if(P.semak>=A.semak){P.f='balik';P.sz=-1;K2.bersih();kata('Polis','Kosong. Bawak yang ni balik balai.')}else this.cari()}}
   else{tulis('<b>Polis dah nak pergi</b>');sirenK=Math.max(.15,sirenK-dt*.12);sirenEl.style.opacity=sirenK*.8;siren(sirenK);P.h=(P.h||0)+dt;if(P.h>7&&!L.some(o=>o.man.visible)||P.h>14){H.tamatTempat();return}}
   {const cari=P.f==='cari',perlu=P.f!=='balik'&&(z<0||cari&&z===P.sz);lukisGelap(()=>P.f!=='balik',cari?P.sz:-1,z);if(perlu){const i=[0,1,2,3].filter(i=>i!==(cari?P.sz:-1)).sort((a,b)=>jarak(player,[T.sorok[a].x,T.sorok[a].z])-jarak(player,[T.sorok[b].x,T.sorok[b].z]))[0];tuju([T.sorok[i].x,T.sorok[i].z])}}L.forEach((o,i)=>suluhan(i,o,MISI3.polis.jauh));if(P.t>A.masuk+2.5&&P.f!=='balik'){if(pandang(dt,L,A,P.sz))return}else gelap.style.opacity=z>=0?.6:0;cip(z>=0?P.sz===z?'Polis periksa tempat ni!':'Dalam gelap: mereka tak nampak':'TERANG! Lari ke kawasan biru!',z<0||P.sz===z)}};

 // ====================================================================== BABAK 20: Jalan Besar
 const polisJalan=i=>MISI3.besar.lintas[i];
 BAB[20]={mula(b){siap(20,b,'besar','tembak');P={fasa:'botol',sorok:true,lihat:0,i:semak,hala:{x:0,z:0,k:0}};const z=T.peti[semak][1]+1.3,x=T.lorongX[semak];letak([x+.2,z],PI,[x-1.5,z+.9],[x+1.6,z+1]);this.pasukan();[jai(),zali()].forEach((o,k)=>{o.hantu=true;o.skrip=(o,c,dt)=>this.kawan(o,c,dt,k)});jalan();song.set([260,.16]);say('Jalan Besar',1.8);if(!b)kata('Jai','Botol dalam peti tu. Baling jauh sikit.')},
  pasukan(){const C=polisJalan(P.i);rivals.forEach((o,k)=>{const L=C?.pol[k];if(!L){puts(o,[0,30],0,false);o.skrip=null;return}dress(o,k%2?'polis2':'polis1');puts(o,L[0],0);o.diam=true;o.b3={i:1,t:rnd(0,1),f:'ronda'};o.skrip=(o,c,dt)=>this.polis(o,c,dt,L)});tumpu.forEach((m,k)=>{const q=C?.bunyi[k];m.userData.q=q;if(q)m.position.set(q[0],.05,q[1])})},
  polis(o,c,dt,L){const b=o.b3,A=MISI3.besar;c.x=c.z=0;c.face=null;c.block=false;b.t-=dt;if(b.f==='siasat'){if(b.t<0){b.f='ronda';b.t=.6;if(b.k===0)kata('Polis',pilih(['Kucing je kot.','Tak ada apa. Balik tempat.','Botol pecah. Budak-budak la tu.']))}else if(b.lambat>0){b.lambat-=dt;c.face=Math.atan2(b.di[0]-o.pos.x,b.di[1]-o.pos.z)}else if(ke(o,c,b.di,.72,dt,.5)<.8)c.face=b.muka+Math.sin(b.t*1.3)*.5;return}
   if(b.t>0){c.face=(b.yaw??0)+Math.sin(b.t*2)*.45;return}if(ke(o,c,L[b.i],.42,dt)<.4){b.yaw=o.yaw;b.t=rnd(1.2,2);b.i=(b.i+1)%L.length}},
  kawan(o,c,dt,k){const t=T.terang[P.i],p=player.pos,lintas=t&&p.z<t[1]-1;const q=lintas?[clamp(p.x+(k?1.1:-1.1),-6,6),p.z+1.6+k*.6]:[T.lorongX[P.i]+(k?1.6:-1.5),T.peti[Math.min(P.i,2)][1]+(P.i>2?-19:2.2)+k*.2];o.cangkung=lintas?CANGKUNG.buru:1;if(ke(o,c,q,lintas?1.15:.9,dt)<.7){if(!lintas)duduk(o,c)}else bangun(o)},
  tick(dt){const A=MISI3.besar,p=player,C=polisJalan(P.i),q=T.peti[P.i],t=T.terang[P.i];
   if(P.i<3&&p.pos.z<t[0]-.7){P.i++;semak=P.i;P.lihat=0;H.simpan3?.();p.hp=Math.min(100,p.hp+MISI3.pulih);snd.play('pr',.4);if(P.i<3){this.pasukan();kata(...[['Jai','Satu lagi jalan. Senyap.'],['Sazali','Bang, yang depan tu lagi ramai.']][P.i-1])}else{for(const o of rivals){o.skrip=null;puts(o,[0,30],0,false)}for(const m of[...suluh,...tumpu])m.visible=false;kata('Jai','Dah. Dah lepas.')}return}
   const di=q&&Math.hypot(p.pos.x-q[0],p.pos.z-q[1])<1.7,ada=adaBotol()&&p.st!=='throw',gel=zon(p.pos.x,p.pos.z)>=0,siapB=ada&&gel&&P.i<3,on=siapB&&hala.id!==null;lukisGelap(i=>Math.abs(T.sorok[i].z-p.pos.z)<26,-1,zon(p.pos.x,p.pos.z));butang(di&&!adaBotol()&&(p.st==='move'||p.st==='taunt')?'AMBIL':'');halaEl.hidden=!siapB;P.sorok=!on;P.bidik=on?()=>Math.atan2(P.hala.x-p.pos.x,P.hala.z-p.pos.z):null;kam=on||botol.length&&gel?kamJalan:null;
   if(ada&&!P.ada)P.hala={x:clamp(p.pos.x,-3,3),z:t[1]-3.5,k:0};P.ada=ada;for(const m of tumpu){m.visible=!!(siapB&&m.userData.q);m.scale.setScalar(1+Math.sin(masa*5)*.1)}
   if(siapB){if(bidikan(dt,A,.06,C.bunyi.map(b=>({x:b[0],z:b[1]})),[-7.6,7.6,t[0]+.5,t[1]-.5],(x,y)=>[x,y],2.6)&&lontar(Math.atan2(P.hala.x-p.pos.x,P.hala.z-p.pos.z))){P.hala.x=P.hala.q.x;P.hala.z=P.hala.q.z;P.hala.k=0}}else tamatBidik();
   masa+=dt;if(P.i<3){const L=rivals.slice(0,C.pol.length);L.forEach((o,i)=>suluhan(i,o,o.b3.f==='siasat'?A.leka:A.jauh));if(pandang(dt,L,A))return;const sib=L.some(o=>o.b3.f==='siasat');tulis(`Lintas jalan: <b>${P.i}/3</b><br>${sib?'<b>Mereka pandang sana. Lari!</b>':adaBotol()?'Baling ke bulatan kuning':'Ambil botol dalam peti'}`);cip(gel?siapB?P.hala.hijau?'HIJAU: lepas joystick!':on?'Merah: hala ke bulatan kuning':'Pegang joystick kanan untuk hala':'Terlindung dalam lorong: mereka tak nampak':sib?'LINTAS SEKARANG':'TERANG! Mereka boleh nampak',!gel&&!sib);if(sib||!gel&&p.pos.z<t[1]-1)tuju([T.lorongX[P.i+1],t[0]-1.6]);else if(!di&&!adaBotol()&&gel)tuju([q[0]+Math.sign(T.lorongX[P.i]-q[0])*.3,q[1]+.95])}
   else{gelap.style.opacity=0;cip('');tulis('<b>Masuk lorong gelap di hujung</b>');tuju([0,A.habis]);if(p.pos.z<A.habis+.4)H.tamatTempat()}},
  aksi(){ambil()}};
 // bunyi botol pecah: polis yang dekat pergi tengok, membelakangkan lintasan
 function dengar(v){if(cp!==20||P.i>2)return;const C=polisJalan(P.i);rivals.slice(0,C.pol.length).forEach((o,k)=>{const b=o.b3,s=Math.sign(v.x);bangun(o);b.f='siasat';b.k=k;b.lambat=.35+k*.25;b.t=MISI3.besar.alih+k*.4;b.di=[clamp(v.x-s*(.9+k*.7),-6.9,6.9),v.z-k*.9];b.muka=s*PI/2});kata('Polis',pilih(['Bunyi apa tu?','Siapa tu? Keluar!','Sana! Tengok sana!']),1.6);say('Lintas!',1)}
 const kamJalan=()=>{const t=T.terang[P.i],x=player.pos.x;return[[lerp(T.lorongX[P.i],x,.6)+.7,3.15,player.pos.z+3.9],[P.hala.x*.35,.35,(t[0]+t[1])/2+1.2],54]};

 // ---------- tanda kuning di lantai pada tempat yang dituju
 // tuju dipanggil setiap langkah: anak panah di depan Along, jejak ikut jalan yang boleh dilalui, dan penanda di tempat dituju
 let arahT=null;
 const tuju=p=>{const o=player.pos,u=Math.sin(performance.now()*.005)*.5+.5,d=Math.hypot(p[0]-o.x,p[1]-o.z),lurus=cp===14;tanda.visible=tiangT.visible=penanda.visible=true;tanda.position.set(p[0],.04,p[1]);tanda.scale.setScalar(1+u*.15);tiangT.position.set(p[0],0,p[1]);tiangT.material.opacity=.2+.16*u;penanda.position.set(p[0],2.5+u*.22,p[1]);penanda.rotation.y=performance.now()*.002;jauhT=d;if(d<2)return;
  let x=o.x,z=o.z,sisa=1.1,n=0,a0=null;for(let k=0;k<9&&n<=jejak.length;k++){const q=lurus?p:area.way(x,z,p[0],p[1]),l=Math.hypot(q[0]-x,q[1]-z);if(l<.05)break;const a=Math.atan2(q[0]-x,q[1]-z);a0??=a;while(sisa<l&&n<=jejak.length){const X=x+Math.sin(a)*sisa,Z=z+Math.cos(a)*sisa;if(Math.hypot(X-p[0],Z-p[1])<.9){n=99;break}if(n){const j=jejak[n-1];j.visible=true;j.position.set(X,.05,Z);j.rotation.y=a;j.material.opacity=(.75-n*.075)*(.45+.55*Math.max(0,Math.sin(performance.now()*.006-n*.8)))}n++;sisa+=n===1?1.15:.85}sisa-=l;x=q[0];z=q[1];if(Math.hypot(x-p[0],z-p[1])<.1)break}
  if(a0!==null){arahT=arahT===null?a0:arahT+wrap(a0-arahT)*.2;const s=1.45+u*.15;panah.visible=true;panah.position.set(o.x+Math.sin(arahT)*s,.055,o.z+Math.cos(arahT)*s);panah.rotation.y=arahT;panah.scale.setScalar(1.15);panah.material.opacity=.75+.25*u}};
 function aksi(){if(H.st!=='lari'&&H.st!=='tembak'||player.hp<=0)return;BAB[cp]?.aksi?.()}
 // ---------- dipanggil enjin
 function tick(dt){K2.barkTick(dt);luka=Math.max(0,luka-dt*1.6);merah.style.opacity=luka*.8;for(const m of[tanda,tiangT,penanda,panah,...jejak])m.visible=false;jauhT=0;K2.loncatTick(player,dt);if(P?.tangkap)tangkapTick(dt);else BAB[cp].tick(dt);tulisMob();const damai=!lawan&&(cp===15||cp>=19||cp===14&&P?.fasa==='botol');stage.classList.toggle('dtr',damai);stage.classList.toggle('solo3',damai||cp>12&&cp<17);if(H.st==='win'){butang('');cip('');halaEl.hidden=true;lenyap()}}
 const q1=V(),q2=V();
 function view(dt){const sl=sirenK&&H.tempat?.siren;if(sl){sirenT+=dt;const h=sirenT*7;sl[3]=Math.max(0,Math.sin(h))*3.4*sirenK;sl[5]=Math.max(0,-Math.sin(h))*4.4*sirenK;sl[4]=.12*sirenK;sl[0]=Math.sin(sirenT*2)*6;H.tempat.pasang()}botolFisik(dt);adegan?.(dt);if(P?.fasa==='botol'&&cp===14||cp===14)for(const o of[jai(),zali(),...rivals])if(o.pos.y<-1){o.pos.y=BAWAH;o.ring.visible=false}for(const o of[...H.hero(),...rivals])if(o.hantu||o.diam)o.ring.visible=false;
  if(H.st!=='lari'&&H.st!=='tembak'){adaKam=false;kw=0;return}
  const on=!!kam;kw=damp(kw,on?1:0,on?4:5,dt);if(!on&&kw<.02){kw=0;adaKam=false;if(cam.fov!==40){cam.fov=40;cam.updateProjectionMatrix()}return}if(on){const[p,l,f]=kam();q1.set(...p);q2.set(...l);q1.y=Math.max(.5,q1.y+(cm.pitch-CAM.pitch)*3);if(!adaKam){camP.copy(q1);camL.copy(q2);camF=f;adaKam=true}else{for(const k of['x','y','z']){camP[k]=damp(camP[k],q1[k],5,dt);camL[k]=damp(camL[k],q2[k],5,dt)}camF=damp(camF,f,5,dt)}}
  const k=ease(kw),a=cam.position.clone(),q=cam.quaternion.clone();cam.position.copy(camP);if(kam!==kamTepi)cam.position.add(cm.kick);cam.lookAt(camL);if(k<.999){cam.position.lerpVectors(a,cam.position.clone(),k);cam.quaternion.slerpQuaternions(q,cam.quaternion.clone(),k)}cam.fov=lerp(40,camF,k);cam.updateProjectionMatrix()}
 misi.K={mula:(n,b)=>BAB[n].mula(b),tick,pandu,view,buang,bersih:K2.bersih,fling,pistol:K2.pistol,pisau:K2.pisau,pegang:K2.pegang,kunci:null,lepas(){buang();K2.lepas();K2.bersih();T=null;P=null;lawan=null;for(const o of[...H.hero(),...rivals]){o.skrip=null;o.b3=null;o.pos.y=0}},get P(){return P},get lawan(){return lawan},get semak(){return semak},set semak(v){semak=v},get label(){return label},get T(){return T},BAB,aksi};

 // ====================================================================== CUTSCENE. Muka mesti di tengah: kotak hitam menutup 14% atas dan bawah
 const muka=(b,a,{s=1,j=1.15,fov=34,y=1.6,t=.14}={})=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,x=dx/l,z=dz/l,nx=-z*s,nz=x*s;const at=(j,n)=>[b[0]-x*j+nx*n,y+.04,b[1]-z*j+nz*n];return{a:at(j+t,.52),b:at(j,.46),l:[b[0],y,b[1]],fov:fov+3}};
 const hadap=(o,p,q)=>{puts(o,p,ang(p,q));o.mark={x:p[0],z:p[1],go:0,face:ang(p,q)}},pandangan=(...l)=>{for(const[o,t]of l)o.look2=t},bicara=(o,f=.5)=>{diri(o);act(o,'cakap',{from:f,rate:1.1})};
 const bersihCut=()=>{adegan=null;for(const o of[...rivals,...H.hero()]){o.skrip=null;o.hands0=null;o.look2=null}};
 const sorokSemua=()=>{bersihCut();for(const o of rivals)puts(o,[0,30],0,false);for(const o of H.hero())puts(o,[0,30],0,false)};
 // --- markas
 const SM=[0,-2.12],BT=[1.55,-1.0],JI=[-1.5,-.5],AL=[-.5,.65],DR=[5.25,1.45];
 const INTRO=[
  {d:4,set:'bilik',line:['Samad','Dah dua malam. Mana Botak ni?'],s:{a:[-3.4,1.85,2.6],b:[-2.6,1.65,2.0],l:[-.2,1.1,-1.2],fov:44},on(){sorokSemua();dress(samad(),'samad');puts(samad(),SM,0);act(samad(),'rokok',{from:.6,loop:true});M.kad.cigar.visible=true;hadap(jai(),JI,SM);hadap(player,AL,SM);dress(sun(),'botak');puts(sun(),DR,-PI/2,false);pandangan([jai(),samad()],[player,samad()],[samad(),jai()])}},
  {d:3.2,line:['Botak','Sini. Jangan rindu sangat.'],s:{a:[-1.9,1.55,.3],b:[-1.6,1.55,.3],l:[4.6,1.35,1.35],m:[3.2,1.35,1.0],fov:40},on(){H.door('masuk',1);snd.play('wd',.8);sun().man.visible=true;goTo(sun(),BT,()=>sun().to(samad()),.55);pandangan([jai(),sun()],[player,sun()],[samad(),sun()],[sun(),samad()])}},
  {d:3.2,line:['Samad','Hah, hidup lagi. Perut kau macam mana?'],s:muka(SM,BT,{s:-1,j:1.3,y:1.2}),on(){puts(sun(),[2.6,.1],ang([2.6,.1],SM));goTo(sun(),BT,()=>sun().to(samad()),.5);samad().look2=sun()}},
  {d:4,line:['Botak','Aku okay je. Setakat pisau tu, takde apa.'],s:muka(BT,SM,{s:1,j:1.25}),on(){hadap(sun(),BT,SM);sun().look2=samad();bicara(sun())}},
  {d:3.2,line:['Jai','Takde apa? Satu klinik dengar kau menjerit.'],s:muka(JI,BT,{s:1,j:1.3}),on(){diri(jai());act(jai(),'cakap',{from:.4,rate:1.2});sun().look2=jai()}},
  {d:3,line:['Botak','Itu sebab jarum. Jarum lain cerita.'],s:muka(BT,JI,{s:-1,j:1.3}),on(){diri(sun());sun().mark={x:BT[0],z:BT[1],go:0,face:ang(BT,JI)}}},
  {d:4.2,line:['Samad','Dah. Aku panggil korang bukan nak dengar cerita klinik.'],s:{a:[.6,1.3,-.7],b:[.45,1.28,-.95],l:[0,1.2,-2.1],fov:36},on(){pandangan([jai(),samad()],[player,samad()],[sun(),samad()]);sun().mark.face=ang(BT,SM)}},
  {d:4.6,line:['Samad','The Crow buat perangai. Dalam kawasan kita.'],s:{a:[-.8,1.35,-.75],b:[-.62,1.32,-1.0],l:[0,1.2,-2.1],fov:36},at:[[.9,()=>snd.play('dp',.7)]]},
  {d:4,line:['Along','The Crow tu siapa?'],s:muka(AL,SM,{s:1,j:1.3}),on(){diri(player)}},
  {d:4.6,line:['Botak','Jaket kulit, bandana kuning. Asal keturunan yakuza Jepun.'],s:muka(BT,AL,{s:1,j:1.3}),on(){sun().look2=player;sun().mark.face=ang(BT,AL);bicara(sun(),.3);player.look2=sun()}},
  {d:4.6,line:['Samad','Diorang yang duduk belakang taukeh kelab tu selama ni.'],s:{a:[.6,1.3,-.7],b:[.45,1.28,-.95],l:[0,1.2,-2.1],fov:34},on(){player.look2=samad();sun().look2=samad()}},
  {d:3.4,line:['Jai','Kita usik taukeh dia, dia usik kita.'],s:muka(JI,SM,{s:-1,j:1.25}),on(){act(jai(),'angguk',{rate:.9})}},
  {d:4.8,line:['Samad','Sekarang ni diorang tengah belasah budak kita. Sazali. Lorong Kasturi.'],s:{a:[-.8,1.35,-.75],b:[-.62,1.32,-1.0],l:[0,1.2,-2.1],fov:34},on(){diri(jai())}},
  {d:3,line:['Botak','Aku ikut.'],s:muka(BT,SM,{s:1,j:1.15,fov:32}),on(){sun().mark.face=ang(BT,SM)}},
  {d:3.6,line:['Jai','Kau duduk. Jahitan tu terbuka, siapa nak angkat kau?'],s:muka(JI,BT,{s:1,j:1.25}),on(){pandangan([jai(),sun()],[sun(),jai()]);act(jai(),'tunjuk',{from:.7,rate:1.2})}},
  {d:3.6,line:['Samad','Jai, Along. Bawak balik budak tu.'],s:{a:[.6,1.3,-.7],b:[.45,1.28,-.95],l:[0,1.2,-2.1],fov:34},on(){pandangan([jai(),samad()],[samad(),player]);diri(jai())}},
  {d:3,line:['Jai','Jom.'],s:{a:[-3.1,1.9,-2.2],b:[-3.3,1.95,-2.4],l:[1.6,1.05,.8],m:[2.6,1.05,1.1],fov:46},on(){H.door('masuk',1);goTo(player,DR,-PI/2,.5);goTo(jai(),[4.7,1.4],-PI/2,.5);pandangan([jai(),null],[player,null])}}];
 // --- Lorong Kasturi: nampak dari jauh
 const Z=[.1,-10.2],bL=[[-1.0,-9.8],[1.15,-10.6],[.2,-11.5]];
 const pukulZali=()=>{sorokSemua();H.lantai({});dress(zali(),'sazali');puts(zali(),Z,.2);act(zali(),'takut',{from:1.2,loop:true});zali().life.inj=.9;['crow1','crow2','crow3'].forEach((n,i)=>{dress(rivals[i],n);puts(rivals[i],bL[i],ang(bL[i],Z));rivals[i].look2=zali()});adegan=belasah(rivals.slice(0,3),zali())};
 const KASTURI=[
  {d:4.4,set:'kasturi',line:['Jai','Lorong Kasturi. Dulu tempat ni kita yang jaga.'],s:{a:[1.4,2.1,4.4],b:[1.1,1.95,3.4],l:[-.2,1.1,-6],fov:46},on(){song.set([300,.18]);pukulZali();puts(player,[.7,2.2],PI);puts(jai(),[-.7,2.4],PI);goTo(player,[.7,-1.8],PI,.45);goTo(jai(),[-.7,-1.5],PI,.45)}},
  {d:3.2,line:['Along','Bang. Hujung tu.'],s:{a:[.15,1.75,.5],b:[.1,1.7,0],l:[.05,1.1,-10],fov:30},on(){puts(player,[.75,-1.8],PI);puts(jai(),[-.75,-1.6],PI);act(player,'tunjuk',{from:.8,rate:1.3})}},
  {d:3.8,line:['Crow','Cakap dengan bapak kau. Lorong ni dah tukar tuan.'],s:{a:[-2.0,1.2,-7.9],b:[-1.7,1.2,-8.2],l:[.2,1.15,-10.4],fov:42},on(){for(const o of[player,jai()])o.man.visible=false}},
  {d:3.6,line:['Sazali','Bapak aku... tak bercakap dengan burung...'],s:{a:[.5,1.6,-8.2],b:[.35,1.6,-8.5],l:[.1,1.55,-10.2],fov:36},on(){adegan=null;for(const o of rivals)diri(o);zali().yaw=0;zali().look2=null}},
  {d:9,card:['SAZALI','BUDAK PALING MUDA']},
  {d:2.6,line:['Crow','Banyak mulut budak ni.'],s:{a:[-1.9,1.5,-8.4],b:[-1.7,1.5,-8.6],l:[.5,1.2,-10.5],fov:38},on(){adegan=belasah([rivals[0],rivals[2]],zali())}},
  {d:2.8,line:['Along','Woi! Tiga lawan satu, tak malu ke?'],s:{a:[.5,1.35,-7.6],b:[.4,1.35,-7.2],l:[.1,1.4,-3.8],fov:40},on(){adegan=null;for(const o of rivals)diri(o);puts(player,[.6,-1.6],PI);puts(jai(),[-.8,-1.2],PI);goTo(player,[.5,-4.2],PI,.6);goTo(jai(),[-1.0,-3.8],PI,.6);for(const o of rivals)o.look2=player}},
  {d:3.2,line:['Crow','Baju merah. Memang korang yang kitorang tunggu.'],s:{a:[-.3,1.6,-6.0],b:[-.2,1.6,-6.4],l:[-.4,1.35,-10],fov:36},on(){rivals.slice(0,3).forEach((o,i)=>{const p=MISI3.kasturi.mula.diri[i];goTo(o,p,0,.5)});diri(zali());goTo(zali(),[2.4,-14.8],0,.5)}},
  {d:2.8,line:['Jai','Tunggu? Eloklah. Kitorang dah sampai.'],s:{a:[-.5,1.5,-5.6],b:[-.55,1.5,-5.3],l:[-1.0,1.5,-3.8],fov:34},on(){hadap(jai(),[-1.0,-3.8],[0,-10]);hadap(player,[.5,-4.2],[0,-10])}}];
 const LEPAS=[
  {d:3.2,set:'kasturi',line:['Jai','Woi, Sazali. Berapa jari ni?'],s:muka([1.3,-12.6],[-.1,-12],{s:1,j:1.3,fov:38}),on(){sorokSemua();rebahan();dress(zali(),'sazali');hadap(zali(),[1.3,-12.6],[-.1,-12]);hadap(jai(),[-.1,-12],[1.3,-12.6]);hadap(player,[.5,-10.9],[1.3,-12.6]);zali().life.inj=.5;pandangan([zali(),jai()],[jai(),zali()],[player,zali()]);act(jai(),'tunjuk',{from:.8,rate:1.1})}},
  {d:3,line:['Sazali','Abang tak angkat jari pun, bang.'],s:muka([1.3,-12.6],[-.1,-12],{s:-1,j:1.15,fov:34})},
  {d:2.4,line:['Jai','Bagus. Otak elok lagi.'],s:muka([-.1,-12],[1.3,-12.6],{s:1,j:1.2,fov:36}),on(){diri(jai());act(jai(),'tepuk',{rate:1})}},
  {d:4,line:['Sazali','Diorang ramai gila, bang. Yang ni baru tukang hantar pesan.'],s:muka([1.3,-12.6],[.5,-10.9],{s:1,j:1.2,fov:34}),on(){diri(jai());zali().look2=player;bicara(zali())}},
  {d:3,line:['Along','Yang lain kat mana?'],s:muka([.5,-10.9],[1.3,-12.6],{s:-1,j:1.2,fov:34}),on(){diri(zali())}},
  {d:4.4,line:['Sazali','Belakang sana ada stor. Barang kita yang kena rampas pun ada situ.'],s:muka([1.3,-12.6],[-.1,-12],{s:-1,j:1.15,fov:34}),on(){zali().look2=jai();act(zali(),'tunjuk',{from:.8,rate:1})}},
  {d:3.2,line:['Jai','Kau boleh jalan? Kalau tak, aku hantar balik.'],s:muka([-.1,-12],[1.3,-12.6],{s:1,j:1.2,fov:36}),on(){diri(zali())}},
  {d:3.4,line:['Sazali','Muka je yang rosak, bang. Penumbuk elok lagi.'],s:muka([1.3,-12.6],[-.1,-12],{s:1,j:1.1,fov:32}),on(){bicara(zali())}},
  {d:3,line:['Jai','Budak ni. Okay, jalan tengah. Jangan jauh.'],s:{a:[1.9,2.0,-8.6],b:[1.6,1.9,-9.2],l:[0,1.1,-14],fov:44},on(){diri(zali());pandangan([zali(),null],[jai(),null],[player,null]);goTo(jai(),[-.9,-17],PI,.6);goTo(zali(),[.7,-17.4],PI,.55);goTo(player,[0,-16],PI,.6)}}];
 // yang tumbang tadi tinggal terbaring di belakang
 const rebahan=()=>{['crow1','crow2','crow3'].forEach((n,i)=>{dress(rivals[i],n);puts(rivals[i],[[-1.9,-14.6],[2.1,-15.6],[-1.2,-16.8]][i],i*2);baring(rivals[i])})};
 // --- Simpang Tiga: berpecah
 const sJ=[-.7,3.0],sZ=[.75,3.3],sA=[.1,1.9];
 const SIMPANG=[
  {d:3.6,set:'simpang',line:['Sazali','Simpang Tiga. Stor diorang belakang blok ni.'],s:{a:[4.2,2.5,6.0],b:[3.6,2.3,5.6],l:[-.6,1.2,1],fov:46},on(){sorokSemua();dress(zali(),'sazali');puts(jai(),[-.8,6.4],PI);puts(zali(),[.7,6.8],PI);puts(player,[0,5.6],PI);goTo(jai(),sJ,()=>jai().to(player),.55);goTo(zali(),sZ,()=>zali().to(player),.55);goTo(player,sA,()=>player.to(jai()),.55)}},
  {d:4,line:['Sazali','Jalan bawah penuh orang diorang. Atas bumbung kurang sikit.'],s:muka(sZ,sA,{s:1,j:1.25}),on(){hadap(jai(),sJ,sA);hadap(zali(),sZ,sA);hadap(player,sA,[0,3.2]);pandangan([jai(),zali()],[zali(),player],[player,zali()]);act(zali(),'tunjuk',{from:.8,rate:1})}},
  {d:3.6,line:['Along','Korang ikut bawah. Aku ikut atas, aku jaga dari sana.'],s:muka(sA,sJ,{s:-1,j:1.15}),on(){diri(zali());pandangan([player,jai()],[jai(),player])}},
  {d:2.8,line:['Jai','Sorang diri? Kau ni memang gila.'],s:muka(sJ,sA,{s:1,j:1.15}),on(){act(jai(),'cakap',{from:.5,rate:1.1})}},
  {d:2.8,line:['Along','Abang yang selalu layan.'],s:muka(sA,sJ,{s:1,j:1.05,fov:32}),on(){diri(jai())}},
  {d:3.4,line:['Jai','Hm. Jumpa kat stor. Jangan lambat.'],s:muka(sJ,sA,{s:-1,j:1.15,fov:32}),on(){act(jai(),'angguk',{rate:1})}},
  {d:3.2,line:['Sazali','Kalau diorang tanya, abang cakap abang tukang antena.'],s:{a:[-3.4,1.9,.6],b:[-3.2,1.8,1.0],l:[-3.6,1.1,3.6],m:[-6,1.1,2.6],fov:46},on(){diri(jai());pandangan([jai(),null],[player,jai()],[zali(),player]);goTo(jai(),[-8.4,2.4],-PI/2,.75);goTo(zali(),[-7.6,3.4],-PI/2,.7)}},
  {d:3.2,line:['Crow','Yang ni tertinggal ke, sengaja tinggal?'],s:{a:[1.4,1.7,3.6],b:[1.2,1.65,3.2],l:[-.3,1.15,-4],fov:44},on(){for(const o of[jai(),zali()])o.man.visible=false;MISI3.simpang.looks.forEach((n,i)=>{const p=MISI3.simpang.diri[i];dress(rivals[i],n);puts(rivals[i],[p[0]*2.4,p[1]-2],0);goTo(rivals[i],p,()=>rivals[i].to(player),.5);rivals[i].look2=player});player.look2=rivals[0];hadap(player,[0,1.6],[0,-4])}}];
 const NAIK=[
  {d:3.4,set:'simpang',line:['Along','Tiga orang untuk aku sorang. Rasa dihargai pulak.'],s:{a:[1.4,1.4,-4.6],b:[1.6,1.5,-4.8],l:[3.4,1.35,-6.8],fov:40},on(){sorokSemua();hadap(player,[3.0,-6.7],[5,-7.6])}},
  {d:2.6,line:['Along','Okay. Naik.'],s:{a:[.6,1.5,-3.4],b:[.9,2.1,-3.2],l:[4,1.6,-7.6],m:[6.2,3.6,-7.8],fov:46},on(){player.walls=()=>{};player.pos.set(3.3,.2,-7.8);goTo(player,[8.6,-7.8],PI/2,.55)},each(){player.pos.y=clamp(.3+(player.pos.x-3.4)*.917,0,4.8);if(Math.random()<.05)snd.play('tn',.12,player.pos,1.6)}}];
 const BUMBUNG=[
  {d:3.8,set:'bumbung',line:['Along','Dari atas ni nampak semua.'],s:{a:[2.8,2.3,3.0],b:[2.4,2.2,1.9],l:[-1.4,.7,-9],fov:48},on(){song.set([300,.16]);delete player.walls;sorokSemua();puts(player,[.6,2],PI);goTo(player,[-1.6,-1.8],-2.4,.5)}},
  {d:3.8,line:['Along','Jai dengan Sazali kat bawah tu. Aku kena kejar diorang.'],s:{a:[-2.0,2.6,-1.6],b:[-2.2,2.6,-2.0],l:[-8.5,-4.3,-6],m:[-8.6,-4.3,-10.5],fov:27},on(){player.man.visible=false;for(const[o,p]of[[jai(),[-8.0,-4]],[zali(),[-9.2,-3]]]){puts(o,p,PI);o.pos.y=BAWAH;bayang(o,false);o.walls=()=>{};goTo(o,[p[0],p[1]-9],PI,.8)}},each(){for(const o of[jai(),zali()])o.pos.y=BAWAH}}];
 const PINTU=[
  {d:3.4,set:'bumbung',line:['Along','Berkunci. Ada orang takut kena curi.'],s:{a:[3.4,1.8,-59.2],b:[3.1,1.75,-59.7],l:[1.5,1.2,-62.2],fov:42},on(){sorokSemua();pulihBayang();for(const o of[jai(),zali()])delete o.walls;hadap(player,[1.6,-61.5],[1.6,-63]);act(player,'pintu',{from:.2,rate:1})}},
  {d:3.6,line:['Along','Kerja aku memang bukan minta izin.'],s:{a:[.2,1.6,-60.5],b:[.35,1.6,-60.7],l:[1.7,1.5,-61.7],fov:42},on(){snd.play('ph',.3,null,.7)}}];
 // --- Stor
 const STOR=[
  {d:3.8,set:'stor',line:['Along','Bau minyak. Bau barang curi pun ada.'],s:{a:[7.0,2.7,5.0],b:[7.2,2.5,5.6],l:[8.6,1.0,9.6],fov:46},on(){sorokSemua();song.set([140,.14]);puts(player,[8.6,10.2],PI);goTo(player,[8.6,8.8],PI,.4);snd.play('wd',.5)}},
  {d:3.6,line:['Along','Jai? ...Bunyi tu datang dari dalam sana.'],s:muka([8.6,8.8],[8.5,6],{s:1,j:1.4,fov:36}),on(){hadap(player,[8.6,8.8],[8.6,4])},at:[[.4,()=>snd.play('ph',.4,null,.7)],[1.7,()=>snd.play('kk',.4,null,.7)]]}];
 const JUMPA=[
  {d:4,set:'stor',line:['Crow','Mana lagi sorang? Kau datang bertiga tadi!'],s:{a:[-2.6,1.8,-5.0],b:[-2.9,1.7,-5.3],l:[-5.6,.95,-7.5],fov:44},on(){sorokSemua();dress(zali(),'sazali');dalamStor();act(jai(),'jongkok',{loop:true});act(zali(),'takut',{from:1.4,loop:true});adegan=duaPukul()}},
  {d:3.8,line:['Jai','Dia? Dia pergi makan roti canai.'],s:{a:[-6.3,1.15,-5.9],b:[-6.2,1.1,-6.1],l:[-6.1,.85,-7.3],fov:38},on(){adegan=null;for(const o of rivals)if(o.man.visible)diri(o)}},
  {d:3,line:['Sazali','Bang... kuah banjir...'],s:{a:[-3.9,1.6,-6.3],b:[-4.0,1.6,-6.5],l:[-4.5,1.58,-8.1],fov:38},on(){zali().yaw=.3}},
  {d:3,line:['Along','Dah habis makan.'],s:{a:[-4.4,1.3,-5.3],b:[-4.2,1.35,-5.1],l:[-2.9,1.45,-3.8],fov:38},on(){hadap(player,[-2.8,-3.7],[-5.4,-7.2]);for(const o of rivals)if(o.man.visible)o.look2=player}},
  {d:2.6,line:['Jai','Lambat!'],s:{a:[-5.6,1.62,-5.5],b:[-5.6,1.62,-5.7],l:[-6.2,1.6,-7.4],fov:36},on(){diri(jai());hadap(jai(),[-6.2,-7.4],[-3,-4])}},
  {d:3,line:['Along','Mangga diorang yang degil.'],s:{a:[-1.8,2.2,-2.7],b:[-2.0,2.1,-2.9],l:[-5.6,1.0,-7.4],fov:46},on(){diri(zali());MISI3.stor.gelombang[0].looks.forEach((n,i)=>{const p=MISI3.stor.gelombang[0].diri[i];dress(rivals[i],n);puts(rivals[i],p,ang(p,[-3,-3.6]));rivals[i].look2=player})}}];
 // --- Pasar Belakang: Sun
 const pA=[0,1.4],pJ=[-1.5,1.9],pZ=[1.5,2.0],SN=[0,-7.9],dSun=o=>{o.pos.y=.2};
 const barisCrow=()=>MISI3.pasar.gelombang[0].looks.forEach((n,i)=>{const p=[[-2.6,-6.2],[2.6,-6.2],[-4.4,-5.6],[4.4,-5.6]][i];dress(rivals[i],n);puts(rivals[i],p,ang(p,pA));rivals[i].look2=player});
 const SUN=[
  {d:3.4,set:'pasar',line:['Jai','Pasar Belakang. Lepas ni jalan besar, terus balik.'],s:{a:[-3.6,2.3,-1.4],b:[-3.2,2.1,-1.0],l:[.1,1.1,3.4],fov:46},on(){sorokSemua();lampuSiren(0);song.set([200,.16]);dress(zali(),'sazali');puts(player,[0,6.4],PI);puts(jai(),[-1.4,6.8],PI);puts(zali(),[1.4,7],PI);goTo(player,pA,PI,.6);goTo(jai(),pJ,PI,.6);goTo(zali(),pZ,PI,.6);dress(sun(),'sun');puts(sun(),SN,0,false);H.door&&0}},
  {d:3,line:['Sun','Balik? Siapa kata boleh balik?'],s:{a:[1.9,1.7,3.6],b:[1.6,1.65,3.2],l:[-.2,1.3,-7],fov:36},on(){hadap(player,pA,SN);hadap(jai(),pJ,SN);hadap(zali(),pZ,SN);barisCrow();sun().man.visible=true;puts(sun(),SN,0);snd.play('wd',.8);pandangan([player,sun()],[jai(),sun()],[zali(),sun()],[sun(),player])},each(){dSun(sun())}},
  {d:4.2,line:['Sun','Kau berani belasah taukeh aku.'],s:{a:[.7,1.75,-6.1],b:[.5,1.75,-6.4],l:[0,1.72,-7.9],fov:32},each(){dSun(sun())}},
  {d:9,card:['SUN','THE CROW',1]},
  {d:4,line:['Jai','Kelab tu dalam kawasan kitorang. Dia berhutang, dia bayar.'],s:muka(pJ,SN,{s:-1,j:1.4,fov:34}),on(){act(jai(),'cakap',{from:.4,rate:1.05})},each(){dSun(sun())}},
  {d:4.4,line:['Sun','Kawasan? Geng korang dah takde kuasa. Dah lama takde.'],s:{a:[-.7,1.75,-6.2],b:[-.5,1.75,-6.5],l:[0,1.72,-7.9],fov:30},on(){diri(jai());act(sun(),'cakap',{from:.4,rate:.9})},each(){dSun(sun())}},
  {d:3,line:['Along','Samad tahu ke dia dah takde kuasa?'],s:muka(pA,SN,{s:1,j:1.35,fov:34}),each(){dSun(sun())}},
  {d:4.8,line:['Sun','Samad... Balik tanya bapak kau. Siapa yang jual jalan ni pada kami.'],s:{a:[.55,1.85,-6.6],b:[.4,1.85,-6.8],l:[0,1.84,-7.9],fov:31},on(){diri(sun());snd.play('dp',.6)},each(){dSun(sun())}},
  {d:2.8,line:['Jai','Kau merepek apa?'],s:muka(pJ,SN,{s:1,j:1.15,fov:30}),each(){dSun(sun())}},
  {d:4.8,line:['Sun','Taukeh tu hidup lagi. Patah kaki je. Dia dah tahu korang nak datang malam tu.'],s:{a:[-.7,1.75,-6.2],b:[-.5,1.75,-6.5],l:[0,1.72,-7.9],fov:30},on(){act(sun(),'cakap',{from:1.6,rate:.85})},each(){dSun(sun())}},
  {d:2.6,line:['Sazali','Bang... tangan diorang...'],s:muka(pZ,SN,{s:1,j:1.3,fov:34}),each(){dSun(sun())}},
  {d:3.4,line:['Sun','Ajar diorang adab.'],s:{a:[1.2,1.3,-2.6],b:[.9,1.35,-3.0],l:[-1.6,1.25,-6.4],fov:42},on(){for(const e of H.arms())hide(e);senjata(rivals[0],'katana');senjata(rivals[2],'katana');snd.play('pr',.9,null,1.8);snd.play('tn',.5,null,2)},each(c){dSun(sun());for(const e of H.arms())if(e.nama==='katana'&&e.by&&!e.kc&&c>.3){e.kc=1;const s=kilat.find(s=>!s.visible);if(s){s.visible=true;s.t=.42;s.e=e}}katanaTick(1/60)}},
  {d:3,line:['Jai','Pedang?! Zaman bila korang ni?'],s:{a:[1.6,2.1,4.4],b:[1.3,2.0,4.0],l:[-.2,1.1,-4],fov:44},on(){for(const e of H.arms())e.kc=0;sun().look2=null;goTo(sun(),[0,-9.3],PI,.5);rivals.slice(0,4).forEach((o,i)=>goTo(o,MISI3.pasar.gelombang[0].diri[i],()=>o.to(player),.45))},each(){dSun(sun())}}];
 const POLIS=[
  {d:2.8,set:'pasar',line:['Jai','Polis!'],s:{a:[-2.6,1.7,-1.4],b:[-2.3,1.65,-1.0],l:[.2,1.2,2.6],fov:44},on(){sorokSemua();for(const e of H.arms())hide(e);dress(zali(),'sazali');hadap(player,[.4,.6],[0,9]);hadap(jai(),[-1.4,1.4],[0,9]);hadap(zali(),[1.8,1.6],[0,9]);lampuSiren(1);song.set([300,.2,'kejar'])}},
  {d:2.8,line:['Crow','Siapa panggil polis?! Lari! Lari!'],s:{a:[1.6,1.8,1.2],b:[1.3,1.7,.6],l:[-.6,1.1,-4],fov:46},on(){['crow3','crow2','crow1'].forEach((n,i)=>{const p=[[-1.6,-2.4],[1.6,-3.2],[0,-4.4]][i];dress(rivals[i],n);puts(rivals[i],p,0);rivals[i].look2=player;goTo(rivals[i],[[-6,-6],[5.4,-7],[-1.6,-8]][i],0,.6)})}},
  {d:3.2,line:['Jai','Jangan lari! Orang lari diorang kejar. Menyorok!'],s:muka([-1.4,1.4],[.4,.6],{s:1,j:1.15,fov:36}),on(){hadap(jai(),[-1.4,1.4],[.4,.6]);hadap(player,[.4,.6],[-1.4,1.4]);act(jai(),'marah',{from:.9,rate:1.2})}}];
 const SENYAP=[
  {d:3.2,set:'pasar',line:['Sazali','Dah pergi ke?'],s:{a:[2.6,1.5,-1.4],b:[2.3,1.45,-1.0],l:[.4,1.1,1.8],fov:42},on(){sorokSemua();lampuSiren(0);song.set([160,.12]);dress(zali(),'sazali');hadap(player,[0,.8],[.8,2.6]);hadap(jai(),[-.9,2.3],[.8,2.4]);puts(zali(),[2.6,3.4],-2);goTo(zali(),[1,2.5],()=>zali().to(jai()),.5)}},
  {d:3.4,line:['Jai','Dah. Tapi luar sana mesti penuh lagi.'],s:muka([-.9,2.3],[1,2.5],{s:1,j:1.3,fov:36}),on(){hadap(zali(),[1,2.5],[-.9,2.3]);pandangan([jai(),zali()],[zali(),jai()],[player,jai()])}},
  {d:3.2,line:['Along','Sun tu hilang dulu. Sebelum siren bunyi lagi.'],s:muka([0,.8],[-.9,2.3],{s:-1,j:1.25,fov:34}),on(){jai().look2=player}},
  {d:3,line:['Jai','...Aku perasan jugak.'],s:muka([-.9,2.3],[0,.8],{s:1,j:1.1,fov:30})},
  {d:3.4,line:['Jai','Nanti fikir. Sekarang balik dulu. Ikut Jalan Besar.'],s:{a:[-3.4,2.2,-1.6],b:[-3.0,2.0,-1.2],l:[.4,1.1,2.4],fov:44},on(){pandangan([jai(),null],[zali(),null],[player,null]);goTo(jai(),[-.6,8.4],0,.65);goTo(zali(),[.7,8.6],0,.6);goTo(player,[0,7.4],0,.65)}}];
 const BESAR=[
  {d:3.8,set:'besar',line:['Jai','Tiga jalan cerah nak kena lintas. Polis kat semua.'],s:{a:[1.6,2.3,2.6],b:[1.3,2.1,1.8],l:[-.3,.9,-11],fov:46},on(){sorokSemua();song.set([260,.16]);dress(zali(),'sazali');puts(player,[.2,-1.6],PI);puts(jai(),[-1.3,-1.2],PI);puts(zali(),[1.5,-1],PI);for(const o of[player,jai(),zali()])act(o,'jongkok',{loop:true});MISI3.besar.lintas[0].pol.forEach((L,i)=>{dress(rivals[i],i%2?'polis2':'polis1');puts(rivals[i],L[0],0);goTo(rivals[i],L[1],0,.4)})}},
  {d:3,line:['Sazali','Lampu tu terang sangat, bang. Macam siang.'],s:{a:[.4,1.0,-3.0],b:[.5,.98,-2.8],l:[1.5,.85,-1.1],fov:38},on(){zali().look2=jai()}},
  {d:3.6,line:['Along','Diorang pandang ikut bunyi. Kita bagi bunyi.'],s:{a:[-.7,1.0,-3.1],b:[-.6,.98,-2.9],l:[.2,.85,-1.6],fov:36},on(){player.look2=jai();snd.play('gl',.3)}},
  {d:3,line:['Jai','Botol lagi. Kau ni kilang botol ke apa.'],s:{a:[.2,1.0,-2.5],b:[.05,.98,-2.4],l:[-1.3,.85,-1.2],fov:36},on(){jai().look2=player}}];
 // --- akhir
 const eA=[.75,-67.6],eJ=[-.65,-67.9],eZ=[.5,-69.2];
 const susunAkhir=()=>{hadap(player,eA,eJ);hadap(jai(),eJ,eA);hadap(zali(),eZ,[-.2,-67.8]);pandangan([player,jai()],[jai(),player],[zali(),jai()])};
 const AKHIR=[
  {d:3.4,set:'besar',line:['Sazali','Lepas. Kita lepas, bang!'],s:{a:[-2.6,1.8,-63.6],b:[-2.3,1.7,-64.4],l:[.2,1.1,-68],fov:44},on(){sorokSemua();song.set([150,.1]);dress(zali(),'sazali');puts(player,[.8,-64.6],PI);puts(jai(),[-.7,-64.8],PI);puts(zali(),[.3,-66],PI);goTo(player,eA,PI,.55);goTo(jai(),eJ,PI,.5);goTo(zali(),eZ,PI,.6)}},
  {d:2.6,line:['Jai','Kejap. Berhenti kejap.'],s:muka(eJ,eA,{s:1,j:1.3,fov:36}),on:susunAkhir},
  {d:3,line:['Along','Abang kena ke?'],s:muka(eA,eJ,{s:1,j:1.2,fov:34})},
  {d:4.4,line:['Jai','Bukan. Dari tadi aku fikir. Ada yang tak kena malam ni.'],s:muka(eJ,eA,{s:-1,j:1.15,fov:32}),on(){act(jai(),'cakap',{from:.2,rate:.8})}},
  {d:4.4,line:['Jai','Diorang tunggu kita kat Kasturi. Tunggu. Bukan terserempak.'],s:{a:[.3,1.5,-66.4],b:[.15,1.5,-66.6],l:[-.6,1.45,-67.9],fov:32}},
  {d:4,line:['Along','Sun pun cakap. Taukeh tu tahu kita nak datang.'],s:muka(eA,eJ,{s:-1,j:1.15,fov:32}),on(){diri(jai())}},
  {d:4.4,line:['Jai','Lepas tu polis. Belum panas gaduh, siren dah sampai.'],s:muka(eJ,eA,{s:1,j:1.05,fov:30})},
  {d:3.4,line:['Sazali','Abang nak kata... ada orang kita yang...'],s:muka(eZ,eJ,{s:1,j:1.25,fov:34}),on(){pandangan([player,zali()],[jai(),zali()])}},
  {d:3.6,line:['Jai','Aku tak kata apa-apa. Korang pun tak dengar apa-apa.'],s:muka(eJ,eZ,{s:-1,j:1.05,fov:30}),on(){snd.play('dp',.5)}},
  {d:3.2,line:['Along','Abang nak tanya Samad?'],s:muka(eA,eJ,{s:1,j:1.05,fov:30}),on(){pandangan([player,jai()],[jai(),player])}},
  {d:4.6,line:['Jai','Belum. Balik dulu. Senyum macam biasa.'],s:{a:[.2,1.5,-65.6],b:[.15,1.5,-66.2],l:[-.6,1.45,-67.9],fov:30},on(){jai().look2=null;act(jai(),'angguk',{rate:.8})}}];
 const jauh=()=>{sorokSemua();dress(zali(),'sazali');puts(jai(),[-.7,-63.4],PI);puts(player,[.6,-63],PI);puts(zali(),[1.6,-63.8],PI);goTo(jai(),[-.6,-70.8],PI,.35);goTo(player,[.6,-70.6],PI,.35);goTo(zali(),[1.5,-70.9],PI,.35)};
 const main=n=>()=>misi.K.mula(n);
 Object.assign(misi.tamat,{11:()=>run(LEPAS,main(12)),12:()=>run(SIMPANG,main(13)),13:()=>run([...NAIK,...BUMBUNG],main(14)),14:()=>run(PINTU,main(15)),15:()=>run(STOR,main(16)),16:()=>run(JUMPA,main(17)),17:()=>run(SUN,main(18)),18:()=>run(POLIS,main(19)),19:()=>run([...SENYAP,...BESAR],main(20)),
  20:()=>run(AKHIR,()=>{store({cp:0,done:true});if(H.place!=='besar')to('besar');bersihCut();M.habis('MISSION COMPLETE','THE CROW',{a:[.9,1.9,-59.6],b:[.7,2.4,-57.6],l:[0,1.2,-68],fov:42},jauh)})});

 // ---------- simpanan, menu dan butang di markas
 const KEY='serigala-misi-3';let save={cp:0,done:false};try{save={...save,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
 function store(o){Object.assign(save,o);try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}badge()}
 function mulaMisi(n){if(n){misi.K.mula(n,true);return}to('bilik');run(INTRO.concat(KASTURI),main(11))}
 const start=(n=0)=>{if(M.active)return;cpLama=0;semak=0;M.mulaLuar(misi,n)};
 const open=()=>M.save.done||save.done||save.cp>0||!!window.__bukaMisi3;
 $('m2new').insertAdjacentHTML('afterend','<button class="go" id="m3">3. The Crow<small></small></button><button class="opt" id="m3new" hidden>Misi 3 dari mula</button>');{const b=document.createElement('button');b.id='m3go';b.className='go';b.hidden=true;stage.append(b)}
 function badge(){const b=$('m3');b.disabled=!open();b.querySelector('small').textContent=!open()?'Habiskan misi 2 dahulu':save.cp?'Sambung: '+NAMA[save.cp]:save.done?'Selesai ✓':'Belum selesai';$('m3new').hidden=!save.cp}badge();$('gomis').addEventListener('click',badge);
 $('m3').onclick=()=>start(save.cp);$('m3new').onclick=()=>start(0);const go=$('m3go');go.onclick=()=>{go.hidden=true;start(save.done?0:save.cp)};
 M.luar3=di=>{const on=!!di&&open()&&!M.save.cp;if(go.hidden===on){go.hidden=!on;go.textContent=save.done?'Ulang misi 3':save.cp?'Sambung misi 3':'Mula misi 3'}return on};
 return{M,MISI3,misi,start,K:misi.K,BABAK,get save(){return save},get cp(){return cp},open,CUTS:{INTRO,KASTURI,LEPAS,SIMPANG,NAIK,BUMBUNG,PINTU,STOR,JUMPA,SUN,POLIS,SENYAP,BESAR,AKHIR}}}
