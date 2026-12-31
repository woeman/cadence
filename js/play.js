// Cadence: the scheduler, feel, practice stats and badges, and background play.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- time
const total=()=>S.bars*S.num;
const spBeat=()=>60/S.bpm;
// sw16: swing falls on the sixteenths, two to every half beat, as garage and broken house have it, not on the eighths. 2 leaves the kick straight
function warp(t,m=S){if(m.spb==3||m.spb==1)return t;if(m.sw16&&m.spb==4)return warp1(t*2,m.swing)/2;return warp1(t,m.swing)}
const kickStraight=r=>r=='kick'&&S.sw16==2&&S.spb==4;
function warp1(t,sw){const b=Math.floor(t+1e-9),f=t-b;return b+(f<.5?f*2*sw:sw+(f-.5)*2*(1-sw))}
// ---------- feel: real players sit a little ahead of or behind the beat, and never hit two notes the same
// For each style, how far each part leans, in beats at Natural (Feel 50%): + is behind the beat, - is ahead.
// h: hats and shakers drift a fixed amount per step, so the beat loops like one played in by hand. roll: seconds between chord notes. v: how much loudness moves. tight: drum machine styles keep the kick locked.
const FEELS={straight:{v:8},
 funk:{hat:-.008,ghost:.02,snare:.004,bass:.01,piano:.006,lead:.012,v:12},
 jazzfunk:{ride:-.01,hat:-.006,ghost:.02,snare:.012,bass:.006,piano:.015,lead:.02,v:12},
 swing:{ride:-.012,snare:.02,ghost:.022,kick:.006,bass:-.008,piano:.02,lead:.03,v:12},
 walk:{ride:-.012,snare:.02,ghost:.022,kick:.006,bass:-.008,piano:.02,lead:.03,v:12},
 blues:{ride:-.006,snare:.025,hat:.004,bass:.012,piano:.02,lead:.03,v:12},
 soul:{snare:.02,ghost:.02,hat:.004,bass:.015,piano:.012,lead:.018,v:11},
 neo:{snare:.035,clap:.035,rim:.03,ghost:.03,kick:.012,h:.02,bass:.03,piano:.025,lead:.025,roll:.011,v:13},
 dilla:{snare:.06,clap:.06,rim:.05,ghost:.05,kick:.02,h:.035,perc:.03,bass:.05,piano:.035,lead:.03,roll:.014,v:16},
 rock:{snare:.015,hat:-.006,bass:.004,piano:.008,lead:.012,v:10},
 reggae:{snare:.04,rim:.04,kick:.012,hat:.02,ghost:.03,bass:.04,piano:.03,lead:.025,v:10},
 latin:{perc:-.012,hat:-.01,rim:-.006,bass:0,piano:-.006,lead:.01,v:12},
 afro:{perc:-.01,hat:-.008,snare:.01,ghost:.015,bass:.012,piano:.004,lead:.012,v:12},
 house:{hat:.01,clap:.006,perc:.012,piano:.012,lead:.01,v:7,tight:1},
 dnb:{snare:-.004,hat:.006,ghost:.012,perc:.008,bass:.004,piano:.015,lead:.012,v:9,tight:1},
 trap:{hat:.004,clap:.004,piano:.01,lead:.01,v:6,tight:1},
 // the 808 sandbox's two: its beats write the snare's and hats' lean on the hits themselves (o), so the player can move them
 bounce:{bass:.012,piano:.02,lead:.018,roll:.008,v:11,tight:1},
 garage:{bass:.006,piano:.006,lead:.01,v:8,tight:1},
 memphis:{hat:.004,clap:.008,snare:.008,bass:.006,piano:.014,lead:.01,v:9,tight:1},
 sludge:{hat:.002,clap:.006,snare:.006,bass:.004,piano:.012,lead:.008,v:6,tight:1}};
