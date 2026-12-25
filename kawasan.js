// Kawasan malam: jalan kedai (barat), gelanggang (timur), bawah landasan (selatan). Satu tempat tertutup, 40 x 28 m.
// Cahaya hanya dari tiang lampu oren. Cahaya pada benda tetap dikira sekali semasa mula, jadi murah semasa main.
import * as THREE from 'three';
import {LIT as LIT_B,CAST as CAST_B,uni as UNI,texOf} from './kelab.js';
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=THREE.MathUtils.clamp;

// ---------- numbers to tune
export const AREA={x0:-20,x1:20,z0:-8,z1:20};
export const NIGHT={ambient:[.020,.024,.036],lamp:[1,.47,.12],spill:.34,fighter:1.25,haze:.15,wet:.5,ring:.38,shadow:.8,sky:0x020203};
// x, height, z, strength. The three tall ones shine down through the railway sleepers
export const LAMPS=[[-15,5.6,-3.4,2.6],[-6,5.6,-3.8,2.6],[-10.5,5.6,4.6,2.1],[11,6.2,-1.2,3],[18,5.6,-5.6,1.9],[.2,5.6,5.4,1.8],[-12.5,8.2,13,5.4],[1,8.2,13,5.2],[14,8.2,13,5.4]];
export const SPAWN={player:[-9.6,1.6],mates:[[-10.9,2.8],[-8.2,2.8]],rivals:[[-11.5,-1.4],[-9.3,-2.2],[-7.4,-1.1],[-6.2,-2.4],[-13,-2.8]]};
const DECK=4.9,TIE=.62,TZ=13;

// ---------- what blocks the way: boxes (half sizes) and round things. h = height, so a thrown body can pass over low ones
export const SOLIDS=[];
const wallBox=(x,z,w,d,h=9)=>SOLIDS.push({x,z,w:w/2,d:d/2,h}),round=(x,z,r,h=9)=>SOLIDS.push({x,z,r,h});

// deepest contact of a circle with the walls and solids, or null. n = the way out
const _c={nx:0,nz:0,depth:0};
export function hit(x,z,rad,y=0){let best=0;const put=(nx,nz,d)=>{if(d>best){best=d;_c.nx=nx;_c.nz=nz;_c.depth=d}};
 put(1,0,AREA.x0+rad-x);put(-1,0,x-AREA.x1+rad);put(0,1,AREA.z0+rad-z);put(0,-1,z-AREA.z1+rad);
 for(const s of SOLIDS){if(y>s.h)continue;const dx=x-s.x,dz=z-s.z;
  if(s.r){const l=Math.hypot(dx,dz),d=s.r+rad-l;if(d>0)l>1e-4?put(dx/l,dz/l,d):put(1,0,d);continue}
  const ax=Math.abs(dx)-s.w,az=Math.abs(dz)-s.d;if(ax>=rad||az>=rad)continue;
  if(ax>0&&az>0){const l=Math.hypot(ax,az);if(l<rad)put(Math.sign(dx)*ax/l,Math.sign(dz)*az/l,rad-l)}
  else if(ax>az)put(Math.sign(dx)||1,0,rad-ax);else put(0,Math.sign(dz)||1,rad-az)}
 return best>0?_c:null}
// moves p (anything with x and z) out of everything solid
export function push(p,rad=.45){for(let i=0;i<4;i++){const c=hit(p.x,p.z,rad);if(!c)break;p.x+=c.nx*(c.depth+1e-4);p.z+=c.nz*(c.depth+1e-4)}return p}
export const free=(x,z,rad=.45)=>!hit(x,z,rad);
// is the straight way between two points open for someone this wide?
export function clear(ax,az,bx,bz,rad=.05){for(const s of SOLIDS){const w=(s.r||s.w)+rad,d=(s.r||s.d)+rad,dx=bx-ax,dz=bz-az;let t0=0,t1=1,ok=true;
  for(const[o,v,m,e]of[[ax,dx,s.x,w],[az,dz,s.z,d]]){if(Math.abs(v)<1e-6){if(Math.abs(o-m)>=e){ok=false;break}continue}let a=(m-e-o)/v,b=(m+e-o)/v;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>=t1){ok=false;break}}
  if(ok)return false}return true}
export function spot(near,reach=9){for(let i=0;i<40;i++){const x=near?near.x+rnd(-reach,reach):rnd(AREA.x0,AREA.x1),z=near?near.z+rnd(-reach,reach):rnd(AREA.z0,AREA.z1);if(free(x,z,.7)&&(!near||clear(near.x,near.z,x,z)||i>20))return[x,z]}return near?[near.x,near.z]:[-9,1]}

