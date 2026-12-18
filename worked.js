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
const LIST = [{ id: 'mk78', tune: 'In the Hall of the Mountain King', by: 'Edvard Grieg, 1875', style: '7/8 funk', make: mountainKing,
  why: 'Arranged by hand: the drums start alone, the Rhodes creeps in, the bass takes Grieg\'s riff with octave pops and dead notes, a muted guitar doubles it two octaves up, then it climbs into F# on the ride, breaks down to bass and rim, and comes back full. 7/8 counted 2+2+3 at 240 eighths a minute.' }];
window.cadenceWorked = { LIST, make: id => { const w = LIST.find(x => x.id == id); if (!w) return null; const S = w.make(); S.why = w.why; return { w, S }; } };
})();
