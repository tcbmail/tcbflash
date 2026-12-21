;(()=>{
'use strict';
const $=id=>document.getElementById(id), compact=matchMedia('(max-width:735px)')
const score=[72,0,72,72,72,0,72,72,72,0,72,72,72,71,0,0]
const notes=score.flatMap((m,i)=>m?[i]:[])
const keys={},cells=[],names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']
let practicing=false,repeat=true,running=false,bpm=96,index=0,step=0,completed=false,wrong=0,taps=[],lastVol=74,passBpm=96
const layers={piano:true,chant:true,tuba:true,drums:true}
let song=$('song'), backing=null, backingFrame, syllable=-1
const tracks={'riff-chant-brass-drums':song}
const decoded=new Map()
let backupBand=null
// A media element can be refused even when Web Audio has been unlocked.
// Use the selected backing arrangement in that case, including solo tracks.
async function playBand(media,stillCurrent,position,loop,practice){
 if(!ctx||ctx.state!=='running'){if(stillCurrent())warn();return}
 try{
  if(!decoded.has(media.src)){
   decoded.set(media.src,fetch(media.src).then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data)))
  }
  const buffer=await decoded.get(media.src)
  if(!stillCurrent()||ctx.state!=='running')return
  const band=ctx.createBufferSource()
  const gain=ctx.createGain()
  band.buffer=buffer;band.loop=loop;band.playbackRate.value=bpm/96
  gain.gain.value=practice ? .90 : 1.11
  band.connect(gain);gain.connect(master)
  band.onended=()=>{gain.disconnect();band.disconnect();if(backupBand===band)backupBand=null}
  if(backupBand)backupBand.stop()
  backupBand=band;band.start(0,position()%5)
 }catch{decoded.delete(media.src);if(stillCurrent())warn()}
}
function getTrack(name){
 if(!tracks[name]){
  const media=new Audio('/odb/audio/'+name+'.wav?v=8')
  media.preload='auto';media.playsInline=true
  tracks[name]=media
 }
 return tracks[name]
}
function mixName(keys=true){
 return [keys&&layers.piano&&'riff',layers.chant&&'chant',layers.tuba&&'brass',layers.drums&&'drums'].filter(Boolean).join('-')
}
function flash(pos){
 const n=layers.chant&&pos>=0?Math.floor(pos/.625)%8:-1
 if(syllable===n)return
 syllable=n
 const el=$('syllable')
 el.textContent=n<0?'':n%2?'TANG!':'WU!'
 el.className=n<0?'':n%2?'bang':'slide'
}
function stopBass(){
 cancelAnimationFrame(backingFrame)
 if(backupBand){backupBand.stop();backupBand=null}
 if(backing)backing.pause()
 backing=null;flash(-1)
}
function accompany(pos=0){
 stopBass()
 if(!mixName(false))return
 backing=getTrack(mixName(false))
 const b=backing
 volume()
 b.loop=false;b.playbackRate=bpm/96;b.currentTime=pos
 const animate=()=>{
  if(!backing||backing!==b)return
  if(b.ended||b.currentTime>=4.995){stopBass();return}
  flash(b.currentTime)
  backingFrame=requestAnimationFrame(animate)
 }
 Promise.resolve(b.play()).then(animate).catch(()=>{
  if(backing!==b)return
  const begin=performance.now()
  const getTime=()=>pos+(performance.now()-begin)/1000*bpm/96
  playBand(b,()=>backing===b,getTime,false,true)
  const mark=()=>{
   if(backing!==b)return
   if(getTime()>=5){stopBass();return}
   flash(getTime());backingFrame=requestAnimationFrame(mark)
  }
  mark()
 })
}
function layerButtons(){
 const count=Object.values(layers).filter(Boolean).length
 for(const name of Object.keys(layers)){
  $(name).setAttribute('aria-pressed',String(layers[name]))
  $(name).disabled=layers[name]&&count===1
 }
 $('backup').querySelector('a').href='/odb/audio/'+mixName()+'.wav?v=8'
}
for(const name of Object.keys(layers))$(name).onclick=()=>setMix(name)
function setMix(name){
 const playing=running,at=playing?playhead()%5:offset,bassAt=backing?.currentTime
 if(playing)halt()
 layers[name]=!layers[name]
 song=getTrack(mixName());volume();layerButtons()
 offset=at
 if(playing)start()
 else if(bassAt!=null)accompany(bassAt)
 else if(!index&&!completed)instructions()
}

