// Cadence: export as video.
// One of the js/ files index.html loads in order; they share one scope (see README, "Where things are").
// ---------- export as video: the notes scroll past a playhead while the mix plays, recorded with its sound
const VTYPES=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']; // best first
const canVideo=()=>!!(rec&&window.MediaRecorder&&window.HTMLCanvasElement&&HTMLCanvasElement.prototype.captureStream);
function vidEvents(loops){const ev=[],P=plen();for(let i=0;i<loops;i++)for(const e of events()){if(e.f=='c')continue;const t=e.t+i*P;if(e.f=='n')ev.push({f:'n',k:e.k,t,d:e.n.d,p:e.n.p,v:e.n.v});else ev.push({f:'d',k:e.h.k,t,v:e.h.v})}return ev}
function vidDraw(g,V,p){const W=1280,H=720,num=S.num,ppb=(W-360)/(num*2),X=t=>300+(t-p)*ppb;
 g.fillStyle='#012a28';g.fillRect(0,0,W,H);
 g.fillStyle='#f5dbae';g.font='700 40px system-ui,sans-serif';g.textBaseline='alphabetic';g.fillText(V.title.slice(0,44),40,64);
 const oi=S.songPlay&&p>=0?where(Math.min(p,V.beats-1e-6)%plen()).oi:-1,sx=oi>=0?S.sec.find(x=>x.id==S.order[oi]):null,sn=sx?(sx.name||'Section '+sx.id):'';
 g.font='600 24px system-ui,sans-serif';g.fillStyle='#8fb3ab';g.fillText(`${num}/${S.den} · ${S.bpm} bpm${sn?' · '+sn:''}`,40,100);
 const secs=Math.max(0,p*spBeat()),tot=V.beats*spBeat();g.textAlign='right';g.fillText(mmss(Math.min(secs,tot))+' / '+mmss(tot),W-40,64);g.textAlign='left';
 // lanes, top to bottom: lead, piano, bass, drums
 const top=130,lh=130,rows=[['lead',LANES.lead.col],['piano',LANES.piano.col],['bass',LANES.bass.col],['drums','#f5dbae']];
 rows.forEach(([k,c],i)=>{const y=top+i*lh;g.fillStyle='rgba(245,219,174,.05)';g.fillRect(0,y+4,W,lh-8);g.fillStyle=c;g.globalAlpha=.8;g.font='700 18px system-ui,sans-serif';
  g.fillText(k=='drums'?'Drums':LANES[k].name+(S.lanes[k]?' · '+iname(secInst(k)):''),20,y+26);g.globalAlpha=1});
 // bar lines
 const b0=Math.floor((p-300/ppb)/num),b1=Math.ceil((p+(W-300)/ppb)/num);g.strokeStyle='rgba(245,219,174,.18)';g.lineWidth=2;
 for(let b=b0;b<=b1;b++){const x=X(b*num);if(x<0||x>W)continue;g.beginPath();g.moveTo(x,top);g.lineTo(x,top+4*lh);g.stroke()}
 for(const e of V.ev){if(e.t>p+(W-300)/ppb+1||e.t+(e.d||.25)<p-300/ppb-1)continue;
  if(e.f=='n'){const r=V.rng[e.k],i=e.k=='lead'?0:e.k=='piano'?1:2,y0=top+i*lh+36,hh=lh-50,y=y0+hh-(e.p-r[0])/(r[1]-r[0]||1)*hh,x=X(e.t),w=Math.max(6,e.d*ppb-3),act=p>=e.t&&p<e.t+e.d;
   g.fillStyle=LANES[e.k].col;g.globalAlpha=act?1:.45+.3*e.v/127;g.fillRect(x,y-6,w,12);if(act){g.globalAlpha=.35;g.fillRect(x-3,y-10,w+6,20)}g.globalAlpha=1}
  else{const j=V.drums.indexOf(e.k),n=V.drums.length,y=top+3*lh+36+(n>1?j/(n-1):.5)*(lh-56),x=X(e.t),age=p-e.t,act=age>=0&&age<.2;
   g.fillStyle='#f5dbae';g.globalAlpha=act?1:.35+.35*e.v/127;g.beginPath();g.arc(x,y,act?9:5,0,7);g.fill();g.globalAlpha=1}}
 g.fillStyle='#f2c868';g.fillRect(298,top-6,4,4*lh+6);
 g.font='600 18px system-ui,sans-serif';g.fillStyle='#8fb3ab';g.fillText('Made in Cadence',40,H-24)}
