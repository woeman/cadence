// Cadence: the bass lick maker, and window.cadenceCore for the other files.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- bass lick maker
// The engine is in two halves so it can later write solo lines too: a rhythm half that lays out slots on the grid
// (where a note starts, how long, and what job it does: root, chord tone, passing, approach, ghost), and a pitch
// half that turns those jobs into notes over the chords, inside a range. A solo line would pass its own slots and range.
const LQ={m7:{name:'Minor 7',sfx:'m7',mode:'Dorian',scale:[0,2,3,5,7,9,10],ct:[0,3,7,10]},
 d7:{name:'Dominant 7',sfx:'7',mode:'Mixolydian',scale:[0,2,4,5,7,9,10],ct:[0,4,7,10]},
 M7:{name:'Major 7',sfx:'maj7',mode:'Ionian (major)',scale:[0,2,4,5,7,9,11],ct:[0,4,7,11]}};
// chord changes for each chord type: [degree from the key, chord type]
const LCH={m7:{vamp:[[0,'m7']],two:[[0,'m7'],[5,'d7']],four:[[0,'m7'],[8,'M7'],[10,'d7'],[7,'m7']]},
 d7:{vamp:[[0,'d7']],two:[[0,'d7'],[5,'d7']],four:[[0,'d7'],[5,'d7'],[0,'d7'],[7,'d7']]},
 M7:{vamp:[[0,'M7']],two:[[0,'M7'],[5,'M7']],four:[[0,'M7'],[9,'m7'],[2,'m7'],[7,'d7']]}};
const LST={funk:{name:'Funk',bpm:[92,108],sw:[.5,.54]},rock:{name:'Jam rock',bpm:[100,128],sw:[.5,.5]},soul:{name:'Soul',bpm:[84,104],sw:[.5,.55]},
 reggae:{name:'Reggae',bpm:[70,84],sw:[.5,.56]},latin:{name:'Latin',bpm:[92,112],sw:[.5,.5]},walk:{name:'Jazz walk',bpm:[110,160],sw:[.5,.5]}};
