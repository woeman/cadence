import sys;sys.path.insert(0,'/home/user/st')
from cad import *
# Drunken Sailor in 7/8 (2+2+3), a jazz band that has had a few: beats are eighth notes
V7=[[('A4',2),('A4',1),('A4',1),('A4',2),('A4',1)],[('A4',2),('D4',2),('F4',1),('A4',2)],
    [('G4',2),('G4',1),('G4',1),('G4',2),('G4',1)],[('G4',2),('C4',2),('E4',1),('G4',2)],
    [('A4',2),('A4',1),('A4',1),('A4',2),('A4',1)],[('A4',2),('B4',2),('C5',1),('D5',2)],
    [('C5',2),('A4',2),('G4',1),('E4',2)],[('D4',2),('D4',2),(None,3)]]
C7=[[('A4',4),('A4',3)],[('A4',2),('D4',2),('F4',1),('A4',2)],[('G4',4),('G4',3)],[('G4',2),('C4',2),('E4',1),('G4',2)],
    [('A4',4),('A4',3)],[('A4',2),('B4',2),('C5',1),('D5',2)],[('C5',2),('A4',2),('G4',1),('E4',2)],[('D4',2),('D4',2),(None,3)]]
VO={'Dm9':['F3','C4','E4','A4'],'C13':['E3','A3','Bb3','D4'],'Bbmaj7#11':['A3','D4','E4','F4'],'A7alt':['G3','C#4','F4','Bb4'],
    'G13':['F3','B3','E4','A4'],'Ebm9':['Gb3','Db4','F4','Bb4'],'Db13':['F3','Bb3','B3','Eb4'],'Bb7alt':['Ab3','D4','Gb4','B4'],'Em7b5':['G3','D4','E4','Bb4']}
RT={'Dm9':'D2','C13':'C2','Bbmaj7#11':'Bb1','A7alt':'A1','G13':'G1','Ebm9':'Eb2','Db13':'Db2','Bb7alt':'Bb1','Em7b5':'E2'}
def comp(s,t,ch,v=78,var=0):
    pats=[[(0,1.2),(4,.6)],[(1.5,.5),(4,1.5)],[(0,.5),(2.5,.5),(5,1.5)],[(3,.6),(6,1)]]
    for st,d in pats[var%4]: s.ch('piano',t+st,d,VO[ch],v)
