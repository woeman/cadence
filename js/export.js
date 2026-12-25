// Cadence: export as WAV or MP3.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- bounce to audio: everything runs master > comp > ctx.destination, and comp also feeds rec
let bLoops=2,bLast=null,bFmt='wav';
const BFMTS=[['wav','WAV'],['mp3','MP3'],['small','Small'],['video','Video']];
let bOut={msg:'#bmsg',link:'#blink'}; // where export messages and the finished file's link go
let saving=false,savAt=''; // from the tap to the finished file, and the screen it was tapped on
const savLeft=()=>view_!=savAt||document.hidden; // they left while it was still getting ready
const canPCM=()=>!!(window.AudioWorkletNode||ctx.createScriptProcessor);
function bounceUI(){const b=$('#bnc'),ok=bFmt=='small'?!!(rec&&window.MediaRecorder):bFmt=='video'?canVideo():canPCM(),m=$(bOut.msg),lk=$(bOut.link);
 if(b){b.disabled=!ok||!!bouncing;b.textContent=bouncing?'Recording…':'Save as '+(bFmt=='small'?'audio':bFmt=='video'?'video':bFmt.toUpperCase())}
 if(!ok&&m&&bOut.msg=='#bmsg')m.textContent=bFmt=='video'?'This browser cannot record video. Try Chrome, or save as MP3.':'This browser cannot record audio, so saving as audio is not available here.';
 const file=bLast&&bLast.blob&&window.File?new File([bLast.blob],bLast.fn,{type:bLast.blob.type}):null,sh=!!(file&&navigator.canShare&&navigator.canShare({files:[file]}));
 if(lk&&!(bouncing&&bouncing.keepLink))lk.innerHTML=bLast&&!bouncing?`<p class="hint" style="margin:6px 0 0">Saved ${esc(bLast.fn)}. If nothing downloaded: <a class="btn" href="${bLast.url}" download="${esc(bLast.fn)}">Download it</a>${sh?' <button class="btn mus" id="bShare">Share…</button>':''}</p>`:'';
 if(sh&&$('#bShare'))$('#bShare').onclick=()=>navigator.share({files:[file],title:bLast.fn}).catch(()=>{})}
// ---------- export as WAV or MP3: a tap after the master compressor hands back every sample while the song plays once
let TAP=null;
async function getTap(){if(TAP)return TAP;const sink=ctx.createGain();sink.gain.value=0;sink.connect(ctx.destination);const T={on:null};
 if(window.AudioWorkletNode&&ctx.audioWorklet){try{
  // the tap counts its own frames: Chrome sometimes gives two blocks in a row the same currentFrame, which left a 3 ms hole (a click) in the file
  const src='class T extends AudioWorkletProcessor{constructor(){super();this.f=-1}process(i){if(this.f<0)this.f=currentFrame;const c=i[0];if(c&&c.length){this.port.postMessage([this.f,c.map(x=>x.slice())]);this.f+=c[0].length}else this.f+=128;return true}}registerProcessor("cadence-tap",T)';
  const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));await ctx.audioWorklet.addModule(u);URL.revokeObjectURL(u);
  const n=new AudioWorkletNode(ctx,'cadence-tap',{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:'explicit'});
  n.port.onmessage=e=>{if(T.on)T.on(e.data[0],e.data[1])};lim.connect(n);n.connect(sink);return TAP=T}catch(e){}}
 if(!ctx.createScriptProcessor)return null;
 const n=ctx.createScriptProcessor(4096,2,2);n.onaudioprocess=e=>{if(!T.on)return;const b=e.inputBuffer;T.on(Math.round(e.playbackTime*ctx.sampleRate),[b.getChannelData(0).slice(),b.getChannelData(b.numberOfChannels>1?1:0).slice()])};
 lim.connect(n);n.connect(sink);return TAP=T}
// the tempo or form changed under a recording, so the end is no longer where it was
const cutOff=(L,n)=>!playing||Math.abs(plen()*spBeat()*n-L)>1e-6;
// let what was just playing ring out first, or its long notes and echoes land at the start of the file
async function hush(say){const a=ctx.createAnalyser(),d=new Float32Array(a.fftSize),t=Date.now();lim.connect(a);
 for(let q=0;q<4&&Date.now()-t<8000&&!savLeft();){if(playing)stop();a.getFloatTimeDomainData(d);if(d.some(x=>Math.abs(x)>.001)){q=0;say('Letting the last notes fade…')}else q++;await new Promise(z=>setTimeout(z,60))}
 lim.disconnect(a)}
