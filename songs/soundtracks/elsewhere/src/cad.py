# tiny helpers to write Cadence song JSON by hand (times in beats)
import json, re
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def P(x):
    if isinstance(x,(int,float)): return int(x)
    m=re.match(r'^([A-G])([#b]?)(-?\d)$',x); 
    return 12*(int(m.group(3))+1)+PC[m.group(1)]+(1 if m.group(2)=='#' else -1 if m.group(2)=='b' else 0)
def r3(x): return round(x,3)
class Sec:
    def __init__(s,id,name,bars,num):
        s.id=id;s.name=name;s.bars=bars;s.num=num;s.notes={'piano':[],'bass':[],'lead':[]};s.hits=[];s.vol={}
    @property
    def L(s): return s.bars*s.num
    def n(s,lane,t,d,p,v=90,**kw):
        if t<0 or t>=s.L-1e-6:
            if not kw.get('quiet'): print('  skipped',s.id,lane,round(t,3),p)
            return
        kw.pop('quiet',None);d=min(d,s.L-t) if kw.pop('clip',False) else d
        o={'t':r3(t),'d':r3(max(.05,d)),'p':P(p),'v':int(max(1,min(127,v)))}
        for k,val in kw.items():
            if val is not None: o[k]=r3(val) if isinstance(val,float) else val
        s.notes[lane].append(o)
    def ch(s,lane,t,d,ps,v=85,**kw):
        for p in ps: s.n(lane,t,d,p,v,**kw)
    def h(s,t,k,v=100,**kw):
        if t<0 or t>=s.L-1e-6: return
        o={'t':r3(t),'k':k,'v':int(max(1,min(127,v)))}
        for kk,val in kw.items():
            if val is not None: o[kk]=r3(val) if isinstance(val,float) else val
        s.hits.append(o)
    def mel(s,lane,t,seq,v=95,gap=.95,**kw):
        """seq: list of (pitch|None, dur[, vel]); gap is how much of each note sounds (1 = joined, as on bagpipes)"""
        for it in seq:
            p,d=it[0],it[1];vv=it[2] if len(it)>2 else v
            if p is not None:
                if isinstance(p,(list,tuple)): s.ch(lane,t,d*gap,p,vv,**kw)
                else: s.n(lane,t,d*gap,p,vv,**kw)
            t+=d
        return t
    def dict(s):
        o={'id':s.id,'name':s.name,'bars':s.bars,'notes':s.notes,'hits':s.hits}
        if s.vol: o['vol']=dict(s.vol)  # this section's own mix: a level per track (piano, bass, lead, drums), 0 to 2
        return o
def song(path,title,why,bpm,num,den,lanes,secs,order,**kw):
    o={'title':title,'by':'Claude (Cadence)','why':why,'bpm':bpm,'num':num,'den':den,'songPlay':True,'click':False,
       'lanes':{k:{'inst':v[0],'vol':v[1],'notes':[]} for k,v in lanes.items()},'hits':[],'bars':secs[0].bars,
       'sec':[x.dict() for x in secs],'order':order}
    drums=[]
    for x in secs:
        for h in x.hits:
            if h['k'] not in drums: drums.append(h['k'])
    o['drumRows']=drums
    o.update(kw)
    n=sum(len(v) for x in secs for v in x.notes.values())+sum(len(x.hits) for x in secs)
    json.dump(o,open(path,'w'),indent=None,separators=(',',':'))
    print(path,'events',n,'bars',sum(next(x.bars for x in secs if x.id==z) for z in order))
def dia(p,steps,pcs):
    """move p by scale steps inside pitch classes pcs (p must be in the scale or it snaps down)"""
    p=P(p);pcs=sorted(set(x%12 for x in pcs))
    while p%12 not in pcs: p-=1
    d=1 if steps>0 else -1
    for _ in range(abs(steps)):
        p+=d
        while p%12 not in pcs: p+=d
    return p
def variant(sec,id,name,lead,start=0,v=90,transpose=0):
    import copy
    s=Sec(id,name,sec.bars,sec.num)
    s.notes={k:copy.deepcopy(x) for k,x in sec.notes.items()};s.hits=copy.deepcopy(sec.hits)
    s.notes['lead']=[]
    s.mel('lead',start,lead,v=v)
    return s

def fit(seq,L,start=0):
    """keep a melody inside L beats: drop what starts at or after the end and let the last note ring to the end"""
    out=[];t=start
    for it in seq:
        if t>=L-1e-6: break
        out.append(list(it));t+=it[1]
    if out and t>L: out[-1][1]-=t-L
    return [tuple(x) for x in out]
