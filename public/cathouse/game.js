import {cats} from './cats.js'
import {setupMenu,showCat,hero,mug} from './menu.js'
import {createRound,step,room,rooms,dist,summary,guide} from './engine.js'
import {render} from './house.js'
import {drawCuddle,custodyPortrait} from './cuddles.js'
import {unlock,play,mute,music} from './sound.js'

const $=id=>document.getElementById(id),modal=$('modal')
const number=n=>n.toLocaleString('en-US')
function label(id,value){
  const el=$(id),text=String(value)
  if(el.textContent!==text)el.textContent=text
}
function read(key){
  try{return Number(localStorage.getItem('cathouse.'+key))||0}catch{return 0}
}
function save(key,value){
  try{localStorage.setItem('cathouse.'+key,String(value))}catch{/* Private mode can block storage. */}
}
let k=cats[0],g,mode='menu',last=0,pop=0,muted=!!read('mute'),best=read('best')
let touch=navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches
let stick=null,action=null,joyX=0,joyY=0,power=false,tap=false
const keys=new Set()
function resetInput(){
  keys.clear();stick=action=null;joyX=joyY=0;power=tap=false
  $('nub').style.transform=''
}
// Copy the local symbols into each SVG. A <use> URL would be resolved
// against the asset base instead of the current slashless document on Safari.
function icon(el,id){
  const symbol=$(id)
  el.setAttribute('viewBox',symbol.getAttribute('viewBox'))
  el.replaceChildren(...Array.from(symbol.children,node=>node.cloneNode(true)))
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon))
function setMute(){
  mute(muted)
  $('mute').setAttribute('aria-label',muted?'Turn sound on':'Mute sound')
  icon($('mute').firstChild,muted?'silent':'sound')
}
setMute()
$('mute').onclick=()=>{unlock();muted=!muted;setMute();save('mute',+muted);if(!muted)play('meow',k.id)}
function select(next){
  k=next;showCat(k);pop=performance.now();unlock();play('meow',k.id)
}
function menu(){
  mode='menu';modal.close();resetInput();g=null
  $('menu').hidden=false;$('game').hidden=true;$('pause').hidden=true;$('help').hidden=false
  label('best',number(best));showCat(k)
}
function view(id){
  for(const sec of modal.querySelectorAll('section'))sec.hidden=sec.id!==id
  if(!modal.open)modal.showModal()
}
function start(){
  unlock();modal.close();resetInput();document.activeElement.blur()
  $('menu').hidden=true;$('game').hidden=false;$('game').classList.toggle('touch',touch)
  $('pause').hidden=false;$('help').hidden=true
  g=createRound(k,play);mode='play';last=performance.now();play('meow',k.id)
  draw()
}
function pause(){
  if(mode!=='play')return
  mode='pause';resetInput();label('quip',k.name+' says “'+k.quip+'”');view('rest')
}
function resume(){
  unlock();modal.close();resetInput();last=performance.now();mode='play'
}
function finish(){
  mode='report';resetInput();play('finish')
  const {favorite,rank}=summary(g)
  const isBest=g.score>best
  best=Math.max(g.score,best);save('best',best)
  const personal=Math.max(read(k.name),g.score)
  save(k.name,personal)
  $('gameOver').hidden=g.lives>0
  if(!g.lives)custodyPortrait($('mug'),k)
  else mug(k)
  label('rank',rank);label('total',number(g.score)+' pts')
  label('personal',isBest?'New household record!':k.name+'’s best · '+number(personal))
  const facts=[['Estimated damage','$'+number(g.cost)],['Crimes committed',g.crimes],['Favorite crime',favorite],['Times caught',g.caught],['Highest combo',g.max+'×']]
  $('facts').replaceChildren()
  for(const [a,b] of facts){
    const dt=document.createElement('dt'),dd=document.createElement('dd')
    dt.textContent=a;dd.textContent=b;$('facts').append(dt,dd)
  }
  label('defense',g.crimes===0?k.name+' was paid off in tuna.':k.name+'’s defense: “'+k.quip+'”')
  $('manual').hidden=true
  $('shareScore').lastChild.nodeValue='Share'
  view('report')
}
$('shareScore').onclick=async()=>{
  const url='https://tcbflash.com/cathouse'
  const text=k.name+' committed '+g.crimes+' cat crimes and scored '+number(g.score)+' points in Cat House! Can you beat that?'
  if(navigator.share)try{await navigator.share({title:'Cat House: Maximum Catastrophe',text,url});return}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);$('shareScore').lastChild.nodeValue='Copied!'}
  catch{$('manual').hidden=false;$('manual').value=text+' '+url;$('manual').select()}
}
$('start').onclick=$('replay').onclick=$('restart').onclick=start
$('help').onclick=()=>view('guide')
$('okay').onclick=()=>modal.close()
$('pause').onclick=pause;$('resume').onclick=resume
document.querySelectorAll('.choose').forEach(el=>el.onclick=menu)
modal.oncancel=e=>{e.preventDefault();if(mode==='pause')resume();else if(mode==='menu')modal.close();else menu()}
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})

