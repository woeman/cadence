import sys;sys.path.insert(0,'/home/user/st')
from cad import *
N=4
# F# minor. 8-bar cycle: F#m9 F#m9 | Dmaj9 Dmaj9 | Bm9 Bm9 | C#7sus C#7b9
CH=[('F#1',['A3','C#4','E4','G#4']),('F#1',['A3','C#4','E4','G#4']),('D2',['F#3','A3','C#4','E4']),('D2',['F#3','A3','C#4','E4']),
    ('B1',['A3','C#4','D4','F#4']),('B1',['A3','C#4','D4','F#4']),('C#2',['B3','E#4','F#4','G#4']),('C#2',['B3','E#4','G#4','D5'])]
def liquid_drums(s,b,fill=False,intense=1):
    t=b*4
    s.h(t,'st_kick',112);s.h(t+2.5,'st_kick',104)
    if b%2: s.h(t+1.75,'st_kick',80,c=.6)
    s.h(t+1,'st_snare',112);s.h(t+3,'st_snare',114)
    for g in [0.75,2.25,3.75]: s.h(t+g,'st_snare',34,c=.7)
    for i in range(16):
        acc=i%4==2
        s.h(t+i*.25,'st_chh',(64 if acc else 40)+8*intense,o=0.01 if i%2 else None)
    s.h(t+0.5,'st_ohh',58,c=.5) if b%4==3 else None
    if b%8==0: s.h(t,'st_crash',96)
    if fill:
        for i in range(8): s.h(t+2+i*.25,'st_snare',60+i*7)
def jungle_drums(s,b):
    t=b*4;u=.25
    pat=[('pw_kick',[0,2,10,11]),('pw_snare',[4,7,9,12,15])] if b%4!=3 else [('pw_kick',[0,2,10]),('pw_snare',[4,7,9,12,13,14,15])]
    for k,steps in pat:
        for st in steps: s.h(t+st*u,k,118 if st in (0,4,12) else 92)
    for st in [1,5,6,13]: s.h(t+st*u,'pw_snare',38,c=.65)
    for i in range(8): s.h(t+i*.5,'pw_ride',70 if i%2==0 else 56)
    if b%4==0: s.h(t,'pw_crash',100)
