// Cadence: the audio graph, channel effects, sound file loading and the voice engine.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- audio
const AC=window.AudioContext||window.webkitAudioContext;const ctx=new AC();
const BUF={},OFF=new WeakMap(),USER={};let uid=0;
const master=ctx.createGain();master.gain.value=.9;
const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;
// a last peak limiter, so a loud drum hit or chord never clips the speakers or the bounced file
const lim=ctx.createDynamicsCompressor();lim.threshold.value=-1.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.08;
const verb=ctx.createConvolver(),vsend=ctx.createGain();vsend.gain.value=S.rev;
// the shared room: a short pre-delay, a few early reflections, then a tail whose highs die away faster than its lows,
// different in each ear so it sounds wide (plain decaying noise sounds like hiss)
verb.buffer=(()=>{const sr=ctx.sampleRate,n=Math.floor(sr*2.4),b=ctx.createBuffer(2,n,sr),pre=Math.floor(sr*.012);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);let lo=0,seed=c?7919:104729;const rnd=()=>(seed=(seed*16807)%2147483647)/1073741823.5-1;
  for(let i=pre;i<n;i++){const t=(i-pre)/sr,x=rnd();lo+=.18*(x-lo);const hi=x-lo;d[i]=(lo*1.6*Math.exp(-t*2.6)+hi*Math.exp(-t*6.5))*.42*Math.min(1,t/.03)}
  for(const[ms,g] of c?[[17,.5],[29,-.34],[43,.27],[61,-.2],[83,.15]]:[[13,.48],[23,-.36],[37,.3],[53,-.22],[71,.16]])d[pre+Math.floor(ms*sr/1000)]+=g}
 return b})();
vsend.connect(verb);verb.connect(master);master.connect(comp);comp.connect(lim);
// post: everything but the 808 pads, turned down a little while they are open, so a tap on top never clips
// out: the whole sum, pads included, the one thing that feeds the speaker. An effect on everything goes between out and the speaker
const post=ctx.createGain(),out=ctx.createGain();lim.connect(post);post.connect(out);out.connect(ctx.destination);
const rec=ctx.createMediaStreamDestination?ctx.createMediaStreamDestination():null;if(rec)lim.connect(rec);
const bus={};for(const k of ['piano','bass','lead','drums']){bus[k]=ctx.createGain()}
// always two channels wide: a filter that drops from stereo back to mono when a stereo sound ends jumps, which ticks (loudly, under a bass note)
for(const n of Object.values(bus)){n.channelCount=2;n.channelCountMode='explicit'}
// each part's own way into the shared room: notes send to the reverb before their channel, so a part the headless render leaves out must close this too
const RSEND=new Map();for(const k in bus){const g=ctx.createGain();g.connect(vsend);RSEND.set(bus[k],g)}
const roomIn=dest=>RSEND.get(dest)||vsend;
// ---------- effects on each channel: bus > filter > compressor > makeup > dirt > pan > pump (sidechain duck) > master,
// with sends from after the pump to a tempo delay of its own and to the shared room reverb
// Dirt on a channel: warm, then torn, a little lopsided so it adds even overtones. A quiet hit stays where it was and a loud one is held down, so the dial changes the sound and not the volume
const DIRTC={};
function dirt(x){x=Math.round(x*20)/20;if(!x)return null;if(DIRTC[x])return DIRTC[x];const n=2049,c=new Float32Array(n),k=1.2+x*x*9,b=.18*x,z=Math.tanh(k*b),f=v=>Math.max(-.9,Math.min(.9,Math.tanh(k*(v+b))-z)),g=.22/f(.22);for(let i=0;i<n;i++)c[i]=f(i/1024-1)*g;return DIRTC[x]=c}
const FXD={dirt:0,flt:0,cmp:0,rev:0,dly:0,dt:.75,fb:.35,sc:0,pan:0};
const DTIMES=[[.5,'1/8'],[.75,'Dotted 1/8'],[1,'1/4'],[1.5,'Dotted 1/4']];
const FXN={};
for(const k in bus){const n=FXN[k]={flt:ctx.createBiquadFilter(),cmp:ctx.createDynamicsCompressor(),mk:ctx.createGain(),dirt:ctx.createWaveShaper(),duck:ctx.createGain(),
  dsend:ctx.createGain(),dl:ctx.createDelay(2),fb:ctx.createGain(),dcol:ctx.createBiquadFilter(),rsend:ctx.createGain(),pan:ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain()};
 n.cmp.attack.value=.005;n.cmp.release.value=.15;n.cmp.knee.value=6;n.dcol.type='lowpass';n.dcol.frequency.value=4200;n.flt.Q.value=.7;
 bus[k].connect(n.flt);n.flt.connect(n.cmp);n.cmp.connect(n.mk);n.mk.connect(n.dirt);n.dirt.connect(n.pan);n.pan.connect(n.duck);n.duck.connect(master);
 n.duck.connect(n.dsend);n.dsend.connect(n.dl);n.dl.connect(n.dcol);n.dcol.connect(n.fb);n.fb.connect(n.dl);n.dcol.connect(master);
 n.duck.connect(n.rsend);n.rsend.connect(vsend)}
const fxOf=k=>Object.assign({},FXD,S.fx&&S.fx[k]);
// one knob for the filter: left of centre darkens (low-pass), right of centre thins (high-pass)
const fltHz=x=>x<0?18000*Math.pow(2,x*7):20*Math.pow(2,x*9);
function fxApply(flat){const now=ctx.currentTime,set=(p,v)=>p.setTargetAtTime(v,now,.02);
 for(const k in FXN){const n=FXN[k],F=flat?FXD:fxOf(k);
  n.flt.type=F.flt>0?'highpass':'lowpass';set(n.flt.frequency,F.flt?fltHz(F.flt):20000);
  set(n.cmp.threshold,-F.cmp*32);set(n.cmp.ratio,1+F.cmp*7);set(n.mk.gain,1+F.cmp*.9);{const c=dirt(F.dirt||0);if(n.dirt.curve!==c&&n.dc!==c){n.dc=c;n.dirt.curve=c}}
  set(n.dsend.gain,F.dly*.8);set(n.dl.delayTime,Math.min(2,F.dt*60/S.bpm));set(n.fb.gain,Math.min(.85,F.fb));
  set(n.rsend.gain,F.rev*.9);if(n.pan.pan)set(n.pan.pan,F.pan||0)}}
