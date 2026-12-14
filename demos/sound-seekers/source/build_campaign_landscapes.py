"""Original cartoony scenery sculpted for Sound Seekers. Blender 5.2+, no add-ons.

blender -b --factory-startup --python-exit-code 1 --python demos/sound-seekers/source/build_campaign_landscapes.py
The editable sources are the parametrised sculpting functions below. All three
exports share an origin convention (grounded Z-up Blender to Y-up glTF). The
three kits emit one vertex-painted mesh per independently positioned component.
"""
from functools import lru_cache
from hashlib import sha256
import json
from math import pi, tau, cos, sin
from pathlib import Path
import struct

import bpy
from mathutils import Vector as Vec

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'public/game-assets/sound-seekers/landscapes'
OUT.mkdir(parents=True, exist_ok=True)


@lru_cache(maxsize=None)
def rgb(hexcode):
    def channel(offset):
        c = int(hexcode[offset:offset+2], 16) / 255.
        return c/12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4
    return Vec(tuple(channel(i) for i in (0, 2, 4)))


def polar(angle, radius, z=0):
    return Vec((radius*cos(angle), radius*sin(angle), z))


class Sculpture:
    """Continuous rings, branching spines and folded leaves with baked creases."""

    def __init__(self):
        self.verts, self.pigments, self.faces = [], [], []

    def pt(self, xyz, pigment, gain=1):
        self.verts.append(tuple(xyz))
        self.pigments.append(tuple(max(.0, min(1., c*gain)) for c in pigment) + (1.,))
        return len(self.verts)-1

    def rings(self, rows, sides, color, bend=0., phase=0, closed=True):
        """Sweep rings upward. The fourth coordinate is local vertex occlusion."""
        for i, (centre, rx, ry, shade) in enumerate(rows):
            for j in range(sides):
                a = tau*j/sides + phase
                scale = 1 + bend*(.086*sin(a*3+i*.22)+.055*cos(a*5)+.032*sin(a*8))
                point = Vec(centre)+Vec((rx*scale*cos(a), ry*scale*sin(a), 0))
                k = self.pt(point, rgb(color), shade*(1+bend*.085*sin(a*4+i*.62)))
                if i:
                    m = k+1 if j < sides-1 else k-sides+1
                    self.faces.append((k-sides, m-sides, m, k))
        if closed:
            start = len(self.verts) - sides*len(rows)
            self.faces.append(tuple(reversed(range(start, start+sides))))
            self.faces.append(tuple(range(len(self.verts)-sides, len(self.verts))))

    def puff(self, xyz, size, color, sides=10, bend=.45, gain=1.):
        x,y,z = xyz
        a,b,h = size
        rings = [(-1,.1,.39),(-.76,.72,.58),(-.35,1,.8),(.2,.99,1.0),(.73,.69,1.2),(.98,.21,1.34)]
        self.rings([((x,y,z+t*h),a*r,b*r,shade*gain) for t,r,shade in rings], sides, color, bend)

    def bough(self, points, radii, color, sides=8):
        path = [Vec(p) for p in points]
        across = Vec((1,0,0))
        for i,(p,r) in enumerate(zip(path,radii)):
            direction = (path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
            if abs(across.dot(direction)) > .996:
                across = direction.orthogonal().normalized()
            side = direction.cross(across).normalized()
            across = side.cross(direction).normalized()
            for j in range(sides):
                a = j*tau/sides
                k = self.pt(p + r*(across*cos(a)+side*sin(a)), rgb(color), .86+.14*cos(a*3)+.16*i/len(path))
                if i:
                    n = k+1 if j<sides-1 else k+1-sides
                    self.faces.append((k-sides,n-sides,n,k))
        self.faces.append(tuple(range(len(self.verts)-sides,len(self.verts))))

    def leaf(self, base, angle, radius, width, rise, arc, color, slit=False):
        base = Vec(base)
        f = polar(angle,1)
        w = polar(angle+pi/2,1)
        count = 13 if slit else 5
        for j in range(count+1):
            t = j/count
            centre = base+f*(radius*t)+Vec((0,0,rise*t+arc*4*t*(1-t)))
            for i in (-1,0,1):
                cut = .29 if slit and j in (4+i,7+i,10+i) else 1.
                spread = width * (.018+sin(pi*t)**.68)*cut
                k = self.pt(centre+w*(i*spread)-Vec((0,0,abs(i)*spread*.43)),
                            rgb(color), (.56+.53*t+.26*sin(pi*t))*(1.18 if i==0 else .93))
                if j and i > -1:
                    self.faces.append((k-4,k-1,k,k-3))

    def object(self, name, material):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.verts,[],self.faces)
        mesh.update()
        assert not mesh.validate(), f"Invalid topology in {name}"
        paint = mesh.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
        for p,c in zip(paint.data,self.pigments):
            p.color = c
        for face in mesh.polygons:
            face.use_smooth = len(face.vertices) == 4
        model = bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(model)
        mesh.materials.append(material)
        model.select_set(True)
        return model


