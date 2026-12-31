// Cadence: the Sampler: recording, trimming, chopping, and keep my rhythm.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- sampler
let raw=null,trimA=0,trimB=1,vA=0,vB=1,mr=null,stream=null,recTimer,micAsk=false,meter=null,smOpen=false;
let FRESH=[]; // the pads made from the sound on screen
const UPTXT='Upload sound or video';
function samplerView(P){
 P.innerHTML=`<h2>Sampler</h2><p class="hint">A clap, a pan, your voice: anything can be a drum.</p>
 <div class="rec"><button class="recbtn" id="recBtn">Record</button><div><b id="recState" role="status"></b><label class="btn">${UPTXT}<input type="file" accept="audio/*,video/*,.mp4,.m4a,.mp3,.wav,.mov,.aac" id="file" hidden></label></div></div>
 <div class="msg" id="msg" role="status"></div>
 <div class="wave" id="waveBox"><canvas id="wave" aria-label="Sound wave. Tap near an edge to trim it."></canvas></div>
 <div class="got" id="got" hidden><div class="row"><button class="btn mus" id="prev">Hear it</button><label>Name <input class="field" id="sname" value="Sample ${uid+1}" maxlength="24"></label></div>
 <div class="use"><button class="btn red" id="asDrum">Put it in the beat<small>as a drum pad</small></button><button class="btn red" id="asBeat" hidden>Keep my rhythm<small id="asBeatN"></small></button><button class="btn" id="asNotes">Play it as notes<small>tuned across the keys</small></button></div></div>
 <div class="jam" id="jam" hidden></div>
 <details class="why chords" id="more"${smOpen?' open':''}><summary>Trim, chop and pitch</summary><div class="fxin">
 <div class="trim"><span>Start</span><input type="range" id="ta" min="0" max="1000" value="0" aria-label="Trim start"><span>End</span><input type="range" id="tb" min="0" max="1000" value="1000" aria-label="Trim end"></div>
 <div class="row"><button class="btn" id="zin">Zoom to selection</button><button class="btn" id="zout">Zoom out</button><small id="len"></small></div>
 <div class="row"><label>Pitch it was played at <select id="root">${Array.from({length:57},(_,i)=>28+i).map(p=>`<option value="${p}"${p==60?' selected':''}>${nname(p)}</option>`).join('')}</select></label><button class="btn" id="findP">Find its pitch</button><small id="pmsg" role="status"></small></div>
 <div class="row"><label>Chop into <span class="seg" id="chopN">${CHOPS.map(([v,n])=>`<button data-n="${v}" class="${v===chopN?'on':''}" aria-pressed="${v===chopN}">${n}</button>`).join('')}</span></label></div>
 <div class="tools"><button class="btn red" id="chop">Chop into drum pads</button><button class="btn red" id="chopKeys">Chop across the keys</button><button class="btn red" id="asKeys">Play on keys</button><label>on <select id="lane">${Object.keys(LANES).map(k=>`<option value="${k}"${k=='lead'?' selected':''}>${LANES[k].name}</option>`).join('')}</select></label></div></div></details>
 <div class="hum"><h2>Hum a tune</h2><p class="hint">Sing a melody and get the notes.</p>
 <div class="tools"><button class="btn red" id="humGo">Hum a tune</button><button class="btn" id="hum">Turn this sound into notes</button></div></div>
 <ul class="list" id="ulist"></ul><p class="hint" style="margin-top:12px">Your sounds and patterns are saved on this device.</p>`;
 $('#more').ontoggle=e=>{smOpen=e.target.open;if(!micOn())wave()};
 $('#recBtn').onpointerdown=()=>{micTap=performance.now()};
 $('#recBtn').onclick=()=>{unlock();if(mr&&mr.state=='recording'){if(performance.now()-micAt>400)micEnd(true)}else micStart()};
 $('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;micDrop();
  if(f.size>150e6){$('#msg').textContent='That file is too big. Trim it to under 150 MB first.';return}
  $('#msg').textContent='Reading '+f.name+'…';const ok=await decode(await f.arrayBuffer());
  if(ok&&$('#msg')){$('#msg').textContent='';$('#recState').textContent=f.name+' · '+raw.duration.toFixed(1)+' s';const n=f.name.replace(/\.[^.]+$/,'').slice(0,24);if(n)$('#sname').value=n}};
 $('#ta').oninput=e=>{trimA=Math.max(0,Math.min(vA+e.target.value/1000*(vB-vA),trimB-eps()));wave()};
 $('#tb').oninput=e=>{trimB=Math.min(1,Math.max(vA+e.target.value/1000*(vB-vA),trimA+eps()));wave()};
 $('#zin').onclick=()=>{if(!raw)return need();const sp=trimB-trimA;vA=Math.max(0,trimA-sp*.15);vB=Math.min(1,trimB+sp*.15);setSl();wave()};
 $('#zout').onclick=()=>{vA=0;vB=1;setSl();wave()};
 let edge=null;const pull=e=>{if(!raw||micOn())return;const r=e.target.getBoundingClientRect(),t=vA+(e.clientX-r.left)/r.width*(vB-vA);
  if(!edge)edge=Math.abs(t-trimA)<Math.abs(t-trimB)?'a':'b';if(edge=='a')trimA=Math.max(0,Math.min(t,trimB-eps()));else trimB=Math.min(1,Math.max(t,trimA+eps()));setSl();wave()};
 $('#wave').onpointerdown=e=>{edge=null;pull(e);e.target.setPointerCapture(e.pointerId)};$('#wave').onpointermove=e=>{if(edge)pull(e)};$('#wave').onpointerup=$('#wave').onpointercancel=()=>{edge=null};
 $('#prev').onclick=()=>{unlock();raw?hearCut():need()};
 const done=(t,ids)=>{$('#msg').textContent='';FRESH=ids;jam(t);list();$('#jam').scrollIntoView({behavior:'smooth',block:'nearest'})};
 $('#asDrum').onclick=()=>{const b=cut();if(!b)return need();const id=addUser(b,$('#sname').value);snap();S.drumRows.push(id);changed();done(USER[id].name+' is in your beat.',[id])};
 $('#asBeat').onclick=()=>{const R=keepRhythm();if(R)done(R.say,R.ids)};
 $('#asNotes').onclick=()=>{const b=cut();if(!b)return need();playAsNotes(b)};
 for(const b of $('#chopN').children)b.onclick=()=>{chopN=b.dataset.n=='auto'?'auto':+b.dataset.n;for(const x of $('#chopN').children){x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)};wave()};
 $('#findP').onclick=()=>{if(!raw)return need();const m=pitchOf(Math.floor(trimA*raw.length),Math.floor(trimB*raw.length));
  if(m==null){$('#pmsg').textContent='No steady pitch found. Try a sung or played note.';return}const r=Math.max(28,Math.min(84,Math.round(m)));$('#root').value=r;
  $('#pmsg').textContent='Sounds like '+nname(Math.round(m))+(Math.abs(m-Math.round(m))>.2?' (a little '+(m>Math.round(m)?'sharp':'flat')+')':'')+'. Its keys now play in tune.'};
 $('#chopKeys').onclick=()=>{if(!raw)return need();const sl=slices(),A=Math.floor(trimA*raw.length),b=cut(),sr=raw.sampleRate,ln=$('#lane').value,C=LANES[ln].hi<60?36:60;snap();
  const id=addUser(b,($('#sname').value||'Chops').slice(0,18));USER[id].root=C;USER[id].cuts=sl.map(([a,z])=>[Math.max(0,(a-A)/sr),Math.min(b.duration,(z-A)/sr)]);saveSamp(id);
  S.lanes[ln].inst=id;setSecInst(S.sec[S.cur],ln,null);changed();$('#msg').textContent=sl.length+' slices now play the '+LANES[ln].name+' lane: slice 1 on '+nname(C)+', slice 2 on '+nname(C+1)+' and so on up the keys.';list()};
 $('#humGo').onclick=()=>window.cadenceHum&&cadenceHum.open(null,'studio');
 $('#hum').onclick=()=>{if(!raw)return need();const b=cut();if(window.cadenceHum)cadenceHum.read(b.getChannelData(0).slice(),b.sampleRate)};
 $('#chop').onclick=()=>{if(!raw)return need();const sl=slices();snap();const base=($('#sname').value||'Hit').slice(0,18);
  const ids=sl.map(([a,b],i)=>{const id=addUser(cutRange(a,b),base+' '+(i+1));S.drumRows.push(id);return id});changed();
  done('Chopped into '+sl.length+' pads, each a row on the Drums tab.',ids)};
 $('#asKeys').onclick=()=>{const b=cut();if(!b)return need();const id=addUser(b,$('#sname').value),ln=$('#lane').value;snap();S.lanes[ln].inst=id;setSecInst(S.sec[S.cur],ln,null);changed();$('#msg').textContent=USER[id].name+' now plays the '+LANES[ln].name+' lane.';list()};
 function need(){$('#msg').textContent='Upload or record a sound first.'}
 setSl();wave();list();micUI();jam()}
