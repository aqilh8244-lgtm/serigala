// Bandar: semua kawasan bersambung semasa jalan bebas. Jalan Petaling ialah pusat.
// Berjalan ke arah satu pintu: skrin gelap, kawasan lama dibuang dari memori, kawasan baru dibina, skrin cerah.
// Hanya satu kawasan dilukis pada satu masa. Untuk mengalih pintu, ubah `at` dan `out` dalam PINTU sahaja.
import * as THREE from 'three';
import {CAM} from './tuning.js';
import * as area from './kawasan.js';
import {tempat,buang} from './kelab.js';
import {createBelakang} from './santai.js'; // belakang markas, sebahagian daripada Jalan Petaling

export const NAMA={petaling:'Jalan Petaling',bilik:'Bilik Geng',jalan:'Jalan Malam',luar:'Depan Kelab Malam',dalam:'Kelab Malam',pejabat:'Pejabat Taukeh',lorong1:'Belakang Kelab',lorong2:'Pasar Tutup',lorong3:'Lorong Belakang Hotel',dataran:'Hotel Sri',kasturi:'Lorong Kasturi',simpang:'Simpang Tiga',bumbung:'Bumbung Rumah Kedai',stor:'Stor The Crow',pasar:'Pasar Belakang',besar:'Jalan Besar'};
// Kedudukan setiap kawasan dalam bandar (peta-kawasan/peta-bandar-baru.jpg) ditentukan oleh peta-kawasan/bandar.json; ubah kedua-duanya bersama.
// Setiap baris = satu sambungan dua hala [pintu, pintu]. Pintu:
//  di    kawasan
//  at    [x,z] had tempat Along boleh berdiri di pintu itu
//  out   arah keluar [x,z]: [0,-1] utara, [0,1] selatan, [1,0] timur, [-1,0] barat
//  w     separuh lebar pintu (m)
//  muka  jarak dari `at` ke dinding, untuk papan nama
//  gelap true = lukis bukaan gelap pada dinding itu (jika belum ada bukaan di situ)
//  lampu true = lampu kecil di atas papan nama, untuk dinding yang gelap
//  y     tinggi papan nama; daun = pintu berengsel yang terbuka bila Along dekat
export const PINTU=[
 [{di:'petaling',at:[-19.45,-4],out:[-1,0],w:1.1,muka:.5,gelap:true},{di:'jalan',at:[39.4,0],out:[1,0],w:3.5,muka:1.5,gelap:true}],
 [{di:'jalan',at:[-28,4.4],out:[0,1],w:1.4,muka:1.96,gelap:true,lampu:true},{di:'luar',at:[0,8.05],out:[0,1],w:1.7,muka:3,gelap:true,lampu:true}],
 [{di:'luar',at:[0,-5.4],out:[0,-1],w:1,muka:.1,y:2.5,daun:['kiri','kanan']},{di:'dalam',at:[0,6.7],out:[0,1],w:1,muka:.45,y:2.6,daun:['masukL','masukR']}],
 [{di:'dalam',at:[5.2,-8.3],out:[0,-1],w:.9,muka:.85,y:1.9,daun:['utara']},{di:'pejabat',at:[0,2.9],out:[0,1],w:.9,muka:.4,y:2.45,daun:['masuk']}],
 [{di:'pejabat',at:[3.7,-1.3],out:[1,0],w:.6,muka:.4,y:2.4,daun:['belakang']},{di:'lorong1',at:[-.9,2.5],out:[0,1],w:.8,muka:.45}],
 [{di:'lorong1',at:[0,-65.4],out:[0,-1],w:1.3,muka:.8},{di:'lorong2',at:[0,2.5],out:[0,1],w:1.6,muka:1.45,gelap:true}],
 [{di:'lorong2',at:[0,-81.4],out:[0,-1],w:1.6,muka:.95,gelap:true},{di:'lorong3',at:[0,2.5],out:[0,1],w:1.3,muka:.45,gelap:true}],
 [{di:'lorong3',at:[0,-53.4],out:[0,-1],w:1.5,muka:2.4},{di:'dataran',at:[0,11.5],out:[0,1],w:1.4,muka:1.85}],
 [{di:'dataran',at:[7.5,-3.6],out:[1,0],w:1.1,muka:.45,gelap:true},{di:'petaling',at:[-19.45,13],out:[-1,0],w:1.5,muka:.42,gelap:true}],
 [{di:'dataran',at:[-7.5,-7.8],out:[-1,0],w:1.1,muka:.45,gelap:true},{di:'jalan',at:[10,4.4],out:[0,1],w:1.4,muka:1.96,gelap:true,lampu:true}],
 [{di:'petaling',at:[19.45,13],out:[1,0],w:1.5,muka:.42,gelap:true},{di:'kasturi',at:[-1.6,2.5],out:[0,1],w:.9,muka:.45}],
 [{di:'kasturi',at:[0,-59.4],out:[0,-1],w:1.4,muka:.85},{di:'simpang',at:[0,7.5],out:[0,1],w:2.4,muka:3.4}],
 [{di:'simpang',at:[3.8,-7.6],out:[1,0],w:.7,muka:1.2,y:2.9,tangga:true},{di:'bumbung',at:[.6,2.5],out:[0,1],w:1.2,muka:.45,gelap:true}],
 [{di:'bumbung',at:[1.6,-62],out:[0,-1],w:.9,muka:.4},{di:'stor',at:[8.6,10.5],out:[0,1],w:.9,muka:.4}],
 [{di:'stor',at:[8.4,-10.5],out:[0,-1],w:1.2,muka:.35,y:3.3},{di:'pasar',at:[0,9],out:[0,1],w:2,muka:3.4}],
 [{di:'pasar',at:[0,-9],out:[0,-1],w:1.4,muka:.4,y:2.75},{di:'besar',at:[0,2.5],out:[0,1],w:1.6,muka:.45,gelap:true}],
 [{di:'besar',at:[0,-71.4],out:[0,-1],w:1.6,muka:.7},{di:'petaling',at:[-7,19.45],out:[0,1],w:1.3,muka:.45,gelap:true}],
 [{di:'petaling',at:[-7.8,-6.2],out:[0,-1],w:.7,muka:1.7,y:2.62},{di:'bilik',at:[3.9,1.45],out:[1,0],w:.8,muka:.4,y:2.42,daun:['masuk']}],
 // pagar di sisi timur belakang markas
 [{di:'petaling',at:[6.95,-15.5],out:[1,0],w:1.3,muka:.5},{di:'kasturi',at:[-3.05,-28],out:[-1,0],w:1.1,muka:.45,gelap:true}]];
