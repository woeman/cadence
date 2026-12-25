// Song files from outside Cadence, most often written by an AI chatbot from SONG_FORMAT.md.
// read(text) finds the song in what was pasted, fixes what it safely can, and says in plain words
// what is wrong (errors: it will not play) and what it changed (notes: it plays, but differently).
// It knows nothing about the page, so the smoke test and node can run it too.
(function(root){
'use strict';
const own=(o,k)=>o!=null&&Object.prototype.hasOwnProperty.call(o,k);
const fin=x=>typeof x=='number'&&isFinite(x);
const LANES={piano:'Piano',bass:'Bass',lead:'Lead'},LANEFAM={bass:['bass','sbass'],piano:['piano','ep','organ','guitar','pad','lofi'],lead:['winds','brass','synth','strings','voice']},DEFI={piano:'piano',bass:'bass',lead:'sax'};
const PCS={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
// "C4", "F#3", "Bb2" -> MIDI number (C4 is 60, middle C)
function noteNum(x){if(fin(x))return x;if(typeof x!='string')return NaN;const s=x.trim();if(/^-?\d+(\.\d+)?$/.test(s))return +s;
 const m=s.match(/^([A-Ga-g])([#b♯♭]?)(-?\d)$/);if(!m)return NaN;return 12*(+m[3]+1)+PCS[m[1].toLowerCase()]+(m[2]=='#'||m[2]=='♯'?1:m[2]=='b'||m[2]=='♭'?-1:0)}
const word=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'');
const plural=(n,a,b)=>n+' '+(n==1?a:(b||a+'s'));
// the usual names a chatbot gives drums, mapped to the Jazz kit, which every song can use
const DRUMWORD={kick:'kick',bd:'kick',bassdrum:'kick',kickdrum:'kick',snare:'snare',sd:'snare',snaredrum:'snare',hihat:'chh',hh:'chh',hat:'chh',closedhat:'chh',closedhihat:'chh',hatclosed:'chh',
 openhat:'ohh',openhihat:'ohh',hatopen:'ohh',oh:'ohh',pedalhat:'hat',hatfoot:'hat',ride:'ride',ridecymbal:'ride',ridebell:'bell',crash:'crash',crashcymbal:'crash',tom:'tom',
 rim:'stick',rimshot:'stick',sidestick:'stick',ghost:'ghost',ghostsnare:'ghost',clap:'clap',handclap:'clap',claps:'clap',shaker:'shaker',tambourine:'tamb',cowbell:'cowbell',conga:'conga'};

// find the song in pasted text: code fences, a sentence before or after it, curly quotes, trailing commas
function dig(text){let s=String(text||'').replace(/^\uFEFF/,'').trim();
 if(!s)return{err:'The box is empty. Paste the song the AI wrote, or choose its file.'};
 const fence=s.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);if(fence&&fence[1].includes('{'))s=fence[1].trim();
 const a=s.indexOf('{'),b=s.lastIndexOf('}');
 if(a<0)return{err:'I couldn\'t find a song in that text. A Cadence song is one block that starts with { and ends with }. Ask the AI to reply with the song as JSON.'};
 s=b>a?s.slice(a,b+1):s.slice(a);
 const tries=[s,s.replace(/[\u201c\u201d]/g,'"').replace(/[\u2018\u2019]/g,"'"),null];tries[2]=tries[1].replace(/,(\s*[}\]])/g,'$1');
 for(const t of tries){try{return{obj:JSON.parse(t),fixed:t!==s}}catch(e){}}
 return{err:where(tries[2],String(text).slice(String(text).indexOf('{')))}}
// where the first mistake in some JSON is: a small strict parser that stops at the first wrong character
function locate(s){let i=0;const ws=()=>{while(i<s.length&&' \t\n\r'.includes(s[i]))i++},fail=()=>{throw i};
 const str=()=>{i++;while(i<s.length&&s[i]!='"'){if(s[i]=='\\')i++;else if(s[i]<' ')fail();i++}if(i>=s.length)fail();i++};
 const val=()=>{ws();const c=s[i];if(c=='{'){i++;ws();if(s[i]=='}'){i++;return}for(;;){ws();if(s[i]!='"')fail();str();ws();if(s[i]!=':')fail();i++;val();ws();if(s[i]==','){i++;continue}if(s[i]=='}'){i++;return}fail()}}
  if(c=='['){i++;ws();if(s[i]==']'){i++;return}for(;;){val();ws();if(s[i]==','){i++;continue}if(s[i]==']'){i++;return}fail()}}
  if(c=='"')return str();const m=s.slice(i).match(/^(-?\d+(\.\d+)?([eE][+-]?\d+)?|true|false|null)/);if(!m)fail();i+=m[0].length};
 try{val();ws();return i<s.length?i:-1}catch(e){return typeof e=='number'?e:-1}}
function where(s,full){const pos=locate(s);
 const end=full.replace(/```[\s\S]*$/,'').trim();
 if(!/[}\]]$/.test(end)||pos>=s.length)return 'The song stops before its end, so the AI\'s reply was probably cut off. Ask it to send the rest, or to write a shorter song.';
 let at='';if(pos>=0){const line=s.slice(0,pos).split('\n').length,near=s.slice(Math.max(0,pos-25),pos+15).replace(/\s+/g,' ').trim();at=` The problem is near line ${line}, around: ${near}`+(/[.!?]$/.test(near)?'':'.')}
 return 'The song text has a typing mistake, so Cadence can\'t read it.'+at+' This is usually a missing comma, bracket or quote mark. Ask the AI to check its JSON and send the whole song again.'}

// look a sound up by its id, by its name, or by the words in it
function findInst(lib,x,lane){const I=lib.I,G=lib.GONE&&lib.GONE.inst||{};if(typeof x!='string'||!x.trim())return{};
 if(own(I,x))return{id:x};if(own(G,x))return{id:G[x],gone:true};const w=word(x);
 for(const k in I)if(word(k)==w||word(I[k].n)==w)return{id:k,matched:word(k)!=w};
 for(const k in G)if(word(k)==w)return{id:G[k],gone:true};
 return{sug:suggest(I,x,k=>I[k].n+' '+k+' '+I[k].d,k=>(LANEFAM[lane]||[]).includes(I[k].f))}}
function findDrum(lib,x){const D=lib.DR,G=lib.GONE&&lib.GONE.drum||{};if(typeof x!='string'||!x.trim())return{};
 if(own(D,x))return{id:x};if(own(G,x))return{id:G[x],gone:true};const w=word(x);
 if(own(DRUMWORD,w)&&own(D,DRUMWORD[w]))return{id:DRUMWORD[w],matched:true};
 for(const k in D)if(word(k)==w||word(D[k][0])==w)return{id:k,matched:word(k)!=w};
 return{sug:suggest(D,x,k=>D[k][0]+' '+k)}}
function suggest(T,x,text,fit){const ws=String(x).toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2);if(!ws.length)return[];
 return Object.keys(T).map(k=>{const t=text(k).toLowerCase();const h=ws.filter(w=>t.includes(w)).length;return[k,h?h+(fit&&fit(k)?.5:0):0]}).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0])}

// read(text, lib, opts): lib is window.CadenceSoundLib; opts.feels and opts.scales are the style and scale names
function read(text,lib,opts){opts=opts||{};const errors=[],notes=[],say=t=>{if(!notes.includes(t))notes.push(t)};
 const d=dig(text);if(d.err)return{errors:[d.err],notes};
 let n=d.obj;if(d.fixed)say('Fixed small typing slips in the JSON (curly quotes or extra commas).');
 if(Array.isArray(n)){if(n.length&&n[0]&&typeof n[0]=='object'){n=n[0];say('The text held a list of songs, so Cadence opened the first one.')}else return{errors:['That text is a list, not a song. A Cadence song is one block that starts with { and ends with }.'],notes}}
 if(!n||typeof n!='object')return{errors:['That isn\'t a Cadence song. A song is one block that starts with { and ends with }.'],notes};
 if(n.song&&typeof n.song=='object'&&!n.lanes&&!n.hits&&!n.sec){n=n.song}
 const o=JSON.parse(JSON.stringify(n));o.v=1;
 const iname=k=>lib.I[k]?lib.I[k].n:k,dname=k=>lib.DR[k]?lib.DR[k][0]:k;
 // timing
 if(o.num==null){o.num=4;say('It didn\'t say how many beats are in a bar, so it uses 4.')}
 else if(!fin(o.num)||o.num!==Math.round(o.num)||o.num<2||o.num>15)errors.push(`Beats per bar ("num") has to be a whole number from 2 to 15. This song has ${JSON.stringify(o.num)}.`);
 if(o.den==null)o.den=4;else if(o.den!==4&&o.den!==8){say(`The beat note ("den") can only be 4 or 8, so ${JSON.stringify(o.den)} became 4.`);o.den=4}
 if(o.bpm==null){o.bpm=100;say('It didn\'t give a tempo, so it plays at 100 bpm.')}
 else if(!fin(o.bpm)){o.bpm=100;say('The tempo ("bpm") wasn\'t a number, so it plays at 100 bpm.')}
 else if(o.bpm<30||o.bpm>320){const b=Math.min(320,Math.max(30,Math.round(o.bpm)));say(`Cadence plays from 30 to 320 bpm, so ${o.bpm} bpm became ${b}.`);o.bpm=b}
 if(o.spb!=null&&![1,2,3,4].includes(o.spb)){say(`The grid ("spb") can be 1, 2, 3 or 4 steps per beat, so it uses 2. Notes still play where they were written.`);o.spb=2}
 if(o.swing!=null&&(!fin(o.swing)||o.swing<.5||o.swing>.75)){say('Swing goes from 0.5 (straight) to 0.75, so it was set to straight.');o.swing=.5}
 if(o.bars==null)o.bars=4;else if(!fin(o.bars)||o.bars<1||o.bars>16){const b=fin(o.bars)?Math.min(16,Math.max(1,Math.round(o.bars))):4;say(`A loop or section can be 1 to 16 bars, so ${JSON.stringify(o.bars)} became ${b}.`);o.bars=b}
 if(Array.isArray(o.group)&&fin(o.num)&&o.group.reduce((a,b)=>a+(+b||0),0)!=o.num){say(`The beat groups ${o.group.join('+')} don't add up to ${o.num}, so Cadence picks its own.`);delete o.group}
 if(o.fs!=null&&opts.feels&&!opts.feels.includes(o.fs)){say(`"${o.fs}" isn't one of the feel styles, so it plays straight.`);delete o.fs}
 if(o.feel!=null&&(!fin(o.feel)||o.feel<0||o.feel>1)){say('The human feel ("feel") goes from 0 to 1, so it was set to 0.5.');o.feel=.5}
 if(o.key!=null&&!(o.key&&Number.isInteger(o.key.r)&&o.key.r>=0&&o.key.r<12&&(!opts.scales||opts.scales.includes(o.key.sc)))){say('The key wasn\'t in Cadence\'s form, so it was left off. The notes still play as written.');delete o.key}
 // tracks
 if(o.lanes==null||typeof o.lanes!='object'||Array.isArray(o.lanes)){if(o.lanes!=null)say('The tracks ("lanes") weren\'t in Cadence\'s form, so they were left out.');o.lanes={}}
 for(const k of Object.keys(o.lanes))if(!own(LANES,k)){const L=o.lanes[k],c=L&&Array.isArray(L.notes)?L.notes.length:0;
  say(`Cadence has three note tracks: piano, bass and lead. The track "${k}" isn't one of them, so ${c?plural(c,'note')+' on it '+(c==1?'was':'were'):'it was'} left out.`);delete o.lanes[k]}
 for(const k in LANES){let L=o.lanes[k];if(!L||typeof L!='object')L=o.lanes[k]={};
  if(L.inst==null)L.inst=DEFI[k];else{const f=findInst(lib,L.inst,k);
   if(f.id){if(f.gone)say(`"${L.inst}" was taken out of Cadence, so the ${LANES[k]} track plays ${iname(f.id)} instead.`);else if(f.matched)say(`The ${LANES[k]} track's sound "${L.inst}" was read as ${iname(f.id)} (${f.id}).`);L.inst=f.id}
   else{say(`The ${LANES[k]} track asked for "${L.inst}", which isn't a Cadence sound, so it plays ${iname(DEFI[k])}.`+(f.sug&&f.sug.length?' Close ones: '+f.sug.map(s=>`${iname(s)} (${s})`).join(', ')+'.':''));L.inst=DEFI[k]}}
  if(L.vol!=null&&!(fin(L.vol)&&L.vol>=0&&L.vol<=1.2)){say(`The ${LANES[k]} track's volume goes from 0 to 1.2, so it was set to 0.8.`);L.vol=.8}
  if(L.vol==null)L.vol=k=='bass'?.9:.8;L.mute=!!L.mute}
 // notes and hits, here and in sections
 const fixNotes=(arr,where)=>{if(arr==null)return[];if(!Array.isArray(arr)){say(`The ${where} notes weren't a list, so they were left out.`);return[]}
  let bad=0,named=0;const out=[];for(const x of arr){if(!x||typeof x!='object'){bad++;continue}const p=noteNum(x.p);if(typeof x.p=='string'&&fin(p))named++;
   if(!fin(x.t)||!fin(x.d)||!fin(p)||x.t<0||x.d<=0||p<0||p>127){bad++;continue}const y=Object.assign({},x,{p:Math.round(p)});if(y.v==null)y.v=85;out.push(y)}
  if(named)say(`Read ${plural(named,'note name')} like "C4" as note numbers.`);
  if(bad)say(`${plural(bad,'note')} on the ${where} ${bad==1?'was':'were'} missing a start ("t"), length ("d") or pitch ("p"), or had one out of range, so ${bad==1?'it was':'they were'} left out.`);return out};
 const unknownDrums={},fixHits=(arr,where)=>{if(arr==null)return[];if(!Array.isArray(arr)){say(`The drum hits${where} weren't a list, so they were left out.`);return[]}
  let bad=0,alt=0,altName='';const out=[];for(let h of arr){if(!h||typeof h!='object'||!fin(h.t)||h.t<0){bad++;continue}
   // a chatbot sometimes names the drum with another field ("d", "drum", "sound"): read it as "k"
   if(h.k==null){const a=['d','drum','sound','id','name'].find(a=>typeof h[a]=='string');if(a){h=Object.assign({},h,{k:h[a]});delete h[a];alt++;altName=a}}
   const f=findDrum(lib,h.k);
   if(!f.id){if(h.k==null){bad++;continue}const key=typeof h.k=='string'?h.k:JSON.stringify(h.k);(unknownDrums[key]=unknownDrums[key]||{n:0,sug:f.sug||[]}).n++;continue}
   if(f.gone)say(`The drum sound "${h.k}" was taken out of Cadence, so it plays ${dname(f.id)} (${f.id}) instead.`);else if(f.matched&&h.k!==f.id)say(`The drum "${h.k}" was read as ${dname(f.id)} (${f.id}).`);
   const y=Object.assign({},h,{k:f.id});if(y.v==null)y.v=90;out.push(y)}
  if(bad)say(`${plural(bad,'drum hit')}${where} had no start time ("t") or no sound ("k") and ${bad==1?'was':'were'} left out.`);
  if(alt)say(`${plural(alt,'drum hit')}${where} named ${alt==1?'its':'their'} sound with "${altName}" instead of "k", so Cadence read it as "k".`);return out};
 const late=(arr,bars,where)=>{const B=bars*o.num,c=arr.filter(x=>x.t>=B-1e-6).length;if(c&&fin(o.num))say(`${plural(c,where)} ${c==1?'starts':'start'} after the end of bar ${bars}, so you won't hear ${c==1?'it':'them'}. Make "bars" bigger, or use sections.`)};
 for(const k in LANES){o.lanes[k].notes=fixNotes(o.lanes[k].notes,LANES[k]+' track')}
 o.hits=fixHits(o.hits,'');
 if(o.sec!=null&&!Array.isArray(o.sec)){say('The sections ("sec") weren\'t a list, so they were left out.');delete o.sec}
 if(Array.isArray(o.sec)){const ids=new Set(),keep=[];
  if(o.sec.length>8)say(`A song can have up to 8 sections (A to H), so only the first 8 of ${o.sec.length} were kept.`);
  for(const x of o.sec.slice(0,8)){if(!x||typeof x!='object')continue;let id=typeof x.id=='string'?x.id.trim().toUpperCase():'';
   if(!/^[A-H]$/.test(id)||ids.has(id)){const free='ABCDEFGH'.split('').find(c=>!ids.has(c)&&!o.sec.some(y=>y&&y.id===c));say(`Section ids are single letters A to H, used once each, so ${x.id==null?'a section with no id':JSON.stringify(x.id)} became ${free}.`);if(Array.isArray(o.order))o.order=o.order.map(z=>z===x.id?free:z);id=free}
   else if(id!==x.id&&Array.isArray(o.order))o.order=o.order.map(z=>z===x.id?id:z); // "a" in the form means section A
   ids.add(id);const bars=fin(x.bars)&&x.bars>=1&&x.bars<=16?Math.round(x.bars):(say(`Section ${id} needs 1 to 16 bars, so it has 4.`),4);
   const nt={};for(const k in LANES)nt[k]=fixNotes(x.notes&&x.notes[k],`${LANES[k]} track in section ${id}`);
   if(x.notes&&typeof x.notes=='object')for(const k of Object.keys(x.notes))if(!own(LANES,k))say(`Section ${id} has a track "${k}", which isn't piano, bass or lead, so it was left out.`);
   const hits=fixHits(x.hits,` in section ${id}`);for(const k in LANES)late(nt[k],bars,`note in section ${id}`);late(hits,bars,`drum hit in section ${id}`);
   // a section can swap a track's sound for its own: "inst": {"lead": "fiddle"}
   const si={};if(x.inst!=null){if(typeof x.inst!='object'||Array.isArray(x.inst))say(`Section ${id}'s sounds ("inst") should look like {"lead": "fiddle"}, so it plays the tracks' own sounds.`);
    else for(const k of Object.keys(x.inst)){const v=x.inst[k];if(!own(LANES,k)){say(`Section ${id} swaps the sound of "${k}", which isn't piano, bass or lead, so that was left out.`);continue}
     if(v==null||v==='')continue;const f=findInst(lib,v,k);
     if(f.id){if(f.gone)say(`"${v}" was taken out of Cadence, so the ${LANES[k]} track plays ${iname(f.id)} in section ${id} instead.`);else if(f.matched)say(`The ${LANES[k]} track's sound "${v}" in section ${id} was read as ${iname(f.id)} (${f.id}).`);si[k]=f.id}
     else say(`The ${LANES[k]} track in section ${id} asked for "${v}", which isn't a Cadence sound, so it plays the track's own sound, ${iname(o.lanes[k].inst)}.`+(f.sug&&f.sug.length?' Close ones: '+f.sug.map(s=>`${iname(s)} (${s})`).join(', ')+'.':''))}}
   // and turn tracks up or down for itself: "vol": {"lead": 0.6, "drums": 1.3}, times the track's own volume, 0 to 2
   const sv={};if(x.vol!=null){if(typeof x.vol!='object'||Array.isArray(x.vol))say(`Section ${id}'s levels ("vol") should look like {"lead": 0.6}, so its tracks play at their own volumes.`);
    else for(const k of Object.keys(x.vol)){const v=x.vol[k];if(!own(LANES,k)&&k!=='drums'){say(`Section ${id} sets a level for "${k}", which isn't piano, bass, lead or drums, so that was left out.`);continue}
     if(!fin(v)){say(`Section ${id}'s level for ${k} should be a number such as 0.6, so it plays at the track's volume.`);continue}
     const g=Math.min(2,Math.max(0,v));if(g!==v)say(`Section ${id}'s level for ${k} can be 0 to 2, so ${v} became ${g}.`);if(Math.round(g*100)!==100)sv[k]=Math.round(g*100)/100}}
   keep.push(Object.assign({id,name:typeof x.name=='string'?x.name.slice(0,20):'',bars,notes:nt,hits},Object.keys(si).length?{inst:si}:{},Object.keys(sv).length?{vol:sv}:{}))}
  o.sec=keep;if(!keep.length){delete o.sec}else{
   if(o.order!=null&&!Array.isArray(o.order)){say('The song order ("order") wasn\'t a list, so the sections play once each, in order.');o.order=null}
   if(Array.isArray(o.order)){const bad=o.order.filter(z=>!keep.some(x=>x.id===z));if(bad.length)say(`The song order names ${bad.map(z=>JSON.stringify(z)).join(', ')}, which ${bad.length==1?'isn\'t a section':'aren\'t sections'}, so ${bad.length==1?'that part was':'those parts were'} skipped.`);
    o.order=o.order.filter(z=>keep.some(x=>x.id===z));if(o.order.length>32){say('The song order can be up to 32 parts long, so it was cut to 32.');o.order=o.order.slice(0,32)}}
   if(!Array.isArray(o.order)||!o.order.length)o.order=keep.map(x=>x.id);
   if(o.songPlay==null)o.songPlay=keep.length>1||o.order.length>1;
   // the section being edited lives in the top-level tracks: fill them from it when the AI left them empty
   const cur=Number.isInteger(o.cur)&&keep[o.cur]?o.cur:0;o.cur=cur;const top=Object.keys(LANES).some(k=>o.lanes[k].notes.length)||o.hits.length;
   if(!top){const x=keep[cur];for(const k in LANES)o.lanes[k].notes=x.notes[k];o.hits=x.hits;o.bars=x.bars}
   else if(keep[cur].bars!==o.bars)o.bars=keep[cur].bars}}
 else{for(const k in LANES)late(o.lanes[k].notes,o.bars,'note on the '+LANES[k]+' track');late(o.hits,o.bars,'drum hit')}
 for(const k in unknownDrums){const u=unknownDrums[k];say(`The drum sound "${k}" isn't in Cadence, so its ${plural(u.n,'hit')} ${u.n==1?'was':'were'} left out.`+(u.sug.length?' Close ones: '+u.sug.map(s=>`${dname(s)} (${s})`).join(', ')+'.':''))}
 // every drum that plays needs a row
 const used=[];const addK=k=>{if(!used.includes(k))used.push(k)};o.hits.forEach(h=>addK(h.k));(o.sec||[]).forEach(x=>x.hits.forEach(h=>addK(h.k)));
 let rows=Array.isArray(o.drumRows)?o.drumRows.map(k=>findDrum(lib,k).id).filter(Boolean):[];rows=[...new Set(rows)];for(const k of used)if(!rows.includes(k))rows.push(k);
 if(!rows.length)rows=['ride','hat','snare','ghost','stick','kick'];o.drumRows=rows;
 if(o.poly!=null&&typeof o.poly=='object'){for(const k of Object.keys(o.poly)){const f=findDrum(lib,k);if(!f.id){say(`The polyrhythm on "${k}" was left out, because that drum isn't in Cadence.`);delete o.poly[k]}else if(f.id!==k){o.poly[f.id]=o.poly[k];delete o.poly[k]}}for(const k in o.poly)if(!o.drumRows.includes(k))o.drumRows.push(k)}
 // anything to hear?
 const nNotes=(o.sec&&o.songPlay?o.sec.reduce((a,x)=>a+Object.values(x.notes).reduce((b,y)=>b+y.length,0),0):Object.values(o.lanes).reduce((a,L)=>a+L.notes.length,0));
 const nHits=o.sec&&o.songPlay?o.sec.reduce((a,x)=>a+x.hits.length,0):o.hits.length;
 if(!nNotes&&!nHits&&!(o.poly&&Object.keys(o.poly).length))errors.push('This song has no notes and no drum hits that Cadence can play, so there\'s nothing to hear.'+(notes.length?' The list below says what was left out.':''));
 if(errors.length)return{errors,notes};
 const inst=[];for(const k of Object.keys(LANES).filter(k=>o.lanes[k].notes.length||(o.sec||[]).some(x=>x.notes[k].length)))for(const id of [o.lanes[k].inst,...(o.sec||[]).map(x=>x.inst&&x.inst[k]).filter(Boolean)])if(!inst.includes(iname(id)))inst.push(iname(id));
 const parts=o.sec&&o.songPlay?`, ${plural(o.sec.length,'section')} played ${o.order.join(' ')}`:'',lenBeats=o.sec&&o.songPlay?o.order.reduce((a,z)=>a+o.sec.find(x=>x.id===z).bars*o.num,0):o.bars*o.num;
 const secs=Math.round(lenBeats*60/o.bpm);
 const summary=`${o.num}/${o.den} at ${Math.round(o.bpm)} bpm, ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')} long${parts}. ${plural(nNotes,'note')} and ${plural(nHits,'drum hit')}`+(inst.length?`, on ${inst.join(', ')}`:'')+'.';
 return{song:o,errors,notes,summary,title:typeof o.title=='string'?o.title.slice(0,80):typeof o.label=='string'?o.label.slice(0,80):''}}
const api={read,noteNum,dig,findInst,findDrum};
if(typeof module=='object'&&module.exports)module.exports=api;else root.cadenceSongFile=api})(typeof window!='undefined'?window:globalThis);
