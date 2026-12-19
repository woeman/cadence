import sys,copy;sys.path.insert(0,'/home/user/st')
from cad import *
OUT='/home/user/st/songs/'
# ================= 1. Garage: smooth jazz fusion (Rhodes, slap bass, alto sax) =================
def garage():
    H=[('Bb1',['A3','C4','D4','F4']),('A1',['G3','B3','C4','E4']),('G1',['F3','A3','Bb3','D4']),('C2',['E3','A3','Bb3','D4']),
       ('Db2',['C4','Eb4','F4','Ab4']),('C2',['Bb3','Eb4','F4','G4']),('F1',['A3','Eb4','G4','C5']),('C2',['Bb3','D4','F4','G4'])]   # Bbmaj9 Am9 Gm9 C13 Dbmaj9 Cm9 F13 C9sus
    S=[]
    for sid,name,lead in [('A','Showroom',True),('B','Open bonnet',False)]:
        s=Sec(sid,name,8,4)
        for b,(r,v) in enumerate(H):
            t=b*4;R=P(r)
            for st,d,vv in [(0,1.3,78),(1.75,.5,62),(2.5,1.2,70)] if b%2==0 else [(0,.75,74),(1.5,1,66),(3,.5,60),(3.5,.5,64)]: s.ch('piano',t+st,d,v,vv)
            # slap: thumb on the root, pops on the octave, ghost notes between
            for st,dp,d,vv in [(0,0,.45,112),(.75,12,.2,100),(1,0,.2,60),(1.5,7,.4,96),(2,12,.2,104),(2.5,0,.3,96),(2.75,0,.15,55),(3,10,.25,100),(3.5,12,.2,108)]:
                if dp==10 and b in (0,4): dp=12   # Bbmaj9 and Dbmaj9 want the octave, not a flat seven
                s.n('bass',t+st,d,R+12+dp if R+12+dp<=64 else R+dp,vv)
            s.h(t,'st_kick',104);s.h(t+1.75,'st_kick',80);s.h(t+2.5,'st_kick',92)
            s.h(t+1,'st_snare',100);s.h(t+3,'st_snare',104)
            for g in [.75,2.25,3.25,3.75]: s.h(t+g,'st_snare',30,c=.6)
            for i in range(16): s.h(t+i*.25,'st_chh',62 if i%2==0 else 36,c=1 if i%2==0 else .8)
            if b%4==0: s.h(t,'st_crash' if b==0 else 'st_ride',70)
        if lead:
            s.mel('lead',.5,[('F5',.5),('G5',.5),('A5',1.5),('G5',.5),('F5',.5),('E5',2.5),('D5',.5),('E5',.5),('F5',.5),('A5',1),('G5',1.5),('C5',2),
                             (None,.5),('Ab5',.5),('G5',.5),('F5',.5),('Eb5',1.5),('F5',.5),('G5',3),(None,.5),('A5',.5),('Bb5',.5),('C6',1),('A5',1),('G5',3),(None,1)],v=92)
        else:
            s.mel('lead',0,[(None,8),('D5',.25),('F5',.25),('A5',.25),('C6',.25),('Bb5',.5),('A5',.5),('G5',.5),('E5',.5),('F5',1),
                            (None,6.5),('Eb5',.5),('F5',.5),('Ab5',.5),('C6',1),('Bb5',.5),('G5',.5),('F5',2),(None,5),('E5',.5),('F5',.5),('G5',.5),('Bb5',.5),('A5',2)],v=88)
        S.append(s)
    song(OUT+'car-garage-fusion.json','Elsewhere Garage: Polished Chrome',
     'The garage: smooth jazz fusion at 96 in F with lush ninth chords that slide by a half step (Bbmaj9, Am9, Gm9, C13, then Dbmaj9 and Cm9 for colour), slap bass popping octaves around ghost notes, a light 16th hat and an alto sax that sings a theme then just answers the band.',
     96,4,4,{'piano':('rhodeschorus',.66),'bass':('slap1',.66),'lead':('sax',.66)},S,['A','B','A','B'],feel=.45,fs='jazzfunk',rev=.3,swing=.5,spb=4,key={'r':5,'sc':'major'},
     fx={'piano':{'rev':.35,'pan':-.25,'dly':.1},'lead':{'rev':.4,'pan':.2,'dly':.2,'dt':.75,'fb':.25},'bass':{'cmp':.4}})
