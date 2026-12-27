// The home screen: a street at night whose lamps misbehave, with the menu over it.
// The picture is one flat image. Every lamp in it has an area that it lights; when the lamp falters, that area goes dark with it.
const W=1672,H=941;
// x, y, half width, half height in picture pixels | how much goes dark without it | channel that drives it
const LIGHTS=[
 [588,146,120,95,.92,0],[560,640,330,260,.72,0],   // the near street lamp and the pool under it
 [655,407,70,60,.85,1],[640,640,120,130,.45,1],    // the second one
 [254,549,70,40,.85,2],[235,650,95,130,.7,2],      // light over the shutter
 [1248,246,300,34,.8,3],[1250,360,330,150,.5,3],   // tubes under the arch and the sign they light
 [872,322,62,66,.75,4],[1628,264,66,66,.75,5],     // the two big lanterns
 [645,489,34,34,.7,6],[875,493,36,36,.7,7],[737,565,90,26,.6,8], // the small ones
 [75,105,130,140,.7,9],                            // the big neon
 [1250,562,90,34,.7,10]];                          // far down the street
const KIND=['lamp','lamp','tube','tube','lantern','lantern','lantern','lantern','lantern','neon','lamp'];
const rnd=(a,b)=>a+Math.random()*(b-a);
export function createHome({THREE,renderer,el}){
 const still=matchMedia('(prefers-reduced-motion:reduce)'),N=LIGHTS.length;
 // big lamps never blink more than about three times a second: fast flashing over a large area can harm some people
 const ch=KIND.map((k,i)=>({k,v:1,to:1,left:0,wait:k==='lantern'?rnd(4,14):rnd(1.2,5)+i*.3,hold:0,ph:rnd(0,9)}));
 const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:{value:null},L:{value:LIGHTS.map(l=>new THREE.Vector4(l[0],l[1],l[2],l[3]))},k:{value:LIGHTS.map(l=>l[4])},v:{value:LIGHTS.map(()=>1)},fit:{value:new THREE.Vector4(1,1,0,0)},time:{value:0}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D map;uniform vec4 L[${N}],fit;uniform float k[${N}],v[${N}],time;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 q=u*fit.xy+fit.zw;vec3 c=texture2D(map,q).rgb;vec2 p=vec2(q.x*${W}.,(1.-q.y)*${H}.);float m=1.,g=0.;
   for(int i=0;i<${N};i++){vec2 d=(p-L[i].xy)/L[i].zw;float e=dot(d,d),f=exp(-e);m*=1.-f*k[i]*(1.-min(v[i],1.));g+=exp(-e*2.2)*max(v[i]-1.,0.);}
   c=c*m+c*g*1.6+vec3(.10,.045,.01)*g;
   c+=(h(floor(p*.5)+floor(time*20.))-.5)*.018;gl_FragColor=vec4(c,1.);}`});
 const scene=new THREE.Scene,cam=new THREE.Camera,quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);quad.frustumCulled=false;scene.add(quad);
 const api={on:true,ready:false,ch,
  load:new THREE.TextureLoader().loadAsync('./petaling.webp').then(t=>{t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;mat.uniforms.map.value=t;api.ready=true;el.classList.add('lit')}).catch(e=>console.warn('latar',e?.message||e)),
  tick(dt,t){for(const c of ch){ // steady, then a fit of stuttering, now and then a moment of darkness
    const calm=1+(c.k==='lantern'?.1*Math.sin(t*2.1+c.ph)+.06*Math.sin(t*5.3+c.ph*2):.05*Math.sin(t*1.3+c.ph))+(c.k==='tube'||c.k==='neon'?(Math.random()-.5)*.05:0);
    if(still.matches){c.v=1+(calm-1)*.6;continue}
    if(c.left>0){c.hold-=dt;if(c.hold<=0){c.left--;const off=c.to>.6;c.to=off?rnd(c.k==='lantern'?.5:.08,c.k==='lantern'?.75:.4):rnd(.92,1.25);c.hold=c.k==='lamp'?rnd(.17,.3):rnd(.12,.24);if(off&&Math.random()<.14)c.hold=rnd(.5,.95);if(c.left===0)c.to=1}}
    else{c.to=calm;c.wait-=dt;if(c.wait<=0){c.left=2*(1+Math.random()*3|0);c.hold=0;c.wait=c.k==='lantern'?rnd(7,18):rnd(2.5,8)}}
    c.v+=(c.to-c.v)*(1-Math.exp(-(c.to<c.v?34:20)*dt))}
   const v=mat.uniforms.v.value;for(let i=0;i<N;i++)v[i]=ch[LIGHTS[i][5]].v;mat.uniforms.time.value=t},
  // the picture always fills the screen, keeps the arch in view, and drifts very slowly towards it
  draw(sw,sh,t){if(!api.ready)return;const a=sw/sh/(W/H),z=still.matches?1:.965+.03*Math.cos(t*.16);let fx=1,fy=1;if(a>1)fy=1/a;else fx=a;fx*=z;fy*=z;
   mat.uniforms.fit.value.set(fx,fy,(1-fx)*(a<1?.72:.55),(1-fy)*.52);renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,cam)}};

 // ---------- the gang, standing on the same street. The camera is worked out from the picture: horizon at HZ, lens F, eye 1 m above the road
 const HZ=650,CX=836,F=1150,EYE=1,stage=new THREE.Scene,eye=new THREE.PerspectiveCamera,crew=[],U={lamp:{value:1},red:{value:1},sign:{value:1}};eye.position.y=EYE;stage.matrixWorldAutoUpdate=true;
 const at=(px,d)=>[(px-CX)/F*d,-d]; // picture column and distance in metres, to a place on the road
 const skin=map=>new THREE.ShaderMaterial({uniforms:{map:{value:map},...U},
  vertexShader:`#include <common>
  #include <skinning_pars_vertex>
  varying vec2 u;varying vec3 l;uniform float lamp,red,sign;
  void main(){u=uv;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w=modelMatrix*vec4(transformed,1.);vec3 N=normalize(mat3(modelMatrix)*objectNormal),E=normalize(cameraPosition-w.xyz);
  float rim=pow(1.-abs(dot(N,E)),2.);
  l=vec3(.17,.12,.10)*(.7+.3*N.y);                                                        // what the street gives back
  l+=vec3(1.5,.80,.30)*lamp*max(dot(N,normalize(vec3(-.72,.62,.34))),0.);                 // the street lamp, left and above
  l+=vec3(.52,.36,.22)*(.55+.45*lamp)*max(dot(N,normalize(vec3(-.35,.25,.9))),0.);         // a shop light behind us, so the emblem can be read
  l+=vec3(1.0,.50,.18)*lamp*rim*smoothstep(-.1,.7,-N.x+.4*N.y);
  l+=vec3(.72,.17,.08)*red*(rim*.9+.14)*smoothstep(-.1,.8,N.x);                           // lanterns, right
  l+=vec3(.55,.52,.46)*sign*rim*smoothstep(.1,.9,N.y);                                    // tubes under the arch, behind
  l*=.86*mix(.4,1.,smoothstep(0.,1.1,w.y));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'varying vec2 u;varying vec3 l;uniform sampler2D map;void main(){gl_FragColor=vec4(texture2D(map,u).rgb*l,1.);}'});
 const flat=(frag,blend)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,uniforms:{k:{value:1},...U},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k,lamp;void main(){float d=dot(u,u);'+frag+'}'});
 const dark=flat('gl_FragColor=vec4(0.,0.,0.,.85*exp(-d*3.2)*step(d,1.));',THREE.NormalBlending),floor=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 // steam from the drains
 const puffs=[];for(let i=0;i<(still.matches?0:7);i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),flat('float a=exp(-d*3.)*k*step(d,1.);gl_FragColor=vec4(vec3(.42,.25,.13)*(.35+.65*lamp)*a,1.);',THREE.AdditiveBlending));m.t=i/7;m.at=at(i%2?1010:640,i%2?9:7);m.r=Math.random();m.renderOrder=3;stage.add(m);puffs.push(m)}
 const GEST=['look','neck','arms','dust','nerv'];
 class Member{constructor(o,proto,clips,maps,clone){this.o=o;const g=this.g=clone(proto);g.traverse(m=>{if(m.isSkinnedMesh){m.visible=+m.name.match(/\d/)[0]===o.who;m.material=skin(maps[o.who]);m.frustumCulled=false}});
   const[x,z]=at(o.x,o.d);g.position.set(x,0,z);g.rotation.y=o.yaw;stage.add(g);const s=new THREE.Mesh(floor,dark);s.position.set(x+.22,.004,z+.02);s.scale.set(1.5,1,.8);stage.add(s);
   this.mx=new THREE.AnimationMixer(g);this.act=n=>this.mx.clipAction(clips.find(c=>c.name===n));this.base=this.act('idle');this.base.time=o.ph;this.base.timeScale=.8;this.base.play();this.wait=o.wait;this.one=null;this.k=0;this.head=null;g.traverse(b=>{if(b.isBone&&/Head$/.test(b.name))this.head=b})}
  tick(dt){this.wait-=dt;if(!this.one&&this.wait<0){this.one=this.act(this.o.gest[Math.random()*this.o.gest.length|0]);this.one.reset().setLoop(THREE.LoopOnce).play();this.one.clampWhenFinished=true;this.len=this.one.getClip().duration}
   if(this.one){const a=this.one,left=this.len-a.time,to=left>.6?1:0;this.k+=Math.sign(to-this.k)*Math.min(Math.abs(to-this.k),dt/.6);const w=this.k*this.k*(3-2*this.k);a.setEffectiveWeight(w);this.base.setEffectiveWeight(1-w);if(!to&&this.k<=0){a.stop();this.one=null;this.wait=rnd(4,11)}}
   this.mx.update(dt);if(this.head&&this.o.turn)this.head.rotateX(this.o.turn)}}
 // they arrive in the dark: the near lamp goes out, and when it comes back they are standing there
 let come=-1;
 api.gang=(o)=>{for(const m of api.CAST)crew.push(new Member(m,o.proto,o.clips,o.maps,o.clone));come=0;stage.visible=false};
 // they stand with their backs to us, looking down their own street
 api.CAST=[{who:0,x:838,d:3.45,yaw:3.22,ph:1,wait:4,gest:['neck','look','arms']},{who:2,x:672,d:4.6,yaw:2.2,ph:4,wait:7,gest:['look','dust','arms']},{who:1,x:1000,d:4.95,yaw:-2.75,ph:7,wait:10,gest:['nerv','look','dust']}];api.stage=stage;api.crew=crew;
 const tick0=api.tick,draw0=api.draw;
 api.tick=(dt,t)=>{if(come>=0){come+=dt;if(come<.5&&!still.matches){const c=ch[0];c.left=0;c.wait=3;c.v+=(0-c.v)*(1-Math.exp(-30*dt))}else come=-1;if(come<0||come>.3)stage.visible=true}
  const hold=come>=0&&!still.matches?ch[0].v:null;tick0(dt,t);if(hold!==null){ch[0].v=hold;for(let i=0;i<N;i++)if(LIGHTS[i][5]===0)mat.uniforms.v.value[i]=hold}
  U.lamp.value=ch[0].v;U.red.value=ch[4].v;U.sign.value=ch[3].v;if(crew.length)for(const m of crew)m.tick(dt);
  for(const p of puffs){p.t+=dt*.11;if(p.t>1){p.t-=1;p.r=Math.random()}const k=p.t;p.position.set(p.at[0]+(p.r-.5)*.5+k*.7,.1+k*1.9,p.at[1]);p.scale.setScalar(.5+k*2);p.material.uniforms.k.value=.5*Math.sin(Math.PI*k)*(1-k*.4)}};
 api.draw=(sw,sh,t)=>{draw0(sw,sh,t);if(!api.ready)return;const f=mat.uniforms.fit.value,n=.3,x0=f.z*W,x1=(f.z+f.x)*W,y1=(1-f.w)*H,y0=(1-f.w-f.y)*H;
  eye.projectionMatrix.makePerspective((x0-CX)/F*n,(x1-CX)/F*n,(HZ-y0)/F*n,(HZ-y1)/F*n,n,60);eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();renderer.render(stage,eye)};
 return api}
