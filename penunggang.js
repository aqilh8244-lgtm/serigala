// Orang yang duduk diam (penunggang motor) sebagai mesh biasa: rangka digayakan sekali, kulit dikira sekali, selepas itu tiada tulang langsung.
//  const g=duduk(H,'motor1')  -> BufferGeometry menghala ke -z, asalan sama dengan motor(). g.kepala = kedudukan helmet
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {moving} from './kelab.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),siap={};
export function duduk(H,n){if(siap[n])return siap[n];const{player}=H,man=clone(player.man);let sk=null;man.traverse(o=>{if(o.isSkinnedMesh)sk??=o});const rg=sk.skeleton,ikat=sk.bindMatrix.clone();
 man.position.set(0,0,0);man.rotation.set(0,Math.PI,0);man.scale.setScalar(1);const mx=new THREE.AnimationMixer(man);mx.clipAction(player.A.idle.getClip()).play();mx.setTime(.5);const B=k=>rg.bones.find(b=>b.name.replace(/^Bip01[_ ]?/,'').replace(/ /g,'_')===k),at=b=>b.getWorldPosition(V()),kemas=()=>man.updateMatrixWorld(true);
 const akar=rg.bones.find(b=>b.name==='Bip01');kemas();{const p=at(akar),d=V(0,.9,.2).sub(p),q=akar.parent.getWorldQuaternion(new THREE.Quaternion).invert(),s=akar.parent.getWorldScale(V());akar.position.add(d.applyQuaternion(q).divide(s));kemas()}
 // pusing tulang a supaya hujungnya (tulang b) menghala ke titik t
 const hala=(a,b,t)=>{kemas();const o=at(a),q=new THREE.Quaternion().setFromUnitVectors(at(b).sub(o).normalize(),t.clone().sub(o).normalize()),w=a.getWorldQuaternion(new THREE.Quaternion),i=a.parent.getWorldQuaternion(new THREE.Quaternion).invert();a.quaternion.copy(i.multiply(q.multiply(w)));kemas()};
 const dua=(a,b,c,t,siku)=>{kemas();const p=at(a),l1=p.distanceTo(at(b)),l2=at(b).distanceTo(at(c)),d=Math.min(p.distanceTo(t),(l1+l2)*.995),u=t.clone().sub(p).normalize(),x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),s=siku.clone().addScaledVector(u,-siku.dot(u)).normalize();hala(a,b,p.clone().addScaledVector(u,x).addScaledVector(s,h));hala(b,c,p.clone().addScaledVector(u,d))};
 const sp=B('Spine');if(sp){const p=at(sp);hala(sp,B('Spine1')||B('Neck'),p.clone().add(V(0,1,-.16)))}
 for(const[s,e]of[['L',-1],['R',1]]){dua(B(s+'_Thigh'),B(s+'_Calf'),B(s+'_Foot'),V(e*.2,.36,.12),V(e*.35,.5,-1));const kaki=B(s+'_Foot'),jari=B(s+'_Toe0');if(jari)hala(kaki,jari,at(kaki).add(V(0,-.08,-1)));dua(B(s+'_UpperArm'),B(s+'_Forearm'),B(s+'_Hand'),V(e*.27,1.04,-.36),V(e*.6,-1,.1))}
 {const l=B('Neck'),h=B('Head');if(l&&h)hala(l,h,at(l).add(V(0,1,-.12)))}
 const G=H.shape(n),m=new THREE.SkinnedMesh(G,new THREE.MeshBasicMaterial);m.bind(rg,ikat);sk.parent.add(m);kemas();rg.update();const P=G.attributes.position,N=G.attributes.normal,p=new Float32Array(P.count*3),q=new Float32Array(P.count*3),a=V(),b=V();
 for(let i=0;i<P.count;i++){a.fromBufferAttribute(P,i);b.fromBufferAttribute(N,i).multiplyScalar(.01).add(a);m.applyBoneTransform(i,a);m.applyBoneTransform(i,b);a.applyMatrix4(m.matrixWorld);b.applyMatrix4(m.matrixWorld);b.sub(a).normalize();a.toArray(p,i*3);b.toArray(q,i*3)}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('uv',G.attributes.uv);g.setIndex(new THREE.BufferAttribute(G.index.array.slice(0,G.userData.badan),1));g.kepala=at(B('Head')).add(V(0,.1,-.015));m.removeFromParent();return siap[n]=g}
const kulit={};export const penunggang=(H,n)=>{const g=duduk(H,n);return new THREE.Mesh(g,kulit[n]||(kulit[n]=moving(H.peta(n))))};
