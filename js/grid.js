// Cadence: drawing the grids, and moving, stretching, selecting and copying notes and hits.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- grid drawing
let grids=[];
function lines(x,W,H,cw){x.lineWidth=1;const steps=total()*S.spb;
 for(let i=0;i<=steps;i++){const beat=i/S.spb,inBar=beat%S.num;let gs=false,a=0;for(const g of S.group){if(Math.abs(inBar-a)<1e-6)gs=true;a+=g}
  const bar=Math.abs(inBar)<1e-6,isBeat=Math.abs(beat-Math.round(beat))<1e-6;
  x.strokeStyle=bar?'rgba(245,219,174,.75)':gs?'rgba(245,219,174,.45)':isBeat?'rgba(245,219,174,.22)':'rgba(245,219,174,.08)';x.lineWidth=bar?2:gs?1.5:1;
  x.beginPath();x.moveTo(i*cw+.5,0);x.lineTo(i*cw+.5,H);x.stroke()}}
function bandFill(x,H,cw){const steps=total()*S.spb;let a=0,idx=0;
 for(let b=0;b<S.bars;b++)for(const g of S.group){if(idx%2){x.fillStyle='rgba(217,162,59,.07)';x.fillRect((b*S.num+a)*S.spb*cw,0,g*S.spb*cw,H)}a=(a+g)%S.num;idx++}}
// Small pictures beside the drum row names (art/sounds, cut down from art/batch-6). Rows without one keep the plain name.
const ROWICO={kick:'kick',boom:'kick',snare:'snare',ghost:'snare',clap:'snare',rim:'rim',tom:'tom',tomhi:'tom',tomlo:'tom',pedal:'hi-hat',chh:'hi-hat',ohh:'hi-hat',ride:'ride',bell:'ride',crash:'ride'};
// swap every row for the same job in another kit (kick for kick, closed hat for closed hat); an empty beat takes the kit's own rows
function kitOn(s,K){const map={};for(const k of s.drumRows){const d=DR[k];if(!d||k=='k808')continue;const n=K.map[d[2]];if(n&&n!==k)map[k]=n}
 const rows=[];for(const k of s.drumRows){const n=map[k]||k;if(!rows.includes(n))rows.push(n)}s.drumRows=rows;
 if(s.poly){const p={};for(const k in s.poly)p[map[k]||k]=s.poly[k];s.poly=p}
 for(const x of s.sec){const seen={};x.hits=x.hits.map(h=>map[h.k]?Object.assign({},h,{k:map[h.k]}):h).filter(h=>{const id=h.k+'@'+h.t;if(seen[id]){seen[id].v=Math.max(seen[id].v,h.v);return false}seen[id]=h;return true})}}
function swapKit(id){const K=KITS.find(x=>x.id==id);if(!K)return;stash();snap();
 if(!S.sec.some(x=>x.hits.length)){S.drumRows=K.rows.slice()}else kitOn(S,K);
 useSec(S.cur);changed();view();note('Now on the '+K.n+'. Undo puts the old sounds back.')}
// ---------- moving, stretching, selecting and copying notes and hits, by finger or mouse
// ed tells the grid about its track: list() and set(a) for the items, row(n)/setRow(n,i), stretch (notes have a length), direct (drag without Select on)
const SEL={on:false,tab:null,set:new Set(),bars:null};let CLIP=null;
const edNow=()=>{const g=grids[0];return g&&g.ed};
const selItems=()=>{const E=edNow();return E?E.list().filter(n=>SEL.set.has(n)&&E.row(n)>=0):[]};
const barOf=n=>Math.floor((n.t+1e-6)/S.num);
function selMode(on){SEL.on=on;SEL.set.clear();SEL.bars=null;selDraw()}
function selDraw(){if(grids[0])grids[0].redraw();selBar()}
function selBars(bs){SEL.bars=bs.length?new Set(bs):null;const E=edNow();SEL.set=new Set(E.list().filter(n=>E.row(n)>=0&&bs.includes(barOf(n))));selDraw()}
function selDel(){const its=new Set(selItems());if(!its.size)return;snap();const E=edNow();E.set(E.list().filter(n=>!its.has(n)));SEL.set.clear();SEL.bars=null;changed();selDraw()}
function selCopy(){const its=selItems();if(!its.length)return;const bs=SEL.bars&&[...SEL.bars].sort((a,b)=>a-b),first=bs?bs[0]:Math.min(...its.map(barOf));
 CLIP={kind:edNow().stretch?'notes':'hits',items:its.map(n=>Object.assign({},n,{t:n.t-first*S.num})),bars:bs?bs.map(b=>b-first):null,from:first+1};selBar();
 note('Copied. Now tap a bar under Paste to.')}
