// Tiny Web Audio band. No network requests, samples or autoplay.
let ac,master,quiet=false,beat=0,next=0,noise
export function unlock(){
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)()
      master=ac.createGain();master.connect(ac.destination)
      master.gain.value=quiet?0:.43
      noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    }
    if(ac.state!=='running')ac.resume().catch(()=>{})
  }catch{ac=null}
}
export function mute(value){
  quiet=value
  if(master)master.gain.setTargetAtTime(quiet?0:.43,ac.currentTime,.01)
}
function tone(a,b,len,vol=.13,wave='sine',delay=0){
  const t=ac.currentTime+delay,env=ac.createGain()
  let src
  if(wave==='noise'){
    src=ac.createBufferSource();src.buffer=noise
    const filter=ac.createBiquadFilter()
    filter.type='bandpass';filter.frequency.value=a;filter.frequency.exponentialRampToValueAtTime(b,t+len)
    src.connect(filter).connect(env)
  }else{
    src=ac.createOscillator();src.type=wave
    src.frequency.setValueAtTime(a,t);src.frequency.exponentialRampToValueAtTime(b,t+len)
    src.connect(env)
  }
  env.gain.setValueAtTime(.0001,t)
  env.gain.exponentialRampToValueAtTime(vol,t+.01)
  env.gain.exponentialRampToValueAtTime(.0001,t+len)
  env.connect(master);src.start(t);src.stop(t+len+.01)
}
function voice(a,b,d=0){
  for(let n=1;n<=4;n++){
    tone(a*n,b*n,.16,.23/n,'triangle',d)
    tone(b*n,a*n*.74,.39,.22/n,'triangle',d+.076)
  }
}
export function play(name,n=0){
  if(!ac||quiet)return
  switch(name){
    case 'meow':voice(560-n*19,1050-n*37);break
    case 'dad':voice(124,231);break
    case 'caught':voice(213,122);break
    case 'heave':voice(102,174);break
    case 'sproing':tone(290,69,.27,.34,'triangle');tone(73,166,.19,.21,'triangle',.15);break
    case 'lift':tone(167,591,.32,.17,'triangle');break
    case 'protest':{
      // One long, very put-out mrrr-OW, with a wavering downward slide.
      const f=n===0?354:545-n*13
      for(let i=1;i<=4;i++){
        const voice=ac.createOscillator(),amp=ac.createGain(),t=ac.currentTime
        voice.type='triangle';voice.frequency.value=f*i*.66
        for(const [at,mul] of [[.08,1.56],[.15,1.39],[.24,1.44],[.35,1.18],[.43,1.22],[.64,.57]])
          voice.frequency.exponentialRampToValueAtTime(f*i*mul,t+at)
        amp.gain.value=.0001; amp.gain.linearRampToValueAtTime(.27/i,t+.08)
        amp.gain.linearRampToValueAtTime(.17/i,t+.43)
        amp.gain.exponentialRampToValueAtTime(.0001,t+.65)
        voice.connect(amp).connect(master);voice.start(t);voice.stop(t+.67)
      }
      break
    }
    case 'heart':tone(600,1200,.11,.13);tone(780,1560,.12,.1,'sine',.12);break
    case 'return':tone(659,659,.17);tone(988,988,.22,.16,'sine',.1);break
    case 'miss':tone(4000,600,.16,.14,'noise');break
    case 'sneeze':tone(380,870,.25,.22);tone(6500,450,.6,.75,'noise',.13);break
    case 'flop':tone(255,38,.55,.65,'triangle');break
    case 'power':tone(180,1500,.5,.19,'triangle');voice(730,1190,.08);break
    case 'beep':tone(780,780,.12);tone(557,557,.2,.15,'sine',.13);break
    case 'barf':for(let j=0;j<6;j++)tone(99+j*42,306-j*40,.25,.26,'triangle',j*.07);break
    case 'glass':
      for(let j=0;j<10;j++)tone(970+Math.random()*3300,820+j*271,.32,.14,'sine',j*.025)
      tone(5000,2100,.36,.47,'noise');break
    case 'crash':tone(1600,118,.35,.62,'noise');tone(147,42,.28,.46);break
    case 'steal':tone(220,900,.22,.17,'triangle');break
    case 'finish':[392,523,659,784,659,1046].forEach((f,j)=>tone(f,f,.45,.2,'triangle',j*.109));voice(522,993,.79);break
  }
  if(['glass','crash','steal','barf'].includes(name)){
    tone(880,880,.13,.14,'sine',.07);tone(1318,1318,.3,.16,'sine',.14)
  }
}
// Schedule the next note only, so a pause never leaves a queued song playing.
const tune=[0,,4,7,,9,7,,4,,2,0,,2,,,-3,,0,4,,7,4,2,0,,2,,4,,7,,5,,9,12,,9,7,,5,4,2,,0,,,2,4,,7,9,,7,4,,2,,4,2,,0,,]
export function music(){
  if(!ac||quiet||ac.state!=='running'||ac.currentTime<next)return
  const j=beat%64,n=tune[j],bass=[0,-3,-7,-5][Math.floor(j/16)]
  if(j%2===0)tone(130.81*2**((bass+(j%4?7:0))/12),118*2**((bass+(j%4?7:0))/12),.32,.102,'triangle')
  else tone(4200,3400,.055,.045,'noise')
  if(n!=null){
    const f=523.25*2**(n/12)
    tone(f,f,.22,.061);tone(f*2,f*2,.12,.018)
  }
  next=ac.currentTime+(j%2?.112:.167);beat++
}