// ---------- the mic: tap once, make a sound, and it stops by itself a moment after the sound does
let micTap=0,micAt=0,MICH=null; // MICH: another screen that is using this recorder (the 808 Flip tab): {here(), ui(on, text), fail(text), canvas(), got(file, tail), max}
const micOn=()=>!!(mr&&mr.state=='recording');
function micUI(t){if(MICH){MICH.ui(micOn(),t);return}const b=$('#recBtn');if(!b)return;const on=micOn();b.classList.toggle('live',on);b.textContent=on?'Stop':raw?'Again':'Record';
 $('#got').hidden=on||!raw;$('#waveBox').hidden=!on&&!raw;$('#more').hidden=!raw&&!smOpen;$('#hum').hidden=!raw;if(on)$('#jam').hidden=true;
 $('#recState').textContent=t||(on?'Listening… make your sound.':raw?'Got it. Drag the edges of the wave to trim.':'Tap Record and make a sound. It stops when you do.')}
async function micStart(h){if(micAsk||micOn())return;MICH=h||null;unlock();if(playing)stop();if(PAUSED)carOff(); // the beat would leak into the recording
 const no=()=>{micMode(false);const t='The microphone is not available here. Allow it for this site in your browser settings, or upload a sound instead.';if(h)h.fail(t);else if($('#msg'))$('#msg').textContent=t};
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){no();return}
 micAsk=true;micMode(true);let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){no();return}finally{micAsk=false}
 const quit=()=>{st.getTracks().forEach(t=>t.stop());micMode(false)};
 if((h?!h.here():tab!='sampler'||view_!='studio')||document.hidden){quit();return}
 const ch=[],m=new MediaRecorder(st);mr=m;stream=st;m.ondataavailable=e=>e.data.size&&ch.push(e.data);
 m.onstop=async()=>{clearTimeout(recTimer);meterOff();awake('mic',false);quit();
  if(h){if(MICH==h)MICH=null;h.ui(false);if(m.drop)h.fail('');else if(h.here())h.got(await new Blob(ch).arrayBuffer(),m.tail||0);return}
  if(m.drop||tab!='sampler'){micUI();return}
  $('#msg').textContent='';const ok=await decode(await new Blob(ch).arrayBuffer(),m.tail||0);if(tab!='sampler'||micOn())return;
  if(ok&&peak(raw)<.004){raw=null;wave();micUI('That was too quiet to hear. Hold the phone closer and try again.');return}
  micUI(ok?'':'Nothing came through. Try again.');if(ok)setTimeout(()=>{if(raw&&!micOn()&&!playing&&tab=='sampler')hearCut()},200)};
 m.start();micAt=performance.now();if(!h){FRESH=[];$('#msg').textContent=''}awake('mic',true);meterOn(st);micUI();recTimer=setTimeout(()=>micEnd(false),h&&h.max||8000)}
