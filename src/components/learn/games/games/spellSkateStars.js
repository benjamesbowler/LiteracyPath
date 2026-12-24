// The flat entry run sits clear of the bowl, ramps and rail furniture.
// These are optional paint marks. They never consume a spelling response.
export function skateRoute(journey) {
  const turn=journey?.returnJourney ? -1 : 1;
  const swing=[3.8,5.2,6.4][journey?.variation || 0];
  return [
    {x:0,z:18},
    {x:turn*swing,z:5},
    {x:-turn*swing,z:-11}
  ].map(p=>({...p,lit:false}));
}

export function rollOverStar(pads,player) {
  if(!player.onGround || player.grind>0 || player.stun>0 || Math.abs(player.speed)<1) return false;
  const pad=pads.find(p=>!p.lit && Math.hypot(player.pos.x-p.x,player.pos.z-p.z)<3);
  if(!pad)return false;
  pad.lit=true;
  return true;
}

function paintMark(world,lit){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d');
  const colour=lit ? '#ffca37' : {meadow:'#236fa8',dino:'#b55036',moonwood:'#7061b7'}[world];
  ctx.translate(96,96);
  for(const [radius,fill] of [[95,'#213554'],[90,'#fcfaf1'],[85,colour],[69,'#16304f'],[64,colour]]){
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();
  }
  ctx.save();
  for(let i=0;i<24;i++){
    ctx.rotate(Math.PI/12);
    ctx.fillStyle='#fff8d6';ctx.fillRect(-2,72,4,10);
  }
  ctx.restore();
  if(lit){
    ctx.lineCap='round';ctx.lineWidth=15;ctx.strokeStyle='#193457';
    ctx.beginPath();ctx.moveTo(-35,1);ctx.lineTo(-9,25);ctx.lineTo(35,-23);ctx.stroke();
  }else{
    ctx.beginPath();
    for(let i=0;i<10;i++){
      const r=i%2 ? 27 : 57;
      ctx.lineTo(Math.sin(i*Math.PI/5)*r,-Math.cos(i*Math.PI/5)*r);
    }
    ctx.closePath();ctx.fillStyle='#ffde74';ctx.fill();
    ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='#fff9ef';ctx.stroke();
  }
  return canvas;
}

export function skateStarPaint(THREE,root,world,pads) {
  const stamps=[paintMark(world,false),paintMark(world,true)];
  const tiles=pads.map((pad,i)=>{
    const material=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(6,6),material);
    mesh.rotation.x=-Math.PI/2;
    mesh.position.set(pad.x,.07,pad.z);
    mesh.name='Park star '+(i+1);
    mesh.material.map=new THREE.CanvasTexture(stamps[0]);
    mesh.material.map.colorSpace=THREE.SRGBColorSpace;
    root.add(mesh);
    return mesh;
  });
  const point=new THREE.Vector3();
  return {
    update(){
      for(const [i,pad] of pads.entries()){
        const map=tiles[i].material.map;
        const stamp=stamps[Number(pad.lit)];
        if(map.image!==stamp){map.image=stamp;map.needsUpdate=true;}
      }
    },
    // In recovery mode retain the same world positions and camera. Keep the
    // paint behind the skater by withholding near and obscured decals.
    canvas(camera,renderer,player) {
      const ctx=renderer.context;
      if (!ctx)return;
      const {width,height}=renderer.domElement;
      const project=(x,y,z)=>{
        point.set(x,y,z).project(camera);
        return {x:(1+point.x)*width/2,y:(1-point.y)*height/2,z:point.z};
      };
      const foot=project(player.pos.x,player.air,player.pos.z);
      for(const pad of pads){
        const p=project(pad.x,.07,pad.z);
        if(p.z<=-1 || p.z>=1 || p.x<0 || p.x>width || p.y>height || p.y<height*.25)continue;
        const d=Math.hypot(camera.position.x-pad.x,camera.position.z-pad.z);
        if(d>46)continue;
        const r=height*1.5/(Math.tan(camera.fov*Math.PI/360)*Math.hypot(d,camera.position.y));
        if(Math.abs(foot.x-p.x)<r*1.8 && p.y<foot.y+r*.65)continue;
        const ry=r*Math.max(.17,Math.min(.9,camera.position.y/Math.hypot(d,camera.position.y)));
        ctx.drawImage(stamps[Number(pad.lit)],p.x-r,p.y-ry,r*2,ry*2);
      }
    }
  };
}
