// Tempat-tempat misi 2: bilik geng, jalan malam, luar kelab, dalam kelab, pejabat taukeh.
// Cara sama seperti kawasan.js: cahaya pada benda tetap dikira sekali semasa tempat dibina, satu tekstur = satu lukisan.
// Bezanya: lampu berwarna, ada saluran kelip (neon, TV), dan tempat boleh ditukar semasa main.
import * as THREE from 'three';
const {clamp}=THREE.MathUtils,rnd=(a,b)=>a+Math.random()*(b-a),PI=Math.PI,f=x=>x.toFixed(3);
export const NL=8; // lampu paling banyak pada satu masa. Tempat panjang boleh ada lebih: yang terdekat dengan Along dipilih
// kecerahan semua tempat. Naikkan fighter jika watak terlalu gelap
export const MALAM={fighter:2.4,fill:.14,floor:1,walls:1,haze:1};

// ---------- cahaya: formula yang sama untuk shader dan untuk pengiraan di sini
// lampu: [x,y,z, r,g,b, jenis, saluran]. jenis 1 = sorot ke bawah, 0 = sebar. saluran 0 = tetap, 1.. = berkelip (lihat flick)
const ONE=`float reachOf(vec3 v,float d2,float kind){return kind>.5?smoothstep(.45,.86,v.y)*9./(d2+2.)+.85/(d2*.35+2.):3.1/(d2+1.8);}`;
export const LIT=`uniform vec4 KP[${NL}];uniform vec3 KC[${NL}],KA;${ONE}vec3 lit(vec3 n,vec3 p){vec3 c=KA*(.65+.35*n.y);for(int i=0;i<${NL};i++){vec3 v=KP[i].xyz-p;float d2=dot(v,v);v/=sqrt(d2);c+=KC[i]*((max(dot(n,v),0.)*.85+.15)*reachOf(v,d2,KP[i].w));}c=c*${f(MALAM.fighter)}+vec3(1.,.93,.95)*${f(MALAM.fill)}*(.7+.3*n.y);return c/(1.+.62*max(c.r,max(c.g,c.b)));}`;
export const CAST=`uniform vec4 KP[${NL}];uniform vec3 KC[${NL}];vec4 cast4(vec3 w,vec3 o){vec3 L=vec3(0.,6.,0.);float b=0.,b2=0.;for(int i=0;i<${NL};i++){vec3 d=KP[i].xyz-o;if(KP[i].y<1.9)continue;float k=dot(KC[i],vec3(1.))*(KP[i].w>.5?4.:1.)/(dot(d,d)+1.);if(k>b){b2=b;b=k;L=KP[i].xyz;}else if(k>b2)b2=k;}
float y=min(w.y,L.y*.72);vec3 q=L+(vec3(w.x,y,w.z)-L)*L.y/(L.y-y);return vec4(q.x,.012,q.z,.72*smoothstep(-.1,.4,(b-b2)/max(b,.001))*smoothstep(.01,.05,b));}`;
export const uni={KP:{value:Array.from({length:NL},()=>new THREE.Vector4(0,-50,0,0))},KC:{value:Array.from({length:NL},()=>new THREE.Vector3)},KA:{value:new THREE.Vector3}};
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const reachOf=(vy,d2,kind)=>kind?sst(.45,.86,vy)*9/(d2+2)+.85/(d2*.35+2):3.1/(d2+1.8);