// stopped by hand: leave out the thump of the finger landing on the screen
function micEnd(tapped){if(!micOn())return;mr.tail=tapped&&micTap?Math.min(.4,(performance.now()-micTap)/1000+.04):0;mr.stop()}
function micDrop(){if(micOn()){mr.drop=true;mr.stop()}}
function meterOn(st){let src,an;try{src=ctx.createMediaStreamSource(st);an=ctx.createAnalyser();an.fftSize=2048;src.connect(an)}catch(e){return}
 const b=new Float32Array(2048),H=[];let low=1,top=0,quiet=0,heard=false,was=performance.now();
 meter={src,id:setInterval(()=>{an.getFloatTimeDomainData(b);let l=0;for(const v of b)l=Math.max(l,Math.abs(v));const now=performance.now(),dt=now-was;was=now;if(ctx.state!='running')return;
  H.push(l);if(l>0&&H.length>4)low=Math.min(low,l);top=Math.max(top,l);
  if(!heard&&l>Math.max(.02,low*4)){heard=true;const t='Hearing you… it stops when you do.';if(MICH)MICH.ui(true,t);else if($('#recState'))$('#recState').textContent=t}
  quiet=l<Math.max(.008,top*.06,low*2)?quiet+dt:0;meterDraw(H);if(heard&&quiet>1200)micEnd(false)},45)}}
function meterOff(){if(meter){clearInterval(meter.id);try{meter.src.disconnect()}catch(e){}meter=null}}
function meterDraw(H){const c=MICH?MICH.canvas():$('#wave');if(!c)return;const W=c.clientWidth,h=c.clientHeight,x=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);c.width=W*dpr;c.height=h*dpr;x.setTransform(dpr,0,0,dpr,0,0);
 const n=Math.floor(W/5),a=H.slice(-n);x.fillStyle='#e0644a';a.forEach((l,i)=>{const y=Math.max(2,Math.min(1,Math.sqrt(l))*h*.92);x.fillRect(i*5,(h-y)/2,3,y)})}
function peak(b){let p=0;for(const v of b.getChannelData(0))p=Math.max(p,Math.abs(v));return p}
function hearCut(){const b=cut();if(b)voice(b,ctx.currentTime+.01,1,.9,null,master,0,0)}
// ---------- jam: your new pads and their squares of the beat, right under the recording
function jam(said){const J=$('#jam');if(!J)return;const ids=FRESH.filter(k=>USER[k]&&S.drumRows.includes(k));grids=[];J.hidden=!ids.length||micOn();if(J.hidden){J.innerHTML='';return}
 J.innerHTML=`<h2>Tap it in</h2><p class="hint" role="status">${said?esc(said)+' ':''}Tap the squares, or press play and tap ${ids.length>1?'the pads':'the pad'} in time.</p>
 <div class="pads">${ids.map(k=>`<button class="pad" data-k="${k}">${esc(USER[k].name)}</button>`).join('')}</div><div id="jg"></div>
 <div class="tools"><button class="btn mus" id="goDr">See the whole beat</button></div>`;
 hitGrid($('#jg'),ids);
 for(const b of J.querySelectorAll('.pad')){const lit=()=>{b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),110)};
  b.onpointerdown=e=>{if(e.button>0)return;lit();padHit(b.dataset.k,evTime(e))};
  b.onclick=e=>{if(!e.detail){lit();padHit(b.dataset.k,ctx.currentTime-lat())}};b.oncontextmenu=e=>e.preventDefault()}
 $('#goDr').onclick=()=>{tab='drums';tabs();view();scrollTo(0,0)}}