const backup=$('backup')
const sampleUrl=m=>'/odb/audio/'+m+'.wav'
let ctx, master, frame, offset=0, changeID=0, generation=0, mode='idle', startedAt=0
let lastStep=-1,lastPosition=0,stallStart=0
const samples={}, voices=new Set(), highlights=new Map()
const secondsPerStep=5/16
const label=m=>names[m%12]+(Math.floor(m/12)-1)
function guide(s){$('guide').innerHTML=s}
function instructions(){
 if(practicing)guide('Tap the glowing key. Take your time.')
 else if(!layers.piano)guide('Play along with the lights. You’re on piano.')
 else guide(compact.matches?'Tap Play to listen or tap C to practice.':'Tap the keys or use <kbd>J</kbd> for B and <kbd>K</kbd> for C.')
}
function mediaMode(){
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
}
function warm(){
 mediaMode()
 try{
  if(!ctx||ctx.state==='closed'){
   const AC=window.AudioContext||window.webkitAudioContext
   if(!AC)return
   ctx=new AC()
   master=ctx.createGain();master.connect(ctx.destination);volume()
   for(const m of [72,71,...Object.keys(keys).map(Number).filter(n=>n!==71&&n!==72)]){
    fetch(sampleUrl(m)).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(s=>samples[m]=s).catch(()=>{})
   }
  }
  if(ctx.state!=='running')Promise.resolve(ctx.resume()).catch(()=>{})
 }catch{}
}
function volume(){
 const v=+$('vol').value
 if(v)lastVol=v
 for(const media of [song,backing]){
  if(!media)continue
  media.muted=!v
  try{media.volume=(v/100)**1.3*(media===backing ? .83 : 1)}catch{}
 }
 if(master)master.gain.setTargetAtTime(.90*(v/100)**1.3,ctx.currentTime,.012)
 $('mute').querySelector('use').setAttribute('href',v?'#volI':'#muteI')
 $('mute').title=v?'Mute':'Unmute';$('mute').setAttribute('aria-label',$('mute').title)
}
$('vol').oninput=volume
$('mute').onclick=()=>{$('vol').value=+$('vol').value?0:lastVol;volume()}
function warn(){
 backup.hidden=false
}
function sound(m,d=.30,velocity=1){
 if(!+$('vol').value)return
 if(ctx&&master&&ctx.state==='running'){
  try{
   const t=ctx.currentTime,amp=ctx.createGain();amp.connect(master)
   const sample=samples[m],src=sample?ctx.createBufferSource():ctx.createOscillator()
   if(sample)src.buffer=sample
   else{
    src.frequency.value=440*2**((m-69)/12)
    src.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.48,.21,.12,.06,.03])))
   }
   const a=amp.gain;a.setValueAtTime(0,t);a.linearRampToValueAtTime(.86*velocity,t+.003)
   a.exponentialRampToValueAtTime(.48*velocity,t+d);a.exponentialRampToValueAtTime(.0001,t+d+.14)
   src.connect(amp);voices.add(src);src.onended=()=>{src.disconnect();amp.disconnect();voices.delete(src)}
   src.start(t);src.stop(t+d+.15);return
  }catch{}
 }
 try{
  const voice=new Audio(sampleUrl(m))
  voice.setAttribute('playsinline','')
  try{voice.volume=song.volume*velocity}catch{}
  voices.add(voice)
  const release=()=>{voice.pause();voices.delete(voice)}
  voice.stop=release
  Promise.resolve(voice.play()).catch(()=>{if(voices.has(voice))warn();release()})
  setTimeout(release,(d+.15)*1000)
 }catch{warn()}
}
function halt(){
 stopBass()
 running=false;generation++;mode='idle';cancelAnimationFrame(frame);song.pause()
 for(const v of voices){try{v.stop()}catch{}}
 voices.clear()
 for(const [m,t] of highlights){clearTimeout(t);keys[m].classList.remove('down','wrong')}
 highlights.clear()
}
function reset(){
 halt();index=0;step=0;wrong=0;completed=false;taps=[];offset=0;changeID++;controls();show(0);instructions()
}
function playhead(){
 if(mode==='media')return song.currentTime
 return offset+(performance.now()-startedAt)/1000*bpm/96
}
function finish(){
 halt();offset=0;controls()
 if(practicing){show(notes[index]);guide('Your turn. Tap the glowing key.')}
 else{show(0);guide('Your turn. Tap C to practice.')}
}
function fallback(id){
 if(id!==generation||!running||mode==='backup')return
 const pos=playhead()
 mode='backup';song.pause();offset=pos%5;startedAt=performance.now()
 const bandName=mixName(false)
 if(bandName)playBand(getTrack(bandName),()=>running&&mode==='backup'&&generation===id,playhead,repeat&&!practicing,false)
 if(layers.piano&&lastStep>=0&&score[lastStep]&&offset<.18)sound(score[lastStep])
}
function draw(){
 if(!running)return
 const now=performance.now()
 if(mode==='media'){
  if(song.currentTime!==lastPosition){lastPosition=song.currentTime;stallStart=now}
  else if(now-stallStart>450)fallback(generation)
 }else if(mode==='starting'&&now-startedAt>500)fallback(generation)
 let pos=playhead()
 if(pos>=5){
  if(!repeat||practicing){finish();return}
  pos%=5
  if(mode!=='media'){offset=pos;startedAt=now}
 }
 flash(pos)
 step=Math.max(0,Math.min(15,Math.floor(pos/secondsPerStep)))
 if(step!==lastStep){
  lastStep=step;show(step)
  const m=score[step],d=30/bpm
  if(m){
   light(m,Math.min(315,d*690))
   if(mode==='backup'&&layers.piano)sound(m,Math.min(.5,d*(score[step+1] ? .66 : 1.08)))
  }
 }
 frame=requestAnimationFrame(draw)
}
function start(){
 if(completed)reset()
 halt();running=true;backup.hidden=true
 const id=generation
 lastStep=-1;startedAt=performance.now();mode='starting'
 controls();guide(!layers.piano?'You’re on piano. Follow the lights.':practicing?'Listen once, then follow the lights.':'Watch the gaps between the C notes. Finish on B.')
 // Give the first tap immediate visual feedback even when the media clock never starts.
 draw()
 mediaMode()
 try{
  song.onended=()=>{if(id===generation&&running&&!song.loop)finish()}
  song.loop=repeat&&!practicing
  song.currentTime=offset
  song.playbackRate=bpm/96
  Promise.resolve(song.play()).then(()=>{
   if(id!==generation||mode!=='starting')return
   mode='media';lastPosition=song.currentTime;stallStart=performance.now()
  }).catch(()=>fallback(id))
 }catch{fallback(id)}
 warm()
}
function toggle(){
 if(!running){start();return}
 offset=playhead()%5;halt();controls();show(practicing&&!completed?notes[index]:step)
 guide(practicing?'Tap the lit key to continue practicing.':'Paused. Press Resume to continue.')
}