# ================= 2. Rally rock in A mixolydian, a reel on top (fiddle version and pipes version) =================
def rally(inst,name,title):
    S=[];prog=['A2','G2','D3','A2']
    def pc(r): r=P(r);return [r,r+7,r+12]
    REEL=[[('A4',.5),('C#5',.5),('E5',.5),('C#5',.5),('A4',.5),('C#5',.5),('E5',.5),('A5',.5)],[('G5',.5),('E5',.5),('D5',.5),('B4',.5),('G4',.5),('B4',.5),('D5',.5),('G5',.5)],
          [('F#5',.5),('D5',.5),('A4',.5),('D5',.5),('F#5',.5),('A5',.5),('F#5',.5),('D5',.5)],[('E5',.5),('C#5',.5),('A4',.5),('C#5',.5),('E5',1),('A4',1)],
          [('A4',.5),('C#5',.5),('E5',.5),('A5',.5),('G5',.5),('F#5',.5),('E5',.5),('C#5',.5)],[('D5',.5),('E5',.5),('F#5',.5),('G5',.5),('A5',.5),('G5',.5),('F#5',.5),('E5',.5)],
          [('F#5',.5),('E5',.5),('D5',.5),('F#5',.5),('E5',.5),('D5',.5),('B4',.5),('G4',.5)],[('A4',1.5),('C#5',.5),('E5',1),('A4',1)]]
    HOOK=[[('E5',1.5),('A5',1.5),('G5',1)],[('D5',2),('B4',1),('G4',1)],[('F#5',1.5),('A5',1.5),('F#5',.5),('E5',.5)],[('E5',3),(None,1)],
          [('E5',1.5),('A5',1.5),('B5' if inst!='pipes' else 'A5',1)],[('G5',2),('F#5',1),('E5',1)],[('F#5',1.5),('D5',1.5),('B4',1)],[('A4',4)]]
    def grace(seq):
        if inst!='pipes': return seq
        out=[]
        for p,d in seq:
            if p and d>=1 and P(p)<P('G5'): out+=[('G5',.1),(p,d-.1)]
            else: out.append((p,d))
        return out
    def rock(s,b,crash=False,half=False):
        t=b*4
        if half: s.h(t,'pw_kick',118);s.h(t+2,'pw_snare',122);s.h(t+2.5,'pw_kick',100)
        else:
            for st,v in [(0,118),(.5,90),(1.5,100),(2,116),(2.5,92)]: s.h(t+st,'pw_kick',v)
            s.h(t+1,'pw_snare',118);s.h(t+3,'pw_snare',120)
        for i in range(8): s.h(t+i*.5,'pw_ride' if crash else 'pw_chh',92 if i%2==0 else 70)
        if crash and b%2==0: s.h(t,'pw_crash',112)
    A=Sec('A','Start line',4,4)
    for b in range(4):
        t=b*4;r=prog[b]
        for st in [0,.75,1.5,2.5,3,3.5]: A.ch('piano',t+st,.4,pc(r),114)
        if b>=2:
            for st in [0,.75,1.5,2.5,3,3.5]: A.n('bass',t+st,.4,P(r)-12+(12 if P(r)-12<28 else 0),106)
            rock(A,b)
        else: A.h(t,'pw_kick',110);A.h(t+1.5,'pw_kick',100);A.h(t+2.5,'pw_kick',100)
    A.h(14,'pw_tom',110);A.h(14.5,'pw_tom',112);A.h(15,'pw_tomlo',116);A.h(15.5,'pw_tomlo',120)
    S.append(A)
    B=Sec('B','Reel',8,4)
    for b in range(8):
        t=b*4;r=prog[b%4]
        for i in range(8): B.ch('piano',t+i*.5,.42 if i%2==0 else .3,pc(r) if i%2==0 else pc(r)[:2],110-(i%2)*14)
        for i in range(8): B.n('bass',t+i*.5,.42,P(r)-12 if P(r)-12>=28 else P(r),102-(i%2)*10)
        rock(B,b,crash=b>=4);B.mel('lead',t,grace(REEL[b]),v=108,gap=1 if inst=='pipes' else .95)
    S.append(B)
    C=Sec('C','Hairpin',8,4)
    for b in range(8):
        t=b*4;r=['F#2','D2','A2','E2'][b%4]
        C.ch('piano',t,2.8,pc(r)+[P(r)+16 if r in ('D2','A2') else P(r)+15],112);C.ch('piano',t+3,.4,pc(r),96);C.ch('piano',t+3.5,.4,pc(r),104)
        C.n('bass',t,2.8,P(r),108);C.n('bass',t+3,.4,P(r),96);C.n('bass',t+3.5,.4,P(r)+12,100)
        rock(C,b,half=True)
        for i in range(4): C.h(t+i,'pw_bell',80)
    C.mel('lead',0,gap=1 if inst=='pipes' else .95,seq=grace([('C#5',2),('D5',1),('E5',1),('F#5',4),('E5',2),('D5',1),('C#5',1),('A4',4),('B4',2),('C#5',1),('D5',1),('E5',3),('F#5',1),('G5',2),('F#5',1),('E5',1),('E5',4)]),v=104)
    S.append(C)
    D=Sec('D','Flat out',8,4)
    for b in range(8):
        t=b*4;r=prog[b%4]
        for i in range(8): D.ch('piano',t+i*.5,.4,pc(r),116-(i%2)*10)
        for i in range(8): D.n('bass',t+i*.5,.42,P(r)-12 if P(r)-12>=28 else P(r),106)
        rock(D,b,crash=True)
        for i in range(16): D.h(t+i*.25,'pw_kick',96) if b>=6 else None
    D.mel('lead',0,grace(sum(HOOK,[])),v=112,gap=1 if inst=='pipes' else .95)
    S.append(D)
    song(OUT+name,title,
     'Rally rock for the Highland stages in A mixolydian (A, G, D, A), with an original reel on top written inside the bagpipe scale, so the same tune works on fiddle or on the pipes (the pipes version adds high-G grace notes). A start-line riff, the reel over driving rock, a half-time hairpin in F#m, then a flat-out hook with a double-kick finish.',
     160,4,4,{'piano':('distgtr',.74),'bass':('ebassdrive',.84),'lead':(inst,.74)},S,['A','B','C','D','B'],feel=.3,fs='rock',rev=.2,swing=.5,spb=4,key={'r':9,'sc':'mixo'},
     fx={'piano':{'pan':-.3,'cmp':.35},'lead':{'rev':.3,'pan':.15},'bass':{'cmp':.4},'drums':{'cmp':.3}})
