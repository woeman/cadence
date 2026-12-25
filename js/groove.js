// Cadence: the groove maker, and the scale rule the makers share.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- groove maker: spawns a funky groove on vibraphone, double bass and drums in any meter
// chord kinds: rootless vibes voicing (semitones above the root) and the name shown
// ---- the scale rule the makers share (groove, bass lick, tribute): which notes may sound over a chord, and where.
// A chord is {pc, q}: q is a chord kind from either maker (m7 d7 M7 from the lick maker; m9 d9 s9 … from the groove maker).
// Strong beats take chord tones; other notes stay in the chord's scale. A chromatic note is allowed only in a style that
// uses them, off the beat, no longer than a beat, and only when the next note is a half step away (an approach or passing note).
const TIGHT=(()=>{
 const MODE={dor:[0,2,3,5,7,9,10],aeo:[0,2,3,5,7,8,10],mix:[0,2,4,5,7,9,10],ion:[0,2,4,5,7,9,11],lyd:[0,2,4,6,7,9,11],loc:[0,1,3,5,6,8,10],
  s9:[0,2,3,4,5,7,9,10],b9:[0,1,3,4,5,7,8,10],alt:[0,1,3,4,6,8,10],sus:[0,2,5,7,9,10]};
 const KIND={m7:'dor',m9:'dor',m11:'dor',m6:'dor',d7:'mix',d9:'mix',d13:'mix',s9:'s9',b9:'b9',alt:'alt',sus:'sus',M7:'ion',M9:'ion',six9:'ion',h7:'loc'};
 const TONES={m7:[0,3,7,10],m9:[0,3,7,10],m11:[0,3,7,10],m6:[0,3,7,9],d7:[0,4,7,10],d9:[0,4,7,10],d13:[0,4,7,10],s9:[0,4,7,10],b9:[0,4,7,10],
  alt:[0,4,8,10],sus:[0,5,7,10],M7:[0,4,7,11],M9:[0,4,7,11],six9:[0,4,7,9],h7:[0,3,6,10]};
 const CHROM={walk:1,swing:1,jazzfunk:1,soul:1}; // the styles that may lean in from a half step away
 const pcOf=p=>((p%12)+12)%12,has=(set,p)=>set.includes(pcOf(p));
 const major=k=>MODE.ion.map(i=>(k+i)%12);
 // the notes over chord c. key (optional): the pitch class of the parent major scale; a chord whose tones all sit in it
 // takes that scale (so vi is Aeolian, not Dorian); otherwise the chord's own mode (Lydian for a major 7 in a minor key)
 function scale(c,key,minor){const tn=tones(c);if(key!=null){const M=major(key);if(tn.every(x=>M.includes(x)))return M}
  return MODE[minor&&/^M/.test(c.q)?'lyd':KIND[c.q]||'ion'].map(i=>(c.pc+i)%12)}
 function tones(c){return(TONES[c.q]||[0,4,7]).map(i=>(c.pc+i)%12)}
 const chromOK=style=>!!CHROM[style];
 // the nearest note in lo..hi whose pitch class is in set (ties go down)
 function snap(p,set,lo,hi){let best=null,bd=1e9;for(let q=lo;q<=hi;q++)if(has(set,q)){const d=Math.abs(q-p)+(q>p?.1:0);if(d<bd){bd=d;best=q}}return best??p}
 // judge a line. notes [{t,d,p}] sorted by t, in any time unit. o: {chordAt(t), next(t) -> {t, c} (wrapping), strong(t), beat (units),
 // style, key, minor}. Returns [{i, why}] for every note that breaks the rule
 function check(notes,o){const bad=[],sc=c=>scale(c,o.key,o.minor);
  notes.forEach((n,i)=>{const c=o.chordAt(n.t),u=o.next(n.t),ant=u&&u.t>n.t&&u.t-n.t<=o.beat&&n.t+n.d>=u.t,nx=notes[i+1]||notes[0];
   if(o.strong(n.t)){if(!has(tones(c),n.p)&&!(ant&&has(tones(u.c),n.p)))bad.push({i,why:'strong'})}
   else if(!has(sc(c),n.p)&&!(ant&&has(sc(u.c),n.p))&&!(chromOK(o.style)&&n.d<=o.beat&&nx&&Math.abs(nx.p-n.p)==1))bad.push({i,why:'out'})});
  return bad}
 // move any note that breaks the rule to the nearest chord tone (strong beats) or scale note (the rest), in lo..hi
 function fix(notes,o,lo,hi){for(let k=0;k<4;k++){const bad=check(notes,o);if(!bad.length)break;
  for(const{i,why}of bad){const n=notes[i],c=o.chordAt(n.t);n.p=snap(n.p,why=='strong'?tones(c):scale(c,o.key,o.minor),lo,hi);n.fixed=1}}
  return notes}
 return{MODE,KIND,TONES,scale,tones,has,snap,chromOK,check,fix}})();
