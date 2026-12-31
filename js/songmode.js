// Cadence: song mode: sections and their order; the play bar's buttons.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- song mode: sections (A, B, ...) chained in an order such as A A B A
// S.lanes[k].notes, S.hits and S.bars always hold the section being edited (S.sec[S.cur]); the other
// sections keep their own bars, notes and hits. Sounds, tempo, meter and drum rows are shared.
// S.order lists section ids in play order; S.songPlay picks between looping the section and playing the song.
const SIDS='ABCDEFGH'; // songify() runs before this line (from demo()), so it spells the ids out
// pattern from outside: check its sections the same way clean() checks the top-level pattern
// a note's own lean off the grid, kept small
function lean(o,x){if(x.lg===1)o.lg=1;if(fin(x.o)&&x.o)o.o=Math.round(clamp(x.o,-.12,.12,0)*1000)/1000;if(fin(x.c)&&x.c<1)o.c=Math.round(clamp(x.c,.05,1,1)*100)/100;return o}
function songClean(o,n){
 const notes=a=>(Array.isArray(a)?a:[]).filter(x=>x&&fin(x.t)&&fin(x.d)&&fin(x.p)&&x.t>=0&&x.d>0).map(x=>lean({t:x.t,d:Math.min(x.d,240),p:Math.round(clamp(x.p,0,127,60)),v:Math.round(clamp(x.v,1,127,85))},x));
 if(Array.isArray(n.sec)){o.sec=n.sec.slice(0,8).filter(x=>x&&typeof x=='object').map(x=>{const nt={};for(const k in LANES)nt[k]=notes(x.notes&&x.notes[k]);
  const si={};if(x.inst&&typeof x.inst=='object')for(const k in LANES)if(okInst(x.inst[k]))si[k]=x.inst[k];
  const sv={};if(x.vol&&typeof x.vol=='object')for(const k of ['piano','bass','lead','drums'])if(fin(x.vol[k]))sv[k]=clamp(x.vol[k],0,2,1);
  return{id:x.id,name:typeof x.name=='string'?x.name:'',bars:Math.round(clamp(x.bars,1,128,4)),notes:nt,...(Object.keys(si).length?{inst:si}:{}),...(Object.keys(sv).length?{vol:sv}:{}),hits:(Array.isArray(x.hits)?x.hits:[]).filter(h=>h&&fin(h.t)&&h.t>=0&&okDrum(h.k)).map(h=>lean({t:h.t,k:h.k,v:Math.round(clamp(h.v,1,127,70))},h))}});
  o.cur=n.cur;o.order=Array.isArray(n.order)?n.order:[];if(Array.isArray(n.omute))o.omute=n.omute.slice(0,32)}
 o.songPlay=!!n.songPlay;return songify(o)}
// section i as played: the one being edited comes from the live pattern
function secD(i){if(i==S.cur){const notes={};for(const k in LANES)notes[k]=S.lanes[k].notes;return{id:S.sec[i].id,bars:S.bars,notes,hits:S.hits,inst:S.sec[i].inst,vol:S.sec[i].vol}}const x=S.sec[i];return{id:x.id,bars:x.bars,notes:x.notes,hits:x.hits,inst:x.inst,vol:x.vol}}
const secIx=id=>S.sec.findIndex(x=>x.id==id);
function playSecs(){return S.songPlay?S.order.map((id,oi)=>{const d=secD(secIx(id));d.out=S.omute&&S.omute[oi]||'';return d}).filter(d=>d.notes):[secD(S.cur)]}
const songBeats=()=>playSecs().reduce((a,d)=>a+d.bars*S.num,0);
const plen=()=>S.songPlay?songBeats():total();
// where a play position (in beats) falls: which slot of the order, and the beat inside that section
function where(p){if(!S.songPlay)return{oi:-1,mine:true,local:p};let a=0;const L=playSecs();
 for(let oi=0;oi<L.length;oi++){const B=L[oi].bars*S.num;if(p<a+B-1e-9||oi==L.length-1)return{oi,mine:L[oi].id==S.sec[S.cur].id,local:p-a};a+=B}
 return{oi:-1,mine:false,local:0}}
let nowOi=-2;
function markNow(oi){if(oi===nowOi)return;nowOi=oi;const id=oi>=0?S.order[oi]:null;
 for(const b of document.querySelectorAll('#secbar [data-sec]'))b.classList.toggle('now',b.dataset.sec===id);
 for(const li of document.querySelectorAll('#form [data-oi],#arr [data-oi]'))li.classList.toggle('now',+li.dataset.oi===oi)}
