// Cadence: Song from an AI, the AI songs shelf and Save my version.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- Song from an AI: copy the guide for a chatbot, then check, play and save the song it writes
let aiSong=null,aiLoaded=null;
function aiInit(){const say=t=>{$('#aiCopyMsg').textContent=t};
 $('#aiCopy').onclick=async()=>{const get=fetch('SONG_FORMAT.md',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.text()});let ok=false;
  try{if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write){await navigator.clipboard.write([new ClipboardItem({'text/plain':get.then(t=>new Blob([t],{type:'text/plain'}))})]);ok=true}}catch(e){}
  if(!ok){try{await navigator.clipboard.writeText(await get);ok=true}catch(e){}}
  say(ok?'Copied. Paste it into the chatbot, then write your idea for a song where it says [YOUR IDEA].':'Copying didn\'t work here. Tap Read the guide and copy the whole page from there.')};
 $('#aiPick').onclick=()=>$('#aiFile').click();
 $('#aiFile').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  if(f.size>2e6){aiShow({errors:['That file is too big to be a song. A song file is a small text file, usually ending in .json.']});return}
  f.text().then(t=>{$('#aiText').value=t;aiCheck()},()=>aiShow({errors:['That file couldn\'t be read. Try pasting the song instead.']}))};
 $('#aiCheck').onclick=()=>aiCheck();
 $('#aiPlay').onclick=()=>aiOpen(true);
 $('#aiMp3').onclick=()=>aiSave('mp3');$('#aiVid').onclick=()=>aiSave('video');
 if(!aiSong){$('#aiOut').innerHTML='';$('#aiAct').hidden=true}}
async function aiCheck(){const v=$('#aiText').value;aiSong=null;aiLoaded=null;$('#aiBmsg').textContent='';$('#aiBlink').innerHTML='';
 if(v.includes('#p=')){try{const n=await unpackPat(v.slice(v.indexOf('#p=')+3).trim().split(/\s/)[0]);aiSong={S:n,title:n.label||''};aiShow({summary:'A Cadence share link: '+n.num+'/'+n.den+' at '+n.bpm+' bpm.',notes:[]});return}
  catch(e){aiShow({errors:[e=='nozip'?'This browser cannot open that link. Try another browser.':'That link is not a whole Cadence share link. Copy it again.']});return}}
 const r=window.cadenceSongFile.read(v,LIB,{feels:Object.keys(FEELS),scales:Object.keys(SCALES)});
 if(!r.errors.length){const n=dup(r.song);if(r.title&&!n.label)n.label=r.title;try{aiSong={S:clean(n),title:r.title}}catch(e){r.errors.push('Cadence couldn\'t open it, even after fixing what it could. Ask the AI to write it again, following the guide.')}}
 aiShow(r)}
function aiShow(r){const o=$('#aiOut'),li=a=>'<ul class="ailist">'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>',bad=r.errors&&r.errors.length,notes=r.notes||[];
 o.innerHTML=bad?`<p class="aibad"><b>It won't play yet.</b></p>${li(r.errors)}${notes.length?'<p class="hint">Also:</p>'+li(notes):''}<div class="tools"><button class="btn red" id="aiFix">Copy the problems for the AI</button></div><div class="msg" id="aiFixMsg" role="status"></div>`
  :`<p class="aigood"><b>It plays.</b> ${r.title?esc(r.title)+': ':''}${esc(r.summary||'')}</p>${notes.length?'<p class="hint">Cadence changed a few things so it plays:</p>'+li(notes)+'<div class="tools"><button class="btn red" id="aiFix">Copy these for the AI</button></div><div class="msg" id="aiFixMsg" role="status"></div>':''}`;
 $('#aiAct').hidden=!!bad||!aiSong;if(aiSong&&!bad)libForm('#libShareAi',()=>aiSong&&{S:aiSong.S,title:aiSong.title});
 if($('#aiFix'))$('#aiFix').onclick=()=>{const t=(bad?'Cadence couldn\'t play your song. Please fix these problems and send the whole song again as one JSON object:\n':'Cadence played your song but had to change these things. Please fix them and send the whole song again as one JSON object:\n')+[...(r.errors||[]),...notes].map(x=>'- '+x).join('\n');
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$('#aiFixMsg').textContent='Copied. Paste it into the chatbot.'},()=>{$('#aiText').value=t;$('#aiFixMsg').textContent='Copy the message in the box above and paste it into the chatbot.'})};
 o.scrollIntoView({block:'nearest'})}