window.cadenceTight=TIGHT;
const GQ={m7:[[3,7,10],'m7'],m9:[[3,7,10,14],'m9'],m11:[[3,10,14,17],'m11'],m6:[[3,9,14],'m6'],d9:[[4,10,14],'9'],d13:[[10,14,16,21],'13'],s9:[[4,10,15],'7♯9'],b9:[[4,10,13],'7♭9'],sus:[[5,10,14],'9sus4'],alt:[[4,10,15,20],'7alt'],M7:[[4,7,11],'maj7'],M9:[[4,7,11,14],'maj9'],six9:[[4,9,14],'6/9'],h7:[[3,6,10],'m7♭5']};
// the notes a vibes tune can use over each chord kind
const GSC={m7:[0,2,3,5,7,10],m9:[0,2,3,5,7,10],m11:[0,2,3,5,7,10],m6:[0,2,3,7,9],d9:[0,2,4,7,9,10],d13:[0,2,4,7,9,10],s9:[0,3,4,7,10],b9:[0,1,4,7,10],sus:[0,2,5,7,10],alt:[0,3,4,8,10],M7:[0,2,4,7,9,11],M9:[0,2,4,7,9,11],six9:[0,2,4,7,9],h7:[0,3,5,6,10]};
const gThird=q=>/^[mh]/.test(q)?3:q=='sus'?5:4,gFifth=q=>q=='h7'?6:q=='alt'?8:7,gSev=q=>/^M/.test(q)?11:q=='m6'||q=='six9'?9:10;
// styles: grid (16ths, 8ths or triplets), swing, tempo for a quarter note, hats, ghost notes, kicks, snare, vibes comping, bass, how often chords are pushed early, half-time, progressions as [semitones above the key, chord kind]
const GST={
 funk:{name:'Funk',res:16,sw:[.5,.53],bpm:[92,112],hat:16,ghost:.55,kick:3,snare:'back',comp:'stab',bass:'funk',ant:.3,half:.2,rows:['chh','ohh','snare','ghost','kick'],
  prog:[[[0,'m9']],[[0,'s9']],[[0,'m7'],[5,'d9']],[[0,'d9'],[5,'d9']],[[0,'sus'],[10,'sus']],[[0,'m11'],[0,'m11'],[10,'d13'],[5,'d9']],[[0,'m9'],[3,'d9'],[5,'d9'],[3,'d9']]]},
 jazzfunk:{name:'Jazz-funk',res:8,sw:[.58,.64],bpm:[100,126],hat:8,ghost:.35,kick:2,snare:'back',comp:'charleston',bass:'funk',ant:.4,half:0,rows:['chh','ohh','snare','ghost','kick'],
  prog:[[[2,'m9'],[7,'d13']],[[0,'M9'],[9,'m9'],[2,'m9'],[7,'d13']],[[0,'m11'],[5,'d13']],[[0,'m9'],[8,'M9'],[10,'d13'],[0,'m9']],[[2,'m9'],[1,'alt'],[0,'M9'],[0,'six9']]]},
 latin:{name:'Latin',res:16,sw:[.5,.5],bpm:[104,132],hat:8,ghost:0,kick:'bossa',snare:'clave',comp:'montuno',bass:'tumbao',ant:.5,half:0,rows:['chh','stick','kick'],
  prog:[[[0,'m9'],[7,'b9']],[[2,'m7'],[7,'b9'],[0,'M7'],[0,'six9']],[[0,'m7'],[5,'d9'],[10,'M7'],[7,'b9']],[[0,'m6'],[7,'b9']],[[0,'M7'],[2,'m7']]]},
 swing:{name:'Swing',res:3,sw:[.5,.5],bpm:[120,168],hat:'ride',ghost:.25,kick:'feather',snare:'comp',comp:'charleston',bass:'walk',ant:.35,half:0,rows:['ride','hat','snare','kick'],
  prog:[[[0,'d9'],[5,'d9'],[0,'d9'],[7,'d9']],[[2,'m7'],[7,'d13'],[0,'M7'],[9,'b9']],[[0,'m6'],[5,'m7'],[0,'m6'],[7,'alt']],[[0,'six9'],[9,'m7'],[2,'m7'],[7,'d9']]]},
 soul:{name:'Soul',res:8,sw:[.5,.56],bpm:[88,108],hat:8,ghost:.2,kick:2,snare:'back',comp:'pad',bass:'soul',ant:.3,half:.25,rows:['chh','ohh','snare','kick'],
  prog:[[[0,'M7'],[4,'m7'],[5,'M7'],[7,'sus']],[[0,'m7'],[5,'d9']],[[5,'M9'],[7,'sus'],[4,'m7'],[9,'m7']],[[0,'m9'],[10,'sus'],[8,'M7'],[7,'s9']]]},
 afro:{name:'Afrobeat',res:16,sw:[.5,.52],bpm:[100,118],hat:16,ghost:.3,kick:2,snare:'back',comp:'offbeat',bass:'riff',ant:0,half:0,rows:['chh','ohh','snare','ghost','kick'],accent:true,
  prog:[[[0,'m7']],[[0,'m7'],[5,'d9']],[[0,'m9'],[10,'d9']],[[0,'d9'],[10,'d9']]]},
 neo:{name:'Neo-soul',res:16,sw:[.54,.58],bpm:[76,92],hat:8,ghost:.45,kick:3,snare:'back',comp:'roll',bass:'neo',ant:.2,half:.35,rows:['chh','snare','ghost','kick'],
  prog:[[[5,'M9'],[4,'m9'],[2,'m11'],[0,'M9']],[[0,'m11'],[8,'M9'],[10,'d13'],[3,'M9']],[[2,'m9'],[7,'sus'],[0,'M9'],[9,'m11']],[[0,'M9'],[5,'m9']]]}};
