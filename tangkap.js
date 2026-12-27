// Tangkapan berpasangan: polis pegang lengan, orang yang ditangkap meronta, direbahkan ke tanah, tangan digari di belakang.
// Dua badan digerakkan bersama: STEP menetapkan kedudukan dan arah kedua-duanya, tangan() meletakkan tangan pada lengan, bahu dan pergelangan (IK).
// Tiada animasi dimuat turun: klip sedia ada 'kof' (jatuh tertiarap), 'pick' dan 'jongkok' digabung dengan IK.
//  tangkap.mula(polis,orang,{gelut,selesai})  gelut: kekal meronta sehingga lepas() atau rebahkan() dipanggil. Tanpa gelut semuanya berjalan sendiri
//  tangkap.bantu(polis2)  orang kedua menahan sebelah lagi    tangkap.langkau()  ketikan pemain memendekkan bahagian gari
import * as THREE from 'three';
const {clamp,lerp,damp}=THREE.MathUtils,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),PI=Math.PI,UP=V(0,1,0);
// ---------- nombor untuk dilaras (saat, meter)
export const TANGKAP={rapat:.2,dekat:.6,ronta:1.15,sentap:.4,rebah:1.25,klip:[[0,1.45],[.36,2.3],[.5,2.9],[1,3.58]],pusing:.34,gari:1.55,habis:.75,tepi:.5,seret:4.2};
// f: 0 rapat, 1 pegang dan meronta, 2 rebah, 3 gari, 4 sudah digari
export let tangkap=null;
export function createTangkap(K){
 const{area,snd,at,reach,turnBone,scene,puff,shake,buzz}=K,h=V(),g=V(),q=new THREE.Quaternion,Z=TANGKAP;let semua=[];
 const logam=new THREE.MeshBasicMaterial({color:0x7d828a}),gelang=new THREE.TorusGeometry(.046,.012,4,9),buatGari=()=>{const m=new THREE.Group;m.add(new THREE.Mesh(gelang,logam),new THREE.Mesh(gelang,logam),new THREE.Mesh(new THREE.BoxGeometry(1,.014,.014),logam));m.visible=false;scene.add(m);return m},stok=[];
 // arah jatuh: ke depan jika lapang, jika tidak pusing ke arah paling lapang supaya badan tidak masuk dinding
 const lapang=(e,y)=>{let b=y,s=-1;for(const k of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,PI]){const a=y+k;let n=0;for(const r of[.5,.9,1.3,1.75])if(!area.hit(e.pos.x+Math.sin(a)*r,e.pos.z+Math.cos(a)*r,.3))n++;else break;if(n===4)return a;if(n>s){s=n;b=a}}return b};
 function mula(o,e,{gelut=false,selesai=null}={}){if(!o||!e||o.st==='cekup'||e.st==='dicekup'||e.pos.y>.05)return false;const lari=V(e.v.x,0,e.v.z);
  o.release();e.release();if(o.item)K.jatuh(o);if(e.item)K.jatuh(e);o.pose=e.pose=null;o.stopOne();e.stopOne();const d={e,o,f:0,t:0,gelut,selesai,a:e.to(o),ax:e.pos.x,az:e.pos.z,ox:o.pos.x,oz:o.pos.z,lari,s:V(),sv:V(),tw:0,twv:0,sen:.15,arah:1,w:0,wb:0,k1:0,k2:0,dua:null,sisi:1};
  o.force('cekup',d);e.force('dicekup',{dizzy:1,S:d});for(const x of[o,e]){x.v.set(0,0,0);x.kb.set(0,0,0);x.stop=0}semua.push(d);snd.play('gr',1.1,e.pos);snd.play('bl',.6,e.pos);e.life.knock(h.set(-Math.sin(d.a),0,-Math.cos(d.a)),2.4,true);if(e.isP)buzz(35);return true}
 function lepas(o){const d=o.st==='cekup'&&o.d;if(!d)return;tamatkan(d);for(const x of[d.e,o,d.dua])if(x&&(x.st==='cekup'||x.st==='dicekup'||x.st==='cekup2')){x.stopOne();if(x===d.e&&d.f>1&&x.hp>0){x.force('getup');x.play('getup',1.35)}else x.force('move')}}
 // orang yang sudah digari ditinggalkan di tanah, polis bebas bergerak semula. bangunkan: dia berdiri, tangan kekal digari
 function tinggal(o){const d=o.d;if(o.st!=='cekup'||d.f<4)return;d.tinggal=1;for(const x of[o,d.dua])if(x){x.stopOne();x.force('move')}d.dua=null}
 function bangunkan(e){if(e.st!=='dicekup')return;const S=e.d.S;S.bangun=1;e.stopOne();e.force('getup');e.play('getup',1.1)}
 // dua polis memimpin orang yang sudah digari: tangan yang dekat memegang lengannya sepanjang jalan
 function iring(e,...L){const d=semua.find(d=>d.e===e);if(d)d.iring=L}
 const tamatkan=d=>{d.mati=1;if(d.m){d.m.visible=false;stok.push(d.m);d.m=null}semua=semua.filter(x=>x!==d)};
 function rebahkan(o){const d=o.d;if(o.st!=='cekup'||d.f>1)return;d.f=2;d.t=0;const e=d.e;d.y0=e.yaw;d.y1=lapang(e,wrap(d.a+PI));d.oy=o.yaw;d.ax=e.pos.x;d.az=e.pos.z;
  // polis di sebelah yang lebih lapang
  const sisi=s=>{const l=V(Math.cos(d.y1),0,-Math.sin(d.y1)),f=V(Math.sin(d.y1),0,Math.cos(d.y1));return!area.hit(d.ax+f.x*.8+l.x*s*.6,d.az+f.z*.8+l.z*s*.6,.3)};d.sisi=sisi(1)||!sisi(-1)?1:-1;
  e.play('kof',0,Z.klip[0][1]);o.play('pick',0,.12);snd.play('gr',1.2,e.pos,.85);snd.play('wb',.8,e.pos);if(d.dua)d.dua.play('pick',0,.12)}
 function bantu(o){const d=semua.find(d=>!d.mati&&!d.dua&&d.o!==o&&d.f>0);if(!d||o.st!=='move')return false;o.pose=null;o.stopOne();d.dua=o;o.force('cekup2',d);o.v.set(0,0,0);snd.play('gr',.8,o.pos);if(d.f===2)o.play('pick',0,.12);if(d.f>2)o.play('jongkok',1,.3);return true}
 const tarik=(o,dir,k=1)=>{const d=o.d;if(o.st!=='cekup')return;d.sv.addScaledVector(dir,2.6*k);d.twv+=5*k*(d.arah*=-1)};
 // tempat polis semasa orang itu sudah di tanah: di sisi pinggang, menghadap melintang
 const diSisi=(d,s,out)=>{const l=out.set(Math.cos(d.y1),0,-Math.sin(d.y1)).multiplyScalar(s*Z.tepi),b=at(d.e.b.Spine1,h);l.x+=b.x-Math.sin(d.y1)*.06;l.z+=b.z-Math.cos(d.y1)*.06;l.y=0;return l};
 const p1=V();
 const ikutTepi=(o,d,s,dt)=>{const u=ease(d.f===2?(d.t-.25)/(Z.rebah-.35):1),p=diSisi(d,s,p1);const r=d.f===2?lerp(2.5,11,u):9;o.pos.x=damp(o.pos.x,p.x,r,dt);o.pos.z=damp(o.pos.z,p.z,r,dt);const y=Math.atan2(d.e.pos.x*0+at(d.e.b.Spine1,h).x-o.pos.x,h.z-o.pos.z);o.yaw+=wrap(y-o.yaw)*(1-Math.exp(-9*dt))};
 const rendah=(o,d)=>{if(d.f===2){if(o.one)o.one.time=lerp(.12,.72,ease(d.t/(Z.rebah*.85)))}};
 const peta=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const[a,x]=L[i],[c,y]=L[i+1];return lerp(x,y,clamp((t-a)/(c-a),0,1))};
 const STEP={
  cekup(o,dt,c,d){const e=d.e;o.v.set(0,0,0);o.kb.set(0,0,0);o.guard=1;if(e.st!=='dicekup'||e.d.S!==d){tamatkan(d);o.stopOne();o.force('move');return}d.t+=dt;e.inv=Math.max(e.inv,.1);
   if(d.f<2){ // rapat, kemudian saling menarik. Larian orang itu masih membawa kedua-duanya ke depan
    const b=Math.exp(-Z.seret*dt);d.lari.multiplyScalar(b);d.ax+=d.lari.x*dt;d.az+=d.lari.z*dt;
    if(d.f===1){d.sen-=dt;if(d.sen<0){d.sen=Z.sentap*(.75+Math.random()*.5);d.arah*=-1;const l=h.set(Math.cos(d.a),0,-Math.sin(d.a)).multiplyScalar(d.arah*2.1);l.x-=Math.sin(d.a)*1.1;l.z-=Math.cos(d.a)*1.1;d.sv.add(l);d.twv+=d.arah*7.5;if(Math.random()<.5)snd.play('ft',.8,e.pos);snd.play('gr',.35,e.pos,1.1)}}
    d.sv.addScaledVector(d.s,-46*dt).multiplyScalar(Math.exp(-5*dt));d.s.addScaledVector(d.sv,dt);if(d.s.length()>.3)d.s.setLength(.3);d.twv+=-60*d.tw*dt;d.twv*=Math.exp(-5*dt);d.tw=clamp(d.tw+d.twv*dt,-.75,.75);
    const p=h.set(d.ax,0,d.az);for(let i=0;i<2;i++){const c=area.hit(p.x,p.z,.45);if(c){p.x+=c.nx*c.depth;p.z+=c.nz*c.depth}}d.ax=p.x;d.az=p.z;
    e.pos.x=d.ax+d.s.x;e.pos.z=d.az+d.s.z;const tx=d.ax+d.s.x*.45+Math.sin(d.a)*Z.dekat,tz=d.az+d.s.z*.45+Math.cos(d.a)*Z.dekat,u=d.f?1:ease(d.t/Z.rapat);o.pos.x=lerp(d.ox,tx,u);o.pos.z=lerp(d.oz,tz,u);
    o.yaw+=wrap(o.to(e)-o.yaw)*(1-Math.exp(-16*dt));e.jolt.copy(d.s).multiplyScalar(-1.6);o.jolt.copy(d.s).multiplyScalar(1.1);
    if(!d.f&&d.t>=Z.rapat){d.f=1;d.t=0}else if(d.f===1&&!d.gelut&&d.t>Z.ronta)rebahkan(o)}
   else if(d.f===2){const u=d.t/Z.rebah,p=ease(d.t/Z.pusing);d.tw*=Math.exp(-8*dt);e.yaw=d.y0+wrap(d.y1-d.y0)*p;e.one.time=peta(Z.klip,u);e.pos.x=d.ax;e.pos.z=d.az;rendah(o,d);if(d.dua)rendah(d.dua,d);
    if(d.t<.25){const a=d.y1+PI;o.pos.x=damp(o.pos.x,d.ax+Math.sin(a)*Z.dekat,10,dt);o.pos.z=damp(o.pos.z,d.az+Math.cos(a)*Z.dekat,10,dt);o.yaw+=wrap(o.to(e)-o.yaw)*(1-Math.exp(-14*dt))}else ikutTepi(o,d,d.sisi,dt);
    if(u>.42&&!d.lutut){d.lutut=1;snd.play('bf',.7,e.pos,1.1);snd.play('kk',.5,e.pos)}if(u>.86&&!d.debap){d.debap=1;snd.play('bf',1,e.pos);snd.play('dp',.9,e.pos);puff(at(e.b.Spine1,g).setY(0),1);if(e.isP){shake(e.yaw,1.3);buzz(50)}}
    if(u>=1){d.f=3;d.t=0;o.play('jongkok',1,.3);if(d.dua)d.dua.play('jongkok',1,.9)}}
   else{ikutTepi(o,d,d.sisi,dt);for(const x of[o,d.dua])if(x?.one&&x.one.time>4.6)x.one.time=.4;e.one.time=Z.klip.at(-1)[1];const lawan=Math.max(0,1-d.t/1.1);if(d.f===3&&lawan>0)e.jolt.set(Math.sin(d.t*17)*.5*lawan,0,Math.cos(d.t*13)*.3*lawan);
    if(d.f===3){const T=Z.gari*(d.cepat?.35:1);d.k1=ease((d.t/T-.08)/.32);d.k2=ease((d.t/T-.42)/.3);if(d.t>T*.42&&!d.c1){d.c1=1;klik(e)}if(d.t>T*.76&&!d.c2){d.c2=1;klik(e,1.12);d.m=stok.pop()||buatGari()}if(d.t>=T){d.f=4;d.t=0;d.k1=d.k2=1}}
    else if(d.t>=Z.habis*(d.cepat?.3:1)&&!d.siap){d.siap=1;d.selesai?.()}}},
  cekup2(o,dt,c,d){o.v.set(0,0,0);o.kb.set(0,0,0);o.guard=1;const e=d.e;if(d.mati||d.dua!==o||e.st!=='dicekup'){if(d.dua===o)d.dua=null;o.stopOne();o.force('move');return}
   if(d.f<2){const a=d.a+1.9*(wrap(e.to(o)-d.a)>0?1:-1);o.pos.x=damp(o.pos.x,e.pos.x+Math.sin(a)*Z.dekat,8,dt);o.pos.z=damp(o.pos.z,e.pos.z+Math.cos(a)*Z.dekat,8,dt);o.yaw+=wrap(o.to(e)-o.yaw)*(1-Math.exp(-14*dt));o.jolt.copy(d.s)}else ikutTepi(o,d,-d.sisi,dt)},
  dicekup(o,dt,c,d){o.v.set(0,0,0);o.kb.set(0,0,0);const S=d.S;if(S?.tinggal&&!S.mati)return;if(!S||S.mati||S.o.st!=='cekup'||S.o.d!==S){if(S&&!S.mati)tamatkan(S);o.stopOne();if(S?.f>1&&o.hp>0){o.force('getup');o.play('getup',1.35)}else if(!(S?.f>1))o.force('move')}}};
 const klik=(e,r=1)=>{snd.play('tn',.7,e.pos,2.5*r);snd.play('wk',.35,e.pos,2.7*r);if(e.isP)buzz(14)};
 // ---------- tangan. Orang yang ditangkap dahulu, kemudian tangan polis di atasnya
 const lengan=(o,k,t,w,p)=>reach(o.b[k+'_UpperArm'],o.b[k+'_Forearm'],o.b[k+'_Hand'],t,w,p),bawah=V();
 const t1=V(),t2=V(),fe=V(),le=V(),fo=V(),lo=V();
 function tangan(dt){for(const d of semua){const{o,e}=d;if(!d.tinggal&&(o.st!=='cekup'||e.st!=='dicekup')){if(!o.man.visible||e.st!=='dicekup'&&e.st!=='getup')tamatkan(d);continue}if(d.tinggal&&(!e.man.visible||!(e.st==='dicekup'||d.bangun&&(e.st==='getup'||e.st==='move'||e.st==='taunt')))){tamatkan(d);continue}e.fwd(fe);le.set(fe.z,0,-fe.x);d.w=damp(d.w,1,d.f?14:20,dt);
   if(Math.abs(d.tw)>.01&&d.f<3){turnBone(e.b.Spine,q.setFromAxisAngle(UP,d.tw*.45));turnBone(e.b.Spine2,q.setFromAxisAngle(UP,d.tw*.55))}
   if(d.f<2){ // tangan bebas menolak lengan polis
    const depan=Math.cos(wrap(d.a-e.yaw))>0;for(const k of['L','R']){if(depan){at(o.b[(k==='L'?'R':'L')+'_Forearm'],t1);t1.y+=.02}else at(e.b.Spine2,t1).addScaledVector(fe,.42).addScaledVector(le,(k==='L'?1:-1)*(.26+Math.abs(d.tw)*.2)).setY(1.12+(k==='L'?d.tw:-d.tw)*.4);lengan(e,k,t1,d.w*(depan?.75:.55),bawah.set(0,-1,0).addScaledVector(le,(k==='L'?1:-1)*.6))}}
   else if(d.f===2){const s=clamp(1-Math.abs(d.t/Z.rebah-.62)*3.2,0,1)*.7;if(s>0)for(const k of['L','R']){const b=at(e.b.Spine2,t1).addScaledVector(fe,.32).addScaledVector(le,(k==='L'?1:-1)*.3).setY(.09);lengan(e,k,b,s,bawah.set(0,1,0).addScaledVector(le,(k==='L'?1:-1)))}}
   else{const y=at(e.b.Pelvis,t2).lerp(at(e.b.Spine,g),.6);const dekat=d.sisi>0?'L':'R';for(const[k,w]of[[dekat,d.k1],[dekat==='L'?'R':'L',d.k2]]){const s=k==='L'?1:-1;if(w>0){t1.copy(y).addScaledVector(le,s*.055);t1.y+=.145+Math.sin(PI*w)*.1-(d.bangun?.12:0);if(d.bangun)t1.addScaledVector(fe,-.17);t1.addScaledVector(le,s*Math.sin(PI*w)*.22);lengan(e,k,t1,w,d.bangun?bawah.set(0,-.2,0).addScaledVector(le,s*.7).addScaledVector(fe,-1):bawah.set(0,.9,0).addScaledVector(le,s).addScaledVector(fe,.15))}}}
   if(d.iring)for(const x of d.iring){const s=(x.pos.x-e.pos.x)*le.x+(x.pos.z-e.pos.z)*le.z>0?'L':'R',k=s==='L'?'R':'L';x.fwd(fo);lo.set(fo.z,0,-fo.x);at(e.b[s+'_UpperArm'],t1).lerp(at(e.b[s+'_Forearm'],g),.8);lengan(x,k,t1,.95,bawah.set(0,-1,0).addScaledVector(lo,k==='L'?.4:-.4))}
   if(!d.tinggal)for(const x of[o,d.dua])if(x)polis(x,d,dt);
   if(d.m){const m=d.m;m.visible=true;at(e.b.L_Hand,t1);at(e.b.R_Hand,t2);const[a,b,c]=m.children;for(const[r,p,k]of[[a,t1,'L'],[b,t2,'R']]){at(e.b[k+'_Forearm'],g);g.sub(p).normalize();r.position.copy(p).addScaledVector(g,.03);r.quaternion.setFromUnitVectors(h.set(0,0,1),g)}c.position.copy(a.position).lerp(b.position,.5);const l=a.position.distanceTo(b.position);c.scale.x=Math.max(.02,l);c.quaternion.setFromUnitVectors(h.set(1,0,0),g.copy(b.position).sub(a.position).normalize())}}}
 function polis(o,d,dt){const e=d.e;o.fwd(fo);lo.set(fo.z,0,-fo.x);const kedua=o===d.dua;o.cwW=o.st===o.cwS?damp(o.cwW||0,1,12,dt):0;o.cwS=o.st;const w=kedua?o.cwW:d.w;
  for(const k of['L','R']){const s=k==='L'?1:-1;bawah.set(0,-1,0).addScaledVector(lo,s*.5);
   if(d.f<2){ // sebelah tangan di lengan atas, sebelah di bahu. Tangan kiri polis memegang bahagian badan yang berada di kirinya
    const sama=le.dot(lo)*s>0?'L':'R',b=e.b;if(!kedua&&k==='R'||kedua&&k==='L')at(b[sama+'_UpperArm'],t1).lerp(at(b[sama+'_Forearm'],g),.75);else at(b[sama+'_UpperArm'],t1).setY(t1.y+.05);t1.addScaledVector(fo,-.07);lengan(o,k,t1,w,bawah)}
   else if(d.f===2){at(e.b.Spine2,t1).addScaledVector(lo,s*.13);t1.y+=.1;t1.addScaledVector(fo,-.04);lengan(o,k,t1,w*.95,bawah)}
   else if(kedua){at(e.b[k==='L'?'Spine2':'Neck'],t1).addScaledVector(lo,s*.06);t1.y+=.12;lengan(o,k,t1,w*.95,bawah.set(0,.1,0).addScaledVector(lo,s).addScaledVector(fo,-.3))}
   else{ // membawa pergelangan ke belakang, satu demi satu; tangan sebelah lagi menekan belakang
    const dekat=d.sisi>0?'L':'R',jauh=dekat==='L'?'R':'L',tk=d.k2>0?jauh:dekat,pegang=k==='R';if(pegang||d.k2>.1)at(e.b[(pegang?tk:dekat)+'_Hand'],t1).setY(t1.y+.05);else{at(e.b.Spine2,t1);t1.y+=.12}lengan(o,k,t1,w*.95,bawah.set(0,.2,0).addScaledVector(lo,s).addScaledVector(fo,-.35))}}}
 return tangkap={mula,lepas,tinggal,iring,bangunkan,rebahkan,bantu,tarik,STEP,tangan,langkau(){for(const d of semua)if(d.f>1)d.cepat=1},
  // titik untuk kamera: tengah pasangan, dan arah yang nampak kedua-duanya dari tepi
  fokus(e){const d=semua.find(d=>d.e===e);if(!d)return null;at(e.b.Spine1,h);return{x:(h.x+d.o.pos.x)/2,z:(h.z+d.o.pos.z)/2,f:d.f,yaw:d.f>1?d.y1:d.a,sisi:d.sisi}},
  get ada(){return semua.length},peringkat:e=>semua.find(d=>d.e===e)?.f??-1,tamat:e=>{const d=semua.find(d=>d.e===e);if(d)lepas(d.o)}}}
