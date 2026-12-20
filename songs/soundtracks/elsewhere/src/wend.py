import sys;sys.path.insert(0,'/home/user/st')
from cad import *
# Drunken Sailor (traditional, public domain), in D dorian. Bars as (pitch, beats) in 4/4.
VERSE=[[('A4',1),('A4',.5),('A4',.5),('A4',1),('A4',.5),('A4',.5)],[('A4',1),('D4',1),('F4',1),('A4',1)],
       [('G4',1),('G4',.5),('G4',.5),('G4',1),('G4',.5),('G4',.5)],[('G4',1),('C4',1),('E4',1),('G4',1)],
       [('A4',1),('A4',.5),('A4',.5),('A4',1),('A4',.5),('A4',.5)],[('A4',1),('B4',1),('C5',1),('D5',1)],
       [('C5',1),('A4',1),('G4',1),('E4',1)],[('D4',2),('D4',2)]]
CHOR=[[('A4',2),('A4',2)],[('A4',1),('D4',1),('F4',1),('A4',1)],[('G4',2),('G4',2)],[('G4',1),('C4',1),('E4',1),('G4',1)],
      [('A4',2),('A4',2)],[('A4',1),('B4',1),('C5',1),('D5',1)],[('C5',1),('A4',1),('G4',1),('E4',1)],[('D4',2),('D4',2)]]
HAR=['Dm','Dm','C','C','Dm','Dm','C','Dm']
ROOT={'Dm':'D2','C':'C2','E':'E2','D':'D2','A7':'A1'}
TRI={'Dm':['D4','F4','A4'],'C':['C4','E4','G4'],'Em':['E4','G4','B4'],'D':['D4','F#4','A4'],'A7':['C#4','G4','A4']}
def tr(p,k): return P(p)+k
def mel_bar(bar,k=0,o=0): return [(tr(p,k+o),d) for p,d in bar]
def oompah(s,t,ch,k=0,busy=False,chords=True,chlane='piano',tuba=True,v=1):
    r=P(ROOT[ch[:2] if ch.startswith('Dm') else ch])+k if False else P(ROOT['Dm' if ch.startswith('D') and ch!='D' else ch[0] if ch[0] in 'CE' else ch])+k
    if tuba:
        s.n('bass',t,.8,r,104*v);s.n('bass',t+2,.8,r+7 if r+7<=58 else r-5,96*v)
        if busy: s.n('bass',t+1,.4,r+4 if 'm' not in ch else r+3,80*v);s.n('bass',t+3.5,.4,r+5,84*v)
    if chords:
        for b in (1,3): s.ch(chlane,t+b,.42,[tr(x,k) for x in TRI[ch]],86*v)
# ---------------- calm: plain shanty, 4/4
W=[]
A=Sec('A','Deck',8,4);t=0
for i,bar in enumerate(VERSE):
    A.mel('lead',i*4,mel_bar(bar),v=94);oompah(A,i*4,HAR[i])
    A.h(i*4,'cajon',104);A.h(i*4+2,'cajon',96);A.h(i*4+1,'tamb',60,c=.5);A.h(i*4+3,'tamb',72)
A.h(0,'cajon',110)
W.append(A)
B=Sec('B','Chorus',8,4)
for i,bar in enumerate(CHOR):
    B.mel('lead',i*4,mel_bar(bar),v=104)
    B.mel('lead',i*4,[(dia(p,-2,[2,4,5,7,9,11,0]),d) for p,d in bar],v=78)  # the accordion's left hand: thirds under the tune
    oompah(B,i*4,HAR[i],busy=i in(3,7))
    for b in range(4): B.h(i*4+b,'cajon' if b%2==0 else 'clap',108 if b%2==0 else 100)
    for b in range(8): B.h(i*4+b*.5,'tamb',80 if b%2 else 60)
W.append(B)
C=Sec('C','Tuba takes the tune',8,4)
for i,bar in enumerate(VERSE):
    C.mel('bass',i*4,mel_bar(bar,-24),v=108)
    oompah(C,i*4,HAR[i],tuba=False,chlane='lead',v=.92)
    ch=TRI[HAR[i]]
    for b in range(8): C.n('piano',i*4+b*.5,.45,P(ch[[0,1,2,1][b%4]])+(12 if b%4==2 else 0),70+(b%2==0)*12)
    C.h(i*4,'cajon',100);C.h(i*4+2,'cajon',92);C.h(i*4+3.5,'cajon',70,c=.6)
    for b in range(8): C.h(i*4+b*.5,'shaker',62 if b%2 else 46)
W.append(C)
D=Sec('D','Squall (up a tone)',8,4)
HAR2=['Em','Em','D','D','Em','Em','D','A7']
for i,bar in enumerate(CHOR):
    m=mel_bar(bar,2)
    if i<7:
        # a quick grace note from above before each long note, like a squeezebox player showing off
        seq=[]
        for p,d in m:
            if d>=1: seq+= [(dia(p,1,[4,6,7,9,11,1,2]),.125),(p,d-.125)]
            else: seq.append((p,d))
        D.mel('lead',i*4,seq,v=108)
        D.mel('lead',i*4,[(dia(p,-2,[4,6,7,9,11,1,2]),d) for p,d in m],v=80)
    else: D.mel('lead',i*4,[('E5',.5),('C#5',.5),('A4',.5),('G4',.5),('E4',.5),('C#4',.5),('E4',.5),('G4',.5)],v=100)
    ch=HAR2[i]
    if ch=='A7':
        for b,p in enumerate(['A1','C#2','E2','G2']): D.n('bass',i*4+b,.8,p,104)
        for b in (1,3): D.ch('piano',i*4+b,.4,TRI['A7'],90)
    else:
        oompah(D,i*4,'Dm' if False else ch,k=0,busy=True)
    for b in range(4): D.h(i*4+b,'cajon' if b%2==0 else 'clap',112 if b%2==0 else 104)
    for b in range(8): D.h(i*4+b*.5,'tamb',84 if b%2 else 64)
    for b in range(8): D.n('piano',i*4+b*.5+.25,.2,P(TRI.get(ch,TRI['Em'])[2])+12,58,c=.55) if ch!='A7' else None
D.h(0,'cajonslap',110)
W.append(D)
# the mix grows with the absurdity: a small plain deck band, a full chorus, the tuba out front, then the squall at full tilt
W[0].vol={'piano':.8,'bass':.85,'drums':.65}
W[2].vol={'bass':1.15,'lead':.6,'drums':.85}
W[3].vol={'piano':1.2,'bass':1.1,'lead':1.25,'drums':1.4}
song('/home/user/st/songs/wend-shanty.json','The Wend: Drunken Sailor (deck)',
 'Roving the Wend, calm seas: the traditional shanty Drunken Sailor (public domain) on accordion, with tuba oom-pah, banjo on the off-beats and stomps, claps and tambourine. Then the tuba takes the tune while the accordion pumps the chords, and a squall pushes it all up a tone with show-off grace notes before an A7 turns it back home.',
 116,4,4,{'piano':('banjo',.62),'bass':('tuba',.85),'lead':('accordion',.8)},W,['A','B','C','D'],
 feel=.55,fs='rock',rev=.22,swing=.5,spb=4,key={'r':2,'sc':'dorian'},
 fx={'lead':{'rev':.25,'pan':.1},'piano':{'pan':-.35},'bass':{'cmp':.3}})
