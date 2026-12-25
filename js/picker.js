// Cadence: the sound picker sheet.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- sound picker: a sheet from the bottom with families along the top; tap a sound to hear it and use it
const PREVIEWS=[];
// the picker's preview: this track's own first notes, or the demo moved to the song's key; never while the song plays
function preview(k){const on=ns=>{const g=new Map();for(const n of [...ns].sort((a,b)=>a.t-b.t||a.p-b.p)){if(!g.has(n.t)){if(g.size>=(k=='piano'?2:4))break;g.set(n.t,[])}g.get(n.t).push(n.p)}return[...g.values()]};
 const own=on(S.lanes[k].notes||[]);if(own.length)return own.map((ps,i)=>[i*(k=='piano'?.55:k=='bass'?.3:.22),ps]);
 const ref=['bass','piano','lead'].map(x=>S.lanes[x]&&S.lanes[x].notes||[]).find(n=>n.length);if(!ref)return DEMO[k];
 const root=[...ref].sort((a,b)=>a.t-b.t||a.p-b.p)[0].p%12,sh=((root+6)%12)-6;return DEMO[k].map(([o,ps])=>[o,ps.map(p=>p+sh)])}
const DEMO={piano:[[0,[60,64,67,71]],[.55,[62,65,69,72]]],bass:[[0,[36]],[.3,[43]],[.6,[48]]],lead:[[0,[67]],[.22,[71]],[.44,[74]],[.66,[79]]]};
let pickFam=null;
function pickSound(k){const L=S.lanes[k];const old=$('#sheet');if(old)old.remove();
 // with sections, a pick goes to the whole song or, with "Only in B", to the section being edited
 const me=S.sec[S.cur],many=S.sec.length>1;let only=secOwn(k);const now=()=>secInst(k);
 const put=id=>{if(only)setSecInst(me,k,id);else{L.inst=id;setSecInst(me,k,null)}};
 const cur=USER[now()]?'user':INST[now()]?INST[now()].f:'piano';pickFam=cur;
 const el=document.createElement('div');el.id='sheet';el.className='sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Choose a sound for '+LANES[k].name);
 document.body.append(el);
 const fams=()=>FAMS.map(f=>[f[0],f[1]]).concat(Object.keys(USER).length?[['user','Your samples']]:[]);
 const list=f=>f=='user'?Object.keys(USER).map(id=>[id,USER[id].name,'Recorded on the Sampler tab']):Object.keys(INST).filter(id=>INST[id].f==f).map(id=>[id,INST[id].n,INST[id].d||'']);
 // search: every word must appear in the sound's name, its line or its family; results come from all families
 let q='';const famName=f=>(FAMS.find(x=>x[0]==f)||[0,''])[1];
 // sounds that match on their own name or line come first, and family-only matches show only when nothing else matches ("sax" is not the flute)
 const found=()=>{const w=q.toLowerCase().split(/\s+/).filter(Boolean),all=w2=>h=>w2.every(x=>h.includes(x)),sc={};
  for(const id in INST){const I=INST[id],n=I.n.toLowerCase(),d=n+' '+(I.d||'').toLowerCase();sc[id]=all(w)(n)?3:all(w)(d)?2:all(w)(d+' '+famName(I.f).toLowerCase())?1:0}
  const ids=Object.keys(INST).filter(id=>sc[id]),top=ids.some(id=>sc[id]>1)?ids.filter(id=>sc[id]>1):ids;
  return top.sort((x,y)=>sc[y]-sc[x]).map(id=>[id,INST[id].n,famName(INST[id].f)+' · '+(INST[id].d||'')])};
 const items=()=>{const a=q.trim()?found():list(pickFam);return a.length?a.map(([id,n,d])=>`<li><button data-snd="${esc(id)}" aria-pressed="${id==now()}"${id==now()?' class="on"':''}><b>${esc(n)}</b><small>${esc(d)}</small></button></li>`).join(''):`<li class="none">No sound matches "${esc(q.trim())}". Try a shorter word, like sax, pad or bell.</li>`};
 const hint=()=>q.trim()?`${found().length} sounds match.`:playing?'Tap a sound and the loop carries on: the new sound takes over from the next note.':'Tap a sound to hear it in this song\'s key. It plays this track straight away.';
 const others=()=>S.sec.filter(x=>x!==me&&x.inst&&x.inst[k]).map(x=>x.id);
 const scope=()=>many?`<div class="row scope"><span class="seg" id="shScope" role="group" aria-label="Where this sound plays"><button data-o="0" class="${only?'':'on'}" aria-pressed="${!only}">Whole song</button><button data-o="1" class="${only?'on':''}" aria-pressed="${only}">Only in ${me.id}</button></span>
  <small>${only?`Section ${me.id} plays its own sound. The rest of the song plays ${esc(iname(L.inst))}.`:others().length?`Section${others().length>1?'s':''} ${others().join(', ')} keep${others().length>1?'':'s'} ${others().length>1?'their':'its'} own sound.`:'Every section plays this sound.'}</small></div>`:'';
 const bind=()=>{const sc=$('#shScope');if(sc)for(const b of sc.children)b.onclick=()=>{const o=b.dataset.o=='1';if(o==only)return;snap();only=o;
   // Only in B starts from the sound B plays now; Whole song puts B back on the song's sound
   if(o)setSecInst(me,k,now());else setSecInst(me,k,null);changed();draw()};
  for(const b of el.querySelectorAll('[data-snd]'))b.onclick=async()=>{const id=b.dataset.snd;unlock();if(now()!==id){snap();put(id);changed()}
   for(const x of el.querySelectorAll('[data-snd]')){const on=x==b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)}
   const fs=[...new Set(preview(k).flatMap(x=>x[1]).flatMap(p=>noteFiles(id,p,88,88,1)))].filter(u=>!BUF[u]);if(fs.length){b.classList.add('wait');await ensure(fs);b.classList.remove('wait')}
   if(now()!==id||playing)return;const t=ctx.currentTime+.03;PREVIEWS.push(preview(k).flatMap(x=>x[1]));for(const[o,ps] of preview(k))for(const p of ps)playNote(id,p,t+o,k=='piano'?1.1:.3,88,bus[k])}};
 const refill=()=>{el.querySelector('.snds').innerHTML=items();el.querySelector('.hint').textContent=hint();el.querySelector('.fams').classList.toggle('dim',!!q.trim());el.querySelector('.snds').scrollTop=0;bind()};
 const draw=()=>{el.innerHTML=`<div class="sheetin"><div class="sheethead"><b>Sound for ${esc(LANES[k].name)}</b><button class="btn mus" id="shDone">Done</button></div>${scope()}
  <input id="shFind" class="find" type="search" placeholder="Search ${Object.keys(INST).length} sounds" aria-label="Search sounds" autocomplete="off" value="${esc(q)}">
  <div class="fams${q.trim()?' dim':''}" role="tablist" aria-label="Families">${fams().map(([f,n])=>`<button class="chip${f==pickFam?' on':''}" role="tab" aria-selected="${f==pickFam}" data-fam="${f}">${esc(n)}</button>`).join('')}</div>
  <p class="hint">${hint()}</p>
  <ul class="snds">${items()}</ul></div>`;
  $('#shDone').onclick=close;
  const fi=$('#shFind');fi.oninput=()=>{q=fi.value;refill()};
  for(const b of el.querySelectorAll('[data-fam]'))b.onclick=()=>{pickFam=b.dataset.fam;q='';draw();const c=el.querySelector('.fams .on');if(c)c.scrollIntoView({inline:'center',block:'nearest'})};
  bind()};
 const close=()=>{el.remove();document.removeEventListener('keydown',esc_);if(tab==k)view();const b=$('#inst');if(b)b.focus()};
 const esc_=e=>{if(e.key!='Escape')return;if(q.trim()){q='';const fi=$('#shFind');if(fi)fi.value='';refill();return}close()};document.addEventListener('keydown',esc_);
 el.onclick=e=>{if(e.target==el)close()};
 draw();const c=el.querySelector('.fams .on');if(c)c.scrollIntoView({inline:'center',block:'nearest'});const on=el.querySelector('.snds .on');if(on)on.scrollIntoView({block:'nearest'})}