// pagar berkunci dan pintu kelab yang ditutup semasa misi dibiarkan terbuka semasa jalan bebas
const BUKA={lorong3:['pagar'],dalam:['utara']};
// isi tambahan setiap kawasan: HIDUP.nama={masuk(B),tick(dt,B),view(B),keluar(B)}, semua pilihan. B = {g,T,player,scene,H}
export const HIDUP={};
export const KOTA={gelap:.26,cerah:.42,tolak:.35,lompat:.12}; // masa gelap dan cerah (s), kuat tolakan joystick, berapa lama menolak halangan sebelum melompat

const {clamp,lerp}=THREE.MathUtils,PI=Math.PI,ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// senarai pintu setiap kawasan
const pintuDi={};PINTU.forEach((p,i)=>p.forEach((d,k)=>{d.ke=p[1-k];d.id=i*2+k;(pintuDi[d.di]||(pintuDi[d.di]=[])).push(d)}));
export const semua=()=>pintuDi;
// pintu pertama pada jalan paling dekat ke Jalan Petaling
const balik={petaling:null};{const q=['petaling'];while(q.length){const n=q.shift();for(const d of pintuDi[n]||[]){const m=d.ke.di;if(!(m in balik)){balik[m]=d.ke;q.push(m)}}}}
export const pulang=n=>balik[n];

