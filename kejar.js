// Misi 02, bahagian kedua: taukeh lari. Tiga lorong sempit (lompat, panjat, tong golek, bouncer menghalang),
// kemudian dataran di bawah hotel: menyorok dalam gelap, rapat masa dia isi peluru, baling botol sampai dia jatuh.
// misi2.js memanggil: mula(cp), tick(dt), pandu(o,c,dt), view(dt), lepas(). Tempat dan halangan dilukis dalam lorong.js.
import * as THREE from 'three';
import {MOVE,CANGKUNG} from './tuning.js';
import * as area from './kawasan.js';

// ---------- nombor untuk dilaras. z = kedudukan sepanjang lorong (mula 0, makin negatif makin jauh)
const R1={tokens:n=>n>=3?2:1,breather:[.6,1.2],cool:[1.4,2.6],warnLight:.3,warnHeavy:.55,warnGrab:.5},R2={tokens:n=>n>=3?2:1,breather:[.45,1],cool:[1.2,2.3],warnLight:.26,warnHeavy:.5,warnGrab:.45};
// Panduan baling untuk misi 2 dan 3: lengkung dari tangan ke sasaran dan bulatan bidikan. Merah = jauh, hijau = dekat.
// Dilukis pada kanvas 2D di atas gambar game pada resolusi skrin, jadi tepinya licin walaupun game dilukis pada resolusi PS2.
// hala() dipanggil setiap langkah semasa membidik; gambar() dipanggil sekali selepas kamera, dan melicinkan kedudukan, warna dan pudar.
const MERAH=[255,62,40],KUNING=[255,176,46],HIJAU=[96,240,74];
export function panduan(THREE,cam,stage,sebelum){const el=document.createElement('canvas');el.id='m2panduan';sebelum.before(el);const x=el.getContext('2d'),V=()=>new THREE.Vector3,{damp,lerp,clamp}=THREE.MathUtils,N=44,TAU=Math.PI*2;
 const dari=V(),ke=V(),v=V(),kiri=[],kanan=[],tengah=[];let W=0,H=0,ukur=true,baru=null,a=0,dekat=0,hijau=0,kejut=9,masa=0,hijauLalu=false;addEventListener('resize',()=>ukur=true);
 const skrin=(X,Y,Z)=>{v.set(X,Y,Z).project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]},campur=(p,q,t)=>p.map((c,i)=>lerp(c,q[i],t)),rgba=(c,o)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${o.toFixed(3)})`;
 // jalur tirus sepanjang lengkung: s0..s1 ialah bahagian lengkung, lebar(s) dalam piksel skrin
 const jalur=(s0,s1,lebar)=>{const i0=Math.max(0,Math.ceil(s0*N)),i1=Math.min(N,Math.floor(s1*N));if(i1-i0<1)return;x.beginPath();for(let i=i0;i<=i1;i++){const w=lebar(i/N),t=tengah[i],nx=kiri[i],ny=kanan[i];i===i0?x.moveTo(t[0]+nx*w,t[1]+ny*w):x.lineTo(t[0]+nx*w,t[1]+ny*w)}for(let i=i1;i>=i0;i--){const w=lebar(i/N),t=tengah[i];x.lineTo(t[0]-kiri[i]*w,t[1]-kanan[i]*w)}x.closePath();x.fill()};
 // lengkok bulatan di dunia: rata di atas jalan, atau tegak menghadap dinding
 const lengkok=(R,a0,a1,rata)=>{const n=Math.max(2,Math.ceil((a1-a0)/TAU*48));x.beginPath();for(let i=0;i<=n;i++){const t=a0+(a1-a0)*i/n,c=Math.cos(t)*R,s=Math.sin(t)*R,p=rata?skrin(ke.x+c,ke.y,ke.z+s):skrin(ke.x+c,ke.y+s,ke.z);i?x.lineTo(...p):x.moveTo(...p)}};
 const garis=(w,c,o)=>{x.lineWidth=w;x.strokeStyle=rgba(c,o);x.stroke()};
 const tutup=()=>{a=0;baru=null;el.style.display='none'};tutup();
 return{tutup,get alpha(){return a},get warna(){return hijau},ke,hala(o){baru=o},
  gambar(dt){const o=baru||this.akhir;if(!o||!baru&&a<.01){if(a)tutup();return}const mula=a<.01;if(baru){this.akhir=o;if(mula){dari.copy(o.dari);ke.copy(o.ke);dekat=o.dekat;hijau=0;kejut=9;hijauLalu=false;ukur=true;el.style.display='block'}else{for(const n of['x','y','z']){dari[n]=damp(dari[n],o.dari[n],14,dt);ke[n]=damp(ke[n],o.ke[n],30,dt)}}}
   a=damp(a,baru?o.kuat:0,baru?11:13,dt);const siap=!!baru&&o.hijau;if(siap&&!hijauLalu)kejut=0;hijauLalu=siap;if(baru){dekat=damp(dekat,o.dekat,10,dt);hijau=damp(hijau,siap?1:0,13,dt)}kejut+=dt;masa+=dt;baru=null;
   if(ukur){ukur=false;const q=Math.min(devicePixelRatio||1,2);W=stage.offsetWidth;H=stage.offsetHeight;el.width=Math.round(W*q);el.height=Math.round(H*q);x.setTransform(q,0,0,q,0,0);x.lineCap=x.lineJoin='round'}
   x.clearRect(0,0,W,H);cam.updateMatrixWorld();const u=H/400,c=hijau>.5?campur(KUNING,HIJAU,hijau*2-1):campur(campur(MERAH,KUNING,dekat*.45),KUNING,hijau*2),putih=campur(c,[255,255,255],.72);
   for(let i=0;i<=N;i++){const s=i/N;tengah[i]=skrin(lerp(dari.x,ke.x,s),lerp(dari.y,ke.y,s)+Math.sin(Math.PI*s)*o.naik,lerp(dari.z,ke.z,s))}
   for(let i=0;i<=N;i++){const p=tengah[Math.max(0,i-1)],q=tengah[Math.min(N,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;kiri[i]=-dy/l;kanan[i]=dx/l}
   // pudar di tangan, penuh di sasaran
   const A=tengah[0],B=tengah[N],isi=(c,o)=>{const g=x.createLinearGradient(A[0],A[1],B[0]+.01,B[1]+.01);g.addColorStop(0,rgba(c,0));g.addColorStop(.3,rgba(c,o*.7));g.addColorStop(.85,rgba(c,o));g.addColorStop(1,rgba(c,o*.55));x.fillStyle=g},w=s=>(1.3+1.9*Math.sin(Math.PI*Math.min(1,.12+s*.8)))*u;
   isi([0,0,0],.32*a);jalur(0,1,s=>w(s)+1.6*u);isi(c,.12*a);jalur(0,1,s=>w(s)*3.6);isi(c,.16*a);jalur(0,1,s=>w(s)*2.1);isi(c,.95*a);jalur(0,1,w);isi(putih,.5*a);jalur(0,1,s=>w(s)*.3);
   // kilauan mengalir ke arah sasaran
   for(let j=0;j<3;j++){const h=(masa*(.55+hijau*.35)+j/3)%1.15,e=.2;for(let n=0;n<=N*4;n++){const s=n/N/4,d=(h-s)/e;if(d<0||d>1)continue;const r=(1-d)*w(s)*.95,m=n>>2,f=n%4/4,t0=tengah[m],t1=tengah[Math.min(N,m+1)],t=[lerp(t0[0],t1[0],f),lerp(t0[1],t1[1],f)];x.fillStyle=rgba(putih,a*(1-d)**2*.55*Math.min(1,s*4)*Math.min(1,(1-s)*7+.15));x.beginPath();x.arc(t[0],t[1],Math.max(.3,r),0,TAU);x.fill()}}
   // bulatan bidikan: mengecil bila dekat, empat lengkok berpusing perlahan
   const R=o.jejari*lerp(1.18-dekat*.12,.86,hijau),p=masa*.7,tb=(2.5+hijau*.5)*u;
   lengkok(R,0,TAU,o.rata);x.fillStyle=rgba(c,(.1+.12*hijau)*a);x.fill();garis(tb*.55,c,.5*a);
   for(let i=0;i<4;i++){const q=p+i*TAU/4;lengkok(R*1.16,q,q+TAU/4*lerp(.52,.8,hijau),o.rata);garis(tb+3*u,[0,0,0],.3*a);garis(tb+5*u,c,.16*a);garis(tb,c,a);garis(tb*.35,putih,.75*a)}
   {const t=skrin(ke.x,ke.y,ke.z);x.fillStyle=rgba(putih,a);x.beginPath();x.arc(t[0],t[1],(1.7+hijau)*u,0,TAU);x.fill()}
   // satu riak lembut pada saat bertukar hijau
   if(kejut<.5){const k=kejut/.5,e=1-(1-k)**3;lengkok(R*(1.1+e*1.1),0,TAU,o.rata);garis((3-2.2*k)*u,c,(1-k)**2*.85*a)}}}}
// 0 di tepi kawasan tarikan, 1 di tengah, tanpa sentakan semasa masuk
export const tarikan=(d,had)=>{const k=Math.max(0,1-d/had);return k*(2-k)};
export const KEJAR={
 lari:4.3,           // laju lari dalam lorong (jalan biasa 3.07)
 lariDataran:4.3,   // laju dalam babak pistol
 pulih:15,           // nyawa pulang selepas setiap halangan orang
 tempat:{
  // temu: pada: Along sampai z ini, orang mula menyerang. diri: tempat mereka berdiri. sorok: muncul dari tepi. ally: berapa rakan boleh tumbangkan
  lorong1:{cp:5,nama:'Belakang kelab',mula:[0,1],barang:{kayu:[[-2.2,-20.5]],botol:[[2.1,-33],[-2.2,-43]]},
   temu:[{pada:-15,had:[-27.2,-9.9],looks:['bouncer1','bouncer2','bouncer1'],diri:[[-1,-22],[.9,-22.6],[0,-24.2]],takes:1.5,power:.75,block:.8,ally:1,crowd:R1,kata:[['Bouncer','Lima ratus tu aku punya!']]},
    {pada:-44.5,had:[-65,-39.9],looks:['bouncer2','bouncer1','bouncer2','bouncer1'],diri:[[-1.4,-51.5],[1.3,-52],[-.3,-53.4],[.9,-55]],takes:1.4,power:.8,block:.9,ally:1,crowd:R2,kata:[['Bouncer','Tutup jalan! Jangan bagi lepas!'],['Jai','Sempit ni. Jangan bagi diorang kepung.']]}],
   kata:[[-1,'Jai','Lompat je mana yang boleh!'],[-20,'Jai','Pagar tu tak tinggi. Panjat!',1],[-29,'Along','Dia belok kiri, bang!'],[-36,'Jai','Kaki kau laju jugak ya.']],habis:-61.5},
  lorong2:{cp:6,nama:'Jalan Petaling, pasar tutup',mula:[0,1],barang:{kayu:[[2,-29.5]],botol:[[-2.1,-50],[2.1,-68.5]]},
   temu:[{pada:-39,had:[-46.2,-17],looks:['bouncer1','bouncer2','bouncer1'],diri:[[-1.2,-43.4],[1.2,-43.4],[0,-44.6]],takes:1.4,power:.8,block:.9,ally:1,crowd:R1,kata:[['Jai','Dah dekat! Habiskan diorang!']]},
    {pada:-66,had:[-81,-59],looks:['samseng1','samseng2','samseng1','samseng2','samseng1'],diri:[[-2.4,-69.5],[2.4,-69],[-2.4,-72.5],[2.4,-73],[0,-76]],arms:['paip','kiu','kayu'],sorok:true,gelap:true,takes:1.3,power:.8,block:.8,ally:2,crowd:R2,kata:[['Samseng','Nak ke mana, abang?'],['Jai','Perangkap! Rapat belakang aku!']]}],
   kata:[[-6,'Along','Semua kedai tutup. Bagus, tak ada saksi.'],[-19.5,'Bouncer','Golek tong tu! Biar patah kaki diorang!',1],[-23,'Jai','Tong! Lompat!',1],[-47.5,'Jai','Mana dia? Senyap je ni.'],[-62,'Along','Bang, lampu tu kenapa kelip...']],habis:-78},
  lorong3:{cp:7,nama:'Lorong belakang hotel',mula:[0,1],barang:{kayu:[[2.1,-34.5]],botol:[[-2.1,-24],[2.2,-41]]},
   temu:[{pada:-20.5,had:[-31.1,-17.8],looks:['samseng2','bouncer2','samseng1','bouncer1'],diri:[[-1.2,-26.5],[1.1,-26.8],[-.2,-28.4],[1.6,-29]],arms:['kayu',null,'paip'],takes:1.35,power:.8,block:.9,ally:1,crowd:R2,kata:[['Samseng','Balik, budak. Ini bukan tempat korang.'],['Along','Kau tepi atau kau tidur.']]},
    {pada:-42.5,had:[-48.6,-31.9],kunci:38,looks:['bouncer1','samseng1','bouncer2','samseng2','bouncer1'],diri:[[-2.3,-34.6],[2.3,-35],[-2.3,-36.4],[2.3,-34.4],[-2.3,-35]],arms:[null,'paip',null,'kiu'],pecah:3,sorok:true,takes:1.35,power:.78,block:.9,ally:2,crowd:R2,kata:[['Jai','Dia kunci pagar. Bagi aku masa, aku pecahkan mangga ni!'],['Jai','Along, jaga belakang!']]}],
   kata:[[-5,'Jai','Nafas kau masih ada?'],[-7,'Along','Ada lagi. Abang?'],[-12,'Jai','Jangan tanya.'],[-33,'Along','Jalan mati tu, bang!']],habis:-51.2}},
 // babak pistol
 pistol:{peluru:6,isi:5,jarak:[2,1.85,1.7,1.6],nampak:.75,sakit:17,rehat:1.1},
 dataran:{cp:8,mula:[0,10.4],turun:{looks:['bouncer1','samseng1','bouncer2'],diri:[[7,3.6],[7.2,2.4],[7,1.2]],lari:[[4.9,3.9],[5.6,3],[2.6,3.2]],arms:[null,'paip'],takes:1.4,power:.75,block:.8,ally:1,crowd:R1}},
 // naik: masa dari dia berdiri sampai dia menembak. amaran: tanda sebelum tembakan. hala: m sesaat. lekat: jarak bidikan mula ditarik. picu: jarak garisan jadi hijau. Lepas joystick semasa hijau = baling
 botol:{cp:9,kena:6,sakit:15,naik:[3.6,2.9],kedua:1.7,amaran:1,lepas:1,tunduk:[1.2,1.9],terbang:.6,hala:3.8,lekat:1.7,picu:.8}};
const NAMA={5:'belakang kelab',6:'pasar malam tutup',7:'lorong belakang',8:'babak pistol',9:'baling botol'};export const namaCp=n=>NAMA[n];

const CSS=`#m2panduan{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.cut #m2panduan{visibility:hidden}
#m2bark{position:absolute;left:50%;top:24%;transform:translateX(-50%);width:min(43%,460px);text-align:center;font-weight:700;font-size:clamp(18px,5.2vmin,26px);line-height:1.15;color:#fff;text-shadow:0 0 4px #000,0 2px 3px #000,0 0 12px #000;text-wrap:balance;transition:opacity .2s}#m2bark b{color:#ffb347;margin-right:.35em}#m2bark:empty,.cut #m2bark{display:none}
#m2aksi{position:absolute;right:34px;bottom:46px;width:124px;height:124px;border-radius:50%;background:#e0a020;color:#140c06;font-weight:700;font-size:22px;padding:0;pointer-events:auto;box-shadow:inset 0 0 0 4px #0005,0 0 18px #0008;touch-action:none}#m2aksi.on{transform:scale(.93);filter:brightness(1.25)}#m2aksi.lemah{background:#4a2c20;color:#e6d6ac}#m2aksi[hidden]{display:none}
.cut #m2aksi{display:none!important}#stage.aksi #act,#stage.dtr #act,#stage.mis.mis2.aksi:not(.cut):not(.pej) #ord:not([hidden]),#stage.mis.mis2.dtr:not(.cut):not(.pej) #ord:not([hidden]){display:none!important}#stage.dtr.lwn:not(.aksi) #act{display:block!important}
#m2hala{position:absolute;right:26px;bottom:30px;width:140px;height:140px;border-radius:50%;border:3px solid #ffc227;background:#0006;pointer-events:auto;touch-action:none;transition:border-color .16s,box-shadow .2s}#m2hala b{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px;border-radius:50%;background:#ffc227;pointer-events:none;transition:background .16s,transform .16s cubic-bezier(.2,.8,.3,1)}#m2hala.pegang b{transition:background .16s}#m2hala i{position:absolute;left:-20px;right:-20px;bottom:100%;margin-bottom:6px;text-align:center;font-style:normal;font-weight:700;font-size:16px;color:#fff;text-shadow:0 0 4px #000,0 1px 3px #000;pointer-events:none}#m2hala.sedia{border-color:#55e23c;box-shadow:0 0 20px #55e23c88}#m2hala.sedia b{background:#55e23c}#m2hala.sedia i{color:#8dff78;font-size:20px}#m2hala[hidden],.cut #m2hala{display:none!important}
#m2lihat{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;align-items:center;gap:9px;height:36px;padding:0 14px;background:#0c0908d0;font-weight:700;font-size:18px;white-space:nowrap}#m2lihat[hidden],.cut #m2lihat{display:none!important}#m2lihat i{width:13px;height:13px;border-radius:50%;background:#5d7a94}#m2lihat.nampak{background:#8d1712e8;color:#fff}#m2lihat.nampak i{background:#ffd34a}#m2lihat span{display:flex;gap:3px}#m2lihat s{width:6px;height:15px;background:#d8a040;border-radius:2px 2px 0 0}#m2lihat s.k{background:#4a3a2a}
#m2gelap{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,#0000 42%,#020308d8 100%);opacity:0;transition:opacity .35s}
#m2kena{position:absolute;inset:0;background:radial-gradient(ellipse at center,#0000 45%,#a01008b0 100%);opacity:0}`;

