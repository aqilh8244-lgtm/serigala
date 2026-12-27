// Tujuh tempat misi 4. Setiap satu bernama dan boleh diguna semula melalui tempat('nama'), sama seperti tempat3.js.
//  himpun  Tapak Perhimpunan, Jalan Gudang dan Dataran Panggung (satu tempat, tiada muat semula)      servis  Lorong Servis dan Belakang Kedai     lama   Jalan Lama (berulang setiap PETAK meter)
//  celah   Celah Rumah Kedai      flat    Flat Seri Perdana (sisi)             atap   Atap Rumah Kedai (sisi)      raya  Jalan Raya Timur
// Data tambahan: halang [{p,arah,jenis,..}] = halangan pantas (celah, servis), rintang [{z,jenis,..}] = halangan pandangan sisi,
// aras(z) = tinggi lantai pada z, atau null bila jurang.
import * as THREE from 'three';
import {Tempat,PAINT,BAHAN,neonText,bags,word,rect,flat,crack,stain,drip,R} from './kelab.js';
import {aircon,paip,tongSampah,drum,kotak} from './lorong.js';
import './tempat3.js';
const PI=Math.PI,OREN=[2.5,1.15,.30],MERKURI=[1.25,1.45,1.1],KALIMA=[1.25,1.4,1.15],O={shade:false};export const PETAK=48;
const salin=(n,s)=>[...PAINT[n].slice(0,3),s,...PAINT[n].slice(4)];
Object.assign(PAINT,{bataP:salin('bata',3),plasterP:salin('plaster',3),concP:salin('conc',3),jalanP:salin('jalan',4),kakiP:salin('kaki',2),
 kainM:[64,64,(x,w,h)=>{flat('#7e1410')(x,w,h);for(let i=0;i<6;i++)rect(x,'#0003',i*11,0,4,h);stain(x,w,h,3)},1.6],
 genting:[128,128,(x,w,h)=>{flat('#6e3420')(x,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){x.fillStyle=`hsl(${12+R()*8},${40+R()*18}%,${20+R()*11}%)`;x.beginPath();x.ellipse(i*16+8,j*16+4,7.6,13,0,0,PI);x.fill();rect(x,'#0006',i*16,j*16,1.5,16)}stain(x,w,h,7)},1.6],
 catflat:[128,128,(x,w,h)=>{flat('#8d9a86')(x,w,h);rect(x,'#4c6a62',0,h*.62,w,h*.38);rect(x,'#2f443f',0,h*.61,w,3);stain(x,w,h,10);drip(x,w,h,7);crack(x,w,h,4)},2.9],
 pintuF:[64,128,(x,w,h)=>{rect(x,'#20303a',0,0,w,h);rect(x,'#35566a',4,4,w-8,h-4);for(let i=0;i<5;i++)rect(x,'#1c2c36',10+i*10,10,3,h-20);for(let j=0;j<4;j++)rect(x,'#1c2c36',6,20+j*28,w-12,3);rect(x,'#c0a860',w-14,64,5,8);stain(x,w,h,3)},0]});
// satah dinding dengan petak kasar. f: 0 selatan, 1 timur, 2 utara, 3 barat
const D=(T,n,w,h,x,y,z,f)=>T.put(n,new THREE.PlaneGeometry(w,h,Math.max(1,Math.ceil(w/1.3)),Math.max(1,Math.ceil(h/1.5))),x,y+h/2,z,f*PI/2,O);
const terang=k=>l=>[...l.slice(0,3),...l.slice(3,6).map(v=>v*k),...l.slice(6)];
const lampuJalan=(T,l,ax=0,az=0)=>{T.cyl('besi',.05,.08,l[1]+.1,l[0]+ax,0,l[2]+az,6,O).round(l[0]+ax,l[2]+az,.14);if(ax||az)T.box('besi',Math.abs(ax)+.08,.06,Math.abs(az)+.08,l[0]+ax/2,l[1]+.04,l[2]+az/2,0,O);kepala(T,l)};
const kepala=(T,l,s=1)=>{const c=[l[3]*.55,l[4]*.6,l[5]*.8];return T.bar(.42*s,.08,.42*s,l[0],l[1]+.02,l[2],0,c.map(v=>v*1.1)).halo(l[0],l[1]-.03,l[2],2.4*s,c.map(v=>v*.36)).cone(l[0],l[1],l[2],2.7*s,c.map(v=>v*.7),.12)};
// tali mentol antara dua titik
const mentol=(T,a,b,n=10,turun=.8)=>{let p=null;for(let i=0;i<=n;i++){const k=i/n,q=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*PI)*turun,a[2]+(b[2]-a[2])*k];if(p){const l=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);T.put('hitam',new THREE.BoxGeometry(l,.014,.014).rotateZ(Math.atan2(q[1]-p[1],Math.hypot(q[0]-p[0],q[2]-p[2]))),(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,-Math.atan2(q[2]-p[2],q[0]-p[0]),O)}if(i&&i<n)T.lum(new THREE.OctahedronGeometry(.06),q[0],q[1]-.08,q[2],0,i%4?[1.1,.7,.26]:[1,.2,.1]);p=q}};
const papan=['KEDAI JAM WAH','TILAM & PERABOT','KEDAI GAMBAR','RESTORAN ALI','BENGKEL TIMUR','UBAT LAMA','KEDAI EMAS','KASET & RADIO'],wn=['#ffb02e','#ff4a34','#4fe0e0','#7dff8a'];
const nama=(T,i,x,y,z,ry,s=1,ch=0)=>T.sign(2.9*s,.5*s,x,y,z,ry,240,42,(g,W,H)=>word(g,papan[i%8],W/2,H/2+2,'900 28px sans-serif',wn[i%4]),ch,null,.85);

// api dalam tong minyak, kerusi plastik terbalik, risalah bertaburan
const API=[[-6.2,-1.4],[7.4,2.6],[-13.6,22.2],[-29.8,20.2]];
const apiTong=(T,x,z)=>{drum(T,x,z);for(const[a,h,w,c]of[[0,.5,.3,[.6,.18,.025]],[1.6,.34,.34,[.45,.1,.01]],[3.1,.62,.17,[.75,.32,.07]],[4.7,.42,.2,[.65,.24,.04]]])T.lum(new THREE.ConeGeometry(w/2,h,5,1,true),x+Math.cos(a)*.11,.84+h/2,z+Math.sin(a)*.11,a,c,1);T.halo(x,1.2,z,2.0,[.26,.09,.02],1);return T.round(x,z,.34,1)};
const kerusiP=(T,x,z,ry,baring=0,n='kainM')=>{const L=[[.4,.04,.4,0,.42,0],[.4,.42,.04,0,.65,-.19]];for(const a of[-.17,.17])for(const b of[-.17,.17])L.push([.04,.42,.04,a,.21,b]);for(const[w,h,d,a,b,c]of L){const g=new THREE.BoxGeometry(w,h,d).translate(a,b,c);if(baring===1)g.rotateX(PI/2).translate(0,.22,0);if(baring===2)g.rotateZ(PI/2).translate(0,.21,0);T.put(n,g,x,0,z,ry)}};
const risalah=(T,x0,x1,z0,z1,n)=>{for(let i=0;i<n;i++)T.put(i%5?'plaster':'kainM',new THREE.PlaneGeometry(.22,.3).rotateX(-PI/2),x0+R()*(x1-x0),.022+i%3*.003,z0+R()*(z1-z0),R()*6,O)};
// deret rumah kedai sepanjang x (f 0 = muka ke selatan, 2 = ke utara) dengan kaki lima, tingkap dan papan nama
const deret=(T,x0,x1,z,f,i=0,lebar=5.2)=>{const n=Math.max(1,Math.round((x1-x0)/lebar)),u=(x1-x0)/n,s=f===0?1:-1;for(let k=0;k<n;k++){const x=x0+u*(k+.5),t=5.6+((k+i)*7%3)*.7;D(T,['plaster','bata','conc'][(k+i)%3],u,t,x,0,z,f);D(T,'shut',u-1.5,2.7,x,.02,z+s*.03,f);T.box('conc',u,.16,1.4,x,3,z+s*.7,0,O);T.box('plaster',.28,3,.28,x-u/2+.14,0,z+s*1.25).round(x-u/2+.14,z+s*1.25,.2);
 for(const q of[-.27,.27])if((k*3+i+(q>0))%4===1)T.lum(new THREE.PlaneGeometry(.95,1.25),x+u*q,4.45,z+s*.05,f*PI/2,[.34,.19,.06]);else D(T,'kaca',.95,1.25,x+u*q,3.85,z+s*.04,f);if((k+i)%3!==2)nama(T,k+i,x,3.5,z+s*1.44,f*PI/2)}};
