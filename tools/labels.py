#!/usr/bin/env python3
"""Draws the matchbox label badges in art/labels/*.svg, so frame, colours and lettering are the same on every one.

  pip install fonttools
  python3 tools/labels.py [name ...]      no names: all of them

The lettering is Anton (SIL Open Font License, fonts.google.com/specimen/Anton), turned into outlines because a picture
can't load a web font. It is fetched once and kept in the temp folder; ANTON=/path/to/Anton.ttf uses your own copy.
To add a badge: a function below that returns the drawing on a 512 square (the picture area is x 34-478, y 34-368) and its
line in SET. Look at it at 76 px before you keep it."""
import math, os, random, re, sys, tempfile, urllib.request
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

C, T, M, R = '#f5dbae', '#013c39', '#d9a23b', '#c0402b'  # cream, teal, mustard, red: the app's own inks
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'labels')

# ---------- small drawing words
def n(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def path(d, f='none', s=None, w=0, x=''): return f'<path d="{d}" fill="{f}"' + (f' stroke="{s}" stroke-width="{n(w)}"' if s else '') + (' ' + x if x else '') + '/>'
def line(d, s, w): return path(d, 'none', s, w)
def circ(x, y, r, f, s=None, w=0): return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{f}"' + (f' stroke="{s}" stroke-width="{n(w)}"' if s else '') + '/>'
def ell(x, y, a, b, f, s=None, w=0, rot=0): return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(a)}" ry="{n(b)}" fill="{f}"' + (f' stroke="{s}" stroke-width="{n(w)}"' if s else '') + (f' transform="rotate({n(rot)} {n(x)} {n(y)})"' if rot else '') + '/>'
def rect(x, y, w, h, f, r=0, s=None, sw=0): return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"' + (f' rx="{n(r)}"' if r else '') + f' fill="{f}"' + (f' stroke="{s}" stroke-width="{n(sw)}"' if s else '') + '/>'
def turn(a, x, y, *k): return f'<g transform="rotate({n(a)} {n(x)} {n(y)})">' + ''.join(k) + '</g>'
def move(x, y, *k, z=1): return f'<g transform="translate({n(x)} {n(y)})' + (f' scale({n(z)})' if z != 1 else '') + '">' + ''.join(k) + '</g>'
def at(cx, cy, r, deg): a = math.radians(deg); return cx + r * math.cos(a), cy + r * math.sin(a)
def P(*p): return 'M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in p) + 'z'
def rays(cx, cy, r0, r1, degs, f, w=7):  # the wedges that shout, as on the 808 label
    return path(''.join(P(at(cx, cy, r0, d), at(cx, cy, r1, d - w / 2), at(cx, cy, r1, d + w / 2)) for d in degs), f)
def star(cx, cy, r, f, k=.42): return path(P(*[at(cx, cy, r if i % 2 == 0 else r * k, -90 + i * 36) for i in range(10)]), f)
def spark(cx, cy, r, f): q = r * .16; return path(f'M{n(cx)} {n(cy-r)}Q{n(cx+q)} {n(cy-q)} {n(cx+r)} {n(cy)}Q{n(cx+q)} {n(cy+q)} {n(cx)} {n(cy+r)}Q{n(cx-q)} {n(cy+q)} {n(cx-r)} {n(cy)}Q{n(cx-q)} {n(cy-q)} {n(cx)} {n(cy-r)}z', f)
def note(x, y, z, f):  # an eighth note standing on x, y (the middle of its head)
    return move(x, y, ell(0, 0, 17, 13, f, rot=-20), path('M10-4V-70h7c4 18 26 20 22 46-4-12-14-16-22-17V-4z', f), z=z)
def pair(x, y, z, f):  # two beamed notes
    return move(x, y, ell(0, 0, 17, 13, f, rot=-20), ell(56, -10, 17, 13, f, rot=-20), path('M9-4V-74L72-88V-12H64V-62L17-51V-4z', f), z=z)

