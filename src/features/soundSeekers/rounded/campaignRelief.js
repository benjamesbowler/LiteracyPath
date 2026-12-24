import { SOUND_SEEKERS_ROUNDED_PALETTE as palette } from '../visual/visualTokens.js';
import * as THREE from 'three';

// Preserve the exact authored clue, including holes, overlap, handedness,
// count and relative size. Its alpha contour defines the rims of a closed mesh and
// its original full-resolution colour stays registered in UV space.
export function campaignRelief(image) {
  if (!image.complete || !image.naturalWidth) return null;
  const width=128, height=Math.round(width*image.naturalHeight/image.naturalWidth);
  const sample=document.createElement('canvas');
  sample.width=width;
  sample.height=height;
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  if (!ctx) return null;
  ctx.drawImage(image,0,0,width,height);
  const pixels=ctx.getImageData(0,0,width,height).data;
  const stride=width+2;
  const depth=new Float32Array(stride*(height+2));
  for (let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const i=(y+1)*stride+x+1;
    if(pixels[(y*width+x)*4+3]<64) continue;
    depth[i]=Math.min(depth[i-1]+1,depth[i-stride]+1,depth[i-stride-1]+1.414,depth[i-stride+1]+1.414);
  }
  for(let y=height;y>0;y--) for(let x=width;x>0;x--) {
    const i=y*stride+x;
    depth[i]=Math.min(depth[i],depth[i+1]+1,depth[i+stride]+1,depth[i+stride-1]+1.414,depth[i+stride+1]+1.414);
  }
  // Two curved surfaces meet at the silhouette. Share the rim vertices so
  // there are no open sides on a turn, even inside the handles of a basket.
  const geometry=new THREE.BufferGeometry();
  const positions=[], uvs=[], indices=[];
  const columns=width+1;
  const front=new Uint32Array(columns*(height+1));
  const back=new Uint32Array(front.length);
  function vertex(x,y,z) {
    uvs.push(x/width,1-y/height);
    return positions.push(x/width-.5,.5-y/height,z)/3-1;
  }
  for(let y=0;y<=height;y++) for(let x=0;x<=width;x++) {
    const i=y*stride+x, j=y*columns+x;
    const d=Math.min(depth[i],depth[i+1],depth[i+stride],depth[i+stride+1]);
    const z=.039*Math.sqrt(d);
    front[j]=vertex(x,y,z);
    back[j]=d ? vertex(x,y,-z) : front[j];
  }
  let foot=0;
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    if(!depth[(y+1)*stride+x+1]) continue;
    foot=y+1;
    const a=y*columns+x, b=a+columns, c=b+1, d=a+1;
    indices.push(front[a],front[b],front[d],front[b],front[c],front[d],
      back[a],back[d],back[b],back[b],back[d],back[c]);
  }
  if(!indices.length) return null;
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const map=new THREE.Texture(image);
  map.colorSpace=THREE.SRGBColorSpace;
  map.needsUpdate=true;
  const material=new THREE.MeshStandardMaterial({
    map,alphaTest:.08,roughness:.64,emissiveMap:map,emissiveIntensity:.34,emissive:palette.ffffff,
  });
  const model=new THREE.Mesh(geometry,material);
  image.dataset.sculpted='true';
  return {model,foot:foot/height-.5,dispose(){
    delete image.dataset.sculpted;
    geometry.dispose();
    material.dispose();
    map.dispose();
  }};
}