// pump: every kick the studio plays dips the channels that have it, then lets them swell back
function duck(when){for(const k in FXN){if(k=='drums')continue;const sc=fxOf(k).sc;if(!sc)continue;const g=FXN[k].duck.gain;
 g.setValueAtTime(1,Math.max(ctx.currentTime,when-.004));g.linearRampToValueAtTime(1-sc*.85,when+.006);g.setTargetAtTime(1,when+.03,.06+sc*.09)}}
// RSOLO: the one part the headless render lets through, for stems (muting a lane instead would change the feel of the rest)
let RSOLO=null;const gate=k=>RSOLO==null||RSOLO==k?1:0;
function setBus(){for(const k in LANES){const L=S.lanes[k];bus[k].gain.value=L.mute?0:L.vol*gate(k)}bus.drums.gain.value=S.drumMute?0:(S.drumVol??1)*gate('drums');for(const k in bus)RSEND.get(bus[k]).gain.value=gate(k);vsend.gain.value=S.rev;fxApply()}
setBus();
function onset(b){const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.003)i++;return Math.max(0,i/b.sampleRate-.003)}
// ---------- sound files: each recording loads the first time a song, the open screen or a tap needs it
const NOTES={};
function notes(s){if(NOTES[s])return NOTES[s];const a=SETS[s][0];let o=a;
 if(a.length==3&&a[1]>a[0]&&a[2]<=12){o=[];for(let i=a[0];i<=a[1];i+=a[2])o.push(i)}return NOTES[s]=o}
const surl=(s,n)=>'s/'+s+'/'+n+'.mp3',durl=k=>'s/dr/'+k+'.mp3';
// Deep-sampled sets and drums: SETS[set][2] or DR[id][4] is {v:[lowest velocity of each layer, soft to hard], rr:takes per layer,
// f:folder to share, l:[folder layer numbers]}. Their files are <note>_<layer>_<take>.mp3 (drums: s/dr/<id>_<layer>_<take>.mp3).
// A note picks the layer played as hard as it is, then the next take in turn, so repeated notes never sound copy-pasted.
const sopt=s=>SETS[s][2]||null,dopt=k=>DR[k]&&DR[k][4]||null;
const deepUrl=(base,o,l,r)=>base+'_'+(o.l?o.l[l]:l+1)+'_'+r+'.mp3';
function deepFiles(base,o){const a=[];for(let l=0;l<(o.v?o.v.length:1);l++)for(let r=1;r<=(o.rr||1);r++)a.push(deepUrl(base,o,l,r));return a}
const RR={};
const layerAt=(o,v)=>{let l=0;if(o.v)o.v.forEach((lo,i)=>{if(v>=lo)l=i});return l};
function deepPick(base,o,vel){const l=layerAt(o,vel),n=o.rr||1;
 // the next take in turn, starting at a random one; a take not loaded yet is sent for, and falls back to any loaded file of this note
 let r=RR[base]=RR[base]==null?Math.floor(Math.random()*n):(RR[base]+1)%n;want(deepUrl(base,o,l,r+1));
 for(let k=0;k<n;k++){const b=take_(deepUrl(base,o,l,(r+k)%n+1));if(b)return b}
 for(const u of deepFiles(base,o))if(BUF[u])return take_(u);return null}
function plainPick(u){want(u);return take_(u)}
function noteBuf(s,n,vel){const o=sopt(s),b=o?deepPick('s/'+(o.f||s)+'/'+n,o,vel??90):plainPick(surl(s,n));
 if(!b&&!WANT[s]){WANT[s]=1;for(const q of notes(s))loadFile(rootFiles(s,q,90,90,1)[0],1.5).catch(()=>{})} // played before it was picked: the other notes follow
 return b}
function drumBuf(k,vel){const o=dopt(k);return o?deepPick('s/dr/'+k,o,vel??90):plainPick(durl(k))}
function setFiles(s){const o=sopt(s);return notes(s).flatMap(n=>o?deepFiles('s/'+(o.f||s)+'/'+n,o):[surl(s,n)])}
function instFiles(id){const I=INST[id];if(!I||!I.s)return[];return(I.vl?I.vl.map(x=>x[0]):[I.s]).flatMap(setFiles)}
function drumFiles(k){if(!has(DR,k)||k=='k808')return[];const o=dopt(k);return o?deepFiles('s/dr/'+k,o):[durl(k)]}
// a section can swap a track's sound for its own (sec[i].inst, e.g. {lead:'fiddle'}); tracks it leaves out play the song's sound
const secOwn=k=>{const x=S.sec&&S.sec[S.cur];return!!(x&&x.inst&&x.inst[k])};
function secInst(k,i){const x=S.sec&&S.sec[i??S.cur];return x&&x.inst&&x.inst[k]||S.lanes[k].inst}
function setSecInst(x,k,id){if(!x)return;if(id){x.inst=Object.assign({},x.inst,{[k]:id})}else if(x.inst){delete x.inst[k];if(!Object.keys(x.inst).length)delete x.inst}}
// every sound a song uses: the tracks' and any a section swaps in
// a section can also turn a track up or down for itself (sec[i].vol, e.g. {lead:.6, drums:1.3}): a level times the track's own volume
const SLV=['piano','bass','lead','drums'];
function secVol(k,i){const x=S.sec&&S.sec[i??S.cur];const g=x&&x.vol&&x.vol[k];return typeof g=='number'?g:1}
function setSecVol(x,k,g){if(!x)return;g=Math.round(Math.min(2,Math.max(0,+g||0))*100)/100;if(Math.abs(g-1)>.004){x.vol=Object.assign({},x.vol,{[k]:g})}else if(x.vol){delete x.vol[k];if(!Object.keys(x.vol).length)delete x.vol}}
// notes at a section's level go through a fixed gain into the track's channel (and a matching send into the room), so a note keeps its level as it rings on
const LVN=new Map();
function lvl(dest,g){if(g==null||g===1)return dest;let m=LVN.get(dest);if(!m)LVN.set(dest,m=new Map());let n=m.get(g);
 if(!n){n=ctx.createGain();n.gain.value=g;n.connect(dest);const sg=ctx.createGain();sg.gain.value=g;sg.connect(roomIn(dest));RSEND.set(n,sg);m.set(g,n)}return n}