// keep the section being edited written back into S.sec before the sections are changed
function stash(){const x=S.sec[S.cur];x.bars=S.bars;x.hits=S.hits;x.notes={};for(const k in LANES)x.notes[k]=S.lanes[k].notes}
function useSec(i){S.cur=i;const x=S.sec[i];S.bars=x.bars;S.hits=x.hits;for(const k in LANES)S.lanes[k].notes=x.notes[k]}
function goSec(id){const i=secIx(id);if(i<0||i==S.cur)return;recFlush();stash();retime(()=>useSec(i));changed();sync()}
function newSec(copy){if(S.sec.length>=SIDS.length)return null;recFlush();stash();const id=[...SIDS].find(c=>!S.sec.some(x=>x.id==c)),me=S.sec[S.cur];
 const x=copy?{id,name:'',bars:me.bars,notes:dup(me.notes),hits:dup(me.hits),...(me.inst?{inst:dup(me.inst)}:{}),...(me.vol?{vol:dup(me.vol)}:{})}:{id,name:'',bars:me.bars,notes:{piano:[],bass:[],lead:[]},hits:[]};
 snap();retime(()=>{S.sec.push(x);if(S.order.length<32){S.order.push(id);S.omute=omPad();S.omute[S.order.length-1]=''}useSec(S.sec.length-1)});changed();sync();return id}
const omPad=()=>S.order.map((_,i)=>S.omute&&S.omute[i]||'');
function delSec(id){const i=secIx(id);if(i<0||S.sec.length<2)return;stash();snap();
 retime(()=>{const curId=S.sec[S.cur].id,om=omPad();S.sec.splice(i,1);S.omute=om.filter((_,oi)=>S.order[oi]!=id);S.order=S.order.filter(x=>x!=id);if(!S.order.length){S.order=[S.sec[0].id];S.omute=['']}
  if(curId==id)useSec(0);else S.cur=secIx(curId)});changed();sync()}
// o: the new form; om: which tracks sit out in each slot (left out, slots keep theirs by position and new ones play everything)
function setOrder(o,om){const was=omPad();snap();retime(()=>{S.order=o.slice(0,32);if(!S.order.length)S.order=[S.sec[S.cur].id];S.omute=S.order.map((_,i)=>(om?om[i]:was[i])||'')});changed();if(tab=='song')view();secbar()}
function setPlayMode(on){if(!!S.songPlay==on)return;if(!on&&autoOn){autoOn=false;setBus()}retime(()=>S.songPlay=on);changed();secbar()}
const mmss=s=>Math.floor(Math.round(s)/60)+':'+String(Math.round(s)%60).padStart(2,'0');
// the strip stays where you had scrolled it, moved only as far as it takes to show the section being edited
function secSee(at){const s=$('#secbar .secs'),b=s&&s.querySelector('.on');if(!b)return;s.scrollLeft=at;const r=s.getBoundingClientRect(),q=b.getBoundingClientRect();
 if(q.left<r.left+2)s.scrollLeft+=q.left-r.left-2;else if(q.right>r.right-2)s.scrollLeft+=q.right-r.right+2}
// one section looping needs no strip: it shows on the Song tab, and everywhere once there is a second section
function secShow(){const one=S.sec.length<2&&S.order.length<2&&tab!='song';$('#secbar').hidden=one;document.body.classList.toggle('onesec',one)}
function secbar(){secShow();const el=$('#secbar');if(!el)return;nowOi=-2;const me=S.sec[S.cur],at=el.querySelector('.secs')?.scrollLeft||0;
 el.innerHTML=`<span class="lbl">Section</span><span class="secs">${S.sec.map(x=>`<button class="sec${x.id==me.id?' on':''}" data-sec="${x.id}" aria-pressed="${x.id==me.id}" aria-label="Edit section ${x.id}${x.name?' '+esc(x.name):''}">${x.id}${x.name?`<small>${esc(x.name)}</small>`:''}</button>`).join('')}${S.sec.length<SIDS.length?`<button class="sec add" id="secAdd" aria-label="New section, a copy of ${me.id}"><svg class="ic"><use href="#i-plus"/></svg></button>`:''}</span>
 <span class="seg" id="pmode"><button data-m="0" class="${S.songPlay?'':'on'}" aria-pressed="${!S.songPlay}">Loop ${me.id}</button><button data-m="1" class="${S.songPlay?'on':''}" aria-pressed="${!!S.songPlay}">Play song</button></span>`;
 for(const b of el.querySelectorAll('[data-sec]'))b.onclick=()=>goSec(b.dataset.sec);
 secSee(at);
 if($('#secAdd'))$('#secAdd').onclick=()=>{newSec(true)};
 for(const b of $('#pmode').children)b.onclick=()=>setPlayMode(b.dataset.m=='1')}
