// Orang awam yang bertindak balas ikut keadaan di sekeliling. Kerja di atas ramai.js (2 segi tiga seorang), jadi puluhan orang hampir percuma.
//  const W=awam(R,{lari:false});  W.kejadian('gaduh',x,z,vx,vz)  setiap langkah selagi berlaku;  W.tick(dt,badan)  badan = watak 3D untuk dielakkan
//  W.ikut(all,player,polis) mengesan pergaduhan, kejaran dan tangkapan sendiri daripada watak yang ada
// keadaan setiap orang: BIASA, SEDAR, ELAK, UNDUR, LARI, SOROK, PANDANG, REDA, BALIK. Keadaan kejadian: tangkap > kejar > gaduh > motor
import {Vector3} from 'three';
import * as area from './kawasan.js';
import {tangkap} from './tangkap.js';
import {ramai} from './ramai.js';
// r = sejauh mana disedari, pr = keutamaan, dekat = lebih dekat daripada ini semua orang bergerak
export const AWAM={gaduh:{r:9,pr:2,dekat:3.4},kejar:{r:11,pr:3,dekat:3},tangkap:{r:12,pr:4,dekat:2.7},motor:{r:14,pr:1,dekat:3.2},
 jauh:13,ruang:1.5,pergi:{jauh:9,masa:4.5,pudar:.6}, // ruang = jarak sesama orang. pergi: yang lari atau menyorok hilang terus bila di luar gambar, sejauh ini, atau selepas masa ini
 reda:[2.5,6],laju:{lari:[3.1,4.4],undur:.9,jalan:1.15,elak:3.4}};
