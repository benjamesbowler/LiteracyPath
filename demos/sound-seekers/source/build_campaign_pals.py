"""Original Sound Seekers resident sculpts. Run with Python 3, no dependencies.

World units, Y up, +Z forward. One skinned draw per resident, blended contact
chains from the ground to the hips. The control rings are the editable modelling source.
Palette and markings follow the game's CAST cutouts and story bible section 3.
"""
import hashlib
import json
import struct
from math import cos, sin, sqrt, pi
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'pals'
INK, WHITE, CREAM, PINK, GOLD = '2c1923', 'fffdf4', 'ffe2ae', 'ff9195', 'ffb532'
RED, BROWN, TEAL = 'df3442', '794233', '379e9e'
ROUTE = ('muddy tiny shy sleepy brave giggly hungry cuddly noisy speedy '
         'sunny clumsy dozy zippy wiggly honky fancy bossy dino-grumpy cheeky dino-shy chompy '
         'wren burrow flint luna glimmer fern spark stone').split()
SIDES = (-1, 1)


def sub(a, b):
    return tuple(i-j for i, j in zip(a, b))


def cross(a, b):
    return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])


def unit(v):
    length = sqrt(sum(a*a for a in v)) or 1
    return tuple(a/length for a in v)


class Sculpt:
    def __init__(self, name):
        self.name = name
        self.joints = {'Body': (0, 0, 0)}
        self.vertices, self.faces, self.normals, self.colors, self.skin = [], [], [], [], []
        self.part = 'Body'
        self.occluders, self.surface, self.weights = [], [], []
        self.gloss = None

    def pivot(self, name, x, y, z):
        self.part = name
        self.joints[name] = (x, y, z)

    def rings(self, rows, color):
        base, n = len(self.vertices), len(rows[0])
        bind = list(self.joints).index(self.part)
        foot = self.part.startswith('Foot')
        rough, rim = self.gloss or ((101,35) if foot else (195,138))
        for r, row in enumerate(rows):
            tint = color if isinstance(color, str) else color[r]
            rgb = [((c/255+.055)/1.055)**2.4 for c in bytes.fromhex(tint)]
            for i, vertex in enumerate(row):
                u = sub(row[(i+1) % n], row[i-1])
                v = sub(rows[min(r+1, len(rows)-1)][i], rows[max(0, r-1)][i])
                normal = unit(cross(v, u))
                self.vertices.append(vertex)
                self.normals.append(normal)
                self.colors.append([round(c*255*(.96+.04*normal[1])) for c in rgb]+[255])
                self.surface.append((rough,rim))
                # Weight the limb between its hip and the planted sole. Toes
                # and boots stay rigid, the leg shapes bend at the ankle.
                weight = 255
                if foot:
                    t = max(0, min(1, (vertex[1]-.245)/.446))
                    weight = round(255*(1-t*t*(3-2*t)))
                self.skin.append((bind, 0, 0, 0))
                self.weights.append((weight,255-weight,0,0))
                if r:
                    a = base + (r-1)*n + i
                    b = base + (r-1)*n + (i+1) % n
                    self.faces.extend([a, a+n, b, b, a+n, b+n])

    def oval(self, x, y, z, w, h, d, color, tilt=0, pitch=0, taper=0, n=10):
        if max(w,h,d) > .2 and min(w,h,d) > .095:
            self.occluders.append((x,y,z,min(.61,(w*h*d)**(1/3))))
        rows = []
        for j in range(1+n//2):
            lat = pi*(j*2/n-.5)
            radius = max(.002, cos(lat))*(1-taper*sin(lat))
            row = []
            for i in range(n):
                a = i*2*pi/n
                X, Y, Z = w*radius*cos(a), h*sin(lat), d*radius*sin(a)
                Y, Z = Y*cos(pitch)-Z*sin(pitch), Z*cos(pitch)+Y*sin(pitch)
                row.append((x+X*cos(tilt)-Y*sin(tilt), y+Y*cos(tilt)+X*sin(tilt), z+Z))
            rows.append(row)
        self.rings(rows, color)

    def sweep(self, color, *points, n=10):
        rows, ref = [], (1, 0, 0)
        for i, (x, y, z, radius) in enumerate(points):
            axis = unit(sub(points[min(i+1, len(points)-1)][:3], points[max(i-1, 0)][:3]))
            if abs(sum(a*b for a, b in zip(ref, axis))) > .98:
                ref = (0, 1, 0) if abs(axis[1]) < .9 else (0, 0, 1)
            side = unit(cross(ref, axis))
            ref = cross(axis, side)
            rows.append([tuple(val+max(radius, .001)*(u*cos(j*2*pi/n)+v*sin(j*2*pi/n))
                               for val, u, v in zip((x, y, z), ref, side)) for j in range(n)])
        self.rings(rows, color)

    def contact_tint(self):
        # Project neighbouring volumes into the hemisphere at each surface
        # sample. The diffuse colour carries the warm, local occlusion. No
        # dynamic shadow map or extra material pass is needed for the cast.
        for i, (x,y,z) in enumerate(self.vertices):
            nx,ny,nz = self.normals[i]
            shade = 0
            for cx,cy,cz,r in self.occluders:
                dx,dy,dz = cx-x,cy-y,cz-z
                distance2 = dx*dx + dy*dy + dz*dz
                if distance2 > (r+.37)**2:
                    continue
                toward = nx*dx + ny*dy + nz*dz
                if toward <= 0:
                    continue
                distance = sqrt(distance2)
                coverage = min(1,r*r/distance2)
                shade += coverage * min(1,1-(distance-r)/.37) * toward/distance
            eye = self.surface[i][0] < 90
            tint = min(.46, .47*shade) * (.2 if eye else 1)
            # Preserve the hand-drawn eye glints and soften reflected light
            # along the cheek and under the rounded belly.
            c = self.colors[i]
            for j,k in enumerate((.86,1,1.05)):
                c[j] = round(c[j]*(1-tint*k))

    def export(self):
        self.contact_tint()
        data, views, attrs, nodes = bytearray(), [], [], []
        def field(seq, fmt='f', bounded=False):
            while len(data) % 4:
                data.append(0)
            start = len(data)
            items = [v if isinstance(v, (list, tuple)) else [v] for v in seq]
            size = len(items[0])
            for item in items:
                data.extend(struct.pack('<'+str(size)+fmt, *item))
            view = dict(buffer=0, byteOffset=start, byteLength=len(data)-start)
            entry = dict(bufferView=len(views), componentType={'f':5126,'B':5121,'H':5123}[fmt],
                         count=len(items), type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[size])
            if bounded:
                entry.update(min=list(map(min, zip(*items))), max=list(map(max, zip(*items))))
            attrs.append(entry)
            views.append(view)
            return len(attrs)-1

        assert len(self.vertices) < 65536
        color = field(self.colors, 'B')
        attrs[color]['normalized'] = True
        surface = field(self.surface,'B')
        attrs[surface]['normalized'] = True
        weights = field(self.weights, 'B')
        attrs[weights]['normalized'] = True
        primitive = dict(attributes=dict(POSITION=field(self.vertices, bounded=True), NORMAL=field(self.normals),
                         COLOR_0=color, _SURFACE=surface, JOINTS_0=field(self.skin,'B'), WEIGHTS_0=weights),
                         indices=field(self.faces,'H'), material=0)
        ids, inverse = {}, []
        for name, pivot in self.joints.items():
            ids[name] = idx = len(nodes)
            parent = 'Head' if name in ('Blink','EarLeft','EarRight','Brow','Smile') else 'Body'
            if name == 'Gaze':
                parent = 'Blink'
            if idx:
                nodes[ids[parent]].setdefault('children', []).append(idx)
            nodes.append(dict(name=name, translation=sub(pivot, self.joints[parent])))
            x,y,z = pivot
            inverse.append([1,0,0,0, 0,1,0,0, 0,0,1,0, -x,-y,-z,1])
        rig = dict(inverseBindMatrices=field(inverse), skeleton=0, joints=list(ids.values()))
        nodes.append(dict(name=self.name+'Coat', mesh=0, skin=0))
        clips = []
        gentle = self.name in ('sleepy','dozy','shy','dino-shy','dino-grumpy','stone')
        eager = self.name in ('muddy','speedy','zippy','brave','spark','giggly','cheeky')
        energy = .56 if gentle else 1.16 if eager else .9
        # Each Pal has its own breathing rhythm and leg length. Walk speed
        # is 1.35 source metres per second across all gait families.
        for action in ('Idle','Celebrate','Walk'):
            excited = action == 'Celebrate'
            duration = {'Idle':3.8+(ROUTE.index(self.name)*.179)%1.12,
                        'Celebrate':1.8, 'Walk':.91 if gentle else .69 if eager else .8}[action]
            tracks, samplers = [], []
            def track(name, path, values, times=None):
                if name not in ids:
                    return
                timing = times or [i/(len(values)-1) for i in range(len(values))]
                tracks.append(dict(sampler=len(samplers), target=dict(node=ids[name], path=path)))
                samplers.append(dict(input=field([x*duration for x in timing], bounded=True), output=field(values)))
            def rotate(name, axis, angles):
                track(name, 'rotation', [[*(sin(a/2) if i==axis else 0 for i in range(3)), cos(a/2)] for a in angles])
            if action == 'Walk':
                # Five of twelve intervals are planted on each step. The
                # opposite paw leads by half a cycle. Fore and hind contacts
                # alternate diagonally on quadrupeds.
                stride = 1.35 * duration
                bob = [.051 * (1-cos(i*pi/3))*.5 for i in range(13)]
                track('Body','translation',[(0,y,0) for y in bob])
                for name, (x,y,z) in self.joints.items():
                    if not name.startswith('Foot'):
                        continue
                    offset = 6 if name.endswith('Right') != name.startswith('FootBack') else 0
                    keys = []
                    for i in range(13):
                        f = (i+offset)%12
                        swing = max(0,(f-5)/7)
                        arc = sin(pi*swing)
                        reach = (2.5-f)/12 if f<=5 else -2.5*cos(pi*swing)/12
                        keys.append((x, y + arc*.159*energy - bob[i], z + reach*stride))
                    track(name,'translation',keys)
                rotate('Head',2,[.069*energy*sin(i*pi/4+.24) for i in range(9)])
                rotate('Tail',1,[.17*energy*cos(i*pi/4) for i in range(9)])
                for sign,side in zip(SIDES,('Left','Right')):
                    rotate('Ear'+side,2,[sign*.096*energy*sin(i*pi/3-.66) for i in range(13)])
                    rotate('Arm'+side,0,[-sign*.42*energy*cos(i*pi/4) for i in range(9)])
                clips.append(dict(name=action,samplers=samplers,channels=tracks))
                continue
            track('Body','scale', [(1/v**.5,v,1/v**.5) for v in
                  ([1,.92,1.04,1,.91,1.02,.97,1,1] if excited else [1,1.02,1,1.014,1])])
            if excited:
                track('Body','translation', [(0,y*energy,0) for y in [0,0,.22,.31,.24,0,0,.14,.18,.13,0,0]],
                      [0,.125,.19,.25,.31,.44,.5,.56,.61,.66,.75,1])
            rotate('Head',2,[v*energy for v in ([0,-.22,.16,-.14,.08,0] if excited else [0,.06,.04,-.08,-.1,0])])
            rotate('Tail',1,[0,.42,0,-.42,0]*(4 if excited else 2))
            track('Blink','scale',[(1,v,1) for v in [1,1,.16,1,1]],[0,.65,.666,.684,1])
            for sign, side in zip(SIDES, ('Left','Right')):
                rotate('Ear'+side,2,[0,sign*.15,0,-sign*.07,0]*(3 if excited else 1))
                rotate('Arm'+side,2,[0,sign*1.1*energy,sign*.58*energy,sign*1.15*energy,0] if excited else [0,sign*.09,0])
            clips.append(dict(name='Celebrate' if excited else 'Idle', samplers=samplers, channels=tracks))
        while len(data)%4:
            data.append(0)
        body = dict(asset=dict(version='2.0', generator='LiteracyPath / Campaign Pals'),
                    scene=0, scenes=[dict(nodes=[0,len(nodes)-1])], nodes=nodes, skins=[rig],
                    meshes=[dict(name=self.name,primitives=[primitive])], animations=clips,
                    materials=[dict(name='Pal coat',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.76))],
                    buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=attrs)
        info = json.dumps(body,separators=(',',':')).encode()
        info += b' '*(-len(info)%4)
        glb = struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(info),len(info),b'JSON')+info+struct.pack('<I4s',len(data),b'BIN\0')+data
        (OUT/(self.name+'.glb')).write_bytes(glb)
        return dict(bytes=len(glb), triangles=len(self.faces)//3, sha256=hashlib.sha256(glb).hexdigest())


def face(s, y, z, w, h, depth, coat, muzzle=None, bird=False, iris='65301c', sleepy=False):
    o, line = s.oval, s.sweep
    s.pivot('Head',0,y-h*.6,z-.12)
    o(0,y,z,w,h,depth,coat,taper=.055,n=24)
    front = z+depth
    if muzzle:
        o(0,y-.33*h,front-.055,w*.58,h*.43,.16,muzzle,n=16)
    s.pivot('Brow',0,y+.44*h,front-.115)
    for d in SIDES:
        s.part='Head'
        o(d*w*.59,y-.19*h,front-.242*depth,.11,.053,.069,'ff9687',d*.16)
        x = d*w*.365
        s.part='Brow'
        line(INK,(x-.09,y+.44*h,front-.14,0),(x-.04,y+.51*h,front-.09,.016),
             (x+.025,y+.51*h,front-.09,.017),(x+.08,y+.46*h,front-.13,0),n=6)
    s.part = 'Head'
    if bird:
        o(0,y-.25*h,front,.196,.078,.226,'f77713',pitch=.1,n=14)
        o(0,y-.167*h,front+.025,.22,.094,.24,'ffac19',pitch=.09,n=14)
    elif s.name not in ('muddy','hungry') and s.name not in ROUTE[10:22]:
        s.pivot('Smile',0,y-.4*h,front)
        tip = front+(.107 if muzzle else 0)
        line('653238',(-.152,y-.36*h,tip-.039,.003),(-.084,y-.42*h,tip-.012,.013),
             (0,y-.45*h,tip,.012),(.084,y-.42*h,tip-.012,.013),(.152,y-.36*h,tip-.039,.003),n=6)
    s.pivot('Blink',0,y+.095*h,front)
    s.pivot('Gaze',0,y+.095*h,front)
    s.gloss = (77, 6)
    for d in SIDES:
        s.part = 'Blink'
        x = d*w*.365
        eye = y+.095*h
        o(x,eye,front-.069,.14,.179,.089,INK,n=14)
        o(x,eye-.01,front-.062,.136,.165,.093,WHITE,n=14)
        s.part = 'Gaze'
        o(x*.966,eye-.021,front-.009,.108,.143,.057,iris,n=14)
        o(x*.966,eye-.011,front+.021,.082,.112,.041,INK,n=14)
        o(x*.966-.035,eye+.044,front+.058,.038,.041,.015,'ffffff')
        o(x*.966+.041,eye-.061,front+.058,.018,.018,.009,WHITE,n=8)
        s.part = 'Blink'
        if sleepy:
            o(x,eye+.093,front+.032,.158,.119,.061,coat,-d*.18)
    s.gloss = None
    s.part = 'Head'


def meadow(name):
    color, accent, foot = {
        'muddy': ('ffacab','9a6553','723737'), 'tiny': ('948b96',PINK,PINK),
        'shy': ('8d8892','f9b598','fab591'), 'sleepy': ('87889a','f1aaa5','494050'),
        'hungry': ('fff1ce','ac4925','673e36'), 'speedy': ('302b34',WHITE,WHITE),
        'cuddly': ('ff9430','cc5112','ffcb86'), 'noisy': ('de4b22',RED,GOLD),
        'brave': ('ffda36','ffc62b','ff8e1e'), 'giggly': ('fffaf1','f3e9e3','ff961e')
    }[name]
    s = Sculpt(name)
    o, line = s.oval, s.sweep
    bird = name in ('giggly','brave','noisy')
    mouse = name in ('tiny','shy')
    pet = name in ('speedy','cuddly')
    farm = name in ('hungry','sleepy')
    pig = name == 'muddy'
    y = 1.82 if name in ('noisy','giggly') else 1.46 if mouse else 1.54
    w = .77 if pig or mouse else .49 if name=='giggly' else .61 if farm else .695
    h, z = w*.91, .39 if farm else .09
    o(0,.76,-.26 if farm else -.07,w*.85 if not bird else .59,.64,.89 if farm else .52,color,taper=.21,n=18)
    if bird:
        o(0,1.23,.02,.31,.56,.32,color,taper=.2,n=14)
    if farm:
        o(0,1.15,.24,.39,.5,.37,color,pitch=.33,n=16)
    if mouse or pet:
        o(0,.654,.319,.355,.46,.169,WHITE if name=='speedy' else 'e8dfe1' if mouse else 'ffcb89',n=14)
    for d, side in zip(SIDES, ('Left','Right')):
        if farm:
            for a in SIDES:
                s.pivot(('Foot' if a>0 else 'FootBack')+side,d*.292,.135,-.21+a*.52)
                o(d*.292,.47,-.25+a*.52,.16,.396,.16,color,taper=-.12)
                o(d*.292,.135,-.21+a*.52,.18,.136,.205,foot,taper=.15)
            s.part='Body'
            if name=='hungry':
                o(.467*d,.815,-.28,.12,.33,.36,accent,.1*d)
                o(.433*d,1.04,-.03,.103,.2,.21,accent)
        else:
            x = d*(.36 if pig else .241)
            s.pivot('Foot'+side,d*.566 if pig else x,.132,.21 if pig else 0)
            if not pig:
                o(x,.287,-.005,.097 if bird else .18,.255,.155,color if not bird else foot)
            if pig:
                o(d*.511,.282,.09,.219,.29,.24,color,-d*.55)
                o(d*.573,.157,.232,.164,.155,.122,'eb837f',-d*.55)
                s.part = 'Body'
                o(d*.372,.651,.293,.126,.179,.062,accent)
                o(d*.348,.753,.309,.092,.124,.072,accent)
            s.part = 'Foot'+side
            for j in (-1,1) if pig else (-1,0,1):
                o((d*.566 if pig else x)+.084*j,.105,.292 if pig else .137,.104,.105,.217 if not bird else .24,foot)
            s.pivot('Arm'+side,d*(w*.65),.985,0)
            o(d*w*.804,.763,.26 if not bird else .062,.145,.34,.186,color if not bird else accent,d*(.73 if bird else .16),pitch=-.34,taper=-.08,n=12)
            if bird:
                for k in range(3):
                    o(d*(.714-k*.059),.647,.16-.145*k,.083,.221,.104,color,d*.84)
            else:
                o(d*w*.88,.511,.39,.121,.138,.13,foot if not mouse else PINK,d*.23)
            s.part = 'Body'
    if name=='hungry':
        o(0,1.175,.281,.448,.119,.419,'398148',pitch=.22,n=16)
    if name=='speedy':
        for j in range(-3,4):
            o(j*.12,.851+abs(j)*.069,.382,.119,.27,.112,WHITE,j*.21,taper=-.33)
    if mouse or pet or name=='noisy':
        s.pivot('Tail',0,.41,-.439)
        if name=='noisy':
            for i,c in enumerate(['91322b','ad3125','cd371d']):
                o(.13*i,.984,-.59,.158,.57,.213,c,-.29*i,-.72)
        else:
            thick = .117 if pet else .041
            line(accent if mouse else color,(0,.41,-.38,thick),(.55,.25,-.55,thick),(.947,.33,-.467,thick),
                 (1.079,.597,-.31,thick),(1.02,.847,-.246,thick*.92),(.873,.926,-.18,.005))
            if pet:
                o(.96,.828,-.233,.138,.18,.129,foot,.77)
    face(s,y,z,w,h,.585,color,WHITE if mouse or name=='speedy' else 'ffcd83' if pet else 'ebdedd' if farm else None,bird,sleepy=name=='sleepy')
    if pig or name=='hungry':
        s.gloss=(110,80)
        o(0,y-.113,z+.603,.265,.192,.173,'f37772',n=24)
        s.gloss=None
        if pig:
            s.pivot('Smile',0,y-.314,z+.516)
            line('6d3232',(-.241,y-.229,z+.533,.003),(-.156,y-.294,z+.534,.018),
                 (0,y-.344,z+.516,.019),(.156,y-.294,z+.534,.018),(.241,y-.229,z+.533,.003))

        s.part='Head'
        for d in SIDES:
            o(d*.102,y-.112,z+.762,.05,.081,.026,'882e35',d*.18)
            for dx,dy,k in ((0,0,.131),(.04,.105,.094),(-.06,-.1,.1)):
                o(d*(w*.802+dx),y-.202+dy,z+.296,k,k*1.2,k*.63,accent)
        if pig:
            for j in (-1,0,1):
                o(j*.107,y+h-.07,z+.194,.126,.078,.106,accent)
        else:
            for d in SIDES:
                o(d*.303,y+.082,z+.351,.221,.393,.169,accent,.4*d,n=14)
                line('eebb78',(d*.39,y+.348,z,.12),(d*.586,y+.553,z,.084),(d*.602,y+.743,z-.076,.001))
    elif mouse or pet:
        o(0,y-.139,z+.746,.113,.075,.046,INK if name!='cuddly' else 'ec7369',taper=-.29)
        for d in SIDES:
            for j in (() if name=='speedy' else (-1,0,1)):
                line('553c3b',(d*.296,y-.162,z+.568,.01),(d*.524,y-.17+j*.046,z+.568,.012),(d*.811,y-.151+j*.121,z+.524,.002),n=6)
        if name=='speedy':
            o(0,y+.159,z+.486,.156,.435,.117,WHITE,taper=-.35)
        if name=='cuddly':
            for j in (-1,0,1):
                o(j*.13,y+.456,z+.374,.049,.16,.073,accent,-j*.2,.0,.3)
                for d in SIDES:
                    o(d*.599,y-.125+j*.1,z+.29,.105,.036,.092,accent)
    elif name=='sleepy':
        for d in SIDES:
            o(d*.134,y-.181,z+.732,.036,.059,.021,'57444e')
            o(.495,y+.267+d*.11,z+.35,.21,.062,.058,RED,d*.5)
    if bird or name=='sleepy':
        for j in (-1,0,1):
            o(j*.115,y+h-.01-abs(j)*.065,z,.102,.232 if j==0 else .176,.122,RED if name=='noisy' else '413c45' if name=='sleepy' else color,-j*.7,-.17)
        if name=='noisy':
            for d in SIDES:
                o(d*.081,y-.321,z+.522,.092,.156,.091,RED,d*.23)
    if not bird:
        for d, side in zip(SIDES, ('Left','Right')):
            s.pivot('Ear'+side,d*w*.657,y+h*.593,z)
            if mouse:
                size = .405 if name=='tiny' else .321
                o(d*.673,y+.465,z,size,size*1.07,.157,color,n=16)
                o(d*.68,y+.48,z+.088,size*.79,size*.843,.099,accent,n=16)
            elif name=='cuddly' or name=='sleepy':
                length = .53 if farm else .299
                o(d*.435,y+h*.9,z,.182,length,.126,color,-d*.38,0,.42,n=14)
                o(d*.435,y+h*.9,z+.065,.123,length*.833,.085,PINK,-d*.38,0,.42)
            elif name=='speedy':
                o(d*.619,y+.28,z+.131,.255,.35,.218,'25212d',d*.526,.13,-.326,n=14)
            else:
                o(d*w*.854,y+h*.696,z+.091,.251,.197,.177,color,-d*.534,taper=-.18,n=14)
                o(d*w*.883,y+h*.719,z+.215,.19,.143,.077,'f58079',-d*.55)
                if pig:
                    o(d*.756,y+.474,z+.233,.179,.156,.099,color,-d*.563)
    return s


def dinosaur(name):
    coat, spots = {
        'sunny': ('ffbd33','d57b22'), 'clumsy': ('77c7eb','3683af'), 'dozy': ('ba88ce','8857a3'),
        'zippy': ('e4512d','a6352e'), 'wiggly': ('6ecff2','227bb5'), 'honky': ('ff8660','de5938'),
        'fancy': ('c391cf','92529b'), 'bossy': ('4dcbbe','df5d89'), 'dino-grumpy': ('928578','eeb967'),
        'cheeky': ('9257bd','ff8f39'), 'dino-shy': ('98dfbd','249e89'), 'chompy': ('ff9620','d15519')
    }[name]
    s = Sculpt(name)
    o, line = s.oval, s.sweep
    long = name in ('wiggly','clumsy','dino-shy')
    steg = name in ('dozy','fancy')
    armor = name=='dino-grumpy'
    quad = long or steg or armor or name=='sunny'
    wing = name=='bossy'
    y = {'clumsy':2.56,'wiggly':2.24,'dino-shy':2.06,'dino-grumpy':1.02,'fancy':1.21,'sunny':1.31,'dozy':1.35}.get(name,1.68)
    z = .772 if quad else .147
    w = .47 if wing or long else .671
    jaw = 'ffda61' if name=='zippy' else 'ffe6ac' if name=='chompy' else coat
    o(0,.83,-.192,.59,.589,.95 if quad else .649,coat,taper=.087,n=18)
    if not quad:
        o(0,.763,.203,.458,.576,.259,CREAM if not wing else 'a5efdc',taper=.24,n=14)
    if long:
        line(coat,(0,.788,.284,.353),(0,1.16,.418,.31),(0,y-.4,.558,.253),(0,y,.791,.245),n=16)
        for j in range(4):
            o(.247,1.22+j*.19,.485+j*.056,.065,.082,.084,spots)
    elif not quad:
        o(0,1.224,0,.355,.469,.293,coat)
    for d,side in zip(SIDES, ('Left','Right')):
        for row in (SIDES if quad else [0]):
            x, f = d*(.37 if quad else .347), -.177+row*.58
            s.pivot(('FootBack' if row<0 else 'Foot')+side,x,.155,f+.084)
            o(x,.465,f,.223,.437,.235,coat,taper=-.066)
            o(x,.155,f+.084,.228,.16,.304,coat)
            for j in (-1,0,1):
                o(x+.129*j,.084,f+.302-.046*abs(j),.073,.081,.136,CREAM,pitch=.22)
        s.part='Body'
        for j in range(3):
            o(d*(.543-.061*j),1.043+.106*j,-.33+j*.129,.102,.083,.107,spots)
        if not quad:
            s.pivot('Arm'+side,d*.323,1.17,0)
            if wing:
                for j in range(5):
                    x = .587+j*.189
                    o(d*x,1.147-.044*j,-.245,.19,.411+.169*sin(j*pi/4),.07,spots,d*.527,.18,taper=.176)
                line(coat,(d*.304,1.17,0,.102),(d*.786,1.584,-.223,.091),(d*1.144,1.347,-.253,.072),(d*1.537,.662,-.341,0))
            else:
                o(d*.45,1,.245,.127,.271,.118,coat,d*.328,-.621)
                for j in (-1,0,1):
                    o(d*.512+j*.061,.818,.459,.041,.068,.084,CREAM)
            s.part='Body'
    s.pivot('Tail',0,.678,-.518)
    line(coat,(0,.826,-.426,.413),(.182,.754,-.889,.349),(.536,.69,-1.27,.229),
         (1.056,.74,-1.41,.146),(1.43,1.04,-1.277,.069),(1.47,1.28,-1.28,0),n=14)
    if armor:
        o(1.385,1.022,-1.274,.269,.224,.235,'ae743b')
    s.part='Body'
    if steg:
        for j in range(7):
            a=j*pi/6
            o(0,1.306+.295*sin(a),.548-j*.273,.149,.343,.238,spots,0,.93-a*.65,-.27 if name=='dozy' else .32,n=12)
    if armor:
        for j in range(5):
            for k in range(-2,3):
                o(.279*k,1.363-.066*k*k-.066*(j-2)**2,.506-j*.349,.193,.183,.204,spots,taper=.31)
    if name in ('zippy','chompy','sunny'):
        colors = [RED,GOLD,'35ac71','337dd9','81388f'] if name=='zippy' else ['fff6de']
        for i,c in enumerate(colors):
            o(0,1.297-.046*i,.119,.417+i*.014,.13,.399+i*.022,c,tilt=.17,pitch=.246,n=16)
        for d in SIDES:
            o(d*.263,1.173,.516,.115,.256,.08,'65a325' if name=='sunny' else colors[-1],d*.467,taper=-.24)
    if name=='chompy':
        o(0,1.083,.488,.37,.275,.081,WHITE,pitch=-.194,taper=-.54,n=14)
        o(.273,1.184,.466,.156,.109,.093,CREAM)
    if name=='sunny':
        for k in range(11):
            a = (k-5)*pi/9
            o(sin(a)*.458,1.074+cos(a)*.065,.592*cos(a),.185,.322,.115,'6e9821' if k%2 else '8cb536',sin(a)*.51,-cos(a)*.68,-.26)
    face(s,y,z,w,w*.882,.569,coat,sleepy=name=='dozy')
    tip = z+.542
    o(0,y-.234,tip,w*.81,.234,.524 if wing else .294,jaw,taper=.098,n=18)
    for d in SIDES:
        o(.114*d,y-.131,tip+(.428 if wing else .257),.039,.038,.022,'704032')
        for j in range(3):
            o(d*w*(.328+.233*j),y+w*(.793-j*.118),z+.183,.068,.071,.096,spots)
    top = tip+(.521 if wing else .294)
    s.pivot('Smile',0,y-.308,top-.025)
    line(INK,(-w*.61,y-.26,top-.111,.002),(-w*.33,y-.308,top-.025,.014),(0,y-.336,top-.011,.014),
         (w*.33,y-.308,top-.025,.014),(w*.61,y-.26,top-.111,.002))
    if name in ('chompy','zippy','cheeky'):
        for d in SIDES:
            o(d*.22,y-.341,top-.028,.052,.071,.039,WHITE,taper=-.432)
    s.part='Head'
    rainbow = ['ea4452','ff8126','ffd430','5cbd61','4896db','9350bd']
    if name=='sunny':
        o(0,y+.137,z-.241,.884,.854,.218,'ffb328',n=18)
        for j in range(11):
            a=(j-5)*pi/9
            o(sin(a)*.866,y+.152+cos(a)*.85,z-.249,.091,.106,.096,CREAM)
        for x in (-.345,0,.345):
            b = y+(.447 if x else -.032)
            p = z+(.296 if x else .694)
            line(rainbow+[CREAM],*((x,b+j*.063,p+j*.045,.124-j*.02) for j in range(7)))
    if name == 'honky':
        for j,c in enumerate(rainbow):
            o(.067*(j-2.5),y+.547,z-.226,.061,.236,.59,c,pitch=.481)
    if name in ('bossy','cheeky'):
        palette = rainbow if name=='honky' else [coat]*6
        for j,c in enumerate(palette):
            o(0,y+.586-j*.047,z-.294-j*.022,.157,.18,.596 if name!='cheeky' else .29,c,pitch=.466)
    if name=='fancy':
        for j in range(6):
            a=j*pi/3
            o(.45+.151*sin(a),y+.444+.151*cos(a),z+.428,.118,.121,.077,'fc90bc')
        o(.45,y+.444,z+.515,.096,.1,.067,GOLD)
    return s


def woodland(name):
    skin, suit, trim = {
        'wren': ('ffbc89','243d80','633628'), 'burrow': ('795947','f09221','ffe4bb'),
        'flint': ('ffbe88','d8a054','ca5015'), 'spark': ('ffba83','c32425','ce5717'),
        'luna': ('ffdfaf','434875','23243f'), 'glimmer': ('bd7dee','9ed6cf','793cb9'),
        'fern': ('cee841','73a421','567a1e'), 'stone': ('a9a8a8','ed891a','79504a')
    }[name]
    s = Sculpt(name)
    o,line = s.oval,s.sweep
    giant, dragon, owl = name=='stone', name=='glimmer', name=='luna'
    child = name in ('wren','spark','flint')
    wings = dragon or name=='fern'
    mole = name=='burrow'
    robe = name in ('spark','wren')
    w = .734 if mole or owl else .458 if giant else .63
    y = 1.702 if not giant else 1.933
    o(0,.938,0,.694 if giant else .554,.701,.419,suit,taper=-.213 if giant else .22,n=18)
    if robe:
        line(suit,(0,.39,0,0),(0,.389,0,.664),(0,.485,0,.642),(0,1.352,0,.354),(0,1.432,0,0),n=22)
        line(GOLD if name=='spark' else '405ab1',(0,.396,0,.671),(0,.439,0,.662),n=22)
        for d in SIDES:
            line(GOLD if name=='spark' else '193161',(d*.08,1.241,.365,.024),(d*.099,.94,.51,.028),(d*.143,.429,.661,.03))
    if giant or mole or name=='flint':
        o(0,.829,0,.681 if giant else .593,.083,.449,BROWN,n=16)
        o(0,.838,.439,.116,.081,.037,GOLD)
    if owl or dragon:
        for j in range(4):
            o(0,.555+.175*j,.309,.403 if owl else .337,.163,.168,CREAM if owl else 'b0eddd')
    for d,side in zip(SIDES, ('Left','Right')):
        x = d*(.363 if giant else .26)
        boot = BROWN if child else GOLD if owl else skin
        s.pivot('Foot'+side,x,.151,.068)
        o(x,.421,0,.224 if giant else .162,.363,.174,suit if child else skin)
        o(x,.151,.068,.231,.155,.289,boot)
        if child:
            o(x,.248,0,.18,.19,.18,boot)
            o(x,.338,0,.207,.059,.201,'a86433')
        else:
            for j in (-1,0,1):
                o(x+.131*j,.086,.277,.077,.091,.152,CREAM if dragon else boot)
        s.part='Body'
        if wings:
            for j in range(3):
                o(d*(.858+.074*j),1.368-.204*j,-.21,.277,.64-.076*j,.064,'f58cee' if dragon else 'c2ed4f',-d*(.799+.413*j),taper=.34)
            line(trim,(d*.334,1.115,-.22,.073),(d*.693,1.59,-.213,.064),(d*1.318,1.876,-.195,0))
        s.pivot('Arm'+side,d*.428,1.27,0)
        if owl:
            for k in range(4):
                o(d*(.604-k*.032),.993-k*.061,.026+k*.083,.166,.472,.093,suit,d*.562,taper=-.251)
        else:
            width = .234 if giant else .151
            o(d*.565,1.031,.068,width,.381,width,skin if giant or dragon else CREAM if mole else suit,d*.396,-.28,taper=-.27 if robe else .144)
            if robe:
                o(d*.657,.818,.123,.185,.049,.191,GOLD if name=='spark' else '192958',d*.396)
            o(d*.686,.644,.189,width*.94,width*1.16,width,PINK if mole else skin)
            o(d*.59,.694,.304,.074,.082,.076,skin)
        s.part='Body'
    if dragon:
        s.pivot('Tail',0,.453,-.26)
        line(skin,(0,.444,-.21,.228),(.51,.294,-.463,.151),(.95,.436,-.353,.113),(1.214,.686,-.194,.046))
        o(1.226,.716,-.161,.117,.192,.077,trim,-.727,taper=.4)
    face(s,y,.051,w,w*.938,.544,skin,CREAM if mole else None,bird=owl,iris='287459' if child else '563222')
    if child:
        o(0,y+.096,-.157,.699,.581,.566,trim,n=16)
        for j in range(-3,4):
            o(j*.19,y+.475-abs(j)*.071,.318,.175,.214,.19,trim,j*.37-.63,taper=-.318,n=12)
            if name=='wren':
                for d in SIDES:
                    o(d*(.589+.073*(j%2)),y-.083*j-.19,-.061,.211,.219,.22,trim)
    for d in SIDES:
        if child or giant:
            o(d*w,y,.079,.183,.093 if not giant else .166,.106,skin,d*.4)
        if mole:
            line(GOLD,*[(d*.267+cos(j*pi/12)*.217,y+.065+sin(j*pi/12)*.224,.682,.026) for j in range(25)],n=6)
            o(0,y+.086,.682,.073,.026,.019,GOLD)
            o(0,y-.132,.752,.133,.083,.082,'e0707d')
        if dragon:
            line(CREAM,(d*.397,y+.321,.032,.114),(d*.531,y+.74,-.011,0))
            for j in range(3):
                o(d*.606,y+j*.197-.084,0,.193,.101,.109,trim,.47*d)
        if name=='fern':
            for j in range(3):
                line('9ed627',(d*.199*j,y+.394,0,.062),(d*(.182*j+.083),y+.907-.108*j,0,.053),
                     (d*(.182*j+.232),y+.817-.108*j,0,.013))
                o(d*(.182*j+.182),y+.812-.108*j,0,.087,.084,.083,'a4dc28')
            for j in range(4):
                o(d*(.11+.115*j),.589,.378-j*.067,.131,.279,.095,'8cb625' if j%2 else trim,.294*d,taper=-.32)
    if name=='spark':
        for d in SIDES:
            for j in range(3):
                px=d*(.276+.059*(j%2))
                py=.584+j*.174
                pz=.621-.074*j
                for i in range(3):
                    o(px,py,pz,.022,.081,.015,GOLD,i*pi/3,n=8)
    if name=='flint':
        for d in SIDES:
            o(d*.29,.991,.348,.144,.117,.051,'b5702b')
            o(d*.29,1.042,.395,.131,.049,.023,'f5c874')
            o(d*.29,1.021,.419,.022,.022,.016,GOLD,n=8)
    if name=='wren':
        o(0,y+.464,0,1.039,.086,.856,suit,tilt=-.06,n=24)
        line(suit,(0,y+.47,0,.647),(0,y+.677,0,.545),(.14,y+1.008,0,.321),
             (.409,y+1.166,0,.179),(.68,y+1.145,0,.094),(.811,y+.949,0,.005),n=18)
        line('ae6230',(0,y+.492,0,.648),(0,y+.649,0,.572),n=18)
    if dragon or owl:
        for j in range(-4,5):
            a=j*pi/8
            o(w*sin(a),y+.967*w*cos(a),-.011,.198,.213,.226,trim if dragon else suit,-a,taper=.35)
    return s


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    models = {}
    for index, key in enumerate(ROUTE):
        sculpt = (meadow if index < 10 else dinosaur if index < 22 else woodland)(key)
        models[key] = sculpt.export()
    manifest = {'source':'../../source/build_campaign_pals.py', 'creator':'LiteracyPath',
                'rights':'First-party Sound Seekers game assets', 'models':models}
    (OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