def garage(s,b0):
    # 3 garage bars at 130.5 bpm inside 4 DnB bars: a garage beat is 4/3 of a beat here, a garage 16th is 1/3
    u=1/3
    for gb in range(3):
        T=b0*4+gb*16*u
        sw=lambda k: T+k*u+(0.08 if k%2 else 0)   # shuffled 16ths
        s.h(sw(0),'909_kick',118);s.h(sw(10),'909_kick',108);s.h(sw(7),'909_kick',70,c=.5)
        s.h(sw(4),'909_clap',112);s.h(sw(12),'909_clap',112);s.h(sw(12),'909_snare',80)
        for k in [2,6,10,14]: s.h(sw(k),'909_ohh' if k==14 and gb==2 else '909_chh',88)
        for k in [1,3,5,9,11,13,15]: s.h(sw(k),'909_chh',46,c=.75)
        s.h(sw(15),'909_rim',70,c=.5)
        # chords: offbeat stabs, the garage organ trick on Rhodes
        root,vo=CH[(b0+gb)%8*1 if False else [0,2,4,6][(b0//4*3+gb)%4]]
        for k in [2,5,8,13]: s.ch('piano',sw(k),u*1.4,vo,92 if k!=8 else 80)
        # bass: bouncy garage bass, root then octave pops
        rp=P(root)+12
        for k,dp,d,v in [(0,0,3,108),(3,0,1,90),(6,7,1,96),(8,4,2,100),(11,0,1,92),(14,6,2,96)]: s.n('bass',sw(k),u*d,dia(rp,dp,[6,8,9,11,1,2,4]),v)

secs=[]
# A: Liquid
A=Sec('A','Liquid',8,N)
for b in range(8):
    liquid_drums(A,b,fill=b==7,intense=0)
    r,v=CH[b];t=b*4
    A.n('bass',t,2.4,P(r)+12,104);A.n('bass',t+2.5,1.4 if b%2 else 1.3,P(r)+12 if b%2==0 else P(r)+19,96,lg=1 if b%2 else None)
    A.ch('piano',t,1.4,v,80);A.ch('piano',t+1.5,0.9,v,66);A.ch('piano',t+2.75,1.1,v,72)
    if b%2: A.ch('piano',t+3.75,.25,[x+12 for x in map(P,v[1:3])],60)
secs.append(A)
# B: Liquid with the guitar singing on top
B=Sec('B','Liquid lift',8,N)
mel=[('C#5',3),('E5',1),('F#5',2.5),('E5',1),('C#5',.5),('B4',4),
     ('A4',2),('B4',1),('C#5',1),('D5',3),('C#5',1),('F#5',4),
     ('E5',2),('D5',1),('C#5',1),('B4',3),('A4',.5),('B4',.5),('C#5',2),('E#5',1.5),('G#5',.5),('F#5',4)]
for b in range(8):
    liquid_drums(B,b,fill=b==7)
    r,v=CH[b];t=b*4
    B.n('bass',t,1.6,P(r)+12,108);B.n('bass',t+1.75,.6,P(r)+24,90);B.n('bass',t+2.5,1.4,P(r)+12 if b%2==0 else P(r)+19,100)
    B.ch('piano',t,1.4,v,76);B.ch('piano',t+2.5,1.2,v,68)
B.mel('lead',0,[(m[0],m[1]) for m in mel],v=96)
secs.append(B)
# C: Jungle
C=Sec('C','Jungle',8,N)
for b in range(8):
    jungle_drums(C,b);r,v=CH[b];t=b*4;rp=P(r)+12
    SCL=[6,8,9,11,1,2,4] if r!='C#2' else [1,3,5,6,8,9,11]   # F# minor; C# mixolydian-ish over the C#7 bars
    for st,steps,d,vv,lg in [(0,0,.7,112,None),(3,0,.4,96,None),(6,7,.3,92,None),(7,6,.5,96,1),(10,0,.5,104,None),(12,4,.6,98,None),(14,2,.5,94,1)]:
        C.n('bass',t+st*.25,d,dia(rp,steps,SCL),vv,lg=lg)
    if b%2==0: C.ch('piano',t+0.5,.4,v,70);C.ch('piano',t+3.5,.6,v,64)
lick=[('F#5',.25),('E5',.25),('C#5',.25),('B4',.25),('C#5',.5),('A4',.5),('F#4',1),(None,1)]
for b in [1,3,5]:
    C.mel('lead',b*4+2,[('F#4',.5),('A4',.5),('C#5',.5),('E5',.5),('F#5',2)] if b!=5 else [('G#5',.5),('F#5',.25),('E#5',.25),('F#5',1)],v=100)
C.mel('lead',7*4,[('C#6',.25),('B5',.25),('A5',.25),('G#5',.25),('F#5',.25),('E#5',.25),('D5',.25),('C#5',.25),('B4',.25),('A4',.25),('G#4',.25),('E#4',.25),('F#4',1)],v=104)
secs.append(C)
# D: UK garage, two-step at 130.5 inside 174 (3 garage bars in every 4 bars)
D=Sec('D','UK garage',8,N)
garage(D,0);garage(D,4)
for i,(p,t) in enumerate([('C#5',0),('E5',2),('F#5',3.33),('E5',5.33),('C#5',8),('B4',10.67),('C#5',16),('E5',18),('G#5',19.33),('F#5',21.33),('E5',26.67)]):
    D.n('lead',t,1.6,p,88)
secs.append(D)
# E: the guitar solo, over jungle drums and the liquid chords
E=Sec('E','Guitar solo',8,N)
import itertools
FM=[P(x) for x in ['F#4','G#4','A4','B4','C#5','D5','E5','F#5','G#5','A5','B5','C#6','D6','E6','F#6']]
for b in range(8):
    (jungle_drums if b%2 else liquid_drums)(E,b);r,v=CH[b];t=b*4
    E.n('bass',t,2.2,P(r)+12,110);E.n('bass',t+2.5,1.3,P(r)+19,100)
    E.ch('piano',t,1.2,v,70);E.ch('piano',t+2.5,1,v,62)
t=0
# bar 1-2: bluesy bends (legato grace notes) ; bar 3-4: 16th runs up ; 5-6: sextuplet arps ; 7-8: tapping-style shred and a held top note
t=E.mel('lead',t,[('B4',.25),('C#5',1.25,104),('E5',.5),('F#5',.5),('A5',.5),('G#5',.25),('F#5',.75),('E5',.5),('C#5',.5),('F#5',.25),('G#5',.25),('A5',2.75,110)])
for i in range(16): E.n('lead',t+i*.25,.24,FM[i%8+ (i//8)*3],96+i)
t+=4
for i in range(16): E.n('lead',t+i*.25,.24,FM[14-(i%8)-(i//8)*2],100)
t+=4
arps=[[P('F#4'),P('A4'),P('C#5'),P('F#5'),P('C#5'),P('A4')],[P('D4'),P('F#4'),P('A4'),P('D5'),P('A4'),P('F#4')],[P('B3'),P('D4'),P('F#4'),P('B4'),P('F#4'),P('D4')],[P('E#4'),P('G#4'),P('C#5'),P('E#5'),P('C#5'),P('G#4')]]
for q in range(8):
    for i,p in enumerate(arps[q//2]): E.n('lead',t+q+i/6,1/6,p+12,98+(i==0)*14)
t+=8
for q in range(6):
    for i,p in enumerate([P('F#6'),P('C#6'),P('A5'),P('C#6')] if q%2==0 else [P('E6'),P('B5'),P('G#5'),P('B5')]): E.n('lead',t+q*.5+i/8,1/8,p,100)
t+=3
E.mel('lead',t,[('G#5',.25),('A5',.25),('B5',.25),('C#6',.25),('F#6',4,116)])
secs.append(E)
song('/home/user/st/songs/pale-dnb.json','The Pale: Liquid to Jungle',
 'Skiing music for the Pale: liquid drum and bass at 174 in F# minor (F#m9, Dmaj9, Bm9, C#7), a distorted guitar singing on top, a jungle break section, a UK garage two-step that runs at 130.5 inside the 174 grid (three garage bars in every four), and a shredding guitar solo. Loop each section on its own for each mood.',
 174,4,4,{'piano':('rhodeschorus',.7),'bass':('reese',.85),'lead':('distgtr',.72)},secs,['A','B','C','D','E','B'],
 feel=.35,fs='dnb',rev=.28,swing=.5,spb=4,key={'r':6,'sc':'minor'},omute=['l','','','','',''],
 fx={'piano':{'rev':.35,'pan':-.2,'dly':.2,'dt':.75,'fb':.3,'sc':.3},'lead':{'rev':.3,'dly':.25,'dt':.75,'fb':.35,'pan':.15},'bass':{'cmp':.4,'sc':.25},'drums':{'cmp':.35}})