# ---------- the pictures
def dub():
    horn = lambda x: circ(x, 108, 37, T) + circ(x, 108, 27, M) + circ(x, 108, 11, T)
    return (path('M346 54l22 14v100h-22zM368 172l24 16v164h-24z', M) + rect(166, 54, 180, 108, C, 5) + rect(144, 170, 224, 182, C, 5)
        + horn(212) + horn(300) + circ(256, 261, 80, T) + circ(256, 261, 68, M) + circ(256, 261, 52, T) + circ(256, 261, 25, R)
        + ''.join(circ(x, y, 6, T) for x in (160, 352) for y in (186, 336))
        + rays(256, 205, 150, 208, (165, 180, 195), C, 9) + rays(262, 205, 150, 208, (-15, 0, 15), C, 9))

def fan():
    cx, cy, k, a0, a1 = 256, 322, 11, 188, 352; w = (a1 - a0) / k; o = ''
    for i in range(k):
        a, b, m = a0 + i * w, a0 + (i + 1) * w, a0 + (i + .5) * w
        p, q, r, s, t = at(cx, cy, 104, a), at(cx, cy, 208, a), at(cx, cy, 236, m), at(cx, cy, 208, b), at(cx, cy, 104, b)
        o += path(f'M{n(p[0])} {n(p[1])}L{n(q[0])} {n(q[1])}Q{n(r[0])} {n(r[1])} {n(s[0])} {n(s[1])}L{n(t[0])} {n(t[1])}z', C if i % 2 else R, T, 5)
        o += circ(*at(cx, cy, 178, m), 9, R if i % 2 else C)
    ribs = ''.join('M%s %sL%s %s' % (cx, cy, *map(n, at(cx, cy, 106, a0 + (i + .5) * w))) for i in range(k))
    return o + line(ribs, T, 11) + circ(cx, cy, 15, C, T, 6) + line('M256 338q-20 14 2 24', R, 7)

def brushes():
    b = lambda s: turn(s * 40, 256, 232, path(''.join(f'M{n(256+i*2.4)} 190L{n(256+i*17)} {n(26+abs(i)**1.6*2)}' for i in range(-4, 5)), 'none', T, 6),
                       path('M240 188L247 160H265L272 188z', C, T, 6), rect(241, 186, 30, 176, R, 11, T, 7), rect(251, 200, 6, 130, M))
    return (path('M86 256v64c0 26 76 44 170 44s170-18 170-44v-64z', T) + path('M112 300v34M184 318v36M256 324v36M328 318v36M400 300v34', 'none', M, 9)
        + ell(256, 256, 170, 46, C, T, 10) + ell(256, 256, 140, 32, C, T, 3) + b(-1) + b(1))

def kitchen():
    pan = turn(-43, 256, 232, rect(239, 170, 34, 172, R, 14), circ(256, 320, 7, T), rect(244, 150, 24, 36, C, 4), circ(256, 76, 92, C), circ(256, 76, 77, M), path('M204 88a53 53 0 0 1 38-61', 'none', C, 9))
    spoon = turn(43, 256, 232, path('M256-4c30 0 47 32 47 62s-17 54-35 60l5 212a17 17 0 0 1-34 0l5-212c-18-6-35-30-35-60s17-62 47-62z', C, T, 8), ell(256, 56, 27, 38, M))
    return move(8, 26, pan, spoon) + rays(290, 262, 92, 146, (6, 24), M, 11) + rays(240, 262, 92, 146, (174, 156), M, 11)

def packs():
    o = path('M292 128H452V292H292z', C, T, 8) + rect(300, 278, 152, 14, M)
    for i in range(6): y = 148 + i * 23; o += line(f'M300 {y}H420', T, 11) + line(f'M300 {y}H420', M, 6) + ell(424, y, 15, 9.5, R)
    return (o + rect(60, 104, 252, 212, T, 5) + rect(76, 120, 220, 180, C, 3) + rect(84, 128, 204, 164, T, 2) + star(116, 160, 15, M) + star(256, 160, 15, M) + pair(158, 256, 1.15, C)
        + path('M60 316H312L300 346H72z', R, T, 6) + line('M96 324l-6 16M126 324l-4 16M156 324l-3 16M186 324v16M216 324l3 16M246 324l4 16M276 324l6 16', T, 4))