const GROWS=['ride','chh','ohh','hat','snare','ghost','stick','tom','kick'];
function grng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
// o: {num, den, group, style (a GST key, or anything else for a surprise), feel 0-2, bars 2|4, form 'loop'|'aaba', tune, seed}
function groove(o){
 const R=grng(o.seed!=null?o.seed:Math.random()*4294967296),rf=(a,b)=>a+R()*(b-a),ri=(a,b)=>Math.floor(rf(a,b+1)),pick=a=>a[Math.floor(R()*a.length)],chance=p=>R()<p;
 const wpick=(c,w,n)=>{c=c.slice();const out=[];while(out.length<n&&c.length){const ws=c.map(w),t=ws.reduce((a,b)=>a+b,0);if(t<=0)break;let x=R()*t,i=0;while(i<ws.length-1&&x>=ws[i]){x-=ws[i];i++}out.push(c.splice(i,1)[0])}return out};
 const sk=own(GST,o.style)?o.style:pick(Object.keys(GST)),st=GST[sk],num=Math.max(2,Math.min(15,Math.round(o.num)||4)),den=o.den==8?8:4;
 const group=Array.isArray(o.group)&&o.group.length&&o.group.every(g=>Number.isInteger(g)&&g>0)&&o.group.reduce((a,b)=>a+b,0)==num?o.group.slice():defGroup(num);
 const feel=[0,1,2].includes(o.feel)?o.feel:1,bars=o.bars==2?2:4,trip=st.res==3;
 const spb=den==8?2:trip?3:st.res==16?4:2,swing=den==8&&trip?rf(.58,.64):trip?.5:rf(st.sw[0],st.sw[1]);
 let bpm=ri(st.bpm[0],st.bpm[1])+(feel-1)*ri(4,10);if(den==8)bpm*=trip?1.6:2;bpm=Math.max(30,Math.min(320,Math.round(bpm)));
 const N=num*spb,T=bars*N,GS=[];{let a=0;for(const g of group){GS.push(a*spb);a+=g}}
 const isG=s=>GS.includes(((s%N)+N)%N),isQ=s=>den==8?isG(s):s%spb==0,isE=s=>den==8?s%2==0:spb==4?s%2==0:spb==3?s%3!=1:true;
 const lvl=s=>isG(s)?3:isQ(s)?2:isE(s)?1:0;
 const strongG=s=>isG(s)||den==4&&sk!='swing'&&isQ(s); // where the bass must play a chord tone
 const eighth=den==8?2:spb==4?2:1; // an eighth note in steps (the swung "and" on the triplet grid)
 const steps=[...Array(N).keys()],sc=(den==8?num*2:num*4)/16; // sc: bar length against a 4/4 bar
 const half=(()=>{let b=-1;for(const x of GS)if(x>0&&(b<0||Math.abs(x-N/2)<Math.abs(b-N/2)))b=x;return b>0?b:Math.max(spb,Math.round(num/2)*spb)})();
 const key=ri(0,11),hv=v=>Math.max(1,Math.min(127,Math.round(v+rf(-5,5))));
 // where the kick and snare sit in this meter: a backbeat that follows the groups (3+2, 2+2+3 …), sometimes half-time
 function back(){const sn=new Set,kk=new Set([0]);
  if(den==4&&num>=4&&chance(st.half)){sn.add(half);if(chance(.5))kk.add(GS.find(x=>x>half)??(N-eighth));return{sn,kk}}
  if(den==4){let a=0;for(const g of group){for(let i=0;i<g;i++){const s=(a+i)*spb;if(g==1)sn.add(s);else if(g%2==0)(i%2?sn:kk).add(s);else if(i==0)kk.add(s);else if((g-1-i)%2==0)sn.add(s)}a+=g}}
  else{GS.forEach((x,i)=>(i%2?sn:kk).add(x));if(GS.length%2)sn.add(GS[GS.length-1]+(group[group.length-1]-1)*spb)}
  for(const s of sn)kk.delete(s);return{sn,kk}}
 // ---- drums for one section; v=1 is the B section, a little different
 function drums(v){const B=back(),hits=[],rows=new Set,H=(b,s,k,val)=>{const h={t:(b*N+s)/spb,k,v:hv(val)};if(val<46&&k!='kick')h.o=drag();hits.push(h);rows.add(k)};
  let hat=st.hat;if(hat==16&&!(spb==4||den==8))hat=8;if(hat==16&&chance(feel==2?.1:.4))hat=8;else if(hat==8&&(spb==4||den==8)&&chance(feel*.2))hat=16;
  const hk=v&&hat!='ride'&&chance(.5)?'ride':'chh';
  const opens=GS.concat(N).filter(g=>g>0).map(g=>g-eighth).filter(s=>s>0&&!isG(s)&&isE(s));
  const open=hk=='chh'&&st.rows.includes('ohh')&&opens.length&&chance(.75)?pick(opens):-1;
  const kickN=typeof st.kick=='number'?Math.max(0,Math.round((st.kick+feel-1+ri(-1,1))*sc)):0;
  const kc=steps.filter(s=>!B.sn.has(s)&&!B.kk.has(s)&&!B.sn.has(s+1));
  // extra kicks, never two on neighbouring 16ths, so they syncopate rather than pile up
  const gap=spb==4||den==8?2:1,kw=s=>[.7,1,.5,.6][lvl(s)],free=(s,used)=>!used.includes(s)&&![...B.kk,...used].some(x=>Math.abs(x-s)<gap);
  const kpick=(n,used)=>{const out=[];for(let i=0;i<n;i++){const c=kc.filter(s=>!out.includes(s)&&free(s,out.concat(used)));const p=wpick(c,kw,1);if(!p.length)break;out.push(p[0])}return out};
  const xk=kpick(kickN,[]),xk2=xk.slice();
  if(xk2.length){const j=ri(0,xk2.length-1),rest=xk2.filter((_,i)=>i!=j),nw=kpick(1,rest);if(nw.length)xk2[j]=nw[0]}
  const gk=st.rows.includes('ghost')?'ghost':'snare',gp=st.ghost*(.6+.3*feel)+v*.1;
  const ghosts=steps.filter(s=>!B.sn.has(s)&&lvl(s)<=1&&!B.sn.has(s-1)&&chance(gp*(lvl(s)==0?1:.45)));
  const ck=Math.max(2,Math.round(N*pick([3/8,5/16,7/16]))),crot=v?half:0,clave=steps.filter(s=>(((s+crot)%N)*ck)%N<ck);
  const comp=wpick(steps.filter(s=>lvl(s)<=1),()=>1,ri(1,2)+(feel==2?1:0));
  const fillAt=(()=>{const g=GS[GS.length-1];return g>=N/2?g:half})(),fillAll=spb==4||den==8?chance(.5):true;
  for(let b=0;b<bars;b++){const alt=b%2==1,fill=b==bars-1&&chance(feel==0?.4:.7),cut=s=>fill&&s>=fillAt;
   // cymbals
   if(hat=='ride'){for(const s of steps)if(isQ(s)||den==8&&isE(s))H(b,s,'ride',isG(s)?86:76);
    for(const s of B.sn){if(s>0&&!(isQ(s-1)||den==8&&isE(s-1)))H(b,s-1,'ride',60);H(b,s,'hat',60)}}
   else for(const s of steps){if(hat!=16&&!isE(s))continue;const l=lvl(s);
    if(s==open&&(alt||chance(.5)))H(b,s,'ohh',82);else H(b,s,hk,(st.accent?[56,96,80,84]:[54,70,82,94])[l]*(hk=='ride'?.85:1))}
   // kick
   if(st.kick=='feather'){for(const s of steps)if(isQ(s))H(b,s,'kick',s==0?62:32);if(chance(.35)){const s=pick(steps.filter(x=>lvl(x)==1));if(s!=null&&!cut(s))H(b,s,'kick',82)}}
   else if(st.kick=='bossa'){for(const s of steps)if(isQ(s)&&!cut(s)){H(b,s,'kick',isG(s)?80:64);if(s>0&&!cut(s-1))H(b,s-1,'kick',58)}if(chance(.5)&&!cut(N-1))H(b,N-1,'kick',58)}
   else{for(const s of B.kk)if(!cut(s))H(b,s,'kick',s==0?76:70);for(const s of alt?xk2:xk)if(!cut(s))H(b,s,'kick',rf(56,66))}
   // snare, side stick and ghosts
   if(st.snare=='clave'){for(const s of clave)if(!cut(s))H(b,s,'stick',s==0?88:78);if(v)for(const s of B.sn)if(!cut(s))H(b,s,'snare',84)}
   else if(st.snare=='comp'){for(const s of comp)if(!cut(s))H(b,s,'snare',ri(44,64))}
   else{for(const s of B.sn)if(!cut(s))H(b,s,'snare',b%2&&s==Math.max(...B.sn)?104:rf(90,98));for(const s of ghosts)if(!cut(s))H(b,s,gk,rf(26,42))}
   // a fill into the next time round
   if(fill){const fs=steps.filter(s=>s>=fillAt&&(fillAll||isE(s))),tom=chance(.4);fs.forEach((s,i)=>H(b,s,tom&&i>=fs.length/2?'tom':'snare',58+46*i/Math.max(1,fs.length-1)));if(hat!='ride')H(b,fillAt,'kick',80)}}
  return{hits,rows}}
 // ---- chords: where each one starts (in steps) and which chord it is
 function harm(prog){const L=prog.length;return prog.map(([d,q],i)=>({s:L<=bars?i*bars/L*N:Math.floor(i/2)*N+(i%2?half:0),pc:(key+d)%12,q}))}
 const chordAt=(ch,abs)=>{abs=((abs%T)+T)%T;let c=ch[0];for(const x of ch)if(x.s<=abs)c=x;return c};
 const nextChange=(ch,abs)=>{for(const x of ch)if(x.s>abs)return x.s;return T};
 function gVoice(c,prev){const iv=GQ[c.q][0];let best=null,bd=1e9;
  for(let oc=3;oc<=6;oc++){const ps=iv.map(i=>c.pc+12*oc+i);if(Math.min(...ps)<54||Math.max(...ps)>79)continue;const m=ps.reduce((a,b)=>a+b)/ps.length,d=Math.abs(m-prev)+rf(0,2);if(d<bd){bd=d;best=ps}}
  if(!best)best=[...new Set(iv.map(i=>{let p=c.pc+60+i;while(p>79)p-=12;while(p<54)p+=12;return p}))];
  if(best.length>3&&chance(.25))best=best.slice(1);return best.sort((a,b)=>a-b)}
 // ---- vibes comping on the Piano track
 function comp(ch,type){const out=[],vo=new Map;let prev=rf(62,70);
  for(const c of ch){if(!vo.has(c)){const v=gVoice(c,prev);vo.set(c,v);prev=v.reduce((a,b)=>a+b)/v.length*.7+66*.3}}
  let rh=[],roll=false;const n=k=>Math.max(1,Math.round(k*sc));
  if(type=='stab'){if(chance(.55))rh.push([0,ri(1,2),90]);for(const s of wpick(steps.filter(s=>s>0&&!isQ(s)),s=>lvl(s)==1?1:.8,n(ri(2,3)+feel-1)))rh.push([s,ri(1,2),ri(70,88)])}
  else if(type=='charleston'){rh.push([0,ri(2,4),86]);for(const g of GS.slice(1).concat(N))if(chance(.6))rh.push([g-eighth,eighth+ri(0,2),ri(76,90)]);if(chance(.3+feel*.2)){const c=steps.filter(s=>lvl(s)==1);if(c.length)rh.push([pick(c),1,72])}}
  else if(type=='montuno'){const k=Math.max(2,Math.round(N*rf(.3,.45)));for(const s of steps)if((((s+1)%N)*k)%N<k)rh.push([s,1,s%2?76:84])}
  else if(type=='pad'){rh.push([0,N,78]);if(chance(.6))rh.push([N-eighth,eighth+1,84]);if(feel==2)rh.push([half-eighth,eighth,74])}
  else if(type=='offbeat'){const ob=steps.filter(s=>den==8?isE(s)&&!isG(s):lvl(s)==1),skip=ob.length>2&&chance(.6)?pick(ob):-1;for(const s of ob)if(s!=skip)rh.push([s,1,ri(72,84)])}
  else{roll=spb==4;rh.push([0,N,72]);if(chance(.6)){const c=steps.filter(s=>lvl(s)==0&&s>N/2);if(c.length)rh.push([pick(c),2,66])}}
  if(!rh.length)rh.push([0,2,84]);
  const seen=new Set;rh=rh.filter(([s])=>s>=0&&s<N&&!seen.has(s)&&seen.add(s)).sort((a,b)=>a[0]-b[0]);
  for(let b=0;b<bars;b++)rh.forEach(([s,d,v],i)=>{const abs=b*N+s,nx=nextChange(ch,abs),nh=i<rh.length-1?b*N+rh[i+1][0]:(b+1)*N+rh[0][0];
   let c=chordAt(ch,abs),dd=Math.min(d,nh-abs,T-abs);
   if(nx-abs<=eighth&&nx<T+1&&chance(st.ant+.25))c=chordAt(ch,nx);else dd=Math.min(dd,nx-abs);
   if(dd<1)return;const ps=vo.get(c)||gVoice(c,66);
   ps.forEach((p,j)=>{const off=roll&&j<dd?j:0;out.push({t:(abs+off)/spb,d:(dd-off)/spb,p,v:hv(v-(roll?j*3:0))})})});
  return out}
 // the scale rule for a line over these chords (times in beats): see TIGHT
 const tOpt=ch=>({chordAt:t=>chordAt(ch,Math.round(t*spb)),next:t=>{const s=Math.round(t*spb),x=ch.find(x=>x.s>s);return x?{t:x.s/spb,c:x}:{t:T/spb,c:ch[0]}},strong:t=>strongG(Math.round(t*spb)),beat:1,style:sk});
 // ---- double bass, following the chords and the groups of the bar
 const bRoot=pc=>28+((pc+8)%12); // E1 to E♭2
 const fold=p=>{while(p>52)p-=12;while(p<28)p+=12;return p};
 function bassTone(role,c,nc,prev){const r=bRoot(c.pc);
  switch(role){case 'oct':return fold(r+12);case 'fifth':return fold(r+gFifth(c.q));case 'b7':return fold(r+gSev(c.q));case 'third':return fold(r+gThird(c.q));
   case 'next':return bRoot(nc.pc);
   case 'app':{const t=bRoot(nc.pc);if(TIGHT.chromOK(sk))return pick([t+1,t-1,t+gFifth(nc.q)-12,t+11].filter(p=>p>=28&&p<=52));
    // no chromatic notes in this style: the nearest scale note below or above the next root, or its fifth if the scale has it
    const S=TIGHT.scale(c),inS=p=>TIGHT.has(S,p);let dn=t-1,up=t+1;while(!inS(dn))dn--;while(!inS(up))up++;
    const ops=[dn,dn,up].concat(inS(t-5)?[t-5]:[]).map(fold);return pick(ops)}
   case 'walk':{const ops=[0,gThird(c.q),gFifth(c.q),gSev(c.q),12,2].map(i=>fold(r+i)).filter(p=>p!=prev);return wpick(ops,p=>1/(1+Math.abs(p-(prev||r))/3),1)[0]??r}
   default:return r}}
 function bass(ch,type,busy){const tpl=[],out=[];
  if(type=='funk'||type=='soul'){tpl.push([0,'root',type=='soul'?ri(2,4):ri(2,3),100]);
   for(const s of wpick(steps.filter(s=>s>0&&(type=='soul'?isE(s):true)),s=>[.8,1,.55,.9][lvl(s)],Math.max(1,Math.round((ri(2,4)+feel-1+busy)*sc))))
    tpl.push([s,isG(s)?'root':pick(['oct','oct','root','b7','fifth','dead',type=='soul'?'third':'oct']),ri(1,2),ri(82,96)])}
  else if(type=='tumbao'){if(chance(.45))tpl.push([0,'root',eighth,92]);for(const g of GS.slice(1))tpl.push([g-eighth,'fifth',eighth*2,90]);tpl.push([N-eighth,'next',eighth*2,96])}
  else if(type=='walk'){let a=0;for(const g of group){for(let i=0;i<g;i+=den==8?2:1)tpl.push([(a+i)*spb,'walk',spb*(den==8?2:1),ri(84,94)]);a+=g}tpl[0][1]='root'}
  else if(type=='riff'){const k=Math.max(2,Math.round(N*rf(.25,.4)+busy));steps.filter(s=>(s*k)%N<k).forEach((s,i)=>tpl.push([s,i==0?'root':pick(['root','b7','fifth','oct','third','root']),ri(1,2),ri(84,98)]))}
  else{for(const g of GS){tpl.push([g,'root',N,92]);if(g>1&&chance(.5+busy*.2))tpl.push([g-1,'app',1,74])}if(chance(.5)){const c=steps.filter(s=>lvl(s)==0&&!tpl.some(x=>Math.abs(x[0]-s)<2));if(c.length)tpl.push([pick(c),'oct',1,70])}}
  const seen=new Set;const tp=tpl.filter(([s])=>s>=0&&s<N&&!seen.has(s)&&seen.add(s)).sort((a,b)=>a[0]-b[0]);let prev=0;
  for(let b=0;b<bars;b++)tp.forEach(([s,role,d,v],i)=>{const abs=b*N+s,nh=i<tp.length-1?b*N+tp[i+1][0]:(b+1)*N+tp[0][0],c=chordAt(ch,abs),nc=chordAt(ch,nh),chg=nextChange(ch,abs);
   if(type=='walk'&&role=='walk'&&nh>=chg)role='app';
   else if(i==tp.length-1&&tp.length>1&&role!='next'&&type!='riff'&&chance(.5))role='app';
   const pa=i?b*N+tp[i-1][0]:abs-1;if(i&&c!==chordAt(ch,pa)&&role!='app'&&role!='next'&&role!='dead')role='root'; // first note on a new chord
   const dead=role=='dead';let p=bassTone(dead?'root':role,c,nc,prev);
   let dd=type=='walk'?nh-abs:type=='neo'?Math.min(nh-abs,N):Math.min(dead?1:d,nh-abs);dd=Math.min(dd,T-abs);if(dd<1)return;
   const bn={t:abs/spb,d:dd/spb,p,v:hv(dead?48:v)};if(dead)bn.o=drag();out.push(bn);prev=p});
  return TIGHT.fix(out,tOpt(ch),28,52)}
 // ---- a short vibes tune on the Lead track: one idea, then an answer to it
 function tune(ch){const out=[],pos=wpick(steps,s=>[.7,1,.6,.35][lvl(s)],Math.max(2,Math.round((ri(3,5)+feel-1)*sc))).sort((a,b)=>a-b);
  const mv=pos.map(()=>pick([-2,-1,-1,1,1,2,0])),start=ri(2,6),ans=pick([-2,-1,1,2]);
  for(let b=0;b<bars;b++){let idx=start+(b%2?ans:0);
   pos.forEach((s,i)=>{const abs=b*N+s,c=chordAt(ch,abs),scl=GSC[c.q];idx+=mv[i];
    let p=c.pc+60+scl[((idx%scl.length)+scl.length)%scl.length]+12*Math.floor(idx/scl.length);
    if(lvl(s)>=2){const ct=[0,gThird(c.q),gFifth(c.q),gSev(c.q)].map(i=>c.pc+i);let best=p,bd=99;for(let q=48;q<=96;q++)if(ct.some(x=>(q-x)%12==0)&&Math.abs(q-p)<bd){bd=Math.abs(q-p);best=q}p=best}
    while(p>86)p-=12;while(p<65)p+=12;
    const nx=i<pos.length-1?pos[i+1]:N+pos[0],last=b%2==1&&i==pos.length-1,d=Math.max(1,Math.min(nx-s,last?N-s:ri(1,3),T-abs));
    out.push({t:abs/spb,d:d/spb,p,v:hv(last?84:90)})})}
  return TIGHT.fix(out,tOpt(ch),65,86)}
 function section(v,prog,compT){const ch=harm(prog),d=drums(v);return{ch,hits:d.hits,rows:d.rows,piano:comp(ch,compT),bass:bass(ch,st.bass,v),lead:o.tune?tune(ch):[]}}
 const pA=pick(st.prog),A=section(0,pA,st.comp);let B=null;
 if(o.form=='aaba'){const others=st.prog.filter(p=>p!==pA);let pB=others.length?pick(others):pA;if(chance(.35))pB=pB.map(([d,q])=>[(d+5)%12,q]);
  B=section(1,pB,chance(.5)?pick(['stab','charleston','pad','offbeat'].filter(x=>x!=st.comp)):st.comp)}
 const rows=GROWS.filter(k=>A.rows.has(k)||B&&B.rows.has(k)),nt=x=>({piano:x.piano,bass:x.bass,lead:x.lead});
 const s={v:1,bpm,num,den,group,spb,swing:Math.round(swing*100)/100,bars,rev:Math.round(rf(.16,.3)*100)/100,click:false,k808:Object.assign({},DEF808),drumVol:1,
  lanes:{piano:{inst:'vibes',vol:.75,mute:false,notes:A.piano},bass:{inst:'bass',vol:.95,mute:false,notes:A.bass},lead:{inst:'vibes',vol:.6,mute:false,notes:A.lead}},
  drumRows:rows,hits:A.hits,sec:[{id:'A',name:st.name,bars,notes:nt(A),hits:A.hits}],cur:0,feel:.5,fs:sk};
 if(B){s.sec.push({id:'B',name:'Bridge',bars,notes:nt(B),hits:B.hits});s.order=['A','A','B','A'];s.songPlay=true}
 const cn=ch=>ch.map(c=>NN[c.pc]+GQ[c.q][1]).filter((x,i,a)=>i==0||x!=a[i-1]).join(' · ');
 const hb=c=>c.ch.map(x=>({t:x.s/spb,pc:x.pc,q:x.q}));
 return{S:songify(s),style:sk,info:`${st.name} in ${num}/${den} at ${bpm} bpm`,chords:cn(A.ch)+(B?' | B: '+cn(B.ch):''),harm:B?[hb(A),hb(B)]:[hb(A)],len:T/spb,strong:t=>strongG(Math.round(t*spb)),chrom:TIGHT.chromOK(sk)}}