// the lengths to pick from, with the one it has now if a loaded song uses another (up to 16)
const barOpts=b=>[...new Set([1,2,3,4,6,8,b])].sort((x,y)=>x-y);
function songView(P){const me=S.sec[S.cur],beats=S.order.reduce((a,id)=>{const i=secIx(id);return a+(i==S.cur?S.bars:S.sec[i].bars)*S.num},0),bars=beats/S.num;
 P.innerHTML=`<h2>Song</h2><p class="hint">A song is a few sections in a row, like A A B A. Add a section, change it, then tap Play song.</p>
 <h3>Play order</h3><ol class="form" id="form">${S.order.map((id,oi)=>{const x=S.sec[secIx(id)];return `<li data-oi="${oi}"><b>${id}</b>${x&&x.name?`<i>${esc(x.name)}</i>`:''}<button class="x" data-rm="${oi}" aria-label="Remove ${id}, number ${oi+1} in the form"><svg class="ic"><use href="#i-close"/></svg></button></li>`}).join('')}</ol>
 <p class="hint">${bars} bar${bars==1?'':'s'} · ${mmss(beats*spBeat())} at ${S.bpm} bpm</p>
 <div class="tools" style="margin-top:0;align-items:center"><span>Add to the end:</span>${S.sec.map(x=>`<button class="btn" data-addo="${x.id}" aria-label="Add ${x.id} to the end">${x.id}</button>`).join('')}${S.sec.length>=2?`<button class="btn mus" id="aaba">Make it ${S.sec[0].id} ${S.sec[0].id} ${S.sec[1].id} ${S.sec[0].id}</button>`:''}</div>
 <h3>Sections</h3><ul class="list secl">${S.sec.map((x,i)=>{const cur=i==S.cur,b=cur?S.bars:x.bars;return `<li${cur?' class="cur"':''}><span class="slet">${x.id}</span><input class="field" data-nm="${x.id}" value="${esc(x.name)}" maxlength="20" placeholder="Name, e.g. Bridge" aria-label="Name of section ${x.id}">${x.inst||x.vol?`<small class="sswap">${secTags(x)}</small>`:''}<select data-bars="${x.id}" aria-label="Bars in section ${x.id}">${barOpts(b).map(n=>`<option value="${n}"${n==b?' selected':''}>${n} bar${n==1?'':'s'}</option>`).join('')}</select><span class="sbtns">${cur?'<button class="btn" disabled>Editing</button>':`<button class="btn mus" data-ed="${x.id}">Edit</button>`}${S.sec.length>1?`<button class="btn" data-del="${x.id}">Delete</button>`:''}</span></li>`}).join('')}</ul>
 <div class="tools">${S.sec.length<SIDS.length?`<button class="btn red" id="secCopy">Copy ${me.id} to a new section</button><button class="btn" id="secNew">New empty section</button>`:'<span class="hint">Eight sections is the most a song can have.</span>'}</div><div class="msg" id="sgmsg" role="status"></div>
 ${arrHTML()}`;
 const say=t=>{const e=$('#sgmsg');if(e)e.textContent=t};
 for(const b of P.querySelectorAll('[data-rm]'))b.onclick=()=>{if(S.order.length<2){say('A song needs at least one section in its form.');return}const o=S.order.slice(),om=omPad();o.splice(+b.dataset.rm,1);om.splice(+b.dataset.rm,1);setOrder(o,om)};
 for(const b of P.querySelectorAll('[data-addo]'))b.onclick=()=>{if(S.order.length>=32){say('The form is full at 32 sections.');return}setOrder(S.order.concat(b.dataset.addo))};
 if($('#aaba'))$('#aaba').onclick=()=>{const a=S.sec[0].id,b=S.sec[1].id;setOrder([a,a,b,a],['','','',''])};
 arrWire(P);
 // a name shows as you type it, written in place: a redraw when you leave the box would swallow the tap that left it
 for(const i of P.querySelectorAll('[data-nm]')){let nd=0;i.oninput=()=>{const x=S.sec[secIx(i.dataset.nm)];if(!x)return;if(!nd){snap();nd=1}x.name=i.value.trim().slice(0,20);changed();
   const put=(e,t)=>{let n=e.querySelector(t);if(!x.name){if(n)n.remove();return}if(!n){n=document.createElement(t);e.insertBefore(n,e.children[1]||null)}n.textContent=x.name};
   for(const li of $('#form').children)if(S.order[li.dataset.oi]==x.id)put(li,'i');
   const b=document.querySelector(`#secbar [data-sec="${x.id}"]`);if(b){put(b,'small');b.setAttribute('aria-label','Edit section '+x.id+(x.name?' '+x.name:''))}};
  i.onchange=()=>{nd=0}}
 for(const sl of P.querySelectorAll('[data-bars]'))sl.onchange=()=>{const i=secIx(sl.dataset.bars);if(i<0)return;snap();retime(()=>{if(i==S.cur)S.bars=+sl.value;else S.sec[i].bars=+sl.value});changed();view()};
 for(const b of P.querySelectorAll('[data-ed]'))b.onclick=()=>goSec(b.dataset.ed);
 let armed=null,armT;
 for(const b of P.querySelectorAll('[data-del]'))b.onclick=()=>{const id=b.dataset.del;clearTimeout(armT);
  armed=null;const n=S.sec.length;delSec(id);if(S.sec.length<n)undoToast('Section '+id+' deleted.',undoLast)};
 const inForm=id=>S.order.includes(id)?' and is added to the end of the form.':'. The form is full at 32 sections, so it is not in the song yet.';
 if($('#secCopy'))$('#secCopy').onclick=()=>{const from=S.sec[S.cur].id,id=newSec(true);if(id)say(id+' is a copy of '+from+inForm(id))};
 if($('#secNew'))$('#secNew').onclick=()=>{const id=newSec(false);if(id)say(id+' is empty'+inForm(id)+' Drum rows are shared, and it plays the song\'s sounds.')};
 nowOi=-2}

