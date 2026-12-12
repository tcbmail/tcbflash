import {cats,cat,pen,ink,milk} from './cats.js'

const $=id=>document.getElementById(id)
function star(c,x,y,r,angle,fill='#ffdb31'){
  const {at,path}=pen(c)
  at(x,y,angle,r/20,r/20,()=>path('M0 -24 Q3 -3 19 0 Q3 3 0 24 Q-3 3 -19 0 Q-3 -3 0 -24',fill,ink,3.8))
}

function logo(){
  const c=$('logo').getContext('2d')
  c.save();c.scale(2,2)
  const {at,path,line,grad}=pen(c)
  c.clearRect(0,0,650,196)
  c.textAlign='center'
  at(325,99,-.023,1,1,()=>{
    // Draw every outline first so the letters lock together like a sticker.
    c.font='118px Lilita'
    let word='CATHOUSE',x=0
    const letters=Array.from(word,(ch,i)=>{
      const width=c.measureText(ch).width
      if(i===3)x+=23
      x+=width-2
      return {ch,x:x-width/2,i}
    })
    const width=x
    at(0,14,0,523/width,1,()=>{
      for(let layer=0;layer<4;layer++)for(let {ch,x,i} of letters){
        const u=x-width/2
        at(u,Math.pow(u/width,2)*79-21,[-.13,-.07,.015,-.07,.04,-.01,.065,.14][i],1,1,()=>{
          if(layer<2){c.strokeStyle=ink;c.lineWidth=18;c.strokeText(ch,0,layer?0:9)}
          else{c.fillStyle=layer===2?(i<3?'#f28326':'#ffb365'):(i<3?grad(-78,0,'#fff36a','#ffc633'):'#fff9df');c.fillText(ch,0,layer===2?6:0)}
        })
      }
    })
    for(let z of [-1,1])at(0,0,0,z,1,()=>{
      path('M169 37 L253 26 L238 50 L258 72 L188 79 L168 61Z','#d8324b',ink,6)
      path('M182 63 L209 61 L188 79Z','#91253e',ink,4)
    })
    path('M-210 15 Q-11 5 210 15 L210 64 Q0 54 -210 64Z','#ff5159',ink,7)
    line('M-205 21 Q0 12 205 21','#ff9c76',3)
    c.font='37px Lilita';c.fillStyle='#a92b47';c.fillText('MAXIMUM CATASTROPHE',0,52,391)
    c.fillStyle=milk;c.fillText('MAXIMUM CATASTROPHE',0,49,391)
  })
  star(c,35,89,21,-.17);star(c,600,45,19,.22);star(c,627,89,10,.09,milk);star(c,63,40,10,.4,milk)
  c.restore()
}

function portrait(canvas,k,t,scale,y){
  const c=canvas.getContext('2d')
  c.clearRect(0,0,canvas.width,canvas.height)
  c.save();c.translate(canvas.width/2,y);c.scale(scale,scale)
  cat(c,k,t,0,'normal',true)
  c.restore()
}
export function setupMenu(pick){
  document.fonts.load('118px Lilita').then(logo)
  logo()
  cats.forEach(k=>{
    const b=document.createElement('button')
    b.className='card';b.style.setProperty('--bg',k.bg)
    b.innerHTML='<canvas width="270" height="244"></canvas><span>'+k.name+'</span>'
    b.title=k.skill+' — '+k.desc
    b.addEventListener('click',()=>pick(k))
    $('roster').append(b)
    portrait(b.firstChild,k,1.1,k.id===0?1.26:1.36,145)
  })
}
export function showCat(k){
  $('name').textContent=k.name
  $('power').textContent=k.skill
  $('desc').textContent=k.desc
  Array.from($('roster').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===k.id))
}
export function hero(k,t,pop){
  const c=$('hero').getContext('2d'),{oval,at,line}=pen(c)
  c.clearRect(0,0,720,690)
  at(350,317,0,2.39,2.39,()=>{
    oval(0,121,101,13,'#ad561b66')
    const amp=1+Math.sin(pop*Math.PI)*.08
    at(-4,-pop*2,0,amp,amp,()=>cat(c,k,t,0,'normal',true))
    const a=Math.sin(t*3)
    star(c,-111,-52,12+2*a,.1,milk);star(c,99,-76,15-2*a,.24)
    star(c,-126,52,15-2*a,.12);star(c,105,94,12+2*a,-.12,milk)
    line('M-88 -73 L-100 -96 M-76 -86 L-78 -105 M-96 -66 L-111 -78',ink,5)
  })
}
export function mug(k){portrait($('mug'),k,1,.91,92)}