// ---------- finding the way through the gates: distance maps on a half-metre grid, remembered per target cell
const G=.5,maps=new Map;let GW,GH,open=null;const saiz=()=>{GW=Math.round((AREA.x1-AREA.x0)/G);GH=Math.round((AREA.z1-AREA.z0)/G)};saiz();
const cell=(x,z)=>clamp((x-AREA.x0)/G|0,0,GW-1)+clamp((z-AREA.z0)/G|0,0,GH-1)*GW,mid=c=>[AREA.x0+(c%GW+.5)*G,AREA.z0+((c/GW|0)+.5)*G];
const nearest=c=>{if(open[c])return c;const[x,z]=mid(c);let b=c,d=1e9;for(let i=0;i<open.length;i++)if(open[i]){const[u,v]=mid(i),e=(u-x)**2+(v-z)**2;if(e<d){d=e;b=i}}return b};
function field(t){if(!open){open=new Uint8Array(GW*GH);for(let i=0;i<open.length;i++){const[x,z]=mid(i);open[i]=free(x,z,.42)?1:0}}
 t=nearest(t);let f=maps.get(t);if(f)return f;f=new Uint16Array(GW*GH).fill(65535);const q=new Int32Array(GW*GH);let a=0,b=0;q[b++]=t;f[t]=0;
 while(a<b){const c=q[a++],x=c%GW,n=f[c]+1;for(const d of[x?c-1:-1,x<GW-1?c+1:-1,c-GW,c+GW])if(d>=0&&d<open.length&&open[d]&&f[d]>n){f[d]=n;q[b++]=d}}
 if(maps.size>40)maps.delete(maps.keys().next().value);maps.set(t,f);return f}
// next point to walk to on the way from a to b
export function way(ax,az,bx,bz){if(clear(ax,az,bx,bz,.4))return[bx,bz];const f=field(cell(bx,bz));let c=nearest(cell(ax,az)),go=mid(c);
 for(let i=0;i<14&&f[c]>0&&f[c]<65535;i++){const x=c%GW,z=c/GW|0;let b=c;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const X=x+u,Z=z+v;if(X<0||Z<0||X>=GW||Z>=GH)continue;const d=X+Z*GW;if(open[d]&&f[d]<f[b]&&(!u||!v||open[x+Z*GW]&&open[X+z*GW]))b=d}if(b===c)break;c=b;const m=mid(c);if(i&&!clear(ax,az,m[0],m[1],.36))break;go=m}return go}
// bends a wish to move (c.x, c.z) round what is in the way; goal = whoever he is after
export function guide(p,c,goal){const l=Math.hypot(c.x,c.z);if(goal&&!clear(p.x,p.z,goal.x,goal.z,.1)){const w=way(p.x,p.z,goal.x,goal.z),x=w[0]-p.x,z=w[1]-p.z,d=Math.hypot(x,z)||1,s=Math.max(l,.9);c.x=x/d*s;c.z=z/d*s;c.face=null;return c}
 if(l>.05){const k=hit(p.x+c.x/l*.55,p.z+c.z/l*.55,.46);if(k){const d=c.x*k.nx+c.z*k.nz;if(d<0){c.x-=k.nx*d;c.z-=k.nz*d;const m=Math.hypot(c.x,c.z);if(m<l*.35){const s=(c.x*-k.nz+c.z*k.nx)>=0?1:-1;c.x=-k.nz*s*l;c.z=k.nx*s*l}}}}return c}

// ---------- the light, once for shaders and once for the baking below
const f=x=>x.toFixed(3),v3=a=>`vec3(${a.map(f).join()})`,N=LAMPS.length;
const ARR=`const vec4 LP[${N}]=vec4[${N}](${LAMPS.map(l=>`vec4(${l.map(f).join()})`).join()});`;
const ONE=`float ties(vec3 p,vec3 v){vec3 q=p+v*((${f(DECK)}-p.y)/max(v.y,.05));float a=abs(fract(q.x/${f(TIE)})-.5),r=abs(abs(q.z-${f(TZ)})-.75);return abs(q.z-${f(TZ)})>3.?1.:mix(.08,1.,smoothstep(.17,.25,a)*smoothstep(.04,.07,r));}
vec3 oneLamp(vec4 L,vec3 n,vec3 p,float t){vec3 v=L.xyz-p;float d=length(v);v/=d;float s=smoothstep(.66,.93,v.y),k=max(dot(n,v),0.)*.85+.15,g=t>.5&&L.y>7.?ties(p,v):1.;return ${v3(NIGHT.lamp)}*k*L.w*(s*g*21./(d*d)+${f(NIGHT.spill)}/(d*d*.5+5.));}`;
// for anything lit per vertex: gives lit(normal, position), the same call the game's old LIT had
const LIT_A=`${ARR}${ONE}vec3 lit(vec3 n,vec3 p){vec3 c=${v3(NIGHT.ambient)}*(.6+.4*n.y);for(int i=0;i<${N};i++)c+=oneLamp(LP[i],n,p,1.);return c*${f(NIGHT.fighter)};}`;
// for the flat shadow: vec4 cast4(world position, world origin of its owner) = where it falls, and how dark
const CAST_A=`${LAMPS.length?`const vec4 LS[${N}]=vec4[${N}](${LAMPS.map(l=>`vec4(${l.map(f).join()})`).join()});`:''}
vec4 cast4(vec3 w,vec3 o){vec3 L=LS[0].xyz;float b=0.,b2=0.;for(int i=0;i<${N};i++){vec3 d=LS[i].xyz-o;float k=LS[i].w/dot(d,d);if(k>b){b2=b;b=k;L=LS[i].xyz;}else if(k>b2)b2=k;}
float y=min(w.y,L.y*.75);vec3 q=L+(vec3(w.x,y,w.z)-L)*L.y/(L.y-y);return vec4(q.x,.012,q.z,${f(NIGHT.shadow)}*smoothstep(.0,.35,(b-b2)/b)*smoothstep(.012,.04,b));}`;
// Belakang markas (santai.js) ialah sebahagian Jalan Petaling tetapi ada lampu sendiri. Watak, bayang dan barang bertukar cahaya
// sedikit demi sedikit semasa melalui lorong (z -8 hingga -12), dalam shader yang sama, jadi tiada apa yang perlu dimuatkan
export{UNI};
export const LIT=LIT_A.replace('vec3 lit(','vec3 litA(')+LIT_B.replace('vec3 lit(','vec3 litB(')+`vec3 lit(vec3 n,vec3 p){float k=smoothstep(-8.,-11.5,p.z);if(k<=0.)return litA(n,p);if(k>=1.)return litB(n,p);return mix(litA(n,p),litB(n,p),k);}`;
export const CAST=CAST_A.replace('vec4 cast4(','vec4 castA(')+CAST_B.replace('vec4 cast4(','vec4 castB(')+'vec4 cast4(vec3 w,vec3 o){return o.z<-9.8?castB(w,o):castA(w,o);}';
// lorong ke belakang markas: x tengah, separuh lebar, muka selatan dan utara
export const LORONG={x:-2.55,w:1.2,z0:-12,z1:-8,utara:-28};
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export function lightAt(x,y,z,nx=0,ny=1,nz=0,wash=1){const o=NIGHT.ambient.map(a=>a*(.6+.4*ny));for(const[a,b,c,s]of LAMPS){let vx=a-x,vy=b-y,vz=c-z;const d2=vx*vx+vy*vy+vz*vz,d=Math.sqrt(d2);vx/=d;vy/=d;vz/=d;const k=Math.max(vx*nx+vy*ny+vz*nz,0)*.85+.15,e=k*s*(sstep(.66,.93,vy)*21/d2+NIGHT.spill*wash/(d2*.5+5));for(let i=0;i<3;i++)o[i]+=NIGHT.lamp[i]*e}return o}