function allInst(s){const u=new Set();for(const k in s.lanes)u.add(s.lanes[k].inst);for(const x of s.sec||[])if(x&&x.inst)for(const k in x.inst)u.add(x.inst[k]);return[...u]}
// the files a note or hit can pick when it is played between velocities a and b; one: just the first take of each layer
function pickFiles(base,o,a,b,one){const f=[];for(let l=layerAt(o,a),z=layerAt(o,b);l<=z;l++)for(let r=1;r<=(one?1:o.rr||1);r++)f.push(deepUrl(base,o,l,r));return f}
function rootFiles(set,n,a,b,one){const o=sopt(set);return o?pickFiles('s/'+(o.f||set)+'/'+n,o,a,b,one):[surl(set,n)]}
function noteFiles(id,p,a,b,one){const I=INST[id];if(!I||!I.s)return[];
 const at=v=>{let i=-1;I.vl.forEach((x,j)=>{if(v>=x[1])i=j});return i},sets=I.vl?[...new Set([...(at(a)<0?[I.s]:[]),...I.vl.slice(Math.max(0,at(a)),at(b)+1).map(x=>x[0])])]:[I.s];
 // the same nearest recording sampVoice() picks, for the note and for each note layered on it
 return sets.flatMap(set=>[0,...((I.fx&&I.fx.lay)||[]).map(x=>x[0])].flatMap(d=>{const R=notes(set);let r=R[0];for(const x of R)if(Math.abs(x-p-d)<Math.abs(r-p-d))r=x;return rootFiles(set,r,a,b,one)}))}
function hitFiles(k,a,b,one){if(!has(DR,k)||k=='k808')return[];const o=dopt(k);return o?pickFiles('s/dr/'+k,o,a,b,one):[durl(k)]}
// every recording a song can play, and no others: a piano has hundreds of megabytes of them, and most songs touch a few notes.
// Feel moves how hard notes are played by up to 1.75 x the style's v (see hum), so the layers it can reach come too
function songFiles(s){s=s||S;const f=new Set(),done=new Set(),fv=(FEELS[s.fs]||FEELS.straight).v||8,m=fin(s.feel)&&s.feel>0?Math.ceil(Math.min(1,s.feel)*2*fv*1.75)+1:0;
 const add=(fn,id,v,p)=>{v=v>=0?+v:90;const key=id+' '+p+' '+v;if(done.has(key))return;done.add(key);const a=Math.max(1,v-m),b=Math.min(127,v+m);for(const u of p==null?fn(id,a,b):fn(id,p,a,b))f.add(u)};
 for(const x of [{notes:Object.fromEntries(Object.keys(s.lanes).map(k=>[k,s.lanes[k].notes])),hits:s.hits,inst:s.sec&&s.sec[s.cur]&&s.sec[s.cur].inst},...(s.sec||[])]){
  for(const k in s.lanes)for(const n of x.notes&&x.notes[k]||[])add(noteFiles,x.inst&&x.inst[k]||s.lanes[k].inst,n.v,n.p);
  for(const h of x.hits||[])if(s.drumRows.includes(h.k))add(hitFiles,h.k,h.v)}
 for(const k in s.poly||{})if(s.drumRows.includes(k)){add(hitFiles,k,94);add(hitFiles,k,72)}
 return[...f]}
// one take of what a tap on the open screen would sound: the drum rows, or the notes of the track being edited
function tapFiles(k){return[...new Set(k?Array.from({length:LANES[k].hi-LANES[k].lo+1},(_,i)=>noteFiles(secInst(k),LANES[k].lo+i,90,90,1)).flat():S.drumRows.flatMap(d=>[...hitFiles(d,hitVel,hitVel,1),...hitFiles(d,90,90,1)]))]}
const screenFiles=()=>tapFiles(view_=='studio'&&LANES[tab]?tab:null);
// loads run a few at a time, the most wanted first (w: 0 a tap is waiting, 1 the song, 2 the open screen)
const PEND={},FAILED={};let Q=[],busy=0;
function loadFile(u,w=0){if(BUF[u])return Promise.resolve(BUF[u]);let j=PEND[u];if(j){j.w=Math.min(j.w,w);return j.p}
 j=PEND[u]={u,w};j.p=new Promise((ok,no)=>{j.ok=ok;j.no=no});j.p.catch(()=>{});Q.push(j);pump();return j.p}
function pump(){while(busy<8&&Q.length){let j=Q[0];for(const x of Q)if(x.w<j.w)j=x;Q.splice(Q.indexOf(j),1);busy++;fetchBuf(j).finally(()=>{busy--;pump()})}}
async function fetchBuf(j){const u=j.u;try{const r=await fetch(u);if(!r.ok)throw 0;const ab=await r.arrayBuffer();const b=await new Promise((res,rej)=>ctx.decodeAudioData(ab,res,rej));
  OFF.set(b,onset(b));BUF[u]=b;delete FAILED[u];USED.set(u,b.length*b.numberOfChannels*4);MEM+=USED.get(u);if(MEM>MEMCAP&&!trimT)trimT=setTimeout(trim,200);j.ok(b)}
 catch(e){console.warn('sound',u);FAILED[u]=Date.now();j.no(e)}finally{if(PEND[u]===j)delete PEND[u]}}
