import { craft, paint } from './campaignCraft.js';
import { CAMPAIGN_WORLD_THEMES, campaignTerrainHeight } from './campaignWorldLayouts.js';

// The west entrance faces the root lantern. The east exit clears both the
// Hollow Tree trunk and the wash stand. The open deck is wide enough for
// Bouncy or a travelling Pal, with the banks protected by solid root rails.
const deck=Object.freeze({x:-9.7,z:-14.18,halfLength:2.64,halfWidth:1.58});
const {x,z,halfLength,halfWidth}=deck;
function rise(u) {
  return .047+.41*(1-(u/halfLength)**2);
}

export function addRootCrossing(layout,state,obstacles) {
  if(layout.stageId!=='meadow-01'||!state.props.some(p=>p.kind==='mat'&&p.installed)) return null;
  for(const side of [-1,1]){
    for(let i=-4;i<=4;i++) {
      obstacles.push({kind:'root',x:x+i*.54,z:z+side*halfWidth,r:i===-side?.367:i===0?.445:.283});
    }
  }
  return deck;
}

export function rootBridgeHeight(layout,px,pz) {
  if(Math.abs(px-x)>halfLength||Math.abs(pz-z)>halfWidth) return 0;
  return campaignTerrainHeight(layout,x,z)+rise(px-x);
}

// The same parabola pitches each sawn board and carries the actors across.
// Build once per earned crossing and keep it all in one vertex-painted draw.
export function createRootBridge(layout,resources) {
  const mat=CAMPAIGN_WORLD_THEMES.meadow;
  const model=craft();
  const {oval,box,thread,disc,ring}=model;
  const pitch=2*halfLength/16;
  for(let i=0;i<16;i++){
    const u=(i-7.5)*pitch;
    const h=rise(u);
    const slope=Math.atan((rise(u+.05)-rise(u-.05))/.1);
    box([paint.honey,mat.wood,paint.honey,paint.copper][i%4],u,h-.073,0,pitch-.006,.146,3.24+.046*Math.sin(i*3.7),.036,0,0,slope);
    for(const side of [-1,1])disc(paint.cocoa,u,h+.005,side*1.23,.028,.016);
  }
  for(const side of [-1,1]){
    const w=side*halfWidth;
    for(const u of [-2.17,2.17]) {
      disc(paint.cocoa,u,.392,w,.13,.95,.104);
      oval(paint.honey,u,.91,w,.136,.136,.136);
      ring(mat.cream,u,.745,w,.117,.022,1,Math.PI/2);
    }
    const branches=[-2.18,-1.43,-.71,0,.71,1.43,2.18];
    thread(mat.wood,.188,branches.map(u=>[u,rise(u)-.156,w]));
    thread(paint.cocoa,.066,branches.map(u=>[u,rise(u)+.521,w+.029*Math.sin(u*2)]));
    thread(mat.cream,.032,branches.map(u=>[u,rise(u)+.314,w-.042*Math.sin(u*2)]));
    oval(paint.cocoa,-.19*side,.269,w,.469,.649,.448);
    oval(mat.blades[0],.12,.392,w+side*.212,.409,.306,.283);
  }
  // Roots twist over the path. The top stays clear of the walking and
  // springing silhouettes. Thin climbers follow separate paths into the crown.
  // Lean the two roots outwards in the view from the lane, opening a
  // sightline to the walker in the centre of the span.
  const arch=(color,radius,points)=>thread(color,radius,points.map(([u,h,w])=>[u-.204*w,h,w]));
  arch(paint.cocoa,.33,[[0,.12,-1.59],[.067,1.43,-1.6],[-.095,2.98,-1.71],[.12,4.075,-1.19],[.28,4.469,0],[0,3.991,1.33],[-.145,2.674,1.612],[.09,1.097,1.657],[0,.08,1.59]]);
  arch(mat.wood,.181,[[.25,.1,1.57],[-.36,1.168,1.6],[.175,2.31,1.671],[-.298,3.39,1.536],[-.1,4.4,.78],[.28,4.68,-.516],[.31,3.96,-1.46],[.28,2.36,-1.72],[-.29,1.4,-1.53],[.12,0,-1.551]]);
  arch(mat.blades[2],.076,[[-.25,.19,-1.69],[-.35,1.19,-1.51],[.28,2.39,-1.464],[-.3,3.43,-1.401],[-.153,4.236,-.665],[.223,4.89,-.29]]);
  for(let i=0;i<14;i++){
    const a=(i+.5)*Math.PI/14;
    const b=Math.sin(a),v=Math.cos(a);
    const u=.52*Math.sin(i*2.43)-.26*v;
    oval(mat.blades[i%4],u,3.934+b*.884,1.55*v,.452,.243,.374,0,-a,.343*Math.cos(i*3.9));
    if(i%3===0) {
      oval(mat.petals[i%4],u-.19,3.794+b*.865,1.63*v,.155,.135,.148);
      oval(mat.pollen,u-.27,3.763+b*.852,1.72*v,.062,.062,.062);
    }
  }
  for(let i=0;i<9;i++) {
    const a=i*1.72;
    oval(mat.blades[i%4],-.322+.312*Math.cos(a),.58+i*.331,1.582+.296*Math.sin(a),.232,.101,.112,.28,a,.59);
  }
  disc(paint.honey,.16,4.1,0,.025,.33);
  ring(paint.honey,.16,3.856,0,.176,.046,1,0,Math.PI/2);
  oval(mat.pollen,.16,3.856,0,.108,.116,.12);
  const bridge=model.finish('Hollow Tree • root crossing');
  bridge.position.set(x,campaignTerrainHeight(layout,x,z),z);
  bridge.castShadow=bridge.receiveShadow=true;
  resources.remember(bridge);
  return bridge;
}
