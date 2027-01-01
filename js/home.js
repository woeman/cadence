// Cadence: the title page, modes, guide and practice click.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- title page, modes and guide
function isEmpty(){const has=x=>x&&(x.hits&&x.hits.length||Object.values(x.notes||{}).some(n=>n&&n.length));
 return !S.hits.length&&!S.poly&&!Object.values(S.lanes).some(l=>l.notes.length)&&!(S.sec||[]).some(has)}
const VIEWS=['home','studio','challenge','packs','sandbox808','makers','listen','learn','extras','newbeat','groove','tribute','remix','aisong','aisongs','aiprompt','library','diary','practice','humtune','playalong','styles','solo','ear','guide'];let view_='home';
// the menu each screen sits under, so the header can take you back to it
const UP={diary:'listen',newbeat:'makers',packs:'makers',groove:'makers',tribute:'makers',remix:'makers',aisong:'makers',humtune:'makers',library:'listen',aisongs:'listen',aiprompt:'listen',challenge:'learn',playalong:'learn',styles:'learn',solo:'learn',ear:'learn',practice:'learn',guide:'extras'},UPN={makers:'Make',listen:'Listen',learn:'Learn',extras:'Help'};let upTo=null;
function show(v){lend(null);document.body.classList.toggle('instudio',v=='studio');if(v=='licks'){GO.part='bass';saveGO();v='groove'} // the bass lick maker is now the groove maker's Bass part
 if(!VIEWS.includes(v))v='home';view_=v;document.body.classList.toggle('inner',v!='home'&&v!='studio');for(const id of VIEWS)$('#'+id).hidden=id!=v;
 const up=UP[v]&&(v=='remix'&&upTo=='listen'?'listen':UP[v]),hu=$('#hup');if(UPN[v])upTo=v;hu.hidden=!up;if(up){hu.dataset.go=up;hu.innerHTML='<svg class="ic"><use href="#i-back"/></svg>'+UPN[up];hu.setAttribute('aria-label','Back to '+UPN[up])}document.body.classList.toggle('hasup',!!up);
 if(v!='studio'&&playing)stop();if(v!='studio')micDrop();if(v!='practice')pStop();if(PAUSED)carOff();if(window.cadenceHum)cadenceHum.show(v); // first: it may have been playing the beat its own way
 if(v=='extras')bakWhen();if(v=='listen'){aiShelf();libBase().then(u=>{$('#libBtn').hidden=!u})}
 if(v=='home'){const e=isEmpty();$('#mainTxt').textContent=e?'Start a beat':'Carry on';$('#contTxt').textContent=e?'Tap squares, then tap play':'Your beat in '+S.num+'/'+S.den;$('#delBeat').hidden=e;$('#homeTop').classList.toggle('two',!e)}
 else $('#homeMsg').textContent='';
 if(v=='studio'){tabs();sync()}if(v=='newbeat')nbInit();if(v=='groove'){gM=null;grInit()}if(v=='practice')pInit();if(v=='aisong')aiInit();if(v=='aisongs')aiShelf(true);if(v=='library')libShow();if(window.cadenceLessons)cadenceLessons.show(v);if(window.cadencePlayalong)cadencePlayalong.show(v);if(window.cadenceChallenge)cadenceChallenge.show(v);if(window.cadencePacks)cadencePacks.show(v);if(window.cadenceDiary)cadenceDiary.show(v);if(window.cadenceKit808)cadenceKit808.show(v);if(window.cadenceTribute)cadenceTribute.show(v);if(window.cadenceRemix)cadenceRemix.show(v);if(window.cadencePrompt)cadencePrompt.show(v);scrollTo(0,0)}
// views live in history state, not the hash, because #p= is the share link
function go(v){if(v!=view_){try{history.pushState({v},'')}catch(e){}}show(v)}
addEventListener('popstate',e=>{const x=$('#modal').hidden?$('#shDone')||$('#chShut'):$('#mNo');if(!x)show(e.state&&e.state.v||'home');else{x.click();try{history.pushState({v:view_},'')}catch(x){}}});
function modal(text,ok){return new Promise(res=>{$('#mText').textContent=text;$('#mOk').textContent=ok;$('#modal').hidden=false;$('#mOk').focus();
 const end=v=>{$('#modal').hidden=true;res(v)};$('#mOk').onclick=()=>end(true);$('#mNo').onclick=()=>end(false)})}
