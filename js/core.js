// Cadence: the state S, undo and redo, saving, and the helpers everything uses.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
const $=s=>document.querySelector(s);
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
// the sound library (sounds.js): instruments by id, drum and texture sounds by id, kits
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const LIB=window.CadenceSoundLib,SETS=LIB.SETS,INST=LIB.I,DR=LIB.DR,KITS=LIB.KITS,FAMS=LIB.FAMS,DGRP=LIB.DGRP;
const DEF808={pitch:46,depth:.55,decay:.9,punch:.6};
const dname=k=>USER[k]?USER[k].name:DR[k]?DR[k][0]:'Missing sample';
const iname=k=>USER[k]?'Sample: '+USER[k].name:INST[k]?INST[k].n:'Missing sound';
const okInst=k=>typeof k=='string'&&(has(INST,k)||/^u\d+$/.test(k));
const okDrum=k=>typeof k=='string'&&(has(DR,k)||/^u\d+$/.test(k));
const LANES={piano:{name:'Piano',lo:43,hi:79,col:'#e3a83b'},bass:{name:'Bass',lo:28,hi:55,col:'#8fd0c2'},lead:{name:'Lead',lo:53,hi:88,col:'#e86a4c'}};
// practice-first: the part you are practising (S.part), the track it plays on, and its name in "Mute my ..."
const PLANE={bass:'bass',keys:'piano',gtr:'piano',lead:'lead',drums:'drums'},PWORD={bass:'bass',keys:'keys',gtr:'guitar',drums:'drums',lead:'melody'};
const partMuted=()=>S.part=='drums'?!!S.drumMute:!!(S.part&&S.lanes[PLANE[S.part]].mute);
function partLbl(){const b=document.getElementById('partBtn');if(!b)return;const p=S&&Object.prototype.hasOwnProperty.call(PLANE,S.part)?S.part:null;b.hidden=!p;if(!p)return;
 const m=partMuted();b.textContent='Mute my '+PWORD[p];b.classList.toggle('on',m);b.setAttribute('aria-pressed',m);b.setAttribute('aria-label','Mute your '+PWORD[p]+' part so you can play it')}
// a remix from the remix maker gets Spin again in place of the Groove chip
function spinLbl(){const b=document.getElementById('spinBtn'),g=document.getElementById('grooveBtn');if(!b||!g)return;const r=!!(S&&S.remix&&window.cadenceRemix);b.hidden=!r;g.hidden=r}
const NN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const nname=p=>NN[p%12]+(Math.floor(p/12)-1);

// demo: original groove over Ebm9 / Bbm7, 3+2 feel
function demo(){
 const s={v:1,bpm:168,num:5,den:4,group:[3,2],spb:2,swing:.62,bars:4,rev:.25,click:false,
  lanes:{piano:{inst:'piano',vol:.8,mute:false,notes:[]},bass:{inst:'bass',vol:.9,mute:false,notes:[]},lead:{inst:'sax',vol:.8,mute:false,notes:[]}},
  drumRows:['ride','hat','snare','ghost','stick','kick'],hits:[]};
 const E=[54,58,61,65],B=[56,58,61,65];
 [E,B,E,B].forEach((ch,b)=>{const o=b*5;[[0,.9,78],[2.5,.45,68],[3.5,1.3,82]].forEach(([t,d,v])=>ch.forEach(p=>s.lanes.piano.notes.push({t:o+t,d,p,v})))});
 const bl=[[[0,39,1.4],[1.5,34,.45],[2,39,.9],[3,42,.9],[4,41,.9]],[[0,34,1.4],[1.5,41,.45],[2,44,.9],[3,37,.9],[4,38,.9]],[[0,39,1.4],[1.5,34,.45],[2,37,.9],[3,39,.9],[4,41,.9]],[[0,34,1.4],[1.5,37,.45],[2,41,.9],[3,44,.9],[4,40,.9]]];
 bl.forEach((bar,b)=>bar.forEach(([t,p,d])=>s.lanes.bass.notes.push({t:b*5+t,d,p,v:t%1?80:96})));
 for(let b=0;b<4;b++){const o=b*5,h=(t,k,v)=>s.hits.push({t:o+t,k,v});
  [[0,92],[1,78],[1.5,58],[2,84],[3,90],[3.5,60],[4,80]].forEach(([t,v])=>h(t,'ride',v));
  h(1,'hat',70);h(3,'hat',72);h(3,'kick',45);if(b%2==0){h(0,'kick',58);h(2.5,'ghost',42)}else{h(4,'stick',72);h(4.5,'ghost',36)}}
 return songify(s)}