def trunk(s, bark, dark, light):
    # 0.72 m at the root flare, matching the existing obstacle radius.
    rows = [((0,0,0),.72,.7,.53),((-.06,.03,.38),.55,.53,.72),
            ((.04,0,1.27),.44,.41,.96),((.12,.05,2.07),.38,.37,1.),
            ((-.11,.11,2.98),.42,.39,.83),((-.19,0,3.72),.35,.33,.81),
            ((.12,.06,4.72),.21,.21,.62),((.05,0,5.7),.15,.16,.74)]
    s.rings(rows,14,bark,.46)
    for i in range(7):
        a=i*tau/7
        s.bough([polar(a,.19,.62),polar(a+.05,.34,.29),polar(a,.61,.10),polar(a,.72,.05)],
                [.19,.225,.13,.045], dark if i%3==1 else bark)
        s.leaf(polar(a,.34,.04),a-.7,.56,.14,.27,.17,light)
    for i in range(5):
        a = i*2.37+.58
        z = 2.12+i*.36
        s.bough([(.024,0,z),polar(a,.58,z+.58),polar(a,1.23,z+1),polar(a,1.78,z+1.86)],
                [.29,.241,.178,.105], bark if i%2==0 else dark)
        s.bough([polar(a,1.05,z+.90),polar(a+.25,1.34,z+1.37),polar(a+.37,1.39,z+1.7)],
                [.143,.101,.054],bark)
    for i in range(13):
        a = i*tau/13
        s.bough([Vec(p)+polar(a+z[0]*.042,r*.969) for p,r,*z in rows[1:5]],
                [.015,.032,.018,.002],dark,4)


def orchard(s):
    trunk(s,'815039','5b3b34','76a734')
    for i in range(10):
        a = i*2.37+.58
        top = i>4
        c = polar(a,1.4 if top else 1.84,(5.48 if top else 4.38)+i%5*.23)
        s.puff(c, (1.89,1.6,1.29), ['387d50','579134','76a43e','9dc439'][i%4], 12, 1.15)
        for k in range(3):
            p = c+polar(a+(k-1)*.63,1.25,.05+sin(i*4+k)*.45)
            s.puff(p,(.79,.73,.65),['589733','82ae30','a6c743'][k],8,1.)
        for k in range(9):
            direction = a+(k-4)*.34
            p = c+polar(direction,1.34,.59)
            s.leaf(p,direction+.36,.69,.19,.11,.14,'afce48' if k%2 else '99be41')
        if top:
            continue
        for k in (-1,0,1):
            direction=a+.74*k
            fruit=c+polar(direction,1.75,-.7+.17*sin(a*5+k))
            s.bough([fruit,fruit+polar(direction+.9,.07,.16),fruit+polar(direction+pi,.18,.56)],
                    [.022,.028,.026],'68472d',5)
            s.puff(fruit,(.164,.158,.17),'fb4935' if k%2 else 'ff6732',8,.28)
            s.leaf(fruit+Vec((0,0,.15)),direction+.87,.32,.097,.04,.07,'b6d941')
    s.puff((0,0,6.68),(2.01,2.03,1.13),'90bd39',14,1.1)


def fernwood(s):
    # Crooked ringed trunk with a real spread of split cycad leaves.
    body = []
    for i in range(15):
        x,y,z = .39*sin(i*.47), .2*sin(i*.36), .39*i
        r = .39 + .27*max(0,1-i*.25)+.06*cos(i*.47)
        body.append(((x,y,z),r,r,.72))
        body.append(((x,y,z+.265),r*.94,r*.94,1.12))
        body.append(((x,y,z+.32),r*1.04,r*1.04,1.32))
    s.rings(body,12,'96573b',.24)
    c = Vec((.11,-.2,5.4))
    for i in range(19):
        a=i*2.39
        t = i/19
        s.leaf(c+polar(a,.12,t*.5),a,3.64-1.7*t,.62-.32*t,3.2*t-1.48,1.8-.46*t,
               ['20895d','478f35','71b737','8ebc3a','c6cf38'][int(t*5)],True)
    for i in range(10):
        a=i*tau/10
        s.leaf(polar(a,.36,.05),a,1.3,.31,.61+.19*cos(a*4),.44,'488734' if i%2 else '79a124', True)
        s.puff(c+polar(a,.48, -.42+.14*sin(a*6)),(.26,.26,.38),'ef7534',8)
        s.leaf(c+polar(a,.25,-.14),a,1.76,.38,-.73,.48,'136045')