// no "are you sure": swap it straight away and offer Undo for a few seconds
async function replaceBeat(fn){const had=!isEmpty();snap();retime(fn);curSong=null;saveCur();setBus();changed();
 if(had)undoToast('Your old beat is swapped out.',undoLast);return true}
// takes back everything since the note came up, so a tap on the grid in between does not use up the Undo
function undoLast(){const i=hist.lastIndexOf($('#undoT')._h);if(i>=0)for(let n=hist.length-i;n>0;n--)$('#undo').click();if(view_=='home')show('home')}
// once Undo has already taken it back, the note goes
function undoStale(){const t=$('#undoT');if(t&&t._h&&!hist.includes(t._h)){undoShut()}}
// puts the note away: after a few seconds, once Undo is tapped, or with its X
function undoShut(){const t=$('#undoT');t._h=null;clearTimeout(t._t);t.classList.remove('on');t.querySelector('.btn').onclick=null}
function undoToast(text,fn){const n=$('#note');if(n)n.classList.remove('on');
 let t=$('#undoT');if(!t){t=document.createElement('div');t.id='undoT';t.className='toast undo';t.setAttribute('role','status');t.innerHTML='<span></span><button class="btn red">Undo</button><button class="tx" aria-label="Close"><svg class="ic"><use href="#i-close"/></svg></button>';t.querySelector('.tx').onclick=undoShut;document.body.append(t)}
 t.firstChild.textContent=text;t._h=fn===undoLast?hist[hist.length-1]:null;clearTimeout(t._t);const b=t.querySelector('.btn');
 b.onclick=()=>{clearTimeout(t._t);t.classList.remove('on');b.onclick=null;fn()};
 requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('on')));t._t=setTimeout(undoShut,6000)}
// the big Delete on the title page: clears the beat at once; a saved copy in Saved songs stays
$('#delBeat').onclick=()=>{if(isEmpty())return;recStop();if(playing)stop();const was=curSong&&songs().find(x=>x.id==curSong);
 snap();retime(()=>{S=blank(S.num,S.den,S.bpm)});curSong=null;saveCur();setBus();changed();tab='drums';show('home');
 undoToast(was?'Beat deleted. Your saved copy is still in Saved songs.':'Beat deleted.',undoLast)};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-go],[data-show]');if(!b)return;unlock();
 if(b.dataset.show){tab=b.dataset.show;go('studio');return}
 const g=b.dataset.go;
 if(g=='demo'){if(await replaceBeat(()=>{S=demo()})){tab='drums';go('studio')}return}
 if(g=='sampler'){tab='sampler';go('studio');return}
 if(g=='songs'){tab='setup';go('studio');const l=$('#panel [data-fold=songs]');if(l){l.open=true;scrollTo(0,l.getBoundingClientRect().top+scrollY-8)}return}
 go(g)});
$('#homeBtn').onclick=()=>go('home');
// new beat
const PRE=[[4,4],[3,4],[5,4],[6,8],[7,8],[9,8]];
function nbInit(){$('#nbNum').innerHTML=Array.from({length:14},(_,i)=>i+2).map(n=>`<option${n==4?' selected':''}>${n}</option>`).join('');$('#nbDen').value='4';
 $('#presets').innerHTML=PRE.map(([n,d])=>`<button class="chip" data-n="${n}" data-d="${d}" aria-pressed="false"><span class="meter">${n}/${d}</span></button>`).join('');
 const mark=()=>{for(const c of $('#presets').children){const on=c.dataset.n==$('#nbNum').value&&c.dataset.d==$('#nbDen').value;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)}};
 for(const c of $('#presets').children)c.onclick=()=>{$('#nbNum').value=c.dataset.n;$('#nbDen').value=c.dataset.d;mark()};
 $('#nbNum').onchange=$('#nbDen').onchange=mark;mark()}
$('#nbGo').onclick=async()=>{const n=+$('#nbNum').value,d=+$('#nbDen').value,t=Math.max(30,Math.min(320,+$('#nbBpm').value||100));
 if(await replaceBeat(()=>{S=blank(n,d,t)})){tab='drums';go('studio')}};