// ---------- tekstur, semua dilukis di sini
let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
function tex(w,h,fn,{alpha=false,grime=1}={}){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);if(!alpha)for(let i=0;i<w*h/7*grime;i++){x.fillStyle=`rgba(${R()<.65?'0,0,0':'215,200,175'},${R()*.17})`;x.fillRect(R()*w|0,R()*h|0,1+R()*2,1+R())}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
const flat=c=>(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h)},rect=(x,c,...r)=>{x.fillStyle=c;x.fillRect(...r)};
const crack=(x,w,h,k)=>{x.strokeStyle='#0009';for(let i=0;i<k;i++){let a=R()*w,b=R()*h;x.beginPath();x.moveTo(a,b);for(let j=0;j<7;j++)x.lineTo(a+=R()*26-13,b+=R()*26-13);x.stroke()}};
const stain=(x,w,h,k,c='20,12,6')=>{for(let i=0;i<k;i++){const a=R()*w,b=R()*h,r=8+R()*w*.16,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(${c},${.15+R()*.3})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}};
const drip=(x,w,h,k)=>{for(let i=0;i<k;i++){const a=R()*w,l=h*(.2+R()*.6),g=x.createLinearGradient(0,0,0,l);g.addColorStop(0,'rgba(12,7,4,.5)');g.addColorStop(1,'rgba(12,7,4,0)');x.fillStyle=g;x.fillRect(a,0,2+R()*7,l)}};
const word=(x,t,a,b,font,c,k)=>{x.font=font;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(t,a,b,k)};
// nama: [lebar, tinggi, lukisan, meter setiap ulangan (0 = sekali setiap muka), kilat, lutsinar]
const PAINT={
 plaster:[128,128,(x,w,h)=>{flat('#6d7a68')(x,w,h);rect(x,'#4b3a2c',0,h*.62,w,h*.38);rect(x,'#2a2018',0,h*.6,w,4);stain(x,w,h,9);drip(x,w,h,8);crack(x,w,h,4);for(let i=0;i<5;i++){x.fillStyle='#8d8a7a';const a=R()*w,b=R()*h*.5;x.beginPath();x.arc(a,b,3+R()*6,0,7);x.fill()}},3.1],
 papan:[128,128,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(${16+R()*8},${38+R()*8}%,${17+R()*8}%)`;x.fillRect(i*16,0,15,h);x.fillStyle='#0a0503';x.fillRect(i*16+15,0,1,h);for(let k=0;k<5;k++)rect(x,'#0003',i*16+R()*13,R()*h,1,20+R()*50)}stain(x,w,h,5)},2],
 kertas:[128,128,(x,w,h)=>{flat('#4a1a22')(x,w,h);x.fillStyle='#6b2a2c';for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.ellipse(i*32+(j%2)*16,j*32+8,8,13,0,0,7);x.fill();x.fillStyle='#7d4430';x.beginPath();x.arc(i*32+(j%2)*16,j*32+8,3,0,7);x.fill();x.fillStyle='#6b2a2c'}stain(x,w,h,7);drip(x,w,h,6)},2.2],
 hitam:[32,32,flat('#2b2830'),1],conc:[128,128,(x,w,h)=>{flat('#6d6862')(x,w,h);crack(x,w,h,3);stain(x,w,h,6);drip(x,w,h,7)},3],
 bata:[128,128,(x,w,h)=>{flat('#2f2723')(x,w,h);for(let j=0;j<16;j++)for(let i=-1;i<5;i++){const v=84+R()*50|0;x.fillStyle=`rgb(${v+26},${v*.62|0},${v*.5|0})`;x.fillRect(i*32+(j%2)*16+1,j*8+1,30,6)}drip(x,w,h,8)},1.6],
 shut:[128,128,(x,w,h)=>{for(let j=0;j<16;j++){rect(x,'#66695f',0,j*8,w,8);rect(x,'#282a28',0,j*8+6,w,2);rect(x,'#85887e',0,j*8,w,1)}drip(x,w,h,9);x.lineWidth=6;for(const c of['#7a2a22','#a8905c']){x.strokeStyle=c;x.beginPath();let a=10+R()*20,b=60+R()*30;x.moveTo(a,b);for(let i=0;i<5;i++)x.quadraticCurveTo(a+R()*24,b-36+R()*70,a+=20,b+R()*20-10);x.stroke()}},2.8],
 kayu:[64,64,(x,w,h)=>{for(let i=0;i<6;i++){x.fillStyle=`hsl(22,36%,${20+R()*9}%)`;x.fillRect(i*11,0,10,h)}},.9],
 vinil:[64,64,(x,w,h)=>{flat('#6a1c1c')(x,w,h);x.strokeStyle='#2c0a0a';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,h);x.stroke()}stain(x,w,h,5)},.9,.35],
 kulit:[64,64,(x,w,h)=>{flat('#3f2a1c')(x,w,h);crack(x,w,h,5);stain(x,w,h,4)},.8,.3],
 besi:[64,64,(x,w,h)=>{flat('#4f564e')(x,w,h);for(let i=0;i<22;i++)rect(x,'#7c4c2c88',R()*w,R()*h,5,9)},.8,.25],krom:[16,16,flat('#8d9096'),1,.8],
 karton:[64,64,(x,w,h)=>{flat('#8a6a42')(x,w,h);rect(x,'#a88a5c',0,26,w,9);word(x,'BIR',32,50,'bold 15px sans-serif','#5a2016')},0],
 kain:[64,64,(x,w,h)=>{flat('#22553a')(x,w,h);stain(x,w,h,4)},1.2],
 botol:[64,32,(x,w,h)=>{const C=['#5a3312','#1f5a30','#93702c','#7c2a1c','#2a4f6a','#a49a7a'];flat('#120a08')(x,w,h);for(let i=0;i<9;i++){const a=i*7+1,t=6+R()*8;x.fillStyle=C[R()*6|0];x.fillRect(a,t+7,5,h);x.fillRect(a+1.5,t,2,8);rect(x,'#c8b48a',a,t+13,5,5);rect(x,'#fff6',a+1,t+8,1,12)}},.9,.7],
 van:[64,64,(x,w,h)=>{flat('#b0a684')(x,w,h);rect(x,'#6d2f1c',0,38,w,7);stain(x,w,h,5);drip(x,w,h,4)},2.2,.5],kereta1:[32,32,flat('#5a1d18'),1,.6],kereta2:[32,32,flat('#4c5a5e'),1,.6],kereta3:[32,32,flat('#8a7c50'),1,.6],
 kaca:[32,32,flat('#10151a'),1,1.4],getah:[32,32,flat('#1c1b1c'),1],
 siling:[64,64,(x,w,h)=>{flat('#58544a')(x,w,h);x.strokeStyle='#2a2620';x.lineWidth=2;x.strokeRect(0,0,w,h);stain(x,w,h,4)},1.2],
 pintuM:[64,128,(x,w,h)=>{flat('#4c1014')(x,w,h);x.fillStyle='#b08a40';for(let j=0;j<9;j++)for(let i=0;i<5;i++){x.beginPath();x.arc(8+i*12,8+j*14,1.6,0,7);x.fill()}x.fillStyle='#0a0806';x.beginPath();x.arc(32,36,11,0,7);x.fill();x.strokeStyle='#b08a40';x.lineWidth=3;x.stroke();rect(x,'#c8a050',50,68,6,20);drip(x,w,h,3)},0,.2],
 pintuS:[64,128,(x,w,h)=>{flat('#39463f')(x,w,h);x.strokeStyle='#1a211d';x.lineWidth=3;x.strokeRect(7,8,50,46);x.strokeRect(7,62,50,58);rect(x,'#c4b48c',12,24,40,14);word(x,'STAF',32,32,'bold 12px sans-serif','#7a1c14');rect(x,'#a09a80',52,64,5,8);stain(x,w,h,4)},0],
 pintuK:[64,128,(x,w,h)=>{flat('#3d2416')(x,w,h);x.strokeStyle='#1a0e08';x.lineWidth=3;x.strokeRect(7,8,50,46);x.strokeRect(7,62,50,58);rect(x,'#b08a40',52,64,5,8);stain(x,w,h,3)},0],
 bingkai:[64,64,(x,w,h)=>{flat('#7a5a24')(x,w,h);rect(x,'#c9bfa0',6,6,52,52);rect(x,'#46607a',8,8,48,24);rect(x,'#4d6240',8,32,48,22);x.fillStyle='#d8c89a';x.beginPath();x.arc(42,20,5,0,7);x.fill()},0],
 kalendar:[64,96,(x,w,h)=>{flat('#c9c0a4')(x,w,h);rect(x,'#8a1c18',0,0,w,30);word(x,'1994',32,16,'bold 20px sans-serif','#e8d8a8');for(let j=0;j<5;j++)for(let i=0;i<7;i++)rect(x,i?'#2a2620':'#a02018',5+i*8,40+j*10,4,5)},0],
 poster:[64,96,(x,w,h)=>{flat('#a88a4c')(x,w,h);rect(x,'#5a1a30',4,4,56,56);x.fillStyle='#d8a070';x.beginPath();x.arc(32,26,9,0,7);x.fill();rect(x,'#1c1420',20,36,24,24);word(x,'MALAM INI',32,70,'bold 11px sans-serif','#3a1410');rect(x,'#3a1410',10,78,44,3);rect(x,'#3a1410',14,84,36,3)},0],
 resit:[64,64,(x,w,h)=>{flat('#b5aa8e')(x,w,h);for(let j=8;j<58;j+=6)rect(x,'#333',8,j,36+R()*14,2)},0],
 mesin:[64,128,(x,w,h)=>{flat('#1d1a2c')(x,w,h);rect(x,'#8a2430',0,0,w,18);rect(x,'#c8a03c',0,18,w,3);rect(x,'#8a2430',0,96,w,6);rect(x,'#c8a03c',0,104,w,2)},0],
 loji:[128,128,(x,w,h)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){rect(x,(i+j)%2?'#74685a':'#453a34',i*32,j*32,32,32);rect(x,'#0005',i*32,j*32,32,1)}crack(x,w,h,8);stain(x,w,h,8)},1.6],
 simen:[128,128,(x,w,h)=>{flat('#6d5f4f')(x,w,h);crack(x,w,h,8);stain(x,w,h,12)},3],
 permaidani:[128,128,(x,w,h)=>{flat('#3d2222')(x,w,h);x.strokeStyle='#5e4730';x.lineWidth=3;for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.save();x.translate(i*32+16,j*32+16);x.rotate(PI/4);x.strokeRect(-7,-7,14,14);x.restore()}stain(x,w,h,14)},2],
 jalan:[256,256,(x,w,h)=>{flat('#57555a')(x,w,h);for(let i=0;i<14;i++)rect(x,R()<.5?'#3c3c4088':'#6a666233',R()*w,R()*h,20+R()*70,14+R()*50);crack(x,w,h,9)},5],
 kaki:[128,128,(x,w,h)=>{flat('#847d74')(x,w,h);x.strokeStyle='#3a3734';x.lineWidth=3;x.strokeRect(0,0,w,h);crack(x,w,h,3);stain(x,w,h,5)},1.4]};
const cache={},texOf=n=>{const p=PAINT[n];return cache[n]||(cache[n]=tex(p[0],p[1],p[2],{alpha:!!p[5]}))};

// ---------- bahan
const SEE=`uniform vec3 pl;uniform float seeK;float hid(vec3 p,vec2 g){if(seeK<.5)return -1.;vec3 a=cameraPosition,d=pl-a;float L=length(d);d/=L;float t=dot(p-a,d),r=length(p-a-d*t);float k=(1.-smoothstep(1.1,1.9,r))*(1.-smoothstep(L-1.6,L-.7,t));if(p.y>2.3)k=max(k,1.-smoothstep(5.,9.,distance(p,a)));return k*.92-(mod(floor(g.x)+floor(g.y)*2.,4.)+.5)/4.;}`;
const SHINE=`uniform vec4 KP[${NL}];uniform vec3 KC[${NL}];vec3 shine(vec3 N,vec3 p,vec3 V){vec3 r=reflect(-V,N),c=vec3(0.);for(int i=0;i<${NL};i++){vec3 v=KP[i].xyz-p;float d2=dot(v,v);float k=max(dot(r,v/sqrt(d2)),0.);c+=KC[i]*(pow(k,90.)*.9+pow(k,14.)*.16)/(1.+d2*.03);}return c;}`;
const shared={pl:{value:new THREE.Vector3},seeK:{value:0},fk:{value:new THREE.Vector3},ch:{value:[1,1,1,1,1,1]},tm:{value:0},...uni};
const stat=(t,gloss)=>new THREE.ShaderMaterial({uniforms:{t:{value:t},...shared},vertexShader:'attribute vec4 tone;varying vec3 p,n;varying vec4 l;varying vec2 u;void main(){p=position;u=uv;l=tone;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p,n;varying vec4 l;varying vec2 u;uniform sampler2D t;uniform vec3 fk;${SEE}${gloss?SHINE:''}void main(){vec4 q=texture2D(t,u);if(q.a<.45||hid(p,gl_FragCoord.xy)>0.)discard;vec3 o=q.rgb*(l.rgb+fk*l.a);${gloss?`o+=shine(normalize(n),p,normalize(cameraPosition-p))*${f(gloss*.5)};`:''}gl_FragColor=vec4(o,1.);}`});
// benda bergerak (van, daun pintu): cahaya dikira setiap bingkai pada bucu
export const moving=(t,side=THREE.FrontSide)=>new THREE.ShaderMaterial({side,uniforms:{t:{value:t},...shared},vertexShader:`varying vec3 l;varying vec2 u;${LIT}void main(){vec4 w=modelMatrix*vec4(position,1.);u=uv;l=lit(normalize(mat3(modelMatrix)*normal),w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:'varying vec3 l;varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*l,1.);}'});
// benda yang bercahaya sendiri: saluran kelip dalam atribut
const glowMat=new THREE.ShaderMaterial({uniforms:{...shared},vertexShader:'attribute vec4 tone;uniform float ch[6];varying vec3 c;varying vec3 p;void main(){p=position;c=tone.rgb*ch[int(tone.a+.5)];gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 c,p;${SEE}void main(){if(hid(p,gl_FragCoord.xy)>0.)discard;gl_FragColor=vec4(c,1.);}`});
const softT=()=>cache.soft||(cache.soft=tex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#777');g.addColorStop(.6,'#222');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,64)},{alpha:true}));
const smokeT=()=>cache.smoke||(cache.smoke=tex(128,128,(x)=>{x.clearRect(0,0,128,128);for(let i=0;i<26;i++){const a=34+R()*60,b=34+R()*60,r=14+R()*22,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}},{alpha:true}));

// ---------- satu tempat
class Tempat{
 constructor(name,area,h,amb,lamps,floor){this.name=name;this.AREA={x0:area[0],x1:area[1],z0:area[2],z1:area[3]};this.h=h;this.amb=amb;this.lamps=lamps;this.floor=floor;this.SOLIDS=[];this.bins={};this.low=[];this.glow={p:[],c:[]};this.halos=[];this.cones=[];this.signs=[];this.doors={};this.fx=[];this.haze=[];this.group=new THREE.Group;this.group.visible=false;this.zone=[]}
 lightAt(x,y,z,nx=0,ny=1,nz=0){const o=this.amb.map(a=>a*(.65+.35*ny));let fk=0;for(const[a,b,c,r,g,bl,kind,ch]of this.lamps){const vx=a-x,vy=b-y,vz=c-z,d2=vx*vx+vy*vy+vz*vz,d=Math.sqrt(d2),k=(Math.max((vx*nx+vy*ny+vz*nz)/d,0)*.85+.15)*reachOf(vy/d,d2,kind);if(ch===1)fk+=k;else{o[0]+=r*k;o[1]+=g*k;o[2]+=bl*k}}return[...o,fk]}
 put(name,geo,x,y,z,ry=0,{shade=true}={}){geo=geo.index?geo.toNonIndexed():geo;geo.rotateY(ry).translate(x,y,z);const P=geo.attributes.position,Q=geo.attributes.normal,U=geo.attributes.uv,s=PAINT[name][3],b=this.bins[name]||(this.bins[name]={p:[],u:[],c:[],n:[]}),cr=Math.cos(ry),sr=Math.sin(ry);
  for(let i=0;i<P.count;i++){const a=P.getX(i),h=P.getY(i),c=P.getZ(i),nx=Q.getX(i),ny=Q.getY(i),nz=Q.getZ(i);b.p.push(a,h,c);b.n.push(nx,ny,nz);const lx=a*cr-c*sr,lz=a*sr+c*cr,mx=nx*cr-nz*sr;if(s)Math.abs(ny)>.5?b.u.push(lx/s,lz/s):Math.abs(mx)>.5?b.u.push(lz/s,h/s):b.u.push(lx/s,h/s);else b.u.push(U.getX(i),U.getY(i));
   const L=this.lightAt(a,h,c,nx,ny,nz),k=MALAM.walls*(ny>.5?1:.72+.28*clamp(h/.5,0,1));const q=k/(1+.45*Math.max(L[0],L[1],L[2]));b.c.push(L[0]*q,L[1]*q,L[2]*q,L[3]*k)} // lebih gelap dekat lantai
  if(shade)for(let i=0;i<P.count;i++)this.low.push(P.getX(i),P.getY(i),P.getZ(i));return this}
 box(n,w,h,d,x,y,z,ry=0,o){const s=l=>clamp(Math.ceil(l/.7),1,40);return this.put(n,new THREE.BoxGeometry(w,h,d,s(w),s(h),s(d)),x,y+h/2,z,ry,o)}
 cyl(n,a,b,h,x,y,z,k=8,o){return this.put(n,new THREE.CylinderGeometry(a,b,h,k,Math.ceil(h/.8)),x,y+h/2,z,0,o)}
 // dinding nampak dari dalam sahaja. muka: 0 selatan, 1 timur, 2 utara, 3 barat
 wall(n,w,h,x,y,z,face){return this.put(n,new THREE.PlaneGeometry(w,h,Math.ceil(w/.5),Math.ceil(h/.5)),x,y+h/2,z,face*PI/2,{shade:false})}
 solid(x,z,w,d,h=9){this.SOLIDS.push({x,z,w:w/2,d:d/2,h});return this}
 round(x,z,r,h=9){this.SOLIDS.push({x,z,r,h});return this}
 // kepingan bercahaya. ch = saluran kelip
 lum(geo,x,y,z,ry,c,ch=0){geo=geo.index?geo.toNonIndexed():geo;geo.rotateY(ry).translate(x,y,z);const P=geo.attributes.position;for(let i=0;i<P.count;i++){this.glow.p.push(P.getX(i),P.getY(i),P.getZ(i));this.glow.c.push(...c,ch)}return this}
 bar(w,h,d,x,y,z,ry,c,ch){return this.lum(new THREE.BoxGeometry(w,h,d),x,y,z,ry,c,ch)}
 halo(x,y,z,s,c,ch=0){this.halos.push([x,y,z,s,c,ch]);return this}
 // papan atau neon berlukis: tekstur tambah cahaya
 sign(w,h,x,y,z,ry,W,H,fn,ch=0,back=null){this.signs.push([w,h,x,y,z,ry,W,H,fn,ch,back]);return this}
 cone(x,y,z,r,c,k=1){this.cones.push([x,y,z,r,c,k]);return this}
 // pintu berengsel. (x,z) = engsel, len = lebar, ry = arah bila tertutup, swing = sudut buka
 door(id,n,x,z,len,h,ry,swing){this.doors[id]={n,x,z,len,h,ry,swing,k:0,to:0,v:7};return this}
 kerusi(x,z,ry,n='kulit'){const c=Math.cos(ry),s=Math.sin(ry),q=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];this.box(n,.5,.08,.5,x,.42,z,ry);{const[a,b]=q(0,-.23);this.box(n,.48,.42,.05,a,.55,b,ry)}for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const[a,b]=q(i*.21,j*.21);this.box('besi',.035,j<0?.95:.42,.035,a,0,b,ry)}return this}
 sofa(x,z,ry,w=1.9,n='vinil'){const c=Math.cos(ry),s=Math.sin(ry),q=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];this.box(n,w,.42,.8,x,0,z,ry);{const[a,b]=q(0,-.34);this.box(n,w,.5,.2,a,.4,b,ry)}for(const i of[-1,1]){const[a,b]=q(i*(w/2-.08),0);this.box(n,.18,.62,.8,a,0,b,ry)}return this}
 bangku(x,z,n='vinil'){this.cyl('krom',.03,.03,.7,x,0,z,6).cyl('besi',.2,.22,.03,x,0,z,10).cyl(n,.18,.18,.09,x,.68,z,10);return this.round(x,z,.2,.8)}
 kereta(x,z,ry,m){const sh=q=>new THREE.Shape(q.map(a=>new THREE.Vector2(...a))),ex=(q,w)=>new THREE.ExtrudeGeometry(sh(q),{depth:w,bevelEnabled:false}).translate(0,0,-w/2),c=Math.cos(ry),s=Math.sin(ry),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c];
  this.put(m,ex([[-2.1,.32],[-1,.3],[0,.3],[1,.3],[2.1,.32],[2.13,.74],[1.15,.88],[0,.9],[-1.75,.92],[-2.13,.82]],1.62),x,0,z,ry).put('kaca',ex([[-1.45,.88],[1.02,.86],[.42,1.36],[-1.05,1.36]],1.42),x,0,z,ry);{const[a,b]=at(-.32,0);this.box(m,1.42,.05,1.34,a,1.345,b,ry)}
  for(const a of[-1.32,1.32])for(const b of[-.76,.76]){const[i,j]=at(a,b);this.put('getah',new THREE.CylinderGeometry(.31,.31,.2,12).rotateX(PI/2),i,.31,j,ry).put('krom',new THREE.CylinderGeometry(.15,.15,.215,8).rotateX(PI/2),i,.31,j,ry)}
  for(const b of[-.6,.6]){let[i,j]=at(2.13,b);this.box('krom',.05,.16,.3,i,.56,j,ry);[i,j]=at(-2.12,b);this.lum(new THREE.BoxGeometry(.04,.12,.3),i,.62,j,ry,[.12,.01,.005])}{let[i,j]=at(2.16,0);this.box('krom',.06,.1,1.6,i,.36,j,ry);[i,j]=at(-2.16,0);this.box('krom',.06,.1,1.6,i,.36,j,ry)}
  const q=Math.abs(s)>.7;return this.solid(x,z,q?1.75:4.3,q?4.3:1.75,1.4)}
 // meja snuker dengan lampu gantung
 snuker(x,z){this.box('kayu',3.3,.22,1.75,x,.62,z).box('kain',2.98,.03,1.43,x,.83,z);for(const i of[-1.4,1.4])for(const j of[-.65,.65])this.cyl('kayu',.09,.06,.63,x+i,0,z+j,7);for(const i of[-1.52,1.52])this.box('kayu',.14,.08,1.75,x+i,.83,z);for(const j of[-.78,.78])this.box('kayu',3.3,.08,.14,x,.83,z+j);
  const B=[[.5,.02,.02],[.45,.3,.02],[.02,.2,.05],[.3,.12,.03],[.02,.06,.3],[.5,.2,.25],[.015,.015,.015],[.5,.48,.4]];for(let i=0;i<15;i++){const a=R()*2.7-1.35,b=R()*1.2-.6;this.lum(new THREE.IcosahedronGeometry(.032,1),x+a,.89,z+b,0,(B[i<8?0:i-7]).map(v=>v*.55))}
  this.box('kain',1.9,.16,.42,x,2.2,z,0,{shade:false}).bar(1.8,.02,.32,x,2.19,z,0,[1.1,.95,.6]);for(const i of[-.8,.8])this.box('besi',.015,1.4,.015,x+i,2.36,z,0,{shade:false});return this.solid(x,z,3.3,1.75,.95)}
 mesin(x,z,ry,c,ch){const s=Math.sin(ry),k=Math.cos(ry);this.box('mesin',.68,1.72,.62,x,0,z,ry);this.lum(new THREE.PlaneGeometry(.5,.42),x+s*.317,1.24,z+k*.317,ry,c,ch).lum(new THREE.PlaneGeometry(.56,.16),x+s*.317,1.6,z+k*.317,ry,c.map((v,i)=>[.9,.6,.2][i]*.7),0);this.box('krom',.6,.05,.24,x+s*.36,.9,z+k*.36,ry);this.signs.push([.46,.38,x+s*.322,1.24,z+k*.322,ry,32,32,(g)=>{for(let i=0;i<60;i++){g.fillStyle=['#fff','#f44','#fc4','#4f8','#48f'][R()*5|0];g.fillRect(R()*30|0,R()*30|0,R()<.3?6:2,2)}},ch,null,.35]);return this.solid(x,z,Math.abs(s)>.7?.7:.72,Math.abs(s)>.7?.72:.7,1.7)}

 // buang muka yang tak pernah nampak. Lorong: susun ikut z, dan setiap bingkai lukis hanya bahagian di depan kamera
 tapis(b){const n=b.p.length/9,L=this.floor.lorong,ids=[];for(let i=0;i<n;i++){const a=i*9,x=(b.p[a]+b.p[a+3]+b.p[a+6])/3,y=Math.max(b.p[a+1],b.p[a+4],b.p[a+7]);if(b.n[a+1]<-.9&&y<.03)continue;if(L&&Math.abs(x)>L&&b.n[a]*Math.sign(x)>.7)continue;ids.push(i)}
  const z=i=>(b.p[i*9+2]+b.p[i*9+5]+b.p[i*9+8])/3;if(L)ids.sort((i,j)=>z(j)-z(i));const o={z:L?ids.map(z):null};for(const[k,s]of[['p',9],['u',6],['c',12],['n',9]]){const A=new Float32Array(ids.length*s);ids.forEach((i,j)=>{for(let e=0;e<s;e++)A[j*s+e]=b[k][i*s+e]});o[k]=A}return o}
 // ---------- jadikan mesh. Dipanggil sekali, di belakang skrin gelap
 build(r){if(this.built)return this;this.built=true;const G=this.group;
  for(const n in this.bins){const b=this.bins[n]=this.tapis(this.bins[n]),g=new THREE.BufferGeometry;for(const[k,a,s]of[['position',b.p,3],['uv',b.u,2],['tone',b.c,4]])g.setAttribute(k,new THREE.BufferAttribute(a,s));const N=new Int8Array(b.n.length/3*4);for(let i=0;i<b.n.length/3;i++)for(let e=0;e<3;e++)N[i*4+e]=Math.round(b.n[i*3+e]*127);g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));const m=new THREE.Mesh(g,stat(texOf(n),PAINT[n][4]));m.frustumCulled=false;m.matrixAutoUpdate=false;G.add(m);
   if(b.z){const Z=b.z,M=Z.length,at=v=>{let a=0,c=M;while(a<c){const q=a+c>>1;Z[q]>v?a=q+1:c=q}return a};m.onBeforeRender=(r,s,cam,g)=>{const e=cam.matrixWorld.elements,f=-e[10],z=e[14];const a=f<-.35?at(z+2.5):0,c=f>.35?at(z-2.5):M;g.setDrawRange(a*3,(c-a)*3)}}}
  if(this.glow.p.length){const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(this.glow.p,3));g.setAttribute('tone',new THREE.Float32BufferAttribute(this.glow.c,4));const m=new THREE.Mesh(g,glowMat);m.frustumCulled=false;m.matrixAutoUpdate=false;G.add(m)}
  this.tris=[...Object.values(this.bins)].reduce((a,b)=>a+b.p.length/9,0)+this.glow.p.length/9|0;
  for(const[x,y,z,s,c,ch]of this.halos){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:softT(),color:new THREE.Color(...c),blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,y,z);m.scale.setScalar(s);m.renderOrder=5;m.ch=ch;m.c0=m.material.color.clone();this.fx.push(m);G.add(m)}
  for(const[w,h,x,y,z,ry,W,H,fn,ch,back,k=1]of this.signs){const t=tex(W,H,g=>{g.fillStyle='#000';g.fillRect(0,0,W,H);fn(g,W,H)},{alpha:true}),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,blending:back?THREE.NormalBlending:THREE.AdditiveBlending,transparent:!back,depthWrite:!!back}));m.material.color.setScalar(k);m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=4;m.ch=ch;m.c0=m.material.color.clone();m.redraw=t;this.fx.push(m);G.add(m)}
  for(const[x,y,z,rr,c,k]of this.cones){const m=new THREE.Mesh(new THREE.CylinderGeometry(.18,rr,y,24,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Vector3(...c)},k:{value:k*MALAM.haze}},vertexShader:'varying vec3 p,n;varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=mat3(modelMatrix)*normal;h=uv.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec3 p,n;varying float h;uniform vec3 c;uniform float k;void main(){float a=pow(abs(dot(normalize(n),normalize(cameraPosition-p))),2.);gl_FragColor=vec4(c*a*k*pow(h,1.2)*smoothstep(0.,.25,h)*smoothstep(.8,3.,distance(cameraPosition,p)),1.);}'}));m.position.set(x,y/2,z);m.renderOrder=5;G.add(m)}
  for(const id in this.doors){const d=this.doors[id],g=new THREE.BoxGeometry(d.len,d.h,.06,2,4,1).translate(d.len/2,d.h/2,0),m=new THREE.Mesh(g,moving(texOf(d.n)));m.position.set(d.x,0,d.z);m.rotation.y=d.ry;d.m=m;G.add(m)}
  this.bake(r);this.dom=r.domElement;this.dom.addEventListener('webglcontextrestored',this.pulih=()=>setTimeout(()=>this.bake(r)));
  const{x0,x1,z0,z1}=this.span(),u={t:{value:this.rt.texture},ball:{value:this.disco?this.discoT():null},...shared};
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(-PI/2).translate((x0+x1)/2,0,(z0+z1)/2),new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 p;varying vec2 u;void main(){p=position;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 p;varying vec2 u;uniform sampler2D t,ball;uniform vec3 fk;uniform float tm;${SHINE}
   float hh(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),e=fract(q);e=e*e*(3.-2.*e);return mix(mix(hh(i),hh(i+vec2(1,0)),e.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),e.x),e.y);}
   void main(){vec4 c=texture2D(t,u);vec3 o=c.rgb*2.+fk*c.a*4.;float w=smoothstep(.45,.65,ns(p.xz*.7)*.7+ns(p.xz*2.3)*.3);vec2 k=(vec2(ns(p.xz*7.),ns(p.zx*7.3+9.))-.5)*mix(.22,.07,w);
   o+=shine(normalize(vec3(k.x,1.,k.y)),p,normalize(cameraPosition-p))*mix(${f(.06*this.floor.wet)},${f(.42*this.floor.wet)},w);
   ${this.disco?`vec2 q=p.xz-vec2(${f(this.disco[0])},${f(this.disco[1])});float L=length(q),a=atan(q.y,q.x)/6.28318;o+=texture2D(ball,vec2(a*6.+tm*.12,log(L+1.2)*1.6)).rgb*.16*smoothstep(9.,2.,L);`:''}
   gl_FragColor=vec4(o*${f(MALAM.floor)},1.);}`}));ground.renderOrder=1;ground.frustumCulled=false;G.add(ground);
  for(const[x,y,z,s,c]of this.haze){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeT(),color:new THREE.Color(...c),transparent:true,depthWrite:false,opacity:.5}));m.position.set(x,y,z);m.scale.set(s,s*.55,1);m.renderOrder=6;m.x0=x;m.ph=R()*6;m.op=.8;(this.mist||(this.mist=[])).push(m);G.add(m)}
  this.extra?.(this);this.bins=this.glow=null;return this}
 discoT(){return tex(128,128,(x)=>{x.fillStyle='#000';x.fillRect(0,0,128,128);for(let i=0;i<26;i++){x.fillStyle=['#c07cff','#ff7ab0','#7ac0ff','#ffd08a'][R()*4|0];x.beginPath();x.ellipse(R()*128,R()*128,2.4,3.6,0,0,7);x.fill()}},{alpha:true})}
 span(){const p=1.5,A=this.AREA;return this.floor.span?{x0:this.floor.span[0],x1:this.floor.span[1],z0:this.floor.span[2],z1:this.floor.span[3]}:{x0:A.x0-p,x1:A.x1+p,z0:A.z0-p,z1:A.z1+p}}
 // lantai: warna x cahaya setiap lampu, dengan bayang setiap benda. rgb = lampu tetap, a = lampu berkelip
 bake(r){const{x0,x1,z0,z1}=this.span(),W=x1-x0,H=z1-z0,k=(this.floor.px||1024)/Math.max(W,H),rt=this.rt||(this.rt=new THREE.WebGLRenderTarget(Math.round(W*k),Math.round(H*k),{stencilBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:4}));
  const w=new THREE.Scene,cam=new THREE.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,40);cam.position.set((x0+x1)/2,20,(z0+z1)/2);cam.up.set(0,0,-1);cam.lookAt(cam.position.x,0,cam.position.z);
  const F=this.floor,L={value:new THREE.Vector4},C={value:new THREE.Vector4},mat=new THREE.ShaderMaterial({depthTest:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,uniforms:{L,C,a:{value:texOf(F.a)},b:{value:texOf(F.b||F.a)},first:{value:1}},
   vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 p;uniform vec4 L,C;uniform sampler2D a,b;uniform float first;${ONE}float bx(vec2 q,vec4 r){vec2 d=abs(q-r.xy)-r.zw;return max(d.x,d.y);}
   void main(){vec2 q=p.xz;vec3 c=texture2D(a,q/${f(PAINT[F.a][3])}).rgb;${F.b?`if(${F.where})c=texture2D(b,q/${f(PAINT[F.b][3])}).rgb;`:''}${F.paint||''}
   if(first>.5){gl_FragColor=vec4(c*${`vec3(${this.amb.map(f).join()})`}*.5,0.);return;}vec3 v=L.xyz-p;float d2=dot(v,v);v/=sqrt(d2);float k=(max(v.y,0.)*.85+.15)*reachOf(v,d2,L.w);gl_FragColor=C.w>.5?vec4(0.,0.,0.,k*.25*dot(c,vec3(.8))):vec4(c*C.rgb*k*.5,0.);}`});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(W,H).rotateX(-PI/2).translate(cam.position.x,0,cam.position.z),mat),g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(this.low,3));
  const sh=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,depthTest:false,depthWrite:false,colorWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp,uniforms:{L},vertexShader:'uniform vec4 L;varying float y;void main(){y=position.y-L.y*.86;float h=min(position.y,L.y*.86);vec3 q=L.xyz+(vec3(position.x,h,position.z)-L.xyz)*L.y/(L.y-h);gl_Position=projectionMatrix*viewMatrix*vec4(q.x,0.,q.z,1.);}',fragmentShader:'varying float y;void main(){if(y>0.)discard;gl_FragColor=vec4(0.);}'}));
  sh.frustumCulled=ground.frustumCulled=false;const keep=r.getRenderTarget(),ac=r.autoClear;r.autoClear=false;r.setRenderTarget(rt);r.setClearColor(0,0);r.clear(true,true,true);const pass=o=>{w.clear();w.add(o);r.render(w,cam)};pass(ground);mat.uniforms.first.value=0;
  for(const l of this.lamps){L.value.set(l[0],l[1],l[2],l[6]);C.value.set(l[3],l[4],l[5],l[7]===1?1:0);r.clear(false,false,true);pass(sh);pass(ground)}
  r.setRenderTarget(keep);r.autoClear=ac;g.dispose();sh.material.dispose();ground.geometry.dispose();mat.dispose()}
 // bentuk untuk kawasan.use()
 get plan(){return{AREA:this.AREA,SOLIDS:[...this.SOLIDS,...this.zone],LAMPS:this.lamps.map(l=>[l[0],l[1],l[2],(l[3]+l[4]+l[5])*(l[6]?.35:.2)])}}
 // lampu mana yang dikira pada watak: NL yang terdekat dengan p
 pilih(p){const L=this.lamps;if(!this.sel||L.length>NL&&Math.hypot(p.x-this.px,p.z-this.pz)>.7){this.px=p.x;this.pz=p.z;this.sel=L.map((l,i)=>i);if(L.length>NL){this.sel.sort((a,b)=>Math.hypot(L[a][0]-p.x,L[a][2]-p.z)-Math.hypot(L[b][0]-p.x,L[b][2]-p.z));this.sel.length=NL;this.pasang()}}}
 pasang(){for(let i=0;i<NL;i++){const l=this.lamps[this.sel[i]];l?uni.KP.value[i].set(l[0],l[1],l[2],l[6]):uni.KP.value[i].set(0,-50,0,0);if(!l)uni.KC.value[i].set(0,0,0)}}
 show(on){this.group.visible=on;if(on){uni.KA.value.set(...this.amb);this.sel=null;this.pilih({x:0,z:this.AREA.z1});this.pasang();this.t=0;this.tick(.001)}}
 // kelip: 1 neon rosak, 2 TV, 3 & 4 mesin, 5 lampu merah perlahan
 tick(dt){this.t+=dt;const t=this.t,c=shared.ch.value;this.nz=(this.nz||0)-dt;if(this.nz<0){this.off=!this.off&&R()<.55;this.nz=this.off?rnd(.17,.3):R()<.4?rnd(.2,.4):rnd(1.6,5)}
  c[0]=1;c[1]+=((this.off?.25:1+.05*Math.sin(t*17))-c[1])*Math.min(1,dt*28);c[2]=.75+.2*Math.sin(t*2.3)+.12*Math.sin(t*6.1+1)+(this.tvs>0?.25:0);c[3]=.72+.28*Math.sin(t*4.1);c[4]=.72+.28*Math.sin(t*3.3+2);c[5]=.7+.3*Math.sin(t*2);shared.tm.value=t;
  for(let i=0;i<this.sel.length;i++){const l=this.lamps[this.sel[i]],k=c[l[7]||0]*(this.padam?.(l)??1);uni.KC.value[i].set(l[3]*k,l[4]*k,l[5]*k)}{const l=this.lamps.find(l=>l[7]===1);if(l)shared.fk.value.set(l[3],l[4],l[5]).multiplyScalar(c[1])}
  for(const m of this.fx)if(m.ch)m.material.color.copy(m.c0).multiplyScalar(c[m.ch]);
  for(const m of this.mist||[]){m.position.x=m.x0+Math.sin(t*.13+m.ph)*1.1;m.material.rotation=Math.sin(t*.07+m.ph)*.4}
  for(const id in this.doors){const d=this.doors[id];d.k+=clamp(d.to-d.k,-d.v*dt,d.v*dt*(d.slam?2:1));d.m.rotation.y=d.ry+d.swing*(1-(1-d.k)**2)}this.move?.(dt,t)}
 view(cam,player,see){this.pilih(player);shared.pl.value.set(player.x,1,player.z);shared.seeK.value=see?1:0;if(this.bola)this.bola.visible=!see;for(const m of this.mist||[]){const k=sst(1.5,4,m.position.distanceTo(cam.position));m.material.opacity=m.op*k*(see?.55:1)}}
}

