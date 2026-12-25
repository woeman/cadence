// Cadence worked versions: remixes arranged by hand, note by note, rather than made by the Remix maker's
// generator. Each one is written from the public-domain tune (here Grieg's score for Peer Gynt, 1875).
(() => {
// In the Hall of the Mountain King as 7/8 funk, counted 2+2+3. Beats are eighth notes, 240 a minute.
function mountainKing() {
const NN={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,'E#':5,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
const P=s=>{const m=s.match(/^([A-G][#b]?)(-?\d)$/);return 12*(+m[2]+1)+NN[m[1]];};
let seed=11;const R=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
const J=(v,a=6)=>Math.max(1,Math.min(127,Math.round(v+(R()*2-1)*a)));
const r4=x=>Math.round(x*1e4)/1e4;
// riff as [note, eighths]
const A=[[['B2',1],['C#3',1],['D3',1],['E3',1],['F#3',1],['D3',1],['F#3',1]],
 [['F3',1],['C#3',1],['F3',1],['E3',1],['C3',1],['E3',2]],
 [['B2',1],['C#3',1],['D3',1],['E3',1],['F#3',1],['D3',.5],['F#3',.5],['B3',1]],
 [['A3',1],['F#3',1],['D3',1],['F#3',1],['A3',3]]];
const B=[[['F#3',1],['G#3',1],['A#3',1],['B3',1],['C#4',1],['A#3',1],['C#4',1]],
 [['D4',1],['A#3',1],['D4',1],['C#4',1],['A#3',1],['C#4',2]],
 [['F#3',1],['G#3',1],['A#3',1],['B3',1],['C#4',1],['A#3',.5],['C#4',.5],['F#4',1]],
 [['E4',1],['C#4',1],['A#3',1],['C#4',1],['F#4',3]]];
const CH={Bm:[62,66,69,73],Cs7:[59,65,68,73],C:[60,64,67,71],Fs:[61,66,70,73],Fs7:[64,68,70,73],Em:[62,67,71,74]};
const chA=[['Bm'],['Cs7',3,'C'],['Bm'],['Bm',4,'Em']], chB=[['Fs'],['Fs7'],['Fs'],['Fs7']];
const W=7;
function sec(name,bars){return{name,bars,notes:{piano:[],bass:[],lead:[]},hits:[]};}
const D={kick:'st_kick',snare:'st_snare',ghost:'st_snare',hat:'st_chh',open:'st_ohh',ride:'st_ride',bell:'st_bell',crash:'st_crash',rim:'st_xstick',tom:'st_tomlo',tomh:'st_tomhi',pedal:'st_pedal'};
function hit(S,t,k,v,o){const h={t:r4(t),k:D[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);}
// drums: 14 sixteenths a bar, groups at 0,4,8
const G={
 a:{kick:'X..x....X..x..',snare:'....X.....X...',ghost:'..g....g.g...g',hat:'xoxoxoxoxoxoxo'},
 b:{kick:'X..x....X.x...',snare:'....X.....X..g',ghost:'..g....g......',hat:'xoxoxoxoxoxox.',open:'.............x'},
 ride:{kick:'X..x....X..x..',snare:'....X.....X...',ghost:'..g..g.g.....g',ride:'x.x.x.x.x.x.x.',bell:'x.......x.....'},
 sparse:{kick:'X.......X.....',rim:'....x.....x...',hat:'x.x.x.x.x.x.x.'},
 fill:{kick:'X..x..........',snare:'....X.gXgXXgXX',tom:'..........x.x.'},
 fill2:{kick:'X..x....X.....',snare:'....X.....XgXX',tomh:'........x.....'},
};
function drums(S,bar,pat,lvl=1){const b0=bar*W;for(const role in pat){const s=pat[role];for(let i=0;i<14;i++){const c=s[i];if(c=='.')continue;
  let v=c=='X'?112:c=='x'?96:c=='o'?60:38;
  if(role=='hat'){v=(i%2==0?(i%4==0?92:78):50)+(R()*8-4);} if(role=='ride')v=i%4==0?86:72;
  if(role=='kick')v*=.72; if(role=='ghost'&&R()<.25)continue; if(role=='ghost')v=30+R()*14;
  const o=role=='snare'?.05:role=='ghost'?.03:role=='hat'&&i%2?.02:0;
  hit(S,b0+i*.5,role,v*lvl,o);}}}
function bassRiff(S,bar,rb,tr=-12,lvl=1){let t=bar*W;for(const [n,d] of rb){const p=P(n)+tr;const st=t%1==0&&[0,2,4].includes(t%W);
  S.notes.bass.push({t:r4(t),d:r4(d*.78),p,v:J((st?108:94)*lvl)});
  // octave pop or dead-note on the off sixteenth of long notes
  if(d>=2){S.notes.bass.push({t:r4(t+1),d:.35,p:p+12,v:J(100*lvl)});S.notes.bass.push({t:r4(t+1.5),d:.2,p,v:J(70*lvl)});}
  else if(d==1&&R()<.22)S.notes.bass.push({t:r4(t+.5),d:.15,p,v:J(42*lvl)});
  t+=d;}}
function leadRiff(S,bar,rb,tr,lvl=1,dur=.6){let t=bar*W;for(const [n,d] of rb){S.notes.lead.push({t:r4(t),d:r4(Math.min(d,1)*dur),p:P(n)+tr,v:J((t%W==0?104:90)*lvl),o:-.01});t+=d;}}
function stab(S,t,c,d,v){const ns=CH[c];ns.forEach((p,i)=>S.notes.piano.push({t:r4(t),d:r4(d),p,v:J(v-i*3),o:i*.012}));}
const STAB=[[[.5,.35],[2.5,.35],[4,1.6]],[[.5,.35],[3,.4],[4.5,.35],[6,.8]],[[0,.4],[1.5,.35],[4,.4],[5.5,1.2]]];
function comp(S,bar,ch,lvl=1,pi=0){const [c1,sw,c2]=ch;const pat=STAB[(pi+bar)%STAB.length];
  for(const [x,d] of pat){const c=sw!=null&&x>=sw?c2:c1;stab(S,bar*W+x,c,d,88*lvl);}
  if(R()<.4)stab(S,bar*W+6.5,c2||c1,.3,72*lvl);}
function pad(S,bar,ch,lvl=.8){const [c1,sw,c2]=ch;if(sw){stab(S,bar*W,c1,sw-.1,70*lvl);stab(S,bar*W+sw,c2,W-sw-.1,70*lvl);}else stab(S,bar*W,c1,W-.1,70*lvl);}

const secs=[];
// Intro: drums alone, then the Rhodes creeps in
{const S=sec('Intro',4);drums(S,0,{kick:'X.......X.....',hat:'xoxoxoxoxoxoxo'},.85);drums(S,1,{kick:'X..x....X..x..',hat:'xoxoxoxoxoxoxo',ghost:'..g....g.g...g'},.9);
 drums(S,2,G.a);drums(S,3,G.fill2);comp(S,2,['Bm'],.85);comp(S,3,['Bm'],.9);hit(S,0,'crash',70);secs.push(S);}
// A: bass carries the tune
{const S=sec('Riff',8);for(let b=0;b<8;b++){drums(S,b,b==7?G.fill2:b%4==3?G.b:G.a);bassRiff(S,b,A[b%4]);comp(S,b,chA[b%4]);}hit(S,0,'crash',90);secs.push(S);}
// A again: muted guitar doubles two octaves up, open hats
{const S=sec('Riff + guitar',8);for(let b=0;b<8;b++){drums(S,b,b==7?G.fill:G.b);bassRiff(S,b,A[b%4]);leadRiff(S,b,A[b%4],24);comp(S,b,chA[b%4],1,1);}hit(S,0,'crash',100);secs.push(S);}
// B: up in F#, on the ride, everything pushes
{const S=sec('Climb',8);for(let b=0;b<8;b++){drums(S,b,b==7?G.fill:G.ride,1.05);bassRiff(S,b,B[b%4],-12,1.05);leadRiff(S,b,B[b%4],12,1.05);comp(S,b,chB[b%4],1.05,2);}hit(S,0,'crash',105);hit(S,4*W,'crash',95);secs.push(S);}
// Breakdown: bass alone with rim and a held Rhodes; last bar builds
{const S=sec('Breakdown',4);for(let b=0;b<4;b++){drums(S,b,b==3?{snare:'g.g.g.gXgXXXXX',kick:'X.......X.....'}:G.sparse,.8);bassRiff(S,b,A[b],-12,.9);pad(S,b,chA[b],.75);}secs.push(S);}
// Head out: everything, guitar now an octave higher
{const S=sec('Out',8);for(let b=0;b<8;b++){drums(S,b,b==7?G.fill:b%2?G.b:G.a,1.08);bassRiff(S,b,A[b%4],-12,1.05);leadRiff(S,b,A[b%4],24,1.05);comp(S,b,chA[b%4],1.05,b);}
 hit(S,0,'crash',110);secs.push(S);}
// End: one hit
{const S=sec('End',1);hit(S,0,'kick',118);hit(S,0,'crash',110);hit(S,0,'snare',100);S.notes.bass.push({t:0,d:5,p:35,v:115});S.notes.lead.push({t:0,d:.5,p:71,v:110});stab(S,0,'Bm',6,95);secs.push(S);}

const ids='ABCDEFGH';
const sec2=secs.map((s,i)=>({id:ids[i],name:s.name,bars:s.bars,notes:s.notes,hits:s.hits}));
const used=[...new Set(secs.flatMap(s=>s.hits.map(h=>h.k)))];
const S={v:1,bpm:240,num:7,den:8,group:[2,2,3],spb:2,swing:.5,bars:sec2[0].bars,rev:.18,click:false,drumVol:.95,
 lanes:{piano:{inst:'rhodesbark',vol:.5,mute:false,notes:sec2[0].notes.piano},bass:{inst:'ebass',vol:.4,mute:false,notes:sec2[0].notes.bass},lead:{inst:'gtrmute',vol:.55,mute:false,notes:sec2[0].notes.lead}},
 drumRows:used,hits:sec2[0].hits,sec:sec2,cur:0,order:sec2.map(s=>s.id),songPlay:true,feel:.45,fs:'funk',
 fx:{drums:{cmp:.55,rev:.08},bass:{cmp:.45,flt:-.15},piano:{rev:.3,flt:-.12},lead:{rev:.18,dly:.18,dt:.75,fb:.22}},
 label:'In the Hall of the Mountain King, 7/8 funk, public domain',worked:'mk78'};
return S;
}
// shared helpers for hand arrangements
const NN2={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,'E#':5,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
const PP=s=>{const m=s.match(/^([A-G][#b]?)(-?\d)$/);return 12*(+m[2]+1)+NN2[m[1]];};
function kit(seed){let x=seed;const R=()=>(x=(x*1103515245+12345)%2147483648)/2147483648;
  const J=(v,a=6)=>Math.max(1,Math.min(127,Math.round(v+(R()*2-1)*a))), r4=v=>Math.round(v*1e4)/1e4;
  return {R,J,r4};}
// a melody string 'D4:2 D4:1 | A4:1 G4 A4' (beats in quarters) to bars of [p|null, t, d]
function bars(str){return str.split('|').map(b=>{let t=0,d=1;const out=[];for(const tok of b.trim().split(/\s+/)){const [n,dd]=tok.split(':');if(dd)d=+dd;out.push([n=='r'?null:PP(n),t,d]);t+=d;}return out;});}
function sec(name,n){return{name,bars:n,notes:{piano:[],bass:[],lead:[]},hits:[]};}
function finish(secs,o){const ids='ABCDEFGHIJ';const s2=secs.map((s,i)=>({id:ids[i],name:s.name,bars:s.bars,notes:s.notes,hits:s.hits}));
  const used=[...new Set(secs.flatMap(s=>s.hits.map(h=>h.k)))];
  return Object.assign({v:1,click:false,bars:s2[0].bars,drumRows:used,hits:s2[0].hits,sec:s2,cur:0,order:s2.map(s=>s.id),songPlay:true},o,
    {lanes:Object.fromEntries(Object.entries(o.lanes).map(([k,l])=>[k,Object.assign({mute:false,notes:s2[0].notes[k]},l)]))});}

// ---------- Scarborough Fair, 5/4 Afrobeat in D Dorian. Beats are quarters, 16th grid (spb 4), 20 steps a bar.
function scarborough(){
  const {R,J,r4}=kit(23);
  const K={kick:'st_kick',snare:'st_snare',ghost:'st_snare',hat:'st_chh',open:'st_ohh',rim:'st_xstick',crash:'st_crash',bell:'agogo',conga:'conga',tumba:'tumba',shaker:'shaker'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const GR={
    perc:{bell:'x..x..x.x..x..x.x...',shaker:'xooxxooxxooxxooxxoox',conga:'......x.......x...x.',tumba:'.......x..........x.'},
    a:{kick:'X.....x...X..x......',snare:'....X.......X.......',ghost:'..g.....g.g....g..g.',hat:'x.xox.xox.xox.xox.xo',bell:'x..x..x.x..x..x.x...',shaker:'xooxxooxxooxxooxxoox',conga:'......x.......x...x.',tumba:'.......x..........x.'},
    b:{kick:'X.....x...X..x....x.',snare:'....X.......X.....g.',ghost:'..g.....g.g....g....',hat:'x.xox.xox.xox.xo..xo',open:'..............x.....',bell:'x..x..x.x..x..x.x...',shaker:'xooxxooxxooxxooxxoox',conga:'..x...x.......x.x.x.',tumba:'.......x..........x.'},
    fill:{kick:'X.....x...X.........',snare:'....X.......XgXgXXXX',shaker:'xooxxooxxooxxooxxoox',bell:'x..x..x.x..x........'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*5;for(const role in pat){const s=pat[role];for(let i=0;i<20;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?110:c=='x'?92:c=='o'?55:36;
    if(role=='kick')v*=.75; if(role=='hat')v=(i%4==0?86:i%2==0?72:46)+(R()*8-4); if(role=='shaker')v=c=='x'?62:40;
    if(role=='bell')v=i%10==0?84:70; if(role=='ghost'){if(R()<.25)continue;v=30+R()*12;}
    const o=role=='snare'?.03:role=='conga'||role=='tumba'?.02:0;
    hit(S,b0+i*.25,role,v*lvl,o);}}};
  // the interlocking muted guitar, one bar: [step, note] over Dm7 then G7 (last 2 beats)
  const GT=[[0,'D4'],[2,'A4'],[3,'F4'],[5,'D4'],[6,'C5'],[8,'A4'],[10,'F4'],[11,'G4'],[12,'B4'],[14,'D5'],[15,'F4'],[17,'G4'],[18,'B4']];
  const gtr=(S,bar,lvl=1)=>{for(const [st,n] of GT)S.notes.piano.push({t:r4(bar*5+st*.25),d:.2,p:PP(n),v:J((st%4==0?88:70)*lvl)});};
  // the bass figure: [beat, note, length]
  const BS=[[0,'D2',.75],[.75,'D2',.25],[1.5,'A1',.5],[2.25,'C2',.5],[3,'G1',.75],[3.75,'B1',.25],[4.5,'D2',.4]];
  const bass=(S,bar,lvl=1)=>{for(const [t,n,d] of BS)S.notes.bass.push({t:r4(bar*5+t),d:r4(d*.85),p:PP(n),v:J((t%1==0?104:86)*lvl)});};
  // the tune: each 3/4 bar sits in the first three beats of a 5/4 bar, its last note held, and a short answer fills beat 5
  const TUNE=bars('D4:2 D4:1 | A4:1 G4 A4 | E4:1.5 F4:.5 E4:1 | D4:3 | A4:2 C5:1 | D5:2 C5:1 | A4:1 B4 G4 | A4:2 A4:1 | D5:2 D4:1 | F4:2 G4:1 | A4:1 G4 F4 | D4:2 D4:1 | A4:2 A4:1 | G4:2 F4:1 | E4:1 D4 C4 | D4:3');
  const ANS=[['A4','G4'],['C5','A4'],['F4','E4'],['A4','D5']];
  const tune=(S,bar,tb,oct=12,lvl=1,answer=true)=>{const b=TUNE[tb];b.forEach(([p,t,d],i)=>{if(p==null)return;const last=i==b.length-1;
      S.notes.lead.push({t:r4(bar*5+t),d:r4(last?d+.6:d*.9),p:p+oct,v:J((t==0?100:88)*lvl)});});
    if(answer&&tb%2==1){const a=ANS[(tb>>1)%4];S.notes.lead.push({t:r4(bar*5+4),d:.2,p:PP(a[0])+oct,v:J(70*lvl)});S.notes.lead.push({t:r4(bar*5+4.5),d:.4,p:PP(a[1])+oct,v:J(76*lvl)});}};
  const secs=[];
  {const S=sec('Bell and shakers',2);drums(S,0,GR.perc,.9);drums(S,1,GR.perc);secs.push(S);}
  {const S=sec('Guitar',2);for(let b=0;b<2;b++){drums(S,b,GR.perc);gtr(S,b,.9);}secs.push(S);}
  {const S=sec('Band',2);for(let b=0;b<2;b++){drums(S,b,b==1?GR.b:GR.a);gtr(S,b);bass(S,b);}hit(S,0,'crash',80);secs.push(S);}
  {const S=sec('Tune',16);for(let b=0;b<16;b++){drums(S,b,b==15?GR.fill:b%4==3?GR.b:GR.a);gtr(S,b);bass(S,b);tune(S,b,b,0);}hit(S,0,'crash',95);hit(S,8*5,'crash',85);secs.push(S);}
  {const S=sec('Breakdown',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.perc,.95);bass(S,b,.95);if(b>=2)gtr(S,b,.85);}secs.push(S);}
  {const S=sec('Tune again',8);for(let b=0;b<8;b++){drums(S,b,b==7?GR.fill:b%2?GR.b:GR.a,1.05);gtr(S,b,1.05);bass(S,b,1.05);tune(S,b,b+8,12,1.02);tune(S,b,b+8,0,.7,false);}hit(S,0,'crash',100);secs.push(S);}
  {const S=sec('End',1);hit(S,0,'kick',110);hit(S,0,'crash',105);hit(S,0,'bell',90);S.notes.bass.push({t:0,d:3,p:PP('D2'),v:112});S.notes.piano.push({t:0,d:.3,p:PP('D4'),v:96});S.notes.lead.push({t:0,d:2,p:PP('D5'),v:100});secs.push(S);}
  return finish(secs,{bpm:112,num:5,den:4,group:[3,2],spb:4,swing:.52,rev:.15,drumVol:.95,feel:.5,fs:'afro',
    lanes:{piano:{inst:'gtrmute',vol:.5},bass:{inst:'ebass',vol:.4},lead:{inst:'vibhard',vol:.62}},
    fx:{drums:{cmp:.5,rev:.1},bass:{cmp:.45,flt:-.2},piano:{rev:.12,dly:.15,dt:.75,fb:.2},lead:{rev:.28,dly:.22,dt:.75,fb:.3}},
    label:'Scarborough Fair, 5/4 Afrobeat, public domain',worked:'sf54'});
}

// ---------- Für Elise, 15/8 broken-beat neo-soul in A minor. Beats are eighths, 16th grid (spb 2), 30 steps a bar,
// counted 4+4+4+3. Two 6/8 bars of the tune fill the first twelve eighths, and the last three are a breath.
function furelise(){
  const {R,J,r4}=kit(5);
  const K={kick:'rm_kick',snare:'rm_snare',ghost:'rm_snare',hat:'rm_chh',open:'rm_ohh',rim:'rm_xstick',crash:'rm_crash',ride:'rm_ride',shaker:'shaker'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const GR={
    a:{kick:'X.....x....x....X..x....x.....',snare:'........X...............X.....',ghost:'...g......g.....g....g.....g..',hat:'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.'},
    b:{kick:'X..x..x.......x.X.....x.......',snare:'........X..........g....X...g.',ghost:'...g......g.....g.........g...',hat:'x.x.x.x.x.x.x.x.x.x.x.xxx.x.x.',open:'..............x...............'},
    light:{kick:'X...............X.......',rim:'........x...............x.....',hat:'x...x...x...x...x...x...x...x.'},
    fill:{kick:'X.....x....x....X.............',snare:'........X...............XgXgXX',hat:'x.x.x.x.x.x.x.x.x.x.x.x.......'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*15;for(const role in pat){const s=pat[role];for(let i=0;i<30&&i<s.length;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?108:c=='x'?88:c=='o'?55:34;
    if(role=='kick')v*=.75; if(role=='hat')v=(i%8==0?80:i%4==0?66:i%2==0?56:44)+(R()*8-4); if(role=='ghost'){if(R()<.3)continue;v=28+R()*12;}
    // lazy: the snare and hats sit behind the beat
    const o=role=='snare'?.09:role=='ghost'?.06:role=='hat'?.04:role=='rim'?.07:0;
    hit(S,b0+i*.5,role,v*lvl,o);}}};
  const FE_1='E5:.25 D#5 E5 B4 D5 C5 A4:.5 r:.25 C4:.25 E4 A4', FE_2='B4:.5 r:.25 E4:.25 G#4 B4 C5:.5 r:.25 E4:.25 E5 D#5';
  const FE_4='B4:.5 r:.25 E4:.25 C5 B4 A4:1 E5:.25 D#5', FE_8='B4:.5 r:.25 E4:.25 C5 B4 A4:.5 r:.25 B4:.25 C5 D5';
  const T=bars([FE_1,FE_2,FE_1,FE_4,FE_1,FE_2,FE_1,FE_8,'E5:.75 G4:.25 F5 E5 D5:.75 F4:.25 E5 D5','C5:.75 E4:.25 D5 C5 B4:.5 r:.25 E4:.25 E5 D#5',FE_1,FE_2,FE_1,'B4:.5 r:.25 E4:.25 C5 B4 A4:1.5'].join(' | '));
  const CHS=['Am','E Am','Am','E Am','Am','E Am','Am','E Am','C G','Am E','Am','E Am','Am','E Am'];
  const V={Am:[55,59,60,64],E:[56,60,62,67],C:[52,55,59,62],G:[53,57,59,64]}, ROOT={Am:33,E:28,C:36,G:31};
  // a tune time (quarter notes from the start of a pair of 6/8 bars) to eighths in the 15/8 bar
  const map=tq=>{const e=tq*2;return e>=11?e+3:e;};
  const melody=(S,bar,pair,oct=0,lvl=1,chop=false)=>{for(let k=0;k<2;k++){const tb=pair*2+k;if(!T[tb])continue;for(const [p,t,d] of T[tb]){if(p==null)continue;
      const tq=k*3+t;if(chop&&tq>=1.5&&tq<3)continue;const e=map(tq),e2=map(Math.min(6,tq+d));
      S.notes.lead.push({t:r4(bar*15+e),d:r4(Math.max(.4,(e2-e)*.92)),p:p+oct,v:J((t==0?96:82)*lvl),o:.02});}}};
  const chords=(S,bar,pair,lvl=1)=>{const ev=[];for(let k=0;k<2;k++){const cs=(CHS[pair*2+k]||'Am').split(' ');cs.forEach((c,i)=>ev.push([c,k*3+i*3/cs.length]));}
    ev.forEach(([c,tq],i)=>{let e=map(tq);if(e>0)e-=.5; // neo-soul: the change comes a sixteenth early
      const nx=i+1<ev.length?map(ev[i+1][1])-.5:15, d=nx-e;
      V[c].forEach((p,j)=>S.notes.piano.push({t:r4(bar*15+e),d:r4(d-.2),p,v:J((66-j*2)*lvl),o:j*.02}));
      if(d>4)V[c].slice(1).forEach((p,j)=>S.notes.piano.push({t:r4(bar*15+e+d-1.5),d:.6,p,v:J(46*lvl),o:j*.015}));
      const r=ROOT[c];S.notes.bass.push({t:r4(bar*15+e),d:r4(Math.max(.5,d-1.1)),p:r,v:J(100*lvl)});
      if(d>3)S.notes.bass.push({t:r4(bar*15+e+d-1),d:.45,p:r+12,v:J(66*lvl)});
      const nr=i+1<ev.length?ROOT[ev[i+1][0]]:33;S.notes.bass.push({t:r4(bar*15+e+d-.5),d:.4,p:nr-1,v:J(70*lvl)});});};
  const secs=[];
  {const S=sec('Rhodes',2);chords(S,0,0,.9);chords(S,1,1);drums(S,1,GR.light,.9);secs.push(S);}
  {const S=sec('The tune',7);for(let b=0;b<7;b++){drums(S,b,b==6?GR.fill:b%2?GR.b:GR.a);chords(S,b,b);melody(S,b,b);}hit(S,0,'crash',70);secs.push(S);}
  {const S=sec('Chopped',2);for(let b=0;b<2;b++){drums(S,b,b==1?GR.fill:GR.b);chords(S,b,b*2,1.05);melody(S,b,b*2,12,.85,true);}secs.push(S);}
  {const S=sec('The tune again',7);for(let b=0;b<7;b++){drums(S,b,b==6?GR.fill:GR.b,1.05);chords(S,b,b,1.05);melody(S,b,b,0,1.02);melody(S,b,b,12,.55);}hit(S,0,'crash',80);secs.push(S);}
  {const S=sec('End',1);drums(S,0,GR.light,.8);V.Am.forEach((p,j)=>S.notes.piano.push({t:j*.08,d:12,p,v:70-j*3}));S.notes.bass.push({t:0,d:10,p:33,v:100});S.notes.lead.push({t:2,d:6,p:PP('A5'),v:70});secs.push(S);}
  return finish(secs,{bpm:170,num:15,den:8,group:[4,4,4,3],spb:2,swing:.5,rev:.25,drumVol:.9,feel:.6,fs:'soul',
    lanes:{piano:{inst:'rhodes',vol:.55},bass:{inst:'ebassdark',vol:.42},lead:{inst:'vibsoft',vol:.6}},
    fx:{drums:{cmp:.7,flt:-.25,rev:.12},bass:{cmp:.5,flt:-.3},piano:{rev:.35,flt:-.15},lead:{rev:.35,dly:.3,dt:1.5,fb:.35}},
    label:'Für Elise, 15/8 neo-soul, public domain',worked:'fe158'});
}

// ---------- Danse Macabre, 11/8 jazz-noir in G minor, counted 3+3+3+2. Beats are eighths, 16th grid, 22 steps.
// Two 3/4 bars of the waltz fill each 11/8 bar: the last two eighths of the pair tuck into one, as quick sixteenths.
function danse(){
  const {R,J,r4}=kit(31), TR=-2;
  const K={kick:'sw_kick',snare:'sw_snare',ghost:'sw_snare',ride:'sw_ride',pedal:'sw_pedal',stir:'sw_stir',rim:'sw_rim',roll:'sw_brushroll',crash:'sw_crash'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const GR={
    ride:{ride:'x...x.x...x.x...x.x.x.',pedal:'......x.....x.....x...',kick:'o.....o.....o.....o...'},
    a:{ride:'x...x.x...x.x...x.x.x.',pedal:'......x.....x.....x...',kick:'o.....o.....o.....o...',ghost:'...g.....g.....g....g.',stir:'x.....................'},
    b:{ride:'x...x.x..xx.x...x.x.x.',pedal:'......x.....x.....x...',kick:'o.....o.....x.....o.x.',ghost:'..g..g...g...g..g.g...',snare:'..........x.........x.'},
    fill:{ride:'x...x.x...x...........',kick:'o.....o.....x.........',snare:'............xgxgxgxxXX'},
    hush:{stir:'x.....................',pedal:'......x.....x.....x...',rim:'............x.........'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*11;for(const role in pat){const s=pat[role];for(let i=0;i<22;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?104:c=='x'?86:c=='o'?52:32;
    if(role=='ride')v=(i%6==0||i==18?84:70)+(R()*8-4); if(role=='ghost'){if(R()<.3)continue;v=26+R()*12;} if(role=='stir')v=60; if(role=='pedal')v=58;
    const o=role=='ride'&&i%2==0&&i%6?.04:role=='snare'||role=='ghost'?.05:0;
    hit(S,b0+i*.5,role,v*lvl,o);}}};
  const T=bars('F5:.5 F5 F5 r B4 r | F5:.5 F5 F5 r B4 r | F5:.5 r B4 r F5 r | B4:.5 r F5 r E5 r | A5:.5 r A4 C5 A4 B4 | C5:1 B4:.5 C5 A4 C5 | B4:.5 A4 A4 C5 A4 B4 | C5:1 B4:.5 C5 A4 C5 | Bb4:.5 r Bb4 D5 Bb4 C5 | D5:1 C5:.5 D5 Bb4 D5 | C5:.5 Bb4 Bb4 D5 Bb4 C5 | D5:.5 r Bb4 D5 C5 Bb4 | A5:.5 r:1.5 E4:1 | A4:2 A4:1 | G4:2 G4:1 | F#4:2 F#4:1 | F4:2 F4:1 | E4:1 F#4 A4 | G#4 F#4 E4 | F#4:2 F#4:1 | G#4:1 r E4 | A4:2 A4:1 | G4:2 G4:1 | F#4:2 F#4:1 | F4:2 F4:1 | E4:1 A4 C5 | B4 G#4 E4 | G#4:2 F#4:1');
  const CH='Bm7b5 | Bm7b5 | Bm7b5 | E7 | Am | Am | Am | Am | Bb | Bb | Bb | Bb | Am | Am | Am7 | D7 | Dm | D7 | E7 | D7 | E7 | Am | Am7 | D7 | Dm | Am | E7 | E7'.split(' | ');
  const V={Bm7b5:[57,59,62,65],E7:[56,59,62,65],Am:[57,60,64,66],Am7:[55,60,64,67],Bb:[57,58,62,65],D7:[54,60,64,66],Dm:[53,57,60,62]};
  const RT={Bm7b5:35,E7:40,Am:33,Am7:33,Bb:34,D7:38,Dm:38}, THIRD={Bm7b5:38,E7:44,Am:36,Am7:36,Bb:38,D7:42,Dm:41};
  const map=e=>e<10?e:10+(e-10)/2; // eighths of a pair of 3/4 bars to eighths of the 11/8 bar
  // the tune on a lane: pair p of tune bars into arrangement bar b
  const tune=(S,lane,b,p,oct=0,lvl=1,shell=false)=>{for(let k=0;k<2;k++){const tb=p*2+k;if(!T[tb])continue;for(const [n,t,d] of T[tb]){if(n==null)continue;
      const e=map(k*6+t*2),e2=map(Math.min(12,k*6+(t+d)*2));
      S.notes[lane].push({t:r4(b*11+e),d:r4(Math.max(.3,(e2-e)*.9)),p:n+TR+oct,v:J((t==0?92:80)*lvl),o:.015});
      if(shell&&t==0)S.notes[lane].push({t:r4(b*11+e),d:r4(Math.max(.3,(e2-e)*.9)),p:n+TR+oct-12,v:J(60*lvl)});}}};
  // Rhodes comping: a late, short stab on each chord, and a push into the next
  const comp=(S,b,p,lvl=1)=>{for(let k=0;k<2;k++){const c=CH[(p*2+k)%CH.length],st=k?6:0;
      V[c].forEach((n,j)=>S.notes.piano.push({t:r4(b*11+st+.5),d:1.2,p:n+TR,v:J((62-j*2)*lvl),o:.02+j*.015}));
      if(R()<.6)V[c].slice(1).forEach((n,j)=>S.notes.piano.push({t:r4(b*11+st+(k?4.5:3.5)),d:.4,p:n+TR,v:J(48*lvl),o:j*.012}));}};
  // walking bass: four steps a bar, on the 3+3+3+2 groups, with a chromatic step into the next chord
  const walk=(S,b,p,lvl=1)=>{const c1=CH[(p*2)%CH.length],c2=CH[(p*2+1)%CH.length],c3=CH[(p*2+2)%CH.length];
    const nx=RT[c3]+TR, steps=[[0,RT[c1]],[3,R()<.5?THIRD[c1]:RT[c1]+7],[6,RT[c2]],[9,nx+(R()<.5?1:-1)]];
    for(const [e,n] of steps)S.notes.bass.push({t:r4(b*11+e),d:e==9?1.7:2.6,p:n+TR,v:J(e==0?100:88)*lvl|0||1});
    if(R()<.35)S.notes.bass.push({t:r4(b*11+5.5),d:.3,p:steps[1][1]+TR,v:J(50*lvl)});};
  const secs=[];
  {const S=sec('Brushes',2);drums(S,0,GR.hush,.9);drums(S,1,GR.ride);walk(S,1,7);secs.push(S);}
  {const S=sec('The fanfare',2);for(let b=0;b<2;b++){drums(S,b,b==1?GR.fill:GR.ride);tune(S,'lead',b,b,0,1.05);}
    // the tritone, stabbed on the Rhodes under the vibes
    for(let b=0;b<2;b++)for(const e of [0,6])V.Bm7b5.forEach((n,j)=>S.notes.piano.push({t:r4(b*11+e),d:.5,p:n+TR,v:J(70),o:j*.01}));
    S.notes.bass.push({t:0,d:10,p:35+TR,v:96});S.notes.bass.push({t:11,d:5,p:35+TR,v:90});S.notes.bass.push({t:17,d:4,p:40+TR,v:92});secs.push(S);}
  {const S=sec('Vibes',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.a);walk(S,b,b+2);comp(S,b,b+2);tune(S,'lead',b,b+2);}secs.push(S);}
  {const S=sec('Rhodes takes it',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.b);walk(S,b,b+6);tune(S,'piano',b,b+6,0,1,true);
    for(const e of [2,8])S.notes.lead.push({t:r4(b*11+e),d:.5,p:[69,72,76][b%3]+TR,v:J(54)});}secs.push(S);}
  {const S=sec('Vibes and Rhodes',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.b,1.05);walk(S,b,b+10,1.05);tune(S,'lead',b,b+10,0,1.05);tune(S,'piano',b,b+10,-12,.7);}secs.push(S);}
  {const S=sec('Waltz again',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.b,1.05);walk(S,b,b+6,1.05);comp(S,b,b+6,1.05);tune(S,'lead',b,b+6,12,.95);tune(S,'lead',b,b+6,0,.6);}secs.push(S);}
  {const S=sec('Midnight',2);drums(S,0,GR.hush);drums(S,1,{roll:'x.....................',rim:'............x.........'});
    S.notes.lead.push({t:0,d:1,p:77+TR,v:90},{t:3,d:1,p:71+TR,v:80},{t:11,d:1,p:77+TR,v:84},{t:14,d:4,p:71+TR,v:70});
    V.Bm7b5.forEach((n,j)=>S.notes.piano.push({t:r4(11+j*.12),d:9,p:n+TR,v:58}));S.notes.bass.push({t:0,d:9,p:35+TR,v:90},{t:11,d:10,p:31+TR,v:96});secs.push(S);}
  return finish(secs,{bpm:230,num:11,den:8,group:[3,3,3,2],spb:2,swing:.5,rev:.3,drumVol:.85,feel:.55,fs:'straight',
    lanes:{piano:{inst:'rhodessoft',vol:.55},bass:{inst:'dbpizz',vol:.55},lead:{inst:'vibsoft',vol:.62}},
    fx:{drums:{cmp:.3,rev:.25},bass:{flt:-.2},piano:{rev:.4,flt:-.15,dly:.12,dt:1.5,fb:.25},lead:{rev:.42,dly:.2,dt:.75,fb:.3}},
    label:'Danse Macabre, 11/8 jazz-noir, public domain',worked:'dm118'});
}

// ---------- Toccata in D minor, 13/8 prog-funk, counted 3+3+2+3+2. Beats are eighths, 16th grid, 26 steps.
// Each 4/4 bar of Bach fills the first eight eighths; the band answers it with a unison riff in the last five.
function toccata(){
  const {R,J,r4}=kit(41);
  const K={kick:'st_kick',snare:'st_snare',ghost:'st_snare',hat:'st_chh',open:'st_ohh',ride:'st_ride',crash:'st_crash',tom:'st_tomlo',tomh:'st_tomhi'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const GR={
    a:{kick:'X....x....x.....X..x......',snare:'............X.........X...',ghost:'..g.....g.......g.......g.',hat:'xoxoxoxoxoxoxoxoxoxoxoxoxo'},
    b:{kick:'X....x....x.....X.xx.xx...',snare:'............X.........X.X.',ghost:'..g.....g.....g.......g...',hat:'xoxoxoxoxoxo.oxoxoxoxoxoxo',open:'..........x...............'},
    riff:{kick:'X.....X.....X...X.x..xx.x.',snare:'......X.....X.....X...X...',hat:'x.x.x.x.x.x.x.x.x.x.x.x.x.'},
    fill:{kick:'X....x....x.....X.........',snare:'............X...XgXgXXX.XX',tomh:'................x.x.......',tom:'....................x.x...'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*13;for(const role in pat){const s=pat[role];for(let i=0;i<26;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?112:c=='x'?94:c=='o'?55:34;
    if(role=='kick')v*=.5; if(role=='hat')v=([0,6,12,16,22].includes(i)?90:i%2==0?74:48)+(R()*8-4); if(role=='ghost'){if(R()<.25)continue;v=30+R()*12;}
    const o=role=='snare'?.04:role=='ghost'?.03:0;
    hit(S,b0+i*.5,role,v*lvl,o);}}};
  const TF_A='A5:.25 G5 A5:2 r:.5 G5:.25 F5 E5 D5 | C#5:1 D5:2 r:1 | A4:.25 G4 A4:2 r:.5 E4:.25 F4 C#4:.5 | D4:3 r:1';
  const TF_R='D4:.25 E4 C#4 D4 E4 C#4 D4 E4 F4 G4 E4 F4 G4 E4 F4 G4 | A4:.25 Bb4 G4 A4 Bb4 G4 A4 Bb4 A4:1 r:1';
  const TF_R2='D5:.25 E5 C#5 D5 E5 C#5 D5 E5 F5 G5 E5 F5 G5 E5 F5 G5 | A5:.25 Bb5 G5 A5 Bb5 G5 A5 Bb5 A5:1 r:1';
  const T=bars([TF_A,TF_R,TF_R2,TF_A].join(' | '));
  const CH=['Dm','A7:1 Dm:3','Dm','Dm','Dm','Gm:2 A7:2','Dm','Gm:2 A7:2','Dm','A7:1 Dm:3','Dm','Dm'].map(x=>{let q=0;return x.split(' ').map(c=>{const [n,d]=c.split(':');const o=[n,q];q+=d?+d:4;return o;});});
  const RT={Dm:38,A7:33,Gm:31}, V={Dm:[57,60,62,65],A7:[55,61,64,67],Gm:[55,58,62,65]};
  const chAt=(tb,e)=>{let c=CH[tb%CH.length][0][0];for(const [n,q] of CH[tb%CH.length])if(e>=q*2)c=n;return c;};
  // the answer: bass and guitar in unison, organ stabs on top
  const ANS=[[8,'D2',.45],[9,'D3',.4],[9.5,'C3',.4],[10,'A2',.9],[11,'F2',.4],[11.5,'G2',.4],[12,'A2',.4],[12.5,'C#3',.4]];
  const answer=(S,b,lvl=1,gtr=true)=>{for(const [e,n,d] of ANS){if([8,10,12].includes(e))S.notes.bass.push({t:r4(b*13+e),d,p:PP(n),v:J(84*lvl)});
      if(gtr)S.notes.piano.push({t:r4(b*13+e),d:d*.7,p:PP(n)+24,v:J((e%1?80:96)*lvl)});}
    for(const [e,d] of [[8,.4],[10,.8]])V.Dm.forEach((n,j)=>S.notes.lead.push({t:r4(b*13+e),d,p:n+12,v:J(78*lvl),o:j*.008}));};
  const groove=(S,b,tb,lvl=1)=>{for(const [e,f,d] of [[0,'R',1.3],[1.5,'x',.2],[2,'O',.4],[3,'R',.4],[4,'R',1.3],[5.5,'x',.2],[6,'5',.4],[7,'O',.4],[7.5,'R',.4]]){
      const c=chAt(tb,e),r=RT[c];if(f=='x'){S.notes.bass.push({t:r4(b*13+e),d,p:r,v:J(44*lvl)});continue;}
      S.notes.bass.push({t:r4(b*13+e),d,p:f=='O'?r+12:f=='5'?r+7:r,v:J((e%3==0?104:90)*lvl)});}};
  // funk guitar chops under the tune: short chord scratches on the off sixteenths
  const chops=(S,b,tb,lvl=1)=>{for(const e of [.5,2.5,3.5,5,6.5]){const c=chAt(tb,e);V[c].slice(1).forEach((n,j)=>S.notes.piano.push({t:r4(b*13+e),d:.2,p:n+12,v:J((e%1?70:84)*lvl),o:j*.006}));}};
  const tune=(S,b,tb,oct=0,lvl=1)=>{for(const [n,t,d] of T[tb]){if(n==null)continue;S.notes.lead.push({t:r4(b*13+t*2),d:r4(Math.max(.2,d*2*.92)),p:n+oct,v:J((t==0?104:90)*lvl)});}};
  const secs=[];
  {const S=sec('Riff',2);for(let b=0;b<2;b++){drums(S,b,b==0?{hat:'x.x.x.x.x.x.x.x.x.x.x.x.x.'}:GR.riff,.9);groove(S,b,0,.9);answer(S,b,.9,b==1);}secs.push(S);}
  {const S=sec('Bach',12);for(let b=0;b<12;b++){drums(S,b,b==11?GR.fill:b%4==3?GR.b:GR.a);groove(S,b,b);chops(S,b,b);tune(S,b,b);answer(S,b);}hit(S,0,'crash',100);hit(S,4*13,'crash',90);hit(S,8*13,'crash',95);secs.push(S);}
  {const S=sec('Prog break',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.riff,1.05);groove(S,b,b,1.05);answer(S,b,1.05);
    const c=['Dm','Gm','Dm','A7'][b];V[c].forEach((n,j)=>S.notes.lead.push({t:r4(b*13+j*.06),d:7.5,p:n,v:J(66)}));}hit(S,0,'crash',100);secs.push(S);}
  {const S=sec('Bach again',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.b,1.08);groove(S,b,b,1.05);chops(S,b,b,1.05);tune(S,b,b,0,1.05);tune(S,b,b,-12,.75);answer(S,b,1.05);}hit(S,0,'crash',105);secs.push(S);}
  {const S=sec('End',1);hit(S,0,'kick',112);hit(S,0,'crash',110);hit(S,0,'snare',96);
    S.notes.lead.push({t:0,d:.25,p:PP('A5'),v:104},{t:.5,d:.25,p:PP('G5'),v:96},{t:1,d:6,p:PP('A5'),v:100});V.Dm.forEach((n,j)=>S.notes.lead.push({t:1,d:6,p:n,v:80}));
    S.notes.bass.push({t:0,d:7,p:26,v:112});S.notes.piano.push({t:0,d:.3,p:PP('D4'),v:100});secs.push(S);}
  return finish(secs,{bpm:264,num:13,den:8,group:[3,3,2,3,2],spb:2,swing:.5,rev:.2,drumVol:.7,feel:.45,fs:'straight',
    lanes:{piano:{inst:'funkgtr',vol:.6},bass:{inst:'ebass',vol:.14},lead:{inst:'rockorg2',vol:.65}},
    fx:{drums:{cmp:.6,rev:.12},bass:{cmp:.6,flt:-.35},piano:{rev:.12,flt:-.05},lead:{rev:.3,dly:.12,dt:.75,fb:.2}},
    label:'Toccata in D minor, 13/8 prog-funk, public domain',worked:'tf138'});
}

// ---------- Greensleeves, 7/4 modal jazz in A Dorian, counted 3+4. Beats are quarters, swung eighths.
// Two 3/4 bars of the tune fill each 7/4 bar, the second one held a beat longer. Archtop guitar in octaves
// plays the tune, the Rhodes comps, then takes a solo over a Dorian vamp.
function greensleeves(){
  const {R,J,r4}=kit(53);
  const K={kick:'rm_kick',snare:'rm_snare',ghost:'rm_snare',ride:'rm_ride',bell:'rm_bell',pedal:'rm_pedal',crash:'rm_crash',rim:'rm_xstick'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const GR={
    a:{ride:'x.xxx.x.xxx.xx',pedal:'..x.....x...x.',kick:'o.....o.......'},
    b:{ride:'x.xxx.x.xxx.xx',pedal:'..x.....x...x.',kick:'o.....o....o..',ghost:'...g.g...g..g.'},
    fill:{ride:'x.xxx.x.......',kick:'o.....o.....x.',snare:'.......gxgxxXX'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*7;for(const role in pat){const s=pat[role];for(let i=0;i<14;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?100:c=='x'?84:c=='o'?50:30;
    if(role=='ride')v=(i%2==0?(i==0||i==6?88:76):60)+(R()*8-4); if(role=='ghost'){if(R()<.3)continue;v=26+R()*14;} if(role=='pedal')v=60;
    // random snare and kick comping, like a jazz drummer talking back
    hit(S,b0+i*.5,role,v*lvl,role=='ride'&&i%2?.03:0);}
    if(pat!==GR.fill)for(let i=1;i<14;i+=2)if(R()<.12)hit(S,b0+i*.5,R()<.7?'ghost':'kick',R()<.7?34:48);}};
  const T=bars('C5:2 D5:1 | E5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:2 A4:1 | C5:2 D5:1 | E5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | r:3 | G5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:3 | G5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | r:3');
  const CH='Am9 | D13 | G13 | Em9 | Am9 | Fmaj7 | E7 | E7 | Am9 | D13 | G13 | Em9 | Am9 | E7 | Am9 | D13 | Cmaj9 | D13 | G13 | Em9 | Am9 | Fmaj7 | E7 | E7 | Cmaj9 | D13 | G13 | Em9 | Am9 | E7 | Am9 | D13'.split(' | ');
  const V={Am9:[55,59,60,64],D13:[54,59,60,64],G13:[53,57,59,64],Em9:[54,55,59,62],Fmaj7:[52,57,59,64],E7:[56,60,62,67],Cmaj9:[52,55,59,62]};
  const RT={Am9:33,D13:38,G13:31,Em9:28,Fmaj7:29,E7:28,Cmaj9:36}, CT={Am9:[0,3,7,10],D13:[0,4,7,10],G13:[0,4,7,10],Em9:[0,3,7,10],Fmaj7:[0,4,7,11],E7:[0,4,7,10],Cmaj9:[0,4,7,11]};
  const DOR=[9,11,0,2,4,6,7];
  const chOf=(p,k)=>CH[(p*2+k)%CH.length];
  const tune=(S,b,p,lvl=1)=>{for(let k=0;k<2;k++){const tb=p*2+k;if(!T[tb])continue;const b_=T[tb];b_.forEach(([n,t,d],i)=>{if(n==null)return;
      const dd=k==1&&i==b_.length-1?d+1:d, t0=b*7+k*3+t;
      S.notes.lead.push({t:r4(t0),d:r4(dd*.92),p:n,v:J(t==0?96:86)*lvl|0,o:.02});S.notes.lead.push({t:r4(t0),d:r4(dd*.92),p:n-12,v:J(t==0?78:70)*lvl|0,o:.025});});}};
  const comp=(S,b,cs,lvl=1)=>{cs.forEach((c,k)=>{const st=k?3:0,len=k?4:3;const hits=R()<.5?[[st,.6],[st+1.5,.4]]:[[st+.5,.5],[st+(len-1)+.5,.4]];
      for(const [t,d] of hits)V[c].forEach((n,j)=>S.notes.piano.push({t:r4(b*7+t),d,p:n,v:J(64*lvl),o:j*.012}));});};
  const walk=(S,b,cs,next,lvl=1)=>{const out=[];cs.forEach((c,k)=>{const n=k?4:3,r=RT[c];for(let i=0;i<n;i++){let p;
      if(i==0)p=r;else if(i==n-1){const nr=RT[k?next:cs[1]];p=nr+(R()<.5?1:-1);}else{const ct=CT[c][1+Math.floor(R()*3)];p=r+ct;if(p>50)p-=12;}
      out.push({t:r4(b*7+(k?3:0)+i),d:.9,p,v:J(i==0?98:86)*lvl|0});}});S.notes.bass.push(...out);};
  // the Rhodes solo over the vamp: phrases in A Dorian, swung eighths, landing on chord tones, with space to breathe
  const scale=[];for(let p=57;p<=84;p++)if(DOR.includes(p%12))scale.push(p);
  const solo=(S,b,c,phr)=>{let t=phr%2?.5+Math.floor(R()*2):1, i=scale.indexOf(64+(phr%3)*2)>=0?scale.indexOf(64+(phr%3)*2):6, dir=phr%2?-1:1;
    const end=phr%2?5.5:6.5, ct=CT[c].map(x=>(RT[c]+x)%12);
    while(t<end){const p=scale[Math.max(0,Math.min(scale.length-1,i))];const last=t+.5>=end;
      S.notes.piano.push({t:r4(b*7+t),d:last?1.2:.42,p,v:J(t%1?66:84),o:t%1?.03:0});
      if(phr==2&&t==2.5){S.notes.piano.push({t:r4(b*7+3),d:.33,p:p+2,v:J(70)},{t:r4(b*7+3.33),d:.33,p,v:J(64)},{t:r4(b*7+3.66),d:.33,p:p-1,v:J(66)});t=4;i-=1;continue;}
      i+=dir*(R()<.55?1:2);if(R()<.18)dir=-dir;if(i>scale.length-3)dir=-1;if(i<3)dir=1;t+=.5;
      if(last&&!ct.includes(p%12)){S.notes.piano.pop();let q=p;while(!ct.includes(q%12))q--;S.notes.piano.push({t:r4(b*7+t-.5),d:1.2,p:q,v:J(80)});}}
    // guitar shells comp under the solo
    for(const t of [0,3.5])V[c].slice(1).forEach((n,j)=>S.notes.lead.push({t:r4(b*7+t),d:.5,p:n-12,v:J(52),o:j*.01}));};
  const secs=[];
  const VAMP=['Am9','D13'];
  {const S=sec('Vamp',2);for(let b=0;b<2;b++){drums(S,b,b?GR.b:GR.a,.9);walk(S,b,[VAMP[b],VAMP[b]],'Am9',.9);comp(S,b,[VAMP[b],VAMP[b]],.9);}secs.push(S);}
  {const S=sec('The tune',8);for(let b=0;b<8;b++){const cs=[chOf(b,0),chOf(b,1)];drums(S,b,b==7?GR.fill:GR.a);walk(S,b,cs,chOf(b+1,0));comp(S,b,cs);tune(S,b,b);}hit(S,0,'crash',80);secs.push(S);}
  {const S=sec('The chorus',8);for(let b=0;b<8;b++){const cs=[chOf(b+8,0),chOf(b+8,1)];drums(S,b,b==7?GR.fill:GR.b,1.04);walk(S,b,cs,chOf(b+9,0),1.04);comp(S,b,cs,1.04);tune(S,b,b+8,1.04);}hit(S,0,'crash',85);secs.push(S);}
  {const S=sec('Rhodes solo',8);for(let b=0;b<8;b++){const c=VAMP[b%2];drums(S,b,b==7?GR.fill:GR.b,1.06);walk(S,b,[c,c],VAMP[(b+1)%2],1.04);solo(S,b,c,b);}hit(S,0,'crash',80);secs.push(S);}
  {const S=sec('Out',4);for(let b=0;b<4;b++){const cs=[chOf(b+8,0),chOf(b+8,1)];drums(S,b,b==3?GR.fill:GR.b);walk(S,b,cs,chOf(b+9,0));comp(S,b,cs);tune(S,b,b+8);}secs.push(S);}
  {const S=sec('End',1);hit(S,0,'crash',80);hit(S,0,'kick',70);[57,60,64,66,71].forEach((n,j)=>S.notes.piano.push({t:j*.1,d:6,p:n,v:66}));S.notes.bass.push({t:0,d:6,p:33,v:96});
    S.notes.lead.push({t:0,d:5,p:69,v:84},{t:0,d:5,p:57,v:70});secs.push(S);}
  return finish(secs,{bpm:152,num:7,den:4,group:[3,4],spb:2,swing:.62,rev:.28,drumVol:.85,feel:.55,fs:'straight',
    lanes:{piano:{inst:'rhodes',vol:.55},bass:{inst:'dbpizz',vol:.55},lead:{inst:'jazzgtr',vol:.6}},
    fx:{drums:{cmp:.3,rev:.2},bass:{flt:-.15},piano:{rev:.32,flt:-.1},lead:{rev:.25,flt:-.1}},
    label:'Greensleeves, 7/4 modal jazz, public domain',worked:'gs74'});
}

// ---------- Ode to Joy, 9/8 Balkan, counted 2+2+2+3, in D Hijaz (D Eb F# G A Bb C): every E of the tune
// becomes Eb, and the A chords become Eb. Beats are eighths, 16th grid, 18 steps. Each 4/4 bar of the tune
// takes the bar, its last beat stretched to three eighths.
function ode(){
  const {R,J,r4}=kit(67);
  const K={kick:'st_kick',rim:'st_xstick',snare:'st_snare',darb:'wd_darbuka',darb2:'wd_darb2',frame:'wd_frame',tamb:'tamb',crash:'st_crash'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const GR={
    perc:{darb:'x...x...x...x.....',darb2:'..o...o...o...o.o.',frame:'o.o.o.o.o.o.o.o.o.'},
    a:{kick:'X...x...x...X.....',rim:'..x...x...x...x.x.',darb:'x...x...x...x.....',darb2:'.o.o.o.o.o.o.o.ooo',tamb:'x.x.x.x.x.x.x.x.x.'},
    b:{kick:'X...x...x...X...x.',snare:'..x...x...x...x.x.',darb:'x.x.x.x.x.x.x.x...',darb2:'.o.o.o.o.o.o.o.o.o',tamb:'xxx.xxx.xxx.xxxxx.'},
    fill:{kick:'X...x...x.........',snare:'..x...x...x.xgxgXX',darb:'x...x...x...xxxxxx'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*9;for(const role in pat){const s=pat[role];for(let i=0;i<18;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?104:c=='x'?88:c=='o'?54:34;
    if(role=='kick')v*=.55; if(role=='tamb')v=[0,4,8,12].includes(i)?62:42; if(role=='frame')v=46;
    hit(S,b0+i*.5,role,v*lvl,role=='darb2'?.01:0);}}};
  const HJ=[2,3,6,7,9,10,0], sc=[];for(let p=50;p<=88;p++)if(HJ.includes(p%12))sc.push(p);
  const hj=p=>p%12==4?p-1:p; // E to Eb
  const T=bars('F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | F#4:1.5 E4:.5 E4:2 | F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2 | E4:1 E4 F#4 D4 | E4:1 F#4:.5 G4 F#4:1 D4 | E4:1 F#4:.5 G4 F#4:1 E4 | D4:1 E4 A3:2 | F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2');
  const CH='D | Eb | D | Eb | D | Eb | D | Eb:2 D:2 | Eb:2 D:2 | Eb:2 D:2 | Eb | D:2 Eb:2 | D | Eb | D | Eb:2 D:2'.split(' | ').map(x=>{let q=0;return x.split(' ').map(c=>{const [n,d]=c.split(':');const o=[n,q];q+=d?+d:4;return o;});});
  const V={D:[62,66,69],Eb:[63,67,70],Gm:[62,67,70],Cm:[60,63,67]}, RT={D:38,Eb:39,Gm:43,Cm:36};
  const map=e=>e<6?e:6+(e-6)*1.5; // eighths of a 4/4 bar to the 2+2+2+3 bar
  const chAt=(tb,e)=>{let c='D';for(const [n,q] of CH[tb%16])if(e>=map(q*2))c=n;return c;};
  // the clarinet: legato and on the beat, full length, steady and strong, with a mordent now and then on a long note
  // Notes are slurred (lg): each one skips its sample's attack and overlaps the last, so the line sings
  let prevP=null;
  const tune=(S,b,tb,oct=12,lvl=1,lane='lead',orn=true)=>{if(tb%4==0)prevP=null;for(const [n0,t,d] of T[tb]){if(n0==null)continue;const n=hj(n0)+oct,e=map(t*2),e2=map((t+d)*2),len=e2-e;
      const v=J(([0,2,4,6].includes(e)?102:96)*lvl,2), slur=lane=='lead'&&prevP!=null&&prevP!=n, L=x=>slur?Object.assign(x,{lg:1}):x;prevP=n;
      if(orn&&len>=3&&R()<.35){const up=sc[sc.indexOf(n)+1]||n+1;S.notes[lane].push(L({t:r4(b*9+e),d:.3,p:n,v}),{t:r4(b*9+e+.25),d:.3,p:up,v:v-6,lg:1},{t:r4(b*9+e+.5),d:r4(len-.3),p:n,v,lg:1});}
      else S.notes[lane].push(L({t:r4(b*9+e),d:r4(len+(lane=='lead'?.2:-.05)),p:n,v}));}};
  // oom-pah: bass on each group, accordion chord on the off-beats
  const oompah=(S,b,tb,lvl=1,acc=true)=>{for(const [e,pah] of [[0,1],[2,3],[4,5],[6,7.5]]){const c=chAt(tb,e),r=RT[c];
      S.notes.bass.push({t:r4(b*9+e),d:.8,p:e==4?r+7-12:r,v:J((e==0?100:88)*lvl)});
      if(acc)V[c].forEach((n,j)=>S.notes.piano.push({t:r4(b*9+pah),d:.6,p:n,v:J(74*lvl),o:j*.005}));}};
  // the solo: it starts in eighths and takes off into sixteenths, runs, arpeggios and sequences in Hijaz,
  // leaning on the Eb-F# step, and ends each eight bars on a trill
  const solo=(S,b)=>{const at=(t,p,d,v)=>S.notes.lead.push(Object.assign({t:r4(b*9+t),d:d+.1,p,v:J(v,3)},t>0?{lg:1}:{}));const ix=p=>{let i=sc.indexOf(p);while(i<0){p--;i=sc.indexOf(p);}return i;};
    const acc=t=>[0,2,4,6].includes(t)?124:t%1?112:118;
    if(b==0){[[0,74],[1,75],[2,78],[3,79],[4,81],[5,82],[6,84],[7,86],[7.5,87],[8,86],[8.5,84]].forEach(([t,p])=>at(t,p,t%1?.22:.45,acc(t)));return;}
    let i=ix([74,78,81,86,79,84,90,74][b%8]),dir=b%2?-1:1,t=0;const top=ix(91),bot=ix(62);
    const shape=['run','arp','seq','run','turn','arp','seq','trill'][b%8];
    while(t<9-1e-6){let p=sc[i];
      if(shape=='trill'&&t>=4.5){p=(Math.round(t*4)%2)?sc[ix(86)+1]:86;at(t,p,.15,116);t+=.25;continue;}
      at(t,p,.2,acc(t));
      if(shape=='run')i+=dir;
      else if(shape=='arp')i+=dir*2;
      else if(shape=='seq'){const k=Math.round(t*4)%4;i+=k==3?-dir*2:dir;}
      else if(shape=='turn'){const k=Math.round(t*4)%4;i+=[1,-1,-1,1][k]*dir+(k==3?dir:0);}
      else i+=dir;
      if(i>=top){i=top;dir=-1;} if(i<=bot){i=bot;dir=1;}
      t+=.25;}};
  const secs=[];
  {const S=sec('Darbuka',2);drums(S,0,GR.perc,.9);drums(S,1,GR.a);oompah(S,1,0,.9);secs.push(S);}
  {const S=sec('The tune',16);for(let b=0;b<16;b++){drums(S,b,b==15?GR.fill:b%8==7?GR.b:GR.a);oompah(S,b,b);tune(S,b,b);}hit(S,0,'crash',90);hit(S,8*9,'crash',85);secs.push(S);}
  {const S=sec('Clarinet runs',8);for(let b=0;b<8;b++){drums(S,b,b==7?GR.fill:GR.b,.85);oompah(S,b,b%2?1:0,.85);solo(S,b);}hit(S,0,'crash',90);secs.push(S);}
  {const S=sec('All together',8);for(let b=0;b<8;b++){drums(S,b,b==7?GR.fill:GR.b,1.08);oompah(S,b,b+8,1.05,false);tune(S,b,b+8,12,1.05);tune(S,b,b+8,0,.85,'piano',false);}hit(S,0,'crash',100);secs.push(S);}
  {const S=sec('Hey!',1);hit(S,0,'kick',100);hit(S,0,'crash',110);hit(S,0,'darb',100);hit(S,2,'snare',90);hit(S,2,'kick',90);
    S.notes.lead.push({t:0,d:.2,p:74,v:96},{t:.25,d:.2,p:75,v:88},{t:.5,d:1.2,p:74,v:100},{t:2,d:4,p:86,v:100});
    V.D.forEach(n=>S.notes.piano.push({t:2,d:4,p:n,v:92}));S.notes.bass.push({t:0,d:.8,p:38,v:100},{t:2,d:3,p:26,v:104});secs.push(S);}
  return finish(secs,{bpm:320,num:9,den:8,group:[2,2,2,3],spb:2,swing:.5,rev:.22,drumVol:.6,feel:.25,fs:'straight',
    lanes:{piano:{inst:'gmaccord',vol:.6},bass:{inst:'dbpizz',vol:.2},lead:{inst:'clarinet',vol:.95}},
    fx:{drums:{cmp:.45,rev:.15},bass:{flt:-.2},piano:{rev:.2},lead:{rev:.28,dly:.08,dt:.75,fb:.12,cmp:.4}},
    label:'Ode to Joy, 9/8 Balkan, public domain',worked:'oj98'});
}

// ---------- Flight of the Bumblebee, drum and bass in 11/8 (3+3+3+2) at 320 eighths a minute (DnB's 160).
// Each 4/4 bar of the violin's buzzing line fills eight eighths, then it trills for the last three.
function bumblebee(){
  const {R,J,r4}=kit(79);
  const K={kick:'lf_kick',snare:'st_snare',ghost:'lf_snare',hat:'lf_chh',open:'lf_ohh',ride:'rm_ride',crash:'rm_crash',tom:'rm_tomlo',tomh:'rm_tomhi'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const GR={
    ride:{ride:'x.x.x.x.x.x.x.x.x.x.x.',kick:'X.....................'},
    a:{kick:'X.........X.......X...',snare:'......X.......X.......',ghost:'...g.....g..g....g..g.',hat:'xoxoxoxoxoxoxoxoxoxoxo'},
    b:{kick:'X.........X..x....X.x.',snare:'......X.......X......g',ghost:'..g..g...g..g..g.g....',hat:'xoxoxoxoxoxoxoxoxoxoxo',open:'..........x...........'},
    half:{kick:'X.....................',snare:'............X.........',hat:'x...x...x...x...x...x.'},
    fill:{kick:'X.........X...........',snare:'......X.....XgXgXXXXXX',tomh:'..............x.x.....',tom:'..................x.x.'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*11;for(const role in pat){const s=pat[role];for(let i=0;i<22;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?112:c=='x'?94:c=='o'?52:34;
    if(role=='kick')v*=.6; if(role=='hat')v=(i%2==0?(i%6==0?80:70):44)+(R()*8-4); if(role=='ride')v=i%6==0?80:64; if(role=='ghost'){if(R()<.3)continue;v=30+R()*14;}
    hit(S,b0+i*.5,role,v*lvl,role=='snare'?.02:0);}}};
  const BB_T='A4:.25 A#4 A4 G#4 A4 A#4 A4 G#4';
  const T=bars(['E6:.25 D#6 D6 C#6 D6 C#6 C6 B5 C6 B5 A#5 A5 G#5 G5 F#5 F5','E5:.25 D#5 D5 C#5 D5 C#5 C5 B4 C5 B4 A#4 A4 G#4 G4 F#4 F4',
    'E4:.25 F4 E4 D#4 E4 F4 E4 D#4 E4 F4 E4 D#4 E4 F4 E4 D#4',BB_T+' A4 A#4 A4 G#4 G4 C5 B4 A#4',BB_T+' A4 A#4 B4 C5 C#5 D5 D#5 E5',
    'D5:.25 D#5 D5 C#5 D5 D#5 D5 C#5 D5 D#5 D5 C#5 C5 F5 E5 D#5','D5:.25 D#5 D5 C#5 C5 F5 E5 D#5 D5 C#5 C5 B4 A#4 A4 G#4 G4','A4:1 r:1 A3:1 r:1'].join(' | '));
  const CH=['E7','E7','E7','Am','Am E7','Dm','Dm E7','Am'];
  const V={E7:[56,59,62,64],Am:[57,60,64,67],Dm:[57,60,62,65]}, RT={E7:28,Am:33,Dm:26};
  const tune=(S,b,tb,oct=0,lvl=1)=>{let first=true,last=null;for(const [n,t,d] of T[tb]){if(n==null)continue;const p=n+oct;
      S.notes.lead.push(Object.assign({t:r4(b*11+t*2),d:r4(d*2+.08),p,v:J(((t*4)%4==0?104:92)*lvl,3)},first?{}:{lg:1}));first=false;last=p;}
    // the buzz: a trill on the last note through the last three eighths
    if(tb<7)for(let i=0;i<6;i++)S.notes.lead.push({t:r4(b*11+8+i*.5),d:.58,p:i%2?last+1:last,v:J((i==0?96:86)*lvl,3),lg:1});};
  const pad=(S,b,tb,lvl=1)=>{const cs=CH[tb].split(' ');cs.forEach((c,k)=>V[c].forEach((n,j)=>S.notes.piano.push({t:r4(b*11+k*4+j*.05),d:cs.length>1&&!k?3.8:(11-k*4)-.2,p:n,v:J(52*lvl),o:j*.01})));};
  const sub=(S,b,tb,lvl=1,busy=false)=>{const cs=CH[tb].split(' ');cs.forEach((c,k)=>{const r=RT[c]+12;
      S.notes.bass.push({t:r4(b*11+k*4),d:cs.length>1?3.6:4.6,p:r,v:J(100*lvl)});
      if(cs.length==1){S.notes.bass.push({t:r4(b*11+5),d:2.6,p:r,v:J(92*lvl)});S.notes.bass.push({t:r4(b*11+9),d:1.8,p:busy?r+12:r,v:J(90*lvl)});}});};
  const secs=[];
  {const S=sec('Hive',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:b>=2?GR.ride:{},.9);pad(S,b,b%2?3:0,.9);if(b>=2)sub(S,b,b%2?3:0,.8);}
    S.notes.lead.push({t:2*11,d:10,p:76,v:70},{t:3*11,d:8,p:75,v:76,lg:1});secs.push(S);}
  {const S=sec('Drop',8);for(let b=0;b<8;b++){drums(S,b,b==7?GR.fill:GR.a);sub(S,b,b);pad(S,b,b,.8);tune(S,b,b);}hit(S,0,'crash',110);secs.push(S);}
  {const S=sec('Swarm',8);for(let b=0;b<8;b++){drums(S,b,b==7?GR.fill:GR.b,1.05);sub(S,b,b,1.05,true);pad(S,b,b,.8);tune(S,b,b,0,1.05);}hit(S,0,'crash',110);hit(S,4*11,'crash',95);secs.push(S);}
  {const S=sec('Halftime',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.half,.95);pad(S,b,[0,3,5,6][b]);sub(S,b,[0,3,5,6][b],.9);
      [[76,75],[74,73],[74,75],[76,64]][b].forEach((p,k)=>S.notes.lead.push(Object.assign({t:r4(b*11+k*5.5),d:5.4,p,v:J(86)},k||b?{lg:1}:{})));}secs.push(S);}
  {const S=sec('Drop again',8);for(let b=0;b<8;b++){drums(S,b,b==7?GR.fill:GR.b,1.08);sub(S,b,b,1.05,true);pad(S,b,b,.85);tune(S,b,b,0,1.08);}hit(S,0,'crash',112);secs.push(S);}
  {const S=sec('End',1);hit(S,0,'kick',100);hit(S,0,'crash',112);hit(S,0,'snare',100);S.notes.bass.push({t:0,d:6,p:33,v:104});V.Am.forEach(n=>S.notes.piano.push({t:0,d:8,p:n,v:64}));
    for(let i=0;i<8;i++)S.notes.lead.push(Object.assign({t:i*.5,d:.58,p:81-i,v:J(96)},i?{lg:1}:{}));S.notes.lead.push({t:4,d:4,p:69,v:96,lg:1});secs.push(S);}
  return finish(secs,{bpm:320,num:11,den:8,group:[3,3,3,2],spb:2,swing:.5,rev:.22,drumVol:.6,feel:.3,fs:'straight',
    lanes:{piano:{inst:'rhodesdark',vol:.55},bass:{inst:'sub',vol:.35},lead:{inst:'violin',vol:.85}},
    fx:{drums:{cmp:.75,rev:.12},bass:{cmp:.3},piano:{rev:.5,flt:-.3,dly:.2,dt:1.5,fb:.3},lead:{rev:.3,dly:.12,dt:.75,fb:.15,cmp:.4}},
    label:'Flight of the Bumblebee, 11/8 drum and bass, public domain',worked:'bb118'});
}

// ---------- Habanera from Carmen, 7/8 tango-funk (3+2+2) in D minor, 230 eighths a minute. Each 4/4 bar of the
// aria takes the bar, its last beat squeezed to an eighth; the bass keeps the habanera rhythm under it all.
function habanera(){
  const {R,J,r4}=kit(83), TR=-7;
  const K={kick:'st_kick',snare:'st_snare',ghost:'st_snare',hat:'st_chh',open:'st_ohh',rim:'st_xstick',crash:'st_crash',tom:'st_tomlo'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const GR={
    a:{kick:'X..x..x.......',snare:'......X.......',ghost:'..g......g..g.',hat:'xoxoxoxoxoxoxo',rim:'..........x...'},
    b:{kick:'X..x..x...x...',snare:'......X.....X.',ghost:'..g..g...g....',hat:'xoxoxoxoxoxoxo',open:'.........x....'},
    marc:{rim:'x.....x...x...',kick:'X.............'},
    fill:{kick:'X..x..........',snare:'......X.XgXgXX',tom:'........x.x...'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*7;for(const role in pat){const s=pat[role];for(let i=0;i<14;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?110:c=='x'?92:c=='o'?52:32;
    if(role=='kick')v*=.6; if(role=='hat')v=(i%2==0?([0,6,10].includes(i)?82:70):44)+(R()*8-4); if(role=='ghost'){if(R()<.25)continue;v=28+R()*12;}
    hit(S,b0+i*.5,role,v*lvl,role=='snare'?.03:0);}}};
  const T=bars('r:2 A5:1 G#5 | G5:.6667 G5:.6667 G5:.6666 F#5:1 F5 | E5:1 E5:.5 E5 D#5:1 D5 | C5:.3333 D5:.3333 C5:.3334 B4:.5 C5 D5:1 C5 | B4:2 A5:1 G#5 | G5:.6667 G5:.6667 G5:.6666 F#5:1 F5 | E5:1 E5:.5 E5 D#5:1 D5 | C5:.3333 D5:.3333 C5:.3334 B4:.5 C5 D5:1 C5 | B4:2 C5:.5 B4 G#4:1 | A4:4');
  const CH=['Am','Am','E7','Am','E7','Am','E7','Am','E7','Am'];
  const V={Am:[60,64,67,69],E7:[59,62,64,68]}, RT={Am:45,E7:40};
  const map=e=>e<6?e:6+(e-6)/2;
  const tune=(S,b,tb,oct=0,lvl=1)=>{let prev=null;for(const [n,t,d] of T[tb]){if(n==null){prev=null;continue;}const e=map(t*2),e2=map(Math.min(8,(t+d)*2)),p=n+TR+oct;
      S.notes.lead.push(Object.assign({t:r4(b*7+e),d:r4((e2-e)+.06),p,v:J((t%1==0?100:90)*lvl,3)},prev!=null&&prev!=p?{lg:1}:{}));prev=p;}};
  // the habanera in the bass: dotted eighth, sixteenth, two eighths, folded into 3+2+2
  const bass=(S,b,tb,lvl=1)=>{const r=RT[CH[tb%10]]+TR+12;for(const [e,o,d] of [[0,0,1.3],[1.5,0,.4],[3,7,.8],[5,12,.8],[6,7,.4]])S.notes.bass.push({t:r4(b*7+e),d,p:r+o-12,v:J((e==0?100:88)*lvl)});};
  // the accordion, marcato: short chords on each group, with a push into the next bar
  const acc=(S,b,tb,lvl=1,push=true)=>{const c=CH[tb%10];for(const [e,d,v] of [[0,.4,84],[3,.35,74],[5,.35,74]].concat(push?[[6.5,.3,66]]:[]))V[c].forEach((n,j)=>S.notes.piano.push({t:r4(b*7+e),d,p:n+TR,v:J(v*lvl),o:j*.006}));};
  const secs=[];
  {const S=sec('Bandoneon',2);for(let b=0;b<2;b++){drums(S,b,b?GR.marc:{},.9);acc(S,b,0,.95,b==1);if(b)bass(S,b,0,.9);}secs.push(S);}
  {const S=sec('The aria',10);for(let b=0;b<10;b++){drums(S,b,b==9?GR.fill:GR.a);bass(S,b,b);acc(S,b,b);tune(S,b,b);}hit(S,0,'crash',90);secs.push(S);}
  {const S=sec('Again, funkier',10);for(let b=0;b<10;b++){drums(S,b,b==9?GR.fill:GR.b,1.05);bass(S,b,b,1.05);acc(S,b,b,1.05);tune(S,b,b,b>=4?12:0,1.05);}hit(S,0,'crash',100);secs.push(S);}
  {const S=sec('Tango break',4);for(let b=0;b<4;b++){drums(S,b,b==3?GR.fill:GR.b,.95);bass(S,b,b%2?2:0);acc(S,b,b%2?2:0,1.05,false);
      S.notes.lead.push(Object.assign({t:r4(b*7),d:3,p:[74,73,72,73][b],v:J(90)},b?{lg:1}:{}),{t:r4(b*7+3),d:3.9,p:[73,72,71,69][b],v:J(84),lg:1});}secs.push(S);}
  {const S=sec('Last verse',6);for(let b=0;b<6;b++){drums(S,b,b==5?GR.fill:GR.b,1.08);bass(S,b,b+4,1.05);acc(S,b,b+4,1.05);tune(S,b,b+4,0,1.08);}hit(S,0,'crash',100);secs.push(S);}
  {const S=sec('End',1);hit(S,0,'kick',100);hit(S,0,'crash',100);hit(S,3,'snare',100);hit(S,3,'kick',90);V.Am.forEach(n=>S.notes.piano.push({t:3,d:3,p:n+TR,v:96}));
    S.notes.bass.push({t:0,d:.4,p:33+TR+12,v:100},{t:3,d:3,p:33+TR,v:104});S.notes.lead.push({t:0,d:.5,p:69+TR+12,v:96},{t:3,d:3,p:57+TR+12,v:100});secs.push(S);}
  return finish(secs,{bpm:230,num:7,den:8,group:[3,2,2],spb:2,swing:.5,rev:.22,drumVol:.65,feel:.35,fs:'straight',
    lanes:{piano:{inst:'gmaccord',vol:.8},bass:{inst:'ebass',vol:.16},lead:{inst:'gmviolin',vol:.85}},
    fx:{drums:{cmp:.6,rev:.1},bass:{cmp:.5,flt:-.2},piano:{rev:.18},lead:{rev:.3,dly:.1,dt:.75,fb:.12,cmp:.35}},
    label:'Habanera from Carmen, 7/8 tango-funk, public domain',worked:'hb78'});
}

// ---------- Moonlight Sonata (first movement), 5/4 trip-hop in C# minor at 90, played like a pianist with a band: Beethoven's
// triplet arpeggios on the hushed Salamander grand through all five beats, the tune in octaves on the open grand, the fifth
// beat a breath; double bass and a dry, lazy kit. The grand has velocity layers, so the touch sets the tone.
function moonlight(){
  const {R,J,r4}=kit(89);
  const K={kick:'rm_kick',snare:'rm_snare',ghost:'rm_snare',hat:'rm_chh',open:'rm_ohh',rim:'rm_xstick',ride:'rm_ride',crash:'rm_crash'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  // 15 triplet steps a bar (spb 3)
  const GR={
    a:{kick:'X....x..x.....x',snare:'...X.....X.....',ghost:'.......g.....g.',hat:'x.xx.xx.xx.xx.x'},
    b:{kick:'X....x..x...xx.',snare:'...X.....X....g',ghost:'..g....g....g..',hat:'x.xx.xx.xx.xx.x',open:'............x..'},
    thin:{hat:'x..x..x..x..x..',rim:'.........x.....'},
    fill:{kick:'X....x.........',snare:'...X.....XgXgXX',hat:'x.xx.xx.x......'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*5;for(const role in pat){const s=pat[role];for(let i=0;i<15;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?108:c=='x'?88:c=='o'?52:30;
    if(role=='kick')v*=.6; if(role=='hat')v=(i%3==0?74:52)+(R()*8-4); if(role=='ghost'){if(R()<.25)continue;v=26+R()*12;}
    // lazy: snare and hats lie back
    hit(S,b0+i/3,role,v*lvl,role=='snare'?.06:role=='hat'?.03:0);}}};
  const T=bars('r:3 G#4:.75 G#4:.25 | G#4:3 G#4:.75 G#4:.25 | G#4:2 A4:2 | G#4:2 F#4:1 B4:1 | E4:1 r:3 | r:3 G4:.75 G4:.25 | G4:3 G4:.75 G4:.25 | G4:3 F#4:1 | F#4:2 G4:1 E4:1 | F#4:2 F#4:2 | B3:1 r:2 B4:1 | C5:3 A#4:1 | B4:3 B4:1 | C5:3 A#4:1 | B4:2 B4:2');
  const CH=['C#m','G#7','C#m:2 F#m:2','B7','E','Em','G','C:1 Em:1 F#7:2','B7:2 Em:2','B7','B7','B7','B7','B7','B7'].map(x=>{let q=0;return x.split(' ').map(c=>{const [n,d]=c.split(':');const o=[n,q];q+=d?+d:4;return o;});});
  const PC={'C#m':[1,4,8],'G#7':[8,0,3,6],'F#m':[6,9,1],B7:[11,3,6,9],E:[4,8,11],Em:[4,7,11],G:[7,11,2],C:[0,4,7],'F#7':[6,10,1,4]}, RT={'C#m':37,'G#7':32,'F#m':30,B7:35,E:40,Em:40,G:31,C:36,'F#7':30};
  const chAt=(tb,q)=>{let c=CH[tb][0][0];for(const [n,s] of CH[tb])if(q>=s)c=n;return c;};
  const arp3=c=>{const out=[];for(let p=55;out.length<3&&p<70;p++)if(PC[c].includes(p%12))out.push(p);return out;};
  // the arpeggios: three notes rising in triplets, the chord of the bar, carried on through the fifth beat
  const arps=(S,b,tb,lvl=1)=>{for(let i=0;i<15;i++){const q=i/3,c=chAt(tb,Math.min(q,3.99)),a=arp3(c);S.notes.piano.push({t:r4(b*5+q),d:.62,p:a[i%3],v:J((i%3==0?66:54)*lvl*(.92+.12*Math.sin(Math.PI*i/15)),3)});}};
  const tune=(S,b,tb,oct=0,lvl=1)=>{let prev=null;const bb=T[tb];bb.forEach(([n,t,d],i)=>{if(n==null){prev=null;return;}const last=i==bb.length-1,p=n+oct;
      const v=J((d>=1?86:78)*lvl,3);S.notes.lead.push({t:r4(b*5+t),d:r4(d+(last?.9:0)),p,v},{t:r4(b*5+t),d:r4(d+(last?.9:0)),p:p-12,v:v-14,o:.01});prev=p;});};
  const bass=(S,b,tb,lvl=1)=>{for(const [c,q] of CH[tb]){const r=RT[c];S.notes.bass.push({t:r4(b*5+q),d:q==0&&CH[tb].length==1?4.4:1.8,p:r,v:J(96*lvl)});}
    if(CH[tb].length==1)S.notes.bass.push({t:r4(b*5+4+2/3),d:.3,p:RT[CH[tb][0][0]]+12,v:J(70*lvl)});};
  const secs=[];
  {const S=sec('Tape',2);for(let b=0;b<2;b++){arps(S,b,b,.9);drums(S,b,b?GR.thin:{},.9);}secs.push(S);}
  {const S=sec('Moonlight',15);for(let b=0;b<15;b++){arps(S,b,b);bass(S,b,b);drums(S,b,b==14?GR.fill:GR.a);tune(S,b,b);}hit(S,0,'crash',70);secs.push(S);}
  {const S=sec('Under water',4);for(let b=0;b<4;b++){arps(S,b,[0,1,4,5][b],.85);bass(S,b,[0,1,4,5][b],.9);drums(S,b,b==3?GR.fill:GR.thin,.9);}secs.push(S);}
  {const S=sec('Moonlight again',9);for(let b=0;b<9;b++){arps(S,b,b+6,1.05);bass(S,b,b+6,1.05);drums(S,b,b==8?GR.fill:GR.b,1.05);tune(S,b,b+6,0,1.05);}hit(S,0,'crash',80);secs.push(S);}
  {const S=sec('End',2);arps(S,0,0,.8);S.notes.bass.push({t:0,d:9,p:37,v:90});S.notes.lead.push({t:0,d:8,p:68,v:84});[49,56,61,64,68].forEach((p,j)=>S.notes.piano.push({t:5+j*.15,d:4.5,p,v:60}));secs.push(S);}
  return finish(secs,{bpm:90,num:5,den:4,group:[3,2],spb:3,swing:.5,rev:.2,drumVol:.45,feel:.5,fs:'straight',
    lanes:{piano:{inst:'salwarm',vol:.55},bass:{inst:'dbpizz',vol:.28},lead:{inst:'salgrand',vol:.85}},
    fx:{drums:{cmp:.6,flt:-.2,rev:.1},bass:{flt:-.2},piano:{rev:.24},lead:{rev:.24}},
    label:'Moonlight Sonata, 5/4 trip-hop, public domain',worked:'ms54'});
}

// ---------- Carol of the Bells (Mykola Leontovych, 1914), 5/4 jazz-funk in G minor at 116. Each bar the bell figure
// (Bb A Bb G) rings for three beats on the concert grand and the band answers in the last two: bass riff, chord stabs,
// ghosted snare. The bass walks down under the bells, the grand takes the tune, then a sixteenth-note grand solo.
function carol(){
  const {R,J,r4}=kit(116);
  const K={kick:'st_kick',snare:'st_snare',ghost:'st_snare',hat:'st_chh',open:'st_ohh',ride:'st_ride',rim:'st_xstick',crash:'st_crash'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  // 20 sixteenths a bar, counted 3+2: snare on beats 3 and 5
  const GR={
    hats:{hat:'x.x.x.x.x.x.x.x.x.x.'},
    a:{kick:'X.....x...X..x......',snare:'........X.......X...',ghost:'...g.......g.g.....g',hat:'x.xxx.x.x.xxx.x.x.x.'},
    b:{kick:'X.....x...X..x...x..',snare:'........X.......X...',ghost:'..g..g.....g.g...g..',ride:'x..x.x..x.x..x.x..x.',open:'..................x.'},
    brk:{kick:'X..x......X..x......',snare:'........X.......X.g.',ghost:'.g...g.g...g.....g..',rim:'....x..x............',hat:'x.x.x.x.x.x.x.x.x.x.'},
    fill:{kick:'X.....x.............',snare:'........X...XgXgXXXX',hat:'x.x.x.x.x...........'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*5;for(const role in pat){const s=pat[role];for(let i=0;i<20;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?104:c=='x'?84:30;
    if(role=='kick')v*=.45; if(role=='hat')v=(i%4==0?78:i%2==0?64:50)+(R()*8-4); if(role=='ride')v=(i%4==0?74:60)+(R()*6-3);
    if(role=='ghost'){if(R()<.25)continue;v=24+R()*12;} if(role=='snare'&&c=='X')v=96; if(role=='open')v=64; if(role=='rim')v=60;
    hit(S,b0+i/4,role,v*lvl,role=='snare'?.03:role=='hat'?.015:0);}}};
  // the walk down under the bells, eight bars, with the voicing the left hand stabs in the answer
  const PROG=[['Gm9',43,[58,62,65,69]],['D7/F#',42,[57,60,62,66]],['Gm7/F',41,[58,62,65,67]],['C9/E',40,[58,62,64,67]],
              ['Ebmaj7',39,[58,62,63,67]],['D7sus',38,[57,60,62,67]],['D7b9',38,[54,57,60,63]],['Gm9',43,[58,62,65,69]]];
  const bells=(S,b,lvl=1,oct=0)=>[[0,1,70],[1,.5,69],[1.5,.5,70],[2,1,67]].forEach(([t,d,p],i)=>
    S.notes.piano.push({t:r4(b*5+t),d:r4(d*.95),p:p+oct,v:J((i==0?64:i==3?60:54)*lvl,3)}));
  // the answer: a stab on the and of 3 and on 4, then a pickup into the next bar
  const stab=(S,b,c,lvl=1)=>{const v=PROG[c%8][2];[[3.25,.35],[4,.2],[4.75,.2]].forEach(([t,d],k)=>v.forEach((p,j)=>
    S.notes.piano.push({t:r4(b*5+t),d,p,v:J((k==0?70:60)*lvl,3),o:j*.008})));};
  const bass=(S,b,c,lvl=1,busy=true)=>{const r=PROG[c%8][1];S.notes.bass.push({t:r4(b*5),d:1.4,p:r,v:J(92*lvl)});
    if(busy)[[3,.22,0,96],[3.5,.2,12,82],[3.75,.2,10,74],[4,.22,7,86],[4.5,.15,0,70],[4.75,.2,(c%8==7?-5:-2),80]].forEach(([t,d,i,v])=>
      S.notes.bass.push({t:r4(b*5+t),d,p:r+i,v:J(v*lvl)}));
    else S.notes.bass.push({t:r4(b*5+3),d:1.6,p:r+7,v:J(78*lvl)});};
  // the tune on the grand, three beats a bar like the bells, doubled an octave below
  const TUNE=bars('D5:1 C5:.5 D5:.5 Bb4:1 | D5:1 C5:.5 D5:.5 Bb4:1 | Eb5:1 D5:.5 Eb5:.5 C5:1 | D5:1 C5:.5 D5:.5 A4:1 |'+
    'G5:.5 G5 G5 F5 Eb5 D5 | C5:.5 C5 C5 Bb4 A4 G4 | D5:.5 Eb5 D5 C5 Bb4 A4 | G4:2.5 r:.5');
  const tune=(S,b,tb,lvl=1,oct=0)=>TUNE[tb].forEach(([p,t,d])=>{if(p==null)return;const v=J((t%1==0?90:80)*lvl,3);
    S.notes.lead.push({t:r4(b*5+t),d:r4(d*.9),p:p+oct,v},{t:r4(b*5+t),d:r4(d*.9),p:p+oct-12,v:v-16,o:.006});});
  // the solo: sixteenths over the walk-down, aiming at a chord tone on each beat, a held note while the band answers,
  // and the last two bars running straight through
  const SC=[0,2,3,5,7,8,10],SCD=[0,1,3,5,7,8,10]; // G minor, and with F# over the D chords
  const solo=(S,b,c,last)=>{const ch=PROG[c%8],dom=/D7/.test(ch[0]),sc=dom?SCD:SC,tones=ch[2].map(p=>p%12);
    const inS=p=>sc.includes(((p-7)%12+12)%12);let p=S._sp||74;const out=[];const len=last?20:12;
    for(let i=0;i<len;i++){const onBeat=i%4==0;
      if(onBeat){let best=p,bd=99;for(let q=p-4;q<=p+4;q++)if(tones.includes(q%12)&&Math.abs(q-p)<bd&&q!=p){best=q;bd=Math.abs(q-p)}p=best}
      else{const dir=(S._dir=R()<.18?-(S._dir||1):(S._dir||1));let q=p+dir;while(!inS(q))q+=dir;p=q}
      if(p>88){S._dir=-1;p-=12}if(p<62){S._dir=1;p+=12}
      out.push({t:r4(b*5+i/4),d:.22,p,v:J(onBeat?112:(i%2?90:100),5)})}
    if(!last)out.push({t:r4(b*5+3),d:1.6,p:ch[2][3]+12,v:J(104,4)});
    S._sp=p;S.notes.lead.push(...out);};
  const secs=[];
  {const S=sec('Bells',4);for(let b=0;b<4;b++){bells(S,b,.85);if(b>=2){drums(S,b,GR.hats,.8);S.notes.bass.push({t:r4(b*5),d:4.5,p:PROG[b][1],v:80})}}secs.push(S);}
  {const S=sec('Groove',8);for(let b=0;b<8;b++){bells(S,b);stab(S,b,b);bass(S,b,b);drums(S,b,b==7?GR.fill:GR.a);}hit(S,0,'crash',86);secs.push(S);}
  {const S=sec('The tune',8);for(let b=0;b<8;b++){bells(S,b,.85);stab(S,b,b,.9);bass(S,b,b);drums(S,b,b==7?GR.fill:GR.a);tune(S,b,b);}hit(S,0,'crash',90);secs.push(S);}
  {const S=sec('Grand solo',8);for(let b=0;b<8;b++){bells(S,b,.7,-12);stab(S,b,b,.85);bass(S,b,b);drums(S,b,b==7?GR.fill:GR.b);solo(S,b,b,b>=6);}hit(S,0,'crash',92);delete S._sp;delete S._dir;secs.push(S);}
  {const S=sec('Break',4);for(let b=0;b<4;b++){bass(S,b,b%2?6:0);drums(S,b,b==3?GR.fill:GR.brk);if(b>=2)bells(S,b,.8);}secs.push(S);}
  {const S=sec('Bells again',8);for(let b=0;b<8;b++){bells(S,b,1,b>=4?12:0);stab(S,b,b,1.05);bass(S,b,b,1.05);drums(S,b,b==7?GR.fill:GR.b,1.05);tune(S,b,b,1.05,b>=4?12:0);}hit(S,0,'crash',96);secs.push(S);}
  {const S=sec('Last bell',2);bells(S,0,.8);S.notes.bass.push({t:0,d:9,p:31,v:90});PROG[0][2].concat([74,79]).forEach((p,j)=>S.notes.piano.push({t:r4(5+j*.06),d:4.5,p,v:J(62)}));
    S.notes.lead.push({t:5,d:4.5,p:79,v:76});hit(S,0,'kick',62);hit(S,5,'crash',70);hit(S,5,'kick',60);secs.push(S);}
  return finish(secs,{bpm:116,num:5,den:4,group:[3,2],spb:4,swing:.5,rev:.18,drumVol:.4,feel:.45,fs:'straight',
    lanes:{piano:{inst:'salgrand',vol:.55},bass:{inst:'ebass',vol:.16},lead:{inst:'salgrand',vol:.85}},
    fx:{drums:{cmp:.5,rev:.08},bass:{cmp:.4,flt:-.15},piano:{rev:.2},lead:{rev:.22,dly:.08,dt:.75,fb:.18}},
    label:'Carol of the Bells, 5/4 jazz-funk, public domain',worked:'cb54'});
}

// ---------- Swan Lake (Tchaikovsky, 1876), the swan theme as 9/8 jazz-funk (2+2+2+3) in B minor, 260 eighths a minute.
// Each 4/4 bar of the oboe tune takes eight eighths and its last note leans into the ninth. The concert grand sings
// the tune with grace notes and turns, a Rhodes comps, the bass skips on the 2+2+2+3, then the grand takes a solo.
function swanlake(){
  const {R,J,r4}=kit(1876);
  const K={kick:'rm_kick',snare:'rm_snare',ghost:'rm_snare',hat:'rm_chh',open:'rm_ohh',ride:'rm_ride',rim:'rm_xstick',crash:'rm_crash'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  // 18 sixteenths a bar: groups start on steps 0, 4, 8 and 12
  const GR={
    ride:{ride:'x...x...x...x.....',rim:'............x.....'},
    a:{kick:'X......x....X.....',snare:'....X.........X...',ghost:'..g...g...g.....g.',hat:'x.xxx.x.x.xxx.x.x.'},
    b:{kick:'X......x....X...x.',snare:'....X.........X...',ghost:'..g.g.g...g..g..g.',ride:'x.x.x.x.x.x.x.x.x.',open:'..............x...'},
    brk:{kick:'X..x....X...X.....',snare:'....X.........X.g.',ghost:'.g...g.g...g......',hat:'x.x.x.x.x.x.x.x.x.'},
    fill:{kick:'X.................',snare:'....X...XgXgXXXXXX',hat:'x.x.x.x...........'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*9;for(const role in pat){const s=pat[role];for(let i=0;i<18;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?100:c=='x'?84:30;
    if(role=='kick')v*=.45; if(role=='hat')v=([0,4,8,12].includes(i)?76:i%2==0?60:46)+(R()*8-4); if(role=='ride')v=([0,4,8,12].includes(i)?76:58)+(R()*6-3);
    if(role=='ghost'){if(R()<.25)continue;v=24+R()*12;} if(role=='snare'&&c=='X')v=92; if(role=='open')v=62; if(role=='rim')v=58;
    hit(S,b0+i/2,role,v*lvl,role=='snare'?.04:role=='hat'?.02:0);}}};
  // four bars of harmony under each line of the tune
  const PROG=[['Bm9',35,[57,61,62,66]],['Gmaj7',31,[54,57,59,62]],['Em9',28,[54,55,59,62]],['F#7alt',30,[52,55,58,62]]];
  const comp=(S,b,c,lvl=1)=>{const v=PROG[c%4][2];[[0,1.8,72],[5.5,1,64],[8,.45,58]].forEach(([t,d,vv])=>v.forEach((p,j)=>
    S.notes.piano.push({t:r4(b*9+t),d,p,v:J(vv*lvl,3),o:j*.01})));};
  const bass=(S,b,c,lvl=1)=>{const r=PROG[c%4][1],nx=PROG[(c+1)%4][1];
    [[0,1.5,0,96],[2,.5,7,74],[3,.5,12,82],[4,1,10,88],[6,.5,7,76],[7,.5,0,84],[8,.5,nx-r+(nx>r?-1:1),80]].forEach(([t,d,i,v])=>
      S.notes.bass.push({t:r4(b*9+t),d,p:r+i,v:J(v*lvl)}));};
  // the tune: beats are quarters, so each lands at twice its time in eighths; a note that ends the bar holds one eighth more
  const TUNE=bars('F#5:2 B4:.5 C#5:.5 D5:.5 E5:.5 | F#5:1.5 D5:.5 F#5:1.5 D5:.5 | F#5:1.5 B4:.5 D5:.5 B4:.5 G4:.5 D5:.5 | B4:4');
  const tune=(S,b,tb,lvl=1,oct=0,orn=false)=>{const bar=TUNE[tb];bar.forEach(([p,t,d],i)=>{if(p==null)return;const last=i==bar.length-1,q=p+oct;
      const tt=b*9+t*2,dd=d*2+(last?1:0),v=J((d>=1.5?92:82)*lvl,3);
      if(orn&&d>=1.5&&tt>=.25&&R()<.7){S.notes.lead.push({t:r4(tt-.25),d:.2,p:q+2,v:v-18});}
      S.notes.lead.push({t:r4(tt),d:r4(dd*.94),p:q,v});
      if(orn&&d>=4){[[2,.25,2],[2.25,.25,0],[2.5,.25,-1],[2.75,.25,0]].forEach(([u,e,s])=>S.notes.lead.push({t:r4(tt+u+2),d:e*.9,p:q+s,v:v-10}));}});};
  // the solo: sixteenths that land on a chord tone on each group, a held note to breathe, then runs at the end
  const SCN=[0,2,3,5,7,8,10],SCH=[0,2,3,5,7,8,11]; // B minor, and with A# over the F#7
  const solo=(S,b,c,run)=>{const ch=PROG[c%4],sc=c%4==3?SCH:SCN,tones=ch[2].map(p=>p%12),inS=p=>sc.includes(((p-11)%12+12)%12);
    let p=S._sp||78;const len=run?18:12;
    for(let i=0;i<len;i++){const onG=[0,4,8,12].includes(i);
      if(onG){let best=p,bd=99;for(let q=p-4;q<=p+4;q++)if(tones.includes(q%12)&&q!=p&&Math.abs(q-p)<bd){best=q;bd=Math.abs(q-p)}p=best}
      else{const dir=(S._dir=R()<.2?-(S._dir||1):(S._dir||1));let q=p+dir;while(!inS(q))q+=dir;p=q}
      if(p>90){S._dir=-1;p-=12}if(p<64){S._dir=1;p+=12}
      S.notes.lead.push({t:r4(b*9+i/2),d:.45,p,v:J(onG?112:(i%2?88:98),5)})}
    if(!run)S.notes.lead.push({t:r4(b*9+6),d:2.6,p:ch[2][3]+12,v:J(104,4)});
    S._sp=p;};
  const secs=[];
  {const S=sec('Lake',2);for(let b=0;b<2;b++){comp(S,b,b*3,.85);drums(S,b,GR.ride,.85);}S.notes.bass.push({t:0,d:16,p:35,v:84});secs.push(S);}
  {const S=sec('Swan',8);for(let b=0;b<8;b++){comp(S,b,b);bass(S,b,b);drums(S,b,b==7?GR.fill:GR.a);tune(S,b,b%4,1,0,b>=4);}hit(S,0,'crash',84);secs.push(S);}
  {const S=sec('Grand solo',8);for(let b=0;b<8;b++){comp(S,b,b,.9);bass(S,b,b);drums(S,b,b==7?GR.fill:GR.b);solo(S,b,b,b>=6);}hit(S,0,'crash',88);delete S._sp;delete S._dir;secs.push(S);}
  {const S=sec('Break',4);for(let b=0;b<4;b++){bass(S,b,b);drums(S,b,b==3?GR.fill:GR.brk);if(b%2)comp(S,b,b,.8);}secs.push(S);}
  {const S=sec('Swan again',8);for(let b=0;b<8;b++){comp(S,b,b,1.05);bass(S,b,b,1.05);drums(S,b,b==7?GR.fill:GR.b,1.05);tune(S,b,b%4,1.05,b>=4?12:0,true);}hit(S,0,'crash',92);secs.push(S);}
  {const S=sec('Last feather',2);S.notes.bass.push({t:0,d:16,p:35,v:88});[47,57,61,62,66,73].forEach((p,j)=>S.notes.piano.push({t:r4(j*.12),d:15,p,v:J(64)}));
    [[0,1,78],[1,1,73],[2,1,74],[3,4,71]].forEach(([t,d,p])=>S.notes.lead.push({t:t+6,d,p,v:J(74)}));hit(S,0,'kick',60);hit(S,0,'crash',72);secs.push(S);}
  return finish(secs,{bpm:260,num:9,den:8,group:[2,2,2,3],spb:2,swing:.5,rev:.18,drumVol:.4,feel:.45,fs:'straight',
    lanes:{piano:{inst:'rhodessoft',vol:.55},bass:{inst:'ebass',vol:.16},lead:{inst:'salgrand',vol:.85}},
    fx:{drums:{cmp:.5,rev:.08},bass:{cmp:.4,flt:-.15},piano:{rev:.22,pan:-.2},lead:{rev:.22,dly:.08,dt:.75,fb:.18,pan:.1}},
    label:'Swan Lake, 9/8 jazz-funk, public domain',worked:'sl98'});
}

// ---------- Eine kleine Nachtmusik (Mozart, 1787), turned to G minor as 7/8 jazz-funk (2+2+3) at 240 eighths a minute.
// Hard-mallet vibes play the opening call, the concert grand comps and then takes a solo, the vibes answer with
// their own, over a skipping double bass and a tight studio kit. Each 4/4 bar of Mozart loses one eighth of rest.
function nachtmusik(){
  const {R,J,r4}=kit(1787);
  const K={kick:'st_kick',snare:'st_snare',ghost:'st_snare',hat:'st_chh',open:'st_ohh',ride:'st_ride',rim:'st_xstick',crash:'st_crash'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  // 14 sixteenths a bar, groups on steps 0, 4 and 8
  const GR={
    hats:{hat:'x.x.x.x.x.x.x.',rim:'........x.....'},
    a:{kick:'X......x......',snare:'....X.......X.',ghost:'..g...g..g.g..',hat:'x.xxx.x.x.xxx.'},
    b:{kick:'X......x..x...',snare:'....X.......X.',ghost:'.g.g..g..g....',ride:'x.x.x.x.x.x.x.',open:'..........x...'},
    brk:{kick:'X..x....X.....',snare:'....X.......Xg',ghost:'.g...g.g......',hat:'x.x.x.x.x.x.x.'},
    fill:{kick:'X.............',snare:'....X..XgXXXXX',hat:'x.x.x.........'},
  };
  const G0=[0,4,8];
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*7;for(const role in pat){const s=pat[role];for(let i=0;i<14;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?100:c=='x'?84:30;
    if(role=='kick')v*=.45; if(role=='hat')v=(G0.includes(i)?76:i%2==0?60:46)+(R()*8-4); if(role=='ride')v=(G0.includes(i)?76:58)+(R()*6-3);
    if(role=='ghost'){if(R()<.25)continue;v=24+R()*12;} if(role=='snare'&&c=='X')v=92; if(role=='open')v=62; if(role=='rim')v=58;
    hit(S,b0+i/2,role,v*lvl,role=='snare'?.03:role=='hat'?.015:0);}}};
  const CH={Gm9:[43,[58,62,65,69]],D7b9:[38,[54,57,60,63]],Cm9:[36,[51,55,58,62]],Ebmaj7:[39,[55,58,62,63]],Am7b5:[33,[55,57,60,63]],D7alt:[38,[54,58,60,65]]};
  const THEME=['Gm9','Gm9','D7b9','D7b9'],VAMP=['Gm9','Gm9','Cm9','Cm9','Ebmaj7','Am7b5','D7alt','D7alt'];
  const comp=(S,b,c,lvl=1,lite=false)=>{const v=CH[c][1];(lite?[[0,1.6,66]]:[[0,1.6,70],[3.5,.6,62],[5,.4,60],[6,.8,64]]).forEach(([t,d,vv])=>v.forEach((p,j)=>
    S.notes.piano.push({t:r4(b*7+t),d,p,v:J(vv*lvl,3),o:j*.01})));};
  const bass=(S,b,c,nxt,lvl=1)=>{const r=CH[c][0],n=CH[nxt][0];
    [[0,1.4,0,96],[2,.5,12,76],[3,.5,10,80],[4,1,7,88],[5.5,.5,3,72],[6,.5,0,82],[6.5,.5,n-r+(n>r?-1:1),78]].forEach(([t,d,i,v])=>
      S.notes.bass.push({t:r4(b*7+t),d,p:r+i,v:J(v*lvl)}));};
  // Mozart's call in eighths, each bar squeezed to seven
  const CALL=[[[0,2,67],[2,1,62],[3,2,67],[6,1,62]],[[0,1,67],[1,1,62],[2,1,67],[3,1,70],[4,2,74]],
              [[0,2,72],[2,1,69],[3,2,72],[6,1,69]],[[0,1,72],[1,1,69],[2,1,66],[3,1,69],[4,2,62]]];
  const call=(S,b,tb,lvl=1,oct=0,orn=false)=>CALL[tb].forEach(([t,d,p],i)=>{const v=J((i==0?96:86)*lvl,3);
    if(orn&&d>=2&&b*7+t>=.25)S.notes.lead.push({t:r4(b*7+t-.25),d:.2,p:p+oct+1,v:v-20});
    S.notes.lead.push({t:r4(b*7+t),d:r4(d*.8),p:p+oct,v});});
  // a solo: sixteenths that land on a chord tone at each group, a held note to breathe, runs to finish
  const solo=(S,lane,b,c,run,lo,hi)=>{const ch=CH[c],tones=ch[1].map(p=>p%12),dom=/D7/.test(c),sc=dom?[0,1,3,5,7,8,11]:[0,2,3,5,7,8,10];
    const inS=p=>sc.includes(((p-7)%12+12)%12);let p=S['_p'+lane]||Math.round((lo+hi)/2);const len=run?14:9;
    for(let i=0;i<len;i++){const onG=G0.includes(i);
      if(onG){let best=p,bd=99;for(let q=p-4;q<=p+4;q++)if(tones.includes(q%12)&&q!=p&&Math.abs(q-p)<bd){best=q;bd=Math.abs(q-p)}p=best}
      else{const k='_d'+lane,dir=(S[k]=R()<.2?-(S[k]||1):(S[k]||1));let q=p+dir;while(!inS(q))q+=dir;p=q}
      if(p>hi){S['_d'+lane]=-1;p-=12}if(p<lo){S['_d'+lane]=1;p+=12}
      S.notes[lane].push({t:r4(b*7+i/2),d:.45,p,v:J(onG?110:(i%2?86:96),5)})}
    if(!run)S.notes[lane].push({t:r4(b*7+5),d:1.8,p:ch[1][3]+12,v:J(100,4)});
    S['_p'+lane]=p;};
  const clean=S=>{for(const k in S)if(k[0]=='_')delete S[k];};
  const secs=[];
  {const S=sec('Serenade',2);for(let b=0;b<2;b++){comp(S,b,'Gm9',.8,true);drums(S,b,GR.hats,.8);}S.notes.bass.push({t:0,d:12,p:43,v:84});secs.push(S);}
  {const S=sec('The call',8);for(let b=0;b<8;b++){const c=THEME[b%4];comp(S,b,c);bass(S,b,c,THEME[(b+1)%4]);drums(S,b,b==7?GR.fill:GR.a);call(S,b,b%4,1,b>=4?12:0,b>=4);}hit(S,0,'crash',84);secs.push(S);}
  {const S=sec('Grand solo',8);for(let b=0;b<8;b++){const c=VAMP[b];solo(S,'piano',b,c,b>=6,62,88);bass(S,b,c,VAMP[(b+1)%8]);drums(S,b,b==7?GR.fill:GR.b);}hit(S,0,'crash',88);clean(S);secs.push(S);}
  {const S=sec('Vibes solo',8);for(let b=0;b<8;b++){const c=VAMP[b];comp(S,b,c,.85);solo(S,'lead',b,c,b>=6,67,91);bass(S,b,c,VAMP[(b+1)%8]);drums(S,b,b==7?GR.fill:GR.b);}hit(S,0,'crash',88);clean(S);secs.push(S);}
  {const S=sec('Break',2);for(let b=0;b<2;b++){bass(S,b,'D7alt','Gm9');drums(S,b,b==1?GR.fill:GR.brk);}secs.push(S);}
  {const S=sec('The call again',8);for(let b=0;b<8;b++){const c=THEME[b%4];comp(S,b,c,1.05);bass(S,b,c,THEME[(b+1)%4],1.05);drums(S,b,b==7?GR.fill:GR.b,1.05);call(S,b,b%4,1.05,b>=4?12:0,true);}hit(S,0,'crash',92);secs.push(S);}
  {const S=sec('Goodnight',2);S.notes.bass.push({t:0,d:13,p:31,v:88});[43,58,62,65,69,74].forEach((p,j)=>S.notes.piano.push({t:r4(j*.1),d:13,p,v:J(62)}));
    [[0,1,79],[1,1,74],[2,1,79],[3,1,82],[4,8,86]].forEach(([t,d,p])=>S.notes.lead.push({t,d,p,v:J(80)}));hit(S,0,'kick',60);hit(S,0,'crash',72);secs.push(S);}
  return finish(secs,{bpm:240,num:7,den:8,group:[2,2,3],spb:2,swing:.5,rev:.16,drumVol:.4,feel:.45,fs:'straight',
    lanes:{piano:{inst:'salgrand',vol:.6},bass:{inst:'dbpizz',vol:.3},lead:{inst:'vibhard',vol:.7}},
    fx:{drums:{cmp:.5,rev:.08},bass:{cmp:.3,flt:-.15},piano:{rev:.2,pan:-.15},lead:{rev:.22,dly:.1,dt:.75,fb:.2,pan:.2}},
    label:'Eine kleine Nachtmusik, 7/8 jazz-funk in G minor, public domain',worked:'ek78'});
}

// ---------- Dies Irae (Gregorian chant, 1200s), 10/8 dark jazz-funk (3+3+2+2) in D minor at 250 eighths a minute.
// The concert grand hammers the chant in octaves, low and hard, over a dark Rhodes, a bass that stalks the 3+3+2+2
// and a dry room kit; the middle is a grand solo over a descending minor line, then the chant returns up high.
function diesirae(){
  const {R,J,r4}=kit(1250);
  const K={kick:'rm_kick',snare:'rm_snare',ghost:'rm_snare',hat:'rm_chh',open:'rm_ohh',ride:'rm_ride',rim:'rm_xstick',crash:'rm_crash',tom:'rm_tomlo'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  // 20 sixteenths a bar, groups on steps 0, 6, 12 and 16
  const G0=[0,6,12,16];
  const GR={
    toms:{tom:'X.....x.....x...x...',rim:'............x.......'},
    a:{kick:'X.....X.....x.......',snare:'............X.......',ghost:'..g..g...g.....g..g.',hat:'x.x.x.x.x.x.x.x.x.x.',rim:'................x...'},
    b:{kick:'X.....X...x.x.......',snare:'............X...X...',ghost:'..g..g..g......g....',ride:'x..x.xx..x.xx.x.x.x.',open:'..................x.'},
    fill:{kick:'X.....X.............',snare:'............XgXgXXXX',tom:'......x.x.x.........'},
  };
  const drums=(S,bar,pat,lvl=1)=>{const b0=bar*10;for(const role in pat){const s=pat[role];for(let i=0;i<20;i++){const c=s[i];if(c=='.')continue;
    let v=c=='X'?100:c=='x'?84:30;
    if(role=='kick')v*=.45; if(role=='hat')v=(G0.includes(i)?76:58)+(R()*8-4); if(role=='ride')v=(G0.includes(i)?78:60)+(R()*6-3);
    if(role=='ghost'){if(R()<.25)continue;v=24+R()*12;} if(role=='snare'&&c=='X')v=94; if(role=='open')v=62; if(role=='rim')v=60; if(role=='tom')v=c=='X'?80:64;
    hit(S,b0+i/2,role,v*lvl,role=='snare'?.03:role=='hat'?.015:0);}}};
  const CH={Dm9:[38,[53,57,60,64]],Bbmaj7:[34,[53,57,58,62]],Gm9:[31,[53,57,58,62]],A7b9:[33,[55,58,61,64]],'Dm/C':[36,[53,57,60,62]],'Bm7b5':[35,[53,57,59,62]],Ebmaj7:[39,[55,58,62,63]]};
  const P8=['Dm9','Dm9','Bbmaj7','A7b9','Dm9','Gm9','Bbmaj7','A7b9'],WALK=['Dm9','Dm/C','Bm7b5','Bbmaj7','Gm9','Ebmaj7','A7b9','A7b9'];
  const comp=(S,b,c,lvl=1)=>{const v=CH[c][1];[[0,2.6,70],[6,1.6,62],[8.5,1,58]].forEach(([t,d,vv])=>v.forEach((p,j)=>
    S.notes.piano.push({t:r4(b*10+t),d,p,v:J(vv*lvl,3),o:j*.012})));};
  const bass=(S,b,c,nxt,lvl=1)=>{const r=CH[c][0],n=CH[nxt][0];
    [[0,2.5,0,98],[3,.5,0,70],[3.5,.5,12,78],[6,1.5,7,88],[8,1,10,84],[9,.5,0,74],[9.5,.5,n-r+(n>r?-1:1),80]].forEach(([t,d,i,v])=>
      S.notes.bass.push({t:r4(b*10+t),d,p:r+i,v:J(v*lvl)}));};
  // the chant, one phrase to a bar, in octaves on the grand (lead lane)
  const CHANT=[[[0,2,65],[2,1,64],[3,2,65],[6,2,62],[8,2,64]],[[0,2,60],[2,2,62],[4,4,62]],
               [[0,2,65],[2,1,65],[3,2,67],[6,2,65],[8,2,64]],[[0,2,62],[2,2,60],[4,2,64],[6,1.5,65],[7.5,.5,64],[8,2,62]]];
  const chant=(S,b,tb,lvl=1,oct=0,thick=true)=>CHANT[tb].forEach(([t,d,p],i)=>{const v=J((i==0?104:94)*lvl,3);
    S.notes.lead.push({t:r4(b*10+t),d:r4(d*.9),p:p+oct,v});if(thick)S.notes.lead.push({t:r4(b*10+t),d:r4(d*.9),p:p+oct-12,v:v-8,o:.005});});
  const solo=(S,b,c,run)=>{const ch=CH[c],tones=ch[1].map(p=>p%12),dom=/A7/.test(c),sc=dom?[0,2,3,5,7,8,11]:[0,2,3,5,7,8,10];
    const inS=p=>sc.includes(((p-2)%12+12)%12);let p=S._p||74;const len=run?20:12;
    for(let i=0;i<len;i++){const onG=G0.includes(i);
      if(onG){let best=p,bd=99;for(let q=p-4;q<=p+4;q++)if(tones.includes(q%12)&&q!=p&&Math.abs(q-p)<bd){best=q;bd=Math.abs(q-p)}p=best}
      else{const dir=(S._d=R()<.2?-(S._d||1):(S._d||1));let q=p+dir;while(!inS(q))q+=dir;p=q}
      if(p>89){S._d=-1;p-=12}if(p<62){S._d=1;p+=12}
      S.notes.lead.push({t:r4(b*10+i/2),d:.45,p,v:J(onG?112:(i%2?88:98),5)})}
    if(!run)S.notes.lead.push({t:r4(b*10+6),d:3.6,p:ch[1][3]+12,v:J(104,4)});
    S._p=p;};
  const secs=[];
  {const S=sec('Toll',2);for(let b=0;b<2;b++){drums(S,b,GR.toms,.85);chant(S,b,b,.8,-12,false);}S.notes.bass.push({t:0,d:20,p:26,v:84});secs.push(S);}
  {const S=sec('Chant',8);for(let b=0;b<8;b++){const c=P8[b];comp(S,b,c);bass(S,b,c,P8[(b+1)%8]);drums(S,b,b==7?GR.fill:GR.a);chant(S,b,b%4);}hit(S,0,'crash',86);secs.push(S);}
  {const S=sec('Grand solo',8);for(let b=0;b<8;b++){const c=WALK[b];comp(S,b,c,.85);bass(S,b,c,WALK[(b+1)%8]);drums(S,b,b==7?GR.fill:GR.b);solo(S,b,c,b>=6);}hit(S,0,'crash',90);delete S._p;delete S._d;secs.push(S);}
  {const S=sec('Toll again',2);for(let b=0;b<2;b++){drums(S,b,b?GR.fill:GR.toms);bass(S,b,'Dm9','Dm9');}secs.push(S);}
  {const S=sec('Chant high',8);for(let b=0;b<8;b++){const c=P8[b];comp(S,b,c,1.05);bass(S,b,c,P8[(b+1)%8],1.05);drums(S,b,b==7?GR.fill:GR.b,1.05);chant(S,b,b%4,1.05,12);}hit(S,0,'crash',94);secs.push(S);}
  {const S=sec('Ash',2);S.notes.bass.push({t:0,d:19,p:26,v:90});[38,53,57,60,64,69].forEach((p,j)=>S.notes.piano.push({t:r4(j*.1),d:19,p,v:J(66)}));
    [[0,2,65],[2,1,64],[3,2,65],[6,12,62]].forEach(([t,d,p])=>S.notes.lead.push({t,d,p,v:J(84)},{t,d,p:p-12,v:J(76),o:.005}));hit(S,0,'kick',62);hit(S,0,'crash',74);hit(S,0,'tom',70);secs.push(S);}
  return finish(secs,{bpm:250,num:10,den:8,group:[3,3,2,2],spb:2,swing:.5,rev:.2,drumVol:.42,feel:.45,fs:'straight',
    lanes:{piano:{inst:'rhodesdark',vol:.6},bass:{inst:'ebass',vol:.16},lead:{inst:'salgrand',vol:.8}},
    fx:{drums:{cmp:.5,rev:.12},bass:{cmp:.4,flt:-.15},piano:{rev:.25,pan:-.2},lead:{rev:.24,dly:.08,dt:.75,fb:.18,pan:.1}},
    label:'Dies Irae, 10/8 dark jazz-funk, public domain',worked:'di108'});
}


const LIST = [{ id: 'mk78', tune: 'In the Hall of the Mountain King', by: 'Edvard Grieg, 1875', style: '7/8 funk', make: mountainKing,
  why: 'Arranged by hand: the drums start alone, the Rhodes creeps in, the bass takes Grieg\'s riff with octave pops and dead notes, a muted guitar doubles it two octaves up, then it climbs into F# on the ride, breaks down to bass and rim, and comes back full. 7/8 counted 2+2+3 at 240 eighths a minute.' },
  { id: 'sf54', tune: 'Scarborough Fair', by: 'Traditional English ballad', style: '5/4 Afrobeat', make: scarborough,
  why: 'Arranged by hand: a bell, shakers and congas start it, a muted guitar locks into a two-chord Dorian vamp, the bass joins, and the tune comes in on hard-mallet vibes. Each line of the tune takes three beats of the 5/4 bar and the vibes answer in the last two. A breakdown drops to bass and percussion, then the tune returns in octaves. 5/4 counted 3+2 at 112 a minute.' },
  { id: 'fe158', tune: 'Für Elise', by: 'Ludwig van Beethoven, 1810', style: '15/8 neo-soul', make: furelise,
  why: 'Arranged by hand: lush Rhodes chords that change a sixteenth early, a round bass with slides, and lazy drums with the snare and hats behind the beat. Two bars of the tune fill twelve eighths of each 15/8 bar and the last three are a breath. The middle chops the hook up an octave through a long echo. 15/8 counted 4+4+4+3 at 170 eighths a minute.' },
  { id: 'dm118', tune: 'Danse Macabre', by: 'Camille Saint-Saëns, 1874', style: '11/8 jazz-noir', make: danse,
  why: 'Arranged by hand: brushes and a walking double bass, then the violin\'s tritone fanfare on vibes over stabbed Rhodes. Vibes and Rhodes trade the waltz, and it ends on the tritone at midnight. 11/8 counted 3+3+3+2 at 230 eighths a minute: the last two eighths of each pair of waltz bars tuck into quick sixteenths.' },
  { id: 'tf138', tune: 'Toccata in D minor', by: 'Johann Sebastian Bach, early 1700s', style: '13/8 prog-funk', make: toccata,
  why: 'Arranged by hand: each bar of Bach takes the first eight eighths on a driven rock organ, and the band answers in the last five with a unison riff on scratchy funk guitar and bass. A prog break with organ swells, then Bach again in octaves, ending on the famous A-G-A. 13/8 counted 3+3+2+3+2 at 264 eighths a minute.' },
  { id: 'gs74', tune: 'Greensleeves', by: 'Traditional English tune, 1500s', style: '7/4 modal jazz', make: greensleeves,
  why: 'Arranged by hand: an archtop guitar plays the tune in octaves over ride cymbal, walking double bass and Rhodes comping, then the Rhodes takes a solo over a Dorian vamp. Two bars of the tune fill each 7/4 bar, counted 3+4, the second held a beat longer. 152 a minute, swung.' },
  { id: 'oj98', tune: 'Ode to Joy', by: 'Ludwig van Beethoven, 1824', style: '9/8 Balkan', make: ode,
  why: 'Arranged by hand in D Hijaz, so every E of the tune becomes E flat: the clarinet sings the tune legato over darbuka, frame drum and tambourine, an accordion oom-pah and double bass, then takes off into a sixteenth-note solo of runs, arpeggios and a trill, and a hey! to finish. 9/8 counted 2+2+2+3 at 320 eighths a minute.' },
  { id: 'bb118', tune: 'Flight of the Bumblebee', by: 'Nikolai Rimsky-Korsakov, 1900', style: '11/8 drum and bass', make: bumblebee,
  why: 'Arranged by hand: the buzzing line on a slurred violin, each bar followed by a three-eighth trill so the bee hovers, over a lo-fi break, a sub bass and dark Rhodes pads, with a halftime breakdown before the last drop. 11/8 counted 3+3+3+2 at 320 eighths a minute, drum and bass speed.' },
  { id: 'hb78', tune: 'Habanera from Carmen', by: 'Georges Bizet, 1875', style: '7/8 tango-funk', make: habanera,
  why: 'Arranged by hand in D minor: a slurred tango violin sings the aria over marcato accordion stabs, the bass keeps the habanera rhythm, and a tight funk kit drives it. The violin jumps an octave the second time, and a tango break slides in before the last verse. 7/8 counted 3+2+2 at 230 eighths a minute.' },
  { id: 'ms54', tune: 'Moonlight Sonata', by: 'Ludwig van Beethoven, 1801', style: '5/4 trip-hop', make: moonlight,
  why: 'Arranged by hand in C# minor on a recorded concert grand: Beethoven\'s triplet arpeggios run soft through all five beats, the tune rings out in octaves with the fifth beat to breathe, over double bass and a lazy, dry break behind the beat, with an under-water middle. 5/4 at 90.' },
  { id: 'cb54', tune: 'Carol of the Bells', by: 'Mykola Leontovych, 1914', style: '5/4 jazz-funk', make: carol,
  why: 'Arranged by hand in G minor on the concert grand: the bell figure rings for three beats of each 5/4 bar and the band answers in the last two with a bass riff, chord stabs and ghosted snare, while the bass walks down underneath. The grand takes the tune in octaves, then a sixteenth-note solo; a bass and drums break, and the last chorus an octave up. 116 a minute.' },
  { id: 'sl98', tune: 'Swan Lake', by: 'Pyotr Tchaikovsky, 1876', style: '9/8 jazz-funk', make: swanlake,
  why: 'Arranged by hand in B minor: the concert grand sings the swan theme over soft Rhodes and a bass that skips across the 2+2+2+3, with grace notes and a turn the second time. Each 4/4 bar of the tune takes eight eighths and leans into the ninth. A grand solo, a break, and the theme an octave up. 260 eighths a minute.' },
  { id: 'ek78', tune: 'Eine kleine Nachtmusik', by: 'Wolfgang Amadeus Mozart, 1787', style: '7/8 jazz-funk', make: nachtmusik,
  why: 'Arranged by hand, turned to G minor: hard-mallet vibes play Mozart\'s opening call over the concert grand, a skipping double bass and a tight studio kit, each bar squeezed to seven eighths (2+2+3). The grand takes a solo, the vibes answer with theirs, and the call comes back an octave up. 240 eighths a minute.' },
  { id: 'di108', tune: 'Dies Irae', by: 'Gregorian chant, 1200s', style: '10/8 dark jazz-funk', make: diesirae,
  why: 'Arranged by hand in D minor: toms and the chant down low, then the concert grand hammers it in octaves over a dark Rhodes and a bass that stalks the 3+3+2+2. A grand solo over a falling bass line, and the chant returns up high to end on a held D minor. 250 eighths a minute.' }];
window.cadenceWorked = { LIST, make: id => { const w = LIST.find(x => x.id == id); if (!w) return null; const S = w.make(); S.why = w.why;
  // the same drum written twice on one step (a ghost under a backbeat) is one hit, the louder
  for (const x of S.sec) { const at = {}; for (const h of x.hits) { const q = h.k + '@' + h.t; if (!at[q] || h.v > at[q].v) at[q] = h; } x.hits = x.hits.filter(h => at[h.k + '@' + h.t] == h); }
  S.hits = S.sec[0].hits; return { w, S }; } };
})();