function sync(){bgLoad();$('#bpm').value=S.bpm;$('#meterTxt').textContent=S.num+'/'+S.den;$('#click').classList.toggle('on',S.click);$('#click').setAttribute('aria-pressed',S.click);secbar();view()}
$('#play').onclick=()=>playing?stop():playGo();
// start once this song's sounds have loaded (most are already here; a new sound may take a moment)
async function playGo(){unlock();if(!isReady()){$('#play').setAttribute('aria-busy','true');note('Loading sounds…');const s=S,fail=await ready((d,t)=>{if(view_=='studio'&&!playing)note('Loading sounds… '+d+' of '+t)});$('#play').removeAttribute('aria-busy');if(view_!='studio'||playing)return;
 if(!isReady()&&S!==s)return playGo();if(fail)note(fail==1?'One sound could not load, so its notes stay silent. Check your connection.':fail+' sounds could not load, so their notes may stay silent. Check your connection.')}if(!playing)start()}
const setBpm=v=>{v=Math.max(30,Math.min(320,v||S.bpm));if(v!=S.bpm){snapRun('bpm');retime(()=>S.bpm=v);changed()}$('#bpm').value=v};
$('#bpm').onchange=e=>setBpm(+e.target.value);
$('#tdn').onclick=()=>setBpm(S.bpm-2);
$('#tup').onclick=()=>setBpm(S.bpm+2);
$('#meterBtn').onclick=()=>{tab='setup';tabs();view();$('#panel').scrollIntoView({behavior:'smooth',block:'start'})};
$('#click').onclick=()=>{S.click=!S.click;changed();sync()};
function stepHist(from,fromS,to,toS){recStop();const h=from.pop();if(!h)return;stash();to.push(JSON.stringify(S));toS.push(curSong);curSong=fromS.pop()??null;saveCur();retime(()=>{S=JSON.parse(h);sampBack(h)});setBus();changed();sync();histUI();undoStale()}
$('#undo').onclick=()=>stepHist(hist,histSong,redoH,redoSong);
$('#redo').onclick=()=>stepHist(redoH,redoSong,hist,histSong);
histUI();
document.addEventListener('keydown',e=>{if($('#studio').hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('#sheet'))return;const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&(k=='z'||k=='y')){e.preventDefault();$(k=='y'||e.shiftKey?'#redo':'#undo').click()}
 else if(SEL.on&&(k=='delete'||k=='backspace')){e.preventDefault();selDel()}
 else if(SEL.on&&k=='escape')selMode(false)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#modal').hidden){$('#mNo').click();return}if(e.code=='Space'&&!$('#studio').hidden&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();playing?stop():playGo()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)micDrop()});
{let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;let d='';for(let i=0;i<70;i++){const x=rnd()*400,y=rnd()*400,l=8+rnd()*60,an=(-.5+rnd()*.35)*Math.PI;d+=`<path d='M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(an)*l).toFixed(1)} ${(Math.sin(an)*l).toFixed(1)}' stroke='%23${rnd()<.6?'f5dbae':'000000'}' stroke-opacity='${(.05+rnd()*.12).toFixed(2)}' stroke-width='${(.4+rnd()*.9).toFixed(1)}'/>`}
 document.documentElement.style.setProperty('--scr',`url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' fill='none' stroke-linecap='round'>${d}</svg>")`)}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(tab=='sampler'&&!micOn())wave()},150)});
tabs();sync();