const LKEYS=[4,9,2,7,0,5,10,3,8,1,6,11]; // E A D G C F B♭ E♭ A♭ C♯ F♯ B, in the order bass players meet them
function lick(o){
 const R=grng(o.seed!=null?o.seed:Math.random()*4294967296),rf=(a,b)=>a+R()*(b-a),ri=(a,b)=>Math.floor(rf(a,b+1)),pick=a=>a[Math.floor(R()*a.length)],chance=p=>R()<p;
 const wpick=(c,w,n)=>{c=c.slice();const out=[];while(out.length<n&&c.length){const ws=c.map(w),t=ws.reduce((a,b)=>a+b,0);if(t<=0)break;let x=R()*t,i=0;while(i<ws.length-1&&x>=ws[i]){x-=ws[i];i++}out.push(c.splice(i,1)[0])}return out};
 const sk=own(LST,o.style)?o.style:pick(Object.keys(LST)),st=LST[sk];
 const num=Math.max(2,Math.min(15,Math.round(o.num)||4)),den=o.den==8?8:4;
 const group=Array.isArray(o.group)&&o.group.length&&o.group.every(g=>Number.isInteger(g)&&g>0)&&o.group.reduce((a,b)=>a+b,0)==num?o.group.slice():defGroup(num);
 const qk=own(LQ,o.chord)?o.chord:pick(['m7','m7','d7','M7']),chg=['vamp','two','four'].includes(o.changes)?o.changes:pick(['vamp','two','two','four']);
 const key=Number.isInteger(o.key)&&o.key>=0&&o.key<12?o.key:pick(LKEYS),busy=[0,1,2].includes(o.busy)?o.busy:1;
 const bars=[1,2,4].includes(o.bars)?o.bars:2,walk=sk=='walk';
 // steps: 16ths (triplets for the walk). beat is one counted beat (an eighth note in /8), eighth an eighth note
 const spb=den==8?2:walk?3:4,beat=spb,eighth=den==8?spb:walk?3:2;
 const N=num*spb,T=bars*N,GS=[],GL=[];{let a=0;for(const g of group){GS.push(a*spb);GL.push(g*spb);a+=g}}
 const isG=s=>GS.includes(((s%N)+N)%N),isB=s=>((s%N)+N)%N%beat==0,isE=s=>((s%N)+N)%N%eighth==0;
 const lvl=s=>isG(s)?3:isB(s)?2:isE(s)?1:0;
 const strong=s=>isG(s)||den==4&&!walk&&isB(s); // where the bass must play a chord tone
 const half=(()=>{let b=-1;for(const x of GS)if(x>0&&(b<0||Math.abs(x-N/2)<Math.abs(b-N/2)))b=x;return b>0?b:Math.max(beat,Math.round(num/2)*beat)})();
 let bpm=ri(st.bpm[0],st.bpm[1]);if(den==8)bpm=Math.round(bpm*(walk?1.4:1.7));bpm=Math.max(40,Math.min(300,bpm));
 const swing=walk?.5:Math.round(rf(st.sw[0],st.sw[1])*100)/100;
 // ---- chords: one per bar, or two in a bar (split at the group nearest the middle) when there are more chords than bars
 let prog=LCH[qk][chg].map(([d,q])=>({pc:(key+d)%12,q}));
 if(prog.length>bars*2)prog=prog.slice(0,bars*2);
 const ch=(()=>{const L=prog.length;if(L<=bars){const per=bars/L;return prog.map((c,i)=>Object.assign({s:Math.round(i*per)*N},c))}
  return prog.map((c,i)=>Object.assign({s:Math.floor(i/2)*N+(i%2?half:0)},c))})();
 const chordAt=abs=>{abs=((abs%T)+T)%T;let c=ch[0];for(const x of ch)if(x.s<=abs)c=x;return c};
 const nextChord=abs=>{for(const x of ch)if(x.s>abs)return x;return ch[0]}; // wraps round to the top of the loop
 const nextChange=abs=>{for(const x of ch)if(x.s>abs)return x.s;return T};
 // spell notes the way the key does: flats in flat keys, sharps in sharp keys (the parent major scale decides)
 const parent=(key+{m7:3,d7:5,M7:0}[qk])%12,flat=[5,10,3,8,1,6].includes(parent);
 const nm=p=>(flat?['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'])[((p%12)+12)%12];
 const cname=c=>nm(c.pc)+LQ[c.q].sfx;
 // ---- rhythm half: slots {s (steps from the top), d (steps), role, v}
 const slots=[],add=(s,role,v,d)=>{if(s<0||s>=T||slots.some(x=>x.s==s))return;slots.push({s,role,v,d:d||0})};
 const steps=[...Array(N).keys()],sc=N/16; // sc: how this bar compares with a bar of 4/4 16ths
 const kOf=n=>Math.max(0,Math.round(n*Math.max(.5,sc)));
 for(let b=0;b<bars;b++){const o0=b*N,last=b==bars-1,alt=b%2==1,cStart=x=>ch.some(c=>c.s==o0+x);
  // the step just before the next downbeat (or chord change) is where approach notes live
  const pickup=last||chance(.5)?eighth:0,pk=s=>pickup&&s>=N-pickup;
  if(sk=='funk'){
   add(o0,'R',108,chance(.5)?3:2);
   for(const g of GS.slice(1))if(cStart(g)||chance(.55+busy*.15))add(o0+g,cStart(g)?'R':pick(['R','R','R8','5']),98);
   const n=kOf(2+busy*2+(alt?1:0)),c=steps.filter(s=>s>0&&!isG(s)&&!pk(s));
   for(const s of wpick(c,s=>[1,.9,.7,.8][lvl(s)],n))add(o0+s,wpick(['ghost','R8','R','b7','5','3','6'],r=>({ghost:3.5,R8:2.2,R:1.4,b7:1.2,5:1,3:.8,6:.5})[r],1)[0],ri(78,96));
   if(pickup||busy==2)add(o0+N-1,chance(.65)?'app':'sc',84);
   if(busy==2&&chance(.5))add(o0+N-2,'ghost',50)}
  else if(sk=='rock'){
   for(const s of steps){if(!isE(s))continue;const l=lvl(s);
    if(l==3||cStart(s))add(o0+s,'R',l==3?104:96);
    else if(busy==0&&l<2&&chance(.6))continue;
    else if(busy<2&&chance(.15))continue;
    else add(o0+s,pk(s)?'app':wpick(['R','R','5','R8','b7','sc'],r=>({R:3,5:1.2,R8:1,b7:.5,sc:.6})[r],1)[0],l>=2?92:84)}
   if(busy==2)for(const s of wpick(steps.filter(s=>!isE(s)&&!pk(s)&&s>0),()=>1,kOf(2)))add(o0+s,'ghost',52)}
  else if(sk=='soul'){
   // chord tones on the group starts (and beats when busier), each one led into by a passing or approach note
   const targets=steps.filter(s=>isG(s)||busy>0&&den==4&&isB(s)&&chance(busy==2?.7:.35));
   targets.forEach((s,i)=>{add(o0+s,s==0||cStart(s)?'R':pick(['3','5','R8','6','5','b7']),s==0?104:92);
    const nx=i<targets.length-1?targets[i+1]:N;const room=nx-s;
    if(room>=eighth*2&&chance(.55+busy*.15)){const at=nx-(chance(.5)&&room>=eighth*3?eighth:Math.max(1,eighth/2|0));add(o0+at,nx==N?'app':pick(['ch','ch','sc']),82)}
    if(room>=eighth*3&&busy>0&&chance(.4))add(o0+s+eighth,pick(['R8','5','sc']),78)})}
  else if(sk=='reggae'){
   // one drop: nothing on the 1, the line answers the drum's drop in the middle of the bar
   const sp=steps.filter(s=>s>0&&s<N-beat&&isE(s)),n=Math.min(sp.length,2+busy+(alt?1:0));
   const pos=wpick(sp,s=>s==half?3:isB(s)?1.2:1,n).sort((a,b)=>a-b);if(!pos.includes(half)&&half<N-beat)pos.push(half);
   pos.sort((a,b)=>a-b).forEach((s,i)=>add(o0+s,i==0?'R':s==half?pick(['R','5','R8']):pick(['3','5','sc','R8','b7']),s==half?100:88));
   if(pickup&&chance(.5))add(o0+N-eighth,'app',80)}
  else if(sk=='latin'){
   // tumbao: the fifth on the "and" before the middle, then the next chord's root early, held over the bar line
   if(b==0&&chance(.35))add(o0,'R',90,eighth);
   for(const g of GS.slice(1))if(g-eighth>0)add(o0+g-eighth,g==half?'5':pick(['5','R8','R']),92);
   add(o0+N-beat,'next',100);
   if(busy>0)for(const s of wpick(steps.filter(s=>s>0&&isE(s)&&!isG(s)&&s<N-beat),()=>1,busy))add(o0+s,'ghost',54);
   if(busy==2&&chance(.6))add(o0+N-beat-eighth,'sc',82)}
  else{ // jazz walk: a note on every beat, chord tone first, stepping towards the next chord
   if(den==4)for(let s=0;s<N;s+=beat)add(o0+s,s==0||cStart(s)?'R':'walk',s==0?96:88);
   else{for(let i=0;i<GS.length;i++){for(let x=0;x<GL[i];x+=2*beat)add(o0+GS[i]+x,GS[i]+x==0||cStart(GS[i]+x)?'R':'walk',GS[i]+x==0?96:88)}}
   if(busy>0)for(const s of steps)if(den==4&&s>0&&s%beat==beat-1&&chance(busy==2?.22:.1))add(o0+s,'ghost',46,1)}}
 // every bar gets at least two notes, so a short sparse bar still says something
 for(let b=0;b<bars;b++){const o0=b*N,inb=slots.filter(x=>x.s>=o0&&x.s<o0+N);if(inb.length>=2)continue;
  const free=steps.filter(s=>!inb.some(x=>x.s==o0+s)&&(sk!='reggae'||s>0));for(const s of wpick(free,s=>(lvl(s)+1)*(isE(s)?4:1),2-inb.length))add(o0+s,s==0?'R':pick(['R8','5','3']),88)}
 slots.sort((a,b)=>a.s-b.s);
 // walk: the note before a chord change, or the top of the loop, becomes an approach note
 for(let i=0;i<slots.length;i++){const x=slots[i],nx=slots[i+1];const nxs=nx?nx.s:T;if(x.role=='ghost')continue;
  if((x.role=='walk'||x.role=='sc')&&ch.some(c=>c.s==nxs||nxs==T&&c.s==0)&&chance(walk?.85:.5))x.role='app'}
 // lengths: up to the next note, shortened for the style (funk is tight, reggae and walking lines are long)
 const cut={funk:.55,rock:.9,soul:.85,reggae:.95,latin:1,walk:.96}[sk];
 slots.forEach((x,i)=>{const nx=i<slots.length-1?slots[i+1].s:T+(slots[0]?slots[0].s:0);let d=x.role=='ghost'?1:x.d||Math.max(1,Math.round((nx-x.s)*cut));
  if(sk=='funk'&&x.role!='R')d=Math.min(d,2);if(x.role=='next')d=T;x.d=Math.max(1,Math.min(d,T-x.s,nx-x.s))});
 // ---- pitch half: turn the jobs into notes. lo..hi is the range; the roots sit in the bottom octave and a half
 const tkey=(key+{m7:10,d7:5,M7:0}[qk])%12,scaleOf=c=>TIGHT.scale(c,tkey,qk=='m7');
 const P=pitchLine(slots,{lo:28,hi:52,chordAt,nextChord,R,pick,chance,scaleOf,style:sk});
 // the scale rule: chord tones on the strong beats, scale notes elsewhere, chromatic notes only where the style allows
 {const tO={chordAt,next:t=>{const x=ch.find(x=>x.s>t);return x?{t:x.s,c:x}:{t:T,c:ch[0]}},strong,beat,style:sk,key:tkey,minor:qk=='m7'};
  const A=P.map(x=>({t:x.s,d:x.d,p:x.p}));TIGHT.fix(A,tO,28,52);
  P.forEach((x,i)=>{if(A[i].p!=x.p){x.p=A[i].p;if(x.role=='app'||x.role=='ch')x.role='sc'}})}
 // ---- drums that lock to the line: kicks under the bass's roots and accents, a backbeat that follows the groups
 const hits=[],rows=new Set,H=(s,k,v)=>{if(s<0||s>=T)return;const h={t:s/spb,k,v:Math.max(1,Math.min(127,Math.round(v+rf(-4,4))))};if(v<46&&k!='kick')h.o=drag();hits.push(h);rows.add(k)};
 const back=()=>{const sn=new Set,kk=new Set([0]);
  if(den==4){let a=0;for(const g of group){for(let i=0;i<g;i++){const s=(a+i)*spb;if(g==1)sn.add(s);else if(g%2==0)(i%2?sn:kk).add(s);else if(i==0)kk.add(s);else if((g-1-i)%2==0)sn.add(s)}a+=g}}
  else{GS.forEach((x,i)=>(i%2?sn:kk).add(x));if(GS.length%2)sn.add(GS[GS.length-1]+(group[group.length-1]-1)*spb)}
  for(const s of sn)kk.delete(s);return{sn,kk}};
 const BK=back(),locked=new Set;
 if(o.drums!==false){
  for(let b=0;b<bars;b++){const o0=b*N;
   if(sk=='walk'){for(let s=0;s<N;s+=beat)H(o0+s,'ride',isG(s)?84:74);for(const s of BK.sn)H(o0+s,'hat',62);for(let s=0;s<N;s+=beat)H(o0+s,'kick',s==0?54:30);
    for(let s=beat;s<N;s+=beat)if(chance(.45))H(o0+s-1,'ride',58)}
   else if(sk=='reggae'){for(const s of steps)if(isE(s))H(o0+s,'chh',isB(s)?70:54);H(o0+half,'kick',104);H(o0+half,'stick',92);locked.add(o0+half);if(chance(.5))H(o0+N-eighth,'ohh',74)}
   else{const hat=sk=='funk'&&busy==2||sk=='funk'&&chance(.4)?1:eighth;
    for(const s of steps)if(s%hat==0)H(o0+s,'chh',isG(s)?92:isB(s)?78:hat==1&&!isE(s)?50:64);
    if(sk=='latin'){const k=Math.max(2,Math.round(N*3/8)),cl=steps.filter(s=>isE(s)&&((s*k)%N<k||s==half));for(const s of cl)H(o0+s,'stick',s==0?88:76)}
    else for(const s of BK.sn)H(o0+s,'snare',100);
    // the kick follows the bass: on the downbeat, and on the bass's roots and accents that are not on a backbeat
    for(const x of P)if(x.s>=o0&&x.s<o0+N){const s=x.s-o0;if(BK.sn.has(s)||x.role=='ghost'||x.role=='ch'||x.role=='sc'||x.role=='app')continue;
     if(s==0||isG(s)||x.role=='next'||sk=='latin'||(x.role=='R'||x.role=='R8')&&lvl(s)<=1&&chance(.55)){H(o0+s,'kick',s==0?106:94);locked.add(o0+s)}}
    if(!locked.has(o0)&&sk!='latin')H(o0,'kick',100);
    if(sk=='funk')for(const x of P){const s=x.s-o0;if(x.role=='ghost'&&s>=0&&s<N&&!BK.sn.has(s)&&chance(.4))H(o0+s,'ghost',34)}
    if(b==bars-1&&chance(.5)){const g=GS[GS.length-1]>=N/2?GS[GS.length-1]:half;for(let s=g;s<N;s+=eighth)if(!BK.sn.has(s))H(o0+s,s>=N-eighth?'tom':'snare',60+30*(s-g)/Math.max(1,N-g))}}}}
 // ---- chords on the piano, quietly, so the ear can hear what the bass is spelling
 const piano=[];if(o.keys){for(let i=0;i<ch.length;i++){const c=ch[i],e=i<ch.length-1?ch[i+1].s:T,ct=LQ[c.q].ct;
  for(const iv of ct.slice(1)){let p=c.pc+60+iv;while(p>72)p-=12;while(p<55)p+=12;piano.push({t:c.s/spb,d:(e-c.s)/spb,p,v:62})}}}
 const bassN=P.map(x=>Object.assign({t:x.s/spb,d:x.d/spb,p:x.p,v:x.v},x.role=='ghost'?{o:drag()}:{}));
 const DR=['ride','chh','ohh','hat','snare','ghost','stick','tom','kick'].filter(k=>rows.has(k));
 const s={v:1,bpm,num,den,group,spb,swing,bars,rev:.16,click:false,k808:Object.assign({},DEF808),drumVol:.85,
  lanes:{piano:{inst:'piano',vol:.55,mute:false,notes:piano},bass:{inst:'bass',vol:1,mute:false,notes:bassN},lead:{inst:'sax',vol:.8,mute:false,notes:[]}},
  drumRows:DR.length?DR:['chh','snare','kick'],hits,sec:[{id:'A',name:st.name+' lick',bars,notes:{piano,bass:bassN,lead:[]},hits}],cur:0,feel:.5,fs:own(FEELS,sk)?sk:'straight'};
 const prog_=ch.map(cname).filter((x,i,a)=>i==0||x!=a[i-1]).join(' · ');
 s.why=whyLick({sk,st,P,ch,cname,nm,key,qk,group,num,den,spb,N,GS,isG,lvl,locked,beat,eighth,half,drums:o.drums!==false});
 return{S:songify(s),style:sk,info:`${st.name} lick in ${num}/${den} over ${prog_} at ${bpm} bpm`,why:s.why,notes:P,chords:prog_,
  harm:ch.map(x=>({t:x.s/spb,pc:x.pc,q:x.q})),len:T/spb,strong:t=>strong(Math.round(t*spb)),chrom:TIGHT.chromOK(sk),key,qk}}
