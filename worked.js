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

const LIST = [{ id: 'mk78', tune: 'In the Hall of the Mountain King', by: 'Edvard Grieg, 1875', style: '7/8 funk', make: mountainKing,
  why: 'Arranged by hand: the drums start alone, the Rhodes creeps in, the bass takes Grieg\'s riff with octave pops and dead notes, a muted guitar doubles it two octaves up, then it climbs into F# on the ride, breaks down to bass and rim, and comes back full. 7/8 counted 2+2+3 at 240 eighths a minute.' },
  { id: 'sf54', tune: 'Scarborough Fair', by: 'Traditional English ballad', style: '5/4 Afrobeat', make: scarborough,
  why: 'Arranged by hand: a bell, shakers and congas start it, a muted guitar locks into a two-chord Dorian vamp, the bass joins, and the tune comes in on hard-mallet vibes. Each line of the tune takes three beats of the 5/4 bar and the vibes answer in the last two. A breakdown drops to bass and percussion, then the tune returns in octaves. 5/4 counted 3+2 at 112 a minute.' },
  { id: 'fe158', tune: 'Für Elise', by: 'Ludwig van Beethoven, 1810', style: '15/8 neo-soul', make: furelise,
  why: 'Arranged by hand: lush Rhodes chords that change a sixteenth early, a round bass with slides, and lazy drums with the snare and hats behind the beat. Two bars of the tune fill twelve eighths of each 15/8 bar and the last three are a breath. The middle chops the hook up an octave through a long echo. 15/8 counted 4+4+4+3 at 170 eighths a minute.' }];
window.cadenceWorked = { LIST, make: id => { const w = LIST.find(x => x.id == id); if (!w) return null; const S = w.make(); S.why = w.why; return { w, S }; } };
})();