// ---------- textures, all drawn here
let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
function tex(n,fn,alpha){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');fn(x,n);if(!alpha)for(let i=0;i<n*n/7;i++){x.fillStyle=`rgba(${R()<.6?'0,0,0':'220,210,190'},${R()*.16})`;x.fillRect(R()*n|0,R()*n|0,1+R()*2,1+R())}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
const crack=(x,n,k)=>{x.strokeStyle='#0008';for(let i=0;i<k;i++){let a=R()*n,b=R()*n;x.beginPath();x.moveTo(a,b);for(let j=0;j<7;j++)x.lineTo(a+=R()*26-13,b+=R()*26-13);x.stroke()}},flat=c=>(x,n)=>{x.fillStyle=c;x.fillRect(0,0,n,n)};
const tag=(x,n)=>{x.lineWidth=7;x.lineCap='round';for(const c of['#8e2a22','#c9b48a','#2d5a6a']){x.strokeStyle=c;x.beginPath();let a=8+R()*20,b=50+R()*40;x.moveTo(a,b);for(let i=0;i<6;i++)x.quadraticCurveTo(a+R()*24,b-40+R()*80,a+=16,b+R()*20-10);x.stroke()}};
const PAINT={ // name: [size, drawing, metres per repeat (0 = once per face), gloss, alpha]
 brick:[128,(x,n)=>{flat('#3a2f2a')(x,n);for(let j=0;j<16;j++)for(let i=-1;i<5;i++){const v=90+R()*50|0;x.fillStyle=`rgb(${v+30},${v*.62|0},${v*.48|0})`;x.fillRect(i*32+(j%2)*16+1,j*8+1,30,6)}},1.6],
 shut:[128,(x,n)=>{for(let j=0;j<16;j++){x.fillStyle='#6d706c';x.fillRect(0,j*8,n,8);x.fillStyle='#2c2e2d';x.fillRect(0,j*8+6,n,2);x.fillStyle='#8c8f88';x.fillRect(0,j*8,n,1)}tag(x,n)},2.8],
 conc:[128,(x,n)=>{flat('#77736c')(x,n);crack(x,n,3);x.fillStyle='#0003';for(let i=0;i<8;i++)x.fillRect(R()*n,0,3+R()*8,n*R())},3],
 graf:[256,(x,n)=>{flat('#716d66')(x,n);crack(x,n,5);x.save();x.translate(20,70);x.scale(1.7,1.3);tag(x,n);x.restore()},4],
 steel:[64,(x,n)=>{flat('#4d5a50')(x,n);x.fillStyle='#1f2622';x.fillRect(26,0,12,n);x.fillStyle='#8a5a3a88';for(let i=0;i<20;i++)x.fillRect(R()*n,R()*n,6,10);x.fillStyle='#97a297';for(let j=4;j<n;j+=12){x.fillRect(8,j,4,4);x.fillRect(52,j,4,4)}},.5],
 dark:[32,flat('#3c3a38'),1],wood:[64,(x,n)=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(28,30%,${28+R()*12}%)`;x.fillRect(i*8,0,7,n)}},1],
 bag:[32,flat('#262629'),1,.8],car1:[32,flat('#4a1c18'),1,.6],car2:[32,flat('#4a5557'),1,.6],glass:[32,flat('#14181c'),1,1.6],
 door:[64,(x,n)=>{flat('#3d5145')(x,n);x.strokeStyle='#1c2620';x.lineWidth=3;x.strokeRect(6,6,52,22);x.strokeRect(6,34,52,24)},0],
 sign:[128,(x,n)=>{flat('#5c2a20')(x,n);x.fillStyle='#c8b48a';x.font='bold 32px sans-serif';x.textAlign='center';for(const[i,t]of['KEDAI','GADAI','RUNCIT'].entries())x.fillText(t,64,38+i*36)},0],
 paper:[64,(x,n)=>{flat('#b5aa8e')(x,n);x.fillStyle='#7c2018';x.fillRect(6,8,52,14);x.fillStyle='#333';for(let j=28;j<58;j+=6)x.fillRect(8,j,40+R()*10,2)},0],
 fence:[64,(x,n)=>{x.clearRect(0,0,n,n);x.strokeStyle='#a5a8a4';x.lineWidth=2.2;for(let i=-64;i<128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.moveTo(i+64,0);x.lineTo(i,64);x.stroke()}},.5,0,1]};

// ---------- everything that stands still, gathered per texture so each texture is one draw
const bins={},lowBin=[];
function put(name,geo,x,y,z,ry=0,{wash=1,shade=true}={}){geo=geo.index?geo.toNonIndexed():geo;geo.rotateY(ry).translate(x,y,z);const P=geo.attributes.position,Q=geo.attributes.normal,U=geo.attributes.uv,s=PAINT[name][2],b=bins[name]||(bins[name]={p:[],u:[],c:[],n:[]});
 for(let i=0;i<P.count;i++){const a=P.getX(i),h=P.getY(i),c=P.getZ(i),nx=Q.getX(i),ny=Q.getY(i),nz=Q.getZ(i);b.p.push(a,h,c);b.n.push(nx,ny,nz);
  const cr=Math.cos(ry),sr=Math.sin(ry),lx=a*cr-c*sr,lz=a*sr+c*cr,mx=nx*cr-nz*sr;if(s)Math.abs(ny)>.5?b.u.push(lx/s,lz/s):Math.abs(mx)>.5?b.u.push(lz/s,h/s):b.u.push(lx/s,h/s);else b.u.push(U.getX(i),U.getY(i));
  const L=lightAt(a,h,c,nx,ny,nz,wash);if(wash>1){const k=1-sstep(1,9,h)*.7;L[0]+=.085*k;L[1]+=.043*k;L[2]+=.016*k}b.c.push(...L)}
 if(shade)for(let i=0;i<P.count;i++)lowBin.push(P.getX(i),P.getY(i),P.getZ(i))}
const seg=(l,k=1.15)=>clamp(Math.ceil(l/k),1,60);
const box=(n,w,h,d,x,y,z,ry=0,o)=>put(n,new THREE.BoxGeometry(w,h,d,seg(w),seg(h),seg(d)),x,y+h/2,z,ry,o),cyl=(n,a,b,h,x,y,z,o,k=8)=>put(n,new THREE.CylinderGeometry(a,b,h,k,seg(h)),x,y+h/2,z,0,o);
// a wall seen only from the side it faces, so the camera can stand behind it. face: 0 south, 1 east, 2 north, 3 west
const wall=(n,w,h,x,y,z,face,o={})=>put(n,new THREE.PlaneGeometry(w,h,seg(w,.95),seg(h,.95)),x,y+h/2,z,face*Math.PI/2,{wash:2.6,shade:false,...o});
function fence(x0,z0,x1,z1,h=3,solid=true){const L=Math.hypot(x1-x0,z1-z0),a=-Math.atan2(z1-z0,x1-x0),cx=(x0+x1)/2,cz=(z0+z1)/2;put('fence',new THREE.PlaneGeometry(L,h,seg(L,1.1),seg(h,1.1)),cx,h/2,cz,a,{shade:false});const k=Math.max(1,Math.round(L/2.5));for(let i=0;i<=k;i++)cyl('dark',.05,.05,h+.1,x0+(x1-x0)*i/k,0,z0+(z1-z0)*i/k,{},5);box('dark',L,.06,.06,cx,h,cz,a);if(solid)wallBox(cx,cz,Math.abs(x1-x0)+.16,Math.abs(z1-z0)+.16,h)}
function car(x,z,turn,m){const ry=turn?Math.PI/2:0,sh=q=>new THREE.Shape(q.map(a=>new THREE.Vector2(...a))),ex=(q,w)=>new THREE.ExtrudeGeometry(sh(q),{depth:w,bevelEnabled:false}).translate(0,0,-w/2);
 put(m,ex([[-2.2,.35],[-1,.35],[0,.35],[1,.35],[2.2,.35],[2.25,.8],[1.2,.92],[0,.93],[-1.9,.95],[-2.25,.85]],1.75),x,0,z,ry);put('glass',ex([[-1.6,.9],[1.05,.9],[.45,1.42],[-1.15,1.42]],1.5),x,0,z,ry);const c=Math.cos(ry),s=Math.sin(ry);box(m,1.55,.06,1.4,x-.35*c,1.4,z+.35*s,ry);
 for(const a of[-1.4,1.4])for(const b of[-.82,.82])put('bag',new THREE.CylinderGeometry(.33,.33,.22,12).rotateX(Math.PI/2),x+a*c+b*s,.33,z-a*s+b*c,ry);turn?wallBox(x,z,1.85,4.5,1.4):wallBox(x,z,4.5,1.85,1.4)}
const bin=(x,z,t)=>{const a=t?Math.PI/2:0;box('door',1.7,1.15,.95,x,.1,z,a);box('dark',1.75,.08,1,x,1.25,z,a);t?wallBox(x,z,1,1.75,1.3):wallBox(x,z,1.75,1,1.3)};
const bags=(x,z,k)=>{for(let i=0;i<k;i++)put('bag',new THREE.IcosahedronGeometry(.3+R()*.12,1).scale(1,.75,1),x+R()*1.1-.5,.24,z+R()*.7-.3,R()*6);round(x+.05,z+.05,.62,.5)};
const crate=(x,y,z,r)=>{box('wood',.7,.6,.7,x,y,z,r);if(!y)round(x,z,.42,.6)},papers=k=>{for(let i=0;i<k;i++){const[x,z]=[AREA.x0+1+R()*38,AREA.z0+3+R()*24];if(free(x,z,.3))put('paper',new THREE.PlaneGeometry(.3,.4).rotateX(-Math.PI/2),x,.014,z,R()*6,{shade:false})}};
const barrier=(x,z,t)=>{box('conc',2,.45,.5,x,0,z,t?Math.PI/2:0);box('conc',2,.45,.26,x,.45,z,t?Math.PI/2:0);t?wallBox(x,z,.5,2,.9):wallBox(x,z,2,.5,.9)};

function layout(){
 // lamp posts; the head hangs forward on an arm
 for(const[x,y,z]of LAMPS){const tall=y>7,px=x,pz=tall?z+5.2:z-1.5,L=Math.abs(pz-z);cyl('dark',.06,.1,y+.1,px,0,pz,{shade:false},7);box('dark',.34,.5,.34,px,0,pz);box('dark',.09,.09,L,px,y+.05,(pz+z)/2,0,{shade:false});box('dark',.34,.14,.62,px,y+.03,z,0,{shade:false});round(px,pz,.2)}
 // --- shop street, north side
 for(const[x,w,h]of[[-16.6,6.8,6.4],[-10,6.4,8.4],[-2.4,8.8,5.8]]){if(x>-3){const{x:c,w:q}=LORONG,a=x-w/2,b=x+w/2;wall('brick',c-q-a,h,(a+c-q)/2,0,-8,0);wall('brick',b-c-q,h,(b+c+q)/2,0,-8,0);wall('brick',2*q,h-3.2,c,3.2,-8,0);for(const s of[-1,1])box('conc',.22,3.3,.26,c+s*(q+.09),0,-7.93);box('conc',2*q+.4,.24,.3,c,3.2,-7.93,0,{shade:false})}else wall('brick',w,h,x,0,-8,0);wall('conc',w+.02,.35,x,h,-7.95,0);for(let y=3.9;y+1.4<h;y+=2)for(let i=-1;i<2;i++){wall('glass',1.1,1.4,x+i*2,y,-7.96,0);wall('conc',1.3,.12,x+i*2,y-.14,-7.94,0)}}
 for(const[x,s]of[[-17.6,1],[-14.2,0],[-10.4,1],[-5.4,0],[.45,1]]){wall('shut',2.9,2.7,x,.14,-7.95,0);box('dark',3.2,.34,.5,x,2.95,-7.8,0,{shade:false});if(s)box('sign',2.4,.8,.1,x,3.32,-7.85,0,{wash:2.2,shade:false})}
 for(const x of[-12.3,-7.8]){wall('door',1.05,2.2,x,.14,-7.94,0);box('conc',1.4,.16,.7,x,.0,-7.65)}
 car(-12.6,-6.2,0,'car2');car(.9,-5.5,1,'car1');bin(-7.6,-7.2);bags(-9.4,-7.2,6);crate(-16.9,0,-7.2,.3);crate(-16.8,.6,-7.25,.1);cyl('car1',.16,.2,.75,-9.2,0,-5.6);round(-9.2,-5.6,.2,.75);
 // west end: a boarded-off road
 wall('wood',15,2.6,-20,0,-.5,1);wall('brick',14,7.6,-23,0,-1,1);barrier(-19,-2,1);barrier(-19,.6,1);barrier(-19,3.2,1);
 // --- basketball court
 fence(2,-8,2,.2,3.4);fence(2,3.8,2,7,3.4);fence(2,7,7,7,3.4);fence(11,7,20,7,3.4);fence(2,-8,20,-8,3.6,false);fence(20,-8,20,7,3.6,false);
 for(const[x,w,h]of[[5,7,4.6],[11.6,6.2,7.2],[18.6,7.8,5.4]]){wall('brick',w,h,x,0,-11.5,0);for(let i=-1;i<2;i++)wall('glass',1.2,1.6,x+i*2,2.3,-11.46,0)}for(const[z,w,h]of[[-6,9,6.4],[3,9,4.8]])wall('brick',w,h,23.5,0,z,3);
 cyl('dark',.09,.09,3.4,11,0,-7.5);round(11,-7.5,.2);box('conc',1.8,1.1,.08,11,2.9,-6.8);put('car1',new THREE.TorusGeometry(.23,.025,6,16).rotateX(Math.PI/2),11,3.02,-6.45);
 for(const x of[5,16.6]){box('wood',2.6,.08,.42,x,.42,-7.4);for(const a of[-1,1])box('conc',.1,.42,.4,x+a,0,-7.4);wallBox(x,-7.4,2.6,.5,.5)}bin(19.2,3.4,1);bags(18.9,1.4,5);bags(3,-7.1,4);
 // --- under the railway: columns, girders, sleepers and rails, running east to west
 for(const x of[-17,-10.4,-3.8,2.8,9.4,16])for(const z of[9.4,16.6]){box('steel',.5,DECK,.5,x,0,z);box('conc',.95,.55,.95,x,0,z);wallBox(x,z,.95,.95)}
 for(const z of[9.4,16.6])box('steel',44,.75,.35,0,DECK-.55,z);for(let k=-34;k<34;k++)box('wood',.26,.2,6.6,(k+.5)*TIE,DECK,TZ);for(const z of[TZ-.75,TZ+.75])box('dark',44,.14,.1,0,DECK+.2,z);
 wall('graf',40,3.6,0,0,20,2);wall('conc',40,.3,0,3.6,19.96,2);for(const x of[-15,-7,8,15.5])wall('shut',3.2,2.7,x,0,19.95,2);for(const[x,w,h]of[[-13,13,7.2],[1,12,5.6],[14,13,8]])wall('brick',w,h,x,0,23,2);
 fence(-20,7,-20,20,3.2,false);wall('brick',13,6.4,-23,0,13.5,1);fence(20,7,20,20,3.2,false);wall('brick',13,7,23.5,0,13.5,3);
 car(-15.2,18.7,0,'car2');car(6.4,18.7,0,'car1');bin(-1.6,19.2);bags(-3.4,19.1,6);crate(18.8,0,18.8,.4);crate(18,0,19.1,.1);crate(18.4,.6,18.9,.7);for(const[x,z]of[[-6.6,9.2],[12.6,16.8]]){cyl('car1',.3,.3,.85,x,0,z,{},12);round(x,z,.32,.85)}
 barrier(-14,8,0);papers(26)}

// ---------- shaders
const SEE=`uniform vec3 pl;float hid(vec3 p,vec2 g){vec3 a=cameraPosition,d=pl-a;float L=length(d);d/=L;float t=dot(p-a,d),r=length(p-a-d*t);float k=(1.-smoothstep(1.1,1.9,r))*(1.-smoothstep(L-1.6,L-.7,t));if(p.y>4.2)k=max(k,1.-smoothstep(8.,15.,distance(p,a)));return k*.92-(mod(floor(g.x)+floor(g.y)*2.,4.)+.5)/4.;}`; // opens a hole, in dither, in whatever stands between camera and player
const NEAR=`uniform vec4 nl[3];vec3 shine(vec3 N,vec3 p,vec3 V){vec3 r=reflect(-V,N),c=vec3(0.);for(int i=0;i<3;i++){vec3 v=normalize(nl[i].xyz-p);float k=max(dot(r,v),0.);c+=vec3(1.,.5,.15)*nl[i].w*(pow(k,300.)*.42+pow(k,36.)*.13);}return c;}`;
const shared={pl:{value:new THREE.Vector3},nl:{value:[0,1,2].map(()=>new THREE.Vector4)}};

const TS=new THREE.Vector2(1024,768),PAD=4,GX=AREA.x1-AREA.x0+2*PAD,GZ=AREA.z1-AREA.z0+2*PAD;
let rt=null;
// draws the lit floor once: colour of the ground x light of every lamp, with the shadow of everything that stands on it
function bake(r){if(!rt)rt=new THREE.WebGLRenderTarget(TS.x,TS.y,{stencilBuffer:true,depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:4});
 const w=new THREE.Scene,cam=new THREE.OrthographicCamera(-GX/2,GX/2,GZ/2,-GZ/2,.1,40);cam.position.set((AREA.x0+AREA.x1)/2,20,(AREA.z0+AREA.z1)/2);cam.up.set(0,0,-1);cam.lookAt(cam.position.x,0,cam.position.z);
 const road=tex(256,(x,n)=>{flat('#5a5856')(x,n);for(let i=0;i<14;i++){x.fillStyle=R()<.5?'#44444488':'#6a666233';x.fillRect(R()*n,R()*n,20+R()*70,14+R()*50)}crack(x,n,9)}),walk=tex(128,(x,n)=>{flat('#8b857c')(x,n);x.strokeStyle='#3a3734';x.lineWidth=3;x.strokeRect(0,0,n,n);crack(x,n,2)});
 const L={value:new THREE.Vector4},ground=new THREE.Mesh(new THREE.PlaneGeometry(GX,GZ).rotateX(-Math.PI/2).translate(cam.position.x,0,cam.position.z),new THREE.ShaderMaterial({depthTest:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,uniforms:{L,a:{value:road},b:{value:walk},first:{value:0}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform vec4 L;uniform sampler2D a,b;uniform float first;${ONE}
float hh(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),e=fract(q);e=e*e*(3.-2.*e);return mix(mix(hh(i),hh(i+vec2(1,0)),e.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),e.x),e.y);}
float line(float d){return 1.-smoothstep(.035,.06,abs(d));}
void main(){vec2 q=p.xz;bool court=q.x>2.&&q.y<7.,kerb=q.x<2.&&q.y<-7.05+.0;vec3 c=kerb?texture2D(b,q/1.4).rgb:texture2D(a,q/5.).rgb;if(court)c=c*vec3(.98,1.,.98)+.02;if(q.y>8.4)c=mix(c,vec3(.36,.33,.30),.35);
 float w=smoothstep(.2,.45,ns(q*4.));
 if(court){vec2 k=q-vec2(11.,-1.6);float m=max(line(length(k)-1.8),line(k.y)*step(abs(q.x-11.),8.));m=max(m,line(abs(k.x)-1.8)*step(-5.4,k.y)*step(k.y,0.));m=max(m,max(line(abs(q.x-11.)-8.)*step(abs(q.y+.5),6.5),line(abs(q.y+.5)-6.5)*step(abs(q.x-11.),8.)));c=mix(c,vec3(.78,.74,.62),m*.75*w);}
 else if(q.y<7.)c=mix(c,vec3(.75,.6,.25),line((q.y-.8)*.7)*step(.5,fract(q.x/3.4))*.6*w);
 if(!court&&q.x<2.)c*=1.-.55*(1.-smoothstep(.0,.09,abs(q.y+7.05)));
 float m=kerb?0.:smoothstep(.50,.62,ns(q*.55+3.)*.7+ns(q*1.7)*.3);c*=mix(1.,.42,m);
 vec3 o=first>.5?${v3(NIGHT.ambient)}:oneLamp(L,vec3(0.,1.,0.),p,0.);gl_FragColor=vec4(c*o*.5,first>.5?m:0.);}`}));
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(lowBin,3));
 const sh=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,depthTest:false,depthWrite:false,colorWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp,uniforms:{L},vertexShader:'uniform vec4 L;varying float y;void main(){y=position.y-L.y*.8;float h=min(position.y,L.y*.8);vec3 q=L.xyz+(vec3(position.x,h,position.z)-L.xyz)*L.y/(L.y-h);gl_Position=projectionMatrix*viewMatrix*vec4(q.x,0.,q.z,1.);}',fragmentShader:'varying float y;void main(){if(y>0.)discard;gl_FragColor=vec4(0.);}'}));
 sh.frustumCulled=ground.frustumCulled=false;const keep=r.getRenderTarget(),ac=r.autoClear;r.autoClear=false;r.setRenderTarget(rt);r.setClearColor(0,0);r.clear(true,true,true);
 const pass=(o)=>{w.clear();w.add(o);r.render(w,cam)};ground.material.uniforms.first.value=1;pass(ground);ground.material.uniforms.first.value=0;
 for(const l of LAMPS){L.value.set(...l);r.clear(false,false,true);pass(sh);pass(ground)}
 r.setRenderTarget(keep);r.autoClear=ac;g.dispose();sh.material.dispose();ground.geometry.dispose();ground.material.dispose();road.dispose();walk.dispose()}

