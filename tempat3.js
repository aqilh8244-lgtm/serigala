// Enam tempat misi 3. Setiap satu bernama dan berdiri sendiri, jadi misi lain boleh guna semula: tempat('kasturi') dan seterusnya.
//  kasturi  Lorong Kasturi          simpang  Simpang Tiga             bumbung  Bumbung Rumah Kedai (jalan di bawah, y = BAWAH)
//  stor     Stor The Crow           pasar    Pasar Belakang           besar    Jalan Besar
// Data tambahan: sorok {x,z,w,d} = tempat gelap (separuh ukuran), rintang = halangan lompat, terang [z0,z1] = jalur jalan yang cerah.
import * as THREE from 'three';
import {Tempat,PAINT,BAHAN,neonText,bags,word,rect,flat,crack,stain,drip,R} from './kelab.js';
import {dinding,lampu,tiang,aircon,paip,tongSampah,drum,kotak,longgok} from './lorong.js';
const PI=Math.PI,OREN=[2.5,1.15,.30],MERKURI=[1.25,1.45,1.1];export const BAWAH=-5;

Object.assign(PAINT,{
 tar:[128,128,(x,w,h)=>{flat('#4b4844')(x,w,h);for(let i=0;i<4;i++)rect(x,'#2c2a28',0,i*32,w,2);for(let i=0;i<40;i++)rect(x,R()<.5?'#5d5953':'#3a3734',R()*w,R()*h,3+R()*9,2+R()*5);stain(x,w,h,10);crack(x,w,h,4)},3],
 jalurP:[64,32,(x,w,h)=>{flat('#d8d2c0')(x,w,h);x.fillStyle='#b8281c';for(let i=-1;i<3;i++){x.beginPath();x.moveTo(i*32,h);x.lineTo(i*32+16,h);x.lineTo(i*32+32,0);x.lineTo(i*32+16,0);x.fill()}stain(x,w,h,3)},1.1],
 rak:[64,64,(x,w,h)=>{flat('#4a3c22')(x,w,h);rect(x,'#6d5626',0,0,w,5);rect(x,'#2a2012',0,5,w,3);stain(x,w,h,3)},1],
 kayupapan:[128,128,(x,w,h)=>{for(let i=0;i<6;i++){x.fillStyle=`hsl(28,30%,${20+R()*10}%)`;x.fillRect(0,i*21.3,w,20);for(let k=0;k<4;k++)rect(x,'#0004',R()*w,i*21+R()*18,30,1)}stain(x,w,h,5)},1.6]});
// lambang gagak kuning, disembur pada dinding
const gagak=(g,W,H)=>{g.save();g.translate(W/2,H*.44);g.scale(H/200,H/200);g.fillStyle='#d9a514';g.beginPath();g.moveTo(-78,-34);g.quadraticCurveTo(-30,-44,-14,-10);g.quadraticCurveTo(-8,-46,14,-44);g.lineTo(40,-34);g.lineTo(16,-28);g.quadraticCurveTo(18,-12,14,-8);g.quadraticCurveTo(40,-46,84,-36);g.quadraticCurveTo(66,-14,58,2);g.lineTo(44,-4);g.lineTo(38,14);g.lineTo(26,6);g.quadraticCurveTo(16,26,10,52);g.lineTo(0,40);g.lineTo(-10,52);g.quadraticCurveTo(-14,24,-26,8);g.lineTo(-36,16);g.lineTo(-42,-2);g.lineTo(-56,6);g.quadraticCurveTo(-62,-16,-78,-34);g.fill();g.fillStyle='#000';g.beginPath();g.arc(14,-34,3,0,7);g.fill();g.fillStyle='#d9a514';for(let i=0;i<9;i++)g.fillRect(-60+R()*120,30+R()*10,2,14+R()*34);g.font='900 34px sans-serif';g.textAlign='center';g.fillText('THE CROW',0,88);g.restore()};
const sembur=(T,x,y,z,ry,s=1)=>T.sign(2.2*s,2*s,x,y,z,ry,220,200,gagak,0,null,.42);
const tiangJalan=(T,l,dx=0,dz=0)=>{T.cyl('besi',.05,.08,l[1]+.1,l[0]+dx,0,l[2]+dz,6,{shade:false}).round(l[0]+dx,l[2]+dz,.14);if(dx||dz)T.box('besi',Math.abs(dx)+.08,.06,Math.abs(dz)+.08,l[0]+dx/2,l[1]+.04,l[2]+dz/2,0,{shade:false});const c=[l[3]*.55,l[4]*.6,l[5]*.8];T.bar(.42,.08,.42,l[0],l[1]+.02,l[2],0,c.map(v=>v*1.1)).halo(l[0],l[1]-.03,l[2],2.4,c.map(v=>v*.36)).cone(l[0],l[1],l[2],2.7,c.map(v=>v*.7),.13)};
const palet=(T,x,z,ry=0)=>T.box('kayupapan',1.1,.1,1.1,x,0,z,ry).box('kayupapan',1.1,.03,1.1,x,.12,z,ry);
const gerai=(T,x,z,w,d,n,ada=1)=>{T.box('kayupapan',w,.85,d,x,0,z);if(ada)T.box(n,w*.92,.32,d*.86,x,.85,z,.03);for(const a of[-1,1])for(const b of[-1,1])T.cyl('besi',.03,.03,2.4,x+a*(w/2),0,z+b*(d/2),5,{shade:false});T.put(n,new THREE.BoxGeometry(w+.7,.04,d+.7,4,1,3).rotateX(.1),x,2.45,z,0,{shade:false});return T.solid(x,z,w,d,1.2)};
const kelam=(T)=>T.sorok.map(s=>`{vec2 e=max(abs(q-vec2(${s.x.toFixed(2)},${s.z.toFixed(2)}))-vec2(${Math.max(.1,s.w-.3).toFixed(2)},${Math.max(.1,s.d-.3).toFixed(2)}),0.);c*=mix(.2,1.,smoothstep(0.,.8,length(e)));}`).join('');

