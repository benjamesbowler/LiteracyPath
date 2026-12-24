import { craft, paint as c, releaseCraft } from './campaignCraft.js';

export const OUTFITS = Object.freeze([
  {id:'classic', name:'Red scarf', cost:0},
  {id:'sprout', name:'Meadow sprout', cost:1},
  {id:'ranger', name:'Forest ranger', cost:4},
  {id:'captain', name:'River captain', cost:10},
  {id:'alpine', name:'Snow explorer', cost:20},
  {id:'inventor', name:'Sky inventor', cost:40},
  {id:'starlight', name:'Star keeper', cost:85}
].map(Object.freeze));

const half = Math.PI/2;

function pack(id) {
  // The pack rests above the tail, with buckles and rolled field blanket
  // showing on the side visible from the follow camera.
  const { box, disc, oval, thread, finish }=craft();
  const flap = id==='ranger'? c.teal : c.berry;
  box(c.cocoa,0,.486,-.348,.51,.417,.253,.09);
  box(c.wood,0,.483,-.37,.46,.372,.246,.07);
  box(flap,0,.574,-.47,.473,.18,.081,.04);
  for (const side of [-1,1]) {
    const x=.144*side;
    box(c.cocoa,x,.492,-.508,.06,.18,.018,.008);
    box(c.gold,x,.513,-.52,.069,.049,.016,.007);
    box(c.ink,x,.514,-.53,.035,.018,.012,.004);
    thread(c.cocoa,.029,[[side*.188,.585,-.42],[side*.24,.664,-.223],[side*.264,.642,-.063],[side*.24,.6,.135]]);
    oval(c.honey,side*.286,.67,-.394,.025,.078,.078);
    disc(c.cocoa,x,.67,-.394,.093,.044,.093,0,0,half);
  }
  disc(c.cream,0,.67,-.394,.088,.559,.088,0,0,half);
  return finish('Explorer pack');
}