// whole bars replace the bars they land on; a few loose notes are added to what is there
function selPaste(b){const E=edNow();if(!CLIP||CLIP.kind!=(E.stretch?'notes':'hits'))return;snap();let a=E.list(),T=total();
 if(CLIP.bars){const over=new Set(CLIP.bars.map(x=>x+b));a=a.filter(n=>!over.has(barOf(n)))}
 let rows=false;const add=[];for(const c of CLIP.items){const n=Object.assign({},c,{t:c.t+b*S.num});if(n.t>=T-1e-6)continue;if(n.d)n.d=Math.min(n.d,T-n.t);
  if(!E.stretch&&!S.drumRows.includes(n.k)){S.drumRows.push(n.k);rows=true}
  if(E.fit)E.fit(n);if(!a.some(m=>E.row(m)==E.row(n)&&Math.abs(m.t-n.t)<1e-6))add.push(n)}
 E.set(a.concat(add));SEL.set=new Set(add);SEL.bars=null;changed();if(rows)view();else selDraw();showBar(b);
 note(CLIP.bars?(CLIP.bars.length>1?`Pasted from bar ${b+1} on.`:`Bar ${b+1} now matches the bar you copied.`):`Added to bar ${b+1}.`)}
function showBar(b){const g=grids[0];if(g){lastTouch=Date.now();g.sc.scrollLeft=b*S.num*S.spb*g.cw}}
const selChip=()=>`<button class="chip${SEL.on?' on':''}" id="selBtn" aria-pressed="${SEL.on}">Select</button>`;
function selBar(){const el=$('#selbar');if(!el)return;el.hidden=!SEL.on;const nb=$('#nbar');if(nb)nb.hidden=SEL.on;$('#selBtn').classList.toggle('on',SEL.on);$('#selBtn').setAttribute('aria-pressed',SEL.on);if(!SEL.on)return;
 const E=edNow(),n=selItems().length,bars=Array.from({length:S.bars},(_,i)=>i),paste=CLIP&&E&&CLIP.kind==(E.stretch?'notes':'hits'),all=SEL.bars&&SEL.bars.size==S.bars,w=E&&E.stretch?'note':'hit';
 const sx=['#selB','#selP'].map(q=>[q,$(q)?$(q).scrollLeft:0]);
 el.innerHTML=`<div class="selr"><span class="lab">Bar</span><span class="seg" id="selB" role="group" aria-label="Select whole bars">${bars.map(b=>`<button data-b="${b}" class="${SEL.bars&&SEL.bars.has(b)?'on':''}" aria-pressed="${!!(SEL.bars&&SEL.bars.has(b))}" aria-label="Bar ${b+1}">${b+1}</button>`).join('')}<button data-b="all" class="${all?'on':''}" aria-pressed="${!!all}">All</button></span><button class="chip" id="selDone">Done</button></div>
 <div class="selr"><button class="chip" id="selCopy"${n?'':' disabled'}>Copy</button><button class="chip" id="selDel"${n?'':' disabled'}>Delete</button>${paste?`<span class="lab">Paste to</span><span class="seg" id="selP" role="group" aria-label="Paste to a bar">${bars.map(b=>`<button data-b="${b}" aria-label="Paste to bar ${b+1}">${b+1}</button>`).join('')}</span>`:`<small role="status">${n?`${n} ${w}${n==1?'':'s'} selected. Drag one to move ${n==1?'it':'them'}.`:`Tap ${w}s, or hold and drag a box.`}</small>`}</div>`;
 for(const[q,l]of sx)if($(q))$(q).scrollLeft=l;
 for(const b of $('#selB').children)b.onclick=()=>{const cur=SEL.bars?[...SEL.bars]:[];if(b.dataset.b=='all'){selBars(all?[]:bars);return}const x=+b.dataset.b,on=cur.includes(x);selBars(on?cur.filter(y=>y!=x):cur.concat(x));if(!on)showBar(x)};
 if($('#selP'))for(const b of $('#selP').children)b.onclick=()=>selPaste(+b.dataset.b);
 $('#selDone').onclick=()=>selMode(false);$('#selCopy').onclick=selCopy;$('#selDel').onclick=selDel}