let padT=null,padH=null;
// a pad always sounds; while the beat plays, the hit also lands on the nearest step
function padHit(k,at){unlock();playDrum(k,ctx.currentTime,100);if(!playing||at<t0-.5/S.spb*spBeat())return;
 const x=playBeat(at),w=landing(x,1/S.spb);if(!w.mine)return;
 let t=Math.round(unwarp(w.local)*S.spb)/S.spb;if(t>=total()-1e-6)t=0;
 const s=S,c=S.cur,put=()=>{if(S!==s||S.cur!==c||!S.drumRows.includes(k)||S.hits.some(h=>h.k==k&&Math.abs(h.t-t)<1e-6))return;
  if(padT!==t0||hist[hist.length-1]!==padH){snap();padT=t0;padH=hist[hist.length-1]} // one Undo takes back the whole go
  S.hits.push({t,k,v:hitVel});changed();if(grids[0]&&grids[0].c.isConnected)grids[0].redraw()};
 const wait=slotWait(t,w.base??x-w.local,at);wait>0?setTimeout(put,wait*1000):put()}
// ---------- keep my rhythm: a beatboxed or tapped rhythm becomes hits on the grid
// Hits that sound alike share a pad. The rhythm's own speed is worked out first: an empty beat takes on that speed, and a beat with something in it keeps its own.
function bright(a,b){const d=raw.getChannelData(0);let e=1e-12,f=0;for(let i=a+1;i<b;i++){e+=d[i]*d[i];const q=d[i]-d[i-1];f+=q*q}return Math.log2(Math.max(40,Math.sqrt(f/e)*raw.sampleRate/(2*Math.PI)))}
function fitTempo(ts,mid,lo,hi){let best=mid,bs=1e9;for(let bpm=lo;bpm<=hi;bpm++){const st=60/bpm/S.spb;let e=0;for(const t of ts){const x=t/st;e+=(x-Math.round(x))**2}
  const far=Math.log2(bpm/mid),s=e/ts.length+.02*far*far;if(s<bs){bs=s;best=bpm}}return best}
function keepRhythm(){if(!raw)return null;const on=onsets();if(on.length<2)return null;const sr=raw.sampleRate,B=Math.floor(trimB*raw.length),d=raw.getChannelData(0);
 const H=on.map((a,i)=>{const z=Math.min(on[i+1]??B,a+Math.floor(sr*1.5));let pk=0;for(let j=a;j<z;j++)pk=Math.max(pk,Math.abs(d[j]));return{a,z,pk,br:bright(a,Math.min(z,a+Math.floor(sr*.08)))}});
 // split where the brightness jumps, at the three widest gaps at most
 const by=H.slice().sort((x,y)=>x.br-y.br),cuts=by.map((h,i)=>[i?h.br-by[i-1].br:0,i]).filter(g=>g[0]>.8).sort((x,y)=>y[0]-x[0]).slice(0,3).map(g=>g[1]);
 const G=[[]];by.forEach((h,i)=>{if(cuts.includes(i))G.push([]);G[G.length-1].push(h)});
 const fresh=isEmpty(),ts=H.map(h=>(h.a-H[0].a)/sr),mid=fresh?105:S.bpm,bpm=fresh?fitTempo(ts,mid,70,170):fitTempo(ts,mid,Math.round(mid*.7),Math.round(mid*1.42));
 const step=ts.map(t=>Math.round(t*bpm/60*S.spb)/S.spb);snap();
 if(fresh)retime(()=>{S.bpm=bpm;const n=Math.floor(step[step.length-1]/S.num+1e-6)+1;S.bars=[1,2,3,4,6,8].find(x=>x>=n)||8});
 $('#bpm').value=S.bpm;
 const base=($('#sname').value||'Hit').slice(0,15),W=[[''],[' low',' high'],[' low',' mid',' high'],[' low',' lower',' higher',' high']][G.length-1];let n=0;
 const ids=G.map((g,i)=>{const top=g.reduce((x,y)=>y.pk>x.pk?y:x),id=addUser(cutRange(top.a,top.z),base+W[i]);S.drumRows.push(id);
  for(const h of g){const t=step[H.indexOf(h)];if(t>=total()-1e-6||S.hits.some(x=>x.k==id&&Math.abs(x.t-t)<1e-6))continue;S.hits.push({t,k:id,v:Math.round(40+60*Math.sqrt(h.pk/top.pk))});n++}return id}).reverse();
 changed();const left=H.length-n;
 return{ids,say:`${n} hits are on the grid${G.length>1?`, sorted into ${G.length} pads`:''}${fresh?`, at ${S.bpm} bpm`:''}.${left>0?` ${left} did not fit in this section.`:''}`}}