// a note picked this file and it is not here: send for it, so the next one has it (one that failed is left alone for a while)
function want(u){if(!BUF[u]&&!(Date.now()-FAILED[u]<1e4))loadFile(u).catch(()=>{})}
// ---------- memory: a decoded recording is some 20 times the size of its file, and a phone closes a page that holds too many. Past the cap, the ones
// unused for longest go; their files stay in the browser's cache. A note already sounding keeps its own hold on its recording.
// Never dropped: what this song, the open screen, one step of Undo or Redo, or a load still under way needs. Older undo steps go last, and load again if you go back
const USED=new Map(),HOLD=new Map(),WANT={},MEMCAP=128*1048576;let MEM=0,trimT=0;
function take_(u){const b=BUF[u];if(b&&USED.has(u)){const n=USED.get(u);USED.delete(u);USED.set(u,n)}return b}
let HF=new Map();function histFiles(a){const m=new Map();for(const h of a)m.set(h,HF.get(h)||songFiles(JSON.parse(h)));return m}
function trim(){trimT=0;if(MEM<=MEMCAP)return;const near=[hist[hist.length-1],redoH[redoH.length-1]].filter(Boolean),keep=new Set([...songFiles(),...screenFiles()]);HF=histFiles([...new Set([...hist,...redoH])]);
 for(const h of near)for(const u of HF.get(h))keep.add(u);
 const old=new Set([...HF.values()].flat());
 for(const last of [false,true])for(const[u,n] of [...USED]){if(MEM<=MEMCAP*.9)return;if(keep.has(u)||HOLD.has(u)||!last&&old.has(u))continue;delete BUF[u];USED.delete(u);MEM-=n;for(const k in WANT)delete WANT[k]}}
// resolves to how many files failed. Counts as a change, so notes already laid down without these sounds are laid again with them
function ensure(list,prog,w=1){let done=0;for(const u of list)HOLD.set(u,(HOLD.get(u)||0)+1);
 return Promise.allSettled(list.map(u=>loadFile(u,w).finally(()=>{done++;if(prog)prog(done,list.length)}))).then(r=>{for(const u of list){take_(u);const n=HOLD.get(u)-1;n?HOLD.set(u,n):HOLD.delete(u)}if(MEM>MEMCAP&&!trimT)trimT=setTimeout(trim,200);EDITS++;return r.filter(x=>x.status=='rejected').length})}
const ready=prog=>ensure(songFiles().filter(u=>!BUF[u]),prog);
const isReady=()=>songFiles().every(u=>BUF[u]);
// after a change: this song's sounds, then the open screen's; what an earlier screen was still waiting for is let go
let booted=false,bgT;function bgLoad(){clearTimeout(bgT);if(booted)bgT=setTimeout(()=>{if(!isReady())ready();const f=new Set(screenFiles());Q=Q.filter(j=>j.w<2||f.has(j.u)||(delete PEND[j.u],false));for(const u of f)loadFile(u,2).catch(()=>{})},60)}
// js/boot.js calls this once every file is in: the title page is already in use while the sounds arrive
async function loadAll(){booted=true;
 const list=[...new Set([...songFiles(),...screenFiles()])],tot=list.length;
 const fail=await ensure(list,(d,t)=>{$('#loadTxt').textContent='Loading sounds '+d+' of '+t;$('#loadBar').style.width=(d/t*100)+'%'});
 if(!fail){$('#load').remove();return}
 const L=$('#load');L.classList.add('off');L.innerHTML=`<img src="art/empty/offline.webp" alt="" onerror="this.remove()"><span>${fail==tot?'The sounds could not load.':fail+' of '+tot+' sounds could not load.'} Check your connection, then reload.</span><button class="btn" id="reload">Reload</button>`;
 $('#reload').onclick=()=>location.reload()}
function voice(buf,when,rate,gain,dur,dest,rel,send){
 if(!buf)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;s.playbackRate.value=rate;
 g.gain.setValueAtTime(gain,when);s.connect(g);g.connect(dest);
 if(send){const sg=ctx.createGain();sg.gain.value=send;g.connect(sg);sg.connect(roomIn(dest))}
 const off=OFF.get(buf)||0;
 if(dur!=null){g.gain.setTargetAtTime(0,when+dur,rel/3);s.start(when,off);s.stop(when+dur+rel*3+.05)}else s.start(when,off)}

// ---------- the voice engine: startVoice() starts one note and gives back stop(t) for its release.
// Sampled instruments pick the nearest recorded note and retune it (and pull it into tune by the
// cents in SETS); synth instruments are built from oscillators, drawbars or FM pairs.
const CURVE={},WAVES={};let NOISE=null;
function curve(k){k=Math.round(k*10)/10;if(CURVE[k])return CURVE[k];const n=2048,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(k*x)/Math.tanh(k)}return CURVE[k]=c}
function folder(k){const q='f'+k;if(!CURVE[q]){const n=2048,c=CURVE[q]=new Float32Array(n);for(let i=0;i<n;i++)c[i]=Math.sin(k*(i/(n-1)*2-1)+.35)-Math.sin(.35)}const w=ctx.createWaveShaper();w.curve=CURVE[q];w.oversample='2x';return w}
function drive(k){const w=ctx.createWaveShaper();w.curve=curve(k);w.oversample='2x';return w}
function pwave(t){if(WAVES[t])return WAVES[t];const d={p40:.4,p25:.25,p12:.125}[t],n=64,re=new Float32Array(n),im=new Float32Array(n);
 for(let i=1;i<n;i++)re[i]=2/(i*Math.PI)*Math.sin(i*Math.PI*d);return WAVES[t]=ctx.createPeriodicWave(re,im)}
// tonewheel drawbars: 16' 5 1/3' 8' 4' 2 2/3' 2' 1 3/5' 1 1/3' 1' are harmonics 1 3 2 4 6 8 10 12 16 of the 16' pitch; each drawbar step is about 3 dB
function orgWave(b){const key='o'+b.join('');if(WAVES[key])return WAVES[key];const H=[1,3,2,4,6,8,10,12,16],re=new Float32Array(17),im=new Float32Array(17);
 b.forEach((v,i)=>{if(v)im[H[i]]+=Math.pow(2,(v-8)/2)});return WAVES[key]=ctx.createPeriodicWave(re,im)}