function selWire(){$('#selBtn').onclick=()=>selMode(!SEL.on)}
function gridEdit(g,ed,hit){const {c,cw,rh,sc}=g,st=()=>1/S.spb;let dn=null,raf=0;
 const at=e=>{const R=c.getBoundingClientRect();return[e.clientX-R.left,e.clientY-R.top]};
 // the note under a point; its right end (and a finger's width past it) is the handle that stretches it
 const grab=(x,y,touch)=>{const row=Math.floor(y/rh);let near=null;for(const n of ed.list()){if(ed.row(n)!==row)continue;const X=n.t*S.spb*cw,W=ed.stretch?Math.max(14,n.d*S.spb*cw):cw;
   if(x>=X&&x<X+W)return{n,edge:ed.stretch&&x>X+W-Math.min(touch?16:9,W*.4)};if(touch&&ed.stretch&&x>=X+W&&x<X+W+10)near={n,edge:true,past:true}}return near};
 const begin=mode=>{const n=dn.g.n;if(SEL.on&&!SEL.set.has(n)){SEL.set=new Set([n]);SEL.bars=null}
  const its=SEL.on?ed.list().filter(m=>SEL.set.has(m)&&ed.row(m)>=0):[n];dn.mode=mode;dn.its=its.map(m=>({n:m,t:m.t,d:m.d,row:ed.row(m)}));dn.dc=dn.dr=0;dn.snap=false;dn.lead=n;loop()};
 const apply=()=>{const[x,y]=at(dn.e),T=total(),I=dn.its;let dc=Math.round((x-dn.px)/cw),dr=Math.round((y-dn.py)/rh);
  if(dn.mode=='size'){dr=0;dc=Math.min(dc,...I.map(o=>Math.max(0,Math.floor((T-o.t-o.d)*S.spb+1e-6))))}
  else{dc=Math.max(dc,...I.map(o=>-Math.floor(o.t*S.spb+1e-6)));dc=Math.min(dc,...I.map(o=>Math.max(0,Math.floor((T-o.t-(o.d||st()))*S.spb+1e-6))));dr=Math.max(dr,...I.map(o=>-o.row));dr=Math.min(dr,...I.map(o=>g.rows.length-1-o.row))}
  if(dc===dn.dc&&dr===dn.dr)return;if(!dn.snap){snap();dn.snap=true}const row=dr!==dn.dr;dn.dc=dc;dn.dr=dr;
  for(const o of I){if(dn.mode=='size')o.n.d=Math.max(Math.min(o.d,st()),o.d+dc*st());else{o.n.t=Math.max(0,o.t+dc*st());ed.setRow(o.n,o.row+dr)}}
  if(row&&ed.hear)ed.hear(dn.lead);g.redraw()};
 const box=()=>{const[x,y]=at(dn.e);g.box=[Math.min(x,dn.px),Math.min(y,dn.py),Math.abs(x-dn.px),Math.abs(y-dn.py)];const[bx,by,bw,bh]=g.box;SEL.bars=null;
  SEL.set=new Set(ed.list().filter(n=>{const X=n.t*S.spb*cw,W=ed.stretch?n.d*S.spb*cw:cw,Y=ed.row(n)*rh;return ed.row(n)>=0&&X<bx+bw&&X+W>bx&&Y<by+bh&&Y+rh>by}));g.redraw()};
 // near the edge of the grid, keep scrolling so a drag can reach further
 const loop=()=>{cancelAnimationFrame(raf);const f=()=>{if(!dn||!dn.mode||!c.isConnected)return;lastTouch=Date.now();const R=sc.getBoundingClientRect(),x=dn.e.clientX,y=dn.e.clientY,l=sc.scrollLeft,t=sc.scrollTop;
   if(x>R.right-22&&x>dn.x+10)sc.scrollLeft+=5;else if(x<R.left+14&&x<dn.x-10)sc.scrollLeft-=5;if(y>R.bottom-14&&y>dn.y+10)sc.scrollTop+=4;else if(y<R.top+14&&y<dn.y-10)sc.scrollTop-=4;
   if(l!=sc.scrollLeft||t!=sc.scrollTop)dn.mode=='box'?box():apply();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
 const drop=()=>{if(dn)clearTimeout(dn.hold);dn=null;g.box=null;cancelAnimationFrame(raf)};
 const cancel=()=>{if(dn&&dn.its&&dn.snap){for(const o of dn.its){o.n.t=o.t;if(o.d)o.n.d=o.d;ed.setRow(o.n,o.row)}unsnap()}drop();g.redraw()};
 g.busy=()=>!!(dn&&dn.mode);
 c.addEventListener('pointerdown',e=>{lastTouch=Date.now();if(dn){cancel();return}if(e.button>0)return;const[px,py]=at(e),mouse=e.pointerType=='mouse';
  dn={id:e.pointerId,x:e.clientX,y:e.clientY,px,py,col:Math.floor(px/cw),row:Math.floor(py/rh),mouse,e,g:grab(px,py,!mouse)};
  if(mouse){c.setPointerCapture(e.pointerId);if(SEL.on&&!dn.g){dn.mode='box';box();loop()}else if(!dn.g)dn.res=hit(dn.col,dn.row,'down')||{};return}
  // hold still: a note is picked up into Select, an empty spot starts a box
  dn.hold=setTimeout(()=>{if(!dn||dn.mode||!$('#selbar'))return;try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}const was=SEL.on;SEL.on=true;dn.held=true;
   if(dn.g&&!dn.g.past){SEL.set.add(dn.g.n);SEL.bars=null;g.redraw()}else{if(!was)SEL.set.clear();dn.mode='box';box();loop()}},420)});
 const mine=e=>dn&&e.pointerId===dn.id;
 c.addEventListener('pointermove',e=>{if(!mine(e))return;dn.e=e;if(dn.res){if(dn.res.drag)dn.res.drag(Math.floor(at(e)[0]/cw));return}
  if(!dn.mode&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)>(dn.mouse?4:8)){clearTimeout(dn.hold);dn.moved=true;if(dn.g&&(ed.direct||SEL.on))begin(dn.g.edge?'size':'drag')}
  if(dn.mode=='box')box();else if(dn.mode)apply()});
 // a finger on a note, or drawing a box, must not scroll the grid; anywhere else it scrolls as usual
 c.addEventListener('touchmove',e=>{if(dn&&(dn.mode||dn.held||dn.g&&(ed.direct||SEL.on))&&e.cancelable)e.preventDefault()},{passive:false});
 c.addEventListener('contextmenu',e=>{if(dn&&!dn.mouse||e.pointerType=='touch')e.preventDefault()});
 c.addEventListener('pointerup',e=>{if(!mine(e))return;const d=dn;
  if(d.mode=='drag'||d.mode=='size'){const moved=d.dc||d.dr;if(d.snap&&!moved)unsnap();
   if(moved){const its=new Set(d.its.map(o=>o.n));ed.set(ed.list().filter(m=>its.has(m)||!d.its.some(o=>ed.row(o.n)==ed.row(m)&&Math.abs(o.n.t-m.t)<1e-6)));SEL.bars=null;changed()}drop();selDraw();return}
  drop();if(d.mode=='box'||d.held){selDraw();return}
  if(d.res)return;if(d.moved)return;
  if(SEL.on){SEL.bars=null;if(d.g&&!d.g.past)SEL.set.has(d.g.n)?SEL.set.delete(d.g.n):SEL.set.add(d.g.n);else SEL.set.clear();selDraw();return}
  hit(d.col,d.row,'tap',d.g&&!d.g.past?d.g.n:null)});
 c.addEventListener('pointercancel',e=>{if(mine(e))cancel()})}
