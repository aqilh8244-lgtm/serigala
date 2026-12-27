// Motor zaman 90an untuk Serigala Malam. Dua badan daripada model CC BY 4.0, dipermudah dan diwarna semula (kredit wajib, lihat README.md).
//  motor90Geo(Kumpul,jenis,cat,cat2)    jenis 'rx' (gaya RXZ) atau 'dream' (gaya EX5). Menghala ke -z, asalan di atas jalan, sama dengan motorGeo() dalam kenderaan.js
import * as THREE from 'three';
import D from './motor90-data.js';
const PI=Math.PI;
const R={rx:{z:[-.723,.532],r:.3,t:.034,lampu:[.17,.12,.925,-.585]},dream:{z:[-.686,.529],r:.285,t:.03,lampu:[.17,.1,.96,-.468]}};
export function motor90Geo(Kumpul,jenis,cat,cat2='#d8d0bc'){
 const W={paint:cat,paint2:cat2,dark:'#24262a',seat:'#17171a',steel:'#8f949a',chrome:'#b4b9bf',rubber:'#141416',orange:'#c4741c'},K=new Kumpul,Q=D[jenis],r=R[jenis];
 // paip melalui beberapa titik
 const V=p=>new THREE.Vector3(...p),pt=(c,j,n,...P)=>{for(let i=1;i<P.length;i++){const a=V(P[i-1]),d=V(P[i]).sub(a),l=d.length();K.add(new THREE.CylinderGeometry(j,j,l*1.04,n,1,j<.03).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0,1,0]),d.normalize())).translate(...a.addScaledVector(d,l/2).toArray()),c)}};
 for(const m in Q){const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(Q[m].p.map(v=>v/1000),3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q[m].n.map(v=>v/50),3));g.setIndex(Q[m].i);if(m==='red')K.add(g,[.5,.03,.02],1);else K.add(g,W[m])}
 // roda berjejari besi
 for(const z of r.z){const P=(g,c)=>K.add(g.rotateY(PI/2).translate(0,r.r,z),c);P(new THREE.TorusGeometry(r.r-r.t,r.t,3,14),'#141416');P(new THREE.CylinderGeometry(r.r-r.t*1.9,r.r-r.t*1.9,.05,14,1,true).rotateX(PI/2),'#a4a9af');K.add(new THREE.CylinderGeometry(.055,.055,.12,7).rotateZ(PI/2).translate(0,r.r,z),'#8f949a');
  for(let i=0;i<9;i++)K.add(new THREE.PlaneGeometry(.009,(r.r-r.t*2)*2).rotateY(PI/2).rotateX(i*PI/9).translate((i%2?1:-1)*.018,r.r,z),'#a4a9af')}
 if(jenis==='dream'){K.box([.5,.03,.02],.13,.07,.04,0,.7,.9,1);for(const s of[-1,1]){pt('#a4a9af',.006,4,[s*.2,1.0,-.28],[s*.27,1.16,-.24]);K.box('#141416',.1,.065,.02,s*.29,1.19,-.235)}for(const x of[-.115,.115])K.add(new THREE.CylinderGeometry(.022,.022,.36,5,1,true).rotateX(-.2).translate(x,.47,.49),'#a4a9af')}
 else{const S='#8f949a',G='#24262a',H='#141416';
  for(const s of[-1,1]){pt(S,.019,5,[s*.085,.3,-.723],[s*.085,.9,-.41]);pt(S,.011,4,[s*.06,.97,-.31],[s*.17,1.05,-.29],[s*.34,1.04,-.21]);pt(H,.018,5,[s*.24,1.047,-.257],[s*.36,1.04,-.2]);pt(G,.006,3,[s*.2,1.05,-.28],[s*.3,1.2,-.23]);K.box(G,.12,.075,.022,s*.33,1.225,-.225);
   pt(G,.018,4,[s*.08,.37,.08],[s*.09,.3,.532]);pt(S,.024,6,[s*.12,.31,.5],[s*.115,.64,.36]);pt(G,.016,4,[s*.05,.66,-.18],[s*.09,.42,.06],[s*.1,.62,.36]);K.box(H,.1,.03,.035,s*.21,.31,.04)}
  // spatbor depan
  {const g=new THREE.CylinderGeometry(.335,.335,.12,8,1,true,PI*.24,PI*.62).rotateZ(PI/2);K.add(g.translate(0,.31,-.723),S)}
  pt(G,.022,4,[0,.93,-.36],[0,.72,-.33],[0,.27,-.2],[0,.25,.06]);
  // enjin dua lejang: kotak engkol, silinder bersirip, ekzos
  K.add(new THREE.CylinderGeometry(.1,.1,.24,9).rotateZ(PI/2).translate(0,.35,-.03),'#83878d');K.add(new THREE.CylinderGeometry(.078,.078,.25,8).rotateZ(PI/2).translate(0,.36,.09),'#777b81');K.box('#74787e',.17,.13,.2,0,.4,.02);
  for(let i=0;i<5;i++)K.add(new THREE.BoxGeometry(.16-.008*i,.014,.16).rotateX(-.2).translate(0,.47+i*.032,-.065-i*.006),'#9a9ea4');K.add(new THREE.BoxGeometry(.1,.17,.1).rotateX(-.2).translate(0,.53,-.075),G);
  pt('#b4b9bf',.021,6,[.02,.52,-.15],[.05,.42,-.27],[.1,.26,-.2],[.145,.24,.02],[.15,.26,.2]);pt('#b4b9bf',.04,7,[.15,.26,.18],[.155,.33,.74])}
 const[w,h,y,z]=r.lampu;K.add(new THREE.PlaneGeometry(w,h).rotateY(PI).translate(0,y,z),[1.6,1.45,1.05],1);K.add(new THREE.PlaneGeometry(.2,.1).translate(0,jenis==='rx'?.62:.6,.93),'#0c0c0c');return K.geo()}