// the pitch half. slots: [{s,d,role,v}], c: {lo, hi, chordAt, nextChord, pick, chance}. Returns {s, d, p, v, role, how} with s and d still in steps.
function pitchLine(slots,c){const out=[];let prev=null;
 const near=(pc,ref,lo,hi)=>{let best=null,bd=1e9;for(let p=lo;p<=hi;p++)if(((p-pc)%12+12)%12==0&&Math.abs(p-ref)<bd){bd=Math.abs(p-ref);best=p}return best};
 const rootOf=pc=>{let p=c.lo+((pc-c.lo)%12+12)%12;return p}; // the lowest root in range: E1 to E♭2 for a bass
 const tone=(ch,iv,ref)=>near((ch.pc+iv)%12,ref,c.lo,c.hi);
 const scl=c.scaleOf,chrom=TIGHT.chromOK(c.style);
 // anchors first (roots and chord tones), then the notes between them, which need to know where they are heading
 const res=slots.map(()=>null);
 slots.forEach((x,i)=>{const ch=c.chordAt(x.s),r=rootOf(ch.pc),ref=prev??r;
  let p=null;
  switch(x.role){
   case 'R':p=r;break;
   case 'R8':p=r+12<=c.hi?r+12:r;break;
   case '5':{const up=r+7,dn=r-5;p=dn>=c.lo&&(Math.abs(dn-ref)<Math.abs(up-ref)||c.chance(.2))?dn:up;break}
   case '3':p=tone(ch,LQ[ch.q].ct[1],(ref+r+5)/2);break;
   case 'b7':p=tone(ch,LQ[ch.q].ct[3],(ref+r+9)/2);break;
   case '6':p=scl(ch).includes((ch.pc+9)%12)?tone(ch,9,(ref+r+9)/2):tone(ch,7,ref);break; // the sixth only where the scale has it
   case 'next':p=rootOf(c.nextChord(x.s).pc);break;
   case 'ghost':p=r;break}
  if(p!=null){res[i]=p;prev=p}});
 // in-between notes: aim at the next anchored note (or the top of the loop)
 for(let i=0;i<slots.length;i++){if(res[i]!=null)continue;const x=slots[i],ch=c.chordAt(x.s);
  let j=i+1;while(j<slots.length&&res[j]==null)j++;
  const tgt=j<slots.length?res[j]:res[0]!=null?res[0]:rootOf(c.nextChord(x.s).pc),from=i>0?res[i-1]:rootOf(ch.pc),S=scl(ch);
  let p;
  if(x.role=='app'){ // chromatic styles lean in from a half step; the rest come from the nearest scale note below or above, or the fifth
   const inS=q=>S.includes(((q%12)+12)%12),dn=(()=>{let q=tgt-1;while(!inS(q))q--;return q})(),up=(()=>{let q=tgt+1;while(!inS(q))q++;return q})(),f=tgt+7>c.hi?tgt-5:tgt+7;
   const opts=(chrom?[[tgt-1,1.6],[tgt+1,1],[f,.8]]:[[dn,1.6],[up,1]].concat(inS(f)?[[f,.8]]:[])).filter(([q])=>q>=c.lo&&q<=c.hi&&q!=from);
   const ws=opts.map(([q,w])=>w/(1+Math.abs(q-from)/4)),tot=ws.reduce((a,b)=>a+b,0);let r=c.R()*tot,k=0;while(k<opts.length-1&&r>ws[k]){r-=ws[k];k++}
   p=opts.length?opts[k][0]:chrom?tgt-1:dn;x.how=p==f?'fifth':p<tgt?'below':'above'}
  else if(x.role=='ch'&&chrom){ // a chromatic note: between two notes a whole step apart it passes, otherwise it leans in from a half step away
   if(Math.abs(tgt-from)==2)p=(tgt+from)/2;else{p=tgt>from?tgt-1:tgt+1;if(p==from)p=tgt-1;x.role='app';x.how=p<tgt?'below':'above'}}
  else if(x.role=='walk'){ // a chord tone (or a scale tone) near the last note, never a repeat, staying close enough to reach the target
   const cts=LQ[ch.q].ct.map(iv=>(ch.pc+iv)%12),cand=[];
   for(let q=from-7;q<=from+7;q++){const pc=((q%12)+12)%12;if(q<c.lo||q>c.hi||q==from||q==tgt||!S.includes(pc))continue;
    cand.push([q,(cts.includes(pc)?2.5:1)/(1+Math.abs(q-from)/4)*(Math.abs(q-tgt)<=7?1:.25)*(Math.abs(q-tgt)==1?.3:1)])}
   const tot=cand.reduce((a,b)=>a+b[1],0);let r=c.R()*tot;p=from;for(const[q,w]of cand){r-=w;if(r<=0){p=q;break}}}
  else{ // sc (and ch in a style without chromatic notes): one scale step from the last note towards the target; if that is the target, step the other way (a neighbour note)
   const step=dir=>{let q=from+dir,k=0;while(!S.includes(((q%12)+12)%12)&&k<3){q+=dir;k++}return q};
   const dir=tgt>=from?1:-1;let q=step(dir);if(q==tgt||q==from)q=step(-dir);p=q;x.role='sc'}
  while(p<c.lo)p+=12;while(p>c.hi)p-=12;res[i]=p} // move by octaves, so the note stays in the scale
 slots.forEach((x,i)=>{out.push({s:x.s,d:x.d,p:res[i],v:x.role=='ghost'?Math.min(x.v,52):x.v,role:x.role,how:x.how})});
 return out}
