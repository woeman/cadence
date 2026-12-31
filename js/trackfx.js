// Cadence: the effects box under each track, and the Drums tab's groove tools.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- effects box under each track
let fxOpen=false;
const FXPRE=[['Clean',{}],['Warm',{flt:-.3,cmp:.3,rev:.15}],['Dub',{flt:-.2,dly:.45,dt:.75,fb:.55,rev:.25}],['Space',{rev:.6,dly:.2,dt:1,fb:.3}],['Lo-fi',{flt:-.55,cmp:.6,rev:.1}],['Filthy',{dirt:.7,cmp:.4}],['Pump',{sc:.7,cmp:.35}]];
const FXDIALS=[['dirt','Dirt',0,1,.05],['flt','Filter',-1,1,.01],['cmp','Squash',0,1,.01],['rev','Reverb',0,1,.01],['dly','Delay',0,1,.01],['fb','Echoes',0,.85,.01],['pan','Pan',-1,1,.05],['sc','Pump',0,1,.01]];
function fxSay(k,x,v){if(x=='pan')return Math.abs(v)<.03?'Centre':(v<0?'Left ':'Right ')+Math.round(Math.abs(v)*100)+'%';if(x=='flt')return v==0?'Open':v<0?'Darker '+Math.round(-v*100)+'%':'Thinner '+Math.round(v*100)+'%';return v?Math.round(v*100)+'%':'Off'}
function fxBox(k){const F=fxOf(k),dr=k=='drums';
 return `<details class="fx why" id="fxBox"${fxOpen?' open':''}><summary>Effects</summary><div class="fxin">
 <p class="hint">Shape this track on its own. Filter darkens it to the left and thins it to the right. Dirt drives it until it growls. Squash is a compressor that evens it out and makes it punchier. Reverb and Delay add room and echoes in time with the tempo. Pan places it left or right.${dr?'':' Pump ducks this track every time the kick hits, the breathing sidechain sound of dance music.'}</p>
 <div class="tools" id="fxPre">${FXPRE.filter(p=>!(dr&&p[1].sc)).map(([n])=>`<button class="chip" data-pre="${n}">${n}</button>`).join('')}</div>
 <div class="dials">${FXDIALS.filter(d=>!(dr&&d[0]=='sc')).map(([x,n,a,b,st])=>`<label class="dial"><span>${n} <output id="fo_${x}">${fxSay(k,x,F[x])}</output></span><input type="range" min="${a}" max="${b}" step="${st}" id="fx_${x}" value="${F[x]}"></label>`).join('')}</div>
 <div class="row"><label>Delay time <span class="seg" id="fxDt">${DTIMES.map(([v,n])=>`<button data-dt="${v}" class="${v==F.dt?'on':''}" aria-pressed="${v==F.dt}">${n}</button>`).join('')}</span></label></div></div></details>`}
function fxWire(k){const box=$('#fxBox');if(!box)return;box.ontoggle=()=>{fxOpen=box.open};
 const put=(o,undo)=>{if(undo)snap();S.fx=Object.assign({},S.fx);S.fx[k]=Object.assign(fxOf(k),o);if(k=='drums')delete S.fx[k].sc;changed()};
 let dn=0;for(const[x]of FXDIALS){const r=$('#fx_'+x);if(!r)continue;r.oninput=()=>{put({[x]:+r.value},!dn);dn=1;$('#fo_'+x).textContent=fxSay(k,x,+r.value)};r.onchange=()=>{dn=0}}
 for(const b of $('#fxDt').children)b.onclick=()=>{put({dt:+b.dataset.dt},true);for(const y of $('#fxDt').children){y.classList.toggle('on',y==b);y.setAttribute('aria-pressed',y==b)}};
 for(const b of $('#fxPre').children)b.onclick=()=>{const p=FXPRE.find(x=>x[0]==b.dataset.pre);snap();S.fx=Object.assign({},S.fx);S.fx[k]=Object.assign({},FXD,{pan:fxOf(k).pan},p[1]);changed();fxOpen=true;view();
  if(!playing){unlock();const t=ctx.currentTime+.05;if(k=='drums'){playDrum('kick',t,90);playDrum('snare',t+.3,80)}else playNote(secInst(k),k=='bass'?40:60,t,.25,90,bus[k])}}}