def lantern_willow(s):
    trunk(s,'53385e','2e2548','36d1a7')
    for i in range(8):
        a=i*2.37+.58
        c=polar(a,1.78 if i<5 else .92,4.48+.31*i)
        s.puff(c,(1.9,1.87,1.45),['257482','176076','55428e','317c9e'][i%4],12,.89)
        for k in range(4):
            b=a+.45*(k-1.5)
            p=c+polar(b,1.5,.02)
            length=1.08+.62*cos(k*4+b)
            beads=[p+polar(b,.5*sin(t*pi),-t*length) for t in (0,.25,.6,.8,1)]
            s.bough(beads,[.048,.04,.032,.029,.013],'37caba',6)
            for j in (1,2,3):
                s.leaf(beads[j],b+j*.45,.29,.132,-.43,.12,'6edfc5' if j%2 else '3894b8')
            s.puff(beads[4],(.125,.114,.184),'ffd69c' if k==1 else 'a0fbfc',7,.22)
    s.puff((0,0,7.09),(2.13,2.18,1.46),'675092',14,1)
    for i in range(4):
        a=i*1.74
        pos=polar(a,.42,.51+i*.32)
        s.bough([pos, pos+polar(a,.21,.02),pos+polar(a,.28,.23)],[.073,.07,.07],'8c75b1',6)
        s.puff(pos+polar(a,.28,.23),(.29,.27,.14),'a6eeff',9)


def rail(s,a,b,w,color):
    s.bough([a,b],[w,w],color,4)


def barn(s):
    def box(x,y,z,w,d,h,color):
        s.rings([((x,y,z),w*.707,d*.707,.71),((x,y,z+h),w*.707,d*.707,1.14)],4,color,phase=pi/4)
    box(0,0,0,8,7,4.7,'cb3d30')
    for j in range(19):
        x=-3.96+j*.44
        h=7.56-abs(x)*.79
        box(x,0,.12,.413,7.081,h, ('e8502f','db432b','f36038')[j%3])
    for k in (-1,1):
        for j in range(19):
            y=-3.98+j*.44
            rail(s,(0,y,8.22),(4.64*k,y,4.53),.319,'39435b')
        rail(s,(0,-4.24,8.2),(4.72*k,-4.24,4.41),.26,'fff1bf')
        rail(s,(4.0*k,-3.57,.02),(4.0*k,-3.57,4.93),.24,'ffe5b8')
        box(k*.99,-3.59,0,1.92,.19,3.66,'af372d')
        for z in (.11,3.62):
            box(k*.99,-3.72,z,2,.09,.16,'ffe6bd')
        for x in (.05,1.94):
            box(k*x,-3.72,0,.16,.09,3.74,'ffe6bd')
        rail(s,(k*.06,-3.79,3.57),(k*1.97,-3.79,.18),.11,'fff1bf')
        box(k*2.98,-3.62,1.52,1.39,.1,1.66,'fdd491')
        box(k*2.98,-3.69,1.66,1.13,.1,1.37,'508b9d')
        box(k*2.98,-3.75,1.59,.09,.1,1.51,'fff0c9')
        box(k*2.98,-3.75,2.3,1.27,.1,.09,'fff0c9')
    box(0,-3.65,4.37,8.33,.21,.26,'ffebc4')
    s.bough([(0,-3.53,6),(0,-3.67,6)],[.83,.78],'ffefd0',18)
    s.bough([(0,-3.67,6),(0,-3.7,6)],[.59,.56],'453048',18)
    box(0,-3.8,5.39,.11,.1,1.21,'ffecbb')
    box(0,-3.8,5.93,1.26,.1,.11,'ffecbb')
    s.rings([((5.34,1,z),r,r,tint) for z,r,tint in
             [(0,1.81,.68),(1,1.75,.74),(8,1.73,1),(8.2,1.91,1.3)]],18,'e0bc8a')
    s.puff((5.34,1,8.19),(1.91,1.91,1.89),'d64030',16,.04)