export function createBandar(M){
 const {g,H}=M,{player,cm,cam,items,snd,scene,renderer}=g,m1=g.m1,$=i=>document.getElementById(i),blk=$('mblk'),F=H.F;
 const B={g,H,player,scene,T:null};
 const ke=document.createElement('div');ke.id='kotake';ke.setAttribute('role','status');ke.style.cssText='position:absolute;left:47%;bottom:10px;transform:translateX(-50%);padding:5px 16px 6px;background:#0c0908d0;border-bottom:3px solid #ffb347;font-weight:700;font-size:20px;white-space:nowrap;opacity:0;transition:opacity .2s';$('misi').append(ke);let kata='';const butang=()=>['m2go','m3go'].some(n=>document.getElementById(n)?.hidden===false);
 const tulis=s=>{ke.style.bottom=butang()?'78px':'10px';if(s===kata)return; // naik di atas butang misi bila butang itu ada
  kata=s;if(s)ke.textContent=s;ke.style.opacity=s?1:0};
 const tanda=new THREE.Group;scene.add(tanda);const belakang=createBelakang(B);let di='petaling',T=null,pelan=null,fasa=null,hilang=[],tolak=0,L=null,t=0,barang=[],salah=0;
 // ---------- papan nama, bukaan gelap, dan anak panah lantai
 const anak=(()=>{const s=new THREE.Shape([[0,.34],[.4,-.06],[.4,-.26],[0,.12],[-.4,-.26],[-.4,-.06]].map(p=>new THREE.Vector2(...p)));return new THREE.ShapeGeometry(s).rotateX(-PI/2).rotateY(PI)})();
 const papan=(txt)=>{const c=document.createElement('canvas');c.width=256;c.height=48;const k=c.getContext('2d');k.fillStyle='#0d1c18';k.fillRect(0,0,256,48);k.strokeStyle='#b9a877';k.lineWidth=3;k.strokeRect(3,3,250,42);k.font='bold 27px "Barlow Condensed",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillStyle='#f2dfae';k.fillText(txt.toUpperCase(),128,25,238);for(let i=0;i<160;i++){k.fillStyle=`rgba(0,0,0,${Math.random()*.3})`;k.fillRect(Math.random()*256,Math.random()*48,3,1.5)}return new THREE.CanvasTexture(c)};
 const cahaya=()=>{const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),q=k.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.4,'#666');q.addColorStop(1,'#000');k.fillStyle=q;k.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)};
 const satah=(w,h,mat,x,y,z,ry,o=4)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=o;tanda.add(m);return m};
 function lukis(){padam();for(const d of pintuDi[di]||[]){const[x,z]=d.at,[a,b]=d.out,ry=Math.atan2(-a,-b),e=d.muka-.03,X=x+a*e,Z=z+b*e,lb=Math.min(d.w*2,2.8),y=d.y||2.16;
   if(d.gelap){satah(lb+.3,2.78,new THREE.MeshBasicMaterial({color:0x2a2119}),X,1.39,Z,ry,0);satah(lb,2.62,new THREE.MeshBasicMaterial({color:0x020203}),X-a*.012,1.31,Z-b*.012,ry,0)}
   if(d.papan!==false)satah(1.75,.33,new THREE.MeshBasicMaterial({map:papan(NAMA[d.ke.di]),color:0xc9b48c}),X-a*.05,y,Z-b*.05,ry);
   if(d.lampu){const c=cahaya(),o=q=>new THREE.MeshBasicMaterial({map:c,color:q,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
    satah(4.4,3.2,o(0x8a4a16),X-a*.06,1.9,Z-b*.06,ry,3);satah(.5,.07,new THREE.MeshBasicMaterial({color:0xffd9a0}),X-a*.07,y+.27,Z-b*.07,ry);
    const l=satah(4.6,4.2,o(0x9c5418),X-a*1.7,.03,Z-b*1.7,0,2);l.rotation.set(-PI/2,0,0)}
   d.jejak=chevron(x,z,a,b)}
  if(di==='petaling')belakang.jejak=chevron(belakang.L.x,-7.2,0,-1)}
 const chevron=(x,z,a,b)=>[0,1].map(i=>{const m=new THREE.Mesh(anak,new THREE.MeshBasicMaterial({color:0xffc860,transparent:true,depthWrite:false,opacity:0}));m.position.set(x-a*(1.35-i*.6),.035,z-b*(1.35-i*.6));m.rotation.y=Math.atan2(a,b);m.renderOrder=3;tanda.add(m);return m});
 function padam(){for(const m of[...tanda.children]){if(m.geometry!==anak)m.geometry.dispose();m.material.map?.dispose();m.material.dispose();tanda.remove(m)}}
 const arrow=new THREE.Mesh(m1.arrow.geometry,m1.arrow.material.clone());arrow.renderOrder=3;arrow.visible=false;scene.add(arrow);let aim=0;

 // ---------- tukar kawasan. Dipanggil hanya semasa skrin gelap
 function lepaskan(){if(T){HIDUP[di]?.keluar?.(B);T.show(false);const h=buang(T);T=B.T=null;return h}return[]}
 function simpanBarang(){barang=items.list.filter(e=>!e.by&&!e.mine).map(e=>[e,e.st,e.g.visible]);for(const[e]of barang){e.st='simpan';e.g.visible=false}}
 const pulangBarang=()=>{for(const[e,s,v]of barang)if(!e.by&&e.st==='simpan'){e.st=s==='air'?'floor':s;e.g.visible=v}barang=[]};
 function kePetaling(){hilang=lepaskan();if(pelan){area.use(pelan);pelan=null;H.relight(false)}area.group.visible=true;di='petaling';belakang.buka();pulangBarang();m1.jaiAda(true)}
 function keTempat(n){const dari=di;hilang=lepaskan();if(!pelan){belakang.tutup(true);pelan=area.use({AREA:{...area.AREA},SOLIDS:[...area.SOLIDS],LAMPS:[...area.LAMPS]});area.group.visible=false;area.group.traverse(o=>{if(!o.isSprite)o.geometry?.dispose()});simpanBarang();m1.jaiAda(false)}
  T=B.T=tempat(n);di=n;T.build(renderer);if(!T.group.parent)scene.add(T.group);T.zone=[];for(const k in T.doors){const d=T.doors[k];d.slam=false;d.k=d.to=BUKA[n]?.includes(k)?1:0}T.show(true);if(M.lite)for(const m of T.mist||[])m.visible=false;area.use(T.plan);if(dari==='petaling')H.relight(true)}
 function letak(p,yaw){H.clean(player);player.pos.set(p[0],0,p[1]);area.push(player.pos,.46);player.v.set(0,0,0);player.kb.set(0,0,0);player.jolt.set(0,0,0);player.yaw=yaw;player.seen=false;for(const f of player.feet){f.lock=null;f.off.set(0,0,0)}
  cm.yaw=yaw+PI;cm.rate=0;cm.dist=CAM.walk.dist;cm.out=1;cm.look.set(player.pos.x,.85,player.pos.z)}
 function sampai(d){const k=d.ke;try{k.di==='petaling'?kePetaling():keTempat(k.di)}catch(e){console.error('bandar',e.stack);salah++;kePetaling()}
  const e=di===k.di?k:{at:m1.MISI.markas.at,out:[0,0]},it=player.item;letak([e.at[0]-e.out[0]*1.15,e.at[1]-e.out[1]*1.15],di===k.di?Math.atan2(-e.out[0],-e.out[1]):PI);if(it){items.take(it,player);it.g.visible=true}
  lukis();const b=balik[di];if(b)aim=Math.atan2(b.at[0]-player.pos.x,b.at[1]-player.pos.z);if(T)HIDUP[di]?.masuk?.(B)}
 function pergi(d){if(fasa||L)return false;fasa={n:'gelap',t:0,d,k:0};tulis('');player.release();snd.play(d.daun?'wd':'ft',.5);return true}

 // ---------- halangan dalam lorong: tolak joystick ke arahnya untuk melompat atau memanjat, dari dua-dua arah
 function halangan(){const c=player.c;if(!T?.rintang||player.st!=='move'||player.item?.k.two){tolak=0;return}const s=Math.sign(c.z),r=Math.abs(c.z)>.4&&T.rintang.find(r=>{const d=(r.z-player.pos.z)*s-r.d;return d>0&&d<.95});
  if(!r){tolak=0;return}tolak+=halangan.dt;if(tolak>KOTA.lompat){tolak=0;loncat(r,s)}}
 function loncat(r,s){const naik=r.jenis==='panjat',yaw=s>0?0:PI,jauh=Math.max(2.5,(r.z-player.pos.z)*s+r.d+.62);player.stopOne();
  L={r,s,naik,yaw,t:0,k:0,x:player.pos.x,z:player.pos.z,jauh,T:naik?1.35:.84,z1:r.z-s*.4};player.walls=()=>{};player.force('getup');player.play(naik?'panjat':'lompat',naik?1.55:1.28,0);player.v.set(0,0,0);player.kb.set(0,0,0);player.yaw=yaw;player.pos.y=.06;snd.play(naik?'gr':'wh',.9,player.pos)}
 function turun(){delete player.walls;player.pos.y=0;const l=L;L=null;if(player.st==='getup'){player.stopOne();player.force('move');player.v.set(0,0,l.s*3)}area.push(player.pos,.46)}
 function loncatTick(dt){const o=player;if(o.st!=='getup'){turun();return}L.t+=dt;o.sT=0;o.yaw=L.yaw;if(L.naik){
   if(!L.k){const k=L.t/L.T;o.pos.x=L.x;o.pos.z=lerp(L.z,L.z1,ease(k*5));o.pos.y=.06+ease(k)*1.5;if(k>=1){L.k=1;L.t=0;o.play('lompat',1,.42)}return}
   const k=Math.min(1,L.t/.62);o.pos.z=lerp(L.z1,L.r.z+L.s*.85,k);o.pos.y=Math.max(.06,1.56+k*1.15-2.7*k*k);if(k>=1){snd.play('dp',.55,o.pos);snd.play('ft',1,o.pos);turun()}return}
  const k=Math.min(1,L.t/L.T);o.pos.x=L.x;o.pos.z=L.z+L.s*L.jauh*k;o.pos.y=.06+.16*Math.sin(PI*k);if(k>=1){snd.play('ft',1.1,o.pos);turun()}}

 // ---------- setiap langkah semasa jalan bebas. true = game berhenti sekejap (sedang memuat)
 function tick(dt){t+=dt;
  if(fasa){fasa.t+=dt;if(fasa.n==='gelap'){blk.style.opacity=clamp(fasa.t/KOTA.gelap,0,1);if(fasa.t>=KOTA.gelap){fasa.n='muat';fasa.k=0}return false}
   // beberapa bingkai hitam supaya skrin betul-betul gelap sebelum kerja berat, dan satu lukisan pertama selepasnya
   if(fasa.n==='muat'){blk.style.opacity=1;if(++fasa.k===4){const a=performance.now();sampai(fasa.d);fasa.ms=performance.now()-a}else if(fasa.k===7){for(const m of hilang)m.dispose();hilang=[];api.ms=fasa.ms;fasa.n='cerah';fasa.t=0;m1.tajuk(NAMA[di],'',2);m1.hud()}return true}
   blk.style.opacity=clamp(1-fasa.t/KOTA.cerah,0,1);if(fasa.t>=KOTA.cerah){fasa=null;blk.style.opacity=0}}
  if(L)loncatTick(dt);else{halangan.dt=dt;halangan()}
  const p=player.pos,q=player.c;let hampir=null,jarak=4.2;
  for(const d of pintuDi[di]||[]){const x=d.at[0]-p.x,z=d.at[1]-p.z,[a,b]=d.out,depan=x*a+z*b,sisi=Math.abs(x*b-z*a),l=Math.hypot(x,z);
   if(d.daun&&T)for(const k of d.daun)if(!BUKA[di]?.includes(k))T.doors[k].to=l<2.4?1:0;
   if(l<jarak){jarak=l;hampir=d}const n=clamp((8-l)/3,0,1);d.jejak?.forEach((m,i)=>{m.visible=n>.01;m.material.opacity=n*(.35+.5*Math.max(0,Math.sin(t*4-i*1.1)))});
   if(!fasa&&!L&&player.st==='move'&&depan<.38&&depan>-1&&sisi<d.w+.15&&q.x*a+q.z*b>Math.max(KOTA.tolak,.6*Math.hypot(q.x,q.z))){pergi(d);break}}
  if(!T){const n=p.z<-8?0:clamp((8-Math.hypot(p.x-belakang.L.x,p.z+7.2))/3,0,1);belakang.jejak?.forEach((m,i)=>{m.visible=n>.01;m.material.opacity=n*(.35+.5*Math.max(0,Math.sin(t*4-i*1.1)))})}
  if(!T&&!fasa&&p.z>-8.5&&Math.hypot(p.x-belakang.L.x,p.z+8)<jarak)tulis('Ke Belakang Markas');else tulis(hampir&&!fasa?(hampir.tangga?'Naik ke ':'Ke ')+NAMA[hampir.ke.di]:'');
  if(T)HIDUP[di]?.tick?.(dt,B);else belakang.tick(dt,m1.tajuk);
  const b=T&&m1.goal&&balik[di];arrow.visible=!!b;if(b){let w=b.at;w=area.way(p.x,p.z,...b.at);const to=Math.atan2(w[0]-p.x,w[1]-p.z);aim+=Math.atan2(Math.sin(to-aim),Math.cos(to-aim))*(1-Math.exp(-7*dt));const u=Math.sin(t*5)*.5+.5,o=1.5+u*.18;arrow.position.set(p.x+Math.sin(aim)*o,.05,p.z+Math.cos(aim)*o);arrow.rotation.y=aim;arrow.scale.setScalar(1.15);arrow.material.opacity=.7+.3*u}
  return false}
 function view(dt){if(T){T.tick(dt);T.view(cam,player.pos,true);HIDUP[di]?.view?.(B)}else belakang.view()}
 // mula jalan bebas di Jalan Petaling: buang kawasan yang tertinggal dari misi
 function mula(){for(const m of buang())m.dispose();di='petaling';fasa=null;belakang.buka();lukis();tanda.visible=true}
 // keluar dari jalan bebas (menu, atau misi bermula): pulangkan Jalan Petaling seperti asal
 function tamat(){if(L)turun();if(T)kePetaling();belakang.tutup();for(const m of hilang)m.dispose();hilang=[];if(fasa){fasa=null;blk.style.opacity=0}padam();tulis('');arrow.visible=false;for(const k in pintuDi)for(const d of pintuDi[k])d.jejak=null;belakang.jejak=null}
 const api={belakang,tick,view,mula,tamat,pergi,ke:n=>pergi({ke:Object.values(pintuDi).flat().find(d=>d.di===n)}),get di(){return di},get jauh(){return di!=='petaling'},get sibuk(){return !!fasa},get T(){return T},get loncat(){return !!L},get salah(){return salah},nama:()=>NAMA[di],ms:0,PINTU,pintuDi,balik};
 m1.kota=api;return api}