// put the checked song into the studio (once per check), with Undo, and keep it in Saved songs
async function aiOpen(play){if(!aiSong)return false;
 if(aiLoaded!==aiSong){if(playing)stop();recStop();await replaceBeat(()=>{S=songify(dup(aiSong.S))});const x=addSong(aiSong.title||'Song from an AI',S);if(x){curSong=x.id;saveCur()}aiLoaded=aiSong}
 if(play){tab='drums';go('studio');playGo()}return true}
async function aiSave(fmt){if(bouncing||saving||!aiSong)return;await aiOpen(false);bOut={msg:'#aiBmsg',link:'#aiBlink'};
 const keep=[bFmt,bLoops];bFmt=fmt;bLoops=S.songPlay?1:2;try{await bounce()}finally{[bFmt,bLoops]=keep}}
// ---------- AI songs shelf on the title page: songs a chatbot saved in songs/ai/ (see SONG_FORMAT.md), one tap to play.
// A song can have versions (Grok's, then yours, then Grok's again): one card per song, its newest version first, older ones as chips.
let aiShelfAt=0,aiShelfList=null;
const AIREPO='woeman/cadence',AIK='cadence.aisrc';
// "seven-lanterns--2-will.json" is version 2 of seven-lanterns; "seven-lanterns.json" is version 1 (as tools/ai-songs.mjs)
function aiParse(f){const b=String(f).replace(/\.json$/,''),m=b.match(/^(.+?)--(\d{1,3})(?:-([a-z0-9-]+))?$/);return m?{song:m[1],ver:+m[2],who:m[3]||''}:{song:b,ver:1,who:''}}
const aiSlug=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,50);
function aiSrcs(){try{return JSON.parse(localStorage.getItem(AIK))||{}}catch(e){return{}}}
function aiSrc(id){return id?aiSrcs()[id]||null:null}
function aiSetSrc(id,x){if(!id)return;const a=aiSrcs();a[id]=x;const k=Object.keys(a);if(k.length>200)delete a[k[0]];try{localStorage.setItem(AIK,JSON.stringify(a))}catch(e){}}
async function aiShelf(force){const box=$('#aiShelf');if(!box)return;if(!force&&aiShelfList&&Date.now()-aiShelfAt<60e3)return;aiShelfAt=Date.now();
 let L;try{const r=await fetch('songs/ai/index.json',{cache:'no-cache'});if(!r.ok)throw 0;L=(await r.json()).songs;if(!Array.isArray(L))throw 0}
 catch(e){if(!aiShelfList)box.innerHTML='<p class="hint">The AI songs couldn\'t be loaded. Check you\'re online, then come back to this page.</p>';return}
 aiShelfList=L.filter(x=>x&&typeof x.file=='string'&&/^[a-z0-9-]+\.json$/.test(x.file)).map(x=>{const p=aiParse(x.file);return Object.assign({},x,{song:p.song,ver:p.ver,by:x.by||p.who})});
 if(!aiShelfList.length){box.innerHTML='<p class="hint">No AI songs yet. When Grok saves one, it shows up here.</p>';return}
 const day=d=>{const t=new Date(/T/.test(d)?d:d+'T12:00:00');return isNaN(t)?'':t.toLocaleDateString(undefined,{day:'numeric',month:'short'})};
 const groups=[];for(const x of aiShelfList){let g=groups.find(g=>g.song==x.song);if(!g)groups.push(g={song:x.song,v:[]});g.v.push(x)}
 for(const g of groups)g.v.sort((a,b)=>b.ver-a.ver);
 const cnt=$('#aiCount');if(cnt){const n=groups.length,ok=groups.filter(g=>!g['v'][0].error).length;cnt.textContent=n+(n==1?' song':' songs')+' written by AIs'+(ok<n?', '+(n-ok)+' that won\'t play':'')+'. One tap to play'}
 const at=x=>aiShelfList.indexOf(x);
 box.innerHTML=groups.map(g=>{const x=g.v[0],sub=x.error?'Won\'t play: '+x.error:[x.summary&&x.summary.split(',').slice(0,2).join(','),g.v.length>1?'version '+x.ver:'',x.by&&'by '+x.by,day(x.added)].filter(Boolean).join(' · ');
  return `<button class="row2${x.error?' bad':''}" data-ai="${at(x)}"><i class="gl" aria-hidden="true"><svg class="ic"><use href="#i-${x.error?'warn':'play'}"/></svg></i><span>${esc(String(x.title||x.file).slice(0,80))}<small>${esc(sub)}</small></span></button>`
   +(g.v.length>1?`<div class="aivers" aria-label="Older versions">${g.v.slice(1).map(y=>`<button class="chip${y.error?' bad':''}" data-ai="${at(y)}">v${y.ver}${y.by?' '+esc(String(y.by).slice(0,16)):''}</button>`).join('')}</div>`:'')}).join('');
 for(const b of box.querySelectorAll('[data-ai]'))b.onclick=()=>aiShelfPlay(aiShelfList[+b.dataset.ai],b)}
