import sys,random;sys.path.insert(0,'/home/user/st')
from cad import *
OUT='/home/user/st/songs/'
# ================= Home station: lo-fi elevated jazz =================
def home():
    S=[]
    H=[('D2',['C4','E4','F4','A4']),('G1',['B3','E4','F4','A4']),('C2',['B3','D4','E4','G4']),('A1',['C#4','F4','G4','Bb4']),
       ('D2',['C4','E4','F4','A4']),('Db2',['B3','Eb4','F4','Ab4']),('C2',['B3','D4','E4','G4']),('B1',['A3','C#4','D4','F#4'])]  # Dm9 G13 Cmaj9 A7b9 | Dm9 Db7#9-ish tritone sub, Cmaj9, Bm11
    for sid,lead in [('A',0),('B',1)]:
        s=Sec(sid,'Home' if sid=='A' else 'Home, vibes take a turn',8,4)
        for b,(r,v) in enumerate(H):
            t=b*4
            s.ch('piano',t,1.4,v,70);s.ch('piano',t+1.75,.6,v,56);s.ch('piano',t+2.5,1.3,v,62)
            if b%2: s.n('piano',t+3.5,.4,P(v[-1])+12,50)
            s.n('bass',t,1.4,P(r)+12,96);s.n('bass',t+1.75,.4,P(r)+19,70);s.n('bass',t+2.5,1.2,P(r)+12 if b%2==0 else P(r)+17,86)
            s.h(t,'lf_kick',108);s.h(t+1.75,'lf_kick',70,c=.6);s.h(t+2.5,'lf_kick',92)
            s.h(t+1,'lf_snare',96,o=.03);s.h(t+3,'lf_snare',100,o=.03)
            for i in range(8): s.h(t+i*.5,'lf_chh',58 if i%2==0 else 40,o=.02 if i%2 else None)
            s.h(t+.25,'shaker',30,c=.5)
        if lead==0:
            s.mel('lead',.5,[('A4',.5),('C5',.5),('E5',1),('D5',.5),('C5',1),('A4',3),(None,1),('G4',.5),('B4',.5),('D5',1),('E5',.5),('C5',1.5),(None,1),('Bb4',.5),('A4',.5),('G4',.5),('E4',1.5),
                             (None,1.5),('A4',.5),('C5',.5),('E5',1),('G5',1),('F5',.5),('E5',1),('Eb5',.5),('F5',.5),('Ab5',1),('G5',2),(None,1),('E5',.5),('D5',.5),('C#5',.5),('D5',1),('F#5',2)],v=74)
        else:
            s.mel('lead',0,[(None,1),('F5',.33),('E5',.33),('D5',.34),('C5',1),('A4',1.5),('D5',.5),('E5',.5),('F5',.5),('A5',2),(None,1.5),('G5',.5),('F5',.5),('E5',.5),('D5',.5),('B4',.5),('G4',1),(None,2),
                            ('C#5',.5),('E5',.5),('G5',.5),('Bb5',.5),('A5',2),(None,2),('F5',.5),('Ab5',.5),('Eb5',1),('F5',2),(None,1),('E5',.25),('F5',.25),('G5',.5),('E5',1),('C5',1),(None,1),('D5',3)],v=72)
        S.append(s)
    song(OUT+'radio-home-lofi-jazz.json','Ship Radio: Home (Lo-fi Orbit)',
     'The home station: elevated lo-fi jazz at 74 with a lazy Dilla feel. Felt piano in ninth and thirteenth chords with a tritone substitution, a round acoustic bass, a dusty lo-fi kit and a soft vibraphone melody that answers itself on the second pass.',
     74,4,4,{'piano':('felt',.7),'bass':('acbass',.86),'lead':('vibsoft',.74)},S,['A','B'],feel=.65,fs='dilla',rev=.3,swing=.56,spb=2,key={'r':2,'sc':'dorian'},
     fx={'piano':{'flt':-.25,'rev':.3,'pan':-.15},'lead':{'rev':.45,'dly':.2,'dt':1.5,'fb':.3,'pan':.2},'drums':{'flt':-.15}})