// a few plain sentences on why the lick works, from what the engine actually did
function whyLick(k){const{sk,P,ch,cname,nm,group,num,den,spb,N,GS,isG,lvl,locked,drums}=k,out=[];
 const where=s=>{s=((s%N)+N)%N;if(den==8){const e=Math.floor(s/spb)+1;return s%spb?`just after eighth ${e}`:`eighth ${e}`}
  const b=Math.floor(s/spb)+1,f=s%spb;if(!f)return`beat ${b}`;if(spb==3)return f==1?`the triplet after ${b}`:`the last triplet of ${b}`;
  return f*2==spb?`the "and" of ${b}`:f*4==spb?`the "e" of ${b}`:`the "a" of ${b}`};
 const c0=ch[0],chs=[...new Set(ch.map(cname))];
 out.push(chs.length==1?`Over ${cname(c0)}, so the notes come from ${nm(c0.pc)} ${LQ[c0.q].mode}.`:ch.every((c,i)=>{const f=P.find(x=>x.s>=c.s&&x.role!='ghost');return f&&f.p%12==c.pc&&f.s<(i<ch.length-1?ch[i+1].s:1e9)})?`Over ${chs.join(' to ')}: each chord starts on its root, and the note before a change points at the new root.`:`Over ${chs.join(' to ')}: the line moves to each new chord's own notes as it comes.`);
 const grp=group.length>1&&group.some(g=>g!=group[0])||num%2==1||den==8;
 const gs=P.filter(x=>isG(x.s)&&x.role!='ghost').length,gtot=GS.length*Math.round(Math.max(...P.map(x=>x.s),0)/N+.5);
 if(sk=='reggae'){const h=P.find(x=>x.s%N==k.half);out.push(`It leaves the 1 empty, the one-drop way, and lands ${h?'on '+nm(h.p)+' ':''}${drums?'with the kick and rim ':''}on ${where(h?h.s:k.half)}.`)}
 else if(sk=='latin'){const n=P.find(x=>x.role=='next');if(n)out.push(`It plays the next chord's root, ${nm(n.p)}, early on ${where(n.s)} and lets it ring over the bar line: that push is the tumbao.`)}
 else if(sk=='walk')out.push(`${den==8?'A steady walk':'One note a beat'}: the root on the 1, chord tones and scale steps after it, always heading for the next chord.`);
 else{const r=P.find(x=>x.s==0);if(r)out.push(`It starts on the root, ${nm(r.p)}, on the 1${grp?` and plays on ${gs>1?'the start of the groups':'the downbeat'} of the ${group.join('+')}${drums?', where the kick hits with it':''}, so you can feel the shape of the bar`:drums?', with the kick':''}.`)}
 const a=P.find(x=>x.role=='app'&&x.how),ai=P.indexOf(a),tgt=a?P[ai+1]||P[0]:null;
 if(a&&tgt){const iv=tgt.p-a.p,st=Math.abs(iv),dir=iv>0?'below':'above',kind=st==1?'a half step':st==2?'a whole step':'';
  if(st==7||st==5)out.push(`${nm(a.p)} on ${where(a.s)} is the fifth of ${nm(tgt.p)}, so it pulls back home like V to I.`);
  else if(kind)out.push(`${nm(a.p)} on ${where(a.s)} is ${kind} ${dir} ${nm(tgt.p)}${st==2?', a scale note,':','} so it leads into the next note.`)}
 const c=P.find((x,i)=>x.role=='ch'&&i>0&&i<P.length-1);if(c){const i=P.indexOf(c);out.push(`${nm(P[i-1].p)} to ${nm(c.p)} to ${nm(P[i+1].p)}: the ${nm(c.p)} is a chromatic passing note between chord tones.`)}
 const g=P.filter(x=>x.role=='ghost').length;if(g)out.push(`${g} ghost note${g>1?'s':''} (short and quiet, muted) keep the ${sk=='walk'?'triplet swing':'16ths'} moving without adding pitch.`);
 const sy=P.filter(x=>lvl(x.s)<=(den==8?0:1)&&x.role!='ghost').length;if(sy>=2&&(sk=='funk'||sk=='soul'||sk=='rock'))out.push(`${sy} notes sit off the beat, which is the syncopation that makes it groove.`);
 return out.slice(0,5).join(' ')}