// how much a player wanders from one pass to the next, in seconds at Natural
const JIT={kick:.003,snare:.005,clap:.004,rim:.006,ghost:.007,hat:.007,ride:.006,perc:.008,tom:.006,x:.005,bass:.006,piano:.007,lead:.01};
const DROLE={kick:'kick',boom:'kick',snare:'snare',clap:'clap',ghost:'ghost',rim:'rim',chh:'hat',ohh:'hat',pedal:'hat',ride:'ride',bell:'ride',perc:'perc',tom:'tom',tomhi:'tom',tomlo:'tom'};
const drole=k=>{const d=DR[k];return d?DROLE[d[2]]||'x':'perc'};
const feelAmt=()=>fin(S.feel)?Math.min(1,Math.max(0,S.feel)):0;
// a quick repeatable random number from two whole numbers
function hh(a,b){let x=Math.imul(a+1,374761393)+Math.imul(b+7,668265263)|0;x=Math.imul(x^x>>>13,1274126177);return((x^x>>>16)>>>0)/4294967296}
// one note's nudge in seconds and its loudness. a: 0 to 2 (Feel x 2), r: role, t: beat on the grid, o: the note's own lean in beats, rk: place in a chord, i: which note, k: which pass
function hum(F,a,r,t,o,rk,i,k,sb,v){const drum=!(r in LANES),tt=F.tight&&drum,cym=r=='hat'||r=='ride'||r=='perc';
 let lean=(F[r]||0)+(o||0);if(F.h&&cym)lean+=F.h*(hh(Math.round(t*24),977)*2-1);
 const jit=(JIT[r]||.005)*(tt?(r=='kick'?0:.4):1)*(hh(i,k)+hh(i,k+7919)-1);
 const dt=a*(lean*sb+jit)+(rk&&r=='piano'?a*rk*(F.roll||.006):0);
 const f=t-Math.floor(t+1e-9),on=f<.02||f>.98,half=Math.abs(f-.5)<.02;
 let acc=on?.45:half?0:-.55;if(!cym&&r!='ghost')acc*=.5;if(r=='kick'&&F.tight)acc=0;
 let dv=(F.v||8)*(acc+(hh(i,k+31)*2-1)*.6);if(F.h&&r=='hat')dv+=(F.v||8)*.6*Math.sin(t*Math.PI);if(r=='kick'&&F.tight)dv=0;
 return[dt,Math.max(1,Math.min(127,Math.round(v+a*dv)))]}
// the feel each maker's style gets
const RMXFEEL={dnb:'dnb',ambientdnb:'dnb',jungle:'dnb',lofi:'dilla',trap:'trap',triphop:'neo',slapfunk:'funk',boogaloo:'funk',neosoul:'neo',bossa:'latin',reggaeton:'trap',afrobeat:'afro',dub:'reggae',deephouse:'house',gospelhouse:'house',synthwave:'trap',surf:'rock',odd54:'funk',odd78:'rock',odd98:'rock'};
// a fresh beat from a maker keeps the Feel you set on the last one
function keepFeel(s){if(S&&S.fs&&fin(S.feel))s.feel=S.feel}
const drag=()=>Math.round((.006+Math.random()*.018)*1000)/1000;
const FEELNAME=x=>x<.06?'Tight, right on the grid':x<.35?'A little loose':x<.65?'Natural':x<.85?'Relaxed':'Loose';
let playing=false,t0=0,cursor=0;
// COVER: the parts a player is taking over on the 808 pads. Given an event it says whether to leave it to them; the kick's pump still runs
let COVER=null;
// ONCE: called as a song ends instead of playing it again, for the 808 library's long mix. follow() then starts the next one on that very beat
let ONCE=null;
// every note, hit and click of one pass, in beats. Given lo and hi it leaves out sections that don't touch that stretch, so a tick on a long
// song costs no more than one on a short loop; i is each one's place in the whole pass, which the feel and chance dice go by
function events(lo=-Infinity,hi=Infinity){const ev=[],CN=new Map();let T=0,i=0;
 const fl=feelAmt()>0;
 for(const d of playSecs()){const B=d.bars*S.num;
  if(T+B<=lo||T>=hi){const q=d.id+(d.out||'');let c=CN.get(q);if(c==null)CN.set(q,c=evCount(d,B));i+=c;T+=B;continue}
  for(const k in LANES){const L=S.lanes[k];if(L.mute||d.out&&d.out.includes(k[0]))continue;const a=d.notes[k].filter(n=>n.t<B-1e-6);
   if(fl)a.sort((x,y)=>x.t-y.t||x.p-y.p); // chord notes roll up from the bottom, like fingers
   let rk=0,pt=-1;for(const n of a){rk=Math.abs(n.t-pt)<1e-6?rk+1:0;pt=n.t;ev.push({i:i++,t:T+n.t,f:'n',k,n,r:k,o:n.o||0,rk,inst:d.inst&&d.inst[k]||L.inst,g:d.vol&&d.vol[k]})}}
  const dg=d.vol&&d.vol.drums;
  if(!(d.out&&d.out.includes('d')))for(const h of d.hits)if(h.t<B-1e-6&&S.drumRows.includes(h.k))ev.push({i:i++,t:T+h.t,f:'d',h,r:drole(h.k),o:h.o||0,rk:0,g:dg});
  // polyrhythm: n hits spread evenly over every bar of a row, off the grid and never swung
  if(S.poly&&!(d.out&&d.out.includes('d')))for(const k in S.poly)if(S.drumRows.includes(k)){const n=S.poly[k];for(let b=0;b<d.bars;b++)for(let j=0;j<n;j++)ev.push({i:i++,t:T+b*S.num+j*S.num/n,f:'d',h:{k,v:j?72:94},r:drole(k),o:0,rk:0,nw:1,g:dg})}
  T+=B}
 if(S.click&&!bouncing){const gs=new Set();let a=0;for(const g of S.group){gs.add(a);a+=g}for(let b=0;b<T;b++){if(b+1<=lo||b>=hi)continue;const ib=b%S.num;ev.push({i:i+b,t:b,f:'c',acc:ib==0?2:gs.has(ib)?1:0})}}
 return ev}