function noise(){if(NOISE)return NOISE;const n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NOISE=b}
const OSC={saw:'sawtooth',square:'square',sine:'sine',tri:'triangle'};
// a voice keeps its sources so stop() can end them all
function V(when){return{when,src:[],add(n){this.src.push(n);return n},end(t){for(const s of this.src)try{s.stop(t)}catch(e){}}}}
function lfo(v,rate,depth,param,when){const o=v.add(ctx.createOscillator()),g=ctx.createGain();o.frequency.value=rate;g.gain.value=depth;o.connect(g);g.connect(param);o.start(when);return g}
// tremolo (gain) or auto-pan; returns the node to connect into and the node it comes out of
function trem(v,T,when){if(T[2]&&ctx.createStereoPanner){const p=ctx.createStereoPanner();lfo(v,T[0],T[1]*.8,p.pan,when);return[p,p]}
 const g=ctx.createGain();g.gain.value=1-T[1]/2;lfo(v,T[0],T[1]/2,g.gain,when);return[g,g]}
function outTo(node,dest,send){node.connect(dest);if(send){const sg=ctx.createGain();sg.gain.value=send;node.connect(sg);sg.connect(roomIn(dest))}}
function startVoice(id,p,when,v,dest,lg){const vg=Math.pow(v/100,1.4);
 if(USER[id])return userVoice(USER[id],p,when,vg,dest);
 const I=INST[id]||INST.piano;
 if(I.y&&I.y.k=='808')return bass808(I,p,when,vg,dest,lg);
 return I.y?synVoice(I,p,when,vg,dest):sampVoice(I,p,when,vg,dest,lg,v)}
function userVoice(u,p,when,vg,dest){const v=V(when),s=v.add(ctx.createBufferSource()),g=ctx.createGain();s.buffer=u.buf;
 g.gain.setValueAtTime(vg*.9,when);s.connect(g);outTo(g,dest,.2);
 // a chop kit: each key plays the next slice at its own pitch, C = slice 1, C sharp = slice 2 ...
 if(u.cuts&&u.cuts.length){const n=u.cuts.length,[a,b]=u.cuts[((p-u.root)%n+n)%n];s.start(when,a);g.gain.setTargetAtTime(0,when+Math.max(.005,b-a-.012),.004);s.stop(when+b-a+.05)}
 else{s.playbackRate.value=Math.pow(2,(p-u.root)/12);s.start(when,OFF.get(u.buf)||0)}
 return t=>{t=Math.max(t??ctx.currentTime,when);g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.08/3);v.end(t+.3)}}
// lg: a slurred note. It skips the sample's attack and fades in, so a wind or string line sounds joined up.
// vl: velocity layers [[set, lowest velocity], ...] soft to hard. The note picks the recording played
// as hard as it is, so loud notes get a brighter hammer, not just more volume; the gain then only shades within a layer.
function sampVoice(I,p,when,vg,dest,lg,vel){let set=I.s;
 if(I.vl){vel=vel??100;for(const[s,lo] of I.vl)if(vel>=lo)set=s;vg=Math.pow(vel/100,.5)}
 const fx=I.fx||{},R=notes(set),C=SETS[set][1],v=V(when),rel=I.r||.2;
 const pick=q=>{let r=R[0];for(const x of R)if(Math.abs(x-q)<Math.abs(r-q))r=x;return r};
 const inp=ctx.createGain(),g=ctx.createGain();let at=inp;
 if(fx.dr){const w=drive(fx.dr);at.connect(w);at=w}
 if(fx.lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=fx.lp;f.Q.value=.5;at.connect(f);at=f}
 if(fx.hp){const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=fx.hp;at.connect(f);at=f}
 at.connect(g);let out=g;if(fx.tr){const[a,b]=trem(v,fx.tr,when);g.connect(a);out=b}
 const peak=vg*(I.g||1)/(fx.dr?Math.min(2.5,1+fx.dr*.25):1);
 const fin_=lg?.03:fx.at;if(fin_){g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(peak,when+fin_)}else g.gain.setValueAtTime(peak,when);
 let longest=0;
 for(const[semi,cents,lv] of [[0,0,1]].concat(fx.lay||[])){const q=p+semi,root=pick(q),buf=noteBuf(set,root,vel);if(!buf)continue;
  const s=v.add(ctx.createBufferSource()),sg=ctx.createGain(),rate=Math.pow(2,(q-root)/12+(cents-(C[root]||0))/1200);s.buffer=buf;s.playbackRate.value=rate;
  sg.gain.value=lv;s.connect(sg);sg.connect(inp);if(fx.vib)lfo(v,fx.vib[0],rate*(Math.pow(2,fx.vib[1]/1200)-1),s.playbackRate,when);
  s.start(when,(OFF.get(buf)||0)+(lg?Math.min(.08,buf.duration*.1):0));longest=Math.max(longest,buf.duration/rate)}
 if(!longest)return null;
 outTo(out,dest,I.v);v.end(when+longest+.1);
 return t=>{t=Math.max(t??ctx.currentTime,when+(fx.at||0)+.003);g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,rel/3);v.end(t+rel*3+.05)}}
// drones (Y.drn: [[midi, level, cents], ...]): real bagpipes never stop droning between notes, so a part played on them keeps one
// set of drones per channel, started by its first note and held until a moment after its last (Y.drh seconds), not one per note
const DRN=new Map();
function drone(I,dest,when,end){const Y=I.y,hold=Y.drh||.9,lv=Y.drv||.4;let d=DRN.get(dest);
 if(!d||when>d.until-.02||ctx.currentTime>d.fade-.02){
  const f=ctx.createBiquadFilter(),g=ctx.createGain(),post=ctx.createGain();f.type='lowpass';f.frequency.value=Y.drf||1600;f.Q.value=.7;
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(lv,when+.18);f.connect(g);g.connect(post);post.gain.value=I.g||1;outTo(post,dest,I.v);
  const os=Y.drn.map(([p,l,c])=>{const o=ctx.createOscillator(),og=ctx.createGain();o.type='sawtooth';o.frequency.value=440*Math.pow(2,(p-69)/12);o.detune.value=c||0;og.gain.value=l;o.connect(og);og.connect(f);o.start(when);return o});
  d={g,os,until:0,fade:Infinity};DRN.set(dest,d)}
 const u=Math.max(d.until,end+hold);if(u===d.until)return;
 if(isFinite(d.fade))d.g.gain.cancelScheduledValues(d.fade);
 d.until=u;d.fade=u;d.g.gain.setTargetAtTime(0,u,.08);for(const o of d.os)try{o.stop(u+.8)}catch(e){}}
