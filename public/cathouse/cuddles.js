// Dad uses the same walking, reaching and holding joints on the house canvas.
// Draw the player between the sleeves and hands so the grip surrounds the body.
import {pen,ink,milk} from './cats.js'
const skin='#ffbc86', blush='#ef8962', blue='#448bd0', dark='#265c97', pink='#ff5068'
const scale=.39, floor=455
export const catScale=k=>k.id===0?.316:.303
export function protest(s){
  const dt=s.age-s.hold
  return dt>=0&&(dt<.64||dt>=1.18&&dt<1.83)
}
export function drawDad(c,g,drawPlayer){
  const {dad,k,capture:s}=g
  const {oval:o,box:b,path:p,line:l,at,grad}=pen(c)
  const {reach=0,rise=0,attempt=0,exert:strain=false,shake=0,sway=0,bounce=0}=s||{}
  const t=s?s.age:g.elapsed
  const heavy=k.id===0, stride=dad.moving?Math.sin(t*14):0
  const squat=reach-rise
  const squeeze=s?.phase==='hold'?1:0
  const dx=s?12*s.side*squat+sway/scale*.6+shake/scale:dad.face*4
  const dy=172*squat-36*attempt-bounce/scale*.6+shake/scale-4*Math.abs(stride)
  const headY=81+dy,hipY=282+dy*.57
  const size=catScale(k)/scale
  const cx=s?(s.grip.x-dad.x)/scale:0
  const cy=s?floor+(s.grip.y-dad.y-s.grip.z)/scale-122*size:0
  const both=fn=>{for(const d of [-1,1])fn(d)}
  const hands=[]
  c.save()
  c.translate(dad.x,dad.y-floor*scale);c.scale(scale,scale)
  // Limbs have a dark outside stroke and a lighter fabric core.
  function limb(x,y,m,n,r,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(m,n)
    c.lineWidth=r+8;c.strokeStyle=ink;c.stroke()
    c.lineWidth=r;c.strokeStyle=color;c.stroke()
  }
  o(0,451,96,19,'#371b4950')
  both(d=>{
    const foot=d*(33+(heavy?21:10)*reach)+stride*d*9*dad.face
    const knee=foot+d*(6+squat*35)
    const shoe=435-Math.max(0,stride*d)*32
    limb(dx+24*d,hipY-10,knee,358+dy*.23,40,dark)
    limb(knee,358+dy*.23,foot,shoe,37,blue)
    at(foot,shoe,0,d,1,()=>{
      // Bunny slippers have seen some things.
      b(-25,-4,65,24,11,'#f3939c',ink,4)
      o(9,-18,6,16,'#ffced3',ink,3,-.49);o(23,-19,6,16,'#ffced3',ink,3,.25)
      o(20,0,22,16,'#ffced3',ink,3)
      o(12,-4,2.6,3,ink);o(28,-4,2.6,3,ink)
      l('M16 2 L20 5 L24 2',ink,2.5)
    })
  })
  at(dx,hipY,0,1,1.22-dy/315,()=>{
    b(-60,-133,120,145,28,grad(-125,0,'#72bbef',blue),ink,4)
    l('M-57 -5 H57 M0 -101 V-6',milk,3)
    p('M-41 -125 L-7 -81 L0 -103 L11 -81 L42 -125',dark,ink,3)
    for(let j=0;j<4;j++)o(10,-81+j*21,4,4,milk,ink,1.6)
  })
  // In the first beat Dad leans down. Tippy sinks back, Dad braces, then
  // both elbows swing in and the hands settle under the cat's belly.
  both(d=>{
    const shoulder=dx+d*51,sy=167+dy*.87
    const hx=(1-reach)*(dx+d*73)+reach*(cx+d*size*(heavy?78:65))
    const hy=(1-reach)*(260+stride*d*29)+reach*(cy+size*86)
    const elbow=(shoulder+hx)/2+d*(16+reach*20),ey=(sy+hy)/2+18+rise*39
    limb(shoulder,sy,elbow,ey,33,blue)
    limb(elbow,ey,hx,hy,29,'#78baf1')
    hands.push({d,hx,hy})
  })
  at(dx,headY,.16*(s?.side||1)*squat+.018*sway+.04*stride,1,1,()=>{
    both(d=>{o(d*59,7,15,19,skin,ink,4);o(d*61,9,6,9,blush)})
    b(-59,-56,118,119,39,grad(-57,60,'#ffcb98',skin,'#f59e71'),ink,4)
    p('M-58 4 Q-82 -36 -57 -54 Q-57 -79 -33 -68 Q-15 -88 5 -70 Q49 -87 55 -56 Q86 -34 54 -18 Q21 -14 5 -39 Q-12 -18 -40 -26 L-46 2Z','#784137',ink,5)
    l('M-46 -55 Q-34 -41 -17 -53 M-9 -57 Q21 -69 35 -47','#aa6450',6)
    both(d=>{
      o(d*40,28,12,6,'#ff856d')
      at(d*26,3,0,d,1,()=>{
        o(0,0,23,22,milk,ink,4)
        if(strain)l('M11 -9 L-5 0 L11 8',ink,5)
        else if(squeeze>.1)l('M-11 2 Q0 -13 11 2',ink,4.5)
        else{const gaze=d*6*(s?s.side:dad.face)
          o(gaze,7,7,9,ink);o(gaze-2,4,2.5,3,'white')}
        l(strain?'M-8 -24 L10 -32':'M-10 -25 Q0 -31 9 -26',ink,4)
      })
    })
    l('M-5 0 H5',ink,5)
    if(strain)o(0,43,11,11,'#742c44',ink,3)
    else p('M-17 40 Q0 48 17 40 Q0 66 -17 40','#982f46',ink,3)
    p('M0 22 Q20 9 43 32 Q21 43 0 34 Q-21 43 -43 32 Q-20 9 0 22Z','#813d35',ink,4)
    o(0,17,14,10,'#fa9867',ink,3)
    if(strain)both(d=>{
      const a=(t*3+(d===1?.4:0))%1
      at((75+a*33)*d,-28-17*a+a*a*30,d*1.2,1,1,()=>{
        p('M0 -13 Q-17 12 0 12 Q17 12 0 -13','#68dafa',ink,3);o(-2,3,2.6,4,'white')
      })
    })
  })
  c.restore()
  if(s)drawPlayer(c,g)
  c.save()
  c.translate(dad.x,dad.y-floor*scale);c.scale(scale,scale)
  for(const {d,hx,hy} of hands)at(hx,hy,d*.31,d,1,()=>{
    if(s&&d===s.side&&reach<.53)return
    p('M14 -18 Q32 -3 18 17 L7 12 L8 -11Z',milk,ink,3)
    p('M13 -10 C12 -31 -2 -30 -4 -12 C-27 -24 -34 -5 -25 1 Q-30 12 -18 15 Q-13 25 7 19 Q22 14 13 -10Z',skin,ink,4)
    l('M-25 1 L-13 4 M-18 15 L-8 14',blush,3)
  })
  if(s&&protest(s)){
    at(cx+size*103,cy-17,-.22,1,1,()=>{
      l('M4 -6 L21 -13 M7 3 H28 M4 11 L19 22',ink,8)
      l('M4 -6 L21 -13 M7 3 H28 M4 11 L19 22','#fff061',4)
    })
  }
  if(strain){
    both(d=>at(dx+96*d,headY+28,0,d,1,()=>{
      l('M-5 -10 L10 -2 M-7 1 L7 11',ink,5)
    }))
  }
  if(squeeze){
    for(let j=0;j<6;j++){
      const age=t-s.hold-.13*j
      if(age<=0)continue
      const sign=j%2?1:-1,u=age%1.42
      const r=(.66+j%3*.21)*Math.min(1,u*7,(1.42-u)*4)
      heart(c,sign*(116+j%3*18+15*Math.sin(u*3)),230-u*148,r,sign*(.13+u*.28))
    }
  }
  c.restore()
}
function heart(c,x,y,r,angle){
  const {at,path,line}=pen(c)
  at(x,y,angle,r,r,()=>{
    path('M0 20 C-44 -6 -14 -31 0 -13 C14 -31 44 -6 0 20Z',pink,ink,3.5)
    line('M-14 -5 Q-14 -11 -9 -11',milk,3.6)
  })
}