function mkGrid(host,rows,rh,draw,hit,ed){
 const cw=S.spb==4?24:S.spb==3?30:S.spb==1?48:34;
 host.innerHTML='';const box=document.createElement('div');box.className='gridbox';
 const keys=document.createElement('div');keys.className='keys';
 rows.forEach(rw=>{const b=document.createElement('button');b.textContent=rw.label;if(rw.ico){const im=document.createElement('img');im.src=rw.ico;im.alt='';im.className='rico';im.onerror=()=>im.remove();b.prepend(im)}b.style.height=rh+'px';b.style.width=rw.w||'84px';if(rw.blk)b.className='blk';b.onclick=()=>{unlock();rw.aud()};keys.append(b)});
 const sc=document.createElement('div');sc.className='scroll';const inner=document.createElement('div');inner.className='inner';
 const c=document.createElement('canvas'),W=total()*S.spb*cw,H=rows.length*rh,dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(16777216/(W*H)));
 c.width=W*dpr;c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px';
 const head=document.createElement('div');head.className='head';head.style.transform='translateX(-10px)';
 inner.append(c,head);sc.append(inner);box.append(keys,sc);host.append(box);
 const g={c,cw,rh,sc,head,keys,rows,redraw(){const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  rows.forEach((rw,i)=>{if(rw.blk){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,i*rh,W,rh)}});bandFill(x,H,cw);
  x.strokeStyle='rgba(245,219,174,.07)';for(let i=1;i<rows.length;i++){x.beginPath();x.moveTo(0,i*rh+.5);x.lineTo(W,i*rh+.5);x.stroke()}
  lines(x,W,H,cw);draw(x,g);
  if(SEL.on){x.strokeStyle='#fff3d6';x.lineWidth=2.5;for(const n of ed.list())if(SEL.set.has(n)){const i=ed.row(n);if(i<0)continue;x.beginPath();x.roundRect(n.t*S.spb*cw+1.5,i*rh+2,Math.max(8,(ed.stretch?n.d*S.spb*cw:cw)-3),rh-4,5);x.stroke()}}
  if(g.box){x.fillStyle='rgba(255,243,214,.14)';x.strokeStyle='#fff3d6';x.lineWidth=1.5;x.setLineDash([5,4]);x.fillRect(...g.box);x.strokeRect(...g.box);x.setLineDash([])}},ed};
 sc.addEventListener('scroll',()=>{keys.scrollTop=sc.scrollTop;lastTouch=Date.now()},{passive:true});
 gridEdit(g,ed,hit);
 g.redraw();grids.push(g);selBar();return g}