// ---------- Jalan Gudang (z 18.4 hingga 26): dari pintu pagar tapak ke Dataran Panggung di barat
function jalanGudang(T){
 // blok antara tapak dan jalan: tidak boleh ditembusi
 T.solid(-14.65,16.3,18.7,4.3,5).solid(12.65,16.3,14.7,4.3,5).solid(-22,.6,4,35.8,5).solid(-2,30.1,44,8.2,5);
 deret(T,-24,-5.32,18.4,0,1);deret(T,5.32,20,18.4,0,3);deret(T,-24,20,26,2,2);D(T,'plaster',8,6.4,-24,0,30,3);D(T,'hitam',8,6,20.2,0,22.2,3);
 for(const i of[12,13,14]){const l=T.lamps[i];lampuJalan(T,l,0,l[2]>22?.9:-.9)}for(const x of[14,2,-9,-20])T.box('hitam',.02,.02,7.6,x,5.9,22.2,0,O);
 // kereta di tepi jalan, gerai burger, barang kedai, sampah
 T.kereta(8.6,24.9,0,'kereta1');T.kereta(-12.6,19.5,.03,'kereta2');gerai(T,-5.6,25.1,PI,'BURGER RAMLAN');tongSampah(T,3.4,25.3);bags(T,1.6,25.5,4);bags(T,-21.6,25.3,4);kotak(T,-15.4,0,25.4,.2,1.1);kotak(T,-14.7,0,25.5,-.1,1.1);kotak(T,-15.1,.55,25.45,.1);T.solid(-15,25.45,1.6,.8,1.1);drum(T,6.6,19.2);T.round(6.6,19.2,.32,.9);
 // sekatan polis di timur
 for(const z of[19.6,22.2,24.8])palangP(T,15.6,z,PI/2);T.solid(17.9,22.2,4.2,7.6,1.4)}
const palangP=(T,x,z,ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry);for(const a of[-.8,.8])T.box('besi',.06,.95,.07,x+a*c,0,z-a*s,ry).box('besi',.07,.05,.5,x+a*c,0,z-a*s,ry);for(let i=0;i<6;i++){const a=-.9+i*.36;T.box(i%2?'plaster':'kainM',.36,.22,.05,x+a*c,.72,z-a*s,ry,O)}return T.solid(x,z,Math.abs(s)>.7?.5:2,Math.abs(s)>.7?2:.5,1)};
// gerai tolak dengan payung kanvas dan mentol
const gerai=(T,x,z,ry,t)=>{const s=Math.cos(ry)<0?-1:1;T.box('kayupapan',1.9,.85,.9,x,.12,z,ry).box('besi',1.96,.05,.96,x,.97,z,ry).box('kainM',2.5,.06,1.7,x,2.25,z+s*.2,ry,O);for(const a of[-.9,.9])T.box('besi',.05,1.35,.05,x+a,.97,z-s*.35,0,O);T.bar(.07,.12,.07,x,2.05,z+s*.1,0,[2,1.4,.6]).halo(x,2.05,z+s*.1,1.5,[.5,.32,.12]);T.sign(1.9,.4,x,1.95,z+s*1.06,ry,200,42,(g,W,H)=>word(g,t,W/2,H/2+2,'900 25px sans-serif','#ffd24a'),0,null,.8);return T.solid(x,z,2,1,1)};
// ---------- Dataran Panggung (x -47 hingga -24, z 12 hingga 34): panggung wayang lama, pokok besar, pasar tutup, perhentian teksi
function dataran(T){
 T.solid(-40.5,-1,13,26,5).solid(-27,-1,6,26,5).solid(-32,-2.4,4,24.2,5);
 // utara: kedai di kiri dan kanan mulut lorong servis (x -34 hingga -30)
 deret(T,-47,-34,12,0,4,4.4);deret(T,-30,-24,12,0,6,6);T.wall('bata',3.6,4.6,-34,0,10.2,1).wall('bata',3.6,4.6,-30,0,10.2,3);D(T,'hitam',4,3.6,-32,0,9.2,0);T.box('bata',4,1.8,.4,-32,3.4,11.9,0,O);T.sign(2.6,.46,-32,3.1,12.12,0,240,42,(g,W,H)=>word(g,'LORONG SERVIS',W/2,H/2+2,'900 27px sans-serif','#7dff8a'),0,null,.9);T.bar(.24,.08,.2,-32,3.62,12.2,0,[.9,1,.75]).halo(-32,3.55,12.3,1.9,[.24,.28,.2]);
 // timur: sisi blok kedai, mural iklan lama
 D(T,'plaster',6.4,6.4,-24,0,15.2,3);T.sign(4.6,2.2,-24.05,3.6,15.4,-PI/2,320,152,(g,W,H)=>{g.fillStyle='#5a2416';g.fillRect(0,0,W,H);word(g,'KOPI CAP HARIMAU',W/2,52,'900 30px sans-serif','#f0d49a');word(g,'sedap hingga ke titisan akhir',W/2,104,'600 18px sans-serif','#e0a860')},0,1,.5);
 // barat: panggung
 D(T,'plaster',22,9,-47,0,23,1);D(T,'conc',12,1.1,-46.9,7.9,23,1);T.box('conc',2.9,.34,10.4,-45.6,3.3,23,0,O);for(const z of[18.2,27.8])T.box('conc',.36,3.3,.36,-44.5,0,z).round(-44.5,z,.26);
 for(let i=0;i<13;i++)T.lum(new THREE.OctahedronGeometry(.08),-44.13,3.42,18+i*.83,0,i%2?[2,1.3,.45]:[1.7,.5,.2]);T.box('conc',1.4,.16,9,-46.3,0,23).box('conc',.7,.3,9,-46.65,0,23);T.solid(-46.4,23,1.2,9,.3);
 for(const z of[20.6,23,25.4])D(T,'pintuS',2,2.6,-46.95,.3,z,1);T.lum(new THREE.PlaneGeometry(.9,.8),-46.93,1.6,27.4,PI/2,[1.1,.75,.32]);
 T.sign(9.2,1.3,-46.8,7.0,23,PI/2,560,80,neonText('PANGGUNG TIMUR','900 58px sans-serif','#ff4a34'),1).halo(-46.2,7,23,7,[.34,.07,.04],1);
 T.sign(8.6,2.5,-46.85,4.95,23,PI/2,516,150,(g,W,H)=>{const q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'#5a1810');q.addColorStop(.5,'#b0641c');q.addColorStop(1,'#1c3040');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='#120a08';for(const[x,s]of[[110,1],[W-110,-1]]){g.beginPath();g.ellipse(x,62,30,38,0,0,7);g.fill();g.beginPath();g.moveTo(x-72,H);g.quadraticCurveTo(x-s*10,78,x+72,H);g.fill()}word(g,'MALAM TANPA BULAN',W/2,66,'900 40px Impact,sans-serif','#ffe2a0');word(g,'tayangan 9.30 malam   RM 3.50',W/2,112,'700 20px sans-serif','#ffc860')},0,1,.8);
 for(const z of[16.2,29.8])T.sign(.9,1.35,-46.9,1.5,z,PI/2,64,96,(g,W,H)=>{g.fillStyle=z<20?'#7a1c14':'#1a3a4a';g.fillRect(0,0,W,H);g.fillStyle='#e8c070';g.beginPath();g.ellipse(32,38,14,18,0,0,7);g.fill();word(g,z<20?'RINDU':'PENDEKAR',32,78,'900 13px sans-serif','#fff0c8')},0,1,.6);
 // selatan: kedai, perhentian teksi, pondok telefon
 deret(T,-47,-24,34,2,5,5.6);T.box('zink',6,.08,2,-38.6,2.5,31.7,0,O);for(const x of[-41.3,-35.9])for(const z of[31,32.4])T.box('besi',.08,2.5,.08,x,0,z,0);T.box('kayupapan',4.6,.07,.42,-38.6,.45,32.2);T.solid(-38.6,32.2,4.8,.6,.5);T.round(-41.3,31,.12).round(-35.9,31,.12);T.sign(2,.4,-38.6,2.75,30.66,PI,200,40,(g,W,H)=>word(g,'TEKSI',W/2,H/2+2,'900 30px sans-serif','#ffd24a'),0,null,.8);
 for(const x of[-29.4,-28.2]){T.box('kaca',.9,2.1,.9,x,.05,32.4).box('kainM',1,.28,1,x,2.15,32.4,0,O);T.solid(x,32.4,.95,.95,2)}T.kereta(-40.2,28.6,PI/2,'kereta3');T.kereta(-32.2,28.4,PI/2,'kereta1');
 // pasar tutup di utara: meja dan kanvas
 for(const x of[-45,-42.2,-39.4]){T.box('kayupapan',1.9,.8,.9,x,0,15).box('kainM',2.3,.05,1.7,x,2.2,15.1,0,O);for(const a of[-1.05,1.05])T.box('besi',.05,2.2,.05,x+a,0,15.8,0,O);T.solid(x,15,2,1,.9)}kotak(T,-37.7,0,14.4,.2,1.1);kotak(T,-37.6,.55,14.4,-.1);T.solid(-37.7,14.4,.8,.8,1);bags(T,-26,13.8,4);tongSampah(T,-28,13.7);
 // tengah: pokok hujan dalam bulatan batu, dililit mentol
 T.cyl('conc',1.7,1.8,.55,-35.5,0,23,14).round(-35.5,23,1.85,.6);T.cyl('kayupapan',.3,.48,4.8,-35.5,.4,23,8);for(const[a,l]of[[.4,1.7],[2.4,1.9],[4.4,1.6]])T.put('kayupapan',new THREE.CylinderGeometry(.08,.17,l,5).rotateZ(-.8),-35.5+Math.cos(a)*.7,5.5,23+Math.sin(a)*.7,-a,O);
 for(const[x,y,z,s]of[[0,7,0,2.1],[1.9,6.6,.7,1.5],[-1.7,6.7,-.9,1.6],[.3,6.5,-1.9,1.5],[-.6,6.6,1.8,1.6]])T.put('daun',new THREE.IcosahedronGeometry(s,1).scale(1,.62,1),-35.5+x,y,23+z,x*3,O);
 for(const b of[[-44.2,3.6,19],[-44.2,3.6,27],[-27.4,5.8,27.4],[-41.5,5.8,18.2]])mentol(T,[-35.5,5.2,23],b,9,.7);
 for(const i of[15,16]){const l=T.lamps[i];lampuJalan(T,l,l[0]>-35?.8:-.8)}T.bar(1.2,.06,.14,-39.4,2.42,31.4,0,[.9,1.05,.8]);palangP(T,-26,24.6,PI/2);
}
Object.assign(PAINT,{daun:[64,64,(x,w,h)=>{flat('#16240f')(x,w,h);for(let i=0;i<150;i++){x.fillStyle=`hsl(${85+R()*35},${35+R()*20}%,${10+R()*17}%)`;x.beginPath();x.ellipse(R()*w,R()*h,2+R()*3,1.4+R()*2,R()*6,0,7);x.fill()}},1.5]});

