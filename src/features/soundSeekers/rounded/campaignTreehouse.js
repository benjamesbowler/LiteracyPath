import {
  Color, DirectionalLight, Group, HemisphereLight, Mesh,
  PerspectiveCamera, PlaneGeometry, PointLight, Scene, ShaderMaterial, Vector2
} from 'three';
import { craft, paint as c, releaseCraft } from './campaignCraft.js';

export const FURNISHINGS = Object.freeze([
  {id:'hearth',name:'Fireplace',cost:0},
  {id:'rug',name:'Braided rug',cost:0},
  {id:'library',name:'Story shelf',cost:3},
  {id:'cushions',name:'Reading nook',cost:6},
  {id:'globe',name:'Little globe',cost:14},
  {id:'music',name:'Record player',cost:24},
  {id:'telescope',name:'Telescope',cost:48},
  {id:'garden',name:'Hanging garden',cost:75}
].map(Object.freeze));

const half = Math.PI/2;
const shelves=[c.teal,c.berry,c.cream,c.honey,c.violet,c.leaf,c.denim];

// The room is an open tree platform. Slung beams frame the distant hillside,
// and a wash of warm light comes through the side of the canopy.
function platform() {
  const { box, oval, disc, ring, thread, star, finish }=craft();
  const grain=[c.honey,c['wood-light'],c.wood,c['wood-light'],c.wood];
  for (let i=0;i<24;i++) {
    const z=-3.25+i*.51;
    box(grain[i%5],0,-.096,z,24,.19,.505,.016);
    const x=3.6*Math.sin(i*2.87);
    box(c.cocoa,x,-.003,z,.018,.009,.498,.002);
    for (const side of [-1,1]) disc(c.cocoa,x+side*.064,.002,z,.014,.006);
    if(i%3===1) {
      const knot=-x*.87;
      ring(c.wood,knot,.006,z,.235,.012,.28,half);
      oval(c.cocoa,knot-.06,.005,z,.068,.008,.029);
      thread(c.wood,.008,[[knot-.75,.005,z-.083],[knot-.12,.005,z-.142],[knot+.67,.005,z-.108]]);
    }
  }
  // Rail, balusters, two branching support trunks and a curving canopy.
  for (let i=-14;i<=14;i++) {
    const x=i*.543;
    box(i%2?c.cocoa:c['wood-deep'],x,.606,-2.788,.54,1.212,.186,.027);
    box(c.wood,x,.666,-2.685,.428,.796,.071,.037);
  }
  box(c['wood-deep'],0,1.201,-2.77,14,.202,.52,.073);
  box(c['wood-light'],0,1.294,-2.77,14,.064,.495,.031);
  box(c.cocoa,0,.158,-2.63,14,.252,.328,.045);
  for (const sign of [-1,1]) {
    const x=sign*3.831;
    for(let i=0;i<9;i++) {
      box(i%2?c.wood:c['wood-light'],x+sign*.104,.29+i*.563,-.34,.36,.562,5.03,.063);
    }
    for (let i=0;i<4;i++) {
      thread(i%2?c.cocoa:c['wood-deep'],.254,[
        [x+sign*.13,0,-2.05+i*.092],[x,.73,-2.1+i*.092],
        [x+.092*sign,2.94,-2.17+i*.092],[sign*(2.81+i*.29),4.3,-2.064],
        [sign*(1.3+i*.771),5.836-i*.277,-1.96]
      ]);
    }
    thread(c.wood,.07,[[x-sign*.07,2.07,-1.68],[sign*3.055,3.61,-1.61],[sign*1.831,4.865,-1.615]]);
    for (let i=0;i<5;i++) {
      box(i%2?c.wood:c['wood-deep'],sign*2.095,5.71,-1.959+i*.864,4.93,.19,.86,.043,0,0,-sign*.35);
    }
    for (let i=0;i<3;i++) {
      box(c.cocoa,sign*2.16,5.456,-1.827+i*1.614,4.93,.29,.276,.065,0,0,-sign*.35);
    }
    // Suspended lanterns on either side of the silhouette.
    const lx=2.25*sign, ly=sign>0?3.55:3.78;
    disc(c.ink,lx,(ly+5.68)/2,-1.332,.019,5.68-ly);
    disc(c['lantern-lit'],lx,ly,-1.332,.182,.316,.215);
    disc(c.cocoa,lx,ly-.18,-1.332,.188,.066,.219);
    disc(c.teal,lx,ly+.21,-1.332,.291,.162,.084);
    for(const side of [-1,1]) disc(c.wood,lx+side*.127,ly,-1.177,.017,.334);
    oval(c.cream,lx-.061,ly,-1.136,.042,.119,.031);
  }
  thread(c.ink,.017,[[-3.52,4.22,-1.492],[-1.9,3.888,-1.45],[0,3.789,-1.434],[1.9,3.888,-1.45],[3.52,4.22,-1.492]]);
  for (let i=-6;i<=6;i++) {
    const x=.498*i,y=3.757+.032*x*x;
    const tint=[c.gold,c.cream,c.berry,c.pool][(i+6)%4];
    if (i%3===0) star(tint,x,y-.061,-1.429,.123,.12*i);
    else oval(tint,x,y-.061,-1.427,.068,.103,.069);
  }
  return finish('Honey oak treehouse');
}

