import sys;sys.path.insert(0,'/home/user/st')
from cad import *
# 3/4 at 92: gliding. Harp on the piano track, tremolo strings on the bass track (shimmering high, menacing low), solo horn on top.
def harp(s,t,notes,v=80,step=.5,n=6,up=True):
    seq=notes if up else notes[::-1]
    for i in range(n): s.n('piano',t+i*step,1.6,seq[i%len(seq)]+12*(i//len(seq)),v-(i%3)*6)
S=[]
A=Sec('A','Above the clouds',8,3)
# D lydian: Dmaj7 | E/D | Dmaj7 | E/D | Bm7 | Gmaj7 | Em7 | Asus4 A
HA=[('D2',['D3','A3','C#4','F#4'],[62,66,69,73]),('D2',['D3','B3','E4','G#4'],[62,64,68,71]),('D2',['D3','A3','C#4','F#4'],[62,66,69,73]),('D2',['D3','B3','E4','G#4'],[62,64,68,71]),
    ('B1',['B2','F#3','A3','D4'],[59,62,66,69]),('G1',['G2','D3','F#3','B3'],[55,59,62,66]),('E2',['E3','B3','D4','G4'],[64,67,71,74]),('A1',['A2','E3','D4','E4'],[57,62,64,69])]
for b,(r,tr,hp) in enumerate(HA):
    t=b*3;harp(A,t,hp,n=6)
    A.n('piano',t,2.9,P(r)+12,72);A.ch('bass',t,2.95,[P(x)+12 for x in tr[1:]],50)
    if b==0: A.h(0,'or_windchime',70)
    if b==4: A.h(t,'or_susp',60)
A.mel('lead',3,[('A4',1),('D5',1),('E5',1),('F#5',2),('E5',.5),('G#5',.5),('A5',3),('B5',1.5),('A5',.5),('F#5',1),('D5',3),('E5',1),('F#5',1),('G5',1),('E5',3),(None,0)],v=84)
S.append(A)
B=Sec('B','Into the storm',8,3)
# chromatic mediants: Dm | Bbm | Dm | F#m | Gm | Ebmaj7#11 | Dm/A | A7b9
HB=[('D2',['D3','A3','F4']),('Bb1',['F3','Bb3','Db4']),('D2',['D3','A3','F4']),('F#1',['F#3','A3','C#4']),('G1',['G3','Bb3','D4']),('Eb2',['Eb3','Bb3','D4','A4']),('A1',['A3','D4','F4']),('A1',['G3','C#4','Bb4'])]
for b,(r,tr) in enumerate(HB):
    t=b*3;B.ch('bass',t,2.95,tr,92)
    B.n('piano',t,2,P(r)+12,84);B.n('piano',t,2,P(r),70);B.n('piano',t+1.5,1,P(r)+19,60)
    B.h(t,'or_timplo',88+b*3);B.h(t+2.5,'or_timplo',60,c=.6)
    if b in(3,7): B.h(t,'or_susp',90)
B.h(0,'or_gong',96)
B.mel('lead',0,[('D4',1.5),('F4',.5),('A4',1),('Bb4',2),('Db5',1),('C5',.5),('Bb4',.5),('A4',2),('C#5',1.5),('A4',.5),('F#4',1),('G4',1),('Bb4',1),('D5',1),('Eb5',2),('D5',.5),('A4',.5),('D5',1.5),('F5',1.5),('C#5',1.5),('Bb4',1),('A4',.5)],v=100)
S.append(B)
C=Sec('C','The dragon climbs',8,3)
HC=[('D2',['D3','A3','D4','F#4'],[62,66,69,74]),('B1',['B2','F#3','B3','D4'],[59,62,66,71]),('G1',['G2','D3','G3','B3'],[55,59,62,67]),('A1',['A2','E3','A3','C#4'],[57,61,64,69]),
    ('D2',['D3','A3','D4','F#4'],[62,66,69,74]),('F#1',['F#2','C#3','F#3','A#3'],[54,58,61,66]),('G1',['G2','D3','G3','B3'],[55,59,62,67]),('A1',['A2','E3','A3','C#4'],[57,61,64,69])]
for b,(r,tr,hp) in enumerate(HC):
    t=b*3;harp(C,t,hp,v=90,step=1/3,n=9)
    C.ch('bass',t,2.95,[P(x)+12 for x in tr[1:]],90);C.n('piano',t,2.9,P(r)+12,92)
    C.h(t,'or_timplo',104);C.h(t+2,'or_timpmid',80);C.h(t+2.5,'or_timpmid',88)
    if b%2==0: C.h(t,'or_cym',96)
C.mel('lead',0,[('D5',2),('A4',1),('D5',1),('E5',1),('F#5',1),('G5',2),('F#5',.5),('E5',.5),('E5',1.5),('C#5',1.5),('D5',1),('E5',1),('F#5',1),('A#4',2),('C#5',1),('B4',1.5),('D5',.5),('G5',1),('A5',3)],v=112)
S.append(C)
D=Sec('D','Eye of the storm',8,3)
for b in range(8):
    t=b*3;hp=[69,74,76,81] if b%2==0 else [69,73,76,79]
    harp(D,t,hp,v=56,step=.75,n=4)
    D.ch('bass',t,2.95,['D5','A5'] if b%2==0 else ['C#5','G5'],46)
    if b==2: D.h(t,'or_windchime',62)
D.mel('lead',3,[('A4',3),('D5',1.5),('C#5',1.5),('A4',3),(None,3),('F#4',1.5),('G4',1.5),('A4',3),('E4',3)],v=70)
D.h(21,'or_timplo',60);D.h(22,'or_timplo',74);D.h(22.5,'or_timplo',86)
S.append(D)
# levels per section: still air above the clouds, the storm loud and low, the horn on top for the climb, the eye hushed
S[0].vol={'drums':.7}
S[1].vol={'bass':1.25,'piano':.85,'drums':1.3}
S[2].vol={'lead':1.2,'drums':1.1}
S[3].vol={'piano':.8,'bass':.7,'lead':.85,'drums':.8}
song('/home/user/st/songs/dragon-flight.json','Elsewhere: Dragonback',
 'Riding a dragon through and above the clouds, in 3/4 like a glide. Above the clouds: harp, high shimmering string tremolo and a solo horn in bright D Lydian. Into the storm: the tremolo drops low and the chords lurch by chromatic mediants (D minor to B-flat minor to F-sharp minor) with a gong and timpani. The dragon climbs: the horn theme in full with racing harp. Eye of the storm: almost nothing, a high harp and a distant horn, before the timpani pick it all up again.',
 92,3,4,{'piano':('harp',.72),'bass':('trem',.6),'lead':('solohorn',.78)},S,['A','B','C','D'],
 feel=.35,fs='straight',rev=.6,swing=.5,spb=2,key={'r':2,'sc':'lydian'},
 fx={'lead':{'rev':.55,'dly':.15,'dt':1.5,'fb':.25},'piano':{'rev':.6,'pan':-.25},'bass':{'rev':.55,'pan':.2},'drums':{'rev':.6}})