window.cadenceGroove=groove; // for the smoke test
// groove maker screen and buttons; the choices are kept on the device
let GO;try{GO=JSON.parse(localStorage.getItem('cadence.groove'))}catch(e){}
GO=Object.assign({part:'none',style:'any',feel:1,bars:4,form:'loop',tune:true},GO&&typeof GO=='object'?GO:{});
if(GO.mode){if(!GO.part||GO.part=='none')GO.part=GO.mode=='bass'?'bass':'none';delete GO.mode} // the old Full band / Bass only switch
const PARTS=[['none','Just the band'],['bass','Bass'],['keys','Keys'],['gtr','Guitar'],['drums','Drums'],['lead','Melody']];
if(!PARTS.some(([k])=>k==GO.part))GO.part='none';
// the band behind the part you practise, by style: bass, keys, guitar, the tune when it is not your part, the tune when it is, kit
// Only real recorded instruments: Rhodes, Wurlitzer, vibes, muted and archtop guitar, finger and double bass. No sax or synth
// leads, which sound fake when the tune cuts them short, and no browser-made organs or clavs. Funk gets the punchy studio kit.
const GBAND={funk:['ebassst','wurli','gtrmute','vibhard','vibhard','st'],jazzfunk:['ebass','rhodes','gtrchorus','vibhard','vibhard','st'],latin:['dbpizz','grand','jazzgtr','vibsoft','flute','jazz'],
 swing:['dbpizz','grand','jazzgtr','vibsoft','vibhard','jazz'],soul:['ebass','rhodes','hofner','vibsoft','wurli','rm'],afro:['ebass','rhodesbark','gtrmute','vibhard','vibhard','st'],neo:['ebassdark','rhodessoft','gtrchorus','vibsoft','rhodesbark','lf']};