function orchard() {
  const {oval,thread,finish}=craft();
  for(let i=-8;i<=8;i++) {
    const x=i*1.28, z=-9+Math.sin(i);
    oval(i%2?c.pool:c.cloud,x,-.421,z,2.195,1.72+.514*Math.sin(i*2.81),.892);
    oval(c['leaf-bright'],x,-.632,z+2,1.59,1.578+.361*Math.sin(i*1.7),1.51);
    if(i%3===0) {
      const y=1.44+.32*Math.sin(i+2.9);
      for (let j=-2;j<=2;j++) oval(c.paper,x+.491*j-.734,y-.084*j*j+.074*Math.sin(j*4),-12,.642,.342-.047*j*j,.41);
    }
  }
  for(const side of [-1,1]) {
    for(let i=0;i<4;i++) {
      const x=side*(2.28+i*.694);
      thread(c.cocoa,.135,[[x,-1,-5.59],[x-.172*side,.829,-5.69],[x+.071,2.212,-5.66]]);
      for(let j=0;j<4;j++) {
        oval([c.leaf,c['leaf-deep'],c['leaf-bright'],c.leaf][(i+j)%4],x+.44*Math.cos(j*2),1.016+.342*j,-5.707+.27*Math.sin(j*4),.793,.91,.787);
      }
    }
    for(let i=0;i<4;i++) {
      const x=side*(1.933+i*.504);
      const y=1.947+.256*Math.cos(i*1.881+.58*side);
      for(let j=0;j<4;j++) {
        const a=j*1.593+side*.337+i*2.913;
        const tint=j===1 ? c['leaf-bright'] : j===3 ? c['leaf-deep'] : c.leaf;
        oval(tint,x+.332*Math.cos(a),y+.28*Math.sin(a),-4.776+.17*Math.sin(a),.384,.412,.367);
      }
      const px=x+.067*Math.cos(i*7.8),py=y-.197+.207*Math.sin(i*5.72);
      oval(c.berry,px,py,-4.176,.133,.153,.135);
      oval(c['heart-pale'],px-.037,py+.049,-4.053,.031,.038,.024);
      oval(c['leaf-deep'],px+.063,py+.15,-4.161,.088,.034,.044,0,0,.53);
    }
    for(let i=0;i<6;i++) {
      const x=side*(.57+i*.528),y=5.196-.229*i+.153*Math.sin(i+side);
      oval(i%2?c.leaf:c['leaf-deep'],x,y,-4.15+.371*Math.sin(side*i),1.094,.921,.735);
      oval(c.leaf,x-.177,y-.362,-3.73,.574,.42,.49);
      oval(c['leaf-bright'],x+.122,y-.391,-3.708,.418,.398,.373);
    }
  }
  return finish('Canopy and distant hills');
}