const rnd=(a,b)=>a+Math.random()*(b-a),PI=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const M={BIASA:null,SEDAR:3,ELAK:1,UNDUR:3,LARI:1,SOROK:4,PANDANG:6,TUNJUK:5,REDA:6,BALIK:7};
export function awam(R,{cam=null,hilang=null}={}){
 const n1=new Vector3,nampak=o=>{if(!cam)return true;n1.set(o.x,1,o.z).project(cam);return n1.z<1&&Math.abs(n1.x)<1.15&&Math.abs(n1.y)<1.3};
 let E=[],fasa=0,kira={};const siap=o=>{o.w0={k:'BIASA',t:0,tunda:-1,berani:Math.random(),ax:o.x,az:o.z,ay:o.y,m0:o.m,vx:0,vz:0,v:rnd(...AWAM.laju.lari),kali:0}};
 const jadi=(o,k,t)=>{const w=o.w0;if(w.k!==k){w.k=k;kira[k]=(kira[k]||0)+1}w.t=t;o.m=k==='BIASA'?w.m0:M[k]};
 // arah lari yang paling lapang dan paling jauh dari bahaya
 const jalan=(o,x,z)=>{const a0=Math.atan2(o.x-x,o.z-z)+rnd(-.35,.35);let b=a0,s=-9;for(const k of[0,.5,-.5,1,-1,1.5,-1.5]){const a=a0+k;let n=0;for(const r of[.8,1.8,3])if(area.hit(o.x+Math.sin(a)*r,o.z+Math.cos(a)*r,.35))break;else n++;const q=n-Math.abs(k)*.6;if(q>s){s=q;b=a}}return b};
 function nilai(o){const w=o.w0;let e=null,s0=0,d0=0;for(const q of E){const A=AWAM[q.j];let d=Math.hypot(q.x-o.x,q.z-o.z);if(d>A.r)continue;if(d>4&&!area.clear(o.x,o.z,q.x,q.z,0)){if(d>A.r*.55)continue;d*=1.5}/* tidak nampak: hanya dengar kalau dekat */const s=A.pr+1.5*(1-d/A.r)+(d<A.dekat?3:0);if(s>s0){s0=s;e=q;d0=Math.min(d,Math.hypot(q.x-o.x,q.z-o.z))}}return e&&{e,d:d0,A:AWAM[e.j]}}
 // dia tidak kembali: lari dari situ dan keluar dari permainan
 const pergi=(o,x,z)=>{const w=o.w0;if(!w.pergi){w.pergi=1;w.pt=0}w.a=jalan(o,x,z);jadi(o,'LARI',9)};
 function fikir(o,dt){const w=o.w0,N=nilai(o);if(w.pergi){if(N&&N.d<N.A.dekat)w.a=jalan(o,N.e.x,N.e.z);return}if(w.k==='SOROK'&&w.t<=0){pergi(o,w.bx??o.x,w.bz??o.z);return}if(N){w.bx=N.e.x;w.bz=N.e.z}
  if(!N){if(w.k==='BIASA')return;if(w.k==='BALIK')return;if(w.k!=='REDA'&&w.t<=0){w.tunda=-1;jadi(o,'REDA',rnd(...AWAM.reda))}else if(w.k==='REDA'&&w.t<=0){if(Math.hypot(w.ax-o.x,w.az-o.z)>.7)jadi(o,'BALIK',20);else{o.y=w.ay;jadi(o,'BIASA',0)}}return}
  const{e,d,A}=N,ke=Math.atan2(e.x-o.x,e.z-o.z),v=Math.hypot(e.vx,e.vz),mara=v>.8&&(e.vx*(o.x-e.x)+e.vz*(o.z-e.z))>0;
  if(w.k==='BIASA'||w.k==='REDA'||w.k==='BALIK'){if(w.tunda<0){w.tunda=d<A.dekat?rnd(.02,.2):rnd(.1,.9)+d*.05;return}w.tunda-=dt;if(w.tunda>0)return;w.tunda=-1;o.y=ke;jadi(o,'SEDAR',d<A.dekat?.12:rnd(.25,.6));return}
  if(w.k==='LARI'){if(d<A.dekat+1||w.t>0)return}
  if((w.k==='SEDAR'||w.k==='SOROK'||w.k==='TUNJUK')&&w.t>0&&d>A.dekat)return;if((w.k==='ELAK')&&w.t>0)return;
  if(d<A.dekat){ // dalam laluan: ke tepi, melintang arah larian; kalau bukan laluan, undur atau lari
   if(mara||e.j==='kejar'){const lx=e.vz/(v||1),lz=-e.vx/(v||1),s=(o.x-e.x)*lx+(o.z-e.z)*lz>=0?1:-1;w.a=v>.5?Math.atan2(lx*s,lz*s):jalan(o,e.x,e.z);if(area.hit(o.x+Math.sin(w.a)*.9,o.z+Math.cos(w.a)*.9,.35))w.a=jalan(o,e.x,e.z);jadi(o,'ELAK',rnd(.35,.6));return}
   if(w.berani<.55&&e.j!=='tangkap'){pergi(o,e.x,e.z);return}w.a=ke;jadi(o,'UNDUR',rnd(.4,.8));return}
  if(w.t>0&&(w.k==='PANDANG'||w.k==='UNDUR')){o.y=ke;return}
  const q=w.berani+(e.j==='tangkap'?.45:e.j==='motor'?.35:0)+(mara?-.2:0)+(d>A.r*.6?.2:0)+rnd(-.12,.12);o.y=ke;
  if(q<.3)pergi(o,e.x,e.z);else if(q<.42)jadi(o,'SOROK',rnd(1.2,2.4));else if(q<.58){w.a=ke;jadi(o,'UNDUR',rnd(.6,1.4))}else if(q<.76)jadi(o,'TUNJUK',rnd(.8,1.7));else jadi(o,'PANDANG',rnd(1.2,3))}
 function gerak(o,i,dt,badan){const w=o.w0,L=AWAM.laju;w.t-=dt;let vx=0,vz=0;
  if(w.pergi){w.pt+=dt;const P=AWAM.pergi,luar=w.pt>.8&&!nampak(o);if(o.pudar!==undefined||luar||w.pt>P.masa||Math.hypot(o.x-w.bx,o.z-w.bz)>P.jauh&&w.pt>1.2){o.pudar=luar?0:(o.pudar??1)-dt/P.pudar;w.tk=-1;if(o.pudar<=0){o.h=-60;w.k='HILANG';hilang?.(o);R.tulis(o,i);return}}}
  if(w.k==='LARI'||w.k==='ELAK'){const v=w.k==='ELAK'?L.elak:w.v;vx=Math.sin(w.a)*v;vz=Math.cos(w.a)*v;}
  else if(w.k==='UNDUR'){vx=-Math.sin(w.a)*L.undur;vz=-Math.cos(w.a)*L.undur}
  else if(w.k==='BALIK'){const q=area.way(o.x,o.z,w.ax,w.az),x=q[0]-o.x,z=q[1]-o.z,l=Math.hypot(x,z);if(l<.35||w.t<=0){o.y=w.ay;w.ax=o.x;w.az=o.z;jadi(o,'BIASA',0)}else{vx=x/l*L.jalan;vz=z/l*L.jalan}}
  // jangan berhimpit: sesiapa yang sedang bergerak menjauhi jiran
  if(w.k!=='BIASA')for(const b of R.orang)if(b!==o&&b.h>-9){const x=o.x-b.x,z=o.z-b.z,l=Math.hypot(x,z);if(l<AWAM.ruang&&l>.01){vx+=x/l*(AWAM.ruang-l)*1.6;vz+=z/l*(AWAM.ruang-l)*1.6}}
  w.vx+=(vx-w.vx)*Math.min(1,dt*7);w.vz+=(vz-w.vz)*Math.min(1,dt*7);let px=0,pz=0;for(const b of badan){const x=o.x-b.pos.x,z=o.z-b.pos.z,l=Math.hypot(x,z);if(l<.6&&l>.01){px+=x/l*(.6-l);pz+=z/l*(.6-l)}}
  const v=Math.hypot(w.vx,w.vz);if(v<.05&&!px&&!pz&&w.tk===o.m&&w.ty===o.y)return;o.x+=w.vx*dt+px*.5;o.z+=w.vz*dt+pz*.5;const h=area.hit(o.x,o.z,.32);if(h){o.x+=h.nx*h.depth;o.z+=h.nz*h.depth;if(w.k==='LARI')w.a+=dt*5*(Math.sin(w.a)*-h.nz+Math.cos(w.a)*h.nx>=0?1:-1)}
  if(v>.3&&w.k!=='UNDUR')o.y+=wrap(Math.atan2(w.vx,w.vz)-o.y)*Math.min(1,dt*10);w.tk=o.m;w.ty=o.y;R.tulis(o,i)}
 return{get keadaan(){const k={};for(const o of R.orang)if(o.w0)k[o.w0.k]=(k[o.w0.k]||0)+1;return k},get kira(){return kira},get E(){return E},
  kejadian(j,x,z,vx=0,vz=0){if(E.length<8)E.push({j,x,z,vx,vz})},
  ikut(all,player,polis){if(tangkap?.ada)for(const o of all)if(o.st==='dicekup'&&o.man.visible)this.kejadian('tangkap',o.pos.x,o.pos.z);
   for(const o of all)if(o.man.visible&&E.length<7&&(o.st==='atk'||o.st==='hold'||o.st==='throw'||o.st==='hit'||o.st==='lompat'||o.st==='terkam'||o.st==='rage'||o.st==='fall'&&o.sT<1))this.kejadian('gaduh',o.pos.x,o.pos.z);
   if(polis&&Math.hypot(player.v.x,player.v.z)>2)for(const o of[player,...polis])if(o.man.visible&&E.length<8)this.kejadian('kejar',o.pos.x,o.pos.z,o.v.x,o.v.z)},
  tick(dt,badan=[]){fasa=(fasa+1)%6;R.orang.forEach((o,i)=>{if(o.ke||o.h<-9)return;if(!o.w0)siap(o);if(i%6===fasa)fikir(o,dt*6);gerak(o,i,dt,badan)});E=[]}}}