// songs made with the old anthem maker used its own sounds; play them on the nearest built-in ones
const OLDKIT={rkick:'kick',rsnare:'snare',thigh:'tom',tlow:'tom'},OLDINST={acoustic:'piano',dist:'piano',rbass:'bass',voice:'sax'};
// sounds taken out of the library (cheesy ones, Dec 2026) open on the nearest good sound
for(const k in window.CadenceSoundLib.GONE.inst)OLDINST[k]=window.CadenceSoundLib.GONE.inst[k];
for(const k in window.CadenceSoundLib.GONE.drum)OLDKIT[k]=window.CadenceSoundLib.GONE.drum[k];
function oldIds(n){if(!n||typeof n!='object')return n;const hk=h=>{if(h&&typeof h=='object'&&typeof h.k=='string'&&Object.prototype.hasOwnProperty.call(OLDKIT,h.k))h.k=OLDKIT[h.k]};
 if(n.lanes&&typeof n.lanes=='object')for(const k in n.lanes){const L=n.lanes[k];if(L&&typeof L=='object'&&typeof L.inst=='string'&&Object.prototype.hasOwnProperty.call(OLDINST,L.inst))L.inst=OLDINST[L.inst]}
 if(n&&Array.isArray(n.sec))for(const x of n.sec){const I=x&&x.inst;if(I&&typeof I=='object')for(const k in I)if(typeof I[k]=='string'&&Object.prototype.hasOwnProperty.call(OLDINST,I[k]))I[k]=OLDINST[I[k]]}
 if(Array.isArray(n.drumRows))n.drumRows=[...new Set(n.drumRows.map(k=>typeof k=='string'&&Object.prototype.hasOwnProperty.call(OLDKIT,k)?OLDKIT[k]:k))];
 if(n.poly&&typeof n.poly=='object')for(const k of Object.keys(n.poly))if(Object.prototype.hasOwnProperty.call(OLDKIT,k)){const v=n.poly[k];delete n.poly[k];if(!(OLDKIT[k] in n.poly))n.poly[OLDKIT[k]]=v}
 if(Array.isArray(n.hits))n.hits.forEach(hk);
 if(Array.isArray(n.sec))for(const x of n.sec)if(x&&typeof x=='object'){if(Array.isArray(x.hits))x.hits.forEach(hk);delete x.snd}
 return n}