function hearth(t) {
  const {box,disc,oval,thread}=t;
  const x=-2.552,z=-1.447;
  box(c.cocoa,x,.731,z,1.613,1.462,.853,.119);
  box(c.ink,x,.541,z+.438,1.101,1.056,.112,.086);
  box(c['stone-deep'],x,.111,z+.29,1.899,.223,1.189,.086);
  for(const sign of [-1,1]) for(let j=0;j<4;j++) {
    box(j%2?c.honey:c['wood-light'],x+.628*sign,.318+j*.28,z+.468,.375,.266,.299,.042);
  }
  for(let i=0;i<3;i++) box(i%2?c['wood-light']:c.honey,x+(i-1)*.408,1.154,z+.473,.393,.31,.291,.046);
  box(c.cocoa,x,1.395,z+.095,1.829,.169,1.236,.059);
  box(c.wood,x,1.49,z+.095,1.871,.078,1.251,.035);
  box(c['wood-deep'],x,2.333,z-.082,.779,1.668,.579,.121);
  disc(c.cocoa,x,2.419,z+.222,.392,.161,.392,half);
  disc(c.cream,x,2.419,z+.319,.335,.09,.335,half);
  thread(c.cocoa,.023,[[x-.16,2.492,z+.379],[x,2.419,z+.379],[x+.073,2.665,z+.379]]);
  oval(c.gold,x,2.419,z+.406,.045,.045,.032);
  for (let j=0;j<12;j++) {
    const a=j*Math.PI/6;
    oval(c.cocoa,x+.291*Math.cos(a),2.419+.291*Math.sin(a),z+.362,.019,.019,.018);
  }
  disc(c.cocoa,x,4.27,z-.082,.298,2.625);
  for(let j=0;j<3;j++) disc(c['wood-deep'],x,3.291+j*.792,z-.082,.319,.078);
  for(const sign of [-1,1]) {
    disc(c.wood,x,.337,z+.641,.095,.832,.102,0,.189*sign,half+sign*.141);
    disc(c.cream,x+sign*.507,1.696,z+.456,.073,.345);
    oval(c.gold,x+sign*.507,1.911,z+.456,.039,.091,.042);
    thread(c.wood,.029,[[x+.43*sign,1.512,z+.307],[x+.158*sign,1.617,z+.312],[x+.066*sign,1.654,z+.316]]);
  }
}
function rug({disc,ring,oval}) {
  disc(c.berry,0,.019,.448,1.731,.031);
  for (const [radius,color,thread] of [[1.714,c.cocoa,.04],[1.621,c.cream,.041],[1.531,c.honey,.027],[1.371,c.cream,.051]]) {
    ring(color,0,.037,.448,radius,thread,1,half);
  }
  disc(c.teal,0,.042,.448,1.33,.022);
  ring(c.pool,0,.06,.448,.858,.015,1,half);
  for(let j=0;j<32;j++) {
    const a=j*Math.PI/16;
    oval(c.honey,1.124*Math.cos(a),.061,.448+1.124*Math.sin(a),.13,.014,.048,0,-a+.4);
  }
}
function library({box}) {
  const x=2.495,z=-1.668;
  for(const s of [-1,1]) box(c.cocoa,x+.761*s,1.026,z,.134,2.04,.66,.051);
  for(let row=0;row<=3;row++) {
    const y=.127+row*.61;
    box(c.wood,x,y,z,1.74,.131,.731,.045);
    if(row===3) break;
    for(let i=0;i<7;i++) {
      const h=.36+.124*Math.cos(i*1.38+row)**2,bx=x-.583+i*.191;
      box(shelves[(i+row*2)%7],bx,y+.066+h/2,z,.171,h,.548,.032);
      for(const dy of [.139,h-.015]) box(c.gold,bx,y+dy,z+.278,.146,.026,.017,.008);
    }
  }
}

function cushions({box,oval}) {
  for(const i of [-1,1]) {
    const x=2.47+i*.091;
    box(i>0?c.berry:c.honey,x,.414+i*.199,.049,.922,.468,.932,.213,0,.187*i,.113*i);
    oval(c.cream,x,.638+i*.199,.049,.067,.039,.065);
  }
  box(c.pool,2.562,.871,-.418,1.06,.82,.326,.126,-.286,.087,.151);
  for(let j=-1;j<=1;j++) oval(c.teal,2.595+.228*j,.89+j*.037,-.237,.046,.047,.023);
}

function globe({disc,ring,oval}) {
  const x=-2.801,z=1.512;
  disc(c.cocoa,x,.081,z,.324,.151,.29);
  disc(c.wood,x,.274,z,.076,.342,.125);
  ring(c.gold,x,.765,z,.49,.027,1,0,.107,.328);
  oval(c.water,x,.765,z,.437,.437,.437);
  oval(c['leaf-bright'],x-.148,.928,z+.29,.241,.15,.101,-.348,-.553,-.352);
  oval(c.leaf,x+.2,.737,z+.313,.131,.208,.081,.043,.571,.413);
  oval(c.cream,x,.765+.406,z,.178,.036,.166);
}

