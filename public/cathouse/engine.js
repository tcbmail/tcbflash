// Fixed world units. Object centres describe footprints, not the tops of the drawings.
export const W=660, H=500, rooms=['Living room','Kitchen','Bathroom','Bedroom','Home office','Laundry room']
export const room=(x,y)=>Math.floor(x/W)+3*Math.floor(y/H)
export const origin=i=>[i%3*W,Math.floor(i/3)*H]
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const pick=a=>a[Math.floor(Math.random()*a.length)]
export const walls=[]
for(let i=0;i<6;i++){
  const [x,y]=origin(i)
  function wall(a,b,w,h){walls.push({x:x+a+w/2,y:y+b+h/2,w,h,wall:true})}
  if(i<3)wall(0,0,W,62)
  else{wall(0,-10,252,72);wall(408,-10,252,72);wall(0,H-15,W,15)}
  if(i%3===0)wall(0,0,16,H)
  else{wall(-10,0,20,193);wall(-10,346,20,154)}
  if(i%3===2)wall(W-16,0,16,H)
}
// name, action, points, physical width/depth, height of marker, traits.
// F = premium, T = theft, H = hiding spot. Small objects can be walked over.
const types={
  sofa:['Scratch couch',75,205,78,86,'H'],glass:['Smash glass',50,74,48,73,'H'],
  plant:['Tip plant',150,48,37,88],tree:['Topple tree',500,84,54,155,'F'],
  rug:['Barf on rug',300,0,0,12,'F'],remote:['Bury remote',100,0,0,20,'T'],
  vase:['Shatter vase',225,56,42,75,'F'],fish:['Free goldfish',175,74,44,75],
  chicken:['Steal chicken',750,112,62,91,'T'],toast:['Steal toast',200,77,55,74,'T'],
  cake:['Lick frosting',250,92,56,88,'F'],milk:['Spill milk',125,68,52,72],
  bin:['Raid trash',150,48,38,62],pizza:['Steal pizza',200,0,0,22,'T'],
  tp:['Unroll paper',100,40,27,52],duck:['Kidnap duck',125,0,0,29,'T'],
  bath:['Bubble flood',275,186,78,72,'H'],perfume:['Spray cologne',200,77,40,76,'F'],
  towel:['Steal towel',100,0,0,19,'T'],bed:['Shred duvet',225,182,110,106,'HF'],
  alarm:['Set 3 AM alarm',175,66,49,71],pillow:['Explode pillow',150,0,0,23],
  slipper:['Steal slipper',100,0,0,18,'T'],laptop:['Sit on keys',100,164,62,90,'H'],
  books:['Dump books',125,74,46,69],mug:['Spill coffee',150,68,44,66,'H'],
  printer:['Print 99 cats',275,90,54,72,'F'],files:['Shred taxes',250,0,0,20],
  sock:['Steal sock',50,0,0,19,'T'],clothes:['Scatter laundry',150,84,51,57],
  washer:['Extra spin',250,106,75,97,'F'],soap:['Pop suds',125,66,43,75],
  yarn:['Unwind yarn',100,0,0,26,'T']
}
const layout=[
  [['tree',100,160],['sofa',312,135],['plant',570,126],['glass',207,260],['remote',395,220],['rug',333,340],['vase',108,405],['fish',547,397]],
  [['milk',93,128],['chicken',300,130],['toast',482,130],['bin',591,158],['pizza',167,299],['cake',514,367],['glass',104,406]],
  [['tp',90,132],['bath',318,128],['perfume',542,130],['duck',271,262],['plant',112,404],['towel',427,365],['tp',584,399]],
  [['alarm',79,148],['bed',207,160],['pillow',371,200],['plant',558,139],['slipper',194,311],['rug',371,339],['vase',97,405],['yarn',555,399]],
  [['books',117,130],['laptop',472,146],['mug',592,142],['files',267,218],['sofa',174,382],['printer',517,384],['yarn',389,348]],
  [['washer',120,137],['soap',237,134],['clothes',492,147],['sock',165,248],['towel',492,302],['clothes',124,393],['yarn',288,384],['sock',566,400]]
]
function objects(){
  return layout.flatMap((list,i)=>list.map(([type,u,v])=>{
    const [x,y]=origin(i),[action,value,w,h,height,traits='']=types[type]
    return {type,x:x+u,y:y+v,room:i,action,value,w,h,height,traits,broken:false}
  }))
}
const gap=(x,y,b)=>Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w/2),Math.max(0,Math.abs(y-b.y)-b.h/2))
export function blocked(x,y,blocks,r=18){
  return x<r||x>W*3-r||y<r||y>H*2-r||blocks.some(b=>gap(x,y,b)<r)
}
// A small navigation grid lets both housemates route through doors and around solid furniture.
const cell=20,cols=W*3/cell,rows=H*2/cell
const index=p=>Math.floor(p.x/cell)+Math.floor(p.y/cell)*cols
const centre=i=>({x:(i%cols+.5)*cell,y:(Math.floor(i/cols)+.5)*cell})
function route(g,a,b){
  const start=index(a),prev=new Int16Array(g.grid.length).fill(-1),queue=[start]
  let end=start,best=Infinity
  prev[start]=start
  for(let n=0;n<queue.length;n++){
    const id=queue[n],d=dist(centre(id),b)
    if(d<best){best=d;end=id}
    if(d<14)break
    for(const j of [id-1,id+1,id-cols,id+cols]){
      if(g.grid[j]&&prev[j]===-1){prev[j]=id;queue.push(j)}
    }
  }
  const path=[]
  while(end!==start){path.push(centre(end));end=prev[end]}
  return path
}
const actor=(x,y)=>({x,y,path:[],wait:0,face:1,moving:false})
const spawn=()=>({x:320,y:268,z:0,face:1,dx:1,dy:0,moving:false})
const dadSpawn=()=>({...actor(970,290),face:-1,replan:0})
const ease=(v,a,b)=>{
  const n=Math.min(1,Math.max(0,(v-a)/(b-a)))
  return n*n*(3-2*n)
}
const mix=(a,b,f)=>a+(b-a)*f
const sentences=[
  'SENTENCED TO CUDDLES!',
  'APPREHENDED BY THE FOOD DISPENSER!',
  'UNAUTHORIZED AFFECTION!',
  'YOUR CRIMINAL CAREER IS ON PAWS.'
]
// Draw without replacement. Tippy always gets his own line once in three arrests.
function captions(k){
  const deck=[...sentences]
  const lines=[]
  for(let i=0;i<3;i++)lines.push(deck.splice(Math.floor(Math.random()*deck.length),1)[0])
  if(k.id===0)lines[Math.floor(Math.random()*3)]='TIPPY: PLEASE LIFT WITH YOUR LEGS.'
  return lines
}
export function createRound(k,play=()=>{}){
  const items=objects(),blocks=walls.concat(items.filter(it=>it.w))
  const grid=Array.from({length:rows*cols},(_,id)=>{
    const p=centre(id);return !blocked(p.x,p.y,blocks,20)
  })
  return {k,play,items,blocks,grid,p:spawn(),dad:dadSpawn(),bot:actor(510,790),
    get lives(){return 3-this.caught},capture:null,captions:captions(k),ended:false,
    time:90,elapsed:0,score:0,cost:0,crimes:0,caught:0,combo:0,max:0,chain:0,tally:{},
    active:0,cool:0,swipe:0,still:0,sitting:false,hiding:false,stun:0,grace:0,
    notice:'',noteTime:0,warning:0,investigate:0,force:0,jump:null,effects:[],soundWait:0,repel:0}
}
const quips=['Furniture has left the chat.','No remorse detected.','The defendant pleads adorable.',
  'Financial damage is increasing.','Human morale declining.','Security footage mysteriously unavailable.',
  'The dog did it.','We don’t even have a dog.','That was like that before.','An excellent use of paws.',
  'Two brain cells. Zero witnesses.','This is why we can’t have things.']
