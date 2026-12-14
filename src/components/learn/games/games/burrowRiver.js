// The simulation has already determined which cells are wet. This is a
// presentation of that result only, never a second water or edit authority.
export function riverLayout(wet) {
  const cells=new Set(wet.map(c=>c.x+':'+c.z));
  const has=(x,z)=>cells.has(x+':'+z);
  let end=0;
  while(has(5,end))end++;
  return {
    end, count:Math.min(3,Math.floor(end/3)),
    banks:wet.map(({x,z})=>[!has(x-1,z),!has(x+1,z),!has(x,z-1)&&z!==0,!has(x,z+1)&&z!==10].map(Number))
  };
}

// Swim upstream to the dam and turn back. Keeping to the wet centreline
// leaves every dry channel, planned foundation and planting bed untouched.
export function minnow(layout,i,time) {
  const phase=time*.48+i*2.0944;
  const x=.26*Math.sin(2*phase+.8*i);
  const z=(layout.end-1)*(.5+.47*Math.cos(phase))-5;
  const heading=Math.atan2(.52*Math.cos(2*phase+.8*i),-.47*(layout.end-1)*Math.sin(phase));
  return {x,z,heading,tail:.49*Math.sin(time*11+i)};
}

const fins=['#ff942e','#ffd675','#ff6946'];
export function drawRiver(ctx,p,layout,time) {
  ctx.save();
  ctx.lineWidth=Math.max(1,p.scale*.016);ctx.strokeStyle='rgba(240,250,255,.77)';
  for(let i=0;i<layout.end*2;i++){
    const z=-5.26+((time*.46+i*.5)%layout.end);
    const q=p.project(.24*Math.cos(i*32),-.247,z);
    ctx.beginPath();ctx.ellipse(q.x,q.y,.093*p.scale,.025*p.scale,0,.1,2.8);ctx.stroke();
  }
  for(let i=0;i<layout.count;i++){
    const {x,z,heading,tail}=minnow(layout,i,time);
    const a=p.project(x,-.24,z),b=p.project(x+Math.sin(heading),-.24,z+Math.cos(heading));
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));ctx.scale(p.scale,p.scale);
    ctx.fillStyle=fins[i];ctx.beginPath();ctx.ellipse(0,0,.16,.075,0,0,7);ctx.fill();
    ctx.save();ctx.translate(-.13,0);ctx.rotate(tail);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-.11,.085);ctx.lineTo(-.11,-.085);ctx.closePath();ctx.fill();ctx.restore();
    ctx.fillStyle='#382328';ctx.beginPath();ctx.arc(.085,-.014,.021,0,7);ctx.fill();ctx.restore();
  }
  ctx.restore();
}

export function animatedRiver(THREE,parent,batch,wet) {
  const layout=riverLayout(wet),clock={value:0};
  const banks=new THREE.InstancedBufferAttribute(new Float32Array(layout.banks.flat()),4);
  batch.geometry.setAttribute('shoreline',banks);
  batch.material.onBeforeCompile=shader=>{
    shader.uniforms.streamTime=clock;
    shader.vertexShader='attribute vec4 shoreline; varying vec4 banks; varying vec2 cellUV; varying vec2 riverXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      cellUV=position.xz+.5; banks=shoreline;
      riverXZ=(instanceMatrix*vec4(position,1.)).xz;`);
    shader.fragmentShader='uniform float streamTime; varying vec4 banks; varying vec2 cellUV; varying vec2 riverXZ;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec4 d=mix(vec4(1.),vec4(cellUV.x,1.-cellUV.x,cellUV.y,1.-cellUV.y),banks);
      float edgeDistance=min(min(d.x,d.y),min(d.z,d.w));
      vec2 p=riverXZ;
      float phase=p.y*12.-streamTime*3.+sin(2.*p.x+streamTime*.7)+sin(p.y*3.6);
      float wave=sin(phase)+.44*cos(p.x*8.+p.y*3.+streamTime)+.15*sin(2.*p.y-4.*p.x);
      float glint=smoothstep(1.19,1.46,wave)*smoothstep(.24,.7,sin(phase+.68));
      float edge=1.-smoothstep(.02,.31,edgeDistance);
      float foam=1.-smoothstep(.02,.059,edgeDistance+.015*wave);
      diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.29,.59,.82),vec3(.11,.85,.76),edge*.7);
      diffuseColor.rgb+=vec3(.51,.64,.68)*(.75*foam+.49*glint);
    `);
  };
  const fish=[];
  if(!layout.count)return time=>{clock.value=time;};
  const gold=new THREE.MeshStandardMaterial({color:'#ffe2aa',roughness:.42});
  const eye=new THREE.MeshBasicMaterial({color:'#372335'});
  const bodyGeometry=new THREE.SphereGeometry(1,9,6),tailGeometry=new THREE.ConeGeometry(.103,.14,5);
  for(let i=0;i<layout.count;i++){
    const node=new THREE.Group();parent.add(node);
    const paint=new THREE.MeshStandardMaterial({color:fins[i],roughness:.44});
    const body=new THREE.Mesh(bodyGeometry,paint);body.scale.set(.09,.046,.16);node.add(body);
    const band=new THREE.Mesh(bodyGeometry,gold);band.scale.set(.094,.049,.041);node.add(band);
    const tail=new THREE.Group();node.add(tail);tail.position.z=-.13;
    const fin=new THREE.Mesh(tailGeometry,paint);fin.rotation.x=Math.PI/2;fin.scale.z=.27;fin.position.z=-.062;tail.add(fin);
    const dot=new THREE.Mesh(bodyGeometry,eye);dot.scale.setScalar(.019);dot.position.set(.021,.035,.093);node.add(dot);
    fish.push({node,tail});
  }
  return time=>{
    clock.value=time;
    for(let i=0;i<fish.length;i++){
      const {x,z,heading,tail}=minnow(layout,i,time);
      fish[i].node.position.set(x,-.224,z);fish[i].node.rotation.y=heading;
      fish[i].tail.rotation.y=tail;
    }
  };
}