function music({box,disc,ring,thread,turned}) {
  const x=-1.284,z=-1.583;
  box(c['wood-deep'],x,.298,z,.762,.557,.634,.081);
  box(c.wood,x,.604,z,.844,.119,.732,.043);
  disc(c.ink,x,.672,z,.285,.047);
  disc(c.berry,x,.702,z,.119,.021);
  ring(c.gold,x,.289,z+.332,.133,.02);
  thread(c.gold,.064,[[x-.241,.522,z-.085],[x-.403,.898,z-.187],[x-.296,1.126,z-.182],[x-.179,1.176,z-.161]]);
  turned(c.gold,x-.176,1.167,z-.148,[[0,0],[.084,.006],[.107,.191],[.167,.322],[.308,.461],[.382,.505],[.391,.545],[.323,.546],[.293,.501],[.129,.391],[.041,.145],[0,.069]],1,.66,0,-.626);
}

function telescope({disc,ring,thread,oval}) {
  const x=1.966,z=1.612;
  for(let i=0;i<3;i++) {
    const a=i*Math.PI*2/3;
    const foot=[x+.361*Math.cos(a),.033,z+.357*Math.sin(a)];
    thread(c.cocoa,.045,[foot,[x,.803,z]]);
    oval(c.gold,...foot,.057,.061,.057);
  }
  disc(c.gold,x,.82,z,.102,.217,.073);
  oval(c.cocoa,x,.898,z,.109,.11,.093);
  for(const [d,r,len,color] of [[-.379,.07,.342,c.cocoa],[0,.124,.52,c.gold],[.391,.161,.36,c.denim]]) {
    disc(color,x-d*.835,.969+d*.55,z,r,len,r,0,0,.99);
  }
  ring(c.honey,x-.494,1.295,z,.162,.032,1,0,-half,-.581);
}

function garden({disc,thread,oval}) {
  for (const side of [-1,1]) {
    const x=side*3.018,z=-.81;
    for (const sign of [-1,1]) thread(c.cocoa,.018,[[x,4.603,z],[x+sign*.252,2.954,z],[x+sign*.198,2.506,z]]);
    disc(c.berry,x,2.611,z,.176,.358,.277);
    disc(c.honey,x,2.791,z,.298,.093);
    for(let i=-3;i<=3;i++) {
      const length=.463+.083*Math.cos(4*i);
      oval(i%2?c.leaf:c['leaf-bright'],x+i*.107,2.996-.036*Math.abs(i),z+.101*Math.sin(i),.106,length*.671,.072,.52,0,-i*.533);
    }
    for(let j=0;j<4;j++) oval(c['leaf-deep'],x-.158*side,2.828-j*.149,z+.283,.068,.125,.053,0,0,.544*Math.cos(j*3));
  }
}
const builders = { hearth, rug, library, cushions, globe, music, telescope, garden };

function fire() {
  const {turned,finish}=craft();
  for(let j=-1;j<=1;j++) {
    turned(c.copper,j*.154,.023,0,[[0,0],[.091,.008],[.149,.162],[.091,.276],[.044,.314],[0,.457]],.69,.011,.24,-j*.344);
    turned(c.gold,j*.126,.011,.052,[[0,0],[.119,.046],[.104,.141],[.024,.277],[0,.363]],.76,.03,.253,-j*.469);
  }
  turned(c['lantern-lit'],0,.021,.101,[[0,0],[.083,.021],[.121,.148],[.097,.189],[0,.324]],.63,.025,0,.244);
  const mesh=finish('Hearth flame');
  mesh.material.emissive.set(c.copper);
  mesh.material.emissiveIntensity=.825;
  mesh.position.set(-2.552,.406,-.828);
  return mesh;
}

function floorShade(x,z,width,depth) {
  const material=new ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:'varying vec2 coord; void main(){coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 coord; void main(){float a = max(0.,1.-dot(coord,coord));gl_FragColor=vec4(.064,.029,.012,.57*a*a);}'
  });
  const shade=new Mesh(new PlaneGeometry(width,depth),material);
  shade.position.set(x,.064,z);
  shade.rotation.x=-half;
  return shade;
}

const shadows={
  hearth:[-2.51,-1.17,3.2,2.52], library:[2.5,-1.48,3,2.41],
  cushions:[2.46,.03,2.86,2], music:[-1.284,-1.583,1.54,1.34], globe:[-2.801,1.512,1.66,1.06],
  telescope:[1.966,1.612,1.42,1.62]
};