window.cadenceLick=lick; // for the smoke test

// bass lick maker screen; the choices are kept on the device
let LO;try{LO=JSON.parse(localStorage.getItem('cadence.licks'))}catch(e){}
LO=Object.assign({key:4,chord:'m7',changes:'two',style:'funk',bars:2,busy:1,drums:true,keys:true},LO&&typeof LO=='object'?LO:{});
if(LO.band!==1){LO.keys=true;LO.band=1} // practice-first: a bass line now comes with the band, chords on keys included
const saveLO=()=>{try{localStorage.setItem('cadence.licks',JSON.stringify(LO))}catch(e){}};
let lastLick=null;
async function spawnLick(num,den,group){
 recStop();const g=lick({num,den,group,key:LO.key=='any'?null:LO.key,chord:LO.chord,changes:LO.changes,style:LO.style,bars:LO.bars,busy:LO.busy,drums:LO.drums,keys:LO.keys});
 const b=LBAND[g.style];bandUp(g.S,'bass',b&&[b[0],b[1],null,null,null,b[2]]);keepFeel(g.S);
 if(lastLick&&JSON.stringify(S)===lastLick){snap();retime(()=>{S=g.S});curSong=null;saveCur();setBus();changed()}
 else if(!await replaceBeat(()=>{S=g.S}))return false;
 stash();lastLick=JSON.stringify(S);setMaker('lick');note(`${g.info}. Your bass is out front. Tap Mute my bass and play it yourself.`);return true}