// ---------- pejalan kaki di jalan bebas dan Lawan bebas. Satu gambar dikongsi semua kawasan, dibina kali pertama jalan itu dibuka
const TINT=[[.95,.9,.8],[.55,.62,.8],[.5,.5,.5],[.85,.75,.55],[.6,.75,.6],[.9,.9,.95]];
// senarai orang dari kedudukan [x,z,arah]; r = nombor rupa
export const orangDi=(L,rupa=2)=>L.filter(([x,z])=>!area.hit(x,z,.35)).map(([x,z,y=0],i)=>({x,z,y,r:i%rupa,m:i%3===1?6:2,tint:TINT[i%TINT.length]}));
// seorang diri atau berdua, berjauhan. Tiada kumpulan besar di satu tempat
export const TEMPATAN={
 petaling:[[-4.4,-5.4,.3],[-15.6,-5,.9],[-6.2,7.4,PI],[-17,8.6,2.6],[-16,9.4,-1.4],[-8.4,17.8,2.8],[-2.6,11,-1.9],[2.4,17.6,PI],[6.4,9.2,.4],[10.4,17,-1.9],[13.6,10.8,-.6],[17.6,4.6,-1.5],[17,16.6,-2.2],[-18,1.6,1.4]],
 simpang:[[-5.6,3.4,1.2],[5.8,4.4,-1.2],[-6,-4.6,.8],[5.2,-3.6,-1.6]],
 jalan:[[-20,3.4,PI],[-8,-3.4,0],[2,3.6,PI],[14,-3.5,.2],[24,3.6,2.8],[31,-3.4,.3]]};
export function awamJalan(H,scene){let R=null,W=null,di='',khas=null;
 // siapa yang sudah pergi dari setiap jalan. Mereka tidak muncul semula sehingga Along lama tidak ke situ
 const pergi={},KEMBALI=240e3,ingat=n=>{const g=pergi[n];return g&&performance.now()-g.t<KEMBALI?g:pergi[n]={t:0,L:new Set}};
 const isi=(L,T,n=null)=>{if(!L){if(R)R.grp.visible=false;return}if(!R){R=ramai(H,H.renderer,['samseng2','tauke','samad'],24);scene.add(R.grp)}R.grp.visible=true;const g=n&&ingat(n);R.isi(T,orangDi(L,3).filter(o=>!g?.L.has(o.x+','+o.z)));for(const o of R.orang)o.kunci=o.x+','+o.z;W=awam(R,{cam:H.cam,hilang:o=>{if(g){g.L.add(o.kunci);g.t=performance.now()}}})},buka=n=>{di=n;isi(TEMPATAN[n],H.awam?.cahaya?.()||{lightAt:area.lightAt},n)};
 return{get R(){return R},get W(){return W},get di(){return di},cahaya:null,
  // misi: letak orang sendiri. polis() = senarai yang sedang mengejar
  pasang(L,T,polis=null){khas={polis};di='khas';isi(L,T)},tanggal(){if(!khas)return;khas=null;di=null;if(R)R.grp.visible=false},
  // n = nama kawasan yang sedang dilihat, atau null semasa misi dan cutscene
  tick(dt,n,all,player){if(khas)n='khas';if(n!==di){if(n)buka(n);else{di=null;if(R)R.grp.visible=false}}if(!di||!R?.grp.visible)return;W.ikut(all,player,khas?.polis?.()||null);W.tick(dt,all.filter(o=>o.man.visible));R.tick(dt)}}}