export function kejar(h){
 const {scene,cam,cm,player,mates,rivals,items,snd,say,gang,buffer,inp,area:_a,T:at,puts,set,goTo,act,arm,dress,foe,hide,give,door,run,fadeTo,to,plan,atur,F,song,MISI2,ang,stage,root,mob}=h;const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{clamp,damp,lerp}=THREE.MathUtils,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},wrap=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
 {const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const d=document.createElement('div');d.innerHTML='<div id="m2gelap"></div><div id="m2kena"></div><div id="m2bark" aria-live="polite"></div><div id="m2lihat" hidden><i></i><b></b><span></span></div>';root.prepend(...d.children);const b=document.createElement('button');b.id='m2aksi';b.hidden=true;const j=document.createElement('div');j.id='m2hala';j.hidden=true;j.innerHTML='<i>Hala</i><b></b>';root.append(b,j)}
 const btn=$('m2aksi'),halaEl=$('m2hala'),barkEl=$('m2bark'),chip=$('m2lihat'),gelap=$('m2gelap'),merah=$('m2kena');let cp=0,D=null,TT=null,temu=0,lawan=null,kIdx=0,barks=[],barkT=0,label='',tL=0,kunci=null,semak=0,tong=[],tongT=0,luka=0,lastBtn='',padamT=0,awal=0;
 const jai=()=>h.hero()[1],kai=()=>h.hero()[2],bos=()=>h.hero()[3],ahli2=()=>h.hero()[4],trio=()=>h.hero().slice(0,3);

 // ---------- sarikata pendek semasa bermain
 const kata=(n,t,d)=>barks.push([n,t,d||Math.max(1.9,t.length*.062)]);
 const bersih=()=>{barks=[];barkT=0;barkEl.textContent=''};
 function barkTick(dt){barkT-=dt;if(barkT>0)return;const b=barks.shift();if(!b){if(barkEl.textContent)barkEl.textContent='';barkT=0;return}barkEl.innerHTML='<b></b><span></span>';barkEl.firstChild.textContent=b[0]+':';barkEl.lastChild.textContent=b[1];barkT=b[2]}
 const tulis=s=>{if(s!==lastBtn){lastBtn=s;mob.innerHTML=s}};
 const butang=(t,lemah)=>{const k=(t||'')+(lemah?'-':'');if(k===label)return;label=k;btn.hidden=!t;btn.textContent=t||'';btn.classList.toggle('lemah',!!lemah);stage.classList.toggle('aksi',!!t)};

 // ---------- joystick kanan: halakan botol. Paksi ikut stage, yang dipusing bila phone menegak
 const hala={id:null,x:0,y:0},tombol=halaEl.lastChild;
 const halaSet=(x,y)=>{const R=52,l=Math.hypot(x,y),k=l>R?R/l:1;hala.x=x*k/R;hala.y=y*k/R;halaEl.classList.toggle('pegang',hala.id!==null);tombol.style.transform=`translate(${x*k}px,${y*k}px)`},halaLepas=()=>{hala.id=null;halaSet(0,0)};
 // warna joystick ikut garisan: hijau = lepaskan sekarang
 const halaSedia=h=>{halaEl.classList.toggle('sedia',!!h);halaEl.firstChild.textContent=h?'LEPAS!':'Hala'};
 const halaDari=e=>{const q=halaEl.getBoundingClientRect(),x=e.clientX-q.left-q.width/2,y=e.clientY-q.top-q.height/2;const r=stage.getBoundingClientRect(),pusing=stage.offsetWidth>stage.offsetHeight!==r.width>r.height;pusing?halaSet(y,-x):halaSet(x,y)};
 halaEl.addEventListener('pointerdown',e=>{if(hala.id!==null)return;e.preventDefault();hala.id=e.pointerId;try{halaEl.setPointerCapture(e.pointerId)}catch{}halaDari(e)});halaEl.addEventListener('pointermove',e=>{if(e.pointerId===hala.id)halaDari(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])halaEl.addEventListener(n,e=>{if(e.pointerId===hala.id)halaLepas()});
 const pegangBotol=()=>!!(P&&P.fasa==='botol'&&player.item?.nama==='botol'&&player.item.mine);
 // ---------- lompat dan panjat. Semasa itu badan digerakkan di sini, dinding tidak menahan
 const hadapan=o=>TT?.rintang?.find(r=>r.z<o.pos.z-.05); // halangan seterusnya di depan orang ini
 function mulaLoncat(o,r){if(o.loncat||o.st!=='move'&&o.st!=='block'&&o.st!=='taunt')return false;o.stopOne();o.pose=null;const naik=r?.jenis==='panjat',yaw=r?PI:o.yaw;let jauh=2.7;if(r&&!naik)jauh=Math.max(2.5,o.pos.z-(r.z-r.d-.62));
  const L=o.loncat={r,naik,yaw,t:0,k:0,x:o.pos.x,z:o.pos.z,dx:Math.sin(yaw)*jauh,dz:Math.cos(yaw)*jauh,T:.84};if(naik){L.T=1.35;L.T2=.62;L.z1=r.z+.40}o.walls=r?()=>{}:F.walls;o.force('getup');o.play(naik?'panjat':'lompat',naik?1.55:1.28,0);o.v.set(0,0,0);o.kb.set(0,0,0);o.yaw=yaw;o.pos.y=.06;snd.play(naik?'gr':'wh',.9,o.pos);return true}
 function tamatLoncat(o,jalan=true){const L=o.loncat;o.loncat=null;delete o.walls;o.pos.y=0;o.stopOne();o.force('move');if(jalan)o.v.set(Math.sin(L.yaw)*3.6,0,Math.cos(L.yaw)*3.6);o.inv=Math.max(o.inv,.15)}
 function loncatTick(o,dt){const L=o.loncat;if(!L)return;if(o.st!=='getup'){o.loncat=null;delete o.walls;o.pos.y=0;return}L.t+=dt;o.sT=0;o.yaw=L.yaw;
  if(L.naik){if(!L.k){const k=L.t/L.T;o.pos.x=L.x;o.pos.z=lerp(L.z,L.z1,ease(k*5));o.pos.y=.06+ease(k)*1.5;if(L.bunyi!==(k*3|0)){L.bunyi=k*3|0;snd.play('tn',.28,o.pos,1.7)}if(k>=1){L.k=1;L.t=0;o.play('lompat',1,.42)}return}
   const k=Math.min(1,L.t/L.T2);o.pos.z=lerp(L.z1,L.r.z-.85,k);o.pos.y=Math.max(.06,1.56+k*1.15-2.7*k*k);if(k>=1){snd.play('dp',.55,o.pos);snd.play('ft',1,o.pos);tamatLoncat(o)}return}
  const k=Math.min(1,L.t/L.T);if(L.r){o.pos.x=L.x;o.pos.z=L.z+L.dz*k}else{o.pos.x+=L.dx*dt/L.T;o.pos.z+=L.dz*dt/L.T;const c=area.hit(o.pos.x,o.pos.z,.45,.06);if(c){o.pos.x+=c.nx*c.depth;o.pos.z+=c.nz*c.depth}}
  o.pos.y=.06+(L.r?.16:.05)*Math.sin(PI*k);if(k>=1){snd.play('ft',1.1,o.pos);snd.play('dp',.25,o.pos);tamatLoncat(o)}}
 const dekat=(o,m=1.55)=>{const r=hadapan(o);return r&&o.pos.z-r.z-r.d<m?r:null};

 // ---------- satu lorong
 function siapkan(i){temu=i;lawan=null;const c=D.temu[i];h.wave=cp;if(!c){return}for(const e of h.arms())hide(e);h.sifarAlly();rivals.forEach((o,k)=>{const n=c.looks[k];puts(o,n?c.diri[k]:[0,40],0,false);if(!n)return;dress(o,n);o.man.visible=!c.sorok&&!(c.pecah&&k>=c.pecah);o.yaw=c.sorok?-Math.sign(c.diri[k][0])*PI/2:0;o.diam=true;o.vs=null;if(!c.sorok&&c.arms?.[k])senjata(o,c.arms[k])})}
 const senjata=(o,n)=>{const i=h.arms().findIndex(e=>e.nama===n&&!e.by&&e.st==='simpan');if(i>=0)arm(o,i)};
 function serbu(){const c=D.temu[temu];lawan=c;h.cfg=c;atur(c);h.sifarAlly();for(const[n,t]of c.kata)kata(n,t);rivals.forEach((o,k)=>{if(!c.looks[k]||c.pecah&&k>=c.pecah)return;if(c.sorok)muncul(o,k,c)
   ;o.diam=false;o.ai=null;o.yaw=o.to(player);o.vs=null});h.director.reset([.2,.8]);if(c.gelap){padamT=1.1;snd.play('wk',.7);snd.play('tn',.6)}else snd.play('wd',.7);if(c.kunci){kunci={k:0,T:c.kunci,kata:0};barks.length=Math.min(barks.length,2)}}
 function muncul(o,k,c){const p=c.diri[k];set(o,p,o.to(player));o.man.visible=true;o.seen=false;if(c.arms?.[k])senjata(o,c.arms[k]);snd.play('wd',.6,o.pos)}
 function menang(){const c=lawan;lawan=null;h.cfg=null;for(const o of trio()){o.release();o.hp=Math.min(100,Math.max(1,o.hp)+(o.isP?KEJAR.pulih:70))}semak=temu+1;snd.play('wd',.4);if(!kunci)kata('Jai',['Jalan! Jangan berhenti!','Bersih. Lari, Along!','Tinggalkan diorang. Kejar!'][Math.random()*3|0]);if(!D.temu[semak])temu=semak}
 function mula(n,baru){h.masuk();bersih();buang();cp=n;h.wave=n;kunci=null;lawan=null;h.cfg=null;luka=0;padamT=0;MOVE.run=n<8?KEJAR.lari:KEJAR.lariDataran;for(const o of h.hero()){o.diam=o.hantu=false;delete o.walls;o.loncat=null;o.sorokT=0}
  if(baru){for(const o of trio())o.hp=100;player.rage=0}if(n>=8){mulaDataran(n);return}
  const nama=Object.keys(KEJAR.tempat).find(k=>KEJAR.tempat[k].cp===n);D=KEJAR.tempat[nama];if(h.place!==nama)to(nama);TT=h.tempat;if(!baru||h.cpLama!==n)semak=0;h.cpLama=n;if(TT.doors.pagar){door('pagar',0);TT.doors.pagar.k=0}
  const z=semak?D.temu[semak-1].had[0]+1.6:D.mula[1];trio().forEach((o,i)=>{const hp=o.hp;puts(o,[[0,z],[-1.2,z+.9],[1.2,z+1.1]][i],PI);o.hp=Math.max(hp,o.isP?55:70)});for(const o of[bos(),ahli2()])puts(o,[0,30],0,false);
  // selepas RETRY di tengah lorong, mula selepas halangan orang yang sudah selesai. Halangan pagar masih di depan
  siapkan(semak);h.lantai(D.barang);kIdx=D.kata.findIndex(k=>k[0]<z);if(kIdx<0)kIdx=D.kata.length;tongT=0;
  plan(false);cm.yaw=0;cm.rate=0;h.mulaMain('lari');song.set([3200,.3,'kejar']);tulis('<b>Kejar taukeh</b>');say(D.nama,1.8);
  if(!semak){const b=bos();dress(b,'tauke');puts(b,[.4,-6.5],PI);b.hantu=true}}
 // semua yang tamat bersama satu segmen
 function buang(){for(const t of tong){scene.remove(t.g)}tong=[];butang('');chip.hidden=true;gelap.style.opacity=0;merah.style.opacity=0;stage.classList.remove('dtr','lwn');if(TT)TT.padam=null;pistol.visible=kilat.visible=jejak.visible=pisau.visible=false;for(const b of botol)hide(b.e);botol=[];halaEl.hidden=true;halaLepas();pandu2.tutup();if(player.item?.mine&&h.place==='dataran')hide(player.item)}

 // ---------- tong yang digolekkan
 function golek(dt){const g=TT.golek;if(!g)return;const pz=player.pos.z;if(!lawan&&temu===0&&pz<g.ke&&pz>g.dari+5.5){tongT-=dt;if(tongT<=0){tongT=2.35;const src=items.list.find(e=>e.kind==='tong').g.children;const lubang=Math.random()*4|0,penuh=tong.n%3===2;tong.n=(tong.n||0)+1;[-1.95,-.65,.65,1.95].forEach((x,i)=>{if(!penuh&&(i===lubang||i===(lubang+1)%4))return;const q=new THREE.Group;for(const m of src){const c=new THREE.Mesh(m.geometry,m.material);c.frustumCulled=false;c.renderOrder=m.renderOrder;c.rotation.z=PI/2;c.scale.set(1.12,1.25,1.12);q.add(c)}q.position.set(x+rnd(-.12,.12),.31,Math.max(g.dari+1.2,pz-17));scene.add(q);tong.push({g:q,v:rnd(4.9,5.5),b:0})});snd.play('tn',.8,{x:0,z:pz-9})}}
  for(let i=tong.length;i--;){const t=tong[i],p=t.g.position;p.z+=t.v*dt;t.g.rotation.x+=t.v*dt/.29;t.b-=dt;if(t.b<0){t.b=.42;snd.play('tn',.22,p,.8)}
   for(const o of trio()){if(o.down||o.inv>0||o.loncat)continue;const dz=o.pos.z-p.z;if(!o.isP&&dz>0&&dz<1.9&&Math.abs(o.pos.x-p.x)<.7&&o.st==='move'){mulaLoncat(o);continue}if(Math.abs(o.pos.x-p.x)<.56&&Math.abs(dz)<.46){o.hp=Math.max(o.isP?0:20,o.hp-(o.isP?11:4));o.fall(null,'falls');o.kb.set(0,0,2.4);o.inv=1.4;snd.play('ph',1,o.pos);snd.play('tn',.8,o.pos);if(o.isP){say('Lompat!',.8);luka=1}}}
   if(p.z>g.ke+1.6||p.z>pz+9){scene.remove(t.g);tong.splice(i,1)}}}

 // ---------- butang konteks
 let tiadaT=0;const boleh=()=>player.st==='move'&&!player.loncat;
 function aksi(){if(h.st==='lari'){if(lawan||!boleh())return false;const r=dekat(player,1.75);if(r&&Math.cos(player.yaw-PI)<.2)player.yaw=PI;return mulaLoncat(player,r||null)}if(h.st==='tembak')return baling();return false}
 btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.classList.add('on');aksi()});for(const n of['pointerup','pointercancel','pointerleave'])btn.addEventListener(n,()=>btn.classList.remove('on'));btn.addEventListener('click',e=>{if(!e.detail)aksi()});

 function lariTick(dt){const z=player.pos.z;
  while(kIdx<D.kata.length&&z<D.kata[kIdx][0]){const[,n,t,penting]=D.kata[kIdx++];if(penting)barks.length=0;if(penting||barks.length<2)kata(n,t)}
  const c=D.temu[temu];if(c&&!lawan&&z<c.pada&&!player.loncat&&temu>=semak)serbu();
  if(lawan){const[z0,z1]=lawan.had;for(const o of[player,...mates,...rivals])if(o.man.visible&&!o.hantu&&!o.loncat){if(o.pos.z<z0+.5)o.pos.z=z0+.5;if(o.rival&&o.pos.z>z1-.4)o.pos.z=z1-.4}
   const l=lawan.looks.length,n=rivals.slice(0,l).filter(o=>o.hp<=0).length;
   if(kunci)mangga(dt,n,l);else{tulis(`Bouncer menghalang: <b>${n}/${l}</b>`);if(n>=l)menang()}
   butang('')}
  else{for(const o of rivals)if(o.diam&&o.hp<=0)o.diam=false;tulis('<b>Kejar taukeh</b>');const r=dekat(player,1.9);if(boleh()||player.loncat)butang(r?r.jenis==='panjat'?'PANJAT':'LOMPAT':'LOMPAT',!r)
   // pergi ke halangan seterusnya: sediakan orang yang menunggu di situ
   if(semak>temu&&D.temu[semak]&&z<D.temu[semak-1].had[0]-1.2)siapkan(semak);
   if(buffer.length){buffer.length=0;aksi()}}
  golek(dt);if(padamT>0){padamT-=dt;const k=padamT;TT.padam=()=>k>.25?.05:Math.random()<.5?.1:1;if(padamT<=0)TT.padam=null}
  const b=bos();if(b.hantu&&(b.pos.z<z-24||b.pos.z<-25)){b.man.visible=false;b.hantu=false}
  if(!lawan&&z<D.habis&&!D.temu[semak]&&!player.loncat)h.tamatTempat(cp)}
 // Jai memecahkan mangga sementara Along dan Kai menahan
 function mangga(dt,n,l){const J=jai(),c=lawan,kacau=rivals.some(o=>o.man.visible&&o.hp>0&&!o.down&&o.dist(J)<1.5),siap=J.pos.z<-47.4&&Math.abs(J.pos.x-.3)<.7;
  if(kunci.k<1&&siap&&!kacau){kunci.k=Math.min(1,kunci.k+dt/kunci.T);if((kunci.b=(kunci.b||0)-dt)<0){kunci.b=.75;snd.play('tn',.4,J.pos,1.4)}}
  if(!kunci.dua&&(kunci.k>.42||n>=c.pecah&&kunci.k>.18)){kunci.dua=1;kata('Along','Ada lagi datang!');rivals.forEach((o,k)=>{if(k>=c.pecah&&c.looks[k]){muncul(o,k,c);o.diam=false;o.ai=null;o.vs=null}})}
  for(const[k,i,t]of[[.25,1,'Mangga ni degil betul!'],[.62,2,'Sikit lagi! Tahan diorang!'],[1,3,'Siap! Masuk, masuk!']])if(kunci.k>=k&&kunci.kata<i){kunci.kata=i;kata('Jai',t)}
  if(kunci.k>=1&&!kunci.buka){kunci.buka=1;door('pagar',1,true);snd.play('tn',1,J.pos);snd.play('wk',1,J.pos)}
  tulis(kunci.k<1?`Tahan mereka. Mangga: <b>${kunci.k*100|0}%</b>`:`Habiskan mereka: <b>${n}/${l}</b>`);if(n>=l&&kunci.k<1&&!kunci.tolong){kunci.tolong=1;kunci.T*=.35;kata('Jai','Bersih? Bagus. Sekejap lagi.')}
  if(n>=l&&kunci.k>=1){kunci=null;menang();plan(false)}}

 // ---------- dipanggil oleh setiap Fighter.update semasa bermain (selepas AI memilih)
 function pandu(o,c,dt){
  if(o.hantu||o.diam){c.x=c.z=0;c.block=false;c.face=null;o.guard=Math.min(o.guard,0);if(o.hantu&&h.st==='lari'&&!o.loncat){c.z=-1;const r=dekat(o,1.2);if(r)mulaLoncat(o,r)}return}
  if(o.isP){if(h.st==='tembak')sorokP(o,c,dt);return}if(!o.mate)return;
  if(h.st==='lari'){const r=hadapan(o);
   if(r&&player.pos.z<r.z&&!(player.loncat)||r&&player.loncat?.r===r&&player.loncat.k){ // Along sudah lepas halangan: ikut
    const d=o.pos.z-r.z-r.d;c.face=null;c.block=false;if(d<1.45)mulaLoncat(o,r);else{c.x=clamp((clamp(o.pos.x,-1.9,1.9)-o.pos.x)*.5,-.4,.4);c.z=-1}if(d>14)o.pos.z=r.z+r.d+9;return}
   if(kunci&&o===jai()){const x=.3-o.pos.x,z=-47.75-o.pos.z,l=Math.hypot(x,z);c.block=false;if(l>.3){if(o.st==='taunt'){o.stopOne();o.pose=null;o.force('move')}c.x=x/l;c.z=z/l;c.face=null}else{c.x=c.z=0;c.face=PI;if(kunci.k<1&&o.st==='move')act(o,'pintu',{from:.3,rate:1.2,loop:true});if(kunci.k>=1&&o.pose){o.pose=null;o.stopOne();o.force('move')}}gaya(o);return}
   if(o.pose){o.pose=null;o.stopOne();if(o.st==='taunt')o.force('move')}return}
  if(h.st==='tembak')sorokM(o,c,dt)}
 const gaya=o=>{const P=o.pose;if(P&&o.st==='taunt'){o.sT=Math.min(o.sT,4);const a=o.one;if(P.loop&&a&&a.time>=a.getClip().duration-.05)o.play(P.clip,P.rate,P.from)}};
 const bangun=o=>{if(o.pose){o.pose=null;if(o.st==='taunt'){o.stopOne();o.force('move')}}};

 // ====================================================================== babak pistol
 let P=null,botol=[],kw=0,bk=0,camP=V(),camL=V(),camF=50,ada=false;const BUMBUNG=6.4,ZB=-13.75;
 const gm=(w,H,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,H,d),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);return m};
 const pistol=new THREE.Group;pistol.add(gm(.035,.05,.2,0x5c5f66,0,.035,.09),gm(.045,.055,.07,0x3c3e44,0,.03,.02),gm(.034,.11,.045,0x2c1a10,0,-.035,-.02));const pisau=new THREE.Group;pisau.add(gm(.012,.032,.2,0xb8bcc4,0,0,.13),gm(.026,.036,.1,0x20140c,0,0,-.01));
 const tekS=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,32);x.fillStyle='#fff';for(let i=0;i<9;i++){x.rotate(PI*2/9);x.beginPath();x.moveTo(-4,0);x.lineTo(0,i%2?-30:-18);x.lineTo(4,0);x.fill()}return new THREE.CanvasTexture(c)})();
 const add=(o,s)=>new THREE.Sprite(new THREE.SpriteMaterial({map:tekS,color:o,blending:THREE.AdditiveBlending,depthWrite:false})),kilat=add(0xffc060);kilat.scale.setScalar(1.3);kilat.renderOrder=7;const percik=[0,1,2].map(()=>{const s=add(0xffd9a0);s.renderOrder=7;s.visible=false;s.t=0;scene.add(s);return s});
 const jejak=new THREE.Mesh(new THREE.BoxGeometry(.02,.02,1),new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));jejak.renderOrder=6;for(const m of[pistol,pisau,kilat,jejak]){m.visible=false;scene.add(m)}
 // bulatan bidikan dan lengkung botol
 const pandu2=panduan(THREE,cam,stage,root);
 const zon=(x,z,m=0)=>TT.sorok.findIndex(s=>Math.abs(x-s.x)<s.w+m&&Math.abs(z-s.z)<s.d+m);
 function mulaDataran(n){D=null;if(h.place!=='dataran')to('dataran');TT=h.tempat;const b=n===9;h.cpLama=n;trio().forEach((o,i)=>{const hp=o.hp;puts(o,b?[[3,-7.3],[-2.2,-7.2],[-3.1,-7]][i]:[[0,10.5],[-1.4,10.7],[1.3,10.8]][i],PI);o.hp=Math.max(hp,o.isP?70:70)});rivals.forEach(o=>puts(o,[0,30],0,false));puts(ahli2(),[0,30],0,false);const B=bos();dress(B,'tauke');puts(B,[.6,ZB],0);B.hantu=true;B.walls=()=>{};B.pos.y=BUMBUNG;for(const m of B.mesh)m[2].visible=false;
  P={fasa:b?'botol':'pistol',baris:b?4:0,s:'rehat',t:b?1.2:2,peluru:KEJAR.pistol.peluru,lihat:0,dedah:0,naik:1,x:.6,kena:0,hala:{x:0,y:0,k:0},turun:b?2:0,gelap:1,laluan:0};pistol.visible=true;for(const e of h.arms())hide(e);h.lantai({});if(!b)TT.peti;plan(false);stage.classList.add('dtr');chip.hidden=false;kw=0;ada=false;cm.yaw=0;
  h.mulaMain('tembak');song.set([1500,.24,'kejar']);tulis(b?'Baling botol pada taukeh':'<b>Rapat masa dia isi peluru</b>');if(b)kata('Jai','Ambil botol dalam peti tu. Dia bangun, kau baling!');else kata('Jai','Duduk dalam gelap. Kira peluru dia.')}
 const nyala=()=>P.turun!==1; // taukeh berhenti menembak semasa orangnya turun
 function sorokP(o,c,dt){const m=Math.hypot(c.x,c.z);if(P.turun===1){bangun(o);return}c.block=false;const bt=pegangBotol(),z=zon(o.pos.x,o.pos.z,.1)>=0,bidik=bt&&hala.id!==null;bangun(o);o.cangkung=z||bidik||m<.75||o.st==='throw'?1:CANGKUNG.buru;if(bidik){c.x*=.45;c.z*=.45;c.face=Math.atan2(P.hala.x-o.pos.x,ZB-o.pos.z);o.sorokT=0;return}if(z&&m>CANGKUNG.zon){c.x*=CANGKUNG.zon/m;c.z*=CANGKUNG.zon/m}if(m<.12&&z&&o.st==='move'){o.sorokT=(o.sorokT||0)+dt;if(o.sorokT>.22)c.face=PI}else o.sorokT=0}
 function sorokM(o,c,dt){if(P.turun===1){bangun(o);return}const i=o===jai()?0:1,s=TT.sorok[Math.min(P.baris,P.baris===4&&player.pos.x<0?4:P.baris)],q=P.baris===4&&player.pos.x<0?TT.sorok[4]:P.baris===4?TT.sorok[5]:s,tx=q.x+(P.baris===4?[-.55,.55]:[-1.15,1.15])[i],tz=q.z+[.1,.25][i],x=tx-o.pos.x,z=tz-o.pos.z,l=Math.hypot(x,z);c.block=false;o.cangkung=l>1.6?CANGKUNG.buru:1;
  if(l>.45&&!(o.st==='throw')){bangun(o);c.face=null;if(o.st==='move'){c.x=x/l;c.z=z/l;const k=area.hit(o.pos.x+c.x*.6,o.pos.z+c.z*.6,.45);if(k){const g=c.x*-k.nz+c.z*k.nx>=0?1:-1;c.x=-k.nz*g;c.z=k.nx*g}o.macet=(o.macet||0)+dt;if(o.macet>6){set(o,[tx,tz],PI);o.macet=0}}}else{o.macet=0;c.x=c.z=0;c.face=PI;if(o.st==='move'&&!o.item)act(o,'jongkok',{loop:true});gaya(o)}}
 const tangan=(o,v)=>v.setFromMatrixPosition(o.b.R_Hand.matrixWorld);
 function letup(ke){const B=bos(),a=tangan(B,V()),d=ke.clone().sub(a),l=d.length();a.addScaledVector(d.normalize(),.25);kilat.position.copy(a);kilat.visible=jejak.visible=true;kilat.material.rotation=Math.random()*6;P.kilat=.07;jejak.position.copy(a).addScaledVector(d,l/2);jejak.scale.z=l;jejak.lookAt(ke);song.letup?.(1);B.life.knock(V(0,0,-1),1.4);const s=percik.find(s=>!s.visible)||percik[0];s.visible=true;s.t=.12;s.position.copy(ke);s.scale.setScalar(.5)}
 function tembak(){const p=player,buka=P.lihat>=KEJAR.pistol.nampak||P.dedah>0;P.peluru--;if(buka&&!p.down&&p.inv<=0){const q=V(p.pos.x,1.1,p.pos.z);letup(q);p.hp=Math.max(0,p.hp-(P.fasa==='botol'?KEJAR.botol.sakit:KEJAR.pistol.sakit));p.guard=3;luka=1;snd.play('ph',1.1,p.pos);const d=V(p.pos.x-bos().pos.x,0,p.pos.z-ZB).normalize();p.life.knock(d,3.4,true);p.jolt.copy(d).multiplyScalar(1.4);if(p.hp<=0){bangun(p);p.fall(null,'fallb');p.yaw=PI}else{say('Kena tembak!',.7);if(p.st==='move'){p.force('hit',{len:.28,face:p.yaw,side:'front'});p.play('hith',1.2)}}try{navigator.vibrate?.(60)}catch{}}
  else{const i=P.lihat>.15?-1:zon(p.pos.x,p.pos.z,.1),s=i>=0?TT.sorok[i]:null,q=s?V(clamp(p.pos.x+rnd(-1.2,1.2),s.x-s.w,s.x+s.w),rnd(.3,1),s.z-s.d-.35):V(p.pos.x+rnd(-.9,.9),.05,p.pos.z-rnd(.3,1));letup(q);snd.play(Math.random()<.5?'wk':'tn',.7,q);if(s&&Math.random()<.22&&!barks.length)kata('Taukeh',['Mana korang? Keluar!','Aku nampak bayang kau!','Ingat gelap boleh selamat?'][Math.random()*3|0])}}
 function sasaran(){const p=player;return P.lihat>.1||P.dedah>0?V(p.pos.x,1.2,p.pos.z):V(P.cari=damp(P.cari??p.pos.x,p.pos.x+Math.sin(h.t*1.3)*3,1.5,.016),.4,p.pos.z-1)}
 function turun(){const c=KEJAR.dataran.turun;P.turun=1;lawan=c;h.cfg=c;atur(c);h.sifarAlly();bersih();kata('Taukeh','Turun! Cari diorang dalam gelap tu!');kata('Jai','Dia takut kena orang sendiri. Lawan sekarang!');for(const e of h.arms())hide(e);rivals.forEach((o,k)=>{if(!c.looks[k]){o.man.visible=false;return}puts(o,c.diri[k],-PI/2);dress(o,c.looks[k]);o.diam=false;o.vs=null;if(c.arms[k])senjata(o,c.arms[k])});snd.play('wk',1);for(const o of trio())bangun(o);h.director.reset([.4,1])}
 function tembakTick(dt){const p=player,B=bos(),K=KEJAR.pistol,z=zon(p.pos.x,p.pos.z,.1);P.dedah=Math.max(0,P.dedah-dt);const gel=z>=0&&P.dedah<=0&&!(pegangBotol()&&hala.id!==null);P.gelap=gel;
  if(P.turun===1){const l=lawan.looks.length,n=rivals.slice(0,l).filter(o=>o.hp<=0).length;tulis(`Orang taukeh: <b>${n}/${l}</b>`);butang('');P.lihat=0;P.naik=1;if(n>=l){P.turun=2;lawan=null;h.cfg=null;p.release();for(const o of trio())o.hp=Math.min(100,o.hp+(o.isP?KEJAR.pulih:40));P.s='rehat';P.t=2.4;P.peluru=K.peluru;kata('Taukeh','Tak guna! Semua tak guna!');kata('Jai','Balik dalam gelap! Dia nak tembak balik!');tulis('<b>Rapat masa dia isi peluru</b>')}return}
  P.lihat=clamp(P.lihat+(gel?-dt*2.2:dt),0,1.2);if(z>P.baris&&z<4||z>=4&&P.baris<4){P.baris=Math.max(P.baris,Math.min(z,4));if(P.baris===2&&!P.turun){turun();return}if(P.baris===4&&P.fasa==='pistol'){h.tamatTempat(8);return}if(barks.length<1)kata('Jai',['','Bagus. Tunggu dia habis peluru lagi.','','Dua lagi, Along. Peti botol depan tu.'][P.baris]||'Rapat lagi.')}
  if(buffer.length){buffer.length=0;aksi()}if(!p.down&&p.hp>0)P.fasa==='pistol'?pistolTick(dt,K,B):botolTick(dt,B);
  B.pos.x=damp(B.pos.x,P.x,3,dt);B.pos.z=ZB;B.pos.y=damp(B.pos.y,P.naik?BUMBUNG:BUMBUNG-.95,9,dt);B.yaw=Math.atan2(p.pos.x-B.pos.x,p.pos.z-B.pos.z)}
 function pistolTick(dt,K,B){P.t-=dt;P.naik=1;if(P.s==='rehat'){if(P.t<=0){P.s='bidik';P.t=K.jarak[Math.min(P.baris,3)]}}
  else if(P.s==='bidik'){if(P.t<=0){tembak();P.t=K.jarak[Math.min(P.baris,3)]*rnd(.9,1.1);if(P.peluru<=0){P.s='isi';P.t=K.isi;song.letup?.(0);say('DIA ISI PELURU: GERAK!',1.8);if(!P.kiri++||Math.random()<.4)kata('Jai','Habis! Gerak sekarang!',1.6)}}}
  else if(P.t<=0){P.s='rehat';P.t=K.rehat;P.peluru=K.peluru;P.x=rnd(-2.6,2.8);snd.play('tn',.5,null,1.8);if(Math.random()<.5&&!barks.length)kata('Taukeh',['Dah penuh balik! Siapa nak dulu?','Mari! Mari dekat lagi!'][Math.random()*2|0])}
  butang('')}
 function botolTick(dt,B){const K=KEJAR.botol;P.t-=dt;const susah=P.kena>=3;
  if(P.s==='rehat'){P.naik=0;if(P.t<=0){P.s='bidik';P.naik=1;P.t=K.naik[susah?1:0];P.baki=susah?2:1;if(susah)P.x=[-2.6,.6,3].filter(x=>Math.abs(x-P.x)>1)[Math.random()*2|0]}}
  else if(P.s==='bidik'){if(P.t<=0){tembak();P.baki--;P.t=P.baki>0&&P.peluru>0?K.kedua:K.lepas;if(P.baki<=0||P.peluru<=0)P.s='lepas'}}
  else if(P.t<=0&&!botol.some(b=>b.ok)&&player.st!=='throw'){P.s='rehat';P.t=P.peluru<=0?(P.peluru=6,say('Dia isi peluru',1),3):rnd(...K.tunduk)} // tunggu botol yang sedang terbang
  const i=zon(player.pos.x,player.pos.z,.15),ada=pegangBotol();butang(!ada&&i>=4&&!player.item&&player.st!=='throw'?'AMBIL':'');bidik(dt,ada);
  tulis(`Kena taukeh: <b>${P.kena}/${K.kena}</b>`+(P.kena>1?'':ada?'<br>Hijau: lepas dan baling':'<br>Ambil botol dalam peti'));
  P.jaiT=(P.jaiT??4)-dt;if(P.jaiT<0&&!botol.length&&P.naik){P.jaiT=rnd(5,9);const o=jai();if(o.st==='taunt'||o.st==='move')lontar(o,true)}}
 // bidikan bergerak ikut joystick, ditarik bila dah dekat, dan botol dibaling sendiri
 function bidik(dt,ada){const K=KEJAR.botol,B=bos(),siap=ada&&player.st!=='throw'&&!player.down&&player.hp>0;halaEl.hidden=!siap;if(!siap){P.hala.on=P.hala.hijau=false;halaSedia(false);if(hala.id!==null&&!ada)halaLepas();return}
  const H=P.hala,bx=B.pos.x,by=BUMBUNG+1.15,on=hala.id!==null,m=Math.hypot(hala.x,hala.y);let d=Math.hypot(H.x-bx,H.y-by);const w=P.naik?tarikan(d,K.lekat):0,v=on&&m>.08?K.hala*Math.min(1,m*m+.15)*(1-.45*w)/m:0;H.vx=damp(H.vx||0,hala.x*v,16,dt);H.vy=damp(H.vy||0,-hala.y*v,16,dt);if(on){H.x+=H.vx*dt;H.y+=H.vy*dt;const k=1-Math.exp(-4.5*w*dt);H.x+=(bx-H.x)*k;H.y+=(by-H.y)*k}else H.vx=H.vy=0;H.x=clamp(H.x,-5.5,5.5);H.y=clamp(H.y,BUMBUNG-1.4,BUMBUNG+1.9);d=Math.hypot(H.x-bx,H.y-by);
  const kena=on&&P.naik&&B.pos.y>BUMBUNG-.3&&d<K.picu*(H.hijau?1.18:1),lepas=!on&&H.on&&H.k>0;H.k=kena?.16:on?Math.max(0,H.k-dt):0;H.on=on;H.hijau=kena;halaSedia(kena);pandu2.hala({dari:tangan(player,V()),ke:V(H.x,H.y,ZB+.3),naik:.9,dekat:P.naik?tarikan(d,3.4):0,hijau:kena,kuat:on?1:.5,rata:false,jejari:.5});
  if(lepas&&lontar(player)){P.dedah=.3;snd.play('gl',.18,player.pos,1.7);H.k=0}}
 function ambil(){const e=h.arms().find(e=>e.nama==='botol'&&e.st==='simpan');if(!e||!boleh()&&player.st!=='taunt')return false;bangun(player);e.uses=1;e.olok=false;items.take(e,player);e.g.visible=true;const s=bos().pos.x>1.2?-1:1;P.hala={x:clamp(bos().pos.x+s*rnd(2.4,3.2),-5,5),y:BUMBUNG+rnd(.1,1.5),k:0};snd.play('gl',.22,player.pos,1.5);return true}
 function lontar(o,olok){const e=o.isP?o.item:h.arms().filter(e=>e.nama==='botol'&&e.st==='simpan')[1];if(!e)return false;bangun(o);if(o.st!=='move')return false;e.uses=1;items.take(e,o);e.g.visible=true;e.olok=olok;o.yaw=PI;const a=Math.atan2(bos().pos.x-o.pos.x,ZB-o.pos.z);if(!o.set('throw',{h:{clip:'throw',t:.37,from:.04,rate:1.6},tg:null,aim:a})){if(!o.isP)hide(e);return false}o.play('throw',1.6,.04);return true}
 function baling(){if(P?.fasa!=='botol'||player.item)return false;if(zon(player.pos.x,player.pos.z,.15)<4){say('Pergi ke peti botol',.9);return false}return ambil()}
 // items.fling ditukar semasa babak ini: botol terbang ke atas bumbung
 function fling(o){const e=o.item,B=bos();o.item=null;e.by=null;e.st='misi';const a=e.g.position.clone(),ok=!e.olok;botol.push({e,a,b:V(B.pos.x+(ok?0:rnd(.7,1.4)*(Math.random()<.5?1:-1)),P.naik?BUMBUNG+1.15:BUMBUNG+.45,ZB+(P.naik?.1:.55)),t:0,ok,o})}
 function botolFisik(dt){for(let i=botol.length;i--;){const b=botol[i];b.t+=dt/KEJAR.botol.terbang;const k=Math.min(1,b.t),g=b.e.g;g.position.lerpVectors(b.a,b.b,k);g.position.y+=Math.sin(PI*k)*.9;g.rotation.set(b.t*13,0,b.t*7);b.e.pos.copy(g.position);if(k<1)continue;botol.splice(i,1);b.e.st='air';items.smash(b.e);b.e.st='simpan';b.e.t=0;if(h.st!=='tembak')continue;const B=bos(),kena=b.ok&&P.naik&&B.pos.y>BUMBUNG-.45&&Math.abs(B.pos.x-b.b.x)<.9;
   if(kena){P.kena++;snd.play('ph',1);B.life.knock(V(0,0,-1),4,true);B.jolt.set(0,0,-1.6);act(B,'hith',{rate:1});P.s='lepas';P.t=.55;player.gain?.(0);say(['Kena!','Padan muka!','Kena lagi!'][P.kena%3],.8);const t=[null,['Taukeh','Adoi! Botol? Korang ni budak-budak ke apa!'],['Jai','Kena kepala dia! Lagi!'],['Taukeh','Jangan main-main dengan aku!'],['Along','Abang nampak tak tu?'],['Jai','Nampak. Kau ni memang gila. Lagi satu!']][P.kena];if(t){bersih();kata(...t)}if(P.kena>=KEJAR.botol.kena)h.tamatTempat(9)}
   else if(b.ok){say('Dia tunduk!',.7)}else if(Math.random()<.5&&!barks.length)kata('Jai',['Cis. Tersasar.','Tangan aku licin.','Angin kuat.'][Math.random()*3|0],1.5)}}

 // ---------- setiap langkah
 function tick(dt){barkTick(dt);luka=Math.max(0,luka-dt*1.6);merah.style.opacity=luka*.8;for(const o of h.hero())loncatTick(o,dt);
  if(h.st==='lari'){lariTick(dt);gelap.style.opacity=0}else if(h.st==='tembak'){tembakTick(dt);if(P&&h.st==='tembak'){gelap.style.opacity=P.gelap&&P.turun!==1?.6:0;const n=P.turun===1;stage.classList.toggle('lwn',n);chip.className=!n&&!P.gelap&&!(P.fasa==='botol'&&hala.id!==null&&!(P.s==='bidik'&&P.t<KEJAR.botol.amaran))?'nampak':'';const s=n?'Dia berhenti menembak':P.gelap?'Dalam gelap: dia tak nampak':P.fasa==='botol'&&hala.id!==null?(P.s==='bidik'&&P.t<KEJAR.botol.amaran?'DIA NAK TEMBAK! Lepas joystick':P.hala.hijau?'HIJAU: lepas joystick!':'Merah: hala ke arah dia'):'TERANG! Menyorok!';if(P.cs!==s+P.peluru){P.cs=s+P.peluru;chip.children[1].textContent=s;chip.children[2].innerHTML=n?'':Array.from({length:6},(_,i)=>`<s class="${i<P.peluru?'':'k'}"></s>`).join('')}}}}
 // selepas animasi: pistol di tangan, kilat, kamera
 const q1=V(),q2=V();function pegang(m,o,ke){tangan(o,q1);m.position.copy(q1).addScaledVector(q2.copy(ke).sub(q1).normalize(),.06);m.lookAt(ke);m.updateMatrixWorld(true)}
 function view(dt){botolFisik(dt);for(const s of percik)if(s.visible){s.t-=dt;s.visible=s.t>0;s.scale.setScalar(.25+(.12-s.t)*5)}if(P?.kilat>0){P.kilat-=dt;if(P.kilat<=0)kilat.visible=jejak.visible=false}
  for(const o of h.hero())if(o.hantu)o.ring.visible=false;if(h.st!=='tembak'){ada=false;kw=0;return}const B=bos(),p=player,s=sasaran();const isi=P.fasa==='pistol'&&P.s==='isi';
  if(P.naik||isi){B.b.R_Hand.updateWorldMatrix(true,false);const a=V(B.pos.x,B.pos.y+1.42,B.pos.z),d=s.clone().sub(a).normalize();give(B,'R',isi?[B.pos.x-.1,B.pos.y+1.15,B.pos.z+.25]:a.addScaledVector(d,.55).toArray(),P.turun===1?.35:1)}else B.hands0=null;h.lengan(B);pegang(pistol,B,s);
  for(const o of all4())o.ring.visible=o.ring.visible&&P.turun===1;
  // kamera: rendah di belakang Along, memandang ke atas supaya dia dan taukeh sama-sama nampak. Tempatnya berubah pada setiap barisan
  const on=P.turun!==1;bk=damp(bk,pegangBotol()&&(hala.id!==null||player.st==='throw')?1:0,4,dt);kw=damp(kw,on?1:0,on?2.2:3,dt);if(!ada){kw=1}const sisi=[1.2,-1.5,1.6,-1.4,.9][P.baris]*(P.baris===4&&p.pos.x<0?-1:1),x=clamp(p.pos.x*.86+sisi,-6.6,6.6),y=P.baris===4?1.5:2.35-P.baris*.2,z=p.pos.z+(P.baris===4?4-bk*1.3:4.8);q1.set(x,y,z);const e1=Math.atan2(BUMBUNG+(P.baris===4?2.5-bk*.1:3.1)-y,Math.hypot(B.pos.x-x,ZB-z)),e0=Math.atan2((P.baris===4?.3+bk*1.2:.4)-y,Math.hypot(p.pos.x-x,p.pos.z-z)),w1=Math.atan2(B.pos.x-x,ZB-z),w0=Math.atan2(p.pos.x-x,p.pos.z-z),w=w1+wrap(w0-w1)*.5,e=(e0+e1)/2;q2.set(x+Math.sin(w)*Math.cos(e)*10,y+Math.sin(e)*10,z+Math.cos(w)*Math.cos(e)*10);const f=clamp((e1-e0)*57.3+5,lerp(44,34,bk),72);
  if(!ada){camP.copy(q1);camL.copy(q2);camF=f;ada=true}else{for(const k of['x','y','z']){camP[k]=damp(camP[k],q1[k],2.4,dt);camL[k]=damp(camL[k],q2[k],2.4,dt)}camF=damp(camF,f,2.4,dt)}
  const cy=Math.atan2(camP.x-camL.x,camP.z-camL.z);if(kw>.5)cm.yaw=cy;if(kw>.01){const k=ease(kw),a=cam.position.clone(),q=cam.quaternion.clone();cam.position.copy(camP).add(cm.kick);cam.lookAt(camL);if(k<.999){cam.position.lerpVectors(a,cam.position.clone(),k);cam.quaternion.slerpQuaternions(q,cam.quaternion.clone(),k)}cam.fov=lerp(40,camF,k)}else cam.fov=40;cam.updateProjectionMatrix()}
 const all4=()=>h.hero();
 function lepas(){buang();bersih();MOVE.run=h.lariAsal;P=null;TT=D=lawan=kunci=null;h.cfg=null;for(const o of[...h.hero(),...rivals]){o.diam=o.hantu=false;o.loncat=null;o.pos.y=0;delete o.walls}for(const s of percik)s.visible=false}
 return{panduan:pandu2,halaSedia,loncatTick,barkTick,hala,halaSet,mula,tick,pandu,view,lepas,buang,bersih,fling,mulaLoncat,letup,pistol,pisau,pegang,aksi,kata,BUMBUNG,ZB,bangunkan:()=>{P=null},get P(){return P},get lawan(){return lawan},get kunci(){return kunci},get temu(){return temu},get semak(){return semak},set semak(v){semak=v},get tong(){return tong},get D(){return D},get T(){return TT},get label(){return label}}}
