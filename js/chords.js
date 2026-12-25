// Cadence: chords and scales in the piano rolls.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- chords and scales in the piano rolls
// S.key = {r: 0-11, sc: scale id} lights the scale's rows; CT holds this session's chord tool settings
const SCALES={major:['Major',[0,2,4,5,7,9,11]],minor:['Minor',[0,2,3,5,7,8,10]],dorian:['Dorian',[0,2,3,5,7,9,10]],mixo:['Mixolydian',[0,2,4,5,7,9,10]],lydian:['Lydian',[0,2,4,6,7,9,11]],
 harm:['Harmonic minor',[0,2,3,5,7,8,11]],melmin:['Melodic minor',[0,2,3,5,7,9,11]],pmaj:['Major pentatonic',[0,2,4,7,9]],pmin:['Minor pentatonic',[0,3,5,7,10]],blues:['Blues',[0,3,5,6,7,10]]};
const CHORDS=[['auto','From the key',null],['M','Major',[0,4,7]],['m','Minor',[0,3,7]],['7','7',[0,4,7,10]],['m7','m7',[0,3,7,10]],['M7','maj7',[0,4,7,11]],['h7','m7♭5',[0,3,6,10]],['o7','dim7',[0,3,6,9]],
 ['sus','7sus4',[0,5,7,10]],['6','6',[0,4,7,9]],['m6','m6',[0,3,7,9]],['9','9',[0,4,7,10,14]],['m9','m9',[0,3,7,10,14]],['M9','maj9',[0,4,7,11,14]],['69','6/9',[0,4,7,9,14]],['13','13',[0,4,10,14,21]],['alt','7alt',[0,4,10,15,20]]];
const VOICES=[['close','Close'],['shell','Shell (root, 3rd, 7th)'],['rlA','Rootless A (3-5-7-9)'],['rlB','Rootless B (7-9-3-5)'],['drop2','Drop 2'],['fourths','Fourths (So What)']];
const CT={on:false,ch:'m7',vo:'rlA',snap:false};
const keyOf=()=>S.key&&SCALES[S.key.sc]?S.key:null;
function toScale(p){const K=keyOf();if(!K)return p;const sc=SCALES[K.sc][1];for(let d=0;d<7;d++)for(const q of [p-d,p+d])if(sc.includes((q-K.r+120)%12))return q;return p}
// the chord's intervals above its root: a named type, or stacked thirds from the key's scale
function chordIv(p){if(CT.ch!='auto')return CHORDS.find(c=>c[0]==CT.ch)[2].slice();const K=keyOf();if(!K)return[0,3,7,10];
 const sc=SCALES[K.sc][1];if(sc.length<7)return[0,3,7,10];const deg=sc.indexOf((p-K.r+120)%12);if(deg<0)return[0,4,7];
 const at=j=>sc[(deg+j)%7]+12*Math.floor((deg+j)/7)-sc[deg];return[at(0),at(2),at(4),at(6),at(8)]}
function chordName(p,k){const iv=chordIv(p),has=x=>iv.some(y=>y%12==x),third=has(4)?'':has(3)?'m':'sus';const sev=has(11)?'maj7':has(10)?'7':has(9)&&has(6)?'dim7':'';
 if(CT.ch!='auto')return nname(p).replace(/\d+$/,'')+CHORDS.find(c=>c[0]==CT.ch)[1].replace(/^Major$/,'').replace(/^Minor$/,'m');
 return nname(p).replace(/\d+$/,'')+(third=='m'&&has(6)&&sev=='7'?'m7♭5':third+(sev=='maj7'&&third=='m'?'(maj7)':sev))}
function voiceIt(iv,vo){const third=iv.find(x=>[3,4,5].includes(x%12)),sev=iv.find(x=>[9,10,11].includes(x%12)&&x<12),fifth=iv.find(x=>[6,7,8].includes(x%12)),nine=iv.find(x=>x>12&&[13,14,15].includes(x))??(sev!=null?14:null);
 let ps;
 if(vo=='shell')ps=[0,third??7,sev??fifth??12];
 else if(vo=='rlA')ps=[third,fifth,sev,nine].filter(x=>x!=null);
 else if(vo=='rlB')ps=[sev,nine,third!=null?third+12:null,fifth!=null?fifth%12+12:null].filter(x=>x!=null);
 else if(vo=='drop2'){const c=iv.filter(x=>x<12).slice(0,4).sort((a,b)=>a-b);if(c.length>=4){c[c.length-2]-=12}ps=c.map(x=>x+12)}
 else if(vo=='fourths')ps=[0,5,10,15,19];
 else ps=iv;
 return[...new Set(ps)].sort((a,b)=>a-b)}
function chordAt(p,k){const D=LANES[k];let ps=voiceIt(chordIv(p),CT.vo).map(x=>p+x);
 while(Math.max(...ps)>D.hi&&Math.min(...ps)-12>=D.lo)ps=ps.map(x=>x-12);
 while(Math.min(...ps)<D.lo)ps=ps.map(x=>x+12);return ps.filter(x=>x<=D.hi)}
function chordBar(k){const K=keyOf();
 return `<details class="why chords" id="chordBox"${CT.on||K?' open':''}><summary>Chords and scales</summary><div class="fxin">
 <p class="hint">Pick a key to light its notes on the grid. Turn on Chords and one tap places a whole chord with that note as the root. Rootless and shell voicings are how jazz pianists comp; Fourths is the open, modal sound.</p>
 <div class="row"><label>Key <select id="keyR" aria-label="Key note"><option value="">None</option>${NN.map((n,i)=>`<option value="${i}"${K&&K.r==i?' selected':''}>${n}</option>`).join('')}</select></label>
 <select id="keySc" aria-label="Scale"${K?'':' disabled'}>${Object.entries(SCALES).map(([id,[n]])=>`<option value="${id}"${(K?K.sc:'major')==id?' selected':''}>${n}</option>`).join('')}</select>
 <button class="chip${CT.snap?' on':''}" id="keySnap" aria-pressed="${CT.snap}"${K?'':' disabled'}>Keep to the key</button></div>
 <div class="row"><button class="chip${CT.on?' on':''}" id="chOn" aria-pressed="${CT.on}">${CT.on?'Chords on':'Chords off'}</button>
 <label>Chord <select id="chT">${CHORDS.map(([id,n])=>`<option value="${id}"${CT.ch==id?' selected':''}>${n}</option>`).join('')}</select></label>
 <label>Voicing <select id="chV">${VOICES.map(([id,n])=>`<option value="${id}"${CT.vo==id?' selected':''}>${n}</option>`).join('')}</select></label></div>
 <small id="chordSay" role="status">${CT.ch=='auto'&&!K?'From the key needs a key with seven notes.':''}</small></div></details>`}
function chordWire(k){if(!$('#chordBox'))return;
 const keyset=()=>{const r=$('#keyR').value;snap();if(r==='')delete S.key;else S.key={r:+r,sc:$('#keySc').value};changed();view()};
 $('#keyR').onchange=keyset;$('#keySc').onchange=keyset;
 $('#keySnap').onclick=()=>{CT.snap=!CT.snap;view()};
 $('#chOn').onclick=()=>{CT.on=!CT.on;view()};
 $('#chT').onchange=e=>{CT.ch=e.target.value;CT.on=true;view()};
 $('#chV').onchange=e=>{CT.vo=e.target.value;CT.on=true;view()}}
