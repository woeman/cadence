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


// ---------- Erlkonig (Schubert, D. 328, 1815) as a 13/8 funk chase, 3+3+3+2+2, in G minor.
// One 13/8 bar holds two of Schubert's bars: his eight beats of triplets are 24 sixteenths, and the last two beats are
// stretched by one each. The bass run fills the third group and its two jabs land on the closing 2+2.
// Archtop guitar tells the story, the Rhodes left hand is the father, muted trumpet the child, vibes and harp the Erlking.
function erlking(){
  const {R,J,r4}=kit(1815),N=13;
  // --- a line of notes: 'G4:3! r:1.5 D4', length in eighths; ! accent, , ghost, ' short, _ slurred. Must fill whole bars.
  const line=(S,lane,b,str,v=88,len=.92)=>{let t=0,d=1;for(const tok of str.replace(/\|/g,' ').trim().split(/\s+/)){
    const m=tok.match(/^([A-G][#b]?\d|r)(?::([\d.]+))?([!,'_]*)$/);if(!m)throw Error(tok);if(m[2])d=+m[2];
    if(m[1]!='r'){const f=m[3];const n={t:r4(b*N+t),d:r4(d*(f.includes("'")?.5:len)),p:PP(m[1]),v:J(v+(f.includes('!')?12:0)-(f.includes(',')?28:0),4)};
      const o=(R()-.45)*.05;if(Math.abs(o)>.008)n.o=r4(o);if(f.includes('_'))n.lg=1;S.notes[lane].push(n);}
    t+=d;}
    if(Math.abs(t%N)>.001)throw Error(S.name+' '+lane+' bar '+(b+1)+' sums to '+t);};
  const grace=(S,b,t,p,v=62,lane='lead')=>S.notes[lane].push({t:r4(b*N+t),d:.24,p:PP(p),v:J(v,3)});
  // --- the gallop, in sixteenths. X whole voicing, x its top two notes, o one inner ghost.
  // seg: [startEighth, chord notes, pattern]
  const gallop=(S,b,segs,v=78,ln=.42)=>segs.forEach(([t0,ch,pat])=>{ch=ch.split(' ').map(PP);[...pat].forEach((c,i)=>{if(c=='.')return;
    const t=b*N+t0+i/2,ns=c=='X'?ch:c=='x'?ch.slice(-2):[ch[(i>>1)%ch.length]],vv=c=='X'?v:c=='x'?v*.78:v*.55;
    ns.forEach((p,j)=>S.notes.piano.push({t:r4(t),d:c=='X'?ln*1.5:ln,p,v:J(vv-j*2,5),o:r4(j*.014+(c=='o'?.012:0))}));});});
  // --- drums: 26 sixteenths, groups on 0 6 12 18 22
  const K={k:'st_kick',s:'st_snare',g:'st_snare',h:'st_chh',o:'st_ohh',r:'st_ride',b:'st_bell',x:'st_xstick',t:'st_tomhi',l:'st_tomlo',c:'congamute',C:'conga',m:'shaker'};
  const G5=[0,6,12,18,22];
  const base={k:46,s:92,g:27,h:62,o:60,r:60,b:52,x:62,t:78,l:82,c:46,C:52,m:44};
  const drums=(S,b,pat,lvl=1)=>{for(const role in pat){const s=pat[role].replace(/ /g,'');if(s.length!=26)throw Error(role+s.length+S.name);
    [...s].forEach((c,i)=>{if(c=='.')return;let v=base[role]*(c=='X'?1.1:c=='x'?.92:.68);
      if('hrm'.includes(role))v*=G5.includes(i)?1.15:i%2?.72:.95;
      const h={t:r4(b*N+i/2),k:K[role],v:J(v*lvl,role=='g'?6:4)};
      const o=role=='s'?.035:role=='g'?.02:role=='h'?.012*(i%4):0;if(o)h.o=r4(o);S.hits.push(h);});}};
  const hit=(S,t,k,v)=>S.hits.push({t:r4(t),k,v:J(v,3)});
  const D={
    hoof:{c:'X.xx.xX.xx.xX.xx.xX.x.X.xx',h:'x.....x.....x.....x...x...'},
    in:  {k:'X.........xx............X.',c:'X.xx.xX.xx.xX.xx.xX.x.X.xx',h:'x.x.x.x.x.x.x.x.x.x.x.x.x.',x:'......X...........X.......'},
    a:   {k:'X....x......X..x.....xX...',s:'......X...........X.......',g:'..o.......oo..o.....o...oo',h:'x.x.x.x.x.x.x.x.x.x.x.x.x.'},
    b:   {k:'X...x.......X....x....X..x',s:'......X...........X.....X.',g:'.o......o..o..o......o....',h:'x.xxx.x.x.xxx.x.x.x.x.x...',o:'........................x.'},
    c:   {k:'X....x...x..X..x......X...',s:'......X...........X....X..',g:'..oo....o.....o.o...o....o',h:'x.x.x.x.xxx.x.x.xxx.x.x.x.'},
    r1:  {k:'X....x...x..X....x....X..x',s:'......X...........X.......',g:'..o.o.....oo..o.o....o..oo',r:'x.x.x.x.x.x.x.x.x.x.x.x.x.',h:'....x.....x.....x...x...x.'},
    r2:  {k:'X..x.....x..X..x......X...',s:'......X...........X.....X.',g:'.o..o...o..o..o.o...o..o..',r:'x.x.x.x.x.x.x.x.x.x.x.x.x.',b:'X.....X.....X.....X...X...'},
    fill:{k:'X....x......X.........X...',s:'......X......xx.x.X.xxX.XX',g:'..o.......oo...o.o.o......',h:'x.x.x.x.x.x.......x...x...'},
    fil2:{k:'X....x......X.....X...X...',s:'......X.....X.x...........',t:'..................X.xx....',l:'......................X.xX',h:'x.x.x.x.x.x...............'},
    lure:{k:'X...........X.........X...',x:'......X...........X.......',m:'x.xx.xx.xx.xx.xx.xx.xxx.xx',C:'.........x............x...',c:'...o..o..........o..o...x.'},
    lur2:{k:'X........x..X.........X...',x:'......X...........X....x..',m:'x.xx.xx.xx.xx.xx.xx.xxx.xx',C:'...x.....x.....x....x.x...',c:'..o...o...o...o...o......x',r:'X.....X.....X.....X...X...'},
    cry1:{k:'X.....X.....X.....X...X...',h:'x.xx.xx.xx.xx.xx.xx.x.x.xx',s:'..................X.......',g:'...o....oo...o.o....o...oo'},
    cry2:{k:'X.....X..x..X....xX...X..x',h:'x.xx.xx.xx.xx.xx.xx.x.x.xx',s:'......X...........X.......',g:'..oo....oo..o.o.....oo..oo'},
    rise:{k:'X.....X.....X.....X...X...',l:'X..x..X..x................',t:'............X..x..X.......',s:'............ooxoxoxxoxXxXX'},
    stop:{k:'X........X..X.............',s:'.........X..X.............'},
    die: {k:'X...........X.............',s:'............X.............',c:'x.xx.xo.oo.o..............'},
  };
  const RIFF={G:"G2:.5! A2 Bb2 C3 D3 Eb3 D3:2'! Bb2:2'!",D:"D2:.5! F#2 G2 A2 B2 C#3 D3:2! D2:1.5 r:.5",C:"C2:.5! Eb2 F2 G2 A2 B2 C3:2! C2:2'",
    Bb:"Bb1:.5! C2 D2 Eb2 F2 Gb2 F2:2'! Bb1:2'!",F:"F2:.5! A2 Bb2 C3 D3 E3 F3:2! F2:2'",B:"B1:.5! C#2 D2 E2 F#2 G2 F#2:2'! D2:2'!",Cm:"C2:.5! D2 Eb2 F2 G2 Ab2 G2:2'! Eb2:2'!"};
  const A1='X.xx.xX.xo.x',A2='X.xo.xx.xX.x',A3='X.x..xX.oo.x', T1='X.....x.x.X.x.',T2='X.......xx..Xo',T3='X..x....x.X.xx';
  const secs=[];

  {const S=sec('Night ride',3);
    gallop(S,0,[[0,'G3 G4','x.oo.oX.xo.x'],[6,'G3 G4','X.xx.xX.x.X.xx']],76);
    gallop(S,1,[[0,'G3 Bb3 G4',A1],[6,'G3 G4',T3]],82);
    gallop(S,2,[[0,'A3 Eb4 G4','X.xx.xx.x'],[4.5,'Bb3 E4 G4','X.x'],[6,'Bb3 D4 G4','X.xx.x'],[9,'A3 C4 F#4','X.x.X...']],86);
    line(S,'bass',0,'r:6 '+RIFF.G,92);
    line(S,'bass',1,'G1:1.5! r:1 F2:.5, G2:1 r:1 G1:1 '+RIFF.G,94);
    line(S,'bass',2,"C2:1.5! r:.5 C3:.5' G2:.5, C2:1.5 C#2:1.5! D2:1.5! r:1 A2:.5, D3:1.5 D2:.5, D2:2",96);
    line(S,'lead',0,'r:13');line(S,'lead',1,'r:13');line(S,'lead',2,'r:11 A4:2',92);
    drums(S,0,D.hoof,.8);drums(S,1,D.in);drums(S,2,D.fill,.95);secs.push(S);}

  {const S=sec('The narrator',6);
    line(S,'lead',0,'Bb4:3! A4:1.5 G4 A4:4.5! r:.5 A4:2',94);
    line(S,'lead',1,'Bb4:3! G4:3 D5:4! r:1 D5:2',96);
    line(S,'lead',2,'D5:4.5! G5:1.5 G5:3! Eb5:2 C5:2',99);
    line(S,'lead',3,'F5:4.5! A4:1.5 Bb4:3! r:2 Bb4:2',95);
    line(S,'lead',4,'D5:4.5! A4:1.5 Bb4:1.5! Bb4:1.5 r:2 G4:2',97);
    line(S,'lead',5,'A4:3! F#4:3 G4:4! r:3',95);
    grace(S,1,5.75,'C#5');grace(S,2,8.75,'F5');grace(S,4,5.75,'C5');grace(S,5,2.7,'G4');
    gallop(S,0,[[0,'F3 Bb3 D4',A1],[6,'F#3 C4 Eb4',T1]]);
    gallop(S,1,[[0,'F3 Bb3 D4',A2],[6,'F#3 C4 Eb4',T2]]);
    gallop(S,2,[[0,'F3 B3 D4',A1],[6,'Eb3 Bb3 D4',T1]],82);
    gallop(S,3,[[0,'F3 Bb3 D4','X.xx.x'],[3,'Eb3 A3 C4','X.xo.x'],[6,'D3 G3 C4',T3]],80);
    gallop(S,4,[[0,'F#3 C4 Eb4',A3],[6,'F3 Bb3 D4','X.x..x'],[9,'G3 Bb3 D4','X.o.X.x.']],80);
    gallop(S,5,[[0,'Eb3 A3 C4','X.xx.x'],[3,'F#3 C4 D4','X.xo.x'],[6,'F3 Bb3 D4',T2]],84);
    line(S,'bass',0,"D2:1.5! r:1 A2:.5, D3:1' r:.5 D2:1.5 "+RIFF.D,94);
    line(S,'bass',1,"D2:1! r:.5 D2:.5, r:1 D3:1' C3:.5, A2:.5 D2:1 "+RIFF.D,95);
    line(S,'bass',2,"G1:1.5! r:1 F2:.5, G2:1' r:.5 B1:1.5 C2:1.5! r:.5 G2:.5, Bb2:.5, C3:1.5' r:.5 Eb2:2!",96);
    line(S,'bass',3,"F2:1.5! r:1 C2:.5, F1:1.5 A1:1.5 "+RIFF.Bb,95);
    line(S,'bass',4,"F#2:1.5! r:1 F#2:.5, A2:1' F#2:.5, D2:1.5 G2:1.5! r:.5 D2:.5, G1:.5 Eb2:2! Eb2:1' F2:1",96);
    line(S,'bass',5,"C2:1.5! r:1 G2:.5, D2:1.5! F#2:1.5 "+RIFF.G,98);
    [D.a,D.b,D.a,D.c,D.b,D.fill].forEach((p,b)=>drums(S,b,p));hit(S,0,'st_crash',78);secs.push(S);}

  {const S=sec('Father and son',4);
    // father: the Rhodes left hand; the right hand keeps riding on Schubert's bare octaves
    line(S,'piano',0,'G3:3! r:1.5 D3:1.5 G3:3! A3:3! A3:1',104);
    line(S,'piano',1,'Bb3:3! B3:2.25! B3:.75 C4:3.5! r:3.5',107);
    gallop(S,0,[[0,'G4 G5','..xo.x..xo.x'],[6,'G4 G5','..xo.x'],[9,'A4 G5','..x.x.o.']],50);
    gallop(S,1,[[0,'Bb4 G5','..xo.x'],[3,'Ab4 F5','..xo.x'],[6,'G4 Eb5','..x...x.x.X...']],54);
    gallop(S,2,[[0,'E3 Bb3 Db4',A1],[6,'Eb3 A3 C4',T1]],64);
    gallop(S,3,[[0,'E3 G3 Bb3 Db4',A2],[6,'F3 A3 Eb4',T3]],70);
    line(S,'lead',0,'r:13');line(S,'lead',1,'r:11 C5:2',84);
    line(S,'lead',2,'Db5:4.5! Bb4:1.5 A4:1.5! F4:1.5 r:2 C5:2',92,.97);
    line(S,'lead',3,'Db5:4.5! C5:.75_ Bb4:.75_ C5:4! r:3',96,.97);
    line(S,'bass',0,"G1:1! r:4 D2:1, G1:1! r:2 A1:1.5! r:1.5 A1:1",92);
    line(S,'bass',1,"Bb1:1! r:2 B1:1! r:1 G1:1 "+RIFF.C,95);
    line(S,'bass',2,"F1:1.5! r:1 C2:.5, F2:1' r:.5 F1:1.5 "+RIFF.F,95);
    line(S,'bass',3,"F1:1! r:.5 F1:.5, r:1 C2:1 Bb1:.5, A1:.5 G1:1 "+RIFF.F,96);
    drums(S,0,D.in,.9);drums(S,1,D.cry1,.9);drums(S,2,D.a);drums(S,3,D.fil2,.95);hit(S,0,'st_crash',66);secs.push(S);}

  {const S=sec('The Erlking',5);
    line(S,'lead',0,'C5:.5 D5:4! Bb4:1.5 F4:5! C5:2',88,.98);
    line(S,'lead',1,'D5:3! Eb5:.5, D5:.5, C5:.5, Bb4:1.5 F4:3 A4:1, C5:1, C5:2',90,.98);
    line(S,'lead',2,'D5:3! Bb4:1.5 Bb4:.75 B4:.75 C5:5! F4:2',92,.98);
    line(S,'lead',3,'D5:4.5! D5:.75 D5:.75 G5:2! F5:1 F5:1! Eb5:1 D5:1! C5:1',94,.98);
    line(S,'lead',4,'Bb4:3.75! C5:.75 D5:.75 C5:.75 Bb4:4.5! r:.5 D5:2!',93,.98);
    // harp: Schubert's 'rest, two notes' in threes, then rolling twos under the 2+2
    const harp=(b,segs)=>segs.forEach(([t0,ch,n])=>{ch=ch.split(' ').map(PP);const seq=n==6?[null,0,2,null,1,3]:n==3?[null,1,3]:[0,1,2,3,null,2,1,0];
      seq.forEach((k,i)=>{if(k!=null)S.notes.piano.push({t:r4(b*N+t0+i/2),d:1.1,p:ch[k%ch.length],v:J(i%3==1?72:60,5),o:r4((R()-.3)*.04)});});});
    harp(0,[[0,'F3 Bb3 D4 F4',6],[3,'F3 Bb3 D4 F4',6],[6,'F3 A3 C4 Eb4',6],[9,'F3 A3 C4 Eb4',8]]);
    harp(1,[[0,'F3 Bb3 D4 G4',6],[3,'F3 Bb3 D4 F4',6],[6,'F3 A3 Eb4 G4',6],[9,'A3 C4 Eb4 F4',8]]);
    harp(2,[[0,'F3 Bb3 D4 F4',6],[3,'F3 Bb3 D4 F4',6],[6,'F3 A3 C4 Eb4',6],[9,'F3 A3 C4 Eb4',8]]);
    harp(3,[[0,'F3 Bb3 D4 F4',6],[3,'F3 Bb3 D4 F4',6],[6,'F3 B3 D4 F4',6],[9,'G3 C4 Eb4 G4',8]]);
    harp(4,[[0,'F3 Bb3 D4 F4',6],[3,'Eb3 A3 C4 F4',6],[6,'D3 F3 Bb3 D4',6],[9,'F3 A3 C4 D4',8]]);
    line(S,'bass',0,"Bb1:1.5! r:1.5 F2:1' r:.5 Bb1:1.5 Bb1:1.5! r:1.5 F2:1.5 r:.5 F1:2",86);
    line(S,'bass',1,"Bb1:1.5! r:1 F2:.5, Bb2:1' r:.5 D2:1.5 Bb1:1.5! r:1.5 F2:1' r:1 A1:2",87);
    line(S,'bass',2,"Bb1:1.5! r:1.5 D2:1.5 G2:1.5 F2:1.5! r:1.5 C2:1.5 r:.5 A1:2",88);
    line(S,'bass',3,"Bb1:1.5! r:1.5 F2:1' r:.5 Bb1:1.5 G1:3! C2:2! Eb2:2",90);
    line(S,'bass',4,"F2:3! F1:3 Bb1:1.5! F2:1.5 Bb1:2' B1:2!",92);
    [D.lure,D.lure,D.lur2,D.lur2,D.lure].forEach((p,b)=>drums(S,b,p,.95));hit(S,0,'st_crash',52);
    drums(S,4,{s:'..................o.oxoxxX'},.75);secs.push(S);}

  {const S=sec('Mein Vater',3);
    line(S,'lead',0,'Eb5:3! Eb5:2.25 Eb5:.75 Eb5:.75! D5:.75_ D5:2.5 r:1 D5:2',96,.97);
    line(S,'lead',1,'Eb5:3! Eb5:2.25 Eb5:.75 D5:4! r:1 A4:2',100,.97);
    line(S,'lead',2,'Bb4:1.5 A4 Bb4 B4:.75 B4:.75 C5:3! C#5:3! C#5:1',102,.97);
    gallop(S,0,[[0,'D4 D5',A1],[6,'C4 D4 D5','X.xx.x'],[9,'D4 D5','X.x.x.oo']],80);
    gallop(S,1,[[0,'D4 D5',A2],[6,'C4 D4 D5','X.xx.x'],[9,'D4 D5','x.x.X.xx']],84);
    gallop(S,2,[[0,'Bb3 D4 G4','X.x'],[1.5,'A3 D4 F#4','X.x'],[3,'Bb3 D4 G4','X.x'],[4.5,'B3 D4 E4','X.x'],[6,'C4 E4 G4','X.xx.x'],[9,'C#4 E4 F#4','X.xxX.xx']],88);
    line(S,'bass',0,"C2:1.5! r:.5 G2:.5, C2:.5 A1:1.5! A2:1.5 F#2:1.5! r:.5 A2:.5, F#2:.5 D2:2 B1:2!",94);
    line(S,'bass',1,"C2:1.5! r:.5 Eb2:.5, G2:.5 A1:1.5! C2:1.5 F#1:1.5! r:.5 F#2:.5, A2:.5 D2:2 F#1:2!",96);
    line(S,'bass',2,"G1:1.5! F#1 G1 G#1 A1:3! A#1:3! A#1:1",99);
    [D.cry1,D.cry2,D.rise].forEach((p,b)=>drums(S,b,p));hit(S,0,'st_crash',80);secs.push(S);}

  {const S=sec('Rhodes at full tilt',6);
    line(S,'lead',0,"D5:1.5! G5:.5, F#5:1! r:.5 D5:.5, E5 F#5 A5! F#5 | B5:1.5! A5:.5, F#5:1 r:1 D5:.5 C#5, B4:1! r:1",98,.88);
    line(S,'lead',1,"D6:.5! B5 A5 G5! F#5 E5 D5:1! r:.5 E5:.5, F#5:1 | C6:1! A5:.5 F#5! Eb5 D5, C5:1! r:1 F#4:.5 A4 C5! Eb5",100,.88);
    line(S,'lead',2,"D5:1! Bb4:.5, G4:1! r:.5 F5:1! Eb5:.5, D5 Bb4:1 | G4:.5! A4 Bb4 C5 D5 Eb5 D5:2'! Bb4:2'!",100,.9);
    line(S,'lead',3,"r:.5 C5, Eb5 G5! Bb5:1! A5:.5, G5:1! Eb5:.5, C5:1 | F5:.5! G5 Ab5! G5 F5, Eb5 D5:1! Eb5 C5! G4",99,.88);
    line(S,'lead',4,"A5:.5! G5 Eb5 C5! A4 G4 A4! C5 Eb5 E5! G5 Bb5 | A5:1! F#5:.5 D5, C5:1! Eb5! D5 C5:.5 A4, F#4:1!",103,.88);
    line(S,'lead',5,"Eb5:1! D5:.5, F5:1! E5:.5, Gb5:1! F5:.5, Ab5:1! G5:.5, | Bb5:1! A5:.5 F#5! Eb5 C5, r:2 F5:2!",104,.92);
    // a second hand under the long notes, so the solo is not one thin line
    [[0,6,'D5'],[1,6,'F#5'],[2,3,'A4'],[3,2,'Eb5'],[4,6,'C5'],[5,6,'D5']].forEach(([b,t,p])=>S.notes.lead.push({t:b*N+t,d:.9,p:PP(p),v:J(80),o:.015}));
    gallop(S,0,[[0,'A3 D4 F#4',A1],[6,'A3 D4 F#4',T1]]);
    gallop(S,1,[[0,'G3 B3 F#4',A2],[6,'F#3 C4 Eb4',T2]]);
    gallop(S,2,[[0,'F3 Bb3 D4',A3],[6,'F3 Bb3 D4',T1]],82);
    gallop(S,3,[[0,'Eb3 Bb3 D4',A1],[6,'Eb3 A3 D4',T3]],82);
    gallop(S,4,[[0,'Eb3 A3 C4','X........X..'],[6,'F#3 C4 Eb4','X...........oo']],92);
    gallop(S,5,[[0,'F#3 C4 F4',A2],[6,'F#3 C4 F4',T3]],88);
    line(S,'bass',0,"B1:1.5! r:1 F#2:.5, B2:1' r:.5 A2:1.5 "+RIFF.B,96);
    line(S,'bass',1,"G1:1.5! r:.5 G2:.5 D2:.5, G1:1' B1:.5, C#2:1.5 "+RIFF.D,96);
    line(S,'bass',2,"G1:1.5! r:1 F2:.5, G2:1' F2:.5, D2:1.5 "+RIFF.G,98);
    line(S,'bass',3,"C2:1! r:.5 C2:.5, C3:1' r:.5 Bb2:.5, G2:1 Eb2:1 "+RIFF.C,97);
    line(S,'bass',4,"C2:1! r:3.5 C#2:1! r:.5 D2:1! r:6",102);
    line(S,'bass',5,"D2:1.5! r:.5 D3:.5 C3:.5, A2:1' F#2:.5, D2:1.5 "+RIFF.D,100);
    [D.r1,D.r2,D.r1,D.r2,D.stop,D.fill].forEach((p,b)=>drums(S,b,p));hit(S,0,'st_crash',86);hit(S,5*N,'st_crash',70);secs.push(S);}

  {const S=sec('He has me now',4);
    line(S,'lead',0,'Gb5:3! Gb5:2.25 Gb5:.75 Gb5:.75! F5:.75_ F5:2.5 r:1 F5:2',104,.97);
    line(S,'lead',1,'Gb5:3! Gb5:2.25 Gb5:.75 F5:5! r:2',107,.97);
    line(S,'lead',2,'F5:3! F#5:2.25! F#5:.75 G5:3! Eb5:3! Eb5:1',110,.97);
    line(S,'lead',3,'D5:4.5! D5:1.5 G4:5! r:2',106,.97);
    gallop(S,0,[[0,'F3 F4',A1],[6,'Eb4 F4','X.xx.x'],[9,'F3 F4','X.x.X.xx']],84);
    gallop(S,1,[[0,'F3 F4',A2],[6,'Eb4 F4','X.xx.x'],[9,'F3 F4','X.xxX.xx']],87);
    gallop(S,2,[[0,'F3 B3 F4','X.xx.x'],[3,'F#3 A3 F#4','X.xx.x'],[6,'G3 Bb3 G4','X.xx.x'],[9,'G3 A3 Eb4','X.xxX.xx']],90);
    gallop(S,3,[[0,'G3 Bb3 D4','X.xx.x'],[3,'F#3 A3 C4 D4','X.xx.x'],[6,'F3 Bb3 D4',T3]],90);
    // last bar: the comp thins to its main stabs and two light answers
    S.notes.piano=S.notes.piano.filter(n=>n.t<3*N||[0,3,4.5,6,10,11].includes(r4(n.t-3*N)));
    line(S,'bass',0,"Eb2:1.5! r:.5 Bb1:.5, Eb2:.5 C2:1.5! Gb2:1.5 A1:1.5! r:.5 A2:.5, F2:.5 A1:2 D2:2!",98);
    line(S,'bass',1,"Eb2:1.5! r:.5 Gb2:.5, Eb2:.5 C2:1.5! C3:1.5' A1:1.5! r:.5 F2:.5, A2:.5 C3:2' A1:2!",99);
    line(S,'bass',2,"B1:1.5! r:.5 G2:.5, B1:.5 C2:1.5! D3:1.5' Bb1:1.5! r:.5 G2:.5, Bb1:.5 C2:2! C3:1' C2:1",101);
    line(S,'bass',3,"D2:1.5! r:1 A2:.5, D2:1.5! F#2:1.5 "+RIFF.G,102);
    [D.cry2,D.c,D.r2,D.fil2].forEach((p,b)=>drums(S,b,p,1.04));hit(S,0,'st_crash',90);hit(S,2*N,'st_crash',72);secs.push(S);}

  {const S=sec('The courtyard',6);
    line(S,'lead',0,'D5:3! G5:2.25! D5:.75 Eb5:4.5! r:2.5',102);
    line(S,'lead',1,'r:11 C5:2',98);
    line(S,'lead',2,'C5:4.5! Ab4:1.5 Db5:2.25! Bb4:.75 G4:2! Bb4:2',103);
    line(S,'lead',3,'Ab4:5! r:3.5 Ab4:.5, Ab4:.5, Bb4:.5, C5:2! Bb4:.5 Ab4:.5,',96,.97);
    line(S,'lead',4,'G4:3! r:2 C#4:1 D4:2.5! r:4.5',84,.97);
    gallop(S,0,[[0,'F3 G3 B3 F4','X.xx.xX.xo.x'],[6,'Eb3 G3 C4','X.....x.x.X.x.']],78);
    gallop(S,1,[[0,'C4 C5','X.xx.xX.xX.x'],[6,'C4 C5','X.xX.xX.xxX.xx']],82);
    gallop(S,2,[[0,'C4 Eb4 Ab4','X.xx.xX.xx.x'],[6,'Db4 E4 G4','X.xx.x'],[9,'Db4 E4 G4','X.xxX.xx']],90);
    gallop(S,3,[[0,'C4 Eb4 Ab4','X.xx.xx.oo.o']],80);
    // recitative: the band stops dead; one diminished chord; then the two chords, on the jabs of the riff
    const ch=(t,ns,d,v)=>ns.split(' ').forEach((p,j)=>S.notes.piano.push({t:r4(t),d,p:PP(p),v:J(v-j,3),o:r4(j*.012)}));
    ch(3*N+6,'C3 Eb3 Ab3 C4',.7,92);ch(4*N+1.5,'G3 Bb3 E4 G4',3,58);
    ch(4*N+7,'D3 A3 C4 D4 F#4',.9,96);ch(4*N+9,'G2 G3 Bb3 D4 G4',8,102); // the last chord rings on into an empty sixth bar
    line(S,'bass',0,"G1:1.5! r:1 D2:.5, F2:1' r:.5 B1:1.5 "+RIFF.Cm,98);
    line(S,'bass',1,"C2:1.5! C3:.5' C2:1 Db2:1.5! D2:1.5! Eb2:1.5! E2:1.5! F2:2! G2:2!",101);
    line(S,'bass',2,"Ab1:1! Ab1:.5, Ab1:1 Ab1:.5, Ab1:1! Ab1:.5, Ab2:1' Ab1:.5, Ab1:1! Ab1:.5, Ab1:1 Ab1:.5, Ab1:1! Ab1:1, Ab1:1! Ab1:1",100);
    line(S,'bass',3,"Ab1:1! Ab1:.5, Ab1:1 r:3.5 Ab1:.7! r:6.3",92);
    line(S,'bass',4,"r:1.5 C#2:3 r:2.5 D2:.9! r:1.1 G1:4!",88);S.notes.bass[S.notes.bass.length-1].d=8;
    [D.r1,D.rise,D.cry2,D.die].forEach((p,b)=>drums(S,b,p,b==2?1.06:1));hit(S,0,'st_crash',76);hit(S,2*N,'st_crash',88);
    hit(S,4*N+7,'st_kick',44);hit(S,4*N+9,'st_kick',50);hit(S,4*N+7,'st_snare',66);hit(S,4*N+9,'st_snare',78);secs.push(S);}

  const out=finish(secs,{bpm:288,num:13,den:8,group:[3,3,3,2,2],spb:2,swing:.5,rev:.16,drumVol:.4,feel:.4,fs:'funk',key:{r:7,sc:'minor'},
    lanes:{piano:{inst:'gtrmute',vol:.5},bass:{inst:'ebass',vol:.17},lead:{inst:'jazzgtr',vol:.85}},
    fx:{drums:{cmp:.5,rev:.08},bass:{cmp:.4,flt:-.1},piano:{rev:.14,pan:-.2},lead:{rev:.2,dly:.07,dt:1.5,fb:.18,pan:.12}},
    title:'Erlkönig (13/8 funk chase)',label:'Erlkönig, 13/8 funk chase in G minor, public domain',worked:'ek138',
    why:"Schubert's 1815 horror ride as 13/8 funk, 3+3+3+2+2. Each bar holds two of his, with the last two beats stretched, so his rising bass run fills the third group and its two jabs land on the closing twos. Archtop guitar narrates, the Rhodes left hand is the father, muted trumpet is the child, vibes and harp are the Erlking in B flat major. The child's cry comes back a step and a half higher, then the band stops dead for the recitative and Schubert's two last chords."});
  const inst=[{},{piano:'rhodes'},{piano:'rhodes',lead:'harmon'},{piano:'harp',lead:'vibsoft',bass:'dbpizz'},{lead:'harmon'},{lead:'rhodesbark'},{piano:'wurli',lead:'harmon'},{piano:'salgrand'}];
  const vol=[{piano:1.5},{piano:1.25},{piano:1.8},{bass:1.6,drums:.95,lead:.52,piano:1.2},{piano:1.2},{piano:1.2},{piano:.9},{piano:.75,lead:1.3}];
  out.sec.forEach((s,i)=>{if(Object.keys(inst[i]).length)s.inst=inst[i];if(Object.keys(vol[i]).length)s.vol=vol[i];});
  return out;
}

// ---------- Gnossienne No. 1 (Erik Satie, 1890), 9/8 Addis-style vibes groove in F minor, felt 4+5 (2+2+3+2).
// Each 4/4 bar of Satie becomes one bar of nine: his empty first beat belongs to the bass, the two pickup eighths sit
// in the second group, and the long D is leaned on in the group of three. The bass ostinato F Ab | C B Ab G is the
// tail of his own third phrase. Everything is written out by hand; the generator only adds touch.
function gnossienne(){
  const {R,J,r4}=kit(1890),B=9;
  const secs=[];let S;
  const open=(name,n)=>{S=sec(name,n);secs.push(S);return S;};
  // a line: 't:d:Note^Grace!accent' in eighths. A grace is crushed in just before the beat, as Satie writes it.
  const line=(lane,b,str,lvl=88,oct=0,x={})=>{for(const tok of str.trim().split(/\s+/)){
    const m=tok.match(/^([\d.]+):([\d.]+):([A-G][#b]?\d)(?:\^([A-G][#b]?\d))?([!,]?)$/);if(!m)throw Error('bad token '+tok);
    const t=+m[1],d=+m[2],p=PP(m[3])+oct,v=J(lvl+(m[5]=='!'?11:m[5]==','?-13:0),3),g=m[4]?PP(m[4])+oct:null;
    const lean=x.o||0;
    S.notes[lane].push({t:r4(b*B+t),d:r4(d*(x.leg||.95)),p,v,...(lean?{o:lean}:{})});
    if(g!=null&&!x.nog){let T=b*B+t-.3,Q=S;if(T<0){const i=secs.indexOf(S);if(!i)continue;Q=secs[i-1];T+=Q.bars*B;}
      Q.notes[lane].push({t:r4(T),d:.27,p:g,v:J(lvl-20,3),...(lean?{o:lean}:{})});}}};
  // ---- drums: 18 sixteenths, groups on 0 4 8 14
  const K={k:'rm_kick',s:'rm_snare',x:'rm_xstick',h:'rm_chh',r:'rm_ride',H:'rm_tomhi',L:'rm_tomlo',c:'conga',m:'congamute',t:'tumba',b:'bongohi',l:'bongolo',d:'wd_darbuka',D:'wd_darb2',C:'rm_crash'};
  const LV={k:66,s:88,x:80,h:98,r:66,H:78,L:76,c:58,m:44,t:60,b:52,l:52,d:50,D:62,C:70};
  // X accent, x normal, o soft, . rest
  const beat=(b,pat,lvl=1)=>{for(const k in pat){const s=pat[k];if(s.length!=18)throw Error('drum row '+k+' '+s.length);for(let i=0;i<18;i++){const c=s[i];if(c=='.')continue;
    const v=J(LV[k]*(c=='X'?1.14:c=='x'?1:.72)*lvl,4),o={s:.03,x:.03,h:.012,c:.02,m:.015,d:-.01}[k]||0;
    S.hits.push({t:r4(b*B+i/2),k:K[k],v,...(o?{o}:{})});}}};
  const HAND ={D:'X.......X.........',d:'....x.o.....o.x.o.',m:'..o...............'};
  const HAND2={D:'X.......X..x......',d:'...ox.o...o.o.x.oo',m:'..o...............'};
  const G1={k:'X.......X.........',x:'....X.........X...',h:'x.o.x.o.x.o.o.x.o.',c:'......x.....x.....',m:'..o..o....o....o..'};
  const G2={k:'X.....x.X.........',x:'....X.........X...',h:'x.ooo.o.x.o.o.x.oo',c:'............x.x...',m:'..o....o..o......o',t:'..........x.......'};
  const G3={k:'X.......X..x......',x:'....X.........X..o',h:'x.o.x.oox.o.o.x.o.',c:'......x..x........',t:'............x.....',m:'.o.....o.......o..'};
  const S1={k:'X.....x.X.........',s:'....X.........X...',r:'x...x...x...x.x...',h:'..o...o...o.....o.',m:'.o.o.......o.o....',c:'......x...x.....x.'};
  const S2={k:'X.......X..x......',s:'....X.........X...',r:'x...x.o.x...x.x...',h:'..o.......o.....o.',m:'.o.....o.....o....',c:'..x......x......xx'};
  const T1={k:'X.......X.x.......',s:'....X.........X...',h:'x.oox.o.x.o.o.x.oo',c:'......x.....x...x.',m:'.....o.o...o...o..'};
  const T2={k:'X.....x.X.........',s:'....X...........X.',h:'x.o.x.oox.o.o.x.o.',c:'..x......x..x.....',t:'...........x....x.'};
  const F1={k:'X.......X.........',x:'....X.............',h:'x.o.x.o.x.........',b:'..........x.xx....',l:'..............x.x.',c:'......x...........',t:'...............x.x'};
  const F2={k:'X.......X.........',s:'....X...........oX',h:'x.o.x.o...........',H:'........X.xx......',L:'............X.x...'};
  // ---- bass, one bar each. a: the ostinato, b: the same with the descent starting on the B
  const BS={
    a:'0:1.3:F2! 1.5:.4:F2, 2:.9:Ab2 4:1.3:C3! 5.5:.4:C3, 6:.9:B2 7:.9:Ab2 8:.85:G2',
    b:'0:1.3:F2! 1.5:.4:F2, 2:.9:C3 3:.8:Ab2 4:1.3:B2! 5.5:.4:B2, 6:.9:Ab2 7:.9:G2 8:.85:E2',
    c:'0:1.3:C3! 1.5:.4:C3, 2:.9:Eb3 3:.8:C3 4:1.4:G2! 6:.9:Eb2 7:.9:D2 8:.85:E2',
    d:'0:1.3:Bb2! 1.5:.4:Bb2, 2:.9:F2 4:1.3:Db3! 5.5:.4:Db3, 6:.9:C3 7:.9:Bb2 8:.85:Ab2',
    e:'0:1.3:Bb2! 1.5:.4:Bb2, 2:.9:Db3 3:.8:Bb2 4:1.3:F2! 6:.9:F2 7:.9:G2 8:.85:E2',
    f:'0:1.3:F2! 2:.4:C3, 2.5:.4:C3, 3:.8:Ab2 4:1.8:F2! 6:.9:C3 7:.9:Ab2 8:.4:G2 8.5:.4:E2',
    g:'0:1.3:Db3! 1.5:.4:Db3, 2:.9:Ab2 4:1.3:C3! 5.5:.4:C3, 6:.9:Bb2 7:.9:G2 8:.85:E2',
  };
  const bass=(b,k,lvl=1)=>line('bass',b,BS[k],88*lvl,0,{o:.015});
  // ---- hard Rhodes: Satie's own off-beat pair (his beats 2 and 4) as short chords rolled from the bottom. One long
  // chord or a late entry at the section joins: a stereo sound dying away under a held mono one (guitar) on the same lane
  // makes a real click in the player, so the two never overlap.
  const V={F:'Ab3 C4 F4',F9:'Ab3 C4 Eb4 G4',F6:'Ab3 C4 D4',o:'Ab3 D4 F4',M:'Ab3 C4 E4',C:'G3 Bb3 Eb4',b6:'G3 Db4 F4',b7:'Ab3 Db4 F4',Fl:'Ab3 C4 Eb4',c7:'Bb3 Db4 E4'};
  const chord=(b,t,d,v,lvl)=>V[v].split(' ').forEach((n,j)=>S.notes.piano.push({t:r4(b*B+t),d:r4(d-j*.03),p:PP(n),v:J(lvl+8+j*3,3),o:r4(.01+j*.022)}));
  const comp=(b,v1,v2,k=0,l=1)=>{const u=v2||v1;
    [[[2,1.6,v1,68],[7,.7,u,62]],[[2,.6,v1,66],[3.5,.4,v1,50],[7,1.4,u,64]],[[2,1.2,v1,66],[5.5,.5,u,54],[7,.6,u,64]],[[2,2.6,v1,64]],[[4,1.8,v1,66],[7,.6,u,56]]][k].forEach(([t,d,v,x])=>chord(b,t,d,v,x*l));};
  const roll=(b,v,k,l=1)=>comp(b,v,null,k,l);

  // A. the hands start, the bass figure turns, the kit slides in under it
  open('Ostinato',4);
  bass(0,'a',.95);beat(0,HAND);bass(1,'b',.97);beat(1,HAND2);
  bass(2,'a');beat(2,{...HAND,h:'x.o.x.o.x.o.o.x.o.',x:'..............X...'},.95);roll(2,'F',0,.9);
  bass(3,'b');beat(3,F1,.95);roll(3,'o',3,.9);

  // B. first theme: C Eb D C | B B ... on hard-mallet vibes
  open('Vibes tune',8);S.hits.push({t:0,k:K.C,v:66});
  line('lead',0,'2:1:C5 3:1:Eb5 4:2.95:D5! 7:1.7:C5,',90);          bass(0,'a');comp(0,'F','F9',0);beat(0,G1);
  line('lead',1,'0:3.65:B4^C5! 4:4.8:B4^C5,',88);                  bass(1,'b');comp(1,'o','o',1);beat(1,G2);
  line('lead',2,'2:1:C5 3:1:Eb5 4:2.95:D5! 7:1.7:C5,',92);          bass(2,'a');comp(2,'F','F6',2);beat(2,G1);
  line('lead',3,'0:3.65:F5^E5! 4:4.8:F5^E5,',94);                  bass(3,'f');comp(3,'F9','F9',1);beat(3,G3);
  line('lead',4,'2:1:C5 3:1:Eb5! 4:2.95:D5 7:1.7:C5,',94);          bass(4,'a');comp(4,'F','F9',0);beat(4,G1);
  line('lead',5,'0:3.65:B4^C5! 4:4.65:G4^Ab4',90);                 bass(5,'b');comp(5,'o','M',2);beat(5,G2);
  line('lead',6,'0:1.7:G4^F4 2:6.4:G4^F4!',88);                    bass(6,'c');comp(6,'C','C',1);beat(6,G3);
  line('lead',7,'0:1.7:G4^Ab4! 2:6.2:F4^G4',88);                   bass(7,'f');comp(7,'Fl','Fl',3);beat(7,F1);

  // C. second theme ("tres luisant") over Bb minor; the piano lane becomes a twang guitar answering in the held notes
  open('Shining',4);
  line('lead',0,'0:3.65:Bb4^Ab4! 4:4.65:G4^Ab4',92);               bass(0,'d');beat(0,G2);
  line('piano',0,'2:.5:Db4 2.5:.5:F4 3:.8:Bb3 5:.5:F4, 5.5:.5:G4 6:.9:F4! 7:.9:Db4 8:.8:Bb3,',74,0,{o:.02});
  line('lead',1,'0:3.65:Bb4^Ab4! 4:4.65:G4^Ab4',90);               bass(1,'e');beat(1,G3);
  line('piano',1,'2:.5:Db4 2.5:.5:F4 3:.8:Db4 5:.5:Db4, 5.5:.5:E4 6:.9:Db4! 7:.9:C4 8:.8:Bb3,',74,0,{o:.02});
  line('lead',2,'0:1.75:G4^Ab4! 2:6.8:F4^G4',90);                  bass(2,'a');beat(2,G1);
  line('piano',2,'3:.5:C4, 3.5:.5:D4 4:1.3:Eb4! 5.5:.4:D4, 6:.9:C4 7:.9:B3 8:.8:Ab3,',76,0,{o:.02});
  /* Satie holds the F; the guitar climbs out of it */            bass(3,'f');beat(3,F2,.92);
  line('piano',3,'0:.5:Ab3 .5:.5:B3 1:.9:C4! 2:.5:B3, 2.5:.5:C4 3:.9:D4 4:.5:Eb4! 4.5:.5:F4 5:.9:G4 6:.5:Ab4! 6.5:.5:B4 7:1.5:C5!',78,0,{o:.015});

  // D. third theme ("questionnez"): the guitar asks it, the Rhodes comps, the vibes only come back in the last bar
  open('The question',6);
  line('lead',0,'1:.95:C5, 2:.95:D5 3:.95:E5 4:.95:F5! 5:1.9:G5 7:.95:B5! 8:.9:G5',94);bass(0,'a');comp(0,'F','F9',4,.95);beat(0,S1,.92);
  line('lead',1,'0:1.75:F5! 2:6.3:F5^G5',94);                      bass(1,'f');comp(1,'F9','F6',1);beat(1,S2,.92);
  line('lead',2,'0:3.65:F5^G5! 4:4.65:E5^F5',94);                  bass(2,'a');comp(2,'F','M',2);beat(2,S1,.92);
  line('lead',3,'0:3.65:C5^Db5! 4:4.65:B4^C5',94);                 bass(3,'b');comp(3,'F','o',0);beat(3,S2,.92);
  line('lead',4,'0:1.75:G4^Ab4! 2:6.8:F4^G4',94);                  bass(4,'a');comp(4,'Fl','F6',1);beat(4,S1,.92);
  S.notes.piano.forEach(n=>{if(n.t>=B&&n.t<3*B)n.v=Math.round(n.v*.75);}); // bars 2-3: the comp sits back under the guitar
  bass(5,'f');beat(5,F2,.92);
  line('piano',5,'2:.45:C4 2.5:.45:Eb4 3:.9:D4! 4:.45:C4, 4.5:.45:B3 5:.9:C4 6:.45:Ab3 6.5:.45:B3 7:.45:C4 7.5:.45:Eb4 8:.45:G4! 8.5:.45:B4',74);

  // E. vibes solo, written out: the C Eb D C cell, the crushed repeats, the question's climb and Satie's falling tail
  open('Vibes solo',8);S.hits.push({t:0,k:K.C,v:72});
  line('lead',0,'0:1.4:C5! 1.5:.5:Eb5 2:.9:D5 3:.9:C5, 4:2.3:G5^Ab5!',94);     bass(0,'a');comp(0,'F9','F9',3,.9);beat(0,S1);
  line('piano',0,'7:.45:Ab4 7.5:.45:G4 8:.7:F4!',72);
  line('lead',1,'2:.5:Ab5! 2.5:.5:G5 3:.5:F5 3.5:.5:Eb5, 4:1:D5^Eb5! 5:.5:C5, 5.5:.5:B4 6:.9:C5 7:1.6:G4^Ab4',92);bass(1,'b');comp(1,'F6','F6',1,.85);beat(1,S2);
  line('lead',2,'0:.95:Bb4^Ab4! 1:.95:Db5 2:.95:F5 3:.9:G5 4:.5:Ab5! 4.5:.5:G5, 5:1.9:F5^G5 7:.5:Db5, 7.5:.5:F5 8:.95:Bb5!',94);bass(2,'d');comp(2,'b7','b6',0,.85);beat(2,S1);
  line('lead',3,'0:2.8:Ab5^Bb5! 4:.9:G5 5:.9:F5, 6:.9:Db5 7:1.7:Bb4^C5',93);     bass(3,'e');comp(3,'b7','b6',2,.85);beat(3,S2);
  line('lead',4,'0:.45:B4 .5:.95:C5! 1.5:.45:B4, 2:.95:C5 3:.45:B4, 3.5:.45:C5 4:.45:D5! 4.5:.45:Eb5 5:1.8:F5^E5 7:.45:Eb5 7.5:.45:D5, 8:.9:C5',93);bass(4,'a');comp(4,'F','F6',1,.85);beat(4,S1);
  line('lead',5,'0:.45:E5 .5:.95:F5! 1.5:.45:E5, 2:.95:F5 3:.45:G5 3.5:.45:Ab5 4:.45:B5! 4.5:1.4:C6 6:.45:B5, 6.5:.45:Ab5 7:.45:G5 7.5:.45:F5, 8:.45:Eb5 8.5:.45:D5,',95);bass(5,'b');comp(5,'F','F6',0,.85);beat(5,S2);
  line('lead',6,'0:1.4:Eb5^D5! 1.5:.45:G5 2:.45:Eb5 2.5:.45:C5, 3:.9:D5 4:.9:G5^Ab5! 5:.9:G5^Ab5 6:.9:G5^Ab5! 7:.45:Ab5 7.5:.45:B5 8:.45:C6! 8.5:.45:D6',97);
  line('lead',6,'4:.9:C5, 5:.9:C5, 6:.9:C5,',88);                                 bass(6,'c');comp(6,'C','C',3,.85);beat(6,S1);
  line('lead',7,'0:.9:C6^Db6! 1:.45:B5 1.5:.45:Ab5 2:.45:G5! 2.5:.45:F5, 3:.45:E5 3.5:.45:Db5, 4:.45:C5! 4.5:.45:B4 5:1.9:G4^Ab4! 7:1.8:F4^G4',95);bass(7,'g');comp(7,'b7','F6',1,.85);beat(7,{...F2,s:'....X.............',H:'..............x...',L:'................X.'});

  // F. the surprise: the band stops and it is Satie alone at the piano, his low F and his two chords a bar, still in nine
  open('Satie alone',4);
  const satie=(b,l)=>{[[2,4.7,60],[7,1.9,52]].forEach(([t,d,v])=>['Ab3','C4','F4'].forEach((n,j)=>S.notes.piano.push({t:r4(b*B+t),d,p:PP(n)-(j==2?0:0),v:J(v*l,2),o:r4(.02+j*.02)})));
    S.notes.bass.push({t:b*B,d:8.8,p:PP('F2'),v:J(66*l,2)});};
  line('lead',0,'2:1.05:C5 3:1.05:Eb5 4:3:D5! 7:2:C5,',74,0,{leg:1,o:.05});satie(0,1);
  line('lead',1,'0:8.6:B4^C5',72,0,{leg:1,o:.04});satie(1,.94);
  line('lead',2,'2:1.05:C5 3:1.05:Eb5 4:3:D5! 7:2:C5,',78,0,{leg:1,o:.04});satie(2,1.02);beat(2,{D:'..............o...',d:'..............o.o.'},.8);
  line('lead',3,'0:8.4:F5^E5!',82,0,{leg:1,o:.02});satie(3,1.05);
  beat(3,{D:'X.......X..x......',d:'....x.o...o.......',b:'............xx....',l:'..............x...',t:'................x.',L:'.................x'},.95);

  // G. everybody: the tune with the Rhodes in unison an octave down, then the vibes answer the guitar's question
  open('Everybody',8);S.hits.push({t:0,k:K.C,v:76});
  const uni=(b,s,l)=>{line('lead',b,s,l);line('piano',b,s.replace(/:([3-9]\.\d+):/g,':2.8:'),l-20,-12,{o:.018});};
  uni(0,'2:1:C5 3:1:Eb5! 4:2.95:D5! 7:1.7:C5',96);                 bass(0,'a',1.04);beat(0,T1);
  uni(1,'0:3.65:B4^C5! 4:2.5:B4^C5 7:.5:B4, 7.5:.5:C5 8:.9:D5',94); bass(1,'b',1.04);beat(1,T2);
  uni(2,'2:.5:C5 2.5:.5:D5, 3:1:Eb5! 4:1.95:D5! 6:.5:Eb5, 6.5:.5:D5, 7:1.7:C5',96); bass(2,'a',1.04);beat(2,T1);
  uni(3,'0:3.65:F5^E5! 4:4.4:F5^E5!',98);                          bass(3,'f',1.04);beat(3,F1);
  line('lead',4,'1:.95:C5 2:.95:D5 3:.95:E5 4:.95:F5! 5:1.9:G5^F5 7:.95:B5! 8:.9:G5',99);bass(4,'a',1.04);comp(4,'F','F9',1,1.04);beat(4,T1);
  line('lead',5,'0:1.75:F5! 2:2.6:F5^G5 5:.45:G5, 5.5:.45:Ab5 6:.45:B5! 6.5:.45:C6 7:.45:B5 7.5:.45:Ab5, 8:.9:G5',96);bass(5,'f',1.04);comp(5,'F9','F6',0,1.04);beat(5,T2);
  line('lead',6,'0:3.65:F5^G5! 4:4.65:E5^F5!',98);                 bass(6,'a',1.04);comp(6,'F','M',2,1.04);beat(6,T1);
  line('lead',7,'0:3.65:C5^Db5! 4:4.65:B4^C5!',97);                bass(7,'b',1.04);comp(7,'F','o',1,1.04);beat(7,F2);

  // H. Satie's cadence, then the whole band walks his falling tail together and lands on F
  open('Last word',3);
  line('lead',0,'0:1.75:G4^Ab4! 2:6.2:F4^G4',94);                  bass(0,'a');comp(0,'Fl','F6',1);beat(0,G1);
  const tail='4:1.4:C5! 5.5:.45:C5, 6:.9:B4! 7:.9:Ab4 8:.85:G4!';
  line('lead',1,tail,94);line('piano',1,tail,74,-12,{o:.015});line('bass',1,'0:1.3:F2! 1.5:.4:F2, 2:.9:Ab2 4:1.3:C3! 5.5:.4:C3, 6:.9:B2 7:.9:Ab2 8:.85:G2',90);
  beat(1,{k:'X.......X..xX.x.X.',x:'....X.............',h:'x.o.x.o...........',c:'......x...........',s:'........X...x.x.X.'},.92);
  line('lead',2,'0:8:F4! 2:.9:C5, 3:.9:Eb5, 4:4.4:D5',86);line('bass',2,'0:7:F2!',84);
  ['Ab3','C4','D4'].forEach((n,j)=>S.notes.piano.push({t:0,d:4.5,p:PP(n),v:J(58,2),o:r4(j*.03)}));
  S.hits.push({t:0,k:K.k,v:66},{t:0,k:K.C,v:62},{t:0,k:K.D,v:60},{t:7,k:K.d,v:40},{t:8,k:K.D,v:46});

  const byT=(a,b)=>a.t-b.t;for(const s of secs){for(const k in s.notes)s.notes[k].sort(byT);s.hits.sort(byT);}
  const O=finish(secs,{title:'Gnossienne in Nine',bpm:256,num:9,den:8,group:[2,2,3,2],spb:2,swing:.5,rev:.2,drumVol:.42,feel:.4,fs:'straight',key:{r:5,sc:'harm'},
    lanes:{piano:{inst:'rhodesbark',vol:.88},bass:{inst:'dbpizz',vol:.21},lead:{inst:'vibhard',vol:.9}},
    fx:{drums:{cmp:.35,rev:.1},bass:{cmp:.35,flt:-.1},piano:{rev:.16,pan:-.22},lead:{rev:.24,dly:.08,dt:1,fb:.18,pan:.14}},
    label:'Gnossienne No. 1, 9/8 vibes groove, public domain',worked:'gn98',
    why:'Satie wrote his Gnossienne with no bar lines; here each of his 4/4 bars becomes a bar of nine, counted 4+5. His empty first beat goes to the bass and the long D is leaned on in the group of three. The bass figure is the falling end of his third phrase. In the middle the band stops and he plays alone.'});
  const set=(n,o)=>Object.assign(O.sec[n],o);
  set(2,{inst:{piano:'gretsch'},vol:{piano:1,lead:1.25}});
  set(1,{vol:{lead:1.1}});set(3,{inst:{lead:'gretsch'},vol:{lead:1.7}});set(4,{vol:{lead:.95}});
  set(5,{inst:{lead:'salgrand',piano:'salwarm'},vol:{lead:1.8,piano:.55,bass:1.5}});set(7,{vol:{lead:1.1}});
  return O;
}

// ---------- Aquarium (Saint-Saens, 1886), broken-beat jazz in A minor, 11/8 as 2+2+3+2+2, 280 eighths a minute.
// The four even quarters of the tune (E D# E D#) become 2, 2, 3 and 4 eighths, so the water always tilts; the falling
// fifth lands one eighth before the long group. The tune's half step D#-E is also the bass hook. Hollowbody guitar has
// the tune first over a few low harp notes, then vibes over Rhodes, then a written grand solo built on the half step.
// UNVERIFIED: melody and harmony were rebuilt from written descriptions of the piece, not checked against a score.
// The bass line, the comping, "Bubbles", the solo and the D-pedal "Deep water" are new and not from Saint-Saens.
function aquarium(){
  const {R,J,r4}=kit(1886),N=11;
  // chord: bass, harp voicing top to bottom, rootless keys voicing
  const C={
    Am:[33,[81,76,72,71,64],[55,59,60,64]], F7:[33,[81,77,75,71,69],[53,57,59,63]], Dm:[33,[81,76,74,69,65],[53,57,60,64]],
    D9:[33,[81,78,76,72,66],[54,57,60,64]], Fm:[32,[80,77,72,68,65],[53,56,60,63]], G:[31,[83,79,74,71,67],[53,57,59,62]],
    Eb7:[31,[79,75,73,69,67],[51,55,57,61]], E7:[28,[80,77,74,71,68],[53,56,59,62]], AmC:[36,[81,76,72,69,64],[55,57,60,64]],
    B7:[35,[81,78,75,71,69],[51,57,60,63]], D:[38,[81,78,74,69,66],[54,57,60,64]],
    Em:[40,[79,76,74,71,66],[54,55,59,62]], Ed:[40,[79,76,73,70,67],[52,55,58,61]],
    DmP:[38,[77,76,74,69,65],[53,57,60,64]], Bb7:[38,[80,76,74,70,65],[53,56,58,62]], AmD:[38,[79,76,72,69,67],[55,59,60,64]],
    A:[33,[85,81,76,73,69],[57,61,64,71]]};
  // where the chords change inside each bar of the tune (in eighths)
  const FORM=[[[0,'Am'],[2,'F7'],[4,'Am'],[7,'F7']],[[0,'Am'],[3,'Dm']],[[0,'Am'],[2,'F7'],[4,'Am'],[7,'F7']],[[0,'Am'],[3,'D9']],
    [[0,'Am'],[2,'F7'],[4,'Am'],[7,'Fm']],[[0,'G'],[2,'Eb7'],[4,'G'],[7,'E7']],[[0,'AmC'],[2,'B7'],[4,'AmC'],[7,'D']],[[0,'E7']]];
  const EARLY=FORM.map(f=>f.map(([t,c])=>[t==2?1.5:t,c])); // when the tune leans early, the harmony leans with it
  const at=(f,t)=>{let c=f[0][1];for(const [u,k] of f)if(u<=t+1e-6)c=k;return c;};
  // harp: 22 sixteenths, digits pick a voice of the chord (4 = lowest); sounded an octave down, top voices unused, so it stays under the tune
  const HP=['......3.4.....2..3....','..4..3......2.4.......','......4.2.....3...4...','..3..4....2.....4.3...'];
  const HD=['....4.3.......2.4.....','......3.2.......4.....'];
  const harp=(S,b,f,pat,lvl=1)=>{for(let i=0;i<22;i++){const c=pat[i];if(c=='.')continue;const t=i/2,G=[0,4,8,14,18].includes(i);
    S.notes.piano.push({t:r4(b*N+t),d:1.1,p:C[at(f,t)][1][+c]-12,v:J((G?66:50+5*Math.sin(i/22*Math.PI*2))*lvl,4),o:r4((R()-.4)*.05)});}};
  const comp=(S,b,f,hits,lvl=1)=>hits.forEach(([t,d,v],k)=>C[at(f,t)][2].forEach((p,j)=>
    S.notes.piano.push({t:r4(b*N+t),d,p,v:J((v+(j==3?5:0))*lvl,3),o:r4(j*.014+(k?.02:0))})));
  const put=(S,lane,b,s,lvl=1,o={})=>bars(s).forEach((bar,k)=>{const n=bar.reduce((a,x)=>a+x[2],0);if(Math.abs(n-N)>.01)throw Error('bar '+k+' sums to '+n+' in '+s.split('|')[k]);bar.forEach(([p,t,d])=>{if(p==null)return;
    const arch=Math.sin(Math.PI*Math.min(1,(t+1)/10))*9,x={t:r4((b+k)*N+t),d:r4(d*(d>=2?.95:.88)),p:p+(o.oct||0),v:J(((d>=2?91:t%1?76:85)+arch-4)*lvl,4),o:r4(.015+R()*.03)};
    S.notes[lane].push(x);
    if(o.dbl&&d>=1.5)S.notes[lane].push({...x,p:x.p-12,v:x.v-16,o:r4(x.o+.012)});
    });});
  const grace=(S,lane,b,t,p,v)=>S.notes[lane].push({t:r4(b*N+t-.25),d:.22,p,v:J(v,4)});
  // the bass hook: root, root pushed, then D#-E into the long groups; same rhythm every bar, new notes for each chord
  const BA=['A1:1 r:.5 A1 r:1 D#2:.5 E2 A1:1 r:1.5 G2:.5 A2:1 r:1 D#2:.5 E2 G1 G#1','A1:1 r:.5 A1 r:1 C2:.5 C#2 D2:1 r:1.5 C2:.5 D2:1 r:.5 F2:.5 E2 D2 B1 G#1',
    'A1:1 r:.5 A1 r:1 D#2:.5 E2 A1:1 r:1 E2:.5 G2 A2:1 r:.5 A2:.5 G2 E2 D#2 D2','A1:1 r:.5 A1 r:1 C2:.5 C#2 D2:1 r:1.5 C2:.5 D2:1 r:1 F#2:.5 A2 C3 B2',
    'A1:1 r:.5 A1 r:1 D#2:.5 E2 A1:1 r:1.5 G1:.5 G#1:1 r:1 C2:.5 F2 G#2 F#2','G1:1 r:.5 G1 r:1 C#2:.5 D2 G1:1 r:1.5 D#2:.5 E2:1 r:1 B1:.5 D2 G#1 B1',
    'C2:1 r:.5 C2 r:.5 B1:.5 D#2 B1 C2:1 r:1.5 C#2:.5 D2:1 r:1 F#2:.5 A2 F#2 F2','E2:1 r:.5 E1 r:1 G#1:.5 B1 E1:1 r:1.5 D2:.5 E2:1 r:2 B1:.5 G#1'];
  const BE=['E2:1 r:.5 E1 r:1 F2:.5 E2 E1:1 r:1.5 E2:.5 F2:1 r:1 C2:.5 B1 F1 E1','E2:1 r:.5 E1 r:1 F2:.5 E2 E1:1 r:1 B1:.5 D2 F2:1 r:1.5 A1:.5 F1 E1','E2:1 r:.5 E1 r:1 F2:.5 E2 E1:1 r:1.5 G2:.5 F2:1 r:.5 F2:.5 D#2 C2 B1 F1'];
  const bass=(S,b,s,lvl=1)=>bars(s)[0].forEach(([p,t,d])=>{if(p==null)return;S.notes.bass.push({t:r4(b*N+t),d:r4(d*.9),p,
    v:J((t==0?98:d>=1?86:74)*lvl,4),o:r4(R()*.03)});});
  // drums: 22 sixteenths a bar, groups on 0 4 8 14 18
  const K={kick:'st_kick',snare:'st_snare',ghost:'st_snare',hat:'st_chh',open:'st_ohh',ride:'st_ride',rim:'st_xstick',crash:'st_crash'};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,4)};if(o)h.o=r4(o);S.hits.push(h);};
  const GR={
    in:{kick:'X..x....x....X........',rim:'....X.............X...',ghost:'......g...g....g....g.',hat:'x.x.x.x.x.xxx.x.x.x.x.'},
    a:{kick:'X..x....x....X..x.....',snare:'....X.............X...',ghost:'..g..g.g..g.g..g....gg',hat:'x.xxx.x.x.x.xxx.x.x.x.'},
    a2:{kick:'X..x...x..X..X.....x..',snare:'....X............X....',ghost:'.g....g..g.g...g...g..',hat:'x.x.x.xxx.x.x.x.xxx...',open:'....................x.'},
    b:{kick:'X..x....x.X..X.....x..',snare:'....X.......X.....X...',ghost:'..g..gg..g....gg....g.',hat:'x.xxx.x.xxx.x.x.x.xxx.'},
    b2:{kick:'X..x...x.....X.x....x.',snare:'....X......X.....X....',ghost:'.g...g...g..g.g....g..',hat:'xxx.x.x.x.xxx.x.x.x...',open:'....................x.'},
    r:{kick:'X..x....x....X..x.....',snare:'....X.......X.....X...',ghost:'.g....g..gg...g.g...g.',ride:'x.x.x.xxx.x.x.x.x.xxx.'},
    r2:{kick:'X..x...x..X..X......x.',snare:'....X............X....',ghost:'..g..g..g..g.gg....g..',ride:'x.xxx.x.x.x.xxx.x.x.x.'},
    deep:{kick:'X..x.........X........',rim:'........x.........x...',hat:'....x.......x.......x.'},
    fill:{kick:'X..x....x....X........',snare:'....X......X....gXg.XX',ghost:'..g..g.g.....g........',hat:'x.x.x.x.x.x.x.........'},
    stop:{kick:'X...X.................',snare:'....X.........g.gXg.XX'}};
  const drums=(S,b,pat,lvl=1)=>{for(const role in pat)for(let i=0;i<22;i++){const c=pat[role][i];if(c=='.')continue;const G=[0,4,8,14,18].includes(i);let v;
    if(role=='ghost'&&R()<.22||(role=='hat'||role=='ride')&&!G&&R()<.1)continue; // no two bars quite alike
    if(role=='kick')v=c=='X'?53:42; else if(role=='snare')v=c=='X'?94:28; else if(role=='rim')v=c=='X'?74:56; else if(role=='ghost')v=26+R()*14;
    else if(role=='open')v=56; else v=(G?76:i%2?42:58)+R()*8;
    hit(S,b*N+i/2,role,v*lvl,role=='snare'||role=='rim'?.05:role=='ghost'?.03:role=='hat'?.02*R():0);}};
  const T=['E5:2 D#5:2 E5:3 D#5:4','E5:3 A4:6 r:2','E5:2 D#5:2 E5:2.5 D#5:4.5','E5:3 A4:6 r:2',
    'E5:2 D#5:2 E5:3 C5:4','D5:2 C#5:2 D5:3 B4:4','C5:2 B4:2 C5:3 A4:4','B4:5 G#4:2 r:4'];
  // second time round the long notes lean early and the ends of phrases answer
  const T2=['E5:1.5 D#5:2.5 E5:3 D#5:4','E5:.5 F5 E5 D#5 E5:1 A4:3.5 C5:1 B4:.5 C5 A4:2 r:.5','E5:2 D#5:1.5 E5:3.5 D#5:4','E5:3 A4:3 r:1 A4:.5 C5 E5 F#5 E5:1.5 r:.5',
    'E5:1.5 D#5:2.5 E5:2.5 C5:4.5','D5:1.5 C#5:2.5 D5:2.5 B4:4.5','C5:1.5 B4:2.5 C5:.5 D5 C5:1 B4:.5 C5 A4:4','B4:4 G#4:3 r:4'];
  // Rhodes comping, one rhythm per bar of the form
  const CP=[[[0,1.4,62],[5.5,1,56],[9,.5,52]],[[0,.6,58],[3,2.5,62]],[[2,1.2,60],[7,1.8,60]],[[0,.5,56],[3,1.5,62],[9.5,.5,52]],[[0,1,60],[2.5,.6,54],[7,1.6,62]],[[0,1.2,60],[5,.8,54],[8,1.4,62]],[[0,1.2,62],[2,1.2,58],[4,1,60],[7,2.5,64]],[[0,3.5,66],[7,.5,58],[8.5,.5,60]]];
  // Lead lane: only The tank uses a mono-sampled sound (hofner); it stops 4 eighths early so its tail never meets the stereo grand.
  const secs=[];
  {const S=sec('Glass',2);S.inst={lead:'hofner'};S.vol={piano:2};bass(S,0,BA[0],.95);bass(S,1,BA[1],.95);harp(S,1,FORM[1],HP[1],.95);drums(S,0,GR.in,.8);drums(S,1,GR.in,.95);secs.push(S);}
  {const S=sec('The tank',8);S.inst={lead:'hofner'};S.vol={lead:1.95,piano:1.6};for(let b=0;b<8;b++){harp(S,b,FORM[b],HP[(b*3+(b>3?1:0))%4]);bass(S,b,BA[b],.95);drums(S,b,b==7?GR.fill:b%2?GR.a2:GR.a);}
    put(S,'lead',0,T.join('|'));[[2,0,74],[4,0,74],[5,0,72]].forEach(([b,t,p])=>grace(S,'lead',b,t,p,58));hit(S,0,'crash',58);secs.push(S);}
  {const S=sec('Bubbles',4);S.inst={lead:'salgrand',piano:'rhodessoft'};S.vol={piano:1.5,lead:2};const f=[[0,'Em'],[2,'F7'],[4,'Em'],[7,'F7']];
    // only the half step, moved around the bar with holes in it, over E sliding to F
    put(S,'lead',0,'E5:.5 D#5 E5:1 r:2 B4:.5 D5 E5:1 r:1.5 D#5:.5 E5 r:2.5|r:1 E5:.5 D#5 r:.5 E5:.5 G5:1 r:1 E5:.5 D#5 E5:1.5 r:.5 A4:.5 B4 D#5:1 r:1|'+
      'E5:.5 D#5 E5 F5 E5 D#5 r:1 E6:.5 D#6 E6:1 r:1 D#6:.5 C6 A5 F5 D#5:1 r:1|r:.5 B4:.5 D5 D#5 E5:1 r:8',1);
    for(let b=0;b<3;b++){comp(S,b,f,b==1?[[0,1.2,62],[8.5,1,54]]:[[1,.5,56],[4,1.4,60],[8.5,1,54]]);
      bass(S,b,BE[b],.95);drums(S,b,b%2?GR.r2:GR.r,.95);}
    comp(S,3,FORM[7],[[0,1.6,64],[2,.5,60]]);S.notes.bass.push({t:33,d:1.4,p:40,v:94},{t:35,d:3.5,p:28,v:90});drums(S,3,GR.stop);secs.push(S);}
  {const S=sec('Reflection',8);S.inst={lead:'vibhard',piano:'rhodessoft'};S.vol={lead:1.3,piano:1.6};for(let b=0;b<8;b++){comp(S,b,EARLY[b],CP[b],.92);bass(S,b,BA[b]);drums(S,b,b==7?GR.fill:b%2?GR.b2:GR.b);}
    put(S,'lead',0,T2.join('|'),1.04);[[4,0,74],[5,0,72],[6,0,71]].forEach(([b,t,p])=>grace(S,'lead',b,t,p,60));hit(S,0,'crash',66);secs.push(S);}
  {const S=sec('Grand solo',8);S.inst={lead:'salgrand',piano:'rhodessoft'};S.vol={piano:1.4,lead:1.5};
    for(let b=0;b<8;b++){comp(S,b,FORM[b],CP[b]);bass(S,b,BA[b]);drums(S,b,b==7?GR.fill:b%2?GR.r2:GR.r);}
    put(S,'lead',0,['r:1 E5:.5 D#5 E5:1 A5:1 C6:1.5 B5:.5 A5:1 D#5:.5 F5 A5 B5 A5:1 r:1','E5:1 C5:.5 D5 E5:1 A4:2.5 r:.5 C5 D5 F5 A5 G5:1 F5:.5 E5 D5:1',
      'E6:1 D#6:.5 E6 r:.5 C6 A5 E5 G#5 A5 C6 E6 D6 C6 B5 A5 F5 D#5 F5:1 A5:1','C6:1.5 B5:.5 A5:1 F#5:1.5 E5:.5 F#5 A5 C6 E6 F#6:1.5 E6:.5 C6:1 r:1',
      'E6:.5 D#6 E6 C6 D#6 B5 A5 F5 E5 A5 C6 E6:1 D6:.5 C6:1 G#5:.5 F5 C6:1.5 r:.5','r:1 D6:3 C#6:.5 D6 B5 G5 r:1.5 E5:.5 G#5 B5 D6:1 B5:.5 r:.5',
      'C6:.5 B5 C6 A5 B5:1 F#5:.5 D#5 E5:2.5 r:1 F#5:.5 A5 C6 E6:1 D6:.5 r:.5','G#5:.5 B5 E6:2 r:.5 D#6:.5 E6 F6 E6 D6 B5 G#5 E5:1 r:3'].join('|'),1.06);hit(S,0,'crash',68);secs.push(S);}
  // the floor drops away: the tune a fifth lower over a D pedal, its last step rising a third, on soft vibes
  {const S=sec('Deep water',4);S.inst={lead:'vibsoft'};S.vol={lead:.75,piano:1.6};const f=[[0,'DmP'],[2,'Bb7'],[4,'DmP'],[7,'Bb7']],g=[[0,'DmP'],[3,'AmD']];
    for(let b=0;b<4;b++){harp(S,b,b%2?g:f,HD[b%2],.95);drums(S,b,b==3?GR.stop:GR.deep,.85);S.notes.bass.push({t:b*N,d:b%2?6.5:8.5,p:38,v:J(86)},{t:b*N+(b%2?8:9),d:1.5,p:b==3?40:b%2?33:45,v:J(68)});}
    put(S,'lead',0,'A4:2 G#4:2 A4:3 G#4:4|A4:3 C5:7 r:1|A4:2 G#4:2 A4:3 G#4:4|A4:2 B4:.5 A4 C5:6 r:2',.96);secs.push(S);}
  {const S=sec('Surface',4);S.inst={lead:'salgrand',piano:'rhodessoft'};S.vol={lead:1.75,piano:1.5};for(let b=0;b<4;b++){comp(S,b,EARLY[b+4],[[[0,.6,64],[3,.5,56],[7,1.6,64]],[[0,.6,64],[5,.5,58],[7,1.6,64]],[[0,.6,64],[4,.5,56],[6.5,.4,56],[8,1,64]],[[0,.6,66],[3,1.5,62],[8.5,.5,58]]][b],1.05);bass(S,b,BA[b+4],1.03);drums(S,b,b==3?GR.fill:b%2?GR.b2:GR.b,1.03);}
    put(S,'lead',0,'E5:1.5 D#5:2.5 E5:3 C5:4|D5:1.5 C#5:2.5 D5:3 B4:4|C5:1.5 B4:2.5 C5:3 A4:4|B4:.5 C5 B4 A#4 B4:3 G#4:2 r:4',1.03,{dbl:true});hit(S,0,'crash',72);secs.push(S);}
  // the original ends in A major: the half step one last time with the bass hook, then four low harp notes and a low C#
  {const S=sec('Light',2);S.inst={lead:'salgrand'};S.vol={lead:1.5,piano:1.5};put(S,'lead',0,'E5:2 D#5:2 E5:6 r:1|r:1 C#4:9 r:1',.9);
    [45,52,57,64].forEach((p,i)=>S.notes.piano.push({t:r4(11+i*.5),d:r4(10-i*.6),p,v:J(58-i*3,3)}));
    S.notes.bass.push({t:0,d:.9,p:33,v:94},{t:1.5,d:.45,p:33,v:78},{t:3,d:.45,p:39,v:80},{t:3.5,d:.45,p:40,v:84},{t:4,d:6,p:33,v:92},{t:11,d:10,p:33,v:84});hit(S,0,'kick',46);hit(S,1.5,'kick',44);hit(S,4,'kick',54);hit(S,11,'kick',46);hit(S,4,'ride',58);hit(S,2,'rim',56,.04);secs.push(S);}
  const S=finish(secs,{bpm:280,num:N,den:8,group:[2,2,3,2,2],spb:2,swing:.5,rev:.2,drumVol:.5,feel:.4,fs:'straight',key:{r:9,sc:'harm'},title:'Aquarium in Eleven',
    lanes:{piano:{inst:'harp',vol:.5},bass:{inst:'ebass',vol:.25},lead:{inst:'hofner',vol:.8}},
    fx:{drums:{cmp:.45,rev:.08},bass:{cmp:.4},piano:{rev:.25,pan:-.2},lead:{rev:.16,pan:.12}},
    label:'Aquarium, 11/8 broken-beat jazz, public domain',worked:'aq118'});
  secs.forEach((s,i)=>{if(s.inst)S.sec[i].inst=s.inst;if(s.vol)S.sec[i].vol=s.vol;});
  // every written bar must fill eleven eighths
  [...T,...T2,...BA,...BE].forEach(s=>{const n=bars(s)[0].reduce((a,x)=>a+x[2],0);if(Math.abs(n-N)>.01)throw Error('bar sums to '+n+': '+s);});
  for(const s of S.sec)for(const k in s.notes)for(const n of s.notes[k])if(n.t>=s.bars*N)throw Error('late note '+s.name+' '+k+' '+n.t);
  return S;
}

// ---------- La Folia (traditional; the later-folia theme Vivaldi varied in his op. 1 no. 12, 1705), 10/8 funk
// counted 2+2+3+3, D minor, 276 eighths a minute. Each pair of theme bars makes one 10/8 bar: the bar that moves gets
// the short 2+2, the bar that holds gets the long 3+3. Theme and ground as printed in Grove's Dictionary ("Folia").
function folia(){
  const {R,J,r4}=kit(1705);
  // note strings in eighths: ! accent, ',' ghost, ~ mordent, + double stop, r rest; a length sticks until changed
  const parse=(str)=>{let d=1;const bad=[],res=str.split('|').map((b,bi)=>{let t=0;const out=[];for(const tok of b.trim().split(/\s+/)){
    const [h,dd]=tok.split(':');if(dd)d=+dd;const fl=h.match(/[!,~]/g)||[],nm=h.replace(/[!,~]/g,'');
    if(nm!='r')out.push({t,d,p:nm.split('+').map(PP),a:fl.includes('!'),g:fl.includes(','),m:fl.includes('~')});t+=d;}
    if(Math.abs(t-10)>1e-6)bad.push('bar '+(bi+1)+' has '+t+': '+b);return out;});if(bad.length)console.log(bad.join('\n'));return res;};
  const inKey=p=>[0,2,3,5,7,8,10].includes(((p-2)%12+12)%12), up=p=>{let q=p+1;while(!inKey(q))q++;return q;};
  const play=(S,lane,str,{lvl=1,gate=.92,oct=0,b0=0,base=84}={})=>{const B=parse(str),n=B.length;B.forEach((bar,bi)=>{
    const arc=.94+.1*Math.sin(Math.PI*(bi+.6)/n);                       // each phrase swells and settles
    bar.forEach((x,i)=>{const T=(bi+b0)*10+x.t,v=(x.a?base+18:x.g?base-24:base+(x.t%1?-7:0))*lvl*arc+(x.p[0]-72)*(lane=='bass'?0:.35);
      const o=r4((x.a?0:.012)+(R()-.5)*.03),main=x.p[0]+oct;
      if(x.m){S.notes[lane].push({t:r4(T),d:.22,p:main,v:J(v,3)},{t:r4(T+.25),d:.22,p:up(main),v:J(v-16,3)},{t:r4(T+.5),d:r4((x.d-.5)*gate),p:main,v:J(v-6,3)});}
      else S.notes[lane].push({t:r4(T),d:r4(Math.max(.2,x.d*gate)),p:main,v:J(v,3),o});
      x.p.slice(1).forEach((q,k)=>S.notes[lane].push({t:r4(T),d:r4(x.d*gate),p:q+oct,v:J(v-15,3),o:r4(o+.025*(k+1))}));});});};

  // ---- harmony: rootless voicings, close to each other; the ground as Grove prints it (Bb in bar 7, C-C#-D in bar 14)
  const V={Dm:[53,60,64,69],A7:[55,61,64,70],C:[52,58,62,67],F:[57,60,65,67],Dn:[57,60,65,69],As:[55,62,64,69],Bb:[58,62,65,69],Gm:[58,62,65,69],D6:[53,59,64,69]};
  const H=[[[0,'Dm'],[4,'A7']],[[0,'Dm'],[4,'C']],[[0,'F'],[4,'C']],[[0,'Dm'],[2,'Bb'],[4,'A7']],
           [[0,'Dn'],[4,'A7']],[[0,'Dn'],[4,'C']],[[0,'F'],[4,'C'],[7,'A7'],[8,'Dn']],[[0,'Gm'],[2,'As'],[3.5,'A7'],[4,'Dm']]];
  const at=(b,t)=>{let c;for(const [s,n] of H[b%8])if(s<=t)c=n;return c;};
  // comping cells: [eighth, length, which voices, velocity]; broken low/high like a guitarist's thumb and fingers
  const CELL=[[[.5,.4,[1,2],58],[1.5,1.1,[0,2,3],68],[5,.4,[1,2,3],62],[6.5,.4,[0,1],50],[8.5,1,[1,2,3],66]],
              [[1.5,.4,[1,2,3],66],[3,.4,[0,2],54],[5.5,.9,[0,1,3],66],[8,.4,[1,2],54],[9,.5,[1,2,3],60]],
              [[.5,.4,[2,3],56],[1.5,.4,[0,1,2],64],[2.5,.9,[1,2,3],66],[5,.4,[0,1],54],[6,.4,[2,3],58],[8.5,.4,[0,1,3],66]],
              [[1.5,1.8,[0,1,2,3],64],[5.5,1.2,[1,2,3],66],[7.5,.4,[0,2],50]]];
  const comp=(S,b,h,k,lvl=1)=>CELL[k].forEach(([t,d,ix,v])=>{const c=V[at(h,t)];ix.forEach((i,j)=>
    S.notes.piano.push({t:r4(b*10+t),d,p:c[i],v:J(v*lvl-(j?4:0),4),o:r4(j*.018+R()*.01)}));});

  // ---- kit first (kick with the bass, snare on groups 2 and 4, ghosts between), a little cajon; 20 sixteenths a bar, groups on steps 0, 4, 8, 14
  const K={low:'cajon',slap:'cajonslap',gh:'cajonslap',clap:'clap',sh:'lf_chh',kick:'rm_kick',sn:'st_snare',sg:'st_snare',crash:'st_crash',hat:'lf_chh',open:'rm_ohh'};
  const LV={low:72,slap:66,gh:28,clap:70,sh:34,kick:74,sn:77,sg:30,crash:78,hat:50,open:52};
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:K[k],v:J(v,5)};if(o)h.o=o;S.hits.push(h);};
  const drums=(S,b,pat,lvl=1)=>{for(const k in pat)for(let i=0;i<20;i++){const c=pat[k][i];if(!c||c=='.')continue;
    if((k=='gh'||k=='sg')&&R()<.22)continue;const g=[0,4,8,14].includes(i);
    let v=LV[k]*(c=='X'?1.12:c=='o'?.62:.9)*(g?1.05:i%2?.86:1);if(k=='sh'||k=='hat')v+=R()*10-5;
    hit(S,b*10+i/2,k,v*lvl,k=='slap'||k=='sn'?.025:k=='sh'?.015:0);}};
  //                 2   2   3     3
  const G={
    in1:  {low:'X...x...X.....x.....',hat:'..x...x...x.x...x.x.',sg:'.......g.....g.....g'},
    in2:  {kick:'X.......X....x......',sn:'....x.........X.....',hat:'..x...x...x.x...x.x.',sg:'.g.....g.g.g....g.gg',clap:'........x.....x.....'},
    th1:  {kick:'X..x....X....x......',sn:'....x.........X.....',sg:'.g....g..g.g....g..g',hat:'x.x.x.x.x.x.x.x.x.x.',low:'..........o.......o.'},
    th2:  {kick:'X..x....X.......x...',sn:'....x.........X.....',sg:'..g..g.g..g..g....g.',hat:'x.x.x.x.x.x.x...x.x.',low:'......o.....o.......'},
    dia1: {low:'X.....x.X....x......',slap:'....x.........x.....',gh:'.g....g..g.g....g..g',sh:'x.x.x.x.x.x.x.x.x.x.',kick:'X.......X...........'},
    dia2: {low:'X..x....X.......x...',slap:'....x.........x.....',gh:'..g..g.g..g..g....g.',sh:'x.x.x.x.x.x.x.x.x.x.',kick:'X.......X...........'},
    dia3: {kick:'X..x....X....x......',sn:'....x.........x.....',sg:'.g....g..g.g....g..g',sh:'x.x.x.x.x.x.x.x.x.x.',low:'......o...........o.'},
    dia4: {kick:'X.......X..x....x...',sn:'....x.........x.....',sg:'..g..g.g..g..g....g.',sh:'x.x.x.x.x.x.x.x.x.x.',low:'...o........o.......'},
    bas:  {kick:'X.......X...........',sn:'....o.........x.....',sg:'..g...g....g....g...',hat:'....x...x.....x.....'},
    bas2: {kick:'X.......X..x........',sn:'....o.........x.....',sg:'.g....g...g..g....g.',hat:'....x...x.....x...x.'},
    sol1: {kick:'X.....x.X..x........',sn:'....X.........X.....',sg:'.g.g..g..g..g...g..g',hat:'x.x.x.x.x.x.x.x.x.x.'},
    sol2: {kick:'X..x....X....x......',sn:'....X.........X.....',sg:'..g..g.g..g....g..g.',hat:'x.xxx.x.x.x...x.x.x.',open:'............x.......'},
    fin1: {kick:'X.x.....X.x.....x...',sn:'....X.........X.....',sg:'.g....g....gg....g.g',hat:'x.x.x.x.x.x.x.x.x.x.'},
    fin2: {kick:'X.x.....X.x.......x.',sn:'....X.........X.....',sg:'...g..gg.g..g...g...',hat:'x.x.x.x.x.x.x.x.x.x.'},
    fin3: {kick:'X..x....X..x.....x..',sn:'....X.........X.....',sg:'.g...gg..g..g..gg...',hat:'x.xxx.x.x.xxx.x.xxx.',low:'......x......x......'},
    brk:  {kick:'X...X...X...........',sn:'....x.........X...xx',sg:'......g....g.g..g...',hat:'x.x.x.x.x.x.........',clap:'..............X.....'},
    fill: {kick:'X..x....X...........',sn:'....x.........X..x.x',sg:'.g.g..g...g.g..g..g.',hat:'x.x.x.x.x...........',low:'...........x....x...'},
    fill2:{kick:'X.......X..x........',sn:'....X.....x..xX..xxX',sg:'.g.g..g..g..g..gg...',hat:'x.x.x.x.x.x.........'},
    back: {kick:'........X.x.........',sn:'..............X..x.x',sg:'...........g.g..g.g.',hat:'....o.o.x.x.x.x.....'},
  };
  const groove=(S,n,a,c,f,lvl=1)=>{for(let b=0;b<n;b++)drums(S,b,b==n-1?G[f]:G[b%4==3||b%2?c:a],lvl);};
  const strum=(S,lane,t,ps,d,v,gap=.05)=>ps.forEach((p,j)=>S.notes[lane].push({t:r4(t+j*gap),d,p,v:J(v-(j?0:-4),4)}));

  const secs=[];
  // 1. cajon and hat lay out the count, the guitar strums once, the bass leans in
  {const S=sec('Count in',2);drums(S,0,G.in1,.95);drums(S,1,G.in2,1);
    strum(S,'lead',0,[50,57,62,65,69],3.4,82);strum(S,'lead',14,[49,57,61,64,70],2.4,74);
    play(S,'bass','r:7 D2:.5 r F2 E2 r D2 | r:4 A1!:1.5 A2:.5 r G2 A2 r G2 E2 C#2 A1',{base:86,gate:.8});secs.push(S);}

  // 2. the theme, plain, then in sixths
  {const S=sec('The folia',8);groove(S,8,'th1','th2','fill',.95);[0,3,1,0,2,3,1,3].forEach((k,b)=>comp(S,b,b,k,.92));
    play(S,'lead','D5!:2 D5:1.5 E5,:.5 C#5!:3.5 r:.5 A4, Bb4 C#5 E5 | D5!:2 D5:1 C5:.5 D5 E5!~:4 r:2 | F5!:2 F5:1.5 G5:.5 E5!:3 r:.5 C5, D5 E5 F5 E5 |'+
      'D5:.5 C#5 D5!:2.5 E5:.5 C#5!~:4.5 r:1.5 | D5+F4!:2 D5+F4:1.5 E5+G4:.5 C#5+E4!:3 Bb4:.5 A4, G4, A4 C#5 E5 | D5+F4!:2 D5:1 C5:.5 D5 E5+G4!~:5 r:1 |'+
      'F5+A4!:2 F5+A4:1.5 G5+Bb4:.5 E5+G4!:3 E5+G4:1 F5+A4:2 | D5+Bb4!:2 D5:1.5 C#5:.5 D5!~:4 r:2');
    play(S,'bass','D2!:1 r:.5 D3 r:1 C3:1 A1!:1.5 r:1 A2:.5 r:1 G2:1 E2 | D3!:1 r:.5 A2 r:1 B2:1 C3!:1.5 r:1 C2:.5 r:1 G2:1 E2 |'+
      'F2!:1 r:.5 F3 r:1 F2:1 E2!:1.5 r:1 G2:.5 r:1 C2:1 C#2 | D2!:1 r:.5 D3 Bb1!:1 F2 A1!:1.5 r:1 A2:.5 r:3 |'+
      'D2!:.5 r:1 D3:.5 r:1 F2:1 A1!:1 r:1.5 E2:.5 r:1 A2:1 C#2 | D2!:1 r:.5 D3 r:1 D2:.5 B2 C3!:1 r:1.5 G2:.5 r:1 E2:1 G2 |'+
      'F2!:1 r:.5 F3 r:1 A2:1 C2!:1.5 r:1 C3:.5 C#3!:1 D3! A2 | G2!:1 r A2! r:.5 C#2 D2!:2 r:1 D3:.5 r:1 A2:.5 C3 C#3',{base:88,gate:.82});
    S.vol={lead:1.65,drums:.68,bass:1.25};secs.push(S);}

  // 3. Vivaldi's two violins chasing each other, here guitar and harp; the gap closes from half a bar to a canon to sixths
  {const S=sec('Two chase',8);['dia1','dia2','dia1','dia2','dia3','dia4','dia3','fill'].forEach((g,b)=>drums(S,b,G[g],b<4?.82:1));
    play(S,'lead','D5!:.5 A4 D5 F5 E5 D5 C#5 E5 C#5!:1 r:5 | D5!:.5 A4 D5 F5 D5 C5 D5 F5 E5!:1 r:5 | r:5 C5!:.5 E5 G5 F5 E5 D5 C5 Bb4 G4 Bb4 | r:5 C#5!:.5 D5 E5 G5 F5 E5 D5 C#5 Bb4 A4 |'+
      'D5!:1 D5:.5 E5 F5 E5 D5 C#5 C#5!:1.5 E5:.5 A5!:1 r:3 | D5!:1 D5:.5 E5 F5 E5 D5 C5 E5!:1.5 G5:.5 C6!:1 r:3 | F5!:.5 E5 F5 A5 G5 F5 E5 G5 E5! D5 E5 G5 E5 C5 E5! C#5 D5! F5 A5:1 |'+
      'D5!:1 Bb4:.5 D5 C#5!:1 E5:.5 C#5 D5!:1 r:5',{base:88,gate:.85});
    play(S,'piano','r:5 A5!:.5 G5 E5 C#5 Bb4 A4 C#5 E5 G5 Bb5 | r:5 G5!:.5 F5 E5 C5 Bb4 G4 C5 E5 G5 Bb5 | F5!:.5 C5 F5 A5 G5 F5 E5 G5 E5!:1 r:5 | D5!:.5 C#5 D5 F5 D5! F5 Bb5 D6 C#6!:1 r:5 |'+
      'r:4 E5!:1 E5:.5 F5 G5 F5 E5 D5 C#5!:2 | r:4 G5!:1 G5:.5 A5 Bb5 A5 G5 F5 E5!:2 | A4!:.5 G4 A4 C5 Bb4 A4 G4 Bb4 G4! F4 G4 Bb4 G4 E4 G4! E4 F4! A4 D5:1 | D5!:.5 Bb4 G4 D5 C#5! Bb4 A4 G4 F4!:1 r:5',{base:84,gate:1.1});
    [[0,1.5],[0,3],[1,1.5],[1,3],[2,5.5],[2,7],[3,5.5],[3,7],[4,1.5],[5,1.5]].forEach(([b,t])=>{const c=V[at(b,t)];[c[0],c[1]==60?57:c[1]].forEach((p,j)=>S.notes.piano.push({t:b*10+t,d:.8,p,v:J(52),o:j*.02}));});
    play(S,'bass','D2!:1.5 D3:.5 r:1 A2:.5 r A1!:1 r:.5 A2 r G2, r:1 E2:.5 G2 A2 C#3 | D3!:1.5 D2:.5 r:1 F2:.5 B2 C3!:1 r:.5 C2 r G2 r:1 Bb2:.5 G2, E2 C2 |'+
      'F2!:1.5 F3:.5 r C3 A2 r C2!:1 r:.5 C3 r Bb2 r:1 G2:.5 E2, D2 C#2 | D2!:1 D3:.5 r Bb1!:1 r:.5 Bb2 A1!:1 r:.5 A2 r G2 r:1 E2:.5 F2 G2, C#2 |'+
      'D2!:.5 D3 r D2, C3 r A2 F2 A1!:1 E2:.5 G2 r A2 C#3:1 A2:.5 G2, E2 C#2 | D2!:.5 D3 r D2, F2 r A2 B2 C3!:1 G2:.5 E2, r C2 C3:1 Bb2:.5 G2 E2, G2 |'+
      'F2!:1 C3:.5 F3 r C3 A2 F2, C2!:1 E2:.5 G2 C3 G2, C#3!:1 D3!:1 F2:1 | G2!:1 Bb2:.5 G2 A2!:1 C#3:.5 A2 D2!:.5 D2, F2 A2 C3! A2 D3! C3 A2 F2 E2 C#2',{base:86,gate:.8});
    S.inst={piano:'harp'};S.vol={piano:.95,lead:1.7,drums:.7};secs.push(S);}

  // 4. the bass takes the running variation; the guitar only has the theme, knocked a sixteenth late
  {const S=sec('Bass variation',4);groove(S,4,'bas','bas2','fill',1);
    play(S,'bass','D2!:.5 D3 r A2 C3 D3 D2, D2 A1! A2 r G2 E2 G2 A2! Bb2 C#3 E3 C#3 A2 | D3! D3, D3 C3 A2 F2 D2 r C2! C3 r Bb2 G2 E2 C2! D2 E2 G2 Bb2 C3 |'+
      'F2! F3 r C3 A2 C3 F3 r E2! E3 r C3 Bb2 G2 E2! G2 C3 E3 G3:1 | D3!:.5 C#3 D3 r Bb2! A2 Bb2 D3 A1! r A2 G2 F2 E2 C#3! D3 E3 C#3 A2:1',{base:94,gate:.84});
    play(S,'lead','r:.5 D5!:1.5 r:.5 D5:1 E5:.5 r C#5!:2.5 r:3 | r:.5 D5!:1.5 r:.5 D5 C5 D5 r E5!~:2.5 r:3 | r:.5 F5!:1.5 r:.5 F5:1 G5:.5 r E5!:2.5 r:3 | r:.5 D5:1 C#5:.5 D5!:1.5 E5:.5 r C#5!~:1.75 r:3.75',{base:80});
    for(let b=0;b<4;b++)[[0,64],[4,60],[7,54]].forEach(([t,v])=>{const c=V[at(b,t)];[0,2,3].forEach((i,j)=>S.notes.piano.push({t:b*10+t,d:.45,p:c[i],v:J(v),o:j*.012}));});
    S.vol={bass:1.35,lead:1.8,drums:.85};secs.push(S);}

  // 5. the surprise: hands stop. Second half of the folia on harp over a falling bass (D C# C Bb A G), and the
  // cadence refuses to close: Bb over A, the flamenco ending
  {const S=sec('Hands stop',5);
    play(S,'lead','D5!:2 D5:1.5 E5:.5 C#5!:2 A5:1 G5, E5 C#5, | D5!:2 D5:1 C5:.5 D5 E5!:2 G5:1 Bb5 G5, E5, | F5!:2 F5:1.5 G5:.5 E5!:3 E5:1 F5!:2 | D5!:2 D5:1.5 C#5:.5 D5!:3 C#5!~:1.4 r:1.6',{base:78,gate:1.25});
    play(S,'bass','D3!:3.8 r:.2 C#3!:5.5 r:.5 | C3!:3.8 r:.2 Bb2!:5.5 r:.5 | A2!:3.8 r:.2 G2!:2.8 r:.2 C#2:1 D2:2 | G2!:2 A2:2 Bb2!:3 A1!:3',{base:74,gate:1});
    [[0,[57,65,69]],[4,[55,64,69]],[10,[57,65,69]],[14,[55,60,64]],[20,[60,65,69]],[24,[55,60,64]],[28,[53,57,62]],[30,[58,62,65]],[32,[55,62,64]],[34,[57,62,64]],[37,[55,58,64]]].forEach(([t,ps])=>
      ps.forEach((p,j)=>S.notes.piano.push({t:r4(t+.5*j+(j?.5:0)),d:1.8,p,v:J(50-j*3)})));
    [[34,'low',50],[37,'clap',58]].forEach(([t,k,v])=>hit(S,t,k,v));
    // bar 5: the Bb over A hangs, then bass and kit pick it up (the harp has to ring out before the guitar takes its lane)
    drums(S,4,G.back,.9);play(S,'bass','r:4 A1!:.5 r A2 r:1 G2:.5 r:1 E2:.5 C#2 r A1',{b0:4,base:88,gate:.8});
    S.inst={lead:'harp',piano:'salwarm'};S.vol={lead:.92,piano:1.2};secs.push(S);}

  // 6. guitar solo built from the theme's dotted cell: stated, lifted a third, broken open, then Vivaldi's string-crossing over a pedal
  {const S=sec('Guitar solo',8);['sol1','sol2','sol1','sol2','sol1','sol2','sol1','fill2'].forEach((g,b)=>drums(S,b,G[g],b<2?.86:1));[1,0,2,1,0,2,1].forEach((k,b)=>comp(S,b,b,k,.95));
    [[0,.5],[2,.5]].forEach(([t,d])=>V[at(7,t)].forEach((p,j)=>S.notes.piano.push({t:70+t,d,p,v:J(60),o:r4(j*.018)})));  // then out, so the grand is silent before the muted guitar
    play(S,'lead','D5!:1 D5:.5 E5 F5 E5 D5 r C#5!:1 C#5:.5 D5 E5 D5, C#5:1 r:2 | r:1.5 A5!:.5 C6 A5 G5 F5 E5!:1.5 G5:.5 E5 C5 Bb4, C5:1 r:1.5 |'+
      'A5!:.5 C6 A5 F5 C5 F5 A5 G5 Bb5! G5 E5 C5, E5 G5 Bb5! A5 G5 F5 E5 D5 | D5!:.5 C#5 D5 F5 Bb5! A5 Bb5 F5 C#5!~:3 r:3 |'+
      'D5!:.5 A4, A4, A5! A4, A4, F5! A4, E5! A4, A4, G5! A4, A4, F5! A4, E5 A4, C#5 A4, | D5!:.5 A4, A4, F5! A4, A4, A5! A4, G5! C5, C5, Bb5! C5, C5, A5! C5, G5 C5, E5 C5, |'+
      'A5!:.5 F5 A5 C6 r A5 F5 C5 Bb5! G5 E5 Bb4 C5 E5 G5! C#5 D5! F5 A5 D6! | Bb5!:.5 A5 G5 D5 C#5! E5 G5 Bb5 A5! r D5!:1 r:4',{base:90,gate:.88});
    play(S,'bass','D2!:.5 r D3 r C3 A2, D3 r A1!:1 A2:.5 r G2 A2 r E2 G2 A2 Bb2, C#3 | D3!:.5 r D2 r F2 A2, D3 B2 C3!:1 C2:.5 r E2 G2 r Bb2 G2 E2 D2, C2 |'+
      'F2!:.5 F3 r C3 r A2 C3 F2 C2!:1 C3:.5 r Bb2 G2 r E2 G2 E2, C2 C#2 | D2!:1 D3:.5 D2, Bb1!:1 Bb2:.5 F2 A1!:.5 A2 r E2 G2 A2 C#3! r E3 C#3 A2 G2 |'+
      'D2!:.5 D2, D3 r A2 r C3 D3 A1!:.5 A1, A2 r G2 E2 C#2! E2 G2 r A2 C#3 | D3!:.5 D3, D2 r F2 r A2 B2 C3!:.5 C3, C2 r E2 G2 Bb2! G2 E2 r D2 C2 |'+
      'F2!:.5 F3 E3 C3 r A2 C3 F2 C2!:1 G2:.5 C3 Bb2 G2 C#3!:1 D3!:1 A2:.5 F2 | G2!:.5 G2, Bb2 D3 A2! G2 E2 C#2 D2!:1 D3:.5 r C3 A2 F2! r E2 F2 A2 C#3',{base:90,gate:.8});
    hit(S,0,'crash',72);S.vol={bass:1.05,lead:1.5,drums:.8};secs.push(S);}

  // 7. everyone: theme in octaves on the grand, muted guitar in sixteenths underneath, bass running, half as busy for four bars, then all of it
  {const S=sec('Folia, everybody',8);['fin1','fin2','fin1','brk','fin3','fin1','fin3','fill2'].forEach((g,b)=>drums(S,b,G[g]));
    const L='D5!:2 D5:1.5 E5:.5 C#5!:3 A5:.5 G5 E5 C#5 Bb4 A4 | D5!:2 D5:1 C5:.5 D5 E5!:3 G5:.5 Bb5 G5 E5 C5 E5 | F5!:2 F5:1.5 G5:.5 E5!:3 C6:.5 Bb5 G5 E5 D5 C5 | D5!:.5 C#5 D5!:2.5 E5:.5 C#5!:1.5 E5:.5 G5 Bb5 A5!:3 |'+
      'D5!:1.5 D5!:2 E5:.5 C#5!:1.5 E5 G5! Bb5 | D5!:1.5 D5! C5:.5 D5 E5!:1.5 G5 Bb5! C6 | F5!:1.5 F5!:2 G5:.5 E5!:3 E5!:1 F5!:2 | D5!:2 D5!:1.5 C#5:.5 D5!:3 A5:.5 G5 F5 E5 D5 C#5';
    play(S,'lead',L,{base:88});play(S,'lead',L,{base:74,oct:12});
    const AR={Dm:[57,62,65,69],Dn:[57,62,65,69],As:[57,62,64,67],A7:[57,61,64,67],C:[55,60,64,67],F:[57,60,65,69],Bb:[58,62,65,70],Gm:[55,58,62,67]};
    const FG=[[0,2,1,3,2,1,3,2],[3,2,1,0,1,2,3,1],[0,1,2,3,0,2,3,2]];
    const MK=['x..x.xx.x..x.xx..x.x','.x.x..xxx..x..x.xx.x'];
    for(let b=0;b<8;b++)for(let i=0;i<20;i++){if(b<4?MK[b%2][i]!='x':(b+i)%11==7)continue;const c=AR[at(b,i/2)],g=[0,4,8,14].includes(i),k=i<8?i:(i-8)%6;
      S.notes.piano.push({t:b*10+i/2,d:.42,p:c[FG[b%3][k]],v:J((g?86:i%2?58:68)+(b>3?4:0),4),o:r4((R()-.5)*.03)});}
    play(S,'bass','D2!:.5 r D3 r:1.5 C3:1 A1!:.5 r A2 r:1 G2:.5 r:1 A1!:.5 r C#2 E2 | D3!:.5 r D2 r:2 B2:.5 C3! r C2 r:1 Bb2:.5 r:1 G2!:.5 r E2 G2 |'+
      'F2!:.5 r F3 r:1.5 C3:1 C2!:.5 r C3 r:1 G2:.5 r:1 E2!:.5 r C2 C#2 | D2!:.5 r D3 r Bb1! r Bb2 r A1! r A2 r:1 A1!:.5 r:3 |'+
      'D2!:.5 D3 r D2! D3 r C3 A2 A1! A2 r C#3! A2 r E3! C#3 r A2! G2 E2 | D3! D2 r D3! C3 A2 F2 B2 C3! C2 r G2! C3 r Bb2! G2 r C3! G2 E2 |'+
      'F2! F3 r F2! C3 A2 F2 E2 C2! C3 G2 E2 G2 C3 C#3!:1 D3!:1 A2:.5 F2 | G2! D3 Bb2 G2 A2! E2 C#2 E2 D2! D3 r D2, A2 C3 D3! C3 A2 F2 E2 C#2',{base:90,gate:.8});
    hit(S,0,'crash',84);hit(S,40,'crash',72);S.inst={lead:'salgrand',piano:'gtrmute'};S.vol={piano:1.4,bass:1.1,lead:.9,drums:.9};secs.push(S);}

  // 8. four long steps down, D C Bb A, one to a group; the last is the Bb over A from the harp section, left hanging; then one D
  {const S=sec('Four steps down',2);
    play(S,'lead','D5!:2 E5!:2 D5!:3 C#5+Bb4!:3 | r:4 D5!:2 r:4',{base:92,gate:1});
    play(S,'lead','D4!:2 E4!:2 D4!:3 C#4!:3 | r:4 D4!:2 r:4',{base:74,gate:1});
    play(S,'bass','D3!:1.8 r:.2 C3!:1.8 r:.2 Bb2!:2.8 r:.2 A1!:3 | r:4 D2!:2 r:4',{base:94,gate:1});
    [[0,[53,57,62],1.7],[2,[52,55,60],1.7],[4,[53,58,62],2.6],[7,[55,58,64],4.5],[14,[53,57,62],2]].forEach(([t,ps,d])=>ps.forEach((p,j)=>S.notes.piano.push({t,d,p,v:J(76),o:r4(j*.02)})));
    // the A and its Bb ring over the bar line
    for(const k of ['lead','bass'])for(const n of S.notes[k])if(n.t==7)n.d=4.5;
    drums(S,0,{kick:'X...X...X.....X.....',sg:'..g...g....g........',hat:'x...x...x.....x.....'});
    hit(S,14,'kick',98);hit(S,14,'sn',88);
    S.inst={lead:'salgrand',piano:'gretsch'};S.vol={lead:.85,piano:1.1,drums:.85};secs.push(S);}

  const out=finish(secs,{bpm:276,num:10,den:8,group:[2,2,3,3],spb:2,swing:.5,rev:.16,drumVol:.5,feel:.4,fs:'straight',key:{r:2,sc:'harm'},title:'La Folia',
    lanes:{piano:{inst:'salgrand',vol:.5},bass:{inst:'ebass',vol:.21},lead:{inst:'gretsch',vol:1.2}},
    fx:{drums:{cmp:.4,rev:.1},bass:{cmp:.4,flt:-.1},piano:{rev:.2,pan:-.22},lead:{rev:.2,dly:.07,dt:.75,fb:.18,pan:.12}},
    label:'La Folia, 10/8 funk, public domain',worked:'lf108',
    why:'The later-folia theme Vivaldi varied in 1705, counted 2+2+3+3. Every moving bar of the old sarabande takes the short half and every held bar the long half, so two theme bars make one bar of ten.'});
  out.sec.forEach((s,i)=>{if(secs[i].inst)s.inst=secs[i].inst;if(secs[i].vol)s.vol=secs[i].vol;});
  return out;
}

// ---------- Pavane op. 50 (Faure, 1887), 5/4 brushed jazz in F# minor at 190. Each 4/4 bar of the score keeps its first
// half as two beats and lets the second half lean out to three; underneath the pulse runs 4+3+3 eighths, so the bass
// lands on 1, 3 and the "and" of 4. Archtop guitar, clarinet and flute share the tune over Rhodes and double bass.
function pavane(){
  const {R,J,r4}=kit(1887);
  const hit=(S,t,k,v,o)=>{const h={t:r4(t),k:'br_'+(k=='hat'?'chh':k),v:J(v,4)};if(o)h.o=o;S.hits.push(h);};
  // melody text: N:beats, / slide from a semitone below, ^ mordent (note, step above, note), = octave doubled below,
  // ~ slurred, ' accented, ? ghosted; the arc shapes the loudness bar by bar
  const STEP=p=>[1,2,4,6,8,9,11].includes((p+2)%12)?2:([1,6,8,9,11,2,4].includes((p+1)%12)?1:2);
  const tune=(S,str,arc,o={})=>{const lane=o.lane||'lead';str.split('|').forEach((b,bi)=>{let t=0,d=1;for(const tok of b.trim().split(/\s+/)){
      const m=tok.match(/^([\/^=~'?]*)([A-Gr][#b]?\d?)(?::([\d.]+))?$/);if(m[3])d=+m[3];const T=bi*5+t,f=m[1];
      if(m[2]!='r'){const p=m[2]=='B#4'?72:PP(m[2]);let v=(o.v||84)*(arc[bi]||1)+(t==0?4:t==2?6:t==3.5?4:0)+(d>=1.5?4:d<=.25?-6:t%1?-5:0);
        if(f.includes("'"))v+=8;if(f.includes('?'))v-=22;
        const N=S.notes[lane],lay=r4((R()-.35)*.05),len=d>=1?d*.96:d*(o.short||.92);
        const push=(t,d,p,v,x)=>N.push(Object.assign({t:r4(t),d:r4(d),p,v:J(v,3),o:lay},x));
        if(f.includes('/')&&T>=.14)push(T-.13,.13,p-1,v-24);
        if(f.includes('^')){const q=p+STEP(p);push(T,.17,p,v-4);push(T+.17,.17,q,v-14,{lg:1});push(T+.34,len-.34,p,v-6,{lg:1});}
        else push(T,len,p,v,f.includes('~')?{lg:1}:{});
        if(f.includes('=')){const n=N[N.length-1];N.push({t:n.t,d:n.d,p:p-12,v:n.v-10,o:r4(Math.min(.1,lay+.015))});}
      }
      t+=d;}
    if(Math.abs(t-5)>.02)throw Error('bar '+bi+' has '+t+' beats: '+b);});};
  // chords: bass root, rootless voicing
  const CH={
    Fsm9:[42,[52,56,57,61]],Dmaj9:[38,[54,57,61,64]],E13:[40,[50,56,61]],Csm7:[37,[52,56,59]],Dlow:[38,[52,54,57,61]],Bm9:[35,[50,54,57,61]],
    Cs_sus:[37,[54,59,63]],Cs_alt:[37,[53,57,59,64]],A69:[45,[54,59,61,64]],Fsm9h:[42,[57,61,64,68]],Bm9h:[47,[57,61,62,66]],Em9:[40,[55,59,62,66]],
    A13:[45,[55,59,61,66]],Gsm7b5:[38,[54,56,62]],Cs_h:[37,[53,59,64,69]],A69l:[45,[52,54,59]],A7_G:[43,[57,61,64,66]],D_Fs:[42,[50,57,61]],
    Dmaj7:[38,[54,57,61,64]],Bm6:[35,[54,56,62]],Cs7b9:[37,[53,59,62]],Gmaj:[43,[54,57,59,62]]};
  // comping: [beat, length, which chord of the bar, level]; pushed, short or left out, never on every beat
  const COMP=[[[.5,1.2,0,60],[2,1.3,1,68],[4.5,.4,1,48]],[[0,.45,0,62],[1.5,1.8,1,70]],[[.5,.4,0,56],[2,.45,1,64],[3.5,1.3,1,66]],
    [[0,1.7,0,64],[3.5,.5,1,66]],[[1,.45,0,58],[2.5,.45,1,58],[3.5,1.3,1,66]]];
  const comp=(S,b,cs,k,lvl=1)=>COMP[k].forEach(([t,d,w,v])=>{const vo=CH[cs[w]][1];vo.forEach((p,j)=>{if(t%1&&d<.5&&j==0&&vo.length>3)return;
    S.notes.piano.push({t:r4(b*5+t),d:r4(d),p,v:J((v+(j==vo.length-1?6:0))*lvl,3),o:r4(j*.014+.01)});});});
  // bass: chord 1 on the one, chord 2 on beat 3, a push on the "and" of 4, and a lead-in to the next root
  const near=(p,q)=>{while(q-p>6)q-=12;while(p-q>6)q+=12;return q<33?q+12:q;};
  const bass=(S,b,cs,nx,k=0,lvl=1)=>{const a=CH[cs[0]][0],c=CH[cs[1]][0],n=CH[nx][0],up=n+(R()<.5&&n>34?-1:1),c5=c+7>50?c-5:c+7;
    const P=[[[0,1.35,a,96],[1.5,.4,near(c,a+7),68],[2,1.4,c,92],[3.5,.9,c5,88],[4.5,.45,up,72]],
      [[0,.9,a,96],[1,.4,a+12>52?a:a+12,64],[1.5,.4,a+7>50?a-5:a+7,74],[2,1.4,c,90],[3.5,.45,c+12>52?c:c+12,86],[4,.4,c5,66],[4.5,.45,up,74]],
      [[0,1.8,a,94],[2,.9,c,90],[3,.4,c5,62],[3.5,1.3,c,88]]][k];
    P.forEach(([t,d,p,v])=>S.notes.bass.push({t:r4(b*5+t),d,p,v:J(v*lvl,4)}));};
  const walk=(S,b,ps,lvl=1)=>ps.forEach((p,i)=>S.notes.bass.push({t:b*5+i,d:.92,p,v:J([96,82,92,80,86][i]*lvl,4)}));
  // brushes: ten eighths a bar, felt 4+3+3
  const DR={
    a:{kick:'x......o..',snare:'g.o.g..Xg.',hat:'x.xxx.xx.x',pedal:'..x....x..'},
    a2:{kick:'x...o.....',snare:'.go.gg.X.g',hat:'x.x.xxxxx.',pedal:'..x....x..'},
    b:{kick:'x...o..x..',snare:'g.x.g.gX.g',ride:'x.xxx.xx.x',pedal:'..x....x..'},
    b2:{kick:'x.....ox..',snare:'.gx.gg.X.x',ride:'x.x.xxx.xx',pedal:'..x....x..'},
    w:{kick:'x.o.x.o.x.',snare:'g.xg.g.X.g',ride:'x.xxx.xxx.',pedal:'..x...x...'},
    rim:{kick:'x.........',rim:'....x..x..',hat:'x.x.x.xx..'},
    fill:{kick:'x...x.....',snare:'g.xgxgX.XX',ride:'x.x.......',tomhi:'.....x....',tomlo:'.......x.x'}};
  const drums=(S,b,pat,lvl=1,skip)=>{for(const k in pat){const s=pat[k];for(let i=0;i<10;i++){const c=s[i];if(c=='.'||(skip&&i>=skip))continue;
      const on=i==0||i==4||i==7;let v=c=='X'?86:c=='x'?66:c=='o'?48:28;
      if(k=='kick')v*=.72;if(k=='hat')v=on?70:i%2?42:54;if(k=='ride')v=on?72:i%2?46:58;if(k=='pedal')v=44;if(k=='rim')v=58;
      if(c=='g'&&R()<.2)continue;hit(S,b*5+i/2,k,v*lvl*(.95+R()*.1),k=='snare'?-.05:k=='hat'||k=='ride'?.01:0);}}};
  // the changes, half a bar of Faure to each chord
  const FA=[['Fsm9','Dmaj9'],['E13','Csm7'],['Dlow','Bm9'],['Cs_sus','Cs_alt'],['A69','Fsm9h'],['Bm9h','Em9'],['A13','Gsm7b5'],['Cs_h','Cs_h']];
  const FB=[['Fsm9','Dmaj9'],['E13','Csm7'],['Dlow','Bm9'],['Cs_sus','Cs_alt'],['A69l','A7_G'],['D_Fs','Em9'],['Dmaj7','Cs7b9'],['Fsm9','Fsm9']];
  const secs=[];
  {const S=sec('Steps',4);const c=['Fsm9','Dmaj9'];for(let b=0;b<4;b++){const cc=b<3?c:['Cs_sus','Cs7b9'];if(b)bass(S,b,cc,b==2?'Cs_sus':'Fsm9',b==3?1:0,.92);if(b>1)comp(S,b,cc,b==2?0:2,.85);drums(S,b,b?(b==3?DR.a2:DR.rim):DR.rim,.8+b*.05);}
    // the bass says the 4+3+3 alone, the guitar answers with the tune's little turn
    [[0,1.7,42,90],[2,1.3,38,86],[3.5,1.3,45,84]].forEach(([t,d,p,v])=>S.notes.bass.push({t,d,p,v}));
    tune(S,'r:5 | r:3.5 ?A3:.5 ?G#3:.5 ?A3:.5 | F#3:2 r:1.5 ?C#4:.5 ?B3:.5 ?C#4:.5 | A3:1.5 r:2 ?C#4:.5 ?D4:.5 ?E#4:.5',[1,.9,.92,1],{v:92});secs.push(S);}
  {const S=sec('Archtop',8);for(let b=0;b<8;b++){bass(S,b,FA[b],(FA[b+1]||['Fsm9'])[0],[0,0,1,2,0,1,0,1][b]);if(b!=7)comp(S,b,FA[b],[0,1,0,3,1,0,2,0][b]);drums(S,b,b==7?DR.a2:b%2?DR.a2:DR.a,b<4?.92:1);}
    comp(S,7,FA[7],0,.8);
    tune(S,"F#4:1.5 G#4:.5 /A4:2.5 B4:.5 | A4:.5 G#4 A4 F#4 G#4:2.5 A4:.5 | G#4:.5 F#4 G#4 E4 ^F#4:2 E#4:1 | C#4:4.5 r:.5 | "+
      "/C#5:1.5 D5:.5 'E5:2.5 F#5:.5 | E5:.5 D5 E5 C#5 D5:2.5 E5:.5 | D5:.5 C#5 D5 B4 ^C#5:2 B#4:1 | C#5:2 ?C#4:.5 D4 B3 C#4 A3 G#3",[.94,.97,1,.94,1.05,1.05,1,.92]);
    secs.push(S);}
  {const S=sec('Clarinet',8);for(let b=0;b<8;b++){bass(S,b,FB[b],(FB[b+1]||['Cs_sus'])[0],[1,0,0,1,0,1,0,2][b]);if(b<7)comp(S,b,FB[b],[4,0,1,2,0,1,3][b]);drums(S,b,b==7?DR.rim:b%2?DR.b2:DR.b,.95);}
    S.notes.bass.find(n=>n.t==13.5).p=35; // B1, not F#2, under the held E#
    tune(S,"F#4:1.5 G#4:.5 A4:1.5 A4:1 B4:.5 | A4:.5 ~G#4 ~A4 F#4:.5 G#4:1.5 r:.5 G#4:.5 ~A4:.5 | G#4:.5 ~F#4 ~G#4 E4 ^F#4:1.5 ~E#4:1.5 | C#4:3.5 r:.5 E4:.5 ~G#4:.5 | "+
      "A4:1.5 ~B4:.5 'C#5:2.5 ~D5:.5 | C#5:.5 ~B4 ~C#5 A4 ^B4:2.5 ~C#5:.5 | A4:.5 ~G#4 ~A4 F#4 ^F#4:1.5 ~E#4:1.5 | F#4:3 r:2",[.95,.98,1,.92,1.04,1.08,1,.92],{v:86});
    // Faure's own walk down the inner voice, F# C# F# A G# F# E D, into the major
    tune(S,'r:1 C#4:.5 F#4:.5 A4:1 G#4:.5 F#4:.5 E4:.5 D4:.5',[1],{lane:'piano',v:66});S.notes.piano.slice(-7).forEach(n=>n.t=r4(n.t+35));
    [52,56].forEach((p,j)=>S.notes.piano.push({t:35,d:3,p,v:54+j*3,o:.01*j+.01}));hit(S,0,'crash',50);secs.push(S);}
  {const S=sec('Bowed major',9);
    // the floor drops out: bowed bass steps down C# B A G#, the Rhodes breaks the chords, almost no drums
    const V=[[[49,[53,56,61,65]],[47,[53,56,61,63]]],[[45,[54,57,61,64]],[44,[54,60,63,66]]],[[49,[53,56,61,63]],[44,[52,56,59,64]]],[[45,[52,57,61,64]],[47,[54,57,61,66]]],
      [[44,[52,56,61,64]],[47,[54,57,61,66]]],[[44,[52,56,61,64]],[45,[54,59,61,66]]],[[40,[52,56,59,66]],[38,[54,59,61,66]]]];
    const AR=[[0,2,1,3,0,1,2,3,2,1],[0,1,3,2,0,2,1,3,-1,2],[0,2,3,1,0,1,3,2,1,-1]];
    V.forEach((c,b)=>{c.forEach(([r],i)=>S.notes.bass.push({t:b*5+i*2,d:i?2.95:1.95,p:r,v:J([70,72,74,76,78,82,90][b],3)}));
      AR[b%3].forEach((x,i)=>{if(x<0)return;S.notes.piano.push({t:r4(b*5+i/2),d:i<4?r4(1.9-i*.4):r4(Math.min(1.6,(10-i)*.48)),p:c[i<4?0:1][1][x],v:J((i==0||i==4||i==7?64:50)+b*1.5,4),o:r4(R()*.03)});});});
    S.notes.bass.push({t:35,d:4.95,p:37,v:84},{t:40,d:3.4,p:37,v:94});
    [49,56,57,54,56,59,61,57,59,56].forEach((p,i)=>S.notes.piano.push({t:35+i/2,d:.8,p,v:J(58+i*1.5,3)}));
    [59,62,64,61,62,65,68].forEach((p,i)=>S.notes.piano.push({t:40+i/2,d:i==6?.4:.7,p,v:J(74+i*3,3)}));
    tune(S,"C#5:1.5 ~D#5:.5 'E#5:2 D#5:.3333 ~E#5:.3333 ~F#5:.3334 | G#5:.5 ~F#5 A5 ~G#5 E#5:2.5 ~D#5:.5 | C#5:1.5 ~D#5:.5 'E5:2 D#5:.3333 ~E5:.3333 ~F#5:.3334 | G#5:.5 ~F#5 A5 ~G#5 E5:2.5 ~D#5:.5 | "+
      "C#5:1 B#4:.3333 ~C#5:.3333 ~D#5:.3334 E5:2.5 ~D#5:.5 | C#5:1 B#4:.3333 ~C#5:.3333 ~D#5:.3334 E5:1.5 r:.5 E5:.5 ~D#5:.5 | 'G#5:4 F#5:.3333 ~G#5:.3333 ~F#5:.3334",[.86,.9,.86,.92,.92,.98,1.08],{v:88});
    // the long trill on E#, slow at first, growing into a sudden stop
    {let t=35,i=0;S.notes.lead.push({t,d:1.02,p:77,v:80});t=36;while(t<43-.01){const w=t<37?.5:t<38?.3333:.25;S.notes.lead.push({t:r4(t),d:r4(w+.02),p:i%2?77:78,v:J(72+(t-36)*4.4+(i%2?4:0),2),lg:1});t+=w;i++;}
     S.notes.lead.push({t:43,d:.4,p:77,v:106});}
    for(let b=0;b<7;b++){hit(S,b*5+2,'pedal',46);hit(S,b*5+3.5,'pedal',52);if(b%2)hit(S,b*5+4.5,'rim',40);hit(S,b*5,'ride',44+b*2);if(b>3)[1,2.5,3.5].forEach(t=>hit(S,b*5+t,'ride',38+b*2));}
    for(let i=0;i<16;i++){hit(S,35+i/2,'snare',24+i*3.6+(i%3?0:8),-.05);if(i%2==0)hit(S,35+i/2,'ride',46+i*1.5);}hit(S,43,'kick',80);hit(S,43,'snare',92,-.05);hit(S,44.5,'tomlo',70);
    secs.push(S);}
  {const S=sec('Guitar solo',16);const FS=FA.concat(FB).map(c=>c[0][0]=='C'?['Cs_sus','Cs7b9']:c);
    for(let b=0;b<16;b++){const hi=b>=8;
      if(b<15)comp(S,b,FS[b],[0,1,4,2,3,0,2,1, 1,0,4,2,3,1,0,0][b],hi?.94:.85);
      if(b<8)bass(S,b,FS[b],FS[b+1][0],[1,0,1,0,0,1,1,1][b],1);
      drums(S,b,b==15?DR.rim:b==7||b==14?DR.fill:b%2?DR.b2:hi?DR.w:DR.b,hi?1.04:.98,b==15?1:0);}
    [[42,45,38,42,41],[40,44,37,40,37],[38,42,47,42,38],[37,41,44,47,46],[45,49,43,45,43],[42,45,40,43,44],[38,42,44,42,41]].forEach((w,i)=>walk(S,8+i,w));
    S.notes.bass.push({t:75,d:.9,p:42,v:100},{t:77,d:.5,p:42,v:84},{t:78.5,d:1.3,p:37,v:88});
    comp(S,15,FB[7],1,.8);
    // built from the tune's turn (A G# A F#) and its dotted climb; double time in the middle, then the tune in octaves
    tune(S,"r:.5 A4:.5 G#4 A4 'F#4:1.5 r:1.5 | r:.5 B4:.5 A4 B4 'G#4:1 r:.5 ?E4:.5 G#4 B4 | /C#5:1 A4:.5 F#4 E4 F#4 A4 C#5 /B4:1 | 'D5:.5 C#5 B4 G#4 E#4:1 r:.5 G#4:.5 B4 D5 | "+
      "/C#5:1.5 D5:.5 'E5:1 r:.5 C#5:.5 E5 G#5 | 'F#5:.5 E5 D5 C#5 /D5:1.5 B4:.5 ?G4 B4 | C#5:.5 E5 'G5 F#5 E5 C#5 A4 G#4 F#4:1 | E#4:.5 G#4 A4 B4 'D5 E5 D5 B4 G#4 E#4 | "+
      "F#4:.25 G#4 A4 B4 C#5 E5 G#5 F#5 'E5:.5 C#5 A4:1 r:1 | B4:.25 C#5 D5 E5 F#5 G#5 B5 G#5 'F#5:.5 E5 /B4:1 r:1 | 'A5:1 F#5:.5 E5 D5:.3333 C#5 B4 A4 B4 C#5:.3335 'D5:1 | /E#5:1.5 D5:.5 C#5 B4 A4 G#4 E#4:1 | "+
      "=A4:1 r:.5 =B4:.5 '=C#5:1 =C#5:.5 r:.5 '=D5:1 | =C#5:.5 =B4 =C#5 =A4 '=B4:1 =B4:.5 r:.5 '=C#5:1 | A5:.5 G#5 A5 F#5 'F#5 D5 B4 'E#5 D5 G#4 | A4:.25 B4 C#5 E5 F#5 G#5 A5 B5 '/C#6:3",
      [.86,.88,.92,.92,.98,1,.98,.96,1,1.03,1.05,1.02,1.1,1.12,1.08,1.05],{v:90,short:.88});
    hit(S,40,'crash',58);hit(S,60,'crash',54);secs.push(S);}
  {const S=sec('Flute',8);
    // the reprise walks: a chromatic floor under the same tune, up an octave
    const W=[[42,41,40,38,37],[40,44,37,40,37],[38,37,35,38,36],[37,44,41,37,46],[45,44,43,45,43],[42,38,40,45,39],[38,42,44,37,41],[42,45,44,42,40]];
    for(let b=0;b<8;b++){walk(S,b,W[b],1);comp(S,b,FB[b],[1,0,4,2,3,1,2,3][b],1.04);drums(S,b,b==7?DR.fill:b%2?DR.b2:DR.w,1.04);}
    S.notes.piano.filter(n=>n.t==13.5).forEach((n,j)=>n.p=[50,57,59,62][j]); // D A B D, clear of the held E#
    tune(S,"F#5:1.5 ~G#5:.5 'A5:1.5 A5:1 ~B5:.5 | A5:.5 ~G#5 ~A5 F#5 ^G#5:1.5 G#5:1 ~A5:.5 | G#5:.5 ~F#5 ~G#5 E5 ^F#5:1.5 ~E#5:1.5 | C#5:2 r:.5 C#5:.5 ~E#5 ~G#5 B5 ~G#5 | "+
      "'A5:1.5 ~B5:.5 'C#6:1.5 C#6:1 ~D6:.5 | C#6:.5 ~B5 ~C#6 A5 ^B5:1.5 B5:1 ~C#6:.5 | A5:.5 ~G#5 ~A5 F#5 ^F#5:1.5 ~E#5:1.5 | F#5:4 r:1",[.98,1,1,.94,1.05,1.08,1,.92],{v:88});
    hit(S,0,'crash',62);hit(S,20,'crash',54);secs.push(S);}
  {const S=sec('Last steps',6);
    // back to the intro's steps; the cadence slips to D instead of C#7, then home
    const c=[['Fsm9','Dmaj9'],['E13','Csm7'],['Dlow','Bm9'],['Dmaj9','Dmaj9']];
    for(let b=0;b<3;b++){bass(S,b,c[b],c[b+1][0],b==2?2:0,.94-b*.05);comp(S,b,c[b],[1,0,3][b],.85-b*.05);drums(S,b,b==2?DR.rim:DR.a,.9-b*.08);}
    tune(S,"F#4:1.5 G#4:.5 /A4:2.5 B4:.5 | A4:.5 G#4 A4 F#4 G#4:2.5 A4:.5 | G#4:.5 F#4 G#4 E4 ^F#4:2 E#4:1 | C#4:3.5 ?A3:.5 ?G#3 ?A3 | 'F#3:2 r:3 | r:5",[.95,.92,.86,.82,.84,1],{v:80});
    S.notes.bass.push({t:15,d:1.8,p:38,v:82},{t:17,d:1.3,p:38,v:74},{t:18.5,d:1.3,p:37,v:78},{t:20,d:9,p:42,v:86});
    [54,57,61,64].forEach((p,j)=>S.notes.piano.push({t:r4(15+j*.09),d:3.3,p,v:56+j*2}));
    [49,52,57,68,71,73].forEach((p,j)=>S.notes.piano.push({t:r4(20+j*.16),d:r4(9-j*.16),p,v:62-j*2+(j==5?6:0)}));
    hit(S,15,'kick',44);[17,18.5].forEach(t=>hit(S,t,'rim',46));hit(S,18.5,'pedal',46);hit(S,20,'kick',52);hit(S,20,'ride',58);hit(S,22,'rim',34);hit(S,23.5,'rim',28);secs.push(S);}
  const out=finish(secs,{title:'Pavane in Five',bpm:190,num:5,den:4,group:[2,3],spb:2,swing:.53,rev:.17,drumVol:.62,feel:.4,fs:'straight',key:{r:6,sc:'minor'},
    lanes:{piano:{inst:'rhodes',vol:.78},bass:{inst:'dbpizz',vol:.27},lead:{inst:'jazzgtr',vol:.88}},
    fx:{drums:{cmp:.3,rev:.12},bass:{cmp:.35,flt:-.1},piano:{rev:.22,pan:-.18},lead:{rev:.22,dly:.05,dt:.75,fb:.15,pan:.1}},
    label:'Pavane op. 50, 5/4 brushed jazz, public domain',worked:'pv54'});
  const I={Clarinet:{lead:'clarinet'},'Bowed major':{lead:'clarinet',bass:'dbarco'},Flute:{lead:'flute'}};
  const Vo={'Clarinet':{lead:1.12},'Bowed major':{piano:.95,lead:1.15,bass:.9},Flute:{lead:1.18}};
  out.sec.forEach(s=>{if(I[s.name])s.inst=I[s.name];if(Vo[s.name])s.vol=Vo[s.name];});
  return out;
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
  why: 'Arranged by hand in D minor: toms and the chant down low, then the concert grand hammers it in octaves over a dark Rhodes and a bass that stalks the 3+3+2+2. A grand solo over a falling bass line, and the chant returns up high to end on a held D minor. 250 eighths a minute.' },
  { id: 'ek138', tune: 'Erlkönig', by: 'Franz Schubert, 1815', style: '13/8 funk chase', make: erlking,
  why: 'Arranged by hand in G minor from Schubert\'s score: his galloping octaves become a muted guitar, and the bass run that opens the song is the riff. Archtop guitar tells the story, a muted trumpet is the child, whose cry comes back higher, and the Erlking sings on vibes in a major key. A Rhodes solo, then the band stops dead before the last two chords. 13/8 counted 3+3+3+2+2 at 288 eighths a minute.' },
  { id: 'gn98', tune: 'Gnossienne No. 1', by: 'Erik Satie, 1890', style: '9/8 Ethiopian-style jazz', make: gnossienne,
  why: 'Arranged by hand in F minor from Satie\'s score: the bass ostinato is the falling end of his own melody, and hard-mallet vibes play the tune with his crushed grace notes. A twangy guitar takes the third theme, the vibes solo, then the band drops away to leave the piano before everybody returns. 9/8 counted 4+5 at 256 eighths a minute.' },
  { id: 'aq118', tune: 'Aquarium', by: 'Camille Saint-Saëns, 1886', style: '11/8 broken beat', make: aquarium,
  why: 'Arranged by hand in A minor: the tune\'s rocking half step is also the bass hook, under a hollowbody guitar, then vibes over soft Rhodes, on an off-kilter broken beat. A solo on the concert grand grows out of the same half step, then it sinks an octave before it surfaces. The tune was rebuilt from descriptions, not a score. 11/8 counted 2+2+3+2+2 at 280 eighths a minute.' },
  { id: 'lf108', tune: 'La Folia', by: 'Traditional theme, 1600s', style: '10/8 funk', make: folia,
  why: 'Arranged by hand in D minor: the old theme\'s moving bars take the short half of the ten and its held bars the long half. Guitar and harp chase each other, the bass takes a variation, the band stops for the harp, then a guitar solo and everybody in for the finish. 10/8 counted 2+2+3+3 at 276 eighths a minute.' },
  { id: 'pv54', tune: 'Pavane', by: 'Gabriel Fauré, 1887', style: '5/4 brushed jazz', make: pavane,
  why: 'Arranged by hand in F# minor from Fauré\'s score: archtop guitar, clarinet and flute share the tune over brushes, Rhodes and double bass. In the middle the bass is bowed and a long trill winds up to a dead stop, then a guitar solo built from the tune\'s own turn. 5/4 counted 2+3 at 190 a minute.' }];
window.cadenceWorked = { LIST, make: id => { const w = LIST.find(x => x.id == id); if (!w) return null; const S = w.make(); S.why = w.why;
  // the same drum written twice on one step (a ghost under a backbeat) is one hit, the louder
  for (const x of S.sec) { const at = {}; for (const h of x.hits) { const q = h.k + '@' + h.t; if (!at[q] || h.v > at[q].v) at[q] = h; } x.hits = x.hits.filter(h => at[h.k + '@' + h.t] == h); }
  S.hits = S.sec[0].hits; return { w, S }; } };
})();