def match():
    fl = 'M262 40C300 92 340 128 336 184C333 226 298 250 256 250C214 250 178 226 176 184C174 146 204 134 214 100C226 116 230 124 232 138C252 112 264 82 262 40z'
    return (rays(256, 176, 112, 196, (200, 180, 160, 220, 140, -20, 0, 20, -40, 40), M, 7) + path(fl, M) + path('M260 116C282 150 304 166 302 196C300 226 280 240 256 240C232 240 210 226 210 198C210 178 226 172 234 154C240 162 242 168 243 176C256 160 262 140 260 116z', C)
        + rect(243, 220, 26, 146, C) + rect(258, 236, 11, 130, M) + ell(256, 214, 23, 31, R) + path('M244 208q2-12 10-16', 'none', C, 5))

def hand():
    H = 'M232 296V136a23 23 0 0 1 46 0V212a21 21 0 0 1 42 4a20 20 0 0 1 40 6a19 19 0 0 1 38 6V282C398 318 380 330 376 352H262C252 326 214 292 194 268C178 246 202 224 220 240L232 252z'
    return (line('M196 126a56 56 0 0 1 110 0', R, 12) + line('M160 132a92 92 0 0 1 182 0', T, 12) + move(-4, -14, path(H, C, T, 9, 'stroke-linejoin="round"') + line('M278 210V256M320 216V260M360 224V262', T, 7)
        + rect(246, 330, 146, 60, R, 0, T, 9) + path('M245 134a10 11 0 0 1 20 0v10h-20z', M)) + rays(251, 122, 118, 168, (170, 190, 10, -10), T, 9))

def styles():
    o = ''
    for y, f in ((292, T), (246, R), (200, C)):
        o += path(f'M86 {y}v26c0 40 76 62 170 62s170-22 170-62v-26z', f, T, 7) + ell(256, y, 170, 62, f, T if f != T else C, 5)
    return (o + path('M86 142v28c0 40 76 62 170 62s170-22 170-62v-28z', T, C, 4) + ell(256, 142, 170, 62, T, C, 5) + ell(256, 142, 136, 48, 'none', M, 4) + ell(256, 142, 104, 36, 'none', M, 4)
        + ell(256, 142, 62, 22, R) + ell(256, 142, 10, 5, C))

def trumpet():
    v = lambda x: rect(x, 128, 34, 140, C, 5, T, 7) + rect(x + 11, 100, 12, 30, C) + rect(x + 1, 88, 32, 15, R, 6) + rect(x + 22, 136, 6, 124, M)
    return turn(-12, 256, 205, path('M100 172H360C404 170 424 142 444 104V260C424 222 404 196 360 194H100z', M) + ell(444, 182, 16, 80, C, T, 5) + path('M58 164l22 8h28v22H80l-22 8z', C)
        + line('M150 184C104 184 104 276 150 276H322C372 276 372 184 330 184', M, 20) + line('M132 252q6 14 20 15H320', C, 5) + line('M112 177H350', C, 5) + v(188) + v(234) + v(280)) + note(96, 122, .85, C) + note(390, 336, .7, R)

def ear():
    return (path('M182 190C168 96 226 54 288 56C354 58 396 108 390 176C386 226 350 244 336 282C326 316 306 352 262 350C222 348 204 318 214 282C220 246 190 232 182 190z', C, T, 12, 'stroke-linejoin="round"')
        + line('M222 178C218 126 246 98 286 100C328 102 350 134 346 174C342 212 310 222 302 252C298 276 286 292 264 290', T, 14)
        + path('M254 178C256 148 290 138 302 164C310 186 278 198 272 222C266 236 246 226 250 210C252 196 254 192 254 178z', R) + line('M142 132Q112 190 142 248M106 104Q58 190 106 276', T, 14) + note(424, 318, .9, R))

def tribute():
    rib = path('M196 262L160 362L196 346L216 372L252 286zM316 262L352 362L316 346L296 372L260 286z', R) 
    return (rays(256, 176, 150, 206, (180, 162, 198, 0, 18, -18, 216, -36, 144, 36), C, 7) + rib + circ(256, 176, 134, C) + circ(256, 176, 124, M) + ''.join(circ(256, 176, r, 'none', T, 3) for r in (108, 94, 80))
        + circ(256, 176, 64, T) + star(256, 178, 52, C) + path('M160 122A110 110 0 0 1 202 80', 'none', C, 8) + path('M352 230A110 110 0 0 1 310 272', 'none', C, 8))

