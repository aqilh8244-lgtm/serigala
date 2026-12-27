// Satu bayang lembut bagi setiap watak: satu bentuk kapsul di lantai, dari tapak kaki ke kepala, condong ke arah yang tetap.
// Tidak mengikut lampu, jadi tidak melompat atau berkelip bila watak melintasi lampu. Semua bayang dilukis dengan satu panggilan sahaja.
import * as THREE from 'three';
export const BAYANG={gelap:.6,jejari:.3,arah:[.2,.12],maks:48}; // arah = sejauh mana bayang condong bagi setiap meter tinggi badan
// untuk barang dan orang yang duduk tetap: badan ditekan rata ke lantai pada arah yang sama
export const CAST=`vec4 cast4(vec3 w,vec3 o){return vec4(w.x+w.y*${BAYANG.arah[0].toFixed(3)},.012,w.z+w.y*${BAYANG.arah[1].toFixed(3)},${(BAYANG.gelap*.8).toFixed(3)});}`;
export function createBayang(scene){
 const N=BAYANG.maks,g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
 const A=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),B=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);A.setUsage(THREE.DynamicDrawUsage);B.setUsage(THREE.DynamicDrawUsage);g.setAttribute('ab',A);g.setAttribute('yk',B);g.instanceCount=0;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  vertexShader:`attribute vec4 ab;attribute vec2 yk;varying vec2 u;varying float L,k;const float R=${BAYANG.jejari.toFixed(3)};
void main(){vec2 d=ab.zw-ab.xy;L=length(d);vec2 f=L>.001?d/L:vec2(1.,0.);u=vec2(position.x>0.?L+R:-R,position.y*R);k=yk.y;vec2 p=ab.xy+f*u.x+vec2(-f.y,f.x)*u.y;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,yk.x+.016,p.y,1.);}`,
  fragmentShader:`varying vec2 u;varying float L,k;void main(){float d=length(vec2(u.x-clamp(u.x,0.,L),u.y))/${BAYANG.jejari.toFixed(3)};gl_FragColor=vec4(0.,0.,0.,k*smoothstep(1.,.25,d));}`}));
 m.frustumCulled=false;m.renderOrder=1;scene.add(m);
 const e=(b,i)=>b.matrixWorld.elements[i];
 return{mesh:m,kemas(all){let n=0;const a=A.array,y=B.array,[dx,dz]=BAYANG.arah;for(const o of all){if(n>=N||!o.man.visible||!o.body.visible||o.tiadaBayang)continue;
  const b=o.b,lf=b.L_Foot,rf=b.R_Foot,p=b.Pelvis,h=b.Head,y0=o.lantai||0,hy=Math.max(0,e(h,13)-y0),t=Math.max(0,Math.min(e(lf,13),e(rf,13),e(h,13))-y0-.25);
  // tapak: antara pinggul dan dua kaki, supaya tidak bergoyang mengikut setiap langkah
  const c=n*4;a[c]=e(p,12)*.6+(e(lf,12)+e(rf,12))*.2;a[c+1]=e(p,14)*.6+(e(lf,14)+e(rf,14))*.2;a[c+2]=e(h,12)+hy*dx;a[c+3]=e(h,14)+hy*dz;y[n*2]=y0;y[n*2+1]=BAYANG.gelap*Math.max(.25,1-t*.5);n++}
  g.instanceCount=n;A.needsUpdate=B.needsUpdate=true}}}
