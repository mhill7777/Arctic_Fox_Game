'use strict';
// THE ARCTIC TRAIL: a self-contained, single-player educational adventure.
// Effects/chances are fictional game balance, not real-world wildlife statistics.
const $ = (id) => document.getElementById(id);
const SEASONS = ['winter','spring','summer','autumn'];
const SEASON_NAMES = ['❄ WINTER','✿ SPRING','☼ SUMMER','🍂 AUTUMN'];
const PLACES = ['Snowy tundra','Thawing tundra','Summer meadow','Windy coast'];
const FACTS = {
  coat: {title:'Seasonal camouflage', text:'White-morph Arctic foxes grow a white winter coat and a brownish summer coat. Blue-morph foxes stay darker, which can help them blend into rocky, ice-free coastlines.', source:'Alaska Department of Fish and Game'},
  hearing: {title:'Listening for prey',text:'Arctic foxes use sensitive hearing to locate lemmings under snow, sometimes diving headfirst to catch them.',source:'National Park Service'},
  cache: {title:'Saving food',text:'Arctic foxes cache extra food when it is abundant, leaving a reserve for leaner times.',source:'Alaska Department of Fish and Game'},
  food: {title:'Flexible diets',text:'Arctic foxes eat lemmings, voles, birds, eggs, fish, and carrion. Diet varies by habitat and season.',source:'Alaska Department of Fish and Game'},
  insulation: {title:'Built for the cold',text:'Compact bodies, short ears, and dense fur help Arctic foxes handle bitter winter conditions.',source:'Alaska Department of Fish and Game'},
  coast: {title:'Coastal scavengers',text:'In coastal habitats, Arctic foxes may scavenge remains from larger predators, including polar bears.',source:'National Park Service'},
  den: {title:'Life around the den',text:'Arctic foxes use dens to raise their pups, and both parents can help bring food to their young.',source:'Alaska Department of Fish and Game'},
  prey: {title:'Lemming cycles',text:'Changes in lemming abundance affect the food supply and reproductive success of Arctic foxes.',source:'Alaska Department of Fish and Game'}
};
// Each event is shown once per run; season-specific events maintain a four-season story.
// Lower hunger is better. Risky choices use luck, and guaranteed choices restore it.
const EVENTS = {
 winter:[
  {title:'A sound beneath the snow',desc:'Your ears twitch. A lemming is moving in a tunnel under the snow. Will you try to catch it?',fact:'hearing',choices:[
   {text:'Listen for a shallower tunnel',effect:{energy:-7,hunger:9},chance:.82,success:{hunger:-24},good:'You catch the lemming where the snow is thin.',bad:'By the time you find a shallow spot, the lemming is gone.'},
   {text:'Dive into the snow',effect:{energy:-16,hunger:4},chance:.66,success:{hunger:-35,cache:1},good:'Success! You catch a lemming and tuck away a little extra.',bad:'The lemming escapes into its tunnel.'},
   {text:'Save your energy and keep moving',effect:{energy:-5,hunger:12},good:'You continue across the snow, but your stomach growls.'},
   {text:'Rest beside a snowdrift',effect:{energy:19,hunger:14},good:'You regain your strength, although time passes without food.'}]},
  {title:'The northern wind rises',desc:'A violent wind begins to sweep over the exposed tundra.',fact:'insulation',choices:[
   {text:'Shelter behind a snowbank',effect:{energy:12,hunger:13},good:'You curl up out of the strongest wind.'},
   {text:'Push onward through the storm',effect:{energy:-22,hunger:8},chance:.45,success:{health:3},fail:{health:-18},good:'You find a protected hollow just in time.',bad:'The bitter wind takes its toll.'},
   {text:'Eat from your cached food',requiresCache:1,effect:{cache:-1,hunger:-28,energy:5},good:'Your food reserve keeps you going.'}]},
  {title:'An Arctic wolf blocks the pass',desc:'A wolf raises its head beside a narrow pass. A snowbank and a pile of dark rocks offer cover. Which one looks more like your coat?',fact:'coat',predator:'Arctic wolf',choices:[
   {text:'Retreat and wait for the pass to clear',effect:{energy:-2,hunger:22},good:'You back away into cover and wait until the wolf leaves.'},
   {text:'Crouch behind the snowbank',cover:'snow',effect:{energy:-5,hunger:10},chance:.7,fail:{health:-16,energy:-6},good:'You stay low until the wolf walks past.',bad:'The wolf notices you. You scramble over the bank and escape with a scrape.'},
   {text:'Crouch among the dark rocks',cover:'rock',effect:{energy:-5,hunger:10},chance:.7,fail:{health:-16,energy:-6},good:'You hold still between the rocks until the wolf passes.',bad:'The wolf spots you moving between rocks. You retreat with a scrape.'},
   {text:'Take the long route uphill',effect:{energy:-19,hunger:13},good:'You circle above the pass and leave the wolf behind.'},
   {text:'Slip through while the wolf looks away',effect:{energy:-8,hunger:5},chance:.56,fail:{health:-24,energy:-8},good:'You reach the other side before the wolf turns back.',bad:'The wolf gives chase. You squeeze through a rock gap and limp away.'}]},
  {title:'A chance to store food',desc:'You discover scraps of edible food sheltered from the wind.',fact:'cache',choices:[
   {text:'Eat now',effect:{hunger:-25,energy:4},good:'A useful meal restores your strength.'},
   {text:'Cache it for later',effect:{cache:2,energy:-5,hunger:10},good:'You hide two portions where you can return for them.'},
   {text:'Move on to search for fresher prey',effect:{energy:-12,hunger:12},chance:.55,success:{hunger:-29},good:'You catch a lemming beyond the ridge.',bad:'There is no fresh prey to be found.'}]}
 ],
 spring:[
  {title:'The snow begins to melt',desc:'Snow still lies in patches between brown tundra and dark rocks. A vole pauses near the edge. Which cover lets you get closest without standing out?',fact:'coat',choices:[
   {text:'Stalk along the edge of the snow',cover:'snow',effect:{energy:-12,hunger:9},chance:.6,success:{hunger:-31},good:'You get close enough to catch the vole.',bad:'The vole spots you from the snow’s edge and bolts.'},
   {text:'Stalk between the dark rocks',cover:'rock',effect:{energy:-12,hunger:9},chance:.6,success:{hunger:-31},good:'You slip between the rocks and catch the vole.',bad:'The vole spots you moving and disappears.'},
   {text:'Stalk through the brown tundra',cover:'tundra',effect:{energy:-12,hunger:9},chance:.6,success:{hunger:-31},good:'You locate food in the thawing tundra.',bad:'Your search turns up very little.'},
   {text:'Stay close to familiar shelter',effect:{energy:12,hunger:13},good:'You stay safe and regain energy.'},
   {text:'Eat some stored food',requiresCache:1,effect:{cache:-1,hunger:-32,energy:6},good:'Your careful planning pays off.'}]},
  {title:'A sheltered den',desc:'You find a well-protected den site. A short rest might help you recover.',fact:'den',choices:[
   {text:'Eat a cached meal and recover in the den',requiresCache:1,effect:{cache:-1,health:14,energy:12,hunger:-14},good:'You eat in the shelter and give your injuries time to heal.'},
   {text:'Rest by the den',effect:{energy:25,health:8,hunger:15},good:'You recuperate in shelter.'},
   {text:'Look for prey nearby',effect:{energy:-16,hunger:8},chance:.7,success:{hunger:-35},good:'Your search near the den is rewarding.',bad:'You find tracks, but no food.'},
   {text:'Keep traveling',effect:{energy:-9,hunger:10},good:'You move on to new ground.'}]},
  {title:'Lemming signs',desc:'Fresh tracks crisscross the soft ground. This area might hold an abundance of small mammals.',fact:'prey',choices:[
   {text:'Wait by one burrow for an easy catch',effect:{energy:6,hunger:13},chance:.67,success:{hunger:-32},good:'Your patience pays off when a lemming emerges.',bad:'You catch your breath while you wait, but nothing comes out.'},
   {text:'Hunt where tracks are thickest',effect:{energy:-17,hunger:8},chance:.78,success:{hunger:-39},good:'You catch prey after a careful stalk.',bad:'The tracks are old; the hunt fails.'},
   {text:'Catch and cache extra food',effect:{energy:-23,hunger:8},chance:.65,success:{cache:2,hunger:-15},good:'A good hunt lets you save extra food.',bad:'The prey stays hidden this time.'},
   {text:'Rest among the rocks',effect:{energy:19,hunger:14},good:'You gather your strength.'}]},
  {title:'Another fox crosses your path',desc:'Another fox approaches the same feeding area. Competition may be costly.',fact:'food',choices:[
   {text:'Avoid conflict and move along',effect:{energy:-11,hunger:11},good:'You look for a less crowded spot.'},
   {text:'Try hunting at the edge of the area',effect:{energy:-16,hunger:8},chance:.62,success:{hunger:-30},good:'You find an overlooked hunting patch.',bad:'You spend energy without finding prey.'},
   {text:'Rest and wait',effect:{energy:14,hunger:15},good:'You wait until the other fox moves on.'}]}
 ],
 summer:[
  {title:'A busy summer meadow',desc:'Birds nest nearby, and small mammals are active. Food is more varied than in winter.',fact:'food',choices:[
   {text:'Search for rodents',effect:{energy:-13,hunger:6},chance:.8,success:{hunger:-35},good:'You catch a small mammal.',bad:'The rodents disappear into cover.'},
   {text:'Search for unattended eggs',effect:{energy:-17,hunger:8},chance:.66,success:{hunger:-31},good:'You find a meal.',bad:'There are no accessible nests.'},
   {text:'Take time to recover',effect:{energy:24,hunger:16},good:'A sunny rest helps your energy recover.'}]},
  {title:'Food is plentiful',desc:'You have a rare opportunity to gather more than you immediately need.',fact:'cache',choices:[
   {text:'Split your find between a snack and the cache',effect:{hunger:-20,cache:1,energy:-5},good:'You eat enough to take the edge off your hunger and put one meal away.'},
   {text:'Eat a full meal',effect:{hunger:-43,energy:3},good:'You eat well while food is available.'},
   {text:'Build a bigger food cache',effect:{cache:3,energy:-12,hunger:9},good:'You secure extra food for leaner times.'},
   {text:'Move toward the coast',effect:{energy:-12,hunger:10},chance:.65,success:{health:6},good:'You safely reach a new stretch of habitat.',bad:'The journey is tiring.'}]},
  {title:'A long day on the tundra',desc:'The light lasts late into the day, and you have time to choose your next move.',fact:'den',choices:[
   {text:'Hunt before resting',effect:{energy:-18,hunger:7},chance:.75,success:{hunger:-38},good:'Your persistence produces a meal.',bad:'The prey stays out of reach.'},
   {text:'Rest in a sheltered place',effect:{energy:25,health:5,hunger:16},good:'You recover from your travels.'},
   {text:'Use your stored food',requiresCache:1,effect:{cache:-1,hunger:-33,energy:8},good:'A saved meal makes this an easier day.'}]},
  {title:'A golden eagle circles overhead',desc:'A shadow sweeps across the meadow. A golden eagle circles back as you spot a crack between two rocks.',fact:'den',predator:'golden eagle',choices:[
   {text:'Follow the covered side of the ledge out of the meadow',effect:{energy:-19,hunger:12},good:'You leave the meadow with rock between you and the eagle.'},
   {text:'Wait under the rock ledge',effect:{energy:3,hunger:23},good:'The eagle eventually moves on. You lose the rest of your hunting time.'},
   {text:'Dash to the crack between the rocks',effect:{energy:-13,hunger:7},chance:.82,fail:{health:-18},good:'You squeeze into the crack just as the eagle swoops.',bad:'The eagle clips you before you reach the rocks.'},
   {text:'Grab the vole and dive for cover',effect:{energy:-16,hunger:7},chance:.6,success:{hunger:-31},fail:{health:-25},good:'You reach cover with a vole in your jaws.',bad:'You drop the vole and make it to cover with an injured shoulder.'}]}
 ],
 autumn:[
  {title:'The first cold winds',desc:'The grass fades, temperatures drop, and the snow season is approaching.',fact:'coat',choices:[
   {text:'Find a sheltered route',effect:{energy:-8,hunger:12,health:3},good:'You avoid the strongest winds.'},
   {text:'Hunt while you can',effect:{energy:-17,hunger:7},chance:.68,success:{hunger:-35},good:'A successful hunt prepares you for the cold.',bad:'You search for hours without success.'},
   {text:'Eat cached food',requiresCache:1,effect:{cache:-1,hunger:-35,energy:5},good:'Your food reserve proves valuable.'}]},
  {title:'A polar bear guards the shoreline',desc:'A polar bear is feeding on a seal carcass. You can smell the scraps from behind a ridge. The bear hasn’t noticed you yet.',fact:'coast',predator:'polar bear',choices:[
   {text:'Leave the shoreline and eat a cached meal',requiresCache:1,effect:{cache:-1,energy:-6,hunger:-24},good:'You put the ridge between you and the bear and eat food you already saved.'},
   {text:'Back away and rest behind the ridge',effect:{energy:14,hunger:18},good:'You leave the bear to its meal and rest well out of sight.'},
   {text:'Hunt inland',effect:{energy:-14,hunger:7},chance:.72,success:{hunger:-35},good:'You catch a vole far from the shore.',bad:'The bear stays far away, but the rodents evade you.'},
   {text:'Snatch scraps when the bear moves off',effect:{energy:-11,hunger:6},chance:.56,success:{hunger:-43,cache:1},fail:{health:-28,energy:-8},good:'You grab enough scraps for a meal and a small cache.',bad:'The bear turns back. You tumble down the ridge as you flee.'}]},
  {title:'Prepare for winter',desc:'The long cold season is close. Your remaining days are precious.',fact:'cache',choices:[
   {text:'Store an extra meal',effect:{cache:2,energy:-15,hunger:11},good:'You add to your food reserve.'},
   {text:'Eat a big meal',effect:{hunger:-35,energy:4},good:'You replenish your strength.'},
   {text:'Find a safe resting spot',effect:{energy:20,health:6,hunger:15},good:'You find a sheltered place to recover.'}]},
  {title:'The final stretch',desc:'Snow returns to the tundra. One last decision stands between you and the end of the year.',fact:'insulation',choices:[
   {text:'Travel slowly along the sheltered side of the ridge',effect:{energy:-7,health:7,hunger:12},good:'You finish the journey at an easy pace, out of the worst of the wind.'},
   {text:'Spend energy on one last hunt',effect:{energy:-16,hunger:9},chance:.64,success:{hunger:-39,health:6},good:'You catch food as the first snow falls.',bad:'Your final hunt comes up empty.'},
   {text:'Take shelter and conserve strength',effect:{energy:22,health:3,hunger:16},good:'You curl up beneath your thickening winter coat.'},
   {text:'Eat a meal from your cache',requiresCache:1,effect:{cache:-1,hunger:-37,energy:9},good:'Your stored food carries you through the last days.'}]}
 ]
};
const SEASON_LABELS=['❄ Winter','✿ Spring','☼ Summer','🍂 Autumn'];
const STATS=['health','energy','hunger','luck'];
let state, pendingEvent, phase='intro';
let usedCache;
const clamp=(n)=>Math.max(0,Math.min(100,n));
const random=()=>Math.random();
function reset(){
 state={turn:0,health:85,energy:78,hunger:25,luck:50,cache:1,journal:[],history:[],fatalPredator:null};
 pendingEvent=null; phase='intro'; $('introDialog').showModal(); render();
}
function eventForTurn(){
 const season=SEASONS[Math.floor(state.turn/4)];
 return EVENTS[season][state.turn%4];
}
function updateStats(){
 for(const key of STATS){
  $(key+'Value').textContent=state[key]; $(key+'Bar').style.width=state[key]+'%';
 }
 $('luckMeter').setAttribute('aria-valuenow',state.luck);
 $('cacheValue').textContent=state.cache+' meal'+(state.cache===1?'':'s');
 const seasonIdx=Math.min(3,Math.floor(state.turn/4));
 $('scene').dataset.season=SEASONS[seasonIdx];
 $('scene').dataset.coat=coatCover();
 const sad=state.health<=20;
 $('scene').classList.toggle('low-health',sad);
 $('landscape').setAttribute('aria-label',sad?'Illustration of a sad Arctic fox in the tundra':'Illustration of an Arctic fox in the tundra');
 $('seasonPill').textContent=SEASON_NAMES[seasonIdx];
 $('turnLabel').textContent='TURN '+Math.min(state.turn+1,16)+' / 16';
 $('locationLabel').textContent=PLACES[seasonIdx];
 $('seasonList').innerHTML=SEASON_LABELS.map((s,i)=>`<div class="season-row ${i===seasonIdx?'active':i<seasonIdx?'done':''}">${i<seasonIdx?'✓ ':''}${s} ${i===seasonIdx?'· CURRENT':''}</div>`).join('');
 $('factCount').textContent=state.journal.length;
 $('journalEntries').replaceChildren();
 if(!state.journal.length){const el=document.createElement('p');el.className='empty';el.textContent='Survive encounters to discover real Arctic fox facts.';$('journalEntries').append(el);}
 [...state.journal].reverse().forEach(id=>{const f=FACTS[id];const el=document.createElement('div');el.className='journal-fact';const b=document.createElement('strong');b.textContent=f.title;el.append(b,document.createTextNode(f.text));$('journalEntries').append(el);});
}
function coatCover(){
 if($('coatSelect').value==='blue')return 'rock';
 return state.turn<4?'snow':'tundra';
}
function successPercent(ch){
 const luckBonus=(state.luck-50)*.3;
 const fatiguePenalty=state.energy<=25?10:0;
 const camouflage=ch.cover===undefined?0:ch.cover===coatCover()?15:-10;
 return Math.max(10,Math.min(95,Math.round(ch.chance*100+luckBonus-fatiguePenalty+camouflage)));
}
function render(){
 updateStats();
 $('rationBtn').hidden=phase!=='choice';
 const e=phase==='choice'?eventForTurn():null;
 $('scene').classList.toggle('camouflage-scene',Boolean(e?.choices.some(ch=>ch.cover)));
 if(phase!=='choice')return;
 pendingEvent=e;
 $('eventType').textContent=e.predator?'PREDATOR ENCOUNTER':'THE STORY CONTINUES';
 $('eventTitle').textContent=e.title; $('eventDescription').textContent=e.desc;
 if(e.predator&&e.choices.some(ch=>state.health+(ch.fail?.health??0)<=0)){
  $('eventDescription').textContent+=' At your current health, being caught could be fatal...';
 }
 $('rationBtn').disabled=usedCache||state.cache===0||state.hunger===0;
 $('rationBtn').textContent=usedCache?'Cached meal eaten':state.cache===0?'No cached meals':'Eat one cached meal (−20 hunger)';
 $('choices').replaceChildren(); $('outcome').hidden=true;
 e.choices.forEach((ch,index)=>{
  const b=document.createElement('button');b.type='button';b.className='choice';b.disabled=!!(ch.requiresCache&&state.cache<ch.requiresCache);
  b.textContent=`${index+1}. ${ch.text}${b.disabled?' (requires cached food)':''}`;
  const odds=document.createElement('span');
  odds.className='choice-odds';
  odds.textContent=ch.chance===undefined?'Guaranteed':`${successPercent(ch)}% success`;
  if(ch.cover===coatCover())odds.textContent+=' · Camouflaged';
  b.appendChild(odds);
  b.addEventListener('click',()=>choose(ch));$('choices').appendChild(b);
 });
}
function apply(effect){for(const [key,val] of Object.entries(effect||{})){if(key==='cache')state.cache=Math.max(0,state.cache+val);else state[key]=clamp(state[key]+val);}}
function choose(ch){
 if(phase!=='choice'||(ch.requiresCache&&state.cache<ch.requiresCache))return;
 const before={...state};
 const odds=ch.chance===undefined?null:successPercent(ch);
 phase='outcome';
 $('rationBtn').hidden=true;
 apply(ch.effect);
 let result=ch.good||'You continue on your journey.';
 if(odds!==null){
  if(random()*100<odds){apply(ch.success);result=ch.good||'Your plan succeeds!';}
  else {
   apply(ch.fail);
   result=ch.bad||'Things do not go as planned.';
   if(pendingEvent.predator&&ch.fail?.health<0&&state.health===0){
    state.fatalPredator=pendingEvent.predator;
    result=`The ${state.fatalPredator} catches and eats your fox.`;
   }
  }
 }
 if(ch.cover)result+=ch.cover===coatCover()
  ?' Your coat matched the cover, improving your starting odds by 15 percentage points.'
  :' Your coat stood out against that cover, lowering your starting odds by 10 percentage points.';
 if(!state.fatalPredator){
  apply({hunger:8,energy:-6,luck:odds===null?10:-12});
  if(state.hunger>=75)apply({health:-9});
  if(state.energy<=15)apply({health:-7});
  if(state.hunger===100)apply({health:-13});
 }
 const f=FACTS[pendingEvent.fact];
 if(!state.journal.includes(pendingEvent.fact))state.journal.push(pendingEvent.fact);
 state.history.push(result);
 $('choices').replaceChildren();$('outcomeText').textContent=result;
 $('outcomeChanges').textContent=[...STATS,'cache'].flatMap(key=>{
  const delta=state[key]-before[key];
  return delta?[`${delta>0?'+':'−'}${Math.abs(delta)} ${key==='cache'?'cached meals':key}`]:[];
 }).join(' · ');
 $('outcomeFact').textContent='FIELD NOTE · '+f.text;
 $('outcome').hidden=false;
 $('continueBtn').textContent='Continue journey →';
 if(state.health<=0){$('continueBtn').textContent='See your result →';}
 else if(state.turn===15){$('continueBtn').textContent='Finish expedition →';}
 updateStats();
}
function advance(){
 if(phase!=='outcome')return;
 const lost=state.health<=0;state.turn++;
 if(lost||state.turn>=16){finish(lost);return;}
 phase='choice';usedCache=false;render();
}
function finish(lost){
 phase='finished';
 const survived=!lost;
 const taylorBound=survived&&state.luck>=70;
 const fatalPredator=lost&&state.fatalPredator;
 $('endDialog').classList.toggle('predator-ending',Boolean(fatalPredator));
 const score=state.turn*65+state.health*5+state.energy*2+(100-state.hunger)*2+state.cache*35+state.journal.length*20;
 $('endIcon').textContent=taylorBound?'🦊':survived?'🏆':'❄';
    $('endTitle').textContent = survived
        ? 'You survived the Arctic year! Dang it! The fox is now thinking about how he has to do this all over again next year.'
        : 'The tundra was too harsh. The lemmings, knowing the power of the high ground, laugh from atop their hill as they look down at the fox\'s limp body below...'; $('endDescription').textContent=survived?'Your decisions helped this Arctic fox make it through all four seasons.':'Your fox could not finish its journey this time. Different choices and careful resource management may change the outcome!';
 if(fatalPredator){
  $('endIcon').textContent='🐾';
  $('endTitle').textContent='Eaten by a predator';
     $('endDescription').textContent = `The ${fatalPredator} caught and ate your fox. The ${fatalPredator} says the fox tastes like chicken?`;
 }else if(taylorBound){
  $('endTitle').textContent='Taylor Bound';
     $('endDescription').textContent = "The Arctic fox has made it to Taylor, where he lives in peace on campus and builds intentional community with those around him. The fox signs the LTC and can no longer do his bouncy leaps and quick footwork, as it looks too much like dancing. As a fox, he has no problem eating the DC's terrible food and becomes more circular in shape as he ages. President Lindsey makes the fox profitable by making him the university's mascot and selling merchandise. The fox is happy?"; }
 $('finalScore').textContent=score.toLocaleString();
 $('endStats').textContent=`${state.turn} of 16 turns · ${state.journal.length} facts discovered · ${state.health} health remaining · ${state.luck} Luck`;
 $('endDialog').showModal();
}
function restart(){for(const d of [$('introDialog'),$('endDialog'),$('sourcesDialog')])if(d.open)d.close();reset();}
$('startBtn').addEventListener('click',()=>{$('introDialog').close();phase='choice';usedCache=false;render();});
$('coatSelect').addEventListener('change',updateStats);
$('rationBtn').addEventListener('click',()=>{
 if(phase!=='choice'||usedCache||state.cache===0||state.hunger===0)return;
 usedCache=true;
 apply({cache:-1,hunger:-20});
 render();
});
$('continueBtn').addEventListener('click',advance);
$('restartTop').addEventListener('click',restart);
$('playAgainBtn').addEventListener('click',restart);
$('sourcesBtn').addEventListener('click',()=>$('sourcesDialog').showModal());
$('closeSources').addEventListener('click',()=>$('sourcesDialog').close());
$('shareBtn').addEventListener('click',async()=>{
 const msg=`I played The Arctic Trail! ${state.health>0&&state.turn===16?'I survived all four seasons!':'I survived '+state.turn+' turns.'} Score: ${$('finalScore').textContent}. 🦊`;
 try{await navigator.clipboard.writeText(msg);$('shareBtn').textContent='Copied! ✓';}
 catch{ $('shareBtn').textContent='Copy unavailable'; }
});
// Keep the initial overlay open and display a preview of the first encounter.
reset();
$('eventTitle').textContent=EVENTS.winter[0].title;
$('eventDescription').textContent=EVENTS.winter[0].desc;