// neon: garis tebal kabur, kemudian teras putih
const neon=(g,c,draw)=>{g.lineCap=g.lineJoin='round';g.save();g.shadowColor=c;for(const[b,w]of[[26,9],[10,7]]){g.shadowBlur=b;g.strokeStyle=c;g.lineWidth=w;draw()}g.shadowBlur=4;g.strokeStyle='#fff6ea';g.lineWidth=2.4;draw();g.restore()};
const neonText=(t,font,c)=>(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';g.font=font;neon(g,c,()=>g.strokeText(t,W/2,H/2+4,W-40))};

// van geng: bergerak, jadi cahayanya dikira setiap bingkai
export function van(){const g=new THREE.Group,q=a=>new THREE.Shape(a.map(p=>new THREE.Vector2(...p))),ex=(a,w)=>new THREE.ExtrudeGeometry(q(a),{depth:w,bevelEnabled:false}).translate(0,0,-w/2),uvs=(o,s)=>{o=o.toNonIndexed?.()||o;const P=o.attributes.position,U=o.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/s,P.getY(i)/s);return o},add=(o,n,x=0,y=0,z=0)=>{const m=new THREE.Mesh(o,moving(texOf(n)));m.position.set(x,y,z);g.add(m);return m};
 const side=[[-2.1,.35],[-1.05,.35],[0,.35],[1.05,.35],[2.15,.4],[2.2,1.0],[1.72,1.86],[1.0,1.95],[0,1.97],[-1,1.96],[-2.05,1.9],[-2.15,1.1]];add(uvs(ex(side,1.64),2.2),'van');
 for(const s of[-1,1]){for(const[a,b]of[[-1.95,-1.0],[-.88,.05]])add(new THREE.BoxGeometry(b-a,.52,.02),'kaca',(a+b)/2,1.42,s*.825);add(uvs(ex([[.18,1.16],[1.95,1.16],[1.66,1.7],[.18,1.7]],.02),1),'kaca',0,0,s*.825)}
 {const w=add(new THREE.PlaneGeometry(1.44,.86),'kaca');w.position.set(2.0,1.42,0);w.rotation.set(0,PI/2,0,'YXZ');w.rotation.x=-.5}add(new THREE.PlaneGeometry(1.3,.55),'kaca',-2.13,1.45,0).rotation.y=-PI/2;
 for(const a of[-1.35,1.4])for(const s of[-.76,.76]){add(new THREE.CylinderGeometry(.33,.33,.2,12).rotateX(PI/2),'getah',a,.33,s);add(new THREE.CylinderGeometry(.16,.16,.215,8).rotateX(PI/2),'krom',a,.33,s)}add(new THREE.BoxGeometry(.08,.14,1.62),'krom',2.2,.42,0);add(new THREE.BoxGeometry(.08,.14,1.62),'krom',-2.16,.42,0);
 const L=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(...c)}));m.position.set(x,y,z);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:softT(),color:new THREE.Color(...c),blending:THREE.AdditiveBlending,depthWrite:false}));h.scale.setScalar(s);h.position.set(x+Math.sign(x)*.05,y,z);h.renderOrder=5;g.add(m,h);return[m,h]};
 const front=[...L([1,.86,.55],2.19,.72,.58,1.1),...L([1,.86,.55],2.19,.72,-.58,1.1)],back=[...L([.8,.05,.02],-2.14,.85,.66,.7),...L([.8,.05,.02],-2.14,.85,-.66,.7)];
 const beam=new THREE.Mesh(new THREE.PlaneGeometry(7,3.6).rotateX(-PI/2).translate(5.4,.03,0),new THREE.MeshBasicMaterial({map:softT(),color:new THREE.Color(.42,.33,.18),blending:THREE.AdditiveBlending,depthWrite:false}));beam.renderOrder=1;g.add(beam);
 g.lamps=on=>{for(const m of[...front,...back,beam])m.visible=on};return g}

