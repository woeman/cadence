import sys;sys.path.insert(0,'/home/user/st')
from cad import *
N=4;u=.25
def pc(r): r=P(r);return [r,r+7,r+12]
def kit_beat(s,b,dbl=False,crash=False):
    t=b*4
    s.h(t+1,'pw_snare',118);s.h(t+3,'pw_snare',120)
    for i in range(8): s.h(t+i*.5,'pw_chh',86 if i%2==0 else 66)
    if crash: s.h(t,'pw_crash',110)
    if dbl:
        for i in range(16): s.h(t+i*u,'pw_kick',104 if i%4==0 else 88)
def riff_bar(s,t,cells,roots,v0=0):
    st=0
    for c,r in zip(cells,roots):
        s.ch('piano',t+st*u,u*1.7,pc(r),112);s.n('bass',t+st*u,u*1.8,P(r),112);s.h(t+st*u,'pw_kick',116)
        for k in range(1,c): s.n('piano',t+(st+k)*u,u*.7,P(r),82);s.n('bass',t+(st+k)*u,u*.8,P(r),90)
        st+=c
secs=[]
A=Sec('A','Riff',8,N)
R=[['F#2','F#2','G2','F#2','A2'],['F#2','F#2','G2','F#2','E2'],['F#2','F#2','G2','F#2','A2'],['F#2','C3','B2','A2','G2']]
for b in range(8):
    riff_bar(A,b*4,[3,3,3,3,4],R[b%4]);kit_beat(A,b,dbl=b>=4,crash=b%4==0)
