import {
  BufferAttribute, CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry,
  LatheGeometry, Mesh, MeshStandardMaterial, Shape, SphereGeometry,
  TorusGeometry, TubeGeometry, Vector2, Vector3
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  SOUND_SEEKERS_ROUNDED_PALETTE as round,
  SOUND_SEEKERS_V3_PALETTE as book
} from '../visual/visualTokens.js';

export const paint = {
  ...book, cocoa:round['774622'], teal:round['236e66'], pool:round['83b9b8'],
  denim:round['234b73'], honey:round['e2ba77'], copper:round['note-amber'],
  violet:book.lands.moonwood.sky, cloud:round.b2cced, lilac:round.cfb5d7
};

// Each socket, cabinet or moving part becomes one vertex-coloured draw.
// The builder owns no textures or cache. Call releaseCraft on the finished
// group when replacing it. Distances are local to the attachment point.
export function craft() {
  const pieces = [];
  function add(geometry, tint, x, y, z, rx = 0, ry = 0, rz = 0) {
    geometry.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const { normal } = geometry.attributes;
    const colors = new Float32Array(normal.count * 3), c = new Color(tint);
    for (let i=0; i<normal.count; i++) {
      const value = .91 + normal.getY(i)*.09;
      colors[i*3] = c.r * value;
      colors[i*3+1] = c.g * value * value;
      colors[i*3+2] = c.b * value * value;
    }
    geometry.deleteAttribute('uv');
    geometry.setAttribute('color', new BufferAttribute(colors,3));
    if (!geometry.index) geometry.setIndex(Array.from({length:normal.count},(_,i)=>i));
    pieces.push(geometry);
  }
  function oval(c,x,y,z,a,b,d,rx,ry,rz) {
    add(new SphereGeometry(1,16,10).scale(a,b,d),c,x,y,z,rx,ry,rz);
  }
  function box(c,x,y,z,w,h,d,r = .035,rx,ry,rz) {
    add(new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z,rx,ry,rz);
  }
  function ring(c,x,y,z,r,t,d=1,rx=0,ry=0,rz=0) {
    add(new TorusGeometry(r,t,8,36).scale(1,d,1),c,x,y,z,rx,ry,rz);
  }
  function disc(c,x,y,z,r,h,top=r,rx=0,ry=0,rz=0) {
    add(new CylinderGeometry(top,r,h,28),c,x,y,z,rx,ry,rz);
  }
  function thread(c,r,points) {
    const path = new CatmullRomCurve3(points.map(p=>new Vector3(...p)));
    add(new TubeGeometry(path,Math.max(8,points.length*3),r,6,false),c,0,0,0);
  }
  function turned(c,x,y,z,profile,depth=1,rx=0,ry=0,rz=0) {
    const surface = new LatheGeometry(profile.map(([r,h])=>new Vector2(r,h)),36);
    add(surface.scale(1,1,depth),c,x,y,z,rx,ry,rz);
  }
  function star(c,x,y,z,r,rz=0) {
    const shape=new Shape();
    for(let i=0;i<10;i++) {
      const a=i*Math.PI/5, length=i%2 ? .5*r : r;
      const px=-Math.sin(a)*length,py=Math.cos(a)*length;
      if (i) shape.lineTo(px,py);
      else shape.moveTo(px,py);
    }
    shape.closePath();
    add(new ExtrudeGeometry(shape,{depth:r*.12,bevelSize:r*.06,bevelThickness:r*.065,bevelSegments:2}),c,x,y,z,0,0,rz);
  }
  function finish(name,roughness=.73,metalness=0) {
    const merged=mergeGeometries(pieces,false);
    for (const g of pieces) g.dispose();
    pieces.length=0;
    const mesh = new Mesh(merged,new MeshStandardMaterial({vertexColors:true,roughness,metalness}));
    mesh.name=name;
    return mesh;
  }
  return { oval, box, ring, disc, turned, thread, star, finish };
}

export function releaseCraft(object) {
  object.removeFromParent();
  object.traverse(node => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    node.material.dispose();
  });
}