Object.assign(BAHAN,{
 // ---------- 1. Lorong Kasturi: lorong pasar lama, natrium oren, dua gelanggang kecil
 kasturi(){const L=60,X=3.6,T=new Tempat('kasturi',[-X,X,-L,3],6,[.060,.050,.050],[...lampu(L,-2,9,2.3,OREN),[-3.2,2.5,-13,.9,.62,.10,0,1],[3.2,2.6,-39,.12,.5,.5,0,0]],{px:2048,lorong:3.75,span:[-5.4,5.4,-L-3,5],a:'jalan',b:'kaki',where:'abs(q.x)>2.6',wet:.6,paint:'if(abs(abs(q.x)-2.6)<.07)c*=.4;c*=.78+.35*texture2D(b,q*.09).r;'});T.rintang=[];
  dinding(T,L,X+.03,['bata','plaster','conc'],(s,z,w,h,fc,i)=>{const x=s*(X+.005);T.wall('shut',w*.62,2.5,x,.02,z,fc).box('conc',.8,.14,w,s*(X-.35),2.85,z,0,{shade:false});for(const k of[-.25,.25])T.wall('kaca',.85,1.1,x,3.7,z+w*k,fc);if(R()<.6)aircon(T,s*(X-.2),3.1,z+w*.3);if(R()<.7)paip(T,s*(X-.1),z-w*.45,h-.3);if(R()<.25)T.lum(new THREE.PlaneGeometry(.8,1),x-s*.02,4.25,z+w*.25,fc*PI/2,[.34,.19,.06])});
  for(const l of T.lamps)if(l[6])tiang(T,Math.sign(l[0])*(X-.05),l[2],-Math.sign(l[0]),[1,.5,.14],1.1);
  T.box('hitam',.08,.5,2,-X+.08,2.3,-13).sign(1.9,.42,-X+.14,2.55,-13,PI/2,200,44,neonText('KASTURI','bold 30px sans-serif','#ffb02e'),1).halo(-3.2,2.5,-13,2.4,[.2,.13,.02],1);sembur(T,X-.02,1.75,-10.5,-PI/2,1.15);sembur(T,-X+.02,1.7,-33,PI/2,1);
  for(const[s,z,n]of[[-1,-3.4,'terpalK'],[1,-5,'terpalM'],[1,-21,'terpalB'],[-1,-24.5,'terpalH'],[1,-43,'terpalM'],[-1,-47,'terpalU']])gerai(T,s*2.85,z,1.1,1.9,n);
  tongSampah(T,-2.85,-17.6,PI/2);bags(T,-2.8,-19.2,4);tongSampah(T,2.85,-29,PI/2);bags(T,2.9,-30.8,5);drum(T,3.1,-15);T.round(3.1,-15,.32,.9);kotak(T,-3,0,-41,.2);kotak(T,-3,.5,-41,-.1);T.solid(-3,-41,.8,.8,1);bags(T,-2.9,-54,4);T.kereta(2.35,-52.5,PI/2,'kereta2');
  for(const z of[-7,-20,-31,-45,-55])T.box('hitam',2*X,.015,.015,0,4.1,z,0,{shade:false});T.box('besi',.05,.05,1,0,0,0);
  T.wall('conc',7.4,6,0,0,3,2).wall('conc',7.4,6,0,0,-L-.4,0).wall('pintuK',1.1,2.1,-1.6,.02,2.97,2);T.box('hitam',3,2.9,.1,0,0,-L-.33);
  T.haze=[[0,1,-9,8,[.09,.055,.03]],[0,1.1,-28,8,[.09,.055,.03]],[0,1,-46,8,[.08,.055,.035]]];return T},

 // ---------- 2. Simpang Tiga: tiga jalan bertemu, tangga besi naik ke bumbung
 simpang(){const T=new Tempat('simpang',[-9,9,-8.5,8],8,[.050,.048,.062],[[0,5.4,-.5,3,1.4,.4,1,0],[-7.4,5,3.8,2.3,1.1,.32,1,0],[7.2,5,2.6,1.3,1.5,1.15,1,0],[5.4,3.6,-7.4,1.4,.9,.35,1,0],[-3.4,3,-7.9,.1,.55,.6,0,1]],{a:'jalan',b:'kaki',where:'q.y<-6.3||(abs(q.x)>4.&&q.y>5.)',wet:.85,span:[-13,13,-11,12],paint:'if(abs(q.y+6.3)<.08)c*=.35;if(abs(q.x)<.07&&q.y>1.5&&fract(q.y/2.4)>.45)c=mix(c,vec3(.7,.62,.3),.6);'});
  T.wall('bata',18.4,7,0,0,-8.5,0).wall('shut',3,2.6,-6.6,.02,-8.46,0).wall('shut',3,2.6,-3,.02,-8.46,0).wall('shut',3,2.6,.7,.02,-8.46,0);for(const x of[-7,-4.4,-1.8,.8,3.4])T.wall('kaca',1.1,1.4,x,4,-8.46,0);T.box('conc',12.4,.16,1,-3,2.9,-8,0,{shade:false});
  T.box('hitam',3.4,.6,.1,-3.4,3.25,-7.5).sign(3.3,.55,-3.4,3.55,-7.43,0,300,50,neonText('SIMPANG TIGA','bold 32px sans-serif','#4fe0e0'),1).halo(-3.4,3.4,-7,4,[.03,.14,.15],1);
  // tangga besi pada dinding utara, naik ke kanan
  for(let i=0;i<14;i++)T.box('besi',.36,.05,1.1,3.4+i*.36,.3+i*.33,-7.8);for(const z of[-7.25,-8.35])for(const[o,h]of[[0,0],[.9,0]])T.put('besi',new THREE.BoxGeometry(6.2,.05,.05,8,1,1).rotateZ(.742),5.8,2.45+o,z,0,{shade:false});T.box('besi',1.6,.06,1.2,8.4,4.75,-7.8).solid(6.6,-7.85,4.6,1.35,3);T.tangga=[3.3,-6.7];
  T.halo(5.4,3.6,-7.2,1.8,[.25,.16,.06]).bar(.3,.1,.2,5.4,3.66,-8.36,0,[1,.7,.3]);sembur(T,-8.95,1.8,-3,PI/2,1.3);
  for(const[x,fc]of[[-9.05,1],[9.05,3]]){T.wall('plaster',8.6,6.4,x,0,-4.4,fc).wall('conc',6,6.4,x,0,8,fc);T.wall('shut',2.6,2.5,x+(fc===1?.03:-.03),.02,-5.6,fc);for(const z of[-6,-3])T.wall('kaca',1,1.3,x+(fc===1?.03:-.03),4,z,fc)}
  for(const s of[-1,1]){T.wall('hitam',5.4,4,s*12.6,0,2.4,s<0?1:3).wall('bata',3.7,6,s*10.9,0,-.1,0).wall('bata',3.7,6,s*10.9,0,5,2)}for(const s of[-1,1])T.wall('conc',5.4,6.4,s*6.4,0,8.05,2).wall('shut',2.8,2.5,s*6.4,.02,8.02,2);T.wall('hitam',7.6,4,0,0,11,2).wall('bata',3,6,-3.7,0,9.5,1).wall('bata',3,6,3.7,0,9.5,3);
  for(const l of T.lamps.slice(1,3))tiangJalan(T,l,0,.9);T.box('hitam',14,.02,.02,0,5.5,-.5,0,{shade:false}).bar(.5,.1,.5,0,5.42,-.5,0,[1.5,.85,.3]).halo(0,5.35,-.5,2.8,[.5,.25,.06]).cone(0,5.4,-.5,3.2,[1,.5,.15],.14);
  T.kereta(-5.6,-5,.0,'kereta3');tongSampah(T,8.1,-2.6,PI/2);bags(T,8,-4.4,5);drum(T,-8.3,1);T.round(-8.3,1,.32,.9);palet(T,6.6,6.6,.3);kotak(T,6.6,.16,6.6,.2,1.2);T.solid(6.6,6.6,1.2,1.2,1);T.solid(-9,2.4,.3,5.4).solid(9,2.4,.3,5.4);bags(T,-5,6.6,4);
  T.haze=[[0,1.2,-1,9,[.08,.05,.03]],[-6,1,3,7,[.07,.045,.03]],[6,1,3,7,[.05,.06,.05]]];return T},

 // ---------- 3. Bumbung Rumah Kedai: memanjang ke -z, jalan di sebelah kiri lima meter di bawah
 bumbung(){const L=66,T=new Tempat('bumbung',[-13,4.6,-L,3],6,[.052,.056,.082],[[2.8,4,-3,2.4,1.35,.55,1,0],[-1.6,4,-14,1.7,1.9,1.5,1,0],[2.8,4,-25,2.5,1.25,.45,1,0],[-1.4,4,-36,1.7,1.9,1.5,1,0],[2.8,4,-47,2.5,1.25,.45,1,0],[1.6,3.2,-60.5,1.8,1.15,.4,1,0],...[-6,-14,-22,-31,-40].map(z=>[-8.2,.1,z,7,3.6,1.3,1,0])],{px:2048,span:[-3.6,4.8,-L-2,4],a:'tar',b:'simen',where:'q.x>3.2||q.x<-2.8',wet:.5});T.rintang=[];
  const jurang=[-9.4,-31.5,-53];T.floor.paint=jurang.map(z=>`if(abs(q.y-(${z.toFixed(1)}))<.62)c*=.0;else if(abs(q.y-(${z.toFixed(1)}))<.8)c*=1.5;`).join('');
  for(const z of jurang){T.solid(.6,z,8.4,.9,.7);T.rintang.push({z,d:.45,h:.6,jenis:'lompat'});for(const s of[-1,1])T.box('conc',8.4,.14,.14,.6,0,z+s*.72,0,{shade:false})}
  // jalan di bawah: lantai, kaki lima, kedai di seberang
  T.put('jalan',new THREE.PlaneGeometry(7.4,L+8,12,90).rotateX(-PI/2),-8,BAWAH,-L/2+1,0,{shade:false}).put('kaki',new THREE.PlaneGeometry(1.8,L+8,3,60).rotateX(-PI/2),-12.4,BAWAH+.1,-L/2+1,0,{shade:false}).wall('conc',L+8,5,-3.62,BAWAH,-L/2+1,3);
  {let z=5,i=0;while(z>-L-4){const w=5+R()*2.4,h=5.6+R()*2,c=z-w/2;T.wall(['bata','plaster','conc'][i%3],w,h,-13.3,BAWAH,c,1).wall('shut',w*.7,2.6,-13.27,BAWAH+.1,c,1).box('conc',1,.14,w,-12.8,BAWAH+2.9,c,0,{shade:false});for(const k of[-.25,.25]){T.wall('kaca',1,1.3,-13.27,BAWAH+3.7,c+w*k,1);if(R()<.3)T.lum(new THREE.PlaneGeometry(.95,1.25),-13.25,BAWAH+4.35,c+w*k,PI/2,[.34,.2,.07])}z-=w;i++}}
  for(const l of T.lamps.slice(6)){T.cyl('besi',.05,.08,5.2,-11.7,BAWAH,l[2],6,{shade:false}).box('besi',3.5,.06,.06,-10,.15,l[2],0,{shade:false}).bar(.5,.08,.3,l[0],.12,l[2],0,[1.5,.85,.3]).halo(l[0],.06,l[2],2.6,[.5,.25,.06])}
  for(const[z,m]of[[-9.5,'kereta1'],[-21,'kereta3'],[-33,'kereta2'],[-44.5,'kereta1']]){const n=T.SOLIDS.length;for(const[q,h]of[[.45,.55],[.95,.4]])T.box(q>.5?'kaca':m,q>.5?1.4:1.7,h,q>.5?2:4.1,-11,BAWAH+q-.2,z,0,{shade:false});T.SOLIDS.length=n}
  // tembok rendah di tepi, tangki, antena, jemuran
  T.box('conc',.22,.55,L+5,-3.5,0,-L/2+1).box('conc',.22,.75,L+5,4.7,0,-L/2+1).wall('hitam',L+6,3,4.85,-.0,-L/2,3);
  for(const[x,z]of[[3.5,-6],[3.5,-18],[-2.2,-29],[3.5,-41]]){T.cyl('zink',.7,.7,1.5,x,.35,z,12);for(const a of[-.45,.45])T.box('besi',.08,.36,1,x+a,0,z);T.round(x,z,.75,2)}
  for(const z of[-2,-12.5,-27,-38,-49]){T.cyl('besi',.025,.025,3.2,3.9,0,z,5,{shade:false}).box('besi',.9,.03,.03,3.9,3,z,0,{shade:false}).box('besi',.6,.03,.03,3.9,2.75,z,0,{shade:false})}
  for(const z of[-16.5,-43]){T.box('hitam',7.6,.015,.015,.6,2.3,z,0,{shade:false});['kain','terpalK','terpalU','terpalB'].forEach((n,k)=>T.box(n,.8,.95,.02,-.4+k*1.15,1.35,z,0,{shade:false}))}
  for(const[x,z]of[[3.3,-22],[-2.3,-40],[3.3,-50]]){T.box('besi',1,.8,.8,x,0,z).box('hitam',.5,.05,.5,x,.8,z).solid(x,z,1.05,.85,.9)}
  T.solid(-3.72,-L/2,.36,L+10,20);T.tepi=[-5.4,-21.5,-39.6];for(const z of T.tepi){kotak(T,-2.7,0,z+1.25,.1,1.1);for(let k=0;k<5;k++)T.cyl('botol',.034,.036,.16,-2.88+k*.09,.55,z+1.15+(k%2)*.18,6,{shade:false}).cyl('botol',.012,.02,.09,-2.88+k*.09,.71,z+1.15+(k%2)*.18,5,{shade:false});T.solid(-2.7,z+1.25,.75,.65,.8)}
  for(const l of T.lamps.slice(0,6)){T.cyl('besi',.04,.05,l[1],l[0]>0?4.2:-2.6,0,l[2],5,{shade:false}).box('besi',Math.abs(l[0]-(l[0]>0?4.2:-2.6))+.1,.05,.05,(l[0]+(l[0]>0?4.2:-2.6))/2,l[1],l[2],0,{shade:false});const c=l.slice(3,6).map(v=>v*.7);T.bar(.3,.08,.3,l[0],l[1]-.02,l[2],0,c).halo(l[0],l[1]-.06,l[2],1.9,c.map(v=>v*.3)).cone(l[0],l[1],l[2],1.9,c.map(v=>v*.7),.1)}
  // rumah tangga di hujung: pintu berkunci ke Stor The Crow
  T.wall('bata',8.4,4,.6,0,-62.5,0).box('conc',8.6,.2,.5,.6,4,-62.6,0,{shade:false}).solid(.6,-64.4,8.6,3.8).wall('zink',1.5,2.3,1.6,.02,-62.46,0).box('besi',.12,2.4,.12,.8,0,-62.42).box('besi',.12,2.4,.12,2.4,0,-62.42).box('besi',1.72,.12,.12,1.6,2.36,-62.42).box('krom',.16,.22,.1,2.1,1.0,-62.38);sembur(T,-1.4,1.9,-62.44,0,1.25);T.pintu=[1.6,-61.6];
  T.wall('conc',8.4,3,.6,0,3,2);T.haze=[[-8,-3,-10,9,[.10,.055,.03]],[-8,-3,-28,9,[.10,.055,.03]],[-8,-3,-46,9,[.10,.055,.03]]];return T},

 // ---------- 4. Stor The Crow: gudang gelap, rak tinggi jadi bilik-bilik. Masuk dari selatan timur, keluar di utara
 stor(){const T=new Tempat('stor',[-12,12,-11,11],5,[.050,.052,.066],[[8.6,3.9,8,1.6,1.0,.42,1,0],[1.2,3.9,6.8,1.5,.9,.36,1,1],[-8.4,3.9,6,1.3,1.4,1.05,1,0],[8.4,3.9,-1.2,1.4,.85,.34,1,0],[-8.6,3.9,-1.8,1.4,.8,.3,1,0],[-4.6,3.9,-7.4,2.6,1.5,.55,1,0],[5.6,3.9,-7.6,1.2,1.35,1.05,1,0],[0,2.6,-10.6,.75,.5,.08,0,0]],{a:'simen',b:'loji',where:'false',wet:.45,px:1024,paint:'if(abs(abs(q.x)-4.2)<.05&&fract(q.y/1.1)>.35)c=mix(c,vec3(.55,.42,.08),.5);'});const H=5;
  T.wall('zink',24,H,0,0,-11,0).wall('zink',24,H,0,0,11,2).wall('zink',22,H,-12,0,0,1).wall('zink',22,H,12,0,0,3).put('hitam',new THREE.PlaneGeometry(24,22,16,14).rotateX(PI/2),0,H,0,0,{shade:false});for(const x of[-8,-3,3,8])T.box('besi',.14,.2,22,x,H-.25,0,0,{shade:false});
  // rak: [x,z,panjang x, panjang z]
  const rak=(x,z,w,d)=>{const t=2.7,n=w>d;for(const y of[.1,.95,1.8,2.6])T.box('rak',w,.06,d,x,y,z);const k=Math.round((n?w:d)/2)+1;for(let i=0;i<k;i++)for(const s of[-1,1]){const u=((i/(k-1))-.5)*((n?w:d)-.1);T.box('besi',.06,t,.06,n?x+u:x+s*(w/2-.03),0,n?z+s*(d/2-.03):z+u)}
   const m=Math.floor((n?w:d)/.82);for(let i=0;i<m;i++)for(const y of[.16,1.01,1.86]){if(R()<.2)continue;const u=((i+.5)/m-.5)*(n?w:d),b=['kotak','karton','kotak','terpalK'][R()*4|0];T.box(b,n?.66:.62,.45+R()*.2,n?.62:.66,n?x+u:x,y,n?z:z+u,0,{shade:false})}return T.solid(x,z,w,d)};
  rak(4.4,7.2,.8,7.6);rak(8.4,3.2,4,.8);rak(-.4,3.4,6,.8);rak(-4.2,6,.8,4.4);rak(-8.2,2.4,4.6,.8);rak(1.4,-1.6,.8,6.2);rak(4.6,-4.2,5.6,.8);rak(-4.6,-1.6,5.2,.8);rak(-1.0,-7.6,.8,5.4);
  palet(T,11,8.4);kotak(T,11,.16,8.4,.1,1.4);T.solid(11,8.4,1.1,1.1,1);palet(T,-10.4,9.4,.2);drum(T,-10.8,9.6);drum(T,-10.1,9.2);T.solid(-10.4,9.4,1.3,1.1,1);drum(T,10.9,-4.6);T.round(10.9,-4.6,.35,.9);kotak(T,-11,0,-3.5,.2,1.2);T.solid(-11,-3.5,.8,.8,.8);palet(T,3.2,-9.8);kotak(T,3.2,.16,-9.8,-.1,1.3);T.solid(3.2,-9.8,1.1,1.1,1);bags(T,-1,9.8,4);
  T.kerusi(-9.6,-9.4,.6,'kulit').round(-9.6,-9.4,.35,.9);T.box('kayu',1.2,.75,.7,-10.8,0,-7.2).solid(-10.8,-7.2,1.3,.8,.8);for(const[a,b]of[[-11,-7.1],[-10.6,-7.3]])T.cyl('botol',.035,.04,.2,a,.75,b,7);
  sembur(T,-5,2.4,-10.95,0,1.6);sembur(T,11.95,2.1,7,-PI/2,1.2);T.wall('zink',.01,.01,0,0,0,0).wall('pintuS',1.2,2.2,8.6,.02,10.96,2);T.box('hitam',2.6,2.7,.08,8.4,0,-10.95).box('hitam',.9,.34,.08,8.4,2.85,-10.9).sign(.85,.3,8.4,3.02,-10.84,0,128,40,(g)=>word(g,'KELUAR',64,21,'bold 30px sans-serif','#ff3018'));T.keluar=[8.4,-9.9];T.mereka=[-5.4,-7.4];
  for(const l of T.lamps.slice(0,7)){const c=l.slice(3,6).map(v=>v*.62);T.box('besi',.02,1,.02,l[0],3.98,l[2],0,{shade:false}).put('kain',new THREE.ConeGeometry(.32,.2,10,1,true),l[0],4,l[2],0,{shade:false}).lum(new THREE.SphereGeometry(.08,6,5),l[0],3.9,l[2],0,c,l[7]).halo(l[0],3.86,l[2],1.5,c.map(v=>v*.3),l[7]).cone(l[0],3.9,l[2],2.1,c.map(v=>v*.7),.11)}
  T.haze=[[-5,1.6,-7,6,[.10,.075,.04]],[7,1.4,-7,6,[.05,.055,.045]],[0,1.5,6,6,[.08,.055,.03]]];return T},

 // ---------- 5. Pasar Belakang: ruang lapang antara gerai tutup, empat sudut gelap untuk menyorok
 pasar(){const T=new Tempat('pasar',[-11,11,-9.5,9.5],8,[.046,.046,.062],[[0,5.4,-1,3.2,1.6,.5,1,0],[-6.4,5,-5.2,2.1,1,.3,1,0],[6.6,5,5,2.1,1,.3,1,0],[0,4.2,-9,1.3,1.5,1.1,1,0],[7.5,3.4,-4.5,.9,.6,.16,0,0],[0,7,9,0,0,0,0,1]],{a:'simen',b:'jalan',where:'abs(q.x)<2.2&&q.y>-7.',wet:.9,span:[-13,13,-12,13]});
  T.sorok=[{x:-9.2,z:1.4,w:1.6,d:2.0},{x:-3.6,z:8.0,w:2.0,d:1.3},{x:9.2,z:-.6,w:1.6,d:2.0},{x:8.6,z:-8,w:2,d:1.3}];T.floor.paint='if(abs(q.x)<2.3&&abs(q.x)>2.14)c*=.4;'+kelam(T);
  // gerai menutup sudut gelap dari tengah
  gerai(T,-7.0,2.0,1.1,2.8,'terpalM');gerai(T,-3.9,6.2,2.8,1.1,'terpalB');gerai(T,7.0,-1.0,1.1,2.8,'terpalH');gerai(T,8.6,-6.1,2.6,1.0,'terpalK');gerai(T,3.6,7.4,2.4,1.1,'terpalU');gerai(T,-8.8,-7.2,2.4,1.1,'terpalM');
  bags(T,4.4,-7.8,5);tongSampah(T,-10,6.6,PI/2);kotak(T,-3.4,0,-7.9,.2,1.2);kotak(T,-2.7,0,-8.1,-.1,1.1);T.solid(-3.05,-8,1.5,.8,.8);drum(T,10.3,3.2);drum(T,10.3,4);T.solid(10.3,3.6,.65,1.45,.9);palet(T,-10,-3.4,.1);kotak(T,-10,.16,-3.4,0,1.2);T.solid(-10,-3.4,1.2,1.2,1);
  T.wall('bata',22,6.4,0,0,-9.5,0).wall('hitam',3,2.9,0,0,-9.46,0).box('conc',3.6,.2,1.2,0,0,-8.9).box('zink',3.8,.06,1.6,0,3,-8.8,0,{shade:false});for(const x of[-8.4,-4.8,4.8,8.4])T.wall('shut',2.7,2.6,x,.02,-9.46,0);for(const x of[-9,-6,-3,3,6,9])T.wall('kaca',1,1.4,x,4,-9.46,0);
  T.box('hitam',4,.6,.1,0,3.3,-9.3).sign(3.9,.55,0,3.6,-9.22,0,340,50,(g,W,H)=>word(g,'PASAR BELAKANG',W/2,H/2+2,'900 36px sans-serif','#e8d28a'),0);sembur(T,-6.6,3.1,-9.44,0,1.1);
  for(const[x,fc]of[[-11.05,1],[11.05,3]]){T.wall('plaster',19.4,6,x,0,0,fc);for(const z of[-7,-3,1.2,6]){T.wall(R()<.6?'shut':'pintuK',2,2.5,x+(fc===1?.03:-.03),.02,z,fc);T.wall('kaca',1,1.3,x+(fc===1?.03:-.03),3.8,z+.6,fc)}}
  for(const s of[-1,1])T.wall('conc',8.4,6,s*7,0,9.55,2).wall('shut',2.8,2.6,s*7,.02,9.52,2);T.wall('hitam',5.8,4,0,0,12.5,2).wall('conc',3,6,-2.85,0,11,1).wall('conc',3,6,2.85,0,11,3);
  for(const l of T.lamps.slice(1,3))tiangJalan(T,l,0,-.9*Math.sign(-l[2]));T.box('hitam',22,.02,.02,0,5.5,-1,0,{shade:false}).bar(.5,.1,.5,0,5.42,-1,0,[1.5,.9,.36]).halo(0,5.35,-1,2.8,[.5,.27,.08]).cone(0,5.4,-1,3.3,[1,.55,.18],.14).bar(.5,.08,.2,0,4.2,-9.3,0,[.7,.8,.6]).halo(0,4.15,-9.2,2,[.13,.15,.11]);
  for(let i=0;i<5;i++)T.box('hitam',22,.015,.015,0,4.6+i*.12,-6+i*3,0,{shade:false});T.siren=T.lamps[5];T.haze=[[0,1.2,-2,9,[.08,.055,.035]],[-7,1,2,7,[.05,.045,.045]],[7,1,-3,7,[.05,.045,.045]]];return T},

 // ---------- 6. Jalan Besar: tiga jalan raya bersimpang, dihubungkan oleh lorong belakang yang sempit di antara blok rumah kedai.
 // Blok kedai menutup pandangan dari jalan; di mulut setiap lorong ada tong sampah, peti dan pagar zink untuk berlindung
 besar(){const L=72,X=8,LR=[[2.6,-5.8,0,2.5],[-18.25,-26.25,.7,2.5],[-39.75,-47.75,-.7,2.5],[-62.2,-72,0,3]], // z mula, z tamat, tengah lorong, separuh lebar
  T=new Tempat('besar',[-X,X,-L,3],7,[.046,.050,.072],[...[-12,-33,-55].flatMap(z=>[[-5.2,5.6,z+2.6,...MERKURI.map(v=>v*2),1,0],[5.2,5.6,z-2.6,3,1.5,.46,1,0],[0,5.6,z,2.4,1.5,.7,1,0]]),[2.2,3.4,-67.6,2.3,1.35,.5,1,0],[-1.9,3.4,-2.2,.75,.95,1.0,1,0],[2.7,3.4,-23,.75,.95,1.0,1,0],[-2.7,3.4,-44.4,.75,.95,1.0,1,0]],
  {px:2048,lorong:X+.5,span:[-X-4,X+4,-L-3,5],a:'jalan',b:'kaki',where:[[-18,-6],[-39.5,-26.5],[-62,-48]].map(([a,b])=>`(q.y>${(b-1.5).toFixed(1)}&&q.y<${(b+.3).toFixed(1)})||(q.y>${(a-.3).toFixed(1)}&&q.y<${(a+1.5).toFixed(1)})`).join('||'),wet:1});
  T.terang=[[-18,-6],[-39.5,-26.5],[-62,-48]];T.lorongX=LR.map(l=>l[2]);T.sorok=LR.map(([a,b,x,w])=>({x,z:(a+b)/2,w,d:(a-b)/2-(b<-70?.6:0),hujung:true}));
  const garis=(z,c)=>`if(abs(q.y-(${z.toFixed(2)}))<.08)${c}`;
  T.floor.paint=T.terang.map(([a,b])=>{const m=(a+b)/2;return`if(q.y>${a.toFixed(1)}&&q.y<${b.toFixed(1)}){${garis(m,'if(fract(q.x/3.)>.45)c=mix(c,vec3(.75,.68,.4),.7);')}for(int i=-1;i<2;i+=2){float e=abs(q.y-(${m.toFixed(2)})-float(i)*${((b-a)/2-1.5).toFixed(2)});if(e<.09)c*=.35;else if(abs(e-.2)<.06)c=mix(c,vec3(.7,.6,.2),.45);}if(abs(q.x)<1.7&&abs(q.y-(${m.toFixed(2)}))<${((b-a)/2-1.7).toFixed(2)}&&fract(q.y/1.1)>.5)c=mix(c,vec3(.75),.55);}else `}).join('')
   // dalam lorong: longkang di tengah, bayang bangunan lembut di mulut
   +LR.map(([a,b,x,w])=>`if(q.y<${(a+.3).toFixed(2)}&&q.y>${(b-.3).toFixed(2)}){if(abs(q.x-(${x.toFixed(2)}))>${w.toFixed(2)})c*=0.;c*=.6+.3*smoothstep(1.4,0.,min(${(a+.3).toFixed(2)}-q.y,q.y-(${(b-.3).toFixed(2)})));if(abs(q.x-(${(x+w-.45).toFixed(2)}))<.14)c*=.25;}`).join('else ');
  // blok rumah kedai kiri dan kanan setiap lorong
  const papan=['KEDAI RUNCIT','TAYAR HOCK','FOTO JAYA','KLINIK GIGI','PERABOT LIM','KOPITIAM','ALAT GANTI','DOBI AMAN'],warna=['#ffb02e','#ff4a34','#4fe0e0','#7dff8a'];let np=0,ni=0;
  const D=(n,w,h,x,y,z,f)=>T.put(n,new THREE.PlaneGeometry(w,h,Math.ceil(w/1.3),Math.ceil(h/1.5)),x,y+h/2,z,f*PI/2,{shade:false});
  LR.forEach(([a,b,x,w],i)=>{for(const k of[-1,1]){const sisi=x+k*w,luar=k*(X+4),lb=Math.abs(luar-sisi),tg=(sisi+luar)/2,tex=['bata','plaster','conc'][(i+(k>0?1:0))%3],fc=k<0?1:3,h=5.8+((i*2+(k>0?1:0))%3)*.7;
    D(tex,a-b,h,sisi,0,(a+b)/2,fc).solid((sisi+k*(X+.6))/2,(a+b)/2,Math.abs(k*(X+.6)-sisi),a-b);
    // belakang kedai: pintu, paip, aircon, tingkap kecil
    const s=sisi-k*.03,m=(a+b)/2;D('pintuK',.95,2.1,s,.02,m+1.6,fc).box('zink',.6,.05,1.2,sisi-k*.3,2.3,m+1.6,0,{shade:false});D('kaca',.8,.7,s,3.4,m-1.2,fc);D('kaca',.8,.7,s,3.4,m+1.6,fc);paip(T,sisi-k*.1,m-.2,h-.3);paip(T,sisi-k*.1,b+.7,h-.3);aircon(T,sisi-k*.22,2.7,m-1.9);
    // muka kedai menghadap jalan raya: gerbang tepi, pintu gulung, papan nama
    for(const[z,f]of[[b,2],[a,0]]){if(i===0&&f===0||i===3&&f===2)continue;const o=f?-1:1,z1=z+o*.02;D(tex,lb,h,tg,0,z,f).box('conc',lb,.16,.9,tg,2.95,z+o*.42,0,{shade:false}).box(k*(f?1:-1)>0?'terpalM':'terpalH',lb,.5,.05,tg,2.5,z+o*.86,0,{shade:false});
     const n=Math.floor(lb/2.6);for(let j=0;j<n;j++){const c=sisi+k*(lb/n)*(j+.5);D('shut',lb/n-.45,2.5,c,.02,z1,f);D('kaca',.85,1.2,c-.55,3.75,z1,f);D('kaca',.85,1.2,c+.55,3.75,z1,f);if((ni++)%4===1)T.lum(new THREE.PlaneGeometry(.8,1.1),c+.55,4.35,z1+o*.02,f*PI/2,[.32,.18,.06])}
     for(let j=0;j<2;j++)T.box(tex,.3,2.95,.3,sisi+k*(.16+j*(lb/2)),0,z+o*.16,0,{shade:false});
     if((np%2)===0)T.sign(2.9,.5,sisi+k*2.3,3.42,z+o*.06,f*PI/2,240,42,(g,W,H)=>{word(g,papan[(np>>1)%8],W/2,H/2+2,'900 28px sans-serif',warna[(np>>1)%4])},0,null,.8);np++}}
   // tali, wayar dan lampu malap di lorong
   for(const z of[a-1.6,b+2.4])T.box('hitam',w*2,.015,.015,x,3.9,z,0,{shade:false})});
  // tepi lorong menutup di atas: tangga kecemasan dan jemuran
  for(const[i,k]of[[1,-1],[2,1]]){const[a,b,x,w]=LR[i],e=x+k*(w-.45),z=(a+b)/2;T.box('besi',.85,.05,2.4,e,3.05,z,0,{shade:false}).box('besi',.03,.05,2.4,e-k*.42,3.95,z,0,{shade:false});for(let j=0;j<6;j++)T.box('besi',.03,.9,.03,e-k*.42,3.05,z-1.2+j*.48,0,{shade:false})}
  ['kain','terpalK','terpalU'].forEach((n,j)=>{T.box(n,.7,.85,.02,-1.2+j*1.1,3.02,1,0,{shade:false});T.box(n,.7,.85,.02,-1.6+j*1.1,3.02,-41.35,0,{shade:false})});
  for(const l of T.lamps.slice(10)){const s=Math.sign(l[0]);T.box('besi',.5,.04,.04,l[0]+s*.25,l[1]+.05,l[2],0,{shade:false}).bar(.2,.07,.2,l[0],l[1],l[2],0,l.slice(3,6).map(v=>v*.5)).halo(l[0],l[1]-.03,l[2],1.1,l.slice(3,6).map(v=>v*.13))}
  // jalan bersambung ke kiri dan kanan, bangunan jauh
  for(const[a,b]of T.terang)for(const k of[-1,1]){const m=(a+b)/2,w=b-a;T.wall('hitam',w,3.4,k*11.8,0,m,k<0?1:3);for(let i=0;i<4;i++)T.halo(k*11.4,1+R()*.9,m-w*.36+i*w*.24,.7,[.3,.2,.07])}
  // benda di mulut lorong. Setiap satu tinggal ruang keluar kira-kira 1.6 m
  const sampah=(x,z)=>{tongSampah(T,x,z,0);bags(T,x-.2,z+.95,3)},peti=(x,z)=>{for(const q of[-.36,.36]){kotak(T,x+q,0,z,.04,1.12);T.box('kotak',.66,.42,.58,x+q,.56,z-.02,0)}for(let k=0;k<6;k++)T.cyl('botol',.034,.036,.16,x-.5+k*.2,.98,z+(k%2)*.16-.08,6,{shade:false}).cyl('botol',.012,.02,.09,x-.5+k*.2,1.14,z+(k%2)*.16-.08,5,{shade:false});return T.solid(x,z,1.45,.7,1.1)};
  const zink=(x,z,w)=>{T.box('zink',w,1.35,.06,x,.08,z);for(const q of[-w/2+.06,w/2-.06])T.box('kayu',.08,1.5,.08,x+q,0,z+.08);T.box('kayu',w,.08,.05,x,1.05,z+.06);return T.solid(x,z,w,.24,1.4)};
  T.peti=[[-.6,-5.0],[1.6,-25.3],[-1.9,-46.8]];sampah(-1.7,-5.35);peti(...T.peti[0]);
  peti(...T.peti[1]);zink(2.62,-25.9,1.1);drum(T,.55,-25.75);T.round(.55,-25.75,.32,.9);
  zink(-2.3,-47.45,1.8);peti(...T.peti[2]);palet(T,-.55,-47.1,.1);kotak(T,-.55,.16,-47.1,.1,1.25);kotak(T,-.6,.78,-47.1,-.1,1);T.solid(-.55,-47.1,1.05,1.0,1.25);
  // barang di tepi lorong, tidak menghalang laluan
  drum(T,2.1,-1.2);T.round(2.1,-1.2,.32,.9);bags(T,-1.95,-21.2,4);tongSampah(T,2.65,-22.9,PI/2);bags(T,1.3,-43,4);drum(T,-2.8,-41.4);T.round(-2.8,-41.4,.32,.9);tongSampah(T,-2.45,-66,PI/2);bags(T,-2.4,-67.7,4);
  // lori berhenti di tepi jalan
  const lori=(x,z,s,n)=>{T.box('besi',4.6,.16,1.6,x,.5,z).box('van',1.25,1.35,1.75,x+s*1.95,.5,z).box('kaca',.06,.55,1.5,x+s*2.56,1.2,z,0,{shade:false}).box(n,3.1,1.55,1.85,x-s*.55,.66,z).box('kayupapan',3.14,.5,1.9,x-s*.55,.62,z);for(const q of[-1.55,-.8,1.75])for(const e of[-.72,.72])T.put('getah',new THREE.CylinderGeometry(.42,.42,.24,12).rotateX(PI/2),x+s*q,.42,z+e,0);return T.solid(x,z,5,1.95,2.3)};
  const kr=(x,z,ry,m)=>T.kereta(x,z,ry,m);kr(-6.2,-8.4,0,'kereta1');lori(5.8,-8.4,-1,'terpalH');kr(5.8,-16.3,PI,'kereta3');lori(6.3,-29.2,-1,'terpalB');kr(-5.6,-37,0,'kereta1');kr(-6.1,-50.6,0,'kereta3');lori(5.4,-51,-1,'terpalM');
  // sekatan jalan raya polis: kereta polis, papan sekatan berjalur dan kon
  T.polis=[[6.7,-11.4],[-6.5,-33.2],[6.1,-57]];for(const[x,z]of T.polis){kr(x,z,x>0?PI:0,'kereta2');T.bar(.24,.13,.5,x,1.36,z-.34,0,[.08,.2,1.3],3).bar(.24,.13,.5,x,1.36,z+.34,0,[1.1,.08,.08],4).halo(x,1.5,z-.3,2.8,[.03,.08,.42],3).halo(x,1.5,z+.3,2.4,[.34,.03,.03],4)}
  for(const[x,z]of[[-1.2,-12.4],[2.4,-33],[-2.2,-54.6]]){for(const s of[-1,1])T.box('besi',.06,1,.5,x+s*1.15,0,z);T.box('jalurP',2.6,.26,.05,x,.72,z).box('jalurP',2.6,.2,.05,x,.36,z).solid(x,z,2.7,.45,.9);T.SOLIDS.at(-1).tembus=true;T.bar(.12,.12,.08,x-1.15,1.02,z,0,[1.2,.5,.08],3).halo(x-1.15,1.08,z,.8,[.4,.16,.02],3);for(const s of[-1,1])T.put('jalurP',new THREE.CylinderGeometry(.03,.15,.55,8,2),x+s*1.75,.29,z+.35,0,{shade:false})}
  for(const l of T.lamps.slice(0,9))l[0]?tiangJalan(T,l,Math.sign(l[0])*1.1,0):T.bar(.5,.1,.5,0,5.62,l[2],0,[1.3,.9,.45]).halo(0,5.55,l[2],2.6,[.42,.26,.1]).box('hitam',16,.02,.02,0,5.7,l[2],0,{shade:false});
  {const x=2.2,z=-67.6;T.box('hitam',.02,1.4,.02,x,3.44,z,0,{shade:false}).bar(.24,.07,.24,x,3.4,z,0,[.8,.55,.25]).halo(x,3.36,z,1.3,[.16,.11,.05])}
  T.wall('conc',16,6,0,0,3,2).wall('conc',16,6,0,0,-L-.2,0).wall('hitam',3.4,3,0,0,-L-.15,0);T.haze=[[0,1.2,-12,9,[.07,.06,.045]],[0,1.2,-33,9,[.07,.06,.045]],[0,1.2,-55,9,[.07,.06,.045]]];return T}});