// how many of those a section has, for the ones left out
function evCount(d,B){let c=0;const E=B-1e-6;for(const k in LANES)if(!(S.lanes[k].mute||d.out&&d.out.includes(k[0])))for(const n of d.notes[k])if(n.t<E)c++;
 if(d.out&&d.out.includes('d'))return c;for(const h of d.hits)if(h.t<E&&S.drumRows.includes(h.k))c++;
 if(S.poly)for(const k in S.poly)if(S.drumRows.includes(k))c+=d.bars*Math.ceil(S.poly[k]);return c}
// chance: on this pass (k) the dice say leave this note or hit out
function skip(e,i,k){const c=e.f=='n'?e.n.c:e.f=='d'?e.h.c:0;return !!c&&hh(i+5003,k*3+11)>=c}
function tick(){if(!playing)return;late(cursor)&&(cursor=ctx.currentTime);AHD_=true;if(AHD.length>100)AHD=AHD.filter(x=>x[1]>ctx.currentTime);if(EDITS!==laidE)relay();try{tick_()}finally{AHD_=false}}
function follow(s){if(!playing)return false;const e=t0+plen()*spBeat();S=songify(s);EDITS++;laidE=EDITS;setBus();t0=Math.max(e,ctx.currentTime+.06);cursor=t0;passes=0;lastP=0;carInfo();tick();return true}
function tick_(){const L=plen()*spBeat(),sb=spBeat(),last=ONCE?t0+L:Infinity;if(ONCE&&ctx.currentTime>=last-.12){const f=ONCE;ONCE=null;f();return}
 const end=Math.min(ctx.currentTime+look(),playUntil,last);
 let k=Math.floor((cursor-t0)/L);
 const fa=feelAmt()*2,F=FEELS[S.fs]||FEELS.straight,mx=.25+fa*.22*sb; // mx: the furthest a note can lean
 while(t0+k*L<end){const base=t0+k*L;for(const e of events((cursor-mx-base)/sb-1e-6,(end+mx-base)/sb+1e-6)){const i=e.i;
   if(skip(e,i,k)||COVER&&COVER(e))continue;
   let w=base+(e.nw||kickStraight(e.r)?e.t:warp(e.t))*sb,v=e.f=='n'?e.n.v:e.f=='d'?e.h.v:0;
   if(fa&&e.f!='c'){if(w<cursor-mx||w>=end+mx)continue;const h=hum(F,fa,e.r,e.t,e.o,e.rk,i,k,sb,v);w=Math.min(Math.max(w+h[0],base),base+L-1e-4);v=h[1]}
   if(w>=cursor&&w<end){
   if(e.f=='n'){const d=(warp(e.t+e.n.d)-warp(e.t))*sb*.98;playNote(e.inst||S.lanes[e.k].inst,e.n.p,w,d,v,lvl(bus[e.k],e.g),e.n.lg)}
   else if(e.f=='d'){playDrum(e.h.k,w,v,e.g);if(e.r=='kick')duck(w)}else clickAt(w,e.acc)}}k++}
 autoRun();
 cursor=Math.max(cursor,end);if(ctx.currentTime>=t0){const p=pos();if(p<lastP){passes++;ST.loops++}lastP=p}if(Date.now()-lastCk>1000){lastCk=Date.now();checkAwards()}}