const jokes={chicken:'The chicken has been liberated.',laptop:'Email sent to EVERYONE.',tp:'A very long receipt.',rug:'A limited-edition scented rug.',printer:'99 copies. All of your butt.',fish:'He lives in the bathtub now.',alarm:'3 AM is breakfast time.',vase:'It was a puzzle all along.',files:'Audit me. I dare you.',sock:'The dryer takes the blame.',tree:'Merry CRASH-mas!',milk:'There’s no use crying.',duck:'No ransom. Just squeaks.'}
function say(g,msg,seconds=1.9){
  g.notice=msg;g.noteTime=seconds
}
function fx(g,kind,x,y,text,color,life=1){
  g.effects.push({kind,x,y,text,color,life,age:0})
}
export function targets(g,r=82){
  const {p}=g
  return g.items.filter(it=>!it.broken&&it.room===room(p.x,p.y)&&gap(p.x,p.y,it)<=r)
    .sort((a,b)=>gap(p.x,p.y,a)-gap(p.x,p.y,b))
}
// Point through the appropriate doorway after clearing a room. A guide to a
// distant item should never send a player straight into the dividing wall.
export function guide(g){
  const {p}=g,here=room(p.x,p.y),[x,y]=origin(here)
  const choices=g.items.filter(it=>!it.broken)
  const byDistance=(a,b)=>dist(p,a)-dist(p,b)
  const local=choices.filter(it=>it.room===here).sort(byDistance)[0]
  if(local)return local
  const next=choices.sort(byDistance)[0]
  if(!next)return null
  const [tx,ty]=origin(next.room)
  if(tx!==x){
    const d=Math.sign(tx-x),exit=x+W/2+d*W/2
    return {x:exit+d*(Math.abs(p.y-y-270)<58?75:-46),y:y+270,room:here+d}
  }
  const d=Math.sign(ty-y),exit=y+H/2+d*H/2
  return {x:x+330,y:exit+d*(Math.abs(p.x-x-330)<58?85:-78),room:here+3*d}
}
function alertDad(g){
  if(g.grace>0||g.k.id===7&&g.active>0)return
  // A crash gives Dad a burst of speed. He also follows a quiet cat.
  g.investigate=2.4
  g.dad.replan=0
}
function smash(g,r=82,all=false,launch=false){
  const victims=targets(g,r)
  if(!all)victims.splice(1)
  g.swipe=.29;g.still=0;g.sitting=g.hiding=false
  if(!victims.length){
    if(!all){g.play('miss');fx(g,'slash',g.p.x+g.p.face*34,g.p.y-29,null,null,.2)}
    return
  }
  alertDad(g)
  for(const it of victims){
    it.broken=true;it.at=g.elapsed;it.launch=launch
    g.crimes++;g.combo=Math.min(5,g.combo+1);g.max=Math.max(g.max,g.combo);g.chain=5
    const bonus=g.active<=0?1:g.k.id===2?2:
      (g.k.id===3&&it.traits.includes('F')||g.k.id===9&&it.traits.includes('T'))?3:1
    const points=it.value*g.combo*bonus
    g.score+=points;g.cost+=Math.ceil(it.value*(it.traits.includes('F')?4.39:.73))
    const record=g.tally[it.action]??={count:0,value:it.value}
    record.count++
    const y=it.y-it.height*.5
    fx(g,'score',it.x,y,'+'+points.toLocaleString('en-US')+(bonus>1?'  BONUS!':''),bonus>1?'#a0fff0':'#ffe455',1.3)
    fx(g,launch?'blast':'confetti',it.x,y,null,null,launch?1.25:.74)
    g.force=Math.max(g.force,.12)
  }
  const t=victims[0].type
  g.play(['glass','vase','mug','perfume','fish'].includes(t)?'glass':['chicken','sock','duck','pizza','slipper'].includes(t)?'steal':t==='rug'?'barf':'crash')
  if(g.k.id===0&&all)say(g,'Tippy has exceeded the structural capacity of the furniture.',2.7)
  else if(jokes[t]||Math.random()<.51)say(g,jokes[t]||pick(g.k.id<3?[...quips,'Orange cat behavior confirmed.']:quips))
}
function power(g){
  const {p,k}=g
  g.cool=18;g.active=[.55,.58,9,12,9,9,.7,12,7,12][k.id]
  say(g,k.skill+'!',1.6)
  g.play(k.id===6?'sneeze':k.id===0?'flop':'power')
  if(k.id===0||k.id===6){
    const sneeze=k.id===6
    g.force=.35
    fx(g,'ring',p.x,p.y,sneeze?235:200,sneeze?'#cdfbff':'#ffda32',.54)
    smash(g,sneeze?235:200,true,sneeze)
    if(sneeze)say(g,'AH… AH… A-CHOOOO!',1.6)
  }
  if(k.id===1){
    // Try the directed leap first, then nearby angles. Walls are never jumpable.
    let best=0,angle=Math.atan2(p.dy,p.dx)
    for(const a of [0,.45,-.45,1,-1,1.57,-1.57,Math.PI]){
      const dx=Math.cos(angle+a),dy=Math.sin(angle+a)
      for(let d=5;d<=255;d+=5){
        const x=p.x+dx*d,y=p.y+dy*d
        if(blocked(x,y,walls))break
        if(!blocked(x,y,g.blocks)&&d>best){best=d;g.jump={x:p.x,y:p.y,dx:dx*d,dy:dy*d}}
      }
      if(best>125)break
    }
  }
}
function advance(a,goal,speed,dt){
  const d=dist(goal,a),f=Math.min(1,speed*dt/(d||1))
  if(Math.abs(goal.x-a.x)>2)a.face=Math.sign(goal.x-a.x)
  a.x+=(goal.x-a.x)*f;a.y+=(goal.y-a.y)*f
  a.moving=d>.1
  return f>=1||d<.1
}
function patrol(g,bot,dt){
  if(bot.wait>0){bot.wait-=dt;return}
  if(!bot.path.length){
    bot.path=route(g,bot,{x:50+Math.random()*(W*3-100),y:95+Math.random()*(H*2-160)})
    bot.wait=.22
    return
  }
  if(advance(bot,bot.path.at(-1),117,dt))bot.path.pop()
}