# ================= 3. Synthwave for supercars =================
def synthwave():
    S=[]
    H=[('A1',[57,60,64,69]),('F1',[57,60,65,69]),('C2',[55,60,64,67]),('G1',[55,59,62,67])]
    H2=[('C2',[60,63,67,72]),('Ab1',[60,63,68,72]),('Eb2',[58,63,67,70]),('Bb1',[58,62,65,70])]   # up a minor third for the last lap
    def bar(s,b,ch,dr=True,big=False):
        t=b*4;r,ns=ch
        for i in range(16): s.n('piano',t+i*.25,.22,ns[[0,1,2,3,2,1,0,2][i%8]]+(12 if i%4==3 else 0),78+(i%4==0)*14)
        for i in range(8): s.n('bass',t+i*.5,.42,P(r)+(12 if i%2 else 0)+12,104 if i%2==0 else 90)
        if dr:
            s.h(t,'rb_kick',118);s.h(t+2,'rb_kick',112);s.h(t+1,'rb_snare',118);s.h(t+3,'rb_snare',122)
            if big: s.h(t+2.5,'rb_kick',96)
            for i in range(8): s.h(t+i*.5,'rb_chh',76 if i%2 else 60)
            if b%4==0: s.h(t,'rb_crash',104)
    A=Sec('A','Night drive',8,4)
    for b in range(8): bar(A,b,H[b%4],dr=b>=4)
    A.h(28,'rb_tom',100);A.h(29,'rb_tom',104);A.h(30,'rb_tom',108);A.h(31,'rb_tom',112)
    S.append(A)
    B=Sec('B','Neon straight',8,4)
    for b in range(8): bar(B,b,H[b%4],big=True)
    B.mel('lead',0,[('E5',1.5),('A5',1.5),('G5',1),('F5',2),('E5',1),('C5',1),('G5',1.5),('E5',1.5),('D5',1),('D5',3),(None,1),
                    ('E5',1.5),('A5',1.5),('B5',1),('C6',2),('B5',1),('A5',1),('G5',1.5),('B5',1.5),('D6',1),('E6',4)],v=104)
    S.append(B)
    C=Sec('C','Last lap',8,4)
    for b in range(8): bar(C,b,H2[b%4],big=True)
    C.mel('lead',0,[('G5',1.5),('C6',1.5),('Bb5',1),('Ab5',2),('G5',1),('Eb5',1),('Bb5',1.5),('G5',1.5),('F5',1),('F5',3),(None,1),
                    ('G5',1.5),('C6',1.5),('D6',1),('Eb6',2),('D6',1),('C6',1),('Bb5',1),('C6',1),('D6',1),('F6',1),('G6',4)],v=110)
    for i in range(8): C.h(28+i*.5,'rb_snare',80+i*5)
    S.append(C)
    song(OUT+'car-synthwave.json','Elsewhere Supercars: Neon Glen',
     'Synthwave for supercars at night: A minor (Am, F, C, G) with a 16th-note arpeggio, an octave-bouncing synth bass, the big gated 80s kit and a saw lead. For the last lap everything lifts a minor third into C minor.',
     104,4,4,{'piano':('pluck',.6),'bass':('synbass1',.82),'lead':('sawlead2',.68)},S,['A','B','C'],feel=.15,fs='straight',rev=.35,swing=.5,spb=4,key={'r':9,'sc':'minor'},
     fx={'piano':{'dly':.35,'dt':.75,'fb':.4,'rev':.3,'pan':-.2},'lead':{'rev':.45,'dly':.3,'dt':.75,'fb':.35},'bass':{'sc':.4,'cmp':.3},'drums':{'rev':.35}})
