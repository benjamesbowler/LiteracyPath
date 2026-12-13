import { replayShuffle } from './gameReplay.js';

// Each tuple names the illustration and the print to repair. Only the
// bracketed text is replaced. All four lines keep their narrative order.
const plots=[
  [
    ['apple','[The] apples fell.'],
    ['bag','Can we get a bag[?]'],
    ['cat','Our @ [has] a big bag.'],
    ['apple','We put the apples [in] it.']
  ],[
    ['hat','[My] hat blew away.'],
    ['tree','Is it up in the tree[?]'],
    ['cat','Our @ [can] see it.'],
    ['hat','We get the [hat] back.']
  ],[
    ['bee','[A] bee is wet.'],
    ['sun','Can the sun help[?]'],
    ['bee','The bee [sits] in the sun.'],
    ['bee','Now it can [fly] home.']
  ],[
    ['map','[We] lost the map.'],
    ['bag','Is it in the bag[?]'],
    ['cat','Our @ [looks] in the bag.'],
    ['map','There is the [map]!']
  ],[
    ['fish','[A] fish is in a pool.'],
    ['sea','Can it get to the sea[?]'],
    ['sea','A wave [fills] the pool.'],
    ['fish','The fish [swims] out.']
  ],[
    ['bus','[The] bus is full.'],
    ['bus','Can we fit on it[?]'],
    ['van','A van [stops] for us.'],
    ['van','We get [in] the van.']
  ],[
    ['frog','[A] frog is in a pit.'],
    ['frog','Can it hop out[?]'],
    ['log','We [put] a log in the pit.'],
    ['frog','The frog can [hop] out.']
  ],[
    ['duck','[It] is dark at the pond.'],
    ['duck','Can the duck see[?]'],
    ['moon','The moon [comes] up.'],
    ['duck','The duck [swims] home.']
  ],[
    ['tent','[The] tent fell flat.'],
    ['tent','Can we fix it[?]'],
    ['tent','We [tap] in a peg.'],
    ['tent','The tent [stands] up.']
  ],[
    ['hen','[A] hen fell from a nest.'],
    ['nest','Can it find the nest[?]'],
    ['cat','Our @ [spots] the nest.'],
    ['hen','The hen [flies] up.']
  ]
];

const contrasts={
  has:['have','having'],can:['is','has'],sits:['sit','sitting'],looks:['look','looking'],
  fills:['fill','filling'],stops:['stop','stopping'],put:['puts','putting'],comes:['come','coming'],
  tap:['taps','tapping'],spots:['spot','spotting'],swims:['swim','swimming'],stands:['stand','standing'],
  flies:['fly','flying'],in:['it','is'],hat:['hot','hit'],fly:['flies','flying'],map:['mop','mat'],hop:['hops','hopping']
};
const spell={hat:['a','i','o'],map:['a','o','i'],can:['a','u','i']};

export function clearingPlot(difficulty,stage,seed,chapter) {
  const plotIndex=(stage+chapter+seed%plots.length)%plots.length;
  const pal=(Math.floor(seed/plots.length)+chapter)%2?'dog':'cat';
  return plots[plotIndex].map(([image,source],index)=>{
    const cue=image==='cat'?pal:image;
    const line=source.replace('@',pal);
    const word=line.match(/\[([^\]]+)\]/)[1];
    let answer=word,display=line.replace('['+word+']','__'),options;
    let category='usage',prompt='Choose the word that fits';
    if(index===0){
      category='capital';prompt='Start with a capital letter';
      options=[word,word.toLowerCase(),word==='A'?'An':word[0].toLowerCase()+word.slice(1).toUpperCase()];
    }else if(index===1){
      category='punctuation';prompt='Finish the question';options=['.','!','?'];
    }else if(spell[word] && difficulty==='easy'){
      category='short vowel';prompt='Choose the missing vowel';
      [answer]=spell[word];options=spell[word];
      display=line.replace('['+word+']',word[0]+'__'+word[2]);
    }else{
      options=[word,...contrasts[word]];
      if(word==='hat'||word==='map'){category='sight word';prompt='Find the spelling for the picture';}
      if(difficulty==='hard' && ['looks','fills','spots','stands','swims','comes','sits','stops'].includes(word)){
        category='suffix';prompt='Choose the verb ending';
        const stem=word.slice(0,-1);
        display=display.replace('__',stem+'__');
        answer='s'; options=['s','es','’s'];
      }
      if(difficulty!=='easy' && word==='flies'){
        category='suffix';prompt='Choose the ending for fly';
        options=['flies','flys','flying'];
      }
    }
    return {id:['story',plotIndex,index,pal,cue].join('-'),cue,display,answer,prompt,category,
      options:replayShuffle(options,[seed,chapter,stage,index,'story'].join(':'))};
  });
}