// one tap from a recording to a playable instrument: find its pitch, give it a free track, and open that track's keys
function playAsNotes(b){const m=pitchOf(Math.floor(trimA*raw.length),Math.floor(trimB*raw.length)),r=m==null?null:Math.max(28,Math.min(84,Math.round(m)));
 const busy=k=>S.sec.some((x,i)=>(i==S.cur?S.lanes[k].notes:x.notes[k]||[]).length),ln=['lead','piano','bass'].find(k=>!busy(k))||'lead',was=busy(ln);
 snap();const id=addUser(b,$('#sname').value);USER[id].root=r??60;saveSamp(id);S.lanes[ln].inst=id;setSecInst(S.sec[S.cur],ln,null);changed();tab=ln;tabs();view();scrollTo(0,0);
 undoToast(`${USER[id].name} now plays the ${LANES[ln].name}${was?', tune and all':''}${r==null?'. It has no clear note, so it sits on C4':', tuned from '+nname(r)}.`,undoLast)}
async function decode(ab,tail){try{raw=await new Promise((res,rej)=>{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)});vA=0;vB=1;FRESH=[];if($('#root')){$('#root').value=60;$('#pmsg').textContent=''}autoTrim(tail);if(tail!=null){const sp=Math.max(.02,trimB-trimA)*.4;vA=Math.max(0,trimA-sp);vB=Math.min(1,trimB+sp);setSl()}wave();micUI();jam();return true}catch(e){raw=null;wave();micUI();jam();if($('#msg'))$('#msg').textContent='That file has no sound this browser can read. Try an MP4, M4A, MP3 or WAV.';return false}}
const eps=()=>raw?Math.max(64/raw.length,.002*(vB-vA)):.01;
function setSl(){if(!$('#ta'))return;const f=t=>Math.round(Math.max(0,Math.min(1,(t-vA)/(vB-vA)))*1000);$('#ta').value=f(trimA);$('#tb').value=f(trimB)}
function addUser(b,name){uid++;const id='u'+uid;USER[id]={name:(name||'Sample '+uid).slice(0,24),buf:b,root:+($('#root')?$('#root').value:60)};OFF.set(b,0);if($('#sname'))$('#sname').value='Sample '+(uid+1);saveSamp(id);return id}
function list(){const U=Object.keys(USER);if(!U.length){$('#ulist').innerHTML='<li class="uempty"><img src="art/empty/no-grooves-yet.webp" alt="" onerror="this.remove()">No sounds of your own yet. Record or upload one above to start.</li>';return}
 $('#ulist').innerHTML=Object.keys(USER).map(k=>`<li><span>${esc(USER[k].name)} · ${USER[k].cuts?USER[k].cuts.length+' slices on the keys':nname(USER[k].root)}</span><span><button class="btn" data-k="${k}">Hear</button> <button class="btn" data-del="${k}" aria-label="Remove ${esc(USER[k].name)}">Remove</button></span></li>`).join('');
 for(const b of $('#ulist').querySelectorAll('[data-k]'))b.onclick=()=>{unlock();voice(USER[b.dataset.k].buf,ctx.currentTime+.01,1,.9,null,master,0,0)};
 for(const b of $('#ulist').querySelectorAll('[data-del]'))b.onclick=()=>{const id=b.dataset.del;try{localStorage.setItem('cadence.uid',uid)}catch(e){}const DI={piano:'piano',bass:'bass',lead:'sax'};snap();
  S.drumRows=S.drumRows.filter(k=>k!=id);if(!S.drumRows.length)S.drumRows=['kick'];S.hits=S.hits.filter(h=>h.k!=id);for(const x of S.sec)x.hits=x.hits.filter(h=>h.k!=id);for(const k in S.lanes){if(S.lanes[k].inst==id)S.lanes[k].inst=DI[k];for(const x of S.sec)if(x.inst&&x.inst[k]==id)setSecInst(x,k,null)}
  BIN[id]={u:USER[id],h:hist[hist.length-1]};delete USER[id];delSamp(id);changed();list();jam()}}
// removed sounds stay here until the app closes, so Undo can bring one back
const BIN={};
function sampBack(h){const u=userRefs(S);for(const id in BIN)if(!USER[id]&&(BIN[id].h===h||u.includes(id))){USER[id]=BIN[id].u;delete BIN[id];saveSamp(id)}}
// trim to the sound: tight at the front so it plays bang on time, with a little room at the end; steady room noise does not count as sound
function autoTrim(tail){const d=raw.getChannelData(0),sr=raw.sampleRate,N=Math.max(1,d.length-Math.floor((tail||0)*sr)),end=N>sr*.15?N:d.length,w=Math.max(1,Math.floor(sr*.01)),P=[];let pk=0;
 for(let i=0;i<end;i+=w){let m=0;for(let j=i;j<Math.min(end,i+w);j++)m=Math.max(m,Math.abs(d[j]));P.push(m);pk=Math.max(pk,m)}
 const room=P.slice().sort((a,b)=>a-b)[Math.floor(P.length*.2)]*2.5,th=Math.max(pk*.06,room<pk*.5?room:0);let a=0,b=end-1;
 while(a<b&&Math.abs(d[a])<th)a++;while(b>a&&Math.abs(d[b])<th*.5)b--;
 trimA=Math.max(0,a-Math.floor(sr*.004))/d.length;trimB=Math.min(end,b+Math.floor(sr*.06))/d.length;setSl()}