let timer,passes=0,lastP=0,lastCk=0,playUntil=Infinity,bouncing=null;
const AWARDS=[['first-spark','First spark','Press Play for the first time'],['night-owl','Night owl','Play between 11 pm and 4 am'],['odd-meter','Odd meter','Play in 7, 9, 11, 13 or 15'],['tempo-climber','Tempo climber','Play at 220 bpm or faster'],['ten-in-a-row','Ten in a row','Let the loop run ten times without stopping'],['first-week','First week','Play on seven different days'],['ten-sessions','Ten sessions','Play ten separate sessions'],['hundred-club','Hundred club','Play the loop a hundred times in all'],['comeback','Comeback','Come back and play after a week or more away'],['streak-3','3 day streak','Play three days in a row'],['streak-7','7 day streak','Play seven days in a row'],['streak-30','30 day streak','Play thirty days in a row'],['streak-100','100 day streak','Play a hundred days in a row'],
 ['challenge-1','Challenge lit','Finish a daily challenge'],['challenge-5','Five down','Finish five daily challenges'],['challenge-week','Week alight','Finish the daily challenge seven days in a row'],['challenge-30','Full box','Finish thirty daily challenges'],['challenge-own','Homemade','Finish a challenge with a sound you recorded']];
let ST;try{ST=JSON.parse(localStorage.getItem('cadence.stats'))||{}}catch(e){ST={}}
ST.days=ST.days||[];ST.sessions=ST.sessions||0;ST.loops=ST.loops||0;ST.streak=ST.streak||0;
function saveST(){try{localStorage.setItem('cadence.stats',JSON.stringify(ST))}catch(e){}}
function startStats(){const now=Date.now(),day=new Date().toDateString();
 if(ST.last&&now-ST.last>=7*864e5)award('comeback');
 if(!ST.last||now-ST.last>30*6e4)ST.sessions++;
 if(!ST.days.includes(day)){const d=new Date();d.setDate(d.getDate()-1);const y=d.toDateString();ST.streak=ST.days.includes(y)?ST.streak+1:1;ST.days.push(day);if(ST.days.length>60)ST.days.shift()}
 ST.last=now;saveST()}
let GOT;try{GOT=JSON.parse(localStorage.getItem('cadence.badges'))||{}}catch(e){GOT={}}
function award(id){if(GOT[id])return;GOT[id]=Date.now();try{localStorage.setItem('cadence.badges',JSON.stringify(GOT))}catch(e){}
 TQ.push(id);if(TQ.length==1)showToast();if(tab=='setup'&&$('#awards'))$('#awards').outerHTML=awardsHTML()}
const TQ=[];
function showToast(){const id=TQ[0];if(!id)return;const a=AWARDS.find(x=>x[0]==id);let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.append(t)}
 t.innerHTML=`<img src="art/achievements/${id}.webp" alt=""><span>New badge: ${a[1]}<small>${a[2]}</small></span>`;
 requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('on')));
 setTimeout(()=>{t.classList.remove('on');setTimeout(()=>{TQ.shift();showToast()},450)},3800)}
function checkAwards(){award('first-spark');const h=new Date().getHours();if(h>=23||h<4)award('night-owl');
 if(S.num>=7&&S.num%2)award('odd-meter');if(S.bpm>=220)award('tempo-climber');if(passes>=10)award('ten-in-a-row');if(ST.days.length>=7)award('first-week');if(ST.sessions>=10)award('ten-sessions');if(ST.loops>=100)award('hundred-club');for(const n of [3,7,30,100])if(ST.streak>=n)award('streak-'+n);if(playing)startStats()}
function awardsHTML(){return `<div id="awards"><h2 style="margin-top:18px">Badges</h2><p class="hint">${AWARDS.filter(a=>GOT[a[0]]).length} of ${AWARDS.length} earned. Badges are kept on this device.</p><ul class="awards">${AWARDS.map(([k,n,d])=>`<li class="${GOT[k]?'got':''}"><img src="art/achievements/${k}.webp" alt="" onerror="this.remove()"><b>${n}</b>${d}</li>`).join('')}</ul></div>`}
// keep the screen on while something plays or records, so the phone doesn't sleep and cut the music off
const AWAKE=new Set();let wakeL=null,wakeP=false;
async function awake(k,on){on?AWAKE.add(k):AWAKE.delete(k);if(!navigator.wakeLock)return;
 if(AWAKE.size&&!wakeL&&!wakeP&&!document.hidden){wakeP=true;try{const w=await navigator.wakeLock.request('screen');w.addEventListener('release',()=>{if(wakeL===w)wakeL=null});wakeL=w}catch(e){}wakeP=false}
 if(!AWAKE.size&&wakeL){const w=wakeL;wakeL=null;w.release().catch(()=>{})}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AWAKE.size)awake([...AWAKE][0],true)});
