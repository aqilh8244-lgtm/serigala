// Bunyi skrin utama: satu gelung muzik perlahan yang disintesis di sini, dan dengung lampu jalan yang ikut kelipan. Tiada suara manusia, tiada fail muzik.
const BPM=76,BAR=4*60/BPM,BARS=8,RATE=22050,hz=n=>440*2**((n-69)/12);
async function gubah(){
 // dirakam dua pusingan dan pusingan kedua yang dipakai, supaya gema pada hujung bersambung ke awal
 const len=BAR*BARS,o=new OfflineAudioContext(1,Math.ceil(len*2*RATE),RATE),b=60/BPM,mix=o.createGain();mix.connect(o.destination);
 const gema=o.createDelay(2),balik=o.createGain(),tapis=o.createBiquadFilter();gema.delayTime.value=b*.75;balik.gain.value=.42;tapis.type='lowpass';tapis.frequency.value=1500;gema.connect(tapis).connect(balik).connect(gema);tapis.connect(mix);
 const nb=o.createBuffer(1,RATE,RATE),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 const env=(t,a,d,to=mix)=>{const g=o.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+d);g.connect(to);return g};
 const nada=(t,type,f,a,d,to)=>{const s=o.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);s.connect(env(t,a,d,to));s.start(t);s.stop(t+d+.05);return s};
 const desir=(t,a,d,type,f,to)=>{const s=o.createBufferSource(),q=o.createBiquadFilter();s.buffer=nb;q.type=type;q.frequency.value=f;s.connect(q).connect(env(t,a,d,to));s.start(t,Math.random()*.5);s.stop(t+d+.05)};
 const bas=o.createBiquadFilter();bas.type='lowpass';bas.frequency.value=330;bas.Q.value=4;bas.connect(mix);
 const akar=[28,28,31,26,28,28,24,26],petik=[[4,0,64],[4,1.5,67],[4,2,71],[4,3.5,69],[5,0,67],[5,2,64],[6,0,64],[6,1.5,67],[6,2,72],[6,3.5,71],[7,0,69],[7,1.5,66],[7,2.5,62],[1,2.5,59],[1,3,62],[3,2.5,57],[3,3,62]];
 for(let r=0;r<2;r++)for(let k=0;k<BARS;k++){const T=r*len+k*BAR,n=akar[k];
  for(const x of[0,1.75,2]){const s=nada(T+x*b,'sine',120,x===1.75?.35:.6,.38);s.frequency.exponentialRampToValueAtTime(42,T+x*b+.12)}
  for(const x of[1,3]){desir(T+x*b,.2,.2,'bandpass',1500);desir(T+x*b,.07,.3,'bandpass',900,gema);nada(T+x*b,'triangle',175,.16,.12)}
  for(let i=0;i<8;i++)desir(T+i*b/2,i%2?.035:.018,.045,'highpass',7000);
  for(const[x,m]of[[0,0],[.5,0],[1.25,0],[1.75,12],[2.5,0],[3,0],[3.5,k%2?-2:7]])nada(T+x*b,'sawtooth',hz(n+m+12),.34,.34,bas);
  for(const m of[24,31,36]){const g=o.createGain(),q=o.createBiquadFilter(),s=o.createOscillator();q.type='lowpass';q.frequency.setValueAtTime(260,T);q.frequency.linearRampToValueAtTime(620,T+BAR*.6);q.frequency.linearRampToValueAtTime(260,T+BAR);s.type='sawtooth';s.frequency.value=hz(n+m);s.detune.value=(m-30)*1.6;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.035,T+BAR*.35);g.gain.linearRampToValueAtTime(0,T+BAR);s.connect(q).connect(g).connect(mix);s.start(T);s.stop(T+BAR)}}
 for(let r=0;r<2;r++)for(const[k,x,n]of petik){const t=r*len+k*BAR+x*b;nada(t,'triangle',hz(n),.13,.9);nada(t,'square',hz(n),.022,.35);nada(t,'triangle',hz(n),.09,.5,gema)}
 const a=await o.startRendering(),n=Math.round(len*RATE),p=a.getChannelData(0).slice(-n);return p}
export function createTema(snd){let buf=null,src=null,g=null,dg=null,dengung=null,mula=false,last=1,henti=0;
 const api={gubah,get jalan(){return !!src},
  // dipanggil setiap bingkai skrin utama; muzik hanya boleh bermula selepas skrin disentuh
  tick(lampu){const ac=snd.ac;if(!ac||ac.state!=='running')return;
   if(!mula){mula=true;gubah().then(p=>{buf=ac.createBuffer(1,p.length,RATE);buf.getChannelData(0).set(p)}).catch(e=>console.warn('tema',e.message))}
   if(!dg){dg=ac.createGain();dg.gain.value=0;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.6;dengung=ac.createOscillator();dengung.type='sawtooth';dengung.frequency.value=100;dengung.connect(f).connect(dg).connect(snd.out);dengung.start()}
   dg.gain.setTargetAtTime(.016*Math.max(0,lampu),ac.currentTime,.02);if(last>.7&&lampu<=.7)snd.play('wd',.05,null,2.6);last=lampu;
   if(buf&&!src){src=ac.createBufferSource();src.buffer=buf;src.loop=true;g=ac.createGain();g.gain.value=0;g.gain.setTargetAtTime(.5,ac.currentTime,1);src.connect(g).connect(snd.out);src.start()}},
  tutup(){const ac=snd.ac;if(!ac)return;const t=ac.currentTime;if(src){const s=src;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.25);s.stop(t+1.5);src=null}if(dg){const o=dengung;dg.gain.setTargetAtTime(0,t,.05);o.stop(t+.5);dg=null}}};
 return api}
