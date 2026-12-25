// Belakang Markas: tempat geng Serigala Malam melepak. Sebahagian daripada Jalan Petaling: Along berjalan terus melalui lorong
// di sebelah markas, tanpa skrin gelap. Dibina sekali semasa game dimuatkan. Tiada lawan di sini dan tiada suara orang.
// Bahagian fail: (1) nombor untuk dilaras, (2) tempat, (3) gerakan orang, dibina sekali dan dikongsi, (4) orang, (5) sambungan.
// Kedudukan dalam bahagian 1 dan 2 dikira dari tengah tempat ini. ALIH menukarnya kepada kedudukan Jalan Petaling.
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import * as area from './kawasan.js';
import {ATTACKS} from './tuning.js';
import {Tempat,PAINT,moving,texOf,LIT,uni,bags,word,rect,flat,crack,stain,drip,R} from './kelab.js';
import {aircon,paip,tongSampah,drum,kotak} from './lorong.js';
const PI=Math.PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{clamp,damp}=THREE.MathUtils,rnd=(a,b)=>a+Math.random()*(b-a),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};

// ---------- 1. nombor untuk dilaras
export const ALIH=[area.LORONG.x,area.LORONG.z0-8];
export const SANTAI={
 nama:'Belakang Markas',kecil:'Port lepak Serigala Malam',
 tirai:[9,12.5],                            // lorong menjadi gelap antara jarak ini (m); lebih jauh, sebelah sana tidak dilukis
 pandang:3,                                // orang pandang Along bila sedekat ini (m)
 jauh:8.5,rapat:6,bayang:12,                        // lebih jauh daripada ini: badan ringkas (kira-kira 600 segi tiga), dan tiada bayang. rapat = had itu bila jalan depan turut dilukis
 gol:24,                                   // saat antara gol di TV
 // motor: [x,z,arah,cat,jenis]. jenis 0 = kapcai, 1 = motor bertangki
 motor:[[-8.7,-2.9,.22,'catMerah',0],[-8.7,-1.9,.2,'catHitam',1],[-8.7,-.9,.24,'catHijau',0],[-8.7,.1,.2,'catBiru',0],[-8.7,1.1,.22,'catMerah',1],[-8.7,2.1,.18,'catKuning',0],[-8.7,3.1,.24,'catHitam',0],[-8.7,4.1,.2,'catBiru',1],[-8.7,5.1,.22,'catMerah',0],
  [3.2,6.9,1.78,'catBiru',0],[4.2,6.9,1.8,'catMerah',1],[5.2,6.9,1.76,'catHitam',0],[6.2,6.9,1.8,'catHijau',0],[7.2,6.9,1.78,'catKuning',1]],
 // orang: x,z,arah (0 = selatan), rupa, baju, kulit, gerakan, mula (saat)
 orang:[
  {x:-3.7,z:-4.3,y:PI-.12,r:'c1',g:'tonton',tv:1},{x:-2.6,z:-4.2,y:PI,r:'bouncer1',w:[.62,.2,.16],g:'tonton',tv:1},{x:-1.5,z:-4.3,y:PI+.15,r:'c0',g:'tontonB',tv:1},{x:-3.1,z:-2.9,y:PI-.05,r:'ahli',g:'tontonB',tv:1},{x:-.5,z:-3.3,y:PI+.42,r:'c2',g:'peluk',tv:2},
  {x:3.45,z:-1.0,y:PI/2,r:'c2',g:'makan'},{x:5.15,z:-1.0,y:-PI/2,r:'bouncer1',w:[.36,.42,.5],k:.86,g:'makan'},{x:4.3,z:-1.85,y:0,r:'c0',w:[.75,.6,.5],g:'duduk'},
  {x:6.05,z:1.5,y:PI/2,r:'c1',g:'minum'},{x:7.75,z:1.5,y:-PI/2,r:'ahli',g:'dudukB'},{x:6.9,z:.65,y:0,r:'bouncer1',w:[.7,.52,.2],g:'minum'},
  {x:4.75,z:-5.9,y:PI/2,r:'c2',g:'tumbuk',beg:0},{x:5.0,z:-4.0,y:PI-.2,r:'c1',w:[.8,.7,.7],g:'peluk'},
  {x:-8.88,z:1.14,y:PI/2+.22,r:'c0',g:'motor'},{x:-6.75,z:1.0,y:-PI/2+.05,r:'ahli',g:'borak'},{x:-5.8,z:-.35,y:-.95-PI/2+1.6,r:'bouncer1',w:[.25,.3,.42],k:.9,g:'rokok'},
  {x:-1.9,z:.5,y:1.1,r:'c1',g:'borakB'},{x:-.75,z:1.6,y:-2.75,r:'c2',g:'dengar'},{x:-.5,z:.35,y:-1.35,r:'bouncer1',w:[.62,.22,.18],g:'peluk'},
  {x:4.3,z:5.2,y:1.3,r:'c0',g:'borak'},{x:5.5,z:5.35,y:-1.6,r:'ahli',g:'dengar'},
  {x:8.95,z:-2.9,y:-PI/2,r:'bouncer1',w:[.85,.8,.72],g:'tarik'}]};

// ---------- 2. tempat
const kain=c=>(x,w,h)=>{flat(c)(x,w,h);stain(x,w,h,3)};
Object.assign(PAINT,{
 catHitam:[32,32,flat('#2a2a31'),1,1],catBiru:[32,32,flat('#2b4f9c'),1,.8],catMerah:[32,32,flat('#a3201a'),1,.8],catHijau:[32,32,flat('#2f7050'),1,.8],catKuning:[32,32,flat('#c08c22'),1,.8],plastikM:[32,32,kain('#8c1f18'),1,.15],plastikB:[32,32,kain('#23466e'),1,.15],
 roda:[64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineWidth=8;x.strokeStyle='#1a191a';x.beginPath();x.arc(32,32,27.5,0,7);x.stroke();x.lineWidth=3;x.strokeStyle='#a5a7aa';x.beginPath();x.arc(32,32,22,0,7);x.stroke();x.lineWidth=1.6;for(let i=0;i<10;i++){const a=i*PI/5;x.beginPath();x.moveTo(32,32);x.lineTo(32+22*Math.cos(a),32+22*Math.sin(a));x.stroke()}x.fillStyle='#6d6f72';x.beginPath();x.arc(32,32,7,0,7);x.fill()},0,.3,1],
 plat:[64,32,(x,w,h)=>{flat('#101010')(x,w,h);word(x,'W 1994',32,17,'bold 15px sans-serif','#d8d4c4')},0],
 meja:[64,64,(x,w,h)=>{flat('#8e9296')(x,w,h);for(let i=0;i<30;i++)rect(x,'#b8bcc022',R()*w,R()*h,20,1);stain(x,w,h,3)},1,.5],
 roti:[64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#b9bcbc';x.beginPath();x.arc(32,32,31,0,7);x.fill();x.fillStyle='#8f9393';x.beginPath();x.arc(32,32,24,0,7);x.fill();x.fillStyle='#c98f45';x.beginPath();x.ellipse(29,34,18,15,.4,0,7);x.fill();x.strokeStyle='#8a5420';x.lineWidth=2;for(let i=0;i<4;i++){x.beginPath();x.arc(29,34,4+i*4,i,i+3.6);x.stroke()}x.fillStyle='#a8481a';x.beginPath();x.arc(49,19,8,0,7);x.fill()},0,.2,1],
 teh:[16,32,(x,w,h)=>{flat('#a8683a')(x,w,h);rect(x,'#e2c79c',0,0,w,7)},0,.5],kopi:[16,32,(x,w,h)=>{flat('#2a1710')(x,w,h);rect(x,'#8a8c8c',0,0,w,6)},0,.6],
 beg:[64,128,(x,w,h)=>{flat('#6a1a14')(x,w,h);rect(x,'#1d1614',0,0,w,16);rect(x,'#1d1614',0,h-14,w,14);rect(x,'#b9ab8c',0,58,w,12);stain(x,w,h,6);crack(x,w,h,3)},0],
 tilam:[64,64,(x,w,h)=>{flat('#2c4150')(x,w,h);x.strokeStyle='#15222b';x.lineWidth=2;x.strokeRect(0,0,w,h);stain(x,w,h,5)},1]});
