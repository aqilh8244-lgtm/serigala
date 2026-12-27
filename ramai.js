// Orang ramai 3D. Setiap orang ialah badan 3D sebenar (bentuk dan baju sama seperti watak lain) yang bergerak dengan klip gerakan game,
// tetapi dilukis berkumpulan: gerakan dibakar sekali ke dalam satu tekstur tulang yang dikongsi, dan kad grafik yang menggerakkan badan (instancing).
// Tiga tahap badan ikut jarak: penuh (~2,000 segi tiga, beberapa orang paling dekat), ringkas (~600), jauh (~170). Yang di luar gambar tidak dilukis.
//  const R=ramai(H,renderer,['ahli','samseng1']);  R.isi(T,[{x,z,y,r,tint,m}])  R.tick(dt)  R.lari(pintu)  R.lepas()
//  m: 0 ikut sorakan, 1 lari, 2 sentiasa diam, 3 terkejut (tangan naik), 4 mencangkung berlindung, 5 menunjuk, 6 memandang, 7 berjalan. R.sorak = 0..1 berapa ramai bersorak
//  R.main(o,'jab',laju,'jaga'): mainkan satu gerakan dari jadual GERAK terus (menggantikan m); selepas habis, sambung dengan gerakan keempat
//  R.elak=[{x,z,r}]: orang yang sedang lari mengelak tempat ini. Reaksi ikut keadaan: awam.js. Pergaduhan: kecoh.js
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import * as area from './kawasan.js';
const PI=Math.PI;
// nama: [klip, dari, hingga (saat), bingkai sesaat, ulang, ubah badan]. ulang: 0 = sekali dan berhenti di hujung, 1 = gelung, 2 = pergi balik
export const GERAK={diam:['idle',0,4,10,2],peluk:['arms',0,3.6,10,2],sorak:['win',0,2.4,14,2],lari:['run',0,9,30,1],jalan:['walk',0,9,24,1],takut:['takut',1,4,10,2,'angkat'],cangkung:['jongkok',.3,4,8,2],tunjuk:['tunjuk',.8,3,12,2],pandang:['look',0,4.6,10,2],
 jaga:['guard',0,9,20,1],jab:['rjab',0,9,30,0],silang:['strR',0,9,30,0],cangkuk:['hookL',0,9,30,0],tendang:['frR',0,9,30,0],cota:['batA',0,9,30,0],cotaB:['swA',0,9,30,0],kena:['hith',0,9,30,0],kenaB:['hitc',0,9,30,0],goyah:['hurt',0,9,14,2],jatuh:['falls',0,9,24,0],bangun:['getup',0,9,24,0],baling:['throw',0,9,30,0],jerit:['marah',.4,5,14,2],
 melutut:['nerv',0,4,8,2,'lutut'],pegang:['idle',0,4,8,2,'pegang'],digiring:['walk',0,9,24,1,'gari'],menggiring:['walk',0,9,24,1,'pegang']};
