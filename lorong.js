// Tempat-tempat bahagian kedua misi 2: tiga lorong sempit untuk babak kejar, dan dataran di bawah bangunan untuk babak pistol.
// Lorong memanjang ke arah -z, lebar 5.5 m (muat lima orang). Setiap tempat memberi juga data untuk kejar.js:
//  rintang  {z,d,h,jenis}   halangan selebar lorong. 'lompat' atau 'panjat'
//  sorok    {x,z,w,d}       kawasan gelap dalam dataran, w dan d = separuh ukuran
import * as THREE from 'three';
import {Tempat,PAINT,BAHAN,neon,neonText,bags,word,rect,flat,crack,stain,drip,R} from './kelab.js';
const PI=Math.PI,LB=2.75; // separuh lebar lorong

// ---------- tekstur tambahan
const jalur=(a,b)=>(x,w,h)=>{for(let i=0;i<8;i++)rect(x,i%2?a:b,i*w/8,0,w/8+1,h);stain(x,w,h,10);drip(x,w,h,6);x.strokeStyle='#0006';for(let i=0;i<5;i++){x.beginPath();x.moveTo(R()*w,0);x.lineTo(R()*w,h);x.stroke()}};
const kanvas=c=>(x,w,h)=>{flat(c)(x,w,h);x.strokeStyle='#0005';x.lineWidth=2;for(let i=0;i<9;i++){const a=R()*w;x.beginPath();x.moveTo(a,0);x.quadraticCurveTo(a+R()*30-15,h/2,a+R()*40-20,h);x.stroke()}stain(x,w,h,12);drip(x,w,h,5)};
Object.assign(PAINT,{
 terpalM:[128,128,jalur('#7a1c18','#a89878'),1.6],terpalB:[128,128,jalur('#1d3a5c','#8c8f88'),1.6],terpalH:[128,128,kanvas('#2c4a3a'),1.8],terpalK:[128,128,kanvas('#6a5a34'),1.8],terpalU:[128,128,kanvas('#3c2f52'),1.8],
 dawai:[64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#8f8d86';x.lineWidth=5;for(const s of[1,-1]){x.beginPath();for(let k=-1;k<2;k++){x.moveTo(k*64+(s>0?0:64),0);x.lineTo(k*64+(s>0?64:0),64)}x.stroke()}},.32,0,1],
 kotak:[64,64,(x,w,h)=>{flat('#6e4a2a')(x,w,h);for(let i=0;i<4;i++)rect(x,'#4a2f1a',0,i*16+13,w,3);rect(x,'#80593a',0,0,6,h);rect(x,'#80593a',58,0,6,h);stain(x,w,h,3)},0],
 zink:[64,128,(x,w,h)=>{for(let i=0;i<8;i++){rect(x,i%2?'#5e5d58':'#45443f',i*8,0,8,h)}stain(x,w,h,8,'70,34,12');drip(x,w,h,6)},1.2]});

// ---------- potongan yang digunakan berulang
const tiang=(T,x,z,ke,c,s=1)=>{const w=ke*.9; // tiang lampu pada dinding, kepala menghala ke tengah lorong
 T.box('besi',.9,.06,.06,x+w/2,4.72,z,0,{shade:false}).bar(.42,.07,.24,x+w,4.66,z,0,c.map(v=>v*1.3)).halo(x+w,4.6,z,2.1*s,c.map(v=>v*.36)).cone(x+w,4.6,z,2.2*s,c,.12)};
const aircon=(T,x,y,z)=>T.box('besi',.42,.5,.75,x,y,z).box('hitam',.02,.36,.36,x+(x<0?.22:-.22),y+.07,z);
const paip=(T,x,z,h=5)=>T.cyl('besi',.05,.05,h,x,0,z,6,{shade:false});
const tongSampah=(T,x,z,ry=0,buka)=>{T.box('terpalH',1.5,1.05,.85,x,.08,z,ry).box('hitam',1.54,.08,.9,x,1.13,z,ry);const q=Math.abs(Math.sin(ry))>.7;return T.solid(x,z,q?.9:1.55,q?1.55:.9,1.2)};
const drum=(T,x,z,n='besi')=>T.cyl(n,.29,.29,.88,x,0,z,8).cyl('krom',.3,.3,.03,x,.28,z,8).cyl('krom',.3,.3,.03,x,.58,z,8);
const kotak=(T,x,y,z,ry=0,s=1)=>T.box('kotak',.62*s,.5*s,.55*s,x,y,z,ry);
// halangan dilompat: barang tersusun dari dinding ke dinding
function longgok(T,z,jenis=0){for(let i=0;i<7;i++){const x=-2.4+i*.8,q=(R()-.5)*.5;if(jenis===1){if(i%3===1)drum(T,x,z+q*.2);else kotak(T,x,0,z+q*.3,q,1.15)}else if(jenis===2){T.box(i%2?'terpalB':'kotak',.78,.34+R()*.2,.8,x,0,z+q*.2,q*.4)}else kotak(T,x,0,z+q*.3,q,1.2)}
 if(jenis===2)T.box('terpalM',4.6,.05,1.25,.1,.56,z,.06).box('besi',.05,.05,1.6,-2,.62,z,.3).box('besi',.05,.05,1.6,1.8,.62,z,-.2);
 T.solid(0,z,5.8,.85,.72);T.rintang.push({z,d:.42,h:.7,jenis:'lompat'})}
function pagar(T,z,ht=2.35,mangga){for(const x of[-2.72,-1.36,1.36,2.72])T.cyl('besi',.045,.045,ht+.08,x,0,z,6);if(!mangga)T.cyl('besi',.04,.04,ht,0,0,z,6);T.box('besi',5.5,.06,.06,0,ht,z,0,{shade:false}).box('besi',5.5,.05,.05,0,.1,z,0,{shade:false});for(const f of[0,2])T.wall('dawai',5.5,ht-.1,0,.1,z+(f?-.012:.012),f);
 T.solid(0,z,5.8,.16,ht);T.rintang.push({z,d:.1,h:ht,jenis:'panjat'});return T}
// deretan belakang rumah kedai pada kedua-dua belah
function dinding(T,L,X,tek,isi){for(const s of[-1,1]){const fc=s<0?1:3;let z=4,i=s<0?0:1;while(z>-L-4){const w=4.4+R()*2.6,h=5+R()*1.8,c=z-w/2,n=tek[i%tek.length];T.wall(n,w,h,s*X,0,c,fc);isi(s,c,w,h,fc,i++);z-=w}}}
const lampu=(L,a,b,x,c,k=1)=>{const o=[];for(let z=a;z>-L;z-=b)o.push([(o.length%2?1:-1)*x,4.55,z,...c.map(v=>v*k),1,0]);return o};
const buat=(name,L,h,amb,lamps,floor)=>{const T=new Tempat(name,[-LB,LB,-L,3],h,amb,lamps,{px:2048,lorong:2.9,span:[-4.6,4.6,-L-3,5],...floor});T.rintang=[];return T};

Object.assign(BAHAN,{
 // ---------- 1: belakang kelab. Oren natrium, tong sampah, paip, longgokan barang
 lorong1(){const L=66,C=[2.5,1.15,.30],T=buat('lorong1',L,6,[.062,.050,.046],[...lampu(L,-1,9.4,1.8,C),[2.4,2.2,.8,.7,.10,.24,0,1],[-2.3,2.3,-45.5,.18,.62,.44,0,0]],{a:'jalan',b:'simen',where:'abs(q.x)>2.1',wet:.55,paint:'if(abs(abs(q.x)-2.1)<.07)c*=.4;c*=.8+.3*texture2D(b,q*.09).r;'});
  dinding(T,L,2.78,['bata','conc','plaster'],(s,z,w,h,fc,i)=>{const x=s*2.755;if(i%2)T.wall('pintuK',.95,2.1,x,.02,z-.6,fc).box('conc',.5,.12,1.2,s*2.62,0,z-.6).box('zink',.7,.05,1.3,s*2.45,2.3,z-.6);else T.wall('shut',1.9,2.4,x,.02,z,fc);if(R()<.7)aircon(T,s*2.55,2.85+R()*.5,z+w*.28);if(R()<.75)paip(T,s*2.66,z-w*.42,h-.3);for(const k of[-.22,.25])T.wall('kaca',.85,1,x,3.7,z+w*k,fc);if(R()<.22)T.lum(new THREE.PlaneGeometry(.8,.95),x-s*.02,4.2,z+w*.25,fc*PI/2,[.32,.18,.06])});
  for(const[i,l]of T.lamps.entries())if(l[6])tiang(T,Math.sign(l[0])*2.7,l[2],-Math.sign(l[0]),[1,.5,.14]);
  // papan neon belakang kelab, dan tangga api
  T.box('hitam',.08,.5,1.7,2.68,2.3,.8).sign(1.6,.42,2.62,2.55,.8,-PI/2,160,42,neonText('KELAB','bold 30px sans-serif','#ff3a66'),1).halo(2.4,2.5,.8,2.2,[.2,.03,.07],1);
  T.box('hitam',.08,.42,1.3,-2.68,2.35,-45.5).sign(1.2,.34,-2.62,2.56,-45.5,PI/2,128,36,(g)=>word(g,'STOR',64,19,'bold 28px sans-serif','#4fe0a0')).halo(-2.4,2.5,-45.5,1.8,[.03,.13,.09]);
  for(const z of[-19,-52]){T.box('besi',.8,.05,2.6,-2.35,3.3,z,0,{shade:false});for(let k=0;k<6;k++)T.box('besi',.03,.9,.03,-1.97,3.3,z-1.25+k*.5,0,{shade:false});T.box('besi',.03,.05,2.6,-1.97,4.2,z,0,{shade:false})}
  // kain jemuran dan wayar melintang
  for(const z of[-6,-23,-34,-49,-60]){T.box('hitam',5.5,.015,.015,0,4.1,z,0,{shade:false});for(let k=0;k<4;k++)if(R()<.8)T.box(['terpalK','kain','terpalB','terpalU'][k],.6,.8,.02,-1.7+k*1.1,3.3,z,0,{shade:false})}
  tongSampah(T,-1.95,-3.6,PI/2);bags(T,-2.1,-5,4);tongSampah(T,1.95,-13.5,PI/2);bags(T,2.2,-15.2,5);T.box('karton',.6,.42,.45,-2.35,0,-18.5,.2).box('karton',.6,.42,.45,-2.3,.42,-18.5,-.1).solid(-2.35,-18.5,.7,.6,.9);bags(T,-2.3,-24,4);
  tongSampah(T,-1.95,-31,PI/2);tongSampah(T,1.95,-34.8,PI/2);bags(T,2.1,-36.6,4);bags(T,-2.2,-47,5);drum(T,2.35,-44);T.round(2.35,-44,.32,.9);drum(T,2.35,-44.8);T.round(2.35,-44.8,.32,.9);tongSampah(T,1.95,-57,PI/2);bags(T,-2.2,-59,4);
  longgok(T,-9.5,0);pagar(T,-27.5);longgok(T,-39.5,1);
  T.wall('bata',5.6,6,0,0,3,2).wall('conc',5.6,6,0,0,-L-.4,0).wall('pintuK',.01,.01,0,0,3,2);T.box('besi',2.6,2.7,.1,0,0,-L-.3).box('hitam',2.2,2.4,.12,0,0,-L-.28);T.wall('pintuS',1.1,2.15,-.9,0,2.96,2);
  T.haze=[[0,1,-8,7,[.09,.055,.03]],[0,1,-22,7,[.09,.055,.03]],[0,1.1,-44,8,[.05,.075,.05]],[0,1,-60,7,[.09,.055,.03]]];return T},

 // ---------- 2: Jalan Petaling lepas tutup. Gerai berselimut terpal, tanglung merah, kanopi
 lorong2(){const L=82,T=buat('lorong2',L,7,[.078,.060,.062],[...Array.from({length:11},(_,i)=>[(i%2?.9:-.9),3.35,-1.5-i*7.6,1.6,.76,.42,1,0]),[-3.9,2.7,-12,.12,.55,.60,0,0],[3.9,2.7,-36,.75,.62,.30,0,1],[-3.9,2.7,-61,.16,.62,.28,0,0]],{a:'kaki',b:'jalan',where:'abs(q.x)<1.7',wet:.6,paint:'c*=.7+.5*texture2D(b,q*.11).r;if(abs(abs(q.x)-1.7)<.06)c*=.4;'});
  const papan=['KEDAI EMAS','UBAT CINA','JAM & RADIO','KASUT','KAIN SARUNG','KOPITIAM','GUNTING RAMBUT','CERMIN MATA'],col=['#ff3a30','#ffb02e','#39e0a0','#38b8ff'];
  dinding(T,L,4.5,['plaster','conc','bata'],(s,z,w,h,fc,i)=>{const x=s*4.47;T.wall('shut',w*.8,2.6,x,.02,z,fc).box('conc',.9,.16,w,s*4.1,2.95,z,0,{shade:false});for(const k of[-.28,.02,.3])T.wall('kaca',.8,1.2,x,3.7,z+w*k,fc);if(R()<.3)T.lum(new THREE.PlaneGeometry(.74,1.1),x-s*.02,4.3,z+w*.3,fc*PI/2,[.34,.18,.05]);
   if(i%2)T.box('hitam',.12,.62,Math.min(w*.8,3.4),s*3.62,3.15,z,0,{shade:false}).sign(3.1,.5,s*3.54,3.46,z,-s*PI/2,300,48,(g,W,H)=>word(g,papan[(i*3+(s>0?1:0))%8],W/2,H/2+2,'900 36px sans-serif',col[i%4]),i===3?1:0,null)});
  // gerai: meja, tiang, bumbung kanvas, terpal menutup barang
  const TP=['terpalM','terpalB','terpalH','terpalK','terpalU'];
  for(const s of[-1,1]){let k=s>0?2:0;for(let z=-1.2;z>-L+1;z-=2.75){k++;const n=TP[(k*3)%5],m=TP[(k*2+1)%5],x=s*3.55;if(k%6===4){bags(T,s*3.3,z,3);kotak(T,s*3.6,0,z+.7,.3);kotak(T,s*3.7,.5,z+.7,.1);T.box('karton',.6,.42,.45,s*3.5,0,z-.7,.4);continue}
    T.box(m,1.35,1.0,2.1,x,0,z);T.box(m,.9,.28,1.7,x+s*.1,1,z,.05);T.box('hitam',.02,.03,2.12,x-s*.69,.55,z,0,{shade:false});for(const a of[-1.15,1.15])T.cyl('besi',.028,.028,2.4,s*2.86,0,z+a,5,{shade:false});
    T.put(n,new THREE.BoxGeometry(1.85,.04,2.5,3,1,4).rotateZ(s*.16),s*3.6,2.44,z,0,{shade:false});T.box(n,.03,.26,2.5,s*2.7,2.05,z,0,{shade:false})}}
  // tanglung: tali melintang
  for(let i=0;i<20;i++){const z=-1.5-i*4;T.box('hitam',9,.015,.015,0,3.95,z,0,{shade:false});for(const x of[-2.6,-1.3,0,1.3,2.6]){const y=3.62-.1*Math.cos(x*1.2),d=R();if(d<.15)continue;T.lum(new THREE.SphereGeometry(.17,6,4).scale(1,.8,1),x,y,z,0,d<.35?[.16,.02,.01]:[.95,.13,.05]);T.bar(.12,.03,.12,x,y+.14,z,0,[.5,.3,.05]);if(d>.6&&x===0)T.halo(x,y,z,1.7,[.26,.045,.02])}}
  for(const x of[-3.9,3.9])T.halo(x*.95,2.7,x<0?-12:-36,2.6,x<0?[.03,.12,.13]:[.17,.13,.06],x<0?0:1);
  // barang di tengah jalan
  const troli=(x,z,ry)=>{T.box('kotak',.8,.06,1.3,x,.28,z,ry).box('karton',.6,.4,.5,x,.34,z+.3,ry).box('karton',.55,.35,.45,x,.34,z-.3,ry+.2);for(const a of[-.35,.35])T.cyl('getah',.1,.1,.24,x+a,0,z,8);T.solid(x,z,1,1.35,.9)};
  troli(-1.9,-8,.1);bags(T,2,-14,4);troli(1.9,-22.6,-.1);T.kerusi(-2,-20,1,'terpalM').round(-2,-20,.35,.9);bags(T,-2.1,-49,4);troli(1.95,-53,.15);bags(T,2.1,-65,5);troli(-1.9,-74,0);
  longgok(T,-16.5,2);pagar(T,-46.5);longgok(T,-58.5,1);T.golek={dari:-43.5,ke:-19}; // tong digolekkan sepanjang bahagian ini
  T.wall('conc',9.4,7,0,0,4,2).wall('conc',9.4,7,0,0,-L-.6,0).wall('shut',3,2.6,0,0,-L-.5,0);
  T.haze=[[0,1.1,-10,8,[.10,.035,.03]],[0,1.1,-30,8,[.10,.035,.03]],[0,1.1,-52,8,[.08,.04,.035]],[0,1.1,-72,8,[.10,.035,.03]]];return T},

 // ---------- 3: lorong belakang, dingin kehijauan, pagar berkunci di hujung
 lorong3(){const L=54,C=[.62,1.55,1.35],T=buat('lorong3',L,6,[.040,.056,.066],[...lampu(L,-2,9,1.7,C),[2.4,2.4,-24,1.0,.55,.2,0,1],[0,3,-51,1.3,.7,.28,1,0]],{a:'simen',b:'jalan',where:'abs(q.x)<.35',wet:.9,paint:'if(abs(abs(q.x)-.35)<.05)c*=.35;c*=.75+.4*texture2D(b,q*.1).r;'});
  dinding(T,L,2.78,['conc','bata','conc','plaster'],(s,z,w,h,fc,i)=>{const x=s*2.755;if(i%3===0)T.wall('shut',2.2,2.5,x,.02,z,fc);else T.wall('pintuS',.95,2.1,x,.02,z-.4,fc).box('zink',.75,.05,1.4,s*2.42,2.35,z-.4);if(R()<.8)aircon(T,s*2.55,2.7+R()*.8,z+w*.3);paip(T,s*2.66,z-w*.45,h-.2);T.box('besi',.05,.05,w,s*2.6,3.4,z,0,{shade:false});for(const k of[-.2,.25])T.wall('kaca',.8,1,x,3.8,z+w*k,fc);if(R()<.18)T.lum(new THREE.PlaneGeometry(.75,.95),x-s*.02,4.3,z+w*.25,fc*PI/2,[.10,.26,.24])});
  for(const l of T.lamps)if(l[6]&&l[0])tiang(T,Math.sign(l[0])*2.7,l[2],-Math.sign(l[0]),[.36,1,.85]);
  T.box('hitam',.08,.5,1.5,2.68,2.4,-24).sign(1.4,.42,2.62,2.65,-24,-PI/2,160,42,neonText('HOTEL','bold 30px sans-serif','#ffb02e'),1).halo(2.4,2.6,-24,2,[.18,.10,.03],1);
  for(const z of[-5,-13,-22,-33,-41]){T.box('hitam',5.5,.015,.015,0,4.2+R()*.4,z,0,{shade:false}).box('hitam',5.5,.012,.012,0,4.5,z+.3,.05,{shade:false})}
  bags(T,-2.2,-4,5);tongSampah(T,1.95,-6.2,PI/2);kotak(T,-2.3,0,-14,.1);kotak(T,-2.35,.5,-14,.4);T.solid(-2.3,-14,.8,.7,1);tongSampah(T,-1.95,-20,PI/2);bags(T,2.2,-27,5);drum(T,-2.4,-30);T.round(-2.4,-30,.32,.9);
  for(const x of[-2.35,2.35]){kotak(T,x,0,-38,.1);kotak(T,x,.5,-38,-.1);T.solid(x,-38,.7,.7,1)}bags(T,2.3,-46,3);
  longgok(T,-10.5,1);pagar(T,-17.5);longgok(T,-31.5,0);
  // pagar berkunci: daun di tengah boleh dibuka
  const G=-49;pagar(T,G,2.6,true);T.rintang.pop();T.SOLIDS.pop();T.solid(-2.05,G,1.5,.16,2.6).solid(2.05,G,1.5,.16,2.6);T.door('pagar','zink',-1.33,G,2.66,2.3,0,1.5);T.gate={pagar:{x:0,z:G,w:1.36,d:.09,h:2.6}};T.wall('conc',5.6,6,0,0,3,2).wall('hitam',5.6,6,0,0,-L-2,0);T.box('hitam',.7,.5,.05,0,2.62,G).sign(.62,.4,0,2.87,G+.04,0,96,62,(g)=>word(g,'KUNCI',48,32,'bold 26px sans-serif','#d8a040'));
  T.haze=[[0,1,-8,7,[.03,.075,.07]],[0,1,-26,7,[.03,.075,.07]],[0,1,-42,7,[.03,.075,.07]]];return T},

 // ---------- 4: dataran bawah hotel lama. Kolam cahaya di tengah, tempat gelap di belakang barang, taukeh di atas bumbung
 dataran(){const A=[1.9,1.15,.42],T=new Tempat('dataran',[-8,8,-12.6,12],8,[.046,.046,.068],[[4.4,4.9,7.2,2.6,1.3,.42,1,0],[-.2,4.9,2.6,2.5,1.25,.40,1,0],[-5.6,4.9,-1.4,2.5,1.25,.40,1,0],[4.6,4.9,-4.6,2.5,1.25,.40,1,0],[0,2.7,-12.4,1.3,.95,.5,1,0],[-4.2,8.6,-13.4,1.7,.16,.12,0,1],[.6,9.8,-13.2,2.6,2.0,1.2,1,0],[-1.8,3.1,8.2,.5,.55,.66,0,0]],
   {a:'jalan',b:'simen',where:'q.y<-10.4||abs(q.x)>7.2',wet:.75,px:1024,span:[-10.5,10.5,-15,14.5],paint:'if(abs(q.x)<7.&&q.y<8.&&q.y>-9.&&abs(fract(q.x/3.2)-.5)<.012)c=mix(c,vec3(.6),.4);'+'SOROK'});
  // tempat menyorok: [x,z] tengah kawasan gelap, separuh lebar, separuh dalam
  T.sorok=[{x:0,z:10.6,w:2.1,d:1.1},{x:-4.4,z:5.75,w:2.0,d:1.0},{x:4.0,z:1.25,w:1.9,d:1.0},{x:-3.7,z:-3.15,w:1.7,d:.95},{x:3,z:-7.2,w:1.05,d:.9},{x:-2.6,z:-7.2,w:1.05,d:.9}];
  T.floor.paint=T.floor.paint.replace('SOROK',T.sorok.map(s=>`{vec2 e=max(abs(q-vec2(${s.x.toFixed(2)},${s.z.toFixed(2)}))-vec2(${(s.w-.2).toFixed(2)},${(s.d-.2).toFixed(2)}),0.);c*=mix(.22,1.,smoothstep(0.,.7,length(e)));}`).join(''));
  // penghadang
  for(let i=0;i<5;i++)for(let j=0;j<2-(i%2&&1);j++)kotak(T,-1.5+i*.75,j*.6,9.1,(R()-.5)*.2,1.2);T.solid(0,9.1,3.9,.75,1.2);
  T.kereta(-4.4,4.15,0,'kereta1').kereta(-6.4,9.6,PI/2,'kereta3');
  T.box('terpalM',3.3,1.05,1.1,4,0,-.35).box('terpalB',2.6,.4,.8,4,1.05,-.35,.04).solid(4,-.35,3.4,1.15,1.4);for(const a of[2.4,5.6])T.cyl('besi',.03,.03,2.4,a,0,-.9,5);T.put('terpalM',new THREE.BoxGeometry(3.6,.04,1.6,4,1,3).rotateX(.14),4,2.42,-.5,0,{shade:false});
  for(let i=0;i<5;i++)drum(T,-5+i*.65,-4.5+(i%2)*.12);kotak(T,-2.2,0,-4.45,.1,1.2);T.solid(-3.7,-4.45,3.6,.75,.95);
  // peti botol: dua tempat membaling
  T.peti=[[3,-8.25],[-2.6,-8.25]];for(const[x,z]of T.peti){for(let i=0;i<3;i++)for(let j=0;j<2;j++){kotak(T,x-.66+i*.66,j*.5,z,(R()-.5)*.12);if(j)for(let k=0;k<4;k++){const a=x-.82+i*.66+k*.11,b=z-.12+(k%2)*.2;T.cyl('botol',.034,.036,.16,a,.98,b,6,{shade:false}).cyl('botol',.012,.02,.09,a,1.14,b,5,{shade:false})}}T.solid(x,z,2.05,.62,1.15)}
  // bangunan: hotel lama dua tingkat, taukeh di atas
  T.wall('plaster',17,6.4,0,0,-13,0).put('simen',new THREE.PlaneGeometry(17,6,20,8).rotateX(-PI/2),0,6.4,-16,0,{shade:false});T.box('conc',17,.5,.22,0,6.4,-13.1,0,{shade:false}).box('conc',17.4,.16,.5,0,6.9,-13.1,0,{shade:false}).box('conc',17.2,.2,.5,0,3.15,-12.85,0,{shade:false});
  T.wall('pintuM',1.8,2.3,0,0,-12.96,0);for(const x of[-6.6,-4.4,4.4,6.6])T.wall('shut',1.9,2.5,x,.03,-12.96,0);for(const x of[-7,-4.7,-2.4,0,2.4,4.7,7])T.wall('kaca',1.1,1.5,x,3.9,-12.96,0);T.lum(new THREE.PlaneGeometry(1,1.4),4.7,4.65,-12.93,0,[.26,.16,.06]);
  T.put('terpalM',new THREE.BoxGeometry(3.4,.05,1.5,5,1,3).rotateX(.24),0,2.75,-12.2,0,{shade:false}).box('terpalM',3.4,.28,.03,0,2.33,-11.48,0,{shade:false});
  T.box('conc',3,2.4,2.4,4.6,6.4,-17.6,0,{shade:false}).wall('pintuS',.95,2,4.6,6.42,-16.38,0).cyl('zink',.9,.9,1.5,-6.3,7.1,-17,14,{shade:false});for(const a of[-.6,.6])T.box('besi',.08,.7,1.6,-6.3+a,6.4,-17,0,{shade:false});
  for(const x of[-7,-1.4])T.cyl('besi',.05,.05,2.9,x,6.4,-13.7,6,{shade:false});T.box('hitam',6,1.3,.1,-4.2,7.75,-13.75,0,{shade:false}).sign(5.8,1.25,-4.2,8.4,-13.68,0,520,112,(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';g.font='900 74px sans-serif';neon(g,'#ff3626',()=>g.strokeText('HOTEL SRI',W/2,H/2+4,W-60))},1).halo(-4.2,8.4,-13.2,6,[.18,.03,.02],1);T.bar(.3,.1,.1,2.2,9.05,-16.4,0,[1.1,.95,.6]).halo(2.2,9,-16.2,2.4,[.18,.15,.08]).cyl('besi',.04,.04,2.7,2.2,6.4,-16.5,6,{shade:false});
  // tepi
  for(const[fc,x]of[[1,-8.05],[3,8.05]]){T.wall('bata',27,5.6,x,0,0,fc);for(let z=9;z>-12;z-=4.2)T.wall(R()<.6?'shut':'pintuK',2.3,2.5,x+(fc===1?.03:-.03),.02,z,fc)}T.wall('conc',7,5,-4.9,0,12.05,2).wall('conc',7,5,4.9,0,12.05,2).wall('hitam',3,5,0,0,13.4,2);
  for(const[i,l]of T.lamps.entries())if(i<4){T.cyl('besi',.05,.08,5,l[0],0,l[2]+.02,6,{shade:false}).bar(.4,.08,.4,l[0],4.95,l[2],0,[1.5,.85,.3]).halo(l[0],4.9,l[2],2.5,[.5,.25,.06]).cone(l[0],4.95,l[2],2.8,[1,.5,.15],.14);T.round(l[0],l[2],.14)}
  tongSampah(T,7.1,4.6,PI/2);bags(T,7.1,6.4,5);bags(T,-7.3,1.5,5);drum(T,7.4,-8.6);T.round(7.4,-8.6,.32,.9);bags(T,-7.2,-10.5,4);T.wall('poster',.55,.82,1.6,1.1,-12.95,0).wall('poster',.55,.82,2.25,1.1,-12.95,0);
  T.haze=[[0,1.2,3,9,[.075,.05,.03]],[-3,1.1,-6,9,[.06,.045,.04]],[4,1.3,-10,8,[.075,.05,.03]]];T.bumbung=6.4;return T}});
// untuk tempat3.js
export{dinding,lampu,tiang,aircon,paip,tongSampah,drum,kotak,longgok,pagar};
