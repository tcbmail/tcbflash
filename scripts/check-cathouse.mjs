// Headless logic regressions. Run with node scripts/check-cathouse.mjs.
import assert from 'node:assert/strict'
import {cats} from '../public/cathouse/cats.js'
import {blocked,createRound,step,targets,summary,dist,room,W,H} from '../public/cathouse/engine.js'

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
  assert.equal(g.caught,id===7?0:1)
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
    assert(capture);assert(target.broken);assert.equal(round.lives,2-i)
    captions.add(capture.message)
    const broken=round.items.filter(it=>it.broken)
    assert.equal(broken.length,i+1)
    let frames=0
    while(round.capture&&!round.ended&&frames++<270)tick(round,{x:1,y:1,swipe:true,power:true})
    assert(frames<270)
    assert.deepEqual([round.score,round.time,round.crimes,round.elapsed,round.cost],[score,time,crimes,elapsed,cost])
    assert.deepEqual(round.items.filter(it=>it.broken),broken)
    assert.equal(round.caught,i+1)
    if(i===2){
      assert(round.ended&&round.capture===capture)
      assert.equal(round.grace,0)
      assert(time>0)
      tick(round,swipe,60);assert.equal(round.time,time)
      break
    }
    assert.equal(round.capture,null);assert.equal(round.ended,false)
    assert.deepEqual([round.p.x,round.p.y,round.grace],[320,268,3])
    Object.assign(round.dad,{x:320,y:268,wait:5})
    round.guilt=5
    tick(round,{x:.2},179)
    assert.equal(round.grace>0,true);assert.equal(round.caught,i+1)
    // Clear this synthetic disturbance and end the full three seconds.
    round.guilt=0;tick(round)
    assert.equal(round.grace,0)
  }
  assert.equal(captions.size,3)
  assert.equal(captions.has('TIPPY: PLEASE LIFT WITH YOUR LEGS.'),k.id===0)
  assert.equal(sounds.filter(s=>s==='protest').length,3)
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
const quiet=make(0)
tick(quiet,{},5399);assert(quiet.time>0&&quiet.time<.02)
tick(quiet,{},2);assert.equal(quiet.time,0);assert(quiet.ended&&!quiet.capture&&quiet.lives===3)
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
console.log('Cat House PASS: 10 powers, '+found.size+' reachable crimes, 30 cuddles, immunity, collision, hiding, hazards, combos and timer.')
