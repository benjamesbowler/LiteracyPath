// With this worktree's Vite dev server running:
// node demos/sound-seekers/source/render_wardrobe.mjs http://127.0.0.1:5173
// The sheet is a local render of the exact owned model, hats and furniture.
// Rendering at four times display size keeps the baked edges soft on iPad.
import { chromium } from '@playwright/test';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';

const base=new URL(process.argv[2] || 'http://127.0.0.1:5173');
if(!['localhost','127.0.0.1'].includes(base.hostname))throw Error('Use the local game checkout');
const browser=await chromium.launch({ channel:'chromium' });
try {
  const page=await browser.newPage();
  await page.route('**/wardrobe-render.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await page.goto(new URL('/wardrobe-render.html',base).href);
  const tiles=await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js');
    const { GLTFLoader }=await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js');
    const dir='/src/features/soundSeekers/rounded/';
    const { createCampaignActor }=await import(dir+'campaignActing.js');
    const { createOutfits,OUTFITS }=await import(dir+'campaignOutfits.js');
    const { createTreehouse,FURNISHINGS }=await import(dir+'campaignTreehouse.js');
    const glb=await new GLTFLoader().loadAsync('/demos/sound-seekers/assets/characters/bouncy.glb');
    const hero=new T.Group(), scene=new T.Scene(), mixer=new T.AnimationMixer(glb.scene);
    hero.add(glb.scene);
    const actor=createCampaignActor(hero,'bouncy'), clothes=createOutfits(hero);
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(256,256);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.06;
    const key=new T.DirectionalLight(0xffedd9,2.46);
    key.position.set(-4,5,4);
    const rim=new T.DirectionalLight(0xffe1b3,1.64);
    rim.position.set(3,1,-4);
    scene.add(hero,key,rim,new T.HemisphereLight(0xfffaee,0xbba17b,2.02));
    const camera=new T.OrthographicCamera(-1,1,1,-1,.01,100);
    camera.position.z=10;
    const tiles=[];
    function shoot(y,size) {
      camera.position.y=y;
      camera.zoom=2/size;
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      tiles.push(renderer.domElement.toDataURL('image/png').split(',')[1]);
    }
    for(const {id} of OUTFITS) {
      clothes.wear(id);
      hero.rotation.y=.179;
      actor.update(0,{reduced:true});
      shoot(1.921,1.859);
    }
    clothes.dispose();
    hero.visible=false;
    // Get the exact final, assembled geometry including the fireplace flame.
    let room;
    const capture={getSize:p=>p.set(800,600),render:s=>{room=s;}};
    const home=createTreehouse({renderer:capture,hero,heroActor:actor,scene,mixer,
      settings:{furniture:FURNISHINGS.map(item=>item.id)}});
    home.render(0,false,true,true);
    for (const {id,name} of FURNISHINGS) {
      const item=new T.Group();
      const mesh=room.getObjectByName(name).clone();
      mesh.clear();
      item.add(mesh);
      if(id==='hearth') item.add(room.getObjectByName('Hearth flame').clone());
      if(id==='garden') {
        // Either planter represents the same matching pair.
        const lift=mesh.geometry.toNonIndexed();
        const attribute=lift.attributes.position;
        const crop=[];
        for(let i=0;i<attribute.count;i+=3) if(attribute.getX(i)<0 && attribute.getY(i)<3.35) crop.push(i,i+1,i+2);
        lift.setIndex(crop);
        mesh.geometry=lift.toNonIndexed();
        lift.dispose();
      }
      item.rotation.set(id==='rug'?.807:.222,-.281,0);
      const box=new T.Box3().setFromObject(item,true);
      const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
      item.position.copy(center).multiplyScalar(-1);
      scene.add(item);
      shoot(0,Math.max(size.x,size.y)*1.116);
      scene.remove(item);
    }
    home.dispose();
    actor.dispose();
    renderer.dispose();
    return tiles;
  });
  if(tiles.length!==15)throw Error('Wardrobe sheet requires five columns and three rows');
  const cell=112;
  const layers=await Promise.all(tiles.map(async(data,i)=>({
    input:await sharp(Buffer.from(data,'base64')).resize(cell,cell).png().toBuffer(),
    top:Math.floor(i/5)*cell,left:i%5*cell
  })));
  const sheet=await sharp({create:{width:cell*5,height:cell*3,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
    .composite(layers).webp({quality:89,alphaQuality:100,effort:6}).toBuffer();
  await writeFile(new URL('../../../src/features/soundSeekers/rounded/campaignWardrobe.webp',import.meta.url),sheet);
  console.log(tiles.length+' model thumbnails, '+sheet.length+' bytes');
} finally {
  await browser.close();
}
