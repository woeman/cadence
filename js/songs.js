// Cadence: checking a pattern from outside, share links, saved songs and backup.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- checking a pattern that came from outside (pasted, shared or saved)
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const isUser=k=>typeof k=='string'&&/^u\d+$/.test(k);
const fin=x=>typeof x=='number'&&isFinite(x);
const clamp=(x,a,b,d)=>fin(x)?Math.min(b,Math.max(a,x)):d;
function clean(n){oldIds(n);if(!n||typeof n!='object'||!n.lanes||typeof n.lanes!='object'||!Array.isArray(n.hits)||!fin(n.num))throw 0;
 const d=demo(),num=Math.round(n.num);if(num<2||num>15)throw 0;
 const o={v:1,bpm:Math.round(clamp(n.bpm,30,320,d.bpm)),num,den:n.den==8?8:4,group:defGroup(num),spb:[1,2,3,4].includes(n.spb)?n.spb:2,
  swing:clamp(n.swing,.5,.75,d.swing),bars:Math.round(clamp(n.bars,1,16,4)),rev:clamp(n.rev,0,1,d.rev),click:!!n.click,lanes:{},drumRows:[],hits:[]};
 if(Array.isArray(n.group)&&n.group.length&&n.group.every(g=>Number.isInteger(g)&&g>0)&&n.group.reduce((a,b)=>a+b,0)==num)o.group=n.group.slice();
 const DI={piano:'piano',bass:'bass',lead:'sax'};
 for(const k in LANES){const L=n.lanes[k]&&typeof n.lanes[k]=='object'?n.lanes[k]:{};
  o.lanes[k]={inst:okInst(L.inst)?L.inst:DI[k],vol:clamp(L.vol,0,1.2,.8),mute:!!L.mute,
   notes:(Array.isArray(L.notes)?L.notes:[]).filter(x=>x&&fin(x.t)&&fin(x.d)&&fin(x.p)&&x.t>=0&&x.d>0).map(x=>lean({t:x.t,d:Math.min(x.d,240),p:Math.round(clamp(x.p,0,127,60)),v:Math.round(clamp(x.v,1,127,85))},x))}}
 o.drumRows=(Array.isArray(n.drumRows)?n.drumRows:[]).filter(okDrum);if(!o.drumRows.length)o.drumRows=d.drumRows.slice();
 o.hits=n.hits.filter(h=>h&&fin(h.t)&&h.t>=0&&okDrum(h.k)).map(h=>lean({t:h.t,k:h.k,v:Math.round(clamp(h.v,1,127,70))},h));
 if(fin(n.feel)&&n.feel>0)o.feel=Math.round(clamp(n.feel,0,1,0)*100)/100;if(own(FEELS,n.fs))o.fs=n.fs;
 if((n.sw16===1||n.sw16===2)&&o.spb==4)o.sw16=n.sw16;
 if(fin(n.drumVol))o.drumVol=clamp(n.drumVol,0,1.2,1);
 if(n.drumMute===true)o.drumMute=true;if(own(PLANE,n.part))o.part=n.part;
 if(typeof n.why=='string'&&n.why)o.why=n.why.slice(0,900);
 if(typeof n.label=='string'&&n.label)o.label=n.label.slice(0,80);
 if(Number.isInteger(n.chal)&&n.chal>0&&n.chal<1e5)o.chal=n.chal; // the daily challenge this beat answers
 if(n.remix&&typeof n.remix=='object'&&typeof n.remix.tune=='string'&&typeof n.remix.style=='string')o.remix={tune:n.remix.tune.slice(0,24),style:n.remix.style.slice(0,24),seed:Number.isInteger(n.remix.seed)?n.remix.seed>>>0:1,part:typeof n.remix.part=='string'?n.remix.part.slice(0,12):'listen'};
 if(n.poly&&typeof n.poly=='object'){const p={};for(const k in n.poly)if(own(n.poly,k)&&okDrum(k)&&Number.isInteger(n.poly[k])&&n.poly[k]>=2&&n.poly[k]<=12)p[k]=n.poly[k];if(Object.keys(p).length)o.poly=p}
 if(n.key&&typeof n.key=='object'&&Number.isInteger(n.key.r)&&n.key.r>=0&&n.key.r<12&&own(SCALES,n.key.sc))o.key={r:n.key.r,sc:n.key.sc};
 if(Array.isArray(n.auto)){const a=[];for(const L of n.auto.slice(0,8))if(L&&typeof L=='object'&&own(LANES,L.k)||L&&L.k=='drums'){if(!AUTOX.some(x=>x[0]==L.x)||!Array.isArray(L.pts))continue;
   const pts=L.pts.filter(p=>Array.isArray(p)&&fin(p[0])&&fin(p[1])&&p[0]>=0&&p[0]<1e5).slice(0,64).map(p=>[Math.round(p[0]*4)/4,Math.round(clamp(p[1],0,1,1)*100)/100]).sort((a,b)=>a[0]-b[0]);
   if(!a.some(y=>y.k==L.k&&y.x==L.x))a.push({k:L.k,x:L.x,pts})}if(a.length)o.auto=a}
 if(n.fx&&typeof n.fx=='object'){const fx={};for(const k of ['piano','bass','lead','drums']){const F=n.fx[k];if(!F||typeof F!='object')continue;
   const f={dirt:clamp(F.dirt,0,1,0),flt:clamp(F.flt,-1,1,0),cmp:clamp(F.cmp,0,1,0),rev:clamp(F.rev,0,1,0),dly:clamp(F.dly,0,1,0),dt:DTIMES.some(d=>d[0]===F.dt)?F.dt:FXD.dt,fb:clamp(F.fb,0,.85,FXD.fb),sc:k=='drums'?0:clamp(F.sc,0,1,0),pan:clamp(F.pan,-1,1,0)};
   for(const x in f)f[x]=Math.round(f[x]*100)/100;fx[k]=f}if(Object.keys(fx).length)o.fx=fx}
 if(n.k808&&typeof n.k808=='object'){o.k808={};for(const k in DEF808)o.k808[k]=clamp(n.k808[k],k=='pitch'?30:k=='decay'?.15:0,k=='pitch'?90:k=='decay'?2.5:1,DEF808[k])}
 return songClean(o,n)}