// Chase the current player, re-routing through doors when line of travel is
// blocked. Never use screen distance alone to grab someone across a wall.
function clear(g,a,b,r){
  const count=Math.ceil(dist(a,b)/7)
  for(let i=1;i<=count;i++){
    if(blocked(mix(a.x,b.x,i/count),mix(a.y,b.y,i/count),g.blocks,r))return false
  }
  return true
}
export function pursuitSpeed(g){
  return Math.min(264,119+g.elapsed*1.55+g.caught*24+Math.min(19,g.crimes)+
    (g.investigate>0?24:0))
}
export function protectedCat(g){
  return g.grace>0||g.hiding||g.jump!==null||(g.active>0&&g.k.id===7)
}
function pursue(g,dt){
  const {p,dad}=g
  dad.moving=false
  if(protectedCat(g)){dad.replan=0;return}
  const speed=pursuitSpeed(g)
  dad.replan-=dt
  if(dad.replan<=0){
    dad.path=clear(g,dad,p,17)?[]:route(g,dad,p)
    dad.replan=.23-g.caught*.04
  }
  if(dad.path.length){
    if(advance(dad,dad.path.at(-1),speed,dt))dad.path.pop()
  }else if(clear(g,dad,p,15)){
    advance(dad,p,speed,dt)
  }else dad.replan=0
  const distance=dist(p,dad)
  if(distance<224&&!g.warning){g.play('dad');g.warning=2.3}
  if(distance<=42&&clear(g,dad,p,7))capture(g)
}
function capture(g){
  const {p,dad}=g
  const lift=g.k.id===0?1.52:.8
  g.capture={
    message:g.captions[g.caught],age:0,lift,hold:lift+.72,
    catX:p.x,catY:p.y,dadX:dad.x,dadY:dad.y,side:p.x>=dad.x?1:-1
  }
  g.warning=g.combo=g.chain=g.investigate=g.stun=g.swipe=g.force=g.noteTime=0
  g.effects.length=0
  dad.path.length=0
  p.moving=dad.moving=g.sitting=g.hiding=false
  positionPickup(g)
  g.play('caught')
}