# ================= Surf rock =================
def surf():
  S=[]
  for sid,mel in [('A',[('E5',2),('G5',1),('B5',1),('A5',2),('G5',1),('E5',1),('E5',2),('D5',1),('C#5',1),('E5',4),('F#5',2),('A5',1),('B5',1),('A5',2),('G5',1),('F#5',1),('E5',3),('D#5',1),('F#5',4)]),
                  ('B',[('B5',3),('A5',.5),('G5',.5),('E5',4),('C6',3),('B5',.5),('A5',.5),('E5',4),('D#5',2),('F#5',2),('A5',2),('C6',2),('B5',4),('B4',2),('D#5',2)])]:
    s=Sec(sid,'Surf' if sid=='A' else 'Wipeout',8,4);S.append(s)
    prog=['E2','E2','A2','A2','B2','A2','E2','B2'] if sid=='A' else ['E2','E2','C3','C3','A2','A2','B2','B2']
    for b in range(8):
        t=b*4;r=P(prog[b])
        for i in range(8): s.ch('piano',t+i*.5,.3,[r+12,r+19,r+24],84 if i%2 else 96)
        for st,dp in [(0,0),(1,12),(1.5,7),(2,0),(3,12),(3.5,10)]: s.n('bass',t+st,.45,r+dp,100)
        s.h(t,'rm_kick',104);s.h(t+1.5,'rm_kick',88);s.h(t+2,'rm_kick',100)
        s.h(t+1,'rm_snare',104);s.h(t+3,'rm_snare',108)
        for i in range(8): s.h(t+i*.5,'rm_ride',80)
        s.h(t,'tamb',70);s.h(t+2,'tamb',70)
    # tremolo-picked 16ths, the surf thing: each melody note repeated four times
    t=0
    for p,d in mel:
        for i in range(int(d*4)): s.n('lead',t+i*.25,.24,p,96 if i%4==0 else 80)
        t+=d
  song(OUT+'radio-surf.json','Ship Radio: Surf Station (Comet Curl)','Surf rock at 164 in E minor: tremolo-picked melody with a wash of reverb, bright twangy rhythm, octave bass and a roomy kit with tambourine.',
     164,4,4,{'piano':('gretsch',.62),'bass':('pickbass',.8),'lead':('gtrtrem',.72)},S,['A','B','A','B'],feel=.4,fs='rock',rev=.5,swing=.5,spb=4,key={'r':4,'sc':'minor'},
     fx={'lead':{'rev':.7,'dly':.2,'dt':.75,'fb':.3,'pan':.2},'piano':{'rev':.5,'pan':-.3}})