def gramophone():
    x, y = 176, 134; pet = ''.join(turn(i * 45, 0, 0, path('M0 0C-30-26-38-60-24-84Q0-96 24-84C38-60 30-26 0 0z', R if i % 2 else C, T, 4)) for i in range(8))
    return (path('M120 208C196 226 250 226 296 252L322 226C290 196 266 130 246 72z', R, T, 8) + line('M190 214C240 212 276 222 304 240M250 130C268 176 290 212 312 232', T, 5)
        + f'<g transform="translate({x} {y}) rotate(-42) scale(1.08 .86)">' + circ(0, 0, 91, T) + pet + circ(0, 0, 23, T) + '</g>'
        + line('M304 238C330 262 356 254 356 228', T, 24) + line('M304 238C330 262 356 254 356 228', C, 9)
        + ell(282, 272, 130, 20, T) + ell(282, 267, 110, 13, M) + ell(282, 266, 36, 5, R) + path('M152 284H412L424 342H140z', T) + path('M170 297H394L401 330H163z', C) + path('M182 306H383L386 320H179z', R)
        + rect(126, 340, 312, 20, T, 4) + line('M416 312H454V288', T, 11) + circ(454, 282, 12, C, T, 6) + pair(346, 150, 1.1, T))

def shelf():
    b = lambda x, w, h, f, g: rect(x, 318 - h, w, h, f, 3) + rect(x, 318 - h + 22, w, 9, g) + rect(x, 288, w, 9, g)
    return (circ(372, 208, 74, C) + circ(372, 208, 60, T) + circ(372, 208, 48, 'none', M, 3) + circ(372, 208, 24, R) + circ(372, 208, 6, C) + rect(302, 144, 74, 174, M, 3) + note(328, 260, .9, T)
        + b(66, 38, 200, C, R) + b(110, 30, 230, R, C) + b(146, 42, 180, M, T) + b(194, 26, 214, C, T)
        + turn(-13, 226, 318, rect(232, 108, 38, 208, R, 3) + rect(232, 130, 38, 9, C) + rect(232, 286, 38, 9, C)) + rect(48, 318, 416, 20, C, 3) + path('M84 338h30v24zM428 338h-30v24z', M))

def robot():
    return (line('M256 96V62', T, 9) + circ(256, 56, 15, R, T, 6) + rect(150, 94, 212, 186, C, 24, T, 9) + rect(176, 124, 160, 72, T, 18) + circ(216, 160, 20, M) + circ(296, 160, 20, M) + circ(216, 160, 8, C) + circ(296, 160, 8, C)
        + rect(196, 220, 120, 34, R, 6, T, 6) + line('M226 222V252M256 222V252M286 222V252', T, 6) + rect(118, 142, 36, 80, R, 9, T, 7) + rect(358, 142, 36, 80, R, 9, T, 7)
        + path('M176 372C176 326 206 306 256 306S336 326 336 372z', T) + rect(232, 278, 48, 32, C, 0, T, 7) + circ(256, 344, 12, R) + note(72, 158, 1.05, T) + pair(400, 128, .8, T))

def hat():
    return (path('M176 222L160 338C164 366 348 366 352 338L336 222z', C, T, 0) + path('M306 222L322 354C340 350 351 345 352 338L336 222z', M) + path('M172 252L167 288C202 304 310 304 345 288L340 252C304 266 208 266 172 252z', R)
        + path('M92 196C92 172 170 164 256 164S420 172 420 196C420 226 340 244 256 244S92 226 92 196z', C) + ell(256, 200, 92, 21, T) + path('M164 200a92 21 0 0 0 184 0a92 11 0 0 1-184 0z', M)
        + turn(38, 412, 292, rect(402, 226, 20, 130, M, 3), rect(402, 226, 20, 24, C, 3), rect(402, 332, 20, 24, C, 3)) + pair(220, 142, 1.1, C) + note(148, 132, 1, M) + note(350, 134, 1, R) + spark(94, 70, 26, C) + spark(420, 78, 32, M) + spark(196, 58, 13, M) + spark(322, 48, 14, C) + spark(94, 296, 17, M))