// ---------- groove tools on the Drums tab: swing, human feel, chance and polyrhythm
let hitChance=1;
const CHANCES=[[1,'Always'],[.75,'75%'],[.5,'50%'],[.25,'25%']];
const chanceSeg=()=>`<span class="seg" id="chance">${CHANCES.map(([v,n])=>`<button data-c="${v}" class="${v==hitChance?'on':''}" aria-pressed="${v==hitChance}">${n}</button>`).join('')}</span>`;
function chanceMark(x,cx,cy,c){x.font='700 10px "Archivo Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#011f1d';x.fillText(Math.round(c*100),cx,cy);x.textAlign='start';x.textBaseline='alphabetic'}
function grooveBox(){const swOff=S.spb==1||S.spb==3,pr=S.drumRows.filter(k=>k),cur=pr[0];
 return `<div class="groove" id="gbox"><h2>Groove</h2><p class="hint">Swing pushes every second step late. Human lets each part lean off the grid like a player. Chance lets a hit play only some of the time, so the loop never comes round exactly the same. A polyrhythm spreads a row's hits evenly over each bar, such as 3 against the ${S.num} beats.</p>
 <div class="dials"><label class="dial"><span>Swing <output id="gswv">${Math.round(S.swing*100)}%</output></span><input type="range" id="gsw" min=".5" max=".75" step=".01" value="${S.swing}"${swOff?' disabled':''}></label>
 <label class="dial"><span>Human <output id="gfv">${FEELNAME(feelAmt())}</output></span><input type="range" id="gfeel" min="0" max="1" step=".05" value="${feelAmt()}" aria-label="Human feel, from tight to loose"></label></div>
 ${S.spb==4?`<div class="row"><label>Swing the <span class="seg" id="sw16" role="group" aria-label="What the swing moves">${[[0,'8ths'],[1,'16ths'],[2,'16ths, not the kick']].map(([v,n])=>`<button data-v="${v}" class="${v==(S.sw16||0)?'on':''}" aria-pressed="${v==(S.sw16||0)}">${n}</button>`).join('')}</span></label></div>`:''}
 ${swOff?`<p class="hint">Swing needs a grid of 2 or 4 steps per beat (Setup).</p>`:''}
 <div class="row"><label>Chance for new hits ${chanceSeg()}</label></div>
 <div class="row"><label>Polyrhythm <select id="polyRow" aria-label="Row for the polyrhythm">${pr.map(k=>`<option value="${esc(k)}">${esc(dname(k))}</option>`).join('')}</select></label>
 <label>hits per bar <select id="polyN">${[0,2,3,4,5,6,7,8,9,11].map(n=>`<option value="${n}"${(S.poly&&S.poly[cur]||0)==n?' selected':''}>${n||'Off'}</option>`).join('')}</select></label></div>
 <div class="tools" id="polys">${S.poly?Object.keys(S.poly).filter(k=>S.drumRows.includes(k)).map(k=>`<button class="chip on" data-unpoly="${esc(k)}" aria-label="Stop the polyrhythm on ${esc(dname(k))}">${esc(dname(k))}: ${S.poly[k]} against ${S.num}<svg class="ic"><use href="#i-close"/></svg></button>`).join(''):''}</div></div>`}
function grooveWire(){if(!$("#gbox"))return;
 let sd=0;$('#gsw').onchange=()=>{sd=0};$('#gsw').oninput=e=>{if(!sd){snap();sd=1}S.swing=+e.target.value;$('#gswv').textContent=Math.round(S.swing*100)+'%';changed()};
 if($('#sw16'))for(const b of $('#sw16').children)b.onclick=()=>{snap();const v=+b.dataset.v;if(v)S.sw16=v;else delete S.sw16;changed();for(const x of $('#sw16').children){x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)}};
 let fd=0;$('#gfeel').oninput=e=>{if(!fd){snap();fd=1}S.feel=+e.target.value;if(!S.fs)S.fs='straight';$('#gfv').textContent=FEELNAME(S.feel);changed()};$('#gfeel').onchange=()=>{fd=0};
 for(const b of $('#chance').children)b.onclick=()=>{hitChance=+b.dataset.c;for(const x of $('#chance').children){x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)}};
 const pr=$('#polyRow'),pn=$('#polyN');
 pr.onchange=()=>{pn.value=String(S.poly&&S.poly[pr.value]||0)};
 pn.onchange=()=>{const k=pr.value,n=+pn.value;if(!k)return;snap();S.poly=Object.assign({},S.poly);if(n)S.poly[k]=n;else delete S.poly[k];if(!Object.keys(S.poly).length)delete S.poly;changed();view();if(n){const r=$('#polyRow');if(r)r.value=k;const q=$('#polyN');if(q)q.value=String(n)}};
 for(const b of $('#polys').children)b.onclick=()=>{snap();S.poly=Object.assign({},S.poly);delete S.poly[b.dataset.unpoly];if(!Object.keys(S.poly).length)delete S.poly;changed();view()}}