const dup=o=>JSON.parse(JSON.stringify(o));
// ids of uploaded sounds a pattern uses (the sounds live on the device, not in the pattern)
function userRefs(s){const u=new Set(s.drumRows.filter(isUser));for(const id of allInst(s))if(isUser(id))u.add(id);return[...u]}

// ---------- share links: '#p=' then '1.' + deflate-raw + base64url, or '0.' + plain base64url
function b64e(u8){let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64d(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
const pipe=async(u8,tr)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(tr)).arrayBuffer());
async function packPat(obj){const bytes=new TextEncoder().encode(JSON.stringify(obj));
 if(window.CompressionStream){try{return '1.'+b64e(await pipe(bytes,new CompressionStream('deflate-raw')))}catch(e){}}
 return '0.'+b64e(bytes)}
async function unpackPat(data){data=String(data).trim();const dot=data.indexOf('.'),ver=data.slice(0,dot);let u=b64d(data.slice(dot+1));
 if(ver=='1'){if(!window.DecompressionStream)throw 'nozip';u=await pipe(u,new DecompressionStream('deflate-raw'))}else if(ver!='0')throw 0;
 const n=clean(JSON.parse(new TextDecoder().decode(u)));delete n.chal;return n} // the sender's daily challenge is not yours to tick off
function clearHash(){try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){location.hash=''}}
function note(t){let n=$('#note');if(!n){n=document.createElement('div');n.id='note';n.className='toast';n.setAttribute('role','status');document.body.append(n)}
 const u=document.getElementById('undoT');n.style.bottom=u&&u.querySelector('.btn').onclick?'calc(94px + var(--dock,0px) + env(safe-area-inset-bottom))':'';
 n.textContent=t;clearTimeout(n._t);requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.add('on')));n._t=setTimeout(()=>n.classList.remove('on'),4000)}