// ---------- playing on while another app is open or the screen is locked. Android keeps a page alive, and shows its lock screen
// controls, only for an <audio> element of five seconds or more, not for Web Audio. So a silent one loops while the music plays.
// Hidden pages also get slow, uneven timers, so notes are laid down further ahead, with a worker's timer to help.
// In front, a slow phone can be busy for a third of a second redrawing a tab or a section, so notes go down LEAD seconds ahead, and
// after a change relay() lays the ones past PROMPT again, so an edit is heard as soon as if they had not been.
const AHEAD=1.2,LEAD=.6,PROMPT=.15,look=()=>OFFL?PROMPT:document.hidden&&!bouncing?AHEAD:LEAD,late=t=>t<ctx.currentTime-.25; // late: the phone froze us, so skip what was missed
// (cleared often: a list that holds a finished note keeps all its audio nodes in memory)
// the notes laid down ahead, so a pause, or a change while playing, can take back the ones that have not sounded yet
let AHD=[],AHD_=false;
for(const C of [window.AudioBufferSourceNode,window.OscillatorNode])if(C){const go=C.prototype.start;C.prototype.start=function(w,...a){if(AHD_&&w>ctx.currentTime)AHD.push([this,w]);return go.call(this,w,...a)}}
function takeBack(from=ctx.currentTime){const cut=new Set(),keep=[],now=ctx.currentTime;for(const e of AHD){const[x,w]=e;if(w>=from){cut.add(x);try{x.stop(0)}catch(e){}x.disconnect()}else if(w>now)keep.push(e)}AHD=keep;for(const[k,d] of DRN)if(d.os.some(o=>cut.has(o)))DRN.delete(k);
 // the pump's dips for kicks that won't come now
 for(const k in FXN){const g=FXN[k].duck.gain;g.cancelScheduledValues(from);g.setTargetAtTime(1,from,.08)}}
let laidE=0,laidT=0; // the last change (EDITS, counted by changed()) that is in what has been laid down, and when it went in
function relay(){const now=ctx.currentTime;if(now>=laidT&&now-laidT<PROMPT)return;const from=Math.max(now+PROMPT,t0);laidE=EDITS;laidT=now;if(OFFL||cursor<=from)return;takeBack(from);cursor=from}
const MS=navigator.mediaSession,OFFL=typeof OfflineAudioContext!='undefined'&&ctx instanceof OfflineAudioContext;
let CAR=null,carURL='',PAUSED=null,beatW=null; // PAUSED: what the lock screen's Play button brings back
function carOn(){if(OFFL||bouncing)return;PAUSED=null;
 if(!CAR){if(!carURL){const n=80000,v=new DataView(new ArrayBuffer(44+n)),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}; // ten seconds of silence
   w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
   new Uint8Array(v.buffer,44).fill(128);carURL=URL.createObjectURL(new Blob([v.buffer],{type:'audio/wav'}))}
  const a=CAR=quietEl||(quietEl=new Audio());a.src=carURL;a.loop=true;
  // the phone pauses it for a call, another app's sound or unplugged headphones, and may start it again after
  a.onpause=()=>{if(CAR==a&&a.paused)bgPause()};a.onplay=()=>{if(CAR==a&&!a.paused)bgPlay()}}
 CAR.play().catch(()=>{});carInfo()}
function carInfo(){if(!MS||!CAR)return;const pr=pPlay||PAUSED&&PAUSED.click,x=curSong&&songs().find(x=>x.id==curSong);
 try{MS.metadata=new MediaMetadata({title:pr?'Practice click':S.label||x&&x.name||'Your beat',artist:'Cadence',album:pr?pN+' beats at '+pT+' bpm':S.num+'/'+S.den+' at '+S.bpm+' bpm',
   artwork:[192,512].map(n=>({src:new URL('icons/icon-'+n+'.png',location.href).href,sizes:n+'x'+n,type:'image/png'}))});
  MS.playbackState=PAUSED?'paused':'playing';MS.setPositionState({duration:Infinity})}catch(e){}} // a loop has no end, so no progress bar