Object.assign(BAHAN,{
 // ---------- 1. Tapak Perhimpunan: tapak lapang sebelah gudang lama. Pentas di utara, pintu masuk di selatan dan timur, lorong servis di barat
 himpun(){const T=new Tempat('himpun',[-47,20,-14,34],9,[.15,.115,.095],[[-7.5,6.2,-7.6,7.5,4.7,2.2,1,0],[7.5,6.2,-7.6,7.5,4.7,2.2,1,0],[-6.5,4.6,2,3.2,1.9,.85,1,0],[6.5,4.6,2,3.2,1.9,.85,1,0],[0,4.6,8,3.4,1.95,.8,1,0],[-16.5,5,3.6,4.2,2,.6,1,0],[16.8,5,-5.6,2.4,2.6,1.9,1,0],[-14.6,4.6,-11,1.6,.9,.4,1,0],[0,3,13,0,0,0,0,0],[18,3,1,0,0,0,0,0],[.8,5.2,-8.7,3.6,2.5,1.35,1,0],
   // 11: atas pintu pagar. 12-14: Jalan Gudang. 15-19: Dataran Panggung. 20-22: siren (timur jalan, dataran)
   [0,4.6,16.4,3.4,1.8,.7,1,0],[11,6,24.6,5.6,2.9,.95,1,0],[-3,6,19.6,5.6,2.9,.95,1,0],[-17,6,24.6,5.6,2.9,.95,1,0],
   [-27.4,6.2,27.4,8,4.3,1.5,1,0],[-41.5,6.2,18.2,8,4.3,1.5,1,0],[-44.4,4.2,23,4.2,1.6,.9,1,0],[-32,3.6,12.8,1.7,1.9,1.35,1,0],[-39.4,5.6,31.4,1.5,1.7,1.3,1,0],[14.6,3,22,0,0,0,0,0],[-27.6,3,31,0,0,0,0,0],[-37,3,14,0,0,0,0,0],
   // 23-26: api dalam tong
   ...API.map(([x,z])=>[x,2.3,z,.42,.17,.04,1,1])],
   {a:'jalan',b:'simen',where:'q.y<14.?(q.x>-20.&&(q.y<-8.6||abs(q.x)>17.4)):q.x>-24.?(q.y<20.1&&abs(q.x)>5.3||q.y>24.3):length(q-vec2(-35.5,23.))<4.6||q.x<-43.6||q.y<15.4||q.y>30.6',wet:.6,px:2048,span:[-50,24,-15,37],
   paint:'c*=.72+.42*texture2D(b,q*.07).r;if(abs(q.y+8.6)<.08&&abs(q.x)<17.4)c*=.45;if(q.y>18.4&&q.x>-24.){if(abs(q.y-20.1)<.09||abs(q.y-24.3)<.09)c*=.35;if(abs(q.y-22.2)<.06&&fract(q.x/3.)>.5)c=mix(c,vec3(.7),.45);}if(q.x<-24.&&q.y>12.){float d=length(q-vec2(-35.5,23.));if(abs(d-4.6)<.09||abs(q.x+43.6)<.09)c*=.35;if(q.y>25.&&q.y<30.6&&q.x>-42.&&q.x<-29.&&abs(fract(q.x/2.7)-.5)<.025)c=mix(c,vec3(.75),.4);}'});
  // gudang di belakang pentas
  D(T,'zink',40,8,0,0,-14,0);for(const x of[-15,-9.6,9.6,15]){D(T,'shut',3.6,3.4,x,.02,-13.96,0);D(T,'kaca',2.6,.8,x,5.2,-13.96,0)}T.box('conc',40,.3,.5,0,3.9,-13.8,0,O);
  // pentas, bendera merah, pembesar suara lama
  T.box('kayupapan',8,.8,3.4,0,0,-11.4).solid(0,-11.4,8,3.4,.8).box('kayupapan',1.6,.4,.6,4.7,0,-11.4).solid(4.8,-11.4,1.6,.8,.4);T.box('kainM',8.1,.72,.05,0,.04,-9.68,0,O);
  T.box('besi',.08,4.4,.08,-3.9,.8,-12.9,0,O).box('besi',.08,4.4,.08,3.9,.8,-12.9,0,O);T.box('kainM',7.8,2.2,.05,0,2.7,-12.9,0,O);T.sign(7,1.6,0,3.8,-12.86,0,512,118,(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e9d9ac';g.font='400 66px "Permanent Marker",Impact,sans-serif';g.fillText('SERIGALA MALAM',W/2,H/2-8,W-30);g.font='700 22px sans-serif';g.fillStyle='#e0b050';g.fillText('MALAM PENGISYTIHARAN',W/2,H-14)},0,null,.75);
  for(const s of[-1,1])for(const y of[0,1.25]){T.box('hitam',1.05,1.2,.8,s*5.2+(s>0?1.3:0),y,-10.6);for(const[dy,r]of[[.36,.3],[.86,.2]])T.put('getah',new THREE.CylinderGeometry(r,r*.7,.06,14).rotateX(PI/2),s*5.2+(s>0?1.3:0),y+dy,-10.18,0,O)}T.solid(-5.2,-10.6,1.2,1,2.4).solid(6.5,-10.6,1.2,1,2.4);
  T.cyl('krom',.018,.018,1.42,0,.8,-10.35,6,O).cyl('besi',.16,.18,.03,0,.8,-10.35,10,O).cyl('hitam',.035,.03,.12,0,2.2,-10.35,8,O);T.mik=[0,-10.35];T.pentas=.8;
  // lampu limpah atas tiang
  for(const l of T.lamps.slice(0,2)){T.cyl('besi',.07,.1,6.4,l[0]*1.1,0,l[2]-1.4,6,O).round(l[0]*1.1,l[2]-1.4,.16);for(const k of[-.35,.35])T.bar(.5,.36,.12,l[0]*1.05+k,6.2,l[2]-1.1,0,[2.2,1.8,1.05]);T.halo(l[0]*1.05,6.35,l[2]-.95,4.4,[.75,.5,.24]).cone(l[0],6.2,l[2],4.4,[1,.68,.34],.10)}
  for(const[a,b]of[[[-8.2,6,-8.8],[-17,5,3.6]],[[-8.2,6,-8.8],[0,5.2,8]],[[8.2,6,-8.8],[0,5.2,8]],[[8.2,6,-8.8],[17,5,4]],[[-17,5,3.6],[0,5.2,8]],[[17,5,4],[0,5.2,8]]])mentol(T,a,b,11,1.1);T.cyl('besi',.06,.08,5.3,0,0,8,6,O).round(0,8,.15).cyl('besi',.06,.08,5.1,17,0,4,6,O).round(17,4,.15);
  T.box('besi',.05,1.1,.05,.8,5.2,-8.9,0,O).box('besi',15.4,.05,.05,0,6.3,-8.9,0,O);kepala(T,T.lamps[10],.8);lampuJalan(T,T.lamps[5],-.5);lampuJalan(T,T.lamps[6],.6);T.bar(.3,.1,.2,-14.6,4.6,-13.8,0,[1,.6,.25]).halo(-14.6,4.5,-13.6,2,[.3,.17,.07]);
  // barat: rumah kedai rendah, dan mulut lorong servis di z 5.6 hingga 9.2
  D(T,'plaster',19.6,5.6,-20,0,-4.2,1);D(T,'bata',8.6,5.6,-20,0,9.9,1);for(const z of[-11,-6.5,-2,2.5,7.6,11.8]){D(T,'shut',3,2.7,-19.96,.02,z,1);D(T,'kaca',1.1,1.2,-19.96,3.7,z-.8,1);D(T,'kaca',1.1,1.2,-19.96,3.7,z+.8,1);if(z<10)nama(T,z+20|0,-19.9,3.2,z,PI/2)}T.box('conc',1.4,.16,24,-19.3,2.95,-1.9,0,O);
  // timur: pintu kenderaan di z -2 hingga 4
  D(T,'conc',12,5.6,20,0,-8,3);D(T,'plaster',10,5.6,20,0,9,3);for(const z of[-11,-6,7.4,11.8]){D(T,'shut',3,2.7,19.96,.02,z,3);D(T,'kaca',1.1,1.2,19.96,3.7,z,3);nama(T,z+30|0,19.9,3.2,z,-PI/2)}D(T,'hitam',6,4,23.6,0,1,3);
  // selatan: pagar zink, pintu pagar dua daun, dan laluan pendek ke Jalan Gudang
  for(const s of[-1,1]){D(T,'zink',14.6,2.6,s*12.7,0,14,2);D(T,'bata',14.6,5.4,s*12.7,0,16.6,2);for(const x of[7.6,12,16.6])D(T,'kaca',1.2,1.3,s*x,3.5,16.56,2);D(T,'bata',4.4,5.4,s*5.32,0,16.2,s<0?1:3);T.box('besi',.18,3.6,.18,s*5.2,0,14.15)}
  T.box('besi',10.6,.2,.16,0,3.6,14.15,0,O);T.sign(5.6,.8,0,4.2,14.05,PI,336,48,(g,W,H)=>word(g,'GUDANG KASTAM LAMA',W/2,H/2+2,'900 27px sans-serif','#e9d9ac'),0,null,.7).sign(5.6,.8,0,4.2,14.25,0,336,48,(g,W,H)=>word(g,'GUDANG KASTAM LAMA',W/2,H/2+2,'900 27px sans-serif','#e9d9ac'),0,null,.7);
  T.door('pagarL','zink',-5.1,14.15,5.05,2.5,0,-1.5).door('pagarR','zink',5.1,14.15,5.05,2.5,PI,1.5);kepala(T,T.lamps[11],.7);
  jalanGudang(T);dataran(T);
  // kesan rempuhan: api, kerusi, kain rentang jatuh, risalah, kotak dan pembesar suara
  for(const[x,z]of API)apiTong(T,x,z);T.lapis='rusuh';/* hanya selepas serbuan: misi4.js */[[-3.4,-5.4,.4,1],[-2.2,-6.1,2,2],[3.8,-5.8,1.1,2],[5.6,-2.2,.3,1],[-4.8,1.8,2.6,2],[1.6,3.9,.9,1],[4.6,5.6,4,2],[-8.2,4.9,1.9,1],[8.4,-3.4,.2,0],[-7.6,-4.6,3.4,0],[-1.4,7.4,5,2],[11.6,.4,2.2,1]].forEach(([x,z,y,b],i)=>kerusiP(T,x,z,y,b,['plaster','kainM','kayupapan'][i%3]));
  T.put('kainM',new THREE.PlaneGeometry(5.2,.95,6,1).rotateX(-PI/2),2.2,.02,-1.2,.35,O).put('plaster',new THREE.PlaneGeometry(4.2,.12).rotateX(-PI/2),2.2,.026,-1.2,.35,O);risalah(T,-10,10,-6,11,46);risalah(T,-22,8,20,25,22);risalah(T,-43,-26,15,30,24);
  kotak(T,8.9,0,8.8,.2,1.2);kotak(T,9.7,0,8.9,-.1,1.2);kotak(T,9.3,.6,8.85,.3,1.1);T.solid(9.3,8.85,1.6,.8,1.2);palangP(T,-6.6,7.6,0);palangP(T,7,-4.4,0);palangP(T,-20.6,21.4,PI/2);T.lapis=null;
  /* kereta polis dan pintu pagar: T.zone, misi4.js */T.siren=[T.lamps[8],T.lamps[9],T.lamps[20],T.lamps[21],T.lamps[22]];T.pintu=[[0,13],[18.6,1]];T.keluar=[-32,11.2];
  // kereta, drum api, meja, kotak
  T.kereta(-16.4,-7.4,PI/2,'kereta1');T.kereta(16.4,-9.6,PI/2,'kereta3');T.kereta(14.2,10.6,.15,'kereta2');T.kereta(-13.6,11.6,-.1,'kereta3');
  for(const[x,z]of[[-10.8,-6.2],[11.2,-3.6],[9.4,11.6]]){drum(T,x,z);T.round(x,z,.32,.9).lum(new THREE.ConeGeometry(.2,.42,6),x,1.08,z,0,[2.4,1.0,.18]).halo(x,1.15,z,2,[.5,.22,.05])}
  kotak(T,-17.6,0,-12.6,.1,1.2);kotak(T,-16.8,0,-12.7,-.1,1.2);kotak(T,-17.2,.6,-12.6,.2,1.1);T.solid(-17.2,-12.6,1.7,.9,1.1);bags(T,18.4,12.6,5);tongSampah(T,-18.6,-1.2,PI/2);T.box('meja',1.6,.05,.7,-7.6,.74,10.6);for(const a of[-.7,.7])T.box('besi',.05,.74,.6,-7.6+a,0,10.6);T.solid(-7.6,10.6,1.7,.8,.8);for(let k=0;k<6;k++)T.cyl('botol',.035,.04,.2,-8.2+k*.24,.79,10.6+(k%2)*.2-.1,6,O);
  T.haze=[[0,1.4,-6,13,[.12,.075,.04]],[-10,1.2,4,10,[.08,.05,.03]],[10,1.2,4,10,[.08,.05,.03]],[0,1.2,10,11,[.07,.05,.035]],[-8,1.2,22,12,[.08,.05,.03]],[12,1.2,22,10,[.07,.05,.045]],[-35,1.3,20,14,[.085,.06,.04]],[-40,1.2,29,11,[.06,.06,.05]]];return T},

 // ---------- 2. Lorong Servis (z 3 hingga -38) ke Belakang Kedai (halaman), jalan keluar di timur dengan pagar zink
 servis(){const CP=[1.35,1.5,1.2],T=new Tempat('servis',[-8,27,-57,3],7,[.27,.26,.27],[[-1.2,4.2,-3,3.2,1.6,.5,1,0],[1.2,4.2,-15,1.8,2.2,1.85,1,0],[-1.2,4.2,-27,3.2,1.6,.5,1,0],[-5.4,3.5,-43,3.2,1.9,.8,1,0],[3.6,4.2,-52.4,2.6,2.7,2.1,1,0],[2.6,3.4,-41,2.3,2.2,1.6,1,0],[12.4,4.4,-46.6,...CP.map(v=>v*1.5),1,0],[21.5,4.4,-49,2.2,1.05,.33,1,0]],{a:'jalan',b:'simen',where:'q.y<-38.&&q.x<8.',wet:.75,px:2048,span:[-9,29,-59,5],paint:'if(q.y>-38.&&abs(q.x)<.22)c*=.4;c*=.76+.36*texture2D(b,q*.09).r;'});
  // blok bangunan
  T.solid(-4.85,-17.5,6.3,41).solid(4.85,-17.5,6.3,41).solid(17.5,-21.2,19,48.6).solid(17.5,-53.5,19,7);
  for(const s of[-1,1]){const x=s*1.7,f=s<0?1:3;for(let i=0;i<6;i++){const z=-.4-i*6.8,n=['bata','conc','plaster'][(i+(s>0?1:0))%3],w=i===5?7:6.8,c=i===5?-34.5:z;D(T,n,w,5.4+(i%3)*.6,x,0,c,f);const e=x-s*.02;if((i+s)%2)D(T,'pintuK',.95,2.1,e,.02,c+1.4,f);D(T,'kaca',.8,.8,e,3.3,c-1.4,f);paip(T,x-s*.1,c-2.9,5);if(i%2)aircon(T,x-s*.22,2.7,c+.2)}}
  D(T,'hitam',3.4,5,0,0,3,2);for(const z of[-6,-13,-21,-30])T.box('hitam',3.4,.015,.015,0,3.8,z,0,O);['kain','terpalB','kainM'].forEach((n,j)=>T.box(n,.62,.85,.02,-.9+j*.85,2.95,-21,0,O));
  for(const l of T.lamps.slice(0,3)){const s=Math.sign(l[0]);T.box('besi',.5,.05,.05,l[0]+s*.25,l[1]+.05,l[2],0,O);kepala(T,l,.7)}
  bags(T,-1.25,-9.6,3);tongSampah(T,1.2,-18.6,PI/2);bags(T,1.25,-32.4,3);
  // halangan pantas dalam lorong
  T.halang=[];for(const[z,j]of[[-11.6,0],[-25,1]]){for(let k=0;k<4;k++)j&&k%2?drum(T,-1.25+k*.84,z):kotak(T,-1.25+k*.84,0,z+(k%2)*.08,.1*k,1.24);T.solid(0,z,3.4,.7,.7);T.halang.push({p:[0,z],arah:PI,jenis:'lompat',d:.42})}
  // halaman: port lama. Sofa buruk, meja, peti, papan dart
  D(T,'bata',6.3,6,-4.85,0,-38,0);D(T,'plaster',6.3,6,4.85,0,-38,0);D(T,'conc',19,6.4,-8,0,-47.5,1);D(T,'bata',16,6.4,0,0,-57,0);D(T,'conc',7.5,6.2,8,0,-41.75,3);D(T,'plaster',7,6.2,8,0,-53.5,3);
  for(const x of[-5.6,4.8]){D(T,'pintuK',1,2.1,x,.02,-37.97+(-.04),0);D(T,'kaca',.9,1,x+1.3,3.4,-38.01,0)}for(const x of[-6,-2,2,6]){D(T,x%4?'shut':'pintuS',x%4?2.6:1.1,x%4?2.5:2.1,x,.02,-56.97,0);D(T,'kaca',1,1.1,x,3.8,-56.97,0)}
  T.sofa(-6.6,-47,PI/2,2,'kulit');T.solid(-6.6,-47,.9,2.1,.8);T.kerusi(-4.2,-45.2,PI,'plastikM').round(-4.2,-45.2,.34,.9);T.kerusi(-4.4,-49.4,.3,'plastikB').round(-4.4,-49.4,.34,.9);T.box('kotak',1,.44,.8,-5,0,-47.2,.1).solid(-5,-47.2,1,.8,.5);for(let k=0;k<4;k++)T.cyl('botol',.035,.04,.2,-5.3+k*.2,.44,-47.3+(k%2)*.25,6,O);
  T.box('terpalM',4.6,.05,3.4,-6,2.75,-46.8,0,O);for(const[a,b]of[[-3.8,-45.2],[-3.8,-48.4]])T.cyl('besi',.03,.03,2.75,a,0,b,5,O);
  T.lum(new THREE.SphereGeometry(.07,6,5),-5.4,3.4,-43,0,[1.2,.8,.35]).halo(-5.4,3.36,-43,1.8,[.3,.18,.07]).box('hitam',.02,1.2,.02,-5.4,3.44,-43,0,O);T.bar(1.2,.06,.1,2.6,3.45,-38.1,0,[.9,1.05,.8]).halo(2.6,3.4,-38.3,2,[.14,.17,.12]);T.bar(1.2,.06,.1,3.6,4.2,-56.9,0,[.9,1.05,.8]).halo(3.6,4.2,-56.6,2.2,[.16,.19,.13]);
  kotak(T,5.9,0,-55.6,.1,1.3);kotak(T,6.7,0,-55.7,-.1,1.3);kotak(T,6.3,.62,-55.6,.2,1.2);T.solid(6.3,-55.6,1.8,.9,1.2);drum(T,-7.4,-55.8);drum(T,-6.7,-56);T.solid(-7,-55.9,1.5,.8,.9);bags(T,-7.2,-39.4,5);tongSampah(T,7.3,-39.4,PI/2);kotak(T,-7.3,0,-52,.2,1.2);T.solid(-7.3,-52,.8,.8,.7);T.motor=[[-2.2,-39.6,.3],[-.2,-55.8,PI-.2],[1.4,-55.7,PI+.1],[4.6,-39.8,-.2]];for(const[x,z]of T.motor)T.solid(x,z,.75,1.9,1);
  // laluan keluar ke timur
  const p=(z,f)=>{for(let i=0;i<3;i++){const x=11.2+i*6.3;D(T,['conc','bata','plaster'][(i+f)%3],6.4,5.6+(i%2)*.6,x,0,z,f);D(T,'shut',2.8,2.5,x-1.2,.02,z+(f?-.03:.03),f);D(T,'kaca',.9,1,x+1.6,3.4,z+(f?-.03:.03),f);if(i!==1)aircon(T,x+.4,2.9,z+(f?-.24:.24))}};p(-50,0);p(-45.5,2);D(T,'hitam',4.5,5,27,0,-47.75,3);
  for(const l of T.lamps.slice(6)){const u=l[2]>-47.75?-1:1;T.box('besi',.05,.05,1.2,l[0],l[1]+.05,l[2]-u*.6,0,O);kepala(T,l,.8)}bags(T,10.2,-49.3,4);tongSampah(T,14.4,-46,0);drum(T,20.4,-46);T.round(20.4,-46,.32,.9);bags(T,24.6,-46.2,3);
  T.door('zink','zink',18,-50,4.5,2.4,-PI/2,1.5);T.gate={zink:{x:18,z:-47.75,w:.12,d:2.25,h:3}};T.pagarX=18;T.keluar=[25.6,-47.75];
  T.haze=[[0,1.1,-8,6,[.08,.055,.035]],[0,1.1,-24,6,[.05,.06,.05]],[-3,1.2,-47,9,[.08,.06,.045]],[15,1.2,-47.7,8,[.06,.065,.055]]];return T},

 // ---------- 3. Jalan Lama: setiap PETAK meter sama tepat, jadi larian boleh dianjak semula tanpa nampak. Hujung sebenar di z = hujung
 lama(){const L=168,X=4.1,lamps=[];for(let z=2;z>-L;z-=12){const i=Math.round((2-z)/12);lamps.push([(i%2?1:-1)*2.7,5.4,z,...(i%4===2?MERKURI.map(v=>v*1.5):OREN.map(v=>v*1.6)),1,0])}lamps.push([0,2.4,14,0,0,0,0,0]);
  const T=new Tempat('lama',[-X,X,-L-7,16],8,[.12,.1,.1],lamps,{px:4096,lorong:X+.2,span:[-6,6,-L-9,18],a:'jalanP',b:'kakiP',where:'abs(q.x)>3.5',wet:.5,paint:'if(abs(abs(q.x)-3.5)<.07)c*=.35;if(abs(q.x)<.06&&fract(q.y/4.)>.5)c=mix(c,vec3(.68,.62,.42),.6);'});
  // satu petak, diulang. Tiada R() dalam gelung ini
  const W=[7,5.4,6.6,5,8,5.2,5.8,5],tx=['bataP','plasterP','concP'];for(let q=0;q<5;q++)for(const s of[-1,1]){let z=16-q*PETAK;const f=s<0?1:3,x=s*(X+.05);for(let i=0;i<8;i++){const w=W[(i*3+(s>0?2:0))%8],c=z-w/2;z-=w;if(c<-L-6)continue;const h=6.4+((i*5+(s>0?3:0))%4)*.7,e=x-s*.03;T.wall(tx[(i+(s>0?1:0))%3],w,h,x,0,c,f);D(T,'shut',w-1.4,2.6,e,.02,c,f);T.box('conc',.9,.16,w,x-s*.4,2.95,c,0,O);for(const k of[-.26,.26])D(T,'kaca',.95,1.25,e,3.7,c+w*k,f);if(i%2===0)nama(T,i+(s>0?4:0),x-s*.55,3.4,c,-s*PI/2,1,i===2?1:0);else if(i%4===1)T.lum(new THREE.PlaneGeometry(.85,1.15),e-s*.02,4.32,c+w*.26,f*PI/2,[.36,.2,.07]);if(i%3===0)T.box('besi',.42,.5,.75,x-s*.25,5.1,c,0,O);T.box(['terpalM','terpalB','terpalH'][i%3],.05,.42,w-.8,x-s*.84,2.55,c,0,O)}}
  for(const l of lamps.slice(0,-1)){const s=Math.sign(l[0]);T.box('besi',1.4,.06,.06,l[0]+s*.7,l[1]+.04,l[2],0,O);kepala(T,l,.9)}for(let z=8;z>-L;z-=12)T.box('hitam',2*X,.016,.016,0,5.9,z,0,O).box('hitam',2*X,.016,.016,0,6.1,z-.5,0,O);
  // hujung: jalan buntu, hanya celah sempit di kanan yang boleh dilalui
  T.hujung=-L+4;T.celah=[2.9,-L+1];D(T,'bata',6.1,7,-1.1,0,-L+3,0).solid(-1.35,-L+1,5.9,4);D(T,'bata',.7,7,3.95,0,-L+3,0);T.box('conc',2.4,.3,.3,2.9,2.7,-L+3,0,O);D(T,'bata',2.2,4.3,2.9,3,-L+3.02,0);D(T,'hitam',2,3,2.9,0,-L-4,0);for(const[x,f]of[[1.95,1],[3.75,3]])T.wall('concP',7,2.8,x,0,-L-.5,f);T.solid(4.05,-L,.5,6);tongSampah(T,-2.6,-L+3.7);T.box('jalurP',3.2,.5,.08,-1.2,.6,-L+3.3);T.bar(.2,.08,.2,2.9,2.62,-L+3.3,0,[1.6,1.1,.4]).halo(2.9,2.5,-L+3.4,2.2,[.5,.32,.12]);
  T.haze=[];return T},

 // ---------- 4. Celah Rumah Kedai: laluan berliku. A utara, kiri, kanan ke utara, kanan ke timur
 celah(){const B=1.6,T=new Tempat('celah',[-17.6,5,-37.6,2],7,[.34,.32,.34],[[1.1,4.3,-3,2.1,1,.3,1,0],[-1,4.3,-13,1.2,1.4,1.1,1,0],[-7,4.2,-15,2.0,.95,.28,1,0],[-15.6,4.3,-16.6,1.2,1.4,1.1,1,0],[-15.2,4.3,-25.4,2.0,.95,.28,1,0],[-16.4,4.3,-34,1.3,1.5,1.2,1,0],[-6.6,4.2,-35,2.0,.95,.28,1,0],[3,3.4,-36,1.4,1.5,1.0,1,0]].map(terang(1.6)),{a:'jalan',b:'simen',where:'false',wet:.7,px:1536,span:[-19,7,-39,4],paint:'c*=.78+.34*texture2D(b,q*.09).r;if(abs(q.y+23.2)<1.&&q.x<-14.4)c*=.03;else if(abs(q.y+23.2)<1.12&&q.x<-14.4)c*=1.5;'});
  T.solid(-9.6,-6.2,16,16.4).solid(-4.7,-26,19.4,16.8).solid(3.3,-6.2,3.4,16.4);
  const dd=(n,w,x,z,f,h=5.8)=>D(T,n,w,h,x,0,z,f);
  dd('bata',16.4,-B,-6.2,1);dd('plaster',16.4,B,-6.2,3,6.2);dd('conc',22.6,-6.3,-17.6,0,6.4);dd('bata',16,-9.6,-14.4,2);dd('plaster',3.4,3.3,-14.4,2);dd('conc',3.2,5,-16,3);dd('conc',23.2,-17.6,-26,1,6.6);dd('bata',16.8,-14.4,-26,3);dd('plaster',22.6,-6.3,-37.6,0,6.4);dd('conc',19.4,-4.7,-34.4,2);dd('bata',3.2,5,-36,3);dd('hitam',3.2,0,2,2);
  // pintu, paip, tingkap
  for(const[x,z,f]of[[-B,-3,1],[B,-9.6,3],[-9.4,-17.6,0],[-17.6,-20,1],[-14.4,-28.6,3],[-9.6,-37.6,0],[-2.4,-34.4,2]]){const a=[[0,.03],[.03,0],[0,-.03],[-.03,0]][f];D(T,'pintuK',.95,2.1,x+a[0],.02,z+a[1],f);D(T,'kaca',.85,.9,x+a[0],3.4,z+a[1],f)}
  for(const[x,z]of[[-1.5,-6.6],[1.5,-12],[-12,-17.5],[-17.5,-28],[-14.5,-20],[-4,-37.5]])paip(T,x,z,5.4);aircon(T,-1.38,2.9,-10.4);aircon(T,1.38,2.9,-5);aircon(T,-17.38,2.8,-31.6);aircon(T,-14.62,2.8,-18.6);
  for(const l of T.lamps)kepala(T,l,.7);bags(T,-1.2,.6,3);tongSampah(T,4.2,-16,PI/2);bags(T,3.2,-16.9,4);T.solid(3.4,-16,2.6,3.2);T.box('zink',.06,2.2,3.2,2.1,0,-16,0);bags(T,-16.9,-19,3);bags(T,-16.8,-36.9,3);
  // laluan: titik berturutan yang diikut kamera dan pengejar
  T.laluan=[[0,1],[0,-15.9],[-16,-16.1],[-16,-35.8],[3.4,-36]];T.halang=[];const h=(p,arah,jenis,d,x={})=>T.halang.push({p,arah,jenis,d,...x});
  T.box('conc',3.2,.8,.4,0,0,-7).box('jalurP',3.2,.2,.42,0,.5,-7,0,O).solid(0,-7,3.2,.44,.75);h([0,-7],PI,'lompat',.3);
  // pintu gulung separuh
  D(T,'shut',3.2,4.6,-7.5,1.12,-16,1);D(T,'shut',3.2,4.6,-7.56,1.12,-16,3);T.box('besi',.12,.1,3.2,-7.53,1.08,-16,0,O).solid(-7.53,-16,.2,3.2);h([-7.53,-16],-PI/2,'tunduk',.5);
  T.solid(-16,-23.2,3.2,1.9,.3);h([-16,-23.2],PI,'jurang',1.05);for(const z of[-22.15,-24.25])T.box('conc',3.2,.12,.14,-16,0,z,0,O);
  T.box('bata',3.2,1.95,.3,-16,0,-30.4).box('conc',3.2,.08,.4,-16,1.95,-30.4,0,O).solid(-16,-30.4,3.2,.34,2.05);h([-16,-30.4],PI,'panjat',.2);
  // celah sempit antara dinding dan rak paip
  T.box('zink',2.6,2.3,1.15,-5.4,0,-37).box('zink',2.6,2.3,1.15,-5.4,0,-35.05).solid(-5.4,-36,2.6,3.2);T.box('besi',2.7,.08,1,-5.4,2.3,-36.1,0,O);h([-5.4,-36.03],PI/2,'celah',1.45);
  // pintu tangga ke flat
  D(T,'pintuS',1.2,2.2,3.9,.02,-37.57,0);T.bar(.5,.12,.06,3.9,2.45,-37.5,0,[.3,1.1,.4]).halo(3.9,2.45,-37.3,1.6,[.05,.2,.08]);T.keluar=[3.9,-36.6];
  T.haze=[[0,1.1,-8,6,[.08,.055,.035]],[-9,1.1,-16,6,[.06,.055,.045]],[-16,1.1,-27,6,[.06,.06,.05]],[-5,1.1,-36,6,[.07,.055,.04]]];return T},

 // ---------- 5. Flat: koridor dilihat dari sisi timur. Tingkat atas dan bawah hanya muka bangunan
 flat(){const L=70,lamps=[];for(let z=0;z>-L;z-=8)lamps.push([-.2,2.72,z,...KALIMA.map(v=>v*((z/8)%3===-1?1.1:1.6)),1,(z/8)%4===-2?1:0]);const T=new Tempat('flat',[-1.25,1.3,-L,4],7,[.36,.39,.37],lamps,{a:'simen',b:'loji',where:'false',wet:.35,px:2048,span:[-1.4,1.45,-L-2,6],paint:'if(q.x>1.25)c*=.5;if(abs(fract(q.y/4.)-.5)<.006)c*=.5;'});
  // tiga aras: 1 = koridor sebenar
  for(const y of[-2.9,0,2.9]){for(let i=0;i<11;i++){const c=3-i*7.2;D(T,'catflat',7.2,2.9,-1.4,y,c,1);if(y>=0||i%2){D(T,'pintuF',.9,2.05,-1.36,y+.02,c+1.7,1);D(T,'pintuF',.9,2.05,-1.36,y+.02,c-1.9,1);D(T,'kaca',1.1,.95,-1.36,y+1.1,c+.1,1);if((i*7+(y>0?3:0))%5===1)T.lum(new THREE.PlaneGeometry(1.02,.86),-1.33,y+1.57,c+.1,PI/2,[.42,.27,.1])}
    if(y===0){T.box('kotak',.3,.42,.7,-1.15,0,c+.75,0);for(let k=0;k<3;k++)T.box(['getah','kain','kainM'][k],.12,.05,.24,-.86,.0,c+2.35-k*.2,.2);if(i%2)T.cyl('genting',.15,.1,.26,-1.1,0,c-1.1,8).put('terpalH',new THREE.SphereGeometry(.24,6,5),-1.1,.42,c-1.1)}}
   T.box('conc',2.85,.16,L+8,0,y+2.74,-L/2+2,0,O);T.box('conc',.14,.22,L+8,1.4,y-.02,-L/2+2,0,O);
   for(let z=5;z>-L-1;z-=3.6)T.box('conc',.2,2.74,.2,1.42,y,z,0,O);for(const h of[.5,.78,1.02])T.box('besi',.035,.035,L+8,1.42,y+h,-L/2+2,0,O)}
  // jemuran di atas kepala, buluh terkeluar
  for(let i=0;i<15;i++){const z=1-i*4.7;T.box('besi',.03,.03,2.6,1.5,2.42,z,0,O);for(let k=0;k<3;k++)T.box(['kain','terpalB','kainM','terpalK','terpalU'][(i*3+k)%5],.03,.62+(k%2)*.2,.55,1.5,1.72-(k%2)*.2,z-.8+k*.75,0,O)}
  for(const l of lamps)T.bar(.12,.05,1.1,l[0],2.68,l[2],0,l.slice(3,6).map(v=>v*1.1),l[7]).halo(l[0],2.6,l[2],1.5,l.slice(3,6).map(v=>v*.14),l[7]);
  // halangan
  T.aras=()=>0;T.rintang=[];const J=(z,jenis,x={})=>T.rintang.push({z,jenis,d:.3,...x});
  const baldi=z=>{T.cyl('terpalB',.17,.13,.34,.05,0,z,9).cyl('kainM',.16,.12,.32,.35,0,z+.12,9).cyl('krom',.17,.13,.3,-.3,0,z-.05,9);J(z,'lompat',{h:.36})},kerusi=z=>{T.kerusi(.1,z,PI/2,'plastikM').kerusi(-.45,z-.1,PI/2,'plastikB');J(z,'lompat',{h:.5,d:.34})},paipL=z=>{T.put('besi',new THREE.CylinderGeometry(.13,.13,2.7,8).rotateZ(PI/2),0,.42,z,0).box('conc',.3,.34,.34,.9,0,z).box('conc',.3,.34,.34,-.9,0,z);J(z,'lompat',{h:.55})},
   almari=z=>{T.box('kayu',1.1,.62,.55,0,0,z).box('kayupapan',1.14,.05,.6,0,.62,z);J(z,'lompat',{h:.62,d:.36})},ampaian=z=>{for(const e of[-1.1,1.1])T.box('besi',.06,2.72,.06,e,0,z);T.box('besi',2.3,.07,.07,0,1.62,z,0,O);['terpalB','kain','kainM'].forEach((n,k)=>T.box(n,.62,.62,.03,-.7+k*.7,1.0,z,0,O));J(z,'tunduk',{h:.98,d:.2})},paipA=z=>{T.put('zink',new THREE.CylinderGeometry(.2,.2,2.8,9).rotateZ(PI/2),0,1.3,z,0,O).box('besi',.06,1.5,.06,-.8,1.3,z,0,O).box('besi',.06,1.5,.06,.8,1.3,z,0,O);T.box('jalurP',2.7,.16,.04,0,1.02,z+.2,0,O);J(z,'tunduk',{h:1.0,d:.25})};
  baldi(-7);kerusi(-14);ampaian(-21);paipL(-28);baldi(-33.4);paipA(-40);almari(-46.6);ampaian(-53);kerusi(-58.4);paipA(-64);T.mula=2;T.habis=-68.6;
  T.box('conc',2.7,3,.3,0,0,-L-1.6,0,O);T.haze=[];return T},

 // ---------- 6. Atap Rumah Kedai: dilihat dari sisi timur. Setiap blok [z mula, z tamat, tinggi, jenis]
 atap(){const BL=[[5,-11,3.6,0],[-13.4,-24,3.6,1],[-26.6,-33.6,4.3,0],[-35.3,-39.4,3.5,2],[-41.2,-52,3.5,1],[-54.7,-61,4.0,0],[-62.6,-66.4,3.3,2],[-68.4,-84,2.9,0]],T=new Tempat('atap',[-2.6,2.6,-84,5],9,[.42,.41,.48],[],{a:'jalan',b:'simen',where:'false',wet:.5,px:2048,span:[-9,4,-86,7],paint:'c*=.85;'});
  T.lamps.push(...BL.filter(b=>b[3]!==2).map(([a,b,y],i)=>[i%2?-1.9:1.6,y+3.1,(a+b)/2,...(i%2?MERKURI.map(v=>v*3):OREN.map(v=>v*2.4)),1,0]),[-5,4,-12.2,2.2,.5,.4,0,1],[-5,5,-34,.4,1.6,1.6,0,0],[-5,4.6,-53.3,2.0,1.3,.4,0,0],[-5,4,-67.4,1.9,.95,.3,0,0]);
  T.aras=z=>{for(const[a,b,y]of BL)if(z<=a+.12&&z>=b-.12)return y;return null};T.blok=BL;T.rintang=[];const J=(z,jenis,x={})=>T.rintang.push({z,jenis,d:.3,...x});
  BL.forEach(([a,b,y,j],i)=>{const w=a-b,c=(a+b)/2,t=['bata','plaster','conc'][i%3];
   if(j===2){T.box('zink',2.6,.08,w,0,y-.08,c,0,O);for(const z of[a-.3,c,b+.3]){T.box('besi',2.6,.08,.08,0,y-.18,z,0,O).box('besi',.06,y-.1,.06,1.1,0,z,0,O).box('besi',.06,y-.1,.06,-1.1,0,z,0,O)}return}
   T.box(j?'genting':'tar',4.6,.22,w,0,y-.22,c,0,O);D(T,t,w,y-.2,2.3,0,c,1);for(const[z,f]of[[a,0],[b,2]])D(T,t,4.6,y-.2,0,0,z,f);T.box('conc',.16,.3,w,2.24,y-.05,c,0,O);
   for(let k=0;k<Math.floor(w/3);k++){const z=a-1.6-k*3;D(T,'kaca',1.1,1.25,2.33,y-2,z,1);if((k+i)%3===0)T.lum(new THREE.PlaneGeometry(1,1.15),2.36,y-1.38,z,PI/2,[.34,.2,.07])}
   // tangki air, antena, wayar
   T.cyl('zink',.75,.75,1.35,-1.65,y+.5,c-w*.22,12,O);for(const e of[-.45,.45])T.box('besi',.08,.5,1.1,-1.65+e,y,c-w*.22,0,O);T.cyl('besi',.025,.025,2.7,-1.9,y,c+w*.3,5,O).box('besi',.03,.03,1.1,-1.9,y+2.5,c+w*.3,0,O).box('besi',.03,.03,.8,-1.9,y+2.3,c+w*.3,0,O).box('besi',.03,.03,.5,-1.9,y+2.1,c+w*.3,0,O)});
  T.lamps.slice(0,BL.filter(b=>b[3]!==2).length).forEach(l=>{T.box('besi',.05,3.1,.05,-2.1,l[1]-3.1,l[2],0,O).box('besi',Math.abs(l[0]+2.1),.05,.05,(l[0]-2.1)/2,l[1],l[2],0,O);kepala(T,l,.7)});
  // kabel melintang, latar bangunan, papan tanda
  for(const[y,x]of[[7.4,-2.4],[7.7,-2.6],[6.9,2.2]])T.box('hitam',.02,.02,92,x,y,-40,0,O);
  for(let i=0;i<13;i++){const w=6+((i*37)%5)*.8,z=6-i*7.4,h=5.5+((i*53)%6)*.95;D(T,['conc','plaster','bata'][i%3],w,h,-9,0,z,1);for(let j=0;j<2;j++)for(let k=0;k<3;k++){const zz=z-w/2+1.1+k*(w-2)/2.2,yy=h-1.9-j*1.8;D(T,'kaca',.9,1.1,-8.96,yy,zz,1);if((i*5+j*3+k*7)%5===0)T.lum(new THREE.PlaneGeometry(.5,.8),-8.93,yy+.55,zz,PI/2,[.32,.19,.07])}}
  T.sign(6,1.3,-8.7,6.4,-12.4,PI/2,300,64,neonText('HOTEL','bold 52px sans-serif','#ff4a5a'),1).halo(-8.4,6.4,-12.4,6,[.3,.05,.06],1);T.sign(7,1.3,-8.7,7.2,-34,PI/2,340,64,neonText('WAYANG','bold 52px sans-serif','#39d8e0'),0).halo(-8.4,7.2,-34,6,[.03,.2,.22]);T.sign(7.4,1.2,-8.7,6.6,-55,PI/2,360,60,neonText('KOPITIAM','bold 48px sans-serif','#ffb02e'),0).halo(-8.4,6.6,-55,6,[.26,.16,.04]);
  // halangan atas bumbung
  const Y=z=>T.aras(z),alat=z=>{T.box('besi',.95,.6,.7,0,Y(z),z).box('hitam',.02,.4,.4,.49,Y(z)+.1,z);J(z,'lompat',{h:.62,d:.38})},paip=z=>{T.put('besi',new THREE.CylinderGeometry(.15,.15,3.6,8).rotateZ(PI/2),0,Y(z)+.38,z,0).box('conc',.3,.3,.3,1.2,Y(z),z);J(z,'lompat',{h:.54})},palang=z=>{for(const e of[-1.3,1.3])T.box('besi',.07,2.2,.07,e,Y(z),z);T.box('terpalM',2.7,1.05,.06,0,Y(z)+1.02,z,0,O).box('jalurP',2.7,.14,.08,0,Y(z)+1.0,z,0,O);J(z,'tunduk',{h:1.0,d:.2})};
  paip(-5);alat(-18.6);palang(-30);paip(-46.4);palang(-57.6);alat(-73);palang(-77.6);T.mula=3.4;T.habis=-82.4;T.haze=[[-6,2,-20,14,[.05,.05,.07]],[-6,2,-50,14,[.05,.05,.07]]];return T},

 // ---------- 7. Jalan Raya Timur: jalan lebar, jalan kecil di timur dan barat. Babak akhir
 raya(){const T=new Tempat('raya',[-12,12,-34,22],9,[.105,.1,.12],[[-6.6,6.2,-4,5.6,2.9,.95,1,0],[6.6,6.2,4,5.6,2.9,.95,1,0],[6.6,6.2,-17,4.8,2.4,.8,1,0],[-6.6,6.2,16,4.8,2.4,.8,1,0],[-11,4,3,1.0,1.2,1,1,0],[11.4,4,-6,1.0,1.2,1,1,0],[0,1.4,20,0,0,0,0,0],[0,1.4,-28,0,0,0,0,0]],{a:'jalan',b:'kaki',where:'abs(q.x)>8.&&!(abs(q.y)<4.&&q.x<0.)&&!(abs(q.y+7.)<3.&&q.x>0.)',wet:1,px:1536,span:[-18,18,-40,28],paint:'if(abs(abs(q.x)-8.)<.08)c*=.35;if(abs(abs(q.x)-.16)<.05)c=mix(c,vec3(.75,.65,.3),.7);if(abs(abs(q.x)-4.)<.06&&fract(q.y/4.)>.5)c=mix(c,vec3(.7),.5);'});
  const blok=(s,a,b,i)=>{const w=a-b,n=Math.max(1,Math.round(w/5.4)),f=s<0?1:3,x=s*12;for(let k=0;k<n;k++){const u=w/n,c=a-u*(k+.5),e=x-s*.03;D(T,['plaster','bata','conc'][(k+i)%3],u,6.4+((k+i)%3)*.8,x,0,c,f);D(T,'shut',u-1.4,2.7,e,.02,c,f);T.box('conc',1.5,.18,u,x-s*.7,3.0,c,0,O);for(const q of[-.26,.26]){D(T,'kaca',1,1.3,e,3.9,c+u*q,f)}if((k+i)%2)nama(T,k+i*2,x-s*1.42,3.5,c,-s*PI/2);else T.lum(new THREE.PlaneGeometry(.9,1.2),e-s*.02,4.55,c+u*.26,f*PI/2,[.32,.18,.06])}};
  blok(-1,26,4,0);blok(-1,-4,-38,1);blok(1,26,-4,2);blok(1,-10,-38,3);
  for(const[s,a,b]of[[-1,4,-4],[1,-4,-10]]){D(T,'hitam',a-b,5,s*17.6,0,(a+b)/2,s<0?1:3);D(T,'bata',5.6,6,s*14.8,0,a,2);D(T,'bata',5.6,6,s*14.8,0,b,0)}D(T,'hitam',24,7,0,0,27,2);D(T,'hitam',24,7,0,0,-39.5,0);
  for(const l of T.lamps.slice(0,4))lampuJalan(T,l,Math.sign(l[0])*1.9);for(const z of[12,-1,-14,-26])T.box('hitam',24,.02,.02,0,6.6,z,0,O);T.kereta(-10,11,PI/2,'kereta1');T.kereta(10,-14.5,PI/2,'kereta3');tongSampah(T,-11,-8,PI/2);bags(T,11,1.6,5);bags(T,-11,20,4);
  T.siren=[T.lamps[6]];T.haze=[[0,1.2,16,13,[.08,.075,.06]],[0,1.2,-20,13,[.08,.075,.06]],[-13,1.2,0,8,[.05,.055,.05]],[13,1.2,-7,8,[.05,.055,.05]]];return T}});
