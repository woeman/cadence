import sys;sys.path.insert(0,'/home/user/st')
from cad import *
def pc(r): r=P(r);return [r,r+7,r+12]
def strum(s,t,r,pm=False,v=108,steps=8,acc=None):
    for i in range(steps):
        if pm: s.ch('piano',t+i*.5,.22,[P(r),P(r)+7],v-14+(i%2==0)*10)
        else: s.ch('piano',t+i*.5,.46,pc(r),v-(i%2)*12)
        s.n('bass',t+i*.5,.42,P(r)-12 if P(r)>=40 else P(r),100-(i%2)*10)
def punk_beat(s,b,crash=False):
    t=b*4
    for st,v in [(0,118),(1.5,96),(2,112),(3.5,90)]: s.h(t+st,'pw_kick',v)
    s.h(t+1,'pw_snare',120);s.h(t+3,'pw_snare',122)
    for i in range(8): s.h(t+i*.5,'pw_chh',92 if i%2==0 else 72)
    if crash: s.h(t,'pw_crash',112)
def skate_beat(s,b,crash=False):
    t=b*4
    for i in range(4): s.h(t+i,'pw_kick',116);s.h(t+i+.5,'pw_snare',112 if i%2 else 104);s.h(t+i,'pw_ride',96)
    if crash: s.h(t,'pw_crash',116)
S=[]
A=Sec('A','Drop in',4,4)
# choppy, snotty, stop-start: hits with holes in them
for b in range(4):
    t=b*4;r1,r2=('E3','A2') if b%2==0 else ('D3','A2')
    for st,r,d in [(0,r1,.3),(.5,r1,.3),(1.5,r1,.25),(2,r2,.6),(3,r2,.25),(3.5,r2,.3)]: A.ch('piano',t+st,d,pc(r),116)
    if b>=2:
        for st,r in [(0,r1),(.5,r1),(1.5,r1),(2,r2),(3,r2),(3.5,r2)]: A.n('bass',t+st,.3,P(r)-12,104)
        for st in [0,.5,1.5,2,3,3.5]: A.h(t+st,'pw_kick' if st in(0,2) else 'pw_snare',112)
A.h(15,'pw_snare',110);A.h(15.5,'pw_snare',118);A.h(15.75,'pw_snare',124)
S.append(A)
B=Sec('B','Verse',8,4)
prog=['E3','E3','D3','A2']
hook=[[('B4',.5),('B4',.5),('B4',.5),('G#4',.5),('B4',1),('C#5',1)],[('B4',.5),('A4',.5),('G#4',1),('E4',1.5),(None,.5)],
      [('B4',.5),('B4',.5),('B4',.5),('G#4',.5),('B4',1),('E5',1)],[('D5',1),('C#5',.5),('B4',.5),('A4',1.5),(None,.5)],
      [('B4',.5),('B4',.5),('B4',.5),('G#4',.5),('B4',1),('C#5',1)],[('B4',.5),('A4',.5),('G#4',1),('E4',1.5),(None,.5)],
      [('E5',.5),('E5',.5),('D5',.5),('B4',.5),('A4',1),('B4',1)],[('A4',.5),('G#4',.5),('F#4',1),('E4',2)]]
for b in range(8):
    strum(B,b*4,prog[b%4],pm=b<4);punk_beat(B,b,crash=b==0)
    B.mel('lead',b*4,hook[b],v=104)
B.h(30,'pw_tom',110);B.h(30.5,'pw_tom',112);B.h(31,'pw_tomlo',116);B.h(31.5,'pw_tomlo',120)
S.append(B)
C=Sec('C','Chorus',8,4)
cp=['C#3','A2','E3','B2']
ch=[[('E5',1.5),('E5',.5),('E5',1),('F#5',1)],[('E5',1),('C#5',1),('B4',2)],[('G#4',.5),('B4',.5),('E5',1.5),('F#5',.5),('G#5',1)],[('F#5',2),('D#5',1),('B4',1)],
    [('E5',1.5),('E5',.5),('E5',1),('F#5',1)],[('E5',1),('C#5',1),('B4',1),('C#5',1)],[('E5',.5),('F#5',.5),('G#5',1.5),('B5',.5),('G#5',1)],[('F#5',1),('G#5',.5),('F#5',.5),('E5',2)]]