function cut(){if(!raw)return null;return cutRange(Math.floor(trimA*raw.length),Math.floor(trimB*raw.length))}
function cutRange(a,b){const n=Math.max(64,b-a),o=ctx.createBuffer(raw.numberOfChannels,n,raw.sampleRate);let pk=0;
 for(let c=0;c<raw.numberOfChannels;c++){const s=raw.getChannelData(c).subarray(a,a+n);for(const v of s)pk=Math.max(pk,Math.abs(v))}
 const g=pk>0?.9/pk:1,fi=Math.min(n,Math.floor(raw.sampleRate*.002)),fo=Math.min(n,Math.floor(raw.sampleRate*.015));
 for(let c=0;c<raw.numberOfChannels;c++){const s=raw.getChannelData(c),d=o.getChannelData(c);for(let i=0;i<n;i++){let v=(s[a+i]||0)*g;if(i<fi)v*=i/fi;if(i>n-fo)v*=(n-i)/fo;d[i]=v}}return o}
// pitch: a YIN-style search on a copy cut down to about 11 kHz; returns a MIDI number with cents, or null when there is no steady pitch
const CHOPS=[['auto','Hits'],[4,'4'],[8,'8'],[16,'16']];let chopN='auto';
function down(a,b){const d=raw.getChannelData(0),f=Math.max(1,Math.round(raw.sampleRate/11025)),n=Math.floor((b-a)/f),o=new Float32Array(n);
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<f;j++)s+=d[a+i*f+j]||0;o[i]=s/f}return[o,raw.sampleRate/f]}
function yin(x,at,W,sr){const lo=Math.floor(sr/1000),hi=Math.min(Math.floor(sr/65),x.length-at-W-1);if(hi<=lo+2)return null;const df=new Float32Array(hi+1);let run=0,best=-1;
 for(let t=1;t<=hi;t++){let s=0;for(let j=0;j<W;j++){const e=x[at+j]-x[at+j+t];s+=e*e}run+=s;df[t]=s*t/(run||1)}
 for(let t=lo;t<hi;t++)if(df[t]<.15){while(t+1<hi&&df[t+1]<df[t])t++;best=t;break}
 if(best<0)return null;const a=df[best-1],b=df[best],c=df[best+1],sh=(a-c)/(2*(a-2*b+c))||0,tau=best+(Math.abs(sh)<1?sh:0);return 69+12*Math.log2(sr/tau/440)}
function pitchOf(a,b){const[x,sr]=down(a,b),W=Math.floor(sr*.03),hop=Math.floor(sr*.015),ps=[];let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));
 for(let i=0;i+W*2+sr/65<x.length;i+=hop){let e=0;for(let j=0;j<W;j++)e=Math.max(e,Math.abs(x[i+j]));if(e<pk*.2)continue;const m=yin(x,i,W,sr);if(m!=null)ps.push(m)}
 if(ps.length<3)return null;ps.sort((p,q)=>p-q);return ps[ps.length>>1]}
// ---------- hum a tune: what the hum screen (hum.js) needs from the studio
const TUNE={
 now:()=>({empty:isEmpty(),num:S.num,den:S.den,group:S.group.slice(),bpm:S.bpm,spb:S.spb,swing:S.swing,sw16:S.sw16,bars:S.bars,key:keyOf()?Object.assign({},S.key):null}),
 group:defGroup,lag:lat,click:(at,acc,out)=>clickAt(at,acc,out),name:nname,lane:k=>LANES[k],inst:k=>secInst(k),busy:k=>S.lanes[k].notes.length>0,ready,
 free:()=>['lead','piano','bass'].find(k=>!S.lanes[k].notes.length)||'lead',
 keyName:K=>NN[K.r]+' '+SCALES[K.sc][0].toLowerCase(),scale:(p,K)=>toScale(p,K),warp:(t,m)=>warp(t,m),unwarp:(t,m)=>unwarp(t,m),
 // whole octaves that put a tune in the middle of a track's range, and inside it wherever it fits
 octave(ns,k){if(!ns.length)return 0;const D=LANES[k],ps=ns.map(n=>n.p).sort((a,b)=>a-b),lo=ps[0],hi=ps[ps.length-1];let u=12*Math.round(((D.lo+D.hi)/2-ps[ps.length>>1])/12);
  while(hi+u>D.hi&&lo+u-12>=D.lo)u-=12;while(lo+u<D.lo&&hi+u+12<=D.hi)u+=12;return u},
 // the beat loops this section under the singing, from a moment on the audio clock; stop puts Play song back
 play(at){if(playing)stop();TUNE.song=S.songPlay;S.songPlay=false;start(at-ctx.currentTime-.08)},
 stop(){if(playing)stop();if(TUNE.song!=null){S.songPlay=TUNE.song;TUNE.song=null}},
 // the finished tune goes onto a track, and that track opens. An empty beat takes on the tune's meter and speed
 put(k,ns,o){const D=LANES[k];snap();retime(()=>{if(o.empty){S.num=o.num;S.den=o.den;S.group=o.group.slice();S.bpm=o.bpm;S.bars=o.bars}else S.bars=Math.max(S.bars,o.bars)});
  const L=S.lanes[k],add=ns.map(n=>{let p=n.p;while(p>D.hi)p-=12;while(p<D.lo)p+=12;return{t:n.t,d:n.d,p,v:n.v}});
  L.notes=(o.add?L.notes.filter(m=>!add.some(n=>n.p==m.p&&m.t<n.t+n.d-1e-6&&n.t<m.t+m.d-1e-6)):[]).concat(add);if(o.key&&!keyOf())S.key={r:o.key.r,sc:o.key.sc};
  changed();tab=k;go('studio');const g=grids[0],ps=add.map(n=>n.p).sort((a,b)=>a-b);if(g&&ps.length){g.sc.scrollLeft=0;g.sc.scrollTop=g.keys.scrollTop=(D.hi-(ps[0]+ps[ps.length-1])/2+.5)*g.rh-g.sc.clientHeight/2}
  undoToast(`${add.length} note${add.length==1?'':'s'} on the ${D.name}. Press play to hear ${add.length==1?'it':'them'}.`,undoLast)}};