function lkInit(){ // the Bass only choices on the groove maker screen (time signature is shared with Full band)
 $('#lKey').innerHTML=['<option value="any">Surprise me</option>'].concat(LKEYS.map(k=>`<option value="${k}">${['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][k]}</option>`)).join('');$('#lKey').value=String(LO.key);
 $('#lKey').onchange=e=>{LO.key=e.target.value=='any'?'any':+e.target.value;saveLO()};
 $('#lStyles').innerHTML=[['any','Surprise me']].concat(Object.keys(LST).map(k=>[k,LST[k].name])).map(([k,n])=>`<button class="chip${LO.style==k?' on':''}" data-s="${k}" aria-pressed="${LO.style==k}">${n}</button>`).join('');
 for(const c of $('#lStyles').children)c.onclick=()=>{LO.style=c.dataset.s;saveLO();lkInit()};
 const seg=(id,key,val)=>{for(const b of $(id).children){const on=String(LO[key])==b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.onclick=()=>{LO[key]=val(b.dataset.v);saveLO();lkInit()}}};
 seg('#lChord','chord',String);seg('#lChg','changes',String);seg('#lBars','bars',Number);seg('#lBusy','busy',Number);
 for(const[id,k]of[['#lDrums','drums'],['#lKeys','keys']]){$(id).classList.toggle('on',!!LO[k]);$(id).setAttribute('aria-pressed',!!LO[k]);$(id).onclick=()=>{LO[k]=!LO[k];saveLO();lkInit()}}}
