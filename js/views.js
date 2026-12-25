// Cadence: the studio's tabs and views.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- views
const TICO={sampler:'sounds',setup:'settings'};
const TABS=[['drums','Drums','#f5dbae'],['piano','Piano',LANES.piano.col],['bass','Bass',LANES.bass.col],['lead','Lead',LANES.lead.col],['song','Song','#f2c868'],['sampler','Sampler','#e0644a'],['setup','Setup','#8fb3ab']];
const ART={drums:'labels/drums',piano:'labels/piano',bass:'labels/upright-bass',lead:'badges/lead',sampler:'badges/sampler',setup:'badges/setup'};
const famArt=id=>{const I=INST[id],F=I&&FAMS.find(f=>f[0]==I.f);return F?F[2]:''};
let tab='drums',noteLen=2;
function tabs(){$('#tabs').innerHTML=TABS.map(([k,n,c])=>`<button role="tab" aria-selected="${k==tab}" data-t="${k}">${TICO[k]?`<img class="ico" src="art/icons/${TICO[k]}.webp" alt="">`:`<span class="dot" style="background:${c}"></span>`}${n}</button>`).join('');
 for(const b of $('#tabs').children)b.onclick=()=>{tab=b.dataset.t;tabs();view()}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function view(){partLbl();spinLbl();if(tab!='sampler')micDrop();if(REC.on&&REC.k!==tab)recStop();for(const p of [...REC.held.keys()])keyOff(p); // the keys are redrawn, so their release would be missed
 // redrawing the same track keeps the grid where you had scrolled it; a new track starts with nothing selected
 const was=grids[0],keep=was&&SEL.tab===tab&&was.c.isConnected?[was.sc.scrollLeft,was.sc.scrollTop]:null;if(SEL.tab!==tab){SEL.tab=tab;SEL.on=false;SEL.set.clear();SEL.bars=null}
 grids=[];const P=$('#panel');
 if(tab=='drums')drumView(P);else if(LANES[tab])laneView(P,tab);else if(tab=='sampler')samplerView(P);else if(tab=='song')songView(P);else{setupView(P);P.insertAdjacentHTML('beforeend',awardsHTML())}
 if(ART[tab])($('#trk')||P).insertAdjacentHTML('afterbegin',`<img class="badge" src="art/${ART[tab]}.png" alt="" onerror="this.remove()">`)
 if(keep&&grids[0]){const g=grids[0];g.sc.scrollLeft=keep[0];g.sc.scrollTop=keep[1];g.keys.scrollTop=keep[1]}
 if(SEL.on&&SEL.bars&&edNow())selBars([...SEL.bars].filter(b=>b<S.bars))}
// one obvious way to wipe a whole track: every section, plus its sound settings, back to how a new beat starts
const WIPE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const trackHead=n=>`<div class="trackhead"><h2>${n}</h2><button class="btn danger wipe" id="clrTrack">${WIPE}Clear track</button></div>`;
const songLabel=()=>S.label?`<p class="songlabel gfoot">${esc(S.label)}</p>`:'';
// a track's settings live in a drawer above the grid, shut on a phone so the grid comes first; it stays how you left it
let trkOpen=false;try{const v=localStorage.getItem('cadence.drawer');if(v)trkOpen=v=='1'}catch(e){}
const trkBtn=()=>`<button class="chip${trkOpen?' on':''}" id="trkBtn" aria-expanded="${trkOpen}" aria-controls="trk">Settings</button>`;
function trkWire(){$('#trkBtn').onclick=e=>{trkOpen=!trkOpen;try{localStorage.setItem('cadence.drawer',trkOpen?'1':'0')}catch(x){}const b=e.currentTarget;b.classList.toggle('on',trkOpen);b.setAttribute('aria-expanded',trkOpen);$('#trk').hidden=!trkOpen}}
// with more than one section, a smaller button still clears just the section being edited
// with sections, each track gets a level for the section being edited: a share of its volume, 0 to 200%
const pct=g=>Math.round(g*100)+'%';
function lvlSay(k){const me=S.sec[S.cur],g=secVol(k),o=S.sec.filter(x=>x!==me&&x.vol&&x.vol[k]!=null).map(x=>x.id+' at '+pct(x.vol[k]));
 return(g===1?`Section ${me.id} plays at the track's volume.`:`Section ${me.id} plays this track at ${pct(g)} of its volume.`)+(o.length?' '+o.join(', ')+'.':'')}
const secLvl=k=>S.sec.length>1?`<div class="row slv"><label>Level in ${S.sec[S.cur].id} <input type="range" min="0" max="2" step=".05" value="${secVol(k)}" id="slv" aria-describedby="slvs"> <output id="slvo">${pct(secVol(k))}</output></label>
 <button class="chip" id="slvRst"${secVol(k)===1?' hidden':''}>Same as the song</button><small id="slvs">${lvlSay(k)}</small></div>`:'';
function lvlWire(k){const r=$('#slv');if(!r)return;let dn=0;
 const put=g=>{if(!dn){snap();dn=1}setSecVol(S.sec[S.cur],k,g);changed();$('#slvo').textContent=pct(secVol(k));$('#slvs').textContent=lvlSay(k);$('#slvRst').hidden=secVol(k)===1};
 r.oninput=()=>put(+r.value);r.onchange=()=>{dn=0};$('#slvRst').onclick=()=>{put(1);dn=0;r.value=1}}
// the Song tab's line under a section: the sounds it swaps in and the tracks it turns up or down
function secTags(x){const nm=k=>k=='drums'?'Drums':LANES[k].name,t=[];for(const k of SLV){const i=x.inst&&x.inst[k],g=x.vol&&x.vol[k];
 if(i||g!=null)t.push(esc(nm(k)+': '+[i?iname(i):'',g!=null?pct(g):''].filter(Boolean).join(' at ')))}return t.join(' · ')}
const secOnly=w=>S.sec.length>1?`<button class="btn" id="clr">Clear ${w} in ${S.sec[S.cur].id} only</button>`:'';
async function clearTrack(k){const dr=k=='drums',nm=dr?'drums':LANES[k].name.toLowerCase(),many=S.sec.length>1;
 const where=many?` in every section (${S.sec.map(x=>x.id).join(', ')})`:'';
 const what=dr?`every hit${where} and puts the drum rows, drum volume and 808 sound back to how a new beat starts`:`every note${where} and puts its sound, volume and mute back to how a new beat starts`;
 recStop();stash();snap();const B=blank(4,4,100);
 for(const x of S.sec){if(dr)x.hits=[];else x.notes[k]=[]}
 if(k=='bass')delete S.why;
 useSec(S.cur);
 if(dr){S.drumRows=B.drumRows.slice();S.drumVol=1;S.drumMute=false;S.k808=Object.assign({},DEF808);delete S.poly;hitVel=70}
 else{const L=S.lanes[k],d=B.lanes[k];L.inst=d.inst;L.vol=d.vol;L.mute=d.mute;for(const x of S.sec)setSecInst(x,k,null)}
 for(const x of S.sec)setSecVol(x,k,1);
 if(S.fx){delete S.fx[k];if(!Object.keys(S.fx).length)delete S.fx}
 setBus();changed();view();undoToast(`The ${nm} track is clear.`,undoLast)}
const MICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
function drumView(P){
 const free=k=>!S.drumRows.includes(k),uk=Object.keys(USER).filter(free);
 const addOpts=DGRP.map(([g,n])=>{const ks=Object.keys(DR).filter(k=>DR[k][3]==g&&free(k));return ks.length?`<optgroup label="${esc(n)}">${ks.map(k=>`<option value="${k}">${esc(DR[k][0])}</option>`).join('')}</optgroup>`:''}).join('')
  +(uk.length?`<optgroup label="Your samples">${uk.map(k=>`<option value="${k}">${esc(USER[k].name)}</option>`).join('')}</optgroup>`:'');
 P.innerHTML=`<div class="thead"><span class="seg" id="vel" role="group" aria-label="Hit strength">${[[40,'Soft'],[70,'Mid'],[100,'Hard']].map(([v,n])=>`<button data-v="${v}" class="${v==hitVel?'on':''}">${n}</button>`).join('')}</span><button class="chip ${S.drumMute?'on':''}" id="dmute" aria-pressed="${!!S.drumMute}">${S.drumMute?'Muted':'Mute'}</button>${selChip()}${trkBtn()}</div>
 <div class="trk" id="trk"${trkOpen?'':' hidden'}>${trackHead('Drums')}<p class="hint">Soft, Mid and Hard set how hard the next hit is.</p>
 <div class="row"><label>Volume <input type="range" min="0" max="1.2" step=".01" value="${S.drumVol??1}" id="dv"></label>
 <label>Kit <select id="kit"><option value="">Swap kit…</option>${KITS.map(K=>`<option value="${K.id}">${esc(K.n)}</option>`).join('')}</select></label>
 <label>Add a row <select id="addRow"><option value="">Choose…</option>${addOpts}</select></label></div>${secLvl('drums')}
 <div class="tools" style="margin:0 0 12px">${secOnly('hits')}<button class="btn" id="rmRow">Remove last row</button></div></div>
 <div class="selbar" id="selbar" hidden></div>
 <div id="g"></div>${songLabel()}
 <button class="btn micgo" id="micGo">${MICO}Record a sound</button>
 <p class="hint gfoot">Tap a square to place a hit, tap again to clear it. Tap a name to hear it. Shaded blocks show the ${S.group.join('+')} groups. Tap Select to move hits or copy a bar.</p>
 ${fxBox('drums')}
 ${grooveBox()}
 <div class="k808"><img class="badge" src="art/badges/808.png" alt="" onerror="this.remove()"><h2>808 kick</h2><p class="hint">A heavy, booming bass drum made right here, no recording needed. Shape it, then tap its row to place hits.</p>
 <div class="dials">${[['pitch','Pitch',30,90,1],['depth','Depth',0,1,.01],['decay','Decay',.15,2.5,.01],['punch','Punch',0,1,.01]].map(([k,n,a,b,st])=>`<label class="dial"><span>${n} <output id="o_${k}"></output></span><input type="range" min="${a}" max="${b}" step="${st}" id="k_${k}" value="${(S.k808||DEF808)[k]??DEF808[k]}"></label>`).join('')}</div>
 <div class="tools"><button class="btn ${S.drumRows.includes('k808')?'red':'mus'}" id="hear808">Hear it</button>${S.drumRows.includes('k808')?'':'<button class="btn red" id="add808">Add 808 row</button>'}<button class="btn" id="rst808">Reset sound</button></div></div>`;
 const k8=()=>{S.k808=Object.assign({},DEF808,S.k808||{});for(const k in DEF808){const v=S.k808[k];$('#o_'+k).textContent=k=='pitch'?Math.round(v)+' Hz ('+nname(Math.round(69+12*Math.log2(v/440)))+')':k=='decay'?v.toFixed(2)+' s':Math.round(v*100)+'%'}};k8();
 let kd=0;for(const k in DEF808)$('#k_'+k).oninput=e=>{if(!kd){snap();kd=1}S.k808[k]=+e.target.value;k8();changed()};
 for(const k of ['pitch','depth','decay','punch'])$('#k_'+k).onchange=()=>{kd=0;unlock();kick808(ctx.currentTime+.02,.85)};
 $('#hear808').onclick=()=>{unlock();kick808(ctx.currentTime+.02,.85)};
 $('#rst808').onclick=()=>{snap();S.k808=Object.assign({},DEF808);changed();view()};
 if($('#add808'))$('#add808').onclick=()=>{snap();S.drumRows.push('k808');changed();view()};
 setBus();trkWire();selWire();
 let vd=0;$('#dv').onchange=()=>{vd=0};$('#dv').oninput=e=>{if(!vd){snap();vd=1}S.drumVol=+e.target.value;setBus();changed()};lvlWire('drums');
 $('#dmute').onclick=()=>{S.drumMute=!S.drumMute;setBus();changed();view()};
 $('#addRow').onchange=e=>{const k=e.target.value;if(!k)return;snap();S.drumRows.push(k);changed();view();if(playing)drumFiles(k).forEach(u=>loadFile(u).catch(()=>{}));else hearDrum(k)};
 $('#kit').onchange=e=>{if(e.target.value)swapKit(e.target.value)};
 $('#rmRow').onclick=()=>{if(S.drumRows.length<2)return;snap();S.drumRows.pop();changed();view()};
 if($('#clr'))$('#clr').onclick=()=>{snap();S.hits=[];changed();view()};
 $('#clrTrack').onclick=()=>clearTrack('drums');
 for(const b of $('#vel').children)b.onclick=()=>{hitVel=+b.dataset.v;view()};
 $('#micGo').onclick=()=>{tab='sampler';tabs();view();scrollTo(0,0);micStart()};
 grooveWire();fxWire('drums');hitGrid($('#g'),S.drumRows)}
// the beat grid for some drum rows: all of them on the Drums tab, just your new sounds on the Sampler tab
function hitGrid(host,ks){
 const role=k=>DR[k]?DR[k][2]:'',rows=ks.map(k=>({label:dname(k),ico:USER[k]?'':ROWICO[role(k)]?'art/sounds/'+ROWICO[role(k)]+'.webp':'',aud:()=>hearDrum(k),w:'96px'}));
 mkGrid(host,rows,40,(x,g)=>{for(const h of S.hits){const i=ks.indexOf(h.k);if(i<0||h.t>=total())continue;const X=h.t*S.spb*g.cw;
   x.globalAlpha=(.35+.65*h.v/100)*(h.c?.45+.4*h.c:1);const r=role(h.k);x.fillStyle=USER[h.k]?'#e0644a':/^(kick|boom|snare|clap)$/.test(r)?'#e3a83b':/^(ride|bell|crash)$/.test(r)?'#f5dbae':r=='fx'?'#b9a6e0':'#8fd0c2';
   x.beginPath();x.roundRect(X+3,i*40+5,g.cw-6,30,4);x.fill();x.globalAlpha=1;if(h.c)chanceMark(x,X+g.cw/2,i*40+20,h.c)}
  // polyrhythm pulses: small diamonds, evenly across each bar
  if(S.poly)for(const k in S.poly){const i=ks.indexOf(k),n=S.poly[k];if(i<0)continue;x.fillStyle='#f2c868';x.strokeStyle='#011f1d';x.lineWidth=1.5;
   for(let b=0;b<S.bars;b++)for(let j=0;j<n;j++){const X=(b*S.num+j*S.num/n)*S.spb*g.cw,Y=i*40+20,r=j?6:8;x.beginPath();x.moveTo(X,Y-r);x.lineTo(X+r,Y);x.lineTo(X,Y+r);x.lineTo(X-r,Y);x.closePath();x.fill();x.stroke()}}},
 (col,row,mode,n)=>{const k=ks[row];if(k==null)return;const t=col/S.spb;let i=S.hits.findIndex(h=>h.k==k&&Math.abs(h.t-t)<1e-6);if(i<0&&n)i=S.hits.indexOf(n);snap();
   if(i>=0)S.hits.splice(i,1);else{const h={t,k,v:hitVel};if(hitChance<1)h.c=hitChance;S.hits.push(h);unlock();playDrum(k,ctx.currentTime+.01,hitVel)}changed();grids[0].redraw();return null},
 {list:()=>S.hits,set:a=>{S.hits=a},row:h=>ks.indexOf(h.k),setRow:(h,i)=>{h.k=ks[i]},stretch:false,direct:false,hear:h=>{unlock();if(!playing)playDrum(h.k,ctx.currentTime+.01,h.v)}})}