const KATA=['diam','lari','diam','takut','cangkung','tunjuk','peluk','jalan'];
export const TAHAP={penuh:14,dPenuh:13.5,ringkas:22,dRingkas:20,jauh:118}; // semua yang boleh dicapai Along ada badan penuh. berapa orang penuh dan ringkas serentak, sehingga jarak berapa meter dari kamera; jauh = segi tiga badan paling ringkas
const q1=new THREE.Quaternion,q2=new THREE.Quaternion,v1=new THREE.Vector3,v2=new THREE.Vector3,m1=new THREE.Matrix4;
// halakan tulang a supaya hujungnya menghala ke (x,y,z)
const hala=(man,a,b,x,y,z)=>{const A=man.getObjectByName('Bip01_'+a),B=man.getObjectByName('Bip01_'+b);if(!A||!B)return;A.getWorldPosition(v1);B.getWorldPosition(v2);q1.setFromUnitVectors(v2.sub(v1).normalize(),v1.set(x,y,z).normalize());A.parent.getWorldQuaternion(q2);A.quaternion.premultiply(q2.clone().invert().multiply(q1).multiply(q2));A.updateMatrixWorld(true)};
const lengan=(m,U,F)=>{for(const[s,e]of[['L',1],['R',-1]]){hala(m,s+'_UpperArm',s+'_Forearm',e*U[0],U[1],U[2]);hala(m,s+'_Forearm',s+'_Hand',e*F[0],F[1],F[2])}};
const UBAH={angkat:m=>lengan(m,[.5,-.15,.9],[-.15,1,.35]),gari:m=>lengan(m,[.25,-1,-.45],[-.75,-.55,-.45]),pegang:m=>lengan(m,[.12,-.6,.8],[-.12,-.05,1]),
 // melutut dengan tangan bergari di belakang: paha tegak, betis ke belakang, badan turun sepanjang betis
 lutut(m){const a=m.getObjectByName('Bip01_L_Calf').getWorldPosition(v1).clone(),b=m.getObjectByName('Bip01_L_Foot').getWorldPosition(v2);const turun=a.distanceTo(b)-.05;m.getObjectByName('Bip01').position.y-=turun;m.updateMatrixWorld(true);for(const[s,e]of[['L',1],['R',-1]]){hala(m,s+'_Thigh',s+'_Calf',e*.16,-1,.12);hala(m,s+'_Calf',s+'_Foot',0,-.06,-1);hala(m,s+'_Foot',s+'_Toe0',0,-.45,-1)}hala(m,'Spine1','Spine2',0,1,.22);hala(m,'Neck','Head',0,1,.55);UBAH.gari(m)}};

