// Cadence: the public song library.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- Song library: songs friends shared through the library service (library/, a Cloudflare Worker).
// library.json says where the service is; until it's set up the Library stays hidden.
const LIBADM='cadence.libadmin',LIBSRC='cadence.libsrc',LIBAIS=['Grok','ChatGPT','Claude','Gemini','Another AI','A person'];
const LIBME='cadence.libme',LIBLIKED='cadence.libliked';
let libURL=null,libRows=[],libEnd=false,libSort='new';
// a random id for this phone, so plays and likes count once per listener (no sign-up, nothing personal in it)
function libMe(){let v=lsGet(LIBME);if(!v){v=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>(b%36).toString(36)).join('');lsSet(LIBME,v)}return v}
function libLiked(){try{return JSON.parse(localStorage.getItem(LIBLIKED))||{}}catch(e){return{}}}
const libPost=async(path,body)=>{const r=await fetch((await libBase())+path,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body)});if(!r.ok)throw 0;return r.json()};
async function libBase(){if(libURL!==null)return libURL;try{const r=await fetch('library.json',{cache:'no-cache'});libURL=r.ok?String((await r.json()).url||'').replace(/\/+$/,''):''}catch(e){libURL=''}return libURL}
// old share links carried ?code=…; the library is open now, so just tidy it out of the address
(()=>{try{const u=new URL(location.href);if(u.searchParams.has('code')){u.searchParams.delete('code');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}}catch(e){}})();
function libSrcs(){try{return JSON.parse(localStorage.getItem(LIBSRC))||{}}catch(e){return{}}}
const libDay=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'});
let libAsk=0; // a newer request takes over from one still on its way, so two answers never pile up in one list
async function libShow(more){const ask=++libAsk,box=$('#libList'),m=t=>{$('#libMsg').textContent=t},base=await libBase(),adm=lsGet(LIBADM);
 $('#libAdmBox').open=false;if(!more){libRows=[];libEnd=false;m('');box.innerHTML='<p class="hint">Looking for songs…</p>'}
 if(!base){box.innerHTML='<p class="hint">The library isn\'t switched on yet.</p>';$('#libMore').hidden=true;return}
 try{const top=libSort=='top'&&!adm,before=more&&libRows.length?libRows[libRows.length-1].created:0;
  const q=top?'?sort=top'+(more?'&skip='+libRows.length:''):before?'?before='+before:'';
  const r=await fetch(base+(adm?'/admin/songs':'/songs')+q,{cache:'no-store',headers:adm?{Authorization:'Bearer '+adm}:{}});
  if(ask!=libAsk)return;if(r.status==401){lsSet(LIBADM,'');m('That admin key didn\'t work, so you\'re seeing the normal library.');return libShow()}
  if(!r.ok)throw 0;const L=(await r.json()).songs||[];if(ask!=libAsk)return;libRows=libRows.concat(L);libEnd=L.length<(adm?200:50)}
 catch(e){if(ask!=libAsk)return;box.innerHTML='<p class="hint">The library couldn\'t be reached. Check you\'re online, then try again.</p>';return}
 $('#libMore').hidden=libEnd;
 if(!libRows.length){box.innerHTML='<p class="hint">No songs yet. Be the first: save a song in Setup, then tap Share it with everyone.</p>';return}
 const liked=libLiked(),top=libSort=='top'&&!adm,cnt=(n,w)=>n?n+' '+w+(n>1?'s':''):'';
 box.innerHTML=libRows.map((x,i)=>`<button class="row2${x.hidden?' bad':''}" data-lib="${i}"><i class="gl" aria-hidden="true">${top?i+1:'<svg class="ic"><use href="#i-play"/></svg>'}</i><span>${esc(x.title)}<small>${esc([String(x.summary||'').split(',').slice(0,2).join(','),'by '+x.by+(x.ai&&x.ai!='A person'?' with '+x.ai:''),cnt(x.plays,'play'),libDay(x.created)].filter(Boolean).join(' · '))}</small></span></button>`
  +`<div class="aivers"><button class="chip${liked[x.id]?' on':''}" data-libl="${i}" aria-pressed="${!!liked[x.id]}" aria-label="Like ${esc(x.title)}"><svg class="ic" aria-hidden="true"><use href="#i-heart"/></svg><span>${x.likes||0}</span></button>${adm?`<button class="chip" data-libh="${i}">${x.hidden?'Show':'Hide'}</button><button class="chip" data-libd="${i}">Delete</button>${x.reports?`<span class="hint">${x.reports} report${x.reports>1?'s':''}</span>`:''}`:`<button class="chip" data-libr="${i}">Report</button>`}</div>`).join('');
 for(const b of box.querySelectorAll('[data-lib]'))b.onclick=()=>libPlay(libRows[+b.dataset.lib]);
 for(const b of box.querySelectorAll('[data-libl]'))b.onclick=async()=>{const x=libRows[+b.dataset.libl],L=libLiked(),on=!L[x.id];
  b.disabled=true;try{const j=await libPost('/songs/'+x.id+'/like',{me:libMe(),on});x.likes=j.likes;if(on)L[x.id]=1;else delete L[x.id];try{localStorage.setItem(LIBLIKED,JSON.stringify(L))}catch(e){}
   b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=j.likes;m(on?'Liked. It counts towards Top songs.':'')}catch(e){m('The like didn\'t go through. Try again.')}b.disabled=false};
 for(const b of box.querySelectorAll('[data-libr]'))b.onclick=async()=>{const x=libRows[+b.dataset.libr];if(!await modal(`Report "${x.title}" as rude, spam or not a song? Songs that several people report are hidden.`,'Report'))return;
  try{const r=await fetch(base+'/songs/'+x.id+'/report',{method:'POST'});const j=await r.json();m(j.hidden?'Thanks. That song is hidden now.':'Thanks, it\'s reported.');b.disabled=true;if(j.hidden)libShow()}catch(e){m('The report didn\'t go through. Try again.')}};
 const H={Authorization:'Bearer '+adm,'Content-Type':'application/json'};
 for(const b of box.querySelectorAll('[data-libh]'))b.onclick=async()=>{const x=libRows[+b.dataset.libh];await fetch(base+'/songs/'+x.id+'/hide',{method:'POST',headers:H,body:JSON.stringify({hidden:!x.hidden})}).catch(()=>{});libShow()};
 for(const b of box.querySelectorAll('[data-libd]'))b.onclick=async()=>{const x=libRows[+b.dataset.libd];if(!await modal(`Delete "${x.title}" by ${x.by} from the library for everyone? This can't be undone.`,'Delete'))return;await fetch(base+'/songs/'+x.id,{method:'DELETE',headers:H}).catch(()=>{});libShow()}}