function wavOf(L,R,sr){const n=L.length,b=new ArrayBuffer(44+n*4),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
 const s=x=>Math.max(-32768,Math.min(32767,Math.round(x*32767)));for(let i=0,o=44;i<n;i++,o+=4){v.setInt16(o,s(L[i]),true);v.setInt16(o+2,s(R[i]),true)}return new Blob([b],{type:'audio/wav'})}
let lameP=null;
function loadLame(){return lameP=lameP||new Promise((res,rej)=>{if(window.lamejs)return res(window.lamejs);const s=document.createElement('script');s.src='vendor/lame.min.js';s.onload=()=>window.lamejs?res(window.lamejs):rej(0);s.onerror=()=>{lameP=null;rej(0)};document.head.append(s)})}
async function mp3Of(L,R,sr,say){const lj=await loadLame(),enc=new lj.Mp3Encoder(2,sr,192),out=[],B=1152,i16=a=>{const o=new Int16Array(a.length);for(let i=0;i<a.length;i++)o[i]=Math.max(-32768,Math.min(32767,Math.round(a[i]*32767)));return o};
 const l=i16(L),r=i16(R);for(let i=0;i<l.length;i+=B){const m=enc.encodeBuffer(l.subarray(i,i+B),r.subarray(i,i+B));if(m.length)out.push(m);if(i%(B*400)==0){say('Making the MP3… '+Math.round(i/l.length*100)+'%');await new Promise(z=>setTimeout(z,0))}}
 const f=enc.flush();if(f.length)out.push(f);return new Blob(out,{type:'audio/mpeg'})}
async function bouncePCM(){const fmt=bFmt;const say=t=>{const e=$(bOut.msg);if(e)e.textContent=t};
 if(!isReady()){say('Loading sounds…');if(await ready()){say('Some sounds could not load. Check your connection, then try again.');return}}
 unlock();try{await ctx.resume()}catch(e){}if(playing)stop();
 const T=await getTap();if(!T){say('This browser cannot record audio, so saving as audio is not available here.');return}
 if(fmt=='mp3'){say('Getting the MP3 maker…');try{await loadLame()}catch(e){say('The MP3 maker could not load. Check your connection, or save as WAV.');return}}
 await hush(say);if(savLeft()){say('Stopped before the end, so nothing was saved.');return}
 const B=bouncing={},parts=[],sr=ctx.sampleRate,nl=bLoops,L=plen()*spBeat()*nl,base='cadence-'+(S.songPlay?'song-':'')+S.num+'-'+S.den+'-'+S.bpm+'bpm';
 T.on=(f,ch)=>parts.push([f,ch]);bounceUI();
 start();const ts=t0,pe=t0+L,endRec=pe+1.5;playUntil=pe;
 await new Promise(res=>{const step=()=>{const now=ctx.currentTime;if(now<pe&&cutOff(L,nl)){if(playing)stop();B.cancel=true;clearInterval(B.iv);res();return}
  if(now>=pe&&playing&&playUntil===pe)stop();if(now>=endRec+.15){clearInterval(B.iv);res();return}say('Recording… '+Math.ceil(endRec-now)+' s left')};B.iv=setInterval(step,100);step()});
 T.on=null;bouncing=null;playUntil=Infinity;
 if(B.cancel||!parts.length){bounceUI();say(B.cancel?'Stopped before the end, so nothing was saved.':'Nothing was recorded. Try again.');return}
 const a=Math.round(ts*sr),n=Math.round((endRec-ts)*sr),Lc=new Float32Array(n),Rc=new Float32Array(n);
 // blocks arrive in order: one stamped before the end of the last one still goes right after it, so no block overwrites another and none leaves a hole
 let nx=-Infinity,fixed=0;for(const[f,ch] of parts){let o=f-a;if(o<nx){o=nx;fixed++}nx=o+ch[0].length;for(let i=0;i<ch[0].length;i++){const j=o+i;if(j>=0&&j<n){Lc[j]=ch[0][i];Rc[j]=(ch[1]||ch[0])[i]}}}
 // the speakers clip anything over full scale; the file is turned down to fit instead
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(Lc[i]),Math.abs(Rc[i]));if(pk>.98){const g=.98/pk;for(let i=0;i<n;i++){Lc[i]*=g;Rc[i]*=g}}
 let blob;try{blob=fmt=='mp3'?await mp3Of(Lc,Rc,sr,say):wavOf(Lc,Rc,sr)}catch(e){bounceUI();say('Could not make the file. Try WAV.');return}
 const fn=base+'.'+fmt;if(bLast)URL.revokeObjectURL(bLast.url);bLast={url:URL.createObjectURL(blob),fn,blob,secs:n/sr,fixed};
 bounceUI();say('Done: '+mmss(n/sr)+' of '+fmt.toUpperCase()+'.');saveBlob(blob,bLast.url,fn)}