A.mel('lead',16,[('C#5',2),('D5',2),('C#5',1.5),('B4',.5),('A4',2),('B4',2),('C#5',1),('D5',1),('E5',1.5),('G5',.5),('F#5',4)],v=104)
A.mel('lead',16,[('A4',2),('B4',2),('A4',1.5),('G4',.5),('F#4',2),('G4',2),('A4',1),('B4',1),('C#5',1.5),('D5',.5),('C#5',4)],v=92)  # a third below: twin leads
for i in range(8): A.h(28+2+i*.25,'pw_tom' if i<4 else 'pw_tomlo',100)
secs.append(A)
B=Sec('B','Half-time',8,N)
prog=['F#2','D2','E2','C#2']
for b in range(8):
    t=b*4;r=prog[(b//2)%4]
    B.ch('piano',t,2.4,pc(r)+[P(r)+16 if r in('D2','E2') else P(r)+15],116);B.ch('piano',t+2.5,1.4,pc(r),104)
    B.n('bass',t,2.4,P(r),116);B.n('bass',t+2.5,1.4,P(r),104)
    B.h(t,'pw_kick',120);B.h(t+.75,'pw_kick',100);B.h(t+2.5,'pw_kick',110);B.h(t+2,'pw_snare',124)
    for i in range(4): B.h(t+i,'pw_bell',90)
    if b%2==0: B.h(t,'pw_crash',112)
B.mel('lead',0,[('F#5',3),('G#5',.5),('A5',.5),('C#6',4),('B5',2),('A5',1),('B5',1),('E5',4),
                ('F#5',2),('A5',1),('B5',1),('D6',3),('C#6',.5),('B5',.5),('C#6',3),('E#5',1),('F#5',4)],v=108)
B.h(30,'pw_tom',110);B.h(30.5,'pw_tom',104);B.h(31,'pw_tomlo',112);B.h(31.5,'pw_tomlo',116)
secs.append(B)
C=Sec('C','Guitar solo',8,N)
HM=[P(x) for x in ['F#3','G#3','A3','B3','C#4','D4','E#4','F#4','G#4','A4','B4','C#5','D5','E#5','F#5','G#5','A5','B5','C#6','D6','E#6','F#6']]
for b in range(8):
    t=b*4;r=prog[(b//2)%4] if b<6 else 'C#2'
    for i in range(8): C.ch('piano',t+i*.5,.3 if i%2 else .45,pc(r) if i%2==0 else [P(r)],100 if i%2==0 else 84);C.n('bass',t+i*.5,.4,P(r),100)
    C.h(t,'pw_kick',118);C.h(t+.5,'pw_kick',96);C.h(t+1.5,'pw_kick',100);C.h(t+2,'pw_kick',114);C.h(t+2.75,'pw_kick',96)
    kit_beat(C,b,crash=b%2==0)
t=C.mel('lead',0,[('C#5',.5),('E5',.5),('F#5',1.5,112),('A5',.5),('G#5',.25),('F#5',.25),('E5',.5),('F#5',3.5,110),(None,.5)])
# runs in fours, up the scale
for g in range(8):
    for k in range(4): C.n('lead',t+(g*4+k)*u,u*.95,HM[7+g+ (3-k if g%2 else k)],98+(k==0)*14)
t+=8
# sweeps: sextuplets over D then E
for q in range(8):
    arp=[P('D4'),P('F#4'),P('A4'),P('D5'),P('A4'),P('F#4')] if q<4 else [P('E4'),P('G#4'),P('B4'),P('E5'),P('B4'),P('G#4')]
    for i,p in enumerate(arp): C.n('lead',t+q+i/6,1/6,p+12,96+(i==3)*16)
t+=8
# tapping on C#: 16th triplets climbing, then hang the high note into the riff
for q in range(6):
    for i,p in enumerate([P('C#5'),P('E#5'),P('G#5')]): C.n('lead',t+q*.5+i/6,1/6,p+12+(q//2)*(4 if q<4 else 3),100)
t+=3;C.mel('lead',t,[('G#5',.25),('C#6',.75,118)])
secs.append(C)
D=Sec('D','Seven',7,N)
cell=[(0,'F#2',True),(1,'F#2',False),(2,'F#2',False),(3,'G2',True),(4,'F#2',False),(6,'F#2',False)]
for c in range(16):
    t0=c*7*u;var='A2' if c%4==3 else 'G2'
    for st,r,acc in cell:
        r=var if acc and st==3 else r
        if acc: D.ch('piano',t0+st*u,u*1.6,pc(r),114);D.h(t0+st*u,'pw_kick',118)
        else: D.n('piano',t0+st*u,u*.7,P(r),84);D.h(t0+st*u,'pw_kick',86)
        D.n('bass',t0+st*u,u*(1.6 if acc else .8),P(r),104)
for b in range(7):
    t=b*4;D.h(t+1,'pw_snare',120);D.h(t+3,'pw_snare',122)
    for i in range(4): D.h(t+i,'pw_ride',96)
    if b%2==0: D.h(t,'pw_china' if False else 'pw_crash',104)
th=[('F#5',1),('C#5',1),('D5',1),('E5',1),('F#5',1.5),('G5',.5),('E5',2),('D5',1),('E5',1),('C#5',2),('A4',2),('B4',4),
    ('D5',1),('C#5',1),('B4',1),('A4',1),('G4',2),('A4',2),('F#4',4)]
D.mel('lead',0,th,v=100)
PHR=[6,7,9,11,1,2,4]
D.mel('lead',0,[(dia(p,-2,PHR),d) for p,d in th],v=88)  # twin lead a diatonic third below
secs.append(D)
song('/home/user/st/songs/pale-metal.json','The Pale: Avalanche',
 'Progressive metal for the Pale, at 174 in F# minor so it can swap with the drum and bass track on any bar. A 3+3+3+3+4 chugging riff with twin leads, a half-time crush, a shredding solo (runs in fours, sextuplet sweeps, tapped triplets) and "Seven", a riff in groups of seven sixteenths that slides against the 4/4 drums and lands back on the one after seven bars.',
 174,4,4,{'piano':('distgtr',.78),'bass':('ebassdrive',.82),'lead':('distgtr',.7)},secs,['A','B','C','D','A','B'],
 feel=.2,fs='rock',rev=.18,swing=.5,spb=4,key={'r':6,'sc':'minor'},
 fx={'piano':{'pan':-.35,'cmp':.4},'lead':{'pan':.3,'rev':.25,'dly':.2,'dt':.75,'fb':.25},'bass':{'cmp':.5},'drums':{'cmp':.4}})
