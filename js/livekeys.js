// Cadence: playing a track on piano keys and recording it.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- live keys: play a lane on piano keys, record onto the grid while the loop runs
// Times are in AudioContext seconds. Recorded notes are unswung back to straight beats, then snapped
// to the grid (steps per beat, so 5/4, 7/8, triplets all just work) and kept in the lane like tapped notes.
const KMAP='awsedftgyhujkolp;';// computer keys: A = C, W = C sharp ... ; = E an octave up
const REC={on:false,k:null,q:'step',count:true,base:{piano:48,bass:36,lead:60},held:new Map(),pend:[],tm:[],g:null,snap:null,added:0,rt:0};
function liveVoice(inst,p){return startVoice(inst,p,ctx.currentTime,88,bus[REC.k&&REC.on?REC.k:tab]||master)||(()=>{})}
function unwarp(x,m=S){if(m.spb==3||m.spb==1)return x;return m.sw16&&m.spb==4?unwarp1(x*2,m.swing)/2:unwarp1(x,m.swing)}
function unwarp1(x,sw){const b=Math.floor(x+1e-9),f=x-b;return b+(f<sw?f/(2*sw):.5+(f-sw)/(2*(1-sw)))}
// played position (swung beats) for an absolute audio time; in song play this runs across the whole form
function playBeat(abs){const P=plen(),x=((abs-t0)/spBeat())%P;return(x+P)%P}
function keyOn(p,when){unlock();if(REC.held.has(p))keyOff(p);const v=liveVoice(S.lanes[tab]?secInst(tab):'piano',p);
 REC.held.set(p,{p,t:when??ctx.currentTime,stop:v,rec:REC.on&&playing});kbMark(p,true);if(REC.on)ghosts()}
function keyOff(p,when){const h=REC.held.get(p);if(!h)return;REC.held.delete(p);h.stop();kbMark(p,false);
 if(h.rec&&REC.on&&playing)take(h,when??ctx.currentTime);if(REC.on)ghosts()}
// what you heard is late by the output latency, so a press lines up with the beat that came out of the speaker earlier
const lat=()=>ctx.outputLatency||ctx.baseLatency||0;
function evTime(e){return ctx.currentTime-Math.max(0,Math.min(.1,(performance.now()-e.timeStamp)/1000))-lat()}
// in song play, a press up to half a step (q) before a section starts belongs to that section's first beat. free: only when it would be lost otherwise
function landing(x,q,free){const w=where(x);if(!S.songPlay||free&&w.mine)return w;const base=x-w.local,n=where((base+unwarp(w.local)+q/2)%plen());
 if(n.oi===w.oi)return w;let b=0;playSecs().slice(0,n.oi).forEach(d=>b+=d.bars*S.num);return{oi:n.oi,mine:n.mine,local:0,base:b}}
function place(h,tEnd){const T=total(),sb=spBeat(),st=1/S.spb;
 if(h.t<t0-.5*st*sb)return null; // pressed during the count-in, well before beat one
 // only the section being edited records; in song play the others just play along
 const x=playBeat(h.t),w=landing(x,REC.q=='beat'?1:st,!REC.q);if(!w.mine)return null;
 const b0=unwarp(w.local)%T;let d=unwarp(w.local+Math.max(0,tEnd-h.t)/sb)-unwarp(w.local);
 let t=b0;if(REC.q){const q=REC.q=='beat'?1:st;t=Math.round(t/q)*q;d=Math.max(st,Math.round(d/st)*st)}else{t=Math.round(t*1000)/1000;d=Math.max(.05,Math.round(d*1000)/1000)}
 if(t>=T-1e-6)t=0;d=Math.min(d,T-t);return{t,d,p:h.p,v:88,base:w.base??x-w.local}}
// seconds until the scheduler is past the slot nearest a press: t is the slot, base where its section starts, at when it was pressed
function slotWait(t,base,at){const Ls=plen()*spBeat(),off=(base+warp(t))*spBeat(),k=Math.round((at-t0-off)/Ls);return t0+k*Ls+off-(ctx.currentTime+.15)+.06}
function take(h,tEnd){const n=place(h,tEnd);if(!n)return;const base=n.base;delete n.base;
 // if the loop hasn't reached this note's slot yet, add it after the scheduler passes it so it doesn't play twice
 const wait=slotWait(n.t,base,h.t);
 const go=()=>{if(wait>0&&!REC.pend.includes(n))return;REC.pend=REC.pend.filter(x=>x!==n);addNote(n)};
 if(wait>0&&playing){REC.pend.push(n);REC.tm.push(setTimeout(go,wait*1000))}else go()}