// and behind a bass line, by groove: bass, chords on keys, kit
const LBAND={funk:['ebassst','rhodesbark','st'],rock:['ebass','wurli','rm'],soul:['ebass','rhodes','rm'],reggae:['ebassdark','rhodesdark','rm'],latin:['ebass','grand','jazz'],walk:['dbpizz','grand','jazz']};
// put your part out front: it plays loud, the band sits back, and the studio shows "Mute my ..." for it
// part 'none' (just the band) gets the same band with nobody out front. The bass sits under the kit, not on top of it,
// each track gets a little room and its own place left to right, and a sustained tune is slurred
function bandUp(s,part,b){const L=s.lanes,solo=part&&part!='none';if(b){L.bass.inst=b[0];L.piano.inst=part=='gtr'?b[2]:b[1];if(b[3])L.lead.inst=part=='lead'?b[4]:b[3];const K=KITS.find(x=>x.id==b[5]);if(K&&b[5]!='jazz')kitOn(s,K)}
 L.bass.vol=.45;L.piano.vol=.7;L.lead.vol=.6;s.drumVol=.6;
 if(solo){L.bass.vol=.4;L.piano.vol=.55;L.lead.vol=.45;s.drumVol=.5;if(part=='drums')s.drumVol=.85;else L[PLANE[part]].vol=part=='bass'?.75:.95}
 const gtr=/^gtr|jazzgtr|hofner/.test(L.piano.inst);
 s.fx=Object.assign({drums:{cmp:.45,rev:.06},bass:{cmp:.4,flt:-.12},piano:{rev:.24,flt:-.06,pan:gtr?.3:-.22},lead:{rev:.2,dly:.12,dt:.75,fb:.2,pan:gtr?-.2:.24}},s.fx);
 for(const x of s.sec)x.notes.lead=legato(x.notes.lead,x.inst&&x.inst.lead||L.lead.inst);L.lead.notes=s.sec[s.cur].notes.lead;
 for(const k in L)L[k].mute=false;s.drumMute=false;if(solo)s.part=part;else delete s.part;s.hits=s.sec[s.cur].hits;return s}