const ex=(q,w)=>new THREE.ExtrudeGeometry(new THREE.Shape(q.map(p=>new THREE.Vector2(...p))),{depth:w,bevelEnabled:false}).translate(0,0,-w/2);
const bx=(w,h,d,x,y,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
// satu motor, kira-kira 300 segi tiga. Hala ke +x sebelum dipusing, condong sedikit pada tongkat
function motor(T,x,z,ry,cat,jenis){const P=(n,g,o)=>T.put(n,g.rotateX(.1),x,0,z,ry,o),halus={shade:false};
 for(const a of[-.62,.63]){for(const s of[-1,1]){const c=new THREE.CircleGeometry(.29,14);if(s<0)c.rotateY(PI);P('roda',c.translate(a,.29,s*.045),halus)}P('getah',new THREE.CylinderGeometry(.29,.29,.1,14,1,true).rotateX(PI/2).translate(a,.29,0))}
 P('krom',ex([[.45,.88],[.5,.89],[.655,.29],[.605,.29]],.15));P('krom',bx(.04,.035,.62,.41,1.0));for(const s of[-1,1]){P('getah',bx(.05,.05,.13,.4,1.0,s*.29),halus);P('krom',bx(.012,.18,.012,.43,1.08,s*.24),halus);P('hitam',bx(.02,.07,.11,.43,1.19,s*.27),halus)}
 P('besi',bx(.3,.26,.2,.06,.35));P('krom',bx(.12,.12,.26,.02,.36),halus);P('krom',new THREE.CylinderGeometry(.04,.03,.8,6).rotateZ(PI/2).translate(-.42,.27,.14));P('krom',ex([[-.66,.3],[-.6,.3],[-.52,.66],[-.58,.66]],.26));
 P(cat,ex([[.46,.52],[.62,.6],[.86,.47],[.82,.43],[.62,.54]],.12));P(cat,ex([[-.7,.62],[-.98,.5],[-.95,.45],[-.68,.55]],.13));P('plat',bx(.015,.1,.2,-.985,.5));
 if(jenis){P(cat,ex([[-.04,.7],[.36,.72],[.44,.84],[.3,.93],[.02,.86]],.27));P(cat,ex([[-.72,.58],[-.06,.54],[-.04,.68],[-.72,.74]],.19));P('getah',ex([[-.76,.74],[-.04,.7],[.02,.8],[-.3,.82],[-.74,.88]],.25));P('hitam',new THREE.CylinderGeometry(.1,.08,.1,9).rotateZ(PI/2).translate(.52,.9,0))}
 else{P(cat,ex([[.28,.3],[.4,.3],[.52,.76],[.45,.88],[.36,.82]],.36));P(cat,ex([[-.74,.6],[-.12,.45],[.3,.4],[.3,.5],[0,.56],[-.04,.7],[-.72,.75]],.2));P('getah',ex([[-.74,.75],[-.04,.69],[.04,.74],[-.06,.8],[-.72,.86]],.25));P(cat,ex([[.36,.88],[.52,.84],[.58,.95],[.46,1.05],[.37,1.0]],.22));P('krom',bx(.28,.02,.2,-.84,.8),halus)}
 T.lum(new THREE.CircleGeometry(.062,8).rotateY(PI/2).translate(.588,.93,0).rotateX(.1),x,0,z,ry,[.2,.17,.11]);T.lum(bx(.03,.05,.12,-.9,.62).rotateX(.1),x,0,z,ry,[.17,.012,.008]);
 const q=Math.abs(Math.sin(ry))>.7;return T.solid(x,z,q?.72:1.85,q?1.85:.72,1)}
const bangkuP=(T,x,z,n)=>T.cyl(n,.13,.18,.43,x,0,z,8).cyl(n,.17,.17,.03,x,.43,z,8);
function mejaM(T,x,z,isi){T.box('meja',.95,.035,.95,x,.72,z);for(const a of[-1,1])for(const b of[-1,1])T.box('besi',.035,.72,.035,x+a*.4,0,z+b*.4);T.solid(x,z,1.0,1.0,.8);for(const[n,a,b]of isi)n==='roti'?T.put('roti',new THREE.CircleGeometry(.15,14).rotateX(-PI/2),x+a,.765,z+b,R()*6):n==='rokok'?T.box('kertas',.09,.025,.06,x+a,.756,z+b,R()*3):T.cyl(n,.034,.028,.11,x+a,.756,z+b,8);return T}

// anjak semua yang sudah disusun sebelum dibina
function alih(T,[dx,dz]){for(const n in T.bins){const p=T.bins[n].p;for(let i=0;i<p.length;i+=3){p[i]+=dx;p[i+2]+=dz}}for(const p of[T.low,T.glow.p])for(let i=0;i<p.length;i+=3){p[i]+=dx;p[i+2]+=dz}
 for(const l of[T.lamps,T.halos,T.cones,T.haze])for(const q of l){q[0]+=dx;q[2]+=dz}for(const q of T.signs){q[2]+=dx;q[4]+=dz}for(const s of T.SOLIDS){s.x+=dx;s.z+=dz}const A=T.AREA;A.x0+=dx;A.x1+=dx;A.z0+=dz;A.z1+=dz;T.floor.span=T.floor.span.map((v,i)=>v+(i<2?dx:dz));return T}
function susun(){const O=[2.5,1.18,.33],T=new Tempat('santai',[-10,10,-8,8],6,[.066,.055,.055],[[-6.6,4.7,1.4,3.4,1.6,.46,1,0],[1.2,4.7,3.6,2.3,1.1,.31,1,0],[4.6,2.95,-.9,1.7,1.02,.44,1,0],[8.7,2.2,-2.9,.40,.50,.40,0,0],[6.0,3.6,-5.2,1.9,1.0,.40,1,0],[-2.6,1.4,-5.9,.26,.48,.70,0,2],[-2.6,2.8,-4.6,1.25,.72,.32,1,0],[6.9,2.95,1.6,1.5,.9,.4,1,0],[0,2.95,10,1.5,.78,.28,1,0],[-7.6,3.5,4.9,1.7,.82,.26,1,0],[-7.6,3.5,-2.6,1.5,.72,.23,1,0],[5.2,3.6,5.7,1.7,.82,.26,1,0]],
  {a:'simen',b:'jalan',where:`q.x<${(-6.4+ALIH[0]).toFixed(3)}`,span:[-11.5,11.5,-9.5,12],px:1024,wet:.35,paint:`q-=vec2(${ALIH.map(v=>v.toFixed(3)).join()});if(q.y>8.)c*=.62;if(abs(q.y-11.9)<.07||abs(q.x)>1.12&&q.y>8.)c*=.45;c*=.66+.5*texture2D(b,q*.09).r;if(abs(q.x+6.4)<.05)c*=.5;if(max(abs(q.x-6.2)-2.3,abs(q.y+5.7)-1.45)<0.){c=vec3(.10,.15,.19)*(.8+.5*texture2D(b,q*.2).r);vec2 m=abs(fract(q)-.5);if(max(m.x,m.y)>.485)c*=.5;}`});
 // dinding: belakang rumah kedai
 const W=(n,w,x,z,f,h=6)=>T.wall(n,w,h,x,0,z,f);
 W('bata',7,-6.5,-8,0);W('plaster',6,0,-8,0);W('conc',7,6.5,-8,0);W('conc',8,-10,-4,1);W('plaster',8,-10,4,1);W('plaster',11,10,-2.5,3);W('bata',2,10,7,3);W('bata',8.8,-5.6,8,2);W('conc',8.8,5.6,8,2);T.wall('bata',2.4,2.8,0,3.2,8,2);
 // lorong ke Jalan Petaling, bawah rumah kedai
 T.wall('bata',4,3.2,-1.2,0,10,1).wall('conc',4,3.2,1.2,0,10,3).put('hitam',new THREE.PlaneGeometry(2.4,4,4,6).rotateX(PI/2),0,3.2,10,0,{shade:false});T.wall('poster',.6,.9,-1.18,1.2,9.2,1).wall('poster',.6,.9,-1.18,1.2,9.95,1).wall('poster',.6,.9,1.18,1.3,10.9,3);T.box('besi',.07,.07,4,-1.1,2.75,10,0,{shade:false}).box('hitam',.2,.08,.2,0,3.08,10,0,{shade:false}).bar(.12,.1,.12,0,2.97,10,0,[1.2,.72,.28]).halo(0,2.93,10,1.3,[.24,.12,.04]).cyl('besi',.045,.045,3.2,1.12,0,8.5,6,{shade:false});for(const s of[-1,1])T.box('conc',.2,3.3,.2,s*1.28,0,7.92);T.box('conc',2.76,.24,.2,0,3.2,7.92,0,{shade:false});
 // tingkap, penghawa dingin, paip
 for(const[x,y,l]of[[-8,3.7,0],[-5.6,3.7,1],[-1.2,4.1,0],[1.6,4.4,1],[5,3.9,0],[7.6,3.9,1]]){T.wall('kaca',1,1.1,x,y,-7.97,0);if(l)T.lum(new THREE.PlaneGeometry(.9,1),x,y+.55,-7.95,0,[.34,.19,.06]);for(let i=0;i<4;i++)T.box('besi',.02,1.1,.02,x-.36+i*.24,y,-7.92,0,{shade:false})}
 for(const[z,y]of[[-5,3.6],[-1,3.7],[3,3.6],[6,3.7]])T.wall('kaca',1,1.1,-9.97,y,z,1);T.lum(new THREE.PlaneGeometry(.9,1),-9.95,4.25,3,PI/2,[.30,.17,.06]);for(const z of[-6,.4])T.wall('kaca',1,1.1,9.97,3.8,z,3);
 aircon(T,-9.75,2.8,-3);aircon(T,-9.75,2.8,4.6);aircon(T,9.75,3.2,-5);paip(T,-9.9,-.4,6);paip(T,9.9,-6.8,6);paip(T,-3.05,-7.9,6);T.wall('pintuK',.95,2.1,8.6,.02,-7.96,0);T.wall('shut',2.6,2.5,-7.4,.02,-7.96,0);
 // pintu belakang markas, di sebelah lorong
 T.wall('pintuK',1,2.2,-2.6,.02,7.96,2);for(const s of[-1,1])T.box('kayu',.12,2.3,.12,-2.6+s*.56,0,7.95);T.box('kayu',1.24,.14,.14,-2.6,2.26,7.95).box('hitam',1.7,.42,.06,-2.6,2.7,7.93).sign(1.6,.36,-2.6,2.91,7.88,PI,192,44,g=>word(g,'MARKAS',96,24,'bold 36px sans-serif','#ffb45a')).halo(-2.6,2.9,7.7,2.2,[.20,.10,.03]);
 // sisi timur: bukaan lorong dengan pagar besi, tempat sambungan ke kawasan lain (z 3 hingga 6)
 W('bata',2.6,11.3,3,0);W('bata',2.6,11.3,6,2);W('conc',3,12.6,4.5,3);T.box('besi',.08,2.6,.08,9.98,0,3.04).box('besi',.08,2.6,.08,9.98,0,5.96).box('besi',.06,.06,2.9,9.98,2.5,4.5).box('besi',.06,.06,2.9,9.98,.08,4.5).box('besi',.06,2.5,.06,9.98,0,4.5).wall('dawai',2.9,2.4,9.97,.1,4.5,3);
 // motor
 for(const m of SANTAI.motor)motor(T,...m);
 // sudut TV: bumbung zink, kotak, TV lama, kerusi
 T.box('zink',5.4,.06,2.3,-2.5,2.95,-6.9,0,{shade:false});for(const x of[-5,0])T.cyl('besi',.05,.05,2.95,x,0,-5.8,6).round(x,-5.8,.12);T.box('kotak',.8,.5,.62,-2.95,0,-7.1).box('kotak',.8,.5,.62,-2.1,0,-7.1,.04).box('kotak',.9,.46,.62,-2.5,.5,-7.1).box('hitam',1.16,.86,.6,-2.5,.96,-7.1).box('kayu',1.2,.05,.64,-2.5,1.82,-7.1).box('krom',.012,.6,.012,-2.68,1.86,-7.1,0).box('krom',.012,.6,.012,-2.3,1.86,-7.1,0).solid(-2.5,-7.1,1.9,.8,1.9).halo(-2.5,1.4,-6.5,3.2,[.05,.10,.15],2);
 for(const[x,z,r,n]of[[-3.7,-4.3,-.12,'plastikM'],[-2.6,-4.2,0,'plastikB'],[-1.5,-4.3,.15,'plastikM'],[-3.1,-2.9,-.05,'plastikB'],[-4.9,-3.0,.9,'plastikM']])T.kerusi(x,z,PI+r,n).round(x,z,.38,.9);
 T.bar(.12,.1,.12,-2.5,2.84,-5.9,0,[1.2,.85,.45]).halo(-2.5,2.8,-5.9,1.2,[.18,.11,.05]);T.box('kotak',.5,.4,.5,-1.95,0,-3.25,.3).round(-1.95,-3.25,.33,.5).cyl('kopi',.034,.028,.11,-2.05,.4,-3.2,8).cyl('teh',.034,.028,.11,-1.85,.4,-3.35,8);
 // meja mamak: roti canai, dan minum
 mejaM(T,4.3,-1,[['roti',-.24,.02],['roti',.25,-.04],['roti',0,-.3],['teh',-.1,.3],['kopi',.12,.28],['teh',.36,.3]]);mejaM(T,6.9,1.5,[['teh',.28,.1],['kopi',-.05,.3],['rokok',.05,-.05],['roti',.1,.3]]);
 for(const[x,z,n]of[[3.45,-1,'plastikM'],[5.15,-1,'plastikM'],[4.3,-1.85,'plastikB'],[6.05,1.5,'plastikB'],[7.75,1.5,'plastikM'],[6.9,.65,'plastikB'],[4.3,-.1,'plastikM'],[7.0,2.4,'plastikM']])bangkuP(T,x,z,n).round(x,z,.32,.8);
 for(const[x,z]of[[4.6,-.9],[6.9,1.6]])T.box('hitam',.34,.1,.34,x,3.0,z,0,{shade:false}).bar(.24,.05,.24,x,2.96,z,0,[1.2,.85,.45]).halo(x,2.93,z,1.5,[.24,.15,.06]).cone(x,2.95,z,1.5,[1,.62,.28],.06);
 // gerai roti canai dan teh tarik
 T.box('kayu',.8,.92,2.3,8.05,0,-2.9).box('meja',.9,.05,2.4,8.05,.92,-2.9).box('besi',.62,.06,.8,8.05,.97,-3.5).solid(8.05,-2.9,.95,2.45,1);for(const z of[-4.1,-1.7])for(const x of[7.65,9.7])T.cyl('besi',.03,.03,2.4,x,0,z,6);T.box('terpalM',2.5,.05,2.8,8.6,2.42,-2.9,0,{shade:false}).box('terpalM',.04,.3,2.8,7.36,2.16,-2.9,0,{shade:false}).bar(.05,.05,1.5,8.5,2.34,-2.9,0,[.8,1.0,.8]).halo(8.4,2.3,-2.9,2.6,[.09,.12,.09]);
 T.put('roti',new THREE.CircleGeometry(.17,14).rotateX(-PI/2),8.05,1.04,-3.6,1).put('roti',new THREE.CircleGeometry(.14,12).rotateX(-PI/2),8.1,.98,-2.75,2);for(let i=0;i<4;i++)T.cyl(i%2?'teh':'kopi',.034,.028,.11,7.85+(i%2)*.12,.97,-2.4+i*.13,8);T.cyl('krom',.14,.15,.3,8.2,.97,-2.0,10).solid(9.0,-2.9,.9,.7,1.8);T.sign(1.9,.24,7.33,2.31,-2.9,-PI/2,256,34,g=>word(g,'ROTI CANAI  TEH TARIK',128,18,'bold 23px sans-serif','#ffd060'));
 // rangka punching bag, tilam, dumbel
 for(const x of[4.2,8.4])T.box('besi',.09,2.8,.09,x,0,-5.9).box('besi',.07,.07,1.3,x,0,-5.9).solid(x,-5.9,.2,.5);T.box('besi',4.3,.1,.1,6.3,2.78,-5.9);T.box('hitam',.34,.1,.34,6,3.62,-5.2,0,{shade:false}).bar(.24,.04,.24,6,3.59,-5.2,0,[1.2,.8,.4]).halo(6,3.57,-5.2,1.6,[.24,.13,.05]).cone(6,3.6,-5.2,1.8,[1,.55,.22],.07);
 for(const[x,z,r]of[[7.6,-7.2,.2],[8.2,-7.0,1.2]]){const c=Math.cos(r),s=Math.sin(r);T.box('krom',.4,.035,.035,x,.1,z,r);for(const k of[-.17,.17])T.put('getah',new THREE.CylinderGeometry(.12,.12,.08,10).rotateZ(PI/2),x+k*c,.12,z-k*s,r)}for(let i=0;i<4;i++)T.put('getah',new THREE.TorusGeometry(.23,.09,6,12).rotateX(PI/2),9.2,.1+i*.17,-7.2,i);T.round(9.2,-7.2,.35,.8);
 // barang tepi
 tongSampah(T,-5.9,-7.3);bags(T,-8.6,-7.3,4);drum(T,-9.3,6.8);drum(T,-8.6,7.2);T.round(-9.3,6.8,.33,.9).round(-8.6,7.2,.33,.9);kotak(T,2.6,0,-7.4,.2,1.1);kotak(T,3.2,0,-7.3,-.1,1.1);kotak(T,2.8,.55,-7.4,.1);T.solid(2.9,-7.4,1.5,.8,1.1);T.box('karton',.6,.42,.45,-4.2,0,7.4,.2).box('karton',.6,.42,.45,-3.5,0,7.5,-.2).box('karton',.6,.42,.45,-3.9,.42,7.45,.1).solid(-3.85,7.45,1.4,.7,.9);T.box('kotak',.52,.46,.5,-5.78,0,-.37,.03);T.box('kotak',.5,.44,.5,-5.2,0,3.0,.4).round(-5.2,3.0,.34,.5).cyl('kopi',.034,.028,.11,-5.15,.44,3.0,8);
 for(const[x,z,a,c]of[[-7.6,4.9,-9.9,0],[-7.6,-2.6,-9.9,0],[5.2,5.7,0,7.95]]){a?T.box('besi',x-a,.05,.05,(x+a)/2,3.62,z,0,{shade:false}):T.box('besi',.05,.05,c-z,x,3.62,(z+c)/2,0,{shade:false});T.bar(.26,.07,.26,x,3.55,z,0,[1.2,.58,.16]).halo(x,3.5,z,1.7,[.30,.14,.04])}
 // dua lampu jalan pada dinding, dan tali mentol
 T.box('besi',3.5,.06,.06,-8.1,4.85,1.6,0,{shade:false}).bar(.5,.07,.24,-6.4,4.78,1.6,0,[1.3,.62,.17]).halo(-6.4,4.72,1.6,2.6,[.40,.18,.05]).cone(-6.4,4.7,1.6,2.5,[1,.5,.14],.10);T.box('besi',.06,.06,4.4,1.3,4.85,5.8,0,{shade:false}).bar(.24,.07,.5,1.2,4.78,3.6,0,[1.3,.62,.17]).halo(1.2,4.72,3.6,2.4,[.36,.17,.05]).cone(1.2,4.7,3.6,2.4,[1,.5,.14],.09);
 for(const[a,b]of[[[-9.9,4.3,-1.5],[2,4.2,-7.9]],[[2,4.2,-7.9],[9.9,4.4,2.6]],[[-9.9,4.4,6],[9.9,4.4,2.6]]]){const n=11;let p=null;for(let i=0;i<=n;i++){const k=i/n,q=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*PI)*.75,a[2]+(b[2]-a[2])*k];if(p){const l=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);const g=new THREE.BoxGeometry(l,.012,.012).rotateZ(Math.atan2(q[1]-p[1],Math.hypot(q[0]-p[0],q[2]-p[2])));T.put('hitam',g,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,-Math.atan2(q[2]-p[2],q[0]-p[0]),{shade:false})}if(i&&i<n)T.lum(new THREE.OctahedronGeometry(.045),q[0],q[1]-.06,q[2],0,i%3?[1,.62,.22]:[.9,.16,.08]);p=q}}
 T.haze=[[-6.5,1.2,2,6,[.10,.06,.03]],[0,1,-3,7,[.06,.055,.05]],[8,1.6,-3.3,3.5,[.12,.12,.10]],[6,1.2,-5,5,[.08,.05,.03]]];
 for(const o of SANTAI.orang)if(/peluk|borak|dengar|tumbuk|rokok/.test(o.g))T.round(o.x,o.z,.27,1.8); // orang tidak boleh ditembusi
 T.extra=siap;return alih(T,ALIH)}

