// Things to pick up, swing, throw and break. Meshes are built here; who may use them is decided in game.js.
import {WEAPONS} from './tuning.js';
import * as area from './kawasan.js';
export function createItems({THREE,scene,LIT,UNI,shadowMat,onHit,onLand,onBreak}){
 const V=()=>new THREE.Vector3,{clamp}=THREE.MathUtils,rnd=(a,b)=>a+Math.random()*(b-a),a1=V(),a2=V(),a3=V(),m4=new THREE.Matrix4,q=new THREE.Quaternion,up=new THREE.Vector3(0,1,0);
 const mat=new THREE.ShaderMaterial({uniforms:{...UNI},vertexShader:`attribute vec3 color;varying vec3 c;${LIT}void main(){vec4 w=modelMatrix*vec4(position,1.);c=color*lit(normalize(mat3(modelMatrix)*normal),w.xyz+vec3(0.,.25,0.));gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
 // flat colours per vertex with a little dirt, no textures to load
 const paint=(g,fn)=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=.86+.14*Math.sin(p.getX(i)*91+p.getY(i)*37+p.getZ(i)*53),v=fn(p.getX(i),p.getY(i),p.getZ(i));c.set([v[0]*k,v[1]*k,v[2]*k],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
 const lathe=(pts,n)=>new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),n);
 // every shape is held at its origin and points along +y
 const SHAPE={
  kayu:paint(lathe([[0,-.13],[.024,-.13],[.02,-.09],[.017,.1],[.024,.32],[.034,.56],[.034,.72],[.026,.75],[0,.755]],7),(x,y)=>y<.12?[.2,.15,.12]:[.62,.44,.25]),
  botol:paint(lathe([[0,-.2],[.036,-.2],[.038,-.03],[.03,.01],[.014,.06],[.014,.12],[0,.12]].map(([x,y])=>[x,-y+.02]),7),(x,y)=>Math.abs(y-.1)<.05?[.75,.68,.5]:[.16,.38,.2]),
  tong:paint(lathe([[0,-.33],[.2,-.33],[.225,-.1],[.232,-.08],[.23,-.05],[.24,.12],[.248,.14],[.245,.17],[.26,.31],[.275,.31],[.275,.34],[.2,.385],[.05,.4],[0,.4]],10),(x,y)=>y>.3?[.36,.38,.38]:[.45,.47,.46])};
 const list=[];const spot=(all)=>{let best=null,s0=-1;for(let i=0;i<12;i++){const [x,z]=area.spot(all[0]?.pos);let s=9;for(const o of all)s=Math.min(s,Math.hypot(o.pos.x-x,o.pos.z-z));for(const e of list)if(e.st==='floor')s=Math.min(s,Math.hypot(e.pos.x-x,e.pos.z-z));if(s>s0&&s<5){s0=s;best=[x,z]}}return best||area.spot(all[0]?.pos)};
 const make=kind=>{const g=new THREE.Group,m=new THREE.Mesh(SHAPE[kind],mat),s=new THREE.Mesh(SHAPE[kind],shadowMat);s.renderOrder=1;m.frustumCulled=s.frustumCulled=false;g.add(m,s);scene.add(g);return g};
 const lay=(e,x,z)=>{e.st='floor';e.by=null;e.pos.set(x,e.k.lie,z);e.yaw=rnd(0,6.28);e.vel.set(0,0,0);e.g.visible=true;rest(e)};
 const rest=e=>{e.g.position.copy(e.pos);if(e.kind==='tong')e.g.quaternion.setFromAxisAngle(up,e.yaw);else e.g.quaternion.setFromAxisAngle(up,e.yaw).multiply(q.setFromAxisAngle(a1.set(1,0,0),Math.PI/2))};
 // broken pieces, pooled
 const bits=[...Array(16)].map(()=>{const g=paint(new THREE.TetrahedronGeometry(.05),()=>[1,1,1]);const m=new THREE.Mesh(g,mat.clone());m.material.uniforms={tint:{value:new THREE.Vector3(1,1,1)}};m.material.fragmentShader='uniform vec3 tint;varying vec3 c;void main(){gl_FragColor=vec4(c*tint,1.);}';m.visible=false;m.v=V();m.t=0;scene.add(m);return m});let bi=0;
 const shatter=(p,kind)=>{const c={kayu:[.62,.44,.25],botol:[.2,.45,.25],tong:[.45,.47,.46]}[kind];for(let i=0;i<8;i++){const b=bits[bi++%16];b.visible=true;b.t=1.1;b.position.copy(p);b.v.set(rnd(-2,2),rnd(.8,3),rnd(-2,2));b.scale.set(rnd(.4,1.1),rnd(.6,2.2),rnd(.4,1));b.material.uniforms.tint.value.fromArray(c)}};
 // the smear a swung bat leaves in the air
 const N=9,trails=[0,1,2].map(()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(N*6),c=new Float32Array(N*2),ix=[];for(let i=0;i<N;i++){c[i*2]=.12*(1-i/(N-1));c[i*2+1]=.5*(1-i/(N-1));if(i<N-1){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('a',new THREE.BufferAttribute(c,1));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;void main(){gl_FragColor=vec4(vec3(1.,.86,.6)*v,v);}'}));m.frustumCulled=false;m.renderOrder=3;m.visible=false;m.by=null;scene.add(m);return m});
 const smear=(e,o)=>{const a=o.d.a,on=o.st==='atk'&&a?.two&&o.one&&Math.abs(o.one.time-a.t-.03)<.17;let t=trails.find(t=>t.by===e);if(!on){if(t){t.by=null;t.visible=false}return}if(!t){t=trails.find(t=>!t.by);if(!t)return;t.by=e;t.new=true}
  const p=t.geometry.attributes.position,A=p.array;a1.set(0,.3,0).applyQuaternion(e.g.quaternion).add(e.g.position);a2.set(0,.74,0).applyQuaternion(e.g.quaternion).add(e.g.position);if(t.new){for(let i=0;i<N;i++){a1.toArray(A,i*6);a2.toArray(A,i*6+3)}t.new=false}else{A.copyWithin(6,0,(N-1)*6);a1.toArray(A,0);a2.toArray(A,3)}p.needsUpdate=true;t.visible=true};
 const api={list,
  setup(all){for(const kind in WEAPONS)for(let i=0;i<WEAPONS[kind].count;i++){const e={kind,k:WEAPONS[kind],g:make(kind),pos:V(),vel:V(),yaw:0,spin:0,uses:WEAPONS[kind].uses,st:'floor',by:null,t:0,hit:new Set};list.push(e);const [x,z]=spot(all);lay(e,x,z)}},
  near(o,max){let b=null,d0=max;for(const e of list)if(e.st==='floor'){const d=Math.hypot(e.pos.x-o.pos.x,e.pos.z-o.pos.z);if(d<d0){d0=d;b=e}}return b},
  take(e,o){e.st='held';e.by=o;o.item=e},
  // let go of it where one stands
  drop(o){const e=o.item;if(!e)return;o.item=null;e.by=null;e.st='air';e.from=null;e.pos.copy(e.g.position);e.pos.y=Math.max(e.pos.y,.3);e.vel.set(rnd(-1,1),1,rnd(-1,1));e.spin=5},
  fling(o,yaw,tg){const e=o.item;if(!e)return;o.item=null;e.by=null;e.st='air';e.from=o;e.hit.clear();e.pos.copy(e.g.position);e.pos.y=clamp(e.pos.y,1.1,1.75);const v=e.k.speed,d=tg?Math.hypot(tg.pos.x-e.pos.x,tg.pos.z-e.pos.z):5,t=d/v;e.vel.set(Math.sin(yaw)*v,clamp((1.15-e.pos.y)/Math.max(t,.12)+4.9*t,-3,4.5),Math.cos(yaw)*v);e.yaw=yaw;e.spin=e.kind==='tong'?7:15;e.turn=0},
  // one blow's worth of wear
  wear(o){const e=o.item;if(e&&--e.uses<=0)api.smash(e)},
  smash(e){if(e.by)e.by.item=null;e.by=null;shatter(e.st==='air'?e.pos:e.g.position,e.kind);onBreak(e);e.st='gone';e.g.visible=false;e.t=e.k.back},
  update(dt,all){
   for(const b of bits)if(b.visible){b.t-=dt;b.visible=b.t>0;b.v.y-=9.8*dt;b.position.addScaledVector(b.v,dt);b.rotation.x+=dt*9;b.rotation.z+=dt*7;if(b.position.y<.03){b.position.y=.03;b.v.multiplyScalar(.4);b.v.y*=-.6}}
   for(const e of list){
    if(e.st==='gone'){e.t-=dt;if(e.t<=0){const [x,z]=spot(all);e.uses=e.k.uses;lay(e,x,z)}}
    else if(e.st==='air'){e.vel.y-=9.8*dt;e.pos.addScaledVector(e.vel,dt);e.turn=(e.turn||0)+e.spin*dt;
     if(e.from){for(const o of all)if(o.rival!==e.from.rival&&o.man.visible&&!o.down&&!e.hit.has(o)&&Math.abs(e.pos.y-1)<1.05&&Math.hypot(o.pos.x-e.pos.x,o.pos.z-e.pos.z)<.5+e.k.size){e.hit.add(o);if(onHit(e,o)&&e.st==='air'){if(--e.uses<=0||e.kind==='botol'){api.smash(e);break}e.vel.multiplyScalar(e.kind==='tong'?.45:-.2);e.vel.y=1.5;if(e.hit.size>=e.k.hits){e.from=null;break}}}
      if(e.st!=='air')continue}
     for(let i=0,c;i<2&&(c=area.hit(e.pos.x,e.pos.z,.15,e.pos.y));i++){const nx=c.nx,nz=c.nz,v=e.vel.x*nx+e.vel.z*nz;e.pos.x+=nx*(c.depth+1e-4);e.pos.z+=nz*(c.depth+1e-4);if(v>=0)continue;if(e.kind==='botol'){api.smash(e);break}onLand(e,1);e.vel.x-=nx*v*1.35;e.vel.z-=nz*v*1.35;e.from=null}
     if(e.st!=='air')continue;
     if(e.pos.y<e.k.lie){e.pos.y=e.k.lie;if(e.kind==='botol'&&e.vel.length()>4){api.smash(e);continue}if(e.vel.y<-1.2){onLand(e,.6);e.vel.y*=-.32;e.vel.x*=.6;e.vel.z*=.6;e.spin*=.5}else{area.push(e.pos,.5),lay(e,e.pos.x,e.pos.z);continue}}
     e.g.position.copy(e.pos);e.g.quaternion.setFromAxisAngle(up,e.yaw).multiply(q.setFromAxisAngle(a1.set(1,0,0),e.turn+1.2))}
    else if(e.st==='held'){const o=e.by,B=o.b,at=(k,v)=>v.setFromMatrixPosition(B[k].matrixWorld);
     if(e.k.two){at('L_Hand',a1);at('R_Hand',a2);e.g.position.copy(a1).add(a2).multiplyScalar(.5);e.g.quaternion.setFromAxisAngle(up,o.yaw)}
     else{ // across the palm, coming out on the thumb's side
      at('R_Hand',a1);at('R_Finger2',a2).sub(a1).normalize();at('R_Finger1',a3).sub(at('R_Finger4',m)).normalize();a3.addScaledVector(a2,-a3.dot(a2)).normalize();e.g.position.copy(a1).addScaledVector(a2,.085);const z=m.crossVectors(a2,a3);m4.makeBasis(a2,a3,z);e.g.quaternion.setFromRotationMatrix(m4);
      if(o.batW>.02&&e.k.club){a3.set(0,1,0).applyQuaternion(e.g.quaternion);e.g.quaternion.premultiply(q.setFromUnitVectors(a3,a2.copy(a3).lerp(o.batDir,o.batW).normalize()))}}
     e.pos.copy(e.g.position);if(e.k.club)smear(e,o)}}
   for(const t of trails)if(t.by&&t.by.st!=='held'){t.by=null;t.visible=false}}};
 const m=V();return api}
