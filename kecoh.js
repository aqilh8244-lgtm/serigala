// Orang ramai yang membuat kecoh semasa serbuan: bertumbuk dengan polis, digari, dikejar, membaling botol. Badan 3D dengan gerakan penuh dari ramai.js.
//  const K=kecoh(H,renderer);  K.isi(T,SENARAI)  K.tick(dt)  K.buka()  K.lepas()
// Setiap baris SENARAI ialah satu kumpulan:
//  {j:'duel',p:[x,z]}                      seorang ahli lawan seorang polis: bertumbuk, jatuh, digari, terlepas, sambung
//  {j:'rusuh',p:[x,z],n,ke:[x,z],pol}      n orang menjerit dan membaling botol ke arah pol orang polis di `ke`
//  {j:'tahan',p:[x,z],n,y,d:[dx,dz]}       n orang bergari melutut sebaris, seorang polis berjaga
//  {j:'kejar',l:[[x,z],...]}               polis mengejar seorang ahli keliling gelung l; dapat, digari, terlepas, lari lagi
//  {j:'giring',l:[[x,z],...]}              polis membawa seorang yang bergari berjalan ikut l
//  {j:'rempuh',p:[x,z],n,lepas:[x,z]}      n orang menendang pintu di selatan; selepas K.buka() mereka lari ke `lepas` dan sambung merusuh di situ
// Tiada orang yang hilang atau muncul: mereka kekal di tempat sendiri dan memberi laluan bila Along atau orang 3D rapat.
import * as THREE from 'three';
import {ramai} from './ramai.js';
import * as area from './kawasan.js';
const PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),pilih=a=>a[Math.random()*a.length|0],atan=Math.atan2;
// saat pukulan kena dalam setiap klip serangan (sama seperti ATTACKS, tuning.js)
const KENA={jab:.33,silang:.43,cangkuk:.46,tendang:.55,cota:.23,cotaB:.41},SAAT={jab:.83,silang:.9,cangkuk:.9,tendang:1.15,cota:.6,cotaB:.92};
const RUPA=['polis1','polis2','ahli','samseng1','bouncer1'],WARNA=[[1,.95,.9],[.8,.75,.8],[1.05,.8,.7],[.7,.85,1.05],[.95,1,.75]];
export function kecoh(H,renderer,snd){
 const S=ramai(H,renderer,RUPA,96,{dekat:[1.5,2.6]}),main=(o,...a)=>{if(!(o.tb>0))S.main(o,...a)};const semua=[H.player,...H.mates,...H.rivals];let U=[],O=[],T=null,t=0,bunyi=0,ruang=3,fasa=0,terbuka=false;
 const kaca=new THREE.MeshBasicMaterial({color:0x7fae5a}),botol=Array.from({length:5},()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.07,.24,.07),kaca);m.visible=false;m.frustumCulled=false;S.grp.add(m);return m});
 const orang=(pol,x,z)=>{const o={x,z,y:rnd(-PI,PI),r:pol?RUPA[Math.random()*2|0]:RUPA[2+(Math.random()*3|0)],tint:pol?[1,1,1]:pilih(WARNA),bebas:1,ft:0,ph:Math.random(),w:1,pol};O.push(o);return o};
 const bg=(n,v,o,r=1)=>{const p=H.player.pos,d=Math.hypot(o.x-p.x,o.z-p.z);if(t<bunyi||d>15)return;bunyi=t+.22;snd.play(n,v*(1-d/18),{x:o.x,y:1,z:o.z},r)};
 const pandang=(o,q)=>{o.y=atan(q.x-o.x,q.z-o.z)};
 // tolak keluar dari dinding dan benda; jauhkan diri daripada orang 3D
 const rapat=(o,r=.34)=>{const q=area.push({x:o.x,z:o.z},r);o.x=q.x;o.z=q.z};
 const elak=(c,r,dt,k=2.6,serong=0)=>{let x=0,z=0;for(const e of semua){if(!e.man.visible)continue;const dx=c.x-e.pos.x,dz=c.z-e.pos.z,l=Math.hypot(dx,dz)||.01,R=r+(e.isP?ruang:1.3);if(l<R){const w=(R-l)/R*1.8;x+=dx/l*w;z+=dz/l*w}}const l=Math.hypot(x,z);if(l<.02)return false;const s=Math.min(1,l)*k*dt/l;c.x+=(x-z*serong)*s;c.z+=(z+x*serong)*s;return true};
 const baling=(o,ke)=>{const m=botol.find(m=>!m.visible);if(!m)return;m.visible=true;m.t=0;m.a=[o.x,1.7,o.z];m.b=[ke.x+rnd(-.9,.9),.1,ke.z+rnd(-.9,.9)]};
 const jejak=(o,x,z,v,dt)=>{const q=area.way(o.x,o.z,x,z),dx=q[0]-o.x,dz=q[1]-o.z,l=Math.hypot(dx,dz)||1,s=Math.min(l,v*dt);o.x+=dx/l*s;o.z+=dz/l*s;rapat(o);o.y=atan(dx,dz);main(o,'lari',v/3.9);return Math.hypot(x-o.x,z-o.z)};
 const mulaGari=u=>{u.f='gari';u.t=rnd(7,13);main(u.polis,'pegang');main(u.ahli,'melutut')};
 const putar=(o,y,dt,k=9)=>{o.y+=atan(Math.sin(y-o.y),Math.cos(y-o.y))*Math.min(1,dt*k)};
 const gari=(u,c,dt)=>{const a=u.ahli,p=u.polis,k=Math.min(1,dt*5);a.x=c.x;a.z=c.z;p.x+=(c.x-Math.sin(u.sa)*.52-p.x)*k;p.z+=(c.z-Math.cos(u.sa)*.52-p.z)*k;putar(a,u.sa,dt,7);putar(p,u.sa,dt,7)};
 const lariAhli=(u,dt)=>{const a=u.ahli;
   const q=u.l[u.i];let l=Math.hypot(q[0]-a.x,q[1]-a.z);elak(a,.5,dt,2.4,.9);if(jejak(a,q[0],q[1],4.1,dt)<1.1)u.i=(u.i+1)%u.l.length;
   // laluan disekat orang: patah balik, bukan menolak di tempat yang sama
   if((u.st=(u.st||0)+dt)>.6){if(Math.hypot(a.x-(u.ax??99),a.z-(u.az??99))<1.1){u.l=[...u.l].reverse();const d=p=>Math.hypot(p[0]-a.x,p[1]-a.z)+(Math.hypot(p[0]-H.player.pos.x,p[1]-H.player.pos.z)<5?20:0);u.i=u.l.reduce((b,p,i)=>d(p)>2&&d(p)<d(u.l[b])||d(u.l[b])<=2?i:b,0)}u.st=0;u.ax=a.x;u.az=a.z}};
 const J={
  duel(u,dt){const a=u.ahli,p=u.polis;u.gerak=elak(u,1.1,dt);
// pergaduhan hanyut mengikut Along supaya sentiasa ada kecoh di sekelilingnya, tetapi tidak masuk ke gelanggang dan tidak jauh dari tempat asal
   {const P=H.player.pos,d=Math.hypot(u.x-P.x,u.z-P.z);if(d>8.4&&Math.hypot(P.x-u.p[0],P.z-u.p[1])<15&&Math.hypot(u.x-u.p[0],u.z-u.p[1])<6.5){const q=area.way(u.x,u.z,P.x,P.z),x=q[0]-u.x,z=q[1]-u.z,m=Math.hypot(x,z)||1,s=.8*dt;u.x+=x/m*s;u.z+=z/m*s;u.gerak=true}}
   for(const e of U)if(e!==u&&e.j!=='kejar'){const x=u.x-e.x,z=u.z-e.z,l=Math.hypot(x,z)||.01,R=e.j==='duel'?3.1:3.6;if(l<R){const s=(R-l)*1.2*dt;u.x+=x/l*s;u.z+=z/l*s}}
   if(!u.gerak&&Math.hypot(u.x-H.player.pos.x,u.z-H.player.pos.z)>11){const dx=u.p[0]-u.x,dz=u.p[1]-u.z,l=Math.hypot(dx,dz);if(l>.3){const q=area.way(u.x,u.z,...u.p),x=q[0]-u.x,z=q[1]-u.z,m=Math.hypot(x,z)||1,s=Math.min(.8*dt,l);u.x+=x/m*s;u.z+=z/m*s}}rapat(u,.75);if(area.hit(u.x,u.z,.3)){u.x+=(u.p[0]-u.x)*dt*2;u.z+=(u.p[1]-u.z)*dt*2}u.t-=dt;
   if(u.f==='gari'){gari(u,u,dt);if(u.t<0){u.f='jatuh';u.siapa=p;u.t=u.T=4.4;main(a,'tendang',1.1,'jaga',true);main(p,'jatuh',1.1,null,true);bg('kk',.5,a)}return}
   const L=.5;u.sa+=u.pusing*dt;const sx=Math.sin(u.sa),sz=Math.cos(u.sa),k=Math.min(1,dt*7);a.x+=(u.x-sx*L-a.x)*k;a.z+=(u.z-sz*L-a.z)*k;p.x+=(u.x+sx*L-p.x)*k;p.z+=(u.z+sz*L-p.z)*k;{/* terkena kereta atau tiang: seluruh pasangan bergerak menjauhinya */const X=a.x+p.x,Z=a.z+p.z;for(const o of[a,p])if(!area.clear(u.x,u.z,o.x,o.z,.1)){o.x=u.x;o.z=u.z}rapat(a,.3);rapat(p,.3);const dx=a.x+p.x-X,dz=a.z+p.z-Z;if(dx||dz){u.x+=dx*.6;u.z+=dz*.6;u.sa+=(u.pusing>=0?1:-1)*dt*1.6}}
   if(u.f==='jatuh'){const o=u.siapa,e=o===a?p:a;putar(e,atan(o.x-e.x,o.z-e.z),dt);u.pusing=0;if(!u.bangkit&&u.t<1.5){u.bangkit=1;main(o,'bangun',1.1,'jaga',true)}if(!u.jerit&&u.t<u.T-1.2){u.jerit=1;main(e,Math.random()<.6?'jerit':'jaga')}if(u.t<0){u.f='pukul';u.n=4+Math.random()*7|0;u.bangkit=u.jerit=0;main(o,'jaga');main(e,'jaga')}return}
   putar(a,atan(p.x-a.x,p.z-a.z),dt);putar(p,atan(a.x-p.x,a.z-p.z),dt);
   if(u.pk>0&&(u.pk-=dt)<=0){const[s,e,k]=u.s;if(Math.random()<.72){main(e,k==='tendang'||k==='cota'?'kenaB':'kena',1,'jaga',true);bg(k==='tendang'?'kk':'ph',.42,e);if(--u.n<=0){u.n=99;const q=Math.random();if(q<.45)u.t=Math.min(u.t,.35),u.habis='gari';else{u.f='jatuh';u.siapa=q<.75?p:a;u.t=u.T=rnd(4.2,5.4);u.pk=0;main(u.siapa,'jatuh',1.05,null,true);bg('bf',.5,u);return}}}}
   if(u.t<0){if(u.habis){u.habis=null;mulaGari(u);return}const s=Math.random()<.5?a:p,e=s===a?p:a,k=s.pol?pilih(['cota','cotaB','jab']):pilih(['jab','silang','cangkuk','tendang']),v=1.15;main(s,k,v,'jaga',true);u.s=[s,e,k];u.pk=KENA[k]/v;u.t=SAAT[k]/v+rnd(.05,.55);if(Math.random()<.25)u.pusing=rnd(-.6,.6)}},
  rusuh(u,dt){const g=elak(u,1.8,dt,2);if(!g){u.x+=(u.p[0]-u.x)*Math.min(1,dt*.5);u.z+=(u.p[1]-u.z)*Math.min(1,dt*.5)}
   u.L.forEach((o,i)=>{if(o.lari){const x=u.x+o.dx,z=u.z+o.dz;elak(o,.5,dt);if(jejak(o,x,z,4.2,dt)<.4)o.lari=false;return}const x=u.x+o.dx-o.x,z=u.z+o.dz-o.z,l=Math.hypot(x,z);if(l>.25){const s=Math.min(l,1.9*dt);o.x+=x/l*s;o.z+=z/l*s;rapat(o);main(o,'jalan',1.35);o.jln=1;putar(o,atan(x,z),dt);return}if(o.jln){o.jln=0;o.ft=0}putar(o,atan(u.kx-o.x,u.kz-o.z),dt);if(o.lepas>0&&(o.lepas-=dt)<=0)baling(o,{x:u.kx,z:u.kz});if((o.ft-=dt)<0){if(Math.random()<.3){main(o,'baling',1,'jerit',true);o.lepas=.42;o.ft=rnd(1.6,3)}else{main(o,pilih(['jerit','jerit','jerit','tunjuk','sorak']),rnd(.95,1.2));o.ft=rnd(1.6,3.6)}}});
   u.P.forEach((o,i)=>{if(o.tb>0)return;elak(o,.6,dt);rapat(o);putar(o,atan(u.x-o.x,u.z-o.z),dt);if((o.ft-=dt)<0){const k=pilih(['jaga','tunjuk','cota','jaga']);main(o,k,1,k==='cota'?'jaga':null,true);o.ft=rnd(1.2,2.8)}})},
  tahan(u,dt){u.L.forEach(o=>main(o,'melutut'));const o=u.polis,k=(Math.sin(t*.35+u.ph)+1)/2*(u.n-1),b=[u.p[0]+u.d[0]*k-Math.sin(u.y)*1.15,u.p[1]+u.d[1]*k-Math.cos(u.y)*1.15],x=b[0]-o.x,z=b[1]-o.z;const l=Math.hypot(x,z);if(l>.06){const s=Math.min(l,1.1*dt);o.x+=x/l*s;o.z+=z/l*s}elak(o,.4,dt);rapat(o);const h=Math.cos(t*.35+u.ph);if(Math.abs(h)>.35){main(o,'jalan',.62);putar(o,atan(u.d[0]*h,u.d[1]*h),dt,5)}else{main(o,'peluk');putar(o,u.y,dt,5)}},
  kejar(u,dt){const a=u.ahli,p=u.polis;u.t-=dt;if(u.f==='gari'){gari(u,a,dt);if(u.t<0){u.f='lari';u.t=rnd(12,24);u.lepas=3.6;main(p,'jatuh',1.1,null,true);bg('kk',.5,a)}return}
   lariAhli(u,dt);
   if(u.lepas>0){u.lepas-=dt;if(u.lepas<1.4&&!u.bangkit){u.bangkit=1;main(p,'bangun',1.1,null,true)}return}u.bangkit=0;const d=Math.hypot(a.x-p.x,a.z-p.z),v=u.t<0?5.4:d>2.4?4.5:3.8;elak(p,.5,dt,2.4,.9);jejak(p,a.x,a.z,v,dt);if(u.t<0&&d<.75){u.sa=a.y;mulaGari(u);bg('gr',.6,a)}},
  giring(u,dt){const a=u.ahli,p=u.polis,q=u.l[u.i];elak(a,.5,dt,2,.9);const w=area.way(a.x,a.z,q[0],q[1]),x=w[0]-a.x,z=w[1]-a.z,l=Math.hypot(x,z)||1,s=1.05*dt;a.x+=x/l*s;a.z+=z/l*s;rapat(a);putar(a,atan(x,z),dt,3);main(a,'digiring',.8);main(p,'menggiring',.8);const k=Math.min(1,dt*6);p.x+=(a.x-Math.sin(a.y)*.5-p.x)*k;p.z+=(a.z-Math.cos(a.y)*.5-p.z)*k;putar(p,a.y,dt,5);if(Math.hypot(q[0]-a.x,q[1]-a.z)<.8)u.i=(u.i+1)%u.l.length},
  rempuh(u,dt){elak(u,1.4,dt,1.4);u.x+=(u.p[0]-u.x)*dt;u.z+=(u.p[1]-u.z)*dt;u.L.forEach((o,i)=>{const x=u.x+o.dx-o.x,z=u.z+o.dz-o.z;o.x+=x*Math.min(1,dt*3);o.z+=z*Math.min(1,dt*3);o.y=o.h0;if(o.kn>0&&(o.kn-=dt)<=0)bg('tn',.45,o,.7);if((o.ft-=dt)<0){const k=o.dz>=0?pilih(['tendang','tendang','silang']):pilih(['jerit','sorak','tunjuk']);main(o,k,1.05,o.dz>=0?'jaga':null,true);if(o.dz>=0)o.kn=KENA[k]/1.05;o.ft=o.dz>=0?rnd(1.1,1.8):rnd(1.6,3)}});if(terbuka){u.j='rusuh';u.p=u.lepas;u.x=u.p[0];u.z=u.p[1];u.kx=u.ke[0];u.kz=u.ke[1];u.L.forEach((o,i)=>{o.lari=true;[o.dx,o.dz]=lengkung(u,i)})}}};
 // kedudukan dalam kumpulan perusuh: dua lapis, sekurang-kurangnya 1.1 m antara mereka
 const lengkung=(u,i)=>{const a=atan(u.kx-u.x,u.kz-u.z),n=Math.ceil(u.n/2),b=i<n?0:1,k=(i-(b?n:0)-((b?u.n-n:n)-1)/2)*1.25+(b?.3:0),w=-b*1.2;return[Math.cos(a)*k+Math.sin(a)*w,-Math.sin(a)*k+Math.cos(a)*w]};
 // Along memukul polis dalam kecoh: polis itu terhuyung, dan tumbang selepas beberapa kali kena. Orang yang dipegangnya terlepas
 const tumbang=(o,u)=>{o.nyawa=3+(Math.random()*2|0);bg('bf',.9,o);if(u.j==='duel'){u.f='jatuh';u.siapa=o;u.t=u.T=5;u.bangkit=u.jerit=u.pk=0;u.habis=null;main(o,'jatuh',1.1,null,true);main(u.ahli,'jaga');return}S.main(o,'jatuh',1.1,null,true);o.tb=5;o.bg=0;if(u.j==='kejar'&&u.f==='gari'){u.f='lari';u.t=rnd(14,24);u.lepas=0}};
 const pukul=()=>{const p=H.player,d=p.d;if(p.st!=='atk'||!d?.a||d.kecoh)return;const a=d.a,w=p.one?.time??0;if(a.type==='ground'||w<a.t-.02||w>a.t+(a.act||.1)+.04)return;let b=null,bu=null,bl=1.55;
  for(const u of U)for(const o of u.polis?[u.polis]:u.P||[]){if(o.tb>0||u.j==='duel'&&u.f==='jatuh'&&u.siapa===o)continue;const x=o.x-p.pos.x,z=o.z-p.pos.z,l=Math.hypot(x,z);if(l>bl||Math.abs(atan(Math.sin(atan(x,z)-p.yaw),Math.cos(atan(x,z)-p.yaw)))>.95)continue;b=o;bu=u;bl=l}
  if(!b)return;d.kecoh=1;const kuat=a.type==='light'?1:2;p.stop=Math.max(p.stop||0,.05);snd.play(/kick|round|mid|fr|low|punt/.test(a.clip||'')?'kk':'ph',1,p.pos);snd.play('dp',.7,p.pos);try{navigator.vibrate?.(14)}catch{}b.nyawa=(b.nyawa??3)-kuat;b.x+=Math.sin(p.yaw)*.15;b.z+=Math.cos(p.yaw)*.15;if(b.nyawa<=0)tumbang(b,bu);else main(b,'kena',1,'jaga',true)};
 const api={S,pukul,U:()=>U,get orang(){return O},set tampak(v){S.grp.visible=v},
  isi(T0,L){T=T0;O=[];terbuka=false;for(const m of botol)m.visible=false;U=L.map(q=>{const u={...q,x:q.p?.[0]??q.l[0][0],z:q.p?.[1]??q.l[0][1],t:rnd(0,1),ph:rnd(0,6)};
    if(u.j==='giring'){u.ahli=orang(0,u.x,u.z);u.polis=orang(1,u.x,u.z-.5);u.i=1}
    else if(u.j==='duel'||u.j==='kejar'){u.ahli=orang(0,u.x,u.z);u.polis=orang(1,u.x-.6,u.z-1.6);u.sa=rnd(-PI,PI);u.pusing=rnd(-.6,.6);u.f=u.j==='duel'?'pukul':'lari';u.n=3+Math.random()*8|0;if(u.j==='kejar'){u.i=1;u.t=rnd(8,20)}}
    else if(u.j==='tahan'){u.L=Array.from({length:u.n},(_,i)=>{const o=orang(0,u.p[0]+u.d[0]*i,u.p[1]+u.d[1]*i);o.y=u.y+rnd(-.2,.2);return o});u.polis=orang(1,u.p[0]-Math.sin(u.y)*1.15,u.p[1]-Math.cos(u.y)*1.15)}
    else if(u.j==='rempuh'){u.L=Array.from({length:u.n},(_,i)=>{const n=Math.ceil(u.n/2),b=i<n?0:1,o=orang(0,0,0);o.dx=(i-(b?n:0)-((b?u.n-n:n)-1)/2)*1.2;o.dz=-b*1.1;o.x=u.x+o.dx;o.z=u.z+o.dz;o.h0=rnd(-.2,.2);return o});u.P=[]}
    else{u.kx=u.ke[0];u.kz=u.ke[1];u.L=Array.from({length:u.n},(_,i)=>{const o=orang(0,0,0);[o.dx,o.dz]=lengkung(u,i);o.x=u.x+o.dx;o.z=u.z+o.dz;return o});const a=atan(u.x-u.kx,u.z-u.kz);u.P=Array.from({length:u.pol||0},(_,i)=>{const k=(i-(u.pol-1)/2)*1.5;return orang(1,u.kx+Math.cos(a)*k,u.kz-Math.sin(a)*k)})}return u});
   for(const o of O){rapat(o);delete o.gx}S.isi(T,O);O=S.orang;/* S.isi menyalin orang: sambungkan semula */let i=0;for(const u of U){if(u.ahli){u.ahli=O[i++];u.polis=O[i++]}else{u.L=u.L.map(()=>O[i++]);if(u.j==='tahan')u.polis=O[i++];else u.P=(u.P||[]).map(()=>O[i++])}}for(const u of U){if(u.gari)mulaGari(u);for(const o of u.P||[])main(o,'jaga')}S.grp.visible=true;this.tick(.01)},
  buka(){terbuka=true},
  tick(dt){if(!O.length||!S.grp.visible)return;t+=dt;fasa^=1;S.tick(dt);{const p=H.player;/* sedang berlawan: beri gelanggang. Kalau tidak, Along boleh rapat dan masuk campur */const ada=H.rivals.some(o=>o.man.visible&&o.hp>0&&o.dist(p)<4.5);ruang+=((ada?3:.9)-ruang)*Math.min(1,dt*1.5);pukul();
    for(const o of O){if(o.tb>0){if((o.tb-=dt)<1.5&&!o.bg){o.bg=1;S.main(o,'bangun',1.1,'jaga',true)}}else{const x=o.x-p.pos.x,z=o.z-p.pos.z,l=Math.hypot(x,z);if(l<.62&&l>.01){o.x+=x/l*(.62-l);o.z+=z/l*(.62-l)}}}}
   for(const u of U){if(u.polis?.tb>0&&u.j!=='duel'){if(u.j==='kejar')lariAhli(u,dt);else if(u.j==='giring')main(u.ahli,'melutut');continue}J[u.j](u,dt)}
   for(let i=0;i<O.length;i++){const o=O[i];if((i+fasa)%2)rapat(o,.3);const x=o.x,z=o.z;/* gambar mengejar kedudukan sebenar supaya tiada yang melompat */const dx=x-(o.gx??x),dz=z-(o.gz??z),l=Math.hypot(dx,dz),s=l>.001?Math.min(1,14*dt,7*dt/l):1;o.gx=(o.gx??x)+dx*s;o.gz=(o.gz??z)+dz*s;}
   for(const m of botol)if(m.visible){m.t+=dt/.75;const k=m.t;if(k>=1){m.visible=false;bg('gl',.35,{x:m.b[0],z:m.b[2]},1.2);continue}m.position.set(m.a[0]+(m.b[0]-m.a[0])*k,m.a[1]+(m.b[1]-m.a[1])*k+Math.sin(PI*k)*1.5,m.a[2]+(m.b[2]-m.a[2])*k);m.rotation.set(k*14,0,k*9)}},
  siren(r,g,b){S.siren(r,g,b)},
  lepas(){S.lepas();kaca.dispose();O=[];U=[]}};
 return api}