// where each separate hit starts inside the selection
function onsets(){
 const d=raw.getChannelData(0),sr=raw.sampleRate,A=Math.floor(trimA*d.length),B=Math.floor(trimB*d.length),hop=256,win=512,E=[];
 for(let i=A;i+win<B;i+=hop){let e=0;for(let j=i;j<i+win;j++)e+=d[j]*d[j];E.push(e/win)}
 let pk=1e-12;for(const e of E)if(e>pk)pk=e;const gap=Math.floor(.09*sr/hop),on=[];let last=-1e9;
 for(let i=1;i<E.length;i++){let m=0;const k0=Math.max(0,i-8);for(let k=k0;k<i;k++)m+=E[k];m/=Math.max(1,i-k0);
  if(E[i]>pk*.04&&E[i]>m*2.2&&E[i]>=E[i-1]&&i-last>gap){on.push(Math.max(A,A+i*hop-Math.floor(.004*sr)));last=i}}
 if(E[0]>pk*.04&&(!on.length||on[0]-A>gap*hop))on.unshift(A);
 // start each one right on its attack
 return on.map((a,i)=>{const z=Math.min(on[i+1]??B,a+Math.floor(.06*sr));let p=0,j=a;for(let k=a;k<z;k++)p=Math.max(p,Math.abs(d[k]));while(j<z&&Math.abs(d[j])<p*.1)j++;return Math.max(a,j-Math.floor(.002*sr))})}
// the hits inside the selection (or even slices of it); fall back to four even slices
function slices(){if(chopN!='auto'){const A=Math.floor(trimA*raw.length),B=Math.floor(trimB*raw.length);return Array.from({length:chopN},(_,i)=>[A+Math.floor((B-A)*i/chopN),A+Math.floor((B-A)*(i+1)/chopN)])}
 const sr=raw.sampleRate,A=Math.floor(trimA*raw.length),B=Math.floor(trimB*raw.length);let pts=onsets().slice(0,8);if(pts.length<2){pts=[0,1,2,3].map(i=>A+Math.floor((B-A)*i/4))}
 return pts.map((a,i)=>[a,i+1<pts.length?pts[i+1]:Math.min(B,a+Math.floor(sr*1.5))]).map(([a,b])=>[a,Math.min(b,a+Math.floor(sr*2))])}
function wave(){const c=$('#wave');if(!c)return;const W=c.clientWidth,H=c.clientHeight,dpr=Math.min(2,devicePixelRatio||1);c.width=W*dpr;c.height=H*dpr;const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
 x.fillStyle='rgba(245,219,174,.5)';x.font='600 15px "Archivo Narrow",sans-serif';
 if($('#len'))$('#len').textContent=raw?((trimB-trimA)*raw.duration).toFixed(2)+' s selected'+(vB-vA<1?' · zoomed in':''):'';
 const nh=raw?onsets().length:0,kb=$('#asBeat');if(kb){kb.hidden=nh<2||nh>64;$('#asBeatN').textContent=nh+' hits, onto the grid'}
 if(!raw){x.fillText('No sound yet',14,H/2+5);return}
 const d=raw.getChannelData(0),a0=Math.floor(vA*d.length),a1=Math.floor(vB*d.length),step=Math.max(1,(a1-a0)/W),px=t=>(t-vA)/(vB-vA)*W;x.fillStyle='#f2c868';
 for(let i=0;i<W;i++){let mn=1,mx=-1;const j0=Math.floor(a0+i*step),j1=Math.min(a1,Math.floor(a0+(i+1)*step)+1);for(let j=j0;j<j1;j++){const v=d[j];if(v<mn)mn=v;if(v>mx)mx=v}if(mx<mn)continue;x.fillRect(i,H/2-mx*H/2*.95,1,Math.max(1,(mx-mn)*H/2*.95))}
 const pa=px(trimA),pb=px(trimB);x.fillStyle='rgba(1,31,29,.62)';x.fillRect(0,0,Math.max(0,pa),H);x.fillRect(pb,0,Math.max(0,W-pb),H);
 x.fillStyle='#e3a83b';x.fillRect(pa-1,0,3,H);x.fillRect(pb-2,0,3,H);
 // where the chops fall
 if(trimB-trimA>.001&&(smOpen||nh>1)){x.fillStyle='rgba(224,100,74,.9)';for(const[a] of slices().slice(1)){const X=px(a/raw.length);if(X>pa+2&&X<pb-2)x.fillRect(X-.5,0,1.5,H)}}}