// these run as the first beat opens, just below, so they live here and not with song mode, sounds and the title page
function defGroup(n){if(n==5)return[3,2];if(n==7)return[2,2,3];if(n%3==0)return Array(n/3).fill(3);if(n%2==0)return Array(n/2).fill(2);const g=Array((n-3)/2).fill(2);g.push(3);return g}
function secInstTidy(x){if(!x.inst||typeof x.inst!='object'||Array.isArray(x.inst)){delete x.inst;return}const o={};for(const k of ['piano','bass','lead'])if(typeof x.inst[k]=='string'&&x.inst[k])o[k]=x.inst[k];if(Object.keys(o).length)x.inst=o;else delete x.inst}
function secVolTidy(x){if(!x.vol||typeof x.vol!='object'||Array.isArray(x.vol)){delete x.vol;return}const o={};for(const k of ['piano','bass','lead','drums']){const g=x.vol[k];if(typeof g=='number'&&isFinite(g)){const r=Math.round(Math.min(2,Math.max(0,g))*100)/100;if(r!==1)o[k]=r}}if(Object.keys(o).length)x.vol=o;else delete x.vol}
// own: this phone's own beat reopening, so notes hidden by a shorter length or meter stay to come back, as they do before a reload
function songify(s,own){const top={id:'A',name:'',bars:s.bars,notes:{},hits:s.hits};for(const k in s.lanes)top.notes[k]=s.lanes[k].notes;
 const seen=new Set();let sec=(Array.isArray(s.sec)?s.sec:[]).filter(x=>x&&typeof x=='object'&&typeof x.id=='string'&&'ABCDEFGH'.includes(x.id)&&x.id.length==1&&!seen.has(x.id)&&seen.add(x.id)).slice(0,8);
 let cur=Number.isInteger(s.cur)&&sec[s.cur]?s.cur:0;
 if(!sec.length)sec=[top];else{top.id=sec[cur].id;top.name=sec[cur].name;if(sec[cur].inst)top.inst=sec[cur].inst;if(sec[cur].vol)top.vol=sec[cur].vol;sec[cur]=top}
 // a section holds at most 16 bars. A longer one is split into sections of 16 that follow it wherever it plays, while
 // there are letters free; notes and hits that still start past a section's end are dropped, never piled into it
 const bpb=Number.isInteger(s.num)&&s.num>=1?s.num:4,on=(t,a,b)=>t>=a&&t<b;
 for(let i=0;i<sec.length;i++){const x=sec[i];if(x===top||!Number.isInteger(x.bars)||x.bars<=16)continue;
  const add=[];for(let b0=16;b0<x.bars&&sec.length+add.length<8;b0+=16){const id=[...'ABCDEFGH'].find(c=>!sec.some(y=>y.id===c)&&!add.some(y=>y.id===c)),n=Math.min(16,x.bars-b0),a=b0*bpb,e=(b0+n)*bpb,nt={};
   for(const k of ['piano','bass','lead'])nt[k]=(x.notes&&Array.isArray(x.notes[k])?x.notes[k]:[]).filter(q=>on(q.t,a,e)).map(q=>Object.assign({},q,{t:q.t-a}));
   add.push({id,name:((typeof x.name=='string'?x.name:'')+' '+(b0/16+1)).slice(0,20),bars:n,notes:nt,...(x.inst&&typeof x.inst=='object'?{inst:Object.assign({},x.inst)}:{}),...(x.vol&&typeof x.vol=='object'?{vol:Object.assign({},x.vol)}:{}),hits:(Array.isArray(x.hits)?x.hits:[]).filter(h=>on(h.t,a,e)).map(h=>Object.assign({},h,{t:h.t-a}))})}
  x.bars=16;if(!add.length)continue;sec.splice(i+1,0,...add);
  if(Array.isArray(s.order)){const om=Array.isArray(s.omute)&&s.omute.length==s.order.length?s.omute:null,o2=[],m2=[];
   s.order.forEach((id,oi)=>{const ids=id===x.id?[id,...add.map(y=>y.id)]:[id];for(const j of ids){o2.push(j);m2.push(om?om[oi]:'')}});s.order=o2;if(om)s.omute=m2}
  i+=add.length}
 for(const x of sec){x.name=typeof x.name=='string'?x.name.slice(0,20):'';secInstTidy(x);secVolTidy(x);x.bars=Number.isInteger(x.bars)?Math.min(16,Math.max(1,x.bars)):4;
  if(!x.notes||typeof x.notes!='object')x.notes={};for(const k of ['piano','bass','lead'])if(!Array.isArray(x.notes[k]))x.notes[k]=[];if(!Array.isArray(x.hits))x.hits=[];
  const end=own?Infinity:x.bars*bpb;for(const k of ['piano','bass','lead'])if(x.notes[k].some(q=>!(q.t<end))){x.notes[k]=x.notes[k].filter(q=>q.t<end);if(x===top&&s.lanes[k])s.lanes[k].notes=x.notes[k]}
  if(x.hits.some(h=>!(h.t<end))){x.hits=x.hits.filter(h=>h.t<end);if(x===top)s.hits=x.hits}}
 const om=Array.isArray(s.omute)&&Array.isArray(s.order)&&s.omute.length==s.order.length?s.omute:[],keep=[];
 s.sec=sec;s.cur=cur;s.order=(Array.isArray(s.order)?s.order:[]).filter((i,oi)=>sec.some(x=>x.id===i)&&keep.push(om[oi])).slice(0,32);if(!s.order.length)s.order=sec.map(x=>x.id);
 // arranger: which tracks sit out in each slot of the form, as letters d p b l (drums, piano, bass, lead)
 s.omute=s.order.map((_,oi)=>typeof keep[oi]=='string'?[...new Set(keep[oi].replace(/[^dpbl]/g,''))].join(''):'');
 s.songPlay=!!s.songPlay;return s}
function blank(num,den,bpm){return songify({v:1,bpm,num,den,group:defGroup(num),spb:2,swing:.5,bars:2,rev:.2,click:true,k808:Object.assign({},DEF808),
 lanes:{piano:{inst:'piano',vol:.8,mute:false,notes:[]},bass:{inst:'bass',vol:.9,mute:false,notes:[]},lead:{inst:'sax',vol:.8,mute:false,notes:[]}},
 drumRows:['chh','ohh','snare','kick','k808'],hits:[]})}