// Keep the player on the actual floor until both hands arrive. Once gripped,
// the player's world position and elevation share the arms' moving anchor.
function positionPickup(g){
  const {capture:s,p,dad}=g,t=s.age,heavy=g.k.id===0
  const approach=ease(t,0,.38)
  const reach=ease(t,.25,.76)
  const lift=ease(t,s.lift,s.hold)
  const attempt=heavy?ease(t,.77,1.07)-ease(t,1.07,1.34):0
  const exert=heavy&&t>.75&&t<s.hold
  const shake=exert?Math.sin(t*62)*1.3:0
  const held=Math.max(0,t-s.hold)
  const sway=Math.sin(held*5)*3.7
  const bounce=Math.sin(held*15)*Math.exp(-held*5)*5
  dad.x=mix(s.dadX,s.catX-s.side*29,approach)
  dad.y=mix(s.dadY,s.catY-2,approach)
  const grip={
    x:mix(s.catX,dad.x,lift)+sway+shake,
    y:mix(s.catY,dad.y,lift),
    z:lift*(heavy?62:67)+attempt*16+bounce+shake+Math.abs(sway)*.6
  }
  Object.assign(s,{reach,rise:lift,attempt,exert,shake,sway,bounce,grip,
    phase:t>=s.hold?'hold':t>=s.lift?'lift':'reach'})
  Object.assign(p,grip)
}
function cuddle(g,dt){
  const scene=g.capture,from=scene.age
  scene.age=Math.min(scene.hold+2,from+dt)
  positionPickup(g)
  const cue=(at,name)=>{
    if(from<at&&scene.age>=at)g.play(name,g.k.id)
  }
  if(g.k.id===0){cue(.78,'heave');cue(1.19,'sproing')}
  cue(scene.lift,'lift')
  cue(scene.hold,'protest')
  cue(scene.hold+.69,'heart')
  cue(scene.hold+1.18,'protest')
  if(scene.age<scene.hold+2)return
  g.caught++
  if(!g.lives){g.ended=true;return}
  g.capture=null
  Object.assign(g.p,spawn())
  g.dad=dadSpawn()
  g.still=0;g.sitting=g.hiding=false
  g.grace=3
  g.play('return')
}
function hazards(g,dt){
  pursue(g,dt)
  if(g.capture)return
  const {bot,p}=g
  patrol(g,bot,dt)
  if(!g.jump&&!g.grace&&dist(p,bot)<44&&!g.hiding&&g.repel<=0){
    g.repel=3.8;g.stun=.56;g.force=.22;bot.path.length=0
    g.play('beep');say(g,'Unauthorized vacuum ride!',1.5)
  }
}
export function step(g,input,dt){
  if(g.ended)return
  if(g.capture){cuddle(g,dt);return}
  g.time=Math.max(0,g.time-dt);g.elapsed+=dt
  if(g.time<=1e-9){g.time=0;g.ended=true;return}
  for(const k of ['active','cool','chain','swipe','grace','stun','noteTime','warning','investigate','force','soundWait','repel'])g[k]=Math.max(0,g[k]-dt)
  if(g.grace<1e-9)g.grace=0
  if(!g.chain)g.combo=0
  g.effects=g.effects.filter(f=>(f.age+=dt)<f.life)
  const {p,k}=g,{x,y}=input,len=Math.hypot(x,y)
  p.moving=len>.12&&!g.stun&&!g.jump
  if(p.moving){
    p.dx=x/len;p.dy=y/len
    if(Math.abs(x)>.12)p.face=Math.sign(x)
    const speed=(g.active&&k.id===4?356:g.active&&k.id===8?392:k.id===0?199:218)*Math.min(1,len)*dt
    if(!blocked(p.x+p.dx*speed,p.y,g.blocks))p.x+=p.dx*speed
    if(!blocked(p.x,p.y+p.dy*speed,g.blocks))p.y+=p.dy*speed
    if(g.active&&(k.id===4||k.id===8)&&!g.soundWait){g.soundWait=.09;fx(g,'dust',p.x,p.y,null,null,.34)}
  }
  if(input.power&&!g.cool&&!g.stun)power(g)
  if(g.jump){
    const j=g.jump,t=1-g.active/.58
    p.x=j.x+j.dx*t;p.y=j.y+j.dy*t
    if(!g.active){g.jump=null;g.force=.22;smash(g,123,true)}
  }else if(!g.stun&&!g.swipe){
    if(k.id===8&&g.active&&targets(g,95).length)smash(g,95,true)
    else if(input.swipe)smash(g,k.id===5&&g.active?161:82,k.id===5&&g.active)
  }
  g.still=p.moving||g.swipe||g.jump||g.stun?0:g.still+dt
  g.sitting=g.still>.45&&g.still<2.45
  g.hiding=g.sitting&&g.items.some(b=>b.traits.includes('H')&&gap(p.x,p.y,b)<52)
  hazards(g,dt)
}
export function summary(g){
  const favorite=Object.entries(g.tally).sort((a,b)=>b[1].count-a[1].count||b[1].value-a[1].value)[0]?.[0]||'Loitering'
  const rank=g.k.id<3&&g.score>=12500?'Uninsurable Orange Object':
    ['Suspiciously Innocent','Petty Purrpetrator','Domestic Menace','Feline Felon','Insurance Liability','International Cat Criminal'][[1,1000,3500,7500,15000].filter(n=>g.score>=n).length]
  return {favorite,rank}
}