// the 808 as a bass: every note is the 808 kick retuned, shaped by the same Depth, Decay and Punch (S.k808). A slurred note (lg) slides
// up or down from the note before it and doesn't strike again. The filthy ones add: re, a second saw that many cents away (a reese);
// fold, a folder the note is pushed into and sinks out of, so it snarls and then clears; chew, a filter that bites shut and opens again once a note, that many octaves (never a steady wobble);
// sub, a clean sine under it all, with everything below hp taken out of the dirt so the two never fight. Punch drives it, which adds the overtones a phone's speaker can play
const LAST8=new Map();
function bass808(I,p,when,vg,dest,lg){const Y=I.y,P=Object.assign({},DEF808,S.k808||{}),hz=q=>440*Math.pow(2,(q-69)/12),f=hz(p),v=V(when),o=v.add(ctx.createOscillator()),amp=ctx.createGain(),w=Y.fold?folder(Y.fold):drive(Y.dr||1.2+P.punch*4),osc=[o];
 const was=(LAST8.get(dest)||[]).filter(x=>x[0]>when-8&&x[0]<ctx.currentTime+8),prev=was.filter(x=>x[0]<when-.01).sort((a,b)=>b[0]-a[0])[0];LAST8.set(dest,was.filter(x=>Math.abs(x[0]-when)>.01).concat([[when,p]]).slice(-24));
 const gl=lg&&prev&&prev[1]!==p,from=gl?hz(prev[1]):f*(1+P.depth*3.5),t1=when+(gl?.085:.025+P.depth*.05);o.type=Y.w||'sine';let at=o;
 if(Y.re){const b=v.add(ctx.createOscillator()),m=ctx.createGain();b.type=o.type;b.detune.value=Y.re;o.detune.value=-Y.re;m.gain.value=.5;o.connect(m);b.connect(m);osc.push(b);at=m}
 if(Y.sub){const b=v.add(ctx.createOscillator()),m=ctx.createGain();m.gain.value=Y.sub;b.connect(m);m.connect(amp);osc.push(b)}
 for(const x of osc){x.frequency.setValueAtTime(from,when);x.frequency.exponentialRampToValueAtTime(f,t1)}
 if(Y.lp){const l=ctx.createBiquadFilter();l.type='lowpass';l.Q.value=.8;l.frequency.setValueAtTime(from*Y.lp,when);l.frequency.exponentialRampToValueAtTime(f*Y.lp,t1);if(Y.q)l.Q.value=Y.q;if(Y.chew){const d=l.detune,c=Y.chew*1200;d.setValueAtTime(c,when);d.setTargetAtTime(-c,when+.01,.05);d.setTargetAtTime(c*.4,when+.2,.14)}at.connect(l);at=l}
 if(Y.fold){const m=ctx.createGain();m.gain.setValueAtTime(1,when);m.gain.setTargetAtTime(.22,when+.02,Math.min(.5,P.decay*.4));at.connect(m);at=m}
 at.connect(w);at=w;if(Y.hp){const h=ctx.createBiquadFilter();h.type='highpass';h.frequency.value=Y.hp;at.connect(h);at=h}if(Y.top){const l=ctx.createBiquadFilter();l.type='lowpass';l.frequency.value=Y.top;at.connect(l);at=l}at.connect(amp);const pk=vg*(I.g||1);
 amp.gain.setValueAtTime(0,when);amp.gain.linearRampToValueAtTime(pk,when+(lg&&prev?.012:.003));amp.gain.setTargetAtTime(0,when+.05,P.decay*.55);
 outTo(amp,dest,I.v);for(const x of osc)x.start(when);v.end(when+.1+P.decay*4);
 if(P.punch>.02&&!(lg&&prev)){const s=v.add(ctx.createBufferSource()),h=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise();h.type='highpass';h.frequency.value=1500;g.gain.setValueAtTime(P.punch*pk*.35,when);g.gain.setTargetAtTime(0,when,.004);s.connect(h);h.connect(g);g.connect(dest);s.start(when,.2);s.stop(when+.04)}
 return t=>{t=Math.max(t??ctx.currentTime,when+.02);const k=when+.05,lv=t<=k?pk:pk*Math.exp(-(t-k)/(P.decay*.55));amp.gain.cancelScheduledValues(t);amp.gain.setValueAtTime(lv,t);amp.gain.setTargetAtTime(0,t,.012);v.end(t+.12)}}