async function libPlay(x){if(!x)return;unlock();const me=++opening,at=view_;const m=t=>{$('#libMsg').textContent=t};m('Opening '+x.title+'…');
 let text;try{const r=await fetch((await libBase())+'/songs/'+x.id,{cache:'no-store',headers:lsGet(LIBADM)?{Authorization:'Bearer '+lsGet(LIBADM)}:{}});if(!r.ok)throw 0;text=await r.text()}catch(e){if(me==opening)m('That song couldn\'t be loaded. Try again.');return}
 if(me!=opening)return;if(view_!=at){m('');return}
 const r=window.cadenceSongFile.read(text,LIB,{feels:Object.keys(FEELS),scales:Object.keys(SCALES)});let n=null;
 if(!r.errors.length){try{n=dup(r.song);n.label=x.title;n=clean(n)}catch(e){n=null}}
 if(!n){m('"'+x.title+'" won\'t play: '+(r.errors[0]||'Cadence couldn\'t open it.'));return}
 m('');aiSong={S:n,title:x.title};libPost('/songs/'+x.id+'/play',{me:libMe()}).then(j=>{x.plays=j.plays}).catch(()=>{});await aiOpen(true);
 const a=libSrcs();if(curSong){a[curSong]={id:x.id,title:x.title};try{localStorage.setItem(LIBSRC,JSON.stringify(a))}catch(e){}}
 note(`${x.title}, by ${x.by}. Change anything you like, then share your version from Setup.`)}
