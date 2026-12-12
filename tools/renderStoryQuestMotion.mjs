// Render original story inserts. No content service, fonts or runtime dependencies.
// node tools/renderStoryQuestMotion.mjs [shot ...]  (requires FFmpeg and sharp)
import sharp from "sharp";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";

const ink="#221e44", purple="#b469ee", honey="#ffca5f", cream="#fff2bf", leaf="#84d45d", green="#349563";
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tau=2*PI;
const unit=t=>Math.max(0,Math.min(1,t));
const ease=t=>.5-.5*cos(unit(t)*PI);
const lerp=(a,b,t)=>a+(b-a)*t;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const at=(x,y,art,angle=0,sx=1,sy=sx)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})">${art}</g>`;
const oval=(x,y,w,h,color,stroke=ink,line=5)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}" stroke="${stroke}" stroke-width="${line}"/>`;
const dot=(x,y,r,c)=>oval(x,y,r,r,c,"none");
const path=(d,c="none",s=ink,w=5)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,r,c,stroke=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="5"/>`;
const glow=(x,y,r)=>dot(x,y,r,"url(#glow)");
const shadow=(x,y,w)=>oval(x,y,w,w*.13,"#1e1b4566","none");
const star=(x,y,r,c=cream)=>at(x,y,path("M0 -1 Q.1 -.1 .8 0 Q.1 .1 0 1 Q-.1 .1 -.8 0 Q-.1 -.1 0 -1",c,"none"),0,r);
const flash=(x,y,t,r=80)=>t<=0||t>=1?"":repeat(5,i=>at(x,y,path(`M0 ${-r*(.25+t)}v${-r*.42*sin(PI*t)}`,"none",cream,8*sin(PI*t)),i*38-76));
const sprig=(x,y,a,s,c)=>at(x,y,path("M0 0Q-69 -40 0 -116 Q67 -44 0 0Z",c)+path("M0 0Q-7 -33 0 -80","none","#275d51",4)+path("M-13 -64Q-4 -54 0 -44","none","#275d51",3),a,s);
const light=(x,y,w,h)=>oval(x,y,w,h,"#fff8d498","none");
const water=(x,y,t,w=180)=>t<0||t>1?"":repeat(2,i=>oval(x,y,w*ease(t)*(.7+.3*i),w*.18*ease(t)*(.7+.3*i),"none","#b1fbff",6*(1-t)));
const drop=(x,y,r,c="#65ddfd")=>at(x,y,path("M0 -30Q-6 -18 -13 -8C-35 32 35 32 13 -8Z",c,ink,3)+light(-6,4,4,7),0,r);
function splashes(x,y,t,c,n=6,w=180,h=130){
  return t<0||t>1?"":repeat(n,i=>{
    const dx=w*(.35+.65*i/n)*(i%2?1:-1);
    const dy=-4*t*(1-t)*h*(.45+.55*(i*3%5)/5);
    return at(x+dx*t,y+dy,drop(0,0,(1-.8*t)*.7,c),Math.atan2(dx,4*h*(1-2*t))*180/PI);
  });
}
function backdrop(night){
 const palette=night?["#152356","#354c8f","#29627d","#175164","#3b8474","#19434b"]:["#74d9f1","#fdf1ac","#96cc7f","#579e6c","#c5de6d","#5f9f54"];
 const [top,bottom,fog,trees,ground,lawn]=palette;
 return `<defs><linearGradient id="air" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
 <linearGradient id="field" x2=".3" y2="1"><stop stop-color="${lawn}"/><stop offset="1" stop-color="${ground}"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="#fff098" stop-opacity=".88"/><stop offset="1" stop-color="#ffc349" stop-opacity="0"/></radialGradient></defs>`
 +rect(-4,-4,968,548,0,"url(#air)","none")
 +(night?repeat(41,i=>star(i*213%953,i*173%234,2+i%5)):"")
 +repeat(20,i=>oval(55*i-34,300,75,110+75*cos(i*8),fog,"none"))
 +repeat(28,i=>oval(41*i-60,345,60,100+58*sin(i*13),trees,"none"))
 +path("M-20 341Q230 295 506 335T980 320V560H-20Z","url(#field)","none")
 +repeat(60,i=>oval(i*311%967,351+i*53%186,5+(i*23%11),2+i%3,"#efffbd37","none"))
 +repeat(12,i=>sprig(i%2?968:-8,536-41*(i%6),i%2?-54:54,.78+i%5*.14,i%3?trees:lawn))
 +repeat(12,i=>dot(34+i*79,232+62*sin(67*i),4+i%4,"#fff4b6a2"));
}

function foot(x,y,direction=1,angle=0){
 return at(x,y,path("M-13 -54Q-19 -30 -19 -17 Q-24 2 2 0H32 C59 0 47 -26 15 -29L18 -54Z",purple)+path("M-8 -37L-9 -21","none","#e9b3ff",5)+light(22,-18,9,4),angle,direction,1);
}
function pot(x,y,s,k,t,angle=0,feet=true){
 const plant=k===0?sprig(0,-127,-66+9*sin(t),.71,leaf)+sprig(0,-127,65+8*sin(t),.68,green)
 :repeat(5,i=>sprig(0,-127,(i-2)*33+6*sin(t+i),k===1?.85+.1*(i%2):1.2,i%2?green:leaf));
 return at(x,y,(feet?foot(-31,0)+foot(21,0):"")
 +path("M-77 -132L-61 -54Q-56 -35 0 -35T61 -54L77 -132Z","#dd6e47")
 +path("M-66 -101L-57 -60Q-54 -41 0 -40Q-31 -54 -40 -93Z","#a34a3d","none")
 +rect(-89,-141,178,44,14,"#f29148")
 +oval(0,-138,89,19,"#ffa861")+oval(0,-137,73,11,"#7b453c",ink,3)
 +path("M-52 -82Q0 -67 52 -82","none","#ffc464",6)+light(-53,-114,19,5)+plant,angle,s);
}
function walk(t,side=false){
 return (side?rect(15,112,109,367,34,"#c17855")+rect(-24,185,158,86,14,"#e69961")+dot(78,225,12,ink):"")+repeat(3,i=>{
  const d=unit((t-.12-i*.05)/.71);
  const phase=d*tau*(side?2:3), x=side?176+i*235+132*d:146+i*246+151*d;
  const y=447-18*(2-i),s=[.79,.96,1.12][i];
  const step=sin(phase),hop=18*Math.abs(step);
  return shadow(x,y+4,93*s)+at(x,y,repeat(2,j=>foot((j?30:-30)+(j?1:-1)*16*cos(phase),-Math.max(0,(j?step:-step)*32),side?j?1:-1:1,step*12))+pot(0,-hop,1,i,phase,step*6,false),0,s);
 });
}
function spill(t){
 const tilt=ease((t-.16)/.23), x=259+tilt*46, y=161;
 const bottle=path("M-67 -34L-29 -106V-158H28V-106L67 -34Q75 0 45 0H-45Q-75 0 -67 -34Z","#96edff")
  +path("M-57 -34L-32 -82Q0 -65 32 -82L57 -34Q64 -10 43 -10H-43Q-64 -10 -57 -34Z","#9e52ec", "none")
  +light(-29,-48,8,13)+rect(-39,-165,78,21,8,"#c2f3ff");
 let art=at(468,159,bottle.replace("#9e52ec","#4beb93"),0,.82)+at(x,y,bottle,tilt*105, .88)
  +at(-124+ease(t/.23)*353-120*ease((t-.32)/.25),101,path("M-10 -53L90 -58Q148 -105 180 -90Q211 -72 180 -63L146 -50L153 -24L73 -18L-10 -9Z","#ffd0a1")+path("M-300 -77H0Q37 -16 0 85H-300Z","#374b8d")+path("M-25 -80Q0 -5 -24 83","none",honey,13)+star(-80,6,24));
 return rect(-60,161,615,32,10,"#b77854")+art+repeat(3,i=>{
  const p=unit((t-.37-i*.047)/(.26+i*.059)), goal=237+247*i, h=312-19*i;
  return shadow(goal,474,96)+pot(goal,500-i*2,.76+i*.1,i,t*9,0,false)
   +(p===0||p===1?"":drop(lerp(442,goal,p),lerp(200,h,p)-4*p*(1-p)*(34+28*i),1.15,purple))
   +splashes(goal,h,(t-.63-.106*i)/.14,purple,8,117,78);
 });
}
function drum(t){
 const phase=(t-.095)*tau*2.45;
 const tap=unit((t-.095)*2.45/2);
 const u=phase<0||tap>=1?0:(1-cos(phase))/2;
 const hit=phase/tau%1;
 return shadow(561,473,226)
 +path("M363 217C213 527 879 569 740 217Z","#434466")
 +oval(418,320,25,52,"#757aa5","none")+light(439,283,9,21)
 +oval(553,219,208,47,"#838bb6")+oval(553,214,180,29,"#212342")
 +path("M-22 201Q179 237 324 206","none",ink,79)+path("M-22 201Q179 237 324 206","none","#425ba0",67)+at(330,206,path("M-388 358L0 0","none",ink,37)+path("M-388 358L0 0","none","#e49856",24)+dot(0,0,37,"#f0bc8b")+oval(-15,-18,19,27,"#ffd0a1"),-12+60*u)
 +at(330,206,path("M0 0L103 -95","none",ink,35)+path("M0 0L103 -95","none","#dda05b",24)+dot(103,-95,34,honey)+light(95,-106,12,7),-12+60*u)
 +(tap>0&&tap<1?flash(465,177,(hit-.45)*2):"");
}
function hook(t){
 const leave=ease(t/.48),back=ease((t-.49)/.43),x=430+180*leave-212*back;
 return shadow(250,461,95)+foot(201,464,-1)+shadow(x,462,53)
 +at(x,404,path("M-44 -18Q-49 44 0 55Q49 43 44 -18Z","#dc9446")+path("M0 -25Q0 -68 22 -69","none",ink,11)+rect(-54,-44,108,41,18,"#985140")+light(-22,15,11,20),(leave-back)*177)
 +path(`M287 374Q${469+160*leave} ${201+89*leave} ${x+60} ${369+23*leave}`,"none",ink,42)
 +path(`M287 374Q${469+160*leave} ${201+89*leave} ${x+60} ${369+23*leave}`,"none",purple,31)
 +foot(x+67,430,-1,8)+pot(250,462,1.43,0,t*8,0,false)+flash(x+54,402,(t-.48)*7,62);
}
function rock(t,withHat=true){
 const a=sin(tau*2*ease(t/.91));
 return shadow(329,449,124)+shadow(593,452,150)+foot(279,447,-1)+path(`M356 379Q408 351 420 ${389-28*a}`,"none",ink,41)+path(`M356 379Q408 351 420 ${389-28*a}`,"none",purple,30)+pot(329,448,1.45,0,t*6,-3,false)
 +(withHat?at(628,409,oval(0,0,174,44,"#425ba0")+path("M-109 -16Q-83 -194 100 -222Q22 -131 102 -13Q0 20 -109 -16Z","#4c64ac")
 +path("M-91 -73 Q0 -44 77 -78L95 -31Q0 1 -104 -26Z",purple)+star(0,-48,22,honey),a*9):pot(747,449,1.34,1,0))
 +foot(422,419-29*a,1,8*a);
}
function latch(t){
 const p=unit((t-.11)/.72)*2,phase=p%1,raise=phase<.65?ease(phase/.65):1-((phase-.65)/.35)**2;
 const a=raise*-22;
 return rect(205,-31,284,632,14,"#9e5b44")+rect(497,-31,221,632,21,"#c47b51")
 +repeat(5,i=>path(`M${249+i*101} 19q-22 98 -6 201t9 283`,"none","#522f4477",9))
 +rect(544,287,134,53,14,"#464161")+at(327,263,rect(-42,-25,345,51,15,"#f4b34d")+rect(-30,-20,319,10,3,"#ffe9a7","none")+dot(0,0,14,"#675275"),a)
 +flash(612,289,(p-.99)*4)+flash(612,289,(p-1.99)*4);
}
function frog(t){
 const call=sin(PI*unit((t-.08)/.6)),x=449;
 return oval(480,452,536,115,"#3278a3","none")+water(x,402,(t-.38)/.61,378)
 +at(x,390,oval(0,6,193,36,green)
 +repeat(2,j=>at(0,0,oval(84,-32,44,40,leaf)+oval(94,-2,50,9,green),0,j?1:-1,1))
 +oval(0,-57,89,68,leaf)+oval(0,-106,63+44*call,41+52*call,cream)
 +at(0,-162-46*call,oval(0,0,122,68,leaf)
 +repeat(2,j=>at(j?65:-65,-43,dot(0,0,44,leaf)+oval(0,-5,32,32,honey)+dot(1,-3,20,ink)+dot(-5,-11,8,"white")))
 +path("M-64 17Q0 59 64 17Q0 99 -64 17",ink)+dot(-11,4,4,ink)+dot(11,4,4,ink))
 +repeat(2,j=>at(j?76:-76,-29,oval(0,0,25,36,green)+repeat(3,i=>dot(-21+i*21,26,11,leaf)))))
 +repeat(3,i=>flash(x,205,(t-.44-i*.1)*4,128+50*i));
}
function shell(t){
 const u=ease((t-.09)/.48),v=ease((t-.55)/.23);
 const a="M-46 -61 L0 -168 46 -61Z",b="M-46 -61H46L161 -52L75 23L99 136L0 81L-99 136L-75 23L-161 -52Z";
 return rect(93,32,774,475,80,"#565883")+oval(480,270,218,217,"#75769e")
 +repeat(16,i=>at(480,270,dot(0,197,7,honey),i*22.5))
 +at(480,270,path(a,ink)+path(b,ink))
 +at(480-184*(1-u),270+15*(1-u),path(b,"#fff2d6")+path("M-113 -40L80 -33 M-70 96L0 26 62 77","none","#e2a871",14),u*144-144,1-.04*v)
 +at(480+229*(1-u),270+103*(1-u),path(a,"#fff2d6")+path("M-21 -83L0 -139L19 -85","none","#ffd187",9),65-65*u,1-.04*v)
 +glow(480,263,v*310)+repeat(7,i=>at(480,263,star(0,158+40*v,v*15),i*51));
}
function stream(t){
 const y=317-51*ease((t-.11)/.47),u=ease((t-.31)/.52);
 const rock=path("M-230 -6Q-272 -53 -169 -167L-44 -195 148 -140 221 -24Q222 -8 193 0Z","#686fa2")
 +path("M-204 -61L-138 -141 -44 -158 27 -127","none","#aeb5d9",22);
 return path("M281 258C609 270 35 385 367 398S789 459 591 575H943C1050 338 284 387 401 342L614 247Z","#b38362")
 +path(`M477 252C390 322 161 338 333 369S882 400 774 566`,"none","#4fbfe8",1+u*139)
 +path("M490 365L533 308L607 288L663 358Z","#6c79a1")+at(480,y,rock,7*(1-u))+at(487,y+17,rect(-198,-9,552,30,16,"#b3734b"),-5+u*15)
 +water(408,383,(t-.3)/.63,140)+repeat(5,i=>star(325+i*98,373+i*17,12*ease((t-.4-i*.083)*5)));
}
function hat(t){
 let p=unit((t-.08)/.86);
 return shadow(152+p*634,431,111-30*sin(PI*p))
 +at(152+p*634,347-220*sin(PI*p),oval(0,0,118,28,"#f95b45")
 +path("M-78 0Q-86 -100 -43 -101H48Q80 -95 74 0Q0 18 -78 0Z","#ff524b")
 +path("M-74 -39Q0 -20 73 -39L75 -14Q0 5 -75 -14Z",honey)+light(-34,-82,18,7),-25+370*p);
}
function flyingMap(t){
 const p=unit((t-.05)/.87),w=sin(tau*p*2);
 return shadow(166+p*622,458,89-47*sin(PI*p))
 +at(166+p*622,313-126*sin(PI*p),path(`M-129 ${-84+w*26}Q-61 -61 0 -85T129 ${-90-w*26}V${78-w*26}Q55 59 0 90T-129 ${94+w*26}Z`,cream)
 +path("M-101 -39Q69 -73 -35 21T81 44","none","#8fc1db",18)
 +repeat(13,i=>dot(-96+i*15,35*sin(i*.4),5,"#97564b"))
 +path("M74 -59L100 -31 M74 -31L100 -59","none","#cf392e",9),w*13-21*p);
}
function thread(t){
 const y=129+238*ease((t-.08)/.68), x=478+17*sin(tau*t)*(1-t);
 return rect(185,302,590,289,73,"#d87942")+oval(480,312,344,136,"#efa158")+oval(480,314,297,98,"#714036")
 +path(`M479 -50L${x} ${y}`,"none",ink,25)
 +path(`M479 -50L${x} ${y}`,"none",honey,16)
 +repeat(13,i=>path(`M${lerp(479,x,i/13)-6} ${y*i/13} l11 6`,"none","#b17745",4))
 +at(x,y,rect(-25,-6,50,31,12,"#e29645")+rect(-29,9,56,24,11,honey));
}
function berries(t,melon=false){
 const fruit=melon?oval(0,0,94,91,leaf)+repeat(3,i=>path(`M${-42+i*42} -77 q${(i-1)*48} 65 0 154`,"none",green,15))
 :dot(0,0,32,"#eb4271")+light(-9,-14,9,6)+sprig(0,-29,-46,.23,green)+sprig(0,-29,43,.19,leaf);
 return repeat(melon?1:5,i=>{
  const p=unit((t-.05-i*.052)/.69),x=167+99*i+(melon?562:113)*ease(p);
  const y=melon?355-32*sin(PI*p):400-244*(1-i*.09)*4*p*(1-p);
  return shadow(x,455,melon?110:36)+at(x,y,fruit,ease(p)*(melon?344:187));
 });
}
function rain(t){
 const bowl=path("M-205 0Q0 245 205 0Q0 -38 -205 0Z",leaf)+path("M-162 15Q0 51 162 15","none",green,10);
 return shadow(481,463,202)+at(481,325,bowl)
 +repeat(3,i=>{
  const p=(t-.305*i)*3.2;
  return p<0||p>1.46?"":p<.7?drop(480,20+(p/.7)**2*300,1.38):splashes(480,336,(p-.7)/.76,"#6bd6fa");
 });
}
function twig(t){
 const u=unit((t-.17)*2.24),angle=32*ease(u)-18*ease((t-.72)*6);
 return shadow(456,414,300)+at(291,376,path("M-60 -28L124 -15L208 -65L225 -49L177 -15L378 -18L394 0L368 17L-69 20Z","#ab633e")+path("M10 -6L83 -1","none","#eebd69",7),-angle)
 +at(264,376-15*sin(angle*PI/180),path("M-61 -546H60L76 -94Q137 -4 71 32H-39Q-77 1 -61 -132Z","#a4bc76")+oval(61,7,27,21,cream)+oval(20,10,26,23,cream))+flash(640,216,(t-.61)*5,86);
}
function snail(t){
 const p=ease((t-.12)/.78),x=188+420*p;
 return path("M0 387H960V540H0Z","#eab56c","none")+path("M724 387H960V540H517Z","#55485666","none")+sprig(974,368,-73,3,green)+shadow(x,439,181)+at(x,408,path("M-137 7Q-87 -8 -37 -77L73 -62Q65 -168 112 -161Q174 -143 142 -18Q132 43 -117 26Z","#ffcf73")
 +repeat(2,i=>at(112,-138,path("M0 0L0 -85","none",ink,8)+dot(0,-83,20,"white")+dot(6,-82,11,ink)+dot(6,-86,4,"white"),i*52-19+6*sin(t*17)))
 +path("M109 -102Q128 -89 146 -106")
 +at(-34,-93,oval(0,0,108,107,"#dd774c")+path("M48 77C-59 126 -141 -57 -21 -74S90 58 2 45S-15 -21 7 -12","none","#823a40",16)+light(-47,-68,18,7),7*sin(18*t)));
}
const paw=(color)=>oval(0,0,73,86,color)+repeat(3,i=>oval((i-1)*47,-61+14*Math.abs(i-1),27,33,color))+oval(0,3,44,34,"#ea9a99",ink,3);
function wave(t){
 return at(398,302,rect(-56,-12,105,498,47,"#e7d6b3")+paw("#fbe9c0"),sin(4*PI*ease(t/.85))*21)
 +at(698,425-116*ease((t-.46)/.44),rect(-56,0,105,353,47,"#c1ccda")+paw("#dce7ed"),sin(4*PI*ease((t-.45)/.55))*19,.83);
}
function catMap(t){
 const p=ease((t-.08)/.64);
 return at(480,290,rect(-277,-149,555,295,22,cream)
 +path("M-255 0Q-127 205 9 -25T225 -10","none","#67c6ee",27)
 +repeat(15,i=>dot(-164+i*24,66*sin(i*.51),6,"#8c5341")))
 +at(113+p*300,226+29*sin(PI*p),rect(-49,-2,94,512,42,"#edac59")+paw("#ffc979"),85-9*p)
 +at(822-p*256,216-8*sin(PI*p),rect(-47,-2,96,512,42,"#e9a353")+paw("#ffc979"),-92+7*p);
}
const shots={
  spill, march:t=>walk(t), drum, hook, sidestep:t=>walk(t,true), sway:t=>rock(t,false), rock, latch, frog, shell, stream,
  hat, map:flyingMap, rope:thread, wave, paws:catMap, melon:t=>berries(t,true), rain, twig, berries, snail
};
const dir="public/story-motion";
await mkdir(dir,{recursive:true});
const requested=process.argv.slice(2);
for(const key of requested.length?requested:Object.keys(shots)){
 const frames=key==="spill"?72:60;
 const scene=backdrop(Object.keys(shots).indexOf(key)<10);
 const encoder=spawn("ffmpeg",["-loglevel","error","-y","-f","image2pipe","-framerate","24","-i","-","-an","-c:v","libx264","-threads","3","-crf","17","-pix_fmt","yuv420p","-movflags","+faststart",dir+"/"+key+".mp4"],{stdio:["pipe","ignore","inherit"]});
 const complete=once(encoder,"close");
 for(let i=0;i<frames;i++){
  const t=unit((i-3)/(frames-9));
  const art=shots[key](t);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 960 540" stroke-linecap="round" stroke-linejoin="round">${scene}${art}</svg>`;
  const buf=await sharp(Buffer.from(svg)).png({compressionLevel:1}).toBuffer();
  if(!encoder.stdin.write(buf))await once(encoder.stdin,"drain");
 }
 encoder.stdin.end();
 if((await complete)[0]!==0)throw Error(key);
 console.log(key,frames);
}