async function checkHash(){if(!location.hash.startsWith('#p='))return;let pat;
 try{pat=await unpackPat(location.hash.slice(3))}catch(e){clearHash();note(e=='nozip'?'This browser cannot open that link. Try another browser.':'That link looks broken.');return}
 const old=$('#ask');if(old)old.remove();
 const a=document.createElement('div');a.id='ask';a.className='toast ask';a.setAttribute('role','dialog');a.setAttribute('aria-label','Shared pattern');
 a.innerHTML=`<span>Someone shared a pattern with you. Load it?<small>${pat.num}/${pat.den} at ${pat.bpm} bpm, ${pat.bars} bar${pat.bars==1?'':'s'}.${userRefs(pat).length?' It uses sounds someone uploaded, which do not come with the link, so those parts may be silent.':''} Your own pattern is kept in Saved songs.</small></span><button class="btn red" id="askYes">Load</button><button class="btn" id="askNo">Not now</button>`;
 document.body.append(a);requestAnimationFrame(()=>requestAnimationFrame(()=>a.classList.add('on')));
 const close=()=>{clearHash();a.classList.remove('on');setTimeout(()=>a.remove(),450)};
 $('#askNo').onclick=close;
 $('#askYes').onclick=()=>{$('#askYes').onclick=null;close();lend(null);
  if(!isEmpty()&&JSON.stringify(S)!==JSON.stringify(demo())&&!addSong('Before shared link ('+new Date().toLocaleString(undefined,{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+')',S)){note('Your pattern could not be saved first, so the shared one was not loaded.');return}
  snap();retime(()=>{S=pat});curSong=null;saveCur();setBus();changed();sync();note('Shared pattern loaded. Undo or Saved songs bring yours back.');go('studio')}}

// ---------- saved songs: localStorage 'cadence.songs' = [{id,name,saved,S}]
const SK='cadence.songs';let renaming=null,armed=null,armT;
function songs(){try{const a=JSON.parse(localStorage.getItem(SK));return Array.isArray(a)?a.filter(x=>x&&typeof x=='object'&&x.id&&x.S&&typeof x.S=='object'):[]}catch(e){return[]}}
function putSongs(a){try{localStorage.setItem(SK,JSON.stringify(a));if(BADSAVE.beat)saveNow();return true}catch(e){return false}}
function saveCur(){try{curSong?localStorage.setItem('cadence.song',curSong):localStorage.removeItem('cadence.song')}catch(e){}}
function addSong(name,s){keepStore();const a=songs(),x={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:String(name).slice(0,40),saved:Date.now(),S:dup(s)};a.unshift(x);return putSongs(a)?x:null}
const shortDate=t=>{try{return new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'})}catch(e){return''}};
const songSay=t=>{const e=$('#songMsg');if(e)e.textContent=t};
function renderSongs(){const ul=$('#songs');if(!ul)return;const a=songs(),cur=a.find(x=>x.id==curSong);
 $('#songCur').hidden=!cur;$('#songSave').className='btn '+(cur?'mus':'red');if(cur)$('#songCurName').textContent=cur.name;
 if(!a.length){ul.innerHTML='<li class="none">No saved songs yet. Give this one a name and tap Save as new song.</li>';return}
 ul.innerHTML=a.map(x=>{const s=x.S,id=esc(x.id),nm=esc(x.name),arm=armed==x.id;
  if(x.id==renaming)return `<li><input class="field" id="rnIn" value="${nm}" maxlength="40" aria-label="New name"><span class="sbtns"><button class="btn red" data-rnok="${id}">Save name</button><button class="btn" data-rnx="1">Cancel</button></span></li>`;
  return `<li${x.id==curSong?' class="cur"':''}><span class="sname"><b>${nm}</b><small>${esc(s.num+'/'+s.den+' · '+s.bpm+' bpm'+(Array.isArray(s.order)&&s.order.length>1?' · '+s.order.join(' '):'')+' · saved '+shortDate(x.saved))}</small></span><span class="sbtns"><button class="btn" data-ld="${id}" aria-label="Load ${nm}">Load</button><button class="btn" data-rn="${id}" aria-label="Rename ${nm}">Rename</button><button class="btn${arm?' red':''}" data-del="${id}" aria-label="${arm?'Tap again to delete':'Delete'} ${nm}">${arm?'Tap again to delete':'Delete'}</button></span></li>`}).join('');
 for(const b of ul.querySelectorAll('[data-ld]'))b.onclick=()=>loadSong(b.dataset.ld);
 for(const b of ul.querySelectorAll('[data-rn]'))b.onclick=()=>{renaming=b.dataset.rn;armed=null;renderSongs();const i=$('#rnIn');if(i){i.focus();i.select()}};
 const rnDone=()=>{const all=songs(),x=all.find(s=>s.id==renaming),v=$('#rnIn')?$('#rnIn').value.trim().slice(0,40):'';renaming=null;
  if(x&&v){x.name=v;songSay(putSongs(all)?'Renamed to '+v+'.':'Could not save the new name.')}renderSongs()};
 const ok=ul.querySelector('[data-rnok]');
 if(ok){ok.onclick=rnDone;ul.querySelector('[data-rnx]').onclick=()=>{renaming=null;renderSongs()};
  $('#rnIn').onkeydown=e=>{if(e.key=='Enter')rnDone();else if(e.key=='Escape'){renaming=null;renderSongs()}}}
 for(const b of ul.querySelectorAll('[data-del]'))b.onclick=()=>{const id=b.dataset.del;clearTimeout(armT);
  armed=null;const all=songs(),i=all.findIndex(s=>s.id==id),x=all[i],wasCur=curSong==id;if(!x||!putSongs(all.filter(s=>s.id!=id))){songSay('Could not delete that song.');return}
  if(wasCur){curSong=null;saveCur()}renderSongs();songSay('');
  undoToast('Deleted '+x.name+'.',()=>{const a=songs();if(!a.some(s=>s.id==x.id)){a.splice(Math.min(i,a.length),0,x);putSongs(a)}if(wasCur){curSong=x.id;saveCur()}renderSongs()})}}
function loadSong(id){const x=songs().find(s=>s.id==id);if(!x)return;let p;
 try{p=clean(dup(x.S))}catch(e){songSay('That song could not be opened.');return}
 renaming=null;armed=null;snap();retime(()=>{S=p});curSong=id;saveCur();setBus();changed();sync();songSay('Loaded '+x.name+'. Undo brings back what you had.')}

// ---------- backup: one file with the beat, saved songs, recorded and uploaded sounds, badges and settings.
// Keys and the library's listener id stay on the device. Sounds are kept as 16-bit audio.
const NOBAK=new Set(['cadence.ghkey','cadence.libme','cadence.libadmin']);
const bakSay=t=>{note(t)};
function bakWhen(){let t=0;try{t=+localStorage.getItem('cadence.backup')||0}catch(e){}for(const e of document.querySelectorAll('.bakWhen'))e.textContent=t?'Last backup: '+shortDate(t)+'.':'Not backed up yet.'}
function bakSounds(){return Object.keys(USER).map(id=>{const u=USER[id],b=u.buf,ch=[];let pk=1;for(let c=0;c<b.numberOfChannels;c++)for(const v of b.getChannelData(c)){const a=Math.abs(v);if(a>pk)pk=a}
 for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c),o=new Int16Array(d.length);for(let i=0;i<d.length;i++)o[i]=Math.round(d[i]/pk*32767);ch.push(b64e(new Uint8Array(o.buffer)))}
 return{id,name:u.name,root:u.root,sr:b.sampleRate,pk,ch,cuts:u.cuts||null}})}
async function backup(){recStop();stash();bakSay('Making your backup…');await new Promise(z=>setTimeout(z,60));try{
 await sampsIn;const keep={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('cadence.')&&!NOBAK.has(k))keep[k]=localStorage.getItem(k)}
 keep['cadence.v1']=JSON.stringify(S);
 // one blob part per sound, so a big library never has to fit in a single string
 const parts=['{"app":"cadence-backup","v":1,"made":'+Date.now()+',"keep":'+JSON.stringify(keep)+',"sounds":['],sn=bakSounds();sn.forEach((x,i)=>parts.push((i?',':'')+JSON.stringify(x)));parts.push(']}');
 const blob=new Blob(parts,{type:'application/json'}),d=new Date(),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=`cadence-backup-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),6e4);
 try{localStorage.setItem('cadence.backup',Date.now())}catch(e){}bakWhen();const n=songs().length;
 bakSay(`Backup saved to your downloads: your beat, ${n} saved song${n==1?'':'s'} and ${sn.length} sound${sn.length==1?'':'s'}.`)}catch(e){console.warn(e);bakSay('The backup could not be made. Free some space, then try again.')}}
// give a song the new ids of the sounds it uses
function reId(s,map){if(!s||typeof s!='object')return s;const m=k=>typeof k=='string'&&own(map,k)?map[k]:k,hk=a=>{if(Array.isArray(a))for(const h of a)if(h)h.k=m(h.k)};
 for(const k in s.lanes||{})if(s.lanes[k])s.lanes[k].inst=m(s.lanes[k].inst);if(Array.isArray(s.drumRows))s.drumRows=s.drumRows.map(m);hk(s.hits);
 if(s.poly&&typeof s.poly=='object'){const p={};for(const k in s.poly)p[m(k)]=s.poly[k];s.poly=p}
 if(Array.isArray(s.sec))for(const x of s.sec)if(x){hk(x.hits);if(x.inst&&typeof x.inst=='object')for(const k in x.inst)x.inst[k]=m(x.inst[k])}return s}
// restoring only ever adds: nothing already on this device is replaced
async function restore(file){let B;try{B=JSON.parse(await file.text())}catch(e){}
 if(!B||B.app!='cadence-backup'||!B.keep||typeof B.keep!='object'){bakSay('That file is not a Cadence backup.');return}
 bakSay('Restoring…');if(playing)stop();recStop();stash();await sampsIn;
 const map={};let nSounds=0,nSongs=0,lost=0,full=false;
 for(const x of Array.isArray(B.sounds)?B.sounds:[]){try{if(!/^u\d+$/.test(x.id)||!x.ch.length||x.ch.length>2||!(x.sr>=8000&&x.sr<=192000))throw 0;
  const pk=clamp(x.pk,1,100,1),ch=x.ch.map(t=>{const u=b64d(t),i=new Int16Array(u.buffer,0,u.length>>1),f=new Float32Array(i.length);for(let j=0;j<i.length;j++)f[j]=i[j]/32767*pk;return f});if(!ch[0].length||ch.some(c=>c.length!=ch[0].length))throw 0;
  const name=String(x.name||'Sample').slice(0,40),root=Math.round(clamp(x.root,0,127,60)),old=USER[x.id];
  const same=u=>{if(!u||u.name!=name||u.buf.length!=ch[0].length)return false;const d=u.buf.getChannelData(0),st=Math.max(1,d.length>>11);for(let i=0;i<d.length;i+=st)if(Math.abs(d[i]-ch[0][i])>.002)return false;return true};
  if(same(old))continue; // already here
  const twin=Object.keys(USER).find(k=>same(USER[k]));if(twin){map[x.id]=twin;continue}
  let id=x.id;if(old){id='u'+(uid+1);map[x.id]=id}uid=Math.max(uid,+id.slice(1));
  const b=ctx.createBuffer(ch.length,ch[0].length,x.sr);ch.forEach((d,c)=>b.getChannelData(c).set(d));USER[id]={name,buf:b,root};OFF.set(b,0);
  if(Array.isArray(x.cuts)&&x.cuts.length&&x.cuts.every(c=>Array.isArray(c)&&c.length==2&&c.every(fin)))USER[id].cuts=x.cuts;
  if(await saveSamp(id))nSounds++;else full=true}catch(e){lost++}}
 const K=k=>{try{return JSON.parse(B.keep[k])}catch(e){return null}},look=s=>{try{return JSON.stringify(clean(dup(s)))}catch(e){return null}};
 const mine=songs(),seen=new Set(mine.map(x=>x.name+look(x.S)));
 for(const x of Array.isArray(K('cadence.songs'))?K('cadence.songs'):[]){let c;try{c=clean(reId(x.S,map))}catch(e){lost++;continue}
  const name=String(x.name||'Song').slice(0,40),key=name+JSON.stringify(c);if(seen.has(key)||seen.has(name+look(c)))continue;seen.add(key);
  mine.push({id:!mine.some(y=>y.id===x.id)&&/^s[a-z0-9]+$/.test(x.id)?x.id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,saved:fin(x.saved)?x.saved:Date.now(),S:c});nSongs++}
 let beat=null;try{beat=clean(reId(K('cadence.v1'),map))}catch(e){}
 const empty=b=>!(b.sec||[]).some(x=>x.hits.length||Object.values(x.notes).some(n=>n.length))&&!b.hits.length&&!Object.values(b.lanes).some(l=>l.notes.length);
 if(beat&&!empty(beat)&&JSON.stringify(beat)!==look(S)){if(isEmpty()){snap();S=beat;const c=B.keep['cadence.song'];curSong=mine.some(x=>x.id===c)?c:null;saveCur()}
  else if(!mine.some(x=>look(x.S)===JSON.stringify(beat))){mine.push({id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:'Beat from backup, '+shortDate(fin(B.made)?B.made:Date.now()),saved:Date.now(),S:beat});nSongs++}}
 if(nSongs&&!putSongs(mine)){full=true;nSongs=0}
 // badges add up; practice stats come over when the backup has more of them; other settings only fill gaps
 try{const g=K('cadence.badges')||{};for(const a of AWARDS)if(fin(g[a[0]])&&!GOT[a[0]])GOT[a[0]]=g[a[0]];localStorage.setItem('cadence.badges',JSON.stringify(GOT));
  const t=K('cadence.stats');if(t&&fin(t.sessions)&&t.sessions>ST.sessions)localStorage.setItem('cadence.stats',JSON.stringify(t));
  for(const k in B.keep)if(own(B.keep,k)&&/^cadence\.[a-zA-Z0-9.]+$/.test(k)&&!NOBAK.has(k)&&!['cadence.song','cadence.songs','cadence.v1'].includes(k)&&typeof B.keep[k]=='string'&&localStorage.getItem(k)==null)localStorage.setItem(k,B.keep[k])}catch(e){full=true}
 const pl=(n,w)=>n+' '+w+(n==1?'':'s');
 const say=(nSongs||nSounds?`Restored ${pl(nSongs,'song')} and ${pl(nSounds,'sound')}. Songs are in Saved songs.`:'Everything in that backup is already here.')+(lost?` ${pl(lost,'item')} could not be read.`:'');
 if(full||!saveNow()){bakSay('This device ran out of space before everything was restored. '+say);sync();return}
 // start afresh so every screen reads what came back
 try{sessionStorage.setItem('cadence.restored',say)}catch(e){}location.reload()}
document.addEventListener('click',e=>{if(e.target.closest('[data-bak]'))backup()});
document.addEventListener('change',e=>{const i=e.target;if(i.matches&&i.matches('[data-restore]')){const f=i.files[0];i.value='';if(f)restore(f)}});