const bags=(T,x,z,k)=>{for(let i=0;i<k;i++)T.put('getah',new THREE.IcosahedronGeometry(.28+R()*.12,1).scale(1,.75,1),x+R()*1.1-.5,.22,z+R()*.6-.3,R()*6);T.round(x+.05,z,.6,.5)};
const BAHAN={
 // ---------- bilik mesyuarat geng: atas kedai, satu lampu gantung, asap rokok, TV
 bilik(){const T=new Tempat('bilik',[-4.4,4.4,-3.5,3.5],3,[.12,.104,.09],[[0,1.95,-1.0,1.9,1.06,.5,1,0],[-3.6,1.35,-.6,.10,.17,.27,0,2],[-1.9,1.9,-3.1,.36,.06,.14,0,1],[3.6,2.5,1.2,.62,.38,.18,0,0]],{a:'simen',wet:.35,paint:'if(max(abs(q.x)-2.1,abs(q.y+1.)-1.5)<0.)c=mix(c,texture2D(b,q/2.).rgb,.9);',b:'permaidani',where:'false'});
  T.wall('plaster',8.8,3,0,0,-3.5,0).wall('plaster',7,3,-4.4,0,0,1).wall('plaster',8.8,3,0,0,3.5,2).wall('plaster',3.95,3,4.4,0,-1.525,3).wall('plaster',1.05,3,4.4,0,2.975,3).wall('plaster',2,.85,4.4,2.15,1.45,3);T.put('siling',new THREE.PlaneGeometry(8.8,7,10,8).rotateX(PI/2),0,3,0,0,{shade:false});
  T.wall('hitam',2,2.2,5.6,0,1.45,3).wall('hitam',1.2,2.2,5,0,.45,0).wall('hitam',1.2,2.2,5,0,2.45,2);for(const z of[.42,2.48])T.box('kayu',.12,2.2,.1,4.4,0,z);T.box('kayu',.12,.1,2.1,4.4,2.15,1.45);T.door('masuk','pintuK',4.4,.47,1.96,2.13,-PI/2,-1.5);
  // tempat duduk Samad, meja kopi dan isinya
  T.sofa(0,-2.25,0,1.5,'kulit').sofa(-2.5,-1.1,PI/2,1.9,'vinil');T.box('kayu',1.25,.06,.7,0,.4,-.95);for(const a of[-.55,.55])for(const b of[-.28,.28])T.box('kayu',.05,.4,.05,a,0,-.95+b);
  T.cyl('krom',.09,.07,.04,.22,.46,-1.05,10).lum(new THREE.BoxGeometry(.012,.012,.07),.25,.505,-1.03,.6,[.55,.52,.45]);for(const[a,b]of[[-.42,-.8],[-.3,-1.12],[.48,-.78]])T.cyl('botol',.035,.04,.18,a,.46,b,8).cyl('botol',.012,.02,.09,a,.64,b,6);for(let i=0;i<9;i++)T.put('resit',new THREE.PlaneGeometry(.07,.1).rotateX(-PI/2),R()*.7-.35,.463+i*.0008,-.95+R()*.4-.2,R()*6,{shade:false});
  T.kerusi(1.35,.1,PI+.5).kerusi(-1.1,.55,PI-.4);
  // TV atas almari, dinding barat
  T.box('kayu',.6,.75,1.3,-4.05,0,-.6).box('hitam',.5,.52,.66,-4.05,.75,-.6).lum(new THREE.PlaneGeometry(.5,.38,4,4),-3.79,1.03,-.6,PI/2,[.26,.40,.56],2).box('besi',.02,.4,.02,-4.05,1.27,-.5).box('besi',.02,.4,.02,-4.05,1.27,-.7).halo(-3.6,1.03,-.6,1.5,[.05,.09,.14],2);
  // tingkap: bidai dan neon luar
  T.lum(new THREE.PlaneGeometry(1.3,1.1),-1.9,1.75,-3.48,0,[.30,.05,.12],1);for(let i=0;i<11;i++)T.box('hitam',1.36,.045,.03,-1.9,1.22+i*.1,-3.45);T.box('kayu',1.5,.08,.1,-1.9,1.12,-3.45).box('kayu',1.5,.08,.1,-1.9,2.32,-3.45);
  T.wall('kalendar',.45,.68,.95,1.45,-3.47,0).wall('poster',.6,.9,2.0,1.35,-3.47,0).wall('bingkai',.6,.5,-.35,1.95,-3.47,0).wall('poster',.6,.9,-4.37,1.4,1.5,1).wall('resit',.3,.3,3.05,1.6,-3.47,0).wall('resit',.3,.3,3.3,1.4,-3.47,0);
  T.box('besi',.95,1.85,.5,3.55,0,-3.2).box('karton',.55,.4,.45,3.5,1.85,-3.2);for(const[a,b,c,d]of[[-3.9,0,2.6,.2],[-3.85,.42,2.62,-.1],[-3.25,0,2.95,.4],[3.8,0,-2.2,.1],[2.7,0,-3.15,.05]])T.box('karton',.6,.42,.45,a,b,c,d);
  // lampu gantung dan kipas
  T.box('besi',.015,1,.015,0,2.05,-1).put('kain',new THREE.ConeGeometry(.3,.2,12,1,true),0,2.06,-1,0,{shade:false}).put('siling',new THREE.ConeGeometry(.29,.19,12,1,true).scale(-1,1,1),0,2.05,-1,0,{shade:false}).lum(new THREE.SphereGeometry(.07,8,6),0,1.97,-1,0,[1.5,1.2,.7]).halo(0,1.95,-1,1.1,[.42,.26,.10]).cone(0,1.98,-1,1.35,[1,.62,.25],.16);
  T.haze=[[-.8,1.7,-1.6,2.6,[.16,.12,.085]],[.9,1.45,-1.1,2.2,[.15,.11,.07]],[-2.3,1.9,-.4,2.8,[.07,.08,.10]],[1.9,2,.7,2.6,[.09,.07,.055]]];return T},
 // ---------- perjalanan: jalan panjang, lampu oren berselang
 jalan(){const X=[-31,-20,-9,2,13,24,35],T=new Tempat('jalan',[-38,40,-5,5],7,[.040,.044,.062],[...X.map(x=>[x,5.4,-3.6,2.7,1.28,.36,1,0]),[-3,2.6,-5.4,.55,.08,.25,0,1]],{a:'jalan',b:'kaki',where:'abs(q.y)>4.1',wet:1,span:[-40,42,-9,9],paint:'if(abs(q.y)<.07&&fract(q.x/4.)>.5)c=mix(c,vec3(.7,.66,.5),.7);if(abs(abs(q.y)-4.1)<.09)c*=.35;'});
  let x=-38,i=0;while(x<40){const w=5+R()*2.6,h=5.2+R()*3;for(const[z,fc]of[[-6.4,0],[6.4,2]]){T.wall(i%3?'conc':'bata',w,h,x+w/2,0,z,fc);const s=fc?-1:1;T.wall('shut',w*.42,2.7,x+w*.27,.05,z+s*.03,fc).wall(R()<.5?'shut':'pintuK',w*.3,2.6,x+w*.74,.05,z+s*.03,fc).box('conc',w,.18,1.1,x+w/2,3.1,z+s*.55);for(let k=0;k<3;k++){T.wall('kaca',1,1.25,x+w*(.2+k*.3),3.9,z+s*.03,fc);if(R()<.16)T.lum(new THREE.PlaneGeometry(.94,1.2),x+w*(.2+k*.3),4.52,z+s*.045,fc*PI/2,[.34,.2,.07])}if(R()<.6)T.box('besi',.7,.5,.4,x+w*.6,3.35,z+s*.2)}x+=w;i++}
  for(const l of X)T.cyl('besi',.05,.09,5.5,l,0,-4.9,6,{shade:false}).box('besi',.08,.08,1.4,l,5.45,-4.25,0,{shade:false}).bar(.32,.08,.5,l,5.42,-3.6,0,[1.5,.85,.3]).halo(l,5.35,-3.6,2.4,[.5,.25,.06]).cone(l,5.4,-3.6,2.9,[1,.5,.15],.13);
  T.kereta(-24,3.2,0,'kereta1').kereta(6,3.2,PI,'kereta3').kereta(20,3.2,0,'kereta2');T.sign(2.3,.6,-3,3.0,-6.3,0,256,64,neonText('KEDAI KOPI','bold 34px sans-serif','#ff3a66'),1);T.haze=[[-6,.7,0,9,[.05,.045,.05]],[9,.8,-1,9,[.05,.045,.05]],[22,.7,1,9,[.05,.045,.05]]];return T},
 // ---------- luar kelab
 luar(){const T=new Tempat('luar',[-10,10,-5.9,8.6],8,[.046,.046,.070],[[-1.2,3.7,-4.6,1.15,.12,.42,0,1],[3.4,3.3,-4.6,.10,.62,.72,0,0],[-8,5.5,1.6,2.3,1.08,.30,1,0],[8.4,5.5,3.4,1.9,.9,.25,1,0],[0,2.62,-5.0,.95,.62,.28,1,0],[0,1.6,-6.8,.55,.09,.14,0,0]],{a:'jalan',b:'kaki',where:'q.y<-2.9',wet:1.15,span:[-14,14,-9,13],paint:'if(abs(q.y+2.9)<.09)c*=.35;if(abs(q.y-3.2)<.07&&fract(q.x/3.4)>.5)c=mix(c,vec3(.7,.6,.3),.6);'});
  // muka bangunan, pintu di tengah
  T.wall('kertas',.01,.01,0,0,-6,0);for(const s of[-1,1])T.wall('bata',8.9,7.4,s*5.55,0,-6,0);T.wall('bata',2.2,5,0,2.4,-6,0).wall('hitam',2.2,2.4,0,0,-7.6,0).wall('kertas',1.6,2.4,-1.1,0,-6.8,1).wall('kertas',1.6,2.4,1.1,0,-6.8,3);
  T.door('kiri','pintuM',-1.08,-6,1.07,2.32,0,1.45).door('kanan','pintuM',1.08,-6,1.07,2.32,PI,-1.45);for(const s of[-1,1])T.box('krom',.14,2.5,.2,s*1.16,0,-5.95);T.box('hitam',3.2,.34,1.5,0,2.72,-5.3);for(let i=0;i<9;i++)T.lum(new THREE.SphereGeometry(.05,6,5),-1.45+i*.363,2.72,-4.56,0,[1.3,.95,.45]);T.halo(0,2.7,-4.5,2.6,[.20,.13,.05]);
  T.box('conc',3.4,.12,1.2,0,0,-5.3);T;
  // neon besar, gelas koktel, papan menegak
  T.box('hitam',6.3,1.5,.12,-1.2,3.3,-5.93).sign(6.2,1.5,-1.2,4.05,-5.84,0,768,186,(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';g.font='italic 900 96px "Permanent Marker",Georgia,serif';neon(g,'#ff2f73',()=>g.strokeText('Kelab Malam',W/2,H/2-6,W-70));neon(g,'#ff2f73',()=>{g.beginPath();g.moveTo(90,H-22);g.quadraticCurveTo(W/2,H-2,W-90,H-28);g.stroke()})},1).halo(-1.2,4,-5.5,6.5,[.17,.02,.07],1);
  T.sign(1.5,2,3.4,4.0,-5.88,0,150,200,(g)=>{neon(g,'#28d8f0',()=>{g.beginPath();g.moveTo(28,40);g.lineTo(122,40);g.lineTo(75,104);g.closePath();g.moveTo(75,104);g.lineTo(75,166);g.moveTo(48,168);g.lineTo(102,168);g.stroke()});neon(g,'#ff4a8a',()=>{g.beginPath();g.arc(104,34,11,0,7);g.moveTo(60,72);g.lineTo(108,18);g.stroke()})}).halo(3.4,4,-5.6,3.6,[.02,.13,.16]);
  T.box('hitam',.16,2.9,.75,6.1,2.9,-5.55);for(const s of[1,-1])T.sign(.7,2.8,6.1+s*.09,4.35,-5.55,s*PI/2,70,280,(g)=>{g.textAlign='center';g.textBaseline='middle';g.font='bold 34px sans-serif';neon(g,'#ffb02e',()=>[...'SNUKER'].forEach((c,i)=>g.strokeText(c,35,32+i*43)))});
  T.wall('shut',3,2.6,-4.6,.05,-5.96,0).wall('shut',3,2.6,-8.3,.05,-5.96,0).wall('shut',2.8,2.6,8.1,.05,-5.96,0).wall('poster',.55,.82,-1.75,1.0,-5.96,0).wall('poster',.55,.82,-2.4,1.05,-5.96,0).wall('poster',.55,.82,1.8,1.0,-5.96,0).wall('poster',.55,.82,2.45,.95,-5.96,0);for(const a of[-7.5,-5.2,5.2,7.8])T.wall('kaca',1.1,1.4,a,5.2,-5.96,0);T.box('besi',.8,.55,.45,4.9,3.35,-5.75).box('besi',.8,.55,.45,-6.4,3.4,-5.75);for(let i=0;i<4;i++)T.box('hitam',20,.02,.02,0,5.2+i*.28,-5.6+i*.12,0,{shade:false});
  // tepi dan seberang jalan
  for(const[z,w,fc]of[[1.4,16,1],[1.4,16,3]])T.wall('bata',w,6.4,fc===1?-13:13,0,z,fc);for(const[a,w,h,n]of[[-9,9,6,'conc'],[0,9,7.2,'bata'],[9,9,5.6,'conc']]){T.wall(n,w,h,a,0,11.6,2).wall('shut',3,2.6,a-2.1,.05,11.56,2).wall('shut',3,2.6,a+2.1,.05,11.56,2);for(let k=-1;k<2;k++)T.wall('kaca',1.1,1.3,a+k*2.6,3.9,11.56,2)}
  T.kereta(-6.6,-1.7,0,'kereta1').kereta(6.6,-1.7,PI,'kereta2').kereta(-3.4,7.3,PI,'kereta3').kereta(8.2,7.4,0,'kereta1');for(const[x,z]of[[-8,3.1],[8.4,4.9]])T.cyl('besi',.05,.09,5.6,x,0,z,6,{shade:false}).box('besi',.08,.08,1.5,x,5.55,z-.75,PI/2,{shade:false}).round(x,z,.2);for(const[x,z]of[[-8,1.6],[8.4,3.4]])T.bar(.5,.08,.32,x,5.5,z,0,[1.5,.85,.3]).halo(x,5.45,z,2.6,[.5,.25,.06]).cone(x,5.5,z,3,[1,.5,.15],.13);
  bags(T,-3.2,-5.2,5);bags(T,9,-5,5);T.cyl('besi',.28,.26,.8,3.2,0,-5.4,10).round(3.2,-5.4,.3,.8).box('karton',.6,.42,.45,4.1,0,-5.4,.2).box('karton',.6,.42,.45,4.2,.42,-5.45,-.1).solid(4.15,-5.4,.7,.5,.9);T.haze=[[0,1.2,-3.6,6,[.12,.03,.06]],[4,1,-1,7,[.045,.05,.065]],[-5,1,3,8,[.075,.05,.03]]];return T},
 // ---------- dalam kelab: bar, lantai tari, dua meja snuker, mesin judi, kerusi sudut
 dalam(){const T=new Tempat('dalam',[-10.5,12.7,-9.2,7.2],4,[.088,.066,.098],[[0,3.8,-1.2,1.75,.75,1.35,1,0],[-5.8,2.15,4.3,1.5,1.12,.55,1,0],[5.8,2.15,4.3,1.5,1.12,.55,1,0],[-5,2.2,-6.1,1.05,.55,.16,0,0],[1.6,2.7,-6.5,.85,.07,.32,0,1],[0,2.9,5.4,.95,.5,.3,0,0],[9.3,2.6,-1.0,.42,.5,1.15,0,0],[5.2,2.75,-6.2,1.1,.3,.16,0,0]],
   {a:'loji',b:'permaidani',where:'q.x>7.1||q.x<-7.4',wet:.8,paint:'{vec2 g=(q-vec2(0.,-1.2))/vec2(3.6,2.7);if(max(abs(g.x),abs(g.y))<1.){vec2 k=floor(q/.9+vec2(100.));float h=fract(sin(dot(k,vec2(12.98,78.2)))*437.5);vec3 gr=texture2D(a,q*.37).rgb;c=mix(vec3(.17,.15,.17),h<.3?vec3(.42,.17,.27):h<.6?vec3(.15,.25,.34):h<.8?vec3(.40,.30,.15):vec3(.28,.26,.28),.72)*(.35+1.7*gr.r)*mix(.55,1.,smoothstep(.3,.7,fract(h*7.3)));vec2 e=abs(fract(q/.9)-.5);if(max(e.x,e.y)>.46)c*=.3;}}'});
  T.disco=[0,-1.2];const H=4;
  // dinding: utara (pintu ke belakang di x 4.2..6.2), timur (pintu staf di z .1.. 2.1), selatan (pintu masuk x -1..1), barat
  T.wall('kertas',14.7,H,-3.15,0,-7,0).wall('kertas',4.3,H,8.35,0,-7,0).wall('kertas',2,1.7,5.2,2.3,-7,0).wall('papan',14.2,1.1,-3.4,0,-6.98,0).wall('papan',4.28,1.1,8.35,0,-6.98,0);
  T.wall('kertas',14.2,H,-10.5,0,.1,1).wall('papan',14.2,1.1,-10.48,0,.1,1).wall('kertas',7.1,H,10.5,0,-3.45,3).wall('kertas',5.1,H,10.5,0,4.65,3).wall('kertas',2,1.7,10.5,2.3,1.1,3).wall('papan',7.1,1.1,10.48,0,-3.45,3).wall('papan',5.1,1.1,10.48,0,4.65,3);
  T.wall('kertas',9.4,H,-5.8,0,7.2,2).wall('kertas',9.4,H,5.8,0,7.2,2).wall('kertas',2.2,1.7,0,2.3,7.2,2);T.put('hitam',new THREE.PlaneGeometry(21,14.2,16,11).rotateX(PI/2),0,H,.1,0,{shade:false});
  // ruang gelap di belakang pintu, tempat lawan menunggu
  T.wall('conc',2,2.4,5.2,0,-9.2,0).wall('conc',2.2,2.4,4.2,0,-8.1,1).wall('conc',2.2,2.4,6.2,0,-8.1,3).wall('conc',2,2.4,12.7,0,1.1,3).wall('conc',2.2,2.4,11.6,0,.1,0).wall('conc',2.2,2.4,11.6,0,2.1,2);
  T.solid(-3.15,-8.1,14.7,2.2).solid(9.45,-8.1,6.5,2.2).solid(11.6,-4.55,2.2,9.3).solid(11.6,4.65,2.2,5.1);
  T.door('masukL','pintuM',-1.05,7.2,1.04,2.3,0,1.4).door('masukR','pintuM',1.05,7.2,1.04,2.3,PI,-1.4).door('utara','pintuK',4.22,-7,1.96,2.28,0,-1.75).door('staf','pintuS',10.5,.12,1.96,2.28,-PI/2,-1.75);
  T.gate={utara:{x:5.2,z:-7,w:1,d:.12,h:9},staf:{x:10.5,z:1.1,w:.12,d:1,h:9}};
  for(const x of[4.14,6.26])T.box('kayu',.14,2.4,.16,x,0,-6.98);T.box('kayu',2.26,.12,.16,5.2,2.3,-6.98);for(const z of[.04,2.16])T.box('kayu',.16,2.4,.14,10.48,0,z);T.box('kayu',.16,.12,2.26,10.48,2.3,1.1);for(const s of[-1,1])T.box('krom',.14,2.4,.16,s*1.12,0,7.14);
  T.box('hitam',.95,.32,.1,5.2,2.62,-6.92).sign(.9,.28,5.2,2.78,-6.86,0,128,40,(g)=>word(g,'KELUAR',64,21,'bold 30px sans-serif','#ff3018')).halo(5.2,2.78,-6.7,1.5,[.24,.02,.01]);
  // bar: kaunter, rak botol berlampu, bangku
  T.box('kayu',7,1.02,.65,-5,0,-5.05).box('krom',7.1,.06,.78,-5,1.02,-5.03).solid(-5,-5.9,7.1,2.3,1.1);for(let i=0;i<7;i++)T.box('hitam',.05,.9,.02,-8+i,.06,-4.71);
  for(const y of[1.25,1.75,2.25])T.box('kayu',5.6,.05,.3,-5,y,-6.82).put('botol',new THREE.PlaneGeometry(5.4,.34,10,1),-5,y+.22,-6.72,0,{shade:false}).bar(5.5,.02,.03,-5,y-.015,-6.66,0,[1.0,.55,.16]);T.box('kayu',.1,1.7,.34,-7.85,1,-6.82).box('kayu',.1,1.7,.34,-2.15,1,-6.82).box('kayu',5.8,.95,.45,-5,0,-6.76).halo(-5,1.8,-6.3,4.6,[.16,.08,.02]);
  for(const x of[-7.6,-6.3,-3.7,-2.4])T.bangku(x,-4.35);for(const[a,b]of[[-6.9,-5.1],[-4.4,-4.95],[-3.2,-5.1]])T.cyl('botol',.035,.04,.2,a,1.08,b,8).cyl('botol',.012,.02,.08,a,1.28,b,6);T.box('hitam',.24,.1,.2,-5.4,1.08,-5.05).box('besi',.5,.3,.35,-7.9,1.08,-5.05); // telefon dan mesin wang
  // neon belakang lantai tari
  T.sign(3.2,1.1,1.6,2.75,-6.9,0,384,132,neonText('Disko','italic 900 84px Georgia,serif','#ff2f86'),1).halo(1.6,2.75,-6.5,4.2,[.17,.02,.08],1);
  T.snuker(-5.8,4.3).snuker(5.8,4.3).cone(-5.8,2.15,4.3,1.5,[1,.8,.42],.13).cone(5.8,2.15,4.3,1.5,[1,.8,.42],.13).cone(0,3.85,-1.2,3.3,[.62,.26,.5],.085);
  for(const[z,c,ch]of[[-2.6,[.1,.55,.42],3],[-1.7,[.6,.2,.12],4],[-.8,[.15,.3,.7],3],[.1,[.1,.6,.3],4],[1.0,[.65,.45,.1],3],[1.9,[.5,.12,.4],4]])T.mesin(-10.1,z,PI/2,c,ch);T.halo(-9.6,1.3,-.3,3.6,[.02,.09,.07],3);for(const z of[-1.7,.1])T.bangku(-9.2,z);
  // tempat duduk timur dan utara
  for(const z of[-5.4,-2.6]){T.sofa(9.95,z,-PI/2,2.1).solid(10,z,.95,2.1,.9);T.cyl('kayu',.4,.4,.05,8.6,.62,z,12).cyl('besi',.04,.2,.62,8.6,0,z,8).round(8.6,z,.42,.7).cyl('botol',.035,.04,.2,8.5,.67,z+.1,8).cyl('krom',.07,.06,.03,8.7,.67,z-.1,8)}T.bar(.03,.03,6,10.44,2.35,-3.8,0,[.20,.26,1.2]).halo(10.2,2.35,-3.8,3.6,[.02,.03,.15]);
  // pembesar suara, karton, tiang
  for(const[x,z]of[[-1.15,-6.55],[3.4,-6.55]]){T.box('hitam',.7,1.5,.6,x,0,z);for(const y of[.45,1.05])T.put('getah',new THREE.CylinderGeometry(.24,.2,.04,14).rotateX(PI/2),x,y,z+.31);T.solid(x,z,.72,.65,1.5)}
  for(const x of[-3.4,3.4]){T.box('papan',.46,4,.46,x,0,2.3,0,{shade:false}).box('kayu',.6,.18,.6,x,0,2.3).box('poster',.02,.01,.02,x,3,2.3).wall('poster',.34,.5,x,1.35,2.54,0).wall('poster',.34,.5,x,1.35,2.06,2).solid(x,2.3,.56,.56)}
  T.box('karton',.6,.42,.45,9.9,0,6.6,.2).box('karton',.6,.42,.45,9.8,.42,6.6,-.1).solid(9.9,6.6,.8,.7,.9).kerusi(9.8,3.1,-1.2,'vinil').round(9.8,3.1,.35,.9).kerusi(-9.6,5.2,1.9,'vinil').round(-9.6,5.2,.35,.9);T.wall('bingkai',1.1,.8,-8.9,1.6,-6.94,0).wall('poster',.6,.9,8,1.4,-6.94,0).wall('poster',.6,.9,-10.44,1.8,4.4,1).wall('poster',.6,.9,-10.44,1.8,3.5,1).wall('kalendar',.4,.6,10.44,1.5,3,3);
  T.bar(.9,.05,.05,-9,2.55,-6.9,0,[.1,.6,.7]);T.haze=[[-5.5,1.9,3.6,5,[.16,.13,.08]],[5.5,1.9,3.6,5,[.16,.13,.08]],[0,2.2,-2.6,7,[.13,.05,.11]],[-6,1.7,-3.6,5,[.12,.07,.035]],[7.6,1.7,-3,5,[.045,.05,.15]]];
  // bola cermin
  T.extra=t=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.26,12,8),new THREE.MeshBasicMaterial({map:tex(64,32,(x)=>{for(let i=0;i<16;i++)for(let j=0;j<8;j++)rect(x,`hsl(${290+R()*60},22%,${12+R()*R()*62}%)`,i*4,j*4,3,3)},{alpha:true})}));m.position.set(0,3.35,-1.2);t.group.add(m);t.bola=m;t.move=dt=>{m.rotation.y+=dt*.5}};return T},
 // ---------- pejabat taukeh
 pejabat(){const T=new Tempat('pejabat',[-4.2,4.2,-3.4,3.4],3,[.085,.074,.072],[[0,2.75,.6,1.15,.72,.34,1,0],[-3.7,1.35,-.6,.08,.52,.50,0,2],[.75,.98,-1.75,.42,.40,.14,0,0],[2.2,1.9,-3.0,.58,.07,.24,0,1],[3.7,1.7,1.4,.09,.12,.17,0,2]],{a:'permaidani',wet:.18});
  T.wall('papan',8.4,3,0,0,-3.4,0).wall('papan',6.8,3,-4.2,0,0,1).wall('papan',1.45,3,4.2,0,-2.675,3).wall('papan',4.05,3,4.2,0,1.375,3).wall('papan',1.3,.8,4.2,2.2,-1.3,3).wall('hitam',1.6,2.4,5.4,0,-1.3,3).wall('hitam',1.4,2.4,4.8,0,-1.95,0).wall('hitam',1.4,2.4,4.8,0,-.65,2).wall('papan',3.1,3,-2.65,0,3.4,2).wall('papan',3.1,3,2.65,0,3.4,2).wall('papan',2.2,.75,0,2.25,3.4,2).wall('hitam',2.2,2.3,0,0,4.6,2);T.put('siling',new THREE.PlaneGeometry(8.4,6.8,10,8).rotateX(PI/2),0,3,0,0,{shade:false});for(const s of[-1,1])T.box('kayu',.14,2.3,.14,s*1.12,0,3.34);T.door('masuk','pintuK',-1.05,3.4,2.1,2.24,0,1.5).door('belakang','pintuS',4.2,-1.94,1.28,2.18,-PI/2,-1.5);for(const z of[-1.98,-.62])T.box('kayu',.1,2.25,.1,4.18,0,z);
  // meja, lampu hijau, telefon, buku kira-kira
  T.box('kayu',2.2,.7,.9,0,0,-1.75).box('kulit',2.35,.06,1.02,0,.7,-1.75).solid(0,-1.75,2.35,1.02,.8);T.cyl('krom',.08,.1,.03,.75,.76,-1.85,10).cyl('krom',.012,.012,.3,.75,.78,-1.85,6).box('kain',.34,.09,.15,.75,1.06,-1.82).bar(.3,.015,.11,.75,1.05,-1.82,0,[1.0,.95,.45]).halo(.75,1.02,-1.8,.8,[.14,.15,.05]);T.box('hitam',.26,.09,.2,-.75,.76,-1.8,.2).box('resit',.36,.03,.26,-.1,.76,-1.7,.1).box('kain',.28,.05,.4,.25,.76,-1.6,-.2).cyl('krom',.08,.06,.03,-.4,.76,-1.5,10).cyl('botol',.04,.045,.22,-.95,.76,-2.05,8);
  T.box('kulit',.7,.1,.62,0,.45,-2.75).box('kulit',.72,.85,.12,0,.5,-3.02).box('kulit',.08,.24,.5,-.37,.5,-2.75).box('kulit',.08,.24,.5,.37,.5,-2.75).cyl('besi',.04,.3,.45,0,0,-2.75,8);
  // akuarium
  T.box('kayu',.55,.85,1.7,-3.85,0,-.6).box('hitam',.5,.08,1.62,-3.85,.85,-.6).box('hitam',.5,.08,1.62,-3.85,1.5,-.6).lum(new THREE.PlaneGeometry(1.55,.58,8,3),-3.59,1.21,-.6,PI/2,[.02,.17,.19],2).sign(1.55,.58,-3.58,1.21,-.6,PI/2,160,60,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#1d7a78');q.addColorStop(1,'#04282c');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='#0a3a20';for(let i=0;i<16;i++){const a=R()*W,h=14+R()*30;g.beginPath();g.moveTo(a-3,H);g.quadraticCurveTo(a+R()*12-6,H-h*.6,a+R()*8-4,H-h);g.lineTo(a+3,H);g.fill()}for(const[a,b,c]of[[40,22,'#ff7a28'],[88,36,'#ffb040'],[122,18,'#ff5a28'],[66,46,'#e8d8b0']]){g.fillStyle=c;g.beginPath();g.ellipse(a,b,9,4.5,0,0,7);g.moveTo(a-7,b);g.lineTo(a-15,b-6);g.lineTo(a-15,b+6);g.fill()}for(let i=0;i<24;i++){g.fillStyle='#bff6';g.fillRect(130+R()*8,R()*H,1.5,1.5)}},2).solid(-3.85,-.6,.65,1.75,1.6).halo(-3.4,1.2,-.6,2.6,[.015,.10,.10],2);
  // peti besi, almari, TV pengawal, sofa
  T.box('besi',.8,1.05,.7,3.6,0,-2.9).cyl('krom',.1,.1,.04,3.5,.6,-2.55,10).solid(3.6,-2.9,.85,.75,1.1).box('besi',.55,1.4,.6,-3.8,0,-2.95).box('besi',.55,1.4,.6,-3.2,0,-2.95).solid(-3.5,-2.95,1.2,.65,1.4).box('karton',.5,.36,.4,-3.3,1.4,-2.95,.1);
  T.box('kayu',.5,1.0,1.5,3.9,0,1.4).solid(3.9,1.4,.55,1.55,1.8);for(const[y,z]of[[1.0,1.05],[1.0,1.75],[1.5,1.05],[1.5,1.75]])T.box('hitam',.44,.46,.6,3.92,y,z).lum(new THREE.PlaneGeometry(.46,.34),3.695,y+.24,z,-PI/2,[.17,.21,.25],2);T.sofa(-3.7,1.75,PI/2,1.8,'kulit').solid(-3.75,1.75,.9,1.85,.9);
  // tingkap: neon kelab dari luar
  T.lum(new THREE.PlaneGeometry(1.5,1.1),2.2,1.85,-3.38,0,[.42,.06,.18],1);for(let i=0;i<11;i++)T.box('hitam',1.56,.045,.03,2.2,1.32+i*.1,-3.35);T.box('kayu',1.7,.08,.1,2.2,1.22,-3.35).box('kayu',1.7,.08,.1,2.2,2.42,-3.35);
  T.wall('bingkai',1.1,.8,-1.7,1.55,-3.37,0).wall('kalendar',.45,.68,-.6,1.5,-3.37,0).wall('bingkai',.5,.6,.35,1.65,-3.37,0).wall('bingkai',.7,.9,-4.17,1.4,1.75,1).wall('poster',.5,.75,4.17,1.35,.1,3);T.box('hitam',.7,.1,.7,0,2.9,.6).bar(.55,.03,.55,0,2.88,.6,0,[1.1,.8,.45]).halo(0,2.8,.6,1.3,[.20,.13,.05]).cone(0,2.88,.6,1.9,[1,.65,.3],.07);
  T.haze=[[-.6,1.7,-2.2,3,[.09,.075,.05]],[1.8,1.6,-2,3,[.10,.025,.05]],[-2.6,1.5,.2,3,[.02,.08,.08]]];return T}};
// untuk lorong.js
export{Tempat,PAINT,BAHAN,tex,texOf,neon,neonText,bags,word,rect,flat,crack,stain,drip,R};
const made={};
// benih tetap setiap tempat: tempat yang dibuang dan dibina semula kelihatan sama
export const tempat=n=>{if(!made[n]){sd=11;for(const c of n)sd=(sd*31+c.charCodeAt(0))%2147483646+1;made[n]=BAHAN[n]()}return made[n]};
// buang satu tempat (atau semua) dari memori. Pulangan = bahan yang patut dibuang selepas tempat seterusnya siap, supaya shader yang sama tidak dikompil semula
export function buang(T){const mats=[];for(const n in made){const q=made[n];if(T&&q!==T)continue;delete made[n];if(!q.built)continue;q.group.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();const m=o.material;if(!m||m===glowMat)return;mats.push(m);(m.uniforms?.t?.value||m.map)?.dispose?.();m.uniforms?.ball?.value?.dispose()});q.rt?.dispose();q.dom?.removeEventListener('webglcontextrestored',q.pulih);q.group.removeFromParent();q.group.clear();q.fx=[];q.mist=null}return mats}
