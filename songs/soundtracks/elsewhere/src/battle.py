import sys;sys.path.insert(0,'/home/user/st')
from cad import *
# 6/8 at 288 eighths (a dotted quarter at 96): a cavalry gallop. Beats are eighth notes. B minor with the pipes' own notes (D major set).
DM=[2,4,6,7,9,11,1]
VO={'Bm':['B3','D4','F#4','B4'],'G':['G3','B3','D4','G4'],'A':['A3','C#4','E4','A4'],'D':['A3','D4','F#4','A4'],'Em':['G3','B3','E4','G4'],
    'F#':['F#3','A#3','C#4','F#4'],'F#m':['F#3','A3','C#4','F#4']}
RT={'Bm':'B1','G':'G1','A':'A1','D':'D2','Em':'E2','F#':'F#1','F#m':'F#1'}
def pipes(s,t,seq,v=110):
    """the tune with a high-G grace note before each note of a dotted quarter or longer, and doublings on the strong beats"""
    for p,d in seq:
        if p is None: t+=d;continue
        if d>=2 and P(p)<P('G5'): s.n('lead',t-.12,.12,'G5',v-10,quiet=1)
        elif d>=1 and (t%3)==0 and P(p)<P('E5'): s.n('lead',t-.1,.1,dia(p,2,DM),v-14)
        s.n('lead',t,d,p,v);t+=d   # pipes never stop between notes
    return t
def gallop(s,b,ch,v=1.0):
    t=b*6
    for h in (0,3):
        for st,d,vv in [(0,.45,96),(.5,.45,80),(1,.9,112),(2,.9,90)]: s.ch('piano',t+h+st,d,VO[ch],vv*v)
    s.n('bass',t,2.6,RT[ch],108*v);s.n('bass',t+3,2.6,RT[ch],100*v)
def band_snare(s,b,full=True):
    t=b*6
    pat=[(0,118),(.5,70),(1,84),(1.5,70),(2,96),(2.5,74),(3,116),(3.5,70),(4,84),(4.5,74),(5,98),(5.5,88)] if full else [(0,104),(2,80),(3,100),(5,84),(5.5,74)]
    for st,v in pat: s.h(t+st,'or_snare',v)
    s.h(t,'or_bd',112);s.h(t+3,'or_bd',100)
TA=[[('B4',2),('C#5',1),('D5',2),('B4',1)],[('F#5',2),('E5',1),('D5',1),('C#5',1),('B4',1)],[('A4',2),('B4',1),('C#5',2),('E5',1)],[('D5',1),('C#5',1),('A4',1),('B4',3)],
    [('B4',2),('D5',1),('F#5',2),('A5',1)],[('G5',2),('F#5',1),('E5',2),('D5',1)],[('C#5',1),('D5',1),('E5',1),('F#5',2),('E5',1)],[('D5',1),('C#5',1),('A4',1),('B4',3)]]
HA=['Bm','G','A','Bm','Bm','G','A','Bm']
S=[]
A=Sec('A','Muster',8,6)
for b in range(8):
    pipes(A,b*6,TA[b]);band_snare(A,b,full=b>=4)
    A.ch('piano',b*6,5.8,['B2','F#3'] if HA[b]=='Bm' else [RT[HA[b]].replace('1','2'),'D3' if HA[b]=='G' else 'E3'],70)
    A.n('bass',b*6,5.8,RT[HA[b]],86)
A.h(42,'or_roll',90);A.h(45,'or_roll',100)
S.append(A)
B=Sec('B','Charge',8,6)
TB=[[('F#5',1),('E5',1),('F#5',1),('A5',2),('F#5',1)],[('G5',1),('F#5',1),('E5',1),('D5',2),('B4',1)],[('A4',1),('C#5',1),('E5',1),('A5',2),('E5',1)],[('F#5',2),('E5',1),('D5',3)],
    [('B4',1),('D5',1),('F#5',1),('A5',2),('F#5',1)],[('G5',2),('E5',1),('D5',2),('B4',1)],[('C#5',1),('E5',1),('A5',1),('G5',1),('F#5',1),('E5',1)],[('F#5',3),('B4',3)]]
HB=['Bm','G','A','D','Bm','G','A','Bm']
for b in range(8):
    pipes(B,b*6,TB[b],v=116);gallop(B,b,HB[b]);band_snare(B,b)
    B.h(b*6,'or_timplo',110);B.h(b*6+3,'or_timpmid',96)
    if b%4==0: B.h(b*6,'or_cym',110)
S.append(B)
C=Sec('C','Clash',8,6)
HC=['Em','A','Bm','G','Em','F#','Bm','F#']
for b in range(8):
    t=b*6;ch=HC[b]
    for st in (0,2,4): C.ch('piano',t+st,1.7,VO[ch],118 if st==0 else 104)   # hemiola: three big chords against the two-beat gallop
    for k,st in enumerate([0,2,4]): C.n('bass',t+st,1.8,P(RT[ch])+[0,7,12][k] if P(RT[ch])+12<=55 else P(RT[ch])+[0,7,0][k],112)
    for i in range(12): C.h(t+i*.5,'or_timplo',70+i*3)
    C.h(t,'or_bd',120);C.h(t+2,'or_bd',104);C.h(t+4,'or_bd',110)
    if b%2==0: C.h(t,'or_cym',116)
    else: C.h(t,'or_susp',96)
C.h(42,'or_gong',110)
S.append(C)
D=Sec('D','Lament, then the rally',8,6)
TD=[[('F#5',4),('E5',1),('D5',1)],[('E5',3),('B4',3)],[('D5',4),('C#5',1),('A4',1)],[('B4',6)],
    [('F#5',2),('A5',1),('G5',2),('F#5',1)],[('E5',2),('D5',1),('E5',3)],[('F#5',2),('E5',1),('D5',2),('C#5',1)],[('C#5',3),('F#5',3)]]
HD=['Bm','Em','D','Bm','Bm','Em','G','F#']
for b in range(8):
    pipes(D,b*6,TD[b],v=106)
    D.ch('piano',b*6,5.8,VO[HD[b]],76+b*5);D.n('bass',b*6,5.8,RT[HD[b]],86+b*4)
    if b>=4:
        for i in range(12): D.h(b*6+i*.5,'or_snare',50+(b-4)*14+i*2)
D.h(42,'or_roll',110);D.h(45,'or_cym',120)
S.append(D)
song('/home/user/st/songs/battle-highland-charge.json','Elsewhere: Highland Charge',
 'Horse battle music: a cavalry gallop in 6/8, original tunes for the Highland pipes in B minor using only the notes a real chanter has (so the high-G grace notes and doublings sit right), a pipe-band snare, full orchestra galloping underneath, timpani and cymbals. Then the Clash, where the orchestra hammers three chords across the two-beat gallop, a pipe lament, and a snare build that rallies everyone back into the muster.',
 288,6,8,{'piano':('fullorch',.82),'bass':('contrabass',.85),'lead':('pipes',.7)},S,['A','B','C','D','B'],
 group=[3,3],feel=.3,fs='straight',rev=.4,swing=.5,spb=2,key={'r':11,'sc':'minor'},
 fx={'lead':{'rev':.3,'pan':.05},'piano':{'rev':.45},'bass':{'rev':.3},'drums':{'rev':.35}})