def grid():
    on = {(0, 0): R, (2, 0): R, (1, 1): M, (3, 1): M, (0, 2): M}
    o = ''
    for y in range(3):
        for x in range(4):
            f = on.get((x, y)); X, Y = 78 + x * 92, 62 + y * 98
            o += rect(X + 7, Y + 8, 78, 82, M if f != M else C, 11) + rect(X, Y, 78, 82, f or C, 11)
    return o + circ(388, 296, 66, T) + circ(388, 296, 56, C) + path('M376 258h24v26h26v24h-26v26h-24v-26h-26v-24h26z', R)

def book():
    return (path('M52 112L256 146L460 112V326L256 362L52 326z', R, T, 8) + path('M256 128C214 92 130 82 72 92V304C130 296 214 306 256 342z', C, T, 7) + path('M256 128C298 92 382 82 440 92V304C382 296 298 306 256 342z', C, T, 7)
        + pair(126, 232, 1.35, T) + line('M100 268q60-6 120 18', M, 9)
        + line('M312 172C312 128 390 126 388 174C386 204 352 204 350 236', R, 21) + circ(350, 268, 13.5, R))

def bird():  # singing on a wire, the notes coming out of its beak
    return (line('M30 330H482', C, 7) + path('M128 214L40 268L58 300L150 268z', M) + path('M118 238C126 160 190 138 222 116C240 66 318 62 330 118C338 170 334 296 232 304C160 306 118 282 118 238z', C)
        + path('M326 96L392 70L334 122z', M) + path('M332 124L378 146L330 142z', M) + path('M226 300C322 292 336 214 331 158C300 176 262 236 226 300z', R) + path('M136 226C176 186 236 190 262 214C246 262 180 276 136 226z', T) + path('M158 228c26-18 54-20 76-10', 'none', M, 7)
        + circ(288, 108, 9, T) + line('M212 304v26M250 302v28', M, 9) + note(424, 104, .8, C) + note(396, 226, 1, M) + pair(408, 312, .85, C) + spark(84, 92, 24, M) + spark(152, 62, 13, C))

def machine():  # the drum machine: knobs along the top, a row of steps in four inks, some of them struck
    o = rect(58, 92, 396, 262, T, 16) + rect(70, 104, 372, 238, C, 10) + rect(86, 120, 340, 84, T, 6)
    for i, a in enumerate((-60, 20, -20, 60, 0)): x = 122 + i * 67; o += circ(x, 162, 25, M) + line('M%s %sL%s %s' % (n(x), 162, *map(n, at(x, 162, 21, a - 90))), T, 8)
    for i in range(8): x = 86 + i * 43; on = i in (0, 3, 6); o += rect(x, 236, 36, 84, (R, R, M, M, T, T, R, R)[i], 5) + (rect(x + 9, 218, 18, 10, R, 3) if on else rect(x + 9, 218, 18, 10, T, 3)) + rect(x + 7, 292, 22, 18, C, 3)
    return o + rays(256, 210, 214, 262, (222, 238, 254, 270, 286, 302, 318), T, 7)