// the beat in the studio, for Share to the library in Setup
function libSetupSong(){if(S.sec)stash();const src=aiSrc(curSong),ls=libSrcs()[curSong];
 const title=(ls&&ls.title)||(src&&src.title)||$('#songName').value.trim()||(curSong&&(songs().find(x=>x.id==curSong)||{}).name)||S.label||'';
 return{S,title,basedOn:ls&&ls.id}}
// after Save as new song: offer to share it, in one tap if we know the person's name
async function libOffer(name){if(!await libBase()||!$('#libShareSetupGo'))return;const e=$('#songMsg');
 e.innerHTML=`Saved as ${esc(name)}. <button class="chip" id="libOfferGo">Share it with everyone</button>`;
 $('#libOfferGo').onclick=()=>{$('#libShareSetupAi').value='A person';$('#libShareSetup').scrollIntoView({behavior:'smooth',block:'center'});e.textContent='Saved as '+name+'.';
  if($('#libShareSetupBy').value.trim())$('#libShareSetupGo').click();else{$('#libShareSetupMsg').textContent='Type your name, then tap Share to the library.';$('#libShareSetupBy').focus()}}}
// a small form: name, who made it, and Share to the library
async function libForm(sel,get){const box=$(sel);if(!box)return;const base=await libBase();if(!base){box.innerHTML='';return}if(!box.isConnected)return;
 const k=box.id;box.innerHTML=`<h3 class="step">Share it with everyone</h3><p class="hint">Puts it in the Library, where anyone with Cadence can play and like it. No sign-up: just your name.</p>
 <div class="row"><input class="field" id="${k}By" placeholder="Your name" maxlength="40" aria-label="Your name, shown with the song" style="flex:1 1 120px"><select class="field" id="${k}Ai" aria-label="Who wrote it">${LIBAIS.map(a=>`<option>${a}</option>`).join('')}</select></div>
 <div class="tools"><button class="btn red" id="${k}Go">Share to the library</button></div><div class="msg" id="${k}Msg" role="status"></div>`;
 $('#'+k+'By').value=lsGet(AIWHO);
 $('#'+k+'Go').onclick=async()=>{const m=t=>{$('#'+k+'Msg').textContent=t},g=get(),by=$('#'+k+'By').value.trim();
  if(!g||!g.S){m('Check a song first.');return}if(!by){m('Type your name first.');$('#'+k+'By').focus();return}if(!g.title){m('Give the song a name in Song name first.');return}
  lsSet(AIWHO,by);const song=JSON.parse(JSON.stringify(g.S));delete song.label;song.title=g.title;
  m('Sharing…');$('#'+k+'Go').disabled=true;
  try{const r=await fetch(base+'/songs',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({song,by,ai:$('#'+k+'Ai').value,basedOn:g.basedOn||null})});let j={};try{j=await r.json()}catch(e){}
   if(!r.ok){m(j.error||'The library said no. Try again in a minute.');return}
   m(`Shared. "${j.title||g.title}" is in the Library now.`)}
  catch(e){m('Couldn\'t reach the library. Check you\'re online and try again.')}finally{$('#'+k+'Go').disabled=false}}}
$('#libAdmSave').onclick=()=>{const v=$('#libAdm').value.trim();if(!v)return;lsSet(LIBADM,v);$('#libAdm').value='';libShow()};$('#libAdmDel').onclick=()=>{lsSet(LIBADM,'');libShow()};$('#libMore').onclick=()=>libShow(true);
for(const b of document.querySelectorAll('#libSort [data-sort]'))b.onclick=()=>{libSort=b.dataset.sort;for(const c of document.querySelectorAll('#libSort [data-sort]')){c.classList.toggle('on',c==b);c.setAttribute('aria-pressed',c==b)}libShow()};