def grotto(s):
    # The rock lips frame a continuous arched cave mouth.
    for i in range(11):
        a=i*pi/10
        p=Vec((cos(a)*4.95,0,.5+sin(a)*5.45))
        s.puff(p,(2.39,2.67,2.81),['b4543a','cf7644','ea9855'][i%3],11,.93)
        s.puff(p+Vec((0,.21,2.34)),(1.92,2.43,.64),'65923a',10,.67)
        for j in range(3):
            s.leaf(p+Vec((.3,.1,2.36)),a+j*2.33,1.37,.33,1.03,.52,'a5c438',True)
    s.puff((0,1.77,1.56),(5.03,1.67,4.31),'4a2c42',14,.08)
    for i in range(15):
        x=i*.55-4
        h=4.22-abs(x)*.35
        length=.67+.58*sin(i*1.8)
        p=Vec((x,-1.37,h))
        s.bough([p,p+Vec((0,0,-length))],[.11,.016],'2b6352',7)
        for j in range(3):
            s.leaf(p+Vec((0,0,-length*j*.33)),i*2+j, .38,.13,-.26,.05,'8fbd43')
    for side in (1,-1):
        for j in range(14):
            s.leaf((5.5*side,-2,.04),j*2.37,2.6,.51,1+cos(j),1.34,'629a27',True)


def sky_reef(s):
    s.rings([((x,0,z),r,r*.84,shade) for x,z,r,shade in
             [(.52,0,.13,.66),(.7,2,1.34,.88),(0,3,2.8,.76),(-.5,4,3.4,.96),
              (-.5,4.7,4.04,.89),(0,5.3,4.68,1.18),(0,6,4.1,1)]],14,'574484',1.24)
    s.puff((0,0,5.94),(4.73,4.47,.87),'2c9389',16,.83)
    for i in range(11):
        a=i*tau/11
        p=polar(a,2.75+cos(i)*.58,6.15)
        r=.52+.13*cos(i*2.43)
        h=1.4+sin(i*3.72)
        s.rings([(p,r,r,.9),(p+polar(a,.36,h),r,r,1.31),
                 (p+polar(a,.52,h+.63),.032,.032,1.74)],6,'88e7ed' if i%2 else 'b692fc')
        v=polar(a,4.29,6)
        s.bough([v,v+polar(a,.26,-.5),v+polar(a,.13,-2.7+sin(i))],[.13,.1,.013],'36cfbb',6)
        s.puff(v+polar(a,.13,-2.7+sin(i)),(.11,.11,.17),'fff9a8',6)
    p=Vec((0,.61,5.91))
    s.bough([p,p+Vec((-.38,0,2)),p+Vec((.2,0,4.3))],[.64,.49,.32],'6b4282')
    for i in range(6):
        s.puff(p+polar(i*2.4,1.29,3.89+i*.57),(1.89,1.67,1.51),'d873be' if i%2 else 'a987ef',10,1.25)


def export(world, tree, landmark):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    material=bpy.data.materials.new('CanopyPigment')
    material.use_nodes=True
    material.use_backface_culling=False
    bsdf=material.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value=.82
    node=material.node_tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name='Pigment'
    material.node_tree.links.new(node.outputs['Color'],bsdf.inputs['Base Color'])
    for name,shape in [('Canopy',tree),('Skyline',landmark)]:
        model=Sculpture()
        shape(model)
        model.object(name,material)
    file=OUT/(world+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',use_selection=True,
        export_yup=True,export_apply=True,export_animations=False,export_cameras=False,
        export_lights=False,export_materials='EXPORT')
    data=file.read_bytes()
    metadata=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    assert len(metadata['meshes'])==2
    assert not any('uri' in v for v in metadata['buffers'])
    assert not metadata.get('images')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(file))
    imported={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
    assert set(imported)=={'Canopy','Skyline'}
    assert abs(min(v.co.z for v in imported['Canopy'].data.vertices)) < .02
    counts={name:len(obj.data.loop_triangles) for name,obj in imported.items()}
    return dict(world=world, path='/'+str(file.relative_to(ROOT/'public')), bytes=len(data),
                sha256=sha256(data).hexdigest(), triangles=counts)


kits=[export('meadow',orchard,barn),export('dino',fernwood,grotto),export('moonwood',lantern_willow,sky_reef)]
manifest=dict(source=str(Path(__file__).resolve().relative_to(ROOT)), author='LiteracyPath',
              rights='Original geometry and pigment. No external dependencies.',
              blender=bpy.app.version_string,up='Y',forward='+Z',assets=kits)
Path(__file__).with_name('campaign-landscapes.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest,indent=2))