function headwear(id) {
  const { box, disc, oval, ring, thread, star, turned, finish } = craft();
  // Measured from the Blender Head pivot to the top of the forelock.
  // The inside rim overlaps the fleece above the eyebrows, clear of both ears.
  const y=.677;
  if (id==='sprout') {
    const leaf=(s,h,l,tint)=>{
      oval(tint,.16*s,h,0,l,.066,.102,0,-s*.21,s*.64);
      thread(c['leaf-deep'],.009,[[0,h-.08,.014],[.151*s,h,.087],[s*.264,h+.092,.075]]);
    };
    thread(c['leaf-deep'],.024,[[.035,.728,-.016],[.004,.89,0],[-.028,1.014,.02]]);
    leaf(-1,1.023,.217,c.leaf);
    leaf(1,.939,.184,c['leaf-bright']);
    for(let i=0;i<6;i++) oval(c.cream,.068*Math.sin(i*Math.PI/3),.816,.068*Math.cos(i*Math.PI/3),.054,.031,.054);
    oval(c.gold,0,.826,0,.055,.045,.055);
  } else if (id==='ranger') {
    turned(c.wood,0,y,.022,[[0,-.024],[.392,-.022],[.514,-.026],[.552,-.008],[.552,.009],[.509,.018],[.371,.029],[.349,.061],[.312,.229],[.299,.263],[.242,.279],[.085,.247],[0,.231]],.94);
    ring(c.cocoa,0,y,.022,.541,.014,.94,half);
    disc(c.teal,0,y+.071,.022,.366,.079,.347);
    star(c.gold,0,y+.101,.391,.083);
    oval(c.leaf,.283,y+.217,.233,.065,.176,.036,-.03,.7,-.59);
    thread(c.cream,.009,[[.221,.769,.292],[.3,.895,.263],[.357,.998,.197]]);
  } else if (id==='captain') {
    turned(c.cream,0,y,.038,[[0,-.012],[.374,0],[.416,.095],[.457,.169],[.45,.217],[.379,.259],[.225,.23],[0,.215]],.92);
    disc(c.denim,0,y+.052,.038,.389,.101,.407);
    oval(c.denim,0,y+.011,.329,.345,.039,.216,.085);
    ring(c.gold,0,y+.133,.44,.057,.011);
    disc(c.gold,0,y+.055,.442,.011,.124);
    thread(c.gold,.012,[[-.085,.781,.443],[0,.699,.455],[.085,.781,.443]]);
    for (const side of [-1,1]) thread(c.gold,.009,[[.14*side,.732,.418],[.256*side,.732,.344],[.357*side,.744,.218]]);
  } else if (id==='alpine') {
    turned(c.berry,0,y,.024,[[0,.001],[.382,0],[.394,.122],[.361,.218],[.223,.339],[.092,.376],[0,.379]],.95);
    ring(c.pool,0,.755,.024,.356,.078,.95,half);
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12;
      oval(c.teal,.418*Math.cos(a),.758,.024+.397*Math.sin(a),.019,.065,.019);
    }
    for(let i=0;i<16;i++) {
      const a=i*Math.PI/8;
      oval(c.cream,.35*Math.cos(a),.886,.024+.334*Math.sin(a),.024,.047,.024);
    }
    oval(c.cream,0,1.097,.024,.134,.128,.134);
    for(let i=0;i<9;i++) oval(c.cream,.092*Math.cos(i*.7),1.11+.019*Math.sin(i*2),.024+.09*Math.sin(i*.7),.06,.058,.06);
  } else if (id==='inventor') {
    turned(c.cocoa,0,y,.02,[[0,-.033],[.391,-.03],[.391,.122],[.355,.212],[.239,.303],[0,.341]],.95);
    ring(c.wood,0,y+.064,.02,.38,.035,.95,half);
    for(const side of [-1,1]) {
      const x=.163*side;
      disc(c.denim,x,.788,.401,.13,.07,.132,half,.245*side);
      ring(c.gold,x,.788,.441,.116,.026,1,0,.245*side);
      oval(c.pool,x,.788,.445,.102,.102,.035,0,.245*side);
      oval(c.cream,x-.027,.817,.474,.016,.038,.01,0,.245*side,-.73);
      for(let j=0;j<3;j++) oval(c.cream,side*(.385+.072*j),.743+.035*j,-.01,.131,.034,.066,0,0,side*.18);
    }
    box(c.honey,0,.799,.465,.098,.039,.038,.009);
  } else if (id==='starlight') {
    // Offset rings draw a curved tip on the tall felt cap.
    turned(c.violet,0,y,.016,[[0,-.019],[.387,-.019],[.49,.004],[.511,.035],[.38,.051],[.343,.114],[.302,.215],[.214,.373],[.124,.498],[0,.564]],.94);
    ring(c['lantern-lit'],0,y+.031,.016,.493,.018,.94,half);
    disc(c.denim,0,y+.11,.016,.375,.113,.337);
    star(c.gold,0,.811,.399,.124);
    for (let i=0;i<12;i++) {
      const a=i*Math.PI/6;
      oval(c.cream,.352*Math.sin(a),.777,.016+.352*Math.cos(a),.024,.024,.024);
    }
    oval(c.gold,0,1.244,.015,.072,.076,.072);
    for(const side of [-1,1]) star(c.cream,side*.153,.976,.231,.052,.33*side);
  }
  return finish('Bouncy headwear');
}

export function createOutfits(hero) {
  const head=hero.getObjectByName('Head'), chest=hero.getObjectByName('Body');
  let active='classic';
  const parts=[];
  function fit(anchor,part) {
    part.rotation.x=half;
    anchor.add(part);
    parts.push(part);
  }
  function clear() {
    parts.splice(0).forEach(releaseCraft);
  }
  function wear(id) {
    const next=OUTFITS.some(item=>item.id===id)?id:'classic';
    if (next===active) return;
    clear();
    active=next;
    if (active==='classic') return;
    fit(head,headwear(active));
    if (active==='ranger' || active==='alpine') fit(chest,pack(active));
  }
  return { wear, dispose() { clear(); active='classic'; } };
}
