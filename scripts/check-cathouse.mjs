// Headless logic regressions. Run with node scripts/check-cathouse.mjs.
import assert from 'node:assert/strict'
import {cats} from '../public/cathouse/cats.js'
import {blocked,pursuitSpeed,createRound,step,targets,summary,dist,room,W,H} from '../public/cathouse/engine.js'

const make=id=>createRound(cats[id])
function tick(g,input={},n=1){
  for(let j=0;j<n;j++)step(g,{x:0,y:0,...input},1/60)
}
const special={power:true}
const swipe={swipe:true}
assert.equal(cats.length,10)
for(const k of cats){
  const g=make(k.id)
  assert(!blocked(g.p.x,g.p.y,g.blocks))
  tick(g,special)
  assert.equal(g.cool,18)
  tick(g,special)
  assert(g.cool<18)
}
const tippy=make(0)
tick(tippy,special)
assert.equal(tippy.crimes,5);assert.equal(tippy.score,3500)
assert.equal(tippy.max,5);assert.equal(summary(tippy).favorite,'Topple tree')
tick(tippy,{},301);assert.equal(tippy.combo,0)
const spidy=make(1)
spidy.p.x=200;spidy.p.y=343;spidy.p.dx=0;spidy.p.dy=-1
tick(spidy,special);assert(spidy.jump)
tick(spidy,{},36)
assert(spidy.p.y<240&&!blocked(spidy.p.x,spidy.p.y,spidy.blocks))
assert(spidy.crimes>0)
for(const [id,points] of [[2,600],[3,900],[4,300]]){
  const g=make(id)
  tick(g,{...swipe,...special});assert.equal(g.score,points)
}
const socks=make(4)
tick(socks,{x:1,...special},30);assert(socks.p.x>490)
const meany=make(5)
tick(meany,{...swipe,...special});assert(meany.crimes>=3)
const wheezy=make(6)
tick(wheezy,special)
assert(wheezy.items.filter(it=>it.launch).length>tippy.crimes)
for(const id of [0,7]){
  const g=make(id)
  Object.assign(g.dad,{x:320,y:268})
  tick(g,{...swipe,power:id===7})
  assert.equal(!!g.capture,id!==7)
  assert.equal(g.caught,0)
  assert.equal(Math.ceil(g.time),90)
}