function synVoice(I,p,when,vg,dest){const Y=I.y,f=440*Math.pow(2,(p-69)/12),E=Y.e||[.005,.1,.8,.1],v=V(when);
 const inp=ctx.createGain(),amp=ctx.createGain(),post=ctx.createGain();let at=inp;
 // filter or vowel formants
 if(Y.fo){const sum=ctx.createGain();for(const[hz,q,lv] of Y.fo){const b=ctx.createBiquadFilter(),bg=ctx.createGain();b.type='bandpass';b.frequency.value=hz;b.Q.value=q;bg.gain.value=lv*q/4;inp.connect(b);b.connect(bg);bg.connect(sum)}at=sum}
 if(Y.f){const[ty,cut,q,oct,dec,kt,att]=Y.f,fl=ctx.createBiquadFilter(),base=Math.min(16000,cut*Math.pow(f/261.6,kt||0));fl.type=ty;fl.Q.value=q;
  if(oct){const top=Math.min(18000,base*Math.pow(2,oct));if(att){fl.frequency.setValueAtTime(base,when);fl.frequency.linearRampToValueAtTime(top,when+att)}else fl.frequency.setValueAtTime(top,when);
   fl.frequency.setTargetAtTime(base,when+(att||0),dec/3)}else fl.frequency.setValueAtTime(base,when);
  if(Y.fl)lfo(v,Y.fl[0],Y.fl[1]*1200,fl.detune,when);at.connect(fl);at=fl}
 at.connect(amp);let out=amp;
 if(Y.les){const tg=ctx.createGain();tg.gain.value=1-Y.les[1]/2;lfo(v,Y.les[0],Y.les[1]/2,tg.gain,when);out.connect(tg);out=tg}
 if(Y.dr){const w=drive(Y.dr);out.connect(w);out=w}
 if(Y.tr){const[a,b]=trem(v,Y.tr,when);out.connect(a);out=b}
 out.connect(post);post.gain.value=I.g||1;outTo(post,dest,I.v);
 // amp envelope
 amp.gain.setValueAtTime(0,when);amp.gain.linearRampToValueAtTime(vg,when+E[0]);amp.gain.setTargetAtTime(vg*E[2],when+E[0],E[1]/3);
 const osc=(type,fr,lv,cents)=>{const o=v.add(ctx.createOscillator());if(OSC[type])o.type=OSC[type];else o.setPeriodicWave(pwave(type));
  if(Y.pd){o.frequency.setValueAtTime(fr*Math.pow(2,Y.pd[0]/12),when);o.frequency.exponentialRampToValueAtTime(fr,when+Y.pd[1])}else o.frequency.setValueAtTime(fr,when);
  o.detune.value=cents||0;const g=ctx.createGain();g.gain.value=lv;o.connect(g);g.connect(inp);o.start(when);return o};
 const dets=[];
 if(Y.k=='sub')for(const[w,semi,c,lv] of Y.o||[])dets.push(osc(w,f*Math.pow(2,semi/12),lv,c));
 if(Y.k=='org'){const o=v.add(ctx.createOscillator());o.setPeriodicWave(orgWave(Y.bars));o.frequency.setValueAtTime(f/2,when);const g=ctx.createGain();g.gain.value=.5;o.connect(g);g.connect(inp);o.start(when);dets.push(o);
  if(Y.perc){const[h,dc,lv]=Y.perc,po=v.add(ctx.createOscillator()),pg=ctx.createGain();po.frequency.value=f*h;pg.gain.setValueAtTime(lv*.5,when);pg.gain.setTargetAtTime(0,when,dc/3);po.connect(pg);pg.connect(inp);po.start(when)}
  if(Y.les)for(const o of dets)lfo(v,Y.les[0]*1.07,9,o.detune,when)}
 if(Y.k=='fm')for(const[cr,mr,ix,idc,lv,isus] of Y.p){const c=v.add(ctx.createOscillator()),m=v.add(ctx.createOscillator()),mg=ctx.createGain(),cg=ctx.createGain();
  c.frequency.value=f*cr;m.frequency.value=f*mr;const dev=ix*f*mr;mg.gain.setValueAtTime(dev,when);if(idc)mg.gain.setTargetAtTime(dev*(isus||0),when,idc/3);
  m.connect(mg);mg.connect(c.frequency);cg.gain.value=lv*.5;c.connect(cg);cg.connect(inp);c.start(when);m.start(when);dets.push(c)}
 if(Y.vib){const[r,c,d]=Y.vib;for(const o of dets){const g=lfo(v,r,0,o.detune,when);g.gain.setValueAtTime(0,when+(d||0));g.gain.linearRampToValueAtTime(c,when+(d||0)+.35)}}
 if(Y.n){const[lv,q]=Y.n,s=v.add(ctx.createBufferSource()),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise();s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.value=lv*Math.sqrt(q)*.5;s.connect(b);b.connect(g);g.connect(inp);s.start(when,Math.random()*1.5)}
 if(Y.click){const s=v.add(ctx.createBufferSource()),h=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise();h.type='highpass';h.frequency.value=1500;g.gain.setValueAtTime(Y.click*vg,when);g.gain.setTargetAtTime(0,when,.004);s.connect(h);h.connect(g);g.connect(post);s.start(when,Math.random());s.stop(when+.05)}
 const rel=E[3];
 if(Y.drn)drone(I,dest,when,when+.4);
 return t=>{t=Math.max(t??ctx.currentTime,when+E[0]+.003);if(Y.drn)drone(I,dest,when,t);amp.gain.cancelScheduledValues(t);amp.gain.setTargetAtTime(0,t,rel/3);v.end(t+rel*4+.05)}}
// slurs: in a sustained tune (winds, brass, strings) each note of a phrase runs into the next and skips its attack, so the
// line sings instead of re-tonguing every note. A rest of more than a sixteenth, a leap past a fifth or a repeated note starts a new phrase.
const SLURF={winds:1,brass:1,strings:1};
function legato(notes,inst){const I=INST[inst];if(!I||!SLURF[I.f]||!Array.isArray(notes))return notes;
 const a=notes.slice().sort((x,y)=>x.t-y.t||y.p-x.p).filter((n,i,A)=>!i||Math.abs(n.t-A[i-1].t)>1e-6); // one line: the top note
 for(let i=0;i<a.length-1;i++){const n=a[i],m=a[i+1],gap=m.t-(n.t+n.d),step=Math.abs(m.p-n.p);
  if(gap<=Math.max(.26,(m.t-n.t)*.3)&&step>=1&&step<=7&&m.t-n.t<=2){n.d=Math.round((m.t-n.t+.04)*1e4)/1e4;m.lg=1}}
 return a}
// the studio's own notes are kept in RING until they end, so Stop can let go of a long one instead of leaving it to ring on
let RING=[];
function playNote(inst,p,when,dur,v,dest,lg){const st=startVoice(inst,p,when,v,dest,lg);if(!st)return;st(when+dur);if(AHD_){if(RING.length>50)RING=RING.filter(x=>x[1]>ctx.currentTime);RING.push([st,when+dur,when])}}
function letGo(){const now=ctx.currentTime;for(const[st,end,w] of RING)if(w<=now&&end>now)st(now);RING=[];
 for(const d of DRN.values())if(d.fade>now){d.g.gain.cancelScheduledValues(now);d.g.gain.setTargetAtTime(0,now,.08);for(const o of d.os)try{o.stop(now+.8)}catch(e){}}DRN.clear()}