// keep uploaded sounds on this device
const dbp=new Promise(res=>{try{const q=indexedDB.open('cadence',1);q.onupgradeneeded=()=>q.result.createObjectStore('samples',{keyPath:'id'});q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)}catch(e){res(null)}});
async function saveSamp(id){const db=await dbp,u=USER[id];if(!u)return false;if(!db){saveBad('sound',true);return false}keepStore();const b=u.buf,ch=[];for(let c=0;c<b.numberOfChannels;c++)ch.push(b.getChannelData(c).slice());return new Promise(res=>{const end=ok=>{saveBad('sound',!ok);res(ok)};try{const t=db.transaction('samples','readwrite');t.oncomplete=()=>end(true);t.onabort=t.onerror=()=>end(false);t.objectStore('samples').put({id,name:u.name,root:u.root,sr:b.sampleRate,ch,cuts:u.cuts||null})}catch(e){end(false)}})}
async function delSamp(id){const db=await dbp;if(!db)return;try{db.transaction('samples','readwrite').objectStore('samples').delete(id)}catch(e){}
 // that made room: try again with whatever didn't fit before
 if(BADSAVE.sound)for(const k in USER)await saveSamp(k)}
async function loadSamps(){const db=await dbp;if(!db)return;const all=await new Promise(res=>{try{const q=db.transaction('samples').objectStore('samples').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])}catch(e){res([])}});
 try{uid=Math.max(uid,+localStorage.getItem('cadence.uid')||0)}catch(e){} // a removed sound's id is never used again: saved songs may still name it
 for(const r of all){if(!r.ch||!r.ch.length||r.id=='flip')continue;const b=ctx.createBuffer(r.ch.length,r.ch[0].length,r.sr);r.ch.forEach((d,c)=>b.getChannelData(c).set(d));USER[r.id]={name:r.name,buf:b,root:r.root};if(Array.isArray(r.cuts)&&r.cuts.length)USER[r.id].cuts=r.cuts;OFF.set(b,0);uid=Math.max(uid,+String(r.id).slice(1)||0)}
 if(all.length&&tab!='sampler')view()}
// ---------- what the 808 Flip tab (flip808.js) needs: this recorder, a sound of its own (u0, only there while that tab is open), and its place on the phone
let flipF=null;
const FLIP={mic:micStart,micOn,micDrop,micStop:()=>micEnd(true),micTap:()=>{micTap=performance.now()},yin,
 decode:ab=>new Promise((res,rej)=>{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)}),
 set(d,cuts,vol){const b=ctx.createBuffer(1,d.length,ctx.sampleRate);b.getChannelData(0).set(d);OFF.set(b,0);USER.u0={name:'Flip',buf:b,root:60,cuts};FLIP.vol=vol},
 drop(){delete USER.u0},
 // a tapped chop takes the same quick way out as the 808 pads, through a filter set like the loop's
 filter(x){if(!flipF){flipF=ctx.createBiquadFilter();flipF.Q.value=.7;flipF.channelCount=2;flipF.channelCountMode='explicit';flipF.connect(you().g)}flipF.type=x>0?'highpass':'lowpass';flipF.frequency.setTargetAtTime(x?fltHz(x):20000,ctx.currentTime,.02)},
 tap(i,v){if(!flipF)FLIP.filter(0);return USER.u0?startVoice('u0',60+i,ctx.currentTime,v,flipF):null},
 // a copy among your own sounds, for the Studio
 async keep(name){const u=USER.u0;if(!u)return null;const id=addUser(u.buf,name);USER[id].root=60;USER[id].cuts=u.cuts;await saveSamp(id);return id},
 async store(x,sr){const db=await dbp;if(!db)return false;keepStore();return new Promise(res=>{try{const t=db.transaction('samples','readwrite');t.oncomplete=()=>res(true);t.onabort=t.onerror=()=>res(false);t.objectStore('samples').put({id:'flip',name:'Flip',root:60,sr,ch:[x],cuts:null})}catch(e){res(false)}})},
 async load(){const db=await dbp;if(!db)return null;return new Promise(res=>{try{const q=db.transaction('samples').objectStore('samples').get('flip');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}})}};