# ================= Bossa nova =================
def bossa():
    s=Sec('A','Bossa',8,4);S=[s]
    H=[('D2',['C4','F4','A4','E5']),('D2',['C4','F4','A4','E5']),('E2',['D4','G4','Bb4','C5']),('A1',['C#4','G4','Bb4','F4']),
       ('D2',['C4','F4','A4','E5']),('G1',['F4','B4','E5']),('Gb1',['E4','Bb4','C5']),('A1',['C#4','G4','Bb4','F4'])]
    for b,(r,v) in enumerate(H):
        t=b*4;R=P(r)+12
        for st in [0,1.5,2.5,3.5] if b%2==0 else [0,1,2,3.5]: s.ch('piano',t+st,.6,v,72)
        f5=6 if r=='E2' else 7
        s.n('bass',t,1.4,R,94);s.n('bass',t+1.5,.4,R+f5,80);s.n('bass',t+2,1.4,R+f5 if R+f5<=55 else R+f5-12,88);s.n('bass',t+3.5,.4,R,76)
        for i in range(8): s.h(t+i*.5,'br_chh' if False else 'shaker',58 if i%2==0 else 44)
        for st in [0,1.5,3]: s.h(t+st,'br_rim',70)
        if b%2: s.h(t+1,'br_rim',64);s.h(t+2.5,'br_rim',66)
        s.h(t,'br_kick',70);s.h(t+2,'br_kick',66)
    s.mel('lead',1,[('A5',1.5),('G5',.5),('F5',1),('E5',3),(None,1),('D5',.5),('E5',.5),('F5',1),('Bb5',1.5),('A5',.5),('G5',3),(None,1),
                    ('A5',1),('F5',.5),('D5',1),('C#5',.5),('D5',2),(None,.5),('E5',.5),('F5',.5),('A5',.5),('G#5',1),('A5',.5),('B5',.5),('C6',1),('Bb5',1),('A5',1),('G5',1),('E5',3)],v=80)
    S.append(variant(s,'B','Bossa, second chorus',[(None,1),('F5',.5),('E5',.5),('D5',.5),('A4',1.5),(None,1),('C5',.5),('D5',.5),('E5',.5),('G5',1),('F5',.5),('E5',1),('D5',2),(None,1),
        ('Bb4',.5),('C5',.5),('D5',1),('F5',1),('E5',3),(None,.5),('G5',.5),('F5',.5),('E5',.5),('C#5',1),('D5',1),('E5',1),('F5',.5),('E5',.5),('D5',1),('C#5',1),('D5',4)],v=78))
    song(OUT+'radio-bossa.json','Ship Radio: Bossa Station (Low Orbit Lounge)','Bossa nova at 132 in D minor: nylon guitar comping the off-beat bossa rhythm, a two-feel bass, shaker and rim click, and a breathy flute melody.',
     132,4,4,{'piano':('nylon',.72),'bass':('acbass',.8),'lead':('flute',.7)},S,['A','B','A','B'],feel=.5,fs='latin',rev=.3,swing=.5,spb=2,key={'r':2,'sc':'minor'},
     fx={'lead':{'rev':.4,'pan':.15},'piano':{'pan':-.2}})
# ================= 1940s big band =================
def bigband():
    s=Sec('A','Swing',8,4);S=[s]
    H=[('Bb1',['D4','F4','G4','Bb4']),('G1',['D4','F4','Ab4','B4']),('C2',['Eb4','G4','Bb4','D5']),('F1',['Eb4','A4','C5','D5']),
       ('Bb1',['D4','F4','G4','Bb4']),('Eb2',['G4','Bb4','Db5','F5']),('C2',['Eb4','G4','Bb4','D5']),('F1',['Eb4','A4','C5','D5'])]
    for b,(r,v) in enumerate(H):
        t=b*4;R=P(r)+12
        walk=[R,R+(3 if r=='C2' else 4),R+7,R+(9 if b%2==0 else 6)]
        for i,p in enumerate(walk): s.n('bass',t+i,.9,p,94)
        if b%2==0: s.ch('piano',t+1.5,.5,v,104);s.ch('piano',t+3.5,.6,v,96)
        else: s.ch('piano',t,1.2,v,110);s.ch('piano',t+2.5,.5,v,100)
        for i in range(4): s.h(t+i,'ride',88);s.h(t+i+.66,'ride',66)
        s.h(t+1,'hat',72);s.h(t+3,'hat',72)
        for i in range(4): s.h(t+i,'kick',50)
        s.h(t+3.66,'snare',60,c=.5)
    s.mel('lead',0,[('F5',.66),('G5',.34),('Bb5',1),('D6',1.5),('C6',.5),('Bb5',.66),('G5',.34),('F5',2),('D5',1),('Eb5',.66),('E5',.34),('F5',1),('G5',1),('A5',2),(None,1),
                    ('F5',.66),('G5',.34),('Bb5',1),('D6',1.5),('Db6',.5),('C6',.66),('A5',.34),('G5',1.5),('F5',.5),('Eb5',.66),('D5',.34),('C5',1),('A4',1),('Bb4',3)],v=92)
    S.append(variant(s,'B','Clarinet solo',[('D5',.66),('F5',.34),('A5',.66),('C6',.34),('Bb5',.66),('G5',.34),('F5',1),('Ab5',.66),('B5',.34),('D6',1),('C6',.66),('Bb5',.34),('G5',1),('Eb5',.66),('G5',.34),('Bb5',.66),('D6',.34),('C6',1.5),('A5',.5),
        ('F5',1),('Eb5',1),('D5',.66),('F5',.34),('Bb5',1.5),('A5',.5),('Ab5',.66),('Db6',.34),('C6',1),('A5',.66),('G5',.34),('Eb5',1),('G5',.66),('Bb5',.34),('C6',1),('A5',.66),('F5',.34),('D5',.66),('Eb5',.34),('E5',.66),('F5',2.34)],v=94))
    song(OUT+'radio-bigband.json','Ship Radio: The 1940s Hour (Saturn Ballroom)','1940s big band swing at 176 in B-flat: the brass section shouting chord kicks, a walking bass, a swing ride with feathered kick, and a clarinet on the tune.',
     176,4,4,{'piano':('brasssec',.66),'bass':('dbpizz',.84),'lead':('clarinet',.72)},S,['A','B','A','B'],feel=.5,fs='swing',rev=.3,swing=.66,spb=3 if False else 2,key={'r':10,'sc':'major'},
     fx={'piano':{'rev':.35,'pan':-.2},'lead':{'rev':.35,'pan':.2}})