function addNote(n){const L=S.lanes[REC.k],eps=1e-6;if(!L)return;
 L.notes=L.notes.filter(m=>!(m.p==n.p&&m.t<n.t+n.d-eps&&n.t<m.t+m.d-eps));L.notes.push(n);REC.added++;changed();
 const g=REC.g;if(g&&g.c.isConnected){const em=g.sc.parentNode.querySelector('.empty');if(em)em.remove()}ghosts();recUI()}
function ghosts(){const g=REC.g;if(!g||!g.c.isConnected||tab!==REC.k)return;g.redraw();if(!REC.on)return;
 const D=LANES[REC.k],x=g.c.getContext('2d'),now=ctx.currentTime;x.fillStyle=D.col;x.strokeStyle='#f5dbae';x.lineWidth=2;x.setLineDash([4,3]);
 const box=n=>{const i=D.hi-n.p;if(i<0||i>D.hi-D.lo)return;x.globalAlpha=.5;x.beginPath();x.roundRect(n.t*S.spb*g.cw+1,i*g.rh+3,Math.max(6,n.d*S.spb*g.cw-2),g.rh-6,4);x.fill();x.globalAlpha=1;x.stroke()};
 for(const n of REC.pend)box(n);for(const h of REC.held.values())if(h.rec){const n=place(h,now);if(n)box(n)}x.setLineDash([])}
function recUI(){const b=$('#lrec');if(!b)return;const on=REC.on&&REC.k==tab,cnt=on&&playing&&ctx.currentTime<t0;
 b.className='lrec'+(on?cnt?' arm':' on':'');b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=on?'Stop rec':'Rec';
 const st=$('#lstat');if(st&&!cnt)st.textContent=on?`Recording${REC.added?`: ${REC.added} note${REC.added>1?'s':''}`:'. Play along.'}`:REC.added?`Kept ${REC.added} note${REC.added>1?'s':''}. Undo takes the whole take back.`:''}
function recStart(k){unlock();REC.k=k;REC.added=0;snap();REC.snap=hist[hist.length-1];REC.on=true;
 if(!playing){const sb=spBeat(),n=REC.count?S.num:0,c0=ctx.currentTime+.12;
  if(n){const gs=new Set();let a=0;for(const g of S.group){gs.add(a);a+=g}
   for(let i=0;i<n;i++){AHD_=true;clickAt(c0+i*sb,i==0?2:gs.has(i)?1:0);AHD_=false;REC.tm.push(setTimeout(()=>{const st=$('#lstat');if(st&&REC.on)st.textContent='Count-in: '+(n-i)},(c0+i*sb-ctx.currentTime)*1000))}
   REC.tm.push(setTimeout(recUI,(c0+n*sb-ctx.currentTime)*1000+20))}
  start(c0+n*sb-ctx.currentTime-.08)}
 recUI()}
// finish the notes still held or waiting for their slot, in the section they were played in
function recFlush(){if(!REC.on)return;const now=ctx.currentTime;for(const h of [...REC.held.values()])keyOff(h.p,now);const pend=REC.pend;REC.pend=[];pend.forEach(addNote)}
function recStop(){if(!REC.on)return;recFlush();REC.tm.forEach(clearTimeout);REC.tm=[];REC.on=false;
 // an empty take shouldn't leave a dead step on the Undo stack
 if(!REC.added&&hist[hist.length-1]===REC.snap)unsnap()
 ghosts();recUI()}