chipLbl();
// lessons.js (style lessons, soloing practice, ear training) plays through these same sounds
window.cadenceCore={awake,tune:TUNE,flip:FLIP,
 // a note's proper name in a key: rn is the root's name, and the letter comes from how far up the scale the note is (A♯, not B♭, in B major)
 spell:(pc,rn)=>{const L='CDEFGAB',P=[0,2,4,5,7,9,11],w=(a,n)=>((a%n)+n)%n,root=P[L.indexOf(rn[0])]+(rn[1]=='♯'?1:rn[1]=='♭'?-1:0),l=(L.indexOf(rn[0])+[0,1,1,2,2,3,4,4,5,5,6,6][w(pc-root,12)])%7,a=w(pc-P[l]+6,12)-6;
  return Math.abs(a)>1?NN[w(pc,12)]:L[l]+(a==1?'♯':a==-1?'♭':'')}, // a double sharp or flat gets its plain name
 
 // an output for a player of its own; hush() fades out what is still ringing on it, room and all
 channel:v=>{const o=ctx.createGain(),r=ctx.createGain();o.gain.value=v;o.connect(master);r.connect(vsend);RSEND.set(o,r);
  o.hush=()=>{for(const g of [o,r])g.gain.setTargetAtTime(0,ctx.currentTime,.03);RSEND.delete(o);DRN.delete(o);setTimeout(()=>{o.disconnect();r.disconnect()},400)};return o},
 micMode,ctx,master,bus,playNote,playDrum,unlock,setBus,note,noteBuf,drumBuf,drumFiles,instFiles,
 hasDrum:k=>has(DR,k),hasInst:i=>has(INST,i),instName:iname,load:(ids,drums)=>ensure([...new Set([...(ids||[]).flatMap(instFiles),...(drums||[]).flatMap(drumFiles)])]),
 // loadSong: just the recordings one song plays; loadOpening: those of the section it opens with, ahead of anything else on its way
 loadSong:s=>ensure(songFiles(s)),loadOpening:s=>ensure(songFiles(s.sec?{...s,sec:s.sec.filter(x=>x.id==s.order[0])}:s),null,0),
 // for a screen that plays a song of its own through the studio (see lend in js/core.js)
 lend,lent:()=>!!MINE,relend:s=>{retime(()=>{S=songify(s)});setBus();changed()},tidy:s=>clean(dup(s)),edit:fn=>{retime(fn);setBus();changed()},touch:()=>{setBus();changed()},stop:()=>{if(playing)stop()},pos:()=>unwarp(pos()),hearDrum,
 cover:fn=>{COVER=fn;EDITS++},once:fn=>{ONCE=fn},follow,at:p=>{if(!playing)return;const w=ctx.currentTime+.05;takeBack();letGo();t0=w-p*spBeat();cursor=w;lastP=p;laidE=EDITS;tick()},where:()=>where(unwarp(pos())),passPos:()=>pos(),beat:()=>spBeat(),youDrum,youDelay,youOpen:on=>{if(on){unlock();you()}post.gain.setTargetAtTime(on?.8:1,ctx.currentTime,.05)},reopen:async()=>{try{await ctx.suspend()}catch(e){}return soundOn()},outLag:()=>ctx.outputLatency||ctx.baseLatency||0,youNote:(id,p,v,lg)=>startVoice(id,p,ctx.currentTime,v,you().g,lg)||(()=>{}),
 hearNote:(id,p,d,v)=>{unlock();const f=noteFiles(id,p,v||95,v||95,1),go=()=>playNote(id,p,ctx.currentTime+.01,d||.4,v||95,(b=>b.gain.value?b:master)(bus[id==S.lanes.bass.inst?'bass':'piano']));f.some(u=>!BUF[u])?ensure(f).then(go):go()},
 // loadNotes: the same for a list of events {f,k,i,p,v} played at Natural feel in the style fs
 loadNotes:(evs,fs)=>{const m=Math.ceil(((FEELS[fs]||FEELS.straight).v||8)*1.75)+1,f=new Set();
  for(const e of evs){const v=e.v||90,a=Math.max(1,v-m),b=Math.min(127,v+m);for(const u of e.f=='d'?hitFiles(e.k,a,b):noteFiles(e.i,e.p,a,b))f.add(u)}return ensure([...f])},
 song:()=>S,tab:()=>tab,blank,start,go,award,say:note,playing:()=>playing,passes:()=>passes,
 // for the daily challenge: shared songs that carry its name, and the way to Share or Save as audio in Setup
 libPlay,libFind:async t=>{const b=await libBase();if(!b)return[];const r=await fetch(b+'/songs',{cache:'no-store'});if(!r.ok)return[];return((await r.json()).songs||[]).filter(x=>String(x.title).toLowerCase().startsWith(t.toLowerCase()))},
 toShare:w=>{tab='setup';go('studio');tabs();view();const e=$(w=='audio'?'#bnc':'#libShareSetup');if(e)e.scrollIntoView({behavior:'smooth',block:'center'})},legato,events,skip,lastExport:()=>bLast,fx:FXN,fxFlat:()=>fxApply(true),
 // the studio's feel, for players of their own: a nudge in seconds and a loudness for one event. e: {f,k,t,v,o,ln}
 hum:(fs,amt,e,i,k,sb)=>{const r=e.f=='d'?drole(e.k):own(LANES,e.ln)?e.ln:'piano';return hum(FEELS[fs]||FEELS.straight,amt*2,r,e.t,e.o||0,0,i,k,sb,e.v)},
 openBeat:async(s,t)=>{lend(null);if(playing)stop();if(s&&s.feel==null&&s.remix&&S&&S.remix&&S.remix.tune==s.remix.tune&&fin(S.feel))s.feel=S.feel;if(s&&s.fs==null&&s.remix)s.fs=RMXFEEL[s.remix.style];if(s&&s.feel==null){const f=s.fs||s.remix&&RMXFEEL[s.remix.style];if(f){s.feel=.5;s.fs=own(FEELS,f)?f:'straight'}}recStop();if(!await replaceBeat(()=>{S=songify(s)}))return false;stash();tab=t||'drums';go('studio');return true}};