let S;try{const raw=localStorage.getItem('cadence.v1');S=oldIds(JSON.parse(raw));if(S&&JSON.stringify(S)!==raw)localStorage.setItem('cadence.v1',JSON.stringify(S))}catch(e){}
if(!S||S.v!==1)S=blank(4,4,100);else S=songify(S,true);
const hist=[],histSong=[];let saveT;
// which saved song is loaded right now (kept alongside undo so Undo puts it back too)
let curSong=null;try{curSong=localStorage.getItem('cadence.song')}catch(e){}
const redoH=[],redoSong=[];
function snap(){hist.push(JSON.stringify(mine()));histSong.push(curSong);if(hist.length>60){hist.shift();histSong.shift()}redoH.length=redoSong.length=0;histUI()}
// one undo step for a run of the same small change, such as tempo taps or a slider being dragged (k: which control)
let runK='',runT=0,runH=null;
function snapRun(k){const now=Date.now();if(runK!==k||now-runT>1500||redoH.length||hist[hist.length-1]!==runH)snap();runK=k;runT=now;runH=hist[hist.length-1]}
function unsnap(){hist.pop();histSong.pop();histUI()}
function histUI(){const u=$('#undo'),r=$('#redo');if(u){u.setAttribute('aria-disabled',!hist.length);r.setAttribute('aria-disabled',!redoH.length)}}
// the 808 sandbox plays through the studio's own scheduler and effects by lending it a song of its own. MINE is your beat meanwhile: it is
// what gets saved and what Undo keeps, and lend(null) (any change of screen does it, see show()) puts it back
let MINE=null;
const mine=()=>MINE||S;
function lend(s){if(s===null&&!MINE)return;if(playing)stop();if(!MINE)MINE=S;S=s?songify(s):MINE;ONCE=null;if(!s)MINE=COVER=null;EDITS++;setBus()}
let EDITS=0; // counts changes, so the scheduler knows to lay its notes again
function changed(){EDITS++;if(S.sec)stash();if(typeof fxApply=='function')fxApply();bgLoad();clearTimeout(saveT);saveT=setTimeout(saveNow,300)}
function saveNow(){clearTimeout(saveT);saveT=0;try{localStorage.setItem('cadence.v1',JSON.stringify(mine()));saveBad('beat',false);return true}catch(e){saveBad('beat',true);return false}}
// a save that fails says so, in a bar that stays until a save works again
const BADSAVE={beat:false,sound:false};
function saveBad(k,bad){if(BADSAVE[k]===bad)return;BADSAVE[k]=bad;let w=$('#savewarn');if(!BADSAVE.beat&&!BADSAVE.sound){if(w)w.remove();return}
 if(!w){w=document.createElement('div');w.id='savewarn';w.setAttribute('role','alert');$('.wrap').prepend(w)}
 w.innerHTML=`<span><b>${BADSAVE.beat?'Your beat is not being saved.':'Your new sound is not saved.'}</b> This device has no room left for Cadence, so it will be gone when you close the app. Back up now, then delete saved songs or sounds you don't need.</span><button class="btn red" data-bak>Back up</button>`}
// ask the browser not to clear Cadence's storage when the phone runs low
let askedKeep=false;function keepStore(){if(askedKeep)return;askedKeep=true;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}}
addEventListener('pagehide',()=>{if(saveT)saveNow()});
// ---------- folds: the extras on a screen sit behind a heading, and each stays open or shut as you left it
let FOLDS={};try{FOLDS=JSON.parse(localStorage.getItem('cadence.folds'))||{}}catch(e){}
const foldIs=id=>FOLDS[id]||FOLDS.all?' open':'';
const foldBox=(id,name,html)=>`<details class="why" data-fold="${id}"${foldIs(id)}><summary>${name}</summary><div class="fxin">${html}</div></details>`;
for(const d of document.querySelectorAll('details[data-fold]'))d.open=!!foldIs(d.dataset.fold);
document.addEventListener('toggle',e=>{const d=e.target,id=d.dataset&&d.dataset.fold;if(!id||!!FOLDS[id]==d.open)return;if(d.open)FOLDS[id]=1;else delete FOLDS[id];try{localStorage.setItem('cadence.folds',JSON.stringify(FOLDS))}catch(x){}},true);