function carOff(){PAUSED=null;const a=CAR;if(!a)return;CAR=null;a.pause();a.removeAttribute('src');a.load();if(MS)try{MS.metadata=null;MS.playbackState='none'}catch(e){}}
function bgPause(){const was=playing?{at:pos()}:pPlay?{click:true}:null;if(!was)return;const a=CAR;CAR=null;playing?stop():pStop();CAR=a;if(!a)return;PAUSED=was;a.pause();carInfo();bgBeat(false)}
function bgPlay(){const w=PAUSED;if(!w||playing||pPlay)return;if(w.click)pStart();else start(0,w.at);bgBeat(document.hidden)}
if(MS)for(const[k,f] of [['play',bgPlay],['pause',bgPause],['stop',()=>{if(playing)stop();pStop();carOff()}]])try{MS.setActionHandler(k,f)}catch(e){}
function bgBeat(on){if(!on){if(beatW)beatW.postMessage(0);return}
 if(!beatW)try{const u=URL.createObjectURL(new Blob(['let t;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(0),100)}'],{type:'text/javascript'}));beatW=new Worker(u);beatW.onmessage=bgTick}catch(e){return}
 beatW.postMessage(1)}
function bgTick(){const now=ctx.currentTime;if(AHD.length>100)AHD=AHD.filter(x=>x[1]>now);if(playing)tick();if(pPlay)pTick()}
document.addEventListener('visibilitychange',()=>{const h=document.hidden;
 if(h){recStop();if(playing&&bouncing)stop();if(saveT)saveNow();if(playing||pPlay){carInfo();bgTick()}} // a file being saved still needs the screen
 else if(playing||pPlay)wake();
 bgBeat(h&&(playing||pPlay))});
function start(delay,at){unlock();if(playing)return;micEnd(false);if(!isReady())ready();playUntil=Infinity;playing=true;t0=ctx.currentTime+.08+(delay||0);cursor=t0;laidE=EDITS;if(at)t0-=at*spBeat();passes=0;lastP=0;tick();timer=setInterval(tick,25);setPlayIco();anim();startStats();checkAwards();awake('play',true);carOn()}
function stop(){recStop();playing=false;takeBack();if(ctx.currentTime<playUntil)letGo();carOff();awake('play',false);if(autoOn){autoOn=false;setBus()}clearInterval(timer);setPlayIco();$('#blaze').style.transform='';for(const h of document.querySelectorAll('.head'))h.style.transform='translateX(-10px)';markNow(-1)}
function setPlayIco(){$('#playIco').innerHTML=playing?'<rect x="6" y="5" width="12" height="14" rx="1" fill="#012a28"/>':'<path d="M7 4l14 8-14 8z" fill="#012a28"/>';$('#play').setAttribute('aria-label',playing?'Stop':'Play')}
function pos(){const L=plen()*spBeat();return(((ctx.currentTime-t0)%L)+L)%L/spBeat()}
let lastTouch=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function anim(){if(!playing)return;const p=pos();
 if(!RM){const f=1-(p%1),k=f*f*f;$('#blaze').style.transform='scale('+(1+.06*k)+','+(1+.16*k)+')'}
 const w=where(p);markNow(w.oi);
 for(const g of grids){if(!g.c.isConnected)continue;const x=w.mine?w.local*S.spb*g.cw:-10;g.head.style.transform='translateX('+x+'px)';
  const sc=g.sc;if(w.mine&&Date.now()-lastTouch>2500&&(x<sc.scrollLeft||x>sc.scrollLeft+sc.clientWidth-30))sc.scrollLeft=Math.max(0,x-20)}
 requestAnimationFrame(anim)}
// change the tempo, length or section while it plays, from the same beat. The place is read after fn(), which can take a while, or the notes
// that sounded meanwhile would play twice; and the next notes go down at once, because the caller redraws the page next
function retime(fn){const a=t0,sb=playing?spBeat():0,L=playing?plen()*sb:0;fn();if(!playing)return;const now=ctx.currentTime;
 if(now<a){takeBack(a);cursor=a}else{const p=(now-a)%L/sb;takeBack(now);t0=now-p*spBeat();cursor=now}tick()}