# ================= Chiptune, 7/8 boss music =================
def chip():
    s=Sec('A','Chip',8,7);S=[s]
    # beats are eighths; groups 2+2+3
    H=['A2','A2','F2','F2','D2','D2','E2','E2']
    for b in range(8):
        t=b*7;R=P(H[b])
        tri=[R+24,R+27 if H[b] in('A2','D2','E2') and H[b]!='E2' else R+28,R+31]
        if H[b]=='F2': tri=[R+24,R+28,R+31]
        if H[b]=='E2': tri=[R+24,R+28,R+31]
        for i in range(14): s.n('piano',t+i*.5,.45,tri[i%3]+(12 if i%6>=3 else 0),70)
        for st,dp in [(0,0),(1,12),(2,0),(3,12),(4,0),(5,12),(6,7)]: s.n('bass',t+st,.8,R+dp,100)
        s.h(t,'808_kick',110);s.h(t+4,'808_kick',100);s.h(t+2,'808_snare',96);s.h(t+5,'808_snare',100);s.h(t+6,'808_snare',80)
        for i in range(7): s.h(t+i,'808_chh',60)
    mel=[('A5',2),('C6',2),('E6',3),('D6',1),('C6',1),('B5',2),('G#5',2),('A5',2),('E5',2),('F5',2),('A5',2),('C6',3),('B5',2),('A5',2),('F5',1),('G5',2),
         ('F5',2),('E5',1),('D5',2),('F5',2),('A5',2),('D6',1),('E6',2),('F6',1),('E6',1),('D6',1),('C6',1),('B5',2),('G#5',2),('B5',2),('E6',3)]
    s.mel('lead',0,mel,v=90)
    S.append(variant(s,'B','Boss phase two',[('E6',.5),('D6',.5),('C6',.5),('B5',.5),('A5',1),('E5',1),('A5',1),('C6',1),('B5',1),('C6',.5),('B5',.5),('A5',1),('G#5',1),('E5',1),('F5',2),('A5',.5),('C6',.5),('F6',2),('E6',1),('D6',1),('C6',1),
        ('D6',.5),('C6',.5),('B5',1),('A5',1),('F5',2),('D5',1),('F5',1),('A5',1),('D6',1),('C6',1),('B5',1),('E5',1),('G#5',1),('B5',1),('E6',1),('D6',.5),('E6',.5),('F6',1),('E6',.5),('D6',.5),('C6',1),('B5',1),('G#5',1)],v=92))
    song(OUT+'radio-chiptune.json','Ship Radio: 8-Bit Boss Fight (in 7/8)','Chiptune boss music in 7/8 (2+2+3) at 300, A minor: fast square-wave arpeggios, an octave-jumping pulse bass, drum machine and a square lead, the kind of thing a ship computer would hum.',
     300,7,8,{'piano':('squarelead2',.5),'bass':('pulsebass',.8),'lead':('squarelead',.62)},S,['A','B','A','B'],group=[2,2,3],feel=0,fs='straight',rev=.1,swing=.5,spb=2,key={'r':9,'sc':'minor'},
     fx={'lead':{'dly':.25,'dt':.5,'fb':.3}})