// each drum sits where it would on a real kit, seen from the audience: hats to the right, ride and floor tom to the left
const DPAN={chh:.32,ohh:.32,pedal:.28,hat:.32,ride:-.34,bell:-.34,crash:-.3,tomhi:.22,tom:-.12,tomlo:-.3,perc:.4,rim:.06,clap:.08},DPN={};
function dpan(r){const x=DPAN[r];if(!x||!ctx.createStereoPanner)return bus.drums;if(!DPN[r]){const p=DPN[r]=ctx.createStereoPanner();p.pan.value=x;p.connect(bus.drums)}return DPN[r]}
function playDrum(k,when,v,g){const vg=Math.pow(v/100,1.2)*(g??1);
 if(k=='k808'){kick808(when,vg);return}
 if(USER[k]){voice(USER[k].buf,when,1,vg*.9,null,bus.drums,0,.15);return}
 const d=DR[k],r=d&&d[2],o=dopt(k);
 // stereo drums were mixed from close and overhead mics with the kit already spread, so they skip the panner
 voice(drumBuf(k,v),when,1,vg*(d?d[1]:.5)*1.6,null,o&&o.st?bus.drums:dpan(r),0,r=='ride'||r=='bell'||r=='crash'?.22:r=='fx'?.3:r=='kick'||r=='boom'?.04:.12)}
// the 808 pads: what the player taps goes out on a channel of its own, so the delay is on them and not on the loop. It goes straight
// to the speaker through a soft clip: the master compressor and limiter each look 6 ms ahead, which is 12 ms of lag under a finger
let YOU=null;
function you(){if(YOU)return YOU;const g=ctx.createGain(),r=ctx.createGain(),s=ctx.createGain(),d=ctx.createDelay(2),f=ctx.createGain(),c=ctx.createBiquadFilter();
 g.channelCount=2;g.channelCountMode='explicit';c.type='lowpass';c.frequency.value=3200;s.gain.value=0;f.gain.value=.42;r.connect(vsend);RSEND.set(g,r);
 const w=ctx.createWaveShaper(),q=new Float32Array(2049);for(let i=0;i<2049;i++)q[i]=.8*Math.tanh(1.35*(i/1024-1)*2);w.curve=q;const h=ctx.createGain();h.gain.value=.5;
 g.connect(h);h.connect(w);w.connect(out);if(rec)w.connect(rec);g.connect(s);s.connect(d);d.connect(c);c.connect(master);c.connect(f);f.connect(d);return YOU={g,s,d,w}}
function youDelay(level,beats){const y=you(),t=ctx.currentTime;y.s.gain.setTargetAtTime(level,t,.02);y.d.delayTime.setTargetAtTime(Math.min(2,beats*60/S.bpm),t,.02)}
function youDrum(k,v,when){const d=DR[k],b=drumBuf(k,v);if(b)voice(b,when||ctx.currentTime,1,Math.pow(v/100,1.2)*d[1]*1.6,null,you().g,0,.1)}
// tap to hear a drum: loads it first if it has not been used yet
function hearDrum(k,v){unlock();const f=hitFiles(k,v||90,v||90,1);if(f.some(u=>!BUF[u])){ensure(f).then(()=>playDrum(k,ctx.currentTime+.01,v||90));return}playDrum(k,ctx.currentTime+.01,v||90)}
const SHAPE={};
function shaper(dr){const k=Math.round(dr*20);if(SHAPE[k])return SHAPE[k];const n=1024,c=new Float32Array(n),a=1+k*1.2;for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(a*x)/Math.tanh(a)}const w=ctx.createWaveShaper();w.curve=c;w.connect(bus.drums);return SHAPE[k]=w}
function kick808(when,vg){const P=Object.assign({},DEF808,S.k808||{}),f0=P.pitch,top=f0*(1+P.depth*7),sw=.03+P.depth*.07;
 const o=ctx.createOscillator(),g=ctx.createGain(),out=shaper(P.punch);o.type='sine';
 o.frequency.setValueAtTime(top,when);o.frequency.exponentialRampToValueAtTime(f0,when+sw);
 g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(vg*1.15,when+.003);g.gain.setTargetAtTime(0,when+.02,P.decay/4);
 o.connect(g);g.connect(out);o.start(when);o.stop(when+P.decay*1.8+.15);
 if(P.punch>.02){const n=Math.floor(ctx.sampleRate*.012),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,4);
  const s=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),cg=ctx.createGain();s.buffer=b;hp.type='highpass';hp.frequency.value=1800;cg.gain.value=vg*P.punch*.5;s.connect(hp);hp.connect(cg);cg.connect(bus.drums);s.start(when)}}
function clickAt(when,acc,out){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=acc==2?1760:acc?1400:1100;g.gain.setValueAtTime(acc?.35:.2,when);g.gain.exponentialRampToValueAtTime(.001,when+.05);o.connect(g);g.connect(out||master);o.start(when);o.stop(when+.06)}
// iPhones keep the mic shut while the page is set to 'playback', so switch over while something listens and back again after
let sessWas='playback';
function micMode(on){const a=navigator.audioSession;if(on===!!window.cadenceMicOn)return;window.cadenceMicOn=on;if(!a)return;try{if(on){sessWas=a.type;a.type='play-and-record'}else a.type=sessWas}catch(e){}}
let unlocked=false,quietEl=null; // quietEl: the one <audio> element. Safari lets an element play later on only if it first played inside a tap, so the lock screen's silent loop (js/play.js) reuses this one
// a call or Siri takes the sound away, and an iPhone does not always give it back by itself: any tap asks for it again
const wake=()=>ctx.state==='running'?Promise.resolve():ctx.resume().catch(()=>{});
for(const t of ['pointerup','click'])addEventListener(t,()=>{if(unlocked&&ctx.state!=='running'&&ctx.state!=='closed')wake()},true);
// Safari leaves resume() waiting for as long as something else holds the sound, so don't wait for ever. False: there is no sound to be had now
async function soundOn(){unlock();if(ctx.state!=='running')await Promise.race([wake(),new Promise(z=>setTimeout(z,3000))]);return ctx.state==='running'}
const NOSOUND='The phone is using its sound for something else, such as a call. Try again after it.';
function unlock(){wake();if(unlocked)return;unlocked=true;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 try{const n=800,b=new ArrayBuffer(44+n),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);for(let i=0;i<n;i++)v.setUint8(44+i,128);const a=quietEl=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.play().catch(()=>{})}catch(e){}}