export function createTreehouse({renderer,hero,heroActor,scene,settings,mixer}) {
  const house=new Scene(), chamber=new Group(), camera=new PerspectiveCamera(42,1,.1,55);
  const size=new Vector2(), origin=hero.parent || scene;
  const {position,quaternion,scale}=hero;
  const before={position:position.clone(),rotation:quaternion.clone(),scale:scale.clone()};
  const turn=hero.children[0]?.rotation.y;
  const oldRate=mixer.timeScale;
  mixer.timeScale=1;
  if (hero.children[0]) hero.children[0].rotation.y=0;
  hero.scale.setScalar(1.25);
  hero.position.set(0,.068,.461);
  hero.rotation.set(0,-.29,0);
  camera.position.set(.62,5.172,11.971);
  camera.lookAt(0,1.643,0);
  house.background=new Color(c['room-sky-top']);
  const key=new DirectionalLight(c.cream,2.34);
  key.position.set(-4,6.7,5.4);
  const rim=new DirectionalLight(c['lantern-lit'],1.55);
  rim.position.set(3,4,-3);
  const glow=new PointLight(c['gold-deep'],2.41,3.7,1.6);
  glow.position.set(-2.552,.884,-.339);
  house.add(hero,chamber,key,rim,glow,new HemisphereLight(c['room-sky-bottom'],c.wood,1.963));
  const heroShadow=floorShade(0,.46,2.333,1.476);
  chamber.add(platform(),orchard(),heroShadow,floorShade(0,-2.316,12,3.928));
  const flame=fire();
  chamber.add(flame);
  const placed = new Map();
  let clock=0, last=0, redraw=true, outfit, preview=0, disposed=false;
  function configure(next={}) {
    if (disposed) return;
    if (next.outfit !== outfit) {
      preview=outfit===undefined ? 0 : 2.7;
      outfit=next.outfit;
    }
    const selected=new Set(next.furniture||[]);
    for (const {id,name} of FURNISHINGS) {
      let item=placed.get(id);
      if (!item && selected.has(id)) {
        const t=craft();
        builders[id](t);
        item=t.finish(name);
        if(id==='music'){
          item.scale.setScalar(.824);
          item.position.set(-.223,0,-.271);
        }
        if(shadows[id])item.add(floorShade(...shadows[id]));
        chamber.add(item);
        placed.set(id,item);
      }
      if(item) item.visible=selected.has(id);
    }
    glow.visible=flame.visible=selected.has('hearth');
    hero.position.y=selected.has('rug') ? .054 : .002;
    heroShadow.position.y=hero.position.y+.002;
    redraw=true;
  }
  configure(settings);
  function render(now,paused=false,reduced=false,dirty=false) {
    if(disposed) return;
    const dt=paused || reduced || !last ? 0 : Math.min(.1,Math.max(0,(now-last)/1000));
    last=now;
    renderer.getSize(size);
    const {x:w,y:h}=size;
    if(w<=0 || h<=0) return;
    if((paused || reduced) && !redraw && !dirty && camera.userData.width===w && camera.userData.height===h) return;
    if(camera.userData.width!==w || camera.userData.height!==h) {
      const portrait=w<=h;
      const vw=w*(portrait ? 1 : h<=480 ? .605 : .658);
      const vh=portrait ? Math.max(h*.61,h-234) : h;
      const unit=Math.max(7.095/vw,5.35/vh);
      camera.fov=360/Math.PI*Math.atan(vh*unit/24.97);
      camera.setViewOffset(vw,vh,0,0,w,h);
      camera.updateProjectionMatrix();
      camera.userData.width=w;
      camera.userData.height=h;
    }
    clock+=dt;
    preview=reduced ? 0 : Math.max(0,preview-dt);
    const show=preview/2.7;
    const angle=show*show*(3-2*show);
    hero.rotation.y=-.29-2*Math.PI*angle+(reduced?0:.19*Math.sin(clock*1.06));
    if(dt) mixer.update(dt);
    heroActor.update(dt,{gaze:-.42*Math.sin(hero.rotation.y),welcome:preview>.01&&preview<.55,paused,reduced,atHome:true});
    flame.scale.y=reduced?1:1+.08*Math.sin(10*clock)+.048*Math.cos(16.19*clock);
    glow.intensity=2.41*flame.scale.y;
    renderer.render(house,camera);
    redraw=false;
  }
  function dispose() {
    if (disposed) return;
    disposed=true;
    origin.add(hero);
    position.copy(before.position);
    quaternion.copy(before.rotation);
    scale.copy(before.scale);
    if (hero.children[0]) hero.children[0].rotation.y=turn;
    mixer.timeScale=oldRate;
    releaseCraft(chamber);
    house.clear();
  }
  return { render, dispose, configure };
}
