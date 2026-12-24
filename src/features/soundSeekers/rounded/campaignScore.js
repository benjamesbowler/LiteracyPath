// Three original eight-bar rounds. Write a seamless, band-limited loop once
// per arrangement so foreground play never needs a music timer or download.
const songs = {
  meadow: [92,[62,66,69,0,71,69, 66,64,62,0,57,0, 59,62,66,69,66,0, 64,0,61,0,57,0,
    62,66,69,74,73,69, 71,0,69,66,64,0, 67,66,64,0,61,57, 62,0,0,0,0,0],[38,45,47,45,38,47,43,38]],
  dino: [108,[60,0,63,67,0,65, 63,0,60,0,55,0, 58,60,0,63,65,0, 67,0,0,70,67,0,
    72,0,67,0,70,67, 65,63,0,60,0,0, 58,0,60,63,0,58, 60,0,0,55,0,0],[36,39,34,43,36,41,34,36]],
  moonwood: [76,[64,0,71,0,74,0, 79,0,0,76,0,0, 71,0,69,0,67,0, 66,0,0,0,0,0,
    64,0,67,0,71,74, 76,0,0,74,71,0, 69,0,67,0,66,0, 64,0,0,0,0,0],[40,36,43,38,40,36,38,40]]
};
export function composeRound(world, room) {
  const [tempo,notes,roots]=songs[world]||songs.meadow;
  const trip=room==='trip', home=room==='home';
  const rate=22050, beat=Math.round(rate*30/(tempo*(trip?1.09:home?.83:1)));
  const samples=new Float32Array(beat*notes.length);
  const moon=world==='moonwood';
  function lay(at,pitch,volume,duration,tone=1) {
    if (!pitch)return;
    const start=Math.floor(at*beat), length=Math.round(duration*beat);
    const step=2*Math.PI*440*2**((pitch-69)/12)/rate;
    for(let n=0;n<length;n++){
      const u=n/length,p=step*n;
      const env=Math.min(1,n/(rate*(moon?.042:.011)))*(1-u)**3;
      const timbre=Math.sin(p)+tone*(.22*Math.sin(2.005*p)+.125*Math.sin((moon?3.98:3.001)*p));
      samples[(start+n)%samples.length]+=timbre*volume*env;
    }
  }
  notes.forEach((key,i)=>{
    if(home && i%3===1)return;
    lay(i,key,home?.115:.144,moon?5.8:2.85);
    if(key && (moon||home))lay(i+1.53,key+12,.032,3.2,.46);
  });
  roots.forEach((bass,i)=>{
    lay(i*6,bass,.15,5.7,.32);
    lay(i*6+3,bass+7,.085,3.6,.4);
    if(trip || world==='dino')for(const off of [0,2,3,5])lay(i*6+off,off%3?72:47,off%3?.029:.059,.56,1.7);
  });
  return {samples,rate};
}

// A single reusable buffer belongs to this mounted game. The shared voice
// owner removes its output immediately on interruption or loss of focus.
export function playRound(owner,world,room,cache) {
  const key=world+'/'+room;
  let release;
  const sync=()=>{
    release?.();
    if (document.hidden)return;
    release=owner.music(ctx=>{
      if(cache.current?.key!==key){
        const {samples,rate}=composeRound(world,room);
        const buffer=ctx.createBuffer(1,samples.length,rate);
        if(!buffer.copyToChannel)return null;
        buffer.copyToChannel(samples,0);
        cache.current={key,buffer};
      }
      return cache.current.buffer;
    });
  };
  sync();
  document.addEventListener('visibilitychange',sync);
  return ()=>{document.removeEventListener('visibilitychange',sync);release?.();};
}