window.cadenceBand=(s,style,part)=>bandUp(s,part,GBAND[style]); // for the smoke test
const saveGO=()=>{try{localStorage.setItem('cadence.groove',JSON.stringify(GO))}catch(e){}};
const GSTYLES=[['any','Surprise me']].concat(Object.keys(GST).map(k=>[k,GST[k].name]));
let gM=null,lastGroove=null; // gM: meter picked on the groove screen; lastGroove: the beat as last spawned, so another spawn needs no question
async function spawnGroove(num,den,group){const part=GO.part!='none'&&GO.part!='bass'?GO.part:null;
 recStop();const g=groove({num,den,group,style:GO.style,feel:GO.feel,bars:GO.bars,form:GO.form,tune:GO.tune||part=='lead'});bandUp(g.S,part||'none',GBAND[g.style]);keepFeel(g.S);
 if(lastGroove&&JSON.stringify(S)===lastGroove){recStop();snap();retime(()=>{S=g.S});curSong=null;saveCur();setBus();changed()}
 else if(!await replaceBeat(()=>{S=g.S}))return false;
 stash();lastGroove=JSON.stringify(S);setMaker('groove');note(`${g.info}: ${g.chords}.`+(part?` Your ${PWORD[part]} is out front. Tap Mute my ${PWORD[part]} and play along.`:' Tap Groove for another.'));return true}
