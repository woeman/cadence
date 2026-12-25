// Cadence: the Setup tab.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- setup
function setupView(P){
 P.innerHTML=`<h2>Setup</h2><p class="hint">Time signature, feel and length. Changes apply straight away, even while playing.</p>
 <div class="tools" style="margin:0 0 12px"><button class="btn red" id="sgGo">Spawn a groove in ${S.num}/${S.den}</button><button class="btn" data-go="groove">Groove styles</button></div>
 <div class="set"><div class="row"><label>Beats per bar <select id="num">${Array.from({length:14},(_,i)=>i+2).map(n=>`<option${n==S.num?' selected':''}>${n}</option>`).join('')}</select></label>
 <label>Beat note <select id="den"><option value="4"${S.den==4?' selected':''}>quarter (/4)</option><option value="8"${S.den==8?' selected':''}>eighth (/8)</option></select></label></div>
 <div class="row"><label>Grouping <input class="field" id="grp" value="${S.group.join('+')}" style="width:110px" inputmode="numeric"></label><small id="gmsg">adds up to ${S.num}, e.g. 3+2 or 2+2+3</small></div>
 <div class="row"><label>Grid <span class="seg" id="spb">${[[1,'1'],[2,'2'],[3,'3'],[4,'4']].map(([v,n])=>`<button data-v="${v}" class="${v==S.spb?'on':''}">${n}</button>`).join('')}</span></label><small>steps per beat (3 is triplets)</small></div>
 <div class="row"><label>Swing <input type="range" id="sw" min=".5" max=".75" step=".01" value="${S.swing}"></label><small id="swv">${Math.round(S.swing*100)}%</small></div>
 <div><div class="row"><label>Human <span class="feelL">Tight</span><input type="range" id="feel" min="0" max="1" step=".05" value="${feelAmt()}" aria-label="Human feel, from tight to loose"><span class="feelL">Loose</span></label><small id="feelv">${FEELNAME(feelAmt())}</small></div>
 <p class="hint" id="feelHint">Tight keeps every note on the grid. Slide toward Loose and each part leans ahead of or behind the beat the way players do${S.fs&&S.fs!='straight'&&FEELS[S.fs]?' in this style':''}, and no two hits come out quite the same.</p></div>
 <div class="row"><label>Bars <select id="bars">${barOpts(S.bars).map(n=>`<option${n==S.bars?' selected':''}>${n}</option>`).join('')}</select></label>
 <label>Room <input type="range" id="rev" min="0" max=".7" step=".01" value="${S.rev}"></label></div></div>
 <h2 style="margin-top:10px">Your pattern</h2><p class="hint">Copy the pattern to keep it or send it, and paste one back in to load it. A share link opens the pattern straight in Cadence.</p>
 <div class="tools" style="margin:0 0 8px"><button class="btn mus" id="copy">Copy pattern</button><button class="btn mus" id="share">Copy share link</button><button class="btn" id="load2">Load pasted pattern</button><button class="btn" id="saveJ" hidden>Save pattern file</button><button class="btn red" id="reset">Start a new beat</button></div>
 <textarea id="pat" placeholder="Paste a pattern or a share link here" aria-label="Pattern text"></textarea><div class="msg" id="smsg" role="status"></div>
 <h2 style="margin-top:18px">Saved songs</h2><p class="hint">Keep as many patterns as you like on this device and come back to them any time.</p>
 <div class="row" id="songCur" hidden><span>Loaded: <b id="songCurName"></b></span><button class="btn red" id="songUpd">Save changes</button></div>
 <div class="row"><input class="field" id="songName" placeholder="Song name" maxlength="40" aria-label="Song name" style="flex:1 1 160px"><button class="btn mus" id="songSave">Save as new song</button></div>
 <div class="msg" id="songMsg" role="status"></div>
 <ul class="list songs" id="songs"></ul>
 <h2 style="margin-top:18px">Back up</h2><p class="hint">One file with your beat, every saved song and every sound you recorded or uploaded. Keep it in your Drive or email it to yourself; Restore adds it back on this phone or another. <span class="bakWhen"></span></p>
 <div class="tools"><button class="btn" data-bak>Back up everything</button><label class="btn upl">Restore a backup<input type="file" accept="application/json,.json" data-restore hidden></label></div>
 <h2 style="margin-top:18px">Play offline</h2><p class="hint">Cadence opens without a connection, with every sound you have already used. To have all of them, download the rest while you are on wifi (about 130 MB).</p>
 <div class="tools" style="margin-top:0"><button class="btn" id="offAll">Download all sounds</button></div><div class="msg" id="offMsg" role="status"></div>
 <h2 style="margin-top:18px">AI songs</h2><p class="hint" id="aiVerHint"></p>
 <div class="row"><input class="field" id="aiWho" placeholder="Your name" maxlength="20" aria-label="Your name, shown on your version" style="flex:1 1 120px"><button class="btn red" id="aiVerSave">Save my version</button></div>
 <div class="msg" id="aiVerMsg" role="status"></div>
 <div id="libShareSetup" class="libshare"></div>
 <details class="fine" id="aiTokBox"><summary>Connect GitHub so Cadence can save</summary>
 <p class="hint">Cadence saves songs as files in the ${AIREPO} repository, so it needs a GitHub key that can write there. You make it once; it stays on this device only. <span id="aiTokState"></span></p>
 <ol class="hint"><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub: new fine-grained token</a> (sign in if asked).</li><li>Name it Cadence. Under Repository access pick <b>Only select repositories</b> and choose <b>cadence</b>.</li><li>Under Permissions, Repository permissions, set <b>Contents</b> to <b>Read and write</b>. Leave the rest.</li><li>Tap Generate token, copy it and paste it here.</li></ol>
 <div class="row"><input class="field" id="aiTok" type="password" autocomplete="off" placeholder="Paste the key" aria-label="GitHub key" style="flex:1 1 160px"><button class="btn mus" id="aiTokSave">Save key</button><button class="btn" id="aiTokDel">Forget key</button></div></details>
 <h2 style="margin-top:18px">Export audio or video</h2><p class="hint">Plays the whole mix from bar 1 and saves it as a file, with its effects and a moment for the echoes to ring out. The click is left out. WAV is full quality for other music apps; MP3 is smaller for sending; Video shows the notes scrolling past, with the sound.</p>
 <div class="row"><label>Format <span class="seg big" id="bFmt">${BFMTS.map(([v,n])=>`<button data-f="${v}" class="${v==bFmt?'on':''}" aria-pressed="${v==bFmt}">${n}</button>`).join('')}</span></label></div>
 <div class="row"><label>Loops <span class="seg big" id="bLoops">${[1,2,4].map(n=>`<button data-n="${n}" class="${n==bLoops?'on':''}">${n}</button>`).join('')}</span></label><button class="btn mus" id="bnc">Save as audio</button></div>
 <div class="msg" id="bmsg" role="status"></div><div id="blink"></div>`;
 const re=()=>{changed();$('#meterTxt').textContent=S.num+'/'+S.den},m=t=>{const e=$('#smsg');if(e)e.textContent=t};
 $('#num').onchange=e=>{snap();retime(()=>{S.num=+e.target.value;S.group=defGroup(S.num)});re();view()};
 $('#den').onchange=e=>{snap();S.den=+e.target.value;re()};
 $('#grp').onchange=e=>{const g=e.target.value.split(/[^0-9]+/).map(Number).filter(Boolean);if(g.reduce((a,b)=>a+b,0)==S.num){if(g.join()!=S.group.join())snap();S.group=g;re();$('#gmsg').textContent='Groups set to '+g.join('+')}else $('#gmsg').textContent='The groups need to add up to '+S.num+'.'};
 for(const b of $('#spb').children)b.onclick=()=>{if(S.spb==+b.dataset.v)return;snap();S.spb=+b.dataset.v;re();view()};
 $('#sw').oninput=e=>{snapRun('sw');S.swing=+e.target.value;$('#swv').textContent=Math.round(S.swing*100)+'%';re()};
 let fd=0;$('#feel').oninput=e=>{if(!fd){snap();fd=1}S.feel=+e.target.value;if(!S.fs)S.fs='straight';$('#feelv').textContent=FEELNAME(S.feel);re()};$('#feel').onchange=()=>{fd=0};
 $('#bars').onchange=e=>{snap();retime(()=>S.bars=+e.target.value);re()};
 $('#rev').oninput=e=>{snapRun('rev');S.rev=+e.target.value;setBus();re()};
 $('#copy').onclick=()=>{const t=JSON.stringify(S);$('#pat').value=t;navigator.clipboard?.writeText(t).then(()=>m('Copied.'),()=>m('Copy the text in the box below.'))||m('Copy the text in the box below.')};
 $('#share').onclick=async()=>{const lp=packPat(dup(S)).then(d=>location.origin+location.pathname+'#p='+d);let ok=false;
  // Safari only allows a clipboard write inside the tap, so hand it the link as a promise first
  try{if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write){await navigator.clipboard.write([new ClipboardItem({'text/plain':lp.then(u=>new Blob([u],{type:'text/plain'}))})]);ok=true}}catch(e){}
  let u;try{u=await lp}catch(e){m('Could not make a link for this pattern.');return}
  if(!ok){try{await navigator.clipboard.writeText(u);ok=true}catch(e){}}
  const ta=$('#pat');if(ta)ta.value=u;
  const extra=userRefs(S).length?' Sounds you uploaded do not travel with it.':'';
  if(ok)m('Link copied. Anyone who opens it gets this pattern.'+extra);else{if(ta){ta.focus();ta.select()}m('Copy the link in the box below.'+extra)}};
 $('#load2').onclick=async()=>{const v=$('#pat').value.trim();let n;
  try{n=v.includes('#p=')?await unpackPat(v.slice(v.indexOf('#p=')+3).trim().split(/\s/)[0]):clean(JSON.parse(v))}catch(e){m(e=='nozip'?'This browser cannot open that link. Try another browser.':'That text is not a Cadence pattern.');return}
  snap();retime(()=>{S=n});curSong=null;saveCur();setBus();changed();sync();m('Pattern loaded.')};
 $('#reset').onclick=()=>go('newbeat');
 $('#sgGo').onclick=async()=>{unlock();if(await spawnGroove(S.num,S.den,S.group))sync()};
 window.claude&&window.claude.use&&window.claude.use('downloads').then(dl=>{if(!dl||!$('#saveJ'))return;$('#saveJ').hidden=false;$('#saveJ').onclick=()=>dl.save({filename:'cadence-pattern.json',data:JSON.stringify(S,null,1)}).then(()=>m('Saved.'),e=>m(e&&e.code=='declined'?'Not saved.':'Saving is not available here.'))}).catch(()=>{});
 // saved songs
 const sm=t=>{const e=$('#songMsg');if(e)e.textContent=t};
 $('#songSave').onclick=()=>{const name=$('#songName').value.trim()||'Song '+(songs().length+1),x=addSong(name,S);
  if(!x){sm('Could not save. This device may be out of space.');return}
  curSong=x.id;saveCur();$('#songName').value='';renderSongs();sm('Saved as '+x.name+'.');libOffer(x.name)};
 $('#songName').onkeydown=e=>{if(e.key=='Enter')$('#songSave').click()};
 $('#aiVerSave').onclick=aiVerSave;
 $('#aiTokSave').onclick=()=>{const v=$('#aiTok').value.trim();if(!v){$('#aiVerMsg').textContent='Paste the key first.';return}lsSet(AITOK,v);$('#aiTok').value='';aiVerView();$('#aiTokBox').open=false;$('#aiVerMsg').textContent='Key saved on this device. Now tap Save my version.'};
 $('#aiTokDel').onclick=()=>{lsSet(AITOK,'');aiVerView();$('#aiVerMsg').textContent='Key forgotten.'};
 aiVerView();libForm('#libShareSetup',libSetupSong);
 $('#songUpd').onclick=()=>{const a=songs(),x=a.find(s=>s.id==curSong);if(!x){curSong=null;saveCur();renderSongs();return}
  x.S=dup(S);x.saved=Date.now();if(!putSongs(a)){sm('Could not save. This device may be out of space.');return}renderSongs();sm('Saved changes to '+x.name+'.')};
 renderSongs();
 // bounce to audio
 bakWhen();$('#offAll').onclick=allOffline;for(const b of $('#bLoops').children)b.onclick=()=>{bLoops=+b.dataset.n;for(const x of $('#bLoops').children)x.classList.toggle('on',x==b)};
 for(const b of $('#bFmt').children)b.onclick=()=>{bFmt=b.dataset.f;for(const x of $('#bFmt').children){x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)}bounceUI()};
 if(navigator.share)$('#share').insertAdjacentHTML('afterend','<button class="btn mus" id="sendLink">Send link…</button>');
 if($('#sendLink'))$('#sendLink').onclick=async()=>{let u;try{u=location.origin+location.pathname+'#p='+await packPat(dup(S))}catch(e){m('Could not make a link for this pattern.');return}
  try{await navigator.share({title:'A beat from Cadence',text:S.num+'/'+S.den+' at '+S.bpm+' bpm',url:u})}catch(e){if(e&&e.name!='AbortError')m('Sharing did not work here. Use Copy share link instead.')}};
 $('#bnc').onclick=()=>{bOut={msg:'#bmsg',link:'#blink'};bounce()};
 if(!bouncing)bOut={msg:'#bmsg',link:'#blink'};bounceUI()}