def diary():  # a page a day, with today's match laid across it
    return (rect(112, 74, 288, 276, C, 8, T, 8) + rect(112, 74, 288, 62, R, 8, T, 8) + ''.join(rect(x, 48, 18, 54, M, 8, T, 6) for x in (164, 247, 330))
        + ''.join(rect(144 + 62 * (i % 4), 160 + 58 * (i // 4), 38, 36, M if i < 5 else T, 4) for i in range(12) if i != 5)
        + turn(38, 256, 236, rect(249, 150, 15, 190, C, 4, T, 6), path('M256 62c26 30 36 52 36 72a36 38 0 0 1-72 0c0-20 10-42 36-72z', M, T, 7), ell(256, 146, 17, 25, R)))

SET = {  # file: (words on the strip, picture, ground)
    'packs-dub': ('DUB', dub, T), 'packs-flamenco': ('FLAMENCO', fan, M), 'packs-brushes': ('BRUSHES', brushes, M), 'packs-kitchen': ('KITCHEN', kitchen, T),
    'sandbox808': ('808 BOX', machine, M), 'packs': ('PACKS', packs, M), 'diary': ('DIARY', diary, T), 'challenge': ('CHALLENGE', match, T), 'playalong': ('PLAY ALONG', hand, M), 'styles': ('STYLES', styles, M), 'solo': ('SOLO', trumpet, T),
    'ear': ('EAR', ear, M), 'tribute': ('TRIBUTE', tribute, T), 'remix': ('REMIX', gramophone, M), 'library': ('LIBRARY', shelf, T), 'aisongs': ('AI SONGS', robot, M),
    'makers': ('MAKE', hat, T), 'listen': ('LISTEN', gramophone, T), 'learn': ('LEARN', hand, T), 'newbeat': ('NEW BEAT', grid, T), 'guide': ('GUIDE', book, M), 'hum': ('HUM', bird, T)}

# ---------- lettering, frame and the worn print
def font():
    p = os.environ.get('ANTON') or os.path.join(tempfile.gettempdir(), 'Anton.ttf')
    if not os.path.exists(p):
        css = urllib.request.urlopen('https://fonts.googleapis.com/css2?family=Anton').read().decode()
        urllib.request.urlretrieve(re.search(r'https://[^)]+\.ttf', css)[0], p)
    return TTFont(p)

def words(ft, t, f):  # capitals 84 tall, centred on the strip; short names are set a little wider, long ones squeezed
    gs, cm, hm = ft.getGlyphSet(), ft.getBestCmap(), ft['hmtx']; bp = BoundsPen(gs); gs[cm[ord('H')]].draw(bp); z = 84 / bp.bounds[3]
    adv = [hm[cm[ord(c)]][0] * z * (.8 if c == ' ' else 1) for c in t]; gap = 5; w = sum(adv) + gap * (len(t) - 1); k = min(1.32, 404 / w); x = 256 - w * k / 2; d = ''
    for c, a in zip(t, adv):
        pen = SVGPathPen(gs, ntos=lambda v: str(round(v))); gs[cm[ord(c)]].draw(TransformPen(pen, (z * k, 0, 0, -z, x, 471))); d += pen.getCommands(); x += (a + gap) * k
    return path(d, f, f, 3, 'stroke-linejoin="round"')

def specks(name, f, count, box):  # flecks where the ink didn't take
    r = random.Random(name); d = ''
    for _ in range(count):
        x, y, s = r.uniform(box[0], box[2]), r.uniform(box[1], box[3]), r.choice((1.5, 2, 2, 3, 4))
        d += f'M{round(x)} {round(y)}l{n(r.uniform(-s, s))} {n(s)} {n(s)} {n(r.uniform(-s, s))}z'
    return path(d, f)

def cham(i, c): a, b = i, 512 - i; return f'M{a+c} {a}H{b-c}L{b} {a+c}V{b-c}L{b-c} {b}H{a+c}L{a} {b-c}V{a+c}z'

def label(ft, name):
    t, art, g = SET[name]; dark = g == M  # mustard pictures get a teal strip, teal ones a cream strip, as on the piano and 808 labels
    strip, ink = (T, C) if dark else (C, T)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">' + path(cham(6, 26), C) + path(cham(19, 21), C, T, 5) + f'<clipPath id="c"><path d="{cham(30, 17)}"/></clipPath><g clip-path="url(#c)">'
        + rect(0, 0, 512, 372, g) + specks(name + 'g', C, 46, (34, 34, 478, 366)) + '<g stroke-linecap="round">' + art() + '</g>' + rect(0, 370, 512, 142, strip) + rect(0, 368, 512, 5, C if dark else T)
        + words(ft, t, ink) + specks(name + 's', strip, 26, (50, 386, 462, 474)) + '</g></svg>\n')

if __name__ == '__main__':
    ft = font()
    for k in sys.argv[1:] or SET:
        s = label(ft, k); open(os.path.join(OUT, k + '.svg'), 'w').write(s); print(f'{k}.svg {len(s) / 1024:.1f} KB')