function grInit(){if(!gM)gM={num:S.num,den:S.den,group:S.group.slice()};
 const pre=PRE.slice();if(!pre.some(([n,d])=>n==gM.num&&d==gM.den))pre.push([gM.num,gM.den]);
 $('#gMeters').innerHTML=pre.map(([n,d])=>{const on=n==gM.num&&d==gM.den;return`<button class="chip${on?' on':''}" data-n="${n}" data-d="${d}" aria-pressed="${on}"><span class="meter">${n}/${d}</span></button>`}).join('');
 for(const c of $('#gMeters').children)c.onclick=()=>{const n=+c.dataset.n,d=+c.dataset.d;gM={num:n,den:d,group:n==S.num?S.group.slice():defGroup(n)};grInit()};
 $('#gNum').innerHTML=Array.from({length:14},(_,i)=>i+2).map(n=>`<option${n==gM.num?' selected':''}>${n}</option>`).join('');$('#gDen').value=gM.den;$('#gGrp').value=gM.group.join('+');
 $('#gNum').onchange=e=>{const n=+e.target.value;gM={num:n,den:gM.den,group:defGroup(n)};grInit()};
 $('#gDen').onchange=e=>{gM.den=+e.target.value;grInit()};
 $('#gGrp').onchange=e=>{const g=e.target.value.split(/[^0-9]+/).map(Number).filter(Boolean);if(g.reduce((a,b)=>a+b,0)==gM.num){gM.group=g;$('#gMsg').textContent='Groups set to '+g.join('+')+'.'}else{e.target.value=gM.group.join('+');$('#gMsg').textContent='The groups need to add up to '+gM.num+'.'}};
 $('#gStyles').innerHTML=GSTYLES.map(([k,n])=>`<button class="chip${GO.style==k?' on':''}" data-s="${k}" aria-pressed="${GO.style==k}">${n}</button>`).join('');
 for(const c of $('#gStyles').children)c.onclick=()=>{GO.style=c.dataset.s;saveGO();grInit()};
 const seg=(id,key,val)=>{for(const b of $(id).children){const on=String(GO[key])==b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.onclick=()=>{GO[key]=val(b.dataset.v);saveGO();grInit()}}};
 seg('#gFeel','feel',Number);seg('#gBars','bars',Number);seg('#gForm','form',String);
 $('#gTune').classList.toggle('on',!!GO.tune);$('#gTune').setAttribute('aria-pressed',!!GO.tune);$('#gTune').onclick=()=>{GO.tune=!GO.tune;saveGO();grInit()}
 // the part you practise comes first; Bass uses the bass line maker (the old bass lick maker) with its own choices
 $('#gPart').innerHTML=PARTS.map(([k,n])=>`<button class="chip${GO.part==k?' on':''}" data-p="${k}" aria-pressed="${GO.part==k}">${n}</button>`).join('');
 for(const c of $('#gPart').children)c.onclick=()=>{GO.part=c.dataset.p;saveGO();grInit()};
 const part=GO.part,bassOnly=part=='bass',w=PWORD[part];$('#gBand').hidden=bassOnly;$('#gLick').hidden=!bassOnly;$('#gTune').hidden=part=='lead';
 $('#gHint').textContent=bassOnly?'A bass line on electric bass, out front, with drums and chords behind it. Pick a key, a groove and a time signature, then spawn. In the studio, tap Mute my bass and play it yourself.'
  :part=='none'?'A band that suits the style, on real recorded Rhodes, vibes, guitar and bass, in any time signature. Pick a style, then spawn. Every spawn is different, so keep going until one grabs you.'
  :`A groove with your ${w} out front and a band that suits the style behind it. Pick a style and a time signature, then spawn. In the studio, tap Mute my ${w} and play along.`;
 $('#gGo').textContent=bassOnly?'Spawn a bass line':'Spawn a groove';if(bassOnly)lkInit()}