async function bounceVideo(){const say=t=>{const e=$(bOut.msg);if(e)e.textContent=t};
 if(!canVideo()){say('This browser cannot record video. Try Chrome, or save as MP3.');return}
 if(!isReady()){say('Loading sounds…');if(await ready()){say('Some sounds could not load. Check your connection, then try again.');return}}
 if(!await soundOn()){say(NOSOUND);return}if(playing)stop();await hush(say);
 const cv=document.createElement('canvas');cv.width=1280;cv.height=720;cv.className='vidprev';cv.setAttribute('aria-label','Video preview');const g=cv.getContext('2d');
 if(!g){say('This browser cannot record video. Try Chrome, or save as MP3.');return}
 const lk=$(bOut.link);if(lk){lk.innerHTML='';lk.append(cv)}
 const V={ev:vidEvents(bLoops),beats:plen()*bLoops,rng:{},drums:[],title:S.label||(curSong&&(songs().find(x=>x.id==curSong)||{}).name)||'A song in Cadence'};
 for(const k in LANES){const ps=V.ev.filter(e=>e.f=='n'&&e.k==k).map(e=>e.p);V.rng[k]=ps.length?[Math.min(...ps)-2,Math.max(...ps)+2]:[48,72]}
 for(const e of V.ev)if(e.f=='d'&&!V.drums.includes(e.k))V.drums.push(e.k);V.drums.sort((a,b)=>S.drumRows.indexOf(a)-S.drumRows.indexOf(b));
 vidDraw(g,V,-.5);
 const vs=cv.captureStream(30),stream=new MediaStream([...vs.getVideoTracks(),...rec.stream.getAudioTracks()]);
 const type=VTYPES.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}});
 let r;try{r=new MediaRecorder(stream,Object.assign({videoBitsPerSecond:3e6},type?{mimeType:type}:{}))}catch(e){say('This browser cannot record video. Try Chrome, or save as MP3.');return}
 const ch=[],nl=bLoops,L=plen()*spBeat()*nl,base='cadence-'+(S.songPlay?'song-':'')+S.num+'-'+S.den+'-'+S.bpm+'bpm',B=bouncing={keepLink:true};
 r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
 const done=new Promise(res=>{r.onstop=()=>{clearInterval(B.iv);bouncing=null;playUntil=Infinity;for(const t of vs.getTracks())t.stop();
  if(B.cancel||!ch.length){bounceUI();say(B.cancel?'Stopped before the end, so nothing was saved.':'Nothing was recorded. Try again.');res();return}
  if(ch.reduce((a,b)=>a+b.size,0)<4000){bounceUI();say('This browser could not record the video. Save as MP3 instead.');res();return} // only a header, with no picture in it
  const mt=(r.mimeType||type||'video/webm').split(';')[0],fn=base+'.'+(mt.includes('mp4')?'mp4':'webm'),blob=new Blob(ch,{type:mt});
  if(bLast)URL.revokeObjectURL(bLast.url);bLast={url:URL.createObjectURL(blob),fn,blob,secs:L+1.5};bounceUI();say('Done: '+mmss(L+1.5)+' of video.');saveBlob(blob,bLast.url,fn);res()}});
 r.onerror=()=>{B.cancel=true;try{r.stop()}catch(e){}};
 const started=new Promise(res=>{r.onstart=res;setTimeout(res,600)});
 try{r.start(1000)}catch(e){bouncing=null;say('This browser cannot record video. Try Chrome, or save as MP3.');return}
 bounceUI();say('Getting ready…');await started;if(savLeft()){B.cancel=true;try{r.stop()}catch(e){}return}
 if(playing)stop();start();const pe=t0+L,endRec=pe+1.5;playUntil=pe;
 const step=()=>{if(B.stopping)return;const now=ctx.currentTime;vidDraw(g,V,(now-t0)/spBeat());
  if(now<pe&&cutOff(L,nl)){if(playing)stop();B.cancel=B.stopping=true;try{r.stop()}catch(e){}return}
  if(now>=pe&&playing&&playUntil===pe)stop();
  if(now>=endRec){B.stopping=true;try{r.stop()}catch(e){}return}
  say('Recording video… '+Math.ceil(endRec-now)+' s left. Keep this screen open.')};
 step();B.iv=setInterval(step,1000/30);await done}
