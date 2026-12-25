// Cadence: the form as a timeline, and automation.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- arranger: the form as a timeline, one row per track, plus automation lanes drawn over the song
// S.auto = [{k: track, x: 'vol'|'flt'|'rev'|'dly', pts: [[beat in the song, 0-1], ...]}], played in Play song
const ATR=[['drums','Drums','d','#f5dbae'],['piano','Piano','p',LANES.piano.col],['bass','Bass','b',LANES.bass.col],['lead','Lead','l',LANES.lead.col]];
const AUTOX=[['vol','Volume'],['flt','Filter'],['rev','Reverb'],['dly','Delay']];
const APX=6; // pixels per beat on the timeline
let autoOn=false;
function autoVal(pts,b){if(!pts.length)return null;if(b<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(b<=pts[i][0]){const[a,va]=pts[i-1],[z,vz]=pts[i];return z>a?va+(vz-va)*(b-a)/(z-a):vz}return pts[pts.length-1][1]}
// every tick while the song plays: move each automated setting to where its line is now
function autoRun(){if(!S.songPlay||!S.auto||!S.auto.length)return;const b=pos(),now=ctx.currentTime;autoOn=true;
 for(const A of S.auto){const v=autoVal(A.pts,b);if(v==null)continue;const n=FXN[A.k],F=fxOf(A.k);
  if(A.x=='vol'){const base=(A.k=='drums'?(S.drumMute?0:S.drumVol??1):(S.lanes[A.k].mute?0:S.lanes[A.k].vol))*gate(A.k);bus[A.k].gain.setTargetAtTime(base*v,now,.03)}
  else if(A.x=='flt'){const f=v*2-1;n.flt.type=f>0?'highpass':'lowpass';n.flt.frequency.setTargetAtTime(Math.abs(f)<.02?20000:fltHz(f),now,.03)}
  else if(A.x=='rev')n.rsend.gain.setTargetAtTime(v*.9,now,.03);
  else if(A.x=='dly')n.dsend.gain.setTargetAtTime(v*.8,now,.03)}}
function slotBeats(){return S.order.map(id=>{const i=secIx(id);return(i==S.cur?S.bars:S.sec[i].bars)*S.num})}
function arrHTML(){const sb=slotBeats(),W=sb.reduce((a,b)=>a+b,0)*APX,om=omPad();let x=0;
 const head=S.order.map((id,oi)=>{const w=sb[oi]*APX,h=`<span class="ahd" data-oi="${oi}" style="left:${x}px;width:${w}px">${id}</span>`;x+=w;return h}).join('');
 const rows=ATR.map(([k,n,c,col])=>{let x=0;return `<div class="arow"><span class="alab">${n}</span><div class="acells" style="width:${W}px">${S.order.map((id,oi)=>{const w=sb[oi]*APX,i=secIx(id),d=secD(i),has=k=='drums'?d.hits.length>0||!!(S.poly&&Object.keys(S.poly).length):d.notes[k].length>0,on=!om[oi].includes(c);
  const b=`<button class="clip${on?' on':''}${has?'':' empty'}" data-clip="${oi}" data-tr="${c}" style="left:${x}px;width:${w-2}px;--c:${col}" aria-pressed="${on}" aria-label="${n} in ${id}, number ${oi+1} in the form: ${on?'playing':'sitting out'}${has?'':' (nothing written)'}"></button>`;x+=w;return b}).join('')}</div></div>`}).join('');
 const lanes=(S.auto||[]).map((A,ai)=>`<div class="arow"><span class="alab">${ATR.find(t=>t[0]==A.k)[1]} ${AUTOX.find(t=>t[0]==A.x)[1].toLowerCase()}<button class="x" data-rmauto="${ai}" aria-label="Remove this automation lane"><svg class="ic"><use href="#i-close"/></svg></button></span><canvas class="alane" data-ai="${ai}" width="${W}" height="56" style="width:${W}px" aria-label="Automation line. Tap to add a point, tap a point to remove it."></canvas></div>`).join('');
 return `<h3>Arrangement</h3><p class="hint">Each block is one track in one part of the form. Tap a block to make that track sit out there, such as no drums in the first A, or the bass only in the bridge. Automation lines move a track's volume, filter, reverb or delay across the song: tap a lane to add a point, tap a point to take it away. They play in Play song.</p>
 <div class="arr" id="arr"><div class="arow ahead"><span class="alab"></span><div class="acells" style="width:${W}px">${head}</div></div>${rows}${lanes}</div>
 <div class="row" style="margin-top:8px"><label>Automate <select id="autoK">${ATR.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><select id="autoX" aria-label="Setting to automate">${AUTOX.map(([x,n])=>`<option value="${x}">${n}</option>`).join('')}</select><button class="btn mus" id="autoAdd">Add lane</button></div>`}
function arrWire(P){if(!$('#arr'))return;const say=t=>{const e=$('#sgmsg');if(e)e.textContent=t};
 for(const b of P.querySelectorAll('[data-clip]'))b.onclick=()=>{const oi=+b.dataset.clip,c=b.dataset.tr,om=omPad();snap();om[oi]=om[oi].includes(c)?om[oi].replace(c,''):om[oi]+c;S.omute=om;changed();
  const on=!om[oi].includes(c);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',b.getAttribute('aria-label').replace(/playing|sitting out/,on?'playing':'sitting out'));if(!S.songPlay)say('Tap Play song to hear the arrangement.')};
 $('#autoAdd').onclick=()=>{const k=$('#autoK').value,x=$('#autoX').value;S.auto=S.auto||[];if(S.auto.some(A=>A.k==k&&A.x==x)){say('That lane is already there.');return}if(S.auto.length>=8){say('Eight automation lanes is the most.');return}
  snap();const F=fxOf(k),start=x=='vol'?1:x=='flt'?(F.flt+1)/2:x=='rev'?F.rev:F.dly;S.auto.push({k,x,pts:[[0,Math.round(start*100)/100]]});changed();view();if(!S.songPlay)say('Automation plays in Play song.')};
 for(const b of P.querySelectorAll('[data-rmauto]'))b.onclick=()=>{snap();S.auto.splice(+b.dataset.rmauto,1);if(!S.auto.length)delete S.auto;changed();setBus();view()};
 const tot=slotBeats().reduce((a,b)=>a+b,0);
 for(const c of P.querySelectorAll('.alane')){const A=S.auto[+c.dataset.ai],H=56;
  const draw=()=>{const x=c.getContext('2d'),W=c.width;x.clearRect(0,0,W,H);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,W,H);
   let a=0;x.strokeStyle='rgba(245,219,174,.25)';for(const b of slotBeats()){a+=b;x.beginPath();x.moveTo(a*APX+.5,0);x.lineTo(a*APX+.5,H);x.stroke()}
   const col=ATR.find(t=>t[0]==A.k)[3],Y=v=>H-4-v*(H-8);x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.moveTo(0,Y(autoVal(A.pts,0)));for(const[b,v] of A.pts)x.lineTo(b*APX,Y(v));x.lineTo(W,Y(A.pts.length?A.pts[A.pts.length-1][1]:0));x.stroke();
   x.fillStyle=col;for(const[b,v] of A.pts){x.beginPath();x.arc(b*APX,Y(v),5,0,7);x.fill()}};
  draw();
  c.onclick=e=>{const r=c.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,b=Math.max(0,Math.min(tot,Math.round(px/APX))),v=Math.round(Math.max(0,Math.min(1,(H-4-py)/(H-8)))*100)/100;
   snap();const i=A.pts.findIndex(([pb,pv])=>Math.abs(pb*APX-px)<12&&Math.abs(H-4-pv*(H-8)-py)<16);
   if(i>=0&&A.pts.length>1)A.pts.splice(i,1);else{A.pts=A.pts.filter(p=>p[0]!=b);A.pts.push([b,v]);A.pts.sort((p,q)=>p[0]-q[0])}changed();draw()}}}