let built=false;
layout(); // bounds are ready as soon as the module loads, before anything is drawn
// ?kotak: the old empty 16 m box as bounds, for the fight tests that were written for it
if(new URLSearchParams(globalThis.location?.search||'').has('kotak')){SOLIDS.length=0;Object.assign(AREA,{x0:-8,x1:8,z0:-8,z1:8});Object.assign(SPAWN,{player:[0,0],mates:[[-1.3,1.2],[1.4,1.2]],rivals:[[-1.9,-2.6],[.3,-3.4],[2.2,-2.3],[3.4,-3.6],[-3.4,-4]]})}
export const group=new THREE.Group; // semua yang tetap di Jalan Petaling
// buka atau tutup lorong ke belakang markas. Ditutup semasa misi dan lawan bebas, supaya lawan tidak masuk ke situ
const ASAL=AREA.z0,sekat={x:LORONG.x,z:-8,w:LORONG.w,d:.1,h:9};let tambah=null;
export function buka(solids){if(tambah)return;const L=LORONG,kotak=(x0,x1,z0,z1)=>({x:(x0+x1)/2,z:(z0+z1)/2,w:(x1-x0)/2,d:(z1-z0)/2,h:9});
 tambah=[kotak(-26,L.x-L.w,L.z0,L.z1),kotak(L.x+L.w,26,L.z0,L.z1),kotak(-26,L.x-10,L.utara-4,L.z0),kotak(L.x+10,26,L.utara-4,L.z0),...solids];AREA.z0=L.utara;SOLIDS.push(...tambah);saiz();open=null;maps.clear();if(api.pintu)api.pintu.visible=false}