def walk(s,t,ch,nxt,v=98):
    r=P(RT[ch]);n=P(RT[nxt]);up=r+12 if r<36 else r
    third=3 if ('m' in ch and 'maj' not in ch) else 4
    seq=[(0,up),(2,up+7),(4,up+third+12 if up+third+12<=58 else up+third)]
    for st,p in seq: s.n('bass',t+st,1.8,p,v)
    s.n('bass',t+6,.9,(n+12 if n<36 else n)+(1 if (t//7)%2 else -1),v-10)  # chromatic approach into the next bar
def jazz_drums(s,b,busy=0):
    t=b*7
    for st,v in [(0,92),(2,84),(3,64),(4,90),(6,80)]: s.h(t+st,'ride',v)
    s.h(t+2,'hat',70);s.h(t+4,'hat',70)
    s.h(t,'kick',70);s.h(t+4,'kick',52,c=.5)
    for st in [1.5,3,5.5,6.5]: s.h(t+st,'snare',40+busy*25,c=.35+busy*.3)
H8=['Dm9','Dm9','C13','C13','Dm9','Bbmaj7#11','Em7b5','A7alt']
S=[]
A=Sec('A','Seven-legged sailor',8,7)
for i in range(8):
    A.mel('lead',i*7,V7[i],v=96);comp(A,i*7,H8[i] if i!=6 else 'C13',var=i);walk(A,i*7,H8[i] if i!=6 else 'C13',H8[(i+1)%8]);jazz_drums(A,i)
S.append(A)
B=Sec('B','Chorus in seven',8,7)
for i in range(8):
    B.mel('lead',i*7,C7[i],v=104)
    B.mel('lead',i*7,[(dia(p,-2,[2,4,5,7,9,11,0]) if p else None,d) for p,d in C7[i]],v=80)
    comp(B,i*7,H8[i],v=84,var=i+1);walk(B,i*7,H8[i],H8[(i+1)%8]);jazz_drums(B,i,busy=1)
    B.h(i*7,'or_temple3',70);B.h(i*7+2,'or_temple4',60);B.h(i*7+4,'or_temple2',66)
S.append(B)
C=Sec('C','Squeezebox bebop',8,7)
sol=[[('A4',1),('C5',1),('E5',1),('D5',1),('C5',1),('A4',1),(None,1)],
     [('E5',1),('D5',1),('C#5',1),('D5',1),('F5',1),('A5',2)],
     [('G5',2),('F5',1),('E5',1),('D5',1),('C5',1),('B4',1)],
     [('C5',1),('A4',1),('F4',1),('D4',1),('C#4',.5),('E4',.5),('D4',2)],
     [('B4',1),('D5',1),('F5',1),('E5',1),('D5',1),('B4',1),('G4',1)],
     [('A4',1),('B4',1),('C5',1),('D5',1),('E5',1),('F#5',1),('G5',1)],
     [('F5',.5),('E5',.5),('D5',.5),('C5',.5),('B4',.5),('A4',.5),('G4',.5),('F#4',.5),('G4',1),('B4',1),('D5',1)],
     [('F5',2),('E5',1),('D5',1),('C#5',.5),('D5',.5),(None,2)]]
HC=['Dm9','Dm9','Dm9','Dm9','G13','G13','G13','A7alt']
for i in range(8):
    C.mel('lead',i*7,sol[i],v=100);comp(C,i*7,HC[i],v=72,var=i+2);walk(C,i*7,HC[i],HC[(i+1)%8] if i<7 else 'Dm9');jazz_drums(C,i,busy=1)
S.append(C)
D=Sec('D','The tuba goes rogue',8,7)
tub=[[('D3',1),('F3',1),('A3',1),('C4',2),('A3',1),('G3',1)],[('F3',1),('E3',1),('D3',1),('C#3',1),('D3',3)],
     [('G2',1),('A2',1),('B2',1),('D3',1),('F3',2),('E3',1)],[('E3',1),('D3',1),('C3',1),('B2',1),('G2',3)],
     [('D3',.5),('E3',.5),('F3',.5),('G3',.5),('A3',2),('G3',.5),('F3',.5),('D3',2)],[('C4',3),('Bb3',1),('A3',1),('G3',2)],
     [('A3',1),('Bb3',1),('A3',1),('G3',1),('E3',1),('C#3',2)],[('D3',1),('A2',1),('D2',2),(None,3)]]
HD=['Dm9','Dm9','G13','G13','Dm9','Bbmaj7#11','A7alt','Dm9']
for i in range(8):
    D.mel('bass',i*7,tub[i],v=110)
    for st in (2,5): D.ch('lead',i*7+st,.45,[P(x)+12 for x in VO[HD[i]][1:]],86)
    comp(D,i*7,HD[i],v=66,var=i);jazz_drums(D,i,busy=2)
    for st,k in [(0,'or_temple1'),(1,'or_temple2'),(2,'or_temple3'),(3,'or_temple2'),(4,'or_temple4'),(5,'or_temple5'),(6,'or_temple3')]: D.h(i*7+st,k,58,c=.7)
D.h(6*7,'wd_didgebark',90);D.h(3*7+5,'or_brake',84)
S.append(D)
E=Sec('E','Up a half step, why not',8,7)
HE=['Ebm9','Ebm9','Db13','Db13','Ebm9','Bbmaj7#11','Bb7alt','A7alt']
for i in range(8):
    m=[(P(p)+1 if p else None,d) for p,d in C7[i]] if i<7 else [('A5',1),('G5',1),('E5',1),('C#5',1),('Bb4',1),('G4',1),('E4',1)]
    E.mel('lead',i*7,m,v=108)
    if i<7: E.mel('lead',i*7,[(dia(p,-2,[3,5,6,8,10,11,1]) if p else None,d) for p,d in m],v=84)
    comp(E,i*7,HE[i],v=88,var=i+3);walk(E,i*7,HE[i],HE[(i+1)%8] if i<7 else 'Dm9');jazz_drums(E,i,busy=2)
    if i%2==0: E.h(i*7,'or_anvil',76)
    E.h(i*7,'crash',88) if i==0 else None
S.append(E)
song('/home/user/st/songs/wend-seven.json','The Wend: Drunken Sailor in Seven',
 'The same shanty after the rum comes out: Drunken Sailor (public domain) in 7/8 (2+2+3) as a jazz combo. Accordion on the tune with its own thirds, jazz piano comping in rootless voicings (Dm9, C13, Bbmaj7#11, A7alt), a walking tuba in seven, then an accordion bebop chorus, the tuba taking a solo over temple blocks (and a didgeridoo bark), and finally the whole chorus jumps up a half step for no reason before A7alt drags it home to D minor.',
 252,7,8,{'piano':('upright',.62),'bass':('tuba',.84),'lead':('accordion',.8)},S,['A','B','C','D','E'],
 group=[2,2,3],feel=.5,fs='swing',rev=.25,swing=.5,spb=2,key={'r':2,'sc':'dorian'},
 fx={'lead':{'rev':.25,'pan':.15},'piano':{'pan':-.3,'rev':.3},'drums':{'rev':.3}})