# ================= Alien channels =================
def alien_talk():
    random.seed(7)
    s=Sec('A','Two of them talking',16,4);S=[s]
    # two creatures: one high and quick (formant voice), one slow and low; syllables are short notes that slide into each other
    def phrase(lane,t,n,lo,hi,dur,v):
        p=random.randint(lo,hi)
        for i in range(n):
            d=random.choice(dur);step=random.choice([-5,-3,-2,2,3,4,7,-7,0])
            p=max(lo,min(hi,p+step))
            s.n(lane,t,d*.9,p,v+random.randint(-12,8),lg=1 if random.random()<.45 and i else None);t+=d
        return t
    t=0
    while t<62:
        t=phrase('lead',t,random.randint(5,11),66,84,[.125,.125,.25,.25,.375],96)+random.choice([.5,1,1.5])
        if t>=62: break
        t=phrase('piano',t,random.randint(3,6),38,52,[.5,.75,1],100)+random.choice([.5,1])
    s.n('bass',0,32,'D2',60);s.n('bass',32,32,'Eb2',60)
    for i in range(16):
        s.h(i*4+random.random()*3,'wd_slithi',50,c=.6);s.h(i*4+random.random()*3,'or_temple5',40,c=.5)
    s.h(0,'wd_didgedrone',70);s.h(31,'wd_turtle',60);s.h(47.5,'or_windchime',60)
    song(OUT+'radio-alien-chatter.json','Ship Radio: ??? (two of them talking)','An alien conversation picked up between stations: a quick, high creature chattering in sliding syllables on a formant voice, a slow, low one answering on a choir patch, over a drone that shifts up a half step halfway, with insectile clicks and wooden knocks. Made with a fixed random seed, so it is the same conversation every time.',
     90,4,4,{'piano':('spacevoice',.8),'bass':('darkdrone',.7),'lead':('choiraahmono',.72)},S,['A'],feel=.2,fs='straight',rev=.55,swing=.5,spb=4,
     fx={'lead':{'rev':.5,'dly':.25,'dt':.75,'fb':.4,'pan':.4},'piano':{'rev':.6,'pan':-.4}})
def numbers():
    s=Sec('A','Signal',11,11);S=[s]
    # an 11/8 numbers station from somewhere past Saturn: a chime counts in fives against the eleven, a wobble bass breathes, something hums
    motif=[81,76,79,72,74]
    for i in range(int(11*11/2)):
        s.n('lead',i*2,.4,motif[i%5]+(12 if (i//5)%4==3 else 0),84 if i%5==0 else 66)
    for b in range(11):
        t=b*11
        s.n('bass',t,5.5,'D2' if b%2==0 else 'Eb2',88);s.n('bass',t+5.5,5.5,'A1' if b%3 else 'Ab1',80)
        s.n('piano',t,10,['D4','A4','Eb5'][b%3],46)
        for st in [0,3,6,8]: s.h(t+st,'el_rim',60)
        s.h(t,'el_kick',90);s.h(t+6,'el_kick',70)
        if b%4==3: s.h(t+9,'wd_didgebark',70)
    s.h(0,'or_gong',70);s.h(66,'or_anvil',60)
    song(OUT+'radio-alien-numbers.json','Ship Radio: The Numbers Station Past Saturn','Something broadcasting from past Saturn in 11/8: a cold chime repeating five notes against the eleven, so the pattern never sits still, a breathing wobble bass on D and E-flat, a ghostly voice holding one note, rim clicks and the odd bark from the dark.',
     200,11,8,{'piano':('spacevoice',.6),'bass':('wobble',.7),'lead':('fmbell',.6)},S,['A'],group=[3,3,3,2],feel=0,fs='straight',rev=.6,swing=.5,spb=2,
     fx={'lead':{'rev':.6,'dly':.4,'dt':1.5,'fb':.5,'pan':.3},'piano':{'rev':.7}})
home();surf();bossa();bigband();chip();alien_talk();numbers()