export function tutup(){if(!tambah)return;for(const s of tambah){const i=SOLIDS.indexOf(s);if(i>=0)SOLIDS.splice(i,1)}tambah=null;AREA.z0=ASAL;saiz();open=null;maps.clear();if(api.pintu)api.pintu.visible=true}
// sembunyikan semua kecuali langit dan lantai, bila Along sudah jauh di belakang markas
export function nampak(v){if(api.v!==v){api.v=v;for(const m of api.benda)m.visible=v}return v}
// tukar pelan lantai kepada tempat lain {AREA,SOLIDS,LAMPS}. Pulangan = pelan lama
export function use(s){const was={AREA:{...AREA},SOLIDS:[...SOLIDS],LAMPS:[...LAMPS]};Object.assign(AREA,s.AREA);SOLIDS.splice(0,SOLIDS.length,...s.SOLIDS);LAMPS.splice(0,LAMPS.length,...s.LAMPS);saiz();open=null;maps.clear();return was}
export function build(scene,r){if(built)return;built=true;scene.add(group);scene=group; // scene, and the renderer used to bake the floor
 const sky=new THREE.Mesh(new THREE.SphereGeometry(48,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.105,.060,.034),vec3(.020,.017,.020),smoothstep(.0,.55,h)),1.);}'}));sky.renderOrder=2;scene.add(sky);api.sky=sky;
 for(const name in bins){const b=bins[name],[n,fn,,gloss,alpha]=PAINT[name],g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('tone',new THREE.Float32BufferAttribute(b.c,3));if(gloss)g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:alpha?THREE.DoubleSide:THREE.FrontSide,uniforms:{t:{value:tex(n,fn,alpha)},...shared},vertexShader:`attribute vec3 tone;varying vec3 p,l;varying vec2 u;${gloss?'varying vec3 n;':''}void main(){p=position;u=uv;l=tone;${gloss?'n=normal;':''}gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 p,l;varying vec2 u;${gloss?'varying vec3 n;':''}uniform sampler2D t;${SEE}${gloss?NEAR:''}void main(){vec4 c=texture2D(t,u);${alpha?'if(c.a<.4)discard;':''}if(hid(p,gl_FragCoord.xy)>0.)discard;vec3 o=c.rgb*l;${gloss?`o+=shine(normalize(n),p,normalize(cameraPosition-p))*${f(gloss)};`:''}gl_FragColor=vec4(o,1.);}`}));m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);api.benda.push(m)}
 {const{x,w}=LORONG,L=lightAt(x,1.6,-7.9,0,0,1,2.6),m=new THREE.Mesh(new THREE.PlaneGeometry(w*2,3.2),new THREE.MeshBasicMaterial({map:texOf('shut'),color:new THREE.Color(...L.map(v=>Math.min(.7,v)))}));m.position.set(x,1.6,-7.97);scene.add(m);api.pintu=m;m.visible=!tambah}
 bake(r);r.domElement.addEventListener('webglcontextrestored',()=>setTimeout(()=>bake(r)));
 const bump=tex(64,(x,n)=>{const d=x.createImageData(n,n);const a=2*Math.PI/n,W=[...Array(28)].map(()=>[Math.round(R()*18-9),Math.round(R()*18-9),R()*7,R()*7]);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let g=0,h=0;for(const[k,l,p,q]of W){g+=Math.sin(a*(k*i+l*j)+p);h+=Math.sin(a*(l*i-k*j)+q)}d.data.set([128+17*g,128+17*h,0,255],(j*n+i)*4)}x.putImageData(d,0,0)},1);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(GX,GZ).rotateX(-Math.PI/2).translate((AREA.x0+AREA.x1)/2,0,(AREA.z0+AREA.z1)/2),new THREE.ShaderMaterial({uniforms:{t:{value:rt.texture},b:{value:bump},...shared},vertexShader:'varying vec3 p;varying vec2 u;void main(){p=position;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;varying vec2 u;uniform sampler2D t,b;${NEAR}void main(){vec4 c=texture2D(t,u);vec2 k=(texture2D(b,p.xz*.31).rg+texture2D(b,mat2(.8,.6,-.6,.8)*p.zx*.83).rg-1.)*mix(.20,.075,c.a);gl_FragColor=vec4(c.rgb*2.+shine(normalize(vec3(k.x,1.,k.y)),p,normalize(cameraPosition-p))*mix(.1,${f(NIGHT.wet*1.7)},c.a),1.);}`}));ground.renderOrder=1;ground.frustumCulled=false;scene.add(ground);
 const glow=tex(64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.12,'#ffb050');g.addColorStop(.4,'#7a3408');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,64)},1);
 for(const[x,y,z,s]of LAMPS){const b=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,depthWrite:false}));b.position.set(x,y-.05,z);b.scale.setScalar(2.6);scene.add(b);api.glows.push(b);
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.15,y*.64,y,28,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec3 p,n;varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=mat3(modelMatrix)*normal;h=uv.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying vec3 p,n;varying float h;void main(){vec3 V=normalize(cameraPosition-p);float a=pow(abs(dot(normalize(n),V)),2.2);gl_FragColor=vec4(vec3(1.,.5,.15)*a*${f(NIGHT.haze*Math.min(s,2.8))}*pow(h,1.3)*smoothstep(0.,.25,h)*smoothstep(2.,6.,distance(cameraPosition,p)),1.);}`}));c.position.set(x,y/2,z);c.renderOrder=5;scene.add(c);api.benda.push(c)}
 for(const k in bins)delete bins[k];lowBin.length=0}
// call once per drawn frame, before rendering
export function update(cam,player){shared.pl.value.set(player.x,1,player.z);for(const g of api.glows){const k=sstep(6,12,g.position.distanceTo(cam.position));g.material.opacity=k;g.visible=k>.01&&api.v!==false}api.sky?.position.set(cam.position.x,0,cam.position.z);
 const l=LAMPS.map(q=>[q,Math.hypot(q[0]-player.x,q[2]-player.z)]).sort((a,b)=>a[1]-b[1]);const edge=l[3]?l[3][1]:99;for(let i=0;i<3;i++)shared.nl.value[i].set(...l[i][0]).setW(Math.min(l[i][0][3],3)*sstep(0,3,edge-l[i][1]))}
const api={glows:[],benda:[],v:true,pintu:null};