// ---------- tekstur tulang: satu baris bagi setiap bingkai gerakan, 3 piksel bagi setiap tulang. Dibakar sekali, dikongsi semua orang ramai
const BARIS=1000;let bank=null;
function bakar(player){if(!bank){const n=player.mesh[0][1].skeleton.bones.length,d=new Uint16Array(n*3*BARIS*4),t=new THREE.DataTexture(d,n*3,BARIS,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.NearestFilter;bank={n,d,t,baris:0,G:{}}}
 const mau=Object.keys(GERAK).filter(k=>!bank.G[k]&&player.A[GERAK[k][0]]);if(!mau.length)return bank;
 const man=clone(player.man),sk=[];man.traverse(o=>{if(o.isSkinnedMesh)sk.push(o)});const rg=sk[0].skeleton,ik=sk[0].bindMatrix.clone();for(const o of sk)o.removeFromParent();man.position.set(0,0,0);man.rotation.set(0,0,0);const mx=new THREE.AnimationMixer(man),half=THREE.DataUtils.toHalfFloat;
 for(const k of mau){const[klip,a,b,fps,ulang,ubah]=GERAK[k],c=player.A[klip].getClip(),z=Math.min(b,c.duration),n=Math.max(2,Math.round((z-a)*fps)+1);if(bank.baris+n>BARIS)break;mx.stopAllAction();const x=mx.clipAction(c);x.reset();x.setLoop(THREE.LoopRepeat);x.setEffectiveWeight(1);x.play();
  for(let i=0;i<n;i++){mx.setTime(Math.min(a+(z-a)*i/(n-1),c.duration-.001));man.updateMatrixWorld(true);if(ubah){UBAH[ubah](man);man.updateMatrixWorld(true)}rg.bones.forEach((o,j)=>{const e=m1.multiplyMatrices(o.matrixWorld,rg.boneInverses[j]).multiply(ik).elements,p=((bank.baris+i)*bank.n+j)*12;for(let r=0;r<3;r++)for(let s=0;s<4;s++)bank.d[p+r*4+s]=half(e[s*4+r])})}
  bank.G[k]={a:bank.baris,n,fps:(n-1)/(z-a),ulang,saat:z-a};bank.baris+=n}
 mx.stopAllAction();mx.uncacheRoot(man);bank.t.needsUpdate=true;return bank}

// ---------- badan paling ringkas: runtuhkan tepi yang paling tidak penting sehingga tinggal `mau` segi tiga. Kulit, tulang dan tekstur kekal pada bucu yang tinggal
function runtuh(g,I,mau){const P=g.attributes.position,U=g.attributes.uv,kel=[],peta=new Map,kid=new Map;for(const i of I)if(!kid.has(i)){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*400)).join();if(!peta.has(k)){peta.set(k,kel.length);kel.push([])}kel[peta.get(k)].push(i);kid.set(i,peta.get(k))}
 const at=kel.map(k=>new THREE.Vector3().fromBufferAttribute(P,k[0])),F=[];for(let i=0;i<I.length;i+=3){const c=[I[i],I[i+1],I[i+2]],v=c.map(x=>kid.get(x));if(v[0]!==v[1]&&v[1]!==v[2]&&v[0]!==v[2])F.push({c,v})}
 const nor=f=>{const[a,b,c]=f.v.map(i=>at[i]);return f.n=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(c,a)).normalize()};F.forEach(nor);const jiran=kel.map(()=>new Set);for(const f of F)for(const v of f.v)jiran[v].add(f);let n=F.length;
 const kos=(u,v)=>{const sama=[...jiran[u]].filter(f=>f.v.includes(v));let k=0;for(const f of jiran[u]){let m=1;for(const s of sama)m=Math.min(m,(1-f.n.dot(s.n))/2);k=Math.max(k,m)}return at[u].distanceTo(at[v])*(k+.02)*(sama.length<2?4:1)};
 // tepi termurah setiap bucu diingat; hanya jiran bucu yang runtuh dikira semula
 const hk=new Float64Array(kel.length).fill(1e9),hv=new Int32Array(kel.length).fill(-1),kira=u=>{hk[u]=1e9;hv[u]=-1;const L=new Set;for(const f of jiran[u])for(const v of f.v)if(v!==u)L.add(v);for(const v of L){const k=kos(u,v);if(k<hk[u]){hk[u]=k;hv[u]=v}}};for(let u=0;u<kel.length;u++)kira(u);
 while(n>mau){let bu=-1,b=1e9;for(let u=0;u<kel.length;u++)if(hk[u]<b){b=hk[u];bu=u}if(bu<0)break;const bv=hv[bu],semula=new Set([bv]);for(const f of jiran[bu])for(const v of f.v)semula.add(v);
  for(const f of[...jiran[bu]]){if(f.v.includes(bv)){for(const v of f.v)jiran[v].delete(f);f.mati=1;n--;continue}const i=f.v.indexOf(bu),c=f.c[i];f.v[i]=bv;f.c[i]=kel[bv].reduce((a,x)=>{const d=x=>(U.getX(x)-U.getX(c))**2+(U.getY(x)-U.getY(c))**2;return d(x)<d(a)?x:a});jiran[bv].add(f);nor(f)}jiran[bu].clear();for(const f of jiran[bv])for(const v of f.v)semula.add(v);for(const v of semula)kira(v)}
 return F.filter(f=>!f.mati).flatMap(f=>f.c)}
const jauhG=new Map; // indeks badan jauh bagi setiap rupa, dikira sekali

