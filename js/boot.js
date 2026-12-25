// Cadence: headless render, opening the first screen, and offline; loads last of these.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// your own sounds redraw the studio when they arrive, so they load once every file above is in
const sampsIn=loadSamps();
// ---------- headless render, for tools/render.mjs (game soundtracks without tapping the app): the tool swaps the AudioContext for an
// OfflineAudioContext before this page runs, loads a song file here, then steps the same scheduler tick by tick while the browser
// renders faster than real time. So an exported track is the app's own sound: same samples, feel, effects and limiter.
window.cadenceRender={offline:typeof OfflineAudioContext!='undefined'&&ctx instanceof OfflineAudioContext,
 // read and open a song file the way the AI songs shelf does; {errors} when it won't play
 // order (optional, e.g. ['C','D']) plays only those sections, so one song can give a game a separate loop for each mood
 async load(text,order){if(playing)stop();const r=window.cadenceSongFile.read(text,LIB,{feels:Object.keys(FEELS),scales:Object.keys(SCALES)});let n=null;
  if(!r.errors.length){try{n=dup(r.song);if(r.title&&!n.label)n.label=r.title;n=clean(n)}catch(e){r.errors.push('Cadence couldn\'t open it, even after fixing what it could.')}}
  if(n&&order&&order.length){const ids=(n.sec||[]).map(x=>x.id),bad=order.filter(x=>!ids.includes(x));
   if(bad.length)return{errors:['The song has no section '+bad.join(', ')+'. Its sections are '+(ids.join(', ')||'none')+'.'],notes:r.notes||[]};n.order=order.slice(0,32);n.omute=[];n.songPlay=true}
  if(!n)return{errors:r.errors,notes:r.notes||[]};
  S=songify(n);S.click=false;setBus();const failed=await ready();
  return{errors:failed?[failed+' sound files could not load.']:[],notes:r.notes||[],summary:r.summary||'',title:r.title||S.label||'',
   bpm:S.bpm,num:S.num,den:S.den,songPlay:!!S.songPlay,beats:plen(),secs:plen()*spBeat(),lanes:Object.fromEntries(Object.keys(LANES).map(k=>[k,S.lanes[k].inst])),drums:S.drumRows.slice(),
   sectionSounds:Object.fromEntries(S.sec.filter(x=>x.inst&&S.order.includes(x.id)).map(x=>[x.id,Object.assign({},x.inst)])),
   sectionLevels:Object.fromEntries(S.sec.filter(x=>x.vol&&S.order.includes(x.id)).map(x=>[x.id,Object.assign({},x.vol)]))}},
 // only one part sounds: piano, bass, lead or drums (null brings every part back). Every part still plays, silently, so the
 // feel and chance dice fall exactly as in the full mix and the stems line up with it
 solo(k){RSOLO=k||null;setBus()},
 // start playing at the top and stop scheduling after `loops` times through; the tool then calls tick() as the render moves
 begin(loops){if(playing)stop();start();clearInterval(timer);const L=plen()*spBeat();playUntil=t0+L*loops;return{t0,L}},
 tick(){tick()},
 end(){if(playing)stop();playUntil=Infinity}};
try{history.replaceState({v:'home'},'')}catch(e){}show('home');loadAll();
checkHash();addEventListener('hashchange',checkHash);
// ---------- offline: sw.js keeps the app and every sound you have used
if('serviceWorker' in navigator&&!cadenceRender.offline&&/^https?:$/.test(location.protocol))addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(async g=>{
  await ready();const keep=[...new Set([...performance.getEntriesByType('resource').map(x=>x.name.split('#')[0]),...[...songFiles(),...tapFiles(),...Object.keys(LANES).flatMap(tapFiles)].map(u=>new URL(u,location.href).href)])];g.active.postMessage({keep})}).catch(()=>{})});
async function allOffline(){const b=$('#offAll'),say=t=>{const e=$('#offMsg');if(e)e.textContent=t};if(!window.caches){say('This browser cannot keep sounds offline.');return}
 b.disabled=true;keepStore();try{const box=await caches.open('cadence-media-1'),us=[...new Set([...Object.keys(INST).flatMap(instFiles),...Object.keys(DR).flatMap(drumFiles)])].map(u=>new URL(u,location.href).href);
  const have=new Set((await box.keys()).map(q=>q.url)),todo=us.filter(u=>!have.has(u));let done=0,bad=0,full=false,i=0;
  await Promise.all(Array.from({length:6},async()=>{while(i<todo.length&&!full){const u=todo[i++];try{const q=await fetch(u);if(!q.ok)throw 0;await box.put(u,q)}catch(e){if(e&&e.name=='QuotaExceededError')full=true;else bad++}done++;say('Downloading sounds… '+Math.round(done/todo.length*100)+'%')}}));
  say(full?'This device ran out of room. The sounds that fitted will work offline.':bad?bad+' sounds could not download. Check your connection and tap again.':'Every sound is on this device now.')}catch(e){say('The download stopped. Tap to try again.')}
 b.disabled=false}
// the phone's own install question, when the browser offers it
addEventListener('beforeinstallprompt',e=>{e.preventDefault();const b=$('#instGo');b.hidden=false;b.onclick=async()=>{b.hidden=true;try{await e.prompt()}catch(x){}}});
addEventListener('appinstalled',()=>{$('#instGo').hidden=true});
try{const t=sessionStorage.getItem('cadence.restored');if(t){sessionStorage.removeItem('cadence.restored');note(t)}}catch(e){}