let opening=0; // the song being opened from the shelf or the Library: a second tap takes over from the first
// fetch the file and check it as Song from an AI does; a song that won't play says why and leaves the beat alone
async function aiShelfPlay(x,b){if(!x)return;unlock();const me=++opening,at=view_;const say=t=>{$('#aiShelfMsg').textContent=t};say('Opening '+(x.title||'the song')+'…');
 let text;try{const r=await fetch('songs/ai/'+x.file,{cache:'no-cache'});if(!r.ok)throw 0;text=await r.text()}catch(e){if(me==opening)say('That song couldn\'t be loaded. Check you\'re online and try again.');return}
 if(me!=opening)return;if(view_!=at){say('');return} // they went somewhere else meanwhile
 const r=window.cadenceSongFile.read(text,LIB,{feels:Object.keys(FEELS),scales:Object.keys(SCALES)});let n=null;
 if(!r.errors.length){try{n=dup(r.song);if(r.title&&!n.label)n.label=r.title;n=clean(n)}catch(e){n=null;r.errors.push('Cadence couldn\'t open it.')}}
 if(!n){say('"'+(x.title||x.file)+'" won\'t play: '+r.errors[0]);if(b){b.classList.add('bad');const s=b.querySelector('small');if(s)s.textContent='Won\'t play: '+r.errors[0]}return}
 say('');const title=r.title||x.title||'AI song';aiSong={S:n,title:x.ver>1?title+' v'+x.ver:title};await aiOpen(true);
 aiSetSrc(curSong,{song:x.song,ver:x.ver,title,file:x.file,by:x.by||''});
 note(`Version ${x.ver} of ${title}${x.by?', by '+x.by:''}. Change anything you like, then save your version in Setup, under AI songs.`)}

// ---------- Save my version: puts the beat in the studio on the AI songs shelf as a new file in the repo, through
// GitHub's API with a key that only this device keeps. Every save is a new version file, so nothing is overwritten.
const AITOK='cadence.ghkey',AIWHO='cadence.aiwho';
const lsGet=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},lsSet=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
function aiVerView(){const src=aiSrc(curSong),h=$('#aiVerHint'),nm=(songs().find(x=>x.id==curSong)||{}).name||S.label;if(!h)return;
 h.textContent=src?`This came from the AI songs shelf: ${src.title}, version ${src.ver}${src.by?' by '+src.by:''}. Save my version adds yours as the next version beside it, so nothing is overwritten. Then ask Grok to open your version and carry on.`
  :`Save my version puts this beat on the AI songs shelf as a new song, named after the song name above${nm?' (or "'+nm+'")':''}, so Grok can open it and carry on.`;
 $('#aiWho').value=lsGet(AIWHO);$('#aiTokBox').open=!lsGet(AITOK);$('#aiTokState').textContent=lsGet(AITOK)?'A GitHub key is saved on this device.':'No GitHub key on this device yet.'}