const LEBAR=16; // nombor bagi setiap orang: x y z arah | bingkai a, b, campur, pudar | warna baju, tinggi | cahaya, arah cahaya
const VS=n=>`attribute vec4 skinIndex,skinWeight,i0,i1,i2,i3;uniform highp sampler2D tulang;varying vec2 u;varying vec3 t,c;varying float pd;uniform vec2 dekat;
 mat4 satu(float j,float f){ivec2 p=ivec2(int(j+.5)*3,int(f+.5));vec4 a=texelFetch(tulang,p,0),b=texelFetch(tulang,p+ivec2(1,0),0),c=texelFetch(tulang,p+ivec2(2,0),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
 mat4 badan(float f){mat4 m=satu(skinIndex.x,f)*skinWeight.x;if(skinWeight.y>.01)m+=satu(skinIndex.y,f)*skinWeight.y;${n>2?'if(skinWeight.z>.01)m+=satu(skinIndex.z,f)*skinWeight.z;if(skinWeight.w>.01)m+=satu(skinIndex.w,f)*skinWeight.w;':''}return m/m[3][3];}
 void main(){u=uv;float h=.95+.1*fract(i2.w),co=cos(i0.w),si=sin(i0.w);mat4 m=badan(i1.x)*(1.-i1.z);if(i1.z>.01)m+=badan(i1.y)*i1.z;vec3 p=(m*vec4(position,1.)).xyz*h,n=normalize(mat3(m)*normal);
 p=vec3(p.x*co+p.z*si,p.y,p.z*co-p.x*si)+i0.xyz;n=vec3(n.x*co+n.z*si,n.y,n.z*co-n.x*si);pd=i1.w*smoothstep(dekat.x,dekat.y,distance(cameraPosition.xz,i0.xz));
 vec3 L=vec3(sin(i3.w)*.62,.72,cos(i3.w)*.62),v=normalize(cameraPosition-p);t=i2.xyz;c=i3.xyz*(.5+.8*max(dot(n,L),0.)+.1*n.y+.22*pow(1.-max(dot(n,v),0.),3.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FS=`varying vec2 u;varying vec3 t,c;varying float pd;uniform sampler2D map;uniform vec3 sir;void main(){if(pd<.99){vec2 b=mod(floor(gl_FragCoord.xy),4.);if(pd<=fract(b.x*.5+b.y*.25+floor(b.y*.5)*.3125+floor(b.x*.5)*.125)*.96+.02)discard;}
 vec4 q=texture2D(map,u);float s=max(q.r,max(q.g,q.b))-min(q.r,min(q.g,q.b));vec3 k=q.rgb*mix(t,vec3(1.),smoothstep(.12,.26,s));k*=c+sir;float m=max(k.r,max(k.g,k.b));if(m>.4)k*=(.4+.3*(m-.4))/m;gl_FragColor=vec4(k,1.);}`;
export function ramai(H,renderer,rupa,maks=260,{dekat=[.6,1.2],penuh=TAHAP.penuh,ringkas=TAHAP.ringkas}={}){
 const B=bakar(H.player),grp=new THREE.Group,U={tulang:{value:B.t},sir:{value:new THREE.Vector3},dekat:{value:new THREE.Vector2(...dekat)}};let O=[],lampu=null,elakT=[],sorak=0,cx=0;
 const kosongI=(muat,g)=>{const a=new THREE.InstancedInterleavedBuffer(new Float32Array(muat*LEBAR),LEBAR).setUsage(THREE.DynamicDrawUsage);for(let i=0;i<4;i++)g.setAttribute('i'+i,new THREE.InterleavedBufferAttribute(a,4,i*4));g.instanceCount=0;return a};
 // satu lukisan bagi setiap rupa dan tahap badan
 const K=rupa.map(n=>{const s=H.shape(n),I=s.index.array,b=s.userData.badan,r=s.userData.bayang;if(!jauhG.has(n))jauhG.set(n,new THREE.BufferAttribute(new Uint16Array(runtuh(s,I.slice(b,b+r),TAHAP.jauh)),1));
  return[[new THREE.BufferAttribute(I.slice(0,b),1),Math.min(maks,penuh)],[new THREE.BufferAttribute(I.slice(b,b+r),1),Math.min(maks,ringkas)],[jauhG.get(n),maks]].map(([ix,muat],l)=>{const g=new THREE.InstancedBufferGeometry;for(const k of['position','normal','uv','skinIndex','skinWeight'])g.setAttribute(k,s.attributes[k]);g.setIndex(ix);const a=kosongI(muat,g),m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,map:{value:H.peta(n)}},vertexShader:VS(l?2:4),fragmentShader:FS}));m.frustumCulled=false;m.visible=false;grp.add(m);return{g,a,m,n:0}})});
 const bg=new THREE.InstancedBufferGeometry;bg.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));bg.setIndex([0,2,1,0,3,2]);const ba=new THREE.InstancedBufferAttribute(new Float32Array(maks*4),4).setUsage(THREE.DynamicDrawUsage);bg.setAttribute('iB',ba);bg.instanceCount=0;
 const bayang=new THREE.Mesh(bg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'attribute vec4 iB;varying vec2 u;varying float pd;void main(){pd=iB.w;u=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(iB.x+position.x*.42,iB.y+.018,iB.z+position.z*.34,1.);}',fragmentShader:'varying vec2 u;varying float pd;void main(){float a=1.-dot(u,u);if(a<0.)discard;gl_FragColor=vec4(0.,0.,0.,min(.5,a*.9)*pd);}'}));bayang.frustumCulled=false;bayang.renderOrder=2;grp.add(bayang);
 // ---------- gerakan
 const G=B.G,ada=k=>G[k]?k:'diam',bingkai=o=>{const g=G[o.gk],n=g.n-1;let f=o.gt*g.fps;if(g.ulang===1)f%=n;else if(g.ulang===2){f%=2*n;if(f>n)f=2*n-f}else f=Math.min(f,n-.001);return g.a+f};
 const main=(o,k,laju=1,nanti=null,semula=false)=>{k=ada(k);o.gl=laju;o.nanti=nanti;if(o.gk===k&&!semula)return;o.gp=o.gk?Math.round(bingkai(o)):-1;o.gc=0;o.gk=k;o.gt=G[k].ulang?o.ph*G[k].saat*1.7:0};
 const ikutM=o=>{const s=o.m===0&&sorak>(o.ph*7.31)%1;main(o,s?'sorak':o.m===0||o.m===2?(o.ph>.6?'peluk':'diam'):KATA[o.m]||'diam',o.w)};
 const gerak=(o,dt)=>{if(!o.bebas)ikutM(o);o.gt+=dt*o.gl;if(o.gc<1)o.gc+=dt/.16;const g=G[o.gk];if(!g.ulang&&o.nanti&&o.gt>=g.saat){const n=o.nanti;main(o,n,1)}};
 // ---------- cahaya di tempat orang itu berdiri: warna, dan arah lampu yang paling kuat
 const cahaya=i=>{const o=O[i];if(!o||!lampu)return;const l=lampu.lightAt(o.x,1.2,o.z,0,.6,0);o.c=[0,1,2].map(e=>Math.min(1.7,.05+l[e]*(lampu.lamps?1.7:1.15)));let x=0,z=.001;for(const q of lampu.lamps||[]){const a=q[0]-o.x,b=q[2]-o.z,d=a*a+b*b+q[1]*q[1],w=(q[3]+q[4]+q[5])/(d*Math.sqrt(d)+4);x+=a*w;z+=b*w}o.ca=Math.atan2(x,z)};
 // ---------- susun siapa dilukis dengan badan yang mana. Dipanggil oleh scene.updateMatrixWorld, selepas kamera muktamad
 const fr=new THREE.Frustum,sf=new THREE.Sphere(new THREE.Vector3,1.15),susun=[];
 const tulisI=(k,o,x,z)=>{const d=k.a.array,p=k.n++*LEBAR,g=G[o.gk],f=bingkai(o),F=Math.floor(f);d[p]=x;d[p+1]=o.h||0;d[p+2]=z;d[p+3]=o.y;if(o.gc<1&&o.gp>=0){d[p+4]=o.gp;d[p+5]=Math.round(f);d[p+6]=o.gc*o.gc*(3-2*o.gc)}else{d[p+4]=F;d[p+5]=Math.min(F+1,g.a+g.n-1);d[p+6]=f-F}d[p+7]=o.pudar??1;d[p+8]=o.tint?o.tint[0]:1;d[p+9]=o.tint?o.tint[1]:1;d[p+10]=o.tint?o.tint[2]:1;d[p+11]=o.ph*3.7;d[p+12]=o.c[0];d[p+13]=o.c[1];d[p+14]=o.c[2];d[p+15]=o.ca};
 const sedia=()=>{const cam=H.cam;fr.setFromProjectionMatrix(m1.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const cp=cam.position;susun.length=0;let nb=0;for(const o of O){if(o.h<-9||(o.pudar??1)<=0)continue;const x=o.gx??o.x,z=o.gz??o.z;sf.center.set(x,(o.h||0)+.9,z);if(!fr.intersectsSphere(sf))continue;const d=Math.hypot(cp.x-x,cp.y-1,cp.z-z);const pd=THREE.MathUtils.smoothstep(Math.hypot(cp.x-x,cp.z-z),U.dekat.value.x,U.dekat.value.y);if(pd<.03)continue;susun.push([d,o,x,z]);ba.setXYZW(nb++,x,o.h||0,z,(o.pudar??1)*pd)}
  susun.sort((a,b)=>a[0]-b[0]);for(const r of K)for(const k of r)k.n=0;let a=0,b=0;for(const[d,o,x,z]of susun){const l=d<TAHAP.dPenuh&&a<penuh?(a++,0):d<TAHAP.dRingkas&&b<ringkas?(b++,1):2;tulisI(K[o.r][l],o,x,z)}
  for(const r of K)for(const k of r){k.m.visible=k.n>0;k.g.instanceCount=k.n;if(k.n)k.a.needsUpdate=true}bayang.visible=nb>0;bg.instanceCount=nb;ba.needsUpdate=true};
 const asal=grp.updateMatrixWorld;grp.updateMatrixWorld=function(f){asal.call(this,f);if(this.visible)sedia()};
 return{grp,main,cahaya,get orang(){return O},get elak(){return elakT},set elak(v){elakT=v},tulis(){},get sorak(){return sorak},set sorak(v){sorak=v},siren(r,g,b){U.sir.value.set(r,g,b)},
  isi(T,L){lampu=T;O=L.slice(0,maks).map(o=>({m:0,h:0,ph:Math.random(),w:.9+Math.random()*.2,...o,gk:null,gc:1,gp:-1,r:typeof o.r==='string'?rupa.indexOf(o.r):o.r}));O.forEach((o,i)=>{if(!o.bebas)ikutM(o);else main(o,'jaga');o.gc=1;cahaya(i)})},
  // semua lari ke pintu yang paling dekat, sebahagian lambat mula
  lari(pintu,lambat=2.5,sebar=0){for(const o of O){o.m=o.m===2?2:0;o.t=Math.random()*lambat;let b=1e9;for(const p of pintu){const d=Math.hypot(p[0]-o.x,p[1]-o.z)*(.6+Math.random()*.8);if(d<b){b=d;o.ke=p}}if(sebar)o.ke=[o.ke[0]+(Math.random()-.5)*sebar,o.ke[1]+(Math.random()-.5)*sebar];o.v=3.2+Math.random()*1.6}},
  tick(dt,elak){O.forEach(o=>{if(o.h<-9)return;if(!o.ke){gerak(o,dt);return}for(const e of elakT){const x=o.x-e.x,z=o.z-e.z,l=Math.hypot(x,z);if(l<e.r&&l>.01){o.x+=x/l*Math.min(3*dt,e.r-l);o.z+=z/l*Math.min(3*dt,e.r-l);if(o.t>.3)o.t=.3*Math.random();if(o.t>0)o.y=Math.atan2(-x,-z)}}if((o.t-=dt)>0){gerak(o,dt);return}o.m=1;const dx=o.ke[0]-o.x,dz=o.ke[1]-o.z,l=Math.hypot(dx,dz);if(l<2.6||o.pudar<1){o.pudar=(o.pudar??1)-dt*2.2;if(l<.5||o.pudar<=0){o.ke=null;o.h=-60;return}}let vx=dx/l,vz=dz/l;if(elak){const h=area.hit(o.x,o.z,.35);if(h){const s=vx*-h.nz+vz*h.nx>=0?1:-1;o.x+=h.nx*h.depth;o.z+=h.nz*h.depth;vx=vx*.2-h.nz*s;vz=vz*.2+h.nx*s}}o.x+=vx*o.v*dt;o.z+=vz*o.v*dt;const y=Math.atan2(vx,vz);o.y+=Math.atan2(Math.sin(y-o.y),Math.cos(y-o.y))*Math.min(1,dt*10);gerak(o,dt)});
   for(let k=0;k<4&&O.length;k++){cx=(cx+1)%O.length;if(O[cx].h>-9)cahaya(cx)}},
  kemas(){},
  lepas(){grp.removeFromParent();for(const r of K)for(const k of r){k.g.index=null;for(const n of['position','normal','uv','skinIndex','skinWeight'])k.g.deleteAttribute(n);k.g.dispose();k.m.material.dispose()}bg.dispose();bayang.material.dispose()}}}