function setup(){
 score.forEach((n,i)=>{
  if(i%4===0){let el=document.createElement('div');el.className='beat';$('pattern').append(el)}
  let el=document.createElement('div');el.className='cell'+(n?'':' rest')
  el.innerText=n?names[n%12]:'';el.setAttribute('aria-label',n?label(n):'rest')
  $('pattern').lastChild.append(el);cells.push(el)
 })
 for(let m=60;m<=83;m++){
  let el=document.createElement('button'),note=names[m%12],black=note.includes('♯')
  el.className='key'+(black?' black':'')+([71,72].includes(m)?' target':'')
  el.setAttribute('aria-label',label(m));el.dataset.m=m
  if(!black)el.innerHTML='<span>'+note+'</span>'
  el.addEventListener('click',e=>{if(e.detail===0||performance.now()-lastPointer>500)hit(m)})
  $('keys').append(el);keys[m]=el
 }
 layout();instructions();show(0)
}
function layout(){
 let small=compact.matches,w=1/(small?8:14),n=0
 for(let m=60;m<=83;m++){
  const key=keys[m],black=key.classList.contains('black')
  key.hidden=small&&(m<65||m>77)
  if(key.hidden)continue
  let shift=({1:-.055,3:.055,6:-.08,8:0,10:.08})[m%12]||0
  key.style.setProperty('--width',w*(black ? .60 : 1))
  key.style.setProperty('--pos',w*(black?n-.30+shift:n++))
 }
}
if(compact.addEventListener)compact.addEventListener('change',layout);else if(compact.addListener)compact.addListener(layout)
function light(m,duration,miss=false){
 let key=keys[m];clearTimeout(highlights.get(m));key.classList.toggle('wrong',miss);key.classList.add('down')
 highlights.set(m,setTimeout(()=>{key.classList.remove('down','wrong');highlights.delete(m)},duration))
}
function show(i){
 cells.forEach((e,j)=>{e.classList.toggle('active',j===i);e.classList.toggle('done',practicing&&!running&&j<i&&!completed)})
 for(let m of [71,72])keys[m].classList.toggle('cue',!running&&!completed&&score[i]===m)
}
function controls(){
 $('play').querySelector('span').textContent=running?'Pause':practicing?'Listen':offset?'Resume':'Play'
 $('play').querySelector('use').setAttribute('href',running?'#pauseI':'#playI')
 $('loop').setAttribute('aria-pressed',repeat);$('demo').setAttribute('aria-pressed',!practicing);$('practice').setAttribute('aria-pressed',practicing)
 $('bpm').querySelector('b').textContent=bpm;$('plus').disabled=bpm>=144;$('minus').disabled=bpm<=36
}
function success(){
 completed=true;index=0;show(-1)
 const target=30000/passBpm, avg=taps.reduce((sum,t,i)=>i?sum+Math.abs((t-taps[i-1])-(notes[i]-notes[i-1])*target)/target:0,0)/10
 let feedback=wrong?'Try for a clean run.':avg<.23?'Right on the beat!':avg<.44?'Close on timing!':'Listen for the gaps.'
 guide('<b>11 / 11 played.</b> '+feedback)
 const id=++changeID
 if(repeat)setTimeout(()=>{if(id===changeID&&!running&&completed){completed=false;taps=[];wrong=0;show(0);guide('Again from C. Tap when you’re ready.')}},1700)
 else setTimeout(()=>{if(id===changeID&&!running&&completed)guide('Press reset to practice again.')},2200)
}
function hit(m){
 if(!running&&!practicing&&m===72){practicing=true;reset()}
 warm()
 if(practicing&&(running||offset)){halt();offset=0;controls();show(completed?-1:notes[index])}
 if(practicing&&completed&&repeat){completed=false;wrong=0;taps=[];show(0)}
 const waiting=practicing&&!completed,expected=score[notes[index]],miss=waiting&&m!==expected
 light(m,155,miss);sound(m,.29,miss ? .65 : 1)
 if(!waiting)return
 if(miss){wrong++;guide('That was '+label(m)+'. Try the glowing '+label(expected)+'.');return}
 changeID++;offset=0
 if(!index){passBpm=bpm;accompany()}
 taps.push(performance.now());index++
 if(index===notes.length){success();return}
 show(notes[index])
 const next=score[notes[index]],space=notes[index]-notes[index-1]===2
 guide('<b>'+index+' / 11</b> '+(space?'Leave a gap, then C.':next===71?'One key left to B.':'Stay on C.'))
}