// reset everything: the beat, saved songs and every sound added; badges stay
$('#resetAll').onclick=async()=>{if(!await modal('Delete your beat, your saved songs and every sound you have uploaded or recorded? Your badges stay. This cannot be undone.','Delete everything'))return;
 stop();for(const k of ['cadence.v1','cadence.song','cadence.songs','cadence.uid'])try{localStorage.removeItem(k)}catch(e){}
 const db=await dbp;if(db){try{db.transaction('samples','readwrite').objectStore('samples').clear()}catch(e){}}
 for(const k in USER)delete USER[k];for(const k in BIN)delete BIN[k];uid=0;raw=null;if(window.cadenceFlip)cadenceFlip.forget();hist.length=0;histSong.length=0;redoH.length=redoSong.length=0;histUI();curSong=null;S=blank(4,4,100);setBus();changed();tab='drums';
 show('home');$('#homeMsg').textContent='Everything is cleared.'};
// meter practice
let pPlay=false,pTimer=null,pNext=0,pBeat=0,pQ=[],pN=5,pD=4,pG=[3,2],pT=120;
const PPRE=[[5,4,[3,2]],[7,8,[2,2,3]],[7,4,[4,3]],[9,8,[2,2,2,3]],[11,8,[3,3,3,2]],[6,8,[3,3]]];
function pInit(){$('#pMsg').textContent='';$('#pNum').innerHTML=Array.from({length:14},(_,i)=>i+2).map(n=>`<option${n==pN?' selected':''}>${n}</option>`).join('');$('#pDen').value=pD;$('#pGrp').value=pG.join('+');$('#pBpm').value=pT;$('#pBpmO').textContent=pT+' bpm';
 $('#pPresets').innerHTML=PPRE.map(([n,d,g],i)=>`<button class="chip${n==pN&&d==pD&&g.join()==pG.join()?' on':''}" data-i="${i}"><span class="meter">${n}/${d}</span> ${g.join('+')}</button>`).join('');
 for(const c of $('#pPresets').children)c.onclick=()=>{const was=pPlay;pStop();const[n,d,g]=PPRE[c.dataset.i];pN=n;pD=d;pG=g.slice();pInit();if(was)$('#pGo').click()};
 $('#pNum').onchange=e=>{pStop();pN=+e.target.value;pG=defGroup(pN);pInit()};$('#pDen').onchange=e=>{pD=+e.target.value;pInit()};
 $('#pGrp').onchange=e=>{const g=e.target.value.split(/[^0-9]+/).map(Number).filter(Boolean);if(g.reduce((a,b)=>a+b,0)==pN){pStop();pG=g;pInit()}else $('#pMsg').textContent='The groups need to add up to '+pN+'.'};
 $('#pBpm').oninput=e=>{pT=+e.target.value;$('#pBpmO').textContent=pT+' bpm'};pDraw()}
function pDraw(){let i=0;$('#pBeats').innerHTML=pG.map(g=>'<span class="grp">'+Array.from({length:g},(_,j)=>`<i data-b="${i++}" class="${j==0?'g':''}${i==1?' b1':''}">${j+1}</i>`).join('')+'</span>').join('');$('#pCount').textContent=''}
const pStarts=()=>{const s=new Set;let a=0;for(const g of pG){s.add(a);a+=g}return s};
function pTick(){const st=pStarts();while(late(pNext)){pNext+=60/pT;pBeat=(pBeat+1)%pN}AHD_=document.hidden;while(pNext<ctx.currentTime+(document.hidden?AHEAD:PROMPT)){clickAt(pNext,pBeat==0?2:st.has(pBeat)?1:0);pQ.push([pNext,pBeat]);pNext+=60/pT;pBeat=(pBeat+1)%pN}AHD_=false}
function pAnim(){if(!pPlay)return;let b=null;while(pQ.length&&pQ[0][0]<=ctx.currentTime)b=pQ.shift()[1];
 if(b!=null){for(const el of $('#pBeats').querySelectorAll('i'))el.classList.toggle('on',+el.dataset.b==b);const el=$('#pBeats').querySelector(`i[data-b="${b}"]`);$('#pCount').textContent=el?el.textContent:''}
 requestAnimationFrame(pAnim)}
function pStop(){if(pPlay){takeBack();carOff()}pPlay=false;awake('practice',false);clearInterval(pTimer);pQ=[];if($('#pGo')){$('#pGo').textContent='Start';for(const el of $('#pBeats').querySelectorAll('i'))el.classList.remove('on');$('#pCount').textContent=''}}
$('#pGo').onclick=()=>pPlay?pStop():pStart();
function pStart(){unlock();if(pG.reduce((a,b)=>a+b,0)!=pN)pG=defGroup(pN);pDraw();pPlay=true;awake('practice',true);pBeat=0;pNext=ctx.currentTime+.1;pTick();pTimer=setInterval(pTick,25);$('#pGo').textContent='Stop';pAnim();carOn()}