// lantai asal menutup segi empat penuh; di selatan hanya lorong yang perlu, supaya tidak bertindih dengan Jalan Petaling
function lantaiL(T){const m=T.group.children.find(o=>o.isMesh&&o.material.uniforms?.t?.value===T.rt.texture),[a,b,c,d]=T.floor.span,L=area.LORONG,p=[],u=[],n=[];const kotak=(x0,x1,z0,z1)=>{for(const[x,z]of[[x0,z0],[x0,z1],[x1,z1],[x0,z0],[x1,z1],[x1,z0]]){p.push(x,0,z);u.push((x-a)/(b-a),1-(z-c)/(d-c));n.push(0,1,0)}};
 kotak(a,b,c,L.z0);kotak(L.x-L.w-.05,L.x+L.w+.05,L.z0,L.z1);const g=new THREE.BufferGeometry;for(const[k,v,s]of[['position',p,3],['uv',u,2],['normal',n,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,s));m.geometry.dispose();m.geometry=g;m.material.polygonOffset=true;m.material.polygonOffsetFactor=m.material.polygonOffsetUnits=-2}
// benda bergerak dalam tempat: skrin TV, sepanduk serigala, dua punching bag
function siap(T){const G=new THREE.Group,sendiri=[],mesh=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);G.add(q);sendiri.push(q);return q};G.position.set(ALIH[0],0,ALIH[1]);T.group.add(G);T.buangSantai=()=>{for(const q of sendiri){q.material.map?.dispose();q.material.dispose();q.geometry.dispose()}for(const b of T.beg||[])for(const q of[...b.p.children,b.s]){q.geometry.dispose();q.material.dispose()}};
 {const c=document.createElement('canvas');c.width=112;c.height=80;const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;mesh(new THREE.PlaneGeometry(1.0,.7),new THREE.MeshBasicMaterial({map:t}),-2.5,1.39,-6.79);T.tv=bola(c.getContext('2d'),()=>t.needsUpdate=true)}
 {const c=document.createElement('canvas');c.width=150;c.height=240;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c),im=new Image;im.onload=()=>{x.drawImage(im,0,0,150,240);for(let i=0;i<500;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.25})`;x.fillRect(Math.random()*150,Math.random()*240,2+Math.random()*3,1+Math.random()*2)}t.needsUpdate=true};im.src='./lambang.png';mesh(new THREE.PlaneGeometry(1.7,2.72),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(.72,.62,.55)}),1.5,2.75,-7.94)}
 T.beg=[5.55,7.35].map(x=>{const p=new THREE.Group;p.position.set(x,2.78,-5.9);p.rotation.order='ZXY';const b=new THREE.Mesh(new THREE.CylinderGeometry(.19,.2,1.05,12,3).translate(0,-1.42,0),moving(texOf('beg'))),r=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.9,4).translate(0,-.45,0),moving(texOf('krom')));p.add(b,r);G.add(p);
  const s=new THREE.Mesh(new THREE.CircleGeometry(.26,12).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.42,depthWrite:false}));s.position.set(x,.015,-5.9);s.renderOrder=2;G.add(s);T.round(x+ALIH[0],-5.9+ALIH[1],.2,2);
  return{x:x+ALIH[0],z:-5.9+ALIH[1],p,s,ax:0,az:0,vx:0,vz:0,kena(yaw,k){this.vx+=Math.sin(yaw)*k;this.vz+=Math.cos(yaw)*k},tick(dt){this.vx-=(this.ax*17+this.vx*1.5)*dt;this.vz-=(this.az*17+this.vz*1.5)*dt;this.ax=clamp(this.ax+this.vx*dt,-.5,.5);this.az=clamp(this.az+this.vz*dt,-.5,.5);p.rotation.set(-this.az,0,this.ax);s.position.set(x+this.ax*1.6,.015,-5.9+this.az*1.6)}}})}

// perlawanan bola di TV, dilukis 8 kali sesaat. gol() = masa bersorak
function bola(x,siapLukis){let t=0,acc=0,nx=SANTAI.gol*.5,skor=[0,1],g=9;const P=Array.from({length:12},(_,i)=>({x:10+Math.random()*90,y:16+Math.random()*56,a:i%2})),b={x:56,y:44,tx:56,ty:44};
 return{gol:null,tick(dt){t+=dt;g+=dt;acc+=dt;if(t>nx){nx=t+SANTAI.gol*(.8+Math.random()*.5);g=0;const s=Math.random()*2|0;skor[s]=(skor[s]+1)%5;b.tx=s?4:108;b.ty=44;this.gol?.()}if(acc<.125)return;const d=acc;acc=0;
  if(g>1.2&&Math.hypot(b.tx-b.x,b.ty-b.y)<3){const q=P[Math.random()*12|0];b.tx=q.x+Math.random()*8-4;b.ty=q.y+4}b.x+=(b.tx-b.x)*Math.min(1,d*3.2);b.y+=(b.ty-b.y)*Math.min(1,d*3.2);
  for(let i=0;i<8;i++){x.fillStyle=i%2?'#2f7a34':'#3a8b3d';x.fillRect(i*14,0,14,80)}x.strokeStyle='#cfe6c8';x.lineWidth=1;x.strokeRect(4,12,104,64);x.beginPath();x.moveTo(56,12);x.lineTo(56,76);x.stroke();x.beginPath();x.arc(56,44,10,0,7);x.stroke();x.strokeRect(4,30,12,28);x.strokeRect(96,30,12,28);
  for(const q of P){const l=Math.hypot(b.x-q.x,b.y-q.y)||1,k=l<30?9:3.5;q.x=clamp(q.x+((b.x-q.x)/l*k+Math.random()*8-4)*d,6,106);q.y=clamp(q.y+((b.y-q.y)/l*k+Math.random()*8-4)*d,14,72);x.fillStyle=q.a?'#d8c020':'#c02a20';x.fillRect(q.x,q.y,3,3);x.fillStyle='#e8e4d8';x.fillRect(q.x,q.y+3,3,2)}
  x.fillStyle='#fff';x.fillRect(b.x,b.y,2,2);x.fillStyle='#101420';x.fillRect(4,2,44,9);x.font='bold 8px sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillStyle='#fff';x.fillText('KUL '+skor[0]+'-'+skor[1],7,7);if(g<2.6&&(g*4|0)%2===0){x.fillStyle='#e8c020';x.fillRect(22,28,68,28);x.fillStyle='#7a1010';x.font='bold 24px sans-serif';x.textAlign='center';x.fillText('GOL!',56,43)}
  x.fillStyle='#0003';for(let j=0;j<80;j+=2)x.fillRect(0,j,112,1);siapLukis()}}}

// ---------- 3. gerakan. Setiap satu dibina sekali daripada klip yang sudah ada dan tangan yang dihalakan, kemudian dikongsi semua orang
const FPS=12,_a=V(),_b=V(),_c=V(),_x=V(),_y=V(),_z=V(),_q=new THREE.Quaternion,_p=new THREE.Quaternion,_o=new THREE.Quaternion,at=(b,v)=>v.setFromMatrixPosition(b.matrixWorld);
const pusing=(b,q)=>{b.parent.getWorldQuaternion(_p);_o.copy(_p).invert().multiply(q).multiply(_p);b.quaternion.premultiply(_o);b.updateMatrixWorld(true)};
function capai(A,B,C,to,pole){at(A,_a);at(B,_b);at(C,_c);const ab=_a.distanceTo(_b),bc=_b.distanceTo(_c),d=clamp(_a.distanceTo(to),Math.abs(ab-bc)+.01,(ab+bc)*.995);const dir=V().copy(to).sub(_a).normalize(),n=V().copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize(),k=(ab*ab+d*d-bc*bc)/(2*ab*d),siku=V().copy(_a).addScaledVector(dir,ab*k).addScaledVector(n,ab*Math.sqrt(Math.max(0,1-k*k)));
 pusing(A,_q.setFromUnitVectors(_x.copy(_b).sub(_a).normalize(),_y.copy(siku).sub(_a).normalize()));at(B,_b);at(C,_c);pusing(B,_q.setFromUnitVectors(_x.copy(_c).sub(_b).normalize(),_y.copy(_a).addScaledVector(dir,d).sub(_b).normalize()))}
function gerakan(man,klip){const root=man,B=[],b={};man.traverse(o=>{if(o.isBone){B.push(o);b[o.name.replace('Bip01_','')]=o}});const akar=b.Bip01,rehat=B.map(o=>o.quaternion.clone());root.position.set(0,0,0);root.rotation.set(0,0,0);
 const S={},ambil=n=>S[n]||(S[n]=klip(n).tracks.map(t=>{const[o,p]=t.name.split('.'),e=B.find(x=>x.name===o);return e&&{e,p,i:t.createInterpolant()}}).filter(Boolean));
 // pasang satu bingkai klip pada rangka, dicampur ikut w. tapis = tulang mana
 const atas=/Spine|Neck|Head|Clavicle|UpperArm|Forearm|Hand|Finger/;
 const pasang=(n,t,w=1,tapis)=>{const d=klip(n).duration;t=((t%d)+d)%d;for(const{e,p,i}of ambil(n)){if(tapis&&!tapis.test(e.name))continue;const r=i.evaluate(t);if(p==='position'){if(!tapis)w>=1?e.position.fromArray(r):e.position.lerp(_z.fromArray(r),w)}else w>=1?e.quaternion.fromArray(r):e.quaternion.slerp(_o.fromArray(r),w)}};
 const siapkan=()=>root.updateMatrixWorld(true),ke=(s,x,y,z,siku)=>capai(b[s+'_UpperArm'],b[s+'_Forearm'],b[s+'_Hand'],V(x,y,z),siku||V(s==='L'?.7:-.7,-1,-.25)),condong=(k,n='Spine')=>pusing(b[n],_q.setFromAxisAngle(_x.set(1,0,0),k));
 // duduk: pinggul diturunkan, tapak kaki kekal rata di lantai
 const duduk=(tinggi,kaki=.4,buka=.17,lean=.1)=>{siapkan();const F=['L','R'].map(s=>b[s+'_Foot'].getWorldQuaternion(new THREE.Quaternion));at(b.Pelvis,_a);const h=root.worldToLocal(V(0,tinggi,-.05)).sub(root.worldToLocal(_a.clone()));akar.position.add(h);siapkan();at(b.Pelvis,_a);
  ['L','R'].forEach((s,i)=>{const k=s==='L'?1:-1;capai(b[s+'_Thigh'],b[s+'_Calf'],b[s+'_Foot'],V(k*buka,.10,kaki+(i?.05:-.02)),V(k*.25,.6,1));const f=b[s+'_Foot'];f.parent.getWorldQuaternion(_p);f.quaternion.copy(_p.invert().multiply(F[i]));f.updateMatrixWorld(true)});condong(lean)};
 const mulut=()=>{at(b.Head,_c);return[_c.x,_c.y+.035,_c.z+.15]};
 const D={};const bina=(n,dur,fn,pukul)=>{const N=Math.round(dur*FPS),q=new Float32Array(N*B.length*4),p=new Float32Array(N*3);for(let f=0;f<N;f++){B.forEach((o,i)=>o.quaternion.copy(rehat[i]));fn(f/FPS,f/N);B.forEach((o,i)=>o.quaternion.toArray(q,(f*B.length+i)*4));akar.position.toArray(p,f*3)}
  for(let i=0;i<B.length;i++)for(let f=1;f<N;f++){const a=(f*B.length+i)*4,c=a-B.length*4;if(q[a]*q[c]+q[a+1]*q[c+1]+q[a+2]*q[c+2]+q[a+3]*q[c+3]<0)for(let e=0;e<4;e++)q[a+e]*=-1}D[n]={N,dur,q,p,pukul}};
 // klip yang hujungnya tak sama dengan mulanya disambung semula pada awal, supaya ulangan tidak menyentak
 const ulang=(n,t,d,tapis)=>{pasang(n,t,1,tapis);const m=.7;if(t>d-m)pasang(n,0,ease((t-(d-m))/m),tapis)};
 const nafas=t=>Math.sin(t*2*PI/4)*.012,lerp3=(a,c,k)=>a.map((v,i)=>v+(c[i]-v)*k),puncak=(t,a,c,d,e)=>ease((t-a)/(c-a))*(1-ease((t-d)/(e-d)));
 const MJ=.80; // tapak tangan di atas meja
 bina('tonton',8,t=>{pasang('idle',0);duduk(.58,.4,.2,.16+nafas(t));ke('L',.2,.63,.34);ke('R',-.2,.63,.34);condong(-.12+Math.sin(t*PI/4)*.02,'Head')});
 bina('tontonB',8,t=>{pasang('idle',0);duduk(.58,.46,.15,.02+nafas(t));const k=puncak(t,2,2.8,4.6,5.4);ke('L',.17,.63,.28);ke('R',...lerp3([-.19,.62,.3],[-.1,1.18,.12],k));pusing(b.Head,_q.setFromAxisAngle(_y.set(0,1,0),Math.sin(t*PI/4)*.16))});
 bina('sorak',2.6,t=>{pasang('idle',0);const k=puncak(t,0,.3,1.7,2.5),g=Math.sin(t*15)*.05*k;duduk(.58+k*.16,.34,.18,.14-.16*k);ke('L',...lerp3([.2,.63,.34],[.36,1.72+g+k*.1,.12],k),V(1,-.3,.1));ke('R',...lerp3([-.2,.63,.34],[-.36,1.72-g+k*.1,.12],k),V(-1,-.3,.1));condong(-.1*k,'Head')});
 bina('sorakD',2.6,t=>{pasang('idle',0);siapkan();const k=puncak(t,0,.3,1.7,2.5),g=Math.sin(t*15)*.05*k;ke('L',...lerp3([.1,1.12,.24],[.36,1.98+g,.1],k),V(1,-.3,.1));ke('R',...lerp3([-.1,1.16,.24],[-.36,1.98-g,.1],k),V(-1,-.3,.1))});
 bina('minum',9,t=>{pasang('idle',0);const k=puncak(t,3.2,4.1,5.2,6.2);duduk(.53,.36,.2,.16-.08*k+nafas(t));ke('L',.2,MJ,.42);const m=mulut();ke('R',...lerp3([-.17,MJ+.05,.46],[m[0]-.035,m[1]-.01,m[2]+.04],k),V(-.9,-.6,0));condong(-.16*k,'Head')});
 bina('makan',7,t=>{pasang('idle',0);const cecah=puncak(t,1.1,1.5,1.7,2.1),k=puncak(t,2.0,2.7,3.0,3.7),koyak=(t<1.1||t>3.7)?1:0;duduk(.53,.36,.2,.26-.05*k+nafas(t));const g=koyak*Math.sin(t*9);ke('L',.10+g*.015,MJ+.01,.52);const m=mulut();ke('R',...lerp3(lerp3([-.07-g*.03,MJ+.01+Math.abs(g)*.015,.55],[-.2,MJ+.015,.66],cecah),[m[0]-.02,m[1]-.015,m[2]+.06],k),V(-.9,-.5,0));condong(.2*(1-k)+.04+(t>3.6&&t<6?Math.sin(t*8)*.02:0),'Head')});
 const cakap=(n,klp,d,tinggi,kaki,lean)=>bina(n,d,t=>{pasang('idle',0);ulang(klp,t,d,atas);duduk(tinggi,kaki,.18,lean)});
 cakap('duduk','cakap',7,.53,.36,.1);cakap('dudukB','terima',7.8,.53,.38,.08);
 // duduk atas motor, tangan pada pemegang
 bina('motor',8,t=>{pasang('idle',0);duduk(.90,.10,.31,.30+nafas(t));ke('L',.27,1.06,.56,V(.8,-.6,0));ke('R',-.27,1.06,.56,V(-.8,-.6,0));condong(-.26,'Head');pusing(b.Head,_q.setFromAxisAngle(_y.set(0,1,0),Math.sin(t*PI/4)*.22))});
 bina('borak',7,t=>ulang('cakap',t,7));bina('borakB',7.8,t=>ulang('terima',t,7.8));bina('dengar',6,t=>{pasang('idle',t<3?t*.6:(6-t)*.6);siapkan();const k=puncak(t,2,2.3,2.6,3)+puncak(t,2.9,3.2,3.4,3.8);condong(.16*k,'Head')});bina('rokok',7,t=>ulang('rokok',t,7));
 bina('peluk',8,t=>{pasang('idle',0);siapkan();const s=Math.sin(t*PI/4);pusing(b.Spine,_q.setFromAxisAngle(_y.set(0,0,1),s*.02));condong(nafas(t),'Spine1');ke('L',.02,1.19,.21,V(1,-.6,.1));ke('R',-.03,1.13,.26,V(-1,-.6,.1));pusing(b.Head,_q.setFromAxisAngle(_y.set(0,1,0),s*.12))});
 bina('tarik',4,t=>{pasang('idle',0);siapkan();const k=puncak(t,.5,1.3,2.5,3.2);ke('R',-.14-.06*k,1.18+.62*k,.34,V(-1,-.2,.1));ke('L',.06,1.08-.22*k,.38,V(.8,-.8,0));condong(-.1*k+.1,'Head')});
 // latihan: berdiri sedia, kemudian rentetan pukulan. pukul = saat penumbuk sampai ke beg
 {const L=[['ljab',.6],['ljab',1.25],['cross',1.8],['hookR',3.3],['bodL',4.1],['ljab',5.5],['cross',6.0],['upR',6.75],['hookL',7.5]],A=klip.pukulan,h=[],d=9;for(const l of L){const a=A(l[0]);l[2]=a.from;l[3]=a.rate;l[4]=(a.t-a.from)/a.rate;l[5]=Math.min(klip(l[0]).duration-a.from,(a.t-a.from)+.42)/a.rate;h.push(l[1]+l[4])}
  bina('tumbuk',d,t=>{const g=klip('guard').duration,kali=Math.max(1,Math.round(d/g));pasang('guard',t*g*kali/d);for(const[n,m,from,rate,,len]of L){const u=t-m;if(u>0&&u<len)pasang(n,from+u*rate,ease(u/.1)*(1-ease((u-len+.2)/.2)))}siapkan()},h)}
 return D}

// ---------- 4. orang
let D=null;const geo={};
function geng({H,g},G){const{player}=g,P0=player.mesh,VS=P0[0][1].material.vertexShader,FS=P0[0][1].material.fragmentShader,shadowMat=P0[0][2].material;
 const LV=VS.includes(LIT)?VS:VS.replace(area.LIT,LIT);if(!LV.includes(LIT))console.warn('santai: cahaya watak tidak sepadan');
 const bentuk=r=>{if(geo[r])return geo[r];if(!/^c\d$/.test(r)){const q=H.shape(r);return geo[r]=q}const[,a,s]=P0.find(m=>m[0]===+r[1]),q=new THREE.BufferGeometry;for(const k in a.geometry.attributes)q.setAttribute(k,a.geometry.attributes[k]);const f=a.geometry.index.array,b=s.geometry.index.array,I=new Uint16Array(f.length+b.length);I.set(f);I.set(b,f.length);q.setIndex(new THREE.BufferAttribute(I,1));q.setDrawRange(0,f.length);q.userData.badan=f.length;q.userData.bayang=b.length;return geo[r]=q};
 const peta=r=>/^c\d$/.test(r)?P0.find(m=>m[0]===+r[1])[1].material.uniforms.map.value:H.peta(r);
 const kosong=()=>{const m=clone(player.man);const s=[];m.traverse(o=>{if(o.isSkinnedMesh)s.push(o)});const w={rangka:s[0].skeleton,ikat:s[0].bindMatrix.clone(),induk:s[0].parent};for(const o of s)o.removeFromParent();m.position.set(0,0,0);m.rotation.set(0,0,0);m.visible=true;w.induk.visible=true;return[m,w]};
 const klip=n=>player.A[n].getClip();klip.pukulan=n=>{const a=Object.values(ATTACKS).find(a=>a.clip===n);return{t:a.t,from:a.from||0,rate:a.in}};
 D||(D=gerakan(kosong()[0],klip));const semua=[];
 for(const o0 of SANTAI.orang){const o={...o0,x:o0.x+ALIH[0],z:o0.z+ALIH[1]};const[man,w]=kosong(),q=bentuk(o.r),bone=[],b={};man.traverse(x=>{if(x.isBone){bone.push(x);b[x.name.replace('Bip01_','')]=x}});
  const baju=o.w||[1,1,1],belah=/^c/.test(o.r)?'u.x':'fract(u.x*2.)',mat=new THREE.ShaderMaterial({uniforms:{map:{value:peta(o.r)},v2:{value:null},rv:{value:0},flash:{value:0},sw:{value:V()},rim:{value:V(.2,.19,.2)},tint:{value:0},baju:{value:V(...baju)},kulit:{value:o.k||rnd(.92,1.08)},...uni},vertexShader:LV,
   fragmentShader:FS.replace('uniform float rv','uniform vec3 baju;uniform float kulit;uniform float rv').replace('c*=l*(1.+flash);',`{float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));if(${belah}<.5)c*=mix(vec3(1.),baju,1.-smoothstep(.12,.28,s));else c*=kulit;}c*=l*(1.+flash);`)});
  const badan=new THREE.SkinnedMesh(q,mat),bay=new THREE.SkinnedMesh(q,shadowMat);for(const m of[badan,bay]){m.bind(w.rangka,w.ikat);m.frustumCulled=false;w.induk.add(m)}bay.renderOrder=1;
  const e={o,man,b,bone,akar:b.Bip01,badan,bay,t:rnd(0,20),rate:rnd(.94,1.06),d:D[o.g],lain:null,lt:0,pand:0,arah:0,giliran:semua.length%2,induk:w.induk,ringkas:false};
  badan.onBeforeRender=(r,c,k,x)=>e.ringkas?x.setDrawRange(x.userData.badan,x.userData.bayang):x.setDrawRange(0,x.userData.badan);badan.onAfterRender=bay.onAfterRender=(r,c,k,x)=>x.setDrawRange(0,x.userData.badan);bay.onBeforeRender=(r,c,k,x)=>x.setDrawRange(x.userData.badan,x.userData.bayang);
  man.position.set(o.x,0,o.z);man.rotation.y=o.y;G.add(man);semua.push(e)}
 return semua}
// letak badan pada saat t dalam gerakan d, dicampur ikut w
function letak(e,d,t,w=1){const n=e.bone.length,u=((t%d.dur)+d.dur)%d.dur*FPS,i=Math.floor(u)%d.N,j=(i+1)%d.N,k=u-Math.floor(u),A=i*n*4,C=j*n*4,Q=d.q;for(let b=0;b<n;b++){const a=A+b*4,c=C+b*4,s=Q[a]*Q[c]+Q[a+1]*Q[c+1]+Q[a+2]*Q[c+2]+Q[a+3]*Q[c+3]<0?-1:1,o=e.bone[b].quaternion;_q.set(Q[a]+(Q[c]*s-Q[a])*k,Q[a+1]+(Q[c+1]*s-Q[a+1])*k,Q[a+2]+(Q[c+2]*s-Q[a+2])*k,Q[a+3]+(Q[c+3]*s-Q[a+3])*k).normalize();w>=1?o.copy(_q):o.slerp(_q,w)}
 _x.fromArray(d.p,i*3).lerp(_y.fromArray(d.p,j*3),k);w>=1?e.akar.position.copy(_x):e.akar.position.lerp(_x,w)}

// ---------- 5. sambungan. Dipanggil oleh bandar.js melalui createBelakang di hujung fail ini
let S=null;const fr=new THREE.Frustum,m4=new THREE.Matrix4,sf=new THREE.Sphere(V(),1.3),h1=V(),h2=V(),h3=V();
// satu orang: gerakan sendiri, sorakan bila gol, dan kepala menoleh bila Along dekat
function gerak(e){letak(e,e.d,e.t);if(e.lain){const d=D[e.lain];letak(e,d,Math.min(e.lt,d.dur-.1),Math.min(1,e.lt/.15,Math.max(0,d.dur-e.lt)/.25))}
 e.man.updateMatrixWorld(true);if(e.pand>.02){pusing(e.b.Neck,_q.setFromAxisAngle(_y.set(0,1,0),e.arah*e.pand*.35));pusing(e.b.Head,_q.setFromAxisAngle(_y.set(0,1,0),e.arah*e.pand*.65))}}
const TAK_PANDANG=/tumbuk|makan/;
const hidup={
 masuk(B){const T=B.T,G=T.group,orang=geng(B,G),cawan=[],milik=[],barang=(geo,mat)=>{const m=new THREE.Mesh(geo,mat);G.add(m);milik.push(m);return m},gelas=n=>barang(new THREE.CylinderGeometry(.034,.028,.11,8),moving(texOf(n)));let teh=null,bara=null;
  for(const e of orang){if(e.o.g==='minum')cawan.push({e,s:'R',m:gelas(cawan.length?'kopi':'teh')});if(e.o.g==='tarik'){cawan.push(...['R','L'].map(s=>({e,s,m:gelas('krom')})));teh=barang(new THREE.CylinderGeometry(.007,.011,1,5),new THREE.MeshBasicMaterial({color:0x8a5a30}))}
   if(e.o.g==='rokok'){bara=barang(new THREE.CylinderGeometry(.005,.005,.08,5),new THREE.MeshBasicMaterial({color:0xd8c8a8}));const a=new THREE.Mesh(new THREE.OctahedronGeometry(.009),new THREE.MeshBasicMaterial({color:0xff6a20}));a.position.y=.042;bara.add(a);bara.e=e}}
  S={T,orang,cawan,milik,teh,bara,kena:null,bil:0};T.tv.gol=()=>{for(const e of orang)if(e.o.tv){e.lain=e.o.tv===2?'sorakD':'sorak';e.lt=-Math.random()*.35}};for(const e of orang)gerak(e)},
 tick(dt,B){if(!S)return;const{T,orang}=S,{player,snd}=B.g;S.bil++;for(const e of orang){const lama=e.t;e.t+=dt*e.rate;if(e.lain){e.lt+=dt;if(e.lt>=D[e.lain].dur)e.lain=null}
   const dx=player.pos.x-e.o.x,dz=player.pos.z-e.o.z,l=Math.hypot(dx,dz);let a=Math.atan2(dx,dz)-e.o.y;a=Math.atan2(Math.sin(a),Math.cos(a));const mahu=l<SANTAI.pandang&&Math.abs(a)<1.7&&!TAK_PANDANG.test(e.o.g)&&!e.lain?1:0;e.pand=damp(e.pand,mahu,4,dt);e.arah=damp(e.arah,clamp(a,-1.15,1.15),6,dt);
   if(e.d.pukul){const d=e.d.dur,p=lama%d,q=e.t%d;for(const h of e.d.pukul)if(p<h&&q>=h||q<p&&(h<=q||h>p)){const k=rnd(.8,1.15);T.beg[e.o.beg].kena(e.o.y,k);snd.play(Math.random()<.5?'pl':'ph',.42*k,e.man.position,.8);snd.play('dp',.16,e.man.position)}}}
  // Along boleh pukul punching bag juga
  if(player.st==='atk'){const a=player.d.a,t=player.one?.time??0;if(S.kena!==player.d&&t>=a.t-.02&&t<=a.t+.12)for(const b of T.beg){const dx=b.x-player.pos.x,dz=b.z-player.pos.z,l=Math.hypot(dx,dz);if(l<a.reach+.45&&(dx*Math.sin(player.yaw)+dz*Math.cos(player.yaw))/l>.6){S.kena=player.d;const berat=a.type!=='light';b.kena(player.yaw,berat?2.6:1.5);snd.play(berat?'ph':'pl',.9,player.pos,.9);snd.play('dp',berat?.7:.35,player.pos);player.stop=.05;break}}}
  for(const b of T.beg)b.tick(dt);T.tv.tick(dt)},
 view(B){if(!S)return;const{orang,cawan,teh,bara}=S,cam=B.g.cam;cam.updateMatrixWorld();fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const e of orang){sf.center.set(e.o.x,.9,e.o.z);const n=fr.intersectsSphere(sf);e.man.visible=n;if(!n)continue;const l=cam.position.distanceTo(sf.center);e.ringkas=l>(B.dua?SANTAI.rapat:SANTAI.jauh);e.bay.visible=l<SANTAI.bayang;if(!e.ringkas||(S.bil+e.giliran)%2===0)gerak(e)}
  for(const c of cawan){c.m.visible=c.e.man.visible;if(!c.m.visible)continue;const b=c.e.b;at(b[c.s+'_Hand'],h1);at(b[c.s+'_Finger2'],h2);h2.sub(h1).normalize();c.m.position.copy(h1).addScaledVector(h2,.09);c.m.position.y+=.015;const f=c.e.o.y;c.m.rotation.set(0,0,0);if(c.e.o.g==='minum'){at(b.Head,h3);const k=1-clamp((h3.distanceTo(c.m.position)-.17)/.16,0,1);c.m.position.x+=Math.sin(f)*.02;c.m.position.z+=Math.cos(f)*.02;c.m.quaternion.setFromAxisAngle(h2.set(Math.cos(f),0,-Math.sin(f)),-k*.9)}}
  if(teh){const[a,b]=cawan.filter(c=>c.e.o.g==='tarik').map(c=>c.m);teh.visible=a.visible&&a.position.y-b.position.y>.24;if(teh.visible){a.rotation.z=0;h1.copy(a.position);h2.copy(b.position);h1.y-=.03;teh.position.copy(h1).add(h2).multiplyScalar(.5);h3.copy(h1).sub(h2);teh.scale.y=h3.length();teh.quaternion.setFromUnitVectors(h2.set(0,1,0),h3.normalize())}}
  if(bara){bara.visible=bara.e.man.visible;if(bara.visible){const b=bara.e.b;at(b.R_Finger1,h1);at(b.R_Finger2,h2);bara.position.copy(h1).add(h2).multiplyScalar(.5);at(b.R_Hand,h3);h2.copy(bara.position).sub(h3).normalize();bara.position.addScaledVector(h2,.05);bara.quaternion.setFromUnitVectors(h3.set(0,1,0),h2)}}}};
// B = {g,H,player,scene}. H meminjamkan shape dan peta daripada misi2.js
export function createBelakang(B){const{g,scene,player}=B,{renderer,cam}=g,L=area.LORONG,T=susun();T.build(renderer);lantaiL(T);T.group.visible=false;scene.add(T.group);const b={g,H:B.H,T};hidup.masuk(b);
 // satu keping hitam di mulut lorong: makin jauh makin gelap, dan di sebaliknya tiada apa yang dilukis
 const tirai=new THREE.Mesh(new THREE.PlaneGeometry(L.w*2,3.2),new THREE.MeshBasicMaterial({color:0x020203,transparent:true,depthWrite:false,side:THREE.DoubleSide}));tirai.renderOrder=7;tirai.visible=false;scene.add(tirai);
 // papan nama di atas mulut lorong, sentiasa nampak dari jalan
 const nama=(()=>{const c=document.createElement('canvas');c.width=256;c.height=52;const k=c.getContext('2d');k.fillStyle='#3a120d';k.fillRect(0,0,256,52);k.strokeStyle='#c8a25a';k.lineWidth=4;k.strokeRect(4,4,248,44);word(k,'BELAKANG MARKAS',128,28,'bold 26px "Barlow Condensed",sans-serif','#f2dfae',228);for(let i=0;i<160;i++){k.fillStyle=`rgba(0,0,0,${Math.random()*.3})`;k.fillRect(Math.random()*256,Math.random()*52,3,1.5)}const o=new THREE.Group,m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.47),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})),l=new THREE.Mesh(new THREE.BoxGeometry(1.2,.06,.14),new THREE.MeshBasicMaterial({color:0xffb45a}));m.position.set(L.x,2.86,-7.7);l.position.set(L.x,3.16,-7.62);o.add(m,l);o.visible=false;scene.add(o);return o})();
 let on=false,panas=0,dulu=false,basuh=false;const mulut=new THREE.Sphere(V(),2),arah=V(),fr2=new THREE.Frustum,m5=new THREE.Matrix4;
 const jarak=z=>{mulut.center.set(L.x,1.6,z);return{d:cam.position.distanceTo(mulut.center),n:fr2.intersectsSphere(mulut)}};
 // melepaskan memori kad grafik bila Along ke kawasan lain. Bentuknya kekal, jadi balik semula tidak perlu membina apa-apa
 const lepas=()=>{T.group.traverse(o=>{if(!o.isSprite&&!o.isSkinnedMesh)o.geometry?.dispose()});T.rt.dispose();basuh=true};
 return{T,L,get on(){return on},get orang(){return S.orang},get nampak(){return T.group.visible},SANTAI,
  buka(){if(on)return;on=true;if(basuh){T.bake(renderer);basuh=false}area.buka(T.SOLIDS);T.show(true);nama.visible=true;panas=2;dulu=false},
  // kota = true bila Along ke kawasan lain: pelan lantai disimpan oleh bandar.js, jadi jangan disentuh
  tutup(kota){if(!on)return;on=false;T.group.visible=tirai.visible=nama.visible=false;area.nampak(true);if(kota)lepas();else area.tutup()},
  tick(dt,tajuk){if(!on)return;T.tick(dt);if(T.group.visible)hidup.tick(dt,b);const di=player.pos.z<L.z0-.6;if(di&&!dulu)tajuk?.(SANTAI.nama,SANTAI.kecil,2);if(di)dulu=true;else if(player.pos.z>L.z1+1)dulu=false},
  view(){if(!on)return;cam.updateMatrixWorld();fr2.setFromProjectionMatrix(m5.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));cam.getWorldDirection(arah);const[t0,t1]=SANTAI.tirai,z=cam.position.z,p=player.pos.z;
   if(panas>0){panas--;area.nampak(true);T.group.visible=true;tirai.visible=true;for(const e of S.orang)e.man.visible=true;T.view(cam,player.pos,true);return} // lukisan pertama di belakang skrin gelap, supaya tiada sentakan kemudian
   const u=jarak(L.z1),s=jarak(L.z0),dalam=p<L.z1+.4||z<L.z1;T.group.visible=dalam||u.n&&u.d<t1;b.dua=nama.visible=area.nampak(z>L.z1-.3||s.n&&s.d<t1&&arah.z>-.35);
   const luar=!dalam,q=luar?u:s;tirai.visible=q.n&&(luar||p<L.z0-1&&z<L.z0);if(tirai.visible){tirai.position.set(L.x,1.6,luar?L.z1-.03:L.z0+.03);tirai.material.opacity=ease((q.d-t0)/(t1-t0));if(tirai.material.opacity<.005)tirai.visible=false}
   if(T.group.visible){T.view(cam,player.pos,true);hidup.view(b)}}}}