# ================= 4. Car-radio soul and funk =================
def soul():
    S=[]
    def groove(s,b,ch,horns=True):
        t=b*4;r,v=ch
        for st,d,vv in [(.5,.2,90),(1,.15,70),(1.75,.2,96),(2.5,.2,88),(3.25,.15,72),(3.5,.25,94)]: s.ch('piano',t+st,d,v,vv)
        for st,dp,d,vv in [(0,0,.6,110),(.75,0,.2,70),(1.5,12,.3,96),(2,7,.4,100),(2.75,10,.2,84),(3,12,.3,98),(3.5,0,.4,92)]: s.n('bass',t+st,d,P(r)+dp,vv)
        s.h(t,'st_kick',112);s.h(t+.75,'st_kick',84);s.h(t+2.5,'st_kick',100)
        s.h(t+1,'st_snare',112);s.h(t+3,'st_snare',114);s.h(t+2.25,'st_snare',36,c=.6);s.h(t+3.75,'st_snare',40,c=.5)
        for i in range(16): s.h(t+i*.25,'st_chh',80 if i%2==0 else 46)
        s.h(t+3.5,'st_ohh',70,c=.5)
    EM=('E2',['D4','G4','A4','B4']);A13=('A1',['C#4','F#4','G4','B4'])
    A=Sec('A','Groove',8,4)
    for b in range(8): groove(A,b,EM if b%2==0 else A13)
    for b in (1,3,5,7):
        for st in (2.5,3): A.ch('lead',b*4+st,.3,['B4','E5','G5'] if st==2.5 else ['C#5','F#5','A5'],108)
    A.mel('lead',16,[('B4',.5),('D5',.5),('E5',1),('G5',.75),('E5',.25),('D5',1),(None,4),('B4',.5),('D5',.5),('E5',.5),('G5',.5),('A5',1),('B5',1)],v=100)
    S.append(A)
    B=Sec('B','Bridge',8,4)
    HB=[('C2',['B3','E4','G4']),('C2',['B3','E4','G4']),('B1',['A3','D#4','G4']),('B1',['A3','D4','F#4','A4']),('A1',['G3','C4','E4']),('A1',['G3','C#4','F#4']),('C2',['E4','G4','Bb4']),('B1',['A3','D4','G4'])]
    for b in range(8):
        t=b*4;r,v=HB[b]
        B.ch('piano',t,1.5,v,82);B.ch('piano',t+2,.3,v,90);B.ch('piano',t+2.75,.9,v,80)
        B.n('bass',t,1.4,P(r)+12,104);B.n('bass',t+1.5,.4,P(r)+19,90);B.n('bass',t+2,1,P(r)+12,98);B.n('bass',t+3.5,.4,P(r)+24,90)
        B.h(t,'st_kick',108);B.h(t+2.5,'st_kick',96);B.h(t+1,'st_snare',106);B.h(t+3,'st_snare',110)
        for i in range(8): B.h(t+i*.5,'st_ride',70)
    B.mel('lead',0,[('G5',3),('E5',1),('B5',2),('A5',1),('G5',1),('F#5',4),('D#5',2),('E5',2),('E5',1.5),('G5',.5),('A5',2),('G5',1),('E5',1),('C#5',2),('Bb5',3),('A5',1),('G5',2),('F#5',2)],v=104)
    B.mel('lead',0,[('E5',3),('C5',1),('G5',2),('F#5',1),('E5',1),('D#5',4),('B4',2),('C5',2),('C5',1.5),('E5',.5),('F#5',2),('E5',1),('C#5',1),('A4',2),('G5',3),('F#5',1),('E5',2),('D5',2)],v=88)
    S.append(B)
    song(OUT+'car-radio-soul.json','Elsewhere Vintage: Glen Soul Radio',
     'Car-radio soul and funk for the vintage cars: a 102 bpm E minor vamp (Em9 to A13) with clav chops, a busy finger bass, a tight studio kit and a horn section punching stabs and a short riff, then a soul bridge (Cmaj7, B7, Am, C7) where the horns sing in two parts. Meant to be heard through the car radio, so it is also exported worn.',
     102,4,4,{'piano':('clav',.62),'bass':('ebass',.86),'lead':('brasssec',.7)},S,['A','A','B','A'],feel=.5,fs='funk',rev=.18,swing=.5,spb=4,key={'r':4,'sc':'dorian'},
     fx={'piano':{'pan':-.35,'flt':.1},'lead':{'pan':.25,'rev':.25},'bass':{'cmp':.4}})
garage();rally('fiddle','car-rally-fiddle.json','Elsewhere Rally: Glen Reel (fiddle)');rally('pipes','car-rally-pipes.json','Elsewhere Rally: Glen Reel (pipes)');synthwave();soul()
