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
 return api}