$('#gGo').onclick=async()=>{unlock();const p=GO.part;if(p=='bass'){if(await spawnLick(gM.num,gM.den,gM.group)){tab='bass';go('studio')}}
 else if(await spawnGroove(gM.num,gM.den,gM.group)){tab=p=='keys'||p=='gtr'?'piano':p=='lead'?'lead':'drums';go('studio')}};
$('#spinBtn').onclick=async()=>{unlock();const b=$('#spinBtn');b.disabled=true;try{if(window.cadenceRemix&&await cadenceRemix.spin())sync()}finally{b.disabled=false}};
$('#partBtn').onclick=()=>{if(!S.part)return;if(S.part=='drums')S.drumMute=!S.drumMute;else{const L=S.lanes[PLANE[S.part]];L.mute=!L.mute}setBus();changed();view()};
let maker='groove';try{maker=localStorage.getItem('cadence.maker')=='lick'?'lick':'groove'}catch(e){}
function chipLbl(){const b=$('#grooveBtn'),l=maker=='lick';b.innerHTML='<svg class="ic" aria-hidden="true"><use href="#i-spark"/></svg>'+(l?'Lick':'Groove');b.setAttribute('aria-label',l?'Spawn a new bass lick in this time signature':'Spawn a new groove in this time signature')}
function setMaker(m){maker=m;try{localStorage.setItem('cadence.maker',m)}catch(e){}chipLbl()}
$('#grooveBtn').onclick=async()=>{unlock();if(maker=='lick'?await spawnLick(S.num,S.den,S.group):await spawnGroove(S.num,S.den,S.group))sync()};