for b in range(8):
    strum(C,b*4,cp[b%4],v=118);skate_beat(C,b,crash=b%2==0)
    C.mel('lead',b*4,ch[b],v=112)
    C.mel('lead',b*4,[(dia(p,-2,[4,6,8,9,11,1,3]) if p else None,d) for p,d in ch[b]],v=86)
S.append(C)
D=Sec('D','Grunge',8,4)
gp=[('E2',8),('G2',4),('F#2',4),('C3',4),('B2',4),('E2',8)]
t=0
for r,d in gp:
    D.ch('piano',t,d*.98,pc(r)+([P(r)+15] if r in('E2','B2') else []),116);D.n('bass',t,d*.98,P(r)+12 if P(r)<40 else P(r),110)
    D.ch('piano',t+d-1.5,.3,pc(r),96);t+=d
for b in range(8):
    t=b*4;D.h(t,'pw_kick',124);D.h(t+.75,'pw_kick',98);D.h(t+2,'pw_snare',126);D.h(t+3.5,'pw_kick',96,c=.6)
    for i in range(4): D.h(t+i,'pw_ohh',84)
    if b%2==0: D.h(t,'pw_crash',116)
D.mel('lead',0,[('G4',2),('Bb4',.5),('B4',1.5,110,),('E5',4),('D5',2),('B4',2),('A#4',1),('A4',1),('G4',2),('C5',2),('B4',1),('G4',1),('D#5',3),('F#5',1),('E5',8)],v=108,lg=None)
S.append(D)
E=Sec('E','Solo',8,4)
for b in range(8):
    strum(E,b*4,prog[b%4]);punk_beat(E,b,crash=b%4==0)
t=0
t=E.mel('lead',t,[('G4',.5),('G#4',1.5,110),('B4',.5),('E5',1.5),('D5',.5),('B4',.5),('A4',.5),('G4',.5),('E4',2)])
for i in range(16): E.ch('lead',t+i*.25,.24,['B4','E5'] if i%4<3 else ['A4','D5'],100+(i%4==0)*14)
t+=4
for i in range(16): E.n('lead',t+i*.25,.24,P(['E5','D5','B4','A4','G4','E4','D4','E4'][i%8])+(12 if i<8 else 0),104)
t+=4
t=E.mel('lead',t,[('E5',.5),('G5',.5),('A5',1),('G#5',.5),('A5',.5),('B5',2),('B5',.5),('A5',.5),('G#5',.5),('E5',.5),('F#5',2)])
for i in range(8): E.n('lead',t+i*.5,.45,'E5' if i%2==0 else 'E6',110)
t+=4;E.mel('lead',t,[('B5',4,118)])
S.append(E)
song('/home/user/st/songs/skate-punk.json','Event Horizon Skate Club',
 'Skating across little planets round a black hole: original punk rock in E at 186. A choppy, snotty stop-start intro riff, palm-muted verses with a sing-along guitar hook, an open-chord chorus on the skate beat (kick on every beat, snare on every and), then the floor drops out into a half-time grunge crawl in E minor with flat-six and blue notes, and a quick punk solo before the last chorus.',
 186,4,4,{'piano':('distgtr',.78),'bass':('pickbass',.85),'lead':('odgtr',.72)},S,['A','B','C','D','E','C'],
 feel=.4,fs='rock',rev=.15,swing=.5,spb=4,key={'r':4,'sc':'major'},
 fx={'piano':{'pan':-.3,'cmp':.35},'lead':{'pan':.3,'rev':.2},'bass':{'cmp':.4},'drums':{'cmp':.35,'rev':.15}})
