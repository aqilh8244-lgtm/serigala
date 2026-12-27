// Sound: a small bank of recordings (bunyi.json), played at the place it happens with a short hard echo, as in an alley.
// There are no human voices in it, on purpose. Other files only name what happened; which recording, how loud and how high is decided here.
import {SOUND} from './tuning.js';
const rnd=(a,b)=>a+Math.random()*(b-a);
export function createSound(){
 let ac=null,out=null,wet=null,bank=null,raw=null,on=true,live=0,tidur=false;const last={},ear={x:0,z:0,rx:1,rz:0};
 const load=fetch('./bunyi.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(j=>{raw=j;if(ac)decode()}).catch(e=>console.warn('bunyi',e.message));
 // names ending in a number are takes of the same thing
 const decode=async()=>{if(!raw||bank)return;bank={};const list=Object.entries(raw);raw=null;await Promise.all(list.map(async([k,b])=>{try{const a=Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer,d=await ac.decodeAudioData(a),g=k.replace(/\d+$/,'');(bank[g]||(bank[g]=[])).push(d)}catch{}}))};
 const api={log:[],load,get ready(){return !!bank&&Object.keys(bank).length>0},get groups(){return bank?Object.fromEntries(Object.entries(bank).map(([k,v])=>[k,v.length])):{}},get state(){return ac?.state},get on(){return on},
  // browsers only allow sound after a touch
  wake(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=on?SOUND.master:0;const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=4;c.attack.value=.008;c.release.value=.16;out.connect(c).connect(ac.destination);
    const n=ac.sampleRate*SOUND.echo|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*6)*(i<ac.sampleRate*.012?0:1)}wet=ac.createConvolver();wet.buffer=ir;const g=ac.createGain();g.gain.value=SOUND.wet;wet.connect(g).connect(out);decode()}if(ac.state==='suspended'&&!tidur)ac.resume()}catch{}},
  // pause: jam bunyi berhenti, jadi bunyi yang sedang berjalan sambung di tempat yang sama
  jeda(v){tidur=v;if(ac)v?ac.suspend():ac.resume()},get ac(){return ac},get out(){return out},
  toggle(){on=!on;if(out)out.gain.value=on?SOUND.master:0;return on},
  listen(x,z,yaw){ear.x=x;ear.z=z;ear.rx=Math.cos(yaw);ear.rz=-Math.sin(yaw)},
  play(name,v=1,pos=null,rate=1,delay=0){const m=SOUND.mix[name]??1;api.log.push(name);if(api.log.length>300)api.log.shift();const l=bank?.[name];if(!l||!on||ac.state!=='running'||live>SOUND.voices)return;
   let i=Math.random()*l.length|0;if(l.length>1&&i===last[name])i=(i+1)%l.length;last[name]=i;let g=v*m,pan=0;if(pos){const dx=pos.x-ear.x,dz=pos.z-ear.z;g*=1/(1+Math.max(0,Math.hypot(dx,dz)-1.5)*SOUND.far);pan=Math.max(-.8,Math.min(.8,(dx*ear.rx+dz*ear.rz)*.16))}if(g<.02)return;
   const s=ac.createBufferSource(),a=ac.createGain();s.buffer=l[i];s.playbackRate.value=rate*rnd(.94,1.06);a.gain.value=g;let end=a;if(pan&&ac.createStereoPanner){end=ac.createStereoPanner();end.pan.value=pan;a.connect(end)}s.connect(a);end.connect(out);end.connect(wet);live++;s.onended=()=>{live--;a.disconnect();end.disconnect()};s.start(ac.currentTime+delay)},
  // wisel polis: dua nada bergetar pendek, bukan suara manusia. Makin jauh makin perlahan, ikut arah
  wisel(pos,rate=1,v=1){api.log.push('wisel');if(!on||!ac||ac.state!=='running')return;const dx=pos.x-ear.x,dz=pos.z-ear.z,g=.05*v/(1+Math.max(0,Math.hypot(dx,dz)-2)*SOUND.far*.6);if(g<.004)return;const t=ac.currentTime,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),a=ac.createGain(),p=ac.createStereoPanner?.();o.type='triangle';o.frequency.value=2350*rate;l.type='square';l.frequency.value=34;lg.gain.value=210;l.connect(lg).connect(o.frequency);
   a.gain.setValueAtTime(0,t);for(const[s,e]of[[0,.16],[.24,.72]]){a.gain.linearRampToValueAtTime(g,t+s+.02);a.gain.setValueAtTime(g,t+e-.05);a.gain.linearRampToValueAtTime(0,t+e)}o.connect(a);if(p){p.pan.value=Math.max(-.8,Math.min(.8,(dx*ear.rx+dz*ear.rz)*.16));a.connect(p);p.connect(out);p.connect(wet)}else a.connect(out);o.start(t);l.start(t);o.stop(t+.8);l.stop(t+.8);o.onended=()=>{a.disconnect();p?.disconnect()}}};
 return api}