// A capture suspends the simulation, even if the player holds both controls.
// Exercise three pickups with every cat and check the moment immunity expires.
for(const k of cats){
  const sounds=[],round=createRound(k,name=>sounds.push(name))
  const captions=new Set()
  assert.equal(round.lives,3)
  for(let i=0;i<3;i++){
    const target=round.items.find(it=>!it.broken&&!it.w&&it.room===i+1)
    const pos={x:target.x,y:target.y}
    Object.assign(round.p,pos);Object.assign(round.dad,pos)
    tick(round,swipe)
    const {capture,score,time,crimes,elapsed,cost}=round
    assert.equal(capture.phase,'reach');assert(target.broken);assert.equal(round.lives,3-i)
    const player=round.p,bot={...round.bot,path:[...round.bot.path]}
    assert.equal(player.z,0)
    captions.add(capture.message)
    const broken=round.items.filter(it=>it.broken)
    assert.equal(broken.length,i+1)
    const buttons={x:1,y:1,swipe:true,power:true}
    let frames=0
    const phases=new Set()
    while(capture.phase!=='hold'&&frames++<145){
      phases.add(capture.phase)
      tick(round,buttons)
      assert.equal(round.p,player)
      assert.deepEqual([player.x,player.y,player.z],[capture.grip.x,capture.grip.y,capture.grip.z])
    }
    assert.deepEqual([...phases],['reach','lift'])
    assert.equal(capture.phase,'hold')
    assert(player.z>55&&Math.abs(player.x-round.dad.x)<5)
    tick(round,buttons,119)
    assert.equal(round.capture,capture)
    assert(!round.ended&&round.lives===3-i)
    for(let n=0;n<3&&!round.ended&&round.capture;n++)tick(round,buttons)
    assert.equal(round.lives,2-i)
    assert.deepEqual(round.bot,bot)
    assert.deepEqual([round.score,round.time,round.crimes,round.elapsed,round.cost],[score,time,crimes,elapsed,cost])
    assert.deepEqual(round.items.filter(it=>it.broken),broken)
    assert.equal(round.caught,i+1)
    if(i===2){
      assert(round.ended&&round.capture===capture)
      assert.equal(round.grace,0)
      assert(time>0)
      const frozen=JSON.stringify(round)
      tick(round,buttons,600)
      assert.equal(JSON.stringify(round),frozen)
      break
    }
    assert.equal(round.capture,null);assert.equal(round.ended,false)
    assert.deepEqual([round.p.x,round.p.y,round.p.z,round.grace],[320,268,0,3])
    assert.deepEqual([round.dad.x,round.dad.y,round.dad.path],[970,290,[]])
    Object.assign(round.dad,{x:320,y:268})
    tick(round,{},179)
    assert(round.grace>0&&!round.capture)
    Object.assign(round.dad,{x:970,y:290})
    tick(round)
    assert.equal(round.grace,0)
  }
  assert.equal(captions.size,3)
  assert.equal(captions.has('TIPPY: PLEASE LIFT WITH YOUR LEGS.'),k.id===0)
  assert.equal(sounds.filter(s=>s==='protest').length,6)
  assert.equal(sounds.filter(s=>s==='heave').length,k.id===0?3:0)
  assert.equal(sounds.filter(s=>s==='return').length,2)
}
const barney=make(8)
tick(barney,{...special,x:1},30)
assert(barney.crimes>0&&barney.p.x>505)
const claire=make(9)
Object.assign(claire.p,{x:395,y:220})
tick(claire,{...swipe,...special});assert.equal(claire.score,300)
const safe=make(1)
safe.p.y=202
tick(safe,{},40);assert(safe.hiding&&safe.sitting)
tick(safe,{y:-1},60);assert(safe.p.y>=192&&!safe.sitting)
tick(safe,{y:1},60*5);assert(safe.p.y<=H*2-33)
const robot=make(1)
Object.assign(robot.bot,{x:320,y:268})
tick(robot);assert(robot.stun>0&&robot.repel>0)
// Dad must reach quiet players through doors in every room without the help of a crash.
for(const [x,y] of [[60,266],[1200,276],[1880,276],[60,770],[1010,775],[1900,780]]){
  const chase=make(0)
  assert(!blocked(x,y,chase.blocks))
  Object.assign(chase.p,{x,y})
  const initial=pursuitSpeed(chase)
  for(let i=0;i<1800&&!chase.capture;i++)tick(chase)
  assert(chase.capture,'Dad failed to reach '+x+','+y)
  assert(pursuitSpeed(chase)>initial)
}
const quiet=make(0)
tick(quiet,{},2400)
assert(quiet.ended&&quiet.lives===0&&quiet.time>0&&quiet.crimes===0)
const timed=make(0)
timed.grace=100
tick(timed,{},5399);assert(timed.time>0&&timed.time<.02)
tick(timed,{},2);assert.equal(timed.time,0);assert(timed.ended&&!timed.capture&&timed.lives===3)
assert.equal(summary(quiet).rank,'Suspiciously Innocent')

// Flood-fill all walkable cells from spawn. Exercise each item from a legal,
// reachable point at which that particular crime is the first swipe target.
const g=make(0),start=13*(W*3/20)+16,reachable=new Set([start]),found=new Map()
const cols=W*3/20
for(const n of reachable){
  const x=n%cols*20+10,y=Math.floor(n/cols)*20+10
  Object.assign(g.p,{x,y})
  const it=targets(g)[0]
  if(it&&!found.has(it))found.set(it,{x,y})
  for(const j of [n-1,n+1,n-cols,n+cols])if(g.grid[j])reachable.add(j)
}
assert.deepEqual(g.items.filter(it=>!found.has(it)).map(it=>it.type),[])
for(const [it,pos] of found){
  const run=make(0)
  assert.equal(room(pos.x,pos.y),it.room)
  Object.assign(run.p,pos)
  tick(run,swipe)
  assert.equal(run.score,it.value)
  assert(run.items.find(b=>!dist(b,it)).broken)
  assert.equal(run.crimes,1)
}
console.log('Cat House PASS: 10 powers, '+found.size+' reachable crimes, 30 pickups and holds, six-room pursuit, immunity, collision, hiding, hazards, combos and timer.')