async function saveBlob(blob,url,fn){
 if(window.claude&&window.claude.use){try{const dl=await window.claude.use('downloads');if(dl){await dl.save({filename:fn,data:blob});return}}catch(e){if(e&&e.code=='declined')return}}
 try{const a=document.createElement('a');a.href=url;a.download=fn;document.body.append(a);a.click();a.remove()}catch(e){}}
async function bounce(){if(bouncing||saving)return;saving=true;savAt=view_;try{await bounce_()}finally{saving=false}}
async function bounce_(){if(bFmt=='video')return bounceVideo();if(bFmt!='small')return bouncePCM();const say=t=>{const e=$(bOut.msg);if(e)e.textContent=t};
 if(!rec||!window.MediaRecorder){bounceUI();return}
 if(!isReady()){say('Loading sounds…');if(await ready()){say('Some sounds could not load. Check your connection, then try again.');return}}
 unlock();try{await ctx.resume()}catch(e){}
 if(playing)stop();await hush(say);
 const type=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}});
 let r;try{r=new MediaRecorder(rec.stream,type?{mimeType:type}:undefined)}catch(e){say('Recording audio is not available in this browser.');return}
 const ch=[],nl=bLoops,L=plen()*spBeat()*nl,base='cadence-'+(S.songPlay?'song-':'')+S.num+'-'+S.den+'-'+S.bpm+'bpm',B=bouncing={};
 r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
 r.onstop=()=>{clearInterval(B.iv);bouncing=null;playUntil=Infinity;
  if(B.cancel||!ch.length){bounceUI();say(B.cancel?'Stopped before the end, so nothing was saved.':'Nothing was recorded. Try again.');return}
  const mt=r.mimeType||type||'audio/webm',ext=mt.includes('mp4')?'m4a':mt.includes('ogg')?'ogg':'webm',fn=base+'.'+ext,blob=new Blob(ch,{type:mt.split(';')[0]});
  if(bLast)URL.revokeObjectURL(bLast.url);bLast={url:URL.createObjectURL(blob),fn};
  bLast.blob=blob;bounceUI();say('Done.');saveBlob(blob,bLast.url,fn)};
 r.onerror=()=>{B.cancel=true;try{r.stop()}catch(e){}};
 const started=new Promise(res=>{r.onstart=res;setTimeout(res,600)});
 try{r.start()}catch(e){bouncing=null;say('Recording audio is not available in this browser.');return}
 bounceUI();say('Getting ready…');await started;
 if(B.cancel||B.stopping)return;if(savLeft()){B.cancel=B.stopping=true;try{r.stop()}catch(e){}return}
 if(playing)stop();start();const pe=t0+L,endRec=pe+1.5;playUntil=pe;
 const step=()=>{if(B.stopping)return;const now=ctx.currentTime;
  if(now<pe&&cutOff(L,nl)){if(playing)stop();B.cancel=B.stopping=true;try{r.stop()}catch(e){}return}
  if(now>=pe&&playing&&playUntil===pe)stop();
  if(now>=endRec){B.stopping=true;try{r.stop()}catch(e){}return}
  say('Recording… '+Math.ceil(endRec-now)+' s left')};
 step();B.iv=setInterval(step,200)}