let hitVel=70;
function laneView(P,k){const L=S.lanes[k],D=LANES[k];
 P.innerHTML=`<div class="thead"><img class="ithumb" id="ith" alt="" hidden onerror="this.hidden=true"><button class="btn snd" id="inst" aria-haspopup="dialog" aria-label="Sound: ${esc(iname(secInst(k)))}${secOwn(k)?`, ${S.sec[S.cur].id} only`:''}">${esc(iname(secInst(k)))}${secOwn(k)?` <small class="only">${S.sec[S.cur].id} only</small>`:''} <svg class="ic"><use href="#i-chev"/></svg></button>
 <button class="chip ${L.mute?'on':''}" id="mute" aria-pressed="${L.mute}">${L.mute?'Muted':'Mute'}</button><button class="chip" id="humTrk" aria-label="Hum a tune onto this track">Hum</button>${trkBtn()}</div>
 <div class="trk" id="trk"${trkOpen?'':' hidden'}>${trackHead(D.name)}
 <div class="row"><label>Volume <input type="range" min="0" max="1.2" step=".01" value="${L.vol}" id="vol"></label></div>${secLvl(k)}
 <div class="row"><label>Chance for new notes ${chanceSeg()}</label></div>
 ${chordBar(k)}
 <div class="tools" style="margin:0 0 12px">${secOnly('notes')}<button class="btn" id="oct">Shift up an octave</button><button class="btn" id="octd">Shift down</button></div></div>
 <div class="nbar" id="nbar"><label><span class="lab">Length</span> <span class="seg" id="len" role="group" aria-label="Note length in steps, ${S.spb} per beat">${[1,2,3,4,6,8].map(n=>`<button data-n="${n}" class="${n==noteLen?'on':''}">${n}</button>`).join('')}</span></label>${selChip()}</div>
 <div class="selbar" id="selbar" hidden></div>
 <div id="g" class="rollwrap"></div>${songLabel()}
 ${k=='bass'&&S.why?`<details class="why" id="why" style="margin-top:10px"><summary>Why it works</summary><p>${esc(S.why)}</p><button class="linkbtn" id="whyX">Hide this note</button></details>`:''}
 <p class="hint gfoot">Tap the grid to add a note of the chosen length (${S.spb} steps make a beat), tap a note to remove it. Drag a note to move it, or drag its right end to stretch it. Hold and drag an empty spot to select several. Tap a key on the left to hear it.</p>
 ${fxBox(k)}`;
 fxWire(k);trkWire();selWire();
 const ith=()=>{const si=secInst(k),a=USER[si]?'badges/sampler':famArt(si),im=$('#ith');im.hidden=!a||a==ART[k];if(!im.hidden)im.src='art/'+a+'.webp'};ith();
 $('#inst').onclick=()=>pickSound(k);
 let vd=0;$('#vol').onchange=()=>{vd=0};$('#vol').oninput=e=>{if(!vd){snap();vd=1}L.vol=+e.target.value;setBus();changed()};lvlWire(k);
 $('#mute').onclick=()=>{L.mute=!L.mute;setBus();changed();view()};
 for(const b of $('#len').children)b.onclick=()=>{noteLen=+b.dataset.n;for(const x of $('#len').children)x.classList.toggle('on',x==b)};
 for(const b of $('#chance').children)b.onclick=()=>{hitChance=+b.dataset.c;for(const x of $('#chance').children){x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)}};
 chordWire(k);
 if($('#clr'))$('#clr').onclick=()=>{snap();L.notes=[];changed();view()};
 $('#clrTrack').onclick=()=>clearTrack(k);
 if($('#whyX'))$('#whyX').onclick=()=>{delete S.why;changed();view()};
 $('#humTrk').onclick=()=>cadenceHum.open(k,'studio');
 $('#oct').onclick=()=>{snap();L.notes.forEach(n=>n.p=Math.min(108,n.p+12));changed();view()};
 $('#octd').onclick=()=>{snap();L.notes.forEach(n=>n.p=Math.max(21,n.p-12));changed();view()};
 const pitches=[];for(let p=D.hi;p>=D.lo;p--)pitches.push(p);
 const rows=pitches.map(p=>({label:nname(p),blk:[1,3,6,8,10].includes(p%12),aud:()=>{unlock();playNote(secInst(k),p,ctx.currentTime+.01,.5,90,bus[k])},w:'58px'}));
 const g=mkGrid($('#g'),rows,26,(x,g)=>{const em=L.notes.length&&g.sc.parentNode.querySelector('.empty');if(em)em.remove();const K=keyOf();if(K){x.fillStyle='rgba(242,200,104,.09)';const sc=SCALES[K.sc][1];pitches.forEach((p,i)=>{const d=(p-K.r+120)%12;if(sc.includes(d)){x.fillStyle=d?'rgba(242,200,104,.08)':'rgba(242,200,104,.17)';x.fillRect(0,i*26,g.c.width,26)}})}
  for(const n of L.notes){const i=D.hi-n.p;if(i<0||i>=pitches.length||n.t>=total())continue;
   const X=n.t*S.spb*g.cw,Wd=Math.max(6,n.d*S.spb*g.cw-2);x.globalAlpha=(.55+.45*n.v/100)*(n.c?.45+.4*n.c:1);x.fillStyle=D.col;x.strokeStyle='#011f1d';x.lineWidth=1.5;
   x.beginPath();x.roundRect(X+1,i*26+3,Wd,20,4);x.fill();x.stroke();x.globalAlpha=1;if(n.c)chanceMark(x,X+Math.min(Wd/2,14),i*26+13,n.c)}},
 (col,row,mode,n)=>{let p=pitches[row];if(p==null)return;const t=col/S.spb,eps=1e-6;
   let i=L.notes.findIndex(n=>n.p==p&&n.t<=t+eps&&t<n.t+n.d-eps);if(i<0&&n)i=L.notes.indexOf(n);snap();
   if(i>=0){L.notes.splice(i,1);changed();g.redraw();return null}
   if(CT.snap&&keyOf())p=toScale(p);
   const ps=CT.on?chordAt(p,k):[p],add=[];
   for(const q of ps){if(L.notes.some(n=>n.p==q&&n.t<=t+eps&&t<n.t+n.d-eps))continue;const n={t,d:Math.min(noteLen/S.spb,total()-t),p:q,v:CT.on?78:85};if(hitChance<1)n.c=hitChance;L.notes.push(n);add.push(n)}
   if(!add.length){unsnap();return null}
   unlock();for(const n of add)playNote(secInst(k),n.p,ctx.currentTime+.01,Math.min(.6,n.d*spBeat()),n.v,bus[k]);changed();g.redraw();
   if(CT.on&&add.length)$('#chordSay').textContent='Placed '+chordName(p,k)+': '+add.map(n=>nname(n.p)).join(' ');
   return{drag:c2=>{const d=Math.min(Math.max(1,c2-col+1)/S.spb,total()-t);if(add.length&&d!==add[0].d){for(const n of add)n.d=d;g.redraw();changed()}}}},
 {list:()=>L.notes,set:a=>{L.notes=a},row:n=>{const i=D.hi-n.p;return i>=0&&i<pitches.length?i:-1},setRow:(n,i)=>{n.p=D.hi-i},stretch:true,direct:true,
  fit:n=>{while(n.p>D.hi)n.p-=12;while(n.p<D.lo)n.p+=12},hear:n=>{unlock();playNote(secInst(k),n.p,ctx.currentTime+.01,.3,n.v,bus[k])}});
 // start scrolled near the middle of the range
 const mid=Math.max(0,(D.hi-(k=='bass'?45:k=='lead'?77:68))*26);g.sc.scrollTop=mid;g.keys.scrollTop=mid;
 if(!L.notes.length){const em=document.createElement('div');em.className='empty';em.textContent=k=='lead'?'Your melody goes here. Pick a note length, then tap the grid, or tap Hum and sing it.':'Nothing here yet. Tap the grid to add notes.';g.sc.parentNode.append(em)}
 liveKeys(P,k,g)}

// the sound library for other parts of the app and for tests: pick sounds by id
window.cadenceSounds={lib:LIB,ids:()=>Object.keys(INST),drums:()=>Object.keys(DR),kits:KITS,name:iname,drumName:dname,
 load:id=>ensure(instFiles(id)),loadDrum:k=>ensure(drumFiles(k)),
 play:(id,p,dur)=>{unlock();ensure(instFiles(id)).then(()=>playNote(id,p??60,ctx.currentTime+.02,dur??.6,88,bus.lead))},hit:k=>hearDrum(k),previews:()=>PREVIEWS.slice(),
 // starts and stops every sound once (quietly) and lists any that fail to load or play
 async selfTest(){const bad=[],sink=ctx.createGain();sink.gain.value=0;sink.connect(master);
  for(const id in INST){try{if(await ensure(instFiles(id)))bad.push(id+': a file did not load');const st=startVoice(id,60,ctx.currentTime+.01,60,sink);if(!st)bad.push(id+': no sound');else st(ctx.currentTime+.06)}catch(e){bad.push(id+': '+e.message)}}
  for(const k in DR)if(k!='k808'&&await ensure(drumFiles(k)))bad.push(k+': file did not load');return bad}};