// Independent pointer capture keeps the joystick active while another thumb swipes.
function move(e){
  if(e.pointerId!==stick)return
  const box=$('stick').getBoundingClientRect(),r=box.width*.32
  const dx=(e.clientX-box.left-box.width/2)/r,dy=(e.clientY-box.top-box.height/2)/r
  const d=Math.max(1,Math.hypot(dx,dy))
  joyX=dx/d;joyY=dy/d
  $('nub').style.transform='translate('+joyX*r+'px,'+joyY*r+'px)'
}
function down(e){
  if(mode!=='play'||g.capture)return
  e.preventDefault()
  const el=e.currentTarget
  if(el.id==='stick'&&stick===null){stick=e.pointerId;move(e)}
  if(el.id==='action'&&action===null){action=e.pointerId;tap=true}
  if(el.id==='special')power=true
  el.setPointerCapture(e.pointerId)
}
function up(e){
  if(e.pointerId===stick){stick=null;joyX=joyY=0;$('nub').style.transform=''}
  if(e.pointerId===action)action=null
}
for(const id of ['stick','action','special']){
  const el=$(id)
  el.onpointerdown=down
  el.onpointercancel=el.onpointerup=el.onlostpointercapture=up
}
$('stick').onpointermove=move
document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'){touch=true;$('game').classList.add('touch')}
})
$('game').oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
  if(modal.open)return
  if(mode==='menu'){
    if(e.code.startsWith('Arrow')){
      e.preventDefault()
      const delta={ArrowDown:5,ArrowUp:-5,ArrowRight:1,ArrowLeft:-1}[e.code]
      select(cats[(k.id+delta+10)%10]);$('start').focus()
    }else if(e.code==='Enter'&&document.activeElement===document.body)start()
    return
  }
  if(mode!=='play')return
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
  if(!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE','Space'].includes(e.code))return
  e.preventDefault()
  if(g.capture||e.repeat)return
  keys.add(e.code)
  if(!e.repeat&&e.code==='KeyE')power=true
  if(!e.repeat&&e.code==='Space')tap=true
})
window.addEventListener('keyup',e=>keys.delete(e.code))
const held=(a,b)=>Number(keys.has(a)||keys.has(b))
function draw(){
  const capturing=!!g.capture
  $('game').classList.toggle('capturing',capturing)
  $('arrest').hidden=!capturing
  const paws=$('lives')
  if(paws.dataset.count!==String(g.lives)){
    paws.dataset.count=g.lives
    paws.setAttribute('aria-label',g.lives+(g.lives===1?' life left':' lives left'))
    Array.from(paws.children).forEach((paw,i)=>paw.classList.toggle('lost',i>=g.lives))
  }
  const seconds=Math.ceil(g.time),active=Math.ceil(g.active),cd=Math.ceil(g.cool)
  label('timer',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'))
  $('timer').classList.toggle('urgent',seconds<=10)
  label('score',number(g.score))
  if(capturing){
    // Paint the empty backdrop once and refresh it after a phone rotation.
    const scene=g.capture,board=$('house')
    if(scene.width!==board.clientWidth||scene.height!==board.clientHeight){
      scene.width=board.clientWidth;scene.height=board.clientHeight
      render(board,g,touch)
    }
    label('sentence',scene.message)
    drawCuddle($('cuddle'),g)
    return
  }
  const near=render($('house'),g,touch)
  const here=room(g.p.x,g.p.y)
  if(g.lastRoom!==here||g.mapCount!==g.crimes){
    label('roomName',rooms[here])
    Array.from($('mini').children).forEach((el,i)=>{
      el.className=i===here?'here':g.items.some(it=>it.room===i&&!it.broken)?'open':''
    })
    g.lastRoom=here;g.mapCount=g.crimes
  }
  $('combo').hidden=g.combo<2
  if(g.combo>=2){label('combo',g.combo+'× Combo!');$('combo').style.setProperty('--chain',g.chain*20+'%')}
  label('keyPower',k.skill+(active?' · '+active+'s!':cd?' · '+cd+'s':''))
  label('cool',active||cd||'')
  $('special').className=active?'on':cd?'wait':''
  const danger=g.guilt>0&&!g.grace&&!g.sitting&&dist(g.p,g.dad)<224
  const intro=touch?'Move with the stick. Tap the paw!':'Move with WASD. Swipe with Space!'
  const dangerText=dist(g.p,g.dad)<115?'ACT NATURAL! Stop moving!':
    room(g.p.x,g.p.y)===1?'ABORT THE CHICKEN!':'DAD IS COMING!'
  const notice=danger?dangerText:g.noteTime?g.notice:g.elapsed<4&&!g.crimes?intro:
    g.guilt&&g.sitting?(g.hiding?'Hidden!':'Perfectly innocent.'):''
  label('notice',g.grace?'Cuddle immunity · '+Math.ceil(g.grace)+'s':notice)
  $('notice').classList.toggle('immune',g.grace>0)
  $('notice').classList.toggle('danger',!!danger)
  const next=near||guide(g)
  const tip=near?near.action+'  +'+near.value:g.hiding?'Hiding under furniture':
    !next?'House demolished!':next.room!==here?'Next · '+rooms[next.room]:'Find a gold star'
  label('tip',tip)
}
function loop(now){
  requestAnimationFrame(loop)
  if(mode==='menu'){
    if(now-last>=32){hero(k,now/1000,Math.min(1,(now-pop)/330));last=now}
    return
  }
  if(mode!=='play')return
  const input={x:joyX+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),
    y:joyY+held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),swipe:tap||action!==null||keys.has('Space'),power}
  let dt=Math.max(0,(now-last)/1000)
  if(dt===0)return
  last=now;power=tap=false
  // Split slow frames to prevent crossing a wall. Losing focus pauses the clock.
  const before=g.capture
  while(dt>0&&!g.ended){
    const slice=Math.min(dt,1/60)
    step(g,input,slice);dt-=slice;input.power=false
    // Don't carry a held swipe or joystick across either cut.
    if(before!==g.capture){resetInput();break}
  }
  if(!g.capture)music()
  draw()
  if(g.ended)finish()
}
setupMenu(select);menu();requestAnimationFrame(loop)