function kbMark(p,on){const b=document.querySelector(`#kb [data-p="${p}"]`);if(b)b.classList.toggle('dn',on)}
function liveKeys(P,k,g){const D=LANES[k];REC.g=g;
 g.c.parentNode.closest('.rollwrap').insertAdjacentHTML('afterend',`<section class="live" aria-label="Live keys">
 <div class="row lrow"><button class="lrec" id="lrec" aria-pressed="false"><i></i><span>Rec</span></button>
 <span class="seg" id="lq" role="group" aria-label="Snap to">${[['step','Snap step'],['beat','Beat'],['','Free']].map(([q,n])=>`<button data-q="${q}" class="${q==REC.q?'on':''}">${n}</button>`).join('')}</span>
 <button class="chip ${REC.count?'on':''}" id="lcount" aria-pressed="${REC.count}">Count-in</button></div>
 <div class="kbrow"><button class="btn" id="kdn" aria-label="Octave down"><svg class="ic"><use href="#i-minus"/></svg></button><div class="kb" id="kb"></div><button class="btn" id="kup" aria-label="Octave up"><svg class="ic"><use href="#i-plus"/></svg></button></div>
 <div class="lstat" id="lstat" role="status"></div>
 <p class="hint">Play the keys to hear notes. Rec gives you a bar of clicks, then what you play over the loop lands on the grid, snapped to the nearest step. Go round again to add more; Undo takes back the whole take. On a computer, A to ; play and Z / X change octave.</p></section>`);
 $('#lrec').onclick=()=>REC.on?recStop():recStart(k);
 $('#lcount').onclick=e=>{REC.count=!REC.count;e.currentTarget.classList.toggle('on',REC.count);e.currentTarget.setAttribute('aria-pressed',REC.count)};
 for(const b of $('#lq').children)b.onclick=()=>{REC.q=b.dataset.q;for(const x of $('#lq').children)x.classList.toggle('on',x==b)};
 const lo=Math.floor(D.lo/12)*12,hi=Math.floor(D.hi/12)*12;
 const oct=d=>{for(const p of [...REC.held.keys()])keyOff(p);REC.base[k]=Math.max(lo,Math.min(hi-12,REC.base[k]+12*d));draw()};
 $('#kdn').onclick=()=>oct(-1);$('#kup').onclick=()=>oct(1);REC.oct=oct;
 const kb=$('#kb');
 function draw(){const whites=innerWidth<420?10:innerWidth<760?15:22,ps=[];let p=REC.base[k];
  while(ps.filter(x=>![1,3,6,8,10].includes(x%12)).length<whites)ps.push(p++);
  const wn=ps.filter(x=>![1,3,6,8,10].includes(x%12)).length,ww=100/wn;let wi=0,h='';
  for(const p of ps){const blk=[1,3,6,8,10].includes(p%12),dis=p<D.lo||p>D.hi?' disabled':'';
   if(blk)h+=`<button class="b" data-p="${p}" style="left:${wi*ww-ww*.3}%;width:${ww*.6}%" aria-label="${nname(p)}"${dis}></button>`;
   else{h+=`<button class="w" data-p="${p}" aria-label="${nname(p)}"${dis}>${p%12==0?nname(p):''}</button>`;wi++}}
  kb.innerHTML=h;$('#kdn').disabled=REC.base[k]<=lo;$('#kup').disabled=REC.base[k]>=hi-12}
 draw();
 const ptr=new Map();// pointer id -> pitch, so a finger can slide across keys
 const at=e=>{const b=document.elementFromPoint(e.clientX,e.clientY);return b&&b.parentNode==kb&&!b.disabled?+b.dataset.p:null};
 kb.addEventListener('pointerdown',e=>{e.preventDefault();if(kb.hasPointerCapture(e.pointerId))kb.releasePointerCapture(e.pointerId);const b=e.target;const p=b.parentNode==kb&&!b.disabled?+b.dataset.p:null;if(p==null)return;ptr.set(e.pointerId,p);keyOn(p,evTime(e))});
 kb.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const p=at(e),o=ptr.get(e.pointerId);if(p===o)return;const t=evTime(e);if(o!=null)keyOff(o,t);ptr.set(e.pointerId,p);if(p!=null)keyOn(p,t)});
 const up=e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(o!=null)keyOff(o,evTime(e))};
 kb.addEventListener('pointerup',up);kb.addEventListener('pointercancel',up);kb.addEventListener('pointerleave',up);
 kb.addEventListener('contextmenu',e=>e.preventDefault());
 recUI();if(REC.on&&REC.k==k)ghosts()}
setInterval(()=>{if(REC.on&&REC.held.size)ghosts()},90);
const kTyping=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey;
document.addEventListener('keydown',e=>{if($('#studio').hidden||!LANES[tab]||!$('#kb')||kTyping(e))return;const key=e.key.toLowerCase();
 if(key=='z'||key=='x'){REC.oct(key=='z'?-1:1);return}
 const i=KMAP.indexOf(key);if(i<0)return;e.preventDefault();if(e.repeat)return;const p=REC.base[tab]+i,D=LANES[tab];if(p<D.lo||p>D.hi)return;keyOn(p,evTime(e))});
document.addEventListener('keyup',e=>{const i=KMAP.indexOf(e.key.toLowerCase());if(i<0||!LANES[tab])return;keyOff(REC.base[tab]+i,evTime(e))});
window.addEventListener('blur',()=>{for(const p of [...REC.held.keys()])keyOff(p)});