const b64=t=>{const u=new TextEncoder().encode(t);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
async function aiVerSave(){const m=t=>{$('#aiVerMsg').textContent=t},key=lsGet(AITOK),who=$('#aiWho').value.trim().slice(0,20);
 if(!who){m('Type your name first, so Grok knows whose version it is.');$('#aiWho').focus();return}lsSet(AIWHO,who);
 if(!key){$('#aiTokBox').open=true;m('Connect GitHub first: the steps are just below.');return}
 if(S.sec)stash();const src=aiSrc(curSong),nm=(songs().find(x=>x.id==curSong)||{}).name,title=(src&&src.title)||$('#songName').value.trim()||nm||S.label||'';
 if(!title){m('Give the song a name in the Song name box above first.');$('#songName').focus();return}
 const body=JSON.parse(JSON.stringify(S));delete body.label;body.title=title;body.by=who;if(src)body.basedOn=src.file;
 // in a song with sections every note lives in sec; the top-level tracks are only the section being edited, so leave them empty
 // (Cadence refills them from sec), or an AI that changes sec would have its change undone by a stale copy
 if(Array.isArray(body.sec)&&body.sec.length){for(const k in body.lanes)body.lanes[k].notes=[];body.hits=[]}
 const chk=window.cadenceSongFile.read(JSON.stringify(body),LIB,{feels:Object.keys(FEELS),scales:Object.keys(SCALES)});
 if(chk.errors.length){m('This can\'t be saved as a song yet: '+chk.errors[0]);return}
 const H={Authorization:'Bearer '+key,Accept:'application/vnd.github+json'},api='https://api.github.com/repos/'+AIREPO+'/contents/songs/ai';
 const fail=r=>m(r==null?'Couldn\'t reach GitHub. Check you\'re online and try again.':r.status==401?'GitHub didn\'t accept the key. Make a new one (steps below) and paste it in.':r.status==403||r.status==404?'The key can\'t save to '+AIREPO+'. Make it again with Contents set to "Read and write" for that repository.':'GitHub said no ('+r.status+'). Try again in a minute.');
 m('Saving to the AI songs shelf…');$('#aiVerSave').disabled=true;
 try{let r;try{r=await fetch(api+'?ref=main',{headers:H,cache:'no-store'})}catch(e){return fail(null)}if(!r.ok&&r.status!=404)return fail(r);
  const names=r.ok?(await r.json()).map(x=>x.name):[];
  let song=src?src.song:aiSlug(title)||'song';if(!src&&names.some(f=>aiParse(f).song==song))song+='-'+aiSlug(who);
  let ver=Math.max(0,...names.filter(f=>aiParse(f).song==song).map(f=>aiParse(f).ver))+1;
  for(let tries=0;tries<5;tries++,ver++){body.song=song;body.ver=ver;
   const file=ver==1?song+'.json':`${song}--${ver}-${aiSlug(who)||'me'}.json`;
   try{r=await fetch(api+'/'+file,{method:'PUT',headers:H,body:JSON.stringify({message:`AI songs: ${title}, version ${ver} by ${who}`,content:b64(JSON.stringify(body,null,1)+'\n'),branch:'main'})})}catch(e){return fail(null)}
   if(r.status==422||r.status==409)continue;if(!r.ok)return fail(r);
   aiSetSrc(curSong,{song,ver,title,file,by:who});aiShelfList=null;aiVerView();
   m(`Saved as version ${ver} of ${title}. It shows on the AI songs shelf in a minute or two. To hand it to Grok, say: open "${title}" version ${ver} from the Cadence AI songs, and tell it what to change.`);return}
  m('Someone else saved versions at the same moment. Try again.')}
 finally{$('#aiVerSave').disabled=false}}