const pointers=new Map()
let firstTouch=null
let lastPointer=-Infinity
function touchKey(e){
 const key=document.elementFromPoint(e.clientX,e.clientY)?.closest('.key')
 if(!key||key===pointers.get(e.pointerId))return
 pointers.set(e.pointerId,key);lastPointer=performance.now()
 const m=+key.dataset.m
 if(e.pointerType==='touch'&&e.type==='pointerdown'&&ctx?.state!=='running'&&!firstTouch){
  // The first touch may only unlock sound on release in mobile browsers.
  firstTouch={id:e.pointerId,m};light(m,120);return
 }
 if(firstTouch&&firstTouch.id===e.pointerId){hit(firstTouch.m);firstTouch=null}
 hit(m)
}
$('keys').addEventListener('pointerdown',e=>{
 if(e.button>0)return
 e.preventDefault()
 touchKey(e)
 try{$('keys').setPointerCapture(e.pointerId)}catch{}
})
$('keys').addEventListener('pointermove',e=>{if(pointers.has(e.pointerId))touchKey(e)})
for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,e=>{
 if(firstTouch&&firstTouch.id===e.pointerId){
  if(ev==='pointerup')hit(firstTouch.m)
  firstTouch=null
 }
 if(pointers.delete(e.pointerId)&&ev==='pointerup'){lastPointer=performance.now();warm()}
})
$('keys').addEventListener('touchend',warm,{passive:true})
$('keys').oncontextmenu=e=>e.preventDefault()
$('play').onclick=toggle
$('reset').onclick=()=>{let was=running;reset();if(was)start()}
for(let mode of ['demo','practice'])$(mode).onclick=()=>{if(practicing===(mode==='practice'))return;practicing=mode==='practice';reset()}

$('loop').onclick=()=>{
 repeat=!repeat;song.loop=repeat&&!practicing;if(backupBand&&running)backupBand.loop=song.loop;controls()
 if(completed&&repeat)reset()
}
function speed(value){
 value=Math.min(144,Math.max(36,value));if(bpm===value)return
 if(running&&mode!=='media'){offset=playhead()%5;startedAt=performance.now()}
 bpm=value
 try{song.playbackRate=bpm/96;if(backing)backing.playbackRate=bpm/96;if(backupBand)backupBand.playbackRate.value=bpm/96}catch{}
 controls()
}
$('plus').onclick=()=>speed(bpm+6);$('minus').onclick=()=>speed(bpm-6);$('bpm').onclick=()=>speed(96)
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 let k=e.key.toLowerCase(),m=({a:69,b:71,c:72,d:74,e:76,f:65,g:67,j:71,k:72})[k]
 if(m){e.preventDefault();hit(m)}
 if(e.code==='Space'&&!e.target.matches('input,button:focus-visible')){e.preventDefault();toggle()}
 if(k==='escape')reset()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(running)toggle();stopBass()}})
setup();controls();volume();layerButtons();backup.hidden=true
})()
